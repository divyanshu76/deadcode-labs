import type { Transition, Variants } from "motion/react";

/**
 * Shared motion vocabulary: one easing for entrances, one critically damped
 * spring for anything that follows the pointer. Nothing bounces.
 */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT_QUART: [number, number, number, number] = [0.76, 0, 0.24, 1];

export const REVEAL: Transition = { duration: 0.9, ease: EASE_OUT_EXPO };

/** Rise into place. Used by `Reveal` and by children of `RevealGroup`. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: REVEAL },
};

/** `rise` for a card with its own delay; variants reach the pieces inside it. */
export const cardRise = (delay = 0): Variants => ({
  hidden: { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0, transition: { ...REVEAL, delay } },
});

/** A clay piece set down on its card, just after the card arrives. */
export const settle = (delay = 0): Variants => ({
  hidden: { opacity: 0, y: 30, scale: 0.8, rotate: -10 },
  visible: { opacity: 1, y: 0, scale: 1, rotate: 0, transition: { duration: 1.15, ease: EASE_OUT_EXPO, delay: delay + 0.14 } },
});

/** Start revealing a little before the element is fully in view, once. */
export const IN_VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;
