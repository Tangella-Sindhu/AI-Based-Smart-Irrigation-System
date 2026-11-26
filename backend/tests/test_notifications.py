def test_unread_notifications_are_returned(auth_client, seeded_data):
    response = auth_client.get("/notifications/")
    assert response.status_code == 200
    assert response.json()[0]["message"] == "Test notification"
    assert response.json()[0]["is_read"] is False


def test_mark_notification_read(auth_client):
    response = auth_client.post("/notifications/1/read")
    assert response.status_code == 200
    assert response.json() == {
        "message": "Notification marked as read",
        "notification_id": 1,
    }
