"""The app's one rate limiter, keyed by the caller's IP address."""
from typing import Callable

from fastapi import HTTPException, Request, status
from limits import parse
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.config import get_settings

limiter = Limiter(key_func=get_remote_address, default_limits=[get_settings().rate_limit_default])


def per_address_limit(rate: str) -> Callable[[Request], None]:
    """A route dependency that holds one address to `rate` (e.g. "30/hour") on that route.

    It is a dependency rather than slowapi's decorator so the route stays a plain function that
    the server can still call directly, as the organiser's test-guest tool does.
    """
    item = parse(rate)

    def check(request: Request) -> None:
        if not limiter.limiter.hit(item, "route", request.url.path, get_remote_address(request)):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many attempts from your network. Please try again in an hour.",
            )

    return check
