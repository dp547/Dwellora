import { describe, expect, it } from "vitest";
import {
  calculateAffordability,
  calculateOwnershipShares,
  calculateReducingBalanceEmi,
} from "@/lib/calculators";
import { formatINR, formatINRCompact } from "@/lib/currency";

describe("Financial Calculators & INR Formatting", () => {
  it("computes reducing-balance EMI accurately", () => {
    // P = 72,00,000, r = 8.75% p.a., n = 20 years (240 months)
    const emi = calculateReducingBalanceEmi(7_200_000, 8.75, 20);
    expect(emi).toBeGreaterThan(63_500);
    expect(emi).toBeLessThan(63_750);
  });

  it("handles zero interest and zero principal safely", () => {
    expect(calculateReducingBalanceEmi(0, 8.5, 20)).toBe(0);
    expect(calculateReducingBalanceEmi(1_200_000, 0, 10)).toBe(10_000);
  });

  it("computes full affordability breakdown with disclaimer", () => {
    const res = calculateAffordability({
      propertyPriceInr: 9_000_000,
      coBuyerCount: 3,
      individualContributionInr: 600_000,
      downPaymentPercent: 20,
      annualInterestRate: 8.75,
      loanTenureYears: 20,
    });

    expect(res.totalDownPaymentInr).toBe(1_800_000);
    expect(res.loanAmountInr).toBe(7_200_000);
    expect(res.totalGroupContributionProvidedInr).toBe(1_800_000);
    expect(res.downPaymentGapInr).toBe(0);
    expect(res.estimatedIndividualEmiShareInr).toBe(
      Math.round(res.estimatedMonthlyEmiInr / 3)
    );
    expect(res.disclaimer).toContain("Estimates only");
  });

  it("computes contribution-based ownership shares for ₹90L prompt example", () => {
    const res = calculateOwnershipShares(9_000_000, [
      {
        id: "a",
        name: "Person A",
        initialCashContributionInr: 2_000_000,
        agreedOwnershipContributionInr: 2_000_000,
      },
      {
        id: "b",
        name: "Person B",
        initialCashContributionInr: 1_500_000,
        agreedOwnershipContributionInr: 1_500_000,
      },
      {
        id: "c",
        name: "Person C",
        initialCashContributionInr: 1_000_000,
        agreedOwnershipContributionInr: 1_000_000,
      },
    ]);

    expect(res.totalAgreedContributionInr).toBe(4_500_000);
    expect(res.remainingPropertyAmountInr).toBe(4_500_000);
    expect(res.participants[0].calculatedPercentage).toBeCloseTo(44.44, 2);
    expect(res.participants[1].calculatedPercentage).toBeCloseTo(33.33, 2);
    expect(res.participants[2].calculatedPercentage).toBeCloseTo(22.22, 2);
    expect(res.isPercentageBalanced).toBe(true);
    expect(res.disclaimer).toContain("not legally established ownership rights");
  });

  it("supports custom agreed ownership percentages separate from initial cash", () => {
    const res = calculateOwnershipShares(9_000_000, [
      {
        id: "a",
        name: "Person A",
        initialCashContributionInr: 2_000_000,
        agreedOwnershipContributionInr: 2_000_000,
        customAgreedPercentage: 50,
      },
      {
        id: "b",
        name: "Person B",
        initialCashContributionInr: 1_000_000,
        agreedOwnershipContributionInr: 1_000_000,
        customAgreedPercentage: 50,
      },
    ]);

    expect(res.participants[0].calculatedPercentage).toBeCloseTo(66.67, 2);
    expect(res.participants[0].agreedPercentage).toBe(50);
    expect(res.totalAgreedPercentage).toBe(100);
  });

  it("formats INR in Indian numbering system", () => {
    expect(formatINR(9_000_000)).toContain("90,00,000");
    expect(formatINRCompact(1_500_000)).toBe("₹15 Lakh");
    expect(formatINRCompact(12_500_000)).toBe("₹1.25 Cr");
  });
});
