def test_recommendation_requires_weather_data(auth_client, db_session, seeded_data):
    db_session.delete(seeded_data["weather"])
    db_session.commit()
    response = auth_client.get("/irrigation/recommendation/1")
    assert response.status_code == 503
    assert "Weather data is not available" in response.json()["detail"]


def test_log_irrigation_requires_amount(auth_client):
    response = auth_client.post("/prediction/1/log-irrigation", json={})
    assert response.status_code == 400
    assert response.json()["detail"] == "amount_mm is required"
