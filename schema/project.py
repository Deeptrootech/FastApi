from typing import List
from pydantic import BaseModel, ConfigDict, Field


class ListProject(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str


class ProjectList(BaseModel):
    total: int
    data: List[ListProject]


class CreateProject(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str = Field(max_length=100)
