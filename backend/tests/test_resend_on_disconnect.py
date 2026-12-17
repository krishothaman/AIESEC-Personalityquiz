import httpx

from app.db import ResendOnDisconnect


class _DropsFirst(httpx.BaseTransport):
    def __init__(self):
        self.calls = 0

    def handle_request(self, request):
        self.calls += 1
        if self.calls == 1:
            raise httpx.RemoteProtocolError("Server disconnected", request=request)
        return httpx.Response(201, json={"ok": True})


def test_a_dropped_connection_is_resent_once():
    inner = _DropsFirst()
    client = httpx.Client(transport=ResendOnDisconnect(inner))
    res = client.post("https://db.example/rest/v1/participants", json={"a": 1})
    assert res.status_code == 201
    assert inner.calls == 2
