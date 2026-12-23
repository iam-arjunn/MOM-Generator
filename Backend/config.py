from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    GOOGLE_API_KEY: str = Field(default="", alias="GoogleAPIKey")
    MODEL_NAME: str = Field(default="gemini-3.5-flash-lite", alias="ModelName")
    PROJECT_NAME: str = Field(default="AI MOM Generator", alias="ProjectName")
    PROJECT_DESCRIPTION: str = Field(
        default="Generate structured Minutes of Meeting using user-configured Gemini API keys.",
        alias="ProjectDescription",
    )
    PROJECT_VERSION: str = Field(default="2.0.0", alias="ProjectVersion")

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
