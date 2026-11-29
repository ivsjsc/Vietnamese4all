# Security & RLS Verification Report — TASK 002.3

**Project:** Vietnamese4all (IVS Academy)  
**Mode:** Independent Read-Only Verification  
**Date:** 2026-11-29

---

## 1. Security Rule Verification Summary

| Security Dimension | Spec Verification | Runtime Status | Evidence |
| :--- | :---: | :---: | :--- |
| **Row-Level vs. Column-Level Privileges** | `VERIFIED (Spec)` | `NOT YET TESTED` | Column-level `GRANT SELECT` on `content.answer_options` & `content.questions` and `GRANT UPDATE (last_activity_id)` on `learning.lesson_progress` explicitly documented (`database-architecture.md` §3, `rls-policy-matrix.md` §1). |
| **View Security (`security_invoker`)** | `VERIFIED (Spec)` | `NOT YET TESTED` | `content.v_learner_answer_options` explicitly declared `WITH (security_invoker = true)` over column-granted non-sensitive columns. |
| **Internal `SECURITY DEFINER` RPC Isolation** | `VERIFIED (Spec)` | `NOT YET TESTED` | Isolated in non-exposed `internal` schema; `SET search_path = ''`; `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;`. Read-only `public` RLS helpers clearly separated (`authentication-rbac.md` §4). |
| **Storage Access & Signed URLs (`user-recordings`)** | `VERIFIED (Spec)` | `NOT YET TESTED` | Private bucket, UUID-only paths, 900s playback TTL, 120s internal STT TTL, strictly **Owner-only** in MVP across all docs (`security-architecture.md` §2, `rls-policy-matrix.md` §1). |
| **Answer Key Confidentiality** | `VERIFIED (Spec)` | `NOT YET TESTED` | `content.questions.answer_key` excluded from learner column grants and never embedded in `lesson_activities.payload`. |
| **Activity Attempt & XP Integrity** | `VERIFIED (Spec)` | `NOT YET TESTED` | Direct client writes denied; `record-activity-attempt` enforces JWT + published check + idempotency; `internal.award_xp_tx` is internal-only. |

---

## 2. Verification of `RLS-01` through `RLS-16`

- **`RLS-01`..`RLS-10`:** Preserved intact in `rls-policy-matrix.md` §2 covering cross-user isolation, role self-escalation, direct XP/streak tampering, direct lesson completion, draft leakage, teacher assignment scoping, editor self-publish block, cross-user storage download, and immutable audit logs.
- **`RLS-11`..`RLS-16`:** Independently verified in `rls-policy-matrix.md` §3 — all 6 specifications contain all 10 required fields (Test ID, Security objective, Preconditions, Test actor & role, Test data, Operation attempted, Expected result, Failure condition, Related finding, Related DB object/policy/function/storage) and include explicit negative test cases.

**Unresolved Runtime Concern:** None of `RLS-01`..`RLS-16` have been executed against PostgreSQL yet. Runtime pass proof is a mandatory exit gate of TASK 003 Track B.
