from utils.text_utils import clean_text
from utils.validation import validate_input
from utils.prompt_injection import detect_prompt_injection
from utils.pii_masking import mask_pii

async def ai_pipeline(text: str):
    text = clean_text(text)
    text = validate_input(text)
    text = mask_pii(text)
    text = await detect_prompt_injection(text)
    # prompt = build_prompt(text)
    # response = call_ollama(prompt)
    # response = validate_response(response)
    return text