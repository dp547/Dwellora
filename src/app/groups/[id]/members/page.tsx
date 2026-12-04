"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2, UserPlus, Settings } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/currency";
import type { GroupStatus } from "@/types/database";

export default function GroupMembersPage() {
  const params = useParams<{ id: string }>();
  const {
    currentUser,
    state,
    inviteToGroup,
    removeGroupMember,
    updateGroupSettings,
  } = useNestment();

  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const myMembership = members.find((m) => m.user_id === currentUser?.user.id);
  const isCreatorOrAdmin =
    myMembership?.role === "creator" || myMembership?.role === "admin";

  const [inviteUserId, setInviteUserId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [targetBudget, setTargetBudget] = useState(group?.target_budget_inr ?? 9_000_000);
  const [status, setStatus] = useState<GroupStatus>(group?.status ?? "forming");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (group) {
      setTargetBudget(group.target_budget_inr);
      setStatus(group.status);
    }
  }, [group]);

  if (!currentUser || !group || !myMembership) {
    return (
      <AppShell>
        <p className="text-sm text-zinc-400">Authorized group membership required.</p>
      </AppShell>
    );
  }

  const eligibleInvitees = state.users.filter(
    (u) =>
      u.user.role !== "admin" &&
      !members.some((m) => m.user_id === u.user.id)
  );

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteUserId || !group) return;
    inviteToGroup(group.id, inviteUserId, inviteMessage || undefined);
    setInviteUserId("");
    setInviteMessage("");
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!group || !isCreatorOrAdmin) return;
    updateGroupSettings(group.id, {
      target_budget_inr: Number(targetBudget),
      status,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{group.name} — Members</h1>
          <p className="text-sm text-zinc-400">
            Manage co-buyers, send group invitations, and configure group readiness status.
          </p>
        </div>

        <GroupSubNav groupId={group.id} />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Current Members ({members.length}/{group.max_group_size})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {members.map((m) => {
                const user = state.users.find((u) => u.user.id === m.user_id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-charcoal-850 p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {user?.profile.full_name}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {user?.profile.occupation} · Declared:{" "}
                        <span className="text-gold-400">
                          {formatINR(m.declared_contribution_inr)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize">
                        {m.role}
                      </Badge>
                      {isCreatorOrAdmin && m.user_id !== currentUser.user.id && (
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Remove member"
                          onClick={() => removeGroupMember(group.id, m.user_id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-gold-400" />
                  Invite a Co-Buyer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInvite} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Select Co-Buyer</Label>
                    <select
                      value={inviteUserId}
                      onChange={(e) => setInviteUserId(e.target.value)}
                      required
                      className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                    >
                      <option value="">Choose a profile...</option>
                      {eligibleInvitees.map((u) => (
                        <option key={u.user.id} value={u.user.id}>
                          {u.profile.full_name} ({u.preferences.preferred_locations.join(", ")})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Invitation Note</Label>
                    <Input
                      value={inviteMessage}
                      onChange={(e) => setInviteMessage(e.target.value)}
                      placeholder="Optional note about target property or timeline..."
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Send Group Invitation
                  </Button>
                </form>
              </CardContent>
            </Card>

            {isCreatorOrAdmin && (
              <Card className="bg-charcoal-900 border-white/10">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings className="h-4 w-4 text-gold-400" />
                    Group Settings (Creator Controls)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveSettings} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label>Target Property Budget (₹)</Label>
                      <Input
                        type="number"
                        value={targetBudget}
                        onChange={(e) => setTargetBudget(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Group Status</Label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as GroupStatus)}
                        className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                      >
                        <option value="forming">Forming</option>
                        <option value="property_shortlisting">Property Shortlisting</option>
                        <option value="legal_review">Legal Review</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button type="submit" size="sm">
                        Save Settings
                      </Button>
                      {savedNotice && (
                        <span className="text-xs text-emerald-400">Saved!</span>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
