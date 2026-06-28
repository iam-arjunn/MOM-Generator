from fastapi import UploadFile
from models.file import FileResponse
from utils.file_utils import extract_content, file_size

async def process_file(file: UploadFile) -> FileResponse:
    size = await file_size(file)
    content = await extract_content(file)

    return FileResponse(
        fileName=file.filename,
        fileSize=size,
        content=content
    )