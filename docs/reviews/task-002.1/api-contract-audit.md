# API Contract Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `api-architecture.md`, `shared-packages.md`, `system-architecture.md`, `rls-policy-matrix.md`  
**Audit Mode:** Independent Read-Only Specification Audit  
**Date:** 2026-11-29

---

## 1. Contract Audit Matrix

| Criterion | Status | Assessment |
| :--- | :---: | :--- |
| **Unified Error Contract** | `PASS` | `ApiErrorResponse` with 11 standard error codes and `request_id` is clean and platform-agnostic. |
| **Authentication & JWT Verification** | `PASS` | `Authorization: Bearer <jwt>` mandatory; server resolves `auth.uid()` and ignores client-supplied `user_id`. |
| **Idempotency** | `PASS` | `Idempotency-Key: <uuid-v4>` required on mutation Edge Functions backed by `gamification.idempotency_keys`. |
| **Pagination & Versioning** | `PASS` | `limit <= 100` cap; `api_version` + `schema_version` cleanly separated. |
| **Endpoint Completeness & Surface Minimization** | `FAIL` (`F-07`) | Two contract gaps: (1) `award-xp` is exposed as a `student+` callable endpoint despite `complete-lesson` and `submit-assessment` already awarding XP internally; (2) no endpoint is defined for recording non-quiz `activity_attempts`, even though `rls-policy-matrix.md` blocks direct client `INSERT` to `learning.activity_attempts`. |
| **Web / Mobile / Deno Package Resolution** | `WARN` (`F-14`) | `shared-packages.md` and `c4-diagrams.md` specify Edge Functions (Deno) importing `@v4a/*` workspace packages, but no Deno `deno.json` import-map strategy is documented. |

---

## 2. API Audit Findings

### `F-07` (`HIGH` — Blocks TASK 003 Track A `@v4a/api-contracts`)
- **Source:** `docs/architecture/api-architecture.md` (§3) vs. `docs/architecture/rls-policy-matrix.md` (§1, `learning.activity_attempts`)
- **Problem:**
  1. `learning.activity_attempts` denies direct client `INSERT` (requiring Edge Function / `service_role`), yet `api-architecture.md` defines no endpoint to submit non-quiz activities (`vocabulary`, `flashcard`, `matching`, `shadowing`, `voice_recording`, `dialogue`, `voice_acting`, `role_play`, `culture`).
  2. Exposing `award-xp` as a public `student+` endpoint creates unnecessary attack surface and potential double-award confusion.
- **Correction:**
  1. Remove `award-xp` as a public student-callable Edge Function — make XP awarding an internal PostgreSQL RPC invoked strictly by `complete-lesson`, `submit-assessment`, and `record-activity-attempt`.
  2. Add `record-activity-attempt` (`POST`, `student+`, `Idempotency-Key`) to `api-architecture.md` and `@v4a/api-contracts`.

### `F-14` (`INFO` — Non-blocking; address in TASK 003 setup)
- **Source:** `docs/architecture/shared-packages.md` (§1) & `c4-diagrams.md` (§2)
- **Problem:** Supabase Edge Functions run on Deno, which does not automatically resolve `pnpm` workspace symlinks (`@v4a/*`) without a `deno.json` import map and Deno-compatible ESM specifiers.
- **Correction:** Define `supabase/functions/deno.json` import aliases mapping `@v4a/schemas`, `@v4a/api-contracts`, `@v4a/ai-contracts`, and `@v4a/constants` to relative TypeScript sources using `npm:zod` (or JSR) during TASK 003 Track A/B.
