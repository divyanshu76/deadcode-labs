import { INDIA_PLANS, MAIN_WHATSAPP, PENDING_TERMS, PRICE_FACTORS, QUOTE_WHATSAPP, REFUND_POLICY, STUDIO_EMAIL, UDYAM_REGISTRATION, type IndiaPlan } from "./business";
import { publishedInternationalPlans } from "./international-pricing";

/**
 * What THE WORKROOM is allowed to say. Every line restates something approved by
 * the owner or already published, or says plainly that it needs confirmation.
 *
 * Prices, contacts and the refund policy come from business.ts, so change them
 * there. This copy fills the `studio_knowledge` and `studio_pricing` tables and
 * answers for them while they are unreachable (see docs/WORKROOM.md).
 */

export const KNOWLEDGE_CATEGORIES = ["company", "service", "delivery", "payment", "policy", "project", "faq"] as const;
export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];

export interface KnowledgeEntry {
  category: KnowledgeCategory;
  title: string;
  body: string;
}

export interface PriceEntry {
  market: "india" | "international";
  currency: string;
  plan: string;
  /** Worded as visitors should hear it, such as "Starting from ₹15,000". Null means no approved price. */
  price: string | null;
  details: string;
}

export interface StudioKnowledge {
  entries: KnowledgeEntry[];
  prices: PriceEntry[];
}

const plan = (id: IndiaPlan["id"]) => {
  const { name, priceLabel, price } = INDIA_PLANS.find((p) => p.id === id)!;
  return `- **${name}**: ${priceLabel === "Starting from" ? "from" : "typically"} ${price}`;
};
const QUOTE_LINK = `[Get a quotation on WhatsApp](${QUOTE_WHATSAPP.url})`;
const NOT_FIXED = `These are starting prices and indicative ranges, not fixed quotations. The final figure depends on the ${PRICE_FACTORS} you need.`;
const INTERNATIONAL_ANSWER = publishedInternationalPlans.length
  ? `For projects outside India, our starting prices are:\n\n${publishedInternationalPlans.map((p) => `- **${p.name}**: from $${p.startingPrice}`).join("\n")}\n\nThese are not fixed quotations. For an accurate one, message our studio on WhatsApp.`
  : "Our international prices are awaiting confirmation, and our rupee prices are only for projects in India, so we'll prepare a quotation for you.";
const PENDING = `${PENDING_TERMS.slice(0, -1).join(", ")}, and ${PENDING_TERMS.at(-1)}`;

const entry = (category: KnowledgeCategory, title: string, body: string): KnowledgeEntry => ({ category, title, body });

