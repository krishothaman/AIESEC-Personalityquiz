def test_health_answers_get_and_head(client):
    assert client.get("/api/health").json()["status"] == "ok"
    # Uptime monitors ping with HEAD; a 405 here would show the backend as down
    assert client.head("/api/health").status_code == 200
