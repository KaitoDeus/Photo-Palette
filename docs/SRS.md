# Đặc tả yêu cầu phần mềm (SRS) — Photo Palette

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Tên dự án** | Photo Palette (Full-Stack Web Photobooth & Admin CMS) |
| **Phiên bản tài liệu** | `1.0.0` |
| **Mốc đối chiếu mã nguồn** | Commit `cb23734` + kiểm thử trình duyệt live (`2026-12-24`) |
| **Tác giả gốc** | Võ Anh Khải (KaitoDeus) |
| **Mục đích** | Dự án học tập/nghiên cứu phi lợi nhuận |

---

## 1. Giới thiệu

### 1.1. Mục đích
Tài liệu này mô tả đầy đủ các yêu cầu chức năng (FR), phi chức năng (NFR), mô hình dữ liệu, hợp đồng API và các khoảng trống đã xác minh của hệ thống **Photo Palette** ở thời điểm hiện tại.

### 1.2. Phạm vi hệ thống
Photo Palette gồm:
1. **Website công khai** (`/` và các trang thông tin, kho frame, bộ sưu tập, chi nhánh, liên hệ, pháp lý).
2. **Photobooth Engine chạy trên trình duyệt** (`/#photobooth`): chụp ảnh qua WebRTC, quay video recap, ghép khung độ phân giải cao bằng Canvas 2D.
3. **Trang chia sẻ QR di động** (`/share/:id`) cho phép quét mã để tải ảnh và video recap.
4. **Admin CMS** (`/admin/*`) quản lý khung ảnh, chi nhánh, lịch đặt chụp và sao lưu dữ liệu.
5. **Backend REST API** (`server/`) dùng Express 4 + Prisma ORM 6 + SQLite.

### 1.3. Thuật ngữ
- **Layout:** Bố cục ảnh gồm `STRIP_1X4` (`1x4`, 4 ảnh dọc), `PORTRAIT_2X2` (`2x2`, 4 ảnh lưới), `PORTRAIT_1X1` (`1x1`, 1 ảnh lớn).
- **Frame (Khung ảnh):** Lớp ảnh phủ `.webp` trong suốt kèm tọa độ ô ảnh (`customMetrics.imageSlots`).
- **Video Recap:** Đoạn clip `.webm`/`.mp4` quay lại quá trình tạo dáng bằng `MediaRecorder`.
- **Share Session:** Bản ghi tạm chứa ảnh và video để tải qua URL `/share/:id`, hết hạn sau 24 giờ.
- **Fallback Local:** Chế độ client dùng dữ liệu mặc định và `localStorage` khi backend không phản hồi.

---

## 2. Mô tả tổng quan

### 2.1. Nhóm người dùng (Actors)

| Actor | Mô tả | Phạm vi truy cập |
| :--- | :--- | :--- |
| **Khách trải nghiệm (Guest)** | Người dùng desktop/mobile ghé web xem thông tin, tra cứu chi nhánh, chụp ảnh online, đặt lịch chụp | Các route công khai, `#photobooth`, `CustomerBookingModal` |
| **Người nhận ảnh QR (Mobile Viewer)** | Người quét mã QR từ màn hình kết quả để tải ảnh/video về điện thoại | `/share/:id` (nằm ngoài `UserLayout`) |
| **Quản trị viên / Nhân viên studio (Admin)** | Người thêm/sửa/xóa khung, chi nhánh, xác nhận lịch đặt và sao lưu dữ liệu | `/admin/login`, `/admin/*` |
| **Lập trình viên (Developer)** | Người bảo trì mã nguồn, seed DB, vận hành API và làm việc cùng AI agent | Toàn bộ repo, `.agents/`, `server/` |

### 2.2. Môi trường vận hành
- **Trình duyệt hỗ trợ:** Chrome, Edge, Safari, Firefox hiện đại có hỗ trợ WebRTC `getUserMedia`, Canvas 2D, `MediaRecorder`, `localStorage`.
- **Dev server:** Vite `6.4.1` (`:5173`) proxy `/api` sang Express `4.21.2` (`:5000`).
- **Runtime:** Node.js `>= 20`, SQLite local file `server/prisma/dev.db`.

