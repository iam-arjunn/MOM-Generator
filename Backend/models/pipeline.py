
from pydantic import BaseModel

class PipelineStep(BaseModel):
    name: str
    status: str
    duration_ms: int | None = None
