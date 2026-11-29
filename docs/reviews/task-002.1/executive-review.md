# Executive Architecture Review — TASK 002.1

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Audit Type:** Independent Read-Only Architecture Review & Validation  
**Date:** 2026-11-29  
**Final Decision:** **`BLOCKED — CRITICAL ISSUES FOUND`**

---

## 1. Executive Verdict

The overall Vietnamese4all architecture (Monorepo + Supabase 10-domain PostgreSQL + Expo Android + Next.js Web + provider-independent AI + CEFR-inspired A0/A1/A2 Pilot) is **fundamentally sound and well-structured**.

However, this independent audit identified **2 `CRITICAL` security specification defects** (`F-02`, `F-03`) and **5 `HIGH` architectural/contract blockers** (`F-01`, `F-04`, `F-06`, `F-07`, `F-08`) that, if implemented literally as written in TASK 002, would introduce **direct RLS/RPC privilege-escalation vulnerabilities, quiz answer leakage or lockout, account-deletion FK failures, and missing API endpoints**.

Accordingly, TASK 003 is **`BLOCKED — CRITICAL ISSUES FOUND`** until a fast, targeted documentation patch (**TASK 002.2 — Specification Remediation**) corrects the blocking findings and receives owner sign-off. **No fundamental redesign is required.**

---

## 2. Explicit Separation of Verification Levels

To avoid false confidence, this audit strictly separates four verification dimensions:

| Verification Dimension | Current Status | Evidence |
| :--- | :---: | :--- |
| **1. Document Existence** | `COMPLETE (43/43 docs)` | All TASK 001 and TASK 002 required deliverables exist in `docs/`. |
| **2. Specification Completeness** | `PARTIAL (7 Blocking Gaps)` | Strong coverage of 10 domains, 13 activities, C4, AI benchmark, and hosting eval; blocked by missing PostgreSQL grant/view/FK/API specifics (`F-01`..`F-04`, `F-06`..`F-08`). |
| **3. Internal Consistency** | `PARTIAL (4 Drifts)` | 4 concrete cross-document drifts found (`F-05` 60s vs 120s, `F-06` teacher recording read, `F-07` `activity_attempts` API gap, `F-12` 5 tables omitted from ERD). |
| **4. Actual Implementation Verification** | **`NOT STARTED (0% Runtime Verified)`** | **Zero** SQL migrations, RLS policies, Edge Functions, Zod schemas, or builds have been executed or tested at runtime. Runtime security and migration correctness remain **unverified** until TASK 003 tests actually run. |

---

## 3. Summary of Blocking Findings Requiring Resolution Before TASK 003

1. **`F-02` (`CRITICAL` — Security/RLS):** Direct client `UPDATE` on `learning.lesson_progress` allows column tampering (`score_pct`, `completed_at`, `lesson_version`). Must restrict via column-level `GRANT UPDATE (last_activity_id)` or a locked RPC + `RLS-12`.
2. **`F-03` (`CRITICAL` — Security/RLS):** Internal `SECURITY DEFINER` mutation RPCs lack mandatory `REVOKE EXECUTE FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;`, risking direct PostgREST `/rpc/` XP minting. Add `RLS-13`.
3. **`F-01` (`HIGH` — Security/RLS):** `content.v_learner_answer_options` lacks `security_invoker` vs. column-level `GRANT` specification, risking draft quiz leakage or learner lockout. Add `RLS-11`.
4. **`F-04` (`HIGH` — Database):** Missing FKs on `user_recordings.activity_id` and `activity_attempts.lesson_id`, plus missing `ON DELETE` policy matrix for staff authorship FKs.
5. **`F-06` (`HIGH` — Security Consistency):** Conflicting `user-recordings` read access (Teacher allowed in `security-architecture.md` vs. Owner-only in `rls-policy-matrix.md`). Lock to Owner-only for MVP.
6. **`F-07` (`HIGH` — API Contract):** Missing `record-activity-attempt` endpoint for non-quiz activities; `award-xp` unnecessarily exposed as `student+` callable.
7. **`F-08` (`HIGH` — Content/Activity):** Missing server-side answer key storage (`answer_key jsonb` on `content.questions`) for `fill_blank` and `sentence_order`.
8. **`F-11` (`MEDIUM` — Local Env Prerequisite):** `supabase` CLI is not yet installed locally (required for TASK 003 Track B Docker DB + pgTAP tests).

---

## 4. Recommended Remediation Path (Estimated Effort: Short Focused Patch)

1. Authorize **TASK 002.2 (Architecture Spec Patch)** to apply the exact documented corrections for `F-01` through `F-13` across the affected TASK 002 docs (zero ADR reversals needed).
2. Install `supabase` CLI locally and confirm Docker daemon is running (`F-11`).
3. Re-verify the checklist in `task-003-approval-checklist.md` → promote status to **`READY FOR TASK 003`** → authorize TASK 003 execution.
