"use client";

import { Fragment, type ComponentProps } from "react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO, IN_VIEW, REVEAL, rise } from "@/lib/motion";
import { cn } from "@/lib/utils";

type DivProps = ComponentProps<typeof motion.div>;

/** Fades and rises into place the first time it scrolls into view. */
export function Reveal({ delay = 0, y = 32, ...props }: DivProps & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ ...REVEAL, delay }}
      {...props}
    />
  );
}

/** Reveals its `RevealItem` children one after another. */
export function RevealGroup({ stagger = 0.09, ...props }: DivProps & { stagger?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger } } }}
      {...props}
    />
  );
}

export function RevealItem(props: DivProps) {
  return <motion.div variants={rise} {...props} />;
}

interface WordsProps {
  /** Wrap words in *asterisks* to tint them; use \n for a line break. */
  text: string;
  className?: string;
  delay?: number;
}

/** Splits copy into lines of words, noting which sit between asterisks. */
function parseWords(text: string) {
  let accent = false;
  return text.split("\n").map((line) =>
    line.split(" ").map((raw) => {
      if (raw.startsWith("*")) accent = true;
      const word = { text: raw.replaceAll("*", ""), accent };
      if (raw.endsWith("*")) accent = false;
      return word;
    })
  );
}

/**
 * Headline text whose words rise out of their own line, one by one. The words
 * stay real, space-separated text, so they read normally to assistive tech.
 */
export function Words({ text, className, delay = 0 }: WordsProps) {
  const lines = parseWords(text);
  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
      className={cn("block", className)}
    >
      {lines.map((words, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {words.map((word, w) => (
            <Fragment key={w}>
              {/* Padding keeps descenders inside the mask */}
              <span className="inline-block overflow-hidden pb-[0.16em] -mb-[0.16em] align-top">
                <motion.span
                  variants={{
                    hidden: { y: "110%" },
                    visible: { y: "0%", transition: { duration: 1, ease: EASE_OUT_EXPO } },
                  }}
                  className={cn("inline-block", word.accent && "text-accent")}
                >
                  {word.text}
                </motion.span>
              </span>
              {w < words.length - 1 && " "}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </motion.span>
  );
}
