# FlytBase BDR Agent

AI-powered outbound BDR agent for Latin American mining sector prospecting. Automatically identifies accounts, discovers contacts, generates research briefs, and writes personalized outbound emails.

## Live Demo
👉 **[Deployed Link]** — replace with your deployment URL

## What it does

4-stage automated pipeline:
1. **Account Identification** — finds mining companies matching SQM's ICP in Latin America
2. **Contact Discovery** — identifies VP Operations, VP HSE, Site Directors at each company
3. **Account Research** — synthesizes public news, tech signals, and strategic context
4. **Email Generation** — writes personalized outbound emails per contact (no templates)

## Tech Stack
- Node.js + Express (backend)
- Vanilla JS (frontend)
- Groq AI / Llama 3.1 70B (optional AI enrichment)
- Pre-researched knowledge base (runs without API key)

## Setup

```bash
# Clone and install
npm install

# Optional: add Groq API key (free at console.groq.com)
cp .env.example .env
# Edit .env with your GROQ_API_KEY

# Run
npm start
# Open http://localhost:3000
```

## Deployment (Render)
1. Push to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
5. Add env var `GROQ_API_KEY` (optional)

## Data Sources
All company data is real and verifiable:
- Company websites (codelco.com, antamina.com, vale.com, southerncoppercorp.com)
- SEC/NYSE filings
- BNAmericas, mining.com news coverage
- Annual Reports 2024-2025

## Mind Map
Visit `/mindmap` for an interactive visualization of the agent architecture.
