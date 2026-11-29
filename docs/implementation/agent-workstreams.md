# Agent Coordination & Workstreams Plan — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Trạng thái:** `PROPOSED` — Kế hoạch điều phối đa Agent (Multi-Agent Operating Model)  
**Cập nhật:** 2026-11-29

---

## 1. Mô hình phân vai & Quyền sở hữu (Ownership Matrix)

> **Lưu ý về công cụ:** Theo Blueprint (Mục 27), mọi Agent chuyên biệt chỉ hoạt động trong phạm vi task được giao và **không được tự ý thay đổi kiến trúc, product scope hoặc triển khai lên Production**. Mọi thay đổi mã nguồn bắt buộc đi qua Git branch/PR có review.

| Agent | Vai trò chính | Phạm vi sở hữu (Ownership) | Ranh giới KHÔNG được làm |
| :--- | :--- | :--- | :--- |
| **Antigravity** | Lead Technical Architect & Project Orchestrator | `docs/architecture/*`, `docs/implementation/*`, ADRs, API/Schema governance, phân task, review xung đột kiến trúc. | Không tự tạo cloud/billing resources, không tự chốt các quyết định `NEEDS APPROVAL` thay Product Owner. |
| **Stitch** | UX/UI Design Agent | Sitemap, 15 user flows, Information Architecture, Wireframes/Hi-fi screens, Design tokens, Component states, Handoff notes. | Không tự quyết định database schema, API contract, RLS hoặc tuyên bố AI chấm phát âm nếu backend chưa hỗ trợ. |
| **Google AI Studio** | AI Research, Prototyping & Evaluation Agent | `docs/ai/*`, AI use-case specs, Prompt library (versioned), Evaluation dataset, Model benchmark report, Cost/latency estimates, Structured output schemas. | Không tự đưa API key vào client, không tự kết nối provider vào Production, không lưu audio người học ngoài chính sách consent. |
| **Qoder** | Senior Software Engineering / Coding Agent | `apps/web/*`, `apps/mobile/*`, `packages/*`, `supabase/migrations/*`, `supabase/functions/*`, unit/component tests theo từng task được duyệt. | Không tự thay đổi product scope, không bypass RLS, không dùng `service_role` ở client, không refactor diện rộng ngoài task, không tự merge/deploy Production. |
| **QA Agent** | Independent QA & Security Review Agent | `docs/quality/*`, `supabase/tests/*`, `apps/web/tests/e2e/*`, `apps/mobile/tests/e2e/*`, Test plans, Security & RLS audit reports, Release blockers. | Không tin mặc định báo cáo của Coding Agent; không tự sửa code sản phẩm (trừ khi được giao riêng); không chạy destructive test trên Production. |
| **Content Agent** | Vietnamese Curriculum & Content Design Agent | `docs/content/*`, cấu trúc giáo trình A0–A2 (12 chủ đề), kịch bản listening/shadowing/role-play, giải thích tiếng Anh, ghi chú Bắc/Nam & văn hóa. | Không tự publish nội dung (bắt buộc qua chuyên gia thẩm định duyệt); không bịa quy tắc ngôn ngữ; không sửa database Production trực tiếp. |
| **DevOps Agent** *(bổ sung theo Blueprint Mục 35)* | Infrastructure & Release Engineering Agent | `.github/workflows/*`, `docs/operations/*`, Environment matrix, Backup/restore plan, Monitoring, Android signing & release pipeline. | Không thay đổi DNS, billing, Production secrets hoặc access control khi chưa có phê duyệt. |

---

## 2. Chi tiết Đầu vào, Đầu ra & Acceptance Criteria theo từng Workstream

### 2.1. Workstream: Architecture & Orchestration — **Antigravity**
- **Phạm vi:** WS-01 (Architecture & Infrastructure), điều phối toàn bộ WS-02 → WS-13.
- **Đầu vào (Inputs):**
  - `Vietnamese4all_Core_System_and_Agent_Prompts.md`
  - Kết quả khảo sát workspace & phản hồi phê duyệt của Product Owner đối với các ADR và danh sách `UNKNOWN`.
- **Đầu ra (Outputs):**
  - Technical Discovery, System Context, Architecture Assessment, ADRs (`docs/architecture/*`).
  - Implementation Roadmap, Agent Workstreams, Unknowns & Risks (`docs/implementation/*`).
  - Task briefs chuẩn hóa (theo Mẫu task Mục 36 Blueprint) cho từng Agent ở các Sprint tiếp theo.
- **Acceptance Criteria:**
  1. Mọi thông tin thiếu được gắn nhãn `UNKNOWN` rõ ràng, không suy diễn hạ tầng IVS.
  2. Không có secret/token nào xuất hiện trong bất kỳ tài liệu nào.
  3. Mọi task giao xuống Agent đều có đủ Scope, Out-of-scope, Dependencies, File ownership và Acceptance Criteria.

