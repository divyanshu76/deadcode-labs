import type { MetadataRoute } from "next";
import { PALETTE } from "@/lib/design-tokens";
import { SITE_NAME } from "@/lib/seo";

/** Names and icons for home-screen shortcuts. `browser` keeps the site a normal website, not an installable app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "DEADCODE",
    start_url: "/",
    display: "browser",
    background_color: PALETTE.peach,
    theme_color: PALETTE.peach,
    icons: [
      { src: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
