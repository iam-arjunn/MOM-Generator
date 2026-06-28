from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
from services.file_service import process_file
from services.pipeline_service import ai_pipeline
from services.text_service import process_text
from models.response import GenerateResponse

router = APIRouter(
    prefix="/generate",
    tags=["Generate"]
)

@router.post("/", status_code=status.HTTP_201_CREATED)
async def generate_mom(
    text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
) -> GenerateResponse:
    if not text and not file:
        raise HTTPException(status_code=400, detail="Either text or file must be provided.")

    if file:
        file_data = await process_file(file)

    if text:
        file_data = await process_text(text)

    llm_response = await ai_pipeline(file_data.content)

    return GenerateResponse(
        fileName= file_data.fileName,
        fileSize= file_data.size,
        meetingTitle=llm_response.title,
        meetingSummary= llm_response.executive_summary,
        decisions=llm_response.decisions,
        actionItems=llm_response.action_items
    )

