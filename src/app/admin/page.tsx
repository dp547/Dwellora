"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AdminGuard, AdminSubNav } from "@/components/admin/admin-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminOverviewPage() {
  const { state, adminUpdateFaq } = useNestment();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [a, setA] = useState("");

  const openReports = state.reports.filter((r) => r.status === "open").length;
  const pendingProps = state.properties.filter(
    (p) => p.verification_status !== "verified"
  ).length;

  return (
    <AppShell>
      <AdminGuard>
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Platform Administration
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">
              NESTMENT Admin Console
            </h1>
          </div>

          <AdminSubNav />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-charcoal-900 border-white/10">
              <CardContent className="p-5">
                <p className="text-xs text-zinc-400">Registered Users</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {state.users.length}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-charcoal-900 border-white/10">
              <CardContent className="p-5">
                <p className="text-xs text-zinc-400">Properties Pending Review</p>
                <p className="text-2xl font-bold text-amber-300 mt-1">
                  {pendingProps}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-charcoal-900 border-white/10">
              <CardContent className="p-5">
                <p className="text-xs text-zinc-400">Co-Buying Groups</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {state.groups.length}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-charcoal-900 border-white/10">
              <CardContent className="p-5">
                <p className="text-xs text-zinc-400">Open Flagged Reports</p>
                <p className="text-2xl font-bold text-red-400 mt-1">
                  {openReports}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Audit Trail */}
            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base">
                  Recent Admin Audit Log
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {state.adminActions.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-white/10 bg-charcoal-850 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{act.action_type}</Badge>
                      <span className="text-zinc-500">
                        {act.created_at.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-zinc-300">{act.summary}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Static Content / FAQ Management */}
            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base">
                  Manage Public FAQ Content
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {state.faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="rounded-xl border border-white/10 bg-charcoal-850 p-3 text-xs space-y-2"
                  >
                    {editingId === faq.id ? (
                      <div className="space-y-2">
                        <Input
                          value={q}
                          onChange={(e) => setQ(e.target.value)}
                        />
                        <textarea
                          rows={3}
                          value={a}
                          onChange={(e) => setA(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-charcoal-900 px-3 py-2 text-xs text-white"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              adminUpdateFaq(faq.id, q, a);
                              setEditingId(null);
                            }}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-semibold text-white">{faq.question}</p>
                        <p className="text-zinc-400">{faq.answer}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingId(faq.id);
                            setQ(faq.question);
                            setA(faq.answer);
                          }}
                        >
                          Edit FAQ
                        </Button>
                      </>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </AdminGuard>
    </AppShell>
  );
}
