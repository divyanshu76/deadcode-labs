"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { recentHistory, type ChatEvent, type ChatMessage } from "@/lib/workroom/shared";

const STORAGE_KEY = "deadcode-workroom";
const UNREACHABLE = "We couldn't reach the studio's assistant. Check your connection and try again.";

/** Conversations live in this browser tab only and disappear with it. */
function loadMessages(): ChatMessage[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string") : [];
  } catch {
    return [];
  }
}

export type ChatStatus = "idle" | "thinking" | "replying" | "error";

export function useWorkroomChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  const restore = useCallback(() => setMessages((current) => (current.length ? current : loadMessages())), []);

  // Only finished exchanges are kept
  useEffect(() => {
    if (status !== "idle" || !messages.length) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* storage unavailable: the conversation lasts until the page reloads */
    }
  }, [messages, status]);

  useEffect(() => () => request.current?.abort(), []);

  const run = useCallback(async (history: ChatMessage[]) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setMessages(history);
    setError("");
    setStatus("thinking");

    // Text arrives in uneven bursts; reveal it at an even pace, one update per frame.
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;
    let received = "";
    let shown = 0;
    let frame = 0;
    let settle: (() => void) | null = null;
    const paint = () => {
      frame = 0;
      if (controller.signal.aborted) return;
      shown = instant || document.hidden ? received.length : Math.min(received.length, shown + Math.max(2, Math.ceil((received.length - shown) / 9)));
      setMessages([...history, { role: "assistant", content: received.slice(0, shown) }]);
      if (shown < received.length) schedule();
      else settle?.();
    };
    // Frames stop in a hidden tab, so fall back to a timer there
    const schedule = () => {
      frame ||= document.hidden ? window.setTimeout(paint, 50) : requestAnimationFrame(paint);
    };

    const fail = (message: string) => {
      if (controller.signal.aborted) return;
      setMessages(history);
      setError(message);
      setStatus("error");
    };

    try {
      const response = await fetch("/api/workroom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: recentHistory(history) }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => null)) as { message?: string } | null;
        return fail(body?.message ?? UNREACHABLE);
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let end: ChatEvent | null = null;
      while (!end) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line) continue;
          const event = JSON.parse(line) as ChatEvent;
          if (event.type !== "text") end = event;
          else {
            if (!received) setStatus("replying");
            received += event.text;
            schedule();
          }
        }
      }
      if (end?.type === "error") return fail(end.message);
      if (end?.type !== "done" || !received.trim()) return fail(UNREACHABLE);

      if (shown < received.length) await new Promise<void>((resolve) => (settle = resolve));
      if (controller.signal.aborted) return;
      setMessages([...history, { role: "assistant", content: received, ...(end.limited && { prepared: true }) }]);
      setStatus("idle");
    } catch {
      fail(UNREACHABLE);
    }
  }, []);

  const busy = status === "thinking" || status === "replying";

  const send = (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    // After an error the unanswered question is still last: the new one replaces it
    const answered = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    void run([...answered, { role: "user", content }]);
  };

  const retry = () => {
    if (messages.at(-1)?.role === "user") void run(messages);
  };

  const clear = () => {
    request.current?.abort();
    setMessages([]);
    setStatus("idle");
    setError("");
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing was stored */
    }
  };

  /** Stops a reply in progress, keeping the question so it can be asked again. */
  const stop = () => {
    if (!busy) return;
    request.current?.abort();
    setMessages((current) => (current.at(-1)?.role === "assistant" ? current.slice(0, -1) : current));
    setError("Reply stopped.");
    setStatus("error");
  };

  return { messages, status, error, busy, send, retry, clear, stop, restore };
}

export type WorkroomChat = ReturnType<typeof useWorkroomChat>;
