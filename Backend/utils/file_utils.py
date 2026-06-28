from docx import Document
import io
from fastapi import UploadFile, HTTPException
import pypandoc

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
        if file.filename.endswith(".txt"):
            content = await extract_from_txt(file)
            return content
        elif file.filename.endswith(".doc"):
            content = await extract_from_doc(file)
            return content
        elif file.filename.endswith(".docx"):
            content = await extract_from_docx(file)
            return content
        raise HTTPException(status_code=400, detail="Invalid file type.")

async def extract_from_txt(file: UploadFile) -> str:
    content = await file.read()
    text = content.decode("utf-8")
    return text

async def extract_from_doc(file: UploadFile) -> str:
    text = pypandoc.convert_file(file, "plain")
    return text

async def extract_from_docx(file: UploadFile) -> str:
    doc = Document(file)
    full_text = [paragraph.text for paragraph in doc.paragraphs]
    text = '\n'.join(full_text)
    return text