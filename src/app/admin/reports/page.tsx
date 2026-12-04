"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AdminGuard, AdminSubNav } from "@/components/admin/admin-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminReportsPage() {
  const { state, adminResolveReport } = useNestment();

  return (
    <AppShell>
      <AdminGuard>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin — Flagged Content &amp; User Reports
            </h1>
          </div>
          <AdminSubNav />

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Reports Queue ({state.reports.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.reports.map((r) => {
                const reporter = state.users.find(
                  (u) => u.user.id === r.reporter_id
                );
                return (
                  <div
                    key={r.id}
                    className="rounded-xl border border-white/10 bg-charcoal-850 p-4 text-xs space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-white text-sm">
                          {r.reason}
                        </span>
                        <p className="text-zinc-400">
                          Target: {r.target_type} ({r.target_id}) · Reported by{" "}
                          {reporter?.profile.full_name ?? "User"}
                        </p>
                      </div>
                      <Badge
                        variant={
                          r.status === "open"
                            ? "warning"
                            : r.status === "resolved"
                            ? "success"
                            : "secondary"
                        }
                        className="capitalize"
                      >
                        {r.status}
                      </Badge>
                    </div>
                    {r.details && <p className="text-zinc-300">{r.details}</p>}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          adminResolveReport(
                            r.id,
                            "reviewing",
                            "Under administrator investigation."
                          )
                        }
                      >
                        Mark Reviewing
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          adminResolveReport(
                            r.id,
                            "resolved",
                            "Reviewed and actioned by Trust & Safety admin."
                          )
                        }
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          adminResolveReport(
                            r.id,
                            "dismissed",
                            "No policy violation identified."
                          )
                        }
                      >
                        Dismiss
                      </Button>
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
