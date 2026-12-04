"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AdminGuard, AdminSubNav } from "@/components/admin/admin-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINRCompact } from "@/lib/currency";

export default function AdminGroupsPage() {
  const { state } = useNestment();

  return (
    <AppShell>
      <AdminGuard>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin — Co-Buying Groups ({state.groups.length})
            </h1>
          </div>
          <AdminSubNav />

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">Group Activity Monitor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.groups.map((g) => {
                const members = state.groupMembers.filter(
                  (m) => m.group_id === g.id
                );
                const creator = state.users.find(
                  (u) => u.user.id === g.creator_id
                );
                return (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-4 text-xs"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {g.name}
                      </p>
                      <p className="text-zinc-400">
                        Creator: {creator?.profile.full_name} ·{" "}
                        {g.preferred_location} · Budget{" "}
                        {formatINRCompact(g.target_budget_inr)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {members.length}/{g.max_group_size} Members
                      </Badge>
                      <Badge className="capitalize">
                        {g.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </AdminGuard>
    </AppShell>
  );
}
