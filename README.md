# AI-Powered Multilingual Smart Survey Platform

> A digital governance platform that lets institutions create a survey once and deliver it to citizens in multiple languages — by text or voice — with AI-powered sentiment analysis, analytics, and automated report generation.

[![Domain](https://img.shields.io/badge/domain-Digital%20Governance-1F4E79)]()
[![Team](https://img.shields.io/badge/team-6%20members-blue)]()
[![Status](https://img.shields.io/badge/status-Hackathon%20MVP-orange)]()
[![License](https://img.shields.io/badge/license-MIT-green)]()

---

## Table of Contents

- [Overview](#overview)
- [Why This Project](#why-this-project)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Database Setup](#database-setup)
- [API Overview](#api-overview)
- [Screenshots](#screenshots)
- [Demo](#demo)
- [Testing](#testing)
- [Deployment](#deployment)
- [Team](#team)
- [Documentation Set](#documentation-set)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

Government and institutional surveys today are overwhelmingly English-first, text-only, and manually analyzed — which excludes non-English-speaking and low-literacy citizens, and slows down policy decisions that depend on accurate public feedback.

This platform lets an **Institution Admin** author a survey once in a base language. The system **automatically translates** it into multiple regional languages, and citizens can respond by **typing or speaking**. Open-ended answers are automatically **sentiment-tagged and summarized** using AI, feeding a **real-time analytics dashboard** and a **one-click exportable report** (PDF/DOCX) for officials.

This project uses a general-purpose LLM API for translation-assist, sentiment analysis, and summarization, combined with browser-native Web Speech APIs for voice input/output — keeping the build fast, dependency-light, and swappable for dedicated vendor APIs later.

---

## Why This Project

- **Inclusion** — voice-first, multilingual access expands who can meaningfully participate in governance.
- **Policy quality** — better-sampled, better-understood citizen feedback leads to better-targeted public decisions.
- **Speed** — automated translation, transcription, and summarization turn a weeks-long manual analysis cycle into hours.
- **Alignment** — directly supports Digital India / e-Governance accessibility goals.

---

## Key Features

| Feature | Description |
|---|---|
| 🌐 Multilingual survey delivery | Author once, auto-translate into multiple languages, cached for instant reuse |
| 🎙️ Voice input & output | Citizens can speak answers and hear questions read aloud |
| 🧠 AI sentiment analysis | Every free-text answer is asynchronously tagged positive/neutral/negative |
| 📝 AI summarization | Thousands of open-text responses condensed into a short narrative |
| 📊 Real-time dashboard | Response trends, sentiment distribution, language breakdown, top keywords |
| 📄 One-click reports | Auto-generated, downloadable PDF/DOCX summary reports |
| 🔐 Role-based access | Super Admin, Institution Admin, Analyst, Citizen |
| 📴 Offline queueing | Field agents can collect responses offline and sync later |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + Tailwind CSS + TanStack Query + Recharts |
| Backend | FastAPI (Python) + Pydantic |
| Database / Auth / Storage | Supabase (PostgreSQL, Auth, Storage, Row-Level Security) |
| AI — Translation | Hosted LLM API + translation cache table |
| AI — Voice | Browser Web Speech API (STT + TTS) |
| AI — Sentiment & Summarization | LLM API with structured JSON prompting |
| Reporting | Python `docx` / `reportlab` / `WeasyPrint` |
| Deployment | Vercel (frontend) + Render/Railway (backend) + Supabase (data) |


---

## Architecture

```
Citizen / Admin Browser
        │
        ▼
   React Frontend  ──────────────►  FastAPI Backend  ──────────────►  Supabase (PostgreSQL, Auth, Storage)
        │                                  │
        │                                  ├──► AI Services Layer (Translation / Sentiment / Summarization)
        │                                  │        (LLM API, timeout + retry + fallback wrapped)
        │                                  │
        │                                  └──► Background Tasks (async, non-blocking response pipeline)
        │
   Web Speech API (browser-native STT/TTS, no backend round-trip)
```

Full architecture diagrams (component, sequence, ER, DFD) are in [`docs/04_Diagrams_Pack.md`](./docs/04_Diagrams_Pack.md).

---

## Folder Structure

```
smart-survey-platform/
├── frontend/
│   ├── src/
│   │   ├── admin/          # Admin portal pages
│   │   ├── citizen/        # Citizen survey-taking pages
│   │   ├── components/     # Shared UI kit
│   │   ├── hooks/          # useAuth, useSurvey, useVoiceInput, useAnalytics
│   │   ├── lib/             # API client, Supabase client, i18n helper
│   │   ├── context/          # Auth context, language context
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── auth/            # auth routes, JWT dependency
│   │   ├── surveys/          # survey CRUD, translation, publish/close
│   │   ├── responses/        # response submission & listing
│   │   ├── ai_services/      # translation, sentiment, summarization, narrative
│   │   ├── analytics/        # aggregation endpoints
│   │   ├── reports/          # PDF/DOCX report generator
│   │   ├── core/              # config, db session, logging, exceptions
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── database/
│   ├── schema.sql
│   └── seed_data.py
│
├── docs/
│   ├── 01_Master_Report.docx
│   ├── 02_Developer_Guide.md
│   ├── 03_API_Documentation.md
│   ├── 04_Diagrams_Pack.md
│   └── 05_Judge_Demo_Guide.md
│
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18.x and npm/pnpm
- Python ≥ 3.11
- A free [Supabase](https://supabase.com) project
- An API key for your chosen LLM provider (translation/sentiment/summarization)

### Installation

```bash
# Clone the repo
git clone https://github.com/<your-org>/smart-survey-platform.git
cd smart-survey-platform

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Environment Variables

Create `backend/.env` (never commit this file):

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE=your_supabase_service_role_key
DATABASE_URL=your_supabase_postgres_connection_string
JWT_SECRET=your_jwt_signing_secret
LLM_API_KEY=your_llm_provider_api_key
LLM_API_BASE_URL=https://api.your-llm-provider.com
ENVIRONMENT=development
```

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=http://localhost:8000
```

Full variable reference with descriptions: [`docs/02_Developer_Guide.md#environment-variables`](./docs/02_Developer_Guide.md).

### Running Locally

```bash
# Terminal 1 — backend
cd backend
uvicorn app.main:app --reload --port 8000

# Terminal 2 — frontend
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API docs (FastAPI auto-generated): `http://localhost:8000/docs`

---

## Database Setup

1. Create a Supabase project.
2. Run `database/schema.sql` in the Supabase SQL editor to create all tables, indexes, and Row-Level Security policies.
3. (Optional) Run `python database/seed_data.py` to populate synthetic demo data for dashboard testing.

Full table definitions and ER diagram: [`docs/03_API_Documentation.md`](./docs/03_API_Documentation.md) and [`docs/04_Diagrams_Pack.md`](./docs/04_Diagrams_Pack.md).

---

## API Overview

| Method & Path | Purpose | Access |
|---|---|---|
| `POST /auth/login` | Admin/Analyst authentication | Public |
| `POST /surveys` | Create a new survey | Admin |
| `POST /surveys/{id}/translate` | Trigger AI translation | Admin |
| `POST /surveys/{id}/publish` | Publish survey for citizens | Admin |
| `GET /surveys/{id}/public` | Fetch translated survey (citizen view) | Public |
| `POST /surveys/{id}/responses` | Submit a citizen response | Public |
| `GET /surveys/{id}/analytics` | Fetch aggregated dashboard data | Admin/Analyst |
| `POST /surveys/{id}/report` | Generate downloadable report | Admin/Analyst |

Full endpoint reference with request/response schemas and status codes: [`docs/03_API_Documentation.md`](./docs/03_API_Documentation.md).


---

## Testing

```bash
# Backend unit + integration tests
cd backend
pytest

# Frontend unit tests
cd frontend
npm run test
```

---

## Deployment

| Layer | Platform |
|---|---|
| Frontend | Vercel / Netlify |
| Backend | Render / Railway / Fly.io |
| Database / Auth / Storage | Supabase (managed) |

---

## Team

| Member | Role |
|---|---|
| Member 1 | Frontend Lead — Citizen Portal |
| Member 2 | Frontend Lead — Admin Portal |
| Member 3 | Backend Lead — Core API |
| Member 4 | Backend/AI Lead |
| Member 5 | Data & Analytics Lead |
| Member 6 | QA, DevOps & Presentation Lead |

----


<p align="center">Built for Digital Governance · Hackathon MVP · 6-member student team</p>
