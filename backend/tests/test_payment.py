from app.services.participant_builder import load_matchable_participants
from app.services.test_guests import TEST_GUEST_SCREENSHOT
from tests.conftest import auth_headers

_REGISTRATION = {
    "full_name": "Pay Tester",
    "preferred_name": "Pay",
    "email": "pay@example.com",
    "is_18_plus": True,
    "preferred_languages": ["English"],
    "code_of_conduct_accepted": True,
}


def _register_without_paying(client):
    h = auth_headers("payer-1", "pay@example.com")
    assert client.post("/api/participants/register", headers=h, json=_REGISTRATION).status_code == 201
    pers = client.post("/api/assessments/personality", headers=h, json={f"q{i}": 3 for i in range(1, 13)})
    assert pers.status_code == 200, pers.text
    prefs = client.post(
        "/api/assessments/preferences",
        headers=h,
        json={
            "conversation_depth": "mix",
            "initiation_style": "depends",
            "conversation_pace": "either",
            "event_goal": "new_friendships",
            "different_energy_openness": "no_preference",
        },
    )
    assert prefs.status_code == 200, prefs.text
    ints = client.post("/api/assessments/interests", headers=h, json={"interest_slugs": ["music", "travel", "movies-tv"]})
    assert ints.status_code == 200, ints.text
    return h


def test_upload_needs_a_registration(client):
    res = client.post("/api/participants/me/payment", headers=auth_headers("nobody", "n@example.com"), json={"screenshot": TEST_GUEST_SCREENSHOT})
    assert res.status_code == 404


def test_payment_comes_after_the_personality_test(client):
    h = auth_headers("early-1", "early@example.com")
    reg = {**_REGISTRATION, "email": "early@example.com"}
    assert client.post("/api/participants/register", headers=h, json=reg).status_code == 201
    res = client.post("/api/participants/me/payment", headers=h, json={"screenshot": TEST_GUEST_SCREENSHOT})
    assert res.status_code == 409
    me = client.get("/api/participants/me", headers=h).json()["participant"]
    assert me["assessment_complete"] is False and me["payment_submitted"] is False


def test_only_real_images_are_accepted(client):
    h = _register_without_paying(client)
    for bad in ("not an image", "data:image/png;base64,bm90IGEgcG5n", "data:text/html;base64,PGh0bWw+"):
        assert client.post("/api/participants/me/payment", headers=h, json={"screenshot": bad}).status_code == 422


def test_guests_are_seated_only_after_uploading_their_payment(client, test_repo):
    h = _register_without_paying(client)
    event = test_repo.get_active_event("beyond-the-bio")
    me = client.get("/api/participants/me", headers=h).json()["participant"]
    assert me["assessment_complete"] is True and me["payment_submitted"] is False
    assert [m.id for m in load_matchable_participants(test_repo, event["id"])] == []

    paid = client.post("/api/participants/me/payment", headers=h, json={"screenshot": TEST_GUEST_SCREENSHOT})
    assert paid.status_code == 200 and paid.json()["payment_submitted"] is True
    assert [m.id for m in load_matchable_participants(test_repo, event["id"])] == [me["id"]]


def test_only_organisers_can_see_a_screenshot(client, test_repo):
    h = _register_without_paying(client)
    client.post("/api/participants/me/payment", headers=h, json={"screenshot": TEST_GUEST_SCREENSHOT})
    pid = client.get("/api/participants/me", headers=h).json()["participant"]["id"]

    assert client.get(f"/api/admin/participants/{pid}/payment", headers=h).status_code == 403
    test_repo.set_user_role("organiser-1", "organiser")
    org = auth_headers("organiser-1", "org@example.com")
    res = client.get(f"/api/admin/participants/{pid}/payment", headers=org)
    assert res.status_code == 200 and res.json()["screenshot"] == TEST_GUEST_SCREENSHOT


def test_answers_can_be_reviewed_and_changed_until_payment_then_locked(client):
    h = _register_without_paying(client)
    mine = client.get("/api/assessments/mine", headers=h).json()
    assert mine["personality"] == {f"q{i}": 3 for i in range(1, 13)}
    assert mine["preferences"]["conversation_depth"] == "mix"
    assert sorted(mine["interest_slugs"]) == ["movies-tv", "music", "travel"]

    # Before paying: changing answers works
    assert client.post("/api/assessments/personality", headers=h, json={f"q{i}": 4 for i in range(1, 13)}).status_code == 200
    assert client.get("/api/assessments/mine", headers=h).json()["personality"]["q1"] == 4

    assert client.post("/api/participants/me/payment", headers=h, json={"screenshot": TEST_GUEST_SCREENSHOT}).status_code == 200

    # After paying: every answer endpoint refuses, and nothing changes
    assert client.post("/api/assessments/personality", headers=h, json={f"q{i}": 1 for i in range(1, 13)}).status_code == 409
    assert client.post(
        "/api/assessments/preferences",
        headers=h,
        json={"conversation_depth": "deep", "initiation_style": "depends", "conversation_pace": "either",
              "event_goal": "new_friendships", "different_energy_openness": "yes"},
    ).status_code == 409
    assert client.post("/api/assessments/interests", headers=h, json={"interest_slugs": ["music", "travel", "fashion"]}).status_code == 409
    mine = client.get("/api/assessments/mine", headers=h).json()
    assert mine["personality"]["q1"] == 4 and mine["preferences"]["conversation_depth"] == "mix"
