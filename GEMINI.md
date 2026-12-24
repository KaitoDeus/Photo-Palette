# GEMINI.md

Điểm vào cấu hình dành riêng cho **Google Antigravity / Gemini** khi làm việc trên dự án **Photo Palette** (`d:\Photo-Palette`).

> Quy tắc kỹ thuật, lệnh build, bất biến mã nguồn và danh sách skill dùng chung cho mọi AI agent được duy trì duy nhất tại [AGENTS.md](AGENTS.md). Đọc file đó trước để tránh lệch thông tin.

---

## 1. Cấu hình Workspace ưu tiên

Workspace này có thư mục `.agents/` được ưu tiên **cao hơn** cấu hình global (`~/.gemini/config/` và `~/.agents/`):

- **Skills (`.agents/skills/`):** 11 skill đã rà soát an toàn (`unslop`, `impeccable`, `vercel-react-best-practices`, `web-design-guidelines`, `vercel-composition-patterns`, `nodejs-backend-patterns`, `auth-implementation-patterns`, `typescript-advanced-types`, `tailwind-design-system`, `astryx`, `agent-browser`). Chỉ đọc `SKILL.md` đầy đủ khi tác vụ khớp với domain tương ứng (progressive disclosure). Lưu ý: `astryx` điều phối qua `@astryxdesign/cli` (`0.7.34`, đã cài global); dự án hiện chưa dùng `@astryxdesign/core` nên giữ UI stack hiện tại trừ khi người dùng yêu cầu. Riêng `agent-browser` là discovery stub (`SKILL.md`), cần cài global CLI (`npm i -g agent-browser && agent-browser install`) trước khi gọi lệnh.
- **Plugin (`.agents/plugins/agy-fast/` — v0.4.0):**
  - Cung cấp 5 MCP tool eager (`batch_search`, `apply_edits`, `read_slices`, `quick_outline`, `run_checks`) và `SessionStart` hook.
  - Cấu hình `mcp_config.json` dùng `"command": "node"` để portable giữa các máy. Nếu môi trường GUI trên máy local không nhận `PATH`, chạy:
    ```powershell
    node .agents/plugins/agy-fast/scripts/install.mjs config --node-path auto --target .agents/plugins/agy-fast
    ```
  - Máy chưa cài `ripgrep` (`rg`) sẽ tự động fallback sang Node.js search.

---

## 2. Quy ước vận hành riêng cho Antigravity / Gemini

- **Shell:** Windows PowerShell 5.1 — nối lệnh tuần tự bằng `;` và kiểm tra `$LASTEXITCODE` (không dùng `&&`, `||`, `grep`, `rm -rf`).
- **Tối ưu lượt gọi & context:**
  - Tuân thủ routing rule trong `.agents/plugins/agy-fast/rules/AGENTS.md` (dùng `read_file` cho 1–2 file nhỏ đã biết, `batch_search`/`quick_outline` trước file lớn/chưa rõ, `apply_edits` khi sửa nhiều chỗ/nhiều file, `run_checks` khi chạy nhiều lệnh check độc lập).
  - Không đọc hàng loạt ảnh `.png`/`.webp` trong phiên context dài (`>150k` tokens); nếu cần audit thị giác nhiều trang/screenshot, ủy quyền cho subagent và trả về báo cáo text.
- **Kiểm tra bằng `/browser` (Browser Subagent):**
  - Khi cần duyệt web app local, khởi động `npm run dev:full` dạng daemon trước rồi giao URL `http://localhost:5173` cho browser subagent (không probe port trước bằng `curl`/`netstat`).
  - Trong môi trường headless/không có camera, vào `#photobooth` bấm **"Bắt đầu thiết lập"** sẽ mở được màn chọn layout/khung/filter; chỉ khi bấm **"Bật camera"** mới đi vào thông báo không thể truy cập camera trên thiết bị này.
  - Để kiểm thử giao diện `/admin/*` khi không cấu hình `VITE_ENABLE_DEMO_LOGIN="true"`, đăng nhập bằng tài khoản cục bộ trong `server/.env` và **không** submit tạo/sửa/xóa hoặc bấm **Khôi Phục Gốc** vào database thật nếu người dùng không yêu cầu.
  - Khi truy cập lần đầu các trang trong `UserLayout`, `DisclaimerModal` sẽ chặn cho tới khi tick đồng ý.
  - Bản Season 2 đã gỡ `Background3D.tsx` (`noise.svg` `HTTP 402` không còn tồn tại). Trang `/about` có thể hiển thị `"Đang tải bản đồ..."` khi sandbox trình duyệt chặn iframe `maps.google.com` (nút mở link **Google Maps** ngoài vẫn hoạt động); riêng #36/#37 `"Đang cập nhật địa chỉ"` hiển thị placeholder cục bộ.
- **Tài liệu liên quan:** [README.md](README.md) · [docs/SRS.md](docs/SRS.md) · [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/HISTORY.md](docs/HISTORY.md) · [docs/PROCESS.md](docs/PROCESS.md) · [docs/ROADMAP.md](docs/ROADMAP.md) · [CONTRIBUTING.md](CONTRIBUTING.md).
- **Ngôn ngữ phản hồi:** Mặc định trả lời bằng tiếng Việt rõ ràng, súc tích, giữ nguyên tên định danh/code/đường dẫn file dạng link clickable.

---

## 3. Khi nào cập nhật file tài liệu

- Sửa API, schema Prisma, flow hoặc yêu cầu → cập nhật `docs/SRS.md` và `docs/ARCHITECTURE.md`.
- Hoàn thành nhóm tính năng/fix hoặc phát hành mốc mới → thêm mục vào `docs/HISTORY.md` và gạch đầu dòng đã xong trong `docs/ROADMAP.md`.
- Thêm/bớt skill trong `.agents/` hoặc đổi script/build → cập nhật `AGENTS.md` và `GEMINI.md`.
