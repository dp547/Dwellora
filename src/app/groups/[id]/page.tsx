"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Send, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { formatINR } from "@/lib/currency";

export default function GroupDetailPage() {
  const params = useParams<{ id: string }>();
  const { currentUser, state, sendGroupMessage } = useNestment();
  const [messageText, setMessageText] = useState("");

  if (!currentUser) return <AppShell>{null}</AppShell>;

  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const isMember = members.some((m) => m.user_id === currentUser.user.id);

  if (!group || (!isMember && currentUser.user.role !== "admin")) {
    return (
      <AppShell>
        <div className="rounded-xl border border-red-500/30 bg-charcoal-900 p-8 text-center space-y-2">
          <ShieldAlert className="h-8 w-8 text-red-400 mx-auto" />
          <h1 className="text-lg font-semibold text-white">Access Restricted</h1>
          <p className="text-sm text-zinc-400">
            Group details and financial capacities are accessible only to authorized group members.
          </p>
        </div>
      </AppShell>
    );
  }

  const combinedIncome = members.reduce(
    (s, m) => s + (m.share_finances_with_group ? m.annual_income_shared_inr : 0),
    0
  );
  const totalDeclaredContribution = members.reduce(
    (s, m) => s + m.declared_contribution_inr,
    0
  );
  const fundingGap = Math.max(0, group.target_budget_inr - totalDeclaredContribution);
  const completionPct = Math.min(
    100,
    Math.round((members.length / group.max_group_size) * 100)
  );
  const groupMessages = state.messages.filter((m) => m.group_id === group.id);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!messageText.trim() || !group) return;
    sendGroupMessage(group.id, messageText);
    setMessageText("");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="capitalize">{group.status.replace("_", " ")}</Badge>
              {group.is_demo && <Badge variant="outline">Demo Group</Badge>}
            </div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl mt-2">
              {group.name}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">{group.preferred_location}</p>
          </div>
        </div>

        <GroupSubNav groupId={group.id} />

        {/* Group Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Members</p>
              <p className="text-xl font-bold text-white mt-1">
                {members.length} / {group.max_group_size}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Combined Annual Income</p>
              <p className="text-xl font-bold text-white mt-1">
                {formatINR(combinedIncome)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Declared Contribution</p>
              <p className="text-xl font-bold text-gold-400 mt-1">
                {formatINR(totalDeclaredContribution)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Target Budget</p>
              <p className="text-xl font-bold text-white mt-1">
                {formatINR(group.target_budget_inr)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-4">
              <p className="text-xs text-zinc-400">Remaining Loan / Gap</p>
              <p className="text-xl font-bold text-amber-300 mt-1">
                {formatINR(fundingGap)}
              </p>
            </CardContent>
          </Card>
        </div>

        <DisclaimerBox title="Mortgage Eligibility Notice">
          Combined annual income ({formatINR(combinedIncome)}) is an informational planning metric only and does NOT constitute approved mortgage eligibility. Banks and HFCs evaluate co-borrower applications independently.
        </DisclaimerBox>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Group Readiness & Member Contributions */}
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">Group Readiness &amp; Members</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Member Slots Filled</span>
                  <span className="text-white font-semibold">{completionPct}%</span>
                </div>
                <Progress value={completionPct} />
              </div>

              <div className="space-y-2.5 pt-2">
                {members.map((m) => {
                  const user = state.users.find((u) => u.user.id === m.user_id);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-charcoal-850 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {user?.profile.full_name ?? "Member"}{" "}
                          <span className="text-zinc-500 capitalize">({m.role})</span>
                        </p>
                        <p className="text-zinc-400">
                          {m.share_finances_with_group
                            ? `Income shared: ${formatINR(m.annual_income_shared_inr)}/yr`
                            : "Income kept private"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gold-400">
                          {formatINR(m.declared_contribution_inr)}
                        </p>
                        <p className="text-[11px] text-zinc-500">Declared capacity</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Private Group Messaging */}
          <Card className="bg-charcoal-900 border-white/10 flex flex-col">
            <CardHeader>
              <CardTitle className="text-base">
                Private Group Messaging
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {groupMessages.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    No messages yet. Start coordinating property visits and lawyer consultations.
                  </p>
                ) : (
                  groupMessages.map((msg) => {
                    const sender = state.users.find(
                      (u) => u.user.id === msg.sender_id
                    );
                    const isSelf = msg.sender_id === currentUser.user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`rounded-xl p-3 text-xs ${
                          isSelf
                            ? "bg-gold-500/15 border border-gold-500/30 ml-6"
                            : "bg-charcoal-850 border border-white/10 mr-6"
                        }`}
                      >
                        <p className="font-semibold text-gold-300 mb-1">
                          {sender?.profile.full_name ?? "Member"}
                        </p>
                        <p className="text-zinc-200">{msg.content}</p>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-white/10">
                <Input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Write a message to authorized group members..."
                />
                <Button type="submit" size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
