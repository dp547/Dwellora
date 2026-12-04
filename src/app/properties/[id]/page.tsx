"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Bookmark,
  Calculator,
  Check,
  Flag,
  MapPin,
  Maximize2,
  Navigation,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { VerificationBadge } from "@/components/properties/property-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { useNestment } from "@/context/nestment-context";
import { formatINR, formatINRCompact } from "@/lib/currency";
import { calculateAffordability } from "@/lib/calculators";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const { state, currentUser, toggleSaveProperty, submitReport } = useNestment();
  const [coBuyerCount, setCoBuyerCount] = useState(3);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const property = state.properties.find((p) => p.id === params.id);
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!property) {
    return (
      <div className="min-h-screen bg-charcoal-950 flex flex-col">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <h1 className="text-2xl font-bold text-white">Property Not Found</h1>
            <Button asChild variant="outline">
              <Link href="/explore-properties">Back to Properties</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isSaved = currentUser
    ? (state.savedPropertyIdsByUser[currentUser.user.id] ?? []).includes(
        property.id
      )
    : false;

  const estAffordability = calculateAffordability({
    propertyPriceInr: property.price_inr,
    coBuyerCount,
    individualContributionInr: Math.round(
      ((property.price_inr * downPaymentPct) / 100) / coBuyerCount
    ),
    downPaymentPercent: downPaymentPct,
    annualInterestRate: 8.75,
    loanTenureYears: 20,
  });

  function handleFlagListing() {
    if (!currentUser || !property) return;
    submitReport({
      targetType: "property",
      targetId: property.id,
      reason: "User requested verification review",
      details: `Flagged from property detail page for ${property.title}.`,
    });
    setReportSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/explore-properties"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Chennai Properties
          </Link>

          <div className="flex items-center gap-2">
            {currentUser && (
              <>
                <Button
                  variant={isSaved ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSaveProperty(property.id)}
                >
                  <Bookmark className="h-4 w-4" />
                  {isSaved ? "Saved" : "Save Property"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleFlagListing}
                  disabled={reportSubmitted}
                >
                  <Flag className="h-4 w-4" />
                  {reportSubmitted ? "Flagged for Admin" : "Report Listing"}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hero Image + Summary */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-charcoal-900">
              <img
                src={property.images[0]}
                alt={property.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {property.is_demo && <Badge>Demo Listing</Badge>}
                <VerificationBadge status={property.verification_status} />
                <Badge variant="outline" className="capitalize">
                  {property.property_type.replace("_", " ")}
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-white">{property.title}</h1>
              <p className="flex items-center gap-2 text-sm text-zinc-400">
                <MapPin className="h-4 w-4 text-gold-400" />
                {property.location} ({property.locality}, {property.city})
              </p>
              <p className="text-sm leading-relaxed text-zinc-300 pt-2">
                {property.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-xl border border-white/10 bg-charcoal-900 p-4">
              <div>
                <p className="text-xs text-zinc-400">Configuration</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white">
                  <BedDouble className="h-4 w-4 text-gold-400" />
                  {property.bedrooms} BHK
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Bathrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white">
                  <Bath className="h-4 w-4 text-gold-400" />
                  {property.bathrooms}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Built-up Area</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white">
                  <Maximize2 className="h-4 w-4 text-gold-400" />
                  {property.built_up_area_sqft} sq.ft
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="bg-charcoal-900 border-white/10">
                <CardHeader>
                  <CardTitle className="text-base">Amenities</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2 text-xs text-zinc-300">
                  {property.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                      <span>{a}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-charcoal-900 border-white/10">
                <CardHeader>
                  <CardTitle className="text-base">Nearby Facilities</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-zinc-300">
                  {property.nearby_facilities.map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <Navigation className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Map Section (API-key optional) */}
            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base">Location Context — {property.locality}, Chennai</CardTitle>
              </CardHeader>
              <CardContent>
                {mapsApiKey && property.latitude && property.longitude ? (
                  <iframe
                    title={`Map for ${property.title}`}
                    className="h-64 w-full rounded-lg border border-white/10"
                    loading="lazy"
                    src={`https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${property.latitude},${property.longitude}`}
                  />
                ) : (
                  <div className="rounded-lg border border-white/10 bg-charcoal-850 p-4 text-xs text-zinc-400 space-y-1">
                    <p className="font-medium text-zinc-200">
                      Locality: {property.locality}, {property.city}, {property.state}
                    </p>
                    <p>
                      Coordinates: {property.latitude?.toFixed(4)}° N,{" "}
                      {property.longitude?.toFixed(4)}° E
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Configure <code className="text-gold-300">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in{" "}
                      <code>.env.local</code> to enable interactive Google Maps embed.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Rail: Co-Buying Affordability Preview */}
          <div className="space-y-4">
            <Card className="border-gold-500/30 bg-charcoal-900 sticky top-24">
              <CardHeader>
                <p className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                  Co-Buying Snapshot
                </p>
                <CardTitle className="text-2xl font-bold text-white">
                  {formatINR(property.price_inr)}
                </CardTitle>
                <p className="text-xs text-zinc-400">
                  {formatINRCompact(property.price_inr)} · Est.{" "}
                  {formatINR(Math.round(property.price_inr / property.built_up_area_sqft))}/sq.ft
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Co-Buyers Splitting</span>
                    <span className="font-semibold text-white">{coBuyerCount} Co-Buyers</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={5}
                    value={coBuyerCount}
                    onChange={(e) => setCoBuyerCount(Number(e.target.value))}
                    className="w-full accent-gold-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Down Payment %</span>
                    <span className="font-semibold text-white">{downPaymentPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="w-full accent-gold-500"
                  />
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-charcoal-850 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total Down Payment</span>
                    <span className="font-semibold text-white">
                      {formatINR(estAffordability.totalDownPaymentInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Down Payment / Person</span>
                    <span className="font-semibold text-gold-400">
                      {formatINR(estAffordability.individualContributionInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Est. Loan Amount (8.75%, 20y)</span>
                    <span className="font-semibold text-white">
                      {formatINR(estAffordability.loanAmountInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2">
                    <span className="text-zinc-400">Total Est. Monthly EMI</span>
                    <span className="font-semibold text-white">
                      {formatINR(estAffordability.estimatedMonthlyEmiInr)}/mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-300 font-medium">Est. EMI Share / Co-Buyer</span>
                    <span className="font-bold text-gold-400">
                      {formatINR(estAffordability.estimatedIndividualEmiShareInr)}/mo
                    </span>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link href={`/calculator?price=${property.price_inr}&buyers=${coBuyerCount}`}>
                    <Calculator className="h-4 w-4" />
                    Open Full Affordability &amp; Equity Calculator
                  </Link>
                </Button>

                <DisclaimerBox title="Estimate Only">
                  {estAffordability.disclaimer}
                </DisclaimerBox>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
