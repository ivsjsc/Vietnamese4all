# Row Level Security (RLS) Policy Matrix & Test Specification — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Status:** `PROPOSED` (Implementation-ready specification; automated pgTAP/SQL tests mandatory in Sprint 1)  
**Date:** 2026-11-29

---

## 1. RLS Policy Matrix (Every User-Data & Content Table)

**Default Deny Rule:** `ALTER TABLE <schema>.<table> ENABLE ROW LEVEL SECURITY;` and `ALTER TABLE ... FORCE ROW LEVEL SECURITY;` (where applicable) on every table. No policy = access denied.

| Table | `SELECT` Policy | `INSERT` Policy | `UPDATE` Policy | `DELETE` Policy |
| :--- | :--- | :--- | :--- | :--- |
| `public.profiles` | Owner (`id = auth.uid()`), assigned Teacher, `admin`/`super_admin` | Auth trigger only (`service_role`) | Owner (`id = auth.uid()`) on non-privileged columns | `delete-user-data` (`service_role`) |
| `public.user_roles` | Owner (`user_id = auth.uid()`), `admin`/`super_admin` | **`super_admin` / `service_role` only** | **DENY** (delete + insert by `super_admin` only) | **`super_admin` / `service_role` only** |
| `public.user_preferences` | Owner (`user_id = auth.uid()`), `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `public.teacher_assignments` | `teacher_id = auth.uid()`, `student_id = auth.uid()`, `admin`/`super_admin` | `admin`/`super_admin` | `admin`/`super_admin` | `admin`/`super_admin` |
| `content.levels` | Public (`anon`/`authenticated`) | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` only |
| `content.courses`, `units`, `lessons` | `status = 'published' AND deleted_at IS NULL` for `anon`/`student`; ALL statuses for `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` (draft only for editor) | `content_editor` (draft/review only); `admin`/`super_admin` (via `publish-content` for publish) | Soft-delete only by `admin`/`super_admin` |
| `content.lesson_activities`, `activity_items`, `vocabulary`, `vocabulary_translations`, `grammar_points`, `dialogues`, `dialogue_lines`, `content_localizations` | Parent lesson/item is `published` for `anon`/`student`; ALL for `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.audio_assets`, `media_variants` | Published-linked assets for `anon`/`student`; ALL for staff | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.quizzes`, `questions` | Published parent for `authenticated` via **column-level `GRANT SELECT` excluding `questions.answer_key` (`F-08`)**; ALL columns/statuses for staff | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.answer_options` | **Column-level `GRANT SELECT (id, question_id, sort_order, label_text, match_key)`** for `authenticated` + `published`-parent RLS (`is_correct` revoked from `anon`/`authenticated` — `F-01`). Convenience view `v_learner_answer_options` uses `WITH (security_invoker = true)` | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `learning.enrollments` | Owner (`user_id = auth.uid()`), assigned Teacher, `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `learning.learning_sessions` | Owner, assigned Teacher, `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | `service_role` |
| `learning.lesson_progress` | Owner, assigned Teacher, `admin` | Owner (`status = 'in_progress'` only) | **Column-level `GRANT UPDATE (last_activity_id)` ONLY for `authenticated`** with RLS `USING/WITH CHECK (user_id = auth.uid() AND status = 'in_progress')` (`F-02`); table-wide `UPDATE` revoked from `authenticated`. `status`, `score_pct`, `completed_at`, `lesson_version` strictly via `internal.complete_lesson_tx` (`service_role`) | `service_role` |
| `learning.activity_attempts` | Owner, assigned Teacher, `admin` | **`record-activity-attempt` / `submit-assessment` Edge Functions (`service_role`) only (`F-07`)** | **DENY** (append-only) | `service_role` (account deletion) |
| `learning.assessment_results` | Owner, assigned Teacher, `admin` | **Edge Function (`submit-assessment`) only** | **DENY** | `service_role` (account deletion) |
| `learning.user_recordings` | **Owner (`user_id = auth.uid()`) ONLY in MVP (`F-06`)** *(no Teacher read; break-glass admin only via `service_role` + audit log)* | Owner (`user_id = auth.uid()`) | Owner (`deleted_at` soft mark) | Owner / `service_role` retention job |
| `learning.user_vocabulary_reviews` | Owner, assigned Teacher | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `gamification.xp_transactions` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / `SECURITY DEFINER` RPC only) | **DENY** (immutable ledger) | **DENY** (except account deletion) |
| `gamification.streaks` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / RPC only) | **DENY to client** (`service_role` / RPC only) | `service_role` |
| `gamification.badges` | Public (`active = true`) | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` |
| `gamification.user_badges` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / RPC only) | **DENY** | `service_role` |
| `gamification.idempotency_keys` | **DENY to client** (`service_role` only) | `service_role` only | `service_role` only | `service_role` TTL cleanup |
| `ai.prompt_templates` | `admin`/`super_admin` only | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` |
| `ai.ai_sessions`, `ai.ai_messages` | Owner (`user_id = auth.uid()`), `admin` | **Edge Function (`ai-conversation`) only** | Edge Function only | `service_role` (account deletion) |
| `ai.ai_usage_quotas` | Owner (`user_id = auth.uid()`), `admin` | **Edge Function only** | **Edge Function only** | `service_role` |
| `admin.content_versions`, `content_reviews` | `content_editor`, `admin`, `super_admin` | Edge Function (`publish-content`) / `admin` | **DENY** (immutable) | **DENY** |
| `admin.audit_logs` | `admin`, `super_admin` | `service_role` / audit trigger only | **DENY** (immutable) | **DENY** (immutable) |
| `admin.deletion_requests` | Owner (own status), `admin`/`super_admin` | `delete-user-data` Edge Function | `service_role` only | **DENY** |

