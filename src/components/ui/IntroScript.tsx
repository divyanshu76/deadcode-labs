"use client";

import { INTRO_SCRIPT } from "@/lib/intro-script";

/**
 * Runs while the HTML is parsed. React never executes scripts it renders on
 * the client, so there the tag is marked inert (see Next's "preventing flash
 * before hydration" guide).
 */
export function IntroScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }}
    />
  );
}
