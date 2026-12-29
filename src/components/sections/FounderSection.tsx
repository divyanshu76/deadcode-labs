"use client";

import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Reveal, RevealGroup, RevealItem, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { FOUNDER } from "@/lib/seo";
import { cn } from "@/lib/utils";

const divyanshuTechGroups = [
  {
    category: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion"],
  },
  {
    category: "Backend",
    items: ["Node.js", "Python", "FastAPI", "REST APIs"],
  },
  {
    category: "Database & Cloud",
    items: ["PostgreSQL", "MongoDB", "MySQL", "Supabase", "Firebase"],
  },
  {
    category: "Product / Commerce",
    items: ["Shopify", "Liquid", "UI/UX"],
  },
];

const alokCapabilities = [
  "Client Relations",
  "Project Management",
  "Requirements Gathering",
  "Client Communication",
  "Project Coordination",
  "Delivery Coordination",
  "Client Success",
  "Business Operations",
  "Documentation & Workflow",
];

const STUDIO_FOCUS = ["Full-Stack Engineering", "Digital Products", "AI & Automation", "E-Commerce"];

function Chip({ children }: { children: ReactNode }) {
  return <li className="clay-sm rounded-full px-3.5 py-1.5 text-sm font-medium">{children}</li>;
}

interface ProfileProps {
  id?: string;
  tone: Tone;
  heading: ReactNode;
  role: string;
  experience: string;
  years: string;
  bio: string;
  links?: ReactNode;
  children: ReactNode;
}

function Profile({ id, tone, heading, role, experience, years, bio, links, children }: ProfileProps) {
  return (
    <div id={id} data-anchor className={cn(`tone-${tone} clay clay-lift flex h-full flex-col rounded-[34px] p-6 sm:p-8 md:p-10`)}>
      <div className="flex items-start justify-between gap-5">
        <div>
          {heading}
          <p className="mt-2 text-base font-medium text-accent">{role}</p>
          <p className="mt-1 text-[15px] text-ink-soft">{experience}</p>
        </div>
        <p className="clay-well flex h-[84px] w-[84px] shrink-0 flex-col items-center justify-center rounded-full md:h-[104px] md:w-[104px]" aria-hidden="true">
          <span className="display text-[30px] md:text-[38px]">{years}</span>
          <span className="text-[12.5px] text-ink-soft">years</span>
        </p>
      </div>
      <p className="mt-6 text-[17px] leading-relaxed text-ink-soft">{bio}</p>
      {links}
      <div className="mt-8 border-t border-line pt-7">{children}</div>
    </div>
  );
}

/** On the standalone /about page the section heading is the page's h1. */
export function FounderSection({ headingLevel = "h2", from = "plum" }: { headingLevel?: "h1" | "h2"; from?: Tone }) {
  const Heading = headingLevel;
  const SubHeading = headingLevel === "h1" ? "h2" : "h3";
  const NameHeading = headingLevel === "h1" ? "h3" : "h4";
  const linkClass =
    "group inline-flex items-center gap-1 py-1 text-[15px] font-semibold underline decoration-ink/30 underline-offset-[5px] hover:decoration-ink";

  return (
    <Section id="about" tone="ivory" from={from}>
      <Container>
        <Reveal>
          <span className="label">08 — About DEADCODE LABS</span>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-14">
          <Heading className="display text-[length:clamp(44px,7vw,104px)] lg:col-span-7">
            {headingLevel === "h1" && <span className="sr-only">About DEADCODE LABS and founder Divyanshu Verma: </span>}
            <Words text={"Engineering\n*meets* aesthetics."} />
          </Heading>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-ink-soft md:text-[19px]">
              DEADCODE LABS is a digital product studio focused on engineering high-performance web applications, scalable systems, e-commerce experiences, AI-enabled products and automation-driven solutions.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {STUDIO_FOCUS.map((tag) => (
                <Chip key={tag}>{tag}</Chip>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-20 md:mt-28">
          <SubHeading className="title text-[28px] md:text-[36px]">Founding Team</SubHeading>
        </Reveal>

        <RevealGroup stagger={0.14} className="mt-7 grid grid-cols-1 items-stretch gap-6 md:mt-9 lg:grid-cols-12 lg:gap-8">
          <RevealItem className="lg:col-span-7">
            <Profile
              id="founder"
              tone="dusty"
              heading={<NameHeading className="display text-[length:clamp(30px,3.6vw,50px)]">Divyanshu Verma</NameHeading>}
              role="Founder · Full Stack Developer"
              experience="6+ Years Experience"
              years="6+"
              bio="Founder of DEADCODE LABS. Full-stack developer focused on building high-performance web applications, digital products and scalable systems. Combines product thinking, engineering discipline and interface craftsmanship to turn complex ideas into polished digital experiences."
              links={
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
                  {[
                    { label: "GitHub", href: FOUNDER.github },
                    { label: "LinkedIn", href: FOUNDER.linkedin },
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label={`Divyanshu Verma on ${link.label} (opens in a new tab)`}
                      className={linkClass}
                    >
                      {link.label}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              }
            >
              <p className="text-base font-semibold">Full-Stack Capabilities</p>
              <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {divyanshuTechGroups.map((group) => (
                  <div key={group.category}>
                    <dt className="text-sm text-ink-muted">{group.category}</dt>
                    <dd className="mt-2.5">
                      <ul className="flex flex-wrap gap-2">
                        {group.items.map((item) => (
                          <Chip key={item}>{item}</Chip>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </Profile>
          </RevealItem>

          <RevealItem className="lg:col-span-5">
            <Profile
              tone="peach"
              heading={<NameHeading className="display text-[length:clamp(30px,3.6vw,50px)]">Alok Verma</NameHeading>}
              role="Founding Client Success Lead"
              experience="Project Operations · 3 Years Experience"
              years="3"
              bio="Focused on client success, project coordination and clear communication. Works closely with clients to understand requirements, align expectations and keep projects moving smoothly from planning through delivery."
            >
              <p className="text-base font-semibold">Operational Capabilities</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {alokCapabilities.map((capability) => (
                  <Chip key={capability}>{capability}</Chip>
                ))}
              </ul>
            </Profile>
          </RevealItem>
        </RevealGroup>

        <Reveal className="mt-12 flex flex-col gap-3.5 sm:flex-row sm:justify-center">
          <Button size="lg" asChild>
            <a href="/start-a-project">
              Start a Conversation
              <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="https://www.divyanshu.space/" target="_blank" rel="noopener noreferrer">
              View Portfolio
              <ArrowUpRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