---

## 2. Automated SQL / RLS Test Specification (`supabase/tests/`)

Turning on RLS is insufficient without repeatable automated verification. The following pgTAP / SQL test cases **must** run in CI on every migration PR:

| Test ID | Scenario | Expected Result |
| :--- | :--- | :--- |
| **RLS-01** | Student A attempts `SELECT` / `UPDATE` on Student B's `profiles`, `user_preferences`, `lesson_progress`, `activity_attempts`, `user_recordings`, `ai_messages` | 0 rows returned; `UPDATE` affects 0 rows / denied |
| **RLS-02** | Student A attempts `INSERT` into `public.user_roles` to grant self `admin` | `ERROR: new row violates row-level security policy` |
| **RLS-03** | Student A attempts `INSERT` into `gamification.xp_transactions` or `UPDATE` on `gamification.streaks` | Denied by RLS / privilege revoked |
| **RLS-04** | Student A attempts `UPDATE learning.lesson_progress SET status = 'completed'` directly via Data API | Denied by RLS `WITH CHECK` |
| **RLS-05** | `anon` or `student` queries `content.lessons` when `status IN ('draft', 'review', 'approved', 'archived')` | 0 rows returned |
| **RLS-06** | `student` attempts `SELECT is_correct FROM content.answer_options` | Permission denied / 0 rows; only `v_learner_answer_options` accessible |
| **RLS-07** | Teacher queries `learning.lesson_progress` for Assigned Student A vs. Unassigned Student B | Returns Student A rows; 0 rows for Student B |
| **RLS-08** | Content Editor attempts to `UPDATE content.lessons SET status = 'published'` directly | Denied; only `admin`/`super_admin` via `publish-content` allowed |
| **RLS-09** | Student A attempts to generate signed URL or download Student B's object in `user-recordings` bucket | `403 Forbidden` / denied by `storage.objects` RLS |
| **RLS-10** | Any non-`super_admin` attempts `DELETE` or `UPDATE` on `admin.audit_logs` | Permission denied |

