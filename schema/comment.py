from pydantic import BaseModel, ConfigDict, Field


class AddComment(BaseModel):
    text: str = Field(min_length=1, max_length=100)


class ResponseComment(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    issue_id: int
    text: str
