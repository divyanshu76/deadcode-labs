import type { StudioKnowledge } from "@/data/studio-knowledge";
import { createRateLimiter } from "@/lib/rate-limit";
import { buildSystemPrompt } from "@/lib/workroom/prompt";
import { redact } from "@/lib/workroom/redact";
import type { ChatMessage } from "@/lib/workroom/shared";
import { gemini } from "./gemini";
import { AiUnavailable, type AiProvider, type ReplyEnding } from "./types";

/** The AI service in use. Swap this line to change it. */
const PROVIDER: AiProvider = gemini;

/** Waiting longer than this for the first words, or between words, is worse than an approved answer. */
const FIRST_TEXT_MS = 12_000;
const IDLE_MS = 12_000;
const TOTAL_MS = 45_000;
/** Live replies started per minute by this server instance, below typical free limits. */
const PER_MINUTE = 10;

export interface AskOptions {
  knowledge: StudioKnowledge;
  messages: ChatMessage[];
  country: string;
  /** Aborted when the visitor leaves. */
  signal: AbortSignal;
}

/**
 * Wraps a provider with what every provider needs: private details removed
 * before anything is sent, time limits, a request limit, and a pause after a
 * failure so that later visitors get an approved answer at once.
 */
export function createAssistant(provider: AiProvider, { firstTextMs = FIRST_TEXT_MS, idleMs = IDLE_MS, totalMs = TOTAL_MS, perMinute = PER_MINUTE } = {}) {
  const admit = createRateLimiter({ limit: perMinute, windowMs: 60_000 });
  let paused = { until: 0, reason: "unreachable" as AiUnavailable["reason"] };

  return async function* ask({ knowledge, messages, country, signal }: AskOptions): AsyncGenerator<string, ReplyEnding> {
    if (!provider.isConfigured()) throw new AiUnavailable("not_configured");
    if (!provider.servesCountry(country)) throw new AiUnavailable("region");
    if (Date.now() < paused.until) throw new AiUnavailable(paused.reason, "paused");
    if (!admit("all").allowed) throw new AiUnavailable("site_limit", "per minute");

    const deadline = new AbortController();
    const expire = () => deadline.abort();
    const total = setTimeout(expire, totalMs);
    let quiet = setTimeout(expire, firstTextMs);
    let started = false;
    const reply = provider.stream({
      system: buildSystemPrompt(knowledge),
      messages: messages.map((m) => ({ role: m.role, content: redact(m.content) })),
      signal: AbortSignal.any([signal, deadline.signal]),
    });

    try {
      for (;;) {
        const { value, done } = await reply.next();
        if (done) {
          if (value === "blocked" && !started) throw new AiUnavailable("blocked");
          if (!started) throw new AiUnavailable("unreachable", "empty reply");
          return value;
        }
        clearTimeout(quiet);
        quiet = setTimeout(expire, idleMs);
        started = true;
        yield value;
      }
    } catch (error) {
      if (signal.aborted) throw error;
      const failure = deadline.signal.aborted
        ? new AiUnavailable("timeout", "", 30_000)
        : error instanceof AiUnavailable
          ? error
          : new AiUnavailable("unreachable", error instanceof Error ? error.name : "", 30_000);
      if (failure.retryAfterMs) paused = { until: Date.now() + failure.retryAfterMs, reason: failure.reason };
      throw failure;
    } finally {
      clearTimeout(total);
      clearTimeout(quiet);
    }
  };
}

export const askAssistant = createAssistant(PROVIDER);

/** Whether visitors' messages can go to an AI service at all. The privacy policy follows this. */
export const isAiEnabled = () => PROVIDER.isConfigured();