### 2.3. Giả định và ràng buộc
- Thiết bị chụp cần camera và quyền truy cập `camera` từ người dùng.
- Chức năng quét QR từ điện thoại đòi hỏi host URL truy cập được trong mạng LAN hoặc domain public (không phải `localhost`).
- Tailwind CSS hiện nạp qua Play CDN nên yêu cầu kết nối internet khi mở app.

---

## 3. Yêu cầu chức năng (Functional Requirements)

Ký hiệu trạng thái:
- **Đạt:** Hoạt động đúng trong mã nguồn và kiểm thử live (`2026-12-24`).
- **Một phần:** Chạy được nhưng có điểm lệch/giới hạn cần xử lý.
- **Lỗi:** Có bug đã xác minh trong mã nguồn hoặc khi duyệt live.

### 3.1. Cổng thông tin công khai (`FR-PUB`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- | :--- |
| `FR-PUB-01` | Hiển thị hộp thoại miễn trừ trách nhiệm bắt buộc ở lần truy cập đầu; chặn các route khác ngoài `/privacy` cho tới khi tick đồng ý | `DisclaimerModal.tsx` | Đạt | Đã verify live: nút bị disable khi chưa tick; lưu `has_seen_disclaimer` |
| `FR-PUB-02` | Landing page hiển thị Hero slideshow, Stats cuộn động, 6 ảnh Instagram, Quy trình 3 bước, Bảng giá (`70.000` / `100.000 VND`), Testimonials, `#photobooth` | `HomePage.tsx`, `components/landing/*` | Một phần | Có 4 thẻ `<img src="">` rỗng; avatar Hero dùng ảnh phong cảnh `picsum.photos`; Stats ghi `15+ Phòng Chụp` |
| `FR-PUB-03` | Điều hướng thích ứng: sidebar trái trên desktop (`>=768px`), bottom bar tự ẩn khi scroll xuống trên mobile (`<768px`) | `Navbar.tsx` | Một phần | Ở `~1015px`, hover mở sidebar đè cắt nội dung trang `/gallery` và `/frames` |
| `FR-PUB-04` | Tra cứu 35 chi nhánh theo Tỉnh/TP → Quận/Huyện, click chi nhánh cập nhật Google Maps iframe theo `lat`/`lng` | `AboutPage.tsx` | Đạt | Verify live: 7 tỉnh/thành, 35 cơ sở; lọc `Hà Nội → Cầu Giấy` ra 3; click Quận 1 đổi iframe sang `10.7732838,106.7028019` |
| `FR-PUB-05` | Bộ sưu tập 24 ảnh mẫu dạng masonry kèm lightbox (`ArrowLeft`, `ArrowRight`, `Escape`, click nền đóng) | `GalleryPage.tsx` | Một phần | Tiêu đề ghi `PosePalette` thay vì `Photo Palette`; 3 nút lightbox thiếu `aria-label` |
| `FR-PUB-06` | Kho 40 khung ảnh: lọc Kích thước (`Nhỏ`/`Lớn`), Danh mục, sắp xếp (`Mới nhất`/`Cũ nhất`), tìm kiếm tên, preview `Khung Gốc`/`Xem trước`, lightbox | `FrameLibraryPage.tsx` | Một phần | Đủ 40 khung, 0 ảnh lỗi; ô tìm kiếm bị cắt placeholder ở `1015px`; tên `Lucky Clovee Manifest` bị typo |
| `FR-PUB-07` | Trang liên hệ tác giả & kênh mạng xã hội chính thức | `ContactPage.tsx` | Một phần | Email chỉ là text thường (chưa dùng `mailto:`); chấm xanh online mang tính trang trí |
| `FR-PUB-08` | Trang chính sách & miễn trừ trách nhiệm (`/privacy`) | `PrivacyPolicyPage.tsx` | Lỗi | Tuyên bố "không tải lên hay chia sẻ ảnh" mâu thuẫn với `POST /api/share` |
| `FR-PUB-09` | Footer hiển thị liên kết, mạng xã hội, chính sách, nút `Back to Top` và số lượng chi nhánh | `Footer.tsx` | Lỗi | Ghi cứng `Hệ thống 24 chi nhánh` thay vì `35` |

