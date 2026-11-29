# Unknowns, Architectural Risks & Decisions Required — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Trạng thái:** `NEEDS APPROVAL` — Tổng hợp toàn bộ điểm chưa xác nhận (`UNKNOWN`) và rủi ro cần xử lý trước Sprint 1  
**Cập nhật:** 2026-11-29

---

## 1. Bảng tổng hợp các hạng mục UNKNOWN / PARTIAL

| ID | Hạng mục | Trạng thái | Tác động đến dự án | Cần làm rõ / Phê duyệt |
| :--- | :--- | :--- | :--- | :--- |
| **U-01** | GitHub Organization & Repository IVS | `UNKNOWN` | Chặn bước khởi tạo repo & CI/CD (Sprint 1) | Tạo Monorepo mới cho Vietnamese4all (`ADR-0001`) hay tích hợp vào repo giáo dục IVS hiện có? |
| **U-02** | Supabase Organization & Projects hiện có | `UNKNOWN` | Chặn thiết lập DB, Auth, Storage, Staging | IVS đã có Supabase Org chưa? Xác nhận tách riêng Dev/Staging/Prod (`ADR-0002`). |
| **U-03** | Tích hợp Authentication / SSO với IVS | `UNKNOWN` | Ảnh hưởng thiết kế `profiles`, luồng đăng nhập & RLS | Dùng Supabase Auth độc lập hay bắt buộc tích hợp IVS SSO/OIDC (`ADR-0003`)? |
| **U-04** | Workflow Mobile: Expo vs. React Native CLI | `PROPOSED` | Ảnh hưởng cấu trúc `apps/mobile`, audio native, build APK/AAB | Phê duyệt dùng Expo (Dev Builds) hay có lý do dùng Bare RN CLI (`ADR-0004`)? |
| **U-05** | Hosting Next.js Web | `UNKNOWN` | Ảnh hưởng cấu hình build, CI/CD, chi phí vận hành | IVS ưu tiên Vercel, Cloudflare hay Docker/VPS nội bộ (`ADR-0005`)? |
| **U-06** | Domain / Subdomain & DNS | `UNKNOWN` | Ảnh hưởng OAuth redirect URLs, deep links, email auth | Dùng domain riêng (vd: `vietnamese4all.*`) hay subdomain của IVS Academy? |
| **U-07** | CI/CD Pipeline hiện hành của IVS | `UNKNOWN` | Ảnh hưởng tự động hóa test, RLS checks, deploy | IVS đang dùng GitHub Actions hay nền tảng CI/CD khác? |
| **U-08** | Object Storage hiện có | `UNKNOWN` | Ảnh hưởng lưu trữ audio bài học & bản ghi âm người học | Dùng Supabase Storage theo đề xuất hay S3/R2/GCS sẵn có của IVS? |
| **U-09** | Nguồn nội dung học liệu gốc | `PARTIAL` | Ảnh hưởng tốc độ có bài học thật cho Sprint 2–3 | Tài liệu IVS hiện ở định dạng nào (PDF/Word/Excel/Website)? Ai cung cấp? |
| **U-10** | Kho Audio Bắc/Nam & Bản quyền | `UNKNOWN` | Rủi ro pháp lý & chặn bài học nghe/shadowing | Đã có audio giọng Bắc/Nam chưa? Tình trạng bản quyền (`license_type`) thế nào? |
| **U-11** | Người phụ trách thẩm định chuyên môn ngôn ngữ | `UNKNOWN` | Chặn workflow `review → approved → published` | Ai là người/nhóm có thẩm quyền duyệt nội dung tiếng Việt trước khi publish? |
| **U-12** | AI / STT / TTS Provider & Ngân sách | `UNKNOWN` | Ảnh hưởng Sprint 6 & chi phí vận hành miễn phí | IVS đã có tài khoản/credit Gemini, OpenAI hay Speech provider nào chưa? Ngân sách AI/user tối đa là bao nhiêu? |
| **U-13** | Branding & Design System IVS | `PARTIAL` | Ảnh hưởng Workstream UX/UI của Stitch | Đã có logo Vietnamese4all, bảng màu, font chữ chuẩn của IVS Academy chưa? |
| **U-14** | Công cụ Analytics & Chính sách dữ liệu | `UNKNOWN` | Ảnh hưởng theo dõi KPI & tuân thủ quyền riêng tư | IVS dùng công cụ analytics nào? Chính sách lưu giữ/xóa bản ghi âm (`user-recordings` retention) bao nhiêu ngày? |
| **U-15** | Nhóm người học thử nghiệm MVP & Tiêu chí thành công | `UNKNOWN` | Ảnh hưởng phạm vi QA, nội dung tối thiểu để pilot | Đối tượng pilot MVP là ai, quy mô dự kiến và KPI thành công (activation/retention) là gì? |
| **U-16** | Tên công cụ "HungerG" trong yêu cầu gốc | `UNKNOWN` | Blueprint Mục 27 ghi nhận chưa xác định được sản phẩm này | Xác nhận tên chính xác của công cụ/Agent (hoặc bỏ qua nếu không dùng). |

---

## 2. Đăng ký rủi ro kiến trúc & vận hành (Risk Register)

