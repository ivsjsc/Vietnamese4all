# Cross-Document Consistency Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** All 43 documents across `docs/architecture/`, `docs/product/`, `docs/ai/`, `docs/security/`, `docs/implementation/`  
**Audit Mode:** Independent Read-Only Cross-Reference Audit  
**Date:** 2026-11-29

---

## 1. Cross-Document Consistency Matrix

| Dimension | Consistent? | Discrepancies Found |
| :--- | :---: | :--- |
| **Role Definitions (`app_role`)** | `PASS` | Identical 5 roles (`student`, `teacher`, `content_editor`, `admin`, `super_admin`) across all docs. |
| **PostgreSQL Schema Names** | `PASS` | Identical 6 schemas (`public`, `content`, `learning`, `gamification`, `ai`, `admin`) across all docs. |
| **Storage Bucket Names** | `PASS` | Identical 6 buckets (`audio-lessons`, `course-media`, `avatars`, `user-recordings`, `admin-assets`, `exports`). |
| **13 Activity Type Names** | `PASS` | Identical 13 activity type identifiers between Blueprint §11 and `activity-engine.md`. |
| **Table Inventory (`database-architecture.md` vs. `database-erd.md`)** | `FAIL` (`F-12`) | `database-architecture.md` defines 41 tables; `database-erd.md` omits 5 supporting tables (`content_localizations`, `media_variants`, `idempotency_keys`, `prompt_templates`, `deletion_requests`). |
| **Recording Duration Limit** | `FAIL` (`F-05`) | `system-architecture.md` §3.2 states `"60s max"`, whereas `database-architecture.md`, `security-architecture.md`, `shared-packages.md`, `user-flows.md`, and `speech-architecture.md` specify **`120s` (`120000 ms`)**. |
| **`user-recordings` Read Access** | `FAIL` (`F-06`) | `security-architecture.md` §2 allows `"Owner only (or assigned Teacher/Admin)"`, contradicting `rls-policy-matrix.md` §1 (`Owner only + admin with audit`) and `authentication-rbac.md` §2 (Teacher has `No` recording access). |
| **Edge Function API vs. RLS Write Model** | `FAIL` (`F-07`) | `rls-policy-matrix.md` restricts `learning.activity_attempts` `INSERT` to Edge Functions, but `api-architecture.md` has no `record-activity-attempt` endpoint; meanwhile `award-xp` is listed as `student+` callable despite `complete-lesson` and `submit-assessment` awarding XP internally. |
| **Retention Policies** | `PASS` | Consistently `PROPOSED / NEEDS APPROVAL` (`90 days` recordings, `180 days` AI messages, `30 days` idempotency keys, `2 years` audit logs) across `data-retention.md`, `speech-architecture.md`, and `implementation-readiness.md`. |
| **Unapproved Decisions Marked Correctly** | `WARN` (`F-13`) | Hosting vendor (`ADR-0005`), final AI provider (`ADR-0007`), Domain, GitHub Org, Retention TTLs, and Pilot cohort are all properly preserved as `UNKNOWN` / `NEEDS APPROVAL`. Minor label drift: `architecture-baseline.md`, `system-architecture.md`, `c4-diagrams.md`, and `dependency-map.md` display header `Status: APPROVED` even though TASK 002 is still under Implementation Review. |

---

## 2. Recommended Consistency Patches (For TASK 002.2 / Pre-TASK 003)

1. Align `system-architecture.md` §3.2 recording ceiling to `120s` (`120000 ms`, with per-activity overrides `<= 120s`) (`F-05`).
2. Align `security-architecture.md` §2 `user-recordings` read policy to **Owner-only** in MVP (`F-06`).
3. Reconcile `api-architecture.md` §3 with `rls-policy-matrix.md` by adding `record-activity-attempt` and removing public `student+` exposure of `award-xp` (`F-07`).
4. Add the 5 omitted supporting tables to `database-erd.md` (`F-12`).
5. Standardize document status headers to `PROPOSED (Pending TASK 002.1 Sign-Off)` until formal approval (`F-13`).