### 3.2. Photobooth Engine (`FR-PB`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- | :--- |
| `FR-PB-01` | Màn hình giới thiệu `#photobooth` và yêu cầu quyền camera WebRTC khi bấm `Chụp Hình Ngay` | `IntroStep.tsx`, `usePhotoBooth.ts` | Đạt | Verify live: không có camera sẽ chuyển về màn hình báo lỗi `Thử lại Camera` / `Quay lại` |
| `FR-PB-02` | Chọn layout (`1x4`, `2x2`, `1x1`), thời gian đếm ngược (`3s`/`5s`/`10s`), bật/tắt mirror và Video Recap | `LayoutSelectionStep.tsx`, `DesktopView.tsx`, `MobileView.tsx` | Một phần | Không vào được UI chọn layout/khung khi chưa cấp quyền camera |
| `FR-PB-03` | Mở modal chọn khung lọc theo layout, danh mục và từ khóa | `FrameSelectionModal.tsx` | Lỗi | `useMemo` thiếu dependency `frames`; `CATEGORIES` hardcode (`KEEPSAKE` thừa, thiếu `LOVE`/`GENERAL`) |
| `FR-PB-04` | Chụp theo chuỗi Auto (4 ảnh cho `1x4`/`2x2`, 1 ảnh cho `1x1`) hoặc Chụp tay, có hủy/chụp lại | `usePhotoBooth.ts` | Một phần | `handleManualCapture` đọc `photos.length + 1` từ closure (dễ lệch nếu bấm nhanh liên tiếp) |
| `FR-PB-05` | Quay Video Recap bằng `MediaRecorder` ở 30 fps | `usePhotoBooth.ts` | Một phần | Chưa gọi `URL.revokeObjectURL` khi chụp lại hoặc unmount |
| `FR-PB-06` | Ghép ảnh theo `imageSlots` và xuất JPEG độ phân giải cao (scale tới `2400px`) | `imageExport.ts` | Đạt | Đã đối chiếu logic `object-fit: cover` và fallback vẽ viền/footer |
| `FR-PB-07` | Màn hình kết quả cho phép đổi khung không mất ảnh đã chụp, mở QR Modal, mở Đặt Lịch, Chụp Lại | `ResultStep.tsx` | Đạt | Đã verify trong mã nguồn |

### 3.3. Chia sẻ QR (`FR-SH`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- | :--- |
| `FR-SH-01` | Xuất ảnh cuối, chuyển video recap (<20MB) sang Base64, gọi `POST /api/share` và render QR bằng `QRCode.toDataURL` | `QRCodeModal.tsx` | Một phần | URL dựng từ `window.location.host` nên không quét được khi dev qua `localhost`; ghi thêm vào `localStorage` dễ đầy quota |
| `FR-SH-02` | Hỗ trợ sao chép link, mở link trực tiếp, tải JPG và tải WebM | `QRCodeModal.tsx` | Đạt | Đối chiếu mã nguồn; biến `shareId` thừa không dùng, icon `Sparkles` bị gắn `animate-spin` |
| `FR-SH-03` | Trang `/share/:id` hiển thị ảnh, video recap (nếu có), hướng dẫn lưu trên iOS, hoặc trạng thái hết hạn 24h | `SharePage.tsx` | Lỗi | Trạng thái lỗi verify live (`href="/"`), nhưng trạng thái tải thành công có `<Link to="/photobooth">` không tồn tại trong `App.tsx`; gọi API 2 lần trong StrictMode |

