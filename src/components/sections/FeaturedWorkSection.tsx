"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Reveal, RevealGroup, RevealItem, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { TiltCard } from "@/components/ui/TiltCard";
import { projects } from "@/data/projects";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, IN_VIEW } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Project = (typeof projects)[number];

const FRAME_TONES: Tone[] = ["dusty", "ivory", "plum", "peach"];

const FRAME: Variants = {
  hidden: { opacity: 0, y: 70 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE_OUT_EXPO } },
};

/** The picture opens upwards inside its frame, like a shutter. */
const unveil = (still: boolean): Variants => ({
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  visible: { clipPath: "inset(0% 0% 0% 0%)", transition: still ? { duration: 0 } : { duration: 1.3, ease: EASE_IN_OUT_QUART, delay: 0.1 } },
});

/** One case study: the whole picture in a clay frame of the same shape, beside its story. */
function ProjectRow({ project, index, eager }: { project: Project; index: number; eager: boolean }) {
  const reducedMotion = useReducedMotion();
  const reversed = index % 2 === 1;

  return (
    <article className="project-card grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <TiltCard
        maxTilt={3}
        initial="hidden"
        whileInView="visible"
        viewport={IN_VIEW}
        variants={FRAME}
        className={cn(
          `tone-${FRAME_TONES[index % FRAME_TONES.length]} clay clay-lift rounded-[30px] p-2.5 md:rounded-[42px] md:p-4 lg:col-span-7`,
          reversed && "lg:order-2"
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[21px] bg-well md:rounded-[28px]">
          {project.image ? (
            <motion.div variants={eager ? undefined : unveil(reducedMotion ?? false)} className="absolute inset-0">
              <Image
                src={project.image}
                alt={`The ${project.title} website on a desktop browser and a phone`}
                fill
                loading={eager ? "eager" : "lazy"}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="display text-3xl text-ink-muted">{project.title}</span>
            </div>
          )}
          {/* The recess casts a shadow over the screen's edge */}
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_4px_6px_14px_rgba(60,47,58,0.4)]" aria-hidden="true" />
        </div>
      </TiltCard>

      <RevealGroup className={cn("lg:col-span-5", reversed && "lg:order-1")}>
        <RevealItem className="text-[15px] text-ink-muted">{project.category}</RevealItem>
        <h3 className="display mt-3 text-[length:clamp(36px,4.4vw,64px)]">
          <Words text={project.title} />
        </h3>
        <RevealItem>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-soft">{project.shortDescription}</p>
        </RevealItem>
        <RevealItem>
          <ul aria-label="Stack" className="mt-6 flex flex-wrap gap-2">
            {project.technology.slice(0, 3).map((tech) => (
              <li key={tech} className="clay-well rounded-full px-4 py-1.5 text-sm text-ink-soft">
                {tech}
              </li>
            ))}
          </ul>
        </RevealItem>
        <RevealItem className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button asChild>
            <Link href={`/work/${project.slug}`}>
              View Case Study
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              <span className="sr-only">: {project.title}</span>
            </Link>
          </Button>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 py-2 text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              View Live Site
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </RevealItem>
      </RevealGroup>
    </article>
  );
}

export function FeaturedWorkSection({ from = "peach", to, fullPage = false }: { from?: Tone; to?: Tone; /** The section is the /work page itself: load its first picture straight away and drop the link to /work. */ fullPage?: boolean }) {
  return (
    <Section id="work" tone="mauve" from={from} to={to}>
      <Container>
        <div className="mb-14 flex flex-col items-start justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <div>
            <Reveal>
              <span className="label">03 — Portfolio Archive</span>
            </Reveal>
            <h2 className="display mt-6 text-[length:clamp(46px,7.4vw,112px)]">
              <Words text="Selected *work.*" />
            </h2>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft">
                Real commercial products, platforms, and digital systems built with architectural rigor.
              </p>
            </Reveal>
          </div>
          {!fullPage && (
            <Reveal delay={0.2}>
              <Button variant="outline" asChild>
                <Link href="/work">
                  View All Projects
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </Reveal>
          )}
        </div>

        <div className="flex flex-col gap-20 md:gap-28">
          {projects.slice(0, 4).map((project, index) => (
            <ProjectRow key={project.slug} project={project} index={index} eager={fullPage && index === 0} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
