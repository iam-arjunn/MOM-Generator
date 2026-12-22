import time
from config import settings
from utils.text_utils import clean_text
from utils.validation import validate_input
from utils.prompt_injection import detect_prompt_injection
from utils.pii_masking import mask_pii
from utils.mom_generator import mom_generator
from models.pipeline import PipelineStep


async def ai_pipeline(
    text: str,
    api_key: str | None = None,
    model_name: str | None = None,
):
    active_model = (model_name or settings.MODEL_NAME or "gemini-2.5-flash").strip()
    steps = []
    start = time.perf_counter()

    s = time.perf_counter()
    text = clean_text(text)
    steps.append(PipelineStep(name="Text Cleaning", status="Completed", duration_ms=round((time.perf_counter() - s) * 1000)))

    s = time.perf_counter()
    text = validate_input(text)
    steps.append(PipelineStep(name="Input Validation", status="Completed", duration_ms=round((time.perf_counter() - s) * 1000)))

    s = time.perf_counter()
    text = await detect_prompt_injection(text, api_key=api_key, model_name=active_model)
    steps.append(PipelineStep(name="Prompt Injection Detection", status="Completed", duration_ms=round((time.perf_counter() - s) * 1000)))

    s = time.perf_counter()
    text = mask_pii(text)
    steps.append(PipelineStep(name="PII Masking", status="Completed", duration_ms=round((time.perf_counter() - s) * 1000)))

    s = time.perf_counter()
    meeting = await mom_generator(text, api_key=api_key, model_name=active_model)
    steps.append(PipelineStep(name="Meeting Minutes Generation", status="Completed", duration_ms=round((time.perf_counter() - s) * 1000)))

    return {
        "meeting": meeting,
        "pipeline": steps,
        "processing_time": round(time.perf_counter() - start, 2),
        "model": active_model,
    }
