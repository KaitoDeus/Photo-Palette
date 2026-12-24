# AGENTS.md

Tài liệu chỉ dẫn kỹ thuật chuẩn cho các AI coding agent làm việc trong kho mã nguồn **Photo Palette** (`d:\Photo-Palette`). Áp dụng chung cho Antigravity, Codex, Claude Code, Cursor và các công cụ tương đương.

---

## 1. Nhận diện nhanh dự án

- **Sản phẩm:** Photo Palette — ứng dụng photobooth Hàn Quốc trực tuyến + REST API + Admin CMS.
- **Frontend:** React `19.2.4`, TypeScript `~5.8.2`, Vite `6.4.1`, React Router `v7.13.0`, Tailwind CSS qua Play CDN (`index.html`), `lucide-react`, `qrcode`.
- **Backend (`server/`):** Node.js (`>= 20`), Express `4.21.2`, TypeScript `5.7.3` (strict, `NodeNext`), Prisma ORM `6.19.3` (khai báo `^6.4.1`), SQLite (`server/prisma/dev.db`).
- **Ngôn ngữ giao diện:** Tiếng Việt (trừ tên frame tiếng Anh và tên danh mục `VALENTINE`, `TET HOLIDAY`, `BIRTHDAY`, `8/3`, `LOVE`, `GENERAL`).
- **Hệ điều hành dev thường gặp:** Windows PowerShell 5.1 (không dùng `&&`/`||` hoặc cờ POSIX khi chạy lệnh PowerShell).

---

## 2. Bản đồ tài liệu nguồn chân lý

Đọc tài liệu liên quan trước khi thực hiện thay đổi lớn:

- [README.md](README.md) — tổng quan, thiết lập và script.
- [docs/SRS.md](docs/SRS.md) — yêu cầu chức năng/phi chức năng (FR/NFR) và trạng thái hiện tại.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — kiến trúc, sơ đồ luồng dữ liệu, ER database.
- [docs/PROCESS.md](docs/PROCESS.md) — quy trình dev, QA browser, thêm frame/branch.
- [docs/ROADMAP.md](docs/ROADMAP.md) — danh sách lỗi/nợ kỹ thuật P0–P3.
- [docs/HISTORY.md](docs/HISTORY.md) — lịch sử 75 commit và lý do các quyết định trước đó.
- [CONTRIBUTING.md](CONTRIBUTING.md) — chuẩn commit và review PR.

---

## 3. Lệnh chuẩn (verify & dev)

```powershell
# Cài đặt & DB (khi mới clone)
npm ci
npm --prefix server ci
Copy-Item server\.env.example server\.env
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed

# Chạy dev full-stack (:5173 frontend, :5000 backend)
npm run dev:full

# Kiểm tra trước khi bàn giao
npm run lint
npm run build
npm run server:build

# Format frontend
npm run format
```

> Lưu ý: Hiện chưa có test runner (Vitest/Jest/Playwright). Không tự bịa lệnh `npm test` khi báo cáo.

---

## 4. Bản đồ mã nguồn & bất biến quan trọng

| Khu vực | File trọng tâm | Ràng buộc cần giữ |
| :--- | :--- | :--- |
| Routing & Layout | `src/App.tsx`, `src/components/layout/` | `/share/:id` phải nằm **ngoài** `UserLayout` để không bị `DisclaimerModal` chặn khi quét QR trên điện thoại. |
| Global State & Sync | `src/features/admin/context/AdminContext.tsx` | Là nguồn state chung cho **cả trang public** (`/about`, `/frames`, photobooth) và `/admin/*`. Key `localStorage`: `photo_palette_admin_auth`, `photo_palette_admin_frames`, `photo_palette_admin_branches`, `photo_palette_admin_bookings`. |
| API Client | `src/services/api.ts` | Mọi request REST đi qua `api.*` với `API_BASE_URL = "/api"` (Vite proxy sang `:5000`). |
| Photobooth Engine | `src/features/photobooth/hooks/usePhotoBooth.ts`, `utils/imageExport.ts` | `STRIP_1X4` dùng tỷ lệ `4:3` (`1600x1200`), `PORTRAIT_2X2` và `PORTRAIT_1X1` dùng `1:1` (`1500x1500`). Scale export tối thiểu cạnh dài `2400px`. |
| Dữ liệu Frame | `src/features/photobooth/data/frames.ts`, `server/src/seed.ts` | 40 frame hiện tại (20 cặp `1x4`/`2x2`). Khi thêm/đổi/xóa frame phải đồng bộ **cả 2 file** và đảm bảo `customMetrics.imageSlots` khớp ảnh `.webp` trong `src/assets/frames/`. Không đổi tùy tiện `id` cũ vì `AdminContext` đang giữ `aliasMap`. |
| Dữ liệu Chi nhánh | `src/data/branches.ts`, `server/src/seed.ts`, `src/features/admin/data/defaultBookings.ts` | 35 chi nhánh (ID `1`–`35`). Khi sửa phải đồng bộ `branches.ts` và `seed.ts`; giữ khớp `branchId` với `branchName`. |
| Backend Routes | `server/src/index.ts`, `server/src/routes/*.ts` | ESM NodeNext — mọi import nội bộ TS **bắt buộc** dùng đuôi `.js` (ví dụ `import { prisma } from "../prisma.js"`). |
| Prisma Schema | `server/prisma/schema.prisma`, `server/src/prisma.ts` | Dự án dùng **Prisma 6** (`new PrismaClient()`), **không** dùng cú pháp Prisma 7/8 adapter/config trừ khi người dùng yêu cầu nâng cấp major. |

