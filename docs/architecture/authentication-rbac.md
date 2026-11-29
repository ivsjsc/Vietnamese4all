# Authentication & RBAC Model — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Related ADR:** `ADR-0003` (`ACCEPTED`)  
**Date:** 2026-11-29

---

## 1. Authentication Architecture

- **Primary Identity Provider (MVP):** Independent **Supabase Auth** per environment (`Dev`, `Staging`, `Production`).
- **Enabled Auth Methods (MVP):**
  1. **Email + Password** (with mandatory email verification before privileged actions and strong password policy).
  2. **Google OAuth 2.0** (Web PKCE flow + Android Expo AuthSession / native Google Sign-In redirect via deep link).
- **Future IVS Academy SSO Path (`ADR-0003`):**
  - Preserved by designing `public.profiles` around `auth.users(id)` without coupling to a single provider.
  - When IVS Identity Provider (OIDC/OAuth2) specifications become available, IVS SSO can be enabled as an external OIDC provider inside Supabase Auth with email-verified account linking — zero changes required to RLS policies.
- **Session Storage Rules:**
  - **Web (Next.js):** `@supabase/ssr` with `HttpOnly`, `Secure`, `SameSite=Lax` cookies refreshed in Next.js middleware.
  - **Android (Expo):** `expo-secure-store` (backed by Android Keystore). Storing tokens in plaintext `AsyncStorage` is strictly prohibited.

---

## 2. User Roles & Permission Matrix (RBAC)

Roles are stored in `public.user_roles` (many-to-many with `public.profiles`, defaulting new signups to `student` via a database trigger on `auth.users`). **Users can never insert, update, or delete their own roles.**

| Permission / Capability | `anon` | `student` | `teacher` | `content_editor` | `admin` | `super_admin` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| View public landing & course catalog (`published`) | Yes | Yes | Yes | Yes | Yes | Yes |
| Enroll, learn published lessons, submit quizzes | No | Own | Own | Own | Own | Own |
| Record & manage own `user-recordings` | No | Own | Own | Own | Own | Own |
| Use AI Tutor & Speech Feedback (within quota) | No | Own | Own | Own | Own | Own |
| View assigned learners' progress (`teacher_assignments`) | No | No | Assigned Only | No | Yes | Yes |
| Create/Edit `draft` curriculum, lessons, vocab, audio | No | No | No | Yes | Yes | Yes |
| Submit content `draft → review` | No | No | No | Yes | Yes | Yes |
| Approve/Publish/Rollback content (`review → published`) | No | No | No | No | Yes *(not own draft)* | Yes |
| Manage `teacher_assignments` & moderate users | No | No | No | No | Yes | Yes |
| View `admin.audit_logs` | No | No | No | No | Read-only | Read-only |
| Grant/Revoke `admin` or `super_admin` roles | No | No | No | No | No | Yes |

---

## 3. Organization & Tenant Boundaries

- **MVP Tenancy Model:** Single-tenant platform operated by **IVS Academy** (sub-brand Vietnamese4all).
- **Cohort / Classroom Isolation:** Teachers do **not** have global read access to all learners. Teacher visibility is strictly scoped via `public.teacher_assignments (teacher_id, student_id, active = true)`.
- **Future B2B / Partner Schools:** If IVS later onboards external schools/enterprises, an `organizations` table and `organization_id` FK on `teacher_assignments`/`enrollments` can be introduced additively without breaking learner isolation.

---

## 4. Database Role Helper Functions & Internal RPC Privilege Policy (`F-03`)

1. **Read-Only RLS Helpers (in `public` schema):**
   - `public.has_role(target_role public.app_role) RETURNS boolean`
   - `public.has_any_role(roles public.app_role[]) RETURNS boolean`
   - `public.is_assigned_teacher(target_student_id uuid) RETURNS boolean`
   - Declared `STABLE SECURITY DEFINER SET search_path = ''`, owned by migration admin role, with `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon; GRANT EXECUTE ON FUNCTION ... TO authenticated, service_role;`. They perform strictly read-only lookups for `auth.uid()`.
2. **Internal Mutation RPCs (in non-exposed `internal` schema):**
   - `internal.complete_lesson_tx`, `internal.submit_assessment_tx`, `internal.record_activity_attempt_tx`, `internal.award_xp_tx`, `internal.reserve_ai_quota_tx`, `internal.release_ai_quota_tx`.
   - Never exposed via PostgREST (`db_schemas` excludes `internal`).
   - Declared `SECURITY DEFINER SET search_path = ''` with `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon, authenticated; GRANT EXECUTE ON FUNCTION ... TO service_role;`.
