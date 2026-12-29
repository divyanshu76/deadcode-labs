import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CookieSettingsTrigger } from "@/components/ui/CookieSettingsTrigger";
import { REFUND_POLICY } from "@/data/business";
import { FOUNDER } from "@/lib/seo";

const NAV = [
  { label: "Home", href: "/#home" },
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/#services" },
  { label: "Process", href: "/#process" },
  { label: "About", href: "/#about" },
  { label: "Founder", href: "/about#founder" },
  { label: "Start a Project", href: "/#start-project" },
];

const CAPABILITIES = [
  { label: "Web Experiences", href: "/services#web-experiences" },
  { label: "E-Commerce Systems", href: "/services#e-commerce" },
  { label: "AI Product Design", href: "/services#ai-products" },
  { label: "SaaS & Systems", href: "/services#saas-digital-products" },
];

const NETWORK = [
  { label: "LinkedIn", href: FOUNDER.linkedin, ariaLabel: "Founder Divyanshu Verma on LinkedIn" },
  { label: "Instagram", href: "https://www.instagram.com/truly_divyanshu/", ariaLabel: "Founder Divyanshu Verma on Instagram" },
  { label: "GitHub", href: FOUNDER.github, ariaLabel: "Founder Divyanshu Verma on GitHub" },
  { label: "Founder Portfolio ↗", href: "https://www.divyanshu.space/", ariaLabel: "Founder Portfolio: Divyanshu Verma" },
];

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Service Terms", href: "/service-terms" },
  { label: "Refund Policy", href: REFUND_POLICY.path },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Intellectual Property", href: "/intellectual-property" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Security", href: "/security" },
];

const linkClass = "w-fit py-0.5 text-[15px] text-ink-soft transition-colors hover:text-ink hover:underline underline-offset-4";
const headingClass = "mb-1.5 text-[15px] font-semibold text-ink";

/** The closing chapter: a warm clay plinth carrying navigation, contact and the wordmark. */
export function Footer() {
  return (
    <footer className="tone-dusty relative overflow-hidden rounded-t-[36px] bg-[linear-gradient(175deg,#DDB6AB,#CB9C93)] pt-16 shadow-[inset_0_3px_4px_rgba(255,240,233,0.7)] md:rounded-t-[64px] md:pt-24">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12 md:gap-10">
          <div className="col-span-2 md:col-span-12 lg:col-span-5">
            <span className="label">12 — Studio Signature</span>
            <p className="display mt-5 max-w-md text-[length:clamp(34px,4vw,54px)]">Digital ideas, engineered.</p>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-ink-soft">
              Boutique digital product studio crafting high-end software, platforms, and experiences.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="mailto:contact@deadcode.space" className="clay-btn-soft inline-flex h-12 items-center rounded-full px-5 text-[15px] font-semibold">
                contact@deadcode.space
              </a>
              <a href="tel:+919151741310" className="clay-btn-soft inline-flex h-12 items-center rounded-full px-5 text-[15px] font-semibold">
                +91 9151741310
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-2 md:col-span-4 lg:col-span-2">
            <h2 className={headingClass}>Navigate</h2>
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-2 md:col-span-4 lg:col-span-3">
            <h2 className={headingClass}>Capabilities</h2>
            {CAPABILITIES.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="col-span-2 flex flex-col gap-2 md:col-span-4 lg:col-span-2">
            <h2 className={headingClass}>Studio Network</h2>
            {NETWORK.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${l.ariaLabel} (opens in a new tab)`} className={linkClass}>
                {l.label}
              </a>
            ))}
          </div>
        </div>

        <div className="clay-well mt-14 rounded-[26px] p-5 md:mt-20 md:p-7">
          <div className="flex flex-wrap gap-x-6 gap-y-0.5 text-[14px] text-ink">
            {LEGAL.map((l) => (
              <Link key={l.href} href={l.href} className="py-1.5 underline-offset-4 hover:underline">
                {l.label}
              </Link>
            ))}
            <CookieSettingsTrigger />
          </div>
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 text-[14px] text-ink md:flex-row md:items-center md:justify-between">
            <p>© 2023 DEADCODE LABS. All rights reserved.</p>
            <p>
              MSME · Udyam Registration <span className="whitespace-nowrap font-semibold">UDYAM-UP-57-0055432</span>
            </p>
          </div>
        </div>
      </Container>

      {/* Wordmark pressed into the clay */}
      <p
        aria-hidden="true"
        className="display pointer-events-none mt-8 translate-y-[14%] select-none whitespace-nowrap text-center text-[length:clamp(36px,10.9vw,230px)] !leading-[0.85] text-[#BD8D85] [text-shadow:0_2px_2px_rgba(255,240,233,0.55),0_-2px_3px_rgba(84,58,68,0.35)] md:mt-10"
      >
        DEADCODE LABS
      </p>
    </footer>
  );
}
