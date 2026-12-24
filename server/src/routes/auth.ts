import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { validateBody } from "../middlewares/validate.js";
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie,
  signSessionToken,
} from "../middlewares/auth.js";

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().trim().min(1, "Vui lòng nhập tài khoản."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau ít phút.",
  },
});

// POST /api/auth/login
authRouter.post(
  "/login",
  loginLimiter,
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, password } = req.body as z.infer<typeof loginSchema>;
      const admin = await prisma.adminUser.findUnique({ where: { username } });

      if (!admin) {
        res.status(401).json({
          success: false,
          message: "Tài khoản hoặc mật khẩu không chính xác.",
        });
        return;
      }

      const valid = await bcrypt.compare(password, admin.password);
      if (!valid) {
        res.status(401).json({
          success: false,
          message: "Tài khoản hoặc mật khẩu không chính xác.",
        });
        return;
      }

      const safeUser = {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
        avatar: admin.avatar || "/logo.jpeg",
      };

      const token = signSessionToken(safeUser);
      setSessionCookie(res, token);

      res.json({ success: true, data: safeUser });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/auth/logout
authRouter.post("/logout", (_req: Request, res: Response) => {
  clearSessionCookie(res);
  res.json({ success: true, message: "Đã đăng xuất." });
});

// GET /api/auth/me
authRouter.get("/me", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: req.admin!.id },
      select: { id: true, username: true, name: true, role: true, avatar: true },
    });

    if (!admin) {
      clearSessionCookie(res);
      res.status(401).json({ success: false, message: "Tài khoản không tồn tại." });
      return;
    }

    res.json({
      success: true,
      data: { ...admin, avatar: admin.avatar || "/logo.jpeg" },
    });
  } catch (err) {
    next(err);
  }
});
