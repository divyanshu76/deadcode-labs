import { unstable_cache } from "next/cache";
import { z } from "zod";
import { BUNDLED_KNOWLEDGE, KNOWLEDGE_CATEGORIES, withoutRetired, type StudioKnowledge } from "@/data/studio-knowledge";
import { getServerSupabaseClient } from "@/lib/supabase/server";

/** How long an edit made in Supabase can take to reach visitors. */
const CACHE_SECONDS = 300;

const entriesSchema = z.array(z.object({ category: z.enum(KNOWLEDGE_CATEGORIES), title: z.string(), body: z.string() }));
const pricesSchema = z.array(
  z.object({
    market: z.enum(["india", "international"]),
    currency: z.string(),
    plan: z.string(),
    price: z.string().nullable(),
    details: z.string(),
  })
);

/** Throws when the tables are missing, empty or unreachable, so failures are never cached. */
async function fetchKnowledge(): Promise<StudioKnowledge> {
  const supabase = getServerSupabaseClient();
  const signal = AbortSignal.timeout(4000);
  const [entries, prices] = await Promise.all([
    supabase.from("studio_knowledge").select("category,title,body").eq("published", true).order("category").order("sort_order").order("id").abortSignal(signal),
    supabase.from("studio_pricing").select("market,currency,plan,price,details").eq("published", true).order("market").order("sort_order").order("id").abortSignal(signal),
  ]);
  const error = entries.error ?? prices.error;
  if (error) throw new Error(error.code || "unreachable");
  if (!entries.data?.length) throw new Error("empty");
  return { entries: entriesSchema.parse(entries.data), prices: pricesSchema.parse(prices.data) };
}

const cachedKnowledge = unstable_cache(fetchKnowledge, ["studio-knowledge"], { revalidate: CACHE_SECONDS, tags: ["studio-knowledge"] });

/** Published business information from Supabase, or the approved copy bundled with the site. */
export async function getStudioKnowledge(): Promise<StudioKnowledge> {
  try {
    // After the cache, so a copy saved before a project was retired is covered too
    return withoutRetired(await cachedKnowledge());
  } catch (error) {
    console.warn("[workroom] Using bundled knowledge:", error instanceof Error ? error.message : "unknown");
    return BUNDLED_KNOWLEDGE;
  }
}
