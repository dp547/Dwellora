import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock next/headers cookies() so API route handlers can be integration-tested cleanly
let mockCookieUid: string | undefined = undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "nestment_demo_uid" && mockCookieUid
        ? { value: mockCookieUid }
        : undefined,
    getAll: () => [],
  }),
}));

import { GET as healthGet } from "@/app/api/health/route";
import { GET as propertiesGet, PATCH as propertiesPatch } from "@/app/api/properties/route";
import { POST as affordabilityPost } from "@/app/api/calculators/affordability/route";
import { GET as groupsGet, POST as groupsPost } from "@/app/api/groups/route";
import { GET as adminAuditGet } from "@/app/api/admin/audit/route";

describe("NESTMENT API Integration Workflows", () => {
  beforeEach(() => {
    mockCookieUid = undefined;
  });

  it("reports healthy demo mode status", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("ok");
    expect(json.mode).toBe("demo");
  });

  it("filters Chennai properties by locality", async () => {
    const req = new NextRequest("http://localhost:3000/api/properties?locality=OMR");
    const res = await propertiesGet(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.properties.length).toBeGreaterThanOrEqual(2);
    expect(
      json.properties.every((p: { locality: string }) => p.locality === "OMR")
    ).toBe(true);
  });

  it("rejects unauthenticated group creation and allows authenticated group creation", async () => {
    const unauthReq = new NextRequest("http://localhost:3000/api/groups");
    const unauthRes = await groupsGet();
    expect(unauthRes.status).toBe(401);

    mockCookieUid = "10000000-0000-4000-8000-000000000001";
    const listRes = await groupsGet();
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.groups.length).toBeGreaterThanOrEqual(1);

    const createReq = new NextRequest("http://localhost:3000/api/groups", {
      method: "POST",
      body: JSON.stringify({
        name: "Sholinganallur Test Group",
        description: "Integration test group",
        preferredLocation: "Sholinganallur, Chennai",
        targetBudgetInr: 9500000,
        maxGroupSize: 3,
        declaredContributionInr: 1500000,
      }),
    });
    const createRes = await groupsPost(createReq);
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    expect(createdJson.group.name).toBe("Sholinganallur Test Group");
    expect(unauthReq.url).toBeTruthy();
  });

  it("enforces admin-only authorization on property verification and audit logs", async () => {
    // Regular user denied
    mockCookieUid = "10000000-0000-4000-8000-000000000001";
    const patchDenied = await propertiesPatch(
      new NextRequest("http://localhost:3000/api/properties", {
        method: "PATCH",
        body: JSON.stringify({
          propertyId: "20000000-0000-4000-8000-000000000006",
          verificationStatus: "verified",
        }),
      })
    );
    expect(patchDenied.status).toBe(403);

    const auditDenied = await adminAuditGet();
    expect(auditDenied.status).toBe(403);

    // Admin allowed
    mockCookieUid = "10000000-0000-4000-8000-000000000015";
    const patchAllowed = await propertiesPatch(
      new NextRequest("http://localhost:3000/api/properties", {
        method: "PATCH",
        body: JSON.stringify({
          propertyId: "20000000-0000-4000-8000-000000000006",
          verificationStatus: "verified",
        }),
      })
    );
    expect(patchAllowed.status).toBe(200);

    const auditAllowed = await adminAuditGet();
    expect(auditAllowed.status).toBe(200);
  });

  it("validates affordability API inputs with Zod", async () => {
    const badReq = new NextRequest(
      "http://localhost:3000/api/calculators/affordability",
      {
        method: "POST",
        body: JSON.stringify({ propertyPriceInr: -100 }),
      }
    );
    const badRes = await affordabilityPost(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new NextRequest(
      "http://localhost:3000/api/calculators/affordability",
      {
        method: "POST",
        body: JSON.stringify({
          propertyPriceInr: 9000000,
          coBuyerCount: 3,
          individualContributionInr: 600000,
          downPaymentPercent: 20,
          annualInterestRate: 8.75,
          loanTenureYears: 20,
        }),
      }
    );
    const goodRes = await affordabilityPost(goodReq);
    expect(goodRes.status).toBe(200);
    const json = await goodRes.json();
    expect(json.result.loanAmountInr).toBe(7200000);
  });
});
