"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNestment } from "@/context/nestment-context";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { currentUser } = useNestment();

  if (!currentUser || currentUser.user.role !== "admin") {
    return (
      <div className="rounded-xl border border-red-500/30 bg-charcoal-900 p-8 text-center space-y-2">
        <ShieldAlert className="h-8 w-8 text-red-400 mx-auto" />
        <h1 className="text-lg font-semibold text-white">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-zinc-400">
          Only authorized NESTMENT administrators can access admin routes and operations.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

export function AdminSubNav() {
  const pathname = usePathname();
  const links = [
    { href: "/admin", label: "Overview & FAQs" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/properties", label: "Properties & Verification" },
    { href: "/admin/groups", label: "Groups" },
    { href: "/admin/reports", label: "Flagged Reports" },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
      {links.map((l) => {
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
              active
                ? "bg-gold-500 text-charcoal-950"
                : "border border-white/10 bg-charcoal-900 text-zinc-300 hover:bg-white/5 hover:text-white"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
  );
}
