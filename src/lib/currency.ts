const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrNumberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric amount in Indian Rupees (e.g., ₹90,00,000).
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return inrFormatter.format(Math.round(amount));
}

/**
 * Formats an integer using Indian digit grouping without currency symbol.
 */
export function formatINRNumber(amount: number): string {
  if (!Number.isFinite(amount)) return "0";
  return inrNumberFormatter.format(Math.round(amount));
}

/**
 * Formats large INR values in Lakhs or Crores (e.g., ₹15 Lakh, ₹1.25 Cr).
 */
export function formatINRCompact(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return "₹0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 10_000_000) {
    const crores = abs / 10_000_000;
    const formatted = crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(2).replace(/\.?0+$/, "");
    return `${sign}₹${formatted} Cr`;
  }
  if (abs >= 100_000) {
    const lakhs = abs / 100_000;
    const formatted = lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2).replace(/\.?0+$/, "");
    return `${sign}₹${formatted} Lakh`;
  }
  if (abs >= 1_000) {
    const k = abs / 1_000;
    const formatted = k % 1 === 0 ? k.toFixed(0) : k.toFixed(1).replace(/\.0$/, "");
    return `${sign}₹${formatted}K`;
  }
  return formatINR(amount);
}

/**
 * Returns a broad non-sensitive INR bracket for limited public profiles.
 */
export function formatBudgetBracket(amount: number): string {
  if (amount <= 0) return "Not specified";
  if (amount < 6_000_000) return "Under ₹60 Lakh";
  if (amount < 9_000_000) return "₹60L – ₹90L";
  if (amount < 12_000_000) return "₹90L – ₹1.2 Cr";
  if (amount < 16_000_000) return "₹1.2 Cr – ₹1.6 Cr";
  return "₹1.6 Cr+";
}
