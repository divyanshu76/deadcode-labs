"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ClayIcon, type ClayIconName } from "@/components/ui/ClayIcon";
import { Container } from "@/components/ui/Container";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Parallax } from "@/components/ui/Parallax";

// Social links — sourced from Footer to keep a single source of truth
const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/divyanshuverma09/",
  },
  {
    label: "GitHub",
    href: "https://github.com/divyanshu76",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/truly_divyanshu/",
  },
] as const;

function scrollToEstimator() {
  // Prefer the #start-a-project alias, fall back to #start-project
  const target =
    document.getElementById("start-a-project") ??
    document.getElementById("start-project");
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/** Pieces of the icon set drifting at different depths around the invitation. */
const FLOATERS: { name: ClayIconName; size: number; distance: number; className: string }[] = [
  { name: "launch", size: 230, distance: 70, className: "left-[3%] top-[9%] w-[23%] max-w-[210px] md:left-[5%] md:top-[14%]" },
  { name: "creative", size: 210, distance: 120, className: "right-[4%] top-[5%] w-[21%] max-w-[190px] md:right-[6%] md:top-[12%]" },
  { name: "workflow", size: 190, distance: 100, className: "bottom-[12%] left-[7%] hidden w-[15%] max-w-[170px] lg:block" },
  { name: "commerce", size: 190, distance: 55, className: "bottom-[11%] right-[7%] hidden w-[14%] max-w-[165px] lg:block" },
];

export function FinalCTASection() {
  return (
    <Section tone="ivory" from="dusty" aria-labelledby="final-cta-heading">
      <Container>
        <Reveal
          y={60}
          className="tone-mauve clay overflow-hidden rounded-[36px] px-6 pb-12 pt-36 text-center sm:pt-40 md:rounded-[56px] md:py-28"
        >
          {FLOATERS.map((item) => (
            <Parallax key={item.name} distance={item.distance} className={`absolute ${item.className}`}>
              <ClayIcon name={item.name} size={item.size} className="h-auto w-full" />
            </Parallax>
          ))}

          <div className="relative flex flex-col items-center">
            <p className="label">11 — Ready When You Are</p>
            <h2 id="final-cta-heading" className="display mt-6 text-[length:clamp(46px,8.4vw,124px)] !leading-[0.95]">
              <Words text={"Let’s build\nsomething."} />
            </h2>
            <p className="mt-7 max-w-md text-[17px] leading-relaxed text-ink-soft md:text-lg">
              Have a project in mind? Tell us what you&apos;re building and let&apos;s turn it into something useful.
            </p>
            <Button id="final-cta-start-project" type="button" size="lg" onClick={scrollToEstimator} className="mt-9">
              Start a Project
              <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Button>

            <p className="mt-12 text-[15px] text-ink-muted">Prefer a direct conversation?</p>
            <a
              href="mailto:contact@deadcode.space"
              aria-label="Send email to contact@deadcode.space"
              className="title mt-1 py-1.5 text-[length:clamp(20px,2.6vw,30px)] underline decoration-ink/30 underline-offset-8 transition-colors hover:decoration-ink"
            >
              contact@deadcode.space
            </a>
            <ul className="mt-8 flex flex-wrap justify-center gap-2.5" aria-label="Social links">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clay-btn-soft inline-flex h-11 items-center rounded-full px-5 text-[15px] font-medium"
                  >
                    {link.label}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
