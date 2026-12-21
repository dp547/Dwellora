"use client";

import { useDwellora } from "@/context/dwellora-context";
import { RotateCcw, FlaskConical } from "lucide-react";

export function DemoModeBanner() {
  const { isDemo, resetDemoData } = useDwellora();
  if (!isDemo) return null;

  return (
    <div className="border-b border-gold-500/20 bg-gold-500/10 px-4 py-1.5 text-xs text-gold-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-3.5 w-3.5 text-gold-400 shrink-0" />
          <span>
            <strong className="font-semibold text-gold-300">Demo Mode Active:</strong>{" "}
            Running with All-India Edition demonstration data (Supabase environment variables not configured). No real financial transactions or live property bookings occur.
          </span>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1 rounded border border-gold-500/30 bg-charcoal-900/70 px-2 py-0.5 text-[11px] font-medium text-gold-300 hover:bg-gold-500/20 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