---

### 2.2. Workstream: UX/UI Design — **Stitch**
- **Phạm vi:** WS-05 (UX/UI Design cho Web Student Portal, Android App và CMS/Admin).
- **Đầu vào (Inputs):**
  - Product Core & 15 luồng chuẩn (Blueprint Mục 1–5, 16, 17, 31).
  - Bộ nhận diện/branding gốc của IVS Academy (khi được cung cấp).
  - Danh sách Activity types & trạng thái kỹ thuật (loading, empty, error, offline, mic permission, upload retry, Northern/Southern toggle).
- **Đầu ra (Outputs):**
  - Sitemap & Information Architecture (`docs/product/user-flows.md`).
  - Wireframes & High-fidelity screens cho 15 luồng cốt lõi (Mobile-first cho học tập; Desktop-first cho CMS).
  - Design tokens (color, typography, spacing, radius, elevation) và Component inventory kèm interaction states.
  - Handoff notes tách rõ quy cách cho Next.js và React Native.
- **Acceptance Criteria:**
  1. Giao diện English-first rõ ràng cho người chưa biết tiếng Việt; không sao chép UI Duolingo.
  2. Thể hiện đầy đủ trạng thái audio/mic (xin quyền, từ chối quyền, đang ghi âm, nghe lại, đang upload, upload lỗi & retry) và nhãn phân biệt giọng Bắc/Nam.
  3. Đạt chuẩn Accessibility cơ bản (contrast ratio, focus states, readable typography, labels cho screen reader).
  4. Không hiển thị cam kết "chấm điểm 6 thanh điệu chính xác" ở bất kỳ màn hình MVP nào.

---

### 2.3. Workstream: AI Research & Evaluation — **Google AI Studio**
- **Phạm vi:** WS-10 (Nghiên cứu, đánh giá model & prompt engineering cho AI Tutor / Speech).
- **Đầu vào (Inputs):**
  - Curriculum A0–A2 đã được chuẩn hóa bởi Content Agent.
  - Yêu cầu AI & Speech Architecture (Blueprint Mục 18, 30) và ràng buộc ngân sách miễn phí.
- **Đầu ra (Outputs):**
  - `docs/ai/ai-use-cases.md`: Đặc tả chi tiết các use case MVP (giải thích từ/ngữ pháp, hội thoại tình huống, gợi ý câu trả lời, STT feasibility).
  - `docs/ai/prompt-library.md`: Bộ system prompt & templates có phiên bản (`v1.0`, v.v.) và cơ chế chống prompt injection.
  - Evaluation dataset (câu đúng, câu sai, lỗi dấu/chính tả, tiếng lóng, biến thể Bắc/Nam) + `docs/ai/evaluation-report.md` so sánh các model dựa trên benchmark thực tế.
  - Structured output JSON/Zod schemas và bảng ước tính cost/latency trên mỗi active learner (ghi rõ giả định).
- **Acceptance Criteria:**
  1. Báo cáo đánh giá dựa trên test cases thực tế, phân tách rạch ròi độ chính xác transcript (STT) với đánh giá phát âm/thanh điệu.
  2. Có ngưỡng Go/No-Go rõ ràng về chất lượng sư phạm, tỷ lệ hallucination, latency và chi phí/user trước khi cho phép Qoder tích hợp vào Sprint 6.
  3. Đề xuất rõ chính sách quota, cache, token budget và fallback khi provider timeout/lỗi.

---

### 2.4. Workstream: Engineering & Coding — **Qoder**
- **Phạm vi:** WS-02 (DB/Backend), WS-03 (Auth/RBAC), WS-04 (CMS), WS-06 (Web), WS-07 (Android), WS-08 (Learning Engine), WS-09 (Audio/Speaking), WS-10 (AI Adapter integration), WS-11 (Gamification).
- **Đầu vào (Inputs):**
  - Task brief đã duyệt từ Antigravity (kèm file ownership).
  - ADRs đã `CONFIRMED`, ERD & RLS Policy Matrix (`docs/database/*`), API Contracts (`docs/api/*`), UX Handoff từ Stitch, AI Schemas từ Google AI Studio.
- **Đầu ra (Outputs):**
  - Pull Requests nhỏ, độc lập theo từng feature/module trên Git branch.
  - SQL Migrations có kiểm soát phiên bản (`supabase/migrations/*`), Edge Functions (`supabase/functions/*`), Shared packages (`packages/*`), Web (`apps/web/*`) và Android (`apps/mobile/*`).
  - Unit tests & component tests kèm báo cáo kết quả chạy thực tế (`lint`, `typecheck`, `test`, `build`).
