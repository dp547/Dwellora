"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  PieChart,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PropertyCard } from "@/components/properties/property-card";
import { useDwellora } from "@/context/dwellora-context";
import { formatINRCompact } from "@/lib/currency";

const STEPS = [
  {
    step: "01",
    title: "Create Your Co-Buyer Profile",
    description:
      "Share your Bengaluru, Mumbai, Pune & more locality preferences, target timeline, and private contribution capacity securely.",
    icon: Users,
  },
  {
    step: "02",
    title: "Match & Form Private Groups",
    description:
      "Review transparent 0–100% compatibility scores, connect with aligned co-buyers, or invite friends & family.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Model Affordability & Ownership",
    description:
      "Calculate reducing-balance EMIs, combined down-payment capacity, and proposed ownership shares in INR.",
    icon: Calculator,
  },
  {
    step: "04",
    title: "Verify & Register Independently",
    description:
      "Complete 15-point legal readiness checklists with qualified property lawyers and regulated lenders.",
    icon: FileCheck2,
  },
];

const BENEFITS = [
  {
    title: "Combine Income & Down Payments",
    description:
      "Three professionals earning ₹15L, ₹18L, and ₹20L annually bring ₹53L combined earning power to explore ₹90L+ homes together.",
    icon: Wallet,
  },
  {
    title: "Transparent Ownership Modeling",
    description:
      "Define proposed equity shares proportionate to down-payment and EMI commitments before engaging legal counsel.",
    icon: PieChart,
  },
  {
    title: "All-India Edition Focus",
    description:
      "Curated demo inventory across OMR, Sholinganallur, Velachery, Porur, Tambaram, Medavakkam, and Pallikaranai.",
    icon: Building2,
  },
  {
    title: "Structured Exit Governance",
    description:
      "Plan buyout, replacement co-owner, or joint sale workflows upfront—no informal handshake ambiguity.",
    icon: CheckCircle2,
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "Sample Story: Individually a ₹90 Lakh 3BHK in Sholinganallur felt 4 years away. Modeling a 3-way split on DWELLORA showed us how ₹45L combined down payment makes it achievable.",
    author: "Arjun S. & Co-Buyers (Sample Demo Persona)",
    location: "OMR IT Corridor, Bengaluru, Mumbai, Pune & more",
  },
  {
    quote:
      "Sample Story: The compatibility breakdown and legal checklist gave our group clear questions to take to our Bengaluru, Mumbai, Pune & more property advocate before paying any token advance.",
    author: "Priya N. (Sample Demo Persona)",
    location: "Sholinganallur, Bengaluru, Mumbai, Pune & more",
  },
  {
    quote:
      "Sample Story: Having planned vs. verified contributions and proposed equity percentages in one place kept our family co-buying discussions completely transparent.",
    author: "Rohit M. (Sample Demo Persona)",
    location: "Velachery, Bengaluru, Mumbai, Pune & more",
  },
];

export default function HomePage() {
  const { state } = useDwellora();
  const featured = state.properties.slice(0, 3);
  const [openFaq, setOpenFaq] = useState<string | null>(state.faqs[0]?.id ?? null);

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="space-y-6"
            >
              <Badge className="px-3 py-1 text-xs">
                All-India Edition · Real Estate Co-Buying Platform
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
                Your Dream Home Doesn&apos;t Have to Be a{" "}
                <span className="text-gold-400">Solo Journey.</span>
              </h1>
              <p className="max-w-xl text-base text-zinc-300 sm:text-lg leading-relaxed">
                Find compatible co-buyers, combine financial strength, explore properties and build ownership together.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg">
                  <Link href="/register">
                    Start Your Co-Buying Journey
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/explore-properties">Explore Properties</Link>
                </Button>
              </div>

              {/* Combined Example Snapshot */}
              <div className="rounded-xl border border-white/10 bg-charcoal-900/90 p-4 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-400 mb-2">
                  Illustrative Co-Buying Power Example (Demo)
                </p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-charcoal-850 p-2.5 border border-white/5">
                    <p className="text-[11px] text-zinc-400">3 Co-Buyers</p>
                    <p className="text-sm font-bold text-white">₹15L + ₹18L + ₹20L</p>
                  </div>
                  <div className="rounded-lg bg-charcoal-850 p-2.5 border border-white/5">
                    <p className="text-[11px] text-zinc-400">Combined Income</p>
                    <p className="text-sm font-bold text-gold-400">₹53 Lakh / yr</p>
                  </div>
                  <div className="rounded-lg bg-charcoal-850 p-2.5 border border-white/5">
                    <p className="text-[11px] text-zinc-400">Target Bengaluru, Mumbai, Pune & more Home</p>
                    <p className="text-sm font-bold text-white">₹90 Lakh 3BHK</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="relative overflow-hidden rounded-2xl border border-gold-500/25 bg-charcoal-900 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85"
                  alt="Modern residential architecture across India"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/10 bg-charcoal-950/90 p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-gold-400 font-semibold">
                        OMR Tech Collective (Demo Group)
                      </p>
                      <p className="text-sm font-medium text-white">
                        Aurelia Residences OMR · {formatINRCompact(9_000_000)}
                      </p>
                    </div>
                    <Badge variant="success">94% Group Fit</Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Demo Platform Statistics */}
        <section className="border-b border-white/10 bg-charcoal-900/60">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                All-India Edition Snapshot (Clearly Identified Demo Data)
              </p>
              <Badge variant="outline">Demo Metrics</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: "Demo Co-Buyer Profiles", value: "15" },
                { label: "Bengaluru, Mumbai, Pune & more Demo Listings", value: "10" },
                { label: "Active Demo Groups", value: "5" },
                { label: "Pilot Micro-Markets", value: "8" },
              ].map((stat) => (
                <Card key={stat.label} className="bg-charcoal-900 border-white/10">
                  <CardContent className="p-5">
                    <p className="text-2xl font-bold text-gold-400">{stat.value}</p>
                    <p className="text-xs text-zinc-400 mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How DWELLORA Works */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              How It Works
            </p>
            <h2 className="text-3xl font-bold text-white">
              From Solo Aspirations to Structured Co-Ownership
            </h2>
            <p className="text-sm text-zinc-400">
              A clear, disciplined workflow built for Indian residential co-buying.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.step}
                  className="border-white/10 bg-charcoal-900/90 hover:border-gold-500/35 transition-colors"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 border border-gold-500/30">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs text-zinc-500">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-zinc-400">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Benefits of Co-Buying */}
        <section className="border-y border-white/10 bg-charcoal-900/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2 mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                Why Co-Buy with DWELLORA
              </p>
              <h2 className="text-3xl font-bold text-white">
                Built for Clarity, Privacy, and Legal Readiness
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="flex gap-4 rounded-xl border border-white/10 bg-charcoal-900 p-6"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 border border-gold-500/25">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-white">
                        {b.title}
                      </h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">
                        {b.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Properties (Demo) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                All-India Edition Inventory (Demo Listings)
              </p>
              <h2 className="text-3xl font-bold text-white">
                Featured Residential Properties
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/explore-properties">
                View All 10 Demo Properties
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </section>

        {/* Sample Testimonials */}
        <section className="border-y border-white/10 bg-charcoal-900/50">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                  Community Scenarios
                </p>
                <h2 className="text-3xl font-bold text-white mt-1">
                  Sample Co-Buying Stories
                </h2>
              </div>
              <Badge variant="outline">Sample Content · Illustrative Only</Badge>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {SAMPLE_TESTIMONIALS.map((t) => (
                <Card key={t.author} className="bg-charcoal-900 border-white/10">
                  <CardContent className="p-6 space-y-4">
                    <p className="text-sm leading-relaxed text-zinc-300">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="border-t border-white/10 pt-3">
                      <p className="text-sm font-semibold text-white">
                        {t.author}
                      </p>
                      <p className="text-xs text-gold-400">{t.location}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl font-bold text-white">
              Clarity Before You Co-Buy
            </h2>
          </div>

          <div className="space-y-3">
            {state.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl border border-white/10 bg-charcoal-900 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/5 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-gold-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-4 text-sm text-zinc-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
