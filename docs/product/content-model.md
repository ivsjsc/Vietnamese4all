# Content Model & Lifecycle — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS04 — Content Architecture  
**Related ADR:** `ADR-0006` (`ACCEPTED`)  
**Date:** 2026-11-29

---

## 1. UI-Independent Hierarchy

Content is stored as normalized relational entities + schema-versioned activity payloads in PostgreSQL (`content` schema) so Web, Android, and future clients consume the exact same canonical data:

```text
Level (A0..C2)
 └── Course (Topic-aligned, slug, status, current_version)
      └── Unit (Ordered milestone)
           └── Lesson (Objectives, prerequisites, estimated_minutes, status, current_version)
                ├── Lesson Activities (Ordered 1..N; activity_type + schema_version + Zod payload)
                ├── Dialogues & Dialogue Lines (North/South text + North/South audio_asset FKs)
                ├── Grammar Points (Pattern + English explanation + regional notes)
                ├── Linked Vocabulary & Translations (locale_code: 'en', extensible)
                └── Assessments (Quizzes → Questions → Answer Options)
```

---

## 2. Content Lifecycle & Governance Rules

```text
draft ──► review ──► approved ──► published ──► archived
  ▲         │                         │
  └─────────┘ (changes requested)     └──► rollback (from admin.content_versions)
```

1. **Separation of Duties:** A `content_editor` creates/edits `draft` and submits to `review`, but cannot self-publish (`approved_by != created_by` enforced in `publish-content` Edge Function).
2. **Pre-Publish Validation Gate:** Publishing is blocked if:
   - Any `lesson_activity` fails `@v4a/schemas` Zod validation.
   - Any referenced `audio_asset` lacks mandatory metadata or valid `license_type`.
   - Required English translations or `learning_objectives` are missing.
3. **Immutable Versioning & Progress Safety:**
   - Every publish writes a complete JSON snapshot to `admin.content_versions` and increments `current_version`.
   - Editing a published lesson creates a new working draft (`v+1`) without breaking learners currently taking `v`.
   - `learning.lesson_progress` records `lesson_version` so historical completion is never erased when content is updated or archived.
   - Rollback restores a selected snapshot from `admin.content_versions` as a new version (`v+2`) and logs to `admin.audit_logs`.

---

## 3. Audio Asset Management & Northern/Southern Dialect Rules

Every row in `content.audio_assets` must include all 10 required Blueprint fields:
`language_code`, `accent` (`north` | `south` | `neutral`), `speaker_id`, `duration_ms`, `mime_type`, `transcript`, `recording_source`, `license_type`, `version`, `storage_path`.

- **Dialect Resolution Rule (`@v4a/content-engine`):**
  1. Attempt to play audio matching `user_preferences.preferred_accent` (`north` or `south`).
  2. If unavailable for a given item, fall back to `neutral`, then the alternate dialect — always displaying an explicit badge (`Northern` / `Southern`) so the learner is never misled.
  3. On vocabulary/dialogue cards where Northern and Southern terms differ (e.g., *dứa* vs. *thơm*, *bát* vs. *chén*), render a dialect comparison toggle.

---

## 4. Localization Architecture (English-First, Multi-Language Ready)

- **UI Strings:** Stored in i18n JSON namespaces (`en` at launch) in Web and Mobile.
- **Content Explanations:** `content.vocabulary_translations` and `content.content_localizations` are keyed by `(entity_id, locale_code)`. Adding Japanese (`ja`), Korean (`ko`), or French (`fr`) later requires only inserting translation rows — zero database schema changes.
