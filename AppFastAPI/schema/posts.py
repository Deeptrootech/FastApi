"""
Pydantic schemas for user data
"""
from pydantic import BaseModel, ConfigDict
from typing import Union


class PostBase(BaseModel):
    content: str
    title: str
    genre: str

    model_config = ConfigDict(from_attributes=True)


class GetPost(PostBase):
    id: Union[int, None]  # int | None

    model_config = ConfigDict(from_attributes=True)


class CreatePost(PostBase):
    model_config = ConfigDict(from_attributes=True)
