# TASK 003 Proposal — Monorepo Foundation, Shared Contracts & Local Database Baseline

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Predecessor:** TASK 002 — Architecture Finalization & Product Blueprint  
**Status:** `PROPOSED — DO NOT AUTO-START` (Awaiting Product Owner review & explicit execution approval)  
**Date:** 2026-11-29

---

## 1. Objective

Transition Vietnamese4all from architecture documentation into a verified, local-first engineering foundation — without deploying to Production or creating unapproved cloud resources.

---

## 2. Proposed Scope of TASK 003

### Track A — Monorepo & Shared Packages (Local Workspace)
1. Initialize local Git repository (with strict `.gitignore` for `.env*`, secrets, build artifacts) and `pnpm-workspace.yaml` per `ADR-0001`.
2. Scaffold `@v4a/config` (ESLint, Prettier, strict `tsconfig.json`, Node LTS `.nvmrc`).
3. Implement pure TypeScript shared packages per `docs/architecture/shared-packages.md`:
   - `@v4a/shared-types` (enums, domain interfaces)
   - `@v4a/constants` (levels A0–C2, accents, audio/MIME limits, XP schedule)
   - `@v4a/schemas` (Zod schemas + `schema_version` for all 13 Activity types + audio metadata validation)
   - `@v4a/api-contracts` (Edge Function request/response DTOs & unified error model)
   - `@v4a/ai-contracts` (AI structured output & quota schemas)
   - `@v4a/content-engine` (dialect fallback resolver, unsupported activity fallback)
   - `@v4a/utils` (idempotency & date/streak helpers)
4. Write unit tests (`Vitest`) covering all 13 Activity Zod schemas, fallback handling, and dialect resolution.

### Track B — Local Supabase Database Migrations & Automated RLS Test Suite
1. Verify local prerequisites (`F-11`): Node 22 LTS (`.nvmrc`), Docker daemon running, and pinned `supabase` CLI (`pnpm exec supabase` / devDependency — zero cloud projects created unless explicitly approved).
2. Author SQL migrations `0001` through `0009` matching `docs/architecture/database-architecture.md` and `rls-policy-matrix.md` (including `internal` schema RPC isolation `F-03`, column-level grants `F-01`/`F-02`/`F-08`, partial unique indexes `F-09`, complete FKs & `ON DELETE` rules `F-04`, and `deno.json` import map `F-14`).
3. Author safe local `supabase/seed/seed.sql` (A0 sample level/course/unit/lesson, test accounts for each role — local dev only).
4. Implement automated pgTAP / SQL RLS test suite (`supabase/tests/`) verifying **`RLS-01` through `RLS-16`**.

### Track C — Parallel Non-Code Tracks (Can Run Simultaneously Upon Approval)
- **Stitch (UX/UI):** Produce wireframes & design tokens for the 15 flows in `docs/product/sitemap.md` and `user-flows.md`.
- **Google AI Studio (AI Research):** Execute the Gemini vs. OpenAI benchmark per `docs/ai/provider-benchmark-plan.md` and deliver `docs/ai/evaluation-report.md`.
- **Content Agent:** Author 2–3 Pilot A0 sample lessons conforming to `@v4a/schemas` and `docs/product/curriculum-architecture.md`.

---

## 3. Out of Scope for TASK 003
- No Next.js feature UI or Expo Mobile screens yet (scheduled for TASK 004 / TASK 005).
- No Production Supabase provisioning, no Production hosting deployment, no domain/DNS changes.
- No live Gemini/OpenAI API integration in Edge Functions until benchmark sign-off.

---

## 4. Acceptance Criteria for TASK 003
1. `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass 100% across all `packages/*`.
2. `supabase db reset` runs migrations `0001`..`0009` cleanly with zero warnings/errors on local Docker.
3. All 16 automated RLS tests (`RLS-01`..`RLS-16`) pass 100%.
4. Zero secrets committed; `.env.example` documents required keys without values.

---

## 5. Approvals Requested Before Starting TASK 003
1. Approve execution of **TASK 003** (Tracks A, B, and optionally parallel Track C).
2. *(Optional now, required before Wave 3)* Confirm **ADR-0005** hosting preference (Vercel vs. Cloudflare), IVS GitHub Org slug, and recording retention TTL (90 days proposed).