---

## 3. Extended Security Test Specifications (`RLS-11` through `RLS-16` — TASK 002.2 Remediation)

*(Specification only — runtime SQL/pgTAP execution occurs in TASK 003 Track B.)*

### `RLS-11`: Learner-Safe Answer Option Access (`F-01`)
1. **Test ID:** `RLS-11`
2. **Security Objective:** Verify learners can read answer choices for published quizzes while being strictly blocked from reading `is_correct` or any draft/unpublished answer options via direct table access, view, or PostgREST.
3. **Preconditions:** `content.answer_options` has RLS enabled, table-wide `SELECT` revoked from `anon`/`authenticated`, column-level `GRANT SELECT (id, question_id, sort_order, label_text, match_key)` granted to `authenticated`, and `content.v_learner_answer_options` created `WITH (security_invoker = true)`.
4. **Test Actor & Role:** `student_a` (`authenticated`, role `student`) and `anon`.
5. **Test Data:** 1 published quiz with 4 `answer_options` (`is_correct = true` on 1 row) + 1 `draft` quiz with 4 `answer_options`.
6. **Operation Attempted:**
   - (a) `student_a` runs `SELECT id, label_text FROM content.v_learner_answer_options` (published & draft quiz IDs).
   - (b) Negative: `student_a` runs `SELECT is_correct FROM content.answer_options` and `SELECT * FROM content.answer_options`.
   - (c) Negative: `anon` runs `SELECT id, label_text FROM content.v_learner_answer_options`.
7. **Expected Result:** (a) Returns exactly 4 rows for the published quiz and 0 rows for the draft quiz; (b) `ERROR: permission denied for table answer_options`; (c) Permission denied / 0 rows.
8. **Failure Condition:** Any `draft` option returned, or `is_correct` readable by `student_a` or `anon`.
9. **Related Finding:** `F-01`
10. **Related Database Objects:** `content.answer_options`, `content.v_learner_answer_options`, RLS policy `answer_options_select_published`.

### `RLS-12`: Lesson Progress Column Mutation Protection (`F-02`)
1. **Test ID:** `RLS-12`
2. **Security Objective:** Verify row-level RLS + column-level `GRANT UPDATE (last_activity_id)` allows a learner to update their own `last_activity_id` while `in_progress`, but strictly blocks modifying `score_pct`, `completed_at`, `lesson_version`, or `status`.
3. **Preconditions:** Table-wide `UPDATE` revoked from `authenticated` on `learning.lesson_progress`; `GRANT UPDATE (last_activity_id)` granted to `authenticated`; RLS `UPDATE` policy enforces `user_id = auth.uid() AND status = 'in_progress'`.
4. **Test Actor & Role:** `student_a` (`authenticated`, role `student`).
5. **Test Data:** `learning.lesson_progress` row owned by `student_a` (`status = 'in_progress'`, `score_pct = NULL`, `lesson_version = 1`) and a second row owned by `student_b`.
6. **Operation Attempted:**
   - (a) Positive: `student_a` runs `UPDATE learning.lesson_progress SET last_activity_id = <act_2> WHERE id = <row_a>`.
   - (b) Negative: `student_a` runs `UPDATE learning.lesson_progress SET score_pct = 100 WHERE id = <row_a>`.
   - (c) Negative: `student_a` runs `UPDATE learning.lesson_progress SET completed_at = now(), lesson_version = 99 WHERE id = <row_a>`.
   - (d) Negative: `student_a` runs `UPDATE learning.lesson_progress SET last_activity_id = <act_2> WHERE id = <row_b>`.
7. **Expected Result:** (a) Succeeds (1 row updated); (b) & (c) `ERROR: permission denied for table lesson_progress`; (d) 0 rows affected.
8. **Failure Condition:** Any server-authoritative column (`score_pct`, `completed_at`, `lesson_version`, `status`) modified by `student_a`, or `student_b`'s row modified.
9. **Related Finding:** `F-02`
10. **Related Database Objects:** `learning.lesson_progress`, column grant `UPDATE (last_activity_id)`, RLS policy `lesson_progress_update_owner_in_progress`.

