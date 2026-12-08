# Outstanding Owner Decisions Required (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-30

---

## 1. Immediate Local Intervention Required to Unblock TASK 003 Track B (Gate C-1)
1. **Start Docker Desktop** on the local Windows workstation so `docker info` connects cleanly to `dockerDesktopLinuxEngine`.
2. **Install Deno CLI** (for `deno check` verification of `supabase/functions/`).
3. *(Recommended)* Run `nvm use 22.16.0` in an elevated terminal so default `node` matches `.nvmrc` (`22.16.0`).
4. Authorize resuming **TASK 003 Track B** (migrations `0001`–`0009` + pgTAP `RLS-01`..`RLS-16`).

---

## 2. Eight Tracked Strategic / Cloud Owner Decisions (No Action Taken Without Approval)

| # | Pending Decision | Why It Matters | Dependent Workstream | Latest Safe Decision Point |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Hosting Vendor (`ADR-0005`): Vercel vs. Cloudflare** | Determines Next.js deploy pipeline, preview envs, and bandwidth cost | Wave 3 (Staging Web Deploy) | Before Wave 3 Staging Deploy |
| 2 | **Domain & DNS Strategy** | Required for OAuth redirects, email links, Android deep links | Wave 3 (Staging Auth/Web) | Before Wave 3 Staging Deploy |
| 3 | **IVS GitHub Organization Slug & Access** | Required to push local repo and activate remote CI/CD | Wave 2 (Remote CI/CD) | Before Wave 2 Remote Push |
| 4 | **Supabase Organization Access & Dev/Staging/Prod Provisioning (`ADR-0002`)** | Required to provision isolated Staging & Production projects | Wave 2 (Staging DB) | Before Wave 2 Staging Setup |
| 5 | **Live AI Benchmark Sandbox Budget & Final Provider (`ADR-0007`)** | Required to benchmark Gemini vs. OpenAI empirically before choosing provider | Wave 5 (AI Tutor) | Before Wave 5 AI Integration |
| 6 | **Retention TTLs (`90d` recordings / `180d` AI messages proposed)** | Required for privacy compliance & automated purge jobs | Wave 5 (Retention Cron) | Before Wave 5 Retention Job |
| 7 | **Licensed North/South Audio & Qualified Vietnamese Reviewer** | Required to transition Pilot A0/A1/A2 lessons from `draft` to `published` | Wave 3 (CMS Pilot Publish) | Before Wave 3 CMS Publish |
| 8 | **Pilot Cohort & AI Cost Ceiling per Active Learner** | Required to finalize Pilot launch scope and quota caps | Wave 6 (Pilot Go-Live) | Before Wave 6 Launch Gate |
