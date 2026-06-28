from pydantic import BaseModel


class ActionItem(BaseModel):
    owner: str
    task: str
    due_date: str | None = None


class MeetingResponse(BaseModel):
    title: str
    executive_summary: str
    total_duration: str | None = None
    decisions: list[str]
    action_items: list[ActionItem]