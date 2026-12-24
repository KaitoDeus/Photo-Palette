# Photo Palette

Ứng dụng web photobooth phong cách Hàn Quốc full-stack kèm API backend RESTful, chia sẻ ảnh/video qua mã QR và hệ thống quản trị nội dung (Admin CMS).

[![React](https://img.shields.io/badge/React-19.2.4-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4.1-646CFF?style=flat-square&logo=vite)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-4.21.2-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19.3-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Local_DB-003B57?style=flat-square&logo=sqlite)](https://sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

> **Lưu ý:** Đây là dự án cá nhân phục vụ mục đích **học tập và nghiên cứu**, hoạt động phi lợi nhuận. Không sử dụng bản hiện tại làm hệ thống production trước khi hoàn thiện xác thực backend và lưu trữ bền vững (xem [Lộ trình phát triển](docs/ROADMAP.md)).

---

## Mục lục

- [Tổng quan](#tổng-quan)
- [Tính năng chính](#tính-năng-chính)
- [Kiến trúc hệ thống](#kiến-trúc-hệ-thống)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Khởi chạy nhanh](#khởi-chạy-nhanh)
- [Danh sách script](#danh-sách-script)
- [API Endpoints](#api-endpoints)
- [Tài liệu dự án & hướng dẫn AI](#tài-liệu-dự-án--hướng-dẫn-ai)
- [Hạn chế đã biết](#hạn-chế-đã-biết)
- [Giấy phép](#giấy-phép)

---

## Tổng quan

**Photo Palette** mô phỏng trải nghiệm chụp ảnh photobooth Hàn Quốc ngay trên trình duyệt desktop và mobile: mở camera qua WebRTC, chọn layout/khung ảnh, đếm ngược, quay video recap, ghép ảnh độ phân giải cao bằng Canvas 2D và chia sẻ qua mã QR.

Hệ thống gồm hai phần chạy song song:
- **Frontend SPA** (`src/`): React 19 + TypeScript + Vite 6 + React Router v7 + Tailwind CSS (CDN).
- **Backend API** (`server/`): Node.js + Express 4 + TypeScript + Prisma ORM 6 + SQLite (`server/prisma/dev.db`).

Khi backend không phản hồi, client trong `AdminContext` tự fallback sang dữ liệu mặc định và `localStorage`.

---

## Tính năng chính

### Trải nghiệm người dùng công khai
- **Landing page (`/`)**: Hero slideshow, thống kê động, xem trước Instagram, quy trình 3 bước, bảng giá (`Size Nhỏ 70.000 VND`, `Size Lớn 100.000 VND`), đánh giá khách hàng và khu vực `#photobooth`.
- **Photobooth trực tuyến (`/#photobooth`)**:
  - Camera WebRTC có lật gương (mirror) và xử lý màu cơ bản trên canvas.
  - 3 layout: `1x4` (chụp 4:3 `1600x1200`), `2x2` và `1x1` (chụp 1:1 `1500x1500`).
  - Đếm ngược tùy chọn `3s / 5s / 10s`, 2 chế độ **Auto** và **Chụp tay**.
  - Quay **Video Recap** (30 fps qua `canvas.captureStream` + `MediaRecorder`).
  - Ghép ảnh xuất JPEG độ phân giải cao (tự scale cạnh dài lên tới `2400px`) theo tọa độ `imageSlots`.
  - Đổi khung trực tiếp tại màn hình kết quả mà không cần chụp lại.
- **Chia sẻ qua mã QR (`/share/:id`)**: Tạo phiên chia sẻ qua `POST /api/share` (tự động dọn sau 24h) và sinh mã QR Data URL để điện thoại tải ảnh/video; có hướng dẫn lưu ảnh riêng cho iOS.
- **Kho Frame (`/frames`)**: 40 mẫu khung (20 cặp `1x4` / `2x2`), lọc theo kích thước, danh mục (`GENERAL`, `TET HOLIDAY`, `VALENTINE`, `LOVE`, `8/3`, `BIRTHDAY`), sắp xếp Mới/Cũ, tìm kiếm, xem song song `Khung Gốc` / `Xem trước` và lightbox phím mũi tên/`Esc`.
- **Giới thiệu & Tra cứu chi nhánh (`/about`)**: 35 chi nhánh trên 7 tỉnh/thành (Hà Nội 16, TP.HCM 13, tỉnh khác 6), lọc 2 cấp Tỉnh/TP → Quận/Huyện và nhúng Google Maps theo tọa độ GPS.
- **Bộ sưu tập (`/gallery`)**: 24 ảnh mẫu dạng masonry kèm lightbox.
- **Liên hệ (`/contact`)** & **Chính sách pháp lý (`/privacy`)**: Thông tin tác giả, kênh chính thức và hộp thoại xác nhận miễn trừ bắt buộc (`DisclaimerModal`) ở lần truy cập đầu tiên.

### Hệ thống quản trị Admin CMS (`/admin/*`)
- Đăng nhập tại `/admin/login` (hiện là chế độ demo client-side, xem [Hạn chế đã biết](#hạn-chế-đã-biết)).
- Chỉ báo trạng thái kết nối API (`Full Stack API: Online` / `Chế độ Offline (Local)`).
- **Tổng quan (`/admin/dashboard`)**: KPI số khung (40), chi nhánh (35), lịch đặt, doanh thu ước tính (`CONFIRMED` + `COMPLETED`), biểu đồ phân bổ theo chủ đề, bảng lịch đặt mới nhất và khung nổi bật.
- **Quản lý Khung ảnh (`/admin/frames`)**: CRUD khung, upload overlay Data URL, tinh chỉnh `customMetrics` và xem trước thời gian thực.
- **Quản lý Chi nhánh (`/admin/branches`)**: CRUD chi nhánh, thống kê theo Hà Nội / TP.HCM / tỉnh khác, tìm kiếm và lọc theo thành phố.
- **Quản lý Lịch đặt (`/admin/bookings`)**: Tạo lịch đặt tại quầy (Walk-in), lọc theo trạng thái (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), cập nhật trạng thái và xóa lịch.
- **Cài đặt & Dữ liệu (`/admin/settings`)**: Xuất/nhập sao lưu JSON (`v1.0`) và khôi phục dữ liệu gốc.

---

## Kiến trúc hệ thống

```text
Browser (React 19 SPA :5173)
  ├── Public Routes (/, /about, /gallery, /frames, /contact, /privacy)
  ├── Standalone QR Share (/share/:id)
  └── Admin CMS (/admin/login, /admin/*)
          │
          │  fetch("/api/*")  [Vite proxy in dev]
          ▼
Express 4 REST API (:5000)
  ├── /api/health
  ├── /api/branches   ──┐
  ├── /api/frames     ──┼──► Prisma ORM 6 ──► SQLite (server/prisma/dev.db)
  ├── /api/bookings   ──┤
  ├── /api/stats      ──┤
  ├── /api/seed       ──┘
  └── /api/share      ────► In-memory Map (TTL 24h)
```

Chi tiết sơ đồ tuần tự và ER database xem tại [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Cấu trúc thư mục

```text
Photo-Palette/
├── .agents/                    # Workspace AI skills & agy-fast plugin (v0.4.0)
│   ├── plugins/agy-fast/       # MCP batch tools + SessionStart hook
│   └── skills/                 # 9 skill chuẩn hóa cho UI, React, Backend, Auth, TS
├── docs/                       # Bộ tài liệu kỹ thuật & quản lý dự án
│   ├── ARCHITECTURE.md         # Kiến trúc hệ thống & sơ đồ luồng dữ liệu
│   ├── HISTORY.md              # Lịch sử phát triển theo 75 commit
│   ├── PROCESS.md              # Quy trình phát triển, QA và làm việc với AI
│   ├── ROADMAP.md              # Lộ trình sửa lỗi & nâng cấp theo mức ưu tiên P0-P3
│   └── SRS.md                  # Đặc tả yêu cầu phần mềm (SRS)
├── public/                     # Tài nguyên tĩnh (logo.jpeg, ui.png)
├── server/                     # Backend Express + TypeScript + Prisma
│   ├── prisma/
│   │   ├── schema.prisma       # Models: Branch, Frame, Booking, AdminUser
│   │   └── dev.db              # SQLite local DB (gitignored)
│   ├── src/
│   │   ├── routes/             # branches, frames, bookings, stats, seed, shares
│   │   ├── index.ts            # Khởi tạo Express server & middlewares
│   │   ├── prisma.ts           # PrismaClient singleton
│   │   └── seed.ts             # Seed 35 chi nhánh, 40 frame, 5 booking, 1 admin
│   ├── .env.example            # Mẫu biến môi trường (PORT, DATABASE_URL)
│   └── package.json
├── src/
│   ├── assets/                 # Ảnh hero, instagram, gallery, about, photobooth, 40 frame webp
│   ├── components/             # common/, landing/, layout/
│   ├── data/branches.ts        # Dữ liệu fallback 35 chi nhánh + tọa độ GPS
│   ├── features/
│   │   ├── admin/              # CMS context, guard, layout, types, pages
│   │   └── photobooth/         # Engine hook, constants, frames data, export util, modals, views
│   ├── pages/                  # Home, About, Gallery, FrameLibrary, Contact, Privacy, Share
│   ├── services/api.ts         # Fetch API client typed
│   └── App.tsx                 # Cấu hình React Router
├── AGENTS.md                   # Hướng dẫn chuẩn cho mọi AI coding agent
├── CONTRIBUTING.md             # Quy trình đóng góp & sử dụng AI an toàn
├── GEMINI.md                   # Điểm vào cho Antigravity / Gemini
├── index.html                  # SEO meta & Tailwind CDN config
├── package.json                # Root manifest & full-stack scripts
├── vercel.json                 # SPA rewrite cho deploy Vercel
└── vite.config.ts              # Vite dev server & /api proxy
```

---

## Khởi chạy nhanh

### Yêu cầu môi trường
- **Node.js** `>= 20` (đã xác minh với `v22.14.0`)
- **npm** `>= 9`

### Các bước cài đặt

```bash
# 1. Clone dự án
git clone https://github.com/KaitoDeus/Photo-Palette.git
cd Photo-Palette

# 2. Cài đặt dependencies frontend (root) và backend (server/)
npm ci
npm --prefix server ci

# 3. Tạo file môi trường cho backend (Windows PowerShell)
Copy-Item server\.env.example server\.env
# (macOS/Linux: cp server/.env.example server/.env)

# 4. Khởi tạo Prisma Client, đẩy schema vào SQLite và seed dữ liệu mẫu
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed

# 5. Chạy đồng thời frontend (:5173) và backend (:5000)
npm run dev:full
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`
- **Admin CMS (Demo):** `http://localhost:5173/admin/login` — có sẵn nút đăng nhập 1-click (`admin` / `admin123`)

---

## Danh sách script

| Lệnh | Phạm vi | Mô tả |
| :--- | :--- | :--- |
| `npm run dev` | Frontend | Chạy Vite dev server (`:5173`) |
| `npm run dev:full` | Full-stack | Chạy song song Vite và Express bằng `concurrently` |
| `npm run build` | Frontend | Build bundle tĩnh vào `dist/` |
| `npm run preview` | Frontend | Preview bản build tại local |
| `npm run server:dev` | Backend | Chạy Express bằng `tsx watch src/index.ts` |
| `npm run server:build` | Backend | Biên dịch TypeScript backend vào `server/dist/` |
| `npm run server:seed` | Backend | Chạy seed database (`35` chi nhánh, `40` frame, `5` booking, `1` admin) |
| `npm run lint` | Root | Chạy ESLint trên toàn bộ dự án |
| `npm run format` | Root | Format `src/**/*.{js,jsx,ts,tsx,css,json,md}` bằng Prettier |

---

## API Endpoints

| Nhóm | Method | Endpoint | Ghi chú |
| :--- | :--- | :--- | :--- |
| System | `GET` | `/api/health` | Kiểm tra trạng thái server |
| System | `GET` | `/api/stats` | Thống kê tổng hợp cho Dashboard |
| System | `POST` | `/api/seed` | Chạy lại `seedDatabase()` |
| Branches | `GET` | `/api/branches` | Hỗ trợ `?city=`, `?area=`, `?search=` |
| Branches | `GET` | `/api/branches/:id` | Chi tiết chi nhánh kèm 10 booking mới nhất |
| Branches | `POST` / `PUT` / `DELETE` | `/api/branches`, `/:id` | Thêm / sửa / xóa chi nhánh |
| Frames | `GET` | `/api/frames` | Hỗ trợ `?category=`, `?layout=`, `?search=` |
| Frames | `GET` | `/api/frames/:id` | Chi tiết khung kèm `customMetrics` đã parse |
| Frames | `POST` / `PUT` / `DELETE` | `/api/frames`, `/:id` | Thêm / sửa / xóa khung ảnh |
| Bookings | `GET` | `/api/bookings` | Hỗ trợ `?branchId=`, `?status=`, `?date=`, `?search=` |
| Bookings | `GET` | `/api/bookings/:id` | Chi tiết lịch đặt kèm quan hệ `branch` |
| Bookings | `POST` | `/api/bookings` | Tạo lịch đặt, sinh mã `PAL-XXXX` |
| Bookings | `PATCH` | `/api/bookings/:id/status` | `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED` |
| Bookings | `DELETE` | `/api/bookings/:id` | Xóa lịch đặt |
| Share | `POST` | `/api/share` | Tạo phiên chia sẻ QR (in-memory, TTL 24h) |
| Share | `GET` | `/api/share/:id` | Lấy ảnh/video chia sẻ theo `shareId` |

---

## Tài liệu dự án & hướng dẫn AI

| Tài liệu | Nội dung |
| :--- | :--- |
| [docs/SRS.md](docs/SRS.md) | Đặc tả yêu cầu chức năng/phi chức năng (FR/NFR), hợp đồng dữ liệu và ma trận đối chiếu lỗi |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Sơ đồ kiến trúc, luồng chụp/xuất ảnh/QR, đồng bộ `AdminContext` và ER schema |
| [docs/HISTORY.md](docs/HISTORY.md) | Lịch sử phát triển qua 75 commit (02/2026 – 10/2026) và kiểm toán 12/2026 |
| [docs/PROCESS.md](docs/PROCESS.md) | Quy trình SDLC, QA trên browser, thêm frame/branch, backup và quy trình dùng AI |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Lộ trình ưu tiên P0–P3 từ các phát hiện bảo mật, bug và UI/UX thực tế |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Hướng dẫn đóng góp, chuẩn commit và chính sách AI-assisted PR |
| [AGENTS.md](AGENTS.md) | Chỉ dẫn kỹ thuật chuẩn cho mọi AI coding agent |
| [GEMINI.md](GEMINI.md) | Hướng dẫn riêng cho Antigravity / Gemini |

---

## Hạn chế đã biết

- **Bảo mật:** Xác thực `/admin` hiện chỉ kiểm tra mật khẩu mẫu ở client-side; các route ghi API chưa có middleware auth; `AdminUser.password` lưu plaintext.
- **Lưu trữ chia sẻ QR:** `/api/share` lưu trong RAM (`Map`), mất dữ liệu khi restart server; URL QR dùng `window.location.host` nên cần truy cập qua IP LAN/domain thật khi quét bằng điện thoại; nội dung `/privacy` chưa cập nhật theo tính năng upload tạm thời lên `/api/share`.
- **Dữ liệu & UI nhỏ:** Một số chuỗi vẫn ghi `24 chi nhánh` thay vì `35`; `/gallery` hiển thị `PosePalette`; `noise.svg` từ CDN ngoài trả `HTTP 402`; chưa có test tự động.
- **Deploy tách rời:** `src/services/api.ts` dùng base URL cứng `/api` và `vercel.json` rewrite mọi đường dẫn về `index.html`, nên khi deploy frontend riêng cần cấu hình proxy hoặc biến môi trường URL backend.

Danh sách đầy đủ kèm vị trí file và hướng khắc phục nằm ở [docs/ROADMAP.md](docs/ROADMAP.md).

---

## Giấy phép

Phát hành theo [MIT License](LICENSE) — Copyright (c) 2026 Võ Anh Khải (KaitoDeus).
