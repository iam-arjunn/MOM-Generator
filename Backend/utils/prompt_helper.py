from pathlib import Path

# Backend/
BASE_DIR = Path(__file__).resolve().parent.parent

PROMPT_DIR = BASE_DIR / "prompts"


def load_prompt(prompt_name: str) -> str:
    prompt_path = PROMPT_DIR / prompt_name

    with open(prompt_path, "r", encoding="utf-8") as file:
        return file.read()