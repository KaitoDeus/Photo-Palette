# Lộ trình phát triển (Roadmap) — Photo Palette

Danh sách công việc ưu tiên được xây dựng trực tiếp từ kết quả rà soát mã nguồn (`cb23734`), `npm ci`/`audit` và kiểm thử trình duyệt thực tế ngày `2026-12-24`.

---

## P0 — Nghiêm trọng (Bảo mật, quyền riêng tư & luồng hỏng)

| Trạng thái | Hạng mục | Vị trí liên quan | Hướng xử lý |
| :---: | :--- | :--- | :--- |
| [ ] | **Triển khai xác thực Admin thật phía backend** | `AdminContext.tsx`, `server/prisma/schema.prisma`, `server/src/routes/*` | Hash mật khẩu bằng `bcrypt`/`argon2`, thêm `/api/auth/login|logout|me` (JWT/session trong `httpOnly` cookie), gắn middleware auth cho mọi route ghi (`POST/PUT/PATCH/DELETE` branches, frames, bookings) và `/api/seed`, xóa kiểm tra mật khẩu cứng ở client |
| [ ] | **Đồng nhất chính sách riêng tư với tính năng QR Share** | `PrivacyPolicyPage.tsx`, `QRCodeModal.tsx`, `DisclaimerModal.tsx` | Cập nhật rõ việc tải ảnh/video tạm thời lên server (TTL 24h) hoặc chuyển sang tùy chọn rõ ràng trước khi upload |
| [ ] | **Sửa link `/photobooth` hỏng trên trang Share** | `src/pages/SharePage.tsx` (dòng 239) | Đổi `<Link to="/photobooth">` thành `/#photobooth` (hoặc thêm route redirect `/photobooth` → `/#photobooth` trong `App.tsx`) |
| [ ] | **Khắc phục URL QR `localhost` & quota `localStorage`** | `QRCodeModal.tsx`, `server/src/routes/shares.ts` | Cấu hình `VITE_PUBLIC_SHARE_URL` (hoặc cảnh báo khi truy cập qua `localhost`); bỏ ghi video Base64 lớn vào `localStorage` |
| [ ] | **Đồng bộ mã đặt lịch giữa modal khách và DB** | `CustomerBookingModal.tsx`, `AdminContext.tsx`, `routes/bookings.ts` | Cho `addBooking` trả về bản ghi từ server để màn hình thành công hiển thị đúng mã `PAL-XXXX` thật |
| [ ] | **Sửa lỗi xóa không bền vững ở `AdminContext`** | `AdminContext.tsx` | Ngừng tự động chèn lại frame đã xóa từ `FRAMES` khi server trả thiếu; bỏ điều kiện `parsed.length >= BRANCHES.length` khi đọc `localStorage` |
| [ ] | **Sửa lệch `branchId` trong dữ liệu booking mẫu frontend** | `src/features/admin/data/defaultBookings.ts` | Đồng bộ lại `branchId` khớp `src/data/branches.ts` và `server/src/seed.ts` (`1`, `17`, `18`, `5`, `3`) |
| [ ] | **Xử lý lỗ hổng bảo mật dependency (`npm audit`)** | `package.json`, `server/package.json` | Rà soát 33 vuln root (4 critical) và 6 vuln server (5 high); gỡ `sharp` và `jimp` không dùng ở root (loại bỏ cảnh báo deprecated `phin`); cập nhật gói an toàn |

---

## P1 — Quan trọng (Dữ liệu, UX/UI, lỗi runtime & a11y)

