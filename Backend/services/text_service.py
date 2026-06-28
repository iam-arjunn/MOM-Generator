from utils.size_utils import format_size
from models.file import FileResponse

async def process_text(text: str) -> FileResponse:
    return FileResponse(
        fileName="-",
        fileSize=format_size(len(text.encode("utf-8"))),
        content=text
    )