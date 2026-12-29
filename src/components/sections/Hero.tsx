"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { HeroVisual } from "@/components/three/HeroVisual";
import { useIntroFinished } from "@/lib/intro";
import { EASE_OUT_EXPO } from "@/lib/motion";

const STATUS = [
  { label: "Performance", value: "Excellent" },
  { label: "Experience", value: "Optimized" },
  { label: "Automation", value: "Connected" },
];

const HEADLINE = ["DIGITAL", "IDEAS,", "ENGINEERED."] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const started = useIntroFinished();

  // 0 while the hero fills the viewport, 1 once it has scrolled out.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);

  const reveal = (step: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: started ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.15 + step },
  });

  return (
    <section
      ref={sectionRef}
      id="home"
      className="tone-dusty relative overflow-hidden bg-[radial-gradient(70%_60%_at_74%_38%,#F1D3C6_0%,transparent_70%),linear-gradient(168deg,#E9C6BA_0%,#D9B0A5_55%,#D3A79E_100%)] lg:flex lg:min-h-[max(100svh,700px)] lg:flex-col"
    >
      <Container className="relative flex flex-1 flex-col pb-14 pt-24 md:pt-32 lg:justify-center lg:pb-28">
        <motion.div style={{ y: copyY }} className="relative z-10 lg:w-[56%]">
          <motion.p {...reveal(0)} className="label">
            Digital Product &amp; Systems Studio
          </motion.p>

          <h1
            aria-label="Digital ideas, engineered."
            className="display mt-4 text-[length:clamp(36px,13.4vw,108px)] !leading-[0.95] text-ink lg:mt-7 lg:text-[length:clamp(66px,7.3vw,122px)]"
          >
            {HEADLINE.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.05em]" aria-hidden="true">
                <motion.span
                  className="block"
                  initial={{ y: "108%" }}
                  animate={{ y: started ? "0%" : "108%" }}
                  transition={{ duration: 1.15, ease: EASE_OUT_EXPO, delay: 0.1 + i * 0.1 }}
                >
                  {line}
                </motion.span>
                {/* Block lines render no gap; this keeps the words separated in the DOM text. */}
                {i < HEADLINE.length - 1 && " "}
              </span>
            ))}
          </h1>
        </motion.div>

        {/* One stage for every width: beside the copy on desktop, between headline and copy below that */}
        <div className="relative -mx-6 -mb-2 -mt-3 h-[min(76vw,36svh,460px)] md:-mx-8 md:h-[480px] lg:absolute lg:inset-y-0 lg:right-0 lg:m-0 lg:flex lg:h-auto lg:w-[54%] lg:items-center lg:justify-center xl:-right-6">
          <HeroVisual
            scrollProgress={scrollYProgress}
            started={started}
            className="h-full w-full lg:aspect-square lg:h-auto lg:w-full"
          />
        </div>

        <motion.div style={{ y: copyY }} className="relative z-10 lg:w-[46%]">
          <motion.p {...reveal(0.35)} className="max-w-[30rem] text-[17px] leading-[1.55] text-ink-soft md:text-lg lg:mt-7">
            DEADCODE LABS designs and builds premium digital products, websites, <span className="whitespace-nowrap">e-commerce</span> experiences and intelligent systems for ambitious businesses.
          </motion.p>
          <motion.div {...reveal(0.45)} className="mt-6 flex flex-col gap-3 sm:flex-row md:mt-8 md:gap-3.5">
            <Button size="lg" asChild>
              <Link href="/#start-project">
                Start a Project
                <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/work">Explore Our Work</Link>
            </Button>
          </motion.div>

          <motion.dl {...reveal(0.55)} className="mt-10 grid grid-cols-3 gap-2 rounded-[22px] clay-well p-2 sm:inline-grid sm:gap-2.5">
            {STATUS.map((item) => (
              <div key={item.label} className="clay-sm rounded-[15px] px-3 py-2.5 sm:px-5">
                <dt className="text-[11.5px] text-ink-soft sm:text-[13px]">{item.label}</dt>
                <dd className="text-[13px] font-semibold text-ink sm:text-[15px]">{item.value}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.a
          {...reveal(0.8)}
          href="#work"
          aria-label="Scroll to selected work"
          className="clay-sm absolute bottom-8 left-1/2 -ml-5 hidden h-14 w-10 justify-center rounded-full pt-3 text-ink lg:flex"
        >
          <ArrowDown className="h-4 w-4 motion-safe:animate-[cue_2.4s_ease-in-out_infinite]" aria-hidden="true" />
        </motion.a>
      </Container>
    </section>
  );
}
