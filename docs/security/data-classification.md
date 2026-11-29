# Data Classification Policy — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Status:** `PROPOSED` (Aligned with Blueprint privacy rules)  
**Date:** 2026-11-29

---

## 1. Classification Tiers

| Tier | Description | Examples in Vietnamese4all | Storage & Handling Rules |
| :--- | :--- | :--- | :--- |
| **Class 1 — Public** | Approved content intended for public learners & SEO | Published `courses`, `units`, `lessons`, `vocabulary`, `audio-lessons`, `course-media`, `badges` | CDN cacheable; RLS permits `anon`/`authenticated` read only when `status = 'published'`. |
| **Class 2 — Internal / Unpublished** | Pre-release educational IP and operational metadata | `draft`/`review` lessons, `answer_options.is_correct`, `prompt_templates`, `content_versions`, `admin-assets` | Staff RBAC only (`content_editor`/`admin`/`super_admin`); never exposed to learners or search engines. |
| **Class 3 — Confidential (User PII & Learning Data)** | Personal learner identity and individual behavioral records | Email (`auth.users`), `profiles`, `user_preferences`, `lesson_progress`, `activity_attempts`, `assessment_results`, `ai_sessions`, `ai_messages` | Encrypted at rest & in transit; strict owner-only RLS (+ assigned Teacher for progress only); excluded from unredacted logs. |
| **Class 4 — Restricted (Voice Biometrics & Secrets)** | Learner voice recordings and system credentials | `user-recordings` audio files, `SUPABASE_SERVICE_ROLE_KEY`, AI/STT provider API keys, Android signing keystores | Voice: Private bucket, zero PII in paths, 15-min signed URLs, explicit consent before STT, auto-expiration. Secrets: Secret managers only, never in Git or client bundles. |

---

## 2. AI & Third-Party Data Minimization Rules

1. **Zero PII to AI Providers:** Never include learner email, full name, or internal `user_id` in prompts sent to Gemini or OpenAI. Send only pedagogical context (level `A0`/`A1`/`A2`, preferred dialect `north`/`south`, lesson topic, and sanitized learner utterance).
2. **No Training on Learner Audio:** Provider API tiers must be configured with zero-data-retention / opt-out of model training for learner voice recordings and chat messages (`NEEDS APPROVAL` verification during provider procurement).
3. **Logging Hygiene:** Application logs and error trackers (e.g., Sentry) must scrub `Authorization` headers, cookies, signed URLs, and raw user chat/audio payloads.
