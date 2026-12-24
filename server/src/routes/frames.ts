import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { formatFrame } from "../utils/parsers.js";

export const frameRouter = Router();

const createFrameSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1, "Vui lòng nhập tên khung."),
  layout: z.enum(["1x4", "2x2", "1x1", "6-cut", "9-cut"]),
  category: z.string().trim().min(1, "Vui lòng nhập danh mục."),
  serviceType: z.enum(["PHOTOBOOTH", "SELFBOOTH"]).default("PHOTOBOOTH"),
  edition: z.string().trim().nullable().optional(),
  color: z.string().default("bg-white"),
  borderColor: z.string().default("border-stone-200"),
  textColor: z.string().default("text-stone-800"),
  overlayImage: z.string().nullable().optional(),
  customMetrics: z.record(z.string(), z.unknown()).nullable().optional(),
});

const updateFrameSchema = createFrameSchema.partial().extend({
  isActive: z.boolean().optional(),
});

// GET /api/frames
frameRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, layout, serviceType, edition, search } = req.query;

    const whereClause: Record<string, unknown> = { isActive: true };

    if (category && typeof category === "string" && category !== "ALL") {
      whereClause.category = category;
    }
    if (layout && typeof layout === "string" && layout !== "ALL") {
      whereClause.layout = layout;
    }
    if (serviceType && typeof serviceType === "string" && serviceType !== "ALL") {
      whereClause.serviceType = serviceType;
    }
    if (edition && typeof edition === "string" && edition !== "ALL") {
      whereClause.edition = edition;
    }
    if (search && typeof search === "string") {
      whereClause.OR = [
        { name: { contains: search } },
        { category: { contains: search } },
        { edition: { contains: search } },
      ];
    }

    const frames = await prisma.frame.findMany({
      where: whereClause,
      orderBy: { createdAt: "asc" },
    });

    const formatted = frames.map(formatFrame);
    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    next(err);
  }
});

// GET /api/frames/:id
frameRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const frame = await prisma.frame.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!frame) {
      res.status(404).json({ success: false, message: "Không tìm thấy khung ảnh." });
      return;
    }
    res.json({ success: true, data: formatFrame(frame) });
  } catch (err) {
    next(err);
  }
});

// POST /api/frames (Protected)
frameRouter.post(
  "/",
  requireAuth,
  validateBody(createFrameSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createFrameSchema>;
      const frameId =
        body.id ||
        body.name
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "-")
          .replace(/-+/g, "-") +
          "-" +
          Date.now();

      const created = await prisma.frame.create({
        data: {
          id: frameId,
          name: body.name,
          layout: body.layout,
          category: body.category,
          serviceType: body.serviceType,
          edition: body.edition ?? null,
          color: body.color,
          borderColor: body.borderColor,
          textColor: body.textColor,
          overlayImage: body.overlayImage || null,
          customMetrics: body.customMetrics ? JSON.stringify(body.customMetrics) : null,
        },
      });

      res.status(201).json({ success: true, data: formatFrame(created) });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/frames/:id (Protected)
frameRouter.put(
  "/:id",
  requireAuth,
  validateBody(updateFrameSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof updateFrameSchema>;
      const updated = await prisma.frame.update({
        where: { id: String(req.params.id) },
        data: {
          ...(body.name !== undefined && { name: body.name }),
          ...(body.layout !== undefined && { layout: body.layout }),
          ...(body.category !== undefined && { category: body.category }),
          ...(body.serviceType !== undefined && { serviceType: body.serviceType }),
          ...(body.edition !== undefined && { edition: body.edition }),
          ...(body.color !== undefined && { color: body.color }),
          ...(body.borderColor !== undefined && { borderColor: body.borderColor }),
          ...(body.textColor !== undefined && { textColor: body.textColor }),
          ...(body.overlayImage !== undefined && { overlayImage: body.overlayImage }),
          ...(body.customMetrics !== undefined && {
            customMetrics: body.customMetrics ? JSON.stringify(body.customMetrics) : null,
          }),
          ...(body.isActive !== undefined && { isActive: body.isActive }),
        },
      });

      res.json({ success: true, data: formatFrame(updated) });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/frames/:id (Protected)
frameRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await prisma.frame.delete({ where: { id: String(req.params.id) } });
      res.json({ success: true, message: "Đã xóa khung ảnh thành công." });
    } catch (err) {
      next(err);
    }
  },
);
