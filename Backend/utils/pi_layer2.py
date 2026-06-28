from utils.llm_helper import get_security_llm
from utils.prompt_helper import load_prompt
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel
from utils.prompt_helper import load_prompt

class PromptInjectionResponse(BaseModel):
    is_prompt_injection: bool
    confidence: int
    reason: str

async def injection_layer2(transcript: str) -> PromptInjectionResponse:
    system_prompt = load_prompt("prompt_injection.txt")
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            ("human", "{transcript}")
        ]
    )

    llm = get_security_llm()

    structured_llm = llm.with_structured_output(
        PromptInjectionResponse
    )

    chain = prompt | structured_llm

    response = chain.invoke(
        {
            "transcript": transcript
        }
    )

    return response