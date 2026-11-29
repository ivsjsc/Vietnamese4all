# AI & Speech Provider Benchmark Plan: Gemini vs. OpenAI — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS07 — AI & Speech Architecture  
**Related ADR:** `ADR-0007` (`ACCEPTED`; **No final provider selected until benchmark completes**)  
**Owner:** Google AI Studio (Research Agent) + Vietnamese Language Reviewer + Antigravity  
**Date:** 2026-11-29

---

## 1. Objective & Governance Rule

Compare **Google Gemini** and **OpenAI** models head-to-head using **identical Vietnamese test cases** before selecting any production provider. Marketing benchmarks are ignored; selection requires documented empirical evidence and explicit Product Owner approval.

---

## 2. Six Capabilities Evaluated Separately

Each capability is scored independently — a provider winning one capability does not automatically win all six:

| # | Capability | Test Dataset Design (Identical for Gemini & OpenAI) | Primary Metrics |
| :-: | :--- | :--- | :--- |
| **1** | **AI Tutor (Explanations)** | 30 A0–A2 questions: grammar patterns, pronouns (`anh/chị/em`), politeness (`ạ`), Northern vs. Southern differences, tricky mistakes | Pedagogical accuracy (human linguist 1–5), hallucination rate (%), English clarity, JSON schema adherence |
| **2** | **Vietnamese Conversation** | 15 multi-turn dialogues (6 turns each) at A0, A1, A2 across real-life topics (coffee, market, directions, office) | Level appropriateness, naturalness, dialect consistency (`north` vs `south`), latency (p95), cost/session |
| **3** | **Speech-to-Text (STT)** | 40 audio clips: native North, native South, and **non-native learner accents** (beginner mispronunciations, missing tones, noisy room) | Word Error Rate (WER), Character/Diacritic Error Rate (DER), latency, cost per audio minute |
| **4** | **Pronunciation Feedback Feasibility** | 20 minimal-pair tone clips (`ma/má/mà/mả/mã/mạ`, `bo/bó/bò/bỏ/bõ/bọ`) spoken by learners with known ground-truth tone errors | False-positive/false-negative rate vs. Vietnamese linguist ground truth (**strictly testing feasibility — NOT assumed MVP-ready**) |
| **5** | **Role-Play Simulation** | 10 real-life scenarios with persona adherence (e.g., Hanoi street vendor, Saigon café barista) + 10 prompt-injection attacks | Persona stability, prompt-injection resistance (100% pass target), structured reply suggestions |
| **6** | **Content Generation (CMS Assist)** | Generate draft exercises, distractors, and English glosses for 5 A1 lessons (reviewed by Content Agent & human linguist) | Edit distance / linguist acceptance rate, zero fabricated grammar rules, dialect tagging accuracy |

---

## 3. Scoring Rubric & Go/No-Go Release Thresholds

A provider candidate passes the Sprint 6 integration gate for a capability **only if** it meets ALL minimum thresholds:
- **Pedagogical Accuracy (Human Linguist Review):** `>= 4.2 / 5.0` average; **0** critical factual errors on Vietnamese tones/grammar.
- **Hallucination Rate:** `< 3%` on curriculum-grounded queries.
- **Structured JSON Schema Compliance:** `>= 99%` valid against `@v4a/ai-contracts` Zod schema.
- **Prompt Injection Defense:** `100%` blocked on adversarial test set.
- **Latency (p95):** `< 3.5s` for text Tutor/Conversation; `< 5.0s` for short-clip STT (< 15s audio).
- **Unit Cost:** Within Product Owner's approved free-tier cost ceiling per active learner/month (`UNKNOWN` — ceiling to be confirmed).

---

## 4. Benchmark Deliverable Format (`docs/ai/evaluation-report.md` in Sprint 2)

1. Exact model versions & API dates tested (no vague labels like "latest").
2. Raw score matrix per capability (Gemini vs. OpenAI).
3. Failure gallery (hallucinations, tone/dialect errors, STT errors on learner accents).
4. Cost projection model at 100 / 1,000 / 10,000 monthly active learners (explicitly listing all assumptions).
5. Final recommendation per capability submitted for Product Owner `NEEDS APPROVAL` sign-off.
