"use client";

import { Fragment, type ReactNode } from "react";
import { ClayIcon, type ClayIconName } from "@/components/ui/ClayIcon";
import { Container } from "@/components/ui/Container";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { TiltCard } from "@/components/ui/TiltCard";
import { IN_VIEW, REVEAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PIPELINE = ["Call", "Plan", "Build", "Deploy", "Launch"];
const STAGES = ["Idea.", "Architecture.", "Production."];
const SYSTEMS: ClayIconName[] = ["web", "cloud", "software"];

function Card({ tone, className, delay = 0, children }: { tone: Tone; className?: string; delay?: number; children: ReactNode }) {
  return (
    <TiltCard
      maxTilt={2.5}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ ...REVEAL, delay }}
      className={cn(`tone-${tone} clay clay-lift flex flex-col p-6 md:p-8`, className)}
    >
      {children}
    </TiltCard>
  );
}

const headingClass = "title text-[24px] md:text-[28px]";
const copyClass = "mt-3 text-base leading-relaxed text-ink-soft md:text-[17px]";

export function WhyUsSection({ from = "peach" }: { from?: Tone }) {
  return (
    <Section tone="dusty" from={from} aria-labelledby="why-heading">
      <Container>
        <Reveal>
          <span className="label">10 — Studio Philosophy</span>
        </Reveal>
        <h2 id="why-heading" className="display mt-6 text-[length:clamp(40px,6.2vw,92px)]">
          <Words text="Why DEADCODE LABS." />
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
          <Card tone="mauve" className="md:col-span-2 md:flex-row md:items-center md:gap-8 lg:col-span-8">
            <ClayIcon name="ai" size={320} className="-ml-2 h-auto w-[170px] shrink-0 md:w-[230px]" />
            <div className="mt-5 md:mt-0">
              <h3 className={headingClass}>AI &amp; Automation</h3>
              <p className={copyClass}>
                We build AI agents and intelligent workflows that automate repetitive operations, connect your systems, and create measurable leverage for your business.
              </p>
            </div>
          </Card>

          <Card tone="peach" delay={0.08} className="md:col-span-2 lg:col-span-4 lg:row-span-2">
            <h3 className={headingClass}>From Idea to Production</h3>
            <p className={copyClass}>
              Bring us the idea. We shape the architecture, build the product, deploy it, and stay involved through launch and iteration.
            </p>
            {/* Slabs that fan apart as the card is approached */}
            <div className="relative mt-8 flex flex-1 flex-col">
              {STAGES.map((stage, i) => (
                <p
                  key={stage}
                  className={cn(
                    "clay min-h-[92px] flex-1 rounded-[24px] px-6 pb-9 pt-5 text-[21px] font-semibold transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    ["tone-plum motion-safe:group-hover:-translate-y-3", "tone-dusty -mt-5 motion-safe:group-hover:-translate-y-1.5", "tone-ivory -mt-5 !pb-5"][i]
                  )}
                >
                  {stage}
                  {i === STAGES.length - 1 && (
                    <span className="mt-1 block text-[15px] font-medium text-accent">
                      Ready to execute
                      <span className="motion-safe:animate-[caret_1.2s_steps(1)_infinite]" aria-hidden="true">
                        _
                      </span>
                    </span>
                  )}
                </p>
              ))}
            </div>
          </Card>

          <Card tone="ivory" className="lg:col-span-4">
            <h3 className={headingClass}>Built by Experienced Engineers</h3>
            <p className={copyClass}>
              Work directly with experienced engineers across frontend, backend, AI, automation, and product engineering from kickoff to launch.
            </p>
            <div className="mt-auto flex pt-7" aria-hidden="true">
              {(["plum", "dusty", "mauve"] as const).map((tone, i) => (
                <span
                  key={tone}
                  className={cn(
                    `tone-${tone} clay-sm flex h-14 w-14 items-center justify-center rounded-full text-base font-semibold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`,
                    i > 0 && "-ml-2.5",
                    ["motion-safe:group-hover:-translate-y-1", "motion-safe:group-hover:translate-x-2.5", "motion-safe:group-hover:translate-x-5 motion-safe:group-hover:-translate-y-1"][i]
                  )}
                >
                  {["DV", "AI", "UX"][i]}
                </span>
              ))}
            </div>
          </Card>

          <Card tone="plum" delay={0.08} className="lg:col-span-4">
            <h3 className={headingClass}>No Handoffs</h3>
            <p className={copyClass}>
              One focused team from strategy through deployment. No unnecessary handoffs, no rotating teams, and no communication gaps.
            </p>
            <ol className="clay-well mt-auto flex translate-y-0 items-center justify-between rounded-full px-4 py-3 text-[13px] font-medium max-md:mt-7 md:mt-7 xl:text-sm">
              {PIPELINE.map((step, i) => (
                <Fragment key={step}>
                  {i > 0 && <li aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-dusty" />}
                  <li>{step}</li>
                </Fragment>
              ))}
            </ol>
          </Card>

          <Card tone="ivory" className="md:col-span-2 md:flex-row md:items-center md:justify-between md:gap-10 lg:col-span-12 lg:p-10">
            <div className="max-w-xl">
              <h3 className={headingClass}>Deep Engineering</h3>
              <p className={copyClass}>
                Web, e-commerce, AI, automation, SaaS, APIs, and complex digital systems — engineered as one cohesive product.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between md:mt-0 md:justify-end">
              {SYSTEMS.map((name, i) => (
                <ClayIcon
                  key={name}
                  name={name}
                  size={220}
                  className={cn(
                    "h-auto w-[31%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:w-[clamp(110px,13vw,190px)]",
                    ["motion-safe:group-hover:-translate-y-2", "motion-safe:group-hover:translate-y-1.5", "motion-safe:group-hover:-translate-y-2"][i]
                  )}
                />
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
