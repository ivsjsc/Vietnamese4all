# Database Verification Report — TASK 002.3

**Project:** Vietnamese4all (IVS Academy)  
**Mode:** Independent Read-Only Verification  
**Date:** 2026-11-29

---

## 1. Database & ERD Consistency Results

| Verification Check | Result | Evidence |
| :--- | :---: | :--- |
| **10 Domains & 6 Exposed/Admin Schemas + 1 Non-Exposed `internal` Schema** | `PASS (Spec)` | `database-architecture.md` §1 defines `public`, `content`, `learning`, `gamification`, `ai`, `admin`, and non-exposed `internal` (RPCs only). |
| **41 / 41 Table Parity (`database-architecture.md` ↔ `database-erd.md`)** | `PASS (Spec)` | All 5 previously omitted tables (`CONTENT_LOCALIZATIONS`, `MEDIA_VARIANTS`, `IDEMPOTENCY_KEYS`, `PROMPT_TEMPLATES`, `DELETION_REQUESTS`) verified present in `database-erd.md` lines 38–199. |
| **Foreign Keys & Cardinality** | `PASS (Spec)` | `learning.user_recordings.activity_id` (`ON DELETE SET NULL`), `learning.activity_attempts.lesson_id` (`ON DELETE RESTRICT`), and `learning.lesson_progress.last_activity_id` (`ON DELETE SET NULL`) verified present in both DB spec and ERD. |
| **Partial Unique Indexes (`F-09`)** | `PASS (Spec)` | `uq_courses_slug_active`, `uq_lessons_slug_active`, and `uq_lessons_unit_order_active` (`WHERE deleted_at IS NULL`) plus restoration rules verified in `database-architecture.md` §4. |
| **Deletion Policy & Staff Deactivation (`F-04`)** | `PASS (Spec)` | Learner tables `ON DELETE CASCADE`; staff authorship FKs `ON DELETE SET NULL` (zero cascade deletion of shared curriculum); curriculum parents `ON DELETE RESTRICT`; staff deactivation documented in `database-architecture.md` §5 and `data-retention.md` §2.3. |
| **Migration Dependency Order (`0001`..`0009`)** | `PASS (Spec)` | Acyclic order verified in `database-architecture.md` §7 (including `internal` schema in `0001`). |

*Implementation Note: Zero SQL migrations have been written or executed; DDL syntax and constraint behavior will be verified at runtime via `supabase db reset` in TASK 003 Track B.*
