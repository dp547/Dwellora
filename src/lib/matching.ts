import type {
  FinancialProfile,
  PurchaseTimeline,
  UserPreferences,
  UserProfile,
} from "@/types/database";

export interface MatchingCandidate {
  userId: string;
  profile: UserProfile;
  preferences: UserPreferences;
  financial: FinancialProfile;
}

export interface CompatibilityBreakdown {
  overallScore: number; // 0 to 100
  locationScore: number; // max 25
  budgetScore: number; // max 20
  contributionScore: number; // max 15
  propertyPreferenceScore: number; // max 15
  timelineScore: number; // max 10
  groupSizeScore: number; // max 8
  usageScore: number; // max 7
  locationPercent: number;
  budgetPercent: number;
  propertyPercent: number;
  timelinePercent: number;
  sharedLocations: string[];
  summaryReasons: string[];
}

export interface MatchingWeights {
  location: number;
  budget: number;
  contribution: number;
  propertyPreference: number;
  timeline: number;
  groupSize: number;
  usage: number;
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  location: 25,
  budget: 20,
  contribution: 15,
  propertyPreference: 15,
  timeline: 10,
  groupSize: 8,
  usage: 7,
};

const TIMELINE_ORDER: Record<PurchaseTimeline, number> = {
  immediate: 0,
  "3_6_months": 1,
  "6_12_months": 2,
  "12_plus_months": 3,
};

function normalizeLocation(loc: string): string {
  return loc.trim().toLowerCase();
}

function relativeCloseness(a: number, b: number): number {
  if (a <= 0 || b <= 0) return 0.5;
  const maxVal = Math.max(a, b);
  const minVal = Math.min(a, b);
  return minVal / maxVal; // 0..1
}

/**
 * Transparent, deterministic co-buyer compatibility calculation (0-100).
 * Never uses random values and never leaks exact private financial amounts.
 */
export function calculateCompatibility(
  currentUser: MatchingCandidate,
  candidate: MatchingCandidate,
  weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS
): CompatibilityBreakdown {
  // 1. Preferred Property Location (25 pts)
  const userLocs = new Set(
    currentUser.preferences.preferred_locations.map(normalizeLocation)
  );
  const candLocs = candidate.preferences.preferred_locations.map(
    normalizeLocation
  );
  const sharedLocations = candidate.preferences.preferred_locations.filter(
    (loc) => userLocs.has(normalizeLocation(loc))
  );

  let locationRatio = 0;
  if (sharedLocations.length > 0) {
    // At least one shared locality gives high baseline, more shared increases up to 1.0
    const unionSize = new Set([...Array.from(userLocs), ...candLocs]).size;
    locationRatio = Math.min(1, 0.72 + (sharedLocations.length / Math.max(1, unionSize)) * 0.4);
  } else if (
    normalizeLocation(currentUser.profile.city) ===
    normalizeLocation(candidate.profile.city)
  ) {
    locationRatio = 0.45;
  }
  const locationScore = Math.round(weights.location * locationRatio);

  // 2. Budget Compatibility (20 pts)
  const budgetRatio = relativeCloseness(
    currentUser.financial.preferred_property_budget_inr,
    candidate.financial.preferred_property_budget_inr
  );
  const budgetScore = Math.round(weights.budget * budgetRatio);

  // 3. Financial Contribution Compatibility (15 pts)
  const contribRatio = relativeCloseness(
    currentUser.financial.available_down_payment_inr,
    candidate.financial.available_down_payment_inr
  );
  const contributionScore = Math.round(weights.contribution * contribRatio);

  // 4. Property Preferences (type + bedrooms) (15 pts)
  const typeMatch =
    currentUser.preferences.preferred_property_type ===
    candidate.preferences.preferred_property_type
      ? 0.65
      : 0.25;
  const bedroomDiff = Math.abs(
    currentUser.preferences.preferred_bedrooms -
      candidate.preferences.preferred_bedrooms
  );
  const bedroomMatch = bedroomDiff === 0 ? 0.35 : bedroomDiff === 1 ? 0.2 : 0.05;
  const propertyRatio = Math.min(1, typeMatch + bedroomMatch);
  const propertyPreferenceScore = Math.round(
    weights.propertyPreference * propertyRatio
  );

  // 5. Purchase Timeline (10 pts)
  const timelineDiff = Math.abs(
    TIMELINE_ORDER[currentUser.preferences.purchase_timeline] -
      TIMELINE_ORDER[candidate.preferences.purchase_timeline]
  );
  const timelineRatio =
    timelineDiff === 0 ? 1 : timelineDiff === 1 ? 0.75 : timelineDiff === 2 ? 0.4 : 0.15;
  const timelineScore = Math.round(weights.timeline * timelineRatio);

  // 6. Preferred Group Size (8 pts)
  const sizeDiff = Math.abs(
    currentUser.preferences.preferred_group_size -
      candidate.preferences.preferred_group_size
  );
  const groupSizeRatio = sizeDiff === 0 ? 1 : sizeDiff === 1 ? 0.7 : 0.3;
  const groupSizeScore = Math.round(weights.groupSize * groupSizeRatio);

  // 7. Intended Property Usage (7 pts)
  let usageRatio = 0.3;
  if (
    currentUser.preferences.purchase_purpose ===
    candidate.preferences.purchase_purpose
  ) {
    usageRatio = 1;
  } else if (
    currentUser.preferences.purchase_purpose === "hybrid" ||
    candidate.preferences.purchase_purpose === "hybrid"
  ) {
    usageRatio = 0.7;
  }
  const usageScore = Math.round(weights.usage * usageRatio);

  const overallScore = Math.max(
    0,
    Math.min(
      100,
      locationScore +
        budgetScore +
        contributionScore +
        propertyPreferenceScore +
        timelineScore +
        groupSizeScore +
        usageScore
    )
  );

  const summaryReasons: string[] = [];
  if (sharedLocations.length > 0) {
    summaryReasons.push(`Shared interest in ${sharedLocations.join(", ")}`);
  }
  if (budgetRatio >= 0.85) {
    summaryReasons.push("Closely aligned property budget range");
  }
  if (timelineDiff === 0) {
    summaryReasons.push("Identical target purchase timeline");
  }
  if (
    currentUser.preferences.preferred_property_type ===
    candidate.preferences.preferred_property_type
  ) {
    summaryReasons.push(
      `Both prefer ${candidate.preferences.preferred_property_type.replace("_", " ")}s`
    );
  }
  if (
    currentUser.preferences.purchase_purpose ===
    candidate.preferences.purchase_purpose
  ) {
    summaryReasons.push(
      `Aligned on ${candidate.preferences.purchase_purpose.replace("_", "-")} purpose`
    );
  }

  return {
    overallScore,
    locationScore,
    budgetScore,
    contributionScore,
    propertyPreferenceScore,
    timelineScore,
    groupSizeScore,
    usageScore,
    locationPercent: Math.round((locationScore / weights.location) * 100),
    budgetPercent: Math.round((budgetScore / weights.budget) * 100),
    propertyPercent: Math.round(
      (propertyPreferenceScore / weights.propertyPreference) * 100
    ),
    timelinePercent: Math.round((timelineScore / weights.timeline) * 100),
    sharedLocations,
    summaryReasons,
  };
}
