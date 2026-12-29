"use client";

import { motion } from "motion/react";
import { ClayIcon, type ClayIconName } from "@/components/ui/ClayIcon";
import { Container } from "@/components/ui/Container";
import { Reveal, RevealGroup, RevealItem, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { settle } from "@/lib/motion";
import { cn } from "@/lib/utils";

const techCategories: { icon: ClayIconName; tone: Tone; category: string; items: string[] }[] = [
  {
    icon: "creative",
    tone: "ivory",
    category: "Frontend Architecture",
    items: ["Next.js App Router", "React 19", "TypeScript", "Tailwind CSS", "Framer Motion"],
  },
  {
    icon: "software",
    tone: "plum",
    category: "Backend & Systems",
    items: ["Node.js", "Python / FastAPI", "Go", "GraphQL", "RESTful APIs"],
  },
  {
    icon: "cloud",
    tone: "dusty",
    category: "Data & Cloud",
    items: ["Supabase", "PostgreSQL", "Firebase", "AWS Infrastructure", "Vercel Edge"],
  },
  {
    icon: "commerce",
    tone: "ivory",
    category: "Modern Commerce",
    items: ["Shopify Plus", "Hydrogen", "Headless Storefronts", "Stripe", "Medusa.js"],
  },
  {
    icon: "workflow",
    tone: "mauve",
    category: "AI & Automation",
    items: ["OpenAI API", "Google Gemini", "LangChain", "n8n Workflows", "Custom Embeddings"],
  },
];

export function TechnologySection({ from = "ivory", to }: { from?: Tone; to?: Tone }) {
  return (
    <Section id="foundation" tone="peach" from={from} to={to}>
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="label">09 — Technical Standards</span>
            </Reveal>
            <h2 className="display mt-6 text-[length:clamp(40px,6.2vw,92px)]">
              <Words text="The foundation." />
            </h2>
          </div>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-ink-soft">
              We engineer with the exact scalable stack trusted by the world&apos;s leading product teams. Zero bloated site builders, zero unmaintainable themes.
            </p>
          </Reveal>
        </div>

        <RevealGroup className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-16 md:gap-6 lg:grid-cols-6">
          {techCategories.map((group, index) => (
            <RevealItem
              key={group.category}
              className={cn("group h-full", index < 2 ? "lg:col-span-3" : "lg:col-span-2", index === 4 && "sm:col-span-2 lg:col-span-2")}
            >
              <div className={`tone-${group.tone} clay clay-lift flex h-full flex-col p-6 motion-safe:hover:-translate-y-1 md:p-8`}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="title text-[23px] md:text-[26px]">{group.category}</h3>
                  <motion.div variants={settle()} className="-my-3 -mr-2 w-[92px] shrink-0">
                    <ClayIcon
                      name={group.icon}
                      size={130}
                      className="h-auto w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-[-4deg]"
                    />
                  </motion.div>
                </div>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="clay-well rounded-full px-4 py-2 text-[15px]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </Section>
  );
}
