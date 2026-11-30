def post_payload(title="Test post"):
    return {
        "title": title,
        "content": "Test content",
        "genre": "testing",
    }


def test_user_role_cannot_create_or_read_post(test_client, test_user, login):
    token = login(test_client, test_user)
    headers = {"Authorization": f"Bearer {token}"}

    response = test_client.post(
        "/create_post",
        json=post_payload(),
        headers=headers,
    )

    assert response.status_code == 401

    response = test_client.get("/read_posts", headers=headers)
    assert response.status_code == 401

    response = test_client.get("/read_posts/1", headers=headers)
    assert response.status_code == 401


def test_admin_role_create_and_read_post(test_client, admin_user, login):
    token = login(test_client, admin_user)
    headers = {"Authorization": f"Bearer {token}"}

    response = test_client.post(
        "/create_post",
        json=post_payload(),
        headers=headers,
    )

    assert response.status_code == 201
    post = response.json()
    assert post["title"] == "Test post"

    response = test_client.get("/read_posts", headers=headers)
    assert response.status_code == 200
    assert response.json()[0]["title"] == "Test post"

    response = test_client.get(f"/read_posts/{post['id']}", headers=headers)
    assert response.status_code == 200
    assert response.json()["id"] == post["id"]

def test_duplicate_post_is_rejected(test_client, admin_user, login):
    token = login(test_client, admin_user)
    headers = {"Authorization": f"Bearer {token}"}

    test_client.post("/create_post", json=post_payload(), headers=headers)
    response = test_client.post("/create_post", json=post_payload(), headers=headers)

    assert response.status_code == 400
    assert response.json() == {"detail": "post name already exists."}


def test_post_creation_requires_login(test_client):
    response = test_client.post("/create_post", json=post_payload())

    assert response.status_code == 401


def test_missing_post_returns_bad_request(test_client, admin_user, login):
    token = login(test_client, admin_user)
    headers = {"Authorization": f"Bearer {token}"}
    response = test_client.get("/read_posts/999", headers=headers)

    assert response.status_code == 400
    assert response.json() == {"detail": "post Id does not exists."}
