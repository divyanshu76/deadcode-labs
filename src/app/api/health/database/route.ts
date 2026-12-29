/**
 * Database health check: GET /api/health/database
 *
 * One small read of the real enquiries table, run daily by Vercel Cron (see
 * vercel.json) and usable by hand. If the database can't be reached twice in a
 * row, the studio's notification inbox is told. See docs/SUPABASE.md.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { getServerSupabaseClient } from "@/lib/supabase/server";
import { getFromEmail, getNotificationEmail, getResendClient } from "@/lib/resend/client";

export const maxDuration = 30;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Closed while the secret is unset. */
function isAuthorised(request: Request) {
  const secret = process.env.CRON_SECRET;
  return !!secret && timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`));
}

async function checkDatabase(): Promise<string | null> {
  try {
    const { error, status } = await getServerSupabaseClient().from("project_inquiries").select("id").limit(1).abortSignal(AbortSignal.timeout(8000));
    return error ? `status ${status || "none"}, code ${error.code || "none"}` : null;
  } catch (error) {
    return error instanceof Error ? error.name : "unknown";
  }
}

export async function GET(request: Request) {
  if (!isAuthorised(request)) return Response.json({ ok: false }, { status: 401 });

  const startedAt = Date.now();
  let failure = await checkDatabase();
  if (failure) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    failure = await checkDatabase();
  }
  if (!failure) return Response.json({ ok: true, ms: Date.now() - startedAt }, { headers: { "Cache-Control": "no-store" } });

  console.error("[health] Database unreachable:", failure);
  let alerted = false;
  try {
    const { error } = await getResendClient().emails.send({
      from: getFromEmail(),
      to: [getNotificationEmail()],
      subject: "Action needed: the DEADCODE LABS database is not responding",
      text: `The website could not read its Supabase database (${failure}).

New project briefs cannot be saved until it is back.

1. Open https://supabase.com/dashboard and choose the website's project.
2. If it says the project is paused, choose Resume project. Free projects can be resumed for 1 year after pausing.
3. If it is not paused, check https://status.supabase.com and the project's logs.

This check runs once a day.`,
    });
    alerted = !error;
    if (error) console.error("[health] Alert email failed:", error.name);
  } catch (error) {
    console.error("[health] Alert email failed:", error instanceof Error ? error.name : "unknown");
  }
  return Response.json({ ok: false, alerted }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
