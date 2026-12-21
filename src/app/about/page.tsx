import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            About DWELLORA
          </p>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Buy Together. Own Together.
          </h1>
          <p className="text-zinc-300 leading-relaxed">
            Rising urban residential prices and steep 20% down-payment requirements delay homeownership for millions of salaried and self-employed professionals in India. DWELLORA exists to make collaborative co-buying structured, transparent, and accessible—starting with India.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-6 space-y-2">
              <h2 className="text-lg font-semibold text-white">What DWELLORA Does</h2>
              <ul className="space-y-2 text-sm text-zinc-400 list-disc pl-4">
                <li>Matches compatible co-buyers using transparent criteria.</li>
                <li>Facilitates private co-buying groups and invitations.</li>
                <li>Models INR affordability, EMIs, and proposed ownership splits.</li>
                <li>Guides groups through 15-point legal readiness checklists.</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-charcoal-900 border-white/10">
            <CardContent className="p-6 space-y-2">
              <h2 className="text-lg font-semibold text-white">What DWELLORA Never Does</h2>
              <ul className="space-y-2 text-sm text-zinc-400 list-disc pl-4">
                <li>Does not collect or pool user money.</li>
                <li>Does not purchase or hold property on users&apos; behalf.</li>
                <li>Does not promise returns, appreciation, or guaranteed resale.</li>
                <li>Does not replace banks, RBI-regulated lenders, or property lawyers.</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <DisclaimerBox title="All-India Edition Coverage">
          Our initial pilot focuses on key Bengaluru, Mumbai, Pune & more residential corridors: OMR, Sholinganallur, Velachery, Porur, Tambaram, Medavakkam, Pallikaranai, and Central Bengaluru, Mumbai, Pune & more.
        </DisclaimerBox>
      </main>
      <Footer />
    </div>
  );
}
