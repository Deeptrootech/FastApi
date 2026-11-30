"""Shared pytest fixtures for database and API tests."""

import os
from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from database import get_db
from main import app
from models.users import User
from tests.database import (
    create_test_database,
    drop_test_database,
    TestingSessionLocal,
)
from tests.factories import PostFactory, RoleFactory, UserFactory
from utils.hashing import hash_password

os.environ.setdefault("ENABLE_EMAIL_NOTIFICATIONS", "false")


@pytest.fixture
def db_session() -> Generator[Session, None, None]:
    """Create a clean database session for one test."""

    drop_test_database()
    create_test_database()

    session = TestingSessionLocal()
    for factory in (RoleFactory, UserFactory, PostFactory):
        factory._meta.sqlalchemy_session = session

    try:
        yield session
    finally:
        session.close()
        drop_test_database()


@pytest.fixture
def test_client(db_session: Session):
    """Create a test client that uses the override_get_db fixture to return a session."""

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def test_user(db_session: Session) -> User:
    return UserFactory(
        full_name="Test User",
        username="test-user",
        email="test@example.com",
        hashed_password=hash_password("test-password"),
        role=RoleFactory(name="user"),
    )


@pytest.fixture
def admin_user(db_session: Session) -> User:
    return UserFactory(
        full_name="Admin User",
        username="admin-user",
        email="admin@example.com",
        hashed_password=hash_password("admin-password"),
        role=RoleFactory(name="admin"),
    )


@pytest.fixture
def login():
    def login_user(test_client: TestClient, user: User, password: str = "test-password"):
        response = test_client.post(
            "/login",
            data={"username": user.username, "password": password},
        )
        assert response.status_code == 200
        return response.json()["access_token"]

    return login_user
