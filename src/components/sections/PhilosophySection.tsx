"use client";

import { Container } from "@/components/ui/Container";
import { Reveal, RevealGroup, RevealItem, Words } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

const DISCIPLINES = ["Web", "E-Commerce", "Web Apps", "AI Products", "Automation", "SaaS"];

/** A pause after the hero: the studio's own description, set large. */
export function PhilosophySection() {
  return (
    <Section tone="ivory" from="dusty" aria-labelledby="philosophy-heading" className="!pb-12 md:!pb-16">
      <Container>
        <Reveal>
          <span className="label">02 — The Studio</span>
        </Reveal>
        <h2 id="philosophy-heading" className="display mt-7 max-w-[19ch] text-[length:clamp(34px,5.6vw,84px)] !leading-[1.04]">
          <Words text="A boutique digital product studio crafting *high-end software,* platforms, and experiences." />
        </h2>
        <RevealGroup role="list" aria-label="Disciplines" stagger={0.06} className="mt-12 flex flex-wrap gap-2.5 md:mt-16 md:gap-3">
          {DISCIPLINES.map((d) => (
            <RevealItem key={d} role="listitem" className="tone-peach clay-sm rounded-full px-5 py-2.5 text-[15px] font-medium">
              {d}
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </Section>
  );
}
