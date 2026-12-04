"use client";

import { Check, ShieldBan, UserCheck, X } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function ConnectionsPage() {
  const { currentUser, state, respondToConnection } = useNestment();
  if (!currentUser) return <AppShell>{null}</AppShell>;

  const myConns = state.connections.filter(
    (c) =>
      c.requester_id === currentUser.user.id ||
      c.recipient_id === currentUser.user.id
  );

  const incoming = myConns.filter(
    (c) => c.recipient_id === currentUser.user.id && c.status === "pending"
  );
  const accepted = myConns.filter((c) => c.status === "accepted");
  const saved = myConns.filter(
    (c) => c.requester_id === currentUser.user.id && c.status === "saved"
  );
  const outgoing = myConns.filter(
    (c) => c.requester_id === currentUser.user.id && c.status === "pending"
  );

  function getPeer(conn: (typeof myConns)[number]) {
    const peerId =
      conn.requester_id === currentUser!.user.id
        ? conn.recipient_id
        : conn.requester_id;
    return state.users.find((u) => u.user.id === peerId);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Network
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            Co-Buyer Connections
          </h1>
          <p className="text-sm text-zinc-400">
            Accept or decline requests, review connected partners, and manage saved profiles.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Incoming Requests ({incoming.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {incoming.length === 0 ? (
                <p className="text-sm text-zinc-400">No pending incoming requests.</p>
              ) : (
                incoming.map((conn) => {
                  const peer = getPeer(conn);
                  return (
                    <div
                      key={conn.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-4"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {peer?.profile.full_name ?? "Co-Buyer"}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {peer?.profile.occupation} ·{" "}
                          {conn.compatibility_score ?? 85}% Match
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => respondToConnection(conn.id, "accepted")}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => respondToConnection(conn.id, "rejected")}
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => respondToConnection(conn.id, "blocked")}
                        >
                          <ShieldBan className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-gold-400" />
                Connected Co-Buyers ({accepted.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {accepted.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  No accepted connections yet. Browse Find Co-Buyers to connect.
                </p>
              ) : (
                accepted.map((conn) => {
                  const peer = getPeer(conn);
                  return (
                    <div
                      key={conn.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-charcoal-850 p-4"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {peer?.profile.full_name}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {peer?.preferences.preferred_locations.join(", ")}
                        </p>
                      </div>
                      <Badge variant="success">
                        {conn.compatibility_score ?? 90}% Match
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Saved Profiles ({saved.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {saved.length === 0 ? (
                <p className="text-sm text-zinc-400">No saved profiles.</p>
              ) : (
                saved.map((conn) => {
                  const peer = getPeer(conn);
                  return (
                    <div
                      key={conn.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-charcoal-850 p-4"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {peer?.profile.full_name}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {peer?.profile.occupation}
                        </p>
                      </div>
                      <Badge>{conn.compatibility_score ?? 85}% Fit</Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">
                Sent Requests ({outgoing.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {outgoing.length === 0 ? (
                <p className="text-sm text-zinc-400">No outgoing pending requests.</p>
              ) : (
                outgoing.map((conn) => {
                  const peer = getPeer(conn);
                  return (
                    <div
                      key={conn.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-charcoal-850 p-4"
                    >
                      <p className="font-medium text-white">
                        {peer?.profile.full_name}
                      </p>
                      <Badge variant="warning">Pending</Badge>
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
