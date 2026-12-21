"""Fill the event with pretend guests so organisers can try seating on the live site, then remove them.

Test guests sign up through the same route functions real guests use (registration, quiz,
preferences, interests), so a working run also shows those paths work against the live database.
They are recognised only by their email domain, which is reserved and never receives mail.
"""

from __future__ import annotations

import logging
import random
from typing import Any, Dict

from app.auth import AuthenticatedUser
from app.config import Settings
from app.routers.assessments import submit_interests, submit_personality_responses, submit_social_preferences
from app.routers.participants import register_participant, upload_payment_screenshot
from app.schemas.assessment import InterestsSelectionRequest, PersonalityResponsesRequest, SocialPreferencesRequest
from app.schemas.participant import ParticipantRegisterRequest, PaymentScreenshotRequest

logger = logging.getLogger(__name__)

TEST_GUEST_DOMAIN = "testguest.example.com"
# Give up after this many sign-ups fail in a row: something bigger than one bad address is wrong
MAX_SIGN_UP_FAILURES = 5


class TestGuestError(Exception):
    """Adding test guests could not finish; the message says how far it got."""
# A 1x1 PNG standing in for a payment screenshot, so test guests count as paid and get seated
TEST_GUEST_SCREENSHOT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

_LANGUAGES = ["English", "Tamil", "Hindi", "Telugu", "Malayalam"]
_PREFERENCE_CHOICES = {
    "conversation_depth": ["lighthearted", "deep", "mix"],
    "initiation_style": ["initiate", "prefer_other", "depends"],
    "conversation_pace": ["slow", "fast", "either"],
    "event_goal": ["new_friendships", "professional_networking", "new_perspectives", "comfort_zone", "having_fun"],
    "different_energy_openness": ["yes", "no_preference", "prefer_similar"],
}


def is_test_guest(participant: Dict[str, Any]) -> bool:
    return str(participant.get("email", "")).lower().endswith("@" + TEST_GUEST_DOMAIN)


def add_test_guests(repo: Any, settings: Settings, event: Dict[str, Any]) -> int:
    """Sign up enough varied test guests to fill every remaining seat. Returns how many were added."""
    active = [p for p in repo.list_participants(event["id"]) if p["status"] not in ("withdrawn", "deleted")]
    taken = {p["email"].lower() for p in active}
    # Only paid guests hold a seat
    free_seats = max(0, int(event["capacity"]) - sum(1 for p in active if p.get("payment_submitted_at")))
    slugs = [i["slug"] for i in repo.list_interests()]
    rng = random.Random()

    added = 0
    failures = 0
    number = 1
    while added < free_seats:
        email = f"guest{number:02d}@{TEST_GUEST_DOMAIN}"
        number += 1
        if email in taken:
            continue
        try:
            _sign_up(repo, settings, email, f"Test Guest {number - 1:02d}", slugs, rng)
        except Exception:
            # One bad address (for example a leftover login the auth service can't read) must not
            # stop the run: it was cleaned up, so skip to the next number.
            logger.exception("Could not add test guest %s; skipping it", email)
            failures += 1
            if failures >= MAX_SIGN_UP_FAILURES:
                raise TestGuestError(
                    f"Added {added} test guests, then {failures} sign-ups failed in a row. Check the server logs."
                )
            continue
        failures = 0
        added += 1
    return added


def remove_test_guests(repo: Any, event: Dict[str, Any]) -> int:
    """Delete every test guest and their login. Real guests are never touched. Returns how many were removed."""
    removed = 0
    for p in repo.list_participants(event["id"]):
        if is_test_guest(p):
            repo.delete_participant_data(p["id"])
            repo.delete_login_user(p["user_id"])
            removed += 1
    return removed


def _sign_up(repo: Any, settings: Settings, email: str, name: str, slugs: list, rng: random.Random) -> None:
    user = AuthenticatedUser(user_id=repo.create_login_user(email), email=email, role="participant")
    try:
        _fill_in(user, settings, name, slugs, rng)
    except Exception:
        # Leave nothing half-made behind, so the next run can reuse this address
        event = repo.get_active_event(settings.default_event_slug)
        participant = repo.get_participant_by_user(event["id"], user.user_id)
        if participant:
            repo.delete_participant_data(participant["id"])
        repo.delete_login_user(user.user_id)
        raise


def _fill_in(user: AuthenticatedUser, settings: Settings, name: str, slugs: list, rng: random.Random) -> None:
    email = user.email
    register_participant(
        ParticipantRegisterRequest(
            full_name=name,
            preferred_name=name,
            email=email,
            is_18_plus=True,
            organisation="Test data",
            preferred_languages=["English"] + rng.sample(_LANGUAGES[1:], k=rng.randint(0, 2)),
            code_of_conduct_accepted=True,
            consent_personality_profiling=True,
            consent_share_interests=True,
            companion_emails=[],
        ),
        user=user,
        settings=settings,
    )
    submit_personality_responses(
        PersonalityResponsesRequest(**{f"q{i}": rng.randint(1, 5) for i in range(1, 13)}),
        user=user,
        settings=settings,
    )
    submit_social_preferences(
        SocialPreferencesRequest(**{k: rng.choice(v) for k, v in _PREFERENCE_CHOICES.items()}),
        user=user,
        settings=settings,
    )
    submit_interests(InterestsSelectionRequest(interest_slugs=rng.sample(slugs, k=3)), user=user, settings=settings)
    upload_payment_screenshot(PaymentScreenshotRequest(screenshot=TEST_GUEST_SCREENSHOT), user=user, settings=settings)
