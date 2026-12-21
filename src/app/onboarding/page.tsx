"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useDwellora } from "@/context/dwellora-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { PILOT_LOCATIONS, onboardingSchema } from "@/lib/validators";
import { Lock, CheckCircle2 } from "lucide-react";
import type {
  EmploymentStatus,
  PropertyType,
  PurchasePurpose,
  PurchaseTimeline,
} from "@/types/database";

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, updateOnboardingProfile } = useDwellora();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [fullName, setFullName] = useState(
    currentUser?.profile.full_name ?? ""
  );
  const [ageRange, setAgeRange] = useState(
    currentUser?.profile.age_range ?? "26-30"
  );
  const [city, setCity] = useState(currentUser?.profile.city ?? "Bengaluru, Mumbai, Pune & more");
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>(
    currentUser?.profile.employment_status ?? "salaried"
  );
  const [occupation, setOccupation] = useState(
    currentUser?.profile.occupation ?? ""
  );
  const [bio, setBio] = useState(currentUser?.profile.bio ?? "");

  // Financial (Private)
  const [annualIncomeInr, setAnnualIncomeInr] = useState(
    currentUser?.financial.annual_income_inr ?? 1_500_000
  );
  const [monthlyIncomeInr, setMonthlyIncomeInr] = useState(
    currentUser?.financial.monthly_income_inr ?? 125_000
  );
  const [approximateSavingsInr, setApproximateSavingsInr] = useState(
    currentUser?.financial.approximate_savings_inr ?? 1_500_000
  );
  const [availableDownPaymentInr, setAvailableDownPaymentInr] = useState(
    currentUser?.financial.available_down_payment_inr ?? 1_200_000
  );
  const [existingMonthlyCommitmentsInr, setExistingMonthlyCommitmentsInr] =
    useState(currentUser?.financial.existing_monthly_commitments_inr ?? 10_000);
  const [preferredPropertyBudgetInr, setPreferredPropertyBudgetInr] = useState(
    currentUser?.financial.preferred_property_budget_inr ?? 9_000_000
  );

  // Preferences
  const [preferredPropertyType, setPreferredPropertyType] =
    useState<PropertyType>(
      currentUser?.preferences.preferred_property_type ?? "apartment"
    );
  const [preferredLocations, setPreferredLocations] = useState<string[]>(
    currentUser?.preferences.preferred_locations ?? ["Bengaluru, Mumbai, Pune & more", "OMR"]
  );
  const [preferredBedrooms, setPreferredBedrooms] = useState(
    currentUser?.preferences.preferred_bedrooms ?? 3
  );
  const [purchaseTimeline, setPurchaseTimeline] = useState<PurchaseTimeline>(
    currentUser?.preferences.purchase_timeline ?? "3_6_months"
  );
  const [preferredGroupSize, setPreferredGroupSize] = useState(
    currentUser?.preferences.preferred_group_size ?? 3
  );
  const [purchasePurpose, setPurchasePurpose] = useState<PurchasePurpose>(
    currentUser?.preferences.purchase_purpose ?? "self_use"
  );

  useEffect(() => {
    if (!currentUser) return;
    setFullName(currentUser.profile.full_name ?? "");
    setAgeRange(currentUser.profile.age_range ?? "26-30");
    setCity(currentUser.profile.city ?? "Bengaluru, Mumbai, Pune & more");
    setEmploymentStatus(currentUser.profile.employment_status ?? "salaried");
    setOccupation(currentUser.profile.occupation ?? "");
    setBio(currentUser.profile.bio ?? "");
    setAnnualIncomeInr(currentUser.financial.annual_income_inr ?? 1_500_000);
    setMonthlyIncomeInr(currentUser.financial.monthly_income_inr ?? 125_000);
    setApproximateSavingsInr(currentUser.financial.approximate_savings_inr ?? 1_500_000);
    setAvailableDownPaymentInr(currentUser.financial.available_down_payment_inr ?? 1_200_000);
    setExistingMonthlyCommitmentsInr(currentUser.financial.existing_monthly_commitments_inr ?? 10_000);
    setPreferredPropertyBudgetInr(currentUser.financial.preferred_property_budget_inr ?? 9_000_000);
    setPreferredPropertyType(currentUser.preferences.preferred_property_type ?? "apartment");
    setPreferredLocations(currentUser.preferences.preferred_locations ?? ["Bengaluru, Mumbai, Pune & more", "OMR"]);
    setPreferredBedrooms(currentUser.preferences.preferred_bedrooms ?? 3);
    setPurchaseTimeline(currentUser.preferences.purchase_timeline ?? "3_6_months");
    setPreferredGroupSize(currentUser.preferences.preferred_group_size ?? 3);
    setPurchasePurpose(currentUser.preferences.purchase_purpose ?? "self_use");
  }, [currentUser]);

  function toggleLocation(loc: string) {
    setPreferredLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    setErrorMsg(null);

    const parsed = onboardingSchema.safeParse({
      fullName,
      ageRange,
      city,
      employmentStatus,
      occupation,
      bio,
      annualIncomeInr,
      monthlyIncomeInr,
      approximateSavingsInr,
      availableDownPaymentInr,
      existingMonthlyCommitmentsInr,
      preferredPropertyBudgetInr,
      preferredPropertyType,
      preferredLocations,
      preferredBedrooms,
      purchaseTimeline,
      preferredGroupSize,
      purchasePurpose,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Check your profile details.");
      return;
    }

    const v = parsed.data;
    await updateOnboardingProfile(currentUser.user.id, {
      profile: {
        full_name: v.fullName,
        age_range: v.ageRange,
        city: v.city,
        employment_status: v.employmentStatus,
        occupation: v.occupation,
        bio: v.bio,
      },
      financial: {
        annual_income_inr: v.annualIncomeInr,
        monthly_income_inr: v.monthlyIncomeInr,
        approximate_savings_inr: v.approximateSavingsInr,
        available_down_payment_inr: v.availableDownPaymentInr,
        existing_monthly_commitments_inr: v.existingMonthlyCommitmentsInr,
        preferred_property_budget_inr: v.preferredPropertyBudgetInr,
      },
      preferences: {
        preferred_property_type: v.preferredPropertyType,
        preferred_locations: v.preferredLocations,
        preferred_bedrooms: v.preferredBedrooms,
        purchase_timeline: v.purchaseTimeline,
        preferred_group_size: v.preferredGroupSize,
        purchase_purpose: v.purchasePurpose,
      },
    });

    router.push("/dashboard");
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Co-Buyer Onboarding
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            Complete Your Compatibility &amp; Financial Profile
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Used to calculate transparent co-buyer compatibility scores across India micro-markets.
          </p>
        </div>

        <DisclaimerBox title="Privacy Guarantee">
          Your exact annual income, savings, and down-payment capacity are strictly private. Other users only see broad budget brackets and compatibility percentages unless you explicitly share within an authorized group.
        </DisclaimerBox>

        {errorMsg && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Personal */}
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle>1. Personal Information</CardTitle>
              <CardDescription>Displayed on your limited public co-buyer card.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Age Range</Label>
                <select
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                >
                  {["21-25", "26-30", "31-35", "36-40", "41-50", "50+"].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Employment Status</Label>
                <select
                  value={employmentStatus}
                  onChange={(e) => setEmploymentStatus(e.target.value as EmploymentStatus)}
                  className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                >
                  <option value="salaried">Salaried</option>
                  <option value="self_employed">Self-Employed</option>
                  <option value="business_owner">Business Owner</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="nri">NRI</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Occupation / Role</Label>
                <Input
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g., Senior Software Engineer"
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Short Co-Buying Bio</Label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Describe your co-buying goals and preferred lifestyle..."
                  className="w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-gold-500/60"
                />
              </div>
            </CardContent>
          </Card>

          {/* Financial */}
          <Card className="bg-charcoal-900 border-gold-500/25">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-gold-400" />
                2. Private Financial Profile (INR)
              </CardTitle>
              <CardDescription>
                Protected by Row-Level Security; never shown publicly.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Annual Income (₹)</Label>
                <Input
                  type="number"
                  value={annualIncomeInr}
                  onChange={(e) => setAnnualIncomeInr(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Monthly Income (₹)</Label>
                <Input
                  type="number"
                  value={monthlyIncomeInr}
                  onChange={(e) => setMonthlyIncomeInr(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Approximate Savings (₹)</Label>
                <Input
                  type="number"
                  value={approximateSavingsInr}
                  onChange={(e) => setApproximateSavingsInr(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Available Down-Payment Contribution (₹)</Label>
                <Input
                  type="number"
                  value={availableDownPaymentInr}
                  onChange={(e) => setAvailableDownPaymentInr(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Existing Monthly Commitments (₹, optional)</Label>
                <Input
                  type="number"
                  value={existingMonthlyCommitmentsInr}
                  onChange={(e) =>
                    setExistingMonthlyCommitmentsInr(Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Preferred Total Property Budget (₹)</Label>
                <Input
                  type="number"
                  value={preferredPropertyBudgetInr}
                  onChange={(e) =>
                    setPreferredPropertyBudgetInr(Number(e.target.value))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle>3. Property &amp; Group Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Preferred All-India Edition Locations</Label>
                <div className="flex flex-wrap gap-2">
                  {PILOT_LOCATIONS.map((loc) => {
                    const selected = preferredLocations.includes(loc);
                    return (
                      <button
                        type="button"
                        key={loc}
                        onClick={() => toggleLocation(loc)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? "border-gold-400 bg-gold-500/20 text-gold-300"
                            : "border-white/15 bg-charcoal-850 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Preferred Property Type</Label>
                  <select
                    value={preferredPropertyType}
                    onChange={(e) =>
                      setPreferredPropertyType(e.target.value as PropertyType)
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="villa">Villa</option>
                    <option value="independent_house">Independent House</option>
                    <option value="penthouse">Penthouse</option>
                    <option value="plot">Plot</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Bedrooms</Label>
                  <select
                    value={preferredBedrooms}
                    onChange={(e) => setPreferredBedrooms(Number(e.target.value))}
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    {[1, 2, 3, 4, 5].map((b) => (
                      <option key={b} value={b}>{b} BHK</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Purchase Timeline</Label>
                  <select
                    value={purchaseTimeline}
                    onChange={(e) =>
                      setPurchaseTimeline(e.target.value as PurchaseTimeline)
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="immediate">Immediate (0–3 Months)</option>
                    <option value="3_6_months">3–6 Months</option>
                    <option value="6_12_months">6–12 Months</option>
                    <option value="12_plus_months">12+ Months</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Preferred Group Size</Label>
                  <Input
                    type="number"
                    min={2}
                    max={8}
                    value={preferredGroupSize}
                    onChange={(e) => setPreferredGroupSize(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Intended Property Purpose</Label>
                  <select
                    value={purchasePurpose}
                    onChange={(e) =>
                      setPurchasePurpose(e.target.value as PurchasePurpose)
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="self_use">Self-Use (Primary Residence)</option>
                    <option value="investment">Long-Term Rental / Co-Investment</option>
                    <option value="hybrid">Hybrid (Shared Usage / Rental)</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full sm:w-auto">
            <CheckCircle2 className="h-4 w-4" />
            Save Profile &amp; Go to Dashboard
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
