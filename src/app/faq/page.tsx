"use client";

import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent } from "@/components/ui/card";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";

export default function FaqPage() {
  const { state } = useNestment();

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Help &amp; Governance
          </p>
          <h1 className="text-3xl font-bold text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-zinc-400">
            Answers on co-buyer matching, financial calculations, legal documentation, and exit planning.
          </p>
        </div>

        <div className="space-y-4">
          {state.faqs.map((faq) => (
            <Card key={faq.id} className="bg-charcoal-900 border-white/10">
              <CardContent className="p-6 space-y-2">
                <h2 className="text-base font-semibold text-white">
                  {faq.question}
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {faq.answer}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <DisclaimerBox title="Independent Legal & Financial Advice">
          All information on NESTMENT is educational and collaborative. Always consult an independent Tamil Nadu property advocate and regulated lending institution before entering co-ownership commitments.
        </DisclaimerBox>
      </main>
      <Footer />
    </div>
  );
}
