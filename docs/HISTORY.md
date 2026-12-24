# Lịch sử phát triển dự án (History)

Tổng hợp từ **75 commit** trong Git (`2026-02-04` → `2026-10-06`, tác giả: **Khải Võ**) cùng đợt rà soát kỹ thuật và thiết lập workspace AI ngày `2026-12-24`.

---

## Dòng thời gian theo giai đoạn

### Giai đoạn 1 — Khởi tạo MVP & Trang giới thiệu (`2026-02-04` – `2026-02-09`)
- **Commit đầu tiên** (`fff5956`, `2026-02-04`): dựng cấu trúc React + Vite + TypeScript cho web Photo Palette.
- Xây dựng giao diện nền tảng: Footer 4 cột (`95517e8`), chuyển Navbar thành Sidebar (`bf83730`), cập nhật định tuyến (`b4358cd`).
- Hoàn thiện trang Kho Frame với chế độ xem song song & lightbox (`e9dc1c6`), lightbox nền mờ cho Gallery (`ddf49d2`).
- Nâng cấp Photobooth v1: quay Video Recap (`1361708`), modal chọn khung (`9f6ae2f`), cho phép chọn layout/frame/timer (`f195b94`), đồng bộ tỉ lệ chụp theo layout (`c184765`).
- Bổ sung SEO (`7b2de73`), trang Chính sách & Miễn trừ trách nhiệm (`f2d4b31`), modal xác nhận pháp lý bắt buộc kèm chặn truy cập route trước khi đồng ý (`c61a0b7`, `9615f2e`).

### Giai đoạn 2 — Tái thiết kế UI & Tối ưu tài nguyên (`2026-02-12` – `2026-02-22`)
- Tái thiết kế toàn diện Hero, Navbar và Process theo tông hồng, thêm nền 3D parallax & glassmorphism (`44510d8`, `ec6438b`); dọn các component không dùng (`Locations`, `FAQ`, `552d995`).
- Cập nhật bảng giá `Size Nhỏ` / `Size Lớn` (`f72e9cd`), phân loại frame `VALENTINE` và `TET HOLIDAY` (`16db520`), giới thiệu frame `My One & Only` hỗ trợ `imageSlots` tùy chỉnh (`249a5c9`).
- Tối ưu hiệu năng ảnh: chuyển toàn bộ SVG/JPG/PNG sang **WebP** (`223608a`, `2f40a9e`), tải eager cho preview photobooth (`3f57e3d`), khử khe trắng giữa ảnh và khung bằng CSS bleeding (`a69547d`).
- Tách logic layout selection, thêm chụp tay & recap (`e6176b5`, `e518ffe`), bỏ section Features cũ và nâng cấp Stats glassmorphism (`c9c4873`).

### Giai đoạn 3 — Tinh chỉnh tỉ lệ Photobooth & Mở rộng Kho Frame (`2026-02-25` – `2026-03-29`)
- Tách riêng tỉ lệ chụp cho `1x4` (`4:3`) và `2x2` / `1x1` (`1:1`) để tránh zoom/méo ảnh (`750f29e`, `889e3b3`, `9913ce1`, `ff2acbe`).
- Hoàn thiện render frame tùy chỉnh, thêm tính năng tải ảnh kết quả và cập nhật bài đăng Instagram (`a466d09`, `8da940e`).
- Mở rộng thư viện khung: `Birthday`, `8/3` (`df00501`), `An Endless Immersion into Beauty`, `Hidden in Starlight` nhóm `LOVE` (`e550968`), `Happy Always` kèm bộ lọc sắp xếp (`fd02416`), và thêm 14 khung mới (`9c97a25`).
- Chuyển thanh điều hướng mobile sang bottom bar (`6e26783`).
- Cho phép đổi khung trực tiếp ở bước `ResultStep` (`f08a989`).
- Thiết lập Prettier và xử lý lint warning (`c446fde`).

