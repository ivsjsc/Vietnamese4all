# ADR-0002: Dedicated Supabase Projects with Dev, Staging, and Production Isolation

- **ADR ID:** ADR-0002
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Vietnamese4all relies on Supabase (PostgreSQL, Auth, PostgREST Data API, Storage, Edge Functions) across 10 business domains and stores private learner voice recordings (`user-recordings`). Sharing a Supabase project with unrelated IVS applications would create severe security, RLS, migration, and blast-radius risks.

## Decision
Use **dedicated Supabase projects** for Vietnamese4all with strict environment isolation:
- **Development:** Local Supabase CLI (Docker) for developer workflows, optionally supplemented by a dedicated Dev cloud project for remote Android device testing.
- **Staging:** Dedicated Supabase project for QA, CMS review, and integration verification.
- **Production:** Dedicated Supabase project with restricted access, automated backups, and promotion only via reviewed migrations.

No Supabase projects are provisioned during TASK 002 (`NEEDS APPROVAL` before cloud creation).

## Alternatives Considered
1. **Shared Supabase project with another IVS product:** Rejected due to cross-app schema/RLS collision, shared auth user pool risk, and storage isolation concerns.

## Consequences
- **Positive:** Complete data, RLS, storage, and secret isolation; independent backup/restore and cost attribution.
- **Trade-offs:** Requires disciplined migration promotion (`local → staging → production`) and separate secret management per environment.

## Security / Privacy Impact
- Prevents cross-application access to learner PII and private `user-recordings`.
- Isolates `service_role` keys and AI/Speech provider secrets per environment.

## Migration / Rollback Impact
- All schema changes are version-controlled under `supabase/migrations/`; forward-fix or tested rollback scripts are mandatory before Production promotion.
