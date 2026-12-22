from langchain_google_genai import ChatGoogleGenerativeAI
from config import settings


def get_security_llm(api_key: str | None = None, model_name: str | None = None):
    resolved_key = (api_key or settings.GOOGLE_API_KEY or "").strip()
    resolved_model = (model_name or settings.MODEL_NAME or "gemini-2.5-flash").strip()
    if not resolved_key:
        raise ValueError("Missing Gemini API key. Configure it in the Settings panel.")

    return ChatGoogleGenerativeAI(
        model=resolved_model,
        google_api_key=resolved_key,
        temperature=0,
    )


def get_generation_llm(api_key: str | None = None, model_name: str | None = None):
    resolved_key = (api_key or settings.GOOGLE_API_KEY or "").strip()
    resolved_model = (model_name or settings.MODEL_NAME or "gemini-2.5-flash").strip()
    if not resolved_key:
        raise ValueError("Missing Gemini API key. Configure it in the Settings panel.")

    return ChatGoogleGenerativeAI(
        model=resolved_model,
        google_api_key=resolved_key,
        temperature=0,
    )
