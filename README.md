![Status](https://img.shields.io/badge/Status-Completed-brightgreen) ![Category](https://img.shields.io/badge/Category-Project-blue)
# AI MOM Generator

A full-stack AI application that transforms meeting transcripts into structured, professional meeting minutes using Large Language Models (LLMs).

It accepts meeting transcripts via **DOC/DOCX file upload** or **direct text input**, routes them through a multi-stage security and processing pipeline, and generates:

* **Meeting Title**
* **Executive Summary**
* **Key Decisions**
* **Action Items** (`Owner`, `Task`, `Due Date`)
* **Meeting Duration**

> **Current Release (`v1.0.0`):** Built as a production-inspired AI workflow combining document validation, PII masking, two-layer prompt injection detection, structured LLM outputs, retry logic, and a modern React + TypeScript interface.

---

## Screenshots

### Upload Transcript
<img width="1318" height="751" alt="Upload Transcript" src="https://github.com/user-attachments/assets/bbcc8834-c89b-4f10-b909-d528949baee1" />

### Paste Transcript
<img width="1317" height="749" alt="Paste Transcript" src="https://github.com/user-attachments/assets/9d9505d0-65bf-422d-8d59-5fac96c79c32" />

### AI Processing Pipeline
<img width="582" height="820" alt="AI Processing Pipeline 1" src="https://github.com/user-attachments/assets/2ce4d083-11d6-4f9c-a7a8-bc2c3b5db2bf" />
<img width="582" height="816" alt="AI Processing Pipeline 2" src="https://github.com/user-attachments/assets/c048c076-b943-4bc9-a6b9-305b8d456f0e" />

### Generated Meeting Minutes
<img width="1892" height="654" alt="Generated Meeting Minutes 1" src="https://github.com/user-attachments/assets/f9fc82c3-20fc-433b-8ac6-c2462eae6a10" />
<img width="1891" height="637" alt="Generated Meeting Minutes 2" src="https://github.com/user-attachments/assets/b431ae75-19df-49a0-a94d-ed8f5137e75b" />
<img width="1899" height="721" alt="Generated Meeting Minutes 3" src="https://github.com/user-attachments/assets/6dd372a1-93f1-46ee-9fa0-4fd4ec5b8b86" />

---

## Features

### Transcript Input
* **Upload DOC/DOCX Documents:** Automatically extracted and parsed before entering the AI pipeline.
* **Paste Raw Transcript:** Direct text input with built-in editor and validation.

### Multi-Stage AI Processing Pipeline
1. **Document Validation:** Checks for empty input, supported formats, and maximum transcript length (`utils/validation.py`, `utils/size_utils.py`).
2. **Text Cleaning:** Removes unnecessary whitespace, normalizes line breaks, and cleans extracted document text (`utils/text_utils.py`).
3. **PII Masking:** Automatically masks sensitive information before it reaches the LLM (`utils/pii_masking.py`), including:
   * Email addresses & phone numbers
   * PAN & Aadhaar numbers
   * Bank account numbers & IFSC codes
   * Credit/Debit card numbers
4. **Two-Layer Prompt Injection Detection:**
   * **Layer 1 — Rule-Based (`utils/pi_layer1.py`):** Regex-based detection for known attack patterns (e.g., *"Ignore previous instructions"*, *"Reveal your system prompt"*).
   * **Layer 2 — LLM Security Validation (`utils/pi_layer2.py`):** Contextual LLM check using `prompts/prompt_injection.txt` to catch indirect or sophisticated attacks.
5. **Structured Meeting Minutes Generation (`utils/mom_generator.py`):** Uses LangChain + Google Gemini with `prompts/mom_prompt.txt` and Pydantic schemas to guarantee consistent JSON output.
6. **Retry Mechanism (`services/retry_service.py`):** Automatically retries generation if the LLM response is invalid or incomplete.

### Structured Output
* **Meeting Title:** Concise title representing the meeting.
* **Executive Summary:** Professional summary describing the discussion.
* **Decisions:** Key decisions extracted from the transcript.
* **Action Items:** Owner, task, and due date (unknown values return `Unassigned` or `null`).
* **Meeting Duration:** Automatically calculated from the last timestamp present in the transcript (`utils/duration_utils.py`).

---

## Project Structure

```text
MOM-Generator/
├── Backend/
│   ├── models/                  # Pydantic schemas (file, meeting, pipeline, response, security)
│   ├── prompts/                 # LLM prompt templates
│   │   ├── mom_prompt.txt
│   │   └── prompt_injection.txt
│   ├── routes/
│   │   └── generate.py          # API route handlers
│   ├── services/                # Core orchestration & business logic
│   │   ├── file_service.py
│   │   ├── pipeline_service.py
│   │   ├── retry_service.py
│   │   └── text_service.py
│   ├── utils/                   # Validation, cleaning, PII, security & LLM helpers
│   │   ├── duration_utils.py
│   │   ├── file_utils.py
│   │   ├── llm_helper.py
│   │   ├── mom_generator.py
│   │   ├── pi_layer1.py
│   │   ├── pi_layer2.py
│   │   ├── pii_masking.py
│   │   ├── prompt_helper.py
│   │   ├── prompt_injection.py
│   │   ├── size_utils.py
│   │   ├── text_utils.py
│   │   └── validation.py
│   ├── .env                     # Environment variables (API keys, config)
│   ├── config.py                # Application configuration
│   ├── main.py                  # FastAPI entry point
│   └── requirements.txt         # Python dependencies
├── Frontend/
│   ├── public/                  # Static assets (favicon, icons)
│   ├── src/
│   │   ├── assets/              # Images & hero assets
│   │   ├── components/          # Modular UI components
│   │   │   ├── AIProcessing/
│   │   │   ├── Header/
│   │   │   ├── MeetingSummary/  # ActionItems, DecisionList, ExecutiveSummary, SummaryCard, etc.
│   │   │   ├── Notification/
│   │   │   └── TranscriptInput/
│   │   ├── hooks/               # useMom.ts
│   │   ├── pages/               # Home.tsx
│   │   ├── services/            # api.ts
│   │   ├── styles/              # variables.css
│   │   ├── types/               # mom.types.ts
│   │   ├── utils/               # helpers.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── Launcher.py                  # Launches Backend, Frontend & browser together
└── README.md
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, CSS, React Hot Toast, Lucide Icons |
| **Backend** | FastAPI, Python, Pydantic, LangChain |
| **AI & LLM** | LangChain, Google Gemini API, Pydantic Structured Output |

---

## Architecture & Pipeline Flow

```text
React Frontend ──► FastAPI REST API
                         │
                         ▼
               Transcript Input (DOC/DOCX or Raw Text)
                         │
                         ▼
                    Validation
                         │
                         ▼
                   Text Cleaning
                         │
                         ▼
                    PII Masking
                         │
                         ▼
          Prompt Injection Layer 1 (Regex)
                         │
                         ▼
           Prompt Injection Layer 2 (LLM)
                         │
                         ▼
            Meeting Minutes Generator
                         │
                         ▼
           Structured Output Validation
                         │
                         ▼
               Retry Logic (if needed)
                         │
                         ▼
            Structured JSON Response
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/information` | Returns project metadata. |
| `POST` | `/generate` | Accepts `DOC`/`DOCX` upload or raw transcript; returns meeting minutes, AI pipeline status, processing time, and model info. |

---

## Installation & Local Setup

### 1. Backend
```bash
cd Backend
python -m venv venv
venv\Scripts\activate      # On macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2. Frontend
```bash
cd Frontend
npm install
npm run dev
```

### 3. Run Entire Project
From the project root:
```bash
python Launcher.py
```
This launches the **FastAPI Backend**, **React Frontend**, and opens the browser automatically.

> **Note:** Make sure your `Backend/.env` file contains your valid Google Gemini API key and avoid committing `.env` to public repositories.

---

## Current Limitations
* Supports English transcripts only
* Relies on the Google Gemini API for inference
* Meeting participants are inferred only when explicitly mentioned
* PDF export is not yet implemented

---

## Future Roadmap
* **v1.1:** PDF Export, Markdown Export, DOCX Export
* **v1.2:** Audio Upload, Speech-to-Text Integration, Speaker Identification
* **v1.3:** Local LLM Support (Ollama) & Offline Mode
* **v2.0:** User Authentication, Meeting History, Database Integration, Dashboard Analytics & Multi-user Support

---

## Author
**Arjun N**  
AI Application Engineer Portfolio Project  
Built with Python, FastAPI, React, LangChain, and Google Gemini.
