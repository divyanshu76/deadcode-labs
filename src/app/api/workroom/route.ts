/**
 * THE WORKROOM: POST /api/workroom
 *
 * Validates the conversation, applies limits, then streams the reply as one
 * JSON event per line (see ChatEvent). Live replies come from the AI service
 * chosen in lib/workroom/ai/assistant. While that is switched off or can't answer,
 * our own engine (lib/workroom/offline) replies, marked as such. Conversations are never stored or logged.
 */
import { getClientCountry, getClientIp } from "@/lib/rate-limit";
import { askAssistant } from "@/lib/workroom/ai/assistant";
import { AiUnavailable } from "@/lib/workroom/ai/types";
import { chatRequestSchema } from "@/lib/workroom/chat";
import { getStudioKnowledge } from "@/lib/workroom/knowledge";
import { admitQuestion } from "@/lib/workroom/limits";
import { offlineAnswer } from "@/lib/workroom/offline";
import type { ChatEvent } from "@/lib/workroom/shared";

export const maxDuration = 60;

const MAX_BODY_BYTES = 80_000;

const VISITOR_LIMIT_MESSAGE = "You've asked quite a few questions in a short time. Please try again a little later, or email contact@deadcode.space.";
const ENDINGS: Record<"complete" | "blocked" | "cut_short", ChatEvent> = {
  complete: { type: "done" },
  blocked: { type: "error", message: "I can't help with that one. I'm happy to talk about the studio, our services or your project." },
  cut_short: { type: "error", message: "That reply was cut short. Could you ask about one part at a time?" },
};

const reject = (status: number, message: string) => Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });

/** Browsers always send Origin on a cross-site POST; refuse those. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return reject(403, "This request isn't allowed.");

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return reject(413, "That message is too long.");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reject(400, "That message couldn't be read.");
  }
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) return reject(422, "That message couldn't be read. Please keep it under 1,000 characters.");
  const { messages } = parsed.data;

  const [admission, knowledge] = await Promise.all([admitQuestion(getClientIp(request)), getStudioKnowledge()]);
  if (admission === "visitor_limit") return reject(429, VISITOR_LIMIT_MESSAGE);

  const abort = new AbortController();
  const encoder = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      let started = false;
      try {
        if (admission === "daily_limit") throw new AiUnavailable("site_limit", "per day");
        const reply = askAssistant({ knowledge, messages, country: getClientCountry(request), signal: abort.signal });
        for (;;) {
          const { value, done } = await reply.next();
          if (done) {
            send(ENDINGS[value]);
            break;
          }
          started = true;
          send({ type: "text", text: value });
        }
      } catch (error) {
        if (abort.signal.aborted) return;
        // Our own reason and the provider's code only: anything more could echo what the visitor wrote
        if (error instanceof AiUnavailable) {
          if (error.reason !== "not_configured") console.warn("[workroom] No live reply:", error.reason, error.detail);
        } else console.error("[workroom] Unexpected failure:", error instanceof Error ? error.name : "unknown");
        if (started) {
          send({ type: "error", message: "The connection dropped before I finished. Please try again." });
        } else {
          send({ type: "text", text: offlineAnswer(messages[messages.length - 1].content, knowledge) });
          send({ type: "done", limited: true });
        }
      }
      controller.close();
    },
    // The visitor closed the chat: don't spend quota on a reply nobody will read.
    cancel: () => abort.abort(),
  });

  return new Response(body$, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" },
  });
}
