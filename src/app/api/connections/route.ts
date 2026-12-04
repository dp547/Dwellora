import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedActor } from "@/lib/auth-server";
import { DEMO_CONNECTIONS } from "@/lib/demo-seed";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/rate-limit";

const connSchema = z.object({
  recipientId: z.string().min(1),
  status: z.enum(["pending", "saved", "blocked"]).default("pending"),
  compatibilityScore: z.number().min(0).max(100).optional(),
  note: z.string().max(300).optional(),
});

export async function GET() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isDemoMode()) {
    const connections = DEMO_CONNECTIONS.filter(
      (c) => c.requester_id === actor.userId || c.recipient_id === actor.userId
    );
    return NextResponse.json({ mode: "demo", connections });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("co_buyer_connections")
    .select("*")
    .or(`requester_id.eq.${actor.userId},recipient_id.eq.${actor.userId}`);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", connections: data ?? [] });
}

export async function POST(request: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`conn:${actor.userId}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = connSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  if (parsed.data.recipientId === actor.userId) {
    return NextResponse.json(
      { error: "Cannot connect with yourself" },
      { status: 400 }
    );
  }

  if (isDemoMode()) {
    return NextResponse.json(
      {
        mode: "demo",
        connection: {
          id: `conn-${Date.now()}`,
          requester_id: actor.userId,
          recipient_id: parsed.data.recipientId,
          status: parsed.data.status,
          compatibility_score: parsed.data.compatibilityScore ?? null,
        },
      },
      { status: 201 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("co_buyer_connections")
    .insert({
      requester_id: actor.userId,
      recipient_id: parsed.data.recipientId,
      status: parsed.data.status,
      compatibility_score: parsed.data.compatibilityScore ?? null,
      note: parsed.data.note ?? null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ mode: "supabase", connection: data }, { status: 201 });
}
