from langchain_core.prompts import ChatPromptTemplate
from utils.llm_helper import get_security_llm
from utils.prompt_helper import load_prompt
from models.security import PromptInjectionResponse


async def injection_layer2(
    transcript: str,
    api_key: str | None = None,
    model_name: str | None = None,
) -> PromptInjectionResponse:
    system_prompt = load_prompt("prompt_injection.txt")
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            ("human", "{transcript}"),
        ]
    )

    llm = get_security_llm(api_key=api_key, model_name=model_name)
    structured_llm = llm.with_structured_output(PromptInjectionResponse)
    chain = prompt | structured_llm

    response = chain.invoke({"transcript": transcript})
    return response
