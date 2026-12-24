import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

export const conceptRouter = Router();

const createConceptSchema = z.object({
  id: z.string().trim().min(2).optional(),
  name: z.string().trim().min(2, "Vui lòng nhập tên concept."),
  slug: z.string().trim().min(2).optional(),
  serviceType: z.enum(["PHOTOBOOTH", "SELFBOOTH"]).default("PHOTOBOOTH"),
  season: z.string().trim().nullable().optional(),
  paletteHex: z.string().trim().nullable().optional(),
  description: z.string().trim().default(""),
  coverImage: z.string().trim().nullable().optional(),
  branchIds: z.array(z.number().int().positive()).optional(),
});

const updateConceptSchema = createConceptSchema.partial().extend({
  isActive: z.boolean().optional(),
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// GET /api/concepts
conceptRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { serviceType, season, branchId, search } = req.query;
    const whereClause: Record<string, unknown> = { isActive: true };

    if (serviceType && typeof serviceType === "string" && serviceType !== "ALL") {
      whereClause.serviceType = serviceType;
    }
    if (season && typeof season === "string" && season !== "ALL") {
      whereClause.season = season;
    }
    if (branchId && typeof branchId === "string" && branchId !== "ALL") {
      const bId = Number.parseInt(branchId, 10);
      if (!Number.isNaN(bId)) {
        whereClause.branches = { some: { branchId: bId } };
      }
    }
    if (search && typeof search === "string") {
      whereClause.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const concepts = await prisma.roomConcept.findMany({
      where: whereClause,
      include: {
        branches: {
          include: {
            branch: {
              select: { id: true, name: true, city: true, area: true, tier: true },
            },
          },
        },
      },
      orderBy: [{ season: "desc" }, { name: "asc" }],
    });

    const formatted = concepts.map(({ branches, ...rest }) => ({
      ...rest,
      branchIds: branches.map((b) => b.branchId),
      branches: branches.map((b) => b.branch),
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    next(err);
  }
});

// POST /api/concepts (Protected)
conceptRouter.post(
  "/",
  requireAuth,
  validateBody(createConceptSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createConceptSchema>;
      const slug = body.slug || slugify(body.name);
      const id = body.id || slug || `concept-${Date.now()}`;

      const created = await prisma.roomConcept.create({
        data: {
          id,
          name: body.name,
          slug,
          serviceType: body.serviceType,
          season: body.season ?? null,
          paletteHex: body.paletteHex ?? null,
          description: body.description,
          coverImage: body.coverImage ?? null,
          ...(body.branchIds && body.branchIds.length > 0
            ? {
                branches: {
                  create: body.branchIds.map((branchId) => ({ branchId })),
                },
              }
            : {}),
        },
        include: {
          branches: {
            include: {
              branch: {
                select: { id: true, name: true, city: true, area: true, tier: true },
              },
            },
          },
        },
      });

      const { branches, ...rest } = created;
      res.status(201).json({
        success: true,
        data: {
          ...rest,
          branchIds: branches.map((b) => b.branchId),
          branches: branches.map((b) => b.branch),
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/concepts/:id (Protected)
conceptRouter.put(
  "/:id",
  requireAuth,
  validateBody(updateConceptSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const body = req.body as z.infer<typeof updateConceptSchema>;

      const updated = await prisma.$transaction(async (tx) => {
        if (body.branchIds !== undefined) {
          await tx.branchConcept.deleteMany({ where: { conceptId: id } });
          if (body.branchIds.length > 0) {
            await tx.branchConcept.createMany({
              data: body.branchIds.map((branchId) => ({ branchId, conceptId: id })),
            });
          }
        }

        return tx.roomConcept.update({
          where: { id },
          data: {
            ...(body.name !== undefined && { name: body.name }),
            ...(body.slug !== undefined && { slug: body.slug }),
            ...(body.serviceType !== undefined && { serviceType: body.serviceType }),
            ...(body.season !== undefined && { season: body.season }),
            ...(body.paletteHex !== undefined && { paletteHex: body.paletteHex }),
            ...(body.description !== undefined && { description: body.description }),
            ...(body.coverImage !== undefined && { coverImage: body.coverImage }),
            ...(body.isActive !== undefined && { isActive: body.isActive }),
          },
          include: {
            branches: {
              include: {
                branch: {
                  select: { id: true, name: true, city: true, area: true, tier: true },
                },
              },
            },
          },
        });
      });

      const { branches, ...rest } = updated;
      res.json({
        success: true,
        data: {
          ...rest,
          branchIds: branches.map((b) => b.branchId),
          branches: branches.map((b) => b.branch),
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/concepts/:id (Protected)
conceptRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await prisma.roomConcept.delete({ where: { id: String(req.params.id) } });
      res.json({ success: true, message: "Đã xóa concept phòng chụp." });
    } catch (err) {
      next(err);
    }
  },
);
