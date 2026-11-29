# Database Architecture Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `database-architecture.md`, `database-erd.md`, `shared-packages.md`, `data-retention.md`  
**Audit Mode:** Independent Read-Only Specification Audit (No migrations executed; runtime behavior is NOT yet verified)  
**Date:** 2026-11-29

---

## 1. Explicit 10-Domain / 6-Schema / 35-Table Inventory

| Domain # | Business Domain | PostgreSQL Schema | Tables Specified in `database-architecture.md` | Count | Present in `database-erd.md`? |
| :-: | :--- | :--- | :--- | :-: | :--- |
| 1 | Identity & Access | `public` | `profiles`, `user_roles`, `user_preferences`, `teacher_assignments` | 4 | Yes (4/4) |
| 2 | Curriculum | `content` | `levels`, `courses`, `units`, `lessons` | 4 | Yes (4/4) |
| 3 | Learning Content | `content` | `lesson_activities`, `activity_items`, `vocabulary`, `vocabulary_translations`, `grammar_points`, `dialogues`, `dialogue_lines`, `content_localizations` | 8 | Partial (7/8 — `content_localizations` omitted) |
| 4 | Media & Audio | `content` | `audio_assets`, `media_variants` | 2 | Partial (1/2 — `media_variants` omitted) |
| 5 | Assessment | `content` | `quizzes`, `questions`, `answer_options` (+ view `v_learner_answer_options`) | 3 | Yes (3/3) |
| 6 | Learning Progress | `learning` | `enrollments`, `learning_sessions`, `lesson_progress`, `activity_attempts`, `assessment_results`, `user_recordings`, `user_vocabulary_reviews` | 7 | Yes (7/7) |
| 7 | Gamification | `gamification` | `xp_transactions`, `streaks`, `badges`, `user_badges`, `idempotency_keys` | 5 | Partial (4/5 — `idempotency_keys` omitted from attributes/relations) |
| 8 | AI Tutor | `ai` | `prompt_templates`, `ai_sessions`, `ai_messages`, `ai_usage_quotas` | 4 | Partial (3/4 — `prompt_templates` omitted) |
| 9 | CMS & Administration | `admin` | `content_versions`, `content_reviews` | 2 | Yes (2/2) |
| 10 | Audit & Operations | `admin` | `audit_logs`, `deletion_requests` | 2 | Partial (1/2 — `deletion_requests` omitted) |
| **Total** | **10 Domains** | **6 Schemas** | **41 tables specified** *(note: 35 core + 6 supporting)* | **41** | **36/41 diagrammed** |

---

## 2. Structural Verification Results

| Check | Status | Audit Assessment |
| :--- | :---: | :--- |
| **10 domains & 6 schemas** | `PASS` | Clean domain ownership and logical schema separation (`public`, `content`, `learning`, `gamification`, `ai`, `admin`). |
| **Migration ordering (`0001`..`0009`)** | `PASS` | Topological order is acyclic: extensions/enums → identity → media/curriculum → content/assessments → progress → gamification → AI → admin/audit → RLS/grants. |
| **Circular dependencies** | `PASS` | Zero circular FKs detected across migrations `0001`..`0008`. |
| **Foreign key consistency & `ON DELETE` rules** | `FAIL` (`F-04`) | Missing FKs on `learning.user_recordings.activity_id` and `learning.activity_attempts.lesson_id`; missing `ON DELETE` matrix for staff authorship FKs (`created_by`, `approved_by`, `uploaded_by`, `published_by`) which can block `delete-user-data`. |
| **Unique constraints vs. soft-delete** | `FAIL` (`F-09`) | `content.lessons` (`UNIQUE(unit_id, sort_order)`, `slug UNIQUE`) and `content.courses` (`slug UNIQUE`) do not use partial unique indexes `WHERE deleted_at IS NULL`, causing collisions after soft-delete. |
| **Assessment answer key storage** | `FAIL` (`F-08`) | `content.answer_options` lacks explicit server-side key structure for multi-blank `fill_blank` and `sentence_order` activities. |
| **ERD completeness** | `WARN` (`F-12`) | 5 supporting tables in `database-architecture.md` are omitted from `database-erd.md`. |
| **Index strategy** | `PASS` | Covers FKs, RLS hot paths, partial published indexes, `pg_trgm` vocab search, and retention sweeps. |

---

## 3. Database Audit Findings Summary

- **F-04 (`HIGH`, Blocks TASK 003 Track B):** Missing FKs on `user_recordings.activity_id` and `activity_attempts.lesson_id`, plus unspecified `ON DELETE` behavior on staff authorship FKs (`created_by`, `approved_by`, `uploaded_by`, `published_by`) risking account-deletion FK errors.
- **F-08 (`HIGH`, Blocks TASK 003 Track A/B):** Missing server-side answer key representation for `fill_blank` (multi-blank + North/South lexical variants) and `sentence_order` without exposing answers in `lesson_activities.payload`.
- **F-09 (`MEDIUM`, Fix in Migration `0003`):** Replace standard `UNIQUE` constraints on soft-deletable `content.courses(slug)` and `content.lessons(slug; unit_id, sort_order)` with partial unique indexes `WHERE deleted_at IS NULL`.
- **F-12 (`LOW`, Non-blocking):** Add the 5 omitted supporting tables (`content_localizations`, `media_variants`, `idempotency_keys`, `prompt_templates`, `deletion_requests`) to `database-erd.md`.
