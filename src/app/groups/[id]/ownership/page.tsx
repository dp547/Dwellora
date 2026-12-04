"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { calculateOwnershipShares } from "@/lib/calculators";
import { formatINR } from "@/lib/currency";

const COLORS = ["#E5B84B", "#FDE047", "#38BDF8", "#34D399", "#A78BFA"];

export default function GroupOwnershipPage() {
  const params = useParams<{ id: string }>();
  const { currentUser, state, saveOwnershipAllocations } = useNestment();
  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const isMember = members.some((m) => m.user_id === currentUser?.user.id);

  const existingAllocs = state.ownershipAllocations.filter(
    (o) => o.group_id === params.id
  );

  const [rows, setRows] = useState(() =>
    members.map((m) => {
      const existing = existingAllocs.find((a) => a.user_id === m.user_id);
      const user = state.users.find((u) => u.user.id === m.user_id);
      return {
        userId: m.user_id,
        name: user?.profile.full_name ?? "Member",
        cash: existing?.cash_contribution_inr ?? m.declared_contribution_inr,
        agreedContrib:
          existing?.agreed_contribution_inr ?? m.declared_contribution_inr,
        customPct: existing?.agreed_percentage,
      };
    })
  );
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    if (rows.length === 0 && members.length > 0) {
      setRows(
        members.map((m) => {
          const existing = existingAllocs.find((a) => a.user_id === m.user_id);
          const user = state.users.find((u) => u.user.id === m.user_id);
          return {
            userId: m.user_id,
            name: user?.profile.full_name ?? "Member",
            cash: existing?.cash_contribution_inr ?? m.declared_contribution_inr,
            agreedContrib:
              existing?.agreed_contribution_inr ?? m.declared_contribution_inr,
            customPct: existing?.agreed_percentage,
          };
        })
      );
    }
  }, [rows.length, members, existingAllocs, state.users]);

  const result = useMemo(
    () =>
      calculateOwnershipShares(
        group?.target_budget_inr ?? 0,
        rows.map((r) => ({
          id: r.userId,
          name: r.name,
          initialCashContributionInr: r.cash,
          agreedOwnershipContributionInr: r.agreedContrib,
          customAgreedPercentage: r.customPct,
        }))
      ),
    [group?.target_budget_inr, rows]
  );

  if (!currentUser || !group || (!isMember && currentUser.user.role !== "admin")) {
    return (
      <AppShell>
        <p className="text-sm text-zinc-400">Authorized group membership required.</p>
      </AppShell>
    );
  }

  function handleSave() {
    if (!group) return;
    saveOwnershipAllocations(
      group.id,
      result.participants.map((p) => ({
        id: `own-${group.id}-${p.id}`,
        group_id: group.id,
        user_id: p.id,
        cash_contribution_inr: p.initialCashContributionInr,
        agreed_contribution_inr: p.agreedOwnershipContributionInr,
        calculated_percentage: p.calculatedPercentage,
        agreed_percentage: p.agreedPercentage,
        notes: "Proposed allocation recorded inside NESTMENT.",
      }))
    );
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {group.name} — Ownership Share Modeling
          </h1>
          <p className="text-sm text-zinc-400">
            Model contribution-based percentages and custom agreed ownership splits.
          </p>
        </div>

        <GroupSubNav groupId={group.id} />

        <DisclaimerBox title="Proposed Financial Allocation Only" variant="warning">
          {result.disclaimer}
        </DisclaimerBox>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Co-Owner Contributions &amp; Agreed Equity (%)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {rows.map((row, idx) => (
                <div
                  key={row.userId}
                  className="grid gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-4 sm:grid-cols-3"
                >
                  <div>
                    <p className="text-xs text-zinc-400">Co-Buyer</p>
                    <p className="font-semibold text-white text-sm mt-1">
                      {row.name}
                    </p>
                    <p className="text-[11px] text-gold-400 mt-1">
                      Formula Share:{" "}
                      {result.participants[idx]?.calculatedPercentage ?? 0}%
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Agreed Ownership Contrib. (₹)</Label>
                    <Input
                      type="number"
                      value={row.agreedContrib}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setRows((prev) =>
                          prev.map((r) =>
                            r.userId === row.userId
                              ? { ...r, agreedContrib: val, customPct: undefined }
                              : r
                          )
                        );
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Agreed Percentage (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={
                        row.customPct ??
                        result.participants[idx]?.calculatedPercentage ??
                        0
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setRows((prev) =>
                          prev.map((r) =>
                            r.userId === row.userId ? { ...r, customPct: val } : r
                          )
                        );
                      }}
                    />
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-zinc-400">
                  Total Agreed Percentage:{" "}
                  <strong
                    className={
                      result.isPercentageBalanced
                        ? "text-emerald-400"
                        : "text-amber-300"
                    }
                  >
                    {result.totalAgreedPercentage}%
                  </strong>{" "}
                  (Target: 100%)
                </p>
                <div className="flex items-center gap-3">
                  {savedFlag && (
                    <span className="text-xs text-emerald-400">Saved!</span>
                  )}
                  <Button onClick={handleSave}>Save Proposed Allocation</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 bg-charcoal-900 border-gold-500/25">
            <CardHeader>
              <CardTitle className="text-base">
                Ownership Distribution Visualization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={result.participants}
                      dataKey="agreedPercentage"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {result.participants.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => `${val}%`}
                      contentStyle={{
                        backgroundColor: "#141418",
                        border: "1px solid #27272F",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Property Target Price</span>
                  <span className="text-white font-semibold">
                    {formatINR(result.propertyPriceInr)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Total Agreed Contributions</span>
                  <span className="text-gold-400 font-semibold">
                    {formatINR(result.totalAgreedContributionInr)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Remaining Loan / Amount</span>
                  <span className="text-amber-300 font-semibold">
                    {formatINR(result.remainingPropertyAmountInr)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
