"use client";

import { Container } from "@/components/ui/Container";
import { Section, type Tone } from "@/components/ui/Section";
import { TiltCard } from "@/components/ui/TiltCard";
import { IN_VIEW, REVEAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

const metrics: { label: string; value: string; tone: Tone; offset: string }[] = [
  { label: "Global Deployments", value: "140+", tone: "dusty", offset: "" },
  { label: "Production Commits", value: "10k+", tone: "ivory", offset: "lg:mt-12" },
  { label: "Systems Uptime", value: "99.9%", tone: "plum", offset: "" },
  { label: "Bespoke Projects", value: "50+", tone: "ivory", offset: "lg:mt-12" },
];

export function ResultsSection() {
  return (
    <Section tone="peach" aria-label="Studio results">
      <Container>
        <dl className="grid grid-cols-2 gap-3.5 md:gap-6 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <TiltCard
              key={metric.label}
              maxTilt={5}
              initial={{ opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={IN_VIEW}
              transition={{ ...REVEAL, delay: index * 0.09 }}
              className={cn(`tone-${metric.tone} clay clay-lift flex min-h-[170px] flex-col justify-end p-5 md:min-h-[240px] md:p-7`, metric.offset)}
            >
              <dt className="order-2 mt-2 text-[15px] leading-snug text-ink-soft md:text-base">{metric.label}</dt>
              <dd className="display text-[length:clamp(40px,5vw,68px)]">{metric.value}</dd>
            </TiltCard>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
