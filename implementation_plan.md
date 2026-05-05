# 📚 AI Research Assistant — Implementation Plan

A comprehensive, AI-powered research SaaS application to help students upload documents, draft chapters, find citations, and analyze questionnaire data — all tied to their specific project context.

---

## Open Questions for User

> [!IMPORTANT]
> Before building starts, please answer the following so we build exactly what you need:

| # | Question | Options / Default |
|---|----------|------------------|
| 1 | **AI Provider** | OpenAI GPT-4o, Anthropic Claude, or Google Gemini? |
| 2 | **Citation database** | Crossref (free, no key), Semantic Scholar, or PubMed? |
| 3 | **Payment gateway** | Stripe (recommended)? |
| 4 | **Data analysis depth** | Charts + stats only, or also predictive / ML analysis? |
| 5 | **App name** | What should the product be called? |
| 6 | **Auth preference** | Email/password only, or also Google OAuth? |

---

## Proposed Tech Stack

### Frontend
- **Next.js 14** (App Router) — SSR, routing, API routes
- **Vanilla CSS** with CSS custom properties — premium glassmorphism design, smooth micro-animations, dark mode
- **Tiptap** — rich text editor for document editing
- **Chart.js** — data analysis visualizations

### Backend
- **Python FastAPI** — high-performance API for AI, document parsing, and data analysis
- **PostgreSQL + pgvector** — relational data + vector embeddings for semantic document search
- **Redis** — task queuing for long-running AI jobs

### Infrastructure & Services
- **Supabase** — Auth, storage (document uploads), and database
- **Stripe** — subscription billing and paywalls
- **Crossref / Semantic Scholar API** — citation lookup
- **OpenAI / Gemini API** — AI drafting, summarization, analysis

---

## Feature Breakdown

### 🗂️ Project Management
- Create projects manually (enter topic) or automatically extract topic from uploaded doc
- Each project has its own context: topic, documents, drafts, and citations

### 📄 Document Upload & Analysis
- Upload PDF or DOCX files
- Extract text, detect research topic, generate vector embeddings
- AI summarizes the document and identifies key themes

### ✍️ AI Writing Assistant (Editor)
- Rich text editor with inline AI commands
- Modes: **Auto-write** (AI writes full sections) and **Assisted** (AI suggests, user edits)
- AI context is always grounded in the project topic and uploaded docs

### 🔍 Citation Engine
- Search academic databases for relevant papers
- One-click insert into document in APA, MLA, IEEE, Chicago format
- Auto-generate References / Bibliography section

### 📊 Data Analysis Module
- Upload questionnaire data (CSV / Excel)
- **Automatic mode:** AI generates statistical report with charts
- **Manual mode:** user selects variables, chart types, and filters
- Export report as PDF

### 💳 Subscription & Paywalls
- **Free tier:** 1 project, limited AI words/month
- **Pro tier:** Unlimited projects, full AI access, citation engine, data analysis
- **Team tier:** Collaborative editing, shared projects

### 🔧 Additional Research Tools
- **Plagiarism check** (via API or custom)
- **Abstract generator**
- **Grammar & academic tone checker**
- **Reference formatter** (paste any citation → get formatted output)
- **Research gap identifier** (AI reads doc → suggests unexplored angles)

---

## Build Phases

```
Phase 1 — Foundation (Days 1–3)
  ├── Next.js project scaffold
  ├── Design system (CSS tokens, typography, layouts)
  ├── Auth pages (Sign up / Login / Subscription)
  └── Dashboard shell (Projects overview)

Phase 2 — Core Features (Days 4–8)
  ├── Document upload + analysis pipeline
  ├── Project context system
  ├── AI editor with drafting modes
  └── Citation search + insertion

Phase 3 — Advanced Features (Days 9–12)
  ├── Data analysis module (auto + manual)
  ├── Additional research tools
  └── Subscription billing (Stripe)

Phase 4 — Polish (Days 13–14)
  ├── Responsive mobile layouts
  ├── Loading states + micro-animations
  └── Error handling + edge cases
```

---

> [!NOTE]
> Development will begin immediately on the Next.js frontend while you answer the open questions. The AI provider and citation database can be swapped via environment variables without code changes.
