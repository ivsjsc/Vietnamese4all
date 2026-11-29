# Architecture Assessment & Target Project Structure — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Giai đoạn:** TASK 001 — Architecture Assessment (TASK 2) & Project Structure Proposal (TASK 3)  
**Trạng thái:** `PROPOSED` — Tất cả các lựa chọn chưa xác nhận đều đánh dấu `PROPOSED` / `NEEDS APPROVAL`  
**Cập nhật:** 2026-11-29

---

## PHẦN A — ĐÁNH GIÁ KIẾN TRÚC (ARCHITECTURE ASSESSMENT)

### 1. Tái sử dụng hạ tầng IVS vs. Xây dựng mới

Do workspace hiện tại (`d:\IVS\Apps\Vietnamese4all`) là thư mục mới hoàn toàn và chưa được cấp quyền truy cập các repository hoặc tài khoản cloud hiện có của IVS Academy, bảng dưới đây phân tách rõ giữa **có thể tái sử dụng tiềm năng** (cần kiểm chứng) và **bắt buộc xây dựng mới**:

| Hạng mục | Đánh giá tái sử dụng từ IVS | Cần xây dựng mới cho Vietnamese4all | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Tổ chức tài khoản (GitHub Org, Supabase Org, Cloud/DNS)** | **Nên tái sử dụng** ở cấp Organization/Billing để đồng bộ quản trị IVS. | Tạo project/môi trường riêng biệt cho Vietnamese4all (Dev/Staging/Prod). | `UNKNOWN` / `NEEDS APPROVAL` |
| **Authentication / Identity** | Có thể tích hợp IVS SSO (OIDC/OAuth2) nếu IVS đã có Identity Provider chuẩn. | Bảng `profiles`, `user_roles`, `user_preferences`, RLS policies riêng cho domain học tiếng Việt. | `UNKNOWN` / `NEEDS APPROVAL` |
| **UI / Design System / Branding** | Có thể tái sử dụng brand tokens gốc của IVS Academy (màu nền tảng, font, logo sub-brand). | Design system chuyên biệt cho English-first language learning (audio player, shadowing, flashcards, mobile-first). | `PARTIAL` |
| **Database Schema & Learning Domain** | Không nên ghép chung bảng với các app khác của IVS để tránh xung đột migration/RLS. | Toàn bộ 10 domains (`content`, `learning`, `gamification`, `ai`, `admin`, v.v.) và Activity Engine. | `CONFIRMED` (xây mới) |
| **Next.js Web (Student Portal + CMS)** | Có thể tham khảo boilerplate/conventions Next.js của IVS nếu có. | Ứng dụng Student Portal + CMS duyệt nội dung (`draft → review → approved → published → archived`). | `CONFIRMED` (xây mới) |
| **React Native Android App** | Có thể tham khảo chuẩn build/signing Android của IVS nếu có. | Ứng dụng học tiếng Việt chuyên biệt (audio playback/recording, interruption handling, secure token storage). | `CONFIRMED` (xây mới) |
| **AI Service Layer (Edge Functions)** | Có thể dùng chung tài khoản billing AI provider của IVS (tách API key/quota theo dự án). | Provider adapters, prompt templates, quota/rate-limit, structured output validation. | `PROPOSED` |
| **Nội dung học liệu & Audio** | Tái sử dụng giáo trình hiện có của IVS Academy (nếu có quyền sử dụng rõ ràng). | Chuẩn hóa vào Content Model (A0–A2, 12 chủ đề), bổ sung metadata audio Bắc/Nam và bản dịch tiếng Anh. | `PARTIAL` / `UNKNOWN` |

---

### 2. Đánh giá các quyết định kiến trúc trọng yếu (Pending Approval)

Mọi mục dưới đây đều có ADR riêng trong thư mục `docs/architecture/decisions/` và **chưa được thực thi** cho đến khi Product Owner phê duyệt:

#### 2.1. Có cần Repository riêng không? (`ADR-0001` — `NEEDS APPROVAL`)
- **Đề xuất (`PROPOSED`):** Tạo **01 Monorepo riêng** cho Vietnamese4all (ví dụ `ivs-academy/vietnamese4all`) sử dụng `pnpm workspaces` + Turborepo (tùy chọn).
- **Lý do:**
  - Chia sẻ trực tiếp TypeScript types, Zod schemas (đặc biệt Activity Engine schemas với `schema_version`), API contracts và constants giữa Next.js Web, React Native Android và Supabase Edge Functions.
  - Quản lý đồng bộ database migrations và app code trong cùng Pull Request, tránh lệch schema giữa Web/Android/Backend.
  - Tách biệt vòng đời release và CI/CD với các sản phẩm khác của IVS.
