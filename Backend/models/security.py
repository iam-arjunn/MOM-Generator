from pydantic import BaseModel

class PromptInjectionResponse(BaseModel):
    is_prompt_injection: bool
    confidence: int
    reason: str