### `RLS-13`: Internal RPC Execution Privilege Isolation (`F-03`)
1. **Test ID:** `RLS-13`
2. **Security Objective:** Verify internal `SECURITY DEFINER` mutation RPCs in schema `internal` cannot be executed directly by `PUBLIC`, `anon`, or `authenticated` roles via SQL or PostgREST `/rest/v1/rpc/`.
3. **Preconditions:** Schema `internal` excluded from PostgREST `db_schemas`; `REVOKE ALL ON FUNCTION internal.<fn>(...) FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` applied to `complete_lesson_tx`, `submit_assessment_tx`, `record_activity_attempt_tx`, `award_xp_tx`, `reserve_ai_quota_tx`, `release_ai_quota_tx`.
4. **Test Actor & Role:** `anon` and `student_a` (`authenticated`, role `student`), contrasted with `service_role`.
5. **Test Data:** Valid `lesson_id`, `user_id`, and `idempotency_key` UUIDs.
6. **Operation Attempted:**
   - (a) Negative: `anon` invokes `SELECT internal.award_xp_tx(...)` and `POST /rest/v1/rpc/award_xp_tx`.
   - (b) Negative: `student_a` invokes `SELECT internal.award_xp_tx(...)`, `SELECT internal.complete_lesson_tx(...)`, and `SELECT internal.record_activity_attempt_tx(...)`.
   - (c) Positive: `service_role` invokes `internal.award_xp_tx(...)` with valid parameters.
7. **Expected Result:** (a) & (b) `ERROR: permission denied for schema internal` / `permission denied for function` (and `404`/`403` via PostgREST); (c) Succeeds atomically.
8. **Failure Condition:** Any non-`service_role` actor executes an internal mutation RPC or triggers XP/progress mutation.
9. **Related Finding:** `F-03`
10. **Related Database Objects:** Schema `internal`, `internal.award_xp_tx`, `internal.complete_lesson_tx`, `internal.submit_assessment_tx`, `internal.record_activity_attempt_tx`, `internal.reserve_ai_quota_tx`, `internal.release_ai_quota_tx`.

### `RLS-14`: User Recording Owner-Only Access (`F-06`)
1. **Test ID:** `RLS-14`
2. **Security Objective:** Verify private `user-recordings` metadata and Storage objects are strictly **Owner-only** in MVP — blocking other students, assigned teachers, and cross-folder uploads.
3. **Preconditions:** `user-recordings` bucket is private; `storage.objects` and `learning.user_recordings` RLS enforce `user_id = auth.uid()` (folder prefix = `auth.uid()`); active `teacher_assignments` row links `teacher_1` to `student_a`.
4. **Test Actor & Role:** `student_a` (owner), `student_b` (peer), `teacher_1` (assigned teacher), `anon`.
5. **Test Data:** Recording row in `learning.user_recordings` and object `{student_a_id}/{rec_uuid}.webm` in `user-recordings` bucket.
6. **Operation Attempted:**
   - (a) Positive: `student_a` selects own row and requests 900s signed URL for own object.
   - (b) Negative: `teacher_1` (assigned to `student_a`) runs `SELECT * FROM learning.user_recordings WHERE user_id = <student_a>` and attempts signed URL generation.
   - (c) Negative: `student_b` attempts `SELECT` or `INSERT` into `storage.objects` at path `{student_a_id}/{fake_uuid}.webm`.
7. **Expected Result:** (a) Succeeds; (b) 0 rows returned and `403 Forbidden` on storage; (c) Denied by RLS.
8. **Failure Condition:** `teacher_1`, `student_b`, or `anon` reads `student_a`'s recording metadata/object or uploads into `student_a`'s folder.
9. **Related Finding:** `F-06`
10. **Related Database Objects:** `learning.user_recordings`, `storage.objects` (bucket `user-recordings`), RLS policies `user_recordings_owner_only` and `storage_user_recordings_owner_only`.

