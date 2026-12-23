# AI MOM Generator

**Turn raw meeting transcripts into executive-ready minutes.**

AI MOM Generator is a full-stack application that transforms uploaded documents (`DOC`, `DOCX`, `PDF`, `TXT`) or pasted transcripts into structured **Minutes of Meeting** using **Google Gemini** and **LangChain**. It features a **multi-stage security & PII masking pipeline**, a **Bring-Your-Own-Key (BYOK)** model, and **Bring-Your-Own-Storage (BYOS)** with **Browser IndexedDB** or **one-click Supabase cloud sync**.

![React](https://img.shields.io/badge/React-19-18181b?logo=react&logoColor=fafafa)
![TypeScript](https://img.shields.io/badge/TypeScript-5-18181b?logo=typescript&logoColor=fafafa)
![Vite](https://img.shields.io/badge/Vite-6-18181b?logo=vite&logoColor=fafafa)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-18181b?logo=fastapi&logoColor=fafafa)
![LangChain](https://img.shields.io/badge/LangChain-Gemini-18181b)
![Version](https://img.shields.io/badge/Version-2.1.0-18181b)

## Live URLs

| Service | URL |
|---------|-----|
| **Live Web App (GitHub Pages)** | https://iam-arjunn.github.io/MOM-Generator/ |
| **Backend API (Render)** | https://mom-generator-api-g9zs.onrender.com/ |
| **API Health Check** | https://mom-generator-api-g9zs.onrender.com/health |
| **Interactive API Docs (Swagger)** | https://mom-generator-api-g9zs.onrender.com/docs |
| **GitHub Repository** | https://github.com/iam-arjunn/MOM-Generator |

> **Note:** Render's free tier may take ~30–60 seconds to wake up on the first request after inactivity.

---

## How It Works

```mermaid
flowchart TD
    A[Upload DOC/DOCX/PDF/TXT or Paste Transcript] --> B[Text Extraction & Cleaning]
    B --> C[Input Validation]
    C --> D[Prompt Injection Layer 1 — Regex]
    D --> E[Prompt Injection Layer 2 — LLM Guard]
    E --> F[PII Masking — Phone, PAN, Aadhaar, Cards, IPs, URLs]
    F --> G[LangChain + Gemini Structured MOM Generation]
    G -->|Transient Failure| R[Automatic Retry Service]
    R --> G
    G --> H[Executive MOM Output: Summary, Decisions, Action Items]
    H --> I[BYOS Archive — IndexedDB or Personal Supabase]
```

---

## Features

- **Institutional Monochrome UI:** Clean obsidian/zinc interface (**Inter** + **JetBrains Mono** with tabular numerals), hairline borders, responsive layout, and crisp white-background `@media print` PDF export.
- **Bring Your Own Key (BYOK):** Users configure their own Google AI Studio (Gemini) API key and model directly in **Settings**. Keys stay strictly in browser `localStorage` and are sent per request via `X-Gemini-Api-Key` and `X-Gemini-Model` headers.
- **Bring Your Own Storage (BYOS):**
  - **Browser IndexedDB (default):** Zero setup, private to the user's browser, large quota, automatically migrates legacy `localStorage` entries (`mom_meeting_history`).
  - **My Supabase (personal cloud sync):** Users enter their own Supabase `Project URL`, `Anon Key`, and `Table Name` with **one-click automatic table & RLS policy creation** via a one-time Personal Access Token (`sbp_...`).
- **Dynamic Model Discovery & Diagnostics:** One-click **Fetch Latest** pulls live `generateContent` Gemini models, paired with **Test API Key** diagnostics.
- **Two-Layer Prompt Injection Defense:** Rule-based regex checks (`pi_layer1.py`) plus contextual LLM security validation (`pi_layer2.py`).
- **Automatic PII Masking:** Masks sensitive entities (phone numbers, Aadhaar, PAN, passport, IFSC, bank accounts, IPs, URLs, DOBs, card numbers) prior to MOM generation.
- **Structured Executive Output:** Generates **Meeting Title**, **Executive Summary**, **Key Decisions**, **Action Items** (`Owner`, `Task`, `Due Date`), **Meeting Duration**, and pipeline step timings.
- **Archive & Export Suite:** Searchable **Case Archive** drawer with storage badge (`IndexedDB` / `Supabase`), **Export / Import JSON** backups, **Copy Markdown**, **Download `.md` / `.json`**, and **Print / Save PDF**.

---

## Quick Start (Local Development)

### Prerequisites
- **Python** 3.11+
- **Node.js** 18+
- **Google AI Studio API Key** — [Get one free](https://aistudio.google.com/app/apikey)

### Option 1 — One-Command Launcher (Recommended)
```bash
python Launcher.py
```
Creates `Backend/venv`, installs `Backend/requirements.txt`, runs `npm install` in `Frontend/`, starts both servers, and opens your browser. Local dev automatically proxies `/api` to `http://127.0.0.1:8000`.

### Option 2 — Manual Start

**Terminal 1 — Backend**
```bash
cd Backend
python -m venv venv
# Windows PowerShell: .\venv\Scripts\Activate.ps1
# macOS / Linux:      source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend**
```bash
cd Frontend
npm install
npm run dev
```

Open **http://localhost:5173/**, click **Settings**, enter your Gemini API key, click **Fetch Latest** (optional), and save.

---

## Configuration (BYOK & BYOS)

| Setting | Default | Description |
|---------|---------|-------------|
| **Google AI Studio (Gemini) API Key** | — | Required BYOK key stored only in browser `localStorage` |
| **Model** | `gemini-3.5-flash-lite` | Select from defaults or click **Fetch Latest** |
| **Meeting History Storage** | `Browser IndexedDB` | Choose `Browser IndexedDB` or `My Supabase` |
| **Supabase Project URL** | — | e.g., `https://<project-ref>.supabase.co` |
| **Supabase Anon Key** | — | Used for normal row-level reads/writes |
| **Supabase Table Name** | `mom_history` | Letters, numbers, and underscores only |

### One-Click Supabase Table Setup
1. Open **Settings → Meeting History Storage (BYOS) → My Supabase**.
2. Paste your **Project URL**, **Anon Key**, and optional **Table Name**.
3. Paste a one-time **Personal Access Token (`sbp_...`)** from [Supabase Account Tokens](https://supabase.com/dashboard/account/tokens) and click **Setup Table & Test**.
   - The backend calls Supabase's Management API to run `CREATE TABLE IF NOT EXISTS`, enable Row-Level Security, create the policy, and reload the PostgREST schema (`NOTIFY pgrst, 'reload schema'`).
   - The `sbp_...` token is **cleared immediately from memory** and is **never** saved in `localStorage`, app settings, logs, or on the server.
   - A **Copy SQL** button is included if you prefer running the DDL manually.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/information` | Returns project name, description, and version |
| `GET` | `/health` | Health check returning `{ "status": "ok", "version": "2.0.0" }` |
| `POST` | `/generate/` | Accepts `file` or `text` form data plus `X-Gemini-Api-Key` and optional `X-Gemini-Model` headers; returns structured MOM and pipeline timings |
| `POST` | `/storage/supabase/setup` | One-time Supabase table & RLS bootstrap via `{ projectUrlOrRef, accessToken, tableName }` |

---

## Project Structure

```text
MOM-Generator/
├── .github/
│   └── workflows/
│       └── deploy.yml                   # GitHub Pages build & deploy workflow
├── Backend/
│   ├── models/                          # Pydantic schemas (file, meeting, pipeline, response, security)
│   ├── prompts/                         # LLM prompt templates (mom_prompt.txt, prompt_injection.txt)
│   ├── routes/
│   │   ├── generate.py                  # POST /generate/ endpoint (X-Gemini-* headers)
│   │   └── storage.py                   # POST /storage/supabase/setup Management API endpoint
│   ├── services/                        # file_service, pipeline_service, retry_service, text_service
│   ├── utils/                           # validation, cleaning, PII masking, pi_layer1/2, mom_generator
│   ├── .env.example                     # Optional server-side fallback & CORS_ORIGINS template
│   ├── config.py                        # Pydantic settings (default gemini-3.5-flash-lite)
│   ├── main.py                          # FastAPI entry point, CORS env config & exception handlers
│   └── requirements.txt
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIProcessing/            # Multi-stage pipeline status panel
│   │   │   ├── ErrorModal/              # Error presentation modal
│   │   │   ├── Header/                  # Slim monochrome header, status pill, History & Settings
│   │   │   ├── HistoryDrawer/           # Archive drawer (search, storage badge, JSON export/import)
│   │   │   ├── MeetingSummary/          # Header, Summary, Decisions, ActionItems & Export toolbar
│   │   │   ├── Notification/            # Notification banners
│   │   │   ├── SettingsModal/           # BYOK Gemini config + BYOS Supabase auto-setup
│   │   │   └── TranscriptInput/         # File upload & raw text composer
│   │   ├── hooks/
│   │   │   └── useMom.ts
│   │   ├── pages/
│   │   │   ├── Home.tsx                 # Main state wiring & async BYOS history integration
│   │   │   └── Home.css
│   │   ├── services/
│   │   │   ├── api.ts                   # Environment-aware API resolver & MOM generation client
│   │   │   └── historyStorage.ts        # Pluggable IndexedDB & Supabase REST storage adapters
│   │   ├── styles/
│   │   │   └── variables.css            # Monochrome obsidian/zinc design tokens
│   │   ├── types/
│   │   │   └── mom.types.ts
│   │   ├── utils/
│   │   │   └── helpers.ts               # Settings persistence, model migration & Markdown/download
│   │   ├── App.tsx
│   │   ├── index.css                    # Global typography & @media print PDF rules
│   │   └── main.tsx
│   ├── index.html                       # Inter + JetBrains Mono fonts & SVG favicon
│   ├── package.json
│   └── vite.config.ts                   # /MOM-Generator/ base path & /api dev proxy
├── .gitignore
├── Launcher.py
└── README.md
```

---

## Deployment

### Frontend — GitHub Pages
- Automated via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`.
- Builds `Frontend/` with `base: '/MOM-Generator/'` and `VITE_API_BASE_URL=https://mom-generator-api-g9zs.onrender.com`.
- In GitHub: **Settings → Pages → Source: GitHub Actions**.

### Backend — Render
- Deployed at **https://mom-generator-api-g9zs.onrender.com/**.
- Optional environment variable:
  ```env
  CORS_ORIGINS=https://iam-arjunn.github.io,http://localhost:5173,http://127.0.0.1:5173
  ```

---

## Privacy & Security

- **No custody of user API keys:** Gemini and Supabase Anon keys live exclusively in each user's browser `localStorage` and are sent only per request.
- **One-time admin token handling:** The optional Supabase Personal Access Token (`sbp_...`) stays strictly in React memory during the single `/storage/supabase/setup` call, is cleared immediately on completion, and is never persisted or logged on the server.
- **Strict SQL identifier validation:** Backend validates `projectRef` (`^[a-z0-9]{10,40}$`) and `tableName` (`^[a-zA-Z_][a-zA-Z0-9_]{0,62}$`) before issuing DDL to Supabase.
- **Per-user data isolation:** IndexedDB (default) and personal Supabase projects ensure users never see each other's meeting minutes.
- **PII Masking & Prompt-Injection Defense:** Masks sensitive data and validates transcripts through two security layers before generation.
- **No backend URL in UI:** Frontend uses relative `/api` paths proxied by Vite in local dev and targets the Render origin only in production builds.

