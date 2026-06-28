
from pydantic import BaseModel
from models.meeting import ActionItem
from models.pipeline import PipelineStep

class GenerateResponse(BaseModel):
    fileName: str
    fileSize: str
    processingTime: float
    model: str
    pipeline: list[PipelineStep]
    meetingTitle: str
    meetingSummary: str
    totalDuration: str | None
    decisions: list[str]
    actionItems: list[ActionItem]
