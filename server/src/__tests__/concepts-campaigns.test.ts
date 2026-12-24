import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { prisma } from "../prisma.js";

const app = createApp();
const ADMIN_USERNAME = process.env.ADMIN_SEED_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD || "change-me-local-dev";
const testConceptId = "vitest-temp-concept";
const testCampaignId = "VITEST_TEMP_CAMPAIGN";

afterAll(async () => {
  await prisma.branchConcept.deleteMany({ where: { conceptId: testConceptId } });
  await prisma.roomConcept.deleteMany({ where: { id: testConceptId } });
  await prisma.campaign.deleteMany({ where: { id: testCampaignId } });
});

describe("Concepts & Campaigns API", () => {
  it("lists seeded concepts and filters by serviceType", async () => {
    const allRes = await request(app).get("/api/concepts");
    expect(allRes.status).toBe(200);
    expect(allRes.body.data.length).toBeGreaterThanOrEqual(18);

    const sbRes = await request(app).get("/api/concepts?serviceType=SELFBOOTH");
    expect(sbRes.status).toBe(200);
    expect(sbRes.body.data.length).toBeGreaterThan(0);
    expect(
      sbRes.body.data.every((c: { serviceType: string }) => c.serviceType === "SELFBOOTH"),
    ).toBe(true);
  });

  it("lists seeded active campaigns", async () => {
    const res = await request(app).get("/api/campaigns");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(5);
  });

  it("protects writes and allows authenticated CRUD round-trip", async () => {
    const unauthConcept = await request(app)
      .post("/api/concepts")
      .send({ id: testConceptId, name: "Unauth Concept" });
    expect(unauthConcept.status).toBe(401);

    const agent = request.agent(app);
    const loginRes = await agent
      .post("/api/auth/login")
      .send({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD });
    expect(loginRes.status).toBe(200);

    // Concept CRUD
    const createC = await agent.post("/api/concepts").send({
      id: testConceptId,
      name: "Vitest Concept",
      serviceType: "PHOTOBOOTH",
      season: "Season 2",
      description: "Temporary test concept",
      branchIds: [1, 2],
    });
    expect(createC.status).toBe(201);
    expect(createC.body.data.branchIds).toEqual(expect.arrayContaining([1, 2]));

    const updateC = await agent.put(`/api/concepts/${testConceptId}`).send({
      name: "Vitest Concept Updated",
      branchIds: [1],
    });
    expect(updateC.status).toBe(200);
    expect(updateC.body.data.name).toBe("Vitest Concept Updated");
    expect(updateC.body.data.branchIds).toEqual([1]);

    const deleteC = await agent.delete(`/api/concepts/${testConceptId}`);
    expect(deleteC.status).toBe(200);

    // Campaign CRUD
    const createCamp = await agent.post("/api/campaigns").send({
      id: testCampaignId,
      title: "Vitest Campaign",
      type: "PROMO",
      badge: "<test>",
      summary: "Temporary campaign summary",
      branchRule: { scope: "PLUS_ONLY" },
      isFeatured: false,
      isActive: true,
    });
    expect(createCamp.status).toBe(201);
    expect(createCamp.body.data.branchRule).toEqual({ scope: "PLUS_ONLY" });

    const updateCamp = await agent
      .put(`/api/campaigns/${testCampaignId}`)
      .send({ title: "Vitest Campaign Updated" });
    expect(updateCamp.status).toBe(200);
    expect(updateCamp.body.data.title).toBe("Vitest Campaign Updated");

    const deleteCamp = await agent.delete(`/api/campaigns/${testCampaignId}`);
    expect(deleteCamp.status).toBe(200);
  });
});
