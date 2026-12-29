/** Shared by the browser and the server: limits, message shape and stream format. */
export const MAX_QUESTION_LENGTH = 1000;
export const MAX_HISTORY = 16;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  /** Approved copy from the studio rather than a live AI reply. */
  prepared?: boolean;
}

/**
 * One JSON object per line. `text` appends to the reply; exactly one other event
 * ends it. `limited` marks a reply that came from approved copy, not live AI.
 */
export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "done"; limited?: boolean }
  | { type: "error"; message: string };

/** The latest turns that fit the limit, always starting with a visitor message. */
export function recentHistory(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-(MAX_HISTORY - 1));
  return recent[0]?.role === "assistant" ? recent.slice(1) : recent;
}