- **Điều kiện cần xác nhận:** IVS có repo giáo dục hợp nhất nào bắt buộc phải gộp Vietnamese4all vào không?

#### 2.2. Có cần Supabase Project riêng không? (`ADR-0002` — `NEEDS APPROVAL`)
- **Đề xuất (`PROPOSED`):** Tạo **Supabase Project tách biệt hoàn toàn** cho Vietnamese4all, và tách riêng theo môi trường: `dev` (local/cloud), `staging`, `production`.
- **Lý do:**
  - Cô lập tuyệt đối RLS policies, PostgreSQL schemas (`content`, `learning`, `gamification`, `ai`, `admin`), Storage buckets (đặc biệt private `user-recordings`) và Edge Functions secrets.
  - Tránh rủi ro một migration hoặc lỗi cấu hình ở sản phẩm khác làm gián đoạn hoặc lộ dữ liệu học viên Vietnamese4all.
  - Dễ dàng theo dõi chi phí (Database, Storage, Bandwidth) và backup/restore độc lập.

#### 2.3. Authentication riêng hay tích hợp IVS? (`ADR-0003` — `NEEDS APPROVAL`)
- **Đề xuất (`PROPOSED`):**
  - **Phương án A (Ưu tiên cho MVP tốc độ & độc lập):** Dùng **Supabase Auth** (Email/Password + OAuth như Google) làm lớp xác thực chuẩn, kết hợp bảng `profiles` & `user_roles` nội bộ.
  - **Phương án B (Nếu IVS yêu cầu Single Sign-On):** Tích hợp **IVS Identity Provider (OIDC/OAuth2)** làm external provider của Supabase Auth để giữ nguyên cơ chế JWT + RLS gốc của Supabase mà vẫn đăng nhập bằng tài khoản IVS.
- **Cần xác nhận:** IVS hiện có hệ thống Identity/SSO nào đang vận hành không và người học miễn phí bên ngoài có cần đăng ký độc lập không?

#### 2.4. Có nên sử dụng Expo cho React Native không? (`ADR-0004` — `NEEDS APPROVAL`)
- **Đề xuất (`PROPOSED`):** Sử dụng **Expo (Managed Workflow + Development Builds / CNG — Continuous Native Generation)**.
- **So sánh nhanh:**
  - **Expo + Dev Builds:** Tăng tốc khởi tạo, quản lý quyền microphone/audio (`expo-audio` / `expo-av`), secure token storage (`expo-secure-store`), deep links, OTA updates và vẫn có thể thêm native module Android khi cần (nhờ Prebuild/Config Plugins).
  - **Bare React Native CLI:** Phù hợp nếu team đã có sẵn pipeline Android native phức tạp hoặc cần thư viện C++/DSP xử lý âm thanh mức thấp ngay từ MVP (hiện chưa cần vì phân tích thanh điệu chuyên sâu thuộc giai đoạn `FUTURE`).
- **Rủi ro cần lưu ý với Expo:** Cần kiểm thử kỹ audio recording/interruption (cuộc gọi đến, Bluetooth/tai nghe, background) trên thiết bị Android thật ngay trong Sprint 5.

#### 2.5. Hosting phù hợp cho Next.js Web là gì? (`ADR-0005` — `NEEDS APPROVAL`)
- **Các phương án so sánh (`UNKNOWN` hạ tầng IVS hiện có):**
  1. **Vercel:** Tối ưu tốt nhất cho Next.js App Router, preview deployment theo PR, zero-config SSL/CDN. Nhược điểm: chi phí theo bandwidth/team seats khi scale.
  2. **Cloudflare (Pages/Workers via OpenNext):** Chi phí thấp, edge network tốt, phù hợp nếu IVS đã dùng Cloudflare cho DNS/Workers. Nhược điểm: cần kiểm tra tương thích một số tính năng Next.js App Router.
  3. **VPS / Docker (Self-hosted trên hạ tầng IVS):** Kiểm soát chi phí cố định, dùng chung hạ tầng hiện có nếu IVS đã có DevOps vận hành. Nhược điểm: team phải tự quản lý reverse proxy, SSL, zero-downtime deploy và scaling.
