"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function NotificationsPage() {
  const {
    currentUser,
    state,
    markNotificationRead,
    markAllNotificationsRead,
  } = useNestment();

  if (!currentUser) return <AppShell>{null}</AppShell>;

  const myNotifs = state.notifications.filter(
    (n) => n.user_id === currentUser.user.id
  );

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Notification Center
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">
              Alerts &amp; Updates
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        </div>

        <div className="space-y-3">
          {myNotifs.length === 0 ? (
            <Card className="bg-charcoal-900 border-white/10">
              <CardContent className="p-8 text-center text-sm text-zinc-400">
                You&apos;re all caught up.
              </CardContent>
            </Card>
          ) : (
            myNotifs.map((n) => (
              <Card
                key={n.id}
                className={`border-white/10 ${
                  n.is_read ? "bg-charcoal-900/60" : "bg-charcoal-900 border-gold-500/35"
                }`}
              >
                <CardContent className="p-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Bell
                      className={`h-4 w-4 mt-1 shrink-0 ${
                        n.is_read ? "text-zinc-500" : "text-gold-400"
                      }`}
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">
                          {n.title}
                        </p>
                        {!n.is_read && <Badge>New</Badge>}
                      </div>
                      <p className="text-xs text-zinc-400">{n.body}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.action_url && (
                      <Button asChild size="sm" variant="outline">
                        <Link href={n.action_url}>View</Link>
                      </Button>
                    )}
                    {!n.is_read && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => markNotificationRead(n.id)}
                      >
                        Mark Read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
