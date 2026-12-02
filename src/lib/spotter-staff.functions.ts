import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const OWNER_EMAIL = "greenhenry441@gmail.com";
const STAFF_ROLES = ["owner", "admin", "management", "moderator"];

async function assertStaff(supabase: any, userId: string, email?: string) {
  if ((email ?? "").toLowerCase() === OWNER_EMAIL) return;
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const ok = (data ?? []).some((r: { role: string }) => STAFF_ROLES.includes(r.role.toLowerCase()));
  if (!ok) throw new Error("Staff access required");
}

/** Staff-only report list including who submitted each report. */
export const listReportsForStaff = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId, context.claims.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("spotter_reports")
      .select("id, user_id, kind, measurement, lat, lon, location_label, notes, photo_url, status, confirmed_count, doubt_count, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    const ids = [...new Set((rows ?? []).map((r) => r.user_id))];
    const [{ data: profiles }, { data: apps }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, display_name, email").in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]),
      supabaseAdmin.from("spotter_applications").select("user_id, status").in("user_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]),
    ]);
    return (rows ?? []).map((r) => {
      const p = profiles?.find((x) => x.id === r.user_id);
      return {
        ...r,
        reporter_name: p?.display_name ?? null,
        reporter_email: p?.email ?? null,
        reporter_verified: apps?.some((a) => a.user_id === r.user_id && a.status === "approved") ?? false,
      };
    });
  });

export const staffDeleteReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ report_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertStaff(context.supabase, context.userId, context.claims.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("report_comments").delete().eq("report_id", data.report_id);
    await supabaseAdmin.from("report_reactions").delete().eq("report_id", data.report_id);
    const { error } = await supabaseAdmin.from("spotter_reports").delete().eq("id", data.report_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Verification requirements, checked on the server. */
export const SPOTTER_MIN_ACCOUNT_DAYS = 7;
export const SPOTTER_MAX_TRAINING_YEARS = 3;

const applySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  skywarn_trained_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  skywarn_cert_id: z.string().trim().max(60).optional().nullable(),
  years_experience: z.number().int().min(0).max(80),
  home_county: z.string().trim().min(2).max(60),
  reason: z.string().trim().min(30).max(1000),
  agree: z.literal(true),
});

export const getMySpotterApplication = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("spotter_applications")
      .select("status, created_at, reviewed_at")
      .eq("user_id", context.userId)
      .maybeSingle();
    return data ?? null;
  });

export const applyForSpotterVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => applySchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    const created = u.user?.created_at ? new Date(u.user.created_at).getTime() : Date.now();
    const ageDays = (Date.now() - created) / 86_400_000;
    if (ageDays < SPOTTER_MIN_ACCOUNT_DAYS) {
      return { ok: false, error: `Your account must be at least ${SPOTTER_MIN_ACCOUNT_DAYS} days old to apply.` };
    }
    const trained = new Date(data.skywarn_trained_on).getTime();
    const yrs = (Date.now() - trained) / (365.25 * 86_400_000);
    if (isNaN(trained) || yrs < 0) return { ok: false, error: "Enter a valid SKYWARN training date." };
    if (yrs > SPOTTER_MAX_TRAINING_YEARS) {
      return { ok: false, error: `SKYWARN training must be within the last ${SPOTTER_MAX_TRAINING_YEARS} years.` };
    }
    const { data: existing } = await supabaseAdmin
      .from("spotter_applications").select("status").eq("user_id", context.userId).maybeSingle();
    if (existing && existing.status !== "denied") {
      return { ok: false, error: `You already have a ${existing.status} application.` };
    }
    const { agree: _a, ...row } = data;
    const { error } = await supabaseAdmin.from("spotter_applications").upsert(
      { ...row, user_id: context.userId, status: "pending", reviewed_at: null, created_at: new Date().toISOString() },
      { onConflict: "user_id" },
    );
    if (error) return { ok: false, error: "Could not submit application." };
    return { ok: true };
  });

export const listSpotterApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId, context.claims.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("spotter_applications").select("*").order("created_at", { ascending: false }).limit(50);
    const ids = (data ?? []).map((a) => a.user_id);
    const { data: profiles } = await supabaseAdmin
      .from("profiles").select("id, email").in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
    return (data ?? []).map((a) => ({ ...a, email: profiles?.find((p) => p.id === a.user_id)?.email ?? null }));
  });

export const reviewSpotterApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["approved", "denied"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertStaff(context.supabase, context.userId, context.claims.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("spotter_applications")
      .update({ status: data.status, reviewed_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
