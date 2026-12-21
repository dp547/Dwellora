"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Building2,
  Calculator,
  Plus,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useDwellora } from "@/context/dwellora-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINRCompact } from "@/lib/currency";
import { calculateCompatibility } from "@/lib/matching";

export default function DashboardPage() {
  const { currentUser, state } = useDwellora();

  if (!currentUser) return <AppShell>{null}</AppShell>;

  const myGroups = state.groups.filter((g) =>
    state.groupMembers.some(
      (m) => m.group_id === g.id && m.user_id === currentUser.user.id
    )
  );

  const pendingInvites = state.invitations.filter(
    (inv) =>
      inv.invitee_user_id === currentUser.user.id && inv.status === "pending"
  );

  const incomingConnections = state.connections.filter(
    (c) => c.recipient_id === currentUser.user.id && c.status === "pending"
  );

  const savedProps =
    state.savedPropertyIdsByUser[currentUser.user.id]?.length ?? 0;

  const topMatches = state.users
    .filter(
      (u) =>
        u.user.id !== currentUser.user.id &&
        u.user.role !== "admin" &&
        u.profile.is_discoverable
    )
    .map((candidate) => ({
      candidate,
      score: calculateCompatibility(
        {
          userId: currentUser.user.id,
          profile: currentUser.profile,
          preferences: currentUser.preferences,
          financial: currentUser.financial,
        },
        {
          userId: candidate.user.id,
          profile: candidate.profile,
          preferences: candidate.preferences,
          financial: candidate.financial,
        }
      ),
    }))
    .sort((a, b) => b.score.overallScore - a.score.overallScore)
    .slice(0, 3);

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Co-Buying Workspace
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl mt-1">
              Welcome, {currentUser.profile.full_name}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Preferred areas:{" "}
              <span className="text-zinc-200">
                {currentUser.preferences.preferred_locations.join(", ")}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/find-co-buyers">Find Co-Buyers</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/groups/create">
                <Plus className="h-4 w-4" />
                Create Group
              </Link>
            </Button>
          </div>
        </div>

        {/* Quick Actions for fast navigation */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            href="/explore-properties"
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-800/80 p-3.5 transition hover:border-gold-500/50 hover:bg-charcoal-800"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 group-hover:bg-gold-500 group-hover:text-charcoal-950 transition">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">Properties</p>
              <p className="text-xs text-zinc-400 truncate">Browse India</p>
            </div>
          </Link>
          <Link
            href="/find-co-buyers"
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-800/80 p-3.5 transition hover:border-gold-500/50 hover:bg-charcoal-800"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 group-hover:bg-gold-500 group-hover:text-charcoal-950 transition">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">Co-Buyers</p>
              <p className="text-xs text-zinc-400 truncate">View matches</p>
            </div>
          </Link>
          <Link
            href="/calculator"
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-800/80 p-3.5 transition hover:border-gold-500/50 hover:bg-charcoal-800"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 group-hover:bg-gold-500 group-hover:text-charcoal-950 transition">
              <Calculator className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">Calculator</p>
              <p className="text-xs text-zinc-400 truncate">Split & EMI</p>
            </div>
          </Link>
          <Link
            href="/groups/create"
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-800/80 p-3.5 transition hover:border-gold-500/50 hover:bg-charcoal-800"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 group-hover:bg-gold-500 group-hover:text-charcoal-950 transition">
              <Plus className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">New Group</p>
              <p className="text-xs text-zinc-400 truncate">Start co-buying</p>
            </div>
          </Link>
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-5 space-y-1">
              <p className="text-xs text-zinc-400">Your Private Down-Payment</p>
              <p className="text-2xl font-bold text-gold-400">
                {formatINRCompact(currentUser.financial.available_down_payment_inr)}
              </p>
              <p className="text-[11px] text-zinc-500">
                Target budget: {formatINRCompact(currentUser.financial.preferred_property_budget_inr)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-5 space-y-1">
              <p className="text-xs text-zinc-400">Active Co-Buying Groups</p>
              <p className="text-2xl font-bold text-white">{myGroups.length}</p>
              <p className="text-[11px] text-zinc-500">
                {pendingInvites.length} pending group invite(s)
              </p>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-5 space-y-1">
              <p className="text-xs text-zinc-400">Connection Requests</p>
              <p className="text-2xl font-bold text-white">
                {incomingConnections.length}
              </p>
              <Link
                href="/connections"
                className="text-[11px] text-gold-400 hover:underline inline-block"
              >
                Manage connections →
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-5 space-y-1">
              <p className="text-xs text-zinc-400">Saved Properties</p>
              <p className="text-2xl font-bold text-white">{savedProps}</p>
              <Link
                href="/saved-properties"
                className="text-[11px] text-gold-400 hover:underline inline-block"
              >
                Review shortlist →
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* My Groups */}
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <UsersRound className="h-4 w-4 text-gold-400" />
                Your Co-Buying Groups
              </CardTitle>
              <Link href="/groups" className="text-xs text-gold-400 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {myGroups.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/15 p-6 text-center space-y-3">
                  <p className="text-sm text-zinc-400">
                    You haven&apos;t joined a co-buying group yet.
                  </p>
                  <Button asChild size="sm">
                    <Link href="/groups/create">Create Your First Group</Link>
                  </Button>
                </div>
              ) : (
                myGroups.map((group) => {
                  const members = state.groupMembers.filter(
                    (m) => m.group_id === group.id
                  );
                  const totalContrib = members.reduce(
                    (sum, m) => sum + m.declared_contribution_inr,
                    0
                  );
                  return (
                    <Link
                      key={group.id}
                      href={`/groups/${group.id}`}
                      className="block rounded-xl border border-white/10 bg-charcoal-850 p-4 hover:border-gold-500/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-white">{group.name}</p>
                        <Badge variant="outline" className="capitalize">
                          {group.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        {group.preferred_location} · {members.length}/
                        {group.max_group_size} members
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-zinc-400">
                          Capacity: {formatINRCompact(totalContrib)}
                        </span>
                        <span className="text-gold-400 font-medium">
                          Target: {formatINRCompact(group.target_budget_inr)}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Top Co-Buyer Matches */}
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-gold-400" />
                Top Co-Buyer Compatibility Matches
              </CardTitle>
              <Link
                href="/find-co-buyers"
                className="text-xs text-gold-400 hover:underline"
              >
                Explore all
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {topMatches.map(({ candidate, score }) => (
                <div
                  key={candidate.user.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">
                      {candidate.profile.full_name}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">
                      {candidate.profile.occupation} ·{" "}
                      {candidate.preferences.preferred_locations.slice(0, 2).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant="default" className="font-bold">
                      {score.overallScore}% Match
                    </Badge>
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/find-co-buyers">
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Tools */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/calculator"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-900 p-4 hover:border-gold-500/40 transition-colors"
          >
            <Calculator className="h-5 w-5 text-gold-400" />
            <div>
              <p className="text-sm font-semibold text-white">Affordability &amp; EMI</p>
              <p className="text-xs text-zinc-400">Model reducing-balance splits</p>
            </div>
          </Link>
          <Link
            href="/explore-properties"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-900 p-4 hover:border-gold-500/40 transition-colors"
          >
            <Building2 className="h-5 w-5 text-gold-400" />
            <div>
              <p className="text-sm font-semibold text-white">Bengaluru, Mumbai, Pune & more Properties</p>
              <p className="text-xs text-zinc-400">Browse 10 pilot demo listings</p>
            </div>
          </Link>
          <Link
            href="/notifications"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-charcoal-900 p-4 hover:border-gold-500/40 transition-colors"
          >
            <Bell className="h-5 w-5 text-gold-400" />
            <div>
              <p className="text-sm font-semibold text-white">Notification Center</p>
              <p className="text-xs text-zinc-400">Invites, legal &amp; exit updates</p>
            </div>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
