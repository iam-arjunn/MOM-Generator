from docx import Document
import io
from fastapi import UploadFile

async def extract_txt(file: UploadFile) -> str:
    content = await file.read()
    text = content.decode("utf-8")
    return {"message": "MOM generated from file", "text": text}