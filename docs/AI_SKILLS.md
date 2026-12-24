# AI Skills & Plugins Guide

Tài liệu này liệt kê các workspace skill và MCP plugin được dùng khi phát triển dự án **Photo Palette** cùng AI coding agent (Antigravity, Codex, Claude Code, Cursor,...).

Thư mục `.agents/` được đưa vào `.gitignore` để giữ repo GitHub gọn nhẹ và phản ánh đúng ngôn ngữ lập trình thực tế của dự án. Khi mới clone repo, bạn có thể cài lại các skill cần thiết theo bảng bên dưới.

---

## 1. Danh sách Skills (`.agents/skills/`)

| Skill | Vai trò trong dự án | Nguồn chính thức |
| :--- | :--- | :--- |
| `unslop` | Làm sạch UI, bỏ glow/blob/emoji/label thừa | `https://github.com/heydamir/unslop` |
| `impeccable` | Audit tương phản, cỡ chữ (`>=11px`), hierarchy & polish UI | `https://github.com/pbakaus/impeccable` |
| `agent-browser` | Tự động hóa & kiểm thử giao diện trình duyệt qua CLI | `https://github.com/vercel-labs/agent-browser` |
| `vercel-react-best-practices` | Tối ưu hiệu năng React, hooks, bundle & lazy loading | `vercel-labs/agent-skills` |
| `vercel-composition-patterns` | Thiết kế component/context/compound patterns | `vercel-labs/agent-skills` |
| `web-design-guidelines` | Review a11y, focus ring, responsive & Web Interface Guidelines | `vercel-labs/agent-skills` |
| `tailwind-design-system` | Design tokens & migration sang Tailwind CSS v4 | `skills.sh` (kiểm duyệt trước khi cài) |
| `nodejs-backend-patterns` | Kiến trúc Express, middleware, Zod validation & CORS | `skills.sh` (kiểm duyệt trước khi cài) |
| `auth-implementation-patterns` | Auth backend thật (`bcrypt`, JWT `httpOnly` cookie, RBAC) | `skills.sh` (kiểm duyệt trước khi cài) |
| `typescript-advanced-types` | Generic & utility types dùng chung frontend–backend | `skills.sh` (kiểm duyệt trước khi cài) |
| `astryx` | Tham chiếu Meta Astryx CLI (tùy chọn) | `@astryxdesign/cli` |

### Lệnh cài đặt nhanh

```powershell
# Skill duyệt web & QA (cần cài thêm CLI global để chạy lệnh)
npx skills add https://github.com/vercel-labs/agent-browser --skill agent-browser -a antigravity --copy -y
npm i -g agent-browser; if ($LASTEXITCODE -eq 0) { agent-browser install }

# Skill thiết kế & làm sạch UI
npx skills add https://github.com/heydamir/unslop -a antigravity --copy -y
npx skills add https://github.com/pbakaus/impeccable -a antigravity --copy -y

# Các skill từ kho chính thức khác (luôn kiểm tra nguồn trước khi chạy)
npx skills add vercel-labs/agent-skills -a antigravity --copy -y
```

## 2. MCP Plugin (`.agents/plugins/agy-fast/`)

- **Nguồn:** `https://github.com/INK-Q/agy-fast` (`v0.4.0`).
- **Chức năng:** gộp nhiều thao tác đọc/tìm/sửa/chạy check vào 1 lượt gọi MCP (`batch_search`, `apply_edits`, `quick_outline`, `read_slices`, `run_checks`).
- **Lưu ý an toàn:** Không cài hoặc chạy script từ skill bên ngoài chưa kiểm duyệt. Không dùng skill `prisma/skills` v7/v8 vì dự án đang dùng **Prisma 6**.
