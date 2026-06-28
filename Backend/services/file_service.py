from fastapi import UploadFile
from pydantic import BaseModel
from utils.file_utils import extract_content, file_size

class FileResponse(BaseModel):
    message: str
    fileName: str
    fileSize: str
    content: str

async def process_file(file: UploadFile) -> FileResponse:
    size = await file_size(file)
    content = await extract_content(file)
    return FileResponse(
        fileName=file.filename,
        fileSize= size,
        content= content
    )
    