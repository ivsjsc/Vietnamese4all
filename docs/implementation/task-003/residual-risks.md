# Residual Risks — TASK 003

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-30

---

| Risk ID | Severity | Description | Responsible Workstream | Mitigation |
| :--- | :---: | :--- | :--- | :--- |
| **TR-01** | **`HIGH`** | **Track B Blocked at Gate C-1 (Runtime DB & RLS Unverified):** Docker Desktop daemon is not running and Deno CLI is not installed, blocking migrations `0001`–`0009` and `RLS-01`..`RLS-16`. | Owner / Local Workstation → Track B | Start Docker Desktop, install Deno CLI, run `pnpm rebuild supabase`, then execute Track B & pass 100% of `RLS-01`..`RLS-16`. |
| **TR-02** | `MEDIUM` | **Default Shell Node `v24.14.0` vs. `.nvmrc` `22.16.0`:** Global `pnpm.cmd` invokes system default `v24.14.0` unless `nvm use 22.16.0` is activated globally. | Local DevOps | Run `nvm use 22.16.0` in an elevated PowerShell before Track B. |
| **TR-03** | `MEDIUM` | **Live AI Benchmark Not Yet Executed (`ADR-0007`):** Gemini vs. OpenAI comparison is offline/mock only until Owner approves bounded sandbox API budget. | Track C2 / Wave 5 | Approve ~$10–$20 test budget & sandbox keys prior to Wave 5. |
| **TR-04** | `MEDIUM` | **A0 Sample Content Unreviewed & Audio Placeholders Only:** `a0-sample-lesson.json` has placeholder audio metadata (`PENDING_IVS_LICENSE_VERIFICATION`) and no linguist sign-off. | Track C3 / Wave 3 | Assign qualified Vietnamese linguist & licensed North/South studio audio before CMS publish. |
| **TR-05** | `LOW` | **8 External Owner Decisions Remain Open** (Hosting, Domain, GitHub Org, Supabase Org, AI Provider, Retention TTLs, Audio/Reviewer, Pilot Cohort). | Product Owner | Tracked explicitly in `owner-decisions-required.md` by latest safe decision wave. |
