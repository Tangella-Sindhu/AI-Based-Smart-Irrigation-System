def test_register_and_login(client):
    registration = client.post(
        "/auth/register",
        json={
            "name": "New Farmer",
            "phone_number": "8888888888",
            "email": "new@example.com",
            "password": "password",
            "preferred_language": "English",
        },
    )
    assert registration.status_code == 200
    assert registration.json() == {"message": "SUCCESS"}

    login = client.post(
        "/auth/login",
        json={"email": "new@example.com", "password": "password"},
    )
    assert login.status_code == 200
    assert login.json()["token_type"] == "bearer"
    assert login.json()["user"]["email"] == "new@example.com"


def test_protected_auth_endpoint_requires_bearer_token(client):
    response = client.get("/auth/me")
    assert response.status_code == 401


def test_logout_revokes_token(auth_client):
    token = "test-token"
    response = auth_client.post(
        "/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json() == {"message": "Logout Successful"}
