import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateAffordability } from "@/lib/calculators";
import { checkRateLimit } from "@/lib/rate-limit";

const calcSchema = z.object({
  propertyPriceInr: z.number().positive(),
  coBuyerCount: z.number().int().min(1).max(12),
  individualContributionInr: z.number().min(0),
  downPaymentPercent: z.number().min(5).max(90),
  annualInterestRate: z.number().min(0).max(30),
  loanTenureYears: z.number().int().min(1).max(35),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`calc:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = calcSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const result = calculateAffordability(parsed.data);
  return NextResponse.json({ result });
}
