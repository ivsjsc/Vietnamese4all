# Architecture Baseline — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS01 — Architecture Baseline  
**Status:** `PROPOSED (Pending TASK 002.3 Verification Sign-Off)` *(Baseline reflecting ACCEPTED ADRs 0001..0008; unresolved external facts explicitly marked `UNKNOWN` / `NEEDS APPROVAL`)*  
**Date:** 2026-11-29

---

## 1. Purpose & Authority

This document establishes the authoritative **Architecture Baseline** for Vietnamese4all prior to source-code implementation (TASK 003+). It consolidates all approved decisions from TASK 001 & TASK 002, defines non-negotiable architectural principles, dependency rules, component boundaries, and non-functional requirements (NFRs).

All TASK 001 discovery evidence (`technical-discovery.md`, `system-context.md`, `architecture-assessment.md`) is preserved unchanged as historical audit evidence.

---

## 2. Confirmed Stack & Governance Status

| Layer | Technology / Choice | Governance Status | Reference |
| :--- | :--- | :--- | :--- |
| **Repository** | Dedicated Monorepo in IVS GitHub Org (`pnpm workspaces`) | `ACCEPTED` (GitHub org slug: `UNKNOWN`) | `ADR-0001` |
| **Web Application** | Next.js (App Router) + TypeScript strict | `CONFIRMED` | Blueprint §8 |
| **Android Application** | React Native + TypeScript via Expo Development Builds | `ACCEPTED` | `ADR-0004` |
| **Backend Platform** | Dedicated Supabase Projects (Dev / Staging / Production) | `ACCEPTED` | `ADR-0002` |
| **Database** | PostgreSQL (10 domains across logical schemas) | `CONFIRMED` | Blueprint §10 |
| **Authentication** | Independent Supabase Auth (Email + Google; future IVS SSO ready) | `ACCEPTED` | `ADR-0003` |
| **Content & Activity Engine** | Shared UI-independent Zod schemas (`schema_version`) + North/South audio | `ACCEPTED` | `ADR-0006` |
| **AI & Speech Layer** | Server-side Provider Adapter; Gemini vs. OpenAI benchmark | `ACCEPTED` (Final provider: `NEEDS APPROVAL`) | `ADR-0007` |
| **Pilot Scope** | CEFR-inspired A0 + A1 + selected A2 | `ACCEPTED` | `ADR-0008` |
| **Web Hosting** | Vercel vs. Cloudflare evaluated | `NEEDS APPROVAL` (Undecided) | `ADR-0005` |
| **Domain / DNS** | Custom domain vs. IVS Academy subdomain | `UNKNOWN` | Task 001 |
| **CI/CD** | GitHub Actions (`PROPOSED`) | `PROPOSED` | Task 001 |

---

## 3. Core Architecture Principles

1. **Supabase-Centered, No Redundant Backend:** Supabase (PostgreSQL, Auth, PostgREST Data API, Storage, Edge Functions) is the sole backend platform. Do not introduce NestJS, Express, or a custom API server unless a measurable bottleneck justifies an ADR.
2. **Server-Authoritative Critical State:** Progress completion, quiz scoring, XP ledger updates, streak calculations, role checks, and AI quota enforcement execute strictly server-side (Edge Functions + PostgreSQL RPC/transactions). Clients are untrusted.
3. **Single Source of Truth for Contracts:** Domain types, Zod schemas (Activity Engine), API DTOs, error contracts, and pure progression rules live in `packages/*` and are shared identically by Web, Android, CMS, and Edge Functions.
4. **Defense in Depth (RLS + JWT + RBAC):** Frontend route guards are UX conveniences only. Every user-data and content table enforces PostgreSQL Row Level Security (RLS), verified by automated SQL/pgTAP tests.
5. **UI-Independent Content Model:** Curriculum and activities are structured data with `schema_version`, completely decoupled from Next.js or React Native rendering components.
6. **Provider-Independent AI & Portable Hosting:** AI/Speech calls pass through server-side Provider Adapters; Next.js avoids vendor-locked runtime APIs until hosting is finalized.
7. **Privacy & Pedagogical Honesty:** Learner voice recordings are stored exclusively in private storage without PII in paths; never claim accurate 6-tone grading from standard Speech-to-Text.

---

## 4. Dependency Rules (Monorepo Enforced)

