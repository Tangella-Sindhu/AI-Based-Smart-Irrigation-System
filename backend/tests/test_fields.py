def test_list_fields_returns_owned_fields(auth_client, seeded_data):
    response = auth_client.get("/fields/")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["field_name"] == "North Field"


def test_create_field_rejects_invalid_location(auth_client):
    response = auth_client.post(
        "/fields/",
        json={
            "field_name": "Invalid Field",
            "crop_name": "Rice",
            "area": 1.0,
            "state_id": 999,
            "district_id": 999,
            "village_id": 999,
            "soil_name": "Alluvial",
            "water_source": "Borewell",
            "irrigation_method": "Drip Irrigation",
        },
    )
    assert response.status_code == 400
    assert "Invalid location selection" in response.json()["detail"]
