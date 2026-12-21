import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "./supabase/server";
import { isDemoMode } from "./supabase/config";
import { DEMO_USERS } from "./demo-seed";
import type { UserRole } from "@/types/database";

export interface AuthenticatedActor {
  userId: string;
  email: string;
  role: UserRole;
  isDemo: boolean;
}

export const DEMO_USER_COOKIE = "dwellora_demo_uid";

/**
 * Resolves the currently authenticated user on the server (API routes & Server Components).
 * Returns null if unauthenticated.
 */
export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUid = cookieStore.get(DEMO_USER_COOKIE)?.value;
    if (!demoUid) return null;
    const found = DEMO_USERS.find((u) => u.user.id === demoUid);
    if (found) {
      return {
        userId: found.user.id,
        email: found.user.email,
        role: found.user.role,
        isDemo: true,
      };
    }
    // Registered custom demo user stored via cookie prefix
    if (demoUid.startsWith("demo-custom-")) {
      return {
        userId: demoUid,
        email: "demo.member@dwellora.in",
        role: "user",
        isDemo: true,
      };
    }
    return null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: userRow } = await supabase
    .from("users")
    .select("role, account_status")
    .eq("id", user.id)
    .single();

  if (userRow?.account_status === "suspended" || userRow?.account_status === "deleted") {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: (userRow?.role as UserRole) ?? "user",
    isDemo: false,
  };
}
