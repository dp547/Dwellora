"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Flag,
  MapPin,
  ShieldBan,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppShell } from "@/components/layout/app-shell";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { useDwellora } from "@/context/dwellora-context";
import { calculateCompatibility } from "@/lib/matching";
import { formatBudgetBracket } from "@/lib/currency";
import { PILOT_LOCATIONS } from "@/lib/validators";

export default function FindCoBuyersPage() {
  const {
    currentUser,
    state,
    sendConnectionRequest,
    submitReport,
  } = useDwellora();

  const [locationFilter, setLocationFilter] = useState("all");
  const [minScore, setMinScore] = useState(50);
  const [purposeFilter, setPurposeFilter] = useState("all");
  const [reportedIds, setReportedIds] = useState<string[]>([]);

  // Reference profile for public visitors (first demo user) without exposing private amounts
  const referenceUser = currentUser ?? state.users[0];

  const matches = useMemo(() => {
    return state.users
      .filter(
        (u) =>
          u.user.id !== referenceUser.user.id &&
          u.user.role !== "admin" &&
          u.user.account_status === "active" &&
          u.profile.is_discoverable
      )
      .filter((u) => {
        if (!currentUser) return true;
        const blocked = state.connections.some(
          (c) =>
            c.status === "blocked" &&
            ((c.requester_id === currentUser.user.id &&
              c.recipient_id === u.user.id) ||
              (c.recipient_id === currentUser.user.id &&
                c.requester_id === u.user.id))
        );
        return !blocked;
      })
      .map((candidate) => {
        const compatibility = calculateCompatibility(
          {
            userId: referenceUser.user.id,
            profile: referenceUser.profile,
            preferences: referenceUser.preferences,
            financial: referenceUser.financial,
          },
          {
            userId: candidate.user.id,
            profile: candidate.profile,
            preferences: candidate.preferences,
            financial: candidate.financial,
          }
        );
        return { candidate, compatibility };
      })
      .filter(({ candidate, compatibility }) => {
        if (compatibility.overallScore < minScore) return false;
        if (
          locationFilter !== "all" &&
          !candidate.preferences.preferred_locations.some(
            (l) => l.toLowerCase() === locationFilter.toLowerCase()
          )
        ) {
          return false;
        }
        if (
          purposeFilter !== "all" &&
          candidate.preferences.purchase_purpose !== purposeFilter
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.compatibility.overallScore - a.compatibility.overallScore);
  }, [
    state.users,
    state.connections,
    referenceUser,
    currentUser,
    minScore,
    locationFilter,
    purposeFilter,
  ]);

  const content = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Transparent Compatibility Engine
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl mt-1">
            Find Compatible Co-Buyers
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {currentUser
              ? "Scores reflect location, budget bracket, contribution alignment, property type, timeline, group size, and purpose."
              : "Previewing compatibility matches against sample Bengaluru, Mumbai, Pune & more profile Arjun S. Sign in for personalized scores."}
          </p>
        </div>
        {!currentUser && (
          <Button asChild size="sm">
            <Link href="/login">Sign In to Connect</Link>
          </Button>
        )}
      </div>

      <DisclaimerBox title="Financial Privacy Protected">
        Exact salaries, savings, and down-payment figures are never displayed on discovery cards. Only broad property budget brackets and transparent compatibility percentages are visible without explicit group consent.
      </DisclaimerBox>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-white/10 bg-charcoal-900 p-4 sm:grid-cols-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">
            Preferred Bengaluru, Mumbai, Pune & more Locality
          </label>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
          >
            <option value="all">All Bengaluru, Mumbai, Pune & more Localities</option>
            {PILOT_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">
            Intended Usage
          </label>
          <select
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value)}
            className="h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
          >
            <option value="all">Any Purpose</option>
            <option value="self_use">Self-Use</option>
            <option value="investment">Investment</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">
            Minimum Compatibility:{" "}
            <strong className="text-gold-400">{minScore}%</strong>
          </label>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="w-full accent-gold-500 mt-2"
          />
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {matches.map(({ candidate, compatibility }) => {
          const existingConn = currentUser
            ? state.connections.find(
                (c) =>
                  (c.requester_id === currentUser.user.id &&
                    c.recipient_id === candidate.user.id) ||
                  (c.recipient_id === currentUser.user.id &&
                    c.requester_id === candidate.user.id)
              )
            : undefined;

          return (
            <Card
              key={candidate.user.id}
              className="border-white/10 bg-charcoal-900 hover:border-gold-500/35 transition-colors"
            >
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">
                        {candidate.profile.full_name}
                      </h3>
                      <Badge variant="outline">{candidate.profile.age_range}</Badge>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 capitalize">
                      {candidate.profile.occupation} ·{" "}
                      {candidate.profile.employment_status.replace("_", " ")}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-zinc-400 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-gold-400" />
                      {candidate.preferences.preferred_locations.join(", ")}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="inline-flex items-center gap-1 rounded-full bg-gold-500/15 border border-gold-500/35 px-3 py-1 text-sm font-bold text-gold-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {compatibility.overallScore}% Compatibility
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Budget Bracket:{" "}
                      {formatBudgetBracket(
                        candidate.financial.preferred_property_budget_inr
                      )}
                    </p>
                  </div>
                </div>

                {candidate.profile.bio && (
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {candidate.profile.bio}
                  </p>
                )}

                {/* Transparent Breakdown */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Location Match</span>
                      <span className="text-white font-medium">
                        {compatibility.locationPercent}%
                      </span>
                    </div>
                    <Progress value={compatibility.locationPercent} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Budget Fit</span>
                      <span className="text-white font-medium">
                        {compatibility.budgetPercent}%
                      </span>
                    </div>
                    <Progress value={compatibility.budgetPercent} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Property Prefs</span>
                      <span className="text-white font-medium">
                        {compatibility.propertyPercent}%
                      </span>
                    </div>
                    <Progress value={compatibility.propertyPercent} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Timeline Fit</span>
                      <span className="text-white font-medium">
                        {compatibility.timelinePercent}%
                      </span>
                    </div>
                    <Progress value={compatibility.timelinePercent} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="capitalize">
                    {candidate.preferences.preferred_bedrooms} BHK{" "}
                    {candidate.preferences.preferred_property_type.replace("_", " ")}
                  </Badge>
                  <Badge variant="secondary">
                    Group of {candidate.preferences.preferred_group_size}
                  </Badge>
                  <Badge variant="secondary" className="capitalize">
                    {candidate.preferences.purchase_purpose.replace("_", " ")}
                  </Badge>
                </div>

                {currentUser ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-2">
                      {existingConn?.status === "accepted" ? (
                        <Badge variant="success" className="gap-1 py-1 px-3">
                          <Check className="h-3.5 w-3.5" />
                          Connected
                        </Badge>
                      ) : existingConn?.status === "pending" ? (
                        <Badge variant="warning" className="py-1 px-3">
                          Request Pending
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() =>
                            sendConnectionRequest(
                              candidate.user.id,
                              compatibility.overallScore,
                              "pending"
                            )
                          }
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Connect
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          sendConnectionRequest(
                            candidate.user.id,
                            compatibility.overallScore,
                            "saved"
                          )
                        }
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {existingConn?.status === "saved" ? "Saved" : "Save"}
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Block User"
                        onClick={() =>
                          sendConnectionRequest(
                            candidate.user.id,
                            compatibility.overallScore,
                            "blocked"
                          )
                        }
                      >
                        <ShieldBan className="h-3.5 w-3.5 text-zinc-400" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Report Profile"
                        disabled={reportedIds.includes(candidate.user.id)}
                        onClick={() => {
                          submitReport({
                            targetType: "user",
                            targetId: candidate.user.id,
                            reason: "Profile review requested",
                            details: `Reported from Find Co-Buyers view.`,
                          });
                          setReportedIds((prev) => [...prev, candidate.user.id]);
                        }}
                      >
                        <Flag className="h-3.5 w-3.5 text-zinc-400" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-white/10 pt-3">
                    <Button asChild size="sm" variant="outline" className="w-full">
                      <Link href="/login">Sign in to Send Connection Request</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  if (currentUser) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        {content}
      </main>
      <Footer />
    </div>
  );
}
