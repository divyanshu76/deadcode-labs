"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ClayIcon, type ClayIconName } from "@/components/ui/ClayIcon";
import { Container } from "@/components/ui/Container";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

const timeline: { title: string; description: string; icon: ClayIconName }[] = [
  { title: "Brief", description: "Understand goals, target audience, and commercial requirements.", icon: "brief" },
  { title: "Strategy", description: "Define technical structure, UX direction, and delivery milestones.", icon: "strategy" },
  { title: "Design", description: "Craft a bespoke, high-contrast editorial interface system.", icon: "creative" },
  { title: "Build", description: "Engineer scalable frontend and backend systems with zero bloat.", icon: "software" },
  { title: "Refine", description: "Rigorous performance, responsive, and cross-browser QA audits.", icon: "security" },
  { title: "Launch", description: "Production deployment, edge CDN caching, and continuous stewardship.", icon: "launch" },
];

/**
 * The method as a channel pressed into the page that fills as you read. Each
 * stage lifts out of the clay once the fill reaches it.
 */
export function ProcessSection({ from = "dusty", to }: { from?: Tone; to?: Tone }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 62%", "end 62%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  const [reached, setReached] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setReached(Math.floor(progress * timeline.length - 0.15));
  });

  return (
    <Section id="process" tone="plum" from={from} to={to}>
      <Container className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-36">
            <Reveal>
              <span className="label">07 — Methodology</span>
            </Reveal>
            <h2 className="display mt-6 text-[length:clamp(40px,5.4vw,80px)]">
              <Words text={"The execution\nflow."} />
            </h2>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft">
                We follow an engineering-first sprint methodology ensuring predictable velocity, zero communication friction, and exceptional delivery standards.
              </p>
            </Reveal>
          </div>
        </div>

        <ol ref={listRef} className="relative flex flex-col gap-5 md:gap-6 lg:col-span-7">
          <li aria-hidden="true" className="clay-well absolute bottom-10 left-[5px] top-10 w-3 overflow-hidden rounded-full p-[3px] md:left-[9px]">
            <motion.span
              style={{ scaleY: reducedMotion ? 1 : fill }}
              className="block h-full w-full origin-top rounded-full bg-linear-to-b from-ivory to-dusty"
            />
          </li>
          {timeline.map((item, index) => {
            const active = reducedMotion || index <= reached;
            return (
              <li key={item.title} className="relative pl-9 md:pl-14">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full transition-colors duration-500 md:left-1",
                    active
                      ? "bg-peach shadow-[inset_1px_1px_2px_#fff,inset_-2px_-3px_4px_rgba(168,122,124,0.6),2px_4px_7px_rgba(43,32,41,0.5)]"
                      : "bg-[#5E434D] shadow-[inset_1px_1px_2px_rgba(239,207,193,0.35),2px_4px_7px_rgba(43,32,41,0.4)]"
                  )}
                />
                <Reveal y={40}>
                  <div
                    className={cn(
                      "group flex items-center gap-4 rounded-card p-4 transition-[box-shadow,background-color,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:gap-6 md:p-6",
                      active ? "tone-dusty clay motion-safe:-translate-y-0.5" : "clay-well"
                    )}
                  >
                    <ClayIcon
                      name={item.icon}
                      size={130}
                      className={cn(
                        "h-[72px] w-[72px] shrink-0 transition-[scale,opacity,rotate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:rotate-[-5deg] md:h-[104px] md:w-[104px]",
                        active ? "scale-100" : "scale-[0.9] opacity-90"
                      )}
                    />
                    <div className="min-w-0">
                      <h3 className="title text-[22px] md:text-[27px]">
                        <span className="mr-2.5 text-ink-muted">{index + 1}</span>
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft md:text-[17px]">{item.description}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
