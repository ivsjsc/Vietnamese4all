# Security & RLS Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `security-architecture.md`, `authentication-rbac.md`, `rls-policy-matrix.md`, `threat-model.md`, `data-classification.md`, `data-retention.md`  
**Audit Mode:** Independent Read-Only Specification Audit (No runtime SQL/RLS tests have been executed yet)  
**Date:** 2026-11-29

---

## 1. Security Control Assessment Matrix

| Control Area | Spec Status | Audit Verdict | Key Finding(s) |
| :--- | :---: | :---: | :--- |
| **Cross-user data isolation** | Specified | `PASS (Spec)` | Owner-only `user_id = auth.uid()` defined for all `learning.*`, `gamification.*`, `ai.*` tables. Runtime unverified. |
| **Row-level vs. Column-level `UPDATE` on `lesson_progress`** | Defective | `FAIL — CRITICAL` | **`F-02`:** Allowing direct client `UPDATE` on `learning.lesson_progress` (even constrained to `status = 'in_progress'`) allows a learner to tamper with `score_pct`, `completed_at`, and `lesson_version` unless column-level `GRANT UPDATE (last_activity_id)` or a dedicated RPC is enforced. |
| **`SECURITY DEFINER` RPC Authorization** | Defective | `FAIL — CRITICAL` | **`F-03`:** PostgreSQL defaults new functions to `GRANT EXECUTE TO PUBLIC`. Spec does not mandate `REVOKE EXECUTE FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` on internal `SECURITY DEFINER` mutation RPCs (`complete_lesson_tx`, `award_xp_tx`), creating a direct PostgREST `/rpc/` XP/completion bypass risk. |
| **View Security (`content.v_learner_answer_options`)** | Underspecified | `FAIL — HIGH` | **`F-01`:** Spec does not define `security_invoker` vs. view-owner behavior. Default `security_invoker = false` without explicit `published` joins leaks draft quiz options; `security_invoker = true` returns 0 rows because `answer_options` is staff-only. |
| **Storage Object Access (`user-recordings`)** | Conflicting | `FAIL — HIGH` | **`F-06`:** `security-architecture.md` §2 allows assigned Teacher read access to private `user-recordings`, contradicting `rls-policy-matrix.md` §1 (owner-only) and `authentication-rbac.md` §2. |
| **Student/Teacher boundaries** | Specified | `PASS (Spec)` | Scoped strictly via `public.teacher_assignments (active = true)`. |
| **Admin privilege escalation** | Specified | `PASS (Spec)` | `user_roles` denies all client writes; dual-control `approved_by != created_by` enforced in `publish-content`. |
| **Service-role exposure** | Specified | `PASS (Spec)` | Strictly server-side in Edge Functions; never in client bundles. |
| **Signed URL expiration** | Specified | `PASS (Spec)` | 900s (15 min) client playback TTL; 120s internal STT TTL. |
| **SQL injection** | Specified | `PASS (Spec)` | Parameterized PostgREST/RPC queries + locked `search_path = ''` on `SECURITY DEFINER` helpers. |
| **Account deletion** | Partial | `WARN` | Depends on fixing `F-04` (`ON DELETE` rules for staff authorship FKs) so deletion does not fail with FK constraint errors. |

---

## 2. Critical & High Security Findings

### `F-02` (`CRITICAL` — Blocks TASK 003 Track B)
- **Source:** `docs/architecture/rls-policy-matrix.md` (§1, `learning.lesson_progress`)
- **Problem:** Row-level RLS cannot restrict which columns are modified in an `UPDATE`. Granting `authenticated` `UPDATE` on `learning.lesson_progress` while `status = 'in_progress'` permits learners to set arbitrary `score_pct = 100`, `completed_at = now()`, or alter `lesson_version`.
- **Correction:** Either (a) `REVOKE UPDATE ON learning.lesson_progress FROM authenticated; GRANT UPDATE (last_activity_id) ON learning.lesson_progress TO authenticated;`, or (b) deny all client `UPDATE` and expose a locked `learning.update_last_activity(p_lesson_id, p_activity_id)` RPC.

### `F-03` (`CRITICAL` — Blocks TASK 003 Track B)
- **Source:** `docs/architecture/database-architecture.md` (§1, §3) & `docs/architecture/authentication-rbac.md` (§4)
- **Problem:** Spec defines `SECURITY DEFINER` RPCs for server-authoritative gamification/completion without explicitly requiring `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon, authenticated; GRANT EXECUTE ON FUNCTION ... TO service_role;`. Without this, PostgreSQL's default `PUBLIC` execute grant exposes internal RPCs via PostgREST `/rest/v1/rpc/`.
- **Correction:** Mandate explicit `REVOKE EXECUTE FROM PUBLIC, anon, authenticated` and `SET search_path = ''` on every internal `SECURITY DEFINER` RPC, and place internal mutation RPCs in a non-exposed schema (or strictly `service_role`-only).

### `F-01` (`HIGH` — Blocks TASK 003 Track B)
- **Source:** `docs/architecture/database-architecture.md` (§3, Domain 5) & `docs/architecture/rls-policy-matrix.md` (§1, `content.answer_options`)
- **Problem:** `v_learner_answer_options` security mode (`security_invoker` vs. `security_definer`) is unspecified.
- **Correction:** Use PostgreSQL native column-level privilege: `REVOKE SELECT ON content.answer_options FROM anon, authenticated; GRANT SELECT (id, question_id, sort_order, label_text, match_key) ON content.answer_options TO authenticated;` combined with a standard `published` RLS policy on `content.answer_options` (or a `security_invoker = false` view with explicit `status = 'published'` join and zero direct table grants).

### `F-06` (`HIGH` — Blocks TASK 003 Track B)
- **Source:** `docs/architecture/security-architecture.md` (§2) vs. `rls-policy-matrix.md` (§1)
- **Problem:** Contradictory read policy for private `user-recordings` (Teacher allowed vs. Owner-only).
- **Correction:** Lock `user-recordings` to **Owner-only** in MVP across all documents.

---

## 3. Missing Automated RLS/Security Test Cases (Beyond `RLS-01`..`RLS-10`)

Add the following 6 mandatory pgTAP/SQL tests to `supabase/tests/` in TASK 003:
- **`RLS-11` (View Draft Leakage & Column Protection):** Verify `student` querying `v_learner_answer_options` (or column-granted `answer_options`) receives 0 draft quiz rows and gets permission denied if selecting `is_correct`.
- **`RLS-12` (`lesson_progress` Column Tampering):** Verify `student` cannot `UPDATE` `score_pct`, `completed_at`, or `lesson_version` on their own `in_progress` row.
- **`RLS-13` (`SECURITY DEFINER` RPC Direct Execution Block):** Verify `anon` and `student` receive `permission denied for function` when attempting to execute internal mutation RPCs (`award_xp_tx`, `complete_lesson_tx`).
- **`RLS-14` (Storage Path Traversal / Cross-Folder Upload):** Verify Student A cannot `INSERT` into `storage.objects` under `{student_b_uuid}/...` in `user-recordings` or `avatars`.
- **`RLS-15` (Self-Approval Block):** Verify `content_editor` or `admin` cannot publish a lesson where `created_by = auth.uid()` (except `super_admin` if explicitly permitted).
- **`RLS-16` (`anon` Schema Exposure Audit):** Verify `anon` has zero `SELECT`/`INSERT`/`UPDATE`/`DELETE` privileges on `learning.*`, `gamification.*`, `ai.*`, and `admin.*`.
