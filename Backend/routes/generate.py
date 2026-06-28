
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
from services.file_service import process_file
from services.pipeline_service import ai_pipeline
from services.text_service import process_text
from models.response import GenerateResponse

router=APIRouter(prefix="/generate",tags=["Generate"])

@router.post("/",status_code=status.HTTP_201_CREATED,response_model=GenerateResponse)
async def generate_mom(text:Optional[str]=Form(None),file:Optional[UploadFile]=File(None)):
    if not text and not file:
        raise HTTPException(status_code=400,detail="Either text or file must be provided.")

    if file:
        file_data=await process_file(file)
    else:
        file_data=await process_text(text)

    result=await ai_pipeline(file_data.content)
    meeting=result["meeting"]

    return GenerateResponse(
        fileName=file_data.fileName,
        fileSize=file_data.fileSize,
        processingTime=result["processing_time"],
        model=result["model"],
        pipeline=result["pipeline"],
        meetingTitle=meeting.title,
        meetingSummary=meeting.executive_summary,
        totalDuration=meeting.total_duration,
        decisions=meeting.decisions,
        actionItems=meeting.action_items
    )
