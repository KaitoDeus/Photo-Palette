# Photo Palette — Season 2

Ứng dụng web **Photobooth & Selfbooth** phong cách Hàn Quốc full-stack theo thẩm mỹ **Editorial Scrapbook Season 2**, kèm Backend REST API bảo mật bằng `httpOnly` cookie, lưu trữ chia sẻ ảnh/video QR bền vững (TTL 24h), quản trị Admin CMS và bộ kiểm thử tự động Vitest + Supertest.

[![React](https://img.shields.io/badge/React-19.2.4-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4.1-646CFF?style=flat-square&logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21.2-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19.3-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Local_DB-003B57?style=flat-square&logo=sqlite)](https://sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

> **Lưu ý:** Đây là dự án cá nhân phục vụ mục đích **học tập và nghiên cứu**, hoạt động phi lợi nhuận. Hệ thống đã triển khai xác thực Admin backend thật (`bcryptjs` + JWT `httpOnly` cookie) và chia sẻ QR lưu đĩa + SQLite (`server/uploads/shares/`).

---

## Tính năng chính (Season 2)

### Trải nghiệm người dùng công khai
- **Landing page (`/`)**: Thiết kế **Editorial Scrapbook** (nền giấy ấm `#FAF8F5`, điểm nhấn Burgundy `#8B1E28`, phụ trợ Winter Frost `#EBF2F7` cho Selfbooth, font `Be Vietnam Pro` + `Dancing Script` + `JetBrains Mono`), tích hợp lớp nền ảnh 3D chuyển động theo cuộn (**Three.js** thuần, chunk lazy, tắt trên mobile `< 768px`). Gồm Hero (đã tối ưu LCP `fetchPriority`), Stats động (`37` chi nhánh, `4` Selfbooth, `23` concept, `45` khung), `Season2Spotlight` kèm ảnh bìa Instagram thật, bảng giá (`70.000 đ` / `100.000 đ` / `150.000 đ` 9-cut), quy trình 3 bước, đánh giá khách hàng và `#photobooth`.
- **Photobooth trực tuyến (`/#photobooth`)**:
  - **Pre-camera setup**: Cho phép chọn layout, khung, bộ lọc màu, đếm ngược và chế độ Video Recap **trước** khi yêu cầu quyền camera WebRTC.
  - **5 layout**: `1x4` (`4:3`), `2x2` (`1:1`), `1x1` (`1:1`), `6-cut` (`3x2`, `4:3`), `9-cut` (`3x3`, `1:1`).
  - **5 bộ lọc màu**: `Gốc`, `Film Warm`, `B&W Classic`, `Cool Winter`, `Vintage Red`.
  - Ghép ảnh Canvas 2D xuất JPEG độ phân giải cao (tự scale cạnh dài tối thiểu `2400px`) và quay Video Recap 30 fps.
- **Chia sẻ qua mã QR (`/share/:id`)**: Lưu file ảnh/video thật tại `server/uploads/shares/` + bảng `ShareSession` trong SQLite (TTL 24 giờ, tự động dọn khi khởi động và mỗi 30 phút), hỗ trợ `VITE_PUBLIC_SHARE_URL` và hướng dẫn lưu riêng cho iOS.
- **Hệ thống Chi nhánh & Concept (`/about`)**: **37 chi nhánh** trên 8 tỉnh/thành (gồm #36 Quận 6 và #37 Cần Thơ ở trạng thái `"Đang cập nhật địa chỉ"`), lọc theo Tỉnh/TP, Quận/Huyện, dịch vụ (`Photobooth`/`Selfbooth`), hạng flagship `Photo Palette+` (#2 Chợ Gạo, #23 Gò Vấp, #24 Tân Phú — kèm chú thích ưu đãi sinh nhật cả tháng), **23 concept phòng chụp** (`?concept=`), nhúng Google Maps kèm nút mở link ngoài trực tiếp.
- **Chiến dịch & Ưu đãi (`/campaigns`)**: 5 chiến dịch Season 2 (`Christmas Frame Collection 2026`, `Photo Sleeve 2026`, giờ mở cửa khuya `24–25/12`, sinh nhật tháng 12 `Chụp 1 Tặng 1`, Grand Opening Selfbooth Cầu Giấy).
- **Kho Frame (`/frames`)**: **45 mẫu khung** (gồm 5 mẫu Season 2 SVG: `Christmas Tree 6-cut`, `Editorial Grid 9-cut`, `Home Alone 4-cut`, `Jolly Xmas 4-cut`, `Selfbooth Retro 1x4`), lọc theo dịch vụ, layout, danh mục (`GENERAL`, `CHRISTMAS`, `VALENTINE`, `TET HOLIDAY`, `BIRTHDAY`, `8/3`, `LOVE`), sắp xếp Mới/Cũ, tìm kiếm và lightbox.
- **Bộ sưu tập (`/gallery`)**, **Liên hệ (`/contact`)**, **Chính sách pháp lý (`/privacy`)** và hộp thoại `DisclaimerModal` minh bạch việc tải tạm 24 giờ khi tạo mã QR.

### Hệ thống quản trị Admin CMS (`/admin/*`)
- Đăng nhập cookie `httpOnly` bảo mật tại `/admin/login` (tài khoản seed được cấu hình trong `server/.env`, không nhúng mật khẩu cứng vào frontend).
- Middleware `requireAuth` bảo vệ toàn bộ route ghi (`branches`, `concepts`, `campaigns`, `frames`, `bookings`), `GET /api/bookings` (PII) và `POST /api/seed`.
- Đầy đủ 7 màn hình: **Dashboard**, **Frames**, **Branches** (có `lat`/`lng`, `tier`, `serviceTypes`, `specialHours`), **Concepts**, **Campaigns**, **Bookings** (hiển thị đúng mã `PAL-XXXX` từ server) và **Settings** (sao lưu JSON `v2.0`).

---

## Khởi chạy nhanh

### Yêu cầu môi trường
- **Node.js** `>= 20`
- **npm** `>= 9`

### Cài đặt & chạy dev

```powershell
# 1. Cài dependencies frontend và backend
npm ci
npm --prefix server ci

# 2. Tạo file môi trường
Copy-Item .env.example .env
Copy-Item server\.env.example server\.env
# Chỉnh JWT_SECRET, ADMIN_SEED_USERNAME, ADMIN_SEED_PASSWORD trong server\.env

# 3. Khởi tạo Prisma Client, đẩy schema vào SQLite và seed dữ liệu Season 2
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed

# 4. Chạy song song frontend (:5173) và backend (:5000)
npm run dev:full
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`
- **Admin CMS:** `http://localhost:5173/admin/login` (dùng tài khoản trong `server/.env`)

---

## Danh sách script

| Lệnh | Phạm vi | Mô tả |
| :--- | :--- | :--- |
| `npm run dev` | Frontend | Chạy Vite dev server (`:5173`) |
| `npm run dev:full` | Full-stack | Chạy song song Vite và Express bằng `concurrently` |
| `npm run build` | Frontend | Build bundle tĩnh + CSS Tailwind v4 vào `dist/` |
| `npm run server:dev` | Backend | Chạy Express bằng `tsx watch src/index.ts` |
| `npm run server:build` | Backend | Biên dịch TypeScript backend vào `server/dist/` |
| `npm run server:seed` | Backend | Seed 37 chi nhánh, 23 concept, 5 chiến dịch, 45 frame, 5 booking, 1 admin bcrypt |
| `npm run lint` | Root | Chạy ESLint trên toàn bộ dự án |
| `npm test` | Frontend | Chạy Vitest + React Testing Library (`src/__tests__/`) |
| `npm run server:test` | Backend | Chạy Vitest + Supertest (`server/src/__tests__/`) |
| `npm run format` | Root | Format mã nguồn frontend bằng Prettier |

---

## API Endpoints chính

| Nhóm | Method | Endpoint | Quyền |
| :--- | :--- | :--- | :--- |
| System | `GET` | `/api/health` | Public |
| System | `GET` | `/api/stats` | Public |
| System | `POST` | `/api/seed` | **Auth** |
| Auth | `POST` | `/api/auth/login`, `/api/auth/logout` | Public (rate-limited) |
| Auth | `GET` | `/api/auth/me` | **Auth** |
| Branches | `GET` | `/api/branches`, `/:id` | Public |
| Branches | `POST` / `PUT` / `DELETE` | `/api/branches`, `/:id` | **Auth** |
| Concepts | `GET` | `/api/concepts` | Public |
| Concepts | `POST` / `PUT` / `DELETE` | `/api/concepts`, `/:id` | **Auth** |
| Campaigns | `GET` | `/api/campaigns` | Public |
| Campaigns | `POST` / `PUT` / `DELETE` | `/api/campaigns`, `/:id` | **Auth** |
| Frames | `GET` | `/api/frames`, `/:id` | Public |
| Frames | `POST` / `PUT` / `DELETE` | `/api/frames`, `/:id` | **Auth** |
| Bookings | `GET` | `/api/bookings/availability` | Public (chỉ trả số chỗ đã đặt, không lộ PII) |
| Bookings | `POST` | `/api/bookings` | Public (Zod + chống trùng slot `409` + giá chuẩn server + webhook tùy chọn) |
| Bookings | `GET` / `PATCH` / `DELETE` | `/api/bookings`, `/:id`, `/:id/status` | **Auth** |
| Share | `POST` | `/api/share` | Public (rate-limited, lưu đĩa + DB, TTL 24h) |
| Share | `GET` | `/api/share/:id`, `/:id/photo`, `/:id/video` | Public |

---

## Tài liệu dự án & hướng dẫn AI

- [DESIGN.md](DESIGN.md) — Hệ thống token thị giác Editorial Scrapbook Season 2
- [docs/SRS.md](docs/SRS.md) — Đặc tả yêu cầu chức năng/phi chức năng
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Kiến trúc hệ thống, luồng dữ liệu & ER diagram
- [docs/HISTORY.md](docs/HISTORY.md) — Lịch sử phát triển & các quyết định kỹ thuật
- [docs/PROCESS.md](docs/PROCESS.md) — Quy trình phát triển, QA và vận hành
- [docs/DEPLOY.md](docs/DEPLOY.md) — Triển khai Docker Compose, PostgreSQL & webhook thông báo
- [docs/AI_SKILLS.md](docs/AI_SKILLS.md) — Danh sách AI skills & plugin cục bộ (tải riêng khi clone)
- [docs/ROADMAP.md](docs/ROADMAP.md) — Danh sách đã hoàn thành và backlog tiếp theo
- [CONTRIBUTING.md](CONTRIBUTING.md) · [AGENTS.md](AGENTS.md) · [GEMINI.md](GEMINI.md)

---

## Giấy phép

Phát hành theo [MIT License](LICENSE) — Copyright (c) 2026 Võ Anh Khải (KaitoDeus).