### Giai đoạn 4 — Admin CMS & Chuẩn hóa tài liệu (`2026-10-03`)
- Xây dựng **Admin CMS** đầy đủ (`/admin/login`, Dashboard, quản lý Frames/Branches/Bookings/Settings JSON backup) cùng giấy phép **MIT** (`bfb65b7`).
- Chuẩn hóa `README.md` sang phong cách quốc tế không emoji (`8b88029`).
- Ẩn link dẫn vào `/admin` khỏi thanh điều hướng công khai (`9312230`).

### Giai đoạn 5 — Full-Stack Backend & 35 Chi nhánh (`2026-10-04` – `2026-10-05`)
- Mở rộng danh sách chi nhánh lên **35 cơ sở** trên 7 tỉnh/thành từ Linktree & Google Maps (`46d8e72`).
- Xây dựng backend **Node.js + Express 4 + Prisma ORM 6 + SQLite** (`e979c12`) với các route `branches`, `frames`, `bookings`, `stats`, `seed` và kết nối qua `src/services/api.ts` kèm fallback `localStorage`.
- Sửa lỗi import `useMemo`/null-safety trên `/frames` (`55abc71`) và đồng bộ đủ 40 frame overlay, xóa ID lỗi (`14552a3`).

### Giai đoạn 6 — Chia sẻ QR Video Recap & Hoàn tác bản đồ Leaflet (`2026-10-06`)
- Thêm bản đồ tương tác Leaflet 35 studio kèm GPS và tính năng chia sẻ ảnh/video qua QR (`/api/share`, `/share/:id`) (`9d07a7c`).
- Tinh gọn nút hành động màn hình kết quả, làm nổi bật nút quét QR (`47115d9`).
- **Quyết định kiến trúc (Revert):** Gỡ bản đồ Leaflet trên `/about` và quay lại Google Maps nhúng cho gọn nhẹ, ổn định (`9af1d81`).
- Sửa lỗi hiển thị QR trắng bằng cách render trực tiếp qua `QRCode.toDataURL` (`cb23734`).

### Giai đoạn 7 — Kiểm toán toàn dự án & Chuẩn hóa Workspace AI (`2026-12-24`, chưa commit)
- Import 9 workspace skill đã rà soát an toàn vào `.agents/skills/` (`unslop`, `impeccable` `v4.13.20`, `vercel-react-best-practices`, `web-design-guidelines`, `vercel-composition-patterns`, `nodejs-backend-patterns`, `auth-implementation-patterns`, `typescript-advanced-types`, `tailwind-design-system`) và plugin `agy-fast` `v0.4.0` vào `.agents/plugins/agy-fast/` (cấu hình `"command": "node"` portable).
- Bỏ qua bộ `prisma/skills` v7/v8 để tránh lệch với Prisma 6 đang dùng.
- Chạy full-stack cục bộ (`npm ci`, tạo `server/.env`, `prisma:push`, `prisma:seed`) và duyệt live toàn bộ route bằng trình duyệt.
- Phát hiện thêm các lỗi cần đưa vào backlog: `noise.svg` trả `HTTP 402`, `/share/:id` link `/photobooth` hỏng, mâu thuẫn `/privacy` vs `/api/share`, auth client-only, sai lệch `24` vs `35` chi nhánh, `PosePalette` typo, thiếu `GENERAL` trong modal tạo frame, sidebar đè nội dung ở `1015px`, lỗ hổng `npm audit`.
- Soạn bộ tài liệu chuẩn: `README.md`, `AGENTS.md`, `GEMINI.md`, `CONTRIBUTING.md`, `docs/SRS.md`, `docs/ARCHITECTURE.md`, `docs/HISTORY.md`, `docs/PROCESS.md`, `docs/ROADMAP.md`.

