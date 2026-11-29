# Content & Activity Engine Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `content-model.md`, `curriculum-architecture.md`, `activity-engine.md`, `gamification.md`  
**Audit Mode:** Independent Read-Only Specification Audit  
**Date:** 2026-11-29

---

## 1. Content & Activity Engine Verification

| Criterion | Status | Assessment |
| :--- | :---: | :--- |
| **Immutable Published Versions & Rollback** | `PASS` | `admin.content_versions` stores immutable JSON snapshots on publish; rollback creates a new version (`v+2`) and logs to `admin.audit_logs`; learner `lesson_progress.lesson_version` preserves history. |
| **13 Activity Types Defined** | `PASS` | All 13 Blueprint activity types (`vocabulary`, `flashcard`, `listening`, `multiple_choice`, `fill_blank`, `sentence_order`, `matching`, `shadowing`, `voice_recording`, `dialogue`, `voice_acting`, `role_play`, `culture`) are defined with `schema_version` and Zod contracts. |
| **Unsupported Activity Fallback** | `PASS` | `@v4a/content-engine` returns a typed `UnsupportedActivityFallback` descriptor so older Android builds skip gracefully without crashing. |
| **Web / Android Rendering Parity** | `PASS` | All schemas, dialect resolution, and progression rules live in pure TypeScript `packages/*`. |
| **Answer Validation & Server-Side Key Storage** | `FAIL` (`F-08`) | `fill_blank` (`accepted_answers_ref`) and `sentence_order` (`question_id`) rely on server-side grading, but `content.answer_options` lacks a defined structure for multi-blank accepted variants (including North/South synonyms) or canonical token ordering. |
| **Soft-Delete vs. Ordering/Slug Uniqueness** | `FAIL` (`F-09`) | Archiving/soft-deleting a lesson collides with `UNIQUE(unit_id, sort_order)` and `UNIQUE(slug)` unless partial unique indexes are used. |
| **Gamification Server Authority & Idempotency** | `PASS` | XP ledger, streaks, and badges are strictly server-side with `idempotency_keys` (subject to fixing `F-03` RPC execute grants and `F-07` removing public `award-xp`). |

---

## 2. Key Findings & Recommendations

- **`F-08` (`HIGH`, Blocks TASK 003 Track A/B):** Extend `content.questions` with a server-only `answer_key jsonb` column (excluded from learner views) or explicit structured schema in `content.answer_options` to support multi-blank `fill_blank` (preserving Vietnamese diacritics and North/South lexical variants) and `sentence_order` token sequences without embedding answers in `lesson_activities.payload`.
- **`F-09` (`MEDIUM`, Fix in Migration `0003`):** Use partial unique indexes `WHERE deleted_at IS NULL` on `content.courses(slug)` and `content.lessons(slug; unit_id, sort_order)`.
- **Verified Strength:** Dialect handling (`north` / `south` / `neutral` with explicit UI badges and fallback order) and CEFR-inspired Pilot scoping (`A0` + `A1` + selected `A2`) are cleanly decoupled from UI and ready for CMS authoring.
