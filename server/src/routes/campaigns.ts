import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { formatCampaign } from "../utils/parsers.js";

export const campaignRouter = Router();

const branchRuleSchema = z
  .object({
    scope: z.enum(["ALL", "INCLUDE", "EXCLUDE", "PLUS_ONLY"]),
    branchIds: z.array(z.number().int().positive()).optional(),
    excludeIds: z.array(z.number().int().positive()).optional(),
    note: z.string().optional(),
  })
  .nullable()
  .optional();

const createCampaignSchema = z.object({
  id: z.string().trim().min(2).optional(),
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề chiến dịch."),
  type: z.enum(["PROMO", "LIMITED_SLEEVE", "HOURS", "OPENING", "FRAME_DROP"]),
  badge: z.string().trim().min(1).default("<season 2>"),
  summary: z.string().trim().min(2),
  details: z.string().trim().nullable().optional(),
  startDate: z.string().trim().nullable().optional(),
  endDate: z.string().trim().nullable().optional(),
  branchRule: branchRuleSchema,
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

const updateCampaignSchema = createCampaignSchema.partial();

// GET /api/campaigns
campaignRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, featured, includeInactive } = req.query;
    const whereClause: Record<string, unknown> = {};

    if (includeInactive !== "true") {
      whereClause.isActive = true;
    }
    if (type && typeof type === "string" && type !== "ALL") {
      whereClause.type = type;
    }
    if (featured === "true") {
      whereClause.isFeatured = true;
    }

    const campaigns = await prisma.campaign.findMany({
      where: whereClause,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    const formatted = campaigns.map(formatCampaign);
    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    next(err);
  }
});

// POST /api/campaigns (Protected)
campaignRouter.post(
  "/",
  requireAuth,
  validateBody(createCampaignSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createCampaignSchema>;
      const id =
        body.id ||
        body.title
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "_")
          .replace(/(^_|_$)/g, "") +
          "_" +
          Date.now().toString().slice(-4);

      const created = await prisma.campaign.create({
        data: {
          id,
          title: body.title,
          type: body.type,
          badge: body.badge,
          summary: body.summary,
          details: body.details ?? null,
          startDate: body.startDate ?? null,
          endDate: body.endDate ?? null,
          branchRule: body.branchRule ? JSON.stringify(body.branchRule) : null,
          isFeatured: body.isFeatured,
          isActive: body.isActive,
        },
      });

      res.status(201).json({ success: true, data: formatCampaign(created) });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/campaigns/:id (Protected)
campaignRouter.put(
  "/:id",
  requireAuth,
  validateBody(updateCampaignSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof updateCampaignSchema>;
      const updated = await prisma.campaign.update({
        where: { id: String(req.params.id) },
        data: {
          ...(body.title !== undefined && { title: body.title }),
          ...(body.type !== undefined && { type: body.type }),
          ...(body.badge !== undefined && { badge: body.badge }),
          ...(body.summary !== undefined && { summary: body.summary }),
          ...(body.details !== undefined && { details: body.details }),
          ...(body.startDate !== undefined && { startDate: body.startDate }),
          ...(body.endDate !== undefined && { endDate: body.endDate }),
          ...(body.branchRule !== undefined && {
            branchRule: body.branchRule ? JSON.stringify(body.branchRule) : null,
          }),
          ...(body.isFeatured !== undefined && { isFeatured: body.isFeatured }),
          ...(body.isActive !== undefined && { isActive: body.isActive }),
        },
      });

      res.json({ success: true, data: formatCampaign(updated) });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/campaigns/:id (Protected)
campaignRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await prisma.campaign.delete({ where: { id: String(req.params.id) } });
      res.json({ success: true, message: "Đã xóa chiến dịch." });
    } catch (err) {
      next(err);
    }
  },
);
