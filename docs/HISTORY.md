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

---

## Quyết định kỹ thuật đáng chú ý (ADR tóm tắt)

| Quyết định | Lựa chọn | Lý do |
| :--- | :--- | :--- |
| Định dạng khung ảnh | SVG/PNG → WebP + `imageSlots` | Giảm nặng tải trang, giữ nét overlay, định vị chính xác từng ô ảnh |
| Bản đồ chi nhánh | Leaflet → revert về Google Maps iframe (`9af1d81`) | Đơn giản hơn, không tốn phụ thuộc thư viện bản đồ & lỗi hiển thị tile |
| Điều hướng | Top Navbar → Desktop Sidebar + Mobile Bottom Bar | Tận dụng chiều ngang desktop và dễ thao tác bằng ngón cái trên di động |
| Render QR Code | `QRCode.toDataURL` (`cb23734`) | Khắc phục lỗi canvas QR trắng trên một số trình duyệt/modal animation |
| Persistence giai đoạn dev | SQLite + Prisma 6 + fallback `localStorage` | Chạy nhanh tại local không cần cài DB server ngoài |
