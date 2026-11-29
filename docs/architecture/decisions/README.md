# Architecture Decision Records (ADRs) — Vietnamese4all

This directory serves as the authoritative Architecture Decision Register for the Vietnamese4all platform (IVS Academy).

## Status Legend
- `ACCEPTED`: Explicitly approved by the Product Owner / Project Sponsor.
- `PROPOSED`: Proposed architectural option awaiting review.
- `NEEDS APPROVAL`: Requires formal decision before implementation or provisioning.
- `UNKNOWN`: External infrastructure or organizational facts not yet confirmed.
- `IMPLEMENTED`: Implemented and verified in code/infrastructure.
- `DEPRECATED`: Superseded or no longer applicable.

## Architecture Decision Register

| ADR ID | Title | Status | Scope / Impact | Last Updated |
| :--- | :--- | :--- | :--- | :--- |
| [ADR-0001](./ADR-0001-repository-structure.md) | Dedicated Vietnamese4all Monorepo in IVS GitHub Organization (`pnpm workspaces`) | `ACCEPTED` | Repo layout, shared packages, CI/CD | 2026-11-29 |
| [ADR-0002](./ADR-0002-supabase-project-isolation.md) | Dedicated Supabase Projects with Dev, Staging, and Production Isolation | `ACCEPTED` | Database isolation, RLS, Storage, secrets | 2026-11-29 |
| [ADR-0003](./ADR-0003-authentication-and-ivs-integration.md) | Independent Supabase Auth (Email + Google) with Future IVS SSO Compatibility | `ACCEPTED` | Identity, JWT/RLS, future OIDC SSO | 2026-11-29 |
| [ADR-0004](./ADR-0004-mobile-workflow-expo-vs-rn-cli.md) | Expo + React Native Development Builds for Android | `ACCEPTED` | Mobile toolchain, native audio, builds | 2026-11-29 |
| [ADR-0005](./ADR-0005-web-hosting-and-deployment.md) | Evaluate Vercel and Cloudflare Before Selecting Final Next.js Hosting Provider | `ACCEPTED` *(Hosting Vendor: `NEEDS APPROVAL`)* | Next.js Web hosting, edge/SSR, cost | 2026-11-29 |
| [ADR-0006](./ADR-0006-content-engine-and-localization.md) | English-First Learning Experience, North/South Vietnamese Audio & Shared Content Engine | `ACCEPTED` | Curriculum, i18n, audio variants, Activity Engine | 2026-11-29 |
| [ADR-0007](./ADR-0007-provider-independent-ai-benchmark.md) | Benchmark Gemini and OpenAI; Provider-Independent AI Architecture | `ACCEPTED` *(Final Provider: `NEEDS APPROVAL`)* | AI Tutor, STT/Speech, Provider Adapter | 2026-11-29 |
| [ADR-0008](./ADR-0008-pilot-scope-a0-a1-a2.md) | Pilot Scope Bounded to A0, A1, and Selected A2 Content | `ACCEPTED` | MVP curriculum scope, pilot release gate | 2026-11-29 |
