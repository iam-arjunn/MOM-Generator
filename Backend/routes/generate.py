from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from services.file_extractor import extract_txt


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
        if file.filename.endswith(".txt"):
            content = await extract_txt(file)
            return {"message": "MOM generated from text file","fileName":file.filename, "content": content}
        elif file.filename.endswith(".docx"):
            content = await file.read()
            doc = Document(io.BytesIO(content))
            text = "\n".join([para.text for para in doc.paragraphs])
            return {"message": "MOM generated from DOCX file", "text": text}
        else:
            raise HTTPException(status_code=400, detail="Invalid file type. ")

    if text:
        return {"message": "MOM generated from text", "text": text}