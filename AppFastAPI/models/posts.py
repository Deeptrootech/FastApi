"""
SQLAlchemy Post model
"""
from sqlalchemy import Column, Integer, String, TIMESTAMP, Boolean, text

from database import Base


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    content = Column(String, nullable=False)
    published = Column(Boolean, server_default='TRUE')
    genre = Column(String, nullable=False)
    # CURRENT_TIMESTAMP is supported by both PostgreSQL and the SQLite test DB.
    created_at = Column(TIMESTAMP(timezone=True), server_default=text('CURRENT_TIMESTAMP'))
    updated_at = Column(TIMESTAMP(timezone=True), server_default=text('CURRENT_TIMESTAMP'))