---

## 5. Điều hướng Workspace Skills (`.agents/`)

Luôn đọc `SKILL.md` của skill liên quan trước khi thực hiện tác vụ thuộc phạm vi đó:

| Tác vụ | Skill ưu tiên |
| :--- | :--- |
| Audit/làm sạch UI "mùi AI" (glow, blob, emoji, pulse, gradient) | `.agents/skills/unslop/SKILL.md` |
| Thiết kế, critique, audit, polish, harden UI | `.agents/skills/impeccable/SKILL.md` |
| Review a11y, form, focus, responsive, Web Interface Guidelines | `.agents/skills/web-design-guidelines/SKILL.md` |
| Tối ưu hiệu năng React, `useEffect`/`useMemo`, bundle, `localStorage` | `.agents/skills/vercel-react-best-practices/SKILL.md` |
| Refactor component phức tạp, context/compound patterns | `.agents/skills/vercel-composition-patterns/SKILL.md` |
| Xây dựng design tokens / migration khỏi Tailwind Play CDN sang v4 | `.agents/skills/tailwind-design-system/SKILL.md` |
| Middleware, error handling, validation, CORS trên Express | `.agents/skills/nodejs-backend-patterns/SKILL.md` |
| Triển khai auth backend thật (bcrypt/argon2, JWT/session, RBAC) | `.agents/skills/auth-implementation-patterns/SKILL.md` |
| Thiết kế generic/utility types dùng chung frontend–backend | `.agents/skills/typescript-advanced-types/SKILL.md` |
| Tham chiếu Meta Astryx design system / CLI `astryx` (chỉ áp dụng khi dự án dùng `@astryxdesign/*` hoặc khi người dùng yêu cầu) | `.agents/skills/astryx/SKILL.md` |
| Tìm kiếm/chỉnh sửa hàng loạt & chạy check nhanh (Antigravity MCP) | `.agents/plugins/agy-fast/` (xem `rules/AGENTS.md` trong plugin) |

---

## 6. Ranh giới an toàn & điều KHÔNG được làm

- **Không** chạy script từ các skill bên ngoài chưa kiểm duyệt (`skills.sh` đang có cảnh báo supply-chain *"LeaderboardCoup"* 12/2026); chỉ cài từ repository chính thức và đọc qua file trước.
- **Không** áp dụng cú pháp **Prisma 7/8** (`prisma.config.ts`, `@prisma/adapter-pg`, `../generated/client`) vào dự án Prisma 6 này.
- **Không** commit `server/.env`, `server/prisma/dev.db`, `node_modules/`, `dist/`, hoặc dữ liệu ảnh cá nhân của người dùng.
- **Không** khẳng định xác thực admin hiện tại là an toàn: auth đang ở client-side và backend ghi dữ liệu chưa có middleware bảo vệ. Khi sửa tính năng liên quan dữ liệu nhạy cảm, luôn giữ rõ giả định này hoặc triển khai auth backend thật theo `auth-implementation-patterns`.
- **Không** tự sửa `package.json` gốc để xóa `sharp`/`jimp` hoặc chạy `npm audit fix --force` nếu chưa được yêu cầu và chưa kiểm tra ảnh hưởng.
- **Không** sửa/đổi tên `id` của frame hoặc chi nhánh đang seed nếu chưa cập nhật đồng bộ `aliasMap` và dữ liệu booking.
- **Không** bỏ qua kiểm chứng bằng browser khi thay đổi giao diện/route; ghi rõ nếu môi trường không có camera (vì `usePhotoBooth` sẽ dừng ở trạng thái `permissionDenied`).

---

## 7. Checklist trước khi hoàn tất tác vụ

1. Đọc đúng file nguồn liên quan, giữ thay đổi tối thiểu đúng phạm vi yêu cầu.
2. Kiểm tra đồng bộ giữa frontend (`src/`) và backend seed (`server/src/seed.ts`) nếu đụng đến frame, branch hoặc booking schema.
3. Chạy `npm run lint`, `npm run build` (nếu sửa `src/`) và `npm run server:build` (nếu sửa `server/`).
4. Kiểm tra thủ công/browser đối với route UI bị ảnh hưởng (desktop, laptop ~1015px nếu sửa sidebar/filter, mobile `390px`).
5. Báo cáo trung thực kết quả lệnh chạy, console error còn tồn tại và file đã sửa.
