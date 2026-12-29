import { AiUnavailable, type AiProvider, type ReplyEnding, type ReplyRequest } from "./types";

/**
 * Google's Gemini API, free tier only.
 *
 * Uses generateContent, which keeps no conversation state, rather than the
 * Interactions API, which stores conversations unless told not to.
 */
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

/** Models Google lists as free of charge on the free tier (checked 29 December 2026). Never add a paid-only model. */
export const FREE_MODELS = ["gemini-3.5-flash-lite", "gemini-helium"] as const;
const DEFAULT_MODEL = FREE_MODELS[0];

/** Includes the model's brief thinking as well as the visible reply. */
const MAX_OUTPUT_TOKENS = 2048;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * Google allows only its paid service for visitors in the EEA, Switzerland and
 * the UK, and does not offer the API in the third group. The last two codes are
 * Cloudflare's for an unknown country and for Tor.
 * https://ai.google.dev/gemini-api/terms#use-restrictions
 */
const NOT_SERVED = new Set(
  (
    "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " +
    "AX GF GP MF MQ RE YT IS LI NO CH GB " +
    "AF BY CN CU HK IR KP MM MO RU " +
    "XX T1"
  ).split(" ")
);

function chosenModel(): string {
  const wanted = process.env.GEMINI_MODEL?.trim();
  if (!wanted) return DEFAULT_MODEL;
  if ((FREE_MODELS as readonly string[]).includes(wanted)) return wanted;
  console.warn(`[workroom] GEMINI_MODEL is not on the free list, using ${DEFAULT_MODEL}`);
  return DEFAULT_MODEL;
}

/** Google's daily quotas reset at midnight Pacific time. */
export function msUntilQuotaReset(now = new Date()): number {
  const [h, m, s] = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .format(now)
    .split(":")
    .map(Number);
  return (24 * 3600 - (h * 3600 + m * 60 + s)) * 1000 + MINUTE;
}

interface GoogleError {
  code?: number;
  status?: string;
  message?: string;
  details?: { reason?: string; retryDelay?: string; violations?: { quotaId?: string }[] }[];
}

function toUnavailable(httpStatus: number, error: GoogleError = {}): AiUnavailable {
  const status = error.code ?? httpStatus;
  const details = Array.isArray(error.details) ? error.details : [];
  // Fixed codes such as API_KEY_INVALID. The message is left out: it can echo the request.
  const code = details.map((d) => d.reason).find((r) => r && /^[A-Z_]+$/.test(r)) ?? error.status ?? "";
  const detail = `${status} ${code}`.trim();

  if (status === 429) {
    const quotas = details.flatMap((d) => d.violations ?? []).map((v) => v.quotaId ?? "");
    if (quotas.some((id) => /per_?day/i.test(id)) || /per day|daily/i.test(error.message ?? "")) {
      return new AiUnavailable("daily_quota", detail, msUntilQuotaReset());
    }
    const seconds = Number.parseFloat(details.find((d) => d.retryDelay)?.retryDelay ?? "");
    return new AiUnavailable("rate_limited", detail, Number.isFinite(seconds) ? Math.min(Math.max(seconds * 1000, 1000), HOUR) : MINUTE);
  }
  // INVALID_ARGUMENT means this one request was refused, so other visitors are unaffected
  if (status >= 400 && status < 500 && status !== 408) return new AiUnavailable("rejected", detail, code === "INVALID_ARGUMENT" ? 0 : 10 * MINUTE);
  return new AiUnavailable("unreachable", detail, MINUTE / 2);
}

interface GeminiChunk {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  error?: GoogleError;
}

/** Reads a server-sent event stream: one JSON object per `data:` line. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<GeminiChunk> {
  const reader = body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      buffer += value ?? "\n";
      const lines = buffer.split(/\r?\n/);
      buffer = done ? "" : (lines.pop() ?? "");
      for (const line of lines) if (line.startsWith("data:")) yield JSON.parse(line.slice(5)) as GeminiChunk;
      if (done) return;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

async function* stream({ system, messages, signal }: ReplyRequest): AsyncGenerator<string, ReplyEnding> {
  const model = chosenModel();
  const response = await fetch(`${ENDPOINT}/${model}:streamGenerateContent?alt=sse`, {
    method: "POST",
    // In a header, never the address, so the key can't end up in a log of URLs
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, thinkingConfig: { thinkingLevel: "LOW" } },
    }),
    cache: "no-store",
    signal,
  });
  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as { error?: GoogleError } | null;
    throw toUnavailable(response.status, body?.error);
  }

  let finish = "";
  let usage: GeminiChunk["usageMetadata"];
  for await (const chunk of readEvents(response.body)) {
    if (chunk.error) throw toUnavailable(500, chunk.error);
    if (chunk.promptFeedback?.blockReason) finish = chunk.promptFeedback.blockReason;
    const candidate = chunk.candidates?.[0];
    for (const part of candidate?.content?.parts ?? []) if (part.text && !part.thought) yield part.text;
    if (candidate?.finishReason) finish = candidate.finishReason;
    usage = chunk.usageMetadata ?? usage;
  }
  // Counts only, never the conversation
  console.info(`[workroom] ${model} finish=${finish || "none"} in=${usage?.promptTokenCount ?? 0} out=${usage?.candidatesTokenCount ?? 0} thinking=${usage?.thoughtsTokenCount ?? 0}`);

  if (finish === "STOP") return "complete";
  if (finish === "MAX_TOKENS") return "cut_short";
  if (finish) return "blocked";
  throw new AiUnavailable("unreachable", "stream ended early");
}

export const gemini: AiProvider = {
  name: "Gemini",
  isConfigured: () => Boolean(process.env.GEMINI_API_KEY?.trim()),
  // An unknown country might be one of them. Only local development, which has no country, is let through.
  servesCountry: (country) => (/^[A-Z]{2}$/.test(country) ? !NOT_SERVED.has(country) : process.env.NODE_ENV === "development"),
  stream,
};
