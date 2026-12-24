# Quy trình phát triển & vận hành (Process)

Tài liệu mô tả quy trình phát triển phần mềm có AI hỗ trợ, kiểm thử trên trình duyệt, thao tác dữ liệu (frame/chi nhánh/DB) và phát hành cho **Photo Palette**.

---

## 1. Vòng đời phát triển (SDLC với AI)

```mermaid
flowchart LR
  P1["1. Phan tich & Ke hoach"] --> P2["2. Tao nhanh"]
  P2 --> P3["3. Trien khai cung Skill"]
  P3 --> P4["4. Kiem tra tinh (Lint/Build)"]
  P4 --> P5["5. QA tren Trinh duyet"]
  P5 --> P6["6. Review Diff & Tai lieu"]
  P6 --> P7["7. Merge & Cap nhat History"]
```

1. **Phân tích & kế hoạch:** Đối chiếu yêu cầu với [docs/SRS.md](SRS.md) và [docs/ROADMAP.md](ROADMAP.md); đọc các ràng buộc trong [AGENTS.md](../AGENTS.md). Với thay đổi lớn (auth, migration DB, redesign UI), thống nhất phương án trước khi sửa code.
2. **Tạo nhánh:** Dùng tiền tố chuẩn (`feat/`, `fix/`, `refactor/`, `docs/`, `style/`, `perf/`, `chore/`).
3. **Triển khai cùng AI & Skills:** Kích hoạt đúng skill trong `.agents/skills/` (xem bảng mục 3 bên dưới). Giữ diff gọn, đúng phạm vi.
4. **Kiểm tra tĩnh:**
   ```powershell
   npm run lint
   npm run build
   npm run server:build
   ```
5. **QA trên trình duyệt:** Chạy `npm run dev:full` và duyệt các route bị ảnh hưởng (xem mục 5).
6. **Review & tài liệu:** Con người rà soát toàn bộ `git diff`, cập nhật `SRS.md`, `ROADMAP.md`, `HISTORY.md` nếu đổi hành vi/schema/API.
7. **Merge & phát hành:** Commit theo Conventional Commits, build kiểm tra lần cuối, tag phiên bản khi sẵn sàng.

---

## 2. Quy trình thao tác dữ liệu thường gặp

### 2.1. Thêm khung ảnh (Frame) mới
1. Nén file overlay sang `.webp` nền trong suốt ở các lỗ ảnh và đặt vào `src/assets/frames/`.
2. Đo kích thước gốc (`w`, `h`) và tọa độ pixel từng lỗ ảnh (`x`, `y`, `w`, `h`).
3. Import và thêm entry vào `FRAMES` trong `src/features/photobooth/data/frames.ts` (đảm bảo `category` hợp lệ: `GENERAL`, `LOVE`, `VALENTINE`, `TET HOLIDAY`, `BIRTHDAY`, `8/3`).
4. Thêm metadata cùng `id`, `name`, `layout`, `category`, `color`, `borderColor`, `textColor` vào `INITIAL_FRAMES` trong `server/src/seed.ts`.
5. Chạy `npm run server:seed` và kiểm tra trực quan ở `/frames` (cả `Khung Gốc` và `Xem trước`) lẫn `/admin/frames`.

### 2.2. Thêm hoặc cập nhật chi nhánh
1. Lấy tọa độ `lat`/`lng` chính xác từ Google Maps.
2. Cập nhật đồng thời `src/data/branches.ts` và `server/src/seed.ts`.
3. Chạy `npm run server:seed`.
4. Kiểm tra lọc 2 cấp Tỉnh/TP → Quận/Huyện và pin Google Maps trên `/about`, đồng thời xác nhận số lượng hiển thị trên Footer, `CustomerBookingModal`, `/admin/branches` và `/admin/settings`.

### 2.3. Thay đổi Prisma Schema (`server/prisma/schema.prisma`)
- **Môi trường dev hiện tại (SQLite):**
  ```powershell
  npm --prefix server run prisma:generate
  npm --prefix server run prisma:push
  npm --prefix server run prisma:seed
  ```
- **Khi nâng cấp production (PostgreSQL):** chuyển sang `prisma migrate dev` / `prisma migrate deploy` để có lịch sử migration có thể rollback; không dùng `prisma db push` trên production.
- **Lưu ý phiên bản:** giữ cú pháp **Prisma 6** cho tới khi có task nâng cấp major riêng.

