import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { env } from "../config/env.js";
import { prisma } from "../prisma.js";

const IMAGE_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const VIDEO_MIME_EXT: Record<string, string> = {
  "video/webm": "webm",
  "video/mp4": "mp4",
};

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 20 * 1024 * 1024;

function parseDataUrl(
  dataUrl: string,
  allowed: Record<string, string>,
  maxBytes: number,
  label: string,
): { buffer: Buffer; ext: string; mime: string } {
  const match = /^data:([a-zA-Z0-9/+.-]+)(?:;[^,]*)?;base64,(.+)$/s.exec(dataUrl);
  if (!match) {
    throw new Error(`Định dạng ${label} không hợp lệ.`);
  }
  const mime = match[1].toLowerCase();
  const ext = allowed[mime];
  if (!ext) {
    throw new Error(`Loại file ${label} (${mime}) không được hỗ trợ.`);
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0 || buffer.length > maxBytes) {
    throw new Error(
      `Dung lượng ${label} vượt giới hạn (${Math.round(maxBytes / 1024 / 1024)}MB).`,
    );
  }
  return { buffer, ext, mime };
}

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(env.SHARE_UPLOAD_PATH, { recursive: true });
}

export function resolveSafeSharePath(fileName: string): string {
  const resolved = path.resolve(env.SHARE_UPLOAD_PATH, path.basename(fileName));
  if (!resolved.startsWith(env.SHARE_UPLOAD_PATH)) {
    throw new Error("Invalid share file path.");
  }
  return resolved;
}

export async function saveShareSession(input: {
  photoData: string;
  videoData?: string | null;
  frameName?: string;
  layout?: string;
}) {
  await ensureUploadDir();

  const photo = parseDataUrl(input.photoData, IMAGE_MIME_EXT, MAX_PHOTO_BYTES, "ảnh");
  const id = "pp_" + crypto.randomBytes(6).toString("hex");
  const photoFile = `${id}.${photo.ext}`;
  const photoFullPath = resolveSafeSharePath(photoFile);
  await fs.writeFile(photoFullPath, photo.buffer);

  let videoFile: string | null = null;
  if (input.videoData) {
    const video = parseDataUrl(input.videoData, VIDEO_MIME_EXT, MAX_VIDEO_BYTES, "video");
    videoFile = `${id}.${video.ext}`;
    await fs.writeFile(resolveSafeSharePath(videoFile), video.buffer);
  }

  const expiresAt = new Date(Date.now() + env.SHARE_TTL_HOURS * 60 * 60 * 1000);
  const record = await prisma.shareSession.create({
    data: {
      id,
      photoPath: photoFile,
      videoPath: videoFile,
      frameName: (input.frameName || "Photo Palette Strip").slice(0, 120),
      layout: (input.layout || "1x4").slice(0, 20),
      expiresAt,
    },
  });

  return record;
}

export async function cleanupExpiredShares(): Promise<number> {
  const expired = await prisma.shareSession.findMany({
    where: { expiresAt: { lt: new Date() } },
  });

  for (const item of expired) {
    await fs.unlink(resolveSafeSharePath(item.photoPath)).catch(() => undefined);
    if (item.videoPath) {
      await fs.unlink(resolveSafeSharePath(item.videoPath)).catch(() => undefined);
    }
  }

  if (expired.length > 0) {
    await prisma.shareSession.deleteMany({
      where: { id: { in: expired.map((e) => e.id) } },
    });
  }
  return expired.length;
}
