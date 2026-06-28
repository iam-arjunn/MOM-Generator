from docx import Document
import io
from fastapi import UploadFile, HTTPException
import pypandoc
import subprocess
import tempfile
import os
from docx import Document
import fitz 
import io

async def file_size(file: UploadFile) -> str:
    content = await file.read()
    size_bytes = len(content)
    await file.seek(0)
    if size_bytes < 1024:
        return f"{size_bytes} B"
    elif size_bytes < 1024 ** 2:
        return f"{size_bytes / 1024:.2f} KB"
    elif size_bytes < 1024 ** 3:
        return f"{size_bytes / (1024 ** 2):.2f} MB"
    elif size_bytes < 1024 ** 4:
        return f"{size_bytes / (1024 ** 3):.2f} GB"
    else:
        return f"{size_bytes / (1024 ** 4):.2f} TB"

async def extract_content(file:UploadFile) ->str:
    if file:
        if file.filename.endswith(".txt") or file.filename.endswith(".TXT"):
            content = await extract_from_txt(file)
            return content
        elif file.filename.endswith(".docx") or file.filename.endswith(".DOCX"):
            content = await extract_from_docx(file)
            return content
        elif file.filename.endswith(".pdf") or file.filename.endswith(".PDF"):
            return await extract_from_pdf(file)
        raise HTTPException(status_code=400, detail="Only .txt, .pdf and .docx files are supported.")

async def extract_from_txt(file: UploadFile) -> str:
    content = await file.read()
    text = content.decode("utf-8")
    return text

async def extract_from_docx(file: UploadFile) -> str:
    content = await file.read()
    doc = Document(io.BytesIO(content))
    await file.seek(0)
    full_text = [paragraph.text for paragraph in doc.paragraphs]
    text = '\n'.join(full_text)
    return text

async def extract_from_pdf(file: UploadFile) -> str:
    content = await file.read()
    pdf = fitz.open(stream=content, filetype="pdf")

    text = ""
    for page in pdf:
        text += page.get_text()

    await file.seek(0)
    pdf.close()

    return text