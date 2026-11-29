# Data Retention & Account Deletion Policy — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Status:** `PROPOSED` (Exact retention durations require Product Owner confirmation — `NEEDS APPROVAL`)  
**Date:** 2026-11-29

---

## 1. Retention Schedule (`PROPOSED` Defaults)

| Data Asset | Proposed Retention Window | Expiration Action | Status |
| :--- | :--- | :--- | :--- |
| **`user-recordings` (Private Audio + Metadata)** | **90 days** from creation (or immediate on user delete) | Scheduled job hard-deletes Storage object + sets `deleted_at` / purges row | `PROPOSED` / `NEEDS APPROVAL` |
| **`ai.ai_messages` & `ai.ai_sessions`** | **180 days** (or immediate on account delete) | Hard-delete message text; retain aggregated anonymized token/cost stats | `PROPOSED` / `NEEDS APPROVAL` |
| **Learning Progress (`lesson_progress`, `xp_transactions`, `streaks`)** | Active for lifetime of account | Hard-deleted upon account deletion | `PROPOSED` |
| **`gamification.idempotency_keys`** | **30 days** | Scheduled purge | `PROPOSED` |
| **`admin.audit_logs`** | **2 years** (anonymized actor ref if user deleted) | Append-only; `actor_id` set to `NULL` on user deletion | `PROPOSED` |
| **Database Backups** | Per Supabase tier (7–30 days point-in-time) | Automatic rolling expiration | `UNKNOWN` (depends on Supabase plan) |

---

## 2. User-Initiated Deletion Flows

### 2.1. Delete Single Voice Recording
1. Learner triggers delete in Web or Android UI.
2. Client calls `delete-user-data` (mode: `recording`, `recording_id`).
3. Edge Function verifies `recording.user_id = auth.uid()`, deletes object from `user-recordings` bucket, and hard-deletes metadata row.

### 2.2. Full Account Deletion (`delete-user-data`, mode: `account`)
1. Learner confirms account deletion (re-authentication recommended).
2. Edge Function creates row in `admin.deletion_requests (status = 'processing')`.
3. Deletes all objects under `{user_id}/*` in `user-recordings` and `avatars` buckets.
4. Deletes user data across `ai.*`, `learning.*`, `gamification.*`, and `public.*` (via `ON DELETE CASCADE` from `auth.users` or explicit cleanup).
5. Deletes `auth.users` record via Supabase Admin API.
6. Updates `admin.deletion_requests (status = 'completed', completed_at = now())` and writes anonymized entry to `admin.audit_logs`.
7. **SLA Target:** Complete deletion within 24 hours (synchronous for small accounts, async retry worker if storage purge partially fails).

### 2.3. Staff Deactivation vs. Hard Deletion (`F-04`)
- **Standard Policy for Departing Staff (`content_editor`, `teacher`, `admin`):** Perform **account deactivation** (revoke all roles in `public.user_roles` + disable login in `auth.users`) rather than hard deletion, preserving full historical content authorship and review attribution.
- **If a Staff Account Must Be Hard-Deleted:** All staff authorship FKs (`created_by`, `approved_by`, `uploaded_by`, `published_by`, `reviewer_id`, `actor_id`, `granted_by`) use `ON DELETE SET NULL` (never `ON DELETE CASCADE`), ensuring shared curriculum, licensed audio, immutable `admin.content_versions` snapshots (which retain `published_by_label`), and `admin.audit_logs` are never deleted or broken by FK constraint errors.