- **Cần xác nhận:** IVS hiện đang ưu tiên nền tảng nào và ngân sách vận hành giai đoạn miễn phí ra sao?

---

### 3. Những rủi ro kiến trúc cần xử lý trước khi code

1. **Rủi ro lệch hợp đồng dữ liệu Web ↔ Android ↔ Backend:** Nếu không dùng shared Zod schemas & API contracts từ ngày đầu, Activity Engine (13+ loại hoạt động) sẽ dễ lỗi parse và crash client.
2. **Rủi ro lộ dữ liệu & tự cấp XP (Security/RLS):** Nếu tin `user_id` từ client hoặc cho client ghi thẳng bảng `lesson_progress`/`xp_transactions`, hệ thống sẽ bị gian lận và lộ dữ liệu chéo. Bắt buộc thiết kế RLS + Edge Functions + PostgreSQL RPC ngay từ Sprint 1.
3. **Rủi ro bản quyền & quyền riêng tư âm thanh:** Audio bài học không rõ bản quyền hoặc bản ghi âm người học (`user-recordings`) để public bucket/chứa PII là rủi ro pháp lý nghiêm trọng.
4. **Rủi ro chi phí & kỳ vọng sai lệch về AI/Speech:** STT thông thường không đánh giá được chính xác 6 thanh điệu tiếng Việt; đồng thời nếu không có quota/rate-limit ở Edge Function, chi phí AI cho nền tảng miễn phí sẽ vượt kiểm soát.
5. **Rủi ro Node.js version mismatch:** Máy local đang cài Node `v24.14.0`; một số gói React Native / Expo / Next.js native dependencies có thể ưu tiên Node LTS (v20/v22). Cần chuẩn hóa `.nvmrc` / `engines` khi khởi tạo repo.

---

## PHẦN B — ĐỀ XUẤT CẤU TRÚC REPOSITORY (PROJECT STRUCTURE)

Cấu trúc dưới đây là **đề xuất mục tiêu (`PROPOSED`)** — chưa tạo thư mục code cho đến khi được phê duyệt. Thiết kế tối ưu cho chia sẻ logic giữa Next.js Web, React Native Android và Supabase Edge Functions.

