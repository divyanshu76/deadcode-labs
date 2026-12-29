"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { ClayIcon } from "@/components/ui/ClayIcon";
import { cn } from "@/lib/utils";
import { useWorkroomChat } from "./useWorkroomChat";

// Nothing but the button ships with the page; the panel arrives on first use.
const loadPanel = () => import("./WorkroomPanel");
const WorkroomPanel = dynamic(loadPanel, { ssr: false });

type View = "closed" | "open" | "closing" | "minimising" | "minimised";

export function Workroom() {
  const [view, setView] = useState<View>("closed");
  const [loading, setLoading] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const chat = useWorkroomChat();

  const open = async () => {
    setLoading(true);
    chat.restore();
    try {
      await loadPanel();
      setView("open");
    } catch {
      // The chunk couldn't load, usually because a new version was released: a full page load fixes that
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/start-a-project");
    } finally {
      setLoading(false);
    }
  };

  const leave = useCallback((next: "closing" | "minimising") => setView((v) => (v === "open" ? next : v)), []);
  const minimise = useCallback(() => leave("minimising"), [leave]);
  const close = useCallback(() => leave("closing"), [leave]);

  // The button exists again once the panel has gone
  useEffect(() => {
    if (!returnFocus.current || !launcher.current) return;
    returnFocus.current = false;
    launcher.current.focus({ preventScroll: true });
  }, [view]);

  // On phones the button waits until the hero's own buttons have moved up out of its corner
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 140);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showLauncher = view === "closed" || view === "minimised";
  const minimised = view === "minimised";

  return (
    <>
      {!showLauncher && (
        <WorkroomPanel
          chat={chat}
          closing={view !== "open"}
          onClose={close}
          onMinimise={minimise}
          onClosed={() => {
            returnFocus.current = true;
            setView(view === "minimising" ? "minimised" : "closed");
          }}
        />
      )}
      {showLauncher && (
        <button
          ref={launcher}
          type="button"
          onClick={open}
          onPointerEnter={loadPanel}
          onFocus={loadPanel}
          aria-haspopup="dialog"
          aria-label={minimised ? "Continue your conversation in The Workroom" : "Open The Workroom, help from the studio"}
          style={{ bottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }}
          className={cn(
            "tone-dusty clay-btn-soft group fixed right-4 z-50 flex h-16 items-center rounded-full transition-opacity duration-300 md:right-6",
            !scrolled && !minimised && "max-md:pointer-events-none max-md:invisible max-md:opacity-0",
            minimised ? "gap-2 pl-2 pr-5" : "w-16 justify-center"
          )}
        >
          <ClayIcon
            name="workroom"
            size={112}
            eager
            className="h-[52px] w-[52px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:rotate-[-6deg] motion-safe:group-hover:scale-110"
          />
          {minimised && <span className="text-[15px] font-semibold">{chat.busy ? "Writing" : "Continue"}</span>}
          {loading && <Loader2 className="absolute h-7 w-7 animate-spin text-ink" aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
