from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
from services.file_service import process_file
from services.pipeline_service import ai_pipeline
from services.text_service import process_text


router = APIRouter(
    prefix="/generate",
    tags=["Generate"]
)

@router.post("/", status_code=status.HTTP_201_CREATED)
async def generate_mom(
    text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    if not text and not file:
        raise HTTPException(status_code=400, detail="Either text or file must be provided.")

    if file:
        response = await process_file(file)

    if text:
        response = await process_text(text)
    response = await ai_pipeline(response.content)
    return response
