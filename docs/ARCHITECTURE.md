# Kiến trúc hệ thống — Photo Palette

Tài liệu mô tả cấu trúc thành phần, luồng dữ liệu chính, mô hình thực thể (ER) và các giới hạn kiến trúc hiện tại của **Photo Palette**.

---

## 1. Kiến trúc tổng thể

```mermaid
flowchart TB
  subgraph Client["Frontend SPA (React 19 + Vite 6 :5173)"]
    Pub["Trang cong khai (UserLayout)"]
    PB["Photobooth Engine (#photobooth)"]
    Share["Trang QR Share (/share/:id)"]
    Admin["Admin CMS (/admin/*)"]
    Ctx["AdminContext (State + localStorage fallback)"]
    API["src/services/api.ts (fetch /api)"]

    Pub --> Ctx
    PB --> Ctx
    Admin --> Ctx
    Ctx --> API
    Share --> API
    PB --> API
  end

  subgraph Server["Backend API (Express 4 + TS :5000)"]
    Idx["server/src/index.ts (CORS + JSON 50MB)"]
    RBranch["/api/branches"]
    RFrame["/api/frames"]
    RBooking["/api/bookings"]
    RStats["/api/stats"]
    RSeed["/api/seed"]
    RShare["/api/share (In-memory Map, TTL 24h)"]

    Idx --> RBranch
    Idx --> RFrame
    Idx --> RBooking
    Idx --> RStats
    Idx --> RSeed
    Idx --> RShare
  end

  subgraph Data["Persistence"]
    Prisma["Prisma ORM 6 (server/src/prisma.ts)"]
    SQLite["SQLite (server/prisma/dev.db)"]
    LS["Browser localStorage"]
  end

  API -- "HTTP JSON (Vite proxy)" --> Idx
  RBranch --> Prisma
  RFrame --> Prisma
  RBooking --> Prisma
  RStats --> Prisma
  RSeed --> Prisma
  Prisma --> SQLite
  Ctx -. "Fallback khi offline" .-> LS
  Share -. "Fallback pp_share_id" .-> LS
```

---

## 2. Sơ đồ quan hệ dữ liệu (ER Diagram)

```mermaid
erDiagram
  BRANCH ||--o{ BOOKING : "has many"

  BRANCH {
    int id PK
    string name
    string area
    string city
    string address
    float lat
    float lng
    boolean isActive
    datetime createdAt
    datetime updatedAt
  }

  FRAME {
    string id PK
    string name
    string layout
    string category
    string color
    string borderColor
    string textColor
    string overlayImage
    string customMetrics
    boolean isActive
    datetime createdAt
    datetime updatedAt
  }

  BOOKING {
    string id PK
    string code UK
    string customerName
    string customerPhone
    string customerEmail
    int branchId FK
    string branchName
    string packageType
    string bookingDate
    string timeSlot
    string status
    int totalAmount
    string notes
    datetime createdAt
    datetime updatedAt
  }

  ADMIN_USER {
    string id PK
    string username UK
    string password
    string name
    string role
    string avatar
    datetime createdAt
    datetime updatedAt
  }
```

> Ghi chú: `ADMIN_USER` đã có trong schema và seed nhưng hiện chưa được route backend nào truy vấn.

---

## 3. Luồng Photobooth, Export & Chia sẻ QR

```mermaid
sequenceDiagram
  actor U as Nguoi dung
  participant PB as PhotoBooth / usePhotoBooth
  participant Cam as WebRTC MediaStream
  participant Exp as imageExport.ts (Canvas 2D)
  participant QR as QRCodeModal
  participant API as Express /api/share
  actor M as Dien thoai (/share/:id)

  U->>PB: Bam "Chup Hinh Ngay"
  PB->>Cam: getUserMedia({ video })
  alt Tu choi / khong co camera
    Cam-->>PB: DOMException
    PB-->>U: Hien thi loi & nut Thu lai Camera
  else Cap quyen thanh cong
    Cam-->>PB: Stream ready
    U->>PB: Chon layout, frame, countdown, Auto/Chup tay
    PB->>PB: Chup 4 anh (hoac 1) + quay Video Recap (30fps)
    PB->>PB: PROCESSING (2s) -> RESULT
    U->>QR: Bam "Quet Ma QR Nhan Anh & Video"
    QR->>Exp: exportFinalImage(frame, photos)
    Exp-->>QR: High-res JPEG Data URL (max edge 2400px)
    QR->>API: POST /api/share { photoData, videoData, frameName, layout }
    API-->>QR: { shareId } (luu in-memory Map)
    QR->>QR: Luu du phong localStorage & QRCode.toDataURL(shareUrl)
    M->>API: GET /api/share/:id
    API-->>M: { photoData, videoData, frameName, layout }
    M-->>U: Tai anh JPG / video WebM
  end
```

---

## 4. Đồng bộ trạng thái trong `AdminContext`

`AdminContext` là kho dữ liệu trung tâm cho cả trang public (`/about`, `/frames`, photobooth) lẫn `/admin/*`:

1. **Khởi tạo:** Nạp dữ liệu ban đầu từ `localStorage` (nếu có), sau đó merge với `FRAMES` (`src/features/photobooth/data/frames.ts`) qua `aliasMap` để giữ `overlayImage` đóng gói bởi Vite và `customMetrics`.
2. **Đồng bộ backend khi mount:** Gọi song song `api.branches.getAll()`, `api.frames.getAll()`, `api.bookings.getAll()`. Nếu ít nhất một request thành công → bật cờ `isServerConnected = true`.
3. **Cập nhật lạc quan (Optimistic Updates):** Các hàm `add*`, `update*`, `delete*` cập nhật React state trước rồi gọi API nền; lỗi mạng chỉ ghi `console.warn` và giữ state cục bộ.
4. **Hạn chế hiện hữu cần lưu ý:**
   - Khi xóa một frame built-in trên server, lần `refreshFromBackend()` kế tiếp sẽ tự chèn lại frame đó từ mảng `FRAMES`.
   - Khi xóa một branch offline rồi reload, điều kiện `parsed.length >= BRANCHES.length` sẽ tự nạp lại đủ 35 chi nhánh gốc.
   - `addBooking` không trả về `Booking` thật từ server nên `CustomerBookingModal` tự tạo mã tạm `BK-...`, lệch với mã `PAL-XXXX` lưu trong DB.
   - Do API `/api/frames` chưa lưu file overlay nhị phân, ảnh của 40 frame mặc định vẫn phụ thuộc static import từ `src/assets/frames/`.

---

## 5. Ranh giới bảo mật & triển khai

- **Auth & RBAC:** Chưa triển khai server-side. `AdminRouteGuard` chỉ kiểm tra state trong `localStorage`.
- **CORS & Body Limit:** `server/src/index.ts` đang dùng `cors({ origin: true, credentials: true })` và `express.json({ limit: "50mb" })` (để nhận Base64 video recap).
- **Deploy frontend/backend tách rời:** `vercel.json` rewrite mọi đường dẫn về `/index.html`, và `src/services/api.ts` gọi đường dẫn tương đối `/api`. Khi deploy tách biệt cần thêm biến môi trường `VITE_API_URL` hoặc reverse proxy `/api`.
