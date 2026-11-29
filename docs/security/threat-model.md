# Threat Model — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Methodology:** STRIDE applied to Web, Android, Supabase Backend, Storage, and AI/Speech Providers  
**Date:** 2026-11-29

---

## 1. High-Priority Threats & Mitigations

| ID | STRIDE | Threat Scenario | Impact | Mitigation (Architectural Control) |
| :--- | :--- | :--- | :--- | :--- |
| **TM-01** | **Elevation of Privilege** | Learner calls PostgREST directly to insert `admin` into `user_roles` or update own `profiles` metadata. | Full CMS & user data compromise | RLS denies all client writes to `user_roles`; role checks read strictly from `user_roles` table, never client-mutable JWT `user_metadata`. |
| **TM-02** | **Tampering** | Learner replays `complete-lesson`, modifies `lesson_progress.score_pct`, or invokes internal `SECURITY DEFINER` RPCs directly to mint XP. | Corrupted gamification & progress integrity | Server-side grading (`submit-assessment`), `record-activity-attempt`, column-level `GRANT UPDATE (last_activity_id)` on `lesson_progress` (`F-02`), internal RPCs locked in non-exposed `internal` schema with `REVOKE EXECUTE FROM PUBLIC, anon, authenticated` (`F-03`), idempotency key unique constraints. |
| **TM-03** | **Information Disclosure** | Unauthorized access to another learner's private voice recordings (`user-recordings`) via predictable URLs, teacher access, or broken RLS. | Severe privacy breach (voice data) | Private bucket + **Owner-only** `storage.objects` & table RLS in MVP (`F-06`) + UUID-only filenames + 15-min signed URLs. |
| **TM-04** | **Information Disclosure** | Leakage of `answer_options.is_correct`, `questions.answer_key`, or unpublished `draft` lessons via PostgREST introspection. | Quiz cheating / premature content exposure | Column-level `GRANT SELECT` omitting `is_correct` (`F-01`) and `answer_key` (`F-08`) + `WITH (security_invoker = true)` views + `content.*` RLS filtering `status = 'published'`. |
| **TM-05** | **Denial of Service / Wallet Exhaustion** | Bots or abusive accounts flood `ai-conversation` or `speech-feedback` on a free platform, spiking LLM/STT bills. | Financial exhaustion of free platform | Authenticated JWT required; per-user daily turn & audio-second quotas (`ai.ai_usage_quotas`), rate limits, max input/output tokens, max 120s audio duration. |
| **TM-06** | **Tampering / Prompt Injection** | Learner injects adversarial instructions into AI Tutor chat to extract system prompts, generate offensive content, or hijack tutor behavior. | Brand/safety damage to IVS Academy | Strict system prompt boundary, input length caps, output moderation/safety filters, structured JSON output validation, curriculum grounding. |
| **TM-07** | **Information Disclosure** | Secret leakage (`SUPABASE_SERVICE_ROLE_KEY`, LLM API keys) in Next.js client bundle, Expo bundle, or Git history. | Total backend & billing takeover | All provider calls strictly inside Supabase Edge Functions; automated CI secret scanning; strict env naming (`NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` only for public anon keys). |
| **TM-08** | **Spoofing / Token Theft** | Stolen session tokens from plaintext `AsyncStorage` on rooted Android device or XSS on Web. | Account takeover | Android uses `expo-secure-store` (Keystore); Web uses `HttpOnly`/`Secure` cookies + strict CSP headers. |
| **TM-09** | **Repudiation** | Rogue editor/admin deletes published lessons or modifies roles without trace. | Operational integrity loss | Soft-delete on content, immutable `admin.content_versions`, append-only `admin.audit_logs`, dual-control (`approved_by != created_by`). |

---

## 2. Security Verification Gates (QA Agent)

No production release is permitted if any Critical or High finding remains open across:
1. Automated pgTAP RLS test suite (`RLS-01`..`RLS-16`).
2. Static secret scan of Web/Mobile build bundles and Git repo.
3. Penetration check on Edge Functions (JWT spoofing, client-supplied `user_id` override, replay without new idempotency key, prompt injection test cases).
