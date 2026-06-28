import re


def clean_text(text: str) -> str:
    # Convert Windows newlines
    text = text.replace("\r\n", "\n")
    # Convert tabs to spaces
    text = text.replace("\t", " ")
    # Collapse multiple spaces
    text = re.sub(r"[ ]{2,}", " ", text)
    # Collapse multiple blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Strip each line
    lines = [line.strip() for line in text.split("\n")]
    # Remove empty lines
    lines = [line for line in lines if line]
    return "\n".join(lines).strip()