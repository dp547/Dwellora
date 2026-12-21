import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { DwelloraLogo } from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-charcoal-950 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <DwelloraLogo showTagline />
            <p className="text-sm leading-relaxed text-zinc-400">
              India&apos;s collaborative real estate co-buying technology platform, piloting across key residential corridors in India.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/how-it-works" className="hover:text-gold-400 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/explore-properties" className="hover:text-gold-400 transition-colors">
                  Explore Properties
                </Link>
              </li>
              <li>
                <Link href="/find-co-buyers" className="hover:text-gold-400 transition-colors">
                  Find Co-Buyers
                </Link>
              </li>
              <li>
                <Link href="/calculator" className="hover:text-gold-400 transition-colors">
                  Affordability Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-gold-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-gold-400 transition-colors">
                  FAQ &amp; Legal Clarity
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-gold-400 transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-gold-400 transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">All-India Edition Hubs</h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              OMR · Sholinganallur · Velachery · Porur · Tambaram · Medavakkam · Pallikaranai · Bengaluru, Mumbai, Pune & more Central
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-gold-500/20 bg-charcoal-900/80 p-4 text-xs leading-relaxed text-zinc-400">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
            <p>
              <strong className="text-zinc-200">Platform Governance Notice:</strong>{" "}
              DWELLORA is a technology platform that facilitates co-buying discovery, financial modeling, and workflow coordination. DWELLORA does not purchase properties, collect or hold pooled investment funds, guarantee home loans, promise financial returns, or guarantee property resale. All property title checks, financing, agreements, and Sub-Registrar registrations must be completed directly through independent licensed professionals and regulated financial institutions.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} DWELLORA Technologies (All-India Edition). Demo Platform.</p>
          <p>Buy Together. Own Together.</p>
        </div>
      </div>
    </footer>
  );
}
