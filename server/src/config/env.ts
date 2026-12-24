import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1).default("file:./dev.db"),
  JWT_SECRET: z.string().optional(),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  ADMIN_SEED_USERNAME: z.string().min(3).default("admin"),
  ADMIN_SEED_PASSWORD: z.string().min(6).default("admin123"),
  SHARE_TTL_HOURS: z.coerce.number().positive().max(168).default(24),
  SHARE_UPLOAD_DIR: z.string().default("./uploads/shares"),
  BOOKING_SLOT_CAPACITY: z.coerce.number().int().positive().max(20).default(3),
  BOOKING_WEBHOOK_URL: z.string().optional(),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

if (raw.NODE_ENV === "production" && (!raw.JWT_SECRET || raw.JWT_SECRET.length < 32)) {
  throw new Error("JWT_SECRET must be set (>= 32 chars) in production.");
}

const resolvedJwtSecret =
  raw.JWT_SECRET && raw.JWT_SECRET.length >= 16
    ? raw.JWT_SECRET
    : crypto.randomBytes(32).toString("hex");

if (!raw.JWT_SECRET && raw.NODE_ENV !== "test") {
  console.warn(
    "[env] JWT_SECRET not set; using an ephemeral process secret for local dev.",
  );
}

export const env = {
  ...raw,
  JWT_SECRET: resolvedJwtSecret,
  CORS_ORIGIN_LIST: raw.CORS_ORIGINS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  SHARE_UPLOAD_PATH: path.resolve(process.cwd(), raw.SHARE_UPLOAD_DIR),
  SESSION_COOKIE_NAME: "pp_session",
  SESSION_TTL_SECONDS: 2 * 60 * 60, // 2 hours
};