### 2.4. Sao lưu & khôi phục dữ liệu CMS
1. Trước khi seed lại hoặc dọn dẹp DB, vào `/admin/settings` → **Tải File Backup (.json)** để lưu bản chụp `frames`, `branches`, `bookings`.
2. Nếu cần phục hồi file SQLite local: dừng backend, sao chép file `server/prisma/dev.db` dự phòng rồi khởi động lại.
3. Không dùng nút **Khôi Phục Toàn Bộ** trên môi trường có dữ liệu thật khi chưa backup.

---

## 3. Quy trình dùng AI Skills hiệu quả

| Loại công việc | Chuỗi skill đề xuất | Đầu ra mong đợi |
| :--- | :--- | :--- |
| Làm sạch / nâng cấp giao diện | `impeccable` (`critique` / `audit`) → `unslop` (9 pass) → `web-design-guidelines` | Giảm slop (glow/blob/emoji), chuẩn spacing/type/color, đạt a11y |
| Migration CSS sang Tailwind v4 | `tailwind-design-system` → `impeccable` (`document` / `extract`) | Loại bỏ Play CDN, sinh `DESIGN.md` và token CSS |
| Tối ưu React & refactor state | `vercel-react-best-practices` + `vercel-composition-patterns` | Giảm re-render, sửa dependency hook, tách `AdminContext` rõ ràng |
| Sửa API Express & bảo mật Auth | `nodejs-backend-patterns` + `auth-implementation-patterns` | Middleware auth/RBAC, bcrypt/argon2, validation (Zod), CORS allowlist |
| Đồng bộ Type frontend–backend | `typescript-advanced-types` | Contract type chặt chẽ, giảm `any` |

**Nguyên tắc bắt buộc khi dùng AI:**
- Luôn rà soát an toàn trước khi cài thêm bất kỳ skill/plugin bên ngoài nào.
- Đọc lại diff ở vùng bảo mật, thanh toán/giá gói (`70k`/`100k`), `localStorage` và logic xóa dữ liệu.
- Lưu trữ phiên làm việc dài gọn gàng (tách theo đầu việc nhỏ, kiểm tra sớm).

---

## 4. Quy trình QA trên trình duyệt

Kiểm tra các mục sau trước khi merge thay đổi UI/route:

| Viewport | Nội dung cần kiểm tra |
| :--- | :--- |
| **Desktop (`1440x900`)** | Landing page, DisclaimerModal, `/about` (filter + iframe map), `/gallery` (lightbox), `/frames` (filter + preview), `/contact`, `/privacy`, `/share/<id>`, `/admin/*` |
| **Laptop (`~1015px`)** | Hover mở sidebar trái không đè cắt tiêu đề/input trên `/gallery` và `/frames`; bảng `/admin/bookings` không vỡ badge |
| **Mobile (`390x844`)** | Bottom navbar `64px` tự ẩn/hiện khi scroll, không tràn ngang (`scrollWidth <= clientWidth`) |

**Tình huống đặc biệt cần ghi rõ trong báo cáo QA:**
- **Không có camera:** `#photobooth` dừng ở màn `permissionDenied`; cần thiết bị có camera thật để nghiệm thu luồng chụp/Video Recap/QR end-to-end.
- **Chế độ Offline Backend:** tắt server `:5000` và xác nhận badge `/admin` chuyển `Chế độ Offline (Local)` và dữ liệu fallback vẫn hiển thị.
- **Console & Network:** đảm bảo không có `4xx/5xx` bất thường (trừ test URL share hết hạn `404` và `noise.svg 402` đang chờ xử lý ở P1).

---

## 5. Checklist phát hành (Release)

- [ ] Toàn bộ mục **P0** liên quan đến bảo mật/luồng gãy trong [docs/ROADMAP.md](ROADMAP.md) đã được giải quyết (nếu phát hành public).
- [ ] `npm run lint`, `npm run build`, `npm run server:build` đều pass.
- [ ] Đã kiểm thử lại luồng đặt lịch, chia sẻ QR trên điện thoại thật (cùng LAN hoặc domain staging), và CRUD trong Admin CMS.
- [ ] Đã cấu hình biến môi trường production (`PORT`, `DATABASE_URL`, `VITE_API_URL`, CORS allowlist, auth secret).
- [ ] Đã cập nhật [docs/HISTORY.md](HISTORY.md) và tạo tag phiên bản Git.
- [ ] Đã sao lưu database trước khi deploy schema mới.
