# Hosting & Deployment Evaluation: Vercel vs. Cloudflare — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS10 — Hosting & Deployment Architecture  
**Related ADR:** `ADR-0005` (`ACCEPTED` to evaluate; **Final Hosting Vendor: `NEEDS APPROVAL` — UNDECIDED**)  
**Date:** 2026-11-29

---

## 1. Purpose & Guardrails

This document evaluates **Vercel** and **Cloudflare (Workers/Pages via OpenNext)** as the two approved candidates for hosting the Vietnamese4all **Next.js App Router** Web application (Student Portal + CMS `/admin`).

- **No deployment or vendor provisioning is performed in TASK 002.**
- **Final vendor selection remains `NEEDS APPROVAL` by the Product Owner.**
- Regardless of host, **Supabase** hosts the PostgreSQL database, Auth, Data API, Edge Functions, and Object Storage (`audio-lessons`, `course-media`, `user-recordings`).

---

## 2. Side-by-Side Technical & Operational Evaluation

| Criterion | Vercel | Cloudflare (Workers / Pages via OpenNext) | Assessment for Vietnamese4all |
| :--- | :--- | :--- | :--- |
| **Next.js App Router Compatibility** | **Native / First-party.** Immediate support for all App Router features (RSC, Streaming, Server Actions, ISR, Image Optimization, Middleware). | **Good, via `@opennextjs/cloudflare` adapter.** Covers most App Router features, but lags behind new Next.js releases and requires adapter testing on upgrades. | **Vercel wins** on zero-friction compatibility and lowest engineering risk for MVP. |
| **Server-Side Rendering (SSR)** | Full Node.js & Edge runtimes; seamless with `@supabase/ssr` cookie session handling. | Runs on Cloudflare Workers (V8 isolates with `nodejs_compat`). Works with `@supabase/ssr`, but Node-specific libraries require compatibility verification. | **Vercel wins** on runtime predictability. |
| **Static Generation (SSG / ISR)** | Native ISR, on-demand revalidation (`revalidateTag` / `revalidatePath`) when CMS publishes lessons. | Supported via OpenNext + R2/KV incremental cache bindings (extra infrastructure wiring required). | **Vercel wins** on simplicity for CMS-triggered revalidation. |
| **Edge Capabilities & Latency** | Global Edge Network + Middleware; strong APAC/Vietnam PoPs via CDN, though serverless functions run in selected region (e.g., Singapore `sin1`). | Industry-leading global edge network (300+ cities, strong Vietnam/SE Asia routing) with compute at the edge. | **Cloudflare wins** on global edge footprint & regional latency. |
| **Storage & Media Delivery** | Supabase Storage handles audio/media; Vercel CDN caches Next.js assets/images. Image optimization has monthly usage quotas. | Supabase Storage handles audio/media; optional seamless integration with **Cloudflare R2** (zero egress fees) if audio bandwidth grows significantly later. | **Cloudflare wins** long-term if high-volume free audio CDN egress becomes a cost driver. |
| **CDN & DDoS Protection** | Built-in CDN and standard DDoS mitigation included. | Best-in-class WAF, DDoS protection, and caching controls even on low-cost tiers. | **Cloudflare wins** on network security & DDoS resilience. |
| **Deployment Workflow** | Zero-config GitHub integration, automatic PR Preview URLs, instant atomic rollbacks. | Git integration + Wrangler/GitHub Actions; PR previews supported, slightly more config for monorepo + OpenNext cache bindings. | **Vercel wins** on developer velocity and PR preview ergonomics. |
| **Observability** | Built-in Web Analytics, Speed Insights, runtime logs (short retention on lower tiers; log drains on paid tiers). | Workers Logs, Analytics Engine, real-time tailing; requires external APM/Sentry for deep Next.js tracing. | **Tie** (both benefit from adding Sentry / OpenTelemetry for production). |
| **Cost Profile (Free Education Model)** | Free Hobby tier is **non-commercial only**; Team/Pro tier charges **per seat** (~USD 20/seat/mo) plus bandwidth/image/function overages if learner traffic spikes. | Very generous Workers/Pages free & paid ($5/mo base) tiers with **no per-seat fee** and highly predictable bandwidth costs. | **Cloudflare wins** significantly on cost predictability for a free, growing learner platform. |
| **Operational Complexity** | **Low.** Near-zero DevOps overhead. | **Medium.** Requires maintaining OpenNext adapter config, Wrangler bindings, and monorepo build scripts. | **Vercel wins** for lean MVP team velocity. |
| **Vendor Lock-in** | Low if avoiding Vercel-only KV/Blob/Postgres (we use Supabase). | Low if avoiding proprietary Cloudflare bindings inside app code (keep OpenNext adapter isolated at deployment layer). | **Tie** if portability guardrail is enforced. |

---

## 3. Portability Guardrail (Mandatory Regardless of Selection)

To keep hosting reversible with minimal migration effort:
1. Never use Vercel-specific storage/database SDKs (`@vercel/kv`, `@vercel/postgres`, `@vercel/blob`) — all persistence stays in Supabase.
2. Keep Next.js Server Actions / Route Handlers strictly limited to Web UI concerns (auth session cookie sync, CMS revalidation); keep shared business logic in Supabase Edge Functions.
3. Configure `next.config.ts` cleanly without proprietary middleware hacks.

---

## 4. Defensible Recommendation (`PROPOSED` — Requires Explicit Approval)

### Primary Recommendation: **Two-Option Decision Matrix by IVS Priority**

- **Recommend Option A — Vercel (Pro) for Pilot/MVP Speed** *if* IVS Academy has a small Web team (1–3 deploy seats) and prioritizes **fastest MVP delivery, zero OpenNext debugging, and instant PR previews** for Stitch/QA/CMS reviewers during Pilot (A0/A1/selected A2).
- **Recommend Option B — Cloudflare Workers (via OpenNext)** *if* IVS Academy already manages DNS/services on Cloudflare, anticipates **high free-learner traffic spikes**, or wants to **avoid per-seat SaaS fees** from Day 1 (accepting ~1–2 days of extra CI/adapter setup in Sprint 1).

**Architect's Overall Lean for Pilot:** **Vercel** for Pilot speed & Next.js App Router stability, with **Cloudflare** used for DNS/CDN protection in front of or alongside Supabase media if needed — *contingent on confirming IVS's existing cloud accounts and budget*.

---

## 5. Questions Required to Finalize `ADR-0005`

1. Does IVS Academy already have an active **Vercel** team account or **Cloudflare** organization account?
2. What is the monthly hosting budget ceiling for the Pilot phase?
3. What domain/subdomain will Vietnamese4all use (`UNKNOWN`)?