### 3.4. Đặt lịch chụp studio (`FR-BK`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- | :--- |
| `FR-BK-01` | Khách mở modal đặt lịch từ màn hình kết quả, chọn gói (`70k`/`100k`), chi nhánh, ngày, giờ, ghi chú | `CustomerBookingModal.tsx` | Lỗi | Nhãn vẫn ghi `24 Cơ Sở`; mã đặt hiển thị cho khách (`BK-...`) khác với mã thật backend tạo (`PAL-XXXX`) |
| `FR-BK-02` | Admin tạo lịch đặt tại quầy (Walk-in), lọc theo tab trạng thái, tìm kiếm, đổi trạng thái và xóa | `AdminBookingsPage.tsx` | Một phần | Select trạng thái `ĐÃ XÁC NHẬN` bị xuống 2 dòng ở khung hẹp; `defaultBookings.ts` bị lệch `branchId` so với `branches.ts` |

### 3.5. Admin CMS (`FR-ADM`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- | :--- |
| `FR-ADM-01` | Bảo vệ route `/admin/*`, đăng nhập qua `/admin/login` (có nút demo 1-click) và đăng xuất | `AdminRouteGuard.tsx`, `AdminLoginPage.tsx`, `AdminContext.tsx` | Lỗi | Auth chỉ kiểm tra mật khẩu mẫu ở client-side; backend API không có middleware auth; `AdminUser.password` lưu plaintext |
| `FR-ADM-02` | Dashboard hiển thị trạng thái kết nối API, 4 thẻ KPI, phân bổ chủ đề, lịch mới nhất, khung nổi bật | `AdminDashboardPage.tsx` | Đạt | Verify live: `Full Stack API: Online`, 40 khung, 35 chi nhánh, 5 lịch, `270.000 đ` |
| `FR-ADM-03` | CRUD khung ảnh, chỉnh 8 thông số `customMetrics`, preset `1x4`/`2x2`, upload overlay, live preview | `AdminFramesPage.tsx` | Lỗi | Modal tạo khung thiếu danh mục `GENERAL` (thay bằng `BASIC`/`CUSTOM`); xóa frame built-in xong reload bị `AdminContext` tự chèn lại từ `FRAMES` |
| `FR-ADM-04` | CRUD chi nhánh, thống kê HN/HCM/Tỉnh khác, lọc thành phố, reset gốc | `AdminBranchesPage.tsx` | Một phần | Thiếu ô nhập `lat`/`lng`; offline mode xóa branch xong reload bị reset nếu `length < BRANCHES.length` |
| `FR-ADM-05` | Xuất/nhập JSON backup v1.0 và khôi phục dữ liệu gốc | `AdminSettingsPage.tsx` | Một phần | Text Danger Zone ghi `24 chi nhánh`; text System Info lộ ký tự `*Reactive LocalStorage Data Store*` và sai thực tế khi API đang online |

### 3.6. Backend REST API (`FR-API`)

| Mã | Yêu cầu | Nguồn | Trạng thái | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `FR-API-01` | `GET /api/health` và `POST /api/seed` | `index.ts`, `routes/seed.ts` | Đạt | `/api/seed` chưa bảo vệ auth; `seed.ts` kiểm tra `endsWith("seed.ts")` không chạy trực tiếp từ `dist/seed.js` |
| `FR-API-02` | CRUD `/api/branches` kèm filter `city`/`area`/`search` | `routes/branches.ts` | Đạt | Chưa có auth cho `POST`/`PUT`/`DELETE` |
| `FR-API-03` | CRUD `/api/frames` kèm parse JSON `customMetrics` | `routes/frames.ts` | Một phần | Fallback màu là hex (`#FFFFFF`) khác chuẩn Tailwind class (`bg-white`) ở frontend |
| `FR-API-04` | CRUD `/api/bookings` + `PATCH /:id/status` + sinh mã `PAL-XXXX` | `routes/bookings.ts` | Một phần | Chưa kiểm tra `branchId` tồn tại trước khi `create` |
| `FR-API-05` | `GET /api/stats` trả KPI tổng quan | `routes/stats.ts` | Một phần | `groupBy` chưa filter `where: { isActive: true }` |
| `FR-API-06` | `POST /api/share` và `GET /api/share/:id` TTL 24h | `routes/shares.ts` | Một phần | Lưu in-memory `Map`, mất khi restart, không giới hạn số entry |

---

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)

