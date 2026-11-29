# System Context — Vietnamese4all

**Dự án:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Trạng thái:** `PROPOSED` — Sơ đồ ngữ cảnh logic (chưa phải sơ đồ triển khai hạ tầng Production)  
**Cập nhật:** 2026-11-29

---

## 1. Mục tiêu hệ thống

Vietnamese4all là hệ thống học tiếng Việt trực tuyến đa nền tảng (Web + Android) thuộc hệ sinh thái IVS Academy, phục vụ người nước ngoài học tiếng Việt theo phương pháp thực hành (nghe, shadowing, ghi âm, đối thoại nhập vai, quiz) có sự hỗ trợ có kiểm soát của AI và hệ thống CMS biên soạn/kiểm duyệt nội dung chuẩn hóa.

---

## 2. Các nhóm tác nhân (Actors)

| Tác nhân | Vai trò (`user_roles`) | Kênh tương tác chính | Phạm vi nghiệp vụ |
| :--- | :--- | :--- | :--- |
| **Learner / Student** | `student` | Next.js Web, React Native Android | Học bài (published), luyện nghe/nói/ghi âm, làm quiz, xem tiến độ/XP/streak, tương tác AI Tutor (nếu bật). |
| **Teacher** | `teacher` | Next.js Web (Student/Teacher Portal) | Xem tiến độ học viên/lớp được phân công; phản hồi học tập (theo phạm vi được cấp). |
| **Content Editor** | `content_editor` | Next.js CMS (`/admin`) | Biên soạn khóa học, bài học, từ vựng, hội thoại, upload audio có bản quyền, gửi duyệt (`draft → review`). |
| **Reviewer / Admin** | `admin` | Next.js CMS (`/admin`) | Thẩm định chuyên môn ngôn ngữ, duyệt/xuất bản/rollback phiên bản nội dung (`review → approved → published`), quản trị vận hành. |
| **Super Admin** | `super_admin` | Next.js CMS (`/admin`) | Quản trị hệ thống, phân quyền vai trò đặc biệt, kiểm toán (`audit_logs`). |

---

## 3. Sơ đồ ngữ cảnh hệ thống (Logical System Context)

```mermaid
flowchart TB
    subgraph Users["Người dùng & Đội ngũ vận hành"]
        Student["Learner (Student)"]
        Teacher["Teacher"]
        Editor["Content Editor / Admin"]
    end

    subgraph Clients["Ứng dụng Client (UI & Audio Capture)"]
        Web["Next.js Web App\n(Student Portal + CMS/Admin)\n[CONFIRMED]"]
        Android["React Native Android App\n(Student Learning Experience)\n[CONFIRMED | Expo: PROPOSED]"]
    end

    subgraph Backend["Nền tảng Backend Trung tâm (Supabase) [CONFIRMED]"]
        Auth["Supabase Auth / JWT\n(hoặc IVS SSO Integration)\n[PROPOSED / UNKNOWN]"]
        DataAPI["Supabase Data API\n(PostgREST + RLS)\n[PROPOSED]"]
        EdgeFn["Supabase Edge Functions\n(Business Logic, XP, Assessment,\nAI Orchestration, Quota)\n[PROPOSED]"]
        Storage["Supabase Storage\n(audio-lessons, course-media,\nprivate user-recordings)\n[PROPOSED]"]
        PG[("PostgreSQL\nSchemas: public, content,\nlearning, gamification, ai, admin\n[CONFIRMED]")]
    end

    subgraph External["Hệ thống ngoài & Hệ sinh thái IVS"]
        IVS["IVS Academy Ecosystem\n(Identity/SSO, Content, Branding)\n[UNKNOWN]"]
        LLM["AI LLM Provider\n(qua Server-side Adapter)\n[UNKNOWN]"]
        Speech["Speech Provider (STT/TTS)\n(qua Server-side Adapter)\n[UNKNOWN]"]
        Obs["Analytics / Monitoring / Push\n[UNKNOWN]"]
    end

    Student --> Web
    Student --> Android
    Teacher --> Web
    Editor --> Web

    Web --> Auth
    Web --> DataAPI
    Web --> EdgeFn
    Web --> Storage

    Android --> Auth
    Android --> DataAPI
    Android --> EdgeFn
    Android --> Storage

    DataAPI --> PG
    EdgeFn --> PG
    EdgeFn --> Storage
    Auth -.->|"Tích hợp nếu được xác nhận"| IVS

    EdgeFn -->|"Server-side only\n(No client secrets)"| LLM
    EdgeFn -->|"Server-side only\n(Consent-gated)"| Speech
    Web -.-> Obs
    Android -.-> Obs
    EdgeFn -.-> Obs
```

---

## 4. Ranh giới tin cậy & Nguyên tắc luồng dữ liệu (Trust Boundaries)

1. **Client Boundary (Untrusted):**
   - Web và Android KHÔNG chứa `service_role` key, API keys của AI/Speech providers hay logic tự tính XP/phân quyền.
   - Client chỉ giao tiếp bằng anon/publishable key kèm JWT của người dùng đã xác thực.
   - Token trên Android phải lưu ở secure storage (Keystore / SecureStore), tuyệt đối không lưu plaintext trong `AsyncStorage`.
2. **Backend & Data Boundary (Trusted):**
   - **Supabase Data API + RLS:** Chỉ phục vụ CRUD an toàn được bảo vệ bởi Row Level Security; nội dung `draft`/`review` bị chặn hoàn toàn với `student`.
   - **Edge Functions:** Xác thực JWT, trích xuất `user_id` từ token (không tin `user_id` từ payload client), kiểm tra idempotency, rate limit, quota AI và gọi provider bên ngoài.
   - **PostgreSQL Functions/Transactions:** Thực thi cập nhật nguyên tử cho `complete-lesson`, `submit-assessment`, `award-xp`, `streaks`.
3. **Storage & Privacy Boundary:**
   - Audio bài học (`audio-lessons`) và media khóa học (`course-media`) tách biệt hoàn toàn với bản ghi âm người học (`user-recordings`).
   - `user-recordings` bắt buộc là **private bucket**, truy cập qua signed URL ngắn hạn, không chứa PII trong đường dẫn file, có chính sách retention và cơ chế xóa dữ liệu theo yêu cầu (`delete-user-data`).
4. **AI & Speech Boundary:**
   - Mọi lệnh gọi LLM/STT/TTS đi qua lớp Provider Adapter trong Edge Functions để dễ thay đổi nhà cung cấp và kiểm soát chi phí.
   - Audio người dùng chỉ gửi sang Speech provider khi có thao tác chủ động và consent rõ ràng.

---

## 5. Ranh giới với hệ sinh thái IVS Academy (`UNKNOWN`)

Các điểm tích hợp tiềm năng với IVS Academy cần được làm rõ trong bước phê duyệt Discovery:
- **Identity / SSO:** Dùng chung tài khoản IVS hay tách riêng tài khoản Vietnamese4all?
- **Domain & Branding:** Subdomain của IVS Academy hay domain độc lập?
- **Content Assets:** Nhập liệu từ kho tài liệu/CMS sẵn có của IVS hay biên soạn mới trực tiếp trên CMS Vietnamese4all?
- **Infrastructure:** Dùng chung tài khoản/organization Supabase, GitHub, Hosting của IVS nhưng tách biệt project/môi trường.
