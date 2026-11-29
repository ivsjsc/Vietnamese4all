# ADR-0003: Independent Supabase Auth with Future IVS SSO Compatibility

- **ADR ID:** ADR-0003
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Vietnamese4all is a free, public-facing Vietnamese learning platform for international learners while belonging to the IVS Academy ecosystem. MVP requires low-friction onboarding on Web and Android without blocking on IVS enterprise identity integration, while preserving a clean path for future IVS Single Sign-On (SSO).

## Decision
Use **independent Supabase Auth** as the authoritative authentication service for MVP:
- Supported providers at launch: **Email + Password** and **Google OAuth**.
- Maintain an `external_identities` / OIDC-compatible linkage design so **IVS Academy SSO (OIDC/OAuth2)** can be added later as an external provider inside Supabase Auth without rewriting RLS policies (`auth.uid()`).
- Store application roles (`student`, `teacher`, `content_editor`, `admin`, `super_admin`) strictly in a backend-managed `user_roles` table; never allow client-side role self-assignment.

## Alternatives Considered
1. **Mandatory IVS SSO from Day 1:** Rejected because IVS SSO specifications are `UNKNOWN` and would block MVP onboarding for external international learners.
2. **Custom Auth Backend (NestJS/Auth0):** Rejected to avoid duplicating backend infrastructure and to retain native PostgreSQL RLS integration.

## Consequences
- **Positive:** Fast, secure MVP onboarding; native JWT + RLS alignment across Web and Android; zero-rewrite path for future IVS SSO.
- **Trade-offs:** Future IVS SSO onboarding will require email-verified account linking rules and OIDC configuration once IVS Identity specs are defined.

## Security / Privacy Impact
- Tokens on Android must be stored in Android Keystore via `expo-secure-store` (never plaintext `AsyncStorage`).
- All sensitive Edge Functions verify JWT server-side and ignore client-supplied `user_id`.

## Migration / Rollback Impact
- Adding IVS SSO later is additive (enable OIDC provider in Supabase Auth + account linking policy) with no destructive schema changes.
