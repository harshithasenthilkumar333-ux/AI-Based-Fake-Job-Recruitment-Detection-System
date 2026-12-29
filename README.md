# JobShield AI

**JobShield AI** is a full-stack **educational prototype** that screens pasted job postings for common warning signs that a listing may be misleading, suspicious, or worth verifying more carefully.

> **Important notice:** Every result is an automated screening estimate, **not** proof that a job is fake or legitimate. JobShield AI uses transparent rule-based checks combined with a small baseline text classifier trained on **synthetic fictional data**. Before any real-world use, the system must be evaluated and validated on a representative, verified dataset.

---

## Features

- **Landing page & demo auth**: Introduces JobShield AI with key features, **Get Started** and **Log In** actions, validated Log In / Sign Up forms with show/hide password toggles, and a signed-in header with logout.
- **Job posting analyzer**: Large, accessible text area with live character count, friendly empty/short/over-limit validation, clear button, and loading/error states.
- **Readable risk assessment**: Outputs **Low risk** (0–29), **Needs review** (30–59), or **High risk** (60–100) with a 0–100 score bar, plain-language explanation, visible screening disclaimer, and practical next steps.
- **Explainable signal checks**: Highlights cues with severity labels, matched excerpts, and context notes:
  - Upfront fees, deposits, training payments, gift cards, wire transfers, or crypto requests
  - Early requests for bank details, government IDs, passwords, or verification codes
  - Check-forwarding, package-reshipping, or paid-task schemes
  - Guaranteed income or unusually high pay for vague/entry-level duties
  - Pressure tactics, urgency, or offers without a meaningful interview
  - Moves to unofficial or chat-only messaging channels (Telegram, WhatsApp, Signal, etc.)
  - Withheld employer identity or secrecy claims
  - Personal email domains (always treated gently as a context cue, never proof of fraud)
  - Missing company details or vague responsibilities (**remote work itself is never flagged**)
  - Inconsistent contact domains, shortened links, or unusually urgent formatting (**typos alone never prove fraud**)
- **Optional synthetic baseline classifier**: `scikit-learn` TF-IDF + Logistic Regression trained locally at startup on 28 clearly labeled fictional postings. If `scikit-learn` is unavailable or training fails, the backend automatically falls back to transparent rule-based checks.
  - The baseline output is blended as a **text-pattern similarity index** (25% weight alongside 75% rule checks) and is **never** presented as a verified probability of fraud.
- **Fictional sample postings**: Includes ordinary remote, small-business personal-email (context example), needs-review, and suspicious fictional examples you can load with one click.
- **Browser-local history**: Saves recent results in `localStorage` with date, short excerpt (up to 140 characters—**not** the full pasted posting), and full assessment. Supports viewing saved results, removing individual entries, and clearing history.
- **Privacy-minded backend**: Submitted job text is processed strictly in memory and is not logged or stored on the server. No database, paid services, or external AI API keys are required.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, TypeScript, Tailwind CSS v4, Lucide icons
- **Backend**: Python, FastAPI, Pydantic v2, Uvicorn
- **Text analysis**: Transparent Python regex/heuristic rules + optional `scikit-learn` (TF-IDF + Logistic Regression)
- **Storage**: Browser `localStorage` only (excerpt + assessment)

