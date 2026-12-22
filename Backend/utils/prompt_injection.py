from fastapi import HTTPException
from utils.pi_layer1 import injection_layer1
from utils.pi_layer2 import injection_layer2


async def detect_prompt_injection(
    text: str,
    api_key: str | None = None,
    model_name: str | None = None,
):
    response1 = injection_layer1(text)
    if not response1.is_safe:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Prompt Injection detected in Layer 1",
                "matches": response1.matches,
            },
        )
    response2 = await injection_layer2(text, api_key=api_key, model_name=model_name)
    if response2.is_prompt_injection:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Prompt Injection detected in Layer 2",
                "confidence": response2.confidence,
                "reason": response2.reason,
            },
        )
    return text
