import { Router, Request, Response, NextFunction } from "express";
import express from "express";
import { rateLimit } from "express-rate-limit";
import path from "path";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { validateBody } from "../middlewares/validate.js";
import { resolveSafeSharePath, saveShareSession } from "../services/shareStorage.js";

export const shareRouter = Router();

const createShareSchema = z.object({
  photoData: z.string().min(10, "Thiếu dữ liệu ảnh."),
  videoData: z.string().nullable().optional(),
  frameName: z.string().trim().max(120).optional(),
  layout: z.string().trim().max(20).optional(),
});

const shareCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
});

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
};

// POST /api/share - Durable file-based share session (TTL 24h)
shareRouter.post(
  "/",
  express.json({ limit: "32mb" }),
  shareCreateLimiter,
  validateBody(createShareSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createShareSchema>;
      const session = await saveShareSession(body);

      res.status(201).json({
        success: true,
        shareId: session.id,
        data: {
          shareId: session.id,
          expiresAt: session.expiresAt.toISOString(),
        },
        message: "Đã tạo phiên chia sẻ ảnh.",
      });
    } catch (err) {
      if (err instanceof Error && err.message.includes("giới hạn")) {
        res.status(413).json({ success: false, message: err.message });
        return;
      }
      if (err instanceof Error && err.message.includes("không")) {
        res.status(400).json({ success: false, message: err.message });
        return;
      }
      next(err);
    }
  },
);

// GET /api/share/:id - Share session metadata + download URLs
shareRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const session = await prisma.shareSession.findUnique({ where: { id } });

    if (!session || session.expiresAt.getTime() < Date.now()) {
      res.status(404).json({
        success: false,
        message: "Ảnh hoặc video đã hết hạn hoặc không tồn tại.",
      });
      return;
    }

    res.json({
      success: true,
      data: {
        id: session.id,
        frameName: session.frameName,
        layout: session.layout,
        photoData: `/api/share/${session.id}/photo`,
        videoData: session.videoPath ? `/api/share/${session.id}/video` : null,
        expiresAt: session.expiresAt.toISOString(),
        createdAt: session.createdAt.toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/share/:id/photo
shareRouter.get("/:id/photo", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await prisma.shareSession.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!session || session.expiresAt.getTime() < Date.now()) {
      res.status(404).json({ success: false, message: "Ảnh đã hết hạn." });
      return;
    }
    const filePath = resolveSafeSharePath(session.photoPath);
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader("Content-Type", MIME_BY_EXT[ext] || "image/jpeg");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) next(err);
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/share/:id/video
shareRouter.get("/:id/video", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await prisma.shareSession.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!session || !session.videoPath || session.expiresAt.getTime() < Date.now()) {
      res.status(404).json({ success: false, message: "Video đã hết hạn." });
      return;
    }
    const filePath = resolveSafeSharePath(session.videoPath);
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader("Content-Type", MIME_BY_EXT[ext] || "video/webm");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) next(err);
    });
  } catch (err) {
    next(err);
  }
});
