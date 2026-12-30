import type { NextConfig } from "next";

/** Sent with every response. HTTPS (HSTS) is already enforced by the host. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Old addresses that search engines and link previews may still hold: the first logo and share card, and a project since replaced
  redirects: async () => [
    { source: "/icon.svg", destination: "/favicon.svg", permanent: true },
    { source: "/opengraph-image", destination: "/share-card.jpg", permanent: true },
    { source: "/twitter-image", destination: "/share-card.jpg", permanent: true },
    { source: "/work/finflow", destination: "/work", permanent: true },
  ],
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
