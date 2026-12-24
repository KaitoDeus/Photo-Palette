import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthenticatedAdmin } from "../types/express.d.js";

export function signSessionToken(admin: AuthenticatedAdmin): string {
  return jwt.sign(
    {
      sub: admin.id,
      username: admin.username,
      name: admin.name,
      role: admin.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.SESSION_TTL_SECONDS },
  );
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    maxAge: env.SESSION_TTL_SECONDS * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[env.SESSION_COOKIE_NAME];
  if (!token || typeof token !== "string") {
    res.status(401).json({
      success: false,
      message: "Vui lòng đăng nhập quản trị để thực hiện thao tác này.",
    });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub: string;
      username: string;
      name: string;
      role: string;
    };
    req.admin = {
      id: payload.sub,
      username: payload.username,
      name: payload.name,
      role: payload.role,
    };
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
    });
  }
}

export function requireRole(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      res.status(403).json({
        success: false,
        message: "Bạn không có quyền thực hiện thao tác này.",
      });
      return;
    }
    next();
  };
}
