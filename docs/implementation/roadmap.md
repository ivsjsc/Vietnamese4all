# Implementation Roadmap — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Trạng thái:** `PROPOSED` — Không cam kết thời lượng calendar cố định cho đến khi xác nhận quy mô team, nguồn nội dung và phê duyệt hạ tầng  
**Cập nhật:** 2026-11-29

---

## 1. Phân rã 13 Workstreams & Phụ thuộc (Dependencies)

| ID | Workstream | Mục tiêu cốt lõi | Phụ thuộc trực tiếp (Upstream Dependencies) | Giai đoạn triển khai |
| :--- | :--- | :--- | :--- | :--- |
| **WS-01** | **Architecture & Infrastructure** | Chốt ADR (repo, Supabase, hosting, Expo, Auth), khởi tạo monorepo, môi trường Dev/Staging, CI cơ bản. | Phê duyệt Discovery & ADRs từ Product Owner | Sprint 0 → Sprint 1 |
| **WS-02** | **Database & Backend** | Thiết kế ERD, PostgreSQL schemas (`public`, `content`, `learning`, `gamification`, `ai`, `admin`), migrations, RLS, Storage buckets, Edge Functions chuẩn. | WS-01 | Sprint 1 → Sprint 4 |
| **WS-03** | **Authentication & Authorization** | Supabase Auth (hoặc IVS SSO), `profiles`, `user_roles`, `user_preferences`, RBAC guards, automated RLS cross-user tests. | WS-01, WS-02 | Sprint 1 |
| **WS-04** | **CMS & Content Management** | Giao diện `/admin`, quản lý Level/Course/Unit/Lesson/Activity, upload audio kèm metadata bản quyền Bắc/Nam, workflow duyệt (`draft → review → approved → published → archived`), versioning & audit logs. | WS-02, WS-03, WS-05 (CMS wireframes) | Sprint 2 |
| **WS-05** | **UX/UI Design** | Sitemap, user flows (15 luồng), English-first design system, design tokens, wireframes/hi-fi screens cho Web, Mobile & CMS, trạng thái mic/recording/error. | Blueprint & Branding IVS | Sprint 0 → Sprint 2 |
| **WS-06** | **Web Application** | Next.js App Router Student Portal (Landing, Auth, Placement, Dashboard, Course/Unit/Lesson, Vocabulary, Progress, Profile). | WS-02, WS-03, WS-04, WS-05, WS-08 | Sprint 3 |
| **WS-07** | **Android Application** | React Native Android app (Home, Learn, Practice, Progress, Profile), secure token storage, deep links, native audio playback/recording, interruption handling, upload retry. | WS-02, WS-03, WS-05, WS-08, WS-09 | Sprint 5 |
| **WS-08** | **Learning Engine** | Shared Zod schemas cho 13+ Activity types (có `schema_version`), `packages/content-engine`, Activity Renderer + fallback, server-side `submit-assessment` & idempotent `complete-lesson`. | WS-02, WS-04 | Sprint 2 → Sprint 3 |
| **WS-09** | **Audio & Speaking** | Audio playback (tốc độ phát, chuyển giọng Bắc/Nam), Shadowing, Listen–Record–Compare, Voice Recording (private bucket + signed URL + giới hạn MIME/thời lượng), Role-play & Voice Acting cơ bản. | WS-02, WS-04, WS-08 | Sprint 4 (Web) → Sprint 5 (Android) |
| **WS-10** | **AI Tutor** | AI Research & benchmark (Google AI Studio), prompt library có version, server-side Provider Adapter trong Edge Functions, `ai-conversation` theo cấp độ A0–A2, quota/rate-limit/cost controls, consent-gated STT. | WS-02, WS-03, WS-04 (curriculum đã duyệt) | Benchmark từ Sprint 2; Tích hợp Sprint 6 |
| **WS-11** | **Gamification** | Server-side `award-xp` (idempotent), `xp_transactions`, `streaks`, `badges` & `user_badges` mức cơ bản, hiển thị động lực không gây nhiễu. | WS-02, WS-08 | Sprint 6 |
| **WS-12** | **QA & Security** | Kiểm thử độc lập: Auth/RBAC, RLS cross-user isolation, chống gian lận XP/role, private recording security, E2E Web (Playwright), E2E Android (Maestro) trên thiết bị thật, AI prompt injection & regression. | Chạy song song từng Sprint; Gate tổng ở Sprint 7 | Liên tục (Sprint 1–7) |
| **WS-13** | **Deployment & Operations** | Staging & Production environments, CI/CD pipeline hoàn chỉnh, secrets management, backup/restore policy, monitoring/analytics, Android signing/distribution, release checklist. | WS-01, ADR-0002, ADR-0005, WS-12 | Staging từ Sprint 1; Prod ở Sprint 7 |

