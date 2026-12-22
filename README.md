![Status](https://img.shields.io/badge/Status-Completed-brightgreen) ![Version](https://img.shields.io/badge/Version-2.0.0-blue) ![Category](https://img.shields.io/badge/Category-AI%20Application-purple)

# AI MOM Generator

**Live Frontend:** [https://iam-arjunn.github.io/MOM-Generator/](https://iam-arjunn.github.io/MOM-Generator/)

A full-stack AI application that transforms meeting transcripts into structured, professional meeting minutes using Google Gemini. Built with a **Bring-Your-Own-Key (BYOK)** architecture—no API keys are hardcoded or stored on the backend. Users configure their own **Google AI Studio (Gemini) API key** and model directly in the UI Settings modal.

It accepts meeting transcripts via **DOC/DOCX/PDF/TXT file upload** or **direct text input**, routes them through a multi-stage security and processing pipeline, and generates:

* **Meeting Title**
* **Executive Summary**
* **Key Decisions**
* **Action Items** (`Owner`, `Task`, `Due Date`)
* **Meeting Duration**

---

## Features

### Bring-Your-Own-Key & Model Management
* **Client-Side API Key Storage:** Configure your Gemini API key in the **Settings** modal—stored strictly in browser `localStorage` and sent per request via the `X-Gemini-Api-Key` header.
* **Dynamic Model Selection:** Fetch the latest compatible Gemini models directly from Google AI Studio with a single click (`Fetch Latest`), with a built-in fallback list.
* **Meeting History Drawer:** Automatically saves up to 15 recent meetings locally so you can reload, delete individual entries, or clear history anytime.
* **Export & Print Toolbar:** Copy as Markdown, download `.md` or `.json`, or print/save to PDF with a clean print stylesheet.

### Multi-Stage AI Processing Pipeline
1. **Text Cleaning:** Normalizes line breaks, collapses whitespace, and cleans extracted text (`utils/text_utils.py`).
2. **Input Validation:** Checks for empty input, minimum length, and maximum transcript length (`utils/validation.py`).
3. **Two-Layer Prompt Injection Detection:**
   * **Layer 1 — Rule-Based (`utils/pi_layer1.py`):** Regex checks for known attack patterns.
   * **Layer 2 — LLM Security Validation (`utils/pi_layer2.py`):** Contextual validation using `prompts/prompt_injection.txt` and the user's configured Gemini key/model.
4. **PII Masking (`utils/pii_masking.py`):** Automatically masks sensitive information (phone numbers, Aadhaar, PAN, passport, IFSC, bank accounts, IPs, URLs, dates of birth, card numbers) before generation.
5. **Structured MOM Generation (`utils/mom_generator.py`):** Uses LangChain + Google Gemini with `prompts/mom_prompt.txt` and Pydantic schemas for consistent JSON output.
6. **Retry Logic (`services/retry_service.py`):** Automatically retries generation if an LLM call fails.

---

## Project Structure

```text
MOM-Generator/
├── .github/
│   └── workflows/
│       └── deploy.yml           # GitHub Pages deployment for Frontend
├── Backend/
│   ├── models/                  # Pydantic schemas (file, meeting, pipeline, response, security)
│   ├── prompts/                 # LLM prompt templates (mom_prompt.txt, prompt_injection.txt)
│   ├── routes/
│   │   └── generate.py          # Reads X-Gemini-Api-Key & X-Gemini-Model headers
│   ├── services/                # file_service, pipeline_service, retry_service, text_service
│   ├── utils/                   # validation, cleaning, PII, security, duration & LLM helpers
│   ├── .env.example             # Optional server-side fallback template
│   ├── config.py                # Pydantic settings config
│   ├── main.py                  # FastAPI entry point (/information, /health, /generate)
│   └── requirements.txt         # Python dependencies
├── Frontend/
│   ├── public/                  # Static assets (favicon, icons)
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIProcessing/    # Live pipeline status view
│   │   │   ├── Header/          # Active model badge, History & Settings buttons
│   │   │   ├── HistoryDrawer/   # Local meeting history sidebar
│   │   │   ├── MeetingSummary/  # Header, Card, Summary, Decisions, ActionItems & Export Toolbar
│   │   │   ├── Notification/    # Warning & error banners
│   │   │   ├── SettingsModal/   # BYOK Gemini API key & dynamic model fetcher
│   │   │   └── TranscriptInput/ # File upload & raw text tabs
│   │   ├── pages/
│   │   │   └── Home.tsx         # Main application layout & state wiring
│   │   ├── services/
│   │   │   └── api.ts           # Sends X-Gemini-Api-Key & X-Gemini-Model headers
│   │   ├── styles/              # variables.css
│   │   ├── types/               # mom.types.ts
│   │   ├── utils/               # helpers.ts (localStorage, history, Markdown/download helpers)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
├── Launcher.py                  # Cross-platform auto-setup & launcher script
└── README.md
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, CSS, React Hot Toast, Lucide Icons |
| **Backend** | FastAPI, Python, Pydantic, LangChain |
| **AI & LLM** | Google Gemini API (user-configured via Settings), LangChain Structured Output |
| **Deployment** | GitHub Actions & GitHub Pages (Frontend) |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/information` | Returns project name, description, and version. |
| `GET` | `/health` | Health check endpoint returning `{ "status": "ok", "version": "2.0.0" }`. |
| `POST` | `/generate/` | Accepts `file` or `text` form data plus `X-Gemini-Api-Key` and optional `X-Gemini-Model` headers. Returns structured meeting minutes and pipeline timings. |

---

## Local Setup

### Quick Start (Recommended — All Platforms)
From the project root:
```bash
python Launcher.py
```
`Launcher.py` automatically creates `Backend/venv`, installs `Backend/requirements.txt`, runs `npm install` inside `Frontend/`, starts both servers, and opens the browser.

### Manual Setup

**1. Backend**
```bash
cd Backend
python -m venv venv
venv\Scripts\activate      # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
*(Optional: Copy `Backend/.env.example` to `Backend/.env` only if you want a server-side fallback key.)*

**2. Frontend**
```bash
cd Frontend
npm install
npm run dev
```

### First-Time Usage
1. Open `http://localhost:5173` (or the live site if connected to a hosted backend).
2. Click **Settings** in the top-right corner.
3. Paste your [Google AI Studio API Key](https://aistudio.google.com/app/apikey), click **Fetch Latest** to load available models, and click **Save Settings**.
4. Upload a document or paste a transcript, then click **Generate MOM**.

---
