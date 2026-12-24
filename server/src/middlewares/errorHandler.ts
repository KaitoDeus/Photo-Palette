import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { env } from "../config/env.js";

export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;
  if (err instanceof AppError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Dữ liệu đầu vào không hợp lệ.",
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ success: false, message: "Không tìm thấy bản ghi yêu cầu." });
      return;
    }
    if (err.code === "P2002") {
      res.status(409).json({ success: false, message: "Dữ liệu bị trùng khóa duy nhất." });
      return;
    }
    if (err.code === "P2003") {
      res.status(400).json({ success: false, message: "Tham chiếu dữ liệu liên quan không hợp lệ." });
      return;
    }
  }

  const isBodyTooLarge =
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type?: string }).type === "entity.too.large";

  if (isBodyTooLarge) {
    res.status(413).json({ success: false, message: "Dung lượng dữ liệu tải lên vượt giới hạn cho phép." });
    return;
  }

  console.error("[API Error]", err);
  res.status(500).json({
    success: false,
    message:
      env.NODE_ENV === "production"
        ? "Lỗi máy chủ nội bộ."
        : err instanceof Error
          ? err.message
          : "Lỗi máy chủ nội bộ.",
  });
}
