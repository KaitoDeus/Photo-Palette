import { Router, Request, Response, NextFunction } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { env } from "../config/env.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { notifyBookingCreated } from "../services/notifyBooking.js";
import { PACKAGE_PRICES } from "../utils/parsers.js";

export const bookingRouter = Router();

const createBookingSchema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\s()-]{8,15}$/, "Số điện thoại không hợp lệ."),
  customerEmail: z.string().trim().optional(),
  branchId: z.coerce.number().int().positive(),
  branchName: z.string().trim().optional(),
  serviceType: z.enum(["PHOTOBOOTH", "SELFBOOTH"]).optional(),
  packageType: z.enum(["SMALL_70K", "LARGE_100K", "NINE_CUT_150K"]),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày chụp phải theo dạng YYYY-MM-DD."),
  timeSlot: z.string().trim().min(3),
  notes: z.string().trim().max(500).nullable().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]),
});

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "PAL-";
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// GET /api/bookings/availability?branchId=1&date=YYYY-MM-DD (Public aggregate — zero PII)
bookingRouter.get(
  "/availability",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const branchId = Number.parseInt(String(req.query.branchId || ""), 10);
      const date = String(req.query.date || "");

      if (Number.isNaN(branchId) || branchId <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        res.status(400).json({
          success: false,
          message: "Tham số branchId hoặc date (YYYY-MM-DD) không hợp lệ.",
        });
        return;
      }

      const activeBookings = await prisma.booking.groupBy({
        by: ["timeSlot"],
        where: {
          branchId,
          bookingDate: date,
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
        _count: { timeSlot: true },
      });

      const bookedBySlot: Record<string, number> = {};
      for (const row of activeBookings) {
        bookedBySlot[row.timeSlot] = row._count.timeSlot;
      }

      res.json({
        success: true,
        data: {
          branchId,
          date,
          capacity: env.BOOKING_SLOT_CAPACITY,
          bookedBySlot,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/bookings (Protected — contains customer PII)
bookingRouter.get("/", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { branchId, status, serviceType, date, search } = req.query;
    const whereClause: Record<string, unknown> = {};

    if (branchId && branchId !== "ALL") {
      const bId = Number.parseInt(String(branchId), 10);
      if (!Number.isNaN(bId)) whereClause.branchId = bId;
    }
    if (status && status !== "ALL") {
      whereClause.status = status;
    }
    if (serviceType && typeof serviceType === "string" && serviceType !== "ALL") {
      whereClause.serviceType = serviceType;
    }
    if (date && typeof date === "string") {
      whereClause.bookingDate = date;
    }
    if (search && typeof search === "string") {
      whereClause.OR = [
        { code: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id (Protected)
bookingRouter.get("/:id", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: String(req.params.id) },
      include: { branch: true },
    });

    if (!booking) {
      res.status(404).json({ success: false, message: "Không tìm thấy lịch đặt." });
      return;
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings (Public booking creation — authoritative server pricing)
bookingRouter.post(
  "/",
  bookingLimiter,
  validateBody(createBookingSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createBookingSchema>;

      const branch = await prisma.branch.findUnique({
        where: { id: body.branchId },
      });
      if (!branch) {
        res.status(400).json({
          success: false,
          message: "Chi nhánh đã chọn không tồn tại.",
        });
        return;
      }

      const pkg = PACKAGE_PRICES[body.packageType];
      if (pkg.serviceType === "SELFBOOTH" && !branch.serviceTypes.includes("SELFBOOTH")) {
        res.status(400).json({
          success: false,
          message: "Chi nhánh này chưa hỗ trợ dịch vụ Selfbooth.",
        });
        return;
      }

      const activeCount = await prisma.booking.count({
        where: {
          branchId: branch.id,
          bookingDate: body.bookingDate,
          timeSlot: body.timeSlot,
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
      });

      if (activeCount >= env.BOOKING_SLOT_CAPACITY) {
        res.status(409).json({
          success: false,
          message: "Khung giờ này đã kín chỗ tại chi nhánh đã chọn. Vui lòng chọn giờ khác.",
        });
        return;
      }

      let code = generateBookingCode();
      let existing = await prisma.booking.findUnique({ where: { code } });
      while (existing) {
        code = generateBookingCode();
        existing = await prisma.booking.findUnique({ where: { code } });
      }

      const created = await prisma.booking.create({
        data: {
          code,
          customerName: body.customerName,
          customerPhone: body.customerPhone,
          customerEmail: body.customerEmail || "",
          branchId: branch.id,
          branchName: branch.name,
          serviceType: pkg.serviceType,
          packageType: body.packageType,
          bookingDate: body.bookingDate,
          timeSlot: body.timeSlot,
          status: "PENDING",
          totalAmount: pkg.amount,
          notes: body.notes || null,
        },
      });

      // Fire-and-forget webhook notification (Email/Zalo relay when configured)
      void notifyBookingCreated({
        id: created.id,
        code: created.code,
        customerName: created.customerName,
        customerPhone: created.customerPhone,
        branchId: created.branchId,
        branchName: created.branchName,
        serviceType: created.serviceType,
        packageType: created.packageType,
        bookingDate: created.bookingDate,
        timeSlot: created.timeSlot,
        totalAmount: created.totalAmount,
      });

      res.status(201).json({
        success: true,
        message: "Đặt lịch chụp thành công.",
        data: created,
      });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/bookings/:id/status (Protected)
bookingRouter.patch(
  "/:id/status",
  requireAuth,
  validateBody(updateStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.body as z.infer<typeof updateStatusSchema>;
      const updated = await prisma.booking.update({
        where: { id: String(req.params.id) },
        data: { status },
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/bookings/:id (Protected)
bookingRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await prisma.booking.delete({ where: { id: String(req.params.id) } });
      res.json({ success: true, message: "Đã xóa lịch đặt thành công." });
    } catch (err) {
      next(err);
    }
  },
);
