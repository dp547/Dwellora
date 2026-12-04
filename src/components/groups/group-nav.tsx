"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function GroupSubNav({ groupId }: { groupId: string }) {
  const pathname = usePathname();
  const base = `/groups/${groupId}`;

  const tabs = [
    { href: base, label: "Overview & Chat" },
    { href: `${base}/members`, label: "Members & Settings" },
    { href: `${base}/finances`, label: "Financial Dashboard" },
    { href: `${base}/ownership`, label: "Ownership Share" },
    { href: `${base}/documents`, label: "Legal & Documents" },
    { href: `${base}/exit`, label: "Exit & Transfer" },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
              active
                ? "bg-gold-500 text-charcoal-950"
                : "border border-white/10 bg-charcoal-900 text-zinc-300 hover:bg-white/5 hover:text-white"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
