# Lộ trình phát triển (Roadmap) — Photo Palette

Cập nhật ngày `2026-12-24` sau khi hoàn thành **Photo Palette Season 2** (Phase 1–3).

---

## P0 — Nghiêm trọng (Bảo mật, quyền riêng tư & luồng hỏng)

| Trạng thái | Hạng mục | Vị trí liên quan | Ghi chú hoàn thành / hướng xử lý |
| :---: | :--- | :--- | :--- |
| [x] | **Xác thực Admin thật phía backend** | `AuthContext.tsx`, `server/src/routes/auth.ts`, `middlewares/auth.ts` | `bcryptjs` hash mật khẩu, JWT trong `httpOnly` cookie, `requireAuth` bảo vệ toàn bộ route ghi, `GET /api/bookings` và `POST /api/seed` |
| [x] | **Đồng nhất chính sách riêng tư với QR Share** | `PrivacyPolicyPage.tsx`, `DisclaimerModal.tsx`, `QRCodeModal.tsx` | Đã nêu rõ ảnh/video chỉ tải tạm lên server khi bấm tạo QR và tự xóa sau 24 giờ |
| [x] | **Sửa link `/photobooth` hỏng trên trang Share** | `SharePage.tsx`, `App.tsx` | Đổi về `/#photobooth` và thêm redirect `/photobooth` → `/#photobooth` |
| [x] | **Khắc phục URL QR `localhost` & quota `localStorage`** | `QRCodeModal.tsx` | Dùng `VITE_PUBLIC_SHARE_URL`, cảnh báo localhost, bỏ lưu video Base64 vào `localStorage` |
| [x] | **Đồng bộ mã đặt lịch giữa modal khách và DB** | `CustomerBookingModal.tsx`, `AdminContext.tsx`, `routes/bookings.ts` | `addBooking` trả về bản ghi từ server, hiển thị đúng mã `PAL-XXXX` thật |
| [x] | **Sửa lỗi xóa không bền vững ở `AdminContext`** | `AdminContext.tsx` | Tin cậy danh sách frame từ server và bỏ chặn `parsed.length >= BRANCHES.length` |
| [x] | **Sửa lệch `branchId` booking mẫu frontend** | `defaultBookings.ts` | Đồng bộ đúng `branchId` (`1, 17, 18, 5, 3`) khớp `branches.ts` & `seed.ts` |
| [~] | **Xử lý lỗ hổng bảo mật dependency (`npm audit`)** | `package.json`, `server/package.json` | Đã chạy `npm audit fix --omit=dev` an toàn: root **`0` prod vulnerabilities** (`react-router` / `react-router-dom` `7.18.8`); server sửa sạch `body-parser` (`1.20.9`) và `qs` (`6.16.3`), chỉ còn `4 high` transitive qua CLI `prisma@6` (`deepmerge-ts`, `effect` — không chạy `--force`). |

---

## P1 — Quan trọng (Dữ liệu, UX/UI, lỗi runtime & a11y)

