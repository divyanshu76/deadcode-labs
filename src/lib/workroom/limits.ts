import { createHash } from "node:crypto";
import { createRateLimiter } from "@/lib/rate-limit";
import { getServerSupabaseClient } from "@/lib/supabase/server";

const VISITOR_LIMIT = 30; // questions per visitor per hour
const DEFAULT_DAILY_LIMIT = 300; // live AI replies per day, all visitors: keep it under the AI service's free daily limit

const burst = createRateLimiter({ limit: 8, windowMs: 60_000 });
const hourly = createRateLimiter({ limit: VISITOR_LIMIT, windowMs: 60 * 60_000 });
let daily = { cap: 0, take: createRateLimiter({ limit: 0, windowMs: 1 }) };

/** "daily_limit" means no more live AI today; approved answers still work. */
export type Admission = "ok" | "visitor_limit" | "daily_limit";

function dailyLimit() {
  const value = Number(process.env.WORKROOM_DAILY_LIMIT);
  return Number.isInteger(value) && value > 0 ? value : DEFAULT_DAILY_LIMIT;
}

/**
 * Counts this question against the visitor's and the studio's limits. The
 * database keeps the shared count, keyed by a hash that changes every day, so
 * no address is stored. Without it, each server instance counts for itself.
 */
export async function admitQuestion(ip: string): Promise<Admission> {
  if (!burst(ip).allowed || !hourly(ip).allowed) return "visitor_limit";

  const cap = dailyLimit();
  if (daily.cap !== cap) daily = { cap, take: createRateLimiter({ limit: cap, windowMs: 24 * 60 * 60_000 }) };
  if (!daily.take("all").allowed) return "daily_limit";

  try {
    const day = new Date().toISOString().slice(0, 10);
    const visitor = createHash("sha256").update(`${process.env.SUPABASE_SERVICE_ROLE_KEY}:${day}:${ip}`).digest("hex");
    const { data, error } = await getServerSupabaseClient()
      .rpc("claim_chat_turn", { p_visitor: visitor, p_visitor_limit: VISITOR_LIMIT, p_daily_limit: cap })
      .abortSignal(AbortSignal.timeout(3000));
    if (error) throw new Error(error.code || "unreachable");
    if (data === "visitor_limit" || data === "daily_limit") return data;
  } catch (error) {
    console.warn("[workroom] Shared limit unavailable, using this instance's:", error instanceof Error ? error.message : "unknown");
  }
  return "ok";
}
