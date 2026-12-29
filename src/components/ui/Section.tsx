import type { ComponentProps, CSSProperties } from "react";
import { PALETTE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

export type Tone = "ivory" | "peach" | "dusty" | "plum" | "mauve";

interface SectionProps extends ComponentProps<"section"> {
  tone: Tone;
  /** Tone of whatever sits above; the background eases out of it. */
  from?: Tone;
  /** Tone below, when that neighbour can't blend by itself (the footer). */
  to?: Tone;
}

/** Full-width chapter with its own tone and a soft transition from the previous one. */
export function Section({ tone, from = tone, to, className, style, ...props }: SectionProps) {
  const blends = from !== tone;
  return (
    <section
      {...props}
      style={{ "--from": PALETTE[from], ...(to && { "--to": PALETTE[to] }), ...style } as CSSProperties}
      className={cn(
        `tone-${tone} relative`,
        to ? "section-tone-out pb-[calc(var(--blend)+2rem)]" : "section-tone pb-20 md:pb-28",
        blends ? "scroll-mt-[-5vw] pt-[calc(var(--blend)+2.5rem)]" : "pt-20 md:pt-28",
        className
      )}
    />
  );
}
