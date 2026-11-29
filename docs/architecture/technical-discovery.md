# Technical Discovery Report — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Giai đoạn:** TASK 001 — Project Discovery & Initialization (Sprint 0)  
**Ngày khảo sát:** 2026-11-29  
**Trạng thái tài liệu:** `PROPOSED` — Chờ Product Owner xác nhận các hạng mục `UNKNOWN` và phê duyệt  
**Nguyên tắc:** Không ghi nhận giả định như sự thật; không hiển thị secrets, API keys, tokens hoặc passwords.

---

## 1. Phạm vi khảo sát & Bằng chứng thực tế

- **Workspace được cấp quyền:** `d:\IVS\Apps\Vietnamese4all`
- **Các repository khác thuộc hệ sinh thái IVS:** `UNKNOWN` (không có repository IVS nào khác được gắn vào workspace hiện tại; không có kết nối GitHub/Supabase remote trong phiên làm việc này).
- **Trạng thái thư mục workspace hiện tại (`CONFIRMED`):**
  - Không phải Git repository (`git status` trả về `fatal: not a git repository`).
  - Chỉ tồn tại duy nhất 01 file tài liệu định hướng: `Vietnamese4all_Core_System_and_Agent_Prompts.md` (1,584 dòng, 63,349 bytes).
  - Chưa có mã nguồn, chưa có `package.json`, chưa có thư mục `supabase/`, chưa có cấu hình CI/CD, chưa có file môi trường (`.env*`).

---

## 2. Bảng kiểm kê kỹ thuật (Technical Inventory)

| Hạng mục | Hiện trạng phát hiện | Trạng thái | Ghi chú / Hành động cần thiết |
| :--- | :--- | :--- | :--- |
| **Repository hiện có** | Chưa khởi tạo Git repo trong `d:\IVS\Apps\Vietnamese4all`. Chưa có quyền truy cập GitHub organization của IVS. | `UNKNOWN` | Cần xác nhận dùng repo mới hay mở rộng repo giáo dục IVS hiện có. |
| **Cấu trúc source code** | Trống (greenfield directory — chỉ có 1 file Blueprint). | `CONFIRMED` | Chưa tạo cấu trúc code cho đến khi ADR cấu trúc repo được phê duyệt. |
| **Framework & phiên bản** | Chưa cài đặt. Định hướng đã chọn: Next.js (Web), React Native (Android), TypeScript. | `CONFIRMED` (định hướng) / `UNKNOWN` (phiên bản cụ thể) | Cần chốt phiên bản mục tiêu (ví dụ Next.js 15/16, React 19, RN/Expo SDK) khi khởi tạo. |
| **Package manager** | Chưa cấu hình trong repo. Máy local có sẵn `pnpm 10.28.1`, `npm 11.9.0`, `yarn 1.22.22`. | `PROPOSED` (`pnpm`) | Khuyến nghị `pnpm` workspace cho monorepo; cần xác nhận chuẩn của team IVS. |
| **Dependencies** | Chưa có `package.json` hoặc lockfile. | `CONFIRMED` | Sẽ thiết lập sau khi phê duyệt cấu trúc repo. |
| **Database & Supabase config** | Chưa có thư mục `supabase/` hoặc migration nào trong workspace. Định hướng: Supabase + PostgreSQL. | `UNKNOWN` (hạ tầng IVS) | Cần xác nhận IVS đã có Supabase organization/project nào chưa và chính sách tách Dev/Staging/Prod. |
| **Authentication hiện tại** | Chưa triển khai. Blueprint đề xuất Supabase Auth; cần kiểm tra SSO/Auth chung của IVS. | `UNKNOWN` | Cần xác nhận có yêu cầu dùng chung tài khoản/SSO với hệ sinh thái IVS Academy không. |
| **Storage** | Chưa cấu hình. Blueprint đề xuất Supabase Storage (private bucket cho `user-recordings`, public/controlled cho `audio-lessons`, `course-media`). | `UNKNOWN` | Cần xác nhận dùng Supabase Storage hay object storage hiện có của IVS (như S3/R2/GCS). |
| **API Architecture** | Chưa triển khai. Định hướng: Supabase Data API (RLS) + Edge Functions + PostgreSQL RPC/transactions. | `PROPOSED` | Tuân thủ nguyên tắc không thêm NestJS/Express riêng nếu chưa có lý do đo được. |
| **Hosting & Deployment** | Chưa xác định trong workspace và blueprint. | `UNKNOWN` | Cần xác nhận IVS đang dùng Vercel, Cloudflare, AWS, VPS hay nền tảng khác cho Next.js. |
| **CI/CD** | Chưa có workflow (`.github/workflows/` hoặc tương đương). | `UNKNOWN` | Cần xác nhận nền tảng Git/CI của IVS (GitHub Actions, GitLab CI, v.v.). |
| **Domain & môi trường** | Chưa xác định domain và tách biệt Dev/Staging/Prod. | `UNKNOWN` | Cần xác nhận domain riêng (vd: `vietnamese4all.*`) hay subdomain IVS Academy. |
| **Hệ thống IVS có thể tái sử dụng** | Không quan sát được trong workspace hiện tại. | `UNKNOWN` | Cần danh sách tài nguyên IVS (Auth/SSO, Design System, CMS, Storage, Analytics, Nội dung/Audio gốc). |