---

## 2. Sơ đồ thứ tự thực hiện & Critical Path

```mermaid
flowchart LR
    S0["Sprint 0\nDiscovery, ADRs,\nUX Sitemap & Curriculum Spec"]
    S1["Sprint 1\nMonorepo, DB Foundation,\nAuth, RBAC, RLS, Staging"]
    S2["Sprint 2\nCMS, Content Workflow,\nActivity Schemas, AI Benchmark"]
    S3["Sprint 3\nWeb Student Portal MVP\n& Learning Engine"]
    S4["Sprint 4\nAudio, Shadowing,\nVoice Recording & Role-play"]
    S5["Sprint 5\nReact Native Android MVP\n& Native Audio Testing"]
    S6["Sprint 6\nGamification, AI Tutor Basic\n& Analytics"]
    S7["Sprint 7\nQA/Security Audit,\nPerformance & Production Launch"]

    S0 -->|"Product Owner Approval Gate"| S1
    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> S5
    S4 --> S6
    S5 --> S7
    S6 --> S7
```

---

## 3. Kế hoạch chi tiết theo từng Giai đoạn (Sprint 0 → Sprint 7)

### Sprint 0 — Discovery, Architecture & Initialization *(Đang thực hiện — Giai đoạn hiện tại)*
- **Workstreams:** WS-01, WS-05 (khởi động), Content Prep.
- **Đầu ra bắt buộc:**
  - Technical Discovery Report, System Context, Architecture Assessment.
  - Bộ 5 ADR (`ADR-0001` → `ADR-0005`) ở trạng thái chờ duyệt.
  - Implementation Roadmap, Agent Workstreams, Unknowns & Risks.
- **Exit Gate:** Product Owner xem xét báo cáo Discovery và phê duyệt các quyết định hạ tầng trước khi khởi tạo code/cloud resources.

### Sprint 1 — Foundation: Monorepo, Database, Auth & RLS
- **Workstreams:** WS-01, WS-02, WS-03, WS-12 (RLS tests), WS-13 (Staging setup).
- **Đầu ra bắt buộc:**
  - Khởi tạo Git monorepo theo `ADR-0001`, CI cơ bản (lint, typecheck, unit test).
  - Thiết kế & phê duyệt ERD, Data Dictionary, RLS Policy Matrix (`docs/database/*`).
  - Migration nền tảng: `profiles`, `user_roles`, `user_preferences`, `audit_logs`.
  - Supabase Auth (hoặc IVS SSO theo `ADR-0003`) hoạt động end-to-end.
  - Bộ test SQL/pgTAP xác minh cross-user isolation và chặn tự sửa role.

### Sprint 2 — CMS, Content Model & Activity Schemas
- **Workstreams:** WS-02, WS-04, WS-05 (hi-fi design), WS-08 (schemas), WS-10 (AI benchmark bắt đầu song song).
- **Đầu ra bắt buộc:**
  - Migration cho Curriculum & Content domains (`levels`, `courses`, `units`, `lessons`, `lesson_activities`, `vocabulary`, `dialogues`, `audio_assets`, `content_versions`).
  - Shared `packages/schemas` (Zod validation + `schema_version`) cho các Activity types MVP.
  - Next.js CMS `/admin` với workflow `draft → review → approved → published → archived`, upload audio có metadata Bắc/Nam và quyền sử dụng.
  - Nhập thử tối thiểu 1–2 bài học mẫu A0 đã được chuyên môn duyệt để mở khóa Sprint 3.

