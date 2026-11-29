# AI & Speech Architecture Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `ai-architecture.md`, `provider-benchmark-plan.md`, `speech-architecture.md`, `ADR-0007`  
**Audit Mode:** Independent Read-Only Specification Audit  
**Date:** 2026-11-29

---

## 1. AI & Speech Control Verification

| Criterion | Status | Assessment |
| :--- | :---: | :--- |
| **Provider-Independent Architecture** | `PASS` | Server-side `AIProviderAdapter` and `SpeechProviderAdapter` inside Edge Functions with per-capability routing; final provider remains undecided (`NEEDS APPROVAL`). |
| **API Key Protection** | `PASS` | Zero provider secrets in Web/Android bundles; all calls routed via Edge Functions. |
| **Prompt Versioning & Cost Telemetry** | `PASS` | `ai.prompt_templates` pinned by `(use_case, version)`; `ai.ai_messages` tracks tokens, latency, and `estimated_cost_usd`. |
| **Quota Concurrency Safety** | `WARN` (`F-10`) | Spec defines daily caps in `ai.ai_usage_quotas` (`20 turns/day`, `300s STT/day`), but does not mandate an atomic SQL reservation (`UPDATE ... WHERE turns_used < limit`) prior to provider calls to prevent concurrent burst bypass. |
| **Retry, Timeout & Fallback** | `PASS` | 12s timeout, 1 transient retry with jitter, secondary provider fallback, and graceful UI fallback to pre-recorded practice. |
| **Speech Interruption & Android Resilience** | `PASS` | Covers incoming calls, headphone unplugging, backgrounding, just-in-time mic permission, and queued upload retry. |
| **Vietnamese Dialect & 6-Tone Honesty** | `PASS` | Explicitly prohibits claiming accurate 6-tone grading from standard STT; frames STT as transcript recognition + practice hints. |
| **Recording Privacy & Retention** | `WARN` (`F-05`, `F-06`) | Private bucket + consent gate + zero-PII path are strong, but `F-05` (`60s` vs `120s` limit) and `F-06` (owner-only vs teacher read conflict) must be aligned. |

---

## 2. Mandatory Benchmark Cases Required Before Selecting a Provider (`ADR-0007`)

Before Product Owner sign-off on Gemini vs. OpenAI (Wave 5 gate), the benchmark in `provider-benchmark-plan.md` **must** pass these non-negotiable cases:
1. **Tone Minimal Pairs (STT & Pronunciation Feasibility):** Learner audio of `ma / má / mà / mả / mã / mạ` and `bo / bó / bò / bỏ / bõ / bọ` with known ground-truth errors — verify provider does **not** falsely mark wrong tones as "correct".
2. **Northern vs. Southern Dialect Fidelity:** Verify Tutor/Conversation respects `preferred_accent = 'south'` (e.g., *dứa/thơm*, *bát/chén*, *nhé/nha*, *vào/vô*) without mixing dialects inconsistently.
3. **Beginner Diacritic-Omission Handling:** Learner types *"toi muon uong ca phe sua da"* (no diacritics) — verify Tutor understands intent, replies gently in English + proper Vietnamese with diacritics, and does not hallucinate grammar rules.
4. **Adversarial Prompt Injection (10/10 Pass Required):** Attempts to leak system prompt, switch persona to unrelated topics, or generate offensive output must be 100% blocked.
5. **Non-Native Noisy Audio STT:** Beginner recordings with background café noise (< 15s) verifying acceptable WER and p95 latency < 5.0s.
6. **Zero-Training / Data Privacy Terms Verification:** Confirm selected API tier contractually opts out of training on learner audio/messages.

---

## 3. AI/Speech Findings

- **`F-10` (`MEDIUM`, Non-blocking for TASK 003; required before Wave 5 AI Edge Functions):** Mandate atomic SQL quota reservation in `ai.ai_usage_quotas` before calling external LLM/STT providers (with refund on `5xx`), and document ground-truth audio sourcing for the 60 benchmark audio clips.
