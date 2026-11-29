# Security Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Status:** `PROPOSED` (Implementation-ready specification)  
**Date:** 2026-11-29

---

## 1. Security Posture & Defense-in-Depth Layers

Frontend authorization (hiding buttons or redirecting routes in Next.js/React Native) is treated strictly as UX — **never as a security boundary**. Security is enforced across five layers:

1. **Transport & Edge Layer:** Mandatory HTTPS/TLS 1.2+, HSTS, secure CORS allowlist on Edge Functions, WAF/DDoS protection at hosting edge.
2. **Identity & Session Layer:** Supabase Auth JWTs (RS256/ES256 verification), `HttpOnly`/`Secure`/`SameSite=Lax` cookies on Web (`@supabase/ssr`), Android Keystore (`expo-secure-store`) on Mobile.
3. **API & Edge Function Layer:** Strict JWT verification, server-resolved `auth.uid()`, Zod input validation, per-user/per-IP rate limiting, idempotency checks, and zero `service_role` exposure to clients.
4. **Database Layer (RLS + Column Grants + Internal RPC Lock):** Row Level Security enabled on 100% of user-data and content tables; least-privilege schema and column grants (`answer_options.is_correct`, `questions.answer_key` excluded from learner `SELECT`; `lesson_progress` restricted to column-level `GRANT UPDATE (last_activity_id)`); internal `SECURITY DEFINER` RPCs isolated in non-exposed schema `internal` with `REVOKE EXECUTE FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` and `SET search_path = ''`.
5. **Storage & Privacy Layer:** Private `user-recordings` bucket, UUID-only paths (zero PII), strict MIME/size caps, short-lived signed URLs (15 min TTL), explicit consent before STT processing, and automated retention purge.

---

## 2. Storage Access Policies & Signed URL Strategy

| Bucket | Visibility | Allowed MIME Types | Max File Size | Read Policy | Write / Delete Policy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `audio-lessons` | Public CDN (Read-only) | `audio/mpeg`, `audio/mp4`, `audio/ogg`, `audio/wav` | 15 MB | Public read for published lesson assets | `content_editor`, `admin`, `super_admin` only |
| `course-media` | Public CDN (Read-only) | `image/webp`, `image/png`, `image/jpeg`, `image/svg+xml` | 5 MB | Public read | `content_editor`, `admin`, `super_admin` only |
| `avatars` | Public Read / Owner Write | `image/webp`, `image/png`, `image/jpeg` | 2 MB | Public read | Owner only (`folder = auth.uid()`) |
| `user-recordings` | **PRIVATE** | `audio/webm`, `audio/mp4`, `audio/m4a`, `audio/ogg` | 10 MB (max 120s) | **Owner only** via 15-min signed URL (no Teacher access in MVP — `F-06`) | Owner upload to `{auth.uid()}/{uuid}.{ext}` only; Owner or `delete-user-data` deletes |
| `admin-assets` | **PRIVATE** | PDF, DOCX, CSV, ZIP | 50 MB | `content_editor`, `admin`, `super_admin` | `admin`, `super_admin` |
| `exports` | **PRIVATE** | JSON, CSV | 50 MB | `admin`, `super_admin` (or owner for own data export) | Edge Function (`service_role`) only |

### Signed URL Strategy
- `user-recordings` objects are **never** served via public URLs.
- Client requests playback via an authorized endpoint/RLS storage signed URL call with a **900-second (15-minute) TTL**.
- Edge Function `speech-feedback` generates an internal **120-second TTL** signed URL (or streams bytes directly) only after verifying `user_preferences.ai_recording_consent = true` and `recording.user_id = auth.uid()`.
- Object paths follow `{user_id}/{recording_uuid}.{ext}` — no names, emails, or lesson titles in paths.

---

## 3. API Authorization & Rate Limiting

| Endpoint / Surface | Auth Requirement | Rate Limit (`PROPOSED` defaults) | Abuse Controls |
| :--- | :--- | :--- | :--- |
| Auth endpoints (login/signup/reset) | Public | Supabase Auth rate limits + CAPTCHA if abuse spikes | Account lockout / progressive backoff |
| PostgREST Data API (reads) | `anon` (public catalog) / `authenticated` | Edge/gateway burst limit (e.g., 120 req/min/user) | RLS + indexed pagination limits (`max_rows = 100`) |
| `record-activity-attempt` / `complete-lesson` / `submit-assessment` | `authenticated` JWT | 30 req/min/user | Idempotency key + server-side activity/answer verification (`F-07`) |
| `internal.award_xp_tx` *(not a public endpoint)* | `service_role` only (`internal` schema) | Invoked only by verified server-side completion/assessment RPCs | `REVOKE EXECUTE FROM PUBLIC, anon, authenticated` (`F-03`) + daily XP sanity cap + immutable ledger |
| `ai-conversation` | `authenticated` JWT | 10 req/min/user; **daily turn cap** (e.g., 20 turns/day Pilot) | Token budget cap + prompt-injection sanitizer |
| `speech-feedback` | `authenticated` JWT + consent | 5 req/min/user; **daily audio cap** (e.g., 300s/day Pilot) | Duration/size verification + consent gate |
| `publish-content` | `admin` / `super_admin` JWT | 30 req/min/user | Enforces `approved_by != created_by` + audit log |
| `delete-user-data` | `authenticated` JWT (re-auth recommended) | 1 req/hour/user | Queues async purge + logs anonymized audit entry |

---

## 4. Secrets Management & Audit Logging

- **Secrets Policy:** Never commit `.env`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, or Android release keystores to Git. Store strictly in environment-isolated secret managers (Supabase Secrets for Edge Functions; Hosting env secrets for Web; CI secrets for builds).
- **Audit Logging (`admin.audit_logs`):** Mandatory append-only logging for: role grants/revocations, content publish/unpublish/rollback, teacher-student assignments, admin data access, and user deletion requests. Logs never store passwords, raw JWTs, or private audio transcripts.
