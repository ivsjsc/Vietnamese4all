# Implementation Blueprint & Multi-Agent Work Packages — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Phase:** Transition from Phase 2 (Architecture Finalization) → Phase 3 (Implementation)  
**Status:** `PROPOSED` (Ready for Implementation Review; execution begins only after TASK 003 approval)  
**Date:** 2026-11-29

---

## 1. Authoritative Contract Governance

Before any parallel agent execution begins in Phase 3:
1. All agents consume the **single authoritative contract set** established in TASK 002 (`database-architecture.md`, `rls-policy-matrix.md`, `api-architecture.md`, `shared-packages.md`, `activity-engine.md`, `ai-architecture.md`).
2. **Zero Conflicting Schemas:** No agent may invent local database columns, alternate activity JSON shapes, or custom API error formats outside `packages/*` and `supabase/migrations/`.
3. **File Ownership Locking:** Parallel workstreams operate on disjoint paths and merge via reviewed PRs against `main`.

---

## 2. Independent Multi-Agent Work Packages (8 Specialized Agents)

| # | Agent Role | Primary Tool / Owner | Owned Paths / Artifacts | Entry Prerequisite | Acceptance Criteria |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Architecture Agent** | Antigravity | `docs/architecture/*`, `packages/config`, root workspace config, ADR updates | TASK 002 approved | Monorepo compiles cleanly; dependency rules enforced; zero cross-app imports. |
| **2** | **Database Agent** | Qoder (DB track) | `supabase/migrations/0001..0009`, `supabase/seed/`, generated `@v4a/shared-types` | WP-1 (Monorepo) | All 10 domains migrate cleanly on local Supabase CLI; seed script idempotent; types generated. |
| **3** | **Security Agent** | QA / Security Agent | `supabase/tests/*.sql` (pgTAP RLS suite), secret scan CI, Edge Function auth guard review | WP-2 (Migrations) | All 10 RLS specs (`RLS-01`..`RLS-10`) pass 100%; 0 secrets in bundles/repo. |
| **4** | **Product / UX Agent** | Stitch | Sitemap hi-fi screens, 15 user flows, Design Tokens, Component states, Web/Mobile handoff | TASK 002 approved (can run in parallel with Sprint 1) | All 15 flows cover English-first UI, North/South audio badges, mic/error/fallback states. |
| **5** | **Content Agent** | Content & Curriculum Agent | Pilot A0/A1/selected A2 lesson JSON packs, audio recording scripts, metadata sheets | TASK 002 approved + `@v4a/schemas` | 100% lessons pass Zod validation, 10 minimum standards, license metadata verified, human review queued. |
| **6** | **AI Agent** | Google AI Studio | `docs/ai/evaluation-report.md`, versioned `prompt-library.md`, `@v4a/ai-contracts`, benchmark dataset | TASK 002 approved + sample A0–A2 lessons | Gemini vs. OpenAI benchmarked across all 6 capabilities with empirical cost/latency/quality data. |
| **7** | **Mobile / Web Agent** | Qoder (Web & Mobile tracks) | `packages/*`, `apps/web/*` (Student + CMS), `apps/mobile/*` (Expo Android), `supabase/functions/*` | WP-2 (DB), WP-4 (UX), `@v4a/schemas` | Strict TS + lint pass; Web/Android share `@v4a/*`; all Edge Functions idempotent & server-authoritative. |
| **8** | **QA Agent** | Independent QA Agent | `docs/quality/*`, Playwright E2E (`apps/web/tests/e2e`), Maestro E2E (`apps/mobile/tests/e2e`), Release sign-off | WP-3, WP-7 deployed to Staging | Independent pass/fail verification on all 11 mandatory test categories; real Android device testing passed. |

---

## 3. Execution Waves (Parallelism Without Conflicts)

- **Wave 1 (TASK 003 — Foundation):** WP-1 (Monorepo + `@v4a/*` contracts) + WP-4 (Stitch UX) + WP-5 (Content A0 sample authoring) + WP-6 (Gemini vs. OpenAI benchmark) — *zero code conflicts*.
- **Wave 2 (TASK 004 — Backend & RLS):** WP-2 (SQL Migrations 0001..0009 + Auth/RBAC) + WP-3 (Automated pgTAP RLS suite) + Staging Supabase provisioning (after approval).
- **Wave 3 (TASK 005 — CMS & Learning Engine):** WP-7 (CMS `/admin` + `publish-content` + Activity Renderer) + WP-5 (Import & review Pilot A0/A1 lessons).
- **Wave 4 (TASK 006 — Web MVP & Audio/Speaking):** WP-7 (Web Student Portal + Shadowing + Private Voice Recording + Role-play/Voice Acting) + WP-8 (Playwright E2E).
- **Wave 5 (TASK 007 — Android MVP):** WP-7 (Expo Dev Builds Android App + Native Audio/Interruption/Retry) + WP-8 (Maestro + Real Android Devices).
- **Wave 6 (TASK 008 — Gamification, AI & Launch Hardening):** WP-7 (XP/Streaks/Badges + AI Adapter *if benchmark approved*) + WP-8 (Full Security & QA Release Gate).
