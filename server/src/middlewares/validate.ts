import { Request, Response, NextFunction } from "express";
import { ZodError, ZodTypeAny } from "zod";

export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: "Dữ liệu đầu vào không hợp lệ.",
          errors: err.flatten().fieldErrors,
        });
        return;
      }
      next(err);
    }
  };
}
