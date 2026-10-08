from pydantic import BaseModel, ConfigDict

from models.projects import RoleEnum


class AddProjectMember(BaseModel):
    user_id: int
    role: RoleEnum


class ProjectMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    project_id: int
    role: RoleEnum