### Giai đoạn 8 — Triển khai Photo Palette Season 2 (`2026-12-24`, chưa commit)
- Nghiên cứu công khai từ `@photopalette_vn` (`Photo Palette Season 2`): mô hình kép `Photobooth` / `Selfbooth`, hạng flagship `Photo Palette+` (`Chợ Gạo`, `Gò Vấp`, `Tân Phú`), bộ sưu tập `Christmas Edition 2026`, `Photo Sleeve 2026`, giờ mở cửa khuya `24–25/12`, ưu đãi sinh nhật tháng 12 và Grand Opening Selfbooth Cầu Giấy. *(Ghi chú: Linktree `linktr.ee/paletteculture_vn` gặp lỗi chứng chỉ TLS `net::ERR_CERT_AUTHORITY_INVALID` nên giữ nguyên #1–#35 và bổ sung #36 Quận 6, #37 Cần Thơ dạng `"Đang cập nhật địa chỉ"`).*
- **Nền tảng & bảo mật:** Chuyển từ Tailwind Play CDN sang **Tailwind CSS v4** (`@tailwindcss/vite`, `@theme` trong `src/index.css`, sửa thiếu `import "./index.css";` trong `src/index.tsx`); gỡ `sharp`/`jimp`, hạ `@types/express` về `^4.17.21`; triển khai auth thật (`bcryptjs` + JWT `httpOnly` cookie + `requireAuth` + Zod v4 + `helmet` + `express-rate-limit` + `errorHandler`).
- **Mở rộng dữ liệu (Prisma 6 + SQLite):** `37` chi nhánh, `18` `RoomConcept` (N–N với `Branch`), `5` `Campaign`, `45` frame (`40` webp + `5` SVG Season 2), `ShareSession` lưu đĩa (`server/uploads/shares/`, TTL 24h).
- **Photobooth & UX:** Pre-camera setup trước khi xin quyền camera, thêm layout `6-cut` (`GRID_3X2`) và `9-cut` (`GRID_3X3`), `5` bộ lọc màu, sửa các lỗi `AdminContext`, `CustomerBookingModal`, `SharePage`, `GalleryPage`, `PrivacyPolicyPage`, `ContactPage`, `Navbar` (`1015px`), `AboutPage` (`<select>` mũi tên đơn & placeholder bản đồ).
- **Dọn file thừa & kiểm thử:** Xóa `Background3D.tsx`, `DesktopView.tsx`, `MobileView.tsx`, `ViewProps.ts`, `CustomDropdown.tsx` và 4 ảnh khung cũ. Bổ sung bộ test **Vitest + React Testing Library** (`12/12` PASS) và **Supertest** (`13/13` PASS).

- **Giai đoạn 8b — Tinh gọn UI, Three.js 3D, Ảnh Instagram gốc & 112 commits (`2026-12-24`):**
  - Tinh gọn copy/label toàn bộ section công khai (`DESIGN.md`), gắn 5 ảnh bìa gốc tháng 12/2026 từ `@photopalette_vn` vào `src/assets/campaigns/` kèm link `"Bài đăng gốc →"`.
  - Bổ sung lớp nền ảnh 3D chuyển động theo cuộn bằng **Three.js thuần** (`ThreePhotoBackdrop.tsx`, chunk lazy riêng, tắt trên `< 768px`, idle sleep, `sceneMath.test.ts` → `18/18` frontend tests PASS).
  - Tách 35 commit chuẩn Conventional Commits, nâng tổng lịch sử lên **`112` commits** trên `origin/main` (`2e1abaf`).
  - Bổ sung 5 concept Story Highlights từ `@posepalette_vn` (`Full Body`, `Blue Sparkle`, `Candy Cloud`, `9 Cut`, `Fairy Garden` → **`23` concept**), chú thích ngắn `Photo Palette+` trên `/about`, ghi nguồn `@photopalette_vn` & `@posepalette_vn` ở `/privacy`, và tối ưu LCP ảnh chính trên `Hero.tsx` (`fetchPriority="high"`, `decoding="sync"`).

- **Giai đoạn 9 — CI, Code-Splitting, Hậu kỳ Photobooth, Đặt lịch nâng cao, VI/EN & Docker (`2026-12-24`):**
  - Thêm GitHub Actions CI (`.github/workflows/ci.yml`), lazy-load route phụ và toàn bộ `/admin/*` trong `src/App.tsx`.
  - Nâng cấp Photobooth: chữ ký tay (`Dancing Script`), 4 sticker vector (`S2`, `Tim`, `Sao`, `Film`), chọn màu mực, tải riêng từng ảnh gốc và chụp lại đúng 1 tấm lẻ (`retakeIndex`).
  - Nâng cấp Booking API: `GET /api/bookings/availability` (không PII), chống trùng slot (`409 Conflict` theo `BOOKING_SLOT_CAPACITY`), và webhook thông báo `notifyBookingCreated` (`BOOKING_WEBHOOK_URL`).
  - Thêm đa ngôn ngữ **VI / EN** (`src/i18n/I18nContext.tsx` + toggle trên `Navbar`/`Footer`).
  - Thêm bộ triển khai production: `Dockerfile`, `nginx.conf`, `server/Dockerfile`, `docker-compose.yml`, `server/prisma/schema.postgresql.prisma` và [docs/DEPLOY.md](DEPLOY.md).
  - Vá bảo mật an toàn (`npm audit fix --omit=dev`): root về **`0` prod vulnerabilities**, server sửa `body-parser` & `qs` (còn 4 transitive của CLI `prisma@6`).
  - Chuẩn hóa bảng giá: gỡ `120.000` / `SELFBOOTH_120K`, thay bằng gói **`9-cut` (`150.000 đ`, `NINE_CUT_150K`)** trên toàn bộ frontend/backend/seed/test/docs.
  - Cài đặt skill + CLI `agent-browser` (`0.45.1` + Chromium `159`) và kiểm thử live toàn bộ trang public + 7 trang Admin CMS (`1440px`, `1015px`, `390px`).

---

## Quyết định kỹ thuật đáng chú ý (ADR tóm tắt)

| Quyết định | Lựa chọn | Lý do |
| :--- | :--- | :--- |
| Định dạng khung ảnh | WebP (legacy) + SVG overlay (Season 2) + `imageSlots` | Giảm nặng tải trang, dễ dựng chính xác khung `6-cut`/`9-cut` |
| Thiết kế giao diện | Editorial Scrapbook (`#FAF8F5`, `#8B1E28`, Winter Frost `#EBF2F7`) | Tách khỏi style AI-slop cũ, đồng nhất nhận diện Season 2 |
| Điều hướng | Top Navbar gọn (desktop `>=768px`) + Bottom Bar (mobile) | Triệt tiêu hoàn toàn lỗi sidebar hover đè nội dung ở `1015px` |
| Xác thực Admin | `bcryptjs` + JWT `httpOnly` cookie + `requireAuth` | Bảo vệ toàn bộ route ghi, PII booking và `/api/seed` |
| Lưu trữ QR Share | Đĩa cục bộ `server/uploads/shares/` + SQLite `ShareSession` (TTL 24h) | Không mất ảnh/video khi restart server, tự dọn mỗi 30 phút |
| Tailwind CSS | Tailwind v4 (`@tailwindcss/vite` + `@theme`) | Bỏ phụ thuộc Play CDN ngoài, đóng gói CSS tĩnh nhanh (~59 kB) |
| Bản đồ chi nhánh | Google Maps iframe + nút mở link ngoài + placeholder `"Đang cập nhật"` | Ổn định, vẫn truy cập được nếu sandbox chặn embed |
| Kiểm thử tự động | Vitest + RTL (frontend) + Supertest (backend `createApp()`) | Chạy nhanh (<5s), xác minh auth `401`, giá booking chuẩn server, CRUD & QR TTL |
