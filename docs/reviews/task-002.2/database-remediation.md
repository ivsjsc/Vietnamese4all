# Database Remediation Summary — TASK 002.2

**Project:** Vietnamese4all (IVS Academy)  
**Findings Covered:** `F-04`, `F-09`, `F-12` (plus `F-01`, `F-02`, `F-03`, `F-08` schema impacts)  
**Date:** 2026-11-29

---

## 1. Foreign Keys Added (`F-04`)

| Table & Column | Referenced Table & Column | `ON DELETE` Rule | Rationale |
| :--- | :--- | :--- | :--- |
| `learning.user_recordings.activity_id` | `content.lesson_activities(id)` | `ON DELETE SET NULL` | Preserves recording lifecycle independently if activity is removed/refactored. |
| `learning.activity_attempts.lesson_id` | `content.lessons(id)` | `ON DELETE RESTRICT` | Ensures attempt history always references a valid lesson (lessons use soft-delete). |
| `learning.lesson_progress.last_activity_id` | `content.lesson_activities(id)` | `ON DELETE SET NULL` | Prevents FK errors if a draft/updated activity is removed. |

---

## 2. Deletion Policy & Staff Deactivation Matrix (`F-04`)

- **Learner-owned tables (18 tables across `public`, `learning`, `gamification`, `ai`):** `ON DELETE CASCADE` from `auth.users(id)` / `public.profiles(id)` — guarantees `delete-user-data` completes cleanly without FK errors after private Storage objects are deleted.
- **Staff authorship references (`created_by`, `approved_by`, `uploaded_by`, `published_by`, `reviewer_id`, `actor_id`, `granted_by`):** **`ON DELETE SET NULL`** (columns nullable; `admin.content_versions` also stores immutable `published_by_label`). **Shared curriculum and published content are NEVER cascade-deleted.** Departing staff accounts use **deactivation** (role revocation + auth disable) as standard operating procedure.
- **Curriculum parent hierarchy (`levels → courses → units → lessons`):** `ON DELETE RESTRICT` — CMS uses soft-delete (`deleted_at` + `status = 'archived'`).

---

## 3. Partial Unique Indexes for Soft Deletion (`F-09`)

Replaced standard `UNIQUE` constraints on soft-deletable curriculum tables in `database-architecture.md` §3–§4 with:
- `CREATE UNIQUE INDEX uq_courses_slug_active ON content.courses (slug) WHERE deleted_at IS NULL;`
- `CREATE UNIQUE INDEX uq_lessons_slug_active ON content.lessons (slug) WHERE deleted_at IS NULL;`
- `CREATE UNIQUE INDEX uq_lessons_unit_order_active ON content.lessons (unit_id, sort_order) WHERE deleted_at IS NULL;`

Soft-deleting frees the `slug`/`sort_order` for active replacement content; restoration validates against active conflicts; version snapshots remain anchored to immutable UUID `entity_id`.

---

## 4. ERD Reconciliation (`F-12`)

Added all 5 previously omitted tables to `docs/architecture/database-erd.md`:
1. `CONTENT_LOCALIZATIONS` (Domain 3)
2. `MEDIA_VARIANTS` (Domain 4)
3. `IDEMPOTENCY_KEYS` (Domain 7)
4. `PROMPT_TEMPLATES` (Domain 8)
5. `DELETION_REQUESTS` (Domain 10)

Also added `QUESTIONS.answer_key`, `USER_RECORDINGS.activity_id`, and `LESSONS ||--o{ ACTIVITY_ATTEMPTS` to achieve 100% parity (41/41 tables) between `database-architecture.md` and `database-erd.md`.
