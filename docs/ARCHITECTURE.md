# Kiến trúc hệ thống — Photo Palette Season 2

Mô tả cấu trúc thành phần, luồng dữ liệu chính, mô hình thực thể (ER) và ranh giới bảo mật của **Photo Palette Season 2** (`2026-12-24`).

---

## 1. Kiến trúc tổng thể

```mermaid
flowchart TB
  subgraph Client["Frontend SPA (React 19 + Vite 6 + Tailwind v4 :5173)"]
    Pub["Public Routes (/, /about, /campaigns, /frames, /gallery, /contact, /privacy)"]
    PB["Photobooth Engine (#photobooth — Pre-camera + 5 layouts + 5 filters)"]
    Share["Standalone QR Share (/share/:id)"]
    Admin["Admin CMS (/admin/login, /admin/*)"]
    AuthCtx["AuthContext (/api/auth/* cookie)"]
    AdminCtx["AdminContext (branches, frames, concepts, campaigns, bookings)"]
    API["src/services/api.ts (credentials: include)"]

    Pub --> AdminCtx
    PB --> AdminCtx
    Admin --> AuthCtx
    Admin --> AdminCtx
    AuthCtx --> API
    AdminCtx --> API
    Share --> API
    PB --> API
  end

  subgraph Server["Backend API (Express 4 + TS :5000)"]
    App["server/src/app.ts (createApp, helmet, CORS allowlist, cookie-parser)"]
    RAuth["/api/auth (login/logout/me, bcrypt + JWT httpOnly)"]
    RBranch["/api/branches (public GET, requireAuth writes)"]
    RConcept["/api/concepts (public GET, requireAuth writes)"]
    RCampaign["/api/campaigns (public GET, requireAuth writes)"]
    RFrame["/api/frames (public GET, requireAuth writes)"]
    RBooking["/api/bookings (public POST + Zod + server price; requireAuth reads/writes)"]
    RStats["/api/stats"]
    RSeed["/api/seed (requireAuth)"]
    RShare["/api/share (rate-limited, TTL 24h)"]

    App --> RAuth
    App --> RBranch
    App --> RConcept
    App --> RCampaign
    App --> RFrame
    App --> RBooking
    App --> RStats
    App --> RSeed
    App --> RShare
  end

  subgraph Data["Persistence"]
    Prisma["Prisma ORM 6 (server/src/prisma.ts)"]
    SQLite["SQLite (server/prisma/dev.db)"]
    Disk["server/uploads/shares/ (photo + video files)"]
    LS["Browser localStorage (offline cache + has_seen_disclaimer)"]
  end

  API -- "HTTP JSON + Cookie" --> App
  RAuth --> Prisma
  RBranch --> Prisma
  RConcept --> Prisma
  RCampaign --> Prisma
  RFrame --> Prisma
  RBooking --> Prisma
  RStats --> Prisma
  RSeed --> Prisma
  RShare --> Prisma
  RShare --> Disk
  Prisma --> SQLite
  AdminCtx -. "Offline fallback" .-> LS
```

---

## 2. Sơ đồ quan hệ dữ liệu (ER Diagram)

```mermaid
erDiagram
  BRANCH ||--o{ BOOKING : "has many"
  BRANCH ||--o{ BRANCH_CONCEPT : "offers"
  ROOM_CONCEPT ||--o{ BRANCH_CONCEPT : "available at"

  BRANCH {
    int id PK
    string name
    string area
    string city
    string address
    float lat
    float lng
    string tier
    string serviceTypes
    string specialHours
    boolean isActive
  }

  ROOM_CONCEPT {
    string id PK
    string name
    string slug UK
    string serviceType
    string season
    string paletteHex
    string description
    string coverImage
    boolean isActive
  }

  BRANCH_CONCEPT {
    int branchId FK
    string conceptId FK
  }

  CAMPAIGN {
    string id PK
    string title
    string type
    string badge
    string summary
    string details
    string startDate
    string endDate
    string branchRule
    boolean isFeatured
    boolean isActive
  }

  FRAME {
    string id PK
    string name
    string layout
    string category
    string serviceType
    string edition
    string color
    string borderColor
    string textColor
    string overlayImage
    string customMetrics
    boolean isActive
  }

  BOOKING {
    string id PK
    string code UK
    string customerName
    string customerPhone
    string customerEmail
    int branchId FK
    string branchName
    string serviceType
    string packageType
    string bookingDate
    string timeSlot
    string status
    int totalAmount
    string notes
  }

  SHARE_SESSION {
    string id PK
    string photoPath
    string videoPath
    string frameName
    string layout
    datetime expiresAt
    datetime createdAt
  }

  ADMIN_USER {
    string id PK
    string username UK
    string password
    string name
    string role
    string avatar
  }
```

---

## 3. Luồng Photobooth & Chia sẻ QR bền vững

1. **Pre-camera Setup:** Người dùng chọn `layout` (`1x4`, `2x2`, `1x1`, `6-cut`, `9-cut`), `frame`, `filter` (`Gốc`, `Film Warm`, `B&W Classic`, `Cool Winter`, `Vintage Red`), `countdown` và `Video Recap` ngay trước khi xin quyền camera WebRTC.
2. **Capture & Export:** `usePhotoBooth` quản lý `isCameraActive`, `photosCountRef`, `URL.revokeObjectURL` khi chụp lại/unmount. `imageExport.ts` xuất JPEG tối thiểu cạnh dài `2400px` dùng chung `computeFrameSlots()` với preview.
3. **QR Share:** `QRCodeModal` gọi `POST /api/share` → `shareStorage.ts` ghi file ảnh/video thật vào `server/uploads/shares/` + tạo bản ghi `ShareSession` trong SQLite (TTL `24h`). `/share/:id` gọi `GET /api/share/:id` và tải media qua `/api/share/:id/photo` & `/api/share/:id/video`. Startup + interval `30 phút` gọi `cleanupExpiredShares()`.

---

## 4. Ranh giới bảo mật & cấu hình triển khai

- **Auth & RBAC:** `POST /api/auth/login` xác thực bằng `bcryptjs.compare`, ký JWT lưu trong `httpOnly` cookie (`SameSite=Lax`). Middleware `requireAuth` bảo vệ toàn bộ route ghi (`branches`, `concepts`, `campaigns`, `frames`, `bookings`), `GET /api/bookings` (chứa PII) và `POST /api/seed`.
- **Booking công khai:** `POST /api/bookings` mở cho khách nhưng validate bằng **Zod v4**, kiểm tra tồn tại `branchId`, hỗ trợ 3 gói (`SMALL_70K`, `LARGE_100K`, `NINE_CUT_150K`) và tính giá `totalAmount` hoàn toàn phía server.
- **CORS & Hardening:** `helmet`, `CORS_ORIGINS` allowlist, `express-rate-limit` (login, booking, share), limit JSON `2mb` (`32mb` riêng cho `POST /api/share`), `errorHandler` tập trung.
- **Frontend/Backend tách rời:** Cấu hình qua `.env` (`VITE_API_URL`, `VITE_PUBLIC_SHARE_URL`) và `server/.env` (`JWT_SECRET`, `CORS_ORIGINS`, `ADMIN_SEED_USERNAME`, `ADMIN_SEED_PASSWORD`, `SHARE_TTL_HOURS`, `SHARE_UPLOAD_DIR`).
