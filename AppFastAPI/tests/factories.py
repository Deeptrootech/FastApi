"""Django-style factories for SQLAlchemy test objects."""

import factory

from models.posts import Post
from models.users import Role, User
from utils.hashing import hash_password


class SQLAlchemyFactory(factory.alchemy.SQLAlchemyModelFactory):
    class Meta:
        abstract = True
        sqlalchemy_session = None
        sqlalchemy_session_persistence = "commit"


class RoleFactory(SQLAlchemyFactory):
    class Meta:
        model = Role

    name = factory.Sequence(lambda number: f"role-{number}")


class UserFactory(SQLAlchemyFactory):
    class Meta:
        model = User

    full_name = factory.Faker("name")
    username = factory.Sequence(lambda number: f"user-{number}")
    email = factory.LazyAttribute(lambda user: f"{user.username}@example.com")
    hashed_password = factory.LazyFunction(lambda: hash_password("test-password"))
    disabled = False
    role = factory.SubFactory(RoleFactory)


class PostFactory(SQLAlchemyFactory):
    class Meta:
        model = Post

    title = factory.Sequence(lambda number: f"Test post {number}")
    content = factory.Faker("paragraph")
    genre = "testing"
