def test_login_returns_access_token(test_client, test_user):
    response = test_client.post(
        "/login",
        data={"username": test_user.username, "password": "test-password"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]


def test_login_rejects_invalid_password(test_client, test_user):
    response = test_client.post(
        "/login",
        data={"username": test_user.username, "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid credentials"}


def test_signup_creates_user(test_client, test_user):
    response = test_client.post(
        "/signup",
        data={
            "username": "new-user",
            "role_id": str(test_user.role_id),
            "email": "new@example.com",
            "full_name": "New User",
            "password": "new-password",
            "disabled": "false",
        },
        files={"file_upload": ("avatar.txt", b"test file", "text/plain")},
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]


def test_signup_rejects_duplicate_email(test_client, test_user):
    response = test_client.post(
        "/signup",
        data={
            "username": "another-user",
            "role_id": str(test_user.role_id),
            "email": test_user.email,
            "full_name": "Another User",
            "password": "new-password",
            "disabled": "false",
        },
        files={"file_upload": ("avatar.txt", b"test file", "text/plain")},
    )

    assert response.status_code == 400
    assert response.json() == {"detail": "Email already registered"}
