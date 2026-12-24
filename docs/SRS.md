# Đặc tả yêu cầu phần mềm (SRS) — Photo Palette Season 2

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Tên dự án** | Photo Palette Season 2 (Full-Stack Photobooth, Selfbooth & Admin CMS) |
| **Phiên bản tài liệu** | `2.0.0` |
| **Mốc đối chiếu mã nguồn** | Photo Palette Season 2 — verified via Vitest/Supertest + Live Browser QA (`2026-12-24`) |
| **Tác giả gốc** | Võ Anh Khải (KaitoDeus) |
| **Mục đích** | Dự án học tập/nghiên cứu phi lợi nhuận |

---

## 1. Phạm vi & thuật ngữ

Hệ thống **Photo Palette Season 2** bao gồm website công khai (`/` và các route thông tin/tra cứu), **Photobooth Engine** chạy trình duyệt (`/#photobooth`), trang chia sẻ QR độc lập (`/share/:id`), **Admin CMS** (`/admin/*`) và **Backend REST API** (`server/`).

- **Layout:** `STRIP_1X4` (`1x4`), `PORTRAIT_2X2` (`2x2`), `PORTRAIT_1X1` (`1x1`), `GRID_3X2` (`6-cut`, 3×2), `GRID_3X3` (`9-cut`, 3×3).
- **Filter Preset:** `original` (`Gốc`), `film-warm` (`Film Warm`), `bw-classic` (`B&W Classic`), `cool-winter` (`Cool Winter`), `vintage-red` (`Vintage Red`).
- **Dịch vụ & hạng chi nhánh:** `PHOTOBOOTH` / `SELFBOOTH`, `tier: "STANDARD"` / `"PLUS"` (flagship `Photo Palette+`).
- **Frame:** `45` mẫu (`40` WebP cũ + `5` SVG Season 2) kèm `customMetrics.imageSlots`.
- **RoomConcept & Campaign:** `18` concept phòng chụp (quan hệ N–N với `37` chi nhánh) và `5` chiến dịch Season 2.
- **Share Session:** Lưu file ảnh/video thật tại `server/uploads/shares/` + bản ghi SQLite `ShareSession`, TTL 24 giờ.
- **Tailwind CSS:** Đóng gói tĩnh bằng **Tailwind CSS v4** (`@tailwindcss/vite` + `@theme` trong `src/index.css`).

---

## 2. Yêu cầu chức năng (FR)

