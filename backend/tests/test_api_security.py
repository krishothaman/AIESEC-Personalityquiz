from concurrent.futures import ThreadPoolExecutor

from tests.conftest import auth_headers
from app.services.test_guests import TEST_GUEST_SCREENSHOT


def _register_and_complete(client, user_id: str, email: str, name: str, companions=None):
    h = auth_headers(user_id, email)
    reg = client.post(
        "/api/participants/register",
        headers=h,
        json={
            "full_name": f"{name} Full",
            "preferred_name": name,
            "email": email,
            "is_18_plus": True,
            "organisation": "AIESEC Test",
            "preferred_languages": ["English"],
            "code_of_conduct_accepted": True,
            "consent_personality_profiling": True,
            "consent_share_interests": True,
            "companion_emails": companions or [],
        },
    )
    assert reg.status_code == 201, reg.text
    p = client.post(
        "/api/assessments/personality",
        headers=h,
        json={f"q{i}": 4 for i in range(1, 13)},
    )
    assert p.status_code == 200
    prefs = client.post(
        "/api/assessments/preferences",
        headers=h,
        json={
            "conversation_depth": "deep",
            "initiation_style": "depends",
            "conversation_pace": "either",
            "event_goal": "new_friendships",
            "different_energy_openness": "yes",
        },
    )
    assert prefs.status_code == 200
    ints = client.post(
        "/api/assessments/interests",
        headers=h,
        json={"interest_slugs": ["music", "travel", "books-literature"]},
    )
    assert ints.status_code == 200
    paid = client.post("/api/participants/me/payment", headers=h, json={"screenshot": TEST_GUEST_SCREENSHOT})
    assert paid.status_code == 200, paid.text
    return reg.json()


def test_unauthorised_and_rbac_enforcement(client, test_repo):
    # Unauthenticated access -> 401
    assert client.get("/api/participants/me").status_code == 401
    assert client.get("/api/admin/overview").status_code == 401

    # Regular participant accessing admin endpoint -> 403
    p_headers = auth_headers("user-1", "p1@example.com")
    assert client.get("/api/admin/overview", headers=p_headers).status_code == 403
    assert client.post("/api/admin/rounds", headers=p_headers, json={"name": "Hack"}).status_code == 403


def test_duplicate_registration_and_test_is_compulsory(client):
    # Skipping the personality test or shared interests is refused at registration
    for skipped in ("consent_personality_profiling", "consent_share_interests"):
        res = client.post(
            "/api/participants/register",
            headers=auth_headers("user-skip", "skip@example.com"),
            json={
                "full_name": "Skip Full",
                "preferred_name": "Skip",
                "email": "skip@example.com",
                "is_18_plus": True,
                "preferred_languages": ["English"],
                "code_of_conduct_accepted": True,
                skipped: False,
            },
        )
        assert res.status_code == 422

    p1 = _register_and_complete(client, "user-dup", "dup@example.com", "Maya")
    assert p1["participant_code"] == "AIE001"

    # Duplicate registration blocked with 409
    dup_resp = client.post(
        "/api/participants/register",
        headers=auth_headers("user-dup", "dup@example.com"),
        json={
            "full_name": "Maya Full",
            "preferred_name": "Maya",
            "email": "dup@example.com",
            "is_18_plus": True,
            "preferred_languages": ["English"],
            "code_of_conduct_accepted": True,
        },
    )
    assert dup_resp.status_code == 409

    # Nor can a guest switch them off afterwards
    off = client.patch("/api/participants/me", headers=auth_headers("user-dup", "dup@example.com"), json={"consent_share_interests": False})
    assert off.status_code == 422


def test_locked_published_privacy_and_concurrent_admin_ops(client, test_repo):
    p1 = _register_and_complete(client, "u1", "u1@example.com", "Alice")
    p2 = _register_and_complete(client, "u2", "u2@example.com", "Bob")

    admin_uid = "admin-user"
    test_repo.set_user_role(admin_uid, "organiser")
    ah = auth_headers(admin_uid, "admin@example.com")

    # Check in both
    client.patch(f"/api/admin/participants/{p1['id']}", headers=ah, json={"checked_in": True})
    client.patch(f"/api/admin/participants/{p2['id']}", headers=ah, json={"checked_in": True})

    rounds = client.get("/api/admin/rounds", headers=ah).json()
    r1_id = rounds[0]["id"]

    # Before publishing, participant sees waiting message & cannot see draft
    m_before = client.get("/api/matches/current", headers=auth_headers("u1", "u1@example.com"))
    assert m_before.status_code == 200
    assert m_before.json()["matches"] == []
    assert "waiting" in m_before.json()["status_message"].lower()

    # Concurrent generate requests succeed cleanly without corrupting unique constraints
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [
            pool.submit(client.post, f"/api/admin/rounds/{r1_id}/generate", headers=ah, json={})
            for _ in range(4)
        ]
        codes = [f.result().status_code for f in futures]
    assert all(c == 200 for c in codes)

    # Lock round -> overwrite blocked with 409
    assert client.post(f"/api/admin/rounds/{r1_id}/lock", headers=ah).status_code == 200
    assert client.post(f"/api/admin/rounds/{r1_id}/generate", headers=ah, json={}).status_code == 409

    # Publish round -> participant sees match WITHOUT numerical score or peer email
    assert client.post(f"/api/admin/rounds/{r1_id}/publish", headers=ah).status_code == 200
    m_after = client.get("/api/matches/current", headers=auth_headers("u1", "u1@example.com")).json()
    assert len(m_after["matches"]) == 1
    match = m_after["matches"][0]
    assert "compatibility_score" not in match
    assert "score_breakdown" not in match
    assert match["partners"][0]["preferred_name"] == "Bob"
    assert "email" not in match["partners"][0]
    assert match["partners"][0]["mutual_contact"] is None

    # Attempting to overwrite published round fails with 409
    assert client.post(f"/api/admin/rounds/{r1_id}/generate", headers=ah, json={}).status_code == 409


def test_unexpected_server_error_returns_json_with_cors_headers(monkeypatch):
    """A crash must reach the browser as a readable error, not as "Failed to fetch"."""
    from fastapi.testclient import TestClient

    from app.main import app
    from app.routers import public

    def boom():
        raise RuntimeError("database unreachable")

    monkeypatch.setattr(public, "get_repo", boom)
    from app.config import get_settings

    origin = get_settings().cors_origins[0]
    with TestClient(app, raise_server_exceptions=False) as c:
        res = c.get("/api/event", headers={"Origin": origin})
    assert res.status_code == 500
    assert res.headers.get("access-control-allow-origin") == origin
    assert "try again" in res.json()["detail"]
