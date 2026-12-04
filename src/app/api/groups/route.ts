import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/auth-server";
import { DEMO_GROUPS, DEMO_GROUP_MEMBERS } from "@/lib/demo-seed";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/supabase/config";
import { createGroupSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isDemoMode()) {
    const memberGroupIds = new Set(
      DEMO_GROUP_MEMBERS.filter((m) => m.user_id === actor.userId).map(
        (m) => m.group_id
      )
    );
    const groups =
      actor.role === "admin"
        ? DEMO_GROUPS
        : DEMO_GROUPS.filter((g) => memberGroupIds.has(g.id));
    return NextResponse.json({ mode: "demo", groups });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase.from("co_buying_groups").select("*");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ mode: "supabase", groups: data ?? [] });
}

export async function POST(request: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`create-group:${actor.userId}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid group data" },
      { status: 400 }
    );
  }

  if (isDemoMode()) {
    return NextResponse.json(
      {
        mode: "demo",
        group: {
          id: `demo-group-${Date.now()}`,
          creator_id: actor.userId,
          name: parsed.data.name,
          description: parsed.data.description,
          preferred_location: parsed.data.preferredLocation,
          target_budget_inr: parsed.data.targetBudgetInr,
          max_group_size: parsed.data.maxGroupSize,
          status: "forming",
          is_demo: true,
        },
      },
      { status: 201 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: group, error } = await supabase
    .from("co_buying_groups")
    .insert({
      creator_id: actor.userId,
      name: parsed.data.name,
      description: parsed.data.description,
      preferred_location: parsed.data.preferredLocation,
      target_budget_inr: parsed.data.targetBudgetInr,
      max_group_size: parsed.data.maxGroupSize,
      is_demo: false,
    })
    .select()
    .single();

  if (error || !group) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create group" },
      { status: 500 }
    );
  }

  await supabase.from("group_members").insert({
    group_id: group.id,
    user_id: actor.userId,
    role: "creator",
    declared_contribution_inr: parsed.data.declaredContributionInr,
  });

  return NextResponse.json({ mode: "supabase", group }, { status: 201 });
}
