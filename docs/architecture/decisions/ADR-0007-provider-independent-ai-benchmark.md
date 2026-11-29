# ADR-0007: Benchmark Gemini and OpenAI; Provider-Independent AI Architecture

- **ADR ID:** ADR-0007
- **Status:** `ACCEPTED` *(Architecture approved; **Final AI/Speech Provider: `NEEDS APPROVAL` pending benchmark evidence**)*
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Vietnamese4all uses AI as a controlled pedagogical assistant (explanations, level-bounded conversation, role-play, STT/transcript support, and CMS drafting assistance), while operating as a free platform. Selecting an LLM/Speech provider based on marketing claims risks poor Vietnamese pedagogical accuracy, hallucinated tone rules, or unsustainable unit costs.

## Decision
1. **Provider-Independent Server-Side Architecture:** All AI and Speech calls are routed exclusively through Supabase Edge Functions using a standardized **Provider Adapter** interface (`supabase/functions/_shared/ai-providers/`). Clients never hold provider keys or call providers directly.
2. **Mandatory Head-to-Head Benchmark:** Evaluate **Google Gemini** and **OpenAI** using identical Vietnamese test cases across six separate capabilities: AI Tutor, Vietnamese Conversation, Speech-to-Text, Pronunciation Feedback feasibility, Role-play, and Content Generation.
3. **Evidence-Gated Provider Selection:** No production AI/Speech provider is finalized until benchmark results (`docs/ai/provider-benchmark-plan.md`) verify quality, latency, safety, and cost per active learner.

## Alternatives Considered
1. **Hardcode a single provider SDK directly in Web/Mobile or Edge Functions:** Rejected due to vendor lock-in, client secret exposure risk, and lack of fallback resilience.

## Consequences
- **Positive:** Ability to swap or mix providers per capability (e.g., one provider for Tutor, another for STT), centralized quota/cost enforcement, and graceful fallback on outages.
- **Trade-offs:** Small upfront abstraction layer in Edge Functions and structured output normalization across providers.

## Security / Privacy Impact
- Zero provider secrets in Web/Android bundles.
- Learner audio is sent to STT providers only on explicit user action with consent and zero PII in payloads.
- Strict prompt-injection guardrails and curriculum grounding.

## Migration / Rollback Impact
- Switching providers only requires updating adapter configuration/secrets in Edge Functions without releasing new Web or Android builds.
