# Provider-Independent AI Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS07 — AI & Speech Architecture  
**Related ADR:** `ADR-0007` (`ACCEPTED`; **Final Provider: `NEEDS APPROVAL` pending benchmark**)  
**Date:** 2026-11-29

---

## 1. End-to-End Request Pipeline

Every AI interaction executes strictly server-side inside Supabase Edge Functions (`ai-conversation` / `speech-feedback`):

```text
Client (JWT)
  → Edge Function (JWT Verify → Role Check → Input Sanitization)
  → Quota & Rate-Limit Check (ai.ai_usage_quotas)
  → Prompt Template Loader (ai.prompt_templates @ pinned version + Curriculum Context)
  → Provider Adapter Interface (GeminiAdapter | OpenAIAdapter)
  → Structured Output Zod Validator (@v4a/ai-contracts)
  → Persist Permitted Telemetry (ai.ai_messages: tokens, latency, cost)
  → Normalized Response to Client
```

---

## 2. Provider Adapter Interface Specification

Defined in `supabase/functions/_shared/ai-providers/types.ts` (conceptual contract; no production code in TASK 002):

```typescript
interface AIProviderAdapter {
  readonly providerId: 'gemini' | 'openai';
  generateStructuredTurn(req: {
    model: string;
    systemPrompt: string;
    messages: Array<{ role: 'user' | 'assistant'; content: string }>;
    jsonSchema: Record<string, unknown>;
    maxOutputTokens: number;
    temperature: number;
    timeoutMs: number;
  }): Promise<{
    rawText: string;
    parsedJson: unknown;
    tokensIn: number;
    tokensOut: number;
    latencyMs: number;
  }>;
}
```

- **Per-Capability Routing:** Configuration maps each capability (`tutor`, `conversation`, `role_play`, `stt`, `cms_draft_assist`) independently to a `(providerId, model, fallbackProviderId, fallbackModel)` tuple stored in Edge Function config/secrets. This allows selecting e.g. Gemini for one capability and OpenAI for another if benchmark data justifies it.

---

## 3. Prompt Versioning, Quotas, Cost Controls & Resilience

1. **Prompt Versioning (`ai.prompt_templates`):** Every prompt has an immutable `use_case` + `version` (e.g., `tutor_a1_v1.2`). Every `ai.ai_sessions` row records `prompt_version`, `provider`, and `model` for reproducibility and regression comparison.
2. **Curriculum Grounding & Dialect Awareness:** Prompts inject the learner's current level (`A0`/`A1`/`A2`), preferred accent (`north`/`south`), and approved lesson vocabulary/grammar so AI stays within pedagogical bounds and explicitly notes Northern vs. Southern variants when relevant.
3. **Quotas & Rate Limits (`PROPOSED` Pilot Defaults):**
   - Rate limit: `10 requests / minute / user`.
   - Daily quota: `20 AI turns / day / user` (reset UTC midnight).
   - Token ceiling: `max_input_chars = 600`, `max_output_tokens = 350`, rolling context window capped at last 8 turns.
4. **Cost Controls & Caching:**
   - Cache deterministic grammar/vocabulary explanations by `(lesson_id, term_id, accent, locale)` to avoid repeated LLM calls.
   - Record `estimated_cost_usd` per message in `ai.ai_messages` and monitor daily **cost per active learner**.
5. **Retry, Timeout & Fallback Behavior:**
   - Primary provider timeout: `12 seconds` (1 retry on transient `429`/`5xx` with jittered backoff `500ms`).
   - If primary fails or circuit-breaker opens: automatically route to configured secondary adapter (if enabled) OR return standardized `PROVIDER_UNAVAILABLE` so the UI gracefully falls back to pre-recorded curriculum practice.
6. **Prompt Injection & Safety Guardrails:**
   - Wrap user utterances in explicit delimiter tags; enforce strict JSON schema output; reject off-topic/harmful outputs via provider safety filters + post-check before returning to learner.
