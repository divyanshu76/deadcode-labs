/**
 * Approved business facts: contact details, prices and policies.
 *
 * Change a fact here and it changes on the pricing cards, project forms, refund
 * page, emails and in THE WORKROOM. Then run `npm run knowledge:sql` to refresh
 * the copy in Supabase (see docs/WORKROOM.md). Only owner-approved facts belong
 * in this file; anything undecided stays in PENDING_TERMS.
 */

export const STUDIO_EMAIL = "contact@deadcode.space";

/** General studio line, for calls and everyday messages. */
export const MAIN_WHATSAPP = { label: "+91 9151741310", url: "https://wa.me/919151741310" };

/** WhatsApp only, for custom quotations. */
const QUOTE_MESSAGE = "Hello DeadCode Labs, I would like to discuss my project and request a custom quotation. Please guide me through the next steps.";
export const QUOTE_WHATSAPP = {
  label: "+91 9453824472",
  /** Bare link, as written in chat replies. */
  url: "https://wa.me/919453824472",
  /** Opens the chat with the message already written. */
  href: `https://wa.me/919453824472?text=${encodeURIComponent(QUOTE_MESSAGE)}`,
  message: QUOTE_MESSAGE,
};

// ─── Prices in India ──────────────────────────────────────────────────────────

export interface IndiaPlan {
  id: "starter" | "business" | "advanced" | "enterprise";
  name: string;
  /** What the amount means: a starting price or a typical range. */
  priceLabel: "Starting from" | "Indicative range";
  price: string;
  summary: string;
  /** Kinds of project the plan suits. Not a list of guaranteed inclusions. */
  suitedTo: string[];
  highlighted?: boolean;
  /** Always quoted individually, on WhatsApp. */
  quoted?: boolean;
  cta: string;
}

export const INDIA_PLANS: IndiaPlan[] = [
  {
    id: "starter",
    name: "Starter Website",
    priceLabel: "Starting from",
    price: "₹15,000",
    summary: "Simple websites, landing pages and basic business websites.",
    suitedTo: ["Simple business websites", "Landing pages", "Personal websites", "Small service businesses", "Basic informational websites"],
    cta: "Inquire for Launch",
  },
  {
    id: "business",
    name: "Professional Business Website",
    priceLabel: "Starting from",
    price: "₹30,000–₹35,000",
    summary: "Multi-page business websites with custom design and business functionality.",
    suitedTo: ["Professional business websites", "Multiple pages", "Business enquiry forms", "Custom UI/UX", "Advanced content sections", "Business integrations"],
    highlighted: true,
    cta: "Discuss Growth Scope",
  },
  {
    id: "advanced",
    name: "Advanced Website / Web Application",
    priceLabel: "Indicative range",
    price: "₹50,000–₹80,000",
    summary: "Advanced functionality, dashboards, databases and custom application development.",
    suitedTo: ["Complex web applications", "Advanced functionality", "Custom dashboards", "Database integrations", "Authentication", "Frontend and backend development"],
    cta: "Discuss Your Application",
  },
  {
    id: "enterprise",
    name: "Enterprise / Custom Software",
    priceLabel: "Starting from",
    price: "₹1,00,000+",
    summary: "Complex SaaS products, custom platforms, advanced AI integrations and enterprise solutions.",
    suitedTo: ["Large custom platforms", "Complex SaaS applications", "Advanced business systems", "Complex and AI integrations", "Custom software architecture"],
    quoted: true,
    cta: "Get a quotation on WhatsApp",
  },
];

export const PRICE_FACTORS = "number of pages, design complexity, features, backend, integrations, authentication, content and maintenance";
export const PRICING_NOTE = `Prices are in Indian rupees, for projects in India. They are starting prices and indicative ranges, not fixed quotations. Your quotation depends on the ${PRICE_FACTORS} your project needs.`;

/** Budget choices on the project forms, stepped to match the plans above. */
export const BUDGET_OPTIONS = ["₹15,000 – ₹30,000", "₹30,000 – ₹50,000", "₹50,000 – ₹80,000", "₹80,000 – ₹1,00,000", "₹1,00,000+", "Outside India: request a quotation", "Not sure yet"] as const;

// ─── Refunds ──────────────────────────────────────────────────────────────────

export const REFUND_POLICY = {
  path: "/refund-policy",
  short: "All payments are non-refundable, subject to applicable law.",
  statement:
    "DEADCODE LABS follows a strict no-refund policy. All payments are non-refundable, including advance payments and payments made during or after project development.",
  covers: [
    "Project cancellations",
    "A change of mind",
    "Dissatisfaction after the agreed scope has been approved",
    "Work that has already started",
    "Partially completed projects",
    "Completed projects",
    "Advance payments",
    "Milestone payments",
    "Any other ordinary cancellation or refund request",
  ],
  beforePaying: "Please review the project scope and agreed terms carefully before making a payment.",
  law: "This policy remains subject to applicable legal requirements.",
} as const;

// ─── Not decided yet ──────────────────────────────────────────────────────────

/** Terms the owner has not approved. Visitors are told each one needs confirmation. */
export const PENDING_TERMS = [
  "advance payment percentage",
  "payment milestones",
  "accepted payment methods",
  "GST and other taxes",
  "delivery timelines",
  "number of revisions",
  "maintenance and support charges",
  "domain and hosting charges",
  "third-party service charges",
  "payment methods and currencies for international projects",
];

/** Existing MSME / Udyam registration shown on the site (see UdyamTrustSection). */
export const UDYAM_REGISTRATION = "UDYAM-UP-57-0055432";
