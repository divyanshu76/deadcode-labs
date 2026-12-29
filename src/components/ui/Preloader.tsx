"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { completeIntroTask, finishIntro, introProgress, introSkipped, subscribeIntro, type IntroTask } from "@/lib/intro";

/** Pieces of the workstation and the share of real progress that lands each one. */
const PARTS = [
  { src: "/clay/part-island.webp", at: 0, style: { "--drop": "14%" } },
  { src: "/clay/part-body.webp", at: 0.22, style: { "--drop": "-30%", "--turn": "-4deg" } },
  { src: "/clay/part-keyboard.webp", at: 0.5, style: { "--drop": "-20%", "--turn": "5deg" } },
  { src: "/clay/part-mouse.webp", at: 0.74, style: { "--drop": "-24%", "--turn": "8deg" } },
  // The finished piece, with the shadows its parts cast on each other
  { src: "/clay/workstation.webp", at: 0.96, style: { "--drop": "0%" } },
] as const;

/** Stop waiting this long after the visit began, whatever is still loading. */
const DEADLINE_MS = 3500;
/** The indicator eases towards real progress at most this fast, so each piece is seen to land. */
const TICK_MS = 80;
const MAX_STEP = 0.055;
const HOLD_MS = 420;
const EXIT_MS = 1000;

/**
 * First-visit intro: the workstation assembles as the site actually loads
 * (fonts, page resources, the 3D module and its first rendered frame). It
 * shows once per session and is skipped for reduced motion.
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"loading" | "exit" | "gone">("loading");

  useEffect(() => {
    if (introSkipped()) {
      const frame = requestAnimationFrame(() => setPhase("gone"));
      return () => cancelAnimationFrame(frame);
    }

    // The 3D scene only loads where the hero is on screen.
    const heroOnScreen = Boolean(document.getElementById("home")) && window.scrollY < window.innerHeight / 2;
    const tasks: IntroTask[] = heroOnScreen ? ["fonts", "page", "scene-code", "scene-frame"] : ["fonts", "page"];

    document.fonts.ready.then(() => completeIntroTask("fonts"));
    const onLoad = () => completeIntroTask("page");
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    let actual = introProgress(tasks);
    const unsubscribe = subscribeIntro(() => (actual = introProgress(tasks)));
    const timeout = window.setTimeout(() => tasks.forEach(completeIntroTask), Math.max(0, DEADLINE_MS - performance.now()));

    let value = 0;
    const later: number[] = [];
    const ticker = window.setInterval(() => {
      value = Math.min(actual, value + MAX_STEP);
      setShown(value);
      if (value < 1) return;
      window.clearInterval(ticker);
      later.push(
        window.setTimeout(() => {
          setPhase("exit");
          finishIntro();
        }, HOLD_MS),
        window.setTimeout(() => setPhase("gone"), HOLD_MS + EXIT_MS)
      );
    }, TICK_MS);

    // Hold the page still underneath without touching its scrollbar.
    const root = rootRef.current;
    const hold = (e: Event) => e.preventDefault();
    root?.addEventListener("wheel", hold, { passive: false });
    root?.addEventListener("touchmove", hold, { passive: false });

    return () => {
      window.removeEventListener("load", onLoad);
      unsubscribe();
      window.clearTimeout(timeout);
      window.clearInterval(ticker);
      later.forEach(window.clearTimeout);
      root?.removeEventListener("wheel", hold);
      root?.removeEventListener("touchmove", hold);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div ref={rootRef} className="preloader" data-phase={phase}>
      <div className="preloader-sheet" />
      <div className="preloader-content">
        <div className="preloader-stage" aria-hidden="true">
          {PARTS.map((part) => (
            <Image
              key={part.src}
              src={part.src}
              alt=""
              width={720}
              height={720}
              // On phones, the size the hero picture uses, so it downloads once
              sizes="(min-width: 1024px) 480px, 100vw"
              // Lazy means "only if shown": visitors who skip the intro never download these
              loading="lazy"
              className="preloader-part"
              data-in={shown > part.at}
              style={part.style as CSSProperties}
            />
          ))}
        </div>
        <p className="preloader-brand display text-center text-[clamp(34px,8.5vw,72px)] text-ivory">
          DEADCODE <span className="text-dusty">SPACE</span>
        </p>
        <div
          className="preloader-track"
          role="progressbar"
          aria-label="Loading DEADCODE LABS"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown * 100)}
        >
          <div className="preloader-fill" style={{ transform: `translateX(${(shown - 1) * 100}%)` }} />
        </div>
      </div>
    </div>
  );
}