| Trạng thái | Hạng mục | Vị trí liên quan | Ghi chú hoàn thành / hướng xử lý |
| :---: | :--- | :--- | :--- |
| [x] | **Đồng bộ số lượng chi nhánh (`24` → `37`) & chỉ số động** | `Footer.tsx`, `Stats.tsx`, `CustomerBookingModal.tsx`, `Admin*.tsx` | Đọc động từ state (`37` chi nhánh, `3` Photo Palette+, `4` Selfbooth, `23` concept, `45` khung) |
| [x] | **Loại bỏ tài nguyên lỗi `HTTP 402` và thiếu `/og-image.jpg`** | `Background3D.tsx` (đã xóa), `index.html` | Đã gỡ `noise.svg` ngoài và trỏ `og:image` sang `/logo.jpeg` |
| [x] | **Sửa lệch danh mục & typo trong dữ liệu Frame** | `FrameSelectionModal.tsx`, `AdminFramesPage.tsx`, `frames.ts`, `seed.ts` | Sinh danh mục động từ `frames`, thêm `GENERAL`/`CHRISTMAS`, sửa hiển thị `Lucky Clover Manifest` |
| [x] | **Sửa sai lệch copy & markdown lộ ở UI** | `GalleryPage.tsx`, `AdminSettingsPage.tsx`, `PrivacyPolicyPage.tsx` | Đổi `PosePalette` → `Photo Palette`, gỡ markdown `*...*`, sửa dấu câu `/privacy` |
| [x] | **Khắc phục tràn/che khuất layout ở `~1015px`** | `Navbar.tsx`, `AboutPage.tsx`, `FrameLibraryPage.tsx` | Đổi sang top navbar gọn (`Chi nhánh`, `Kho Frame`...), bỏ nút trùng, kiểm chứng 0 scrollbar/0 clipping ở `1015px` và `1440px` |
| [x] | **Sửa rò rỉ bộ nhớ, race condition & pre-camera setup** | `usePhotoBooth.ts`, `LayoutSelectionStep.tsx` | Thêm `URL.revokeObjectURL`, `photosCountRef`, tách `isCameraActive` để chọn layout/khung/filter trước khi cấp quyền camera |
| [x] | **Cải thiện Backend minor, Zod & CORS** | `server/src/app.ts`, `routes/*.ts`, `seed.ts` | Allowlist `CORS_ORIGINS`, `helmet`, `express-rate-limit` (named export), kiểm tra tồn tại `branchId`, hỗ trợ chạy `dist/seed.js` trực tiếp |
| [x] | **Cải thiện a11y & HTML sạch** | `GalleryPage.tsx`, `ContactPage.tsx`, `HomePage.tsx` | Thêm `aria-label` lightbox, `mailto:`, bỏ chấm online giả và ảnh `src=""` rỗng |
| [x] | **Ngừng gọi đôi `GET /api/share/:id` & bổ sung tọa độ/metadata Admin** | `SharePage.tsx`, `AdminBranchesPage.tsx` | Thêm guard hủy effect `cancelled`; Admin quản lý thêm `lat`/`lng`, `tier`, `serviceTypes`, `specialHours` |
| [x] | **Gỡ Tailwind Play CDN & dọn file thừa** | `index.html`, `src/index.css`, `src/index.tsx`, `vite.config.ts` | Chuyển sang **Tailwind CSS v4** (`@tailwindcss/vite`), xóa `GEMINI_API_KEY` thừa, xóa `Background3D`, `DesktopView`/`MobileView`/`ViewProps`, `CustomDropdown` và 4 ảnh khung cũ |

---

## P2 — Kiến trúc, lưu trữ bền vững & kiểm thử tự động

| Trạng thái | Hạng mục | Mô tả |
| :---: | :--- | :--- |
| [x] | **Lưu trữ bền vững cho `/api/share`** | Chuyển từ in-memory `Map` sang đĩa (`server/uploads/shares/`) + bảng SQLite `ShareSession` (TTL 24h, dọn tự động lúc khởi động & mỗi 30 phút) |
| [x] | **Sẵn sàng deploy tách Frontend/Backend** | Hỗ trợ `VITE_API_URL` & `VITE_PUBLIC_SHARE_URL` trong `.env.example` và `src/services/api.ts` |
| [x] | **Căn chỉnh `@types/express`** | Đã chuyển `@types/express` về `^4.17.21` khớp `express: ^4.21.2` |
| [x] | **Bộ kiểm thử tự động Vitest + Supertest** | Frontend: `19/19` tests (5 file: `filters`, `imageExport`, `FrameSelectionModal`, `sceneMath`, `I18nContext`). Backend: `14/14` tests (4 file: `auth`, `bookings` gồm conflict `409`, `concepts-campaigns`, `shares`). |
| [x] | **Validation, Error Handler & Rate Limiting** | Zod v4 validation, `errorHandler.ts` tập trung, `express-rate-limit` và graceful shutdown |
| [x] | **CI GitHub Actions** | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) tự động chạy `prisma:generate`, `db push`, `seed`, `lint`, `build`, `server:build`, `test`, `server:test` |
| [x] | **Docker Compose & schema PostgreSQL (opt-in)** | `Dockerfile`, `nginx.conf`, `server/Dockerfile`, `docker-compose.yml`, `server/prisma/schema.postgresql.prisma` và [docs/DEPLOY.md](DEPLOY.md) |

