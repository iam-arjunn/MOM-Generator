from fastapi import FastAPI
from config import settings

app=FastAPI()

@app.get("/information", tags=["Information"])
async def get_information():
    return {
        "name": settings.PROJECT_NAME,
        "description": settings.PROJECT_DESCRIPTION,
        "version": settings.PROJECT_VERSION
    }
