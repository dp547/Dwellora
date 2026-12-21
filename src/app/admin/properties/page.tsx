"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AdminGuard, AdminSubNav } from "@/components/admin/admin-nav";
import { VerificationBadge } from "@/components/properties/property-card";
import { useDwellora } from "@/context/dwellora-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/currency";
import type { VerificationStatus } from "@/types/database";

export default function AdminPropertiesPage() {
  const { state, adminVerifyProperty } = useDwellora();

  return (
    <AppShell>
      <AdminGuard>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin — Property Verification &amp; Listings
            </h1>
            <p className="text-sm text-zinc-400">
              Only authorized administrators may update property verification statuses.
            </p>
          </div>
          <AdminSubNav />

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Bengaluru, Mumbai, Pune & more Listings ({state.properties.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.properties.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-charcoal-850 p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">
                        {p.title}
                      </p>
                      <VerificationBadge status={p.verification_status} />
                    </div>
                    <p className="text-zinc-400 mt-0.5">
                      {p.locality}, {p.city} · {formatINR(p.price_inr)} ·{" "}
                      {p.bedrooms} BHK
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        "unverified",
                        "verification_pending",
                        "verified",
                      ] as VerificationStatus[]
                    ).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={
                          p.verification_status === st ? "default" : "outline"
                        }
                        onClick={() => adminVerifyProperty(p.id, st)}
                      >
                        {st.replace("_", " ")}
                      </Button>
                    ))}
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
