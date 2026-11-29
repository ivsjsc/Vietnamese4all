# API & Content Engine Verification Report — TASK 002.3

**Project:** Vietnamese4all (IVS Academy)  
**Mode:** Independent Read-Only Verification  
**Date:** 2026-11-29

---

## 1. API & Content Verification Matrix

| Check | Result | Evidence |
| :--- | :---: | :--- |
| **`record-activity-attempt` Contract (`F-07`)** | `PASS (Spec)` | Defined in `api-architecture.md` §3 with JWT auth, published-lesson check, Zod & `schema_version` validation, `Idempotency-Key`, error codes, and `internal.record_activity_attempt_tx` persistence. Referenced consistently across 18 locations. |
| **`complete-lesson` & `submit-assessment` Authorization** | `PASS (Spec)` | Server-authoritative JWT verification, `Idempotency-Key`, and internal RPC execution (`api-architecture.md` §3, `gamification.md`). |
| **XP Mutation Boundary (`F-03`, `F-07`)** | `PASS (Spec)` | Public `award-xp` endpoint removed (0 occurrences in active TASK 002 docs); XP awarding restricted to `internal.award_xp_tx` (`service_role` only). |
| **Server-Side Answer Key Separation (`F-08`)** | `PASS (Spec)` | `activity-engine.md` §2–§3 explicitly separates learner-visible `lesson_activities.payload` from server-only `content.questions.answer_key` (supporting multi-blank North/South `fill_blank` variants & `sentence_order` canonical sequences with diacritics preserved) and server-generated `assessment_results`. |
| **Activity Version Compatibility & Fallback** | `PASS (Spec)` | All 13 activity types versioned via `schema_version` in `@v4a/schemas`; unsupported versions handled via `UnsupportedActivityFallback` descriptor without crashing Web or Android. |
| **Recording Duration Limit (`F-05`)** | `PASS (Spec)` | Canonical `120s` (`120000 ms`) across all active docs (0 occurrences of `60s max`). |

*Implementation Note: Zod schemas and Edge Functions are not yet implemented; contract tests run in TASK 003 Track A.*
