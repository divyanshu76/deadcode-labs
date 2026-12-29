"use client";

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useInView, useReducedMotion, type MotionValue } from "motion/react";
import { completeIntroTask } from "@/lib/intro";
import { cn } from "@/lib/utils";

// Three.js and R3F live in their own chunk and never run on the server.
const HeroScene = dynamic(
  () =>
    import("./HeroScene").then((module) => {
      completeIntroTask("scene-code");
      return module;
    }),
  { ssr: false, loading: () => null }
);

interface DeviceCaps {
  webgl: boolean;
  finePointer: boolean;
  lowPower: boolean;
}

let cachedCaps: DeviceCaps | null = null;

function detectCaps(): DeviceCaps {
  if (cachedCaps) return cachedCaps;
  let webgl = false;
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = Boolean(context);
    // Free the probe straight away: browsers cap live contexts.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lowPower =
    !finePointer ||
    window.innerWidth < 768 ||
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4;
  cachedCaps = { webgl, finePointer, lowPower };
  return cachedCaps;
}

const noopSubscribe = () => () => {};

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

class SceneErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface HeroVisualProps {
  scrollProgress: MotionValue<number>;
  started: boolean;
  className?: string;
}

/**
 * The miniature workstation. A pre-rendered poster shows first (and stays, if
 * WebGL is missing or fails); the live scene fades in over it in the same pose.
 */
export function HeroVisual({ scrollProgress, started, className }: HeroVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);
  const caps = useSyncExternalStore(noopSubscribe, detectCaps, () => null);
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true
  );
  const reducedMotion = useReducedMotion() ?? false;
  const hasEnteredView = useInView(containerRef, { once: true, margin: "200px" });
  const inView = useInView(containerRef, { margin: "50px" });

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleReady = useCallback(() => {
    setReady(true);
    completeIntroTask("scene-frame");
  }, []);
  const handleFailure = useCallback(() => setFailed(true), []);

  // Nothing more to wait for when the scene can't run: the poster is the hero.
  const unavailable = failed || caps?.webgl === false;
  useEffect(() => {
    if (!unavailable) return;
    completeIntroTask("scene-code");
    completeIntroTask("scene-frame");
  }, [unavailable]);

  const showScene = Boolean(caps?.webgl) && !failed && hasEnteredView;
  const sceneVisible = showScene && ready;

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => (hoverRef.current = true)}
      onPointerLeave={() => (hoverRef.current = false)}
      className={cn(
        // The ground shadow dissolves before the canvas edge
        "relative [mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent),linear-gradient(to_bottom,black_80%,transparent_98%)] [mask-composite:intersect]",
        className
      )}
      aria-hidden="true"
    >
      <Image
        src="/clay/workstation.webp"
        alt=""
        fill
        sizes="(min-width: 1024px) 55vw, 100vw"
        loading="eager"
        fetchPriority="high"
        className={cn("object-contain transition-opacity duration-700 ease-out", sceneVisible && "opacity-0")}
      />
      {showScene && caps && (
        <SceneErrorBoundary onError={handleFailure}>
          <div className={cn("absolute inset-0 transition-opacity duration-700 ease-out", sceneVisible ? "opacity-100" : "opacity-0")}>
            <HeroScene
              scrollProgress={scrollProgress}
              active={inView && pageVisible}
              started={started}
              reducedMotion={reducedMotion}
              interactive={caps.finePointer}
              hoverRef={hoverRef}
              quality={caps.lowPower ? "low" : "high"}
              onReady={handleReady}
              onContextLost={handleFailure}
            />
          </div>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