- **Acceptance Criteria:**
  1. TypeScript strict pass, không lỗi lint/typecheck; không duplicate business logic giữa Web và Android.
  2. Mọi thay đổi DB đều có migration; mọi bảng đều có RLS; không client-trusted `user_id`, không client-side XP/role mutation, không hardcode secret.
  3. Mọi Activity payload được validate bằng Zod theo `type` và `schema_version`, kèm fallback UI an toàn.
  4. Báo cáo trung thực các lệnh kiểm thử đã chạy và phần chưa kiểm thử được.

---

### 2.5. Workstream: Curriculum & Content — **Content Agent**
- **Phạm vi:** Nội dung học liệu cho WS-04 (CMS) & WS-08 (Learning Engine) — mục tiêu A0, A1, một phần A2 trên 12 chủ đề nền tảng.
- **Đầu vào (Inputs):**
  - Định hướng Curriculum (Blueprint Mục 4, 34).
  - Nguồn giáo trình hiện có của IVS Academy (nếu có) và Content Model / JSON import format của CMS.
- **Đầu ra (Outputs):**
  - `docs/content/curriculum-framework.md`, `docs/content/content-model.md`, `docs/content/audio-guidelines.md`.
  - Gói nội dung bài học cấu trúc chuẩn (JSON/Markdown tương thích CMS) gồm: learning objectives, prerequisites, vocabulary, grammar/patterns, dialogue, listening/shadowing scripts (có ngắt nghỉ), role-play roles, quiz + answer key, giải thích tiếng Anh, ghi chú Bắc/Nam và văn hóa, metadata nguồn & trạng thái `draft`.
- **Acceptance Criteria:**
  1. 100% bài học đáp ứng đầy đủ 10 tiêu chuẩn tối thiểu của Blueprint (Mục 4).
  2. Phân biệt rõ văn phong chuẩn, khẩu ngữ và biến thể Bắc/Nam; không dùng bản dịch máy chưa kiểm duyệt.
  3. Mọi tài nguyên audio đều có khai báo đầy đủ 10 trường metadata bắt buộc và xác minh rõ bản quyền (`license_type`) trước khi chuyển sang trạng thái `review`.
  4. Không tự chuyển trạng thái `published` khi chưa có chuyên gia ngôn ngữ IVS thẩm định.

---

### 2.6. Workstream: Independent QA & Security — **QA Agent**
- **Phạm vi:** WS-12 (Kiểm thử độc lập & Security Audit xuyên suốt Sprint 1–7).
- **Đầu vào (Inputs):**
  - PRs/builds từ Qoder trên môi trường Local/Staging.
  - Acceptance Criteria từ Task brief, RLS Policy Matrix, API Contracts và Release Checklist.
- **Đầu ra (Outputs):**
  - `docs/quality/test-strategy.md`, `docs/quality/release-checklist.md`.
  - Automated RLS SQL tests (`supabase/tests/*`), Playwright Web E2E (`apps/web/tests/e2e/*`), Maestro Android E2E (`apps/mobile/tests/e2e/*`).
  - Báo cáo Pass/Fail độc lập theo từng Acceptance Criteria, danh sách lỗi (reproduction steps, severity, impact, evidence đã lọc sạch secrets) và danh sách Release Blockers.
- **Acceptance Criteria:**
  1. Xác minh độc lập toàn bộ 11 hạng mục kiểm thử bắt buộc (Blueprint Mục 20): Auth/RBAC, RLS cross-user isolation, idempotent XP/completion, private recordings access control, audio recording/interruption/retry, network failure, AI quota/injection, CMS versioning, Web/Android regression.
  2. Không có secret nào lọt vào client bundle, logs hoặc repo.
  3. Ký xác nhận Go/No-Go Release Gate trước khi đề xuất deploy Production.

---

## 3. Quy tắc chống xung đột khi chạy song song nhiều Agent

1. **Khóa File Ownership theo Task:** Không giao 2 Agent cùng sửa chung một file/branch tại cùng thời điểm. Mọi thay đổi ở `packages/schemas` hoặc `supabase/migrations` phải qua Antigravity điều phối thứ tự merge.
2. **Contract-first Handoff:**
   - Stitch bàn giao User Flows & Design Tokens trước khi Qoder code UI.
   - Content Agent chốt Content Model trước khi Qoder hoàn thiện schema CMS.
   - Google AI Studio chốt Structured Output Schema & vượt ngưỡng benchmark trước khi Qoder tích hợp AI Adapter.
3. **Human-in-the-Loop Gates:** Product Owner duyệt ở 4 mốc bắt buộc: (1) Kết thúc Discovery & ADRs, (2) Phê duyệt Thiết kế UX & Content mẫu, (3) Phê duyệt AI Benchmark Go/No-Go, (4) Phê duyệt Production Release.