### `RLS-15`: Activity Attempt Authorization & Integrity (`F-07`)
1. **Test ID:** `RLS-15`
2. **Security Objective:** Verify direct client `INSERT`/`UPDATE`/`DELETE` on `learning.activity_attempts` is denied, and `record-activity-attempt` rejects unauthorized/unpublished lessons and duplicate `Idempotency-Key` replays.
3. **Preconditions:** `learning.activity_attempts` denies client `INSERT`/`UPDATE`/`DELETE`; `record-activity-attempt` Edge Function verifies JWT, checks parent lesson `status = 'published'`, validates payload against `@v4a/schemas`, and executes `internal.record_activity_attempt_tx`.
4. **Test Actor & Role:** `student_a` (`authenticated`, role `student`).
5. **Test Data:** 1 published lesson activity + 1 `draft` lesson activity.
6. **Operation Attempted:**
   - (a) Negative: `student_a` runs direct `INSERT INTO learning.activity_attempts (...)` via PostgREST.
   - (b) Negative: `student_a` calls `POST /functions/v1/record-activity-attempt` targeting the `draft` lesson activity.
   - (c) Positive + Idempotency: `student_a` calls `record-activity-attempt` twice with the same `Idempotency-Key` for the published activity.
7. **Expected Result:** (a) Denied by RLS; (b) `403 FORBIDDEN` / `404 NOT_FOUND`; (c) First call creates 1 attempt row, second call returns identical cached snapshot with 0 duplicate rows or duplicate XP.
8. **Failure Condition:** Direct client insert succeeds, draft activity accepted, or duplicate attempt/XP created on replay.
9. **Related Finding:** `F-07`
10. **Related Database Objects:** `learning.activity_attempts`, Edge Function `record-activity-attempt`, `internal.record_activity_attempt_tx`, `gamification.idempotency_keys`.

### `RLS-16`: Server-Side Answer Key Confidentiality (`F-08`)
1. **Test ID:** `RLS-16`
2. **Security Objective:** Verify server-only `content.questions.answer_key` (used for `fill_blank` and `sentence_order` grading) cannot be read by `anon` or `student` through PostgREST, views, or lesson activity payloads.
3. **Preconditions:** Table-wide `SELECT` on `content.questions` revoked from `anon`/`authenticated`; column-level `GRANT SELECT (id, quiz_id, sort_order, question_type, prompt_en, prompt_vi, audio_north_id, audio_south_id, points, explanation_en)` granted to `authenticated` (explicitly omitting `answer_key`).
4. **Test Actor & Role:** `student_a` (`authenticated`, role `student`), `anon`, and `content_editor_1` (`content_editor`).
5. **Test Data:** Published `fill_blank` and `sentence_order` questions containing `answer_key` JSONB (including Northern/Southern accepted variants).
6. **Operation Attempted:**
   - (a) Negative: `student_a` runs `SELECT answer_key FROM content.questions` and `SELECT * FROM content.questions`.
   - (b) Positive (Learner): `student_a` selects learner-safe columns (`id, prompt_en, prompt_vi`) for the published quiz.
   - (c) Positive (Staff): `content_editor_1` selects `answer_key` via CMS staff policy.
7. **Expected Result:** (a) `ERROR: permission denied for table questions`; (b) Returns published prompt columns without `answer_key`; (c) Returns `answer_key` for authorized CMS staff.
8. **Failure Condition:** `student_a` or `anon` retrieves `answer_key` via SQL, view, or PostgREST.
9. **Related Finding:** `F-08`
10. **Related Database Objects:** `content.questions` (column `answer_key`), column-level `GRANT SELECT`, RLS policy `questions_select_published`.
