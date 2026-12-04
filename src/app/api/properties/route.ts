import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_PROPERTIES } from "@/lib/demo-seed";
import { getAuthenticatedActor } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/rate-limit";

const verifyPatchSchema = z.object({
  propertyId: z.string().min(1),
  verificationStatus: z.enum([
    "unverified",
    "verification_pending",
    "verified",
  ]),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locality = searchParams.get("locality");
  const propertyType = searchParams.get("type");
  const maxPrice = Number(searchParams.get("maxPrice") ?? 0);

  if (isDemoMode()) {
    const filtered = DEMO_PROPERTIES.filter((p) => {
      if (locality && p.locality.toLowerCase() !== locality.toLowerCase()) {
        return false;
      }
      if (propertyType && p.property_type !== propertyType) {
        return false;
      }
      if (maxPrice > 0 && p.price_inr > maxPrice) {
        return false;
      }
      return true;
    });
    return NextResponse.json({ mode: "demo", properties: filtered });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  let query = supabase.from("properties").select("*");
  if (locality) query = query.ilike("locality", locality);
  if (propertyType) query = query.eq("property_type", propertyType);
  if (maxPrice > 0) query = query.lte("price_inr", maxPrice);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ mode: "supabase", properties: data ?? [] });
}

export async function PATCH(request: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor || actor.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: administrator authorization required" },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(`admin-verify:${actor.userId}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = verifyPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  if (isDemoMode()) {
    return NextResponse.json({
      mode: "demo",
      updated: parsed.data,
      note: "Demo mode mutation acknowledged; client state persists demo changes.",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("properties")
    .update({ verification_status: parsed.data.verificationStatus })
    .eq("id", parsed.data.propertyId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("admin_actions").insert({
    admin_id: actor.userId,
    action_type: "UPDATE_PROPERTY_VERIFICATION",
    target_table: "properties",
    target_id: parsed.data.propertyId,
    summary: `Updated property verification status to ${parsed.data.verificationStatus}`,
  });

  return NextResponse.json({ mode: "supabase", property: data });
}
