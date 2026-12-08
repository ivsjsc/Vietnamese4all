# Security Review — TASK 003

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-30

---

## 1. Verified Local Security Controls (Track A & Track C)
- **Zero Secrets Committed:** `.gitignore` ignores `.env*`, `*.pem`, `*.key`, `*.keystore`, `*.jks`; `.env.example` contains placeholders only; zero `service_role` keys or real provider API keys exist anywhere in the workspace.
- **Strict Learner Payload Isolation (`F-08`):** `@v4a/schemas` uses `.strict()` on all 13 activity schemas; unit tests verify embedded `answer_key` inside `fill_blank` is rejected.
- **No Public `award-xp` Exposure (`F-03`, `F-07`):** `@v4a/api-contracts` unit tests verify `award-xp` is absent from `PUBLIC_EDGE_FUNCTIONS` and `record-activity-attempt` is present.
- **Pedagogical Honesty (`ADR-0007`):** `@v4a/ai-contracts` enforces `tone_grading_claimed: false` on STT feedback.
- **Framework/Node Isolation:** ESLint strictly forbids Node built-ins and UI frameworks in `packages/*`.

## 2. Unverified Runtime Database Security (Blocked at Gate C-1)
- PostgreSQL RLS policies (`RLS-01`..`RLS-16`), column-level grants (`F-01`, `F-02`, `F-08`), `internal` schema RPC isolation (`F-03`), Storage owner-only policies (`F-06`), idempotency transactions, and AI quota concurrency (`F-10`) are **NOT YET IMPLEMENTED OR TESTED** because Track B is blocked at Gate C-1 (Docker Desktop daemon not running).
- **Mandatory Rule:** No Web or Android feature development may bypass Gate C-2.
