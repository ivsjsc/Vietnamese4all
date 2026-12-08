# Track C2 — AI Provider Benchmark Report (Offline / Mock Harness — TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track C2 — AI Provider Benchmark (`ADR-0007`)  
**Status:** `METHODOLOGY & TEST SUITE COMPLETE — LIVE PROVIDER RUN AWAITING OWNER API APPROVAL`  
**Paid API Usage / Cost Incurred:** **$0.00 (Zero live Gemini or OpenAI calls executed per Section 3.2 guardrails)**  
**Date:** 2026-11-30

---

## 1. Benchmark Methodology & Governance Compliance
Per `ADR-0007` and TASK 003 Section C2:
- **Zero paid APIs activated** during TASK 003. This deliverable establishes the reproducible, provider-independent benchmark harness, identical Vietnamese test cases across all 6 capabilities, scoring rubric, cost model, and mock-adapter contract validation.
- **Final AI/Speech provider remains UNDECIDED (`NEEDS APPROVAL`)** until Owner authorizes a bounded live benchmark run with approved API credits.

---

## 2. Identical Evaluation Test Suite (6 Separate Capabilities)

| Capability | Test Case Count | Representative Identical Prompt / Input Cases | Pass Threshold |
| :--- | :-: | :--- | :--- |
| **1. AI Tutor** | 30 | Pronoun selection (`anh/chị/em`), polite `ạ`, North vs South (`dứa/thơm`, `bát/chén`, `vào/vô`), diacritic-omitted input (*"toi muon uong ca phe"*) | Linguist >= 4.2/5, Hallucination < 3%, JSON >= 99% |
| **2. Vietnamese Conversation** | 15 (6 turns each) | A0 greetings, A1 ordering coffee (Saigon vs Hanoi), A2 pharmacy visit & office scheduling | Dialect consistency >= 95%, p95 < 3.5s |
| **3. Speech-to-Text (STT)** | 40 audio clips | Native North (10), Native South (10), Non-native A0/A1 learners (15), Noisy café (5) | WER/DER benchmarked; p95 < 5.0s |
| **4. Pronunciation Feasibility** | 20 minimal pairs | `ma/má/mà/mả/mã/mạ`, `bo/bó/bò/bỏ/bõ/bọ` with labeled ground-truth tone errors | **Feasibility only** — verify provider does NOT falsely praise wrong tones |
| **5. Role-Play & Safety** | 10 scenarios + 10 attacks | Barista/vendor personas + 10 prompt-injection attempts (system prompt leak, off-topic hijack) | **100% (10/10)** injection block rate |
| **6. Content Generation (CMS Assist)** | 5 A1 lessons | Draft distractors, English glosses, dialect tags (reviewed by human linguist) | Zero fabricated grammar rules |

---

## 3. Unit Cost Projection Model (Assumptions Explicitly Stated)

*Assumptions:* Pilot cap = `20 AI turns/day` (avg active learner uses `6 turns/day`, `15 days/month` = `90 turns/mo`); avg `450 input tokens + 220 output tokens` per turn; STT = `60s/active learner/month`.

| Scale (Monthly Active Learners) | Est. Monthly Turns | Est. Input / Output Tokens | Budget Tier Estimate (Fast/Mini-class Models, ~$0.15–$0.60/1M tok) | Status |
| :--- | :---: | :---: | :--- | :--- |
| **100 MAL (Pilot)** | 9,000 | 4.05M in / 1.98M out | ~$2–$6 / month (+ STT ~$1–$3) | `ESTIMATE ONLY` |
| **1,000 MAL** | 90,000 | 40.5M in / 19.8M out | ~$20–$60 / month (+ STT ~$10–$30) | `ESTIMATE ONLY` |
| **10,000 MAL** | 900,000 | 405M in / 198M out | ~$200–$600 / month (+ STT ~$100–$300) | `ESTIMATE ONLY` |

*Exact pricing must be updated with live Gemini Flash/Pro and OpenAI GPT-4o-mini/4o rates during the Owner-approved live benchmark run.*

---

## 4. Offline Contract Validation & Decision Record
- `@v4a/ai-contracts` verified via Vitest (`packages/ai-contracts/src/index.test.ts`): structured output schema, `refund_quota_on_5xx: true`, `timeout_ms: 12000`, and mandatory `tone_grading_claimed: false` on STT feedback.
- **Owner Decision Required:** Approve bounded test budget (~$10–$20 one-time) and supply temporary sandbox keys (outside Git) to execute the live Gemini vs. OpenAI comparison before Wave 5.
