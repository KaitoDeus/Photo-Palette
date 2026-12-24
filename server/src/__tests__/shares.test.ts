import fs from "fs/promises";
import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { prisma } from "../prisma.js";
import { cleanupExpiredShares, resolveSafeSharePath } from "../services/shareStorage.js";

const app = createApp();
const createdIds: string[] = [];

// 1x1 valid PNG pixel
const TINY_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

afterAll(async () => {
  for (const id of createdIds) {
    const row = await prisma.shareSession.findUnique({ where: { id } });
    if (row) {
      await fs.unlink(resolveSafeSharePath(row.photoPath)).catch(() => undefined);
      if (row.videoPath) {
        await fs.unlink(resolveSafeSharePath(row.videoPath)).catch(() => undefined);
      }
      await prisma.shareSession.delete({ where: { id } }).catch(() => undefined);
    }
  }
});

describe("QR Share API", () => {
  it("persists a share session to disk + SQLite and serves photo bytes", async () => {
    const createRes = await request(app).post("/api/share").send({
      photoData: TINY_PNG_DATA_URL,
      frameName: "Christmas Tree",
      layout: "6-cut",
    });

    expect(createRes.status).toBe(201);
    const shareId = createRes.body.shareId as string;
    expect(shareId).toMatch(/^pp_[a-f0-9]+$/);
    createdIds.push(shareId);

    const metaRes = await request(app).get(`/api/share/${shareId}`);
    expect(metaRes.status).toBe(200);
    expect(metaRes.body.data.photoData).toBe(`/api/share/${shareId}/photo`);
    expect(metaRes.body.data.frameName).toBe("Christmas Tree");

    const photoRes = await request(app).get(`/api/share/${shareId}/photo`);
    expect(photoRes.status).toBe(200);
    expect(photoRes.headers["content-type"]).toContain("image/png");
    expect(photoRes.body.length).toBeGreaterThan(0);
  });

  it("returns 404 for unknown shareId and 400 for invalid data URL", async () => {
    const missing = await request(app).get("/api/share/nonexistent-id");
    expect(missing.status).toBe(404);

    const bad = await request(app).post("/api/share").send({
      photoData: "not-a-valid-data-url",
    });
    expect(bad.status).toBe(400);
  });

  it("cleans up expired share rows and files", async () => {
    const createRes = await request(app).post("/api/share").send({
      photoData: TINY_PNG_DATA_URL,
      frameName: "Expired Test",
      layout: "1x4",
    });
    expect(createRes.status).toBe(201);
    const shareId = createRes.body.shareId as string;
    createdIds.push(shareId);

    await prisma.shareSession.update({
      where: { id: shareId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const removed = await cleanupExpiredShares();
    expect(removed).toBeGreaterThanOrEqual(1);

    const afterClean = await request(app).get(`/api/share/${shareId}`);
    expect(afterClean.status).toBe(404);
  });
});
