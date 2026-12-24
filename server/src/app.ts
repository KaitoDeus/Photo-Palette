import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.js";
import { branchRouter } from "./routes/branches.js";
import { conceptRouter } from "./routes/concepts.js";
import { campaignRouter } from "./routes/campaigns.js";
import { frameRouter } from "./routes/frames.js";
import { bookingRouter } from "./routes/bookings.js";
import { statsRouter } from "./routes/stats.js";
import { seedRouter } from "./routes/seed.js";
import { shareRouter } from "./routes/shares.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (env.CORS_ORIGIN_LIST.includes(origin) || env.CORS_ORIGIN_LIST.includes("*")) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    }),
  );

  app.use(cookieParser());

  // Share upload route applies its own larger JSON body limit internally
  app.use("/api/share", shareRouter);

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));

  // API Routes
  app.use("/api/auth", authRouter);
  app.use("/api/branches", branchRouter);
  app.use("/api/concepts", conceptRouter);
  app.use("/api/campaigns", campaignRouter);
  app.use("/api/frames", frameRouter);
  app.use("/api/bookings", bookingRouter);
  app.use("/api/stats", statsRouter);
  app.use("/api/seed", seedRouter);

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "Photo Palette Studio Backend API",
      version: "2.0.0",
      season: "Season 2",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/", (_req, res) => {
    res.send("Photo Palette Season 2 API Server is running. Visit /api/health.");
  });

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: "Endpoint không tồn tại." });
  });

  app.use(errorHandler);
  return app;
}
