"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Bookmark,
  Building2,
  Calculator,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  UserCircle,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { NestmentLogo } from "@/components/brand/logo";
import { DemoModeBanner } from "./demo-banner";
import { useNestment } from "@/context/nestment-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const USER_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/find-co-buyers", label: "Find Co-Buyers", icon: Users },
  { href: "/connections", label: "Connections", icon: Handshake },
  { href: "/groups", label: "Co-Buying Groups", icon: UsersRound },
  { href: "/explore-properties", label: "Explore Properties", icon: Building2 },
  { href: "/calculator", label: "Calculators", icon: Calculator },
  { href: "/saved-properties", label: "Saved Properties", icon: Bookmark },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "My Profile", icon: UserCircle },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, state, logout, isLoading } = useNestment();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unreadCount = currentUser
    ? state.notifications.filter(
        (n) => n.user_id === currentUser.user.id && !n.is_read
      ).length
    : 0;

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-charcoal-950 flex items-center justify-center">
        <div className="text-sm text-zinc-400">Loading NESTMENT workspace...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-charcoal-950 flex flex-col">
        <DemoModeBanner />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-white/10 bg-charcoal-900 p-8 text-center space-y-4">
            <NestmentLogo className="justify-center" />
            <h2 className="text-xl font-semibold text-white">Sign in required</h2>
            <p className="text-sm text-zinc-400">
              Please sign in or choose a Demo Account to access this co-buying workspace.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <Button asChild>
                <Link href="/login">Go to Login</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/register">Create Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [...USER_NAV];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <NestmentLogo href="/dashboard" showTagline />
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-zinc-400 hover:text-white lg:hidden"
            aria-label="Close Sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-gold-500/15 text-gold-300 border border-gold-500/25"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.href === "/notifications" && unreadCount > 0 && (
                  <span className="rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-950">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}

          {currentUser.user.role === "admin" && (
            <Link
              href="/admin"
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors border",
                pathname.startsWith("/admin")
                  ? "bg-red-500/15 text-red-300 border-red-500/30"
                  : "border-white/10 text-amber-300 hover:bg-white/5"
              )}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Admin Console
            </Link>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4 space-y-3">
        <div className="px-2">
          <p className="text-sm font-medium text-white truncate">
            {currentUser.profile.full_name}
          </p>
          <p className="text-xs text-zinc-400 truncate">
            {currentUser.user.email}
          </p>
        </div>
        <Button
          onClick={handleLogout}
          variant="outline"
          size="sm"
          className="w-full justify-start text-zinc-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <DemoModeBanner />
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-charcoal-900 lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            {SidebarContent}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/70"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 bg-charcoal-900 border-r border-white/10 h-full overflow-y-auto">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex h-14 items-center justify-between border-b border-white/10 bg-charcoal-950/90 px-4 lg:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-200"
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <NestmentLogo href="/dashboard" />
            <Link
              href="/notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-200"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-gold-500 px-1.5 text-[10px] font-bold text-charcoal-950">
                  {unreadCount}
                </span>
              )}
            </Link>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
