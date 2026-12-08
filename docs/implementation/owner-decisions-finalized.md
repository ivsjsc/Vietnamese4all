# Finalized Owner Decisions — Vietnamese4all

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-12-08  
**Status:** `APPROVED & LOCKED FOR STAGING DEPLOY`

---

## Summary of Finalized Decisions

| # | Decision Area | Finalized Choice | Rationale |
| :-: | :--- | :--- | :--- |
| 1 | **Hosting Vendor (`ADR-0005`)** | **Vercel** | Native Next.js App Router support, zero-config Preview & Production deployments, Edge caching, seamless GitHub integration. |
| 2 | **Domain & DNS Strategy** | Start with `*.vercel.app` for Staging; map custom domain (`vietnamese4all.ivsacademy.edu.vn` or `vietnamese4all.com`) prior to Public Pilot | Unblocks immediate staging QA and OAuth callback testing without waiting on DNS propagation. |
| 3 | **GitHub Repo & CI/CD** | `ivsjsc/Vietnamese4all` (`main` branch) + GitHub Actions CI | Automated build, typecheck, lint, and Vitest verification on every push and PR. |
| 4 | **Backend & Database (`ADR-0002`)** | **Supabase** (PostgreSQL + Auth + Storage + Edge Functions); Web MVP runs in **Demo/Local-Persistence Mode** until `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` are provisioned | Allows immediate Vercel deployment and UX/curriculum testing today; zero code rewrite needed when Supabase env vars are attached. |
| 5 | **AI Provider (`ADR-0007`)** | **Deferred / Feature-Flagged (`AI_TUTOR_ENABLED=false`)** for initial Staging; **Gemini 2.5 Flash** selected as primary candidate for Wave 5 | Keeps initial staging cost at `$0.00` while maintaining `@v4a/ai-contracts` readiness. |
| 6 | **Data Retention TTLs** | `90d` for private learner recordings; `180d` for AI conversation logs | Balanced privacy-by-default compliance aligned with `docs/security/data-retention.md`. |
| 7 | **Pilot Curriculum Scope (`ADR-0008`)** | Pilot levels **A0, A1, A2** with explicit **Northern (Hanoi) / Southern (HCMC)** dialect toggles and `Web Speech API` preview fallback until IVS studio audio is uploaded | Delivers immediate interactive learning value while preserving 10-field audio license governance. |
| 8 | **Pilot Quota & Cost Guardrails** | `20` AI turns/day, `300s` STT/day, `120s` max voice recording (`@v4a/constants`) | Enforced via shared constants across Web and future Android clients. |