| Trạng thái | Hạng mục | Vị trí liên quan | Hướng xử lý |
| :---: | :--- | :--- | :--- |
| [ ] | **Đồng bộ số lượng chi nhánh (`24` → `35`) & số phòng** | `Footer.tsx`, `CustomerBookingModal.tsx`, `AdminBranchesPage.tsx`, `AdminSettingsPage.tsx`, `Stats.tsx` | Lấy số lượng động từ `branches.length` thay vì hardcode `24`; rà soát con số `15+ Phòng Chụp` trên Landing |
| [ ] | **Loại bỏ tài nguyên lỗi `HTTP 402` và thiếu `/og-image.jpg`** | `Background3D.tsx`, `index.html`, `public/` | Bỏ URL ngoài `https://grainy-gradients.vercel.app/noise.svg` (tự nhúng SVG noise cục bộ hoặc bỏ hẳn); thêm `public/og-image.jpg` hoặc trỏ về asset thật |
| [ ] | **Sửa lệch danh mục & typo trong dữ liệu Frame** | `FrameSelectionModal.tsx`, `AdminFramesPage.tsx`, `frames.ts`, `seed.ts` | Thêm `frames` vào deps `useMemo`; sinh danh mục động từ `frames` thay vì hardcode; đổi `BASIC`/`CUSTOM` sang kèm `GENERAL`; chuẩn hóa `category: ""` → `"GENERAL"`; sửa typo `Lucky Clovee Manifest` |
| [ ] | **Sửa sai lệch copy & markdown lộ ở UI** | `GalleryPage.tsx`, `AdminSettingsPage.tsx`, `PrivacyPolicyPage.tsx` | Đổi `PosePalette` → `Photo Palette`; bỏ dấu `*...*` thô và cập nhật nội dung `System Info` phản ánh đúng Full-Stack API; sửa dấu câu trang `/privacy` |
| [ ] | **Khắc phục tràn/che khuất layout ở `~1015px`** | `Navbar.tsx`, `FrameLibraryPage.tsx`, `AdminBookingsPage.tsx`, `AdminFramesPage.tsx` | Giảm xung đột khi hover sidebar đè lên content ở `1015px`; nới chiều rộng ô tìm kiếm placeholder `"Tìm tên khung..."`; thêm `whitespace-nowrap` cho select trạng thái `ĐÃ XÁC NHẬN` và footer live preview frame |
| [ ] | **Sửa lỗi rò rỉ bộ nhớ & race condition Photobooth** | `usePhotoBooth.ts`, `LayoutSelectionStep.tsx` | Gọi `URL.revokeObjectURL` cho `recapVideoUrl` khi retake/unmount; dùng ref/functional update trong `handleManualCapture`; thêm deps hợp lý cho `useEffect` re-attach `srcObject`; cân nhắc cho chọn layout/khung trước khi cấp quyền camera |
| [ ] | **Cải thiện Backend minor & CORS** | `server/src/index.ts`, `bookings.ts`, `stats.ts`, `frames.ts`, `seed.ts` | Giới hạn CORS bằng `ALLOWED_ORIGINS`; kiểm tra `branchId` tồn tại trước khi tạo booking; lọc `isActive: true` ở `stats` `groupBy`; đồng bộ fallback màu Tailwind class vs hex; sửa check `seed.ts` để chạy được từ `dist/seed.js` |
| [ ] | **Cải thiện khả năng tiếp cận (a11y) & HTML sạch** | `GalleryPage.tsx`, `ContactPage.tsx`, `HomePage.tsx` | Thêm `aria-label` cho 3 nút lightbox; chuyển email thành link `mailto:`; kiểm tra và loại bỏ 4 thẻ `<img src="">` rỗng trên `/`; đưa `.custom-scrollbar` vào `src/index.css` |
| [ ] | **Ngừng gọi đôi `GET /api/share/:id` & thêm `lat`/`lng` cho Admin** | `SharePage.tsx`, `AdminBranchesPage.tsx` | Thêm guard hủy effect / deduplicate; bổ sung ô nhập `lat`/`lng` vào modal thêm/sửa chi nhánh |
| [ ] | **Gỡ Tailwind Play CDN & biến thừa Vite** | `index.html`, `vite.config.ts`, `src/assets/frames/` | Cài Tailwind CSS v4 qua Vite plugin (theo `tailwind-design-system`); xóa `GEMINI_API_KEY` thừa trong `vite.config.ts`; dọn 4 file ảnh khung thừa (`happy-birthday-*.png`, `love-letter-*.webp`) |

---

## P2 — Kiến trúc, lưu trữ bền vững & kiểm thử tự động

| Trạng thái | Hạng mục | Mô tả |
| :---: | :--- | :--- |
| [ ] | **Lưu trữ bền vững cho `/api/share`** | Chuyển từ in-memory `Map` sang database metadata + object storage/thư mục tạm có giới hạn dung lượng và cron dọn TTL 24h |
| [ ] | **Sẵn sàng deploy tách Frontend/Backend** | Thêm `VITE_API_URL` vào `src/services/api.ts`, hướng dẫn cấu hình Vercel + Render/Railway/Fly.io |
| [ ] | **Chuyển SQLite → PostgreSQL & Prisma Migrate** | Tách môi trường dev/prod, quản lý schema qua `prisma migrate` thay vì `db push` |
| [ ] | **Căn chỉnh `@types/express`** | Hạ `@types/express` từ `^5.0.0` về `^4.17.x` khớp `express: ^4.21.2` |
| [ ] | **Thiết lập test tự động & CI** | Bổ sung Vitest + React Testing Library (frontend), Supertest (API), Playwright E2E (luồng public + admin + share) và GitHub Actions chạy `lint`, `build`, `server:build`, `test` |
| [ ] | **Chuẩn hóa logging & validation backend** | Thêm Zod validation, centralized error handler, rate limiting (nhất là `/api/auth`, `/api/bookings`, `/api/share`) và graceful shutdown |

---

## P3 — Tinh chỉnh thẩm mỹ & mở rộng sản phẩm

| Trạng thái | Hạng mục | Mô tả |
| :---: | :--- | :--- |
| [ ] | **Unslop & Impeccable Redesign Pass** | Thay 5 avatar phong cảnh `picsum.photos` ở Hero bằng minh họa/ảnh phù hợp; giảm blob glow, gradient banner, emoji trong tiêu đề/button và chấm pulsing trang trí; lập `DESIGN.md` và token màu/typography thống nhất |
| [ ] | **Tối ưu trải nghiệm chụp & hậu kỳ** | Thêm bộ lọc màu (B&W, Film, Warm, Cool), chọn sticker/chữ ký, nút tải nhanh từng ảnh gốc, cho phép chụp lại từng tấm lẻ |
| [ ] | **Chống trùng lịch & thông báo đặt chỗ** | Kiểm tra slot trống theo chi nhánh/giờ, gửi xác nhận qua email/Zalo/webhook |
| [ ] | **Đa ngôn ngữ (VI / EN)** | Hỗ trợ chuyển đổi ngôn ngữ cho khách quốc tế |
| [ ] | **Đóng gói Docker & observability** | Dockerfile/docker-compose full-stack, structured logging (Pino) và giám sát uptime |