| Nhóm | Mã | Mục tiêu | Hiện trạng (`2026-12-24`) |
| :--- | :--- | :--- | :--- |
| **Bảo mật** | `NFR-SEC-01` | Hash mật khẩu (`bcrypt`/`argon2`), session/JWT `httpOnly` cookie, middleware auth trên mọi route ghi & `/api/seed` | Chưa đạt (client-side auth, plaintext seed) |
| **Bảo mật** | `NFR-SEC-02` | Giới hạn CORS theo allowlist env, giảm `npm audit` High/Critical về 0 | Chưa đạt (`origin: true`; root 33 vulns, server 6 vulns) |
| **Quyền riêng tư** | `NFR-PRIV-01` | Mô tả trung thực luồng dữ liệu ảnh/video trong `/privacy` và xóa share session đúng TTL 24h | Chưa đạt (mâu thuẫn giữa `/privacy` và `POST /api/share`) |
| **Hiệu năng** | `NFR-PERF-01` | Tài nguyên ảnh nén WebP, không lỗi mạng ngoài, không rò rỉ `ObjectURL` | Một phần (`noise.svg` trả `HTTP 402`, thiếu `revokeObjectURL`, Tailwind Play CDN) |
| **Khả năng tiếp cận** | `NFR-A11Y-01` | Nút chỉ có icon phải có `aria-label`, email dùng `mailto:`, tương phản đạt WCAG AA | Một phần (lightbox `/gallery` thiếu `aria-label`, email text thường) |
| **Đáp ứng (Responsive)** | `NFR-RESP-01` | Không tràn ngang ở `390px`, không che khuất nội dung ở `1015px` và `1440px` | Một phần (`390px` đạt; `1015px` sidebar hover đè nội dung và cắt placeholder) |
| **Độ tin cậy** | `NFR-REL-01` | Dữ liệu chia sẻ QR và chỉnh sửa CMS sống sót sau restart/reload | Một phần (DB bền vững cho Branch/Frame/Booking; Share lưu RAM; bug merge `AdminContext`) |
| **Khả năng bảo trì** | `NFR-MAINT-01` | Có unit/integration/E2E test tối thiểu và CI lint/build tự động | Chưa đạt (chưa có test và CI) |

---

## 5. Mô hình dữ liệu & lưu trữ

### 5.1. Prisma Schema (`server/prisma/schema.prisma`)

- `Branch`: `id` (Int AI PK), `name`, `area`, `city`, `address`, `lat?`, `lng?`, `isActive` (default `true`), `createdAt`, `updatedAt`.
- `Frame`: `id` (String PK), `name`, `layout`, `category`, `color`, `borderColor`, `textColor`, `overlayImage?`, `customMetrics?` (JSON string), `isActive` (default `true`), `createdAt`, `updatedAt`.
- `Booking`: `id` (UUID PK), `code` (Unique), `customerName`, `customerPhone`, `customerEmail`, `branchId` (FK → `Branch.id`), `branchName`, `packageType`, `bookingDate`, `timeSlot`, `status` (default `PENDING`), `totalAmount`, `notes?`, `createdAt`, `updatedAt`.
- `AdminUser`: `id` (UUID PK), `username` (Unique), `password`, `name`, `role` (default `SUPER_ADMIN`), `avatar?`, `createdAt`, `updatedAt`.

### 5.2. Browser `localStorage` Keys
- `has_seen_disclaimer` — cờ đồng ý thông báo pháp lý.
- `photo_palette_admin_auth` — thông tin `AdminUser` phiên demo.
- `photo_palette_admin_frames` — cache danh sách khung ảnh.
- `photo_palette_admin_branches` — cache danh sách chi nhánh.
- `photo_palette_admin_bookings` — cache lịch đặt chụp.
- `pp_share_<id>` — bản sao cục bộ phiên chia sẻ QR (dự phòng khi API offline).

---

## 6. Truy vết lỗi trọng điểm

Tất cả các mục trạng thái **Lỗi** và **Một phần** trong tài liệu này đã được xếp hạng ưu tiên `P0`–`P3` kèm giải pháp cụ thể tại [docs/ROADMAP.md](ROADMAP.md).
