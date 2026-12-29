"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Minus, RotateCcw, Square, X } from "lucide-react";
import { ClayIcon } from "@/components/ui/ClayIcon";
import { SUGGESTED_QUESTIONS } from "@/data/studio-knowledge";
import { cn } from "@/lib/utils";
import { MAX_QUESTION_LENGTH } from "@/lib/workroom/shared";
import { MessageText } from "./MessageText";
import type { WorkroomChat } from "./useWorkroomChat";

const PHONE = "(max-width: 639px)";

interface PanelProps {
  chat: WorkroomChat;
  closing: boolean;
  onClose: () => void;
  onMinimise: () => void;
  /** The closing animation has finished. */
  onClosed: () => void;
}

export default function WorkroomPanel({ chat, closing, onClose, onMinimise, onClosed }: PanelProps) {
  const { messages, status, error, busy, send, retry, clear, stop } = chat;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [draft, setDraft] = useState("");

  // Phones get a true modal: it covers the page, so the page behind must be inert.
  // On larger screens the page stays usable beside it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const phone = window.matchMedia(PHONE);
    const present = () => {
      dialog.close();
      if (phone.matches) dialog.showModal();
      else dialog.show();
      document.documentElement.style.overflow = phone.matches ? "hidden" : "";
    };
    present();
    // Focusing the field on a phone would open the keyboard over the welcome message
    if (phone.matches) dialog.focus();
    else inputRef.current?.focus();
    phone.addEventListener("change", present);
    return () => {
      phone.removeEventListener("change", present);
      document.documentElement.style.overflow = "";
      dialog.close();
    };
  }, []);

  // Keep the field above the on-screen keyboard
  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = dialogRef.current;
    if (!viewport || !dialog) return;
    const fit = () => {
      dialog.style.setProperty("--vv-height", `${viewport.height}px`);
      dialog.style.setProperty("--vv-top", `${viewport.offsetTop}px`);
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, []);

  // Following a link from a reply on a phone should show the page it opens
  const pathname = usePathname();
  const openedOn = useRef(pathname);
  useEffect(() => {
    if (pathname === openedOn.current) return;
    openedOn.current = pathname;
    if (window.matchMedia(PHONE).matches) onMinimise();
  }, [pathname, onMinimise]);

  // Follow the reply unless the visitor has scrolled up to read
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log && pinned.current && messages.length) log.scrollTop = log.scrollHeight;
  }, [messages, status]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 132)}px`;
  }, [draft]);

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    pinned.current = true;
    send(text);
    setDraft("");
  };

  const handleClear = () => {
    clear();
    if (!window.matchMedia(PHONE).matches) inputRef.current?.focus();
    else dialogRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(draft);
    }
  };

  const last = messages.at(-1);
  /** True once a finished reply came from live AI rather than our own prepared answers. */
  const fromAi = messages.some((m, i) => m.role === "assistant" && !m.prepared && !(busy && i === messages.length - 1));
  const asked = messages.filter((m) => m.role === "user").map((m) => m.content);
  const followUps = SUGGESTED_QUESTIONS.filter((q) => !asked.includes(q)).slice(0, 2);
  const iconButton = "clay-btn-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:opacity-45";
  const chip = "clay-sm min-h-11 rounded-[18px] px-4 py-2.5 text-left text-[15px] font-medium leading-snug text-ink transition-transform duration-300 motion-safe:hover:-translate-y-0.5";

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="workroom-title"
      data-closing={closing || undefined}
      onAnimationEnd={(e) => closing && e.target === e.currentTarget && onClosed()}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
      className="workroom tone-peach clay flex flex-col overflow-hidden outline-none"
    >
      <header className="tone-dusty flex shrink-0 items-center gap-2 bg-background py-3 pl-4 pr-3 text-ink">
        <ClayIcon name="workroom" size={112} eager className="h-11 w-11 max-[359px]:hidden" />
        <h2 id="workroom-title" className="title flex-1 whitespace-nowrap text-[19px]">The Workroom</h2>
        <button type="button" onClick={handleClear} disabled={!messages.length} aria-label="Clear conversation" title="Clear conversation" className={iconButton}>
          <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <button type="button" onClick={onMinimise} aria-label="Minimise The Workroom" title="Minimise" className={iconButton}>
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close The Workroom" title="Close" className={iconButton}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div
        ref={logRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
        }}
        tabIndex={0}
        role="region"
        aria-label="Conversation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-4 [scrollbar-color:var(--rose)_transparent] [scrollbar-width:thin] text-[16px] leading-[1.55]"
      >
        <div className="space-y-4">
          <p className="text-center text-[15px] text-ink-soft">A little help from the studio.</p>
          <Bubble from="studio">
            <p>Welcome to DeadCode Labs! How can we help bring your next idea to life?</p>
          </Bubble>

          {!messages.length && (
            <ul className="flex flex-col items-start gap-2.5 pt-1" aria-label="Suggested questions">
              {SUGGESTED_QUESTIONS.map((q) => (
                <li key={q}>
                  <button type="button" onClick={() => submit(q)} className={chip}>{q}</button>
                </li>
              ))}
            </ul>
          )}

          {messages.map((m, i) => (
            <Bubble key={i} from={m.role === "user" ? "visitor" : "studio"}>
              {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p> : <MessageText text={m.content} />}
              {m.prepared && <p className="mt-2.5 text-[13px] leading-snug text-ink-soft">Prepared answer from the studio, not AI</p>}
            </Bubble>
          ))}

          {status === "thinking" && (
            <Bubble from="studio">
              <span className="flex h-6 items-center gap-1.5">
                <span className="sr-only">The Workroom is writing a reply</span>
                {[0, 1, 2].map((i) => (
                  <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 0.16}s` }} className="workroom-dot h-2.5 w-2.5 rounded-full bg-rose" />
                ))}
              </span>
            </Bubble>
          )}

          {status === "error" && (
            <div role="alert" className="workroom-message clay-well flex flex-col items-start gap-3 rounded-[22px] p-4">
              <p className="text-ink">{error}</p>
              <button type="button" onClick={retry} className="clay-btn h-11 rounded-full px-5 text-[15px] font-semibold">Try again</button>
            </div>
          )}

          {status === "idle" && last?.role === "assistant" && followUps.length > 0 && (
            <ul className="workroom-message flex flex-col items-start gap-2" aria-label="More questions">
              {followUps.map((q) => (
                <li key={q}>
                  <button type="button" onClick={() => submit(q)} className={chip}>{q}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Announced once per finished reply, rather than word by word */}
      <p className="sr-only" aria-live="polite">{status === "idle" && last?.role === "assistant" ? last.content.replace(/\*\*|\]\([^)]*\)|\[/g, "") : ""}</p>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          submit(draft);
        }}
        className="shrink-0 px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-2"
      >
        <div className="flex items-end gap-2.5">
          <label htmlFor="workroom-input" className="sr-only">Your question</label>
          <textarea
            id="workroom-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your project"
            enterKeyHint="send"
            className="clay-input max-h-[132px] min-h-[52px] flex-1 resize-none rounded-[26px] px-5 py-3.5 text-[16px] leading-6"
          />
          <button
            type={busy ? "button" : "submit"}
            onClick={busy ? stop : undefined}
            disabled={!busy && !draft.trim()}
            aria-label={busy ? "Stop reply" : "Send"}
            className={cn("clay-btn flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full", "disabled:opacity-55")}
          >
            {busy ? <Square className="h-4 w-4 fill-current" aria-hidden="true" /> : <ArrowUp className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        <p className="mt-2 px-2 text-center text-[13px] leading-snug text-ink-soft">
          {fromAi && "AI replies can be wrong. "}Please leave out personal details.{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2">How we handle chats</Link>
        </p>
      </form>
    </dialog>
  );
}

function Bubble({ from, children }: { from: "studio" | "visitor"; children: React.ReactNode }) {
  return (
    <div className={cn("workroom-message flex", from === "visitor" && "justify-end")}>
      <div
        className={cn(
          "clay-sm max-w-[88%] rounded-[22px] px-4 py-3 text-ink [overflow-wrap:anywhere]",
          from === "visitor" ? "tone-plum rounded-br-[8px]" : "tone-ivory rounded-bl-[8px]"
        )}
      >
        <span className="sr-only">{from === "visitor" ? "You: " : "The Workroom: "}</span>
        {children}
      </div>
    </div>
  );
}
