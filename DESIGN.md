# DESIGN.md — Photo Palette Season 2

Ngôn ngữ thiết kế **Editorial Scrapbook** của **Photo Palette Season 2** — bảng màu giấy ấm gallery kết hợp nhấn đỏ burgundy và xanh băng mùa đông cho Selfbooth, ưu tiên độ thoáng, ít chữ và hình ảnh studio thật.

---

## 1. Thế giới thị giác (Visual World)

- **Bề mặt (Surface):** Gallery giấy ấm `#FAF8F5` (`--color-paper`) cho nền chính, trắng tinh `#FFFFFF` (`--color-surface`) cho thẻ/modal/header/footer, nền phụ `#F3F0EB` (`--color-subtle`).
- **Tương phản chữ:** Mực than `#1C1917` (primary), đá xám ấm `#57534E` (secondary, contrast > 7:1 trên `#FAF8F5`), xám dịu `#78716C` (metadata >= 4.5:1 trên `#FFFFFF`).
- **Màu nhấn (Accent):** Burgundy `#8B1E28` (`hover: #6F1720`, tint `#F7EBEC`) cho hành động chính, mục đang chọn và focus ring.
- **Màu nhấn phụ (Selfbooth / Winter):** Frost Ink `#2B4C65` trên `#EBF2F7` (viền `#CBDBE8`) cho dịch vụ **Selfbooth** và hộp thông tin.
- **Mùa lễ hội (Pine):** `#1E4432` trên `#ECF3EF` cho giờ mở khuya / sự kiện mùa đông.
- **Tín hiệu ngữ nghĩa (Semantic):** Xanh lá đậm `#166534` / `#ECFDF3` (xác nhận/online), vàng nâu `#92400E` / `#FEF3C7` (chờ duyệt/cảnh báo), đỏ `#991B1B` / `#FEF2F2` (lỗi/hủy).
- **Đường viền:** Hairline 1px `#E7E5E0`. Chỉ dùng **một** cơ chế tạo lớp (border phẳng cho card thường; shadow nhẹ chỉ dành cho modal/popover).

## 2. Typography

- **Sans chính (`--font-sans`):** `Be Vietnam Pro` — weight `400`, `500`, `600` (tránh `700–900` nặng thô, tránh gradient text).
- **Script điểm nhấn (`--font-script`):** `Dancing Script` — chỉ dùng ngắn cho wordmark thương hiệu (`Photo Palette` tại Hero).
- **Monospace dữ liệu (`--font-mono`, `.font-mono-meta`):** `JetBrains Mono` (`tabular-nums`) — chỉ dùng cho dữ liệu/số đo thật (số liệu Stats, giá, ngày tháng, mã `PAL-XXXX`, kích thước khung `1x4`, `6-cut`, `9-cut`).

## 3. Khoảng cách, Bo góc & Chuyển động

- **Lưới:** bội số `4px`. Chiều dài dòng mô tả tối đa `46–65ch`.
- **Bo góc:** controls/inputs/buttons `8px` (`rounded-lg`), cards `12px–16px` (`rounded-xl` / `rounded-2xl`), avatar initials `9999px`.
- **Chuyển động UI:** chỉ transition `color`, `background-color`, `border-color`, `opacity`, `transform` (`150–250ms cubic-bezier(0.22, 1, 0.36, 1)`). Không dùng `animate-pulse` trang trí, `animate-bounce`, hay `transition-all`.
- **Lớp nền 3D (Three.js — chỉ trang chủ `/`):**
  - Tải lazy (`React.lazy` + chunk riêng `ThreePhotoBackdrop`), tắt hẳn trên mobile `< 768px`, dừng ở nền `#FFFFFF` đặc của `#photobooth` và `Footer`.
  - Chỉ dùng ảnh mẫu studio thật dựng dạng tấm giấy in matte hòa sương `#FAF8F5`, bố trí dọc 2 hành lang rìa trái/phải (`|x| > 4.5`) để chữ ở giữa luôn sắc nét.
  - Damped scroll parallax + tilt theo vận tốc cuộn + **idle sleep** khi dừng cuộn, tạm dừng khi ẩn tab và tôn trọng `prefers-reduced-motion: reduce` (render 1 frame tĩnh).

## 4. Quy tắc từ chối ("Unslop" Guardrails)

- Không dùng nhãn trang trí kiểu ngoặc/gạch chéo (`(season 2)`, `<selfbooth>`, `/01/`, `/frame archive/`).
- Không lặp câu subtext giải thích hiển nhiên dưới tiêu đề section; giữ tối đa 2–3 lớp thông tin ngắn mỗi card.
- Không dùng emoji làm icon UI (dùng `lucide-react` stroke `1.5–1.8` thống nhất).
- Không dùng gradient nền nhiều màu, gradient text, chấm tròn phát sáng giả "live/online", hay ảnh phong cảnh stock giả làm avatar.
- Mọi nút chỉ có icon bắt buộc có `aria-label`. Mọi input có label rõ ràng và focus ring `#8B1E28`.
