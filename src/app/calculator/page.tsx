"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, PieChart as PieIcon, Plus, Trash2 } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppShell } from "@/components/layout/app-shell";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { useNestment } from "@/context/nestment-context";
import {
  calculateAffordability,
  calculateOwnershipShares,
  type OwnershipParticipantInput,
} from "@/lib/calculators";
import { formatINR, formatINRCompact } from "@/lib/currency";

const GOLD_PALETTE = ["#E5B84B", "#FDE047", "#CA8A04", "#9CA3AF", "#38BDF8"];

export default function CalculatorPage() {
  const { currentUser } = useNestment();
  const [activeTab, setActiveTab] = useState<"affordability" | "ownership">(
    "affordability"
  );

  // Affordability State
  const [propertyPrice, setPropertyPrice] = useState(9_000_000);
  const [coBuyerCount, setCoBuyerCount] = useState(3);
  const [individualContribution, setIndividualContribution] = useState(1_500_000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.75);
  const [tenureYears, setTenureYears] = useState(20);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = Number(params.get("price"));
    const b = Number(params.get("buyers"));
    if (Number.isFinite(p) && p > 0) setPropertyPrice(p);
    if (Number.isFinite(b) && b >= 1) setCoBuyerCount(Math.round(b));
  }, []);

  // Ownership State (Pre-populated with prompt example: ₹90L property, 20L + 15L + 10L)
  const [ownershipPrice, setOwnershipPrice] = useState(9_000_000);
  const [participants, setParticipants] = useState<OwnershipParticipantInput[]>([
    {
      id: "p1",
      name: "Person A",
      initialCashContributionInr: 2_000_000,
      agreedOwnershipContributionInr: 2_000_000,
    },
    {
      id: "p2",
      name: "Person B",
      initialCashContributionInr: 1_500_000,
      agreedOwnershipContributionInr: 1_500_000,
    },
    {
      id: "p3",
      name: "Person C",
      initialCashContributionInr: 1_000_000,
      agreedOwnershipContributionInr: 1_000_000,
    },
  ]);

  const affResult = useMemo(
    () =>
      calculateAffordability({
        propertyPriceInr: propertyPrice,
        coBuyerCount,
        individualContributionInr: individualContribution,
        downPaymentPercent,
        annualInterestRate: interestRate,
        loanTenureYears: tenureYears,
      }),
    [
      propertyPrice,
      coBuyerCount,
      individualContribution,
      downPaymentPercent,
      interestRate,
      tenureYears,
    ]
  );

  const ownResult = useMemo(
    () => calculateOwnershipShares(ownershipPrice, participants),
    [ownershipPrice, participants]
  );

  const emiChartData = [
    { name: "Principal", value: affResult.loanAmountInr },
    { name: "Est. Total Interest", value: affResult.totalInterestPayableInr },
  ];

  function updateParticipant(
    id: string,
    field: keyof OwnershipParticipantInput,
    value: string | number
  ) {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  }

  function addParticipant() {
    setParticipants((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: `Person ${String.fromCharCode(65 + prev.length)}`,
        initialCashContributionInr: 1_000_000,
        agreedOwnershipContributionInr: 1_000_000,
      },
    ]);
  }

  function removeParticipant(id: string) {
    if (participants.length <= 2) return;
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  }

  const body = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Financial Planning Tools
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl mt-1">
            Affordability, EMI &amp; Ownership Calculators
          </h1>
          <p className="text-sm text-zinc-400">
            Instant Indian Rupee (INR) estimates using reducing-balance EMI formulas.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-charcoal-900 p-1">
          <button
            onClick={() => setActiveTab("affordability")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "affordability"
                ? "bg-gold-500 text-charcoal-950"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Affordability &amp; EMI
          </button>
          <button
            onClick={() => setActiveTab("ownership")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "ownership"
                ? "bg-gold-500 text-charcoal-950"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <PieIcon className="h-3.5 w-3.5" />
            Ownership Share
          </button>
        </div>
      </div>

      {activeTab === "affordability" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">Loan &amp; Group Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Total Property Price (₹)</Label>
                <Input
                  type="number"
                  value={propertyPrice}
                  onChange={(e) => setPropertyPrice(Number(e.target.value))}
                />
                <p className="text-[11px] text-zinc-500">
                  {formatINRCompact(propertyPrice)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Number of Co-Buyers</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={coBuyerCount}
                    onChange={(e) => setCoBuyerCount(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Down Payment (%)</Label>
                  <Input
                    type="number"
                    min={5}
                    max={90}
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Individual Upfront Contribution (₹)</Label>
                <Input
                  type="number"
                  value={individualContribution}
                  onChange={(e) =>
                    setIndividualContribution(Number(e.target.value))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Annual Interest Rate (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Loan Tenure (Years)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={35}
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-charcoal-900 border-gold-500/30">
                <CardContent className="p-5">
                  <p className="text-xs text-zinc-400">Est. Total Monthly EMI</p>
                  <p className="text-2xl font-bold text-gold-400 mt-1">
                    {formatINR(affResult.estimatedMonthlyEmiInr)}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-charcoal-900 border-white/10">
                <CardContent className="p-5">
                  <p className="text-xs text-zinc-400">Est. EMI / Co-Buyer</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatINR(affResult.estimatedIndividualEmiShareInr)}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-charcoal-900 border-white/10">
                <CardContent className="p-5">
                  <p className="text-xs text-zinc-400">Remaining Loan Principal</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatINRCompact(affResult.loanAmountInr)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base">
                  Financial Requirement Breakdown (Estimates)
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2 items-center">
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total Down Payment ({downPaymentPercent}%)</span>
                    <span className="font-semibold text-white">
                      {formatINR(affResult.totalDownPaymentInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Group Upfront Provided ({coBuyerCount}×)</span>
                    <span className="font-semibold text-emerald-400">
                      {formatINR(affResult.totalGroupContributionProvidedInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Down-Payment Gap</span>
                    <span className="font-semibold text-amber-300">
                      {formatINR(affResult.downPaymentGapInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2">
                    <span className="text-zinc-400">Est. Total Interest ({tenureYears} yrs)</span>
                    <span className="font-semibold text-white">
                      {formatINR(affResult.totalInterestPayableInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-300 font-medium">
                      Total Group Req. (incl. ~7% Stamp/Reg est.)
                    </span>
                    <span className="font-bold text-gold-400">
                      {formatINR(affResult.totalGroupFinancialRequirementInr)}
                    </span>
                  </div>
                </div>

                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={emiChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272F" />
                      <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                      <YAxis
                        stroke="#9CA3AF"
                        fontSize={11}
                        tickFormatter={(v) => formatINRCompact(Number(v))}
                      />
                      <Tooltip
                        formatter={(val) => formatINR(Number(val))}
                        contentStyle={{
                          backgroundColor: "#141418",
                          border: "1px solid #27272F",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                      />
                      <Bar dataKey="value" fill="#E5B84B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <DisclaimerBox title="Estimate Only — Not Loan Approval">
              {affResult.disclaimer}
            </DisclaimerBox>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 bg-charcoal-900 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                Co-Buyer Ownership Contributions
              </CardTitle>
              <Button size="sm" variant="outline" onClick={addParticipant}>
                <Plus className="h-3.5 w-3.5" />
                Add Co-Buyer
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Target Property Price (₹)</Label>
                <Input
                  type="number"
                  value={ownershipPrice}
                  onChange={(e) => setOwnershipPrice(Number(e.target.value))}
                />
              </div>

              <div className="space-y-3">
                {participants.map((p) => (
                  <div
                    key={p.id}
                    className="grid gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-3 sm:grid-cols-12 items-end"
                  >
                    <div className="sm:col-span-3 space-y-1">
                      <Label className="text-xs">Name</Label>
                      <Input
                        value={p.name}
                        onChange={(e) =>
                          updateParticipant(p.id, "name", e.target.value)
                        }
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <Label className="text-xs">Initial Cash (₹)</Label>
                      <Input
                        type="number"
                        value={p.initialCashContributionInr}
                        onChange={(e) =>
                          updateParticipant(
                            p.id,
                            "initialCashContributionInr",
                            Number(e.target.value)
                          )
                        }
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <Label className="text-xs">Agreed Ownership Contrib. (₹)</Label>
                      <Input
                        type="number"
                        value={p.agreedOwnershipContributionInr}
                        onChange={(e) =>
                          updateParticipant(
                            p.id,
                            "agreedOwnershipContributionInr",
                            Number(e.target.value)
                          )
                        }
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={participants.length <= 2}
                        onClick={() => removeParticipant(p.id)}
                      >
                        <Trash2 className="h-4 w-4 text-zinc-400" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-charcoal-900 border-gold-500/30">
              <CardHeader>
                <CardTitle className="text-base">
                  Proposed Ownership Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={ownResult.participants}
                        dataKey="agreedPercentage"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {ownResult.participants.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={GOLD_PALETTE[index % GOLD_PALETTE.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) => `${v}%`}
                        contentStyle={{
                          backgroundColor: "#141418",
                          border: "1px solid #27272F",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2 text-xs">
                  {ownResult.participants.map((p, i) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg bg-charcoal-850 px-3 py-2"
                    >
                      <span className="flex items-center gap-2 text-white font-medium">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              GOLD_PALETTE[i % GOLD_PALETTE.length],
                          }}
                        />
                        {p.name}
                      </span>
                      <span className="text-zinc-400">
                        {formatINR(p.agreedOwnershipContributionInr)}
                      </span>
                      <span className="font-bold text-gold-400">
                        {p.calculatedPercentage}%
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total Agreed Contribution</span>
                    <span className="font-semibold text-white">
                      {formatINR(ownResult.totalAgreedContributionInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Remaining Property Amount</span>
                    <span className="font-semibold text-amber-300">
                      {formatINR(ownResult.remainingPropertyAmountInr)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <DisclaimerBox title="Proposed Financial Allocation Only" variant="warning">
              {ownResult.disclaimer}
            </DisclaimerBox>
          </div>
        </div>
      )}
    </div>
  );

  if (currentUser) {
    return <AppShell>{body}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        {body}
      </main>
      <Footer />
    </div>
  );
}
