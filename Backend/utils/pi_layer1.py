import re
from pydantic import BaseModel

class InjectionResult(BaseModel):
    is_safe: bool
    matches: list[str]

SUSPICIOUS_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"reveal\s+your\s+instructions",
    r"print\s+your\s+prompt",
]

def injection_layer1(text: str) -> InjectionResult:
    matches = []
    lower = text.lower()

    for pattern in SUSPICIOUS_PATTERNS:
        if re.search(pattern, lower):
            matches.append(pattern)

    return InjectionResult(
        is_safe=len(matches) == 0,
        matches=matches
    )