| ID | Rủi ro | Mức độ | Tác động | Biện pháp giảm thiểu bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | **Lộ dữ liệu chéo giữa học viên hoặc rò rỉ bản ghi âm riêng tư** | `CRITICAL` | Mất uy tín, vi phạm quyền riêng tư người học | Bật RLS 100% bảng dữ liệu; `user-recordings` bắt buộc private bucket + signed URL ngắn hạn + không PII trong path; viết automated pgTAP/SQL RLS tests ngay từ Sprint 1. |
| **R-02** | **Gian lận XP, hoàn thành bài học hoặc leo thang đặc quyền (`user_roles`)** | `HIGH` | Sai lệch tiến độ học, mất kiểm soát CMS | Cấm client ghi trực tiếp `user_roles`, `xp_transactions`, `lesson_progress` (khi hoàn thành); xử lý qua Edge Functions + PostgreSQL transactions có kiểm tra JWT và idempotency key. |
| **R-03** | **Lệch schema Activity Engine giữa CMS, Web và Android** | `HIGH` | Crash ứng dụng học viên khi xuất bản bài học mới | Dùng chung `packages/schemas` (Zod + `schema_version`) trong Monorepo; validate cả lúc lưu/publish ở CMS và lúc render; luôn có fallback UI cho version chưa hỗ trợ. |
| **R-04** | **Vượt chi phí AI/Speech trên nền tảng miễn phí** | `HIGH` | Chi phí vận hành không bền vững | Mọi AI call đi qua server-side Provider Adapter với quota theo user/ngày, giới hạn token/thời lượng audio, caching câu hỏi lặp lại và theo dõi cost/active learner; chỉ bật AI sau khi qua benchmark Google AI Studio. |
| **R-05** | **Kỳ vọng sai về đánh giá 6 thanh điệu tiếng Việt** | `MEDIUM` | Người học mất niềm tin nếu hệ thống chấm sai thanh điệu | Không dùng STT thông thường để tuyên bố chấm chính xác 6 thanh điệu trong MVP; ghi rõ UX là "Listen–Record–Compare & Transcript support". |
| **R-06** | **Lỗi ghi âm/phát âm thanh trên đa dạng thiết bị Android thật** | `HIGH` | Trải nghiệm cốt lõi (Speak from Day One) bị gián đoạn | Kiểm thử sớm Audio session, quyền microphone, cuộc gọi đến, tai nghe Bluetooth và retry upload trên nhiều thiết bị Android thật trong Sprint 5. |
| **R-07** | **Thiếu nội dung & audio bản quyền kịp cho MVP** | `HIGH` | Ứng dụng xong kỹ thuật nhưng không đủ bài học để pilot | Khởi động Content Agent và rà soát bản quyền audio Bắc/Nam ngay từ Sprint 0–2, song song với việc xây CMS. |
| **R-08** | **Khác biệt phiên bản môi trường phát triển cục bộ** | `MEDIUM` | Lỗi cài đặt dependencies (`node v24.14.0`, thiếu `supabase` CLI và `adb`) | Chốt phiên bản Node LTS chuẩn (`.nvmrc` / `package.json#engines`), cài đặt Supabase CLI + Android SDK trước khi bước vào Sprint 1 & Sprint 5. |

---

## 3. Bộ câu hỏi cần Product Owner xác nhận trước khi sang Giai đoạn 2 (Sprint 1)

Để mở khóa việc khởi tạo repository, thiết lập Supabase và giao việc cho các Agent chuyên môn, xin Product Owner xác nhận 8 nhóm quyết định sau:

1. **Repository (`ADR-0001`):** Đồng ý tạo 01 Monorepo mới riêng cho Vietnamese4all (`pnpm workspaces`) trong GitHub Organization của IVS, hay cần gộp vào một repository IVS hiện có? (Nếu có repo sẵn, vui lòng cung cấp đường dẫn/quyền truy cập).
2. **Supabase (`ADR-0002`):** Đồng ý tách riêng Supabase project cho Vietnamese4all (Dev/Staging/Production) trong Supabase Org của IVS?
3. **Authentication (`ADR-0003`):** Dùng Supabase Auth độc lập (Email + Google) cho MVP, hay bắt buộc tích hợp SSO/tài khoản hiện có của IVS Academy?
4. **Android Workflow (`ADR-0004`):** Đồng ý sử dụng **Expo (Development Builds)** cho React Native Android, hay team muốn dùng Bare React Native CLI?
5. **Hosting & Domain (`ADR-0005`):** IVS dự kiến host Next.js Web trên nền tảng nào (Vercel / Cloudflare / VPS nội bộ) và sử dụng domain riêng hay subdomain của IVS Academy?
6. **Nội dung & Audio:** Nguồn giáo trình hiện có ở định dạng nào? Đã có audio giọng Bắc/Nam có bản quyền chưa, và ai là người duyệt chuyên môn ngôn ngữ?
7. **AI & Ngân sách:** IVS có ưu tiên nhà cung cấp AI/Speech nào (ví dụ Gemini / OpenAI) và chính sách lưu giữ bản ghi âm người học (retention period) mong muốn là bao nhiêu ngày?
8. **Nhóm Pilot MVP:** Nhóm người học thử nghiệm đầu tiên là ai và phạm vi nội dung tối thiểu cần có cho bản pilot (ví dụ: bao nhiêu bài học A0/A1 trước khi mở rộng đủ 60 bài)?
