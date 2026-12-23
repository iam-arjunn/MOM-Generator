import os

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from routes.generate import router
from routes.storage import router as storage_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.PROJECT_VERSION,
)


def _get_allowed_origins() -> list[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,https://iam-arjunn.github.io",
    )
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or ["https://iam-arjunn.github.io"]


ALLOWED_ORIGINS = _get_allowed_origins()

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],  # Allows X-Gemini-Api-Key and X-Gemini-Model
)


def _cors_headers(request: Request) -> dict:
    origin = request.headers.get("origin")
    if origin and origin in ALLOWED_ORIGINS:
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
        }
    return {}


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    detail = exc.detail
    if isinstance(detail, dict):
        error_type = detail.get("error", "HTTPException")
        message = detail.get("message", str(detail))
    else:
        error_type = "HTTPException"
        message = str(detail)

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "ok": False,
            "error": error_type,
            "message": message,
            "status": exc.status_code,
            "detail": detail,
        },
        headers=_cors_headers(request),
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_msg = str(exc)

    if "NOT_FOUND" in error_msg or "404" in error_msg:
        status_code = 404
        error_type = "ModelNotFound"
    elif "RESOURCE_EXHAUSTED" in error_msg or "429" in error_msg:
        status_code = 429
        error_type = "RateLimitExceeded"
    elif "API_KEY_INVALID" in error_msg or "401" in error_msg or "403" in error_msg:
        status_code = 401
        error_type = "InvalidAPIKey"
    else:
        status_code = 500
        error_type = type(exc).__name__

    return JSONResponse(
        status_code=status_code,
        content={
            "ok": False,
            "error": error_type,
            "message": error_msg,
            "status": status_code,
            "detail": {
                "error": error_type,
                "message": error_msg,
            },
        },
        headers=_cors_headers(request),
    )


app.include_router(router)
app.include_router(storage_router)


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
