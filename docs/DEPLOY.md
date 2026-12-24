# Hướng dẫn triển khai Production (Docker & PostgreSQL)

Môi trường dev cục bộ tiếp tục dùng **SQLite** (`server/prisma/schema.prisma`). Khi triển khai production nhiều instance, dùng bộ **Docker Compose + PostgreSQL 16 + Prisma 6** (`server/prisma/schema.postgresql.prisma`).

## 1. Chạy nhanh bằng Docker Compose

Tạo file `.env` cùng cấp `docker-compose.yml` (không commit file này):

```env
POSTGRES_DB=photopalette
POSTGRES_USER=photopalette
POSTGRES_PASSWORD=<mat-khau-manh>
JWT_SECRET=<chuoi-hex-64-ky-tu-ngau-nhien>
CORS_ORIGINS=https://your-domain.com
VITE_PUBLIC_SHARE_URL=https://your-domain.com
ADMIN_SEED_USERNAME=admin
ADMIN_SEED_PASSWORD=<mat-khau-admin-manh>
BOOKING_SLOT_CAPACITY=3
# Tùy chọn: webhook thông báo Email / Zalo OA
BOOKING_WEBHOOK_URL=
```

Khởi chạy toàn bộ stack:

```bash
docker compose up -d --build
```

Seed dữ liệu ban đầu (chạy 1 lần):

```bash
docker compose exec backend node dist/seed.js
```

## 2. Quy trình Prisma Migrate với PostgreSQL (Prisma 6)

Khi quản lý lịch sử migration chính thức thay cho `db push`:

```bash
cd server
set DATABASE_URL="postgresql://user:pass@host:5432/photopalette?schema=public"
npx prisma migrate dev --name init --schema=./prisma/schema.postgresql.prisma
# Trên server production:
npx prisma migrate deploy --schema=./prisma/schema.postgresql.prisma
```

## 3. Tích hợp thông báo đặt lịch Email / Zalo

Khi thiết lập `BOOKING_WEBHOOK_URL`, mỗi booking mới sẽ bắn HTTP `POST` (fire-and-forget, timeout `4s`) gồm:

```json
{
  "event": "booking.created",
  "timestamp": "2026-12-24T08:00:00.000Z",
  "booking": { "code": "PAL-XXXX", "customerName": "...", "customerPhone": "...", "branchName": "...", "bookingDate": "2026-12-28", "timeSlot": "14:00 - 15:00", "totalAmount": 100000 }
}
```

Bạn có thể nối URL này tới **Zapier / Make / n8n / Zalo OA relay / Resend email worker** để gửi xác nhận tự động cho khách và studio.
