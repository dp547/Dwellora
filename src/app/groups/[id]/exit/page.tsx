"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { exitRequestSchema } from "@/lib/validators";
import type { ExitRequest, TransferOption } from "@/types/database";

export default function GroupExitPage() {
  const params = useParams<{ id: string }>();
  const {
    currentUser,
    state,
    submitExitRequest,
    updateExitRequestStatus,
  } = useNestment();

  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const myMembership = members.find((m) => m.user_id === currentUser?.user.id);
  const isAdmin =
    myMembership?.role === "creator" || myMembership?.role === "admin";

  const [intendedExitDate, setIntendedExitDate] = useState("2027-06-30");
  const [transferOption, setTransferOption] = useState<TransferOption>(
    "transfer_to_co_owner"
  );
  const [proposedTransferToUserId, setProposedTransferToUserId] =
    useState<string>("");
  const [proposedOwnershipPercentage, setProposedOwnershipPercentage] =
    useState(33.33);
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!currentUser || !group || (!myMembership && currentUser.user.role !== "admin")) {
    return (
      <AppShell>
        <p className="text-sm text-zinc-400">Authorized group membership required.</p>
      </AppShell>
    );
  }

  const exitRequests = state.exitRequests.filter(
    (er) => er.group_id === group.id
  );
  const otherMembers = members.filter(
    (m) => m.user_id !== currentUser.user.id
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!group) return;
    setErrorMsg(null);
    const parsed = exitRequestSchema.safeParse({
      intendedExitDate,
      transferOption,
      proposedTransferToUserId: proposedTransferToUserId || null,
      proposedOwnershipPercentage,
      reason,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Check exit request fields.");
      return;
    }
    submitExitRequest(group.id, {
      intended_exit_date: parsed.data.intendedExitDate,
      transfer_option: parsed.data.transferOption,
      proposed_transfer_to_user_id: parsed.data.proposedTransferToUserId ?? null,
      proposed_ownership_percentage: parsed.data.proposedOwnershipPercentage,
      reason: parsed.data.reason,
    });
    setReason("");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {group.name} — Exit &amp; Ownership Transfer
          </h1>
          <p className="text-sm text-zinc-400">
            Log exit intentions, notify co-owners, and document agreed next steps.
          </p>
        </div>

        <GroupSubNav groupId={group.id} />

        <DisclaimerBox title="No Resale or Replacement Guarantee" variant="warning">
          Submitting an exit request coordinates group communication only. NESTMENT does not guarantee that a replacement co-owner or buyer will be found. All ownership transfers remain subject to applicable Indian law, lender NOC/approval, co-ownership agreement terms, and Sub-Registrar registration.
        </DisclaimerBox>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4 text-gold-400" />
                Submit Exit Notice
              </CardTitle>
            </CardHeader>
            <CardContent>
              {errorMsg && (
                <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  {errorMsg}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <Label>Intended Exit Date</Label>
                  <Input
                    type="date"
                    value={intendedExitDate}
                    onChange={(e) => setIntendedExitDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Informational Exit Path</Label>
                  <select
                    value={transferOption}
                    onChange={(e) =>
                      setTransferOption(e.target.value as TransferOption)
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                  >
                    <option value="transfer_to_co_owner">
                      Transfer Share to Existing Co-Owner
                    </option>
                    <option value="find_replacement_co_owner">
                      Explore Finding a Replacement Co-Owner
                    </option>
                    <option value="joint_property_sale">
                      Explore a Jointly Agreed Property Sale
                    </option>
                  </select>
                </div>

                {transferOption === "transfer_to_co_owner" && (
                  <div className="space-y-1">
                    <Label>Proposed Transferee Co-Owner (Optional)</Label>
                    <select
                      value={proposedTransferToUserId}
                      onChange={(e) =>
                        setProposedTransferToUserId(e.target.value)
                      }
                      className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                    >
                      <option value="">Open to any group member</option>
                      {otherMembers.map((m) => {
                        const u = state.users.find(
                          (usr) => usr.user.id === m.user_id
                        );
                        return (
                          <option key={m.user_id} value={m.user_id}>
                            {u?.profile.full_name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="space-y-1">
                  <Label>Proposed Share Percentage (%)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={proposedOwnershipPercentage}
                    onChange={(e) =>
                      setProposedOwnershipPercentage(Number(e.target.value))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <Label>Reason &amp; Context</Label>
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain timeline, valuation expectations, and proposed transition..."
                    className="w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 py-2 text-sm text-white"
                    required
                  />
                </div>

                <Button type="submit" className="w-full">
                  Notify Group &amp; Submit Exit Request
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7 bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Exit Request Tracker ({exitRequests.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {exitRequests.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  No exit requests have been submitted in this group.
                </p>
              ) : (
                exitRequests.map((er) => {
                  const requester = state.users.find(
                    (u) => u.user.id === er.user_id
                  );
                  return (
                    <div
                      key={er.id}
                      className="rounded-xl border border-white/10 bg-charcoal-850 p-4 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {requester?.profile.full_name} ·{" "}
                            {er.proposed_ownership_percentage}% Share
                          </p>
                          <p className="text-zinc-400">
                            Target Exit: {er.intended_exit_date} · Option:{" "}
                            <span className="capitalize text-gold-300">
                              {er.transfer_option.replace(/_/g, " ")}
                            </span>
                          </p>
                        </div>
                        <Badge variant="warning" className="capitalize">
                          {er.status.replace(/_/g, " ")}
                        </Badge>
                      </div>

                      <p className="text-zinc-300">{er.reason}</p>

                      {er.agreed_next_steps && (
                        <div className="rounded-lg bg-charcoal-900 p-2.5 text-zinc-400">
                          <strong className="text-zinc-200">Agreed Next Steps:</strong>{" "}
                          {er.agreed_next_steps}
                        </div>
                      )}

                      {(isAdmin || er.user_id === currentUser.user.id) && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(
                            [
                              "under_discussion",
                              "approved_next_steps",
                              "completed",
                              "withdrawn",
                            ] as ExitRequest["status"][]
                          ).map((st) => (
                            <Button
                              key={st}
                              size="sm"
                              variant={er.status === st ? "default" : "outline"}
                              onClick={() =>
                                updateExitRequestStatus(
                                  er.id,
                                  st,
                                  st === "approved_next_steps"
                                    ? "Group aligned on independent valuation & bank NOC review."
                                    : undefined
                                )
                              }
                            >
                              {st.replace(/_/g, " ")}
                            </Button>
                          ))}
                        </div>
                      )}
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
