# AGENTS.md

Tài liệu chỉ dẫn kỹ thuật chuẩn cho các AI coding agent làm việc trong kho mã nguồn **Photo Palette** (`d:\Photo-Palette`). Áp dụng chung cho Antigravity, Codex, Claude Code, Cursor và các công cụ tương đương.

---

## 1. Nhận diện nhanh dự án

- **Sản phẩm:** Photo Palette Season 2 — ứng dụng photobooth & selfbooth Hàn Quốc trực tuyến + REST API (cookie auth) + Admin CMS.
- **Frontend:** React `19.2.4`, TypeScript `~5.8.2`, Vite `6.4.1`, React Router `v7.13.0`, Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` trong `src/index.css`), `lucide-react`, `qrcode`.
- **Backend (`server/`):** Node.js (`>= 20`), Express `4.21.2`, TypeScript `5.7.3` (strict, `NodeNext`), Prisma ORM `6.19.3` (khai báo `^6.4.1`), SQLite (`server/prisma/dev.db`), `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `zod` v4, `helmet`, `express-rate-limit`.
- **Kiểm thử:** Vitest `v3` + React Testing Library (`npm test`) và Supertest (`npm run server:test`).
- **Ngôn ngữ giao diện:** Tiếng Việt (trừ tên frame tiếng Anh, nhãn tag mono ngắn và danh mục `VALENTINE`, `TET HOLIDAY`, `CHRISTMAS`, `BIRTHDAY`, `8/3`, `LOVE`, `GENERAL`).
- **Hệ điều hành dev thường gặp:** Windows PowerShell 5.1 (không dùng `&&`/`||` hoặc cờ POSIX khi chạy lệnh PowerShell).

---

## 2. Bản đồ tài liệu nguồn chân lý

Đọc tài liệu liên quan trước khi thực hiện thay đổi lớn:

- [README.md](README.md) — tổng quan, thiết lập và script.
- [docs/SRS.md](docs/SRS.md) — yêu cầu chức năng/phi chức năng (FR/NFR) và trạng thái hiện tại.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — kiến trúc, sơ đồ luồng dữ liệu, ER database.
- [docs/PROCESS.md](docs/PROCESS.md) — quy trình dev, QA browser, thêm frame/branch.
- [docs/ROADMAP.md](docs/ROADMAP.md) — danh sách lỗi/nợ kỹ thuật P0–P3.
- [docs/HISTORY.md](docs/HISTORY.md) — lịch sử 75 commit và lý do các quyết định trước đó.
- [CONTRIBUTING.md](CONTRIBUTING.md) — chuẩn commit và review PR.

---

## 3. Lệnh chuẩn (verify & dev)

```powershell
# Cài đặt & DB (khi mới clone)
npm ci
npm --prefix server ci
Copy-Item server\.env.example server\.env
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed

# Chạy dev full-stack (:5173 frontend, :5000 backend)
npm run dev:full

# Kiểm tra trước khi bàn giao
npm run lint
npm run build
npm run server:build
npm test
npm run server:test

# Format frontend
npm run format
```

---

## 4. Bản đồ mã nguồn & bất biến quan trọng