```text
vietnamese4all/
├── .github/
│   └── workflows/                     # CI/CD: lint, typecheck, unit, RLS tests, build (PROPOSED)
├── apps/
│   ├── web/                           # Next.js (App Router) + TypeScript strict
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (public)/          # Landing (/), /about, /courses, /courses/[slug]
│   │   │   │   ├── (auth)/            # Login, Signup, Callback, Reset password
│   │   │   │   ├── (student)/         # /learn, /learn/lesson/[id], /vocabulary, /practice, /tutor, /profile
│   │   │   │   └── admin/             # CMS/Admin: /admin, /admin/content, /admin/media, /admin/review
│   │   │   ├── features/              # Feature-oriented modules (UI + hooks + data adapters)
│   │   │   │   ├── auth/
│   │   │   │   ├── courses/
│   │   │   │   ├── lessons/           # Activity Renderer + fallback cho unsupported schema_version
│   │   │   │   ├── vocabulary/
│   │   │   │   ├── practice/          # Audio player, shadowing, voice recording, role-play
│   │   │   │   ├── progress/
│   │   │   │   ├── gamification/
│   │   │   │   ├── ai-tutor/
│   │   │   │   └── cms/               # Editor, preview, version history, publish workflow
│   │   │   ├── components/            # Shared Web UI primitives (design tokens)
│   │   │   └── lib/                   # Supabase SSR/browser clients, i18n, telemetry
│   │   └── tests/
│   │       └── e2e/                   # Playwright E2E tests
│   │
│   └── mobile/                        # React Native (Android) + TypeScript strict (Expo: PROPOSED)
│       ├── src/
│       │   ├── app/                   # Entry & routing (Expo Router hoặc React Navigation)
│       │   ├── navigation/            # Tabs: Home, Learn, Practice, Progress, Profile + Deep links
│       │   ├── features/              # Feature modules tái sử dụng logic từ packages/*
│       │   │   ├── auth/
│       │   │   ├── courses/
│       │   │   ├── lessons/
│       │   │   ├── practice/          # Native audio capture, playback, interruption handling, upload retry
│       │   │   ├── progress/
│       │   │   ├── gamification/
│       │   │   └── ai-tutor/
│       │   ├── services/              # Secure token storage, audio session manager, Supabase client
│       │   └── components/            # Mobile UI components theo design tokens
│       └── tests/
│           ├── unit/                  # React Native Testing Library
│           └── e2e/                   # Maestro E2E flows
│
├── packages/                          # Shared packages (zero framework lock-in)
│   ├── shared-types/                  # Domain entities, generated Supabase DB types, roles, enums
│   ├── schemas/                       # Zod schemas cho 13+ Activity types (có schema_version) & forms
│   ├── content-engine/                # Pure logic: lesson progression, quiz scoring rules, accent selection
│   ├── api-contracts/                 # Request/Response DTOs, unified Error model, Edge Function clients
│   ├── ai-contracts/                  # Prompt version metadata, AI structured output schemas, quota types
│   ├── constants/                     # Levels (A0-C2), accents (north/south), XP caps, MIME/duration limits
│   ├── utils/                         # Formatting, idempotency key helpers, date/streak helpers
│   └── config/                        # Shared ESLint, Prettier, TypeScript (tsconfig) configs
│
├── supabase/                          # Supabase Backend (Single Source of Truth cho DB & Server Logic)
│   ├── config.toml                    # Local Supabase CLI config
│   ├── migrations/                    # Version-controlled SQL migrations (schemas, tables, RLS, RPCs)
│   ├── seed/                          # Seed data an toàn cho local dev/test (không chứa prod data)
│   ├── functions/                     # Supabase Edge Functions (Deno/TypeScript)
│   │   ├── _shared/                   # Auth JWT verifier, RBAC guard, Zod validator, rate-limiter
│   │   │   └── ai-providers/          # AI & Speech Provider Adapters (LLM/STT/TTS abstraction layer)
│   │   ├── complete-lesson/           # Atomic completion + validation + idempotency
│   │   ├── submit-assessment/         # Server-side quiz grading
│   │   ├── award-xp/                  # Controlled XP ledger & streak update
│   │   ├── ai-conversation/           # Quota-controlled AI Tutor orchestration
│   │   ├── speech-feedback/           # Consent-gated STT/feedback adapter
│   │   ├── delete-user-data/          # Privacy/retention cleanup (DB + private storage)
│   │   └── send-notification/         # Notification dispatcher (Should-have)
│   └── tests/                         # Automated SQL / pgTAP RLS & cross-user isolation tests
│
├── docs/                              # Project Documentation (SSOT)
│   ├── architecture/                  # technical-discovery, system-context, assessment, decisions/ (ADRs)
│   ├── implementation/                # roadmap, agent-workstreams, unknowns-and-risks
│   ├── database/                      # erd, data-dictionary, rls-policy-matrix, migration-policy
│   ├── api/                           # api-contracts, error-model
│   ├── content/                       # content-model, audio-guidelines, cms-workflow
│   ├── ai/                            # ai-use-cases, prompt-library, evaluation-report, provider-adapters
│   ├── product/                       # product-vision, mvp-scope, curriculum-framework, user-flows
│   ├── quality/                       # test-strategy, release-checklist
│   └── operations/                    # incident-response, backup-restore
│
├── package.json                       # Root scripts (lint, typecheck, test, db:test)
├── pnpm-workspace.yaml                # Workspace definition (apps/*, packages/*)
└── turbo.json                         # Task orchestration & caching (PROPOSED)
```

### Nguyên tắc bảo trì & mở rộng của cấu trúc đề xuất
1. **Chia sẻ logic không lặp lại:** Mọi Zod schema của Activity Engine (`packages/schemas`), hợp đồng API (`packages/api-contracts`), kiểu dữ liệu DB (`packages/shared-types`) và logic tính toán thuần (`packages/content-engine`) được dùng chung giữa Web, Android và Edge Functions.
2. **Tách biệt CMS và Student UI mà không tách Backend:** CMS nằm tại `apps/web/src/app/admin/` dùng chung Supabase backend và bảo vệ bằng RBAC + RLS, giúp đội ngũ nội dung preview đúng giao diện bài học thực tế.
3. **AI Service Layer cách ly provider:** Đặt tại `supabase/functions/_shared/ai-providers/` — đảm bảo 100% server-side, không lộ secret ra client, dễ đổi provider (Gemini, OpenAI, v.v.) mà không sửa Web/Android.
4. **Kiểm thử tích hợp ngay trong repo:** Có thư mục test riêng cho RLS SQL (`supabase/tests/`), Unit (`packages/*`), Web E2E (`apps/web/tests/e2e`) và Mobile E2E (`apps/mobile/tests/e2e`).
