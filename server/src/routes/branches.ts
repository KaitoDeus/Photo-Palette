import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { formatBranch } from "../utils/parsers.js";

export const branchRouter = Router();

const specialHoursSchema = z
  .object({
    label: z.string().trim().min(1),
    dateRange: z.string().trim().min(1),
    closeTime: z.string().trim().min(1),
  })
  .nullable()
  .optional();

const createBranchSchema = z.object({
  name: z.string().trim().min(2, "Tên chi nhánh tối thiểu 2 ký tự."),
  area: z.string().trim().optional(),
  city: z.string().trim().min(2, "Vui lòng nhập tỉnh/thành phố."),
  address: z.string().trim().min(2, "Vui lòng nhập địa chỉ chi nhánh."),
  lat: z.union([z.number(), z.string()]).nullable().optional(),
  lng: z.union([z.number(), z.string()]).nullable().optional(),
  tier: z.enum(["STANDARD", "PLUS"]).default("STANDARD"),
  serviceTypes: z.array(z.enum(["PHOTOBOOTH", "SELFBOOTH"])).min(1).default(["PHOTOBOOTH"]),
  specialHours: specialHoursSchema,
  conceptIds: z.array(z.string()).optional(),
});

const updateBranchSchema = createBranchSchema.partial().extend({
  isActive: z.boolean().optional(),
});

function parseCoord(value: number | string | null | undefined): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const num = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(num) ? num : null;
}

// GET /api/branches
branchRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { city, area, search, serviceType, tier, concept } = req.query;

    const whereClause: Record<string, unknown> = {
      isActive: true,
    };

    if (city && typeof city === "string" && city !== "ALL") {
      whereClause.city = city;
    }
    if (area && typeof area === "string" && area !== "ALL") {
      whereClause.area = area;
    }
    if (tier && typeof tier === "string" && tier !== "ALL") {
      whereClause.tier = tier;
    }
    if (serviceType && typeof serviceType === "string" && serviceType !== "ALL") {
      whereClause.serviceTypes = { contains: serviceType };
    }
    if (concept && typeof concept === "string" && concept !== "ALL") {
      whereClause.concepts = {
        some: {
          OR: [{ conceptId: concept }, { concept: { slug: concept } }],
        },
      };
    }
    if (search && typeof search === "string") {
      whereClause.OR = [
        { name: { contains: search } },
        { address: { contains: search } },
        { area: { contains: search } },
        { city: { contains: search } },
      ];
    }

    const branches = await prisma.branch.findMany({
      where: whereClause,
      include: {
        concepts: {
          include: {
            concept: {
              select: {
                id: true,
                name: true,
                slug: true,
                serviceType: true,
                season: true,
                paletteHex: true,
                description: true,
                coverImage: true,
              },
            },
          },
        },
      },
      orderBy: { id: "asc" },
    });

    const formatted = branches.map(formatBranch);
    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    next(err);
  }
});

// GET /api/branches/:id
branchRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number.parseInt(String(req.params.id), 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ success: false, message: "ID chi nhánh không hợp lệ." });
      return;
    }

    const branch = await prisma.branch.findUnique({
      where: { id },
      include: {
        concepts: {
          include: {
            concept: {
              select: {
                id: true,
                name: true,
                slug: true,
                serviceType: true,
                season: true,
                paletteHex: true,
                description: true,
                coverImage: true,
              },
            },
          },
        },
        bookings: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!branch) {
      res.status(404).json({ success: false, message: "Không tìm thấy chi nhánh." });
      return;
    }

    res.json({ success: true, data: formatBranch(branch) });
  } catch (err) {
    next(err);
  }
});

// POST /api/branches (Protected)
branchRouter.post(
  "/",
  requireAuth,
  validateBody(createBranchSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createBranchSchema>;
      const created = await prisma.branch.create({
        data: {
          name: body.name,
          area: body.area || body.city,
          city: body.city,
          address: body.address,
          lat: parseCoord(body.lat) ?? null,
          lng: parseCoord(body.lng) ?? null,
          tier: body.tier,
          serviceTypes: JSON.stringify(body.serviceTypes),
          specialHours: body.specialHours ? JSON.stringify(body.specialHours) : null,
          ...(body.conceptIds && body.conceptIds.length > 0
            ? {
                concepts: {
                  create: body.conceptIds.map((conceptId) => ({ conceptId })),
                },
              }
            : {}),
        },
        include: {
          concepts: {
            include: {
              concept: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  serviceType: true,
                  season: true,
                  paletteHex: true,
                  description: true,
                  coverImage: true,
                },
              },
            },
          },
        },
      });

      res.status(201).json({ success: true, data: formatBranch(created) });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/branches/:id (Protected)
branchRouter.put(
  "/:id",
  requireAuth,
  validateBody(updateBranchSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number.parseInt(String(req.params.id), 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, message: "ID chi nhánh không hợp lệ." });
        return;
      }

      const body = req.body as z.infer<typeof updateBranchSchema>;
      const lat = parseCoord(body.lat);
      const lng = parseCoord(body.lng);

      const updated = await prisma.$transaction(async (tx) => {
        if (body.conceptIds !== undefined) {
          await tx.branchConcept.deleteMany({ where: { branchId: id } });
          if (body.conceptIds.length > 0) {
            await tx.branchConcept.createMany({
              data: body.conceptIds.map((conceptId) => ({ branchId: id, conceptId })),
            });
          }
        }

        return tx.branch.update({
          where: { id },
          data: {
            ...(body.name !== undefined && { name: body.name }),
            ...(body.area !== undefined && { area: body.area }),
            ...(body.city !== undefined && { city: body.city }),
            ...(body.address !== undefined && { address: body.address }),
            ...(lat !== undefined && { lat }),
            ...(lng !== undefined && { lng }),
            ...(body.tier !== undefined && { tier: body.tier }),
            ...(body.serviceTypes !== undefined && {
              serviceTypes: JSON.stringify(body.serviceTypes),
            }),
            ...(body.specialHours !== undefined && {
              specialHours: body.specialHours ? JSON.stringify(body.specialHours) : null,
            }),
            ...(body.isActive !== undefined && { isActive: body.isActive }),
          },
          include: {
            concepts: {
              include: {
                concept: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                    serviceType: true,
                    season: true,
                    paletteHex: true,
                    description: true,
                    coverImage: true,
                  },
                },
              },
            },
          },
        });
      });

      res.json({ success: true, data: formatBranch(updated) });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/branches/:id (Protected)
branchRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number.parseInt(String(req.params.id), 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, message: "ID chi nhánh không hợp lệ." });
        return;
      }

      await prisma.branch.delete({ where: { id } });
      res.json({ success: true, message: "Đã xóa chi nhánh thành công." });
    } catch (err) {
      next(err);
    }
  },
);
