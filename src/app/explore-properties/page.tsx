"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { PropertyCard } from "@/components/properties/property-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import { useDwellora } from "@/context/dwellora-context";
import { PILOT_LOCATIONS } from "@/lib/validators";
import { formatINRCompact } from "@/lib/currency";

export default function ExplorePropertiesPage() {
  const { state } = useDwellora();
  const [search, setSearch] = useState("");
  const [locality, setLocality] = useState<string>("all");
  const [propertyType, setPropertyType] = useState<string>("all");
  const [bedrooms, setBedrooms] = useState<string>("all");
  const [maxBudget, setMaxBudget] = useState<number>(20_000_000);
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc">("price_asc");

  const filtered = useMemo(() => {
    return state.properties
      .filter((p) => {
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${p.title} ${p.location} ${p.locality} ${p.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (
          locality !== "all" &&
          p.locality.toLowerCase() !== locality.toLowerCase() &&
          !p.location.toLowerCase().includes(locality.toLowerCase())
        ) {
          return false;
        }
        if (propertyType !== "all" && p.property_type !== propertyType) {
          return false;
        }
        if (bedrooms !== "all" && p.bedrooms !== Number(bedrooms)) {
          return false;
        }
        if (p.price_inr > maxBudget) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortBy === "price_asc"
          ? a.price_inr - b.price_inr
          : b.price_inr - a.price_inr
      );
  }, [state.properties, search, locality, propertyType, bedrooms, maxBudget, sortBy]);

  function resetFilters() {
    setSearch("");
    setLocality("all");
    setPropertyType("all");
    setBedrooms("all");
    setMaxBudget(20_000_000);
    setSortBy("price_asc");
  }

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge>All-India Edition</Badge>
              <Badge variant="outline">Demo Property Listings</Badge>
            </div>
            <h1 className="text-3xl font-bold text-white">
              Explore Co-Buyable Properties
            </h1>
            <p className="text-sm text-zinc-400">
              Filter residential demo listings across India micro-markets and inspect co-buyer split estimates.
            </p>
          </div>
          <p className="text-xs text-zinc-400">
            Showing <strong className="text-white">{filtered.length}</strong> of{" "}
            {state.properties.length} properties
          </p>
        </div>

        <DisclaimerBox title="Demo Listings Notice">
          All listings shown below are realistic sample residential listings for All-India Edition demonstration. They are not verified live real estate offers; always perform independent title, CMDA/RERA, and Encumbrance Certificate checks.
        </DisclaimerBox>

        {/* Filter Bar */}
        <div className="rounded-xl border border-white/10 bg-charcoal-900 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Search &amp; Filters
            </span>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search project, city, or locality..."
                className="pl-9"
              />
            </div>

            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              aria-label="Filter by city"
              className="h-10 rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold-500/60"
            >
              <option value="all">All India Cities</option>
              {PILOT_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="h-10 rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold-500/60"
            >
              <option value="all">All Property Types</option>
              <option value="apartment">Apartment</option>
              <option value="villa">Villa</option>
              <option value="independent_house">Independent House</option>
              <option value="penthouse">Penthouse</option>
              <option value="plot">Plot</option>
            </select>

            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="h-10 rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold-500/60"
            >
              <option value="all">Any Bedrooms</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4">4 BHK</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "price_asc" | "price_desc")}
              className="h-10 rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold-500/60"
            >
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="text-xs text-zinc-400">
              Max Budget:{" "}
              <strong className="text-gold-400">{formatINRCompact(maxBudget)}</strong>
            </label>
            <input
              type="range"
              min={6_000_000}
              max={20_000_000}
              step={500_000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-64 accent-gold-500"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-charcoal-900 p-12 text-center space-y-3">
            <p className="text-base font-medium text-white">
              No properties match your filters
            </p>
            <p className="text-sm text-zinc-400">
              Try raising the maximum budget or selecting &ldquo;All Bengaluru, Mumbai, Pune & more Locations&rdquo;.
            </p>
            <Button onClick={resetFilters} variant="outline" size="sm">
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
