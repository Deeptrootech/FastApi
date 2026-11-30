def test_get_users_requires_login(test_client):
    response = test_client.get("/get_users")

    assert response.status_code == 401


def test_logged_in_user_can_get_users(test_client, test_user, admin_user, login):
    token = login(test_client, test_user)
    response = test_client.get(
        "/get_users",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert {user["username"] for user in response.json()} == {
        "test-user",
        "admin-user",
    }


def test_user_role_can_read_roles(test_client, test_user, login):
    token = login(test_client, test_user)
    response = test_client.get(
        "/roles",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200


def test_only_admin_can_create_role(test_client, test_user, admin_user, login):
    user_token = login(test_client, test_user)
    response = test_client.post(
        "/roles",
        json={"name": "editor"},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert response.status_code == 401

    admin_token = login(test_client, admin_user, password="admin-password")
    response = test_client.post(
        "/roles",
        json={"name": "editor"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "editor"