| Khu vực | File trọng tâm | Ràng buộc cần giữ |
| :--- | :--- | :--- |
| Routing & Layout | `src/App.tsx`, `src/components/layout/`, `src/index.tsx` | `/share/:id` nằm **ngoài** `UserLayout` để không bị `DisclaimerModal` chặn trên điện thoại. **Bắt buộc** giữ `import "./index.css";` trong `src/index.tsx` để Vite nạp Tailwind v4. |
| Auth & Global State | `src/features/admin/context/AuthContext.tsx`, `AdminContext.tsx` | `AuthProvider` quản lý phiên JWT `httpOnly` cookie qua `/api/auth/*`. `AdminContext` đồng bộ `branches`, `frames`, `concepts`, `campaigns` (chỉ gọi `/api/bookings` khi đã đăng nhập). |
| API Client | `src/services/api.ts` | Mọi request REST đi qua `api.*` với `VITE_API_URL || "/api"` và `credentials: "include"`. |
| Photobooth Engine | `src/features/photobooth/hooks/usePhotoBooth.ts`, `filters.ts`, `utils/imageExport.ts` | Hỗ trợ **5 layout** (`1x4`, `2x2`, `1x1`, `6-cut`, `9-cut`) và **5 filter màu**. Scale export tối thiểu cạnh dài `2400px`. Cho phép thiết lập trước khi bật camera. |
| Dữ liệu Frame | `src/features/photobooth/data/frames.ts`, `server/src/seed.ts` | **45 frame** (40 webp cũ + 5 SVG Season 2). Khi thêm/đổi/xóa frame phải đồng bộ cả 2 file. Không đổi tùy tiện `id` cũ vì `AdminContext` giữ `aliasMap`. |
| Dữ liệu Chi nhánh, Concept & Chiến dịch | `src/data/branches.ts`, `src/data/season2Defaults.ts`, `server/src/seed.ts`, `src/features/admin/data/defaultBookings.ts` | **37 chi nhánh** (ID `1`–`37`, #36/#37 `"Đang cập nhật địa chỉ"`), **23 concept** phòng chụp (`RoomConcept` N–N `Branch`, gồm 5 highlight `@posepalette_vn`), **5 chiến dịch** (`Campaign`). Giữ khớp `branchId` với `branchName`. |
| QR Share Storage | `server/src/services/shareStorage.ts`, `server/src/routes/shares.ts` | Lưu file thật tại `server/uploads/shares/` + bảng SQLite `ShareSession` (TTL 24h, gitignored). |
| Backend Routes | `server/src/app.ts`, `server/src/index.ts`, `server/src/routes/*.ts` | ESM NodeNext — mọi import nội bộ TS **bắt buộc** dùng đuôi `.js`. Export `createApp()` từ `app.ts` cho Supertest. |
| Prisma Schema | `server/prisma/schema.prisma`, `server/src/prisma.ts` | Dự án dùng **Prisma 6** (`new PrismaClient()`), **không** dùng cú pháp Prisma 7/8 adapter/config trừ khi người dùng yêu cầu nâng cấp major. |

---

## 5. Điều hướng Workspace Skills (`.agents/`)

Luôn đọc `SKILL.md` của skill liên quan trước khi thực hiện tác vụ thuộc phạm vi đó:

| Tác vụ | Skill ưu tiên |
| :--- | :--- |
| Audit/làm sạch UI "mùi AI" (glow, blob, emoji, pulse, gradient) | `.agents/skills/unslop/SKILL.md` |
| Thiết kế, critique, audit, polish, harden UI | `.agents/skills/impeccable/SKILL.md` |
| Review a11y, form, focus, responsive, Web Interface Guidelines | `.agents/skills/web-design-guidelines/SKILL.md` |
| Tối ưu hiệu năng React, `useEffect`/`useMemo`, bundle, `localStorage` | `.agents/skills/vercel-react-best-practices/SKILL.md` |
| Refactor component phức tạp, context/compound patterns | `.agents/skills/vercel-composition-patterns/SKILL.md` |
| Xây dựng design tokens / migration khỏi Tailwind Play CDN sang v4 | `.agents/skills/tailwind-design-system/SKILL.md` |
| Middleware, error handling, validation, CORS trên Express | `.agents/skills/nodejs-backend-patterns/SKILL.md` |
| Triển khai auth backend thật (bcrypt/argon2, JWT/session, RBAC) | `.agents/skills/auth-implementation-patterns/SKILL.md` |
| Thiết kế generic/utility types dùng chung frontend–backend | `.agents/skills/typescript-advanced-types/SKILL.md` |
| Tham chiếu Meta Astryx design system / CLI `astryx` (chỉ áp dụng khi dự án dùng `@astryxdesign/*` hoặc khi người dùng yêu cầu) | `.agents/skills/astryx/SKILL.md` |
| Tự động hóa & QA trình duyệt qua CLI `agent-browser` (chỉ chạy sau khi cài `npm i -g agent-browser && agent-browser install`) | `.agents/skills/agent-browser/SKILL.md` |
| Tìm kiếm/chỉnh sửa hàng loạt & chạy check nhanh (Antigravity MCP) | `.agents/plugins/agy-fast/` (xem `rules/AGENTS.md` trong plugin) |

---

## 6. Ranh giới an toàn & điều KHÔNG được làm

- **Không** chạy script từ các skill bên ngoài chưa kiểm duyệt (`skills.sh` đang có cảnh báo supply-chain *"LeaderboardCoup"* 12/2026); chỉ cài từ repository chính thức và đọc qua file trước.
- **Không** áp dụng cú pháp **Prisma 7/8** (`prisma.config.ts`, `@prisma/adapter-pg`, `../generated/client`) vào dự án Prisma 6 này.
- **Không** commit `server/.env`, `server/prisma/dev.db`, `node_modules/`, `dist/`, hoặc dữ liệu ảnh cá nhân của người dùng.
- **Không** tự chạy `npm audit fix --force` hoặc nâng major Prisma khi chưa được yêu cầu và chưa kiểm tra ảnh hưởng.
- **Không** commit `server/.env`, `server/prisma/dev.db`, `server/uploads/`, `node_modules/`, `dist/`, hoặc dữ liệu ảnh cá nhân của người dùng.
- **Không** lưu mật khẩu Admin cứng ở frontend hoặc bỏ middleware `requireAuth` khỏi các route ghi dữ liệu, `GET /api/bookings` và `POST /api/seed`.
- **Không** xóa `import "./index.css";` khỏi `src/index.tsx`.
- **Không** sửa/đổi tên `id` của frame hoặc chi nhánh đang seed nếu chưa cập nhật đồng bộ `aliasMap` và dữ liệu booking.
- **Không** bỏ qua kiểm chứng bằng browser khi thay đổi giao diện/route; ghi rõ nếu môi trường không có camera (vì `usePhotoBooth` sẽ dừng ở trạng thái `permissionDenied`).

---

## 7. Checklist trước khi hoàn tất tác vụ

1. Đọc đúng file nguồn liên quan, giữ thay đổi tối thiểu đúng phạm vi yêu cầu.
2. Kiểm tra đồng bộ giữa frontend (`src/`) và backend seed (`server/src/seed.ts`) nếu đụng đến frame, branch hoặc booking schema.
3. Chạy `npm run lint`, `npm run build`, `npm test` (nếu sửa `src/`) và `npm run server:build`, `npm run server:test` (nếu sửa `server/`).
4. Kiểm tra thủ công/browser đối với route UI bị ảnh hưởng (desktop, laptop ~1015px nếu sửa sidebar/filter, mobile `390px`).
5. Báo cáo trung thực kết quả lệnh chạy, console error còn tồn tại và file đã sửa.
