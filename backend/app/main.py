import logging

from fastapi import Depends, FastAPI
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIASGIMiddleware
from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.auth import require_event_on
from app.config import get_settings
from app.rate_limit import limiter
from app.routers import admin, assessments, feedback, matches, participants, public

settings = get_settings()
logger = logging.getLogger("app")


class SecurityHeadersMiddleware:
    """Pure ASGI middleware to attach standard security headers without BaseHTTPMiddleware overhead."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_wrapper(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers["X-Content-Type-Options"] = "nosniff"
                headers["X-Frame-Options"] = "DENY"
                headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
            await send(message)

        await self.app(scope, receive, send_wrapper)


class CatchServerErrorsMiddleware:
    """Turn an unexpected crash into a JSON 500 *inside* the CORS layer.

    Without this, Starlette answers a crash from outside CORSMiddleware, so the reply has no
    CORS headers and the browser reports only "Failed to fetch" instead of an error message.
    """

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = False

        async def send_wrapper(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, receive, send_wrapper)
        except Exception:
            logger.exception("Unhandled error on %s %s", scope.get("method"), scope.get("path"))
            if started:
                raise
            response = JSONResponse(
                {"detail": "Something went wrong on our side. Please try again in a moment."}, status_code=500
            )
            await response(scope, receive, send)


app = FastAPI(
    title="Four of a Kind — An AIESEC Dinner API",
    version="1.0.0",
    docs_url="/api/docs" if settings.app_env != "production" else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.app_env != "production" else None,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(CatchServerErrorsMiddleware)
app.add_middleware(SlowAPIASGIMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(public.router)
app.include_router(participants.router)
app.include_router(assessments.router, dependencies=[Depends(require_event_on)])
app.include_router(matches.router, dependencies=[Depends(require_event_on)])
app.include_router(feedback.router, dependencies=[Depends(require_event_on)])
app.include_router(admin.router)

if settings.app_env in ("development", "test") and settings.database_backend == "sqlite":
    from app.routers import dev_auth

    app.include_router(dev_auth.router)
