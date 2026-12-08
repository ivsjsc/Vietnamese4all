# TASK 003 — Execution Plan (`G0`)

**Project:** Vietnamese4all (IVS Academy)  
**Authorization:** Owner Approved — All Tracks, Subject to Gated Execution (Local-First)  
**Date:** 2026-11-30

---

## 1. Gate-Controlled Execution Sequence

| Gate | Scope | Execution Plan | Expected Outcome |
| :-: | :--- | :--- | :--- |
| **G0** | Environment & Baseline | Inspect local toolchain, save raw evidence (`env-baseline.txt`), verify zero cloud targets. | `PASS` |
| **G1** | **Track A** — Monorepo & 8 Shared Packages | Initialize local Git + `pnpm` workspace + `.nvmrc` (`22.16.0`) + `.env.example` + 8 packages (`@v4a/config`, `@v4a/shared-types`, `@v4a/constants`, `@v4a/schemas`, `@v4a/api-contracts`, `@v4a/ai-contracts`, `@v4a/content-engine`, `@v4a/utils`). Run `pnpm install`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test` under Node `v22.16.0`. | Target: `PASS` |
| **G2** | **Track B Gate C-1** — Local Tooling Check | Verify Node 22 LTS, pnpm, pinned `pnpm exec supabase --version`, Docker daemon, and Deno CLI. | **`BLOCKED`** (Docker daemon not running; Deno not found) |
| **G3–G4** | **Track B** — Migrations `0001`–`0009` & pgTAP `RLS-01`..`RLS-16` | **HELD** per Section B0 ("If C-1 fails: Do not begin database migrations"). Document exact blocker & recovery commands. | **`BLOCKED AT C-1`** |
| **G5** | **Track C** — Parallel Non-Code Workstreams | Deliver C1 (15 UX/UI flows + design tokens + component/screen inventory), C2 (Gemini vs. OpenAI benchmark methodology + identical test cases + offline/mock evaluation harness — zero paid APIs), C3 (A0 sample curriculum JSON validated directly against `@v4a/schemas` with separated server-only answer keys). | Target: `PASS` |
| **G6** | Cross-Track Integration | Verify shared types, all 13 activity schemas, API contracts (`record-activity-attempt`), AI contracts, UX flows, and A0 sample content schema validation are 100% consistent with TASK 002.3 specs. | Target: `PASS (for Track A + Track C; Track B pending C-1)` |
| **G7** | Final Reporting & Stop | Produce all 16 reports in `docs/implementation/task-003/` + raw evidence in `evidence/`. Report exact status (`PARTIALLY COMPLETE` due to Track B C-1 block). Stop before TASK 004. | Stop & Await Owner |

---

## 2. Cloud & Cost Guardrails
Zero remote Supabase projects, zero GitHub remotes, zero Vercel/Cloudflare deploys, zero paid AI API calls, zero real learner PII.
