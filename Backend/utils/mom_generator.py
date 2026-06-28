from utils.llm_helper import get_security_llm
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel
from utils.prompt_helper import load_prompt
from utils.llm_helper import get_generation_llm
from services.retry_service import invoke_with_retry


class ActionItem(BaseModel):
    owner: str
    task: str
    due_date: str | None

class MeetingResponse(BaseModel):
    title: str
    executive_summary: str
    decisions: list[str]
    action_items: list[ActionItem]

async def mom_generator(transcript: str) -> MeetingResponse:

    system_prompt = load_prompt("mom_prompt.txt")

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            ("human", "{transcript}")
        ]
    )
    llm = get_generation_llm()

    structured_llm = llm.with_structured_output(
        MeetingResponse
    )

    chain = prompt | structured_llm
    response = await invoke_with_retry(
        chain,
        {
            "transcript": transcript
            }
            )

    return response