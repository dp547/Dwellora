import Link from "next/link";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import {
  Calculator,
  CheckCircle2,
  FileCheck2,
  Handshake,
  PieChart,
  Users,
} from "lucide-react";

const WORKFLOW = [
  {
    icon: Users,
    title: "1. Onboard & Set Private Financial Capacity",
    body: "Provide your preferred Bengaluru, Mumbai, Pune & more localities (OMR, Sholinganallur, Velachery, Porur, Tambaram, Medavakkam, Pallikaranai), target budget, and available down payment. Exact salary and savings stay strictly private.",
  },
  {
    icon: Handshake,
    title: "2. Discover Compatible Co-Buyers (0–100 Score)",
    body: "DWELLORA calculates transparent compatibility scores across 7 objective dimensions—location overlap, budget alignment, contribution balance, property type, timeline, group size, and purpose.",
  },
  {
    icon: CheckCircle2,
    title: "3. Create a Private Co-Buying Group",
    body: "Invite connected peers or friends and family. Group dashboards compute combined income, total declared contributions, and funding gaps—without assuming automatic bank loan approval.",
  },
  {
    icon: Calculator,
    title: "4. Run Affordability & Ownership Calculators",
    body: "Use reducing-balance EMI formulas and contribution-based equity modeling in Indian Rupees (INR) to evaluate down payments, monthly EMI shares, and proposed ownership percentages.",
  },
  {
    icon: FileCheck2,
    title: "5. Complete Legal Readiness Checklists",
    body: "Follow a 15-point India property due-diligence checklist covering EC, patta/title verification, CMDA/RERA checks, co-ownership agreements, and Sub-Registrar registration with an independent lawyer.",
  },
  {
    icon: PieChart,
    title: "6. Track Contributions & Exit Readiness",
    body: "Log planned, pending, or independently verified contributions (no pooled money is collected by DWELLORA) and document structured exit options in advance.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Co-Buying Process
          </p>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            How DWELLORA Facilitates Collaborative Homeownership
          </h1>
          <p className="text-zinc-400 max-w-2xl">
            Designed around transparency, individual financial privacy, and proper Indian property law compliance.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {WORKFLOW.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="bg-charcoal-900 border-white/10">
                <CardContent className="p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 border border-gold-500/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-white">{step.title}</h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">{step.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <DisclaimerBox title="Important Platform Boundary">
          DWELLORA does not purchase properties, hold pooled investor funds, underwrite or guarantee home loans, promise financial returns, or guarantee property resale. All legal and financial execution occurs directly with licensed Indian institutions and professionals.
        </DisclaimerBox>

        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/register">Start Your Co-Buying Journey</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/calculator">Try Affordability Calculator</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
