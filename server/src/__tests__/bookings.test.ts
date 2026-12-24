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

  it("accepts NINE_CUT_150K with authoritative 150000 VND pricing", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Test 9-cut User",
      customerPhone: "0912345678",
      branchId: 9,
      packageType: "NINE_CUT_150K",
      bookingDate: "2026-12-29",
      timeSlot: "18:00 - 18:30",
      totalAmount: 1,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.packageType).toBe("NINE_CUT_150K");
    expect(res.body.data.totalAmount).toBe(150000);
    createdIds.push(res.body.data.id);
  });

  it("rejects removed SELFBOOTH_120K package type", async () => {
    const res = await request(app).post("/api/bookings").send({
      customerName: "Test Old 120K",
      customerPhone: "0901234567",
      branchId: 9,
      packageType: "SELFBOOTH_120K",
      bookingDate: "2026-12-28",
      timeSlot: "15:00 - 15:30",
    });

    expect(res.status).toBe(400);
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

  it("reports slot availability without PII and rejects overbooked slots with 409", async () => {
    const slot = "20:30 - 21:30";
    const date = "2026-12-30";

    const before = await request(app).get(
      `/api/bookings/availability?branchId=1&date=${date}`,
    );
    expect(before.status).toBe(200);
    expect(before.body.data.capacity).toBeGreaterThanOrEqual(1);
    const capacity = before.body.data.capacity as number;

    for (let i = 0; i < capacity; i++) {
      const r = await request(app).post("/api/bookings").send({
        customerName: `Slot Fill ${i + 1}`,
        customerPhone: `090000000${i}`,
        branchId: 1,
        packageType: "SMALL_70K",
        bookingDate: date,
        timeSlot: slot,
      });
      expect(r.status).toBe(201);
      createdIds.push(r.body.data.id);
    }

    const fullRes = await request(app).post("/api/bookings").send({
      customerName: "Slot Overflow",
      customerPhone: "0900000099",
      branchId: 1,
      packageType: "SMALL_70K",
      bookingDate: date,
      timeSlot: slot,
    });
    expect(fullRes.status).toBe(409);

    const after = await request(app).get(
      `/api/bookings/availability?branchId=1&date=${date}`,
    );
    expect(after.body.data.bookedBySlot[slot]).toBe(capacity);
    expect(JSON.stringify(after.body)).not.toContain("Slot Fill");
  });
});
