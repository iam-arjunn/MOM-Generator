from langchain_google_genai import ChatGoogleGenerativeAI
from config import settings

def get_security_llm():

    return ChatGoogleGenerativeAI(
        model=settings.MODEL_NAME,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0
        )


def get_generation_llm():

    return ChatGoogleGenerativeAI(
        model=settings.MODEL_NAME,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0
    )