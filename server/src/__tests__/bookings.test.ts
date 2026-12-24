import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { prisma } from "../prisma.js";

const app = createApp();
const createdIds: string[] = [];

afterAll(async () => {
  if (createdIds.length > 0) {
    await prisma.booking.deleteMany({ where: { id: { in: createdIds } } });
  }
});

describe("Bookings API", () => {
  it("creates a public Photobooth booking with server-authoritative pricing", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Test Photobooth User",
      customerPhone: "0901234567",
      customerEmail: "test@example.com",
      branchId: 1,
      packageType: "LARGE_100K",
      bookingDate: "2026-12-28",
      timeSlot: "14:00 - 14:30",
      totalAmount: 1,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.code).toMatch(/^PAL-[A-Z0-9]{4}$/);
    expect(res.body.data.totalAmount).toBe(100000);
    expect(res.body.data.serviceType).toBe("PHOTOBOOTH");
    createdIds.push(res.body.data.id);
  });

  it("rejects SELFBOOTH_120K at a Photobooth-only branch", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Test Wrong Branch",
      customerPhone: "0901234567",
      branchId: 1,
      packageType: "SELFBOOTH_120K",
      bookingDate: "2026-12-28",
      timeSlot: "15:00 - 15:30",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("accepts SELFBOOTH_120K at a Selfbooth branch with 120000 VND", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Test Selfbooth User",
      customerPhone: "0912345678",
      branchId: 9,
      packageType: "SELFBOOTH_120K",
      bookingDate: "2026-12-29",
      timeSlot: "18:00 - 18:30",
    });

    expect(res.status).toBe(201);
    expect(res.body.data.serviceType).toBe("SELFBOOTH");
    expect(res.body.data.totalAmount).toBe(120000);
    createdIds.push(res.body.data.id);
  });

  it("rejects invalid phone numbers via Zod validation", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Bad Phone",
      customerPhone: "123",
      branchId: 1,
      packageType: "SMALL_70K",
      bookingDate: "2026-12-29",
      timeSlot: "10:00 - 10:30",
    });

    expect(res.status).toBe(400);
  });
});
