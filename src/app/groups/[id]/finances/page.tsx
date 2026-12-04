"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { calculateAffordability } from "@/lib/calculators";
import { formatINR, formatINRCompact } from "@/lib/currency";
import type { ContributionStatus, GroupContribution } from "@/types/database";

const COLORS = ["#E5B84B", "#FDE047", "#38BDF8", "#34D399", "#A78BFA"];

export default function GroupFinancesPage() {
  const params = useParams<{ id: string }>();
  const {
    currentUser,
    state,
    addGroupContribution,
    updateContributionStatus,
  } = useNestment();

  const [amountInr, setAmountInr] = useState(500_000);
  const [contributionType, setContributionType] =
    useState<GroupContribution["contribution_type"]>("down_payment");
  const [status, setStatus] = useState<ContributionStatus>("planned");
  const [notes, setNotes] = useState("");

  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const isMember = members.some((m) => m.user_id === currentUser?.user.id);

  if (!currentUser || !group || (!isMember && currentUser.user.role !== "admin")) {
    return (
      <AppShell>
        <p className="text-sm text-zinc-400">Authorized group membership required.</p>
      </AppShell>
    );
  }

  const groupContribs = state.contributions.filter(
    (c) => c.group_id === group.id
  );
  const combinedCapacity = members.reduce(
    (s, m) => s + m.declared_contribution_inr,
    0
  );
  const downPaymentTarget = Math.round(group.target_budget_inr * 0.2);
  const totalCommitted = groupContribs.reduce((s, c) => s + c.amount_inr, 0);
  const remainingFundingGap = Math.max(0, downPaymentTarget - totalCommitted);
  const progressPct = Math.min(
    100,
    Math.round((totalCommitted / Math.max(1, downPaymentTarget)) * 100)
  );

  const aff = calculateAffordability({
    propertyPriceInr: group.target_budget_inr,
    coBuyerCount: Math.max(1, members.length),
    individualContributionInr: Math.round(
      combinedCapacity / Math.max(1, members.length)
    ),
    downPaymentPercent: 20,
    annualInterestRate: 8.75,
    loanTenureYears: 20,
  });

  const barData = members.map((m) => {
    const user = state.users.find((u) => u.user.id === m.user_id);
    const recorded = groupContribs
      .filter((c) => c.user_id === m.user_id)
      .reduce((s, c) => s + c.amount_inr, 0);
    return {
      name: user?.profile.full_name.split(" ")[0] ?? "Member",
      capacity: m.declared_contribution_inr,
      recorded,
    };
  });

  const pieData = members.map((m) => {
    const user = state.users.find((u) => u.user.id === m.user_id);
    const pct =
      combinedCapacity > 0
        ? Number(((m.declared_contribution_inr / combinedCapacity) * 100).toFixed(1))
        : 0;
    return {
      name: user?.profile.full_name ?? "Member",
      value: pct,
    };
  });

  function handleAddContribution(e: React.FormEvent) {
    e.preventDefault();
    if (!group || amountInr <= 0) return;
    addGroupContribution(group.id, {
      amount_inr: amountInr,
      contribution_type: contributionType,
      status,
      notes: notes || null,
    });
    setNotes("");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {group.name} — Financial Dashboard
          </h1>
          <p className="text-sm text-zinc-400">
            Track declared capacities, planned/verified contributions, and estimated EMI shares.
          </p>
        </div>

        <GroupSubNav groupId={group.id} />

        <DisclaimerBox title="No Pooled Funds Held by NESTMENT" variant="warning">
          NESTMENT does not collect, hold, or escrow money. Contribution statuses (Planned, Pending, Independently Verified Paid) are tracking records maintained by authorized group members.
        </DisclaimerBox>

        {/* Top KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Property Budget</p>
              <p className="text-lg font-bold text-white mt-1">
                {formatINR(group.target_budget_inr)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Combined Capacity</p>
              <p className="text-lg font-bold text-gold-400 mt-1">
                {formatINR(combinedCapacity)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">20% Down-Payment Target</p>
              <p className="text-lg font-bold text-white mt-1">
                {formatINR(downPaymentTarget)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Amount Committed</p>
              <p className="text-lg font-bold text-emerald-400 mt-1">
                {formatINR(totalCommitted)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Est. Monthly Group EMI</p>
              <p className="text-lg font-bold text-white mt-1">
                {formatINR(aff.estimatedMonthlyEmiInr)}/mo
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Funding Progress Bar */}
        <Card className="bg-charcoal-900 border-white/10">
          <CardContent className="p-5 space-y-2">
            <div className="flex flex-wrap justify-between text-xs">
              <span className="text-zinc-300 font-medium">
                Down-Payment Commitment Progress ({progressPct}%)
              </span>
              <span className="text-amber-300">
                Remaining Target Gap: {formatINR(remainingFundingGap)}
              </span>
            </div>
            <Progress value={progressPct} />
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Declared Capacity vs. Recorded Contributions
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272F" />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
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
                    }}
                  />
                  <Bar dataKey="capacity" name="Declared Capacity" fill="#E5B84B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="recorded" name="Recorded Tranches" fill="#34D399" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Proposed Share Distribution (%)
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => `${v}%`}
                    contentStyle={{
                      backgroundColor: "#141418",
                      border: "1px solid #27272F",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Contribution Ledger & Form */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Record Proposed Contribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddContribution} className="space-y-3">
                <div className="space-y-1">
                  <Label>Amount (₹)</Label>
                  <Input
                    type="number"
                    min={1000}
                    value={amountInr}
                    onChange={(e) => setAmountInr(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Contribution Type</Label>
                  <select
                    value={contributionType}
                    onChange={(e) =>
                      setContributionType(
                        e.target.value as GroupContribution["contribution_type"]
                      )
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="down_payment">Down Payment</option>
                    <option value="stamp_duty">Stamp Duty</option>
                    <option value="registration">Registration Fee</option>
                    <option value="legal_fee">Legal Verification Fee</option>
                    <option value="reserve">Maintenance Reserve</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Verification Status</Label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ContributionStatus)
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="planned">Planned</option>
                    <option value="pending">Pending Transfer</option>
                    <option value="verified_paid">Independently Verified Paid</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Notes</Label>
                  <Input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Bank FD maturity / builder milestone"
                  />
                </div>
                <Button type="submit" className="w-full">
                  Add Contribution Record
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Contribution Ledger ({groupContribs.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {groupContribs.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  No contribution records logged yet.
                </p>
              ) : (
                groupContribs.map((c) => {
                  const member = state.users.find((u) => u.user.id === c.user_id);
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {member?.profile.full_name} ·{" "}
                          <span className="text-gold-400">{formatINR(c.amount_inr)}</span>
                        </p>
                        <p className="text-zinc-400 capitalize">
                          {c.contribution_type.replace("_", " ")}
                          {c.notes ? ` — ${c.notes}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            c.status === "verified_paid"
                              ? "success"
                              : c.status === "pending"
                              ? "warning"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {c.status.replace("_", " ")}
                        </Badge>
                        {c.user_id === currentUser.user.id && (
                          <select
                            value={c.status}
                            onChange={(e) =>
                              updateContributionStatus(
                                c.id,
                                e.target.value as ContributionStatus
                              )
                            }
                            className="h-7 rounded border border-white/15 bg-charcoal-900 px-2 text-[11px] text-zinc-200"
                          >
                            <option value="planned">Planned</option>
                            <option value="pending">Pending</option>
                            <option value="verified_paid">Verified Paid</option>
                          </select>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
