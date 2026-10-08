from typing import List
from pydantic import BaseModel, ConfigDict, Field

from models.issues import PriorityEnum, StatusEnum


class CreateIssue(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    description: str = Field(max_length=100)
    priority: PriorityEnum
    status: StatusEnum = StatusEnum.OPEN
    assigned_to: int


class ResponseIssue(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    project_id: int | None
    id: int
    title: str
    description: str
    priority: PriorityEnum
    status: StatusEnum
    assigned_to_id: int


class ResponseIssueList(BaseModel):
    total: int
    data: List[ResponseIssue]


class ChangeIssueStatus(BaseModel):
    status: StatusEnum
