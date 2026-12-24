"""Once the event is cancelled guests can change nothing, and organisers keep the payment records for refunds."""

import pytest

from app.config import get_settings
from app.main import app
from app.services.test_guests import TEST_GUEST_SCREENSHOT
from tests.conftest import auth_headers
from tests.test_payment import _register_without_paying

GUEST = auth_headers("payer-1", "pay@example.com")
ORGANISER = auth_headers("organiser-1", "org@example.com")


@pytest.fixture()
def cancelled(client, test_repo):
    """A guest paid, then the event was cancelled."""
    _register_without_paying(client)
    paid = client.post("/api/participants/me/payment", headers=GUEST, json={"screenshot": TEST_GUEST_SCREENSHOT})
    assert paid.status_code == 200, paid.text
    test_repo.set_user_role("organiser-1", "organiser")
    open_settings = app.dependency_overrides[get_settings]()
    app.dependency_overrides[get_settings] = lambda: open_settings.model_copy(update={"event_cancelled": True})
    return client


@pytest.mark.parametrize(
    "method,path",
    [
        ("POST", "/api/participants/register"),
        ("POST", "/api/participants/me/payment"),
        ("PATCH", "/api/participants/me"),
        ("DELETE", "/api/participants/me"),
        ("POST", "/api/assessments/personality"),
        ("POST", "/api/assessments/preferences"),
        ("POST", "/api/assessments/interests"),
        ("GET", "/api/assessments/results"),
    ],
)
def test_guest_actions_are_refused(cancelled, method, path):
    assert cancelled.request(method, path, headers=GUEST).status_code == 410


def test_organisers_keep_the_payment_records(cancelled):
    assert cancelled.get("/api/participants/me", headers=ORGANISER).json()["role"] == "organiser"
    guests = cancelled.get("/api/admin/participants", headers=ORGANISER).json()
    assert [g["email"] for g in guests] == ["pay@example.com"]
    proof = cancelled.get(f"/api/admin/participants/{guests[0]['id']}/payment", headers=ORGANISER)
    assert proof.status_code == 200 and proof.json()["screenshot"] == TEST_GUEST_SCREENSHOT
    assert cancelled.get("/api/admin/exports/participants.csv", headers=ORGANISER).status_code == 200
