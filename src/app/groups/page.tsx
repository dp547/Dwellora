"use client";

import Link from "next/link";
import { Check, Plus, UsersRound, X } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatINRCompact } from "@/lib/currency";

export default function GroupsPage() {
  const { currentUser, state, respondToInvitation } = useNestment();
  if (!currentUser) return <AppShell>{null}</AppShell>;

  const myGroups = state.groups.filter((g) =>
    state.groupMembers.some(
      (m) => m.group_id === g.id && m.user_id === currentUser.user.id
    )
  );

  const pendingInvitations = state.invitations.filter(
    (inv) =>
      inv.invitee_user_id === currentUser.user.id && inv.status === "pending"
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Collaborative Ownership
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">
              Co-Buying Groups
            </h1>
            <p className="text-sm text-zinc-400">
              Manage your private co-buying groups, invitations, and readiness progress.
            </p>
          </div>
          <Button asChild>
            <Link href="/groups/create">
              <Plus className="h-4 w-4" />
              Create New Group
            </Link>
          </Button>
        </div>

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <Card className="border-gold-500/30 bg-charcoal-900">
            <CardHeader>
              <CardTitle className="text-base text-gold-300">
                Pending Group Invitations ({pendingInvitations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingInvitations.map((inv) => {
                const grp = state.groups.find((g) => g.id === inv.group_id);
                const inviter = state.users.find(
                  (u) => u.user.id === inv.inviter_id
                );
                return (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-charcoal-850 p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {grp?.name ?? "Co-Buying Group"}
                      </p>
                      <p className="text-xs text-zinc-400">
                        Invited by {inviter?.profile.full_name} ·{" "}
                        {grp?.preferred_location} · Budget{" "}
                        {formatINRCompact(grp?.target_budget_inr ?? 0)}
                      </p>
                      {inv.message && (
                        <p className="text-xs text-zinc-300 mt-1 italic">
                          &ldquo;{inv.message}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => respondToInvitation(inv.id, "accepted")}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => respondToInvitation(inv.id, "rejected")}
                      >
                        <X className="h-3.5 w-3.5" />
                        Decline
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Group Cards */}
        {myGroups.length === 0 ? (
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-10 text-center space-y-3">
              <UsersRound className="h-10 w-10 text-gold-400 mx-auto" />
              <h2 className="text-lg font-semibold text-white">
                No Co-Buying Groups Yet
              </h2>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                Start a private group to invite friends, family, or matched co-buyers and model your property budget together.
              </p>
              <Button asChild>
                <Link href="/groups/create">Create Co-Buying Group</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {myGroups.map((group) => {
              const members = state.groupMembers.filter(
                (m) => m.group_id === group.id
              );
              const totalContrib = members.reduce(
                (s, m) => s + m.declared_contribution_inr,
                0
              );
              const totalIncome = members.reduce(
                (s, m) => s + m.annual_income_shared_inr,
                0
              );
              const readinessPct = Math.min(
                100,
                Math.round((members.length / group.max_group_size) * 100)
              );

              return (
                <Card
                  key={group.id}
                  className="bg-charcoal-900 border-white/10 hover:border-gold-500/40 transition-colors"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/groups/${group.id}`}
                          className="text-lg font-semibold text-white hover:text-gold-400"
                        >
                          {group.name}
                        </Link>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {group.preferred_location}
                        </p>
                      </div>
                      <Badge className="capitalize">
                        {group.status.replace("_", " ")}
                      </Badge>
                    </div>

                    {group.description && (
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {group.description}
                      </p>
                    )}

                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-charcoal-850 p-3 text-xs">
                      <div>
                        <p className="text-zinc-500">Members</p>
                        <p className="font-semibold text-white">
                          {members.length} / {group.max_group_size}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Combined Income</p>
                        <p className="font-semibold text-white">
                          {formatINRCompact(totalIncome)}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Target Budget</p>
                        <p className="font-semibold text-gold-400">
                          {formatINRCompact(group.target_budget_inr)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">
                          Declared Contribution Capacity
                        </span>
                        <span className="font-semibold text-white">
                          {formatINRCompact(totalContrib)}
                        </span>
                      </div>
                      <Progress value={readinessPct} />
                    </div>

                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href={`/groups/${group.id}`}>Open Group Workspace</Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
