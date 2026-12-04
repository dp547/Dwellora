"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AdminGuard, AdminSubNav } from "@/components/admin/admin-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminUsersPage() {
  const { state, adminUpdateUserStatus } = useNestment();

  return (
    <AppShell>
      <AdminGuard>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin — Registered Users ({state.users.length})
            </h1>
          </div>
          <AdminSubNav />

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">User Accounts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.users.map((u) => (
                <div
                  key={u.user.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-4 text-xs"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {u.profile.full_name}{" "}
                      <span className="text-zinc-500">({u.user.role})</span>
                    </p>
                    <p className="text-zinc-400">
                      {u.user.email} · {u.profile.city} ·{" "}
                      {u.profile.occupation || "N/A"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        u.user.account_status === "active"
                          ? "success"
                          : "destructive"
                      }
                      className="capitalize"
                    >
                      {u.user.account_status}
                    </Badge>
                    {u.user.role !== "admin" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          adminUpdateUserStatus(
                            u.user.id,
                            u.user.account_status === "active"
                              ? "suspended"
                              : "active"
                          )
                        }
                      >
                        {u.user.account_status === "active"
                          ? "Suspend"
                          : "Reactivate"}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </AdminGuard>
    </AppShell>
  );
}
