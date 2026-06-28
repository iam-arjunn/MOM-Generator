from fastapi import HTTPException


MIN_LENGTH = 20
MAX_LENGTH = 150_000


def validate_input(text: str) -> str:

    if text is None:
        raise HTTPException(
            status_code=400,
            detail="Transcript is required."
        )

    text = text.strip()

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Transcript cannot be empty."
        )

    if len(text) < MIN_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Transcript must contain at least {MIN_LENGTH} characters."
        )

    if len(text) > MAX_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Transcript exceeds the maximum limit of {MAX_LENGTH} characters."
        )

    return text