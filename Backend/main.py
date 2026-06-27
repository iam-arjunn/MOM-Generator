from fastapi import FastAPI
from config import settings
from routes.generate import router

app=FastAPI()
app.include_router(router)

@app.get("/information", tags=["Information"])
async def get_information():
    return {
        "name": settings.PROJECT_NAME,
        "description": settings.PROJECT_DESCRIPTION,
        "version": settings.PROJECT_VERSION
    }