export const BUNDLED_KNOWLEDGE: StudioKnowledge = {
  prices: [
    ...INDIA_PLANS.map((plan): PriceEntry => ({
      market: "india",
      currency: "INR",
      plan: plan.name,
      price: `${plan.priceLabel} ${plan.price}`,
      details: `${plan.summary} Suited to: ${plan.suitedTo.join(", ")}.`,
    })),
    ...(publishedInternationalPlans.length
      ? publishedInternationalPlans.map((plan): PriceEntry => ({ market: "international", currency: "USD", plan: plan.name, price: `Starting from $${plan.startingPrice}`, details: "A starting price for projects outside India, not a fixed quotation." }))
      : [{ market: "international", currency: "USD", plan: "Projects outside India", price: null, details: "The international price list is awaiting confirmation. Every project is quoted individually on WhatsApp." } satisfies PriceEntry]),
  ],
  entries: [
    entry("company", "About DEADCODE LABS", "An online digital product studio based in Mirzapur, Uttar Pradesh, India, founded by Divyanshu Verma. It designs and builds websites, web applications, e-commerce, SaaS, AI features and workflow automation. The studio is remote: there is no customer-facing office."),
    entry("company", "Team", "Divyanshu Verma is the Founder and Full Stack Developer. Alok Verma is the Founding Client Success Lead."),
    entry("company", "Contact", `Email ${STUDIO_EMAIL}. General line and WhatsApp: ${MAIN_WHATSAPP.label} (${MAIN_WHATSAPP.url}). Custom quotations, on WhatsApp only: ${QUOTE_WHATSAPP.label} (${QUOTE_WHATSAPP.url}). Project brief form: /start-a-project. Contact page: /contact.`),
    entry("company", "Registration", `Registered MSME in India. Udyam Registration ${UDYAM_REGISTRATION}.`),

    entry("service", "Web Experiences", "High-performance brand flagship websites and interactive digital experiences. Typical tools: Next.js, Framer Motion, Tailwind."),
    entry("service", "E-Commerce Systems", "Online stores, including headless Shopify, optimised for checkout speed. Typical tools: Shopify, headless storefronts, Stripe."),
    entry("service", "Web Applications", "Dashboards, client portals with sign-in, and internal business software. Typical tools: React, Supabase, Node.js."),
    entry("service", "AI Product Design", "Custom assistants, LLM agents that use a business's own context, and automated data pipelines."),
    entry("service", "Workflow Automation", "End-to-end automation connecting CRMs, databases and operational APIs. Typical tools: n8n, webhooks, Zapier."),
    entry("service", "SaaS & Systems", "MVP architecture from UX design through to production cloud infrastructure. Typical tools: TypeScript, PostgreSQL, AWS."),

    entry("delivery", "How a project runs", "Six stages: Brief (goals, audience, commercial requirements), Strategy (technical structure, UX direction, milestones), Design, Build, Refine (performance, responsive and cross-browser checks) and Launch (production deployment)."),
    entry("delivery", "Timelines", "No standard delivery times are published. The schedule depends on the scope and is confirmed in the written proposal."),
    entry("delivery", "What affects a timeline", "Change requests outside the agreed scope need a separate agreement and may add cost and time. Late feedback, approvals or assets from the client can extend the schedule."),

    entry("payment", "Payment structure", "Work is billed in milestones. The percentages and dates are set in the project's own agreement, not published. Applicable taxes are added as required by law."),
    entry("payment", "Not confirmed yet", `These are not published and need the studio's confirmation for each project: ${PENDING}.`),
    entry("payment", "Refund and cancellation policy", `${REFUND_POLICY.statement} No refund is given for: ${REFUND_POLICY.covers.join("; ")}. ${REFUND_POLICY.beforePaying} ${REFUND_POLICY.law} Full policy: ${REFUND_POLICY.path}`),

    entry("policy", "Ownership", "After full and final payment the client receives the agreed rights to the final deliverables. The studio keeps its pre-existing tools and reusable components, and may show finished work in its portfolio unless an NDA restricts it."),
    entry("policy", "Maintenance and support", "Post-launch support and ongoing maintenance are not included by default. They are available when written into the project agreement or as a separate maintenance contract. Charges need confirmation."),
    entry("policy", "Quotes are not contracts", "Prices on the website are starting prices and indicative ranges. A written proposal or signed agreement governs every project."),

    entry("project", "LUXE", "A real-estate web experience built around property discovery, featured residences, global destinations and an enquiry flow. Live: https://luxe-real-estate-blond.vercel.app/ Case study: /work/luxe-real-estate"),
    entry("project", "CozyCraft", "An online store for a small-batch handmade gifts brand in India, with category browsing, search, wishlist, cart and order tracking. Live: https://www.cozycrafts.shop/ Case study: /work/cozycraft"),
    entry("project", "DukaanX", "The studio's own Android app for shop owners, with billing, stock, purchases, customer credit, expenses and reports. It works offline. Live: https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx Case study: /work/dukaanx"),
    entry("project", "Ashirwad Hampers", "A gifting store for handmade hampers, wedding boxes and resin art, with a cart and WhatsApp contact. Live: https://www.ashirwadhampers.store/ Case study: /work/ashirwad-hampers"),

    entry("faq", "What services do you offer?", "We design and build websites, e-commerce stores, web applications, SaaS products, AI assistants and workflow automation. If you tell us what you're trying to achieve, we can point you to the right fit. You can also see everything on our [services page](/services)."),
    entry("faq", "How much does a website cost?", `For projects in India:\n\n${INDIA_PLANS.map((p) => plan(p.id)).join("\n")}\n\n${NOT_FIXED}`),
    entry("faq", "What is the minimum website price in India?", `Our starting price is **${INDIA_PLANS[0].price}**, for a simple website, landing page or basic business website in India. ${NOT_FIXED}`),
    entry("faq", "How much does a business website cost?", `In India, a professional multi-page business website with custom design starts from **${INDIA_PLANS[1].price}**. A basic one can start from ${INDIA_PLANS[0].price}. ${NOT_FIXED}`),
    entry("faq", "How much does a custom SaaS application cost?", `In India, web applications with dashboards, databases and sign-in are typically ${INDIA_PLANS[2].price}, and complex SaaS products start from **${INDIA_PLANS[3].price}**. Every SaaS product is different, so message our studio for a quotation based on your requirements.\n\n${QUOTE_LINK}`),
    entry("faq", "Do you provide AI automation?", `Yes. We build custom assistants, AI agents that work with your business's own context, and workflow automation that connects your CRM, databases and APIs. This work is quoted individually.\n\n${QUOTE_LINK}`),
    entry("faq", "Do you accept international clients?", `Yes. We're an online studio in India and work remotely with clients worldwide. ${INTERNATIONAL_ANSWER}\n\n${QUOTE_LINK}`),
    entry("faq", "What is your refund policy?", `${REFUND_POLICY.statement} ${REFUND_POLICY.beforePaying} ${REFUND_POLICY.law}\n\n[Read the full policy](${REFUND_POLICY.path})`),
    entry("faq", "Can I cancel my project?", `Please contact us if you need to stop a project. Payments already made are non-refundable, including when a project is cancelled, already started or only partly finished. ${REFUND_POLICY.law} Your written agreement covers the other terms.\n\n[Read the full policy](${REFUND_POLICY.path})`),
    entry("faq", "How do I request a custom quotation?", `Every project is different. For an accurate quotation based on your requirements, please message our studio on WhatsApp. We'll help you understand the suitable solution and estimated project cost.\n\n${QUOTE_LINK}`),
    entry("faq", "How do I contact DeadCode Labs?", `- **Quotations**: WhatsApp ${QUOTE_WHATSAPP.label}\n- **General questions**: [WhatsApp ${MAIN_WHATSAPP.label}](${MAIN_WHATSAPP.url})\n- **Email**: ${STUDIO_EMAIL}\n- **Project brief**: [send it here](/start-a-project)\n\n${QUOTE_LINK}`),
    entry("faq", "How long does development take?", "It depends on the scope: the number of pages, the features and the integrations. We confirm the schedule in your written proposal. [Send us your brief](/start-a-project) and we can look at it properly."),
    entry("faq", "What are your payment terms?", `The advance, milestones, payment methods and taxes need to be confirmed for your project, and your written proposal sets them out. ${REFUND_POLICY.short}\n\n${QUOTE_LINK}`),
    entry("faq", "Do you provide maintenance?", "Yes, by agreement. Ongoing maintenance isn't included by default after launch, but it can be written into your project agreement or set up as a separate contract. The charges are confirmed for each project."),
    entry("faq", "How can I start a project?", `[Send us your project brief](/start-a-project): it covers the project type, details, budget and contact information. You can also email ${STUDIO_EMAIL}.`),
  ],
};

/** Shown as shortcuts in the empty chat. Each has an approved answer above. */
export const SUGGESTED_QUESTIONS = [
  "What services do you offer?",
  "How much does a website cost?",
  "How much does a custom SaaS application cost?",
  "Do you provide AI automation?",
  "Do you accept international clients?",
  "What is your refund policy?",
  "How do I request a custom quotation?",
  "How do I contact DeadCode Labs?",
] as const;
