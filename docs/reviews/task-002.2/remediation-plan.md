# TASK 002.2 — Specification Remediation Plan

**Project:** Vietnamese4all (IVS Academy)  
**Phase:** TASK 002.2 — Specification Remediation Patch (Documentation-Only)  
**Predecessor:** TASK 002.1 Independent Architecture Review (`BLOCKED — CRITICAL ISSUES FOUND`)  
**Date:** 2026-11-29

---

## 1. Remediation Scope & Principles

- Remediate all 14 findings (`F-01` through `F-14`) without altering any accepted ADR (`ADR-0001`..`ADR-0008`), without writing code or SQL migrations, and without touching TASK 001 discovery evidence or TASK 002.1 audit reports.
- Establish complete 10-field test specifications for `RLS-11` through `RLS-16`.

## 2. Finding-to-Document Remediation Plan

| Finding | Severity | Root Cause | Planned Remediation | Affected Documents | Dependencies / Risks |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **F-01** | `HIGH` | Unspecified PostgreSQL view security mode (`security_invoker`) on `v_learner_answer_options`. | Use column-level `GRANT SELECT` omitting `is_correct` + `published` RLS + `WITH (security_invoker = true)` view; add `RLS-11`. | `database-architecture.md`, `rls-policy-matrix.md`, `security-architecture.md`, `threat-model.md` | Must align with `F-08` (`questions.answer_key`). |
| **F-02** | `CRITICAL` | Row-level RLS `UPDATE` on `learning.lesson_progress` does not restrict columns. | Revoke table-wide `UPDATE`; grant column-level `GRANT UPDATE (last_activity_id)` only + `in_progress` RLS; add `RLS-12`. | `database-architecture.md`, `rls-policy-matrix.md`, `security-architecture.md`, `threat-model.md` | Must verify in pgTAP (`RLS-12`) in TASK 003. |
| **F-03** | `CRITICAL` | PostgreSQL default `PUBLIC EXECUTE` on `SECURITY DEFINER` RPCs. | Isolate internal mutation RPCs in non-exposed `internal` schema + `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` + `SET search_path = ''`; add `RLS-13`. | `database-architecture.md`, `authentication-rbac.md`, `security-architecture.md`, `rls-policy-matrix.md`, `api-architecture.md`, `gamification.md`, `threat-model.md` | Must distinguish read-only `public` RLS helpers from `internal` mutation RPCs. |
| **F-04** | `HIGH` | Missing FKs (`user_recordings.activity_id`, `activity_attempts.lesson_id`) and missing `ON DELETE` matrix for staff FKs. | Add missing FKs; publish complete `ON DELETE` & staff deactivation policy matrix (`SET NULL` on staff FKs, `CASCADE` on learner rows, `RESTRICT` on curriculum parents). | `database-architecture.md`, `database-erd.md`, `data-retention.md` | Prevents `delete-user-data` FK failures. |
| **F-05** | `MEDIUM` | `system-architecture.md` stated `60s max` vs. `120s` everywhere else. | Standardize canonical ceiling to `120s` (`120000 ms`), distinct from `10 MB` upload cap and `12s` provider timeout. | `system-architecture.md` | Aligns Web, Android, DB constraint, and `@v4a/constants`. |
| **F-06** | `HIGH` | `security-architecture.md` allowed Teacher read on `user-recordings`, conflicting with owner-only RLS. | Enforce Owner-only MVP read policy across all docs; add `RLS-14`. | `security-architecture.md`, `rls-policy-matrix.md`, `database-architecture.md`, `threat-model.md` | Owner explicitly confirmed Owner-only MVP direction. |
| **F-07** | `HIGH` | No Edge Function for non-quiz `activity_attempts`; `award-xp` exposed as `student+`. | Define `record-activity-attempt` Edge Function; demote XP awarding strictly to `internal.award_xp_tx`; add `RLS-15`. | `api-architecture.md`, `system-architecture.md`, `c4-diagrams.md`, `rls-policy-matrix.md`, `security-architecture.md`, `activity-engine.md`, `gamification.md`, `database-architecture.md` | Eliminates XP attack surface & unblocks all 13 activity types. |
| **F-08** | `HIGH` | No server-side answer key storage for `fill_blank` and `sentence_order`. | Add server-only `content.questions.answer_key jsonb` (excluded from learner column `GRANT SELECT`), prohibit answer keys in `lesson_activities.payload`; add `RLS-16`. | `database-architecture.md`, `database-erd.md`, `rls-policy-matrix.md`, `activity-engine.md`, `api-architecture.md`, `security-architecture.md`, `threat-model.md` | Supports North/South lexical variants & preserves diacritics. |
| **F-09** | `MEDIUM` | Standard `UNIQUE` constraints on soft-deletable `courses`/`lessons` block slug/order reuse. | Specify partial unique indexes `WHERE deleted_at IS NULL` + restoration rules. | `database-architecture.md`, `task-003-plan.md` | Prevents CMS slug/order collisions. |
| **F-10** | `MEDIUM` | Naive quota check allows concurrent burst bypass on `ai.ai_usage_quotas`. | Define atomic `internal.reserve_ai_quota_tx` / commit / `release_ai_quota_tx` refund protocol. | `ai-architecture.md`, `database-architecture.md`, `authentication-rbac.md` | Provider-independent; ready before Wave 5 AI. |
| **F-11** | `MEDIUM` | Missing local `supabase` CLI and non-LTS Node `v24.14.0`. | Document Node 22 LTS baseline + reproducible pinned Supabase CLI (`pnpm exec supabase`) + Docker prereq. | `architecture-baseline.md`, `task-003-plan.md` | Local setup prereq before TASK 003 Track B. |
| **F-12** | `LOW` | 5 supporting tables omitted from `database-erd.md`. | Add `content_localizations`, `media_variants`, `idempotency_keys`, `prompt_templates`, `deletion_requests` to ERD. | `database-erd.md` | Full 41/41 table parity. |
| **F-13** | `LOW` | `APPROVED` header labels on pre-sign-off TASK 002 docs. | Standardize status labels (`PROPOSED (Pending TASK 002.3 Verification Sign-Off)`) and publish status vocabulary. | `architecture-baseline.md`, `system-architecture.md`, `c4-diagrams.md`, `dependency-map.md` | Clear governance hygiene. |
| **F-14** | `INFO` | Deno runtime import strategy for `@v4a/*` packages undocumented. | Specify `supabase/functions/deno.json` import maps, pinned `npm:zod`, zero Node built-ins, and `deno check` CI gate. | `shared-packages.md`, `task-003-plan.md` | Prevents Edge Function build friction in TASK 003. |
