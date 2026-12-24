import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

const app = createApp();
const ADMIN_USERNAME = process.env.ADMIN_SEED_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD || "change-me-local-dev";

describe("Auth & route protection", () => {
  it("blocks unauthenticated access to protected routes with 401", async () => {
    const bookingsRes = await request(app).get("/api/bookings");
    expect(bookingsRes.status).toBe(401);

    const frameRes = await request(app).post("/api/frames").send({ name: "Hack" });
    expect(frameRes.status).toBe(401);

    const seedRes = await request(app).post("/api/seed");
    expect(seedRes.status).toBe(401);

    const meRes = await request(app).get("/api/auth/me");
    expect(meRes.status).toBe(401);
  });

  it("rejects wrong password with 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: ADMIN_USERNAME, password: "wrong-password-123" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("logs in with seeded credentials, sets httpOnly cookie, reads /me, and logs out", async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post("/api/auth/login")
      .send({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.username).toBe(ADMIN_USERNAME);

    const cookies = loginRes.headers["set-cookie"] as unknown as string[] | undefined;
    expect(cookies?.some((c) => c.toLowerCase().includes("httponly"))).toBe(true);

    const meRes = await agent.get("/api/auth/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.username).toBe(ADMIN_USERNAME);

    const logoutRes = await agent.post("/api/auth/logout");
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agent.get("/api/auth/me");
    expect(afterLogout.status).toBe(401);
  });
});
