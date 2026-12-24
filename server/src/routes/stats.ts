import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../prisma.js";

export const statsRouter = Router();

// GET /api/stats - Public safe summary + Season 2 counts
statsRouter.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [
      totalFrames,
      totalBranches,
      totalSelfboothBranches,
      totalPlusBranches,
      totalRoomConcepts,
      activeCampaigns,
      totalBookings,
      todayBookings,
      confirmedBookings,
      completedBookings,
      popularGroups,
    ] = await Promise.all([
      prisma.frame.count({ where: { isActive: true } }),
      prisma.branch.count({ where: { isActive: true } }),
      prisma.branch.count({
        where: { isActive: true, serviceTypes: { contains: "SELFBOOTH" } },
      }),
      prisma.branch.count({ where: { isActive: true, tier: "PLUS" } }),
      prisma.roomConcept.count({ where: { isActive: true } }),
      prisma.campaign.count({ where: { isActive: true } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { bookingDate: today } }),
      prisma.booking.findMany({
        where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
        select: { totalAmount: true },
      }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
      prisma.frame.groupBy({
        by: ["category"],
        where: { isActive: true },
        _count: { category: true },
        orderBy: { _count: { category: "desc" } },
        take: 1,
      }),
    ]);

    const estimatedRevenue = confirmedBookings.reduce(
      (sum, b) => sum + (b.totalAmount || 0),
      0,
    );

    const popularCategory =
      popularGroups.length > 0 ? popularGroups[0].category : "GENERAL";

    res.json({
      success: true,
      data: {
        totalFrames,
        totalBranches,
        totalSelfboothBranches,
        totalPlusBranches,
        totalRoomConcepts,
        activeCampaigns,
        totalBookings,
        todayBookings,
        completedBookings,
        estimatedRevenue,
        popularCategory,
      },
    });
  } catch (err) {
    next(err);
  }
});
