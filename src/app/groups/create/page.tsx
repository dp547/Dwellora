"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useDwellora } from "@/context/dwellora-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createGroupSchema, PILOT_LOCATIONS } from "@/lib/validators";

export default function CreateGroupPage() {
  const router = useRouter();
  const { currentUser, createGroup } = useDwellora();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("OMR");
  const [targetBudgetInr, setTargetBudgetInr] = useState(9_000_000);
  const [maxGroupSize, setMaxGroupSize] = useState(3);
  const [declaredContributionInr, setDeclaredContributionInr] = useState(
    currentUser?.financial.available_down_payment_inr ?? 1_500_000
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = createGroupSchema.safeParse({
      name,
      description,
      preferredLocation,
      targetBudgetInr,
      maxGroupSize,
      declaredContributionInr,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Check group inputs.");
      return;
    }
    const created = createGroup(parsed.data);
    if (created) {
      router.push(`/groups/${created.id}`);
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            New Group
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            Create a Private Co-Buying Group
          </h1>
        </div>

        <Card className="bg-charcoal-900 border-white/10">
          <CardHeader>
            <CardTitle>Group Details</CardTitle>
            <CardDescription>
              Only members you invite and accept can view this group&apos;s private contributions and chats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {errorMsg && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Group Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Sholinganallur 3BHK Co-Buyers"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Description</Label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Share target timelines, occupancy preferences, and goals..."
                  className="w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Preferred Location</Label>
                  <select
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    {PILOT_LOCATIONS.map((loc) => (
                      <option key={loc} value={`${loc}, Bengaluru, Mumbai, Pune & more`}>
                        {loc}, Bengaluru, Mumbai, Pune & more
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Target Group Size</Label>
                  <Input
                    type="number"
                    min={2}
                    max={10}
                    value={maxGroupSize}
                    onChange={(e) => setMaxGroupSize(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Target Property Budget (₹)</Label>
                  <Input
                    type="number"
                    value={targetBudgetInr}
                    onChange={(e) => setTargetBudgetInr(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Your Declared Contribution (₹)</Label>
                  <Input
                    type="number"
                    value={declaredContributionInr}
                    onChange={(e) =>
                      setDeclaredContributionInr(Number(e.target.value))
                    }
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                Create Private Group
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
