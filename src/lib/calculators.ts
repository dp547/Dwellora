export interface AffordabilityInput {
  propertyPriceInr: number;
  coBuyerCount: number;
  individualContributionInr: number;
  downPaymentPercent: number;
  annualInterestRate: number;
  loanTenureYears: number;
}

export interface AffordabilityResult {
  propertyPriceInr: number;
  coBuyerCount: number;
  totalDownPaymentInr: number;
  loanAmountInr: number;
  estimatedMonthlyEmiInr: number;
  estimatedIndividualEmiShareInr: number;
  individualContributionInr: number;
  totalGroupContributionProvidedInr: number;
  downPaymentGapInr: number;
  totalInterestPayableInr: number;
  totalPaymentInr: number;
  totalGroupFinancialRequirementInr: number;
  disclaimer: string;
}

export interface OwnershipParticipantInput {
  id: string;
  name: string;
  initialCashContributionInr: number;
  agreedOwnershipContributionInr: number;
  customAgreedPercentage?: number;
}

export interface OwnershipParticipantResult {
  id: string;
  name: string;
  initialCashContributionInr: number;
  agreedOwnershipContributionInr: number;
  calculatedPercentage: number;
  agreedPercentage: number;
}

export interface OwnershipCalculationResult {
  propertyPriceInr: number;
  totalCashContributionInr: number;
  totalAgreedContributionInr: number;
  remainingPropertyAmountInr: number;
  totalAgreedPercentage: number;
  isPercentageBalanced: boolean;
  participants: OwnershipParticipantResult[];
  disclaimer: string;
}

export const FINANCIAL_ESTIMATE_DISCLAIMER =
  "Estimates only. Calculations use standard reducing-balance amortization formulas for planning purposes and do not represent lender approval, mortgage eligibility, or a financial guarantee.";

export const OWNERSHIP_DISCLAIMER =
  "Proposed financial allocations only — not legally established ownership rights. Final ownership shares must be documented in a co-ownership agreement and registered property deed drafted with a qualified Indian property lawyer.";

/**
 * Standard reducing-balance EMI formula:
 * EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 */
export function calculateReducingBalanceEmi(
  principalInr: number,
  annualInterestRatePercent: number,
  tenureYears: number
): number {
  if (principalInr <= 0 || tenureYears <= 0) return 0;
  const n = Math.round(tenureYears * 12);
  if (n <= 0) return 0;

  if (annualInterestRatePercent <= 0) {
    return Math.round(principalInr / n);
  }

  const r = annualInterestRatePercent / 12 / 100;
  const factor = Math.pow(1 + r, n);
  const emi = (principalInr * r * factor) / (factor - 1);
  return Math.round(emi);
}

/**
 * Computes full group affordability and EMI sharing estimates.
 */
export function calculateAffordability(
  input: AffordabilityInput
): AffordabilityResult {
  const propertyPriceInr = Math.max(0, input.propertyPriceInr);
  const coBuyerCount = Math.max(1, Math.round(input.coBuyerCount));
  const downPaymentPercent = Math.min(90, Math.max(5, input.downPaymentPercent));
  const individualContributionInr = Math.max(0, input.individualContributionInr);
  const loanTenureYears = Math.min(35, Math.max(1, input.loanTenureYears));
  const annualInterestRate = Math.max(0, Math.min(30, input.annualInterestRate));

  const totalDownPaymentInr = Math.round(
    (propertyPriceInr * downPaymentPercent) / 100
  );
  const loanAmountInr = Math.max(0, propertyPriceInr - totalDownPaymentInr);
  const estimatedMonthlyEmiInr = calculateReducingBalanceEmi(
    loanAmountInr,
    annualInterestRate,
    loanTenureYears
  );
  const estimatedIndividualEmiShareInr = Math.round(
    estimatedMonthlyEmiInr / coBuyerCount
  );

  const totalMonths = loanTenureYears * 12;
  const totalPaymentInr = estimatedMonthlyEmiInr * totalMonths;
  const totalInterestPayableInr = Math.max(0, totalPaymentInr - loanAmountInr);

  const totalGroupContributionProvidedInr =
    individualContributionInr * coBuyerCount;
  const downPaymentGapInr = Math.max(
    0,
    totalDownPaymentInr - totalGroupContributionProvidedInr
  );

  // Includes property price + estimated 7% Tamil Nadu stamp duty & registration estimate
  const estimatedStampAndReg = Math.round(propertyPriceInr * 0.07);
  const totalGroupFinancialRequirementInr =
    propertyPriceInr + estimatedStampAndReg;

  return {
    propertyPriceInr,
    coBuyerCount,
    totalDownPaymentInr,
    loanAmountInr,
    estimatedMonthlyEmiInr,
    estimatedIndividualEmiShareInr,
    individualContributionInr,
    totalGroupContributionProvidedInr,
    downPaymentGapInr,
    totalInterestPayableInr,
    totalPaymentInr,
    totalGroupFinancialRequirementInr,
    disclaimer: FINANCIAL_ESTIMATE_DISCLAIMER,
  };
}

/**
 * Computes contribution-based ownership percentages:
 * Individual Ownership % = (Individual Agreed Ownership Contribution / Total Agreed Ownership Contribution) * 100
 */
export function calculateOwnershipShares(
  propertyPriceInr: number,
  participants: OwnershipParticipantInput[]
): OwnershipCalculationResult {
  const safePrice = Math.max(0, propertyPriceInr);
  const totalCashContributionInr = participants.reduce(
    (sum, p) => sum + Math.max(0, p.initialCashContributionInr),
    0
  );
  const totalAgreedContributionInr = participants.reduce(
    (sum, p) => sum + Math.max(0, p.agreedOwnershipContributionInr),
    0
  );

  const computedParticipants: OwnershipParticipantResult[] = participants.map(
    (p) => {
      const cash = Math.max(0, p.initialCashContributionInr);
      const agreedContrib = Math.max(0, p.agreedOwnershipContributionInr);
      const calculatedPercentage =
        totalAgreedContributionInr > 0
          ? Number(((agreedContrib / totalAgreedContributionInr) * 100).toFixed(2))
          : 0;
      const agreedPercentage =
        typeof p.customAgreedPercentage === "number" &&
        Number.isFinite(p.customAgreedPercentage)
          ? Number(Math.max(0, Math.min(100, p.customAgreedPercentage)).toFixed(2))
          : calculatedPercentage;

      return {
        id: p.id,
        name: p.name,
        initialCashContributionInr: cash,
        agreedOwnershipContributionInr: agreedContrib,
        calculatedPercentage,
        agreedPercentage,
      };
    }
  );

  const totalAgreedPercentage = Number(
    computedParticipants
      .reduce((sum, p) => sum + p.agreedPercentage, 0)
      .toFixed(2)
  );
  const isPercentageBalanced = Math.abs(totalAgreedPercentage - 100) <= 0.1;
  const remainingPropertyAmountInr = Math.max(
    0,
    safePrice - totalAgreedContributionInr
  );

  return {
    propertyPriceInr: safePrice,
    totalCashContributionInr,
    totalAgreedContributionInr,
    remainingPropertyAmountInr,
    totalAgreedPercentage,
    isPercentageBalanced,
    participants: computedParticipants,
    disclaimer: OWNERSHIP_DISCLAIMER,
  };
}
