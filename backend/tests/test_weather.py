def test_weather_requires_authentication(client):
    response = client.get("/weather/current/1")
    assert response.status_code == 401


def test_weather_returns_not_found_for_unknown_field(auth_client):
    response = auth_client.get("/weather/current/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Field not found"
