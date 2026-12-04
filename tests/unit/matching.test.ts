import { describe, expect, it } from "vitest";
import { DEMO_USERS } from "@/lib/demo-seed";
import { calculateCompatibility } from "@/lib/matching";

describe("Co-Buyer Compatibility Matching", () => {
  const arjun = DEMO_USERS[0]; // OMR/Sholinganallur, 90L, 3BHK apt, 3-6m
  const priya = DEMO_USERS[1]; // Sholinganallur/OMR, 95L, 3BHK apt, 3-6m
  const meera = DEMO_USERS[7]; // Tambaram/Medavakkam, independent_house, 2-person, 6-12m

  it("produces high deterministic score for strongly aligned Chennai profiles", () => {
    const first = calculateCompatibility(
      {
        userId: arjun.user.id,
        profile: arjun.profile,
        preferences: arjun.preferences,
        financial: arjun.financial,
      },
      {
        userId: priya.user.id,
        profile: priya.profile,
        preferences: priya.preferences,
        financial: priya.financial,
      }
    );

    const second = calculateCompatibility(
      {
        userId: arjun.user.id,
        profile: arjun.profile,
        preferences: arjun.preferences,
        financial: arjun.financial,
      },
      {
        userId: priya.user.id,
        profile: priya.profile,
        preferences: priya.preferences,
        financial: priya.financial,
      }
    );

    expect(first.overallScore).toBe(second.overallScore);
    expect(first.overallScore).toBeGreaterThanOrEqual(85);
    expect(first.overallScore).toBeLessThanOrEqual(100);
    expect(first.sharedLocations).toContain("OMR");
  });

  it("scores aligned profiles significantly higher than divergent profiles", () => {
    const aligned = calculateCompatibility(
      {
        userId: arjun.user.id,
        profile: arjun.profile,
        preferences: arjun.preferences,
        financial: arjun.financial,
      },
      {
        userId: priya.user.id,
        profile: priya.profile,
        preferences: priya.preferences,
        financial: priya.financial,
      }
    );

    const divergent = calculateCompatibility(
      {
        userId: arjun.user.id,
        profile: arjun.profile,
        preferences: arjun.preferences,
        financial: arjun.financial,
      },
      {
        userId: meera.user.id,
        profile: meera.profile,
        preferences: meera.preferences,
        financial: meera.financial,
      }
    );

    expect(aligned.overallScore).toBeGreaterThan(divergent.overallScore);
    expect(divergent.overallScore).toBeGreaterThanOrEqual(0);
  });
});
