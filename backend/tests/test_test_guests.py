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
