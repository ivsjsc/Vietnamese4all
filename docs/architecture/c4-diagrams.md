# C4 Architecture Diagrams — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS01 — Architecture Baseline  
**Status:** `PROPOSED (Pending TASK 002.3 Verification Sign-Off)` *(Logical C4 Views; Hosting vendor & AI provider remain `NEEDS APPROVAL`)*  
**Date:** 2026-11-29

---

## 1. C4 Level 1 — System Context Diagram

Shows how Vietnamese4all interacts with its users and external systems.

```mermaid
flowchart TB
    Learner["👤 Learner (Student)\nInternational user learning\nVietnamese (A0–A2 Pilot)"]
    Teacher["👤 Teacher\nMonitors assigned learners\n& provides guidance"]
    Editor["👤 Content Editor\nAuthors lessons, dialogues,\nand audio metadata"]
    Admin["👤 Reviewer / Admin\nApproves & publishes content;\noperates platform"]

    V4A["🟦 Vietnamese4all Platform\n(IVS Academy Sub-brand)\nWeb Student Portal, CMS,\nAndroid App & Supabase Backend"]

    GoogleAuth["☁️ Google OAuth\n(Authentication Provider)\n[ACCEPTED]"]
    IVS["🏢 IVS Academy Ecosystem\n(Future OIDC SSO & Brand/Content)\n[SSO: FUTURE / UNKNOWN]"]
    AI["🤖 External AI LLM Provider\n(Gemini / OpenAI via Adapter)\n[BENCHMARK PENDING]"]
    Speech["🎙️ External Speech / STT Provider\n(Consent-gated via Adapter)\n[BENCHMARK PENDING]"]
    Obs["📊 Analytics & Monitoring\n(Privacy-preserving telemetry)\n[UNKNOWN]"]

    Learner -->|"Learns, listens, records,\npractices (Web & Android)"| V4A
    Teacher -->|"Reviews assigned learner\nprogress (Web)"| V4A
    Editor -->|"Authors draft content &\nuploads licensed audio (CMS)"| V4A
    Admin -->|"Reviews, publishes, rolls back\n& audits (CMS)"| V4A

    V4A -->|"OAuth 2.0 Sign-in"| GoogleAuth
    V4A -.->|"Future OIDC SSO\n(ADR-0003)"| IVS
    V4A -->|"Server-side AI Tutor &\nRole-play calls"| AI
    V4A -->|"Consent-gated STT /\nTranscript calls"| Speech
    V4A -.->|"Anonymized product &\nerror telemetry"| Obs
```

---

## 2. C4 Level 2 — Container Diagram

Shows the deployable/runnable containers inside Vietnamese4all and how they communicate.

```mermaid
flowchart TB
    Learner["👤 Learner"]
    Staff["👤 Editor / Reviewer / Admin"]

    subgraph ClientTier["Client Applications (Untrusted Boundary)"]
        WebApp["🌐 Next.js Web Application\n(Next.js App Router + TypeScript)\nStudent Portal + CMS /admin\n[Hosting: Vercel vs Cloudflare — UNDECIDED]"]
        MobileApp["📱 Android Mobile Application\n(React Native + Expo Dev Builds)\nLearn, Audio/Record, Practice\n[expo-secure-store]"]
    end

    subgraph SharedPkg["Build-Time Shared Contracts (Monorepo packages/*)"]
        Shared["📦 Shared Packages\nshared-types, schemas (Zod),\ncontent-engine, api-contracts,\nai-contracts, constants"]
    end

    subgraph SupabaseTier["Supabase Platform (Dedicated Project per Env — ADR-0002)"]
        Auth["🔐 Supabase Auth\nEmail/Password + Google OAuth\nJWT Issuer (Future IVS OIDC)"]
        PostgREST["⚡ Supabase Data API\n(PostgREST)\nRLS-Protected CRUD"]
        EdgeFns["⚙️ Supabase Edge Functions\n(Deno / TypeScript)\nrecord-activity-attempt,\ncomplete-lesson, submit-assessment,\npublish-content, ai-conversation,\nspeech-feedback, delete-user-data"]
        Storage["🗂️ Supabase Storage\nPublic/CDN: audio-lessons, course-media\nPrivate: user-recordings, admin-assets"]
        Postgres[("🗄️ PostgreSQL Database\n10 Business Domains\nSchemas: public, content, learning,\ngamification, ai, admin\nRLS + Transactional RPCs")]
    end

    subgraph ExtProviders["External Providers (Server-Side Only)"]
        LLM["🤖 LLM Provider\n(Gemini / OpenAI)"]
        STT["🎙️ Speech / STT Provider"]
    end

    Learner -->|"HTTPS"| WebApp
    Learner -->|"HTTPS"| MobileApp
    Staff -->|"HTTPS (/admin)"| WebApp

    Shared -.->|"Imported at build time"| WebApp
    Shared -.->|"Imported at build time"| MobileApp
    Shared -.->|"Imported by Edge Functions"| EdgeFns

    WebApp -->|"Auth / JWT"| Auth
    MobileApp -->|"Auth / JWT"| Auth

    WebApp -->|"HTTPS + JWT"| PostgREST
    MobileApp -->|"HTTPS + JWT"| PostgREST

    WebApp -->|"HTTPS + JWT"| EdgeFns
    MobileApp -->|"HTTPS + JWT"| EdgeFns

    WebApp -->|"Upload / Signed URLs"| Storage
    MobileApp -->|"Audio Upload / Signed URLs"| Storage

    PostgREST -->|"SQL + RLS (auth.uid)"| Postgres
    EdgeFns -->|"SQL Transactions / RPC"| Postgres
    EdgeFns -->|"Signed URL / Cleanup"| Storage

    EdgeFns -->|"Provider Adapter\n(Quota + Timeout)"| LLM
    EdgeFns -->|"Provider Adapter\n(Consent-gated)"| STT
```

---

## 3. C4 Level 3 — Edge Functions & AI Adapter Component Diagram

Highlights the internal modular boundary inside Supabase Edge Functions to enforce security and provider independence.

```mermaid
flowchart LR
    Client["Web / Android Client\n(JWT + Idempotency-Key)"]

    subgraph EdgeRuntime["Supabase Edge Functions Runtime"]
        AuthGuard["JWT Verifier &\nRBAC Role Guard"]
        InputVal["Zod Input Validator\n(packages/api-contracts)"]
        Quota["Rate Limiter &\nAI Quota Enforcer"]
        Idem["Idempotency Guard"]

        subgraph DomainHandlers["Domain Handlers"]
            H1["Lesson & Assessment\nHandler"]
            H2["CMS Publish &\nVersioning Handler"]
            H3["AI Tutor & Role-Play\nOrchestrator"]
            H4["Speech / STT\nOrchestrator"]
        end

        subgraph ProviderLayer["Provider Adapter Layer (ADR-0007)"]
            AdapterIface["AIProviderAdapter /\nSpeechProviderAdapter"]
            GeminiAdp["Gemini Adapter"]
            OpenAIAdp["OpenAI Adapter"]
            Normalizer["Response Normalizer\n& Safety Filter"]
        end
    end

    DB[("PostgreSQL")]

    Client --> AuthGuard --> InputVal
    InputVal --> Idem --> H1 --> DB
    InputVal --> H2 --> DB
    InputVal --> Quota --> H3 --> AdapterIface
    InputVal --> Quota --> H4 --> AdapterIface
    AdapterIface --> GeminiAdp --> Normalizer --> DB
    AdapterIface --> OpenAIAdp --> Normalizer --> DB
```
