from tests.conftest import auth_headers


def _registration(n: int) -> dict:
    return {
        "full_name": f"Spam Guest {n}",
        "preferred_name": f"Spam{n}",
        "email": f"spam{n}@example.com",
        "is_18_plus": True,
        "preferred_languages": ["English"],
        "code_of_conduct_accepted": True,
    }


def test_one_address_cannot_register_guests_in_bulk(client):
    codes = [
        client.post(
            "/api/participants/register",
            headers=auth_headers(f"spam-{n}", f"spam{n}@example.com"),
            json=_registration(n),
        ).status_code
        for n in range(41)
    ]
    assert codes[:40] == [201] * 40
    assert codes[40] == 429


def test_one_address_cannot_upload_payment_screenshots_in_bulk(client):
    h = auth_headers("nobody", "n@example.com")
    # The limit counts attempts, so even refused uploads use it up
    codes = [client.post("/api/participants/me/payment", headers=h, json={"screenshot": "x"}).status_code for _ in range(41)]
    assert 429 not in codes[:40]
    assert codes[40] == 429
