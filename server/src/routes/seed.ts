import { Router, Request, Response, NextFunction } from "express";
import { seedDatabase } from "../seed.js";
import { requireAuth } from "../middlewares/auth.js";

export const seedRouter = Router();

// POST /api/seed (Protected)
seedRouter.post("/", requireAuth, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await seedDatabase();
    res.json({
      success: true,
      message: "Khởi tạo dữ liệu Season 2 thành công.",
    });
  } catch (err) {
    next(err);
  }
});
