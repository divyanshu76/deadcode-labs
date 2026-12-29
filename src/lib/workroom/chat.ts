import { z } from "zod";
import { MAX_HISTORY, MAX_QUESTION_LENGTH } from "@/lib/workroom/shared";

/** Server side of the chat. What the browser also needs is in ./shared, so it never downloads zod. */
export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_QUESTION_LENGTH) }),
        z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(6000) }),
      ])
    )
    .min(1)
    .max(MAX_HISTORY)
    // Visitor and studio take turns, starting and ending with the visitor
    .refine((m) => m.length % 2 === 1 && m.every((x, i) => x.role === (i % 2 ? "assistant" : "user"))),
});
