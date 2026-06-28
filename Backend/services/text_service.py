from fastapi import UploadFile
from pydantic import BaseModel
from utils.size_utils import format_size

class FileResponse(BaseModel):
    fileName: str
    size: str
    content: str

async def process_text(text:str ) -> FileResponse:
    return FileResponse(
        fileName="-",
        size= format_size(len(text.encode("utf-8"))),
        content= text
    )
    