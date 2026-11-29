# Cross-Workstream Dependency Map — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Status:** `PROPOSED (Pending TASK 002.3 Verification Sign-Off)` *(Logical dependency model guiding Wave 1–6 execution)*  
**Date:** 2026-11-29

---

## 1. Visual Dependency Graph

```mermaid
flowchart TB
    T2["TASK 002 Approved\n(ADRs 0001–0008 + Specs)"]

    subgraph Wave1["Wave 1 — Parallel Initialization"]
        WS01["WS01: Monorepo &\nShared Packages (@v4a/*)"]
        WS09["WS09: UX/UI Design\n(Stitch — 15 Flows & Tokens)"]
        WS04C["WS04: Pilot Content\nAuthoring (A0/A1/A2)"]
        WS07B["WS07: Gemini vs OpenAI\nBenchmark (AI Studio)"]
    end

    subgraph Wave2["Wave 2 — Data & Security Core"]
        WS02["WS02: PostgreSQL Migrations\n(10 Domains)"]
        WS03["WS03: Auth, RBAC &\nAutomated RLS Tests"]
    end

    subgraph Wave3["Wave 3 — Engine & CMS"]
        WS05["WS05: Activity Engine\n(13 Types + Zod + Fallback)"]
        WS04CMS["WS04: CMS /admin &\nPublish Workflow"]
    end

    subgraph Wave4["Wave 4 — Student Clients & Speaking"]
        WEB["Web Student Portal\n& Audio/Recording"]
        MOB["Android Expo App\n& Native Audio"]
    end

    subgraph Wave5["Wave 5 — Engagement, AI & Launch"]
        WS06["WS06: Server-Authoritative\nXP, Streaks & Badges"]
        WS07I["WS07: AI/STT Adapter\n(Gated by Benchmark)"]
        WS10["WS10: Hosting Finalized,\nQA/Security Sign-Off & Launch"]
    end

    T2 --> WS01
    T2 --> WS09
    T2 --> WS04C
    T2 --> WS07B

    WS01 --> WS02
    WS02 --> WS03
    WS01 --> WS05
    WS03 --> WS04CMS
    WS05 --> WS04CMS
    WS09 --> WS04CMS

    WS04CMS --> WEB
    WS04C --> WS04CMS
    WS05 --> WEB
    WS09 --> WEB

    WS03 --> MOB
    WS05 --> MOB
    WS09 --> MOB
    WEB -->|"Audio/Recording API parity"| MOB

    WS03 --> WS06
    WEB --> WS06
    WS07B -->|"Product Owner Go/No-Go"| WS07I
    WS03 --> WS07I

    WEB --> WS10
    MOB --> WS10
    WS06 --> WS10
    WS07I --> WS10
```

---

## 2. Critical Path & Blocking Gates

1. **Critical Path:** `TASK 002 Review` → `Monorepo & @v4a/schemas` → `DB Migrations (10 Domains) & RLS Suite` → `CMS & Pilot Content Published` → `Web Student Portal & Audio` → `Android Expo App` → `QA/Security Release Gate`.
2. **External Decision Gates (Non-Blocking for Local Wave 1, Blocking for Staging/Launch):**
   - **IVS GitHub Org slug & repo creation** → blocks remote CI/CD (does not block local scaffolding).
   - **Final Hosting Selection (`ADR-0005`: Vercel vs. Cloudflare) & Domain** → blocks Staging Web deployment (Wave 3+).
   - **Gemini vs. OpenAI Benchmark Sign-Off (`ADR-0007`)** → blocks AI Tutor integration (Wave 5); does **not** block core learning or speaking MVP.
   - **Licensed North/South Audio & Human Language Reviewer** → blocks publishing Pilot lessons in CMS (Wave 3).