| Mã | Nhóm / Yêu cầu | Trạng thái (`2026-12-24`) | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- |
| `FR-PUB-01` | `DisclaimerModal` chặn truy cập lần đầu (ngoài `/privacy`), mô tả trung thực việc tải tạm 24h khi tạo mã QR | Đạt | Đã đối chiếu mã nguồn & `UserLayout` (lưu `has_seen_disclaimer`) |
| `FR-PUB-02` | Landing page Editorial Scrapbook: Hero, Stats động (`37`/`4`/`23`/`45`), `Season2Spotlight`, Pricing (`70K`/`100K`/`150K` 9-cut), Gallery, HowItWorks, Testimonials | Đạt | Verify live `1440px`, `1015px`, `390px` (0 tràn ngang, 0 lỗi `HTTP 402`, 0 ảnh rỗng) |
| `FR-PUB-03` | Điều hướng desktop top navbar gọn (`>=768px`) & mobile bottom bar (`<768px`) | Đạt | Verify live 8 tổ hợp (`/` & `/about`, `1440px` & `1015px`, top & scrolled): 0 scrollbar, 0 cắt chữ |
| `FR-PUB-04` | Tra cứu `37` chi nhánh (`/about`): lọc Tỉnh/TP, Quận/Huyện, dịch vụ (`Photobooth`/`Selfbooth`), `Photo Palette+`, concept (`?concept=`), tìm kiếm; nút `Google Maps` & placeholder `"Đang cập nhật địa chỉ"` | Đạt | Verify live: Selfbooth `4`, Plus `3`, Fur Room `6`, #36 Quận 6 placeholder sạch |
| `FR-PUB-05` | Trang chiến dịch & ưu đãi (`/campaigns`) hiển thị `5` chiến dịch Season 2 | Đạt | Verify live `/api/campaigns` HTTP 200 |
| `FR-PUB-06` | Kho Frame (`/frames`): `45` mẫu, lọc layout (`1x4`/`2x2`/`6-cut`/`9-cut`), dịch vụ (`SELFBOOTH`), danh mục (`GENERAL`, `CHRISTMAS`,...), sắp xếp, tìm kiếm, lightbox | Đạt | Verify live `277` thẻ `<img>`, SVG `6-cut`/`9-cut`/`Selfbooth Retro` hiển thị nét |
| `FR-PUB-07` | Bộ sưu tập (`/gallery`), Liên hệ (`/contact` với `mailto:`), Chính sách (`/privacy` cập nhật 24h) | Đạt | Verify live: `Photo Palette` đúng tên, lightbox `1 / 24`, không có dot online giả |
| `FR-PB-01` | Pre-camera setup (`/#photobooth`): chọn layout, frame, filter, countdown, Video Recap trước khi xin quyền camera | Đạt | Verify live trên browser không camera: mở setup mượt, bấm `Bật camera` báo lỗi nhẹ nhàng |
| `FR-PB-02` | Engine `computeFrameSlots` & `exportFinalImage` (scale cạnh dài tối thiểu `2400px`) | Đạt | Pass Vitest `6/6` (`imageExport.test.ts`), `3/3` (`filters.test.ts`), `3/3` (`FrameSelectionModal.test.tsx`) |
| `FR-SH-01` | `POST /api/share` lưu đĩa + SQLite (`TTL 24h`), `GET /api/share/:id`, `/:id/photo`, `/:id/video`, dọn tự động `cleanupExpiredShares()` | Đạt | Pass Supertest `3/3` (`shares.test.ts`) + browser `/share/nonexistent-id` sạch ngoài `UserLayout` |
| `FR-BK-01` | Đặt lịch công khai (`POST /api/bookings`): validate Zod v4, kiểm tra chi nhánh hỗ trợ `SELFBOOTH`, tính giá chuẩn server, trả đúng mã `PAL-XXXX` | Đạt | Pass Supertest `4/4` (`bookings.test.ts`) |
| `FR-ADM-01` | Đăng nhập cookie `httpOnly` (`bcryptjs` + JWT), `requireAuth` bảo vệ toàn bộ route ghi, `GET /api/bookings` và `POST /api/seed` | Đạt | Pass Supertest `3/3` (`auth.test.ts`); redirect `/admin` → `/admin/login` trên browser |
| `FR-ADM-02` | Admin CMS 7 màn hình (`Dashboard`, `Frames`, `Branches`, `Concepts`, `Campaigns`, `Bookings`, `Settings` backup `v2.0`) | Đạt | Pass Supertest CRUD round-trip `3/3` (`concepts-campaigns.test.ts`) |

---

## 3. Yêu cầu phi chức năng (NFR)

| Nhóm | Mã | Trạng thái | Ghi chú |
| :--- | :--- | :--- | :--- |
| Bảo mật | `NFR-SEC-01` | Đạt | `bcryptjs`, JWT `httpOnly` cookie, `requireAuth`, `helmet`, `CORS_ORIGINS`, `express-rate-limit` |
| Bảo mật | `NFR-SEC-02` | Theo dõi | `npm audit --omit=dev`: root `2 high` (`react-router`), server `5 high / 1 moderate` (`body-parser`, `qs`, `prisma@6` deps) |
| Quyền riêng tư | `NFR-PRIV-01` | Đạt | `/privacy` & `DisclaimerModal` minh bạch upload tạm 24h khi người dùng bấm tạo QR |
| Responsive | `NFR-RESP-01` | Đạt | Zero horizontal overflow tại `1440px`, `1015px`, `390px` |
| Độ tin cậy | `NFR-REL-01` | Đạt | QR Share sống sót sau restart server; `AdminContext` xóa bền vững không hồi sinh frame đã xóa |
| Kiểm thử | `NFR-TEST-01` | Đạt | `npm test`: `19/19` pass (`5` files); `npm run server:test`: `14/14` pass (`4` files); QA live toàn bộ route public & Admin CMS bằng `agent-browser` |
