from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ResponseActivity(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    issue_id: int
    action_type: str
    performed_by_id: int
    metadata_: str
    timestamp: datetime
