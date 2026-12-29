import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { BackToTop } from "@/components/ui/BackToTop";
import { Preloader } from "@/components/ui/Preloader";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { Workroom } from "@/components/workroom/Workroom";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { IntroScript } from "@/components/ui/IntroScript";
import { FOUNDER, SHARE_IMAGE, SITE_URL, jsonLdString, siteGraph } from "@/lib/seo";

// One variable family, self-hosted at build time; its width axis sets headlines apart from text.
// Headlines
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
// Everything you read
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
// Small technical labels: loaded on demand so it never competes with the headline
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DEADCODE LABS — Digital Products, Web Development & AI Systems",
    template: "%s | DEADCODE LABS",
  },
  description: "A premium digital product studio engineering bespoke web development, e-commerce storefronts, AI systems, and automation for ambitious businesses.",
  keywords: [
    "Digital Product Studio",
    "Web Development",
    "Full-Stack Development",
    "E-commerce",
    "AI Products",
    "Workflow Automation",
    "Custom Web Applications",
    "UI/UX"
  ],
  authors: [{ name: FOUNDER.name, url: FOUNDER.url }],
  creator: "DEADCODE LABS",
  // Made by scripts/brand/icons.mjs. Browsers that can't use the SVG take the .ico or a PNG.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title: "DEADCODE LABS — Digital Products, Web Development & AI Systems",
    description: "A premium digital product studio engineering bespoke web development, e-commerce storefronts, AI systems, and automation for ambitious businesses.",
    url: "https://deadcode.space",
    siteName: "DEADCODE LABS",
    locale: "en_US",
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "DEADCODE LABS — Digital Products, Web Development & AI Systems",
    description: "A premium digital product studio engineering bespoke web development, e-commerce storefronts, AI systems, and automation for ambitious businesses.",
    images: [SHARE_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      // The intro script below may set data-intro before React hydrates.
      suppressHydrationWarning
    >
      <body className="relative flex min-h-full flex-col">
        <IntroScript />
        <noscript>
          <style>{`.preloader{display:none}[style*="opacity:0"],[style*="translateY("]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(siteGraph) }}
        />
        <MotionProvider>
          <CustomCursor />
          <Preloader />
          <Navbar />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <Footer />
          <FloatingWhatsApp />
          <BackToTop />
          <Workroom />
          <CookieConsent />
        </MotionProvider>
      </body>
    </html>
  );
}
