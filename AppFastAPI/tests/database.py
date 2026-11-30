"""Database configuration used only by the test suite."""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base

TEST_DATABASE_URL = "sqlite://"

# Create a SQLAlchemy engine
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

# Create a sessionmaker to manage sessions
TestingSessionLocal = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)


def create_test_database() -> None:
    Base.metadata.create_all(bind=test_engine)


def drop_test_database() -> None:
    Base.metadata.drop_all(bind=test_engine)

