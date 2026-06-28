import re


def extract_meeting_duration(transcript: str) -> str | None:
    """
    Extracts the last timestamp from the transcript.

    Supports:
    [00:00]
    00:00
    00:00:00
    """

    pattern = r"\b(\d{1,2}:\d{2}(?::\d{2})?)\b"

    matches = re.findall(pattern, transcript)

    if not matches:
        return None

    return matches[-1]