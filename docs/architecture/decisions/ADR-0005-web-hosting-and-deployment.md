# ADR-0005: Evaluate Vercel and Cloudflare Before Selecting Final Next.js Hosting Provider

- **ADR ID:** ADR-0005
- **Status:** `ACCEPTED` *(Decision to evaluate; **Final Hosting Vendor: `NEEDS APPROVAL` — UNDECIDED**)*
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Next.js App Router + TypeScript is confirmed for the Vietnamese4all Web Student Portal and CMS/Admin. Because the platform launches free for learners, hosting selection must balance Next.js App Router compatibility, operational simplicity, CDN/edge performance, vendor lock-in, and predictable cost at scale.

## Decision
**Do not finalize a hosting vendor yet.** Perform a structured technical and cost evaluation comparing **Vercel** and **Cloudflare (Workers/Pages via OpenNext)** — documented in `docs/architecture/hosting-evaluation.md` — and present a defensible recommendation for explicit Product Owner approval before provisioning Staging or Production hosting.

**Explicit Status:** The final Next.js hosting provider remains **UNDECIDED (`NEEDS APPROVAL`)**. Domain/subdomain selection also remains `UNKNOWN`.

## Alternatives Considered
- **Immediate lock-in to Vercel:** Deferred until cost/bandwidth scaling for a free education platform is compared against Cloudflare.
- **Self-hosted VPS/Docker:** Kept as a fallback reference only if IVS later mandates on-premise/VPS hosting; excluded from primary evaluation per approved scope.

## Consequences
- **Positive:** Prevents premature vendor lock-in and ensures hosting choice matches IVS budget and operational capacity.
- **Trade-offs:** Web code must avoid proprietary Vercel-only or Cloudflare-only runtime APIs; Next.js must remain portable across both targets until final selection.

## Security / Privacy Impact
- Both candidate platforms support TLS/HTTPS, isolated environment variables, and edge DDoS protection. CMS `/admin` routes must be protected by server-side Auth + RBAC regardless of host.

## Migration / Rollback Impact
- Enforcing standard Next.js App Router patterns (without vendor-specific middleware or proprietary KV/Blob bindings) preserves low-cost portability between Vercel and Cloudflare.