---

## 3. Hiện trạng môi trường phát triển cục bộ (Local Dev Workstation)

Kiểm tra chỉ đọc (read-only) trên máy phát triển hiện tại (`Windows / PowerShell`):

| Công cụ | Trạng thái | Phiên bản quan sát | Ghi chú |
| :--- | :--- | :--- | :--- |
| `git` | `INSTALLED` | `2.49.0.windows.1` | Sẵn sàng cho version control |
| `node` | `INSTALLED` | `v24.14.0` | Cần kiểm tra tương thích với Next.js / React Native / Expo khi chốt phiên bản |
| `pnpm` | `INSTALLED` | `10.28.1` | Phù hợp quản lý monorepo |
| `npm` | `INSTALLED` | `11.9.0` | Có sẵn theo Node |
| `yarn` | `INSTALLED` | `1.22.22` | Có sẵn |
| `docker` | `INSTALLED` | `29.8.2` | Cần thiết để chạy Supabase Local Development |
| `java` | `INSTALLED` | `OpenJDK 21.0.10 LTS` | Hỗ trợ build Android Gradle |
| `supabase` CLI | `NOT FOUND` | — | Cần cài đặt trước Sprint 1 để quản lý local DB & migrations |
| `adb` (Android SDK) | `NOT FOUND` | — | Cần Android SDK / Emulator hoặc thiết bị thật trước Sprint 5 |
| `bun` | `NOT FOUND` | — | Không bắt buộc |

---

## 4. Các định hướng đã được xác nhận trong Blueprint (`CONFIRMED`)

Dựa trên `Vietnamese4all_Core_System_and_Agent_Prompts.md`:

- **Sản phẩm:** Nền tảng học tiếng Việt miễn phí cho người nước ngoài, sub-brand thuộc IVS Academy.
- **Ngôn ngữ giao diện:** English-first, thiết kế sẵn sàng mở rộng đa ngôn ngữ (i18n).
- **Phương pháp:** Hybrid (giáo trình chuẩn + thực hành nghe/nói/nhập vai + AI hỗ trợ có kiểm soát).
- **Trọng tâm MVP:** Cấp độ A0, A1 và một phần A2; 12 chủ đề nền tảng (mục tiêu lập kế hoạch ~60 bài học).
- **Biến thể ngôn ngữ:** Phân biệt rõ tiếng Việt miền Bắc (`north`) và miền Nam (`south`) khi có khác biệt phát âm/từ vựng.
- **Công nghệ cốt lõi đã chọn:**
  - Web: Next.js + TypeScript
  - Android: React Native + TypeScript
  - Backend platform: Supabase
  - Database: PostgreSQL
- **Quy tắc bảo mật & dữ liệu bắt buộc:**
  - Không lưu audio binary trong PostgreSQL.
  - Private bucket cho `user-recordings`, không đặt PII trong object path.
  - Không đưa `service_role` key hoặc AI provider secrets vào client.
  - Không cho client tự cấp XP, tự đánh dấu hoàn thành bài học hoặc tự sửa role.
  - Bật và kiểm thử RLS tự động trên mọi bảng dữ liệu người học/nội dung.

---

## 5. Khoảng trống thông tin trọng yếu cần bổ sung từ IVS

Do workspace hiện tại chưa liên kết với các repo hoặc tài khoản cloud của IVS, các thông tin sau đang là `UNKNOWN` và cần được cung cấp trước khi chuyển sang giai đoạn khởi tạo code (xem chi tiết tại `docs/implementation/unknowns-and-risks.md`):

1. Quyền truy cập hoặc danh sách các repository hiện có của IVS Academy.
2. Thông tin các Supabase project, Hosting, Domain, CI/CD hiện hành của IVS (không gửi secrets).
3. Yêu cầu tích hợp tài khoản/SSO với hệ thống IVS hiện tại.
4. Nguồn nội dung học liệu gốc (PDF/Word/Excel/CMS cũ) và kho audio Bắc/Nam kèm tình trạng bản quyền.
5. Quyết định chính thức cho các ADR đề xuất (Monorepo, Supabase isolation, Auth, Expo, Hosting).
