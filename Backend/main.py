from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routes.generate import router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.PROJECT_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://iam-arjunn.github.io",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],  # Allows X-Gemini-Api-Key and X-Gemini-Model
)

app.include_router(router)


@app.get("/information", tags=["Information"])
async def get_information():
    return {
        "name": settings.PROJECT_NAME,
        "description": settings.PROJECT_DESCRIPTION,
        "version": settings.PROJECT_VERSION,
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "version": settings.PROJECT_VERSION}
