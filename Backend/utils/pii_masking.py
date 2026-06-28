import re
import spacy

nlp = spacy.load("en_core_web_sm")

EMAIL_PATTERN = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'
PHONE_PATTERN = r'(\+91[- ]?)?[6-9]\d{9}\b'
AADHAAR_PATTERN = r'\b\d{4}\s?\d{4}\s?\d{4}\b'
PAN_PATTERN = r'\b[A-Z]{5}[0-9]{4}[A-Z]\b'
PASSPORT_PATTERN = r'\b[A-PR-WYa-pr-wy][1-9]\d{6}\b'
IFSC_PATTERN = r'\b[A-Z]{4}0[A-Z0-9]{6}\b'
ACCOUNT_PATTERN = r'\b\d{9,18}\b'
IP_PATTERN = r'\b(?:\d{1,3}\.){3}\d{1,3}\b'
URL_PATTERN = r'https?://\S+|www\.\S+'
DOB_PATTERN = (
    r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b'
)
CARD_PATTERN = (
    r'\b(?:\d[ -]?){13,16}\b'
)


def mask_pii(text: str) -> str:
    """
    Mask personal identifiable information before sending to LLM.
    """

    text = re.sub(PHONE_PATTERN, "[PHONE]", text)
    text = re.sub(AADHAAR_PATTERN, "[AADHAAR]", text)
    text = re.sub(PAN_PATTERN, "[PAN]", text)
    text = re.sub(PASSPORT_PATTERN, "[PASSPORT]", text)
    text = re.sub(IFSC_PATTERN, "[IFSC]", text)
    text = re.sub(ACCOUNT_PATTERN, "[ACCOUNT]", text)
    text = re.sub(IP_PATTERN, "[IP]", text)
    text = re.sub(URL_PATTERN, "[URL]", text)
    text = re.sub(DOB_PATTERN, "[DATE]", text)
    text = re.sub(CARD_PATTERN, "[CARD]", text)

    # -----------------------------
    # Named Entity Recognition
    # -----------------------------

    # doc = nlp(text)
    # masked_text = text
    # for ent in doc.ents:
    #     if ent.label_ == "PERSON":
    #         masked_text = masked_text.replace(ent.text, "[PERSON]")
    #     elif ent.label_ == "ORG":
    #         masked_text = masked_text.replace(ent.text, "[ORGANIZATION]")
    #     elif ent.label_ == "GPE":
    #         masked_text = masked_text.replace(ent.text, "[LOCATION]")
    #     elif ent.label_ == "LOC":
    #         masked_text = masked_text.replace(ent.text, "[LOCATION]")
    #     elif ent.label_ == "DATE":
    #         masked_text = masked_text.replace(ent.text, "[DATE]")

    return text