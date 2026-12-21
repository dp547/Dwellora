"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { PropertyCard } from "@/components/properties/property-card";
import { Button } from "@/components/ui/button";
import { useDwellora } from "@/context/dwellora-context";

export default function SavedPropertiesPage() {
  const { currentUser, state } = useDwellora();
  if (!currentUser) return <AppShell>{null}</AppShell>;

  const savedIds = state.savedPropertyIdsByUser[currentUser.user.id] ?? [];
  const saved = state.properties.filter((p) => savedIds.includes(p.id));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Shortlist
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">
              Saved Properties ({saved.length})
            </h1>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/explore-properties">Browse Bengaluru, Mumbai, Pune & more Properties</Link>
          </Button>
        </div>

        {saved.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-charcoal-900 p-10 text-center space-y-3">
            <p className="text-sm text-zinc-400">
              You haven&apos;t saved any properties yet.
            </p>
            <Button asChild size="sm">
              <Link href="/explore-properties">Explore Properties</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {saved.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
