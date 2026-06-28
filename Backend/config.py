from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    GOOGLE_API_KEY: str = Field(alias="GoogleAPIKey")
    MODEL_NAME: str = Field(alias="ModelName")
    PROJECT_NAME: str = Field(alias="ProjectName")
    PROJECT_DESCRIPTION: str = Field(alias="ProjectDescription")
    PROJECT_VERSION: str = Field(alias="ProjectVersion")

    class Config:
        env_file = ".env"

settings = Settings()