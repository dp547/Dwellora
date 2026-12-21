import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { DwelloraChatbot } from "@/components/chatbot/dwellora-chatbot";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DWELLORA — Buy Together. Own Together.",
  description:
    "AI-powered real estate co-buying platform for India (All-India Edition). Discover compatible co-buyers, model ownership shares, and manage joint homeownership.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-charcoal-950 font-sans text-zinc-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#FFB547] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#16284C] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          {children}
          <DwelloraChatbot />
        </Providers>
      </body>
    </html>
  );
}