### Sprint 3 — Web Student Learning Experience (Core MVP)
- **Workstreams:** WS-06, WS-08, WS-12.
- **Đầu ra bắt buộc:**
  - Public routes (`/`, `/about`, `/courses`, `/courses/[slug]`).
  - Onboarding / Placement, Student Dashboard (`/learn`), Lesson Player (`/learn/lesson/[id]`), Vocabulary, Profile/Preferences (chọn giọng Bắc/Nam ưu tiên).
  - Activity Renderer hỗ trợ `vocabulary`, `flashcard`, `listening`, `multiple_choice`, `fill_blank`, `matching`, `culture` + fallback an toàn khi gặp `schema_version` chưa hỗ trợ.
  - Edge Functions `submit-assessment` và `complete-lesson` (idempotent, server-side validation).

### Sprint 4 — Audio, Shadowing, Recording & Role-play
- **Workstreams:** WS-09, WS-02 (Storage policies), WS-06, WS-12.
- **Đầu ra bắt buộc:**
  - Private bucket `user-recordings` với RLS storage policy, signed URL ngắn hạn, giới hạn dung lượng/thời lượng/MIME, không PII trong path.
  - Luồng Shadowing, Listen–Record–Compare, Voice Recording & Playback trên Web (có xử lý quyền mic, retry upload, lỗi mạng).
  - Role-play và Voice Acting / Dialogue Dubbing mức MVP cơ bản (ví dụ bài "Ordering Coffee").
  - Edge Function `delete-user-data` cho chính sách retention/xóa bản ghi.

### Sprint 5 — React Native Android MVP
- **Workstreams:** WS-07, WS-09 (Mobile audio), WS-12 (Maestro + Real device testing).
- **Đầu ra bắt buộc:**
  - Ứng dụng Android (`apps/mobile`) tái sử dụng `packages/*` và dùng chung Supabase Backend.
  - Điều hướng 5 tab: Home, Learn, Practice, Progress, Profile + Deep links.
  - Lưu token an toàn (Keystore/SecureStore), xử lý audio interruption (cuộc gọi, tai nghe, app background), retry upload khi mạng chập chờn.
  - Kiểm thử trên nhiều thiết bị Android thật và phiên bản OS khác nhau.

### Sprint 6 — Gamification, AI Tutor Basic & Analytics
- **Workstreams:** WS-11, WS-10 (chỉ tích hợp nếu vượt qua benchmark chất lượng/chi phí), WS-13 (Analytics/Telemetry).
- **Đầu ra bắt buộc:**
  - Server-side `award-xp`, `streaks`, `badges` cơ bản (chống gian lận, idempotent).
  - Nếu đạt gate đánh giá từ Google AI Studio: tích hợp `ai-conversation` qua Provider Adapter trong Edge Function với quota, token budget, rate limit, fallback khi provider lỗi và chống prompt injection.
  - Theo dõi chỉ số sản phẩm cốt lõi (Activation, Engagement, Speaking, AI Cost, Reliability) tuân thủ chính sách dữ liệu.

### Sprint 7 — QA Hardening, Security Audit & Launch Readiness
- **Workstreams:** WS-12, WS-13, toàn bộ các team sửa Release Blockers.
- **Đầu ra bắt buộc:**
  - Independent QA & Security Sign-off (không còn lỗi Critical/High về RLS, lộ secret, mất dữ liệu, sai điểm/tiến độ).
  - Load/latency check cho audio và API, backup/restore drill trên Staging.
  - Release Candidate cho Web & Android (APK/AAB ký chuẩn) + Release Checklist hoàn tất.
  - Phê duyệt Go-Live của Product Owner trước khi deploy Production.

---

## 4. Nguyên tắc kiểm soát tiến độ (DoR & DoD)
Mọi task trong các Sprint 1–7 bắt buộc tuân thủ **Definition of Ready (Mục 23)** và **Definition of Done (Mục 24)** của Blueprint:
- Không bắt đầu code task khi chưa rõ acceptance criteria, quyền truy cập/RLS hoặc còn unknown kiến trúc chưa chốt.
- Không đánh dấu hoàn thành nếu chưa chạy lint, typecheck, unit/RLS/E2E tests liên quan và chưa có bằng chứng kiểm thử thực tế.
