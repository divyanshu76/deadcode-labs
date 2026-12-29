import type { ChatMessage } from "@/lib/workroom/shared";

/** Why a live reply could not be given. Safe to log: it never contains what a visitor wrote. */
export type UnavailableReason =
  | "not_configured"
  | "region"
  | "site_limit"
  | "rate_limited"
  | "daily_quota"
  | "rejected" // the key, project or model was refused: needs the owner
  | "blocked" // a safety filter stopped the reply before it began
  | "timeout"
  | "unreachable";

/** Thrown instead of a reply. The visitor then gets an approved answer. */
export class AiUnavailable extends Error {
  readonly reason: UnavailableReason;
  /** The provider's own status or code, for the server log. */
  readonly detail: string;
  /** How long to leave the provider alone. */
  readonly retryAfterMs: number;

  constructor(reason: UnavailableReason, detail = "", retryAfterMs = 0) {
    super(reason);
    this.name = "AiUnavailable";
    this.reason = reason;
    this.detail = detail;
    this.retryAfterMs = retryAfterMs;
  }
}

/** How a reply ended: finished, stopped by a safety filter, or too long. */
export type ReplyEnding = "complete" | "blocked" | "cut_short";

export interface ReplyRequest {
  /** Instructions and approved knowledge. */
  system: string;
  /** Alternating turns, starting and ending with the visitor. Already redacted. */
  messages: ChatMessage[];
  signal: AbortSignal;
}

/**
 * All the Workroom needs from an AI service. To add one, write a file like
 * ./gemini.ts and choose it in ./assistant.ts. Nothing else has to change.
 */
export interface AiProvider {
  name: string;
  isConfigured(): boolean;
  /** Whether the provider's terms let us serve a visitor in this country (ISO code, "" when unknown). */
  servesCountry(country: string): boolean;
  /** Yields text as it arrives. Throws AiUnavailable, or the signal's reason when aborted. */
  stream(request: ReplyRequest): AsyncGenerator<string, ReplyEnding>;
}
