/**
 * Brand palette for JavaScript contexts (Motion colour tweens, Three.js
 * materials, generated images) where CSS custom properties can't be read.
 * Keep in sync with the primitives in `src/app/globals.css`.
 */
export const PALETTE = {
  mauve: "#3C2F3A",
  plum: "#6E4E58",
  rose: "#A87A7C",
  dusty: "#D3A79E",
  peach: "#EFCFC1",
  ivory: "#FBF0E9",
} as const;

export type PaletteColor = keyof typeof PALETTE;