```text
Allowed Dependency Direction (Strict Acyclic Graph):

apps/web      ──► packages/* ──► (no imports from apps/* or supabase/*)
apps/mobile   ──► packages/* ──► (no imports from apps/* or supabase/*)
supabase/fn   ──► packages/schemas, packages/api-contracts, packages/ai-contracts, packages/constants
apps/web      ─X─ apps/mobile      (FORBIDDEN)
apps/mobile   ─X─ apps/web         (FORBIDDEN)
packages/*    ─X─ react / next / react-native / expo (FORBIDDEN — pure TypeScript only)
```

- **Rule 1:** `packages/*` must be 100% framework-agnostic pure TypeScript (zero DOM, Next.js, or React Native imports).
- **Rule 2:** Next.js Server Actions / Route Handlers may only serve Web-specific concerns (SSR, SEO, cookie auth session refresh); never build exclusive business APIs in Next.js that Android cannot call.
- **Rule 3:** Every database schema change must be authored as an ordered SQL migration in `supabase/migrations/` and synchronized with generated types in `packages/shared-types`.

---

## 5. Non-Functional Requirements (NFRs)

| Category | Requirement | Target / Verification Gate |
| :--- | :--- | :--- |
| **Security** | Zero secrets in client bundles; RLS on 100% of user/content tables; private `user-recordings` | Automated secret scan + pgTAP RLS suite passes 100% in CI |
| **Reliability** | Idempotent lesson completion, quiz submission, and XP awards | Duplicate retry requests with same `idempotency_key` produce 0 duplicate rows |
| **Performance (Web)** | Core Web Vitals on lesson pages (mobile 4G) | LCP < 2.5s, INP < 200ms, CLS < 0.1 |
| **Performance (API)** | Standard Data API reads / Edge Function mutations | p95 < 300ms (CRUD), p95 < 800ms (non-AI Edge Functions) |
| **Audio Experience** | Fast playback start & resilient recording upload | Audio playback start < 500ms (cached/CDN); automatic upload retry with exponential backoff |
| **Availability & Recovery** | Environment isolation + backup/restore | Daily automated backups on Production Supabase; Staging restore drill prior to launch |
| **Accessibility** | Inclusive UI for international beginners | WCAG 2.1 AA contrast, keyboard navigation on Web, screen-reader labels on Web & Android |
| **Scalability** | Free-tier sustainable unit economics | AI quota caps per user/day; CDN caching for `audio-lessons` and `course-media` |

---

## 6. Local Development Prerequisites & Tooling Strategy (`F-11`)

- **Node.js Baseline:** Standardize on **Node.js 22 LTS** (`>=22.0.0 <23.0.0`, pinned via `.nvmrc` and `package.json#engines` in TASK 003) for predictable compatibility across Next.js, Expo/React Native, and `pnpm`. *(Workstation currently runs non-LTS `v24.14.0`; switch to Node 22 LTS or explicitly validate compatibility before Track A/B.)*
- **Package Manager:** `pnpm` (pinned via `packageManager` field in root `package.json` using Corepack).
- **Supabase CLI (Reproducible Pinning):** Pin exact Supabase CLI version as a root devDependency (`supabase`) invoked via `pnpm exec supabase` (or pinned `pnpm dlx supabase@<version>`) alongside local **Docker** daemon so every developer and CI runner executes identical local DB migrations and pgTAP RLS tests.

---

## 7. Governance Status Vocabulary (`F-13`)

All project documents standardize on these exact status labels:
- `PROPOSED`: Specification drafted, awaiting verification/approval.
- `ACCEPTED`: ADR formally approved by Product Owner (`ADR-0001`..`ADR-0008`).
- `CONFIRMED`: Fact or baseline verified and signed off by Product Owner.
- `IMPLEMENTED`: Built in source code / migrations (never used for docs-only tasks).
- `VERIFIED`: Runtime tests/benchmarks actually executed and passed.
- `NEEDS OWNER DECISION` / `NEEDS APPROVAL`: Unresolved architectural or operational choice requiring owner sign-off.
- `UNKNOWN`: Unconfirmed external organizational/infrastructure fact.

---

## 8. WS01 Acceptance Criteria

- [x] All 8 approved ADRs updated/created with accurate `ACCEPTED` / `NEEDS APPROVAL` statuses.
- [x] System Context, Container boundaries, dependency rules, and NFRs documented without inventing IVS infrastructure.
- [x] Original TASK 001 discovery files preserved unmodified.
