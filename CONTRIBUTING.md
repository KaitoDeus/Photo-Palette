# Hướng dẫn đóng góp (Contributing Guide)

Cảm ơn bạn đã quan tâm đóng góp cho **Photo Palette**. Tài liệu này hướng dẫn quy trình thiết lập môi trường, chuẩn code, chuẩn commit và chính sách làm việc cùng AI agent trong dự án.

---

## 1. Yêu cầu & thiết lập môi trường

- **Node.js** `>= 20`, **npm** `>= 9`, **Git**.
- Thiết lập lần đầu:

```powershell
npm ci
npm --prefix server ci
Copy-Item server\.env.example server\.env
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed
npm run dev:full
```

Không commit `server/.env`, `server/prisma/dev.db`, `node_modules/` hoặc `dist/`.

---

## 2. Quy trình nhánh & Commit

### Đặt tên nhánh
- `feat/<mo-ta-ngan>` — tính năng mới (vd: `feat/backend-admin-auth`)
- `fix/<mo-ta-ngan>` — sửa lỗi (vd: `fix/share-photobooth-link`)
- `refactor/<mo-ta-ngan>` — tái cấu trúc không đổi hành vi
- `docs/<mo-ta-ngan>` — cập nhật tài liệu
- `style/<mo-ta-ngan>` — chỉnh giao diện / CSS
- `perf/<mo-ta-ngan>` — tối ưu hiệu năng
- `chore/<mo-ta-ngan>` — cấu hình, dependency, tooling

### Chuẩn Conventional Commits
Theo lịch sử hiện có của repository:

```text
<type>(<scope>): <mô tả ngắn gọn ở dạng mệnh lệnh>
```

Ví dụ:
- `feat(auth): add bcrypt password hashing and jwt middleware for admin api`
- `fix(photobooth): revoke recap video object url on retake and unmount`
- `fix(frames): sync category options in admin frame modal with GENERAL`
- `docs(srs): document qr share privacy implications`

Các `scope` phổ biến: `photobooth`, `frames`, `branches`, `bookings`, `admin`, `backend`, `ui`, `landing`, `about`, `auth`, `docs`.

---

## 3. Quy chuẩn code

- **Frontend (`src/`):**
  - Functional components + React Hooks + TypeScript (hạn chế `any`, xử lý đủ dependency cho `useEffect`/`useMemo`).
  - Định dạng theo `.prettierrc`: dấu ngoặc kép (`"`), có `;`, `trailingComma: "all"`, `printWidth: 80`, thụt 2 space.
  - Dùng `lucide-react` nhất quán, thêm `aria-label` cho nút chỉ có icon.
  - Mọi đường dẫn nội bộ dùng `react-router-dom` `<Link>` hoặc `navigate()` khớp route trong `src/App.tsx`.
- **Backend (`server/src/`):**
  - TypeScript `strict: true`, ESM `NodeNext` (import nội bộ phải có đuôi `.js`).
  - Luôn validate đầu vào và kiểm tra khóa ngoại (`branchId`, ID tồn tại) trước khi gọi Prisma ghi dữ liệu.
  - Giữ tương thích **Prisma 6**; nếu đổi `schema.prisma`, chạy `prisma:generate` và cập nhật `seed.ts` + `docs/SRS.md`.
- **Đồng bộ dữ liệu mặc định:**
  - **Thêm frame mới:** đặt ảnh `.webp` vào `src/assets/frames/` → thêm entry kèm `imageSlots` chính xác vào `src/features/photobooth/data/frames.ts` → thêm metadata tương ứng (cùng `id`, `layout`, `category`) vào `server/src/seed.ts` → chạy lại `npm run server:seed`.
  - **Thêm/sửa chi nhánh:** cập nhật **cả** `src/data/branches.ts` và `server/src/seed.ts` (giữ `lat`/`lng` nếu có) và cập nhật các con số thống kê hiển thị cứng nếu chưa tính động.

---

## 4. Chính sách phát triển có hỗ trợ AI (AI-Assisted Development)

Dự án khuyến khích sử dụng AI coding agent kèm bộ workspace cấu hình sẵn trong `.agents/`, `AGENTS.md` và `GEMINI.md`, nhưng tuân thủ 4 nguyên tắc:

1. **Con người chịu trách nhiệm cuối cùng:** Đọc hiểu toàn bộ diff do AI tạo ra trước khi commit/mở PR; không merge code chưa tự kiểm chứng.
2. **Dùng đúng skill nội bộ:** Tham khảo bảng skill tại [AGENTS.md](AGENTS.md) thay vì dán prompt chung chung.
3. **An toàn chuỗi cung ứng skill:** Không chạy `npx skills add` hay thực thi script từ nguồn lạ chưa kiểm duyệt (đặc biệt lưu ý sự cố *LeaderboardCoup* trên `skills.sh` 12/2026). Chỉ thêm skill từ repo chính thức vào `.agents/skills/` sau khi review toàn bộ file và ghi rõ trong PR.
4. **Minh bạch kiểm thử & bảo mật:** Khi mở PR có AI hỗ trợ, ghi rõ công cụ/skill đã dùng, những phần đã verify bằng lệnh/browser và những phần **chưa** kiểm thử được (ví dụ: test camera thật, test trên iPhone/Android thật).

---

## 5. Checklist trước khi mở Pull Request

- [ ] `npm run lint` không phát sinh lỗi mới.
- [ ] `npm run build` thành công (nếu sửa frontend).
- [ ] `npm run server:build` thành công (nếu sửa backend).
- [ ] Đã kiểm tra giao diện liên quan trên desktop (`1440px`), laptop (`~1015px`) và mobile (`390px`).
- [ ] Không còn `console.error` hay network `4xx/5xx` ngoài dự kiến.
- [ ] Đã cập nhật đồng bộ tài liệu (`README.md`, `docs/SRS.md`, `docs/ROADMAP.md`, `docs/HISTORY.md`) nếu thay đổi hành vi/API/schema.
- [ ] Không commit secret, `.env`, `dev.db` hoặc dữ liệu ảnh cá nhân.

---

## 6. Báo lỗi & bảo mật

- Với lỗi thông thường: mở Issue kèm bước tái hiện, URL/route, viewport, log console/network và ảnh chụp màn hình.
- Với lỗ hổng bảo mật: không đăng thông tin khai thác công khai; liên hệ trực tiếp tác giả qua email trong [README.md](README.md) / [src/pages/ContactPage.tsx](src/pages/ContactPage.tsx).
