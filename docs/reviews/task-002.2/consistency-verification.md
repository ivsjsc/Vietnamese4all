# Cross-Document Consistency Verification — TASK 002.2

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-29  
**Scope:** Repository-wide cross-reference of all TASK 002 active specifications (preserving TASK 001 historical evidence and TASK 002.1 audit reports untouched)

---

## 1. Cross-Check Matrix

| Subject | Documents Cross-Checked | Result |
| :--- | :--- | :---: |
| **Answer option security (`F-01`)** | `database-architecture.md`, `rls-policy-matrix.md`, `security-architecture.md`, `api-architecture.md`, `threat-model.md` | `CONSISTENT` (Column-level `GRANT SELECT` omitting `is_correct` + `published` RLS + `security_invoker = true` view + `RLS-11`) |
| **Lesson progress (`F-02`)** | `database-architecture.md`, `rls-policy-matrix.md`, `security-architecture.md`, `threat-model.md`, `gamification.md` | `CONSISTENT` (Column-level `GRANT UPDATE (last_activity_id)` only + `in_progress` RLS + `RLS-12`) |
| **RPC permissions (`F-03`)** | `database-architecture.md`, `authentication-rbac.md`, `security-architecture.md`, `rls-policy-matrix.md`, `api-architecture.md`, `gamification.md`, `threat-model.md` | `CONSISTENT` (Non-exposed `internal` schema + `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` + `SET search_path = ''` + `RLS-13`) |
| **FK & deletion behavior (`F-04`)** | `database-architecture.md`, `database-erd.md`, `data-retention.md` | `CONSISTENT` (Missing FKs added; complete `ON DELETE` & staff deactivation matrix) |
| **Recording access (`F-06`)** | `security-architecture.md`, `rls-policy-matrix.md`, `database-architecture.md`, `threat-model.md`, `authentication-rbac.md` | `CONSISTENT` (Owner-only MVP across all docs + `RLS-14`) |
| **Activity attempts & XP (`F-07`)** | `api-architecture.md`, `system-architecture.md`, `c4-diagrams.md`, `rls-policy-matrix.md`, `security-architecture.md`, `activity-engine.md`, `gamification.md`, `database-architecture.md` | `CONSISTENT` (`record-activity-attempt` defined; `internal.award_xp_tx` internal-only; `RLS-15`) |
| **Answer keys (`F-08`)** | `database-architecture.md`, `database-erd.md`, `rls-policy-matrix.md`, `activity-engine.md`, `api-architecture.md`, `security-architecture.md`, `threat-model.md` | `CONSISTENT` (`content.questions.answer_key` server-only + excluded from learner column grants + `RLS-16`) |
| **Recording duration (`F-05`)** | `system-architecture.md`, `database-architecture.md`, `security-architecture.md`, `shared-packages.md`, `user-flows.md`, `speech-architecture.md` | `CONSISTENT` (`120s` / `120000 ms` hard ceiling everywhere) |
| **Partial unique indexes (`F-09`)** | `database-architecture.md`, `task-003-plan.md` | `CONSISTENT` (`WHERE deleted_at IS NULL`) |
| **AI quota (`F-10`)** | `ai-architecture.md`, `database-architecture.md`, `authentication-rbac.md` | `CONSISTENT` (`internal.reserve_ai_quota_tx` / `release_ai_quota_tx`) |
| **Local prerequisites (`F-11`)** | `architecture-baseline.md`, `task-003-plan.md` | `CONSISTENT` (Node 22 LTS + pinned `pnpm exec supabase` + Docker) |
| **ERD completeness (`F-12`)** | `database-architecture.md`, `database-erd.md` | `CONSISTENT` (All 41 tables present in both) |
| **Edge Function imports (`F-14`)** | `shared-packages.md`, `task-003-plan.md` | `CONSISTENT` (`deno.json` import map + `deno check`) |

---

## 2. Search Evidence (PowerShell Scan Executed Post-Patch)

- `Select-String "60s max"` across all active TASK 002 docs: **0 matches**.
- `Select-String "RLS-10"` across all active TASK 002 docs: **1 match** (only the `RLS-10` row itself inside `rls-policy-matrix.md`, followed by `RLS-11`..`RLS-16`).
- `Select-String "Status:.*APPROVED"` across all active TASK 002 docs: **0 matches** (only `ADR-0007` prose note inside `ACCEPTED` status).
- `Select-String "\baward-xp\b"` across all active TASK 002 docs: **0 matches** (remaining matches exist only in preserved historical TASK 001 files `architecture-assessment.md`, `system-context.md`, `roadmap.md`).
