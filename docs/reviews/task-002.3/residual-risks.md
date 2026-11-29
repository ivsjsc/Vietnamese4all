# Residual Risks & Unresolved Owner Decisions — TASK 002.3

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-29

---

## 1. Remaining Technical & Implementation Risks (Non-Blocking for Spec Sign-Off; Mandatory Runtime Gates)

| Risk ID | Risk Description | Severity | Mitigation / Required Implementation Test |
| :--- | :--- | :---: | :--- |
| **RR-01** | **Unverified Runtime Security & Migration Execution:** All 41 tables, column-level grants, `internal` RPC locks, and `RLS-01`..`RLS-16` are verified at the *specification* level only. | `HIGH (Runtime)` | Must execute `supabase db reset` + full pgTAP `RLS-01`..`RLS-16` suite in TASK 003 Track B before merging any schema. |
| **RR-02** | **Local Workstation Tooling Readiness (`F-11`):** Local machine currently lacks `supabase` CLI and runs non-LTS `Node v24.14.0`. | `MEDIUM` | Verify Node 22 LTS (`.nvmrc`), Docker daemon, and pinned `pnpm exec supabase` prior to executing TASK 003 Track B. |
| **RR-03** | **Deno Edge Function Workspace Import Resolution (`F-14`):** `pnpm` workspaces + Deno `deno.json` import maps must be tested with real Zod schemas. | `LOW` | Validate with `deno check` during TASK 003 Track A/B. |
| **RR-04** | **AI Quota Concurrency Under Load (`F-10`):** Atomic reservation SQL must be tested with parallel requests. | `MEDIUM` | Automated concurrency test required in Wave 5 prior to AI launch. |
| **RR-05** | **Android Real-Device Audio Interruption Handling:** Native recording/playback under calls, Bluetooth disconnect, and backgrounding. | `HIGH (Mobile)` | Real Android device test matrix mandatory in Wave 4/5. |

---

## 2. Eight Tracked Owner Decisions (Explicitly Open — Not Assumed Resolved)

| # | Decision Required | Current Status | Blocks Which Wave? |
| :-: | :--- | :---: | :--- |
| 1 | Hosting vendor: **Vercel vs. Cloudflare** (`ADR-0005`) | `NEEDS APPROVAL` | Wave 3 (Staging Web deploy) |
| 2 | Domain & DNS strategy (custom domain vs. IVS Academy subdomain) | `UNKNOWN` | Wave 3 (Staging OAuth & deep links) |
| 3 | IVS GitHub organization slug & repository access | `UNKNOWN` | Wave 2 (Remote CI/CD & push) |
| 4 | Supabase organization access & Dev/Staging/Prod project provisioning | `UNKNOWN` | Wave 2 (Staging Supabase setup) |
| 5 | AI & Speech provider selection after Gemini vs. OpenAI benchmark (`ADR-0007`) | `NEEDS APPROVAL` | Wave 5 (AI Tutor integration) |
| 6 | Recording (`90d` proposed) & AI conversation (`180d` proposed) retention policies | `NEEDS APPROVAL` | Wave 5 (Retention cleanup cron) |
| 7 | Licensed North/South audio assets & qualified Vietnamese language reviewer | `UNKNOWN` | Wave 3 (CMS Pilot content publish) |
| 8 | Pilot cohort definition & AI cost ceiling per active learner | `UNKNOWN` | Wave 6 (Pilot Go-Live gate) |
