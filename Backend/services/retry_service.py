import asyncio
from typing import Any


async def invoke_with_retry(
    chain,
    payload: dict,
    max_retries: int = 3,
    delay: float = 1.0,
) -> Any:
    """
    Invoke a LangChain chain with retry logic.
    """

    last_exception = None

    for attempt in range(1, max_retries + 1):

        try:

            response = await chain.ainvoke(payload)

            return response

        except Exception as e:
            last_exception = e
            print(f"Attempt {attempt} failed: {e}")

            if attempt < max_retries:
                await asyncio.sleep(delay)

    raise last_exception