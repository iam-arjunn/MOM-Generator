from pydantic import BaseModel
from models.meeting import ActionItem


class GenerateResponse(BaseModel):
    fileName: str
    fileSize: str
    meetingTitle: str
    meetingSummary: str
    decisions: list[str]
    actionItems: list[ActionItem]