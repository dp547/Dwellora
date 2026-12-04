import { NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/auth-server";
import { DEMO_ADMIN_ACTIONS } from "@/lib/demo-seed";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/supabase/config";

export async function GET() {
  const actor = await getAuthenticatedActor();
  if (!actor || actor.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: administrator authorization required" },
      { status: 403 }
    );
  }

  if (isDemoMode()) {
    return NextResponse.json({ mode: "demo", actions: DEMO_ADMIN_ACTIONS });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("admin_actions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", actions: data ?? [] });
}
