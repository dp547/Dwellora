"use client";

import Link from "next/link";
import {
  Bath,
  BedDouble,
  Bookmark,
  CheckCircle2,
  Clock,
  MapPin,
  Maximize2,
  ShieldAlert,
} from "lucide-react";
import type { PropertyListing } from "@/types/database";
import { formatINRCompact, formatINR } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useNestment } from "@/context/nestment-context";
import { cn } from "@/lib/utils";

interface PropertyCardProps {
  property: PropertyListing;
}

export function VerificationBadge({
  status,
}: {
  status: PropertyListing["verification_status"];
}) {
  if (status === "verified") {
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        Verified
      </Badge>
    );
  }
  if (status === "verification_pending") {
    return (
      <Badge variant="warning" className="gap-1">
        <Clock className="h-3 w-3" />
        Verification Pending
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <ShieldAlert className="h-3 w-3" />
      Unverified
    </Badge>
  );
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { currentUser, state, toggleSaveProperty } = useNestment();
  const isSaved = currentUser
    ? (state.savedPropertyIdsByUser[currentUser.user.id] ?? []).includes(
        property.id
      )
    : false;

  const estThreeWaySplit = Math.round(property.price_inr / 3);

  return (
    <Card className="group overflow-hidden border-white/10 bg-charcoal-900 transition-colors hover:border-gold-500/40 flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal-800">
        <img
          src={property.images[0]}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {property.is_demo && (
            <Badge className="bg-charcoal-950/85 border-gold-500/40 text-gold-300">
              Demo Listing
            </Badge>
          )}
          <VerificationBadge status={property.verification_status} />
        </div>
        {currentUser && (
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleSaveProperty(property.id);
            }}
            aria-label="Save property"
            className={cn(
              "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors",
              isSaved
                ? "border-gold-400 bg-gold-500 text-charcoal-950"
                : "border-white/20 bg-charcoal-950/70 text-white hover:border-gold-400"
            )}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
          </button>
        )}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-white">
              {formatINR(property.price_inr)}
            </p>
            <p className="text-[11px] text-gold-300">
              ~{formatINRCompact(estThreeWaySplit)} / co-buyer (3-way est.)
            </p>
          </div>
          <Badge variant="outline" className="bg-charcoal-950/80 capitalize">
            {property.property_type.replace("_", " ")}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-1.5">
          <Link
            href={`/properties/${property.id}`}
            className="block text-base font-semibold text-white group-hover:text-gold-400 transition-colors"
          >
            {property.title}
          </Link>
          <p className="flex items-center gap-1.5 text-xs text-zinc-400">
            <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
            {property.location}
          </p>
          <p className="line-clamp-2 text-xs text-zinc-400 pt-1">
            {property.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-zinc-300">
          <span className="flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-gold-400" />
            {property.bedrooms} BHK
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-3.5 w-3.5 text-gold-400" />
            {property.bathrooms} Bath
          </span>
          <span className="flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-gold-400" />
            {property.built_up_area_sqft} sq.ft
          </span>
        </div>

        <Link
          href={`/properties/${property.id}`}
          className="inline-flex w-full items-center justify-center rounded-lg border border-white/15 bg-charcoal-850 py-2 text-xs font-semibold text-white hover:border-gold-500/50 hover:text-gold-300 transition-colors"
        >
          View Property &amp; Co-Buy Split
        </Link>
      </div>
    </Card>
  );
}
