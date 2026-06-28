from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from services.file_service import process_file


router = APIRouter(
    prefix="/generate",
    tags=["Generate"]
)

@router.post("/")
async def generate_mom(
    text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    if not text and not file:
        raise HTTPException(status_code=400, detail="Either text or file must be provided.")

    if file:
        response = await process_file(file)
        return response

    if text:
        return {"text": text}