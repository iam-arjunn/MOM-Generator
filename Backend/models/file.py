from pydantic import BaseModel
class FileResponse(BaseModel):
    fileName: str
    fileSize: str
    content: str