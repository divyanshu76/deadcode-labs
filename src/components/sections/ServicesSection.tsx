"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { TiltCard } from "@/components/ui/TiltCard";
import { cardRise, IN_VIEW, settle } from "@/lib/motion";
import { cn } from "@/lib/utils";

const services: { image: string; tone: Tone; id: string; title: string; description: string; tags: string[] }[] = [
  {
    image: "web",
    tone: "plum",
    id: "web-experiences",
    title: "Web Experiences",
    description: "High-performance brand flagship websites and interactive digital environments built to convert.",
    tags: ["Next.js", "Framer Motion", "Tailwind"],
  },
  {
    image: "commerce",
    tone: "ivory",
    id: "e-commerce",
    title: "E-Commerce Systems",
    description: "Bespoke headless Shopify and high-volume commerce architectures optimized for checkout speed.",
    tags: ["Shopify Plus", "Headless", "Stripe"],
  },
  {
    image: "applications",
    tone: "dusty",
    id: "web-applications",
    title: "Web Applications",
    description: "Scalable dashboards, authenticated client portals, and internal enterprise software tooling.",
    tags: ["React", "Supabase", "Node.js"],
  },
  {
    image: "ai",
    tone: "mauve",
    id: "ai-products",
    title: "AI Product Design",
    description: "Custom intelligent assistants, context-aware LLM agents, and automated data pipelines.",
    tags: ["OpenAI", "Gemini", "LangChain"],
  },
  {
    image: "automation",
    tone: "ivory",
    id: "workflow-automation",
    title: "Workflow Automation",
    description: "End-to-end automation connecting CRMs, databases, and operational APIs to save team hours.",
    tags: ["n8n", "Webhooks", "Zapier"],
  },
  {
    image: "saas",
    tone: "dusty",
    id: "saas-digital-products",
    title: "SaaS & Systems",
    description: "Complete MVP architecture from UX design tokens down to production cloud infrastructure.",
    tags: ["TypeScript", "PostgreSQL", "AWS"],
  },
];

/** On the standalone /services page the section heading is the page's h1. */
export function ServicesSection({ headingLevel = "h2", from = "mauve" }: { headingLevel?: "h1" | "h2"; from?: Tone }) {
  const Heading = headingLevel;
  const CardHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <Section id="services" tone="peach" from={from}>
      <Container>
        <Reveal>
          <span className="label">04 — Capabilities & Expertise</span>
        </Reveal>
        <Heading className="display mb-12 mt-6 text-[length:clamp(40px,6.2vw,92px)] md:mb-16">
          {headingLevel === "h1" && <span className="sr-only">DEADCODE LABS services and capabilities: </span>}
          <Words text={"Everything digital.\n*Engineered* properly."} />
        </Heading>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-6">
          {services.map((service, index) => {
            const featured = index === 0;
            return (
              <TiltCard
                key={service.id}
                id={service.id}
                data-anchor
                maxTilt={featured ? 2.5 : 4}
                initial="hidden"
                whileInView="visible"
                viewport={IN_VIEW}
                variants={cardRise((index % 3) * 0.08)}
                className={cn(
                  `tone-${service.tone} clay clay-lift flex flex-col p-2.5 md:p-3.5`,
                  featured ? "rounded-[30px] sm:col-span-2 md:rounded-[40px] lg:col-span-4 lg:row-span-2" : "rounded-[30px] lg:col-span-2"
                )}
              >
                {/* The frame has the picture's own shape, so nothing is cropped */}
                <motion.div
                  variants={settle((index % 3) * 0.08)}
                  className={cn("relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-well", featured ? "rounded-[21px] md:rounded-[28px]" : "rounded-[21px] md:rounded-[18px]")}
                >
                  <Image
                    src={`/services/${service.image}.webp`}
                    alt=""
                    fill
                    loading={featured && headingLevel === "h1" ? "eager" : "lazy"}
                    sizes={featured ? "(max-width: 1024px) 100vw, 62vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 31vw"}
                    className="object-cover"
                    draggable={false}
                  />
                  <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_3px_5px_12px_rgba(60,47,58,0.34)]" aria-hidden="true" />
                </motion.div>
                <div className={cn("flex flex-1 flex-col", featured ? "justify-center px-3.5 pb-5 pt-7 sm:px-5 md:pb-6" : "px-3 pb-4 pt-5")}>
                  <CardHeading className={cn(featured ? "display text-[length:clamp(34px,4.6vw,64px)]" : "title pr-12 text-[23px] md:text-[25px]")}>
                    <Link href={`/services#${service.id}`} className="rounded-lg after:absolute after:inset-0 after:rounded-[inherit]">
                      {service.title}
                    </Link>
                  </CardHeading>
                  <p className={cn("mt-3 leading-relaxed text-ink-soft", featured ? "max-w-lg text-[17px] md:text-lg" : "text-base")}>
                    {service.description}
                  </p>
                  <ul className={cn("flex flex-wrap gap-2", featured ? "mt-7" : "mt-auto pt-5")}>
                    {service.tags.map((tag) => (
                      <li key={tag} className="clay-well rounded-full px-3.5 py-1.5 text-[13.5px] text-ink">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="clay-sm absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:rotate-45 md:right-6 md:top-6" aria-hidden="true">
                  <ArrowUpRight className="h-[18px] w-[18px]" />
                </span>
              </TiltCard>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
