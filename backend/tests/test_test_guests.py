from tests.conftest import auth_headers
from tests.test_api_security import _register_and_complete


def _organiser(test_repo):
    test_repo.set_user_role("organiser-1", "organiser")
    return auth_headers("organiser-1", "org@example.com")


def test_test_guests_fill_the_seats_get_seated_and_leave_real_guests_alone(client, test_repo):
    real = [_register_and_complete(client, f"real-{i}", f"real{i}@example.com", f"Real{i}")["id"] for i in range(2)]
    h = _organiser(test_repo)

    added = client.post("/api/admin/test-guests", headers=h)
    assert added.status_code == 200, added.text
    assert added.json() == {"added": 34}
    # Adding again finds no free seats
    assert client.post("/api/admin/test-guests", headers=h).json() == {"added": 0}

    rnd = client.get("/api/admin/rounds", headers=h).json()[0]
    gen = client.post(f"/api/admin/rounds/{rnd['id']}/generate", headers=h, json={})
    assert gen.status_code == 200, gen.text
    assert [len(m["members"]) for m in gen.json()["matches"]] == [4] * 9
    assert all(m["compatibility_score"] is not None for m in gen.json()["matches"])

    removed = client.delete("/api/admin/test-guests", headers=h)
    assert removed.json() == {"removed": 34}
    left = [p["id"] for p in test_repo.list_participants(rnd["event_id"])]
    assert sorted(left) == sorted(real)


def test_test_guests_refused_once_tables_are_published(client, test_repo):
    for i in range(4):
        _register_and_complete(client, f"real-{i}", f"real{i}@example.com", f"Real{i}")
    h = _organiser(test_repo)
    rnd = client.get("/api/admin/rounds", headers=h).json()[0]
    client.post(f"/api/admin/rounds/{rnd['id']}/generate", headers=h, json={})
    client.post(f"/api/admin/rounds/{rnd['id']}/lock", headers=h)
    assert client.post(f"/api/admin/rounds/{rnd['id']}/publish", headers=h).status_code == 200

    res = client.post("/api/admin/test-guests", headers=h)
    assert res.status_code == 409


def test_only_organisers_can_add_test_guests(client):
    res = client.post("/api/admin/test-guests", headers=auth_headers("someone", "someone@example.com"))
    assert res.status_code == 403


def test_overview_counts_tables_of_four(client, test_repo):
    res = client.get("/api/admin/overview", headers=_organiser(test_repo))
    assert res.status_code == 200, res.text
    assert res.json()["metrics"]["available_tables"] == 9  # 36 seats, tables of 4


def test_one_bad_test_guest_address_is_skipped_and_cleaned_up(client, test_repo, monkeypatch):
    """A leftover login the auth service can't read once made every click fail with "failed to fetch"."""
    from app.routers import assessments

    h = _organiser(test_repo)
    real_submit = assessments.submit_personality_responses
    calls = {"n": 0}

    def flaky_submit(*args, **kwargs):
        calls["n"] += 1
        if calls["n"] == 1:
            raise RuntimeError("auth service could not read this login")
        return real_submit(*args, **kwargs)

    monkeypatch.setattr("app.services.test_guests.submit_personality_responses", flaky_submit)
    added = client.post("/api/admin/test-guests", headers=h)
    assert added.status_code == 200, added.text
    assert added.json() == {"added": 36}
    emails = {p["email"] for p in test_repo.list_participants(client.get("/api/admin/rounds", headers=h).json()[0]["event_id"])}
    assert "guest01@testguest.example.com" not in emails  # the half-made guest was removed
    assert len(emails) == 36


def test_adding_test_guests_reports_a_readable_error_when_every_sign_up_fails(client, test_repo, monkeypatch):
    h = _organiser(test_repo)

    def broken(*args, **kwargs):
        raise RuntimeError("auth service down")

    monkeypatch.setattr("app.services.test_guests.submit_personality_responses", broken)
    res = client.post("/api/admin/test-guests", headers=h)
    assert res.status_code == 502
    assert "failed in a row" in res.json()["detail"]
    assert test_repo.list_participants(client.get("/api/admin/rounds", headers=h).json()[0]["event_id"]) == []
