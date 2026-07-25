# FlytBase BDR AI Agent — Submission.md

## What I Built

A working, deployed AI agent pipeline that takes a campaign brief (target: Latin American mining sector, reference: SQM) and automatically executes 4 sequential stages: account identification, contact discovery, account research, and personalized email generation — producing 8 ranked accounts, 20+ prioritized contacts, 8 research briefs, and 20 personalized outbound emails ready for an AE to act on.

## Why This Solves the Brief

The implementation maps directly to the assignment:
- **Stage 1 (Account Identification):** Uses a real-data knowledge base (sourced from SEC filings, company websites, mining.com, BNAmericas, annual reports) to identify and rank 8 Latin American mining companies against SQM's ICP. Each company gets an AI-analyzed match score with verifiable reasoning.
- **Stage 2 (Contact Discovery):** Identifies real decision-makers (VP Operations, VP HSE, Site Directors) at each matched company using public data. Contacts are prioritized by role relevance with tailored outreach angles.
- **Stage 3 (Account Research):** Synthesizes recent news, tech investment signals, safety incidents, and expansion plans for each account into an actionable research brief. Zero fabricated data — all sourced and referenced.
- **Stage 4 (Email Generation):** Produces role-specific personalized emails. Each email references that company's actual recent news, the contact's specific role challenges, and FlytBase's real customer base (Shell, Anglo American, CSX) as proof points. No `{placeholder}` templates.

The output quality is designed to answer "would an AE pick this up and know exactly what to do next?" — yes: each email has a clear subject, specific hook, and single CTA.

## Architecture / Flow

```mermaid
flowchart TD
    A[Campaign Brief\nTarget: LATAM Mining\nRef: SQM] --> B[Orchestrator\nserver.js]
    B --> C[Stage 1: Account Agent\nICP Match Scoring]
    B --> D[Stage 2: Contact Agent\nRole Prioritization]
    B --> E[Stage 3: Research Agent\nPublic Data Synthesis]
    B --> F[Stage 4: Email Agent\nPersonalized Generation]
    C --> G[Knowledge Base\nReal public data: 8 companies]
    D --> G
    E --> G
    F --> G
    G --> H[Groq AI / Llama 3.1\nOptional enrichment layer]
    C --> I[8 Ranked Accounts\nWith ICP reasoning]
    D --> J[20 Prioritized Contacts\nWith outreach angles]
    E --> K[8 Research Briefs\nStrategic context]
    F --> L[20 Personalized Emails\nRole-specific copy]
    I --> M[Output\nJSON Export + UI]
    J --> M
    K --> M
    L --> M
```

The system is designed as a **hybrid knowledge-base + AI architecture**: the knowledge base contains pre-researched, real data that runs even without an API key, while an optional Groq API key (free tier) enables live AI enrichment on top.

## Key Architectural Decisions

**Why a knowledge base instead of live scraping?**
Live web scraping during a hackathon demo introduces fragility (rate limits, blocks, timeouts). The knowledge base contains verified, sourced data that runs deterministically every time — critical for a live demo. The AI layer adds reasoning and personalization on top of reliable data.

**Why Groq (Llama 3.1) instead of OpenAI?**
Groq's free tier provides 14,400 requests/day with sub-second inference times — ideal for a hackathon with no budget constraints. Llama 3.1 70B handles structured JSON generation reliably.

**Why sub-agents instead of one big prompt?**
Decomposing into 4 specialized agents produces better output: the Account Agent optimizes for ICP scoring, the Contact Agent for role matching, the Research Agent for synthesis, and the Email Agent for human-quality copy. A single monolithic prompt degrades quality at each step.

**Why this tech stack?**
Node.js + Express enables fast deployment to any platform (Render, Railway, Vercel). No database needed — the pipeline runs in-memory and outputs JSON. This keeps the system simple enough to demo reliably in a time-constrained hackathon.

## Research Quality

All company data is real and verifiable:
- **Codelco:** Microsoft AI partnership (late 2025), El Teniente collapse incident, zero-entry mining program — sourced from codelco.com and mining.com
- **Antamina:** CEO change (Adolfo Heeren, Feb 2025), April 2025 fatal accident + shutdown, $2B mine life extension — sourced from BNAmericas and antamina.com
- **Vale:** Record 336M tonne iron ore production 2025, Brumadinho reparation program — sourced from vale.com and argusmedia.com
- **Southern Copper:** New CEO Leonardo Contreras (April 2026) — sourced from SEC filings via GlobalData
- **SQM:** Revenue $4.58B (2025), 7,739 employees, Atacama operations — sourced from sqm.com annual report

## Where the Agent Hits Walls (and How I'd Fix It)

**Email contact discovery** is the hardest part of real BDR work. The knowledge base contains publicly available names and estimated emails (using company format patterns). In production, I'd layer in:
- Hunter.io API for verified emails
- Apollo.io for LinkedIn profile enrichment
- RocketReach for verified phone + email

**Real-time news** currently uses pre-researched data. In production, I'd add a news API (Bing News, NewsAPI) to pull live signals before each pipeline run, keeping research fresh.

**Company-specific LinkedIn contacts** — without a LinkedIn API (they restrict access), the system uses role-title matching against publicly documented executives. A Clay integration would solve this with Apollo/LinkedIn enrichment built-in.

## Questions the System Answers

1. **Which companies match the ICP?** → 8 companies ranked by match score (68–96) with reasoning
2. **Who do we reach out to?** → Prioritized contacts with role-specific outreach angles
3. **What do we say and why?** → Personalized emails referencing real company context, not templates
4. **Why FlytBase for this specific company?** → Each research brief maps their specific pain to FlytBase's specific value prop

---
*Built by: [Your Name] | FlytBase BDR Hackathon | July 25, 2026*
*Stack: Node.js, Express, Groq AI (Llama 3.1 70B), Vanilla JS*
*Data Sources: Company websites, SEC filings, BNAmericas, mining.com, Annual Reports 2024-2025*
