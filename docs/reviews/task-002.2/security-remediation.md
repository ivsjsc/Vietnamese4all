# Security & RLS Remediation Summary — TASK 002.2

**Project:** Vietnamese4all (IVS Academy)  
**Findings Covered:** `F-01`, `F-02`, `F-03`, `F-06` (+ `F-08` confidentiality)  
**Test Specifications Added:** `RLS-11` through `RLS-16` (10-field format with negative tests)  
**Date:** 2026-11-29

---

## 1. Privilege Boundary Architecture (Row-Level vs. Column-Level vs. RPC-Level)

| Security Boundary | Mechanism Enforced | Protected Assets | Test Spec |
| :--- | :--- | :--- | :---: |
| **Column-Level `SELECT` Lock (`F-01`, `F-08`)** | `REVOKE SELECT ON content.answer_options, content.questions FROM anon, authenticated;` followed by explicit column-level `GRANT SELECT (...)` omitting `is_correct` and `answer_key`; `v_learner_answer_options` declared `WITH (security_invoker = true)`; standard `published`-parent RLS enabled. | `content.answer_options.is_correct`, `content.questions.answer_key`, unpublished draft quizzes | `RLS-11`, `RLS-16` |
| **Column-Level `UPDATE` Lock (`F-02`)** | `REVOKE UPDATE ON learning.lesson_progress FROM authenticated; GRANT UPDATE (last_activity_id) ON learning.lesson_progress TO authenticated;` paired with RLS `USING/WITH CHECK (user_id = auth.uid() AND status = 'in_progress')`. | `lesson_progress.score_pct`, `completed_at`, `lesson_version`, `status` | `RLS-12` |
| **Internal `SECURITY DEFINER` RPC Lock (`F-03`)** | All transactional mutation RPCs (`complete_lesson_tx`, `submit_assessment_tx`, `record_activity_attempt_tx`, `award_xp_tx`, `reserve_ai_quota_tx`, `release_ai_quota_tx`) placed in non-exposed `internal` schema, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;`. Read-only RLS helpers in `public` (`has_role`, `has_any_role`, `is_assigned_teacher`) revoked from `PUBLIC`/`anon`, granted `authenticated`+`service_role` only. | XP ledger, streaks, badges, lesson completion, AI quotas | `RLS-13` |
| **Private Recording Owner-Only Policy (`F-06`)** | Private `user-recordings` bucket + UUID-only paths `{user_id}/{uuid}.{ext}` + 900s signed URLs + Owner-only RLS on both `learning.user_recordings` and `storage.objects` (no Teacher access in MVP). | Class 4 Restricted learner voice recordings | `RLS-14` |
| **Activity Attempt Server Authority (`F-07`)** | Direct client `INSERT`/`UPDATE`/`DELETE` denied on `learning.activity_attempts`; submissions routed strictly through `record-activity-attempt` Edge Function with JWT verification, published-lesson check, Zod validation, and `Idempotency-Key`. | `learning.activity_attempts` integrity & anti-replay | `RLS-15` |

---

## 2. Negative Test Coverage Matrix (`RLS-11`..`RLS-16`)

Full 10-field specifications are authored in `docs/architecture/rls-policy-matrix.md` §3 covering:
- Learner querying `content.answer_options.is_correct` or draft options (`RLS-11`).
- Learner attempting `UPDATE learning.lesson_progress SET score_pct = 100` or modifying `completed_at`/`lesson_version` or peer rows (`RLS-12`).
- `anon` or `student` invoking `internal.award_xp_tx` / `complete_lesson_tx` via SQL or PostgREST `/rest/v1/rpc/` (`RLS-13`).
- Assigned `teacher` or peer `student` attempting to read or upload into `student_a`'s `user-recordings` (`RLS-14`).
- `student` inserting directly into `learning.activity_attempts` or submitting against a `draft` lesson or replaying `Idempotency-Key` (`RLS-15`).
- `student` or `anon` selecting `content.questions.answer_key` (`RLS-16`).

*Note: All 16 RLS tests (`RLS-01`..`RLS-16`) are specifications only; runtime pgTAP verification occurs in TASK 003 Track B.*