---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, GET /api/health, POST /api/analyze
│   │   ├── schemas.py           # Request/response validation models
│   │   ├── rules.py             # Transparent, explainable rule-based checks
│   │   ├── synthetic_data.py    # Clearly labeled fictional synthetic dataset
│   │   ├── ml_classifier.py     # Optional TF-IDF + LogisticRegression baseline with fallback
│   │   └── analyzer.py          # Score blending, context guardrails, and next steps
│   ├── tests/
│   │   └── test_analyzer.py     # Backend API and scoring guardrail tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # LandingPage, AuthPage, Header, AnalyzerForm, ResultsPanel, SignalCard, HistoryPanel, ContextBanner
│   │   ├── data/samples.ts      # Fictional demo sample postings
│   │   ├── lib/api.ts           # API client for /api/health and /api/analyze
│   │   ├── lib/auth.ts          # Browser-only demo authentication helper (NOT production auth)
│   │   ├── lib/storage.ts       # localStorage helpers (excerpt + result only)
│   │   ├── types/analysis.ts    # TypeScript interfaces matching backend schemas
│   │   └── App.tsx              # Hash routing (#/, #/login, #/signup, #/dashboard) & dashboard state
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts           # Proxies /api to http://127.0.0.1:8000 in dev
├── .env.example
├── .gitignore
└── README.md
```

---

## How Scoring Works (Summary)

1. **Rule-based score (0–100)**: Sums weights for matched explainable signals (`high`: 30–34, `medium`: 14–18, `low`: 8–14), capped at 100.
2. **Synthetic baseline pattern index (0–100, optional)**: When `scikit-learn` is installed and the synthetic dataset meets minimum requirements, TF-IDF + Logistic Regression computes a rough phrasing-similarity index.
3. **Combined estimate**:
   - With baseline active: `round(0.75 * rule_score + 0.25 * ml_pattern_score)`
   - In fallback mode: `rule_score`
4. **Context guardrails**:
   - If **0** rule signals fire, the score is capped at **24** (`Low risk`) so ML wording similarity alone never alarms a user.
   - If only **1 low-severity** cue fires (for example, a personal email address), the score is capped at **28** (`Low risk`).
   - If only **1 medium-severity** cue fires, the score stays within **30–48** (`Needs review`).
   - If **2+ high-severity** signals fire together, the score is floored at **65** (`High risk`).

---

## Demo Authentication (Student Prototype Only)

> **Warning:** The login and sign-up flow is **NOT secure production authentication**. Demo accounts and sessions are stored locally in your browser's `localStorage` in plaintext strictly so you can explore the landing → login/signup → dashboard flow without a database or auth server. **Do not enter a real password.**

You can either create a new local demo account on the **Sign Up** page (`#/signup`) or use the built-in demo account on the **Log In** page (`#/login`):

- **Email:** `demo@jobshield.example`
- **Password:** `DemoUser123!`

There is also a **Fill demo account** button on the login page for convenience. Logging out clears the local demo session and returns to the landing page.

---

## Setup & Run Instructions

### Prerequisites

- **Node.js** 18+ and `npm`
- **Python** 3.10+ (3.9+ works with `from __future__ import annotations`)

Run the backend and frontend in **two separate terminals**.

---

### Windows (PowerShell)

**Terminal 1 — Backend (FastAPI)**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> If `python` opens the Microsoft Store, install Python 3.10+ from https://www.python.org/downloads/ (checking **Add python.exe to PATH**) or use `py -3 -m venv .venv`.

**Terminal 2 — Frontend (React + Vite)**

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. API interactive docs are available at `http://127.0.0.1:8000/docs`.

---

### macOS & Linux

**Terminal 1 — Backend (FastAPI)**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — Frontend (React + Vite)**

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. API interactive docs are available at `http://127.0.0.1:8000/docs`.

---

## Verification & Tests

**Frontend build & type check**

```bash
cd frontend
npm run typecheck
npm run build
```

**Backend tests** (with the backend virtual environment activated)

```bash
cd backend
pytest
```

**Quick API checks**

- Health check: `GET http://127.0.0.1:8000/api/health`
- Analyze endpoint: `POST http://127.0.0.1:8000/api/analyze` with JSON body `{"text": "..."}`

---

## Optional Environment Variables

Local development works without any `.env` file because Vite proxies `/api` to `http://127.0.0.1:8000`. See `.env.example` if you want to customize:

- `CORS_ORIGINS` (backend): Comma-separated list of allowed browser origins.
- `VITE_API_BASE_URL` (frontend): Base URL for the FastAPI server when not using the Vite proxy.

---

## Limitations & Responsible Use

- **Synthetic training data**: The bundled 28 examples are fictional and hand-written strictly for demonstration. Do **not** cite them as real-world fraud statistics or accuracy benchmarks.
- **No accuracy claims**: Because there is no verified benchmark dataset bundled, this project makes no claim of precision, recall, or real-world detection accuracy.
- **False positives and false negatives are possible**:
  - Legitimate small businesses, startups, or informal listings may trigger low-severity context cues.
  - Sophisticated scams may omit common keywords and receive a **Low risk** estimate.
- **Independent verification required**: Always verify employers using their official website, corporate email domain, public careers page, and live interviews before sharing sensitive details or money.