---

## P3 — Tinh chỉnh thẩm mỹ & mở rộng sản phẩm

| Trạng thái | Hạng mục | Mô tả |
| :---: | :--- | :--- |
| [x] | **Editorial Scrapbook Season 2 Redesign + `DESIGN.md`** | Tái thiết kế toàn diện `#FAF8F5` + `#8B1E28` + Winter Frost, zero AI-slop (không blob/glow/pulse/emoji/gradient text/fake avatar) |
| [x] | **Bộ lọc màu & layout mới (`6-cut`, `9-cut`)** | Thêm `GRID_3X2` (`6-cut`), `GRID_3X3` (`9-cut`), 5 filter presets (`original`, `film-warm`, `bw-classic`, `cool-winter`, `vintage-red`) và 5 frame SVG Season 2 |
| [x] | **Nền ảnh 3D chuyển động theo cuộn (Three.js) & tối ưu LCP Hero** | `ThreePhotoBackdrop.tsx` tách chunk lazy (tắt `< 768px`, idle sleep, `prefers-reduced-motion`); `Hero.tsx` đặt `fetchPriority="high"` & `decoding="sync"` cho ảnh đầu |
| [x] | **Route code-splitting** | Lazy-load toàn bộ route phụ (`/about`, `/gallery`, `/frames`, `/campaigns`, `/contact`, `/privacy`, `/share/:id`) và cụm `/admin/*` trong `App.tsx` |
| [x] | **Sticker/chữ ký, chụp lại từng tấm lẻ & tải từng ảnh gốc** | `ResultStep.tsx`, `FrameStrip.tsx`, `imageExport.ts`, `usePhotoBooth.ts`: vẽ chữ ký `Dancing Script` + sticker vector (`S2`, `Tim`, `Sao`, `Film`), chọn màu mực, tải riêng từng ảnh gốc và chụp lại đúng 1 tấm lẻ |
| [x] | **Chống trùng lịch & webhook thông báo đặt chỗ** | `GET /api/bookings/availability` (không lộ PII), chặn `409 Conflict` khi slot đạt `BOOKING_SLOT_CAPACITY`, `notifyBooking.ts` gửi webhook Email/Zalo khi cấu hình `BOOKING_WEBHOOK_URL` |
| [x] | **Đa ngôn ngữ (VI / EN)** | `src/i18n/I18nContext.tsx` + nút chuyển nhanh trên `Navbar` & `Footer` (lưu `pp_lang`) |
| [ ] | **Đồng bộ ảnh người thật & hình hoạt hình `@posepalette_vn`** | Chờ ảnh bỏ vào `src/assets/posepalette/gallery/` (cho `/gallery`) và `src/assets/posepalette/illustrations/` (cho nền 3D `ThreePhotoBackdrop.tsx`) |
| [ ] | **Cập nhật địa chỉ thật #36 Quận 6 & #37 Cần Thơ** | Hiện đang là `"Đang cập nhật địa chỉ"`, có thể cập nhật trực tiếp trong Admin CMS sau khi truy cập Linktree chính thức |
| [ ] | **Đo LCP thực tế bằng Chrome DevTools MCP / Lighthouse** | Tối ưu tiếp font weight / responsive `srcset` dựa trên trace thật |
