/**
 * The Workroom's own answer engine. It uses no AI: ./intents works out what a
 * question is about, in English, Hindi or Hinglish, and this file answers from
 * approved copy. It runs whenever live AI is switched off or unavailable. Where
 * nothing is approved it says so and points to the studio. It must never state a
 * price, date or policy of its own: every amount comes from the price list.
 */
import { MAIN_WHATSAPP, PRICE_FACTORS, QUOTE_WHATSAPP, REFUND_POLICY, STUDIO_EMAIL } from "@/data/business";
import type { KnowledgeEntry, PriceEntry, StudioKnowledge } from "@/data/studio-knowledge";
import { dukaanxReply, namesRetiredProject, retiredReply } from "./dukaanx";
import { canJoin, clauses, dropRefusals, labelOf, matchTopics, read, subjectOf, SURE, UNSURE, type Match, type Subject, type Topic } from "./intents";
import { normalise } from "./language";
import type { ChatMessage } from "./shared";

type Market = PriceEntry["market"];

/** What the conversation is about so far. Rebuilt from the visitor's own messages each time and never stored. */
interface Context {
  topic?: Topic | "project" | "more" | "plan" | "dukaanx";
  subject?: Subject;
  /** The last thing asked about a subject, so "what about a dashboard?" keeps asking it. */
  aspect?: "price" | "timeline";
  /** DukaanX came up earlier in the chat, though something else was discussed since. */
  knowsApp?: boolean;
  market: Market;
  /** Plans in the order just listed, for "the second one". */
  plans: string[];
  /** What we offered in "Did you mean…?" */
  offered: Topic[];
}

interface Turn {
  reply: string;
  context: Context;
}

// ─── Fixed wording ───────────────────────────────────────────────────────────

const QUOTE_LINK = `[Get a quotation on WhatsApp](${QUOTE_WHATSAPP.url})`;
const BRIEF_LINK = "[Send us your brief](/start-a-project)";
const PERSON_LINK = `[WhatsApp](${MAIN_WHATSAPP.url})`;
const ASK = `Message our studio on WhatsApp and we'll confirm it for your project.\n\n${QUOTE_LINK}`;
const NOT_FIXED = "These are starting prices and indicative ranges, not fixed quotations.";

const HANDOFF = `That's one for the studio to answer properly. ${BRIEF_LINK}, email ${STUDIO_EMAIL} or message us on ${PERSON_LINK}.\n\nI can help with our services, prices, timelines, policies and past work. For a custom quotation, message our studio here.\n\n${QUOTE_LINK}`;
const LONG_HANDOFF = `Thank you for the detail. It deserves a proper look from the studio rather than a quick answer from me. ${BRIEF_LINK} so nothing gets lost, or message our studio on WhatsApp for a quotation based on your requirements.\n\n${QUOTE_LINK}`;
const GREETING_REPLY = "Hello! I can help with our services, prices, timelines, policies and past work. What would you like to know?";

const GREETING = /^(hi+|hey+|hello+|hlo|helo|namaste|namaskar|ram ram|नमस्ते|नमस्कार|good (morning|afternoon|evening))( (there|team|sir|bhai|ji|जी|everyone|deadcode( labs)?))*$/;
const THANKS = /^(ok(ay)? |great |perfect )?(thanks?|thank you|thankyou|thx|shukriya|dhanyavaad|dhanyawad|धन्यवाद|शुक्रिया)( (so much|a lot|very much|you|bhai|sir|ji))*$/;
const BYE = /^(ok(ay)? )?(bye+( bye)?|good ?bye|good night|see you( later)?|alvida)$/;
const YES = /^(yes|yeah|yep|yup|ya|sure|ok|okay|haan?|han|ha|ji haan?|haan? ji|theek hai|thik hai|please do|of course|हां|हाँ|जी हां|ठीक है)( (please|ji|sir|जी))*$/;
const NO = /^(no|nope|nah|nahi|nahin|ji nahi|not really|no thanks|no thank you|नहीं|जी नहीं)$/;

/** Longer messages describe something of their own, so one keyword is not enough to answer them. */
const LONG_MESSAGE_WORDS = 14;

/** Replies for topics no approved entry covers. They restate published facts or say what needs confirming. */
const REPLIES = {
  assistant: `I'm the studio's automated assistant. I give answers prepared by the DEADCODE LABS team, not AI-written ones. To talk to a person, message us on ${PERSON_LINK} or email ${STUDIO_EMAIL}.`,
  memory: `I can only follow this chat while it's open in this browser tab. I don't remember earlier chats, and we don't store them. If you've already spoken with the studio, message us on ${PERSON_LINK} or email ${STUDIO_EMAIL}.`,
  language: `I recognise common questions in English, Hindi and Hinglish, though my answers are in English. Aap apna sawaal Hinglish mein pooch sakte hain. To talk to a person, message us on ${PERSON_LINK}.`,
  nda: `An NDA can restrict us from showing your project in our portfolio. If you need one, please arrange it with the studio before sharing anything confidential: email ${STUDIO_EMAIL} or message us on ${PERSON_LINK}.`,
  discount: `We don't publish any discounts, so I can't promise one. Our prices are starting prices and indicative ranges, and the final figure depends on what you need, so a smaller scope can change it. Tell our studio your budget on WhatsApp and we'll quote for what fits.\n\n${QUOTE_LINK}`,
  emi: `We don't publish an EMI option. Work is billed in milestones, and your project's agreement sets out the amounts and dates. ${ASK}`,
  hosting: `Domain and hosting charges aren't part of our published prices. They need to be confirmed for your project. Putting the finished site live is the last stage of how we work. ${ASK}`,
  hidden: `The website shows starting prices, not a full quotation. Taxes, domain and hosting, maintenance and third-party services aren't included in those figures, and the studio confirms them for each project. Your written proposal or agreement sets out what you pay, so check it before you pay anything. ${ASK}`,
  revisions: `The number of revisions is confirmed for each project, so check that it's written in your proposal before you pay. Requests outside the agreed scope need a separate agreement and may add cost and time. ${REFUND_POLICY.short}\n\n${BRIEF_LINK} or ask our studio on WhatsApp.\n\n${QUOTE_LINK}`,
  training: `If you want to update the site yourself, say so in your brief, so the studio can confirm how that would work and include it in your proposal. ${ASK}`,
  hours: `We don't publish working hours or reply times. The studio works online, so you can write at any time: message us on ${PERSON_LINK} or email ${STUDIO_EMAIL}.`,
  mobileApp: `We build websites and web applications, which open in a phone's browser. Native Android or iPhone apps aren't on our published list of services, so please check with the studio before planning around one. ${ASK}`,
  seo: `SEO isn't on our published list of services, and we don't guarantee search rankings. Performance and responsive checks are part of how we refine every site. If SEO matters to you, mention it in your brief so the studio can confirm what's possible. ${ASK}`,
  marketing: `Digital marketing, ads and social media aren't on our published list of services. We focus on building the website, store or system behind them. If you need marketing as well, ask the studio to confirm what's possible. ${ASK}`,
  notListed: `That isn't on our published list of services: we focus on websites, e-commerce, web applications, SaaS, AI features and automation. If you need it as part of a project, ask the studio.\n\nSee [all our services](/services) or message us on ${PERSON_LINK}.`,
  integrations: `Integrations are quoted as part of your project, because they affect the price. Tell our studio which services you want to connect and we'll confirm what's possible. ${ASK}`,
  redesign: `Yes, you can bring us an existing website. ${BRIEF_LINK}: there's a place for your current address. The studio will look at what needs to change and quote for it.\n\n${QUOTE_LINK}`,
  terms: "The website shows starting prices and indicative ranges. A written proposal or signed agreement governs every project, and it sets out the scope and terms before work begins. You can read our [service terms](/service-terms) and [terms and conditions](/terms-and-conditions).",
  data: "Our [privacy policy](/privacy-policy) explains what we collect, why, and who processes it, and our [security page](/security) covers how we protect it. This chat stays in your browser tab, and we don't store it.",
  responsive: `Yes. Every project goes through responsive and cross-browser checks before launch, so it works on phones as well as computers. ${BRIEF_LINK} if you have a site in mind.`,
  social: "You'll find links to our founder's social profiles, including Instagram and LinkedIn, at the bottom of every page on this site, and our direct contact details on the [contact page](/contact).",
  careers: `We don't have any openings listed here. You're welcome to email ${STUDIO_EMAIL}.`,
  comparison: `The right choice depends on your project: what it has to do, your budget and who will look after it. I'd rather not guess. ${BRIEF_LINK} and the studio can advise you, or message us on WhatsApp.\n\n${QUOTE_LINK}`,
} as const;

const THANKS_REPLY = "You're welcome! If anything else comes to mind, just ask.";
const NO_REPLY = "No problem. If you'd like to know anything else about our services, prices or past work, just ask.";
const NEXT_STEP = `The next step is to tell us about your project. ${BRIEF_LINK} or message our studio on WhatsApp for a quotation.\n\n${QUOTE_LINK}`;
const REFUSED = `No problem, that can stay out of your project. Tell us what you do need: ${BRIEF_LINK.replace("Send", "send")}, or message our studio on WhatsApp.\n\n${QUOTE_LINK}`;

// ─── Approved entries ────────────────────────────────────────────────────────

/** Topics answered word for word by an approved entry. */
const ENTRIES: Partial<Record<Topic, string>> = {
  refund: "What is your refund policy?",
  cancel: "Can I cancel my project?",
  problem: "How do I contact DeadCode Labs?",
  maintenance: "Do you provide maintenance?",
  ownership: "Ownership",
  payment: "What are your payment terms?",
  timeline: "How long does development take?",
  quote: "How do I request a custom quotation?",
  ai: "Do you provide AI automation?",
  ecommerce: "E-Commerce Systems",
  process: "How a project runs",
  start: "How can I start a project?",
  contact: "How do I contact DeadCode Labs?",
  team: "Team",
  registration: "Registration",
  about: "About DEADCODE LABS",
  services: "What services do you offer?",
};

/** "Tell me more" continues with these entries. */
const MORE: Partial<Record<NonNullable<Context["topic"]>, string[]>> = {
  refund: ["Refund and cancellation policy"],
  cancel: ["Refund and cancellation policy"],
  timeline: ["What affects a timeline", "How a project runs"],
  process: ["What affects a timeline"],
  start: ["How a project runs"],
  payment: ["Payment structure", "Not confirmed yet"],
  emi: ["Payment structure", "Not confirmed yet"],
  hosting: ["Not confirmed yet"],
  hidden: ["Not confirmed yet"],
  discount: ["Quotes are not contracts"],
  maintenance: ["Maintenance and support"],
  revisions: ["What affects a timeline"],
  international: ["Not confirmed yet"],
  ai: ["AI Product Design", "Workflow Automation"],
  automation: ["AI Product Design"],
  software: ["DukaanX", "SaaS & Systems"],
  saas: ["SaaS & Systems", "Web Applications"],
  ecommerce: ["CozyCraft", "Ashirwad Hampers"],
  services: ["Web Experiences", "E-Commerce Systems", "Web Applications", "AI Product Design", "Workflow Automation", "SaaS & Systems"],
  team: ["About DEADCODE LABS", "Registration"],
  about: ["Team", "Registration"],
};

function findEntry({ entries }: StudioKnowledge, title: string) {
  const matches = entries.filter((e) => normalise(e.title) === normalise(title));
  return matches.find((e) => e.category === "faq") ?? matches[0];
}

/** Facts are written for the AI, so turn their addresses into links a visitor can use. */
const withLinks = ({ title, body }: KnowledgeEntry) =>
  body
    .replace(/\s*Live: (https:\/\/\S+)\s*Case study: (\/\S+)$/, (_, live: string, study: string) =>
      live.startsWith("https://play.google.com/")
        ? `\n\n[Read the case study](${study})\n\n[Download ${title} on Google Play](${live})`
        : `\n\n[Read the case study](${study}) or [visit the live site](${live}).`
    )
    .replace(/Full policy: (\/\S+)$/, "[Read the full policy]($1)");

const describe = (entry: KnowledgeEntry) => (entry.category === "faq" ? entry.body : `**${entry.title}**: ${withLinks(entry)}`);

function fromEntries(knowledge: StudioKnowledge, ...titles: string[]) {
  const found = titles.flatMap((title) => findEntry(knowledge, title) ?? []);
  return found.length ? found.map(describe).join("\n\n") : undefined;
}

const servicePage = (text: string | undefined) => text && `${text}\n\nSee [all our services](/services) or [start a project](/start-a-project).`;

/** Facts a visitor can check, rather than claims about being better. */
function whyUs(knowledge: StudioKnowledge) {
  const facts = ["Registration", "Team"].flatMap((title) => findEntry(knowledge, title)?.body ?? []);
  return `You can judge that for yourself:\n\n- **Our work**: [case studies](/work), with links to the live sites\n${facts.map((f) => `- ${f}`).join("\n")}\n- **Clear terms**: a written proposal or signed agreement governs every project\n\nIf you have a project in mind, ${BRIEF_LINK.replace("Send", "send")}.`;
}

/** The tools named against each service, so this follows the approved list. */
function tools({ entries }: StudioKnowledge) {
  const lines = entries.flatMap((e) => {
    const listed = e.category === "service" && e.body.match(/Typical tools: (.+?)\.?$/)?.[1];
    return listed ? [`- **${e.title}**: ${listed}`] : [];
  });
  return lines.length ? `These are the tools we typically use:\n\n${lines.join("\n")}\n\nIf you need something else, tell us in [your brief](/start-a-project) and the studio will confirm.` : undefined;
}

function portfolio({ entries }: StudioKnowledge) {
  const projects = entries.filter((e) => e.category === "project");
  return projects.length ? `Here is some of our work:\n\n${projects.map((p) => `- **${p.title}**: ${p.body.split(" Live: ")[0]}`).join("\n")}\n\n[See the case studies](/work)` : undefined;
}

/** A project mentioned by name, however it is spaced: "dukaan x", "cozy crafts". */
function namedProject(asked: string, { entries }: StudioKnowledge) {
  const words = asked.split(" ");
  const joined = words.join("");
  return entries.find((p) => {
    const name = normalise(p.title);
    return p.category === "project" && (words.includes(name.split(" ")[0]) || (name.length > 5 && joined.includes(name.replaceAll(" ", ""))));
  });
}

// ─── Prices, always from the price list ──────────────────────────────────────

type Priced = PriceEntry & { price: string };
const pricesIn = (market: Market, { prices }: StudioKnowledge) => prices.filter((p): p is Priced => p.market === market && !!p.price);

/** The lowest amount in "Starting from ₹30,000–₹35,000". */
const lowest = (p: Priced) => Number(p.price.match(/[₹$]\s?([\d,]+)/)?.[1].replaceAll(",", "") ?? NaN);
const amount = (p: Priced) => p.price.match(/[₹$].*$/)?.[0] ?? p.price;
const summary = (p: Priced) => p.details.split(" Suited to: ")[0];
const place = (market: Market) => (market === "india" ? "in India" : "outside India");

const priceLines = (plans: Priced[]) => plans.map((p) => `- **${p.plan}**: ${p.price}`).join("\n");
/** Dollar plans share one description, so only the rupee ones are worth repeating. */
const planLines = (plans: Priced[]) => plans.map((p) => (p.market === "india" ? `- **${p.plan}** (${p.price}): ${summary(p)}` : `- **${p.plan}**: ${p.price}`)).join("\n");

function websitePrices(market: Market, knowledge: StudioKnowledge) {
  const plans = pricesIn(market, knowledge);
  if (market === "international") return internationalReply(knowledge, false);
  if (!plans.length) return fromEntries(knowledge, "How much does a website cost?");
  return `For projects in India:\n\n${priceLines(plans)}\n\n${NOT_FIXED} The final figure depends on the ${PRICE_FACTORS} you need.`;
}

/** `intro`: opens with the approved answer to "do you work with clients abroad?" */
function internationalReply(knowledge: StudioKnowledge, intro = true) {
  const entry = findEntry(knowledge, "Do you accept international clients?")?.body;
  const plans = pricesIn("international", knowledge);
  if (!plans.length || !entry) return entry;
  return `${intro ? `${entry.split(/ ?For projects outside India/)[0]} ` : ""}For projects outside India:\n\n${priceLines(plans)}\n\nThese are not fixed quotations. For an accurate one, message our studio on WhatsApp.\n\n${QUOTE_LINK}`;
}

const cheapestFirst = (market: Market, knowledge: StudioKnowledge) => pricesIn(market, knowledge).sort((a, b) => lowest(a) - lowest(b));

function minimumPrice(market: Market, knowledge: StudioKnowledge) {
  const [cheapest] = cheapestFirst(market, knowledge);
  if (!cheapest) return fromEntries(knowledge, "What is the minimum website price in India?");
  return `Our starting price is **${amount(cheapest)}** for projects ${place(market)}. That is the ${cheapest.plan} plan${market === "india" ? `: ${summary(cheapest).replace(/^./, (c) => c.toLowerCase())}` : "."}\n\nIt is a starting price, not a fixed quotation. The final figure depends on the ${PRICE_FACTORS} you need.\n\n${QUOTE_LINK}`;
}

/** Prices of the plans whose name or description fits, or nothing when none does. */
function plansFor(pattern: RegExp, intro: string, knowledge: StudioKnowledge) {
  const plans = pricesIn("india", knowledge).filter((p) => pattern.test(`${p.plan} ${summary(p)}`));
  return plans.length ? `${intro}\n\n${planLines(plans)}\n\n${NOT_FIXED} The final figure depends on what you need.\n\n${QUOTE_LINK}` : undefined;
}

function priceOf(subject: Subject | undefined, market: Market, knowledge: StudioKnowledge): string | undefined {
  if (subject === "mobileApp") return REPLIES.mobileApp;
  if (subject === "redesign") return REPLIES.redesign;
  if (subject === "ai" || subject === "automation") return fromEntries(knowledge, ENTRIES.ai!);
  if (market === "international") return internationalReply(knowledge, false);
  if (subject === "simple") return minimumPrice(market, knowledge);
  if (subject === "business") return plansFor(/business website/i, "For business websites in India:", knowledge) ?? fromEntries(knowledge, "How much does a business website cost?");
  if (subject === "software" || subject === "saas") return plansFor(/application|software|saas/i, "For dashboards, web applications and SaaS products in India:", knowledge) ?? fromEntries(knowledge, "How much does a custom SaaS application cost?");
  if (subject === "ecommerce") {
    const plans = pricesIn(market, knowledge);
    if (plans.length) return `We don't publish a separate price for online stores. These are our prices for projects in India, and the studio will confirm where your store fits:\n\n${planLines(plans)}\n\n${NOT_FIXED}\n\n${QUOTE_LINK}`;
  }
  return websitePrices(market, knowledge);
}

function planList(market: Market, knowledge: StudioKnowledge) {
  const plans = pricesIn(market, knowledge);
  return plans.length ? `For projects ${place(market)}:\n\n${planLines(plans)}\n\n${NOT_FIXED} Tell our studio what you need and we'll suggest what fits.\n\n${QUOTE_LINK}` : undefined;
}

const planDetail = (p: Priced) =>
  `**${p.plan}** (${p.price}, for projects ${place(p.market)}): ${p.details}\n\nThis isn't a fixed list of inclusions. Your written proposal sets out exactly what you get.\n\n${QUOTE_LINK}`;

const PLAN_WORDS = /\b(starter|professional|business|advanced|enterprise|premium)\b/g;

/** Plans named in the question. The visitor's own market comes first, then whichever list has that name. */
function namedPlans(wording: string, market: Market, knowledge: StudioKnowledge): Priced[] {
  const names = [...new Set(wording.match(PLAN_WORDS))].filter((n, _, all) => n !== "business" || all.length === 1);
  const priced = [...pricesIn(market, knowledge), ...pricesIn(market === "india" ? "international" : "india", knowledge)];
  return names.flatMap((name) => priced.find((p) => normalise(p.plan).includes(name)) ?? []);
}

const UNITS: Record<string, number> = { k: 1e3, thousand: 1e3, hazar: 1e3, hazaar: 1e3, हजार: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, लाख: 1e5 };
const AMOUNT = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|haza+r|हजार|lakhs?|lacs?|लाख)?(?![\p{L}\p{N}])/gu;

/** "My budget is ₹40,000": the plans that start within it. A bare amount counts once prices are being discussed. */
function withinBudget(question: string, wording: string, context: Context, knowledge: StudioKnowledge) {
  const text = question.toLowerCase().replaceAll("\u093c", "");
  const dollars = /\$|\b(usd|dollars?)\b/.test(text);
  const rupees = /₹|\brs\b|\binr\b|\brupees\b/.test(`${text} ${wording}`);
  const amounts = [...text.matchAll(AMOUNT)].map(([, n, unit]) => ({ value: Number(n.replaceAll(",", "")) * (UNITS[unit] ?? 1), unit }));
  if (!amounts.length) return undefined;
  const money = dollars || rupees || amounts.some((a) => a.unit);
  const discussing = context.aspect === "price" && wording.split(" ").length <= 6 && !/\b(day|week|month|page|year)\b/.test(wording);
  if (!(/\bbudget\b/.test(wording) || (money && /\b(get|make|enough|possible|have|website|in|me|mein|hai)\b/.test(wording)) || discussing)) return undefined;

  const market: Market = dollars || (!rupees && context.market === "international") ? "international" : "india";
  const budget = Math.max(...amounts.map((a) => a.value));
  if (!(budget >= (market === "india" ? 1000 : 50))) return undefined;
  const plans = pricesIn(market, knowledge);
  if (!plans.length) return undefined;
  const affordable = plans.filter((p) => lowest(p) <= budget);
  if (!affordable.length) return { reply: minimumPrice(market, knowledge), plans: [], market };
  const written = market === "india" ? `₹${budget.toLocaleString("en-IN")}` : `$${budget.toLocaleString("en-US")}`;
  return {
    reply: `With a budget of ${written}, these plans start within it, for projects ${place(market)}:\n\n${planLines(affordable)}\n\n${NOT_FIXED} The final figure depends on what you need.\n\n${QUOTE_LINK}`,
    plans: affordable.map((p) => p.plan),
    market,
  };
}

// ─── Answering ───────────────────────────────────────────────────────────────

function answerTopic(topic: Topic, subject: Subject | undefined, market: Market, knowledge: StudioKnowledge): string | undefined {
  switch (topic) {
    case "price":
      return priceOf(subject, market, knowledge);
    case "minimum":
      return minimumPrice(market, knowledge);
    case "hourly":
      return `We don't publish an hourly rate. ${websitePrices(market, knowledge) ?? ASK}`;
    case "plans":
      return planList(market, knowledge);
    case "international":
      return internationalReply(knowledge);
    case "saas":
      return priceOf("saas", market, knowledge);
    case "software":
      return servicePage(fromEntries(knowledge, "Web Applications"));
    case "automation":
      return servicePage(fromEntries(knowledge, "Workflow Automation"));
    case "ecommerce":
      return servicePage(fromEntries(knowledge, ENTRIES.ecommerce!));
    case "whyUs":
      return whyUs(knowledge);
    case "tech":
      return tools(knowledge);
    case "portfolio":
      return portfolio(knowledge);
    default:
      return topic in REPLIES ? REPLIES[topic as keyof typeof REPLIES] : fromEntries(knowledge, ENTRIES[topic]!);
  }
}

/** Joins replies to separate requests, keeping one WhatsApp button at the end. */
function join(parts: { topic: Topic; reply: string }[]) {
  const bodies = parts.map(({ topic, reply }) => `**${labelOf(topic).replace(/^./, (c) => c.toUpperCase())}**\n\n${reply.replaceAll(QUOTE_LINK, "").replaceAll(` ${ASK.split("\n")[0]}`, "").trim()}`);
  return `${bodies.join("\n\n")}\n\n${QUOTE_LINK}`;
}

const POINTS_BACK = /\b(it|that|this|these|those|them|same|iska|iski|iske|uska|uski|uske|isme|usme|yeh|ye|wo|woh)\b|इसक|उसक|इसमें/;
const ORDINALS: [RegExp, number][] = [
  [/\b(first|1st|pehla|pehli|pahla)\b|पहल[ाी]/, 0],
  [/\b(second|2nd|dusra|dusri|doosra|doosri)\b|दूसर[ाी]/, 1],
  [/\b(third|3rd|teesra|teesri|tisra|tisri)\b|तीसर[ाी]/, 2],
  [/\b(fourth|4th|chautha|chauthi|last)\b|चौथ[ाी]/, 3],
];
const BIGGER = /\b(next|higher|bigger|above|upgrade|better) (one|plan|package|level)\b|\b(upar|bada|badi|usse upar) (wala|wali)\b/;
const SMALLER = /\b(cheaper|lower|smaller) (one|plan|package|level)\b|\b(chhota|chota|sasta|niche) (wala|wali)\b/;
const ASKS_MORE = /^(ok |okay |please |can you |could you )*(tell me |give me |show me |i want |know |explain )*(a (bit|little) )?(more|details?|elaborate|explain)( (about |on )?(it|that|this|details?|info\w*|please|batao|bataiye|batana|btao|बताओ|बताइए))*$|\bmore (batao|bataiye|btao|बताओ|बताइए)\b|\b(explain|simpler|detail|details)\b.*\b(that|this|it|again|words|me|mein|batao|please)\b|^(thoda )?(detail|vistar) (me|mein|se)\b/;
const ASKS_ABOUT_ANOTHER = /^(and|what about|how about|more|or|phir|then|ok|और)\b|\b(ka|ki|ke liye|ke|का|की|के लिए)$/;
const IS_FINAL = /\b(final|fixed|exact|total|confirmed?|pakka|guaranteed)\b/;

function converse(question: string, before: Context, knowledge: StudioKnowledge): Turn {
  const asked = normalise(question);
  const said = (reply: string, change: Partial<Context> = {}): Turn => ({ reply, context: { ...before, offered: [], plans: [], ...change } });
  const keep = (reply: string): Turn => ({ reply, context: before });

  if (GREETING.test(asked)) return keep(GREETING_REPLY);
  if (THANKS.test(asked) || BYE.test(asked)) return keep(THANKS_REPLY);
  if (NO.test(asked)) return said(NO_REPLY);

  // Our own app first: it shares words such as bills, payments and Android with our services
  if (namesRetiredProject(asked)) return said(retiredReply(knowledge), { topic: "dukaanx", knowsApp: true });
  const onDukaanX = before.topic === "dukaanx";
  const app = dukaanxReply(onDukaanX && YES.test(asked) ? "how can I download it" : question, onDukaanX, knowledge);
  if (app && !app.build) return said(app.reply, { topic: "dukaanx", subject: undefined, aspect: undefined, knowsApp: true });

  const give = (topic: Topic, subject?: Subject, market = before.market): Turn | undefined => {
    const reply = answerTopic(topic, subject, market, knowledge);
    if (!reply) return undefined;
    const aspect = topic === "price" || topic === "minimum" || topic === "plans" || topic === "international" ? "price" : topic === "timeline" ? "timeline" : undefined;
    const listed = topic === "plans" || (topic === "price" && reply.includes("\n- **")) ? pricesIn(market, knowledge).filter((p) => reply.includes(`**${p.plan}**`)).map((p) => p.plan) : topic === "minimum" ? cheapestFirst(market, knowledge).slice(0, 1).map((p) => p.plan) : [];
    return said(reply, { topic, subject, aspect, market: topic === "international" ? "international" : market, plans: listed });
  };

  if (app?.build) return give("mobileApp") ?? keep(HANDOFF);
  if (YES.test(asked)) return (before.offered[0] && give(before.offered[0])) || (before.topic ? said(NEXT_STEP, { topic: "start" }) : keep(GREETING_REPLY));

  const { wanted: wording, refused } = dropRefusals(read(question));
  const words = wording ? wording.split(" ").length : 0;
  const long = asked.split(" ").length > LONG_MESSAGE_WORDS;
  const short = words <= 6;
  const subject = subjectOf(wording);
  const pointsBack = POINTS_BACK.test(asked);

  // An approved question, word for word. Prices still come from the price list.
  const exact = knowledge.entries.find((e) => e.category === "faq" && normalise(e.title) === asked);
  if (exact) {
    const topic = matchTopics(wording)[0]?.topic;
    return (topic && ["price", "minimum", "saas", "international"].includes(topic) && give(topic, subject)) || said(exact.body, { topic, subject });
  }

  if (!long) {
    const project = namedProject(asked, knowledge);
    if (project) return said(describe(project), { topic: "project" });

    // Follow-ups that make no sense without what came before
    if (before.topic) {
      const pick = ORDINALS.find(([pattern]) => pattern.test(asked))?.[1];
      if (pick !== undefined && before.offered[pick]) return give(before.offered[pick]) ?? keep(HANDOFF);
      const plan = pick !== undefined && pricesIn(before.market, knowledge).find((p) => p.plan === (/\blast\b/.test(asked) ? before.plans.at(-1) : before.plans[pick]));
      const step = before.plans.length !== 1 ? 0 : BIGGER.test(asked) ? 1 : SMALLER.test(asked) ? -1 : 0;
      if (step) {
        const all = cheapestFirst(before.market, knowledge);
        const next = all[all.findIndex((p) => p.plan === before.plans[0]) + step];
        if (next) return said(planDetail(next), { topic: "plan", aspect: "price", plans: [next.plan] });
      }
      if (plan) return said(planDetail(plan), { topic: "plan", aspect: "price", plans: before.plans });
      if (ASKS_MORE.test(asked) || ASKS_MORE.test(wording)) {
        const more = before.topic === "price" || before.topic === "plan" || before.topic === "plans" || before.topic === "minimum" ? planList(before.market, knowledge) : fromEntries(knowledge, ...(MORE[before.topic] ?? []));
        return said(more ?? HANDOFF, { topic: "more" });
      }
      if (before.aspect === "price" && short && IS_FINAL.test(asked)) return said(`${NOT_FIXED} ${REPLIES.terms.split(". ").slice(1).join(". ")}\n\n${QUOTE_LINK}`, { topic: "terms" });
      if (before.aspect === "price" && short && /\b(india|indian|rupees)\b|भारत/.test(wording)) return give("price", before.subject, "india") ?? keep(HANDOFF);
    }

    const budget = withinBudget(question, wording, before, knowledge);
    if (budget?.reply) return said(budget.reply, { topic: "price", aspect: "price", market: budget.market, plans: budget.plans });
    const market: Market = /\brupees\b|₹|\b(in india|india me|india mein)\b/.test(wording) || question.includes("₹") ? "india" : before.market;
    const plans = /\b(plan|include\w*|what what|get|difference|wala|suits?)\b/.test(wording) || words <= 2 ? namedPlans(wording, market, knowledge) : [];
    if (plans.length === 1) return said(planDetail(plans[0]), { topic: "plan", aspect: "price", market: plans[0].market, plans: [plans[0].plan] });
    if (plans.length > 1) return give("plans", undefined, market) ?? keep(HANDOFF);
  }

  const market: Market = /\brupees\b/.test(wording) || question.includes("₹") ? "india" : before.market;
  const strongEnough = (m: Match | undefined, whole: boolean) => !!m && (long && !whole ? m.strength >= 4 : m.confidence >= SURE);

  // "Price and how many days?": answer each request, when they are clearly different ones
  const parts = clauses(question);
  if (parts.length > 1 || long) {
    const found = new Map<Topic, string>();
    for (const part of parts) {
      const best = matchTopics(dropRefusals(read(part)).wanted)[0];
      if (!strongEnough(best, !long) || !canJoin(best.topic) || normalise(part).split(" ").length > LONG_MESSAGE_WORDS + 4) continue;
      const reply = found.has(best.topic) ? undefined : answerTopic(best.topic, subject, market, knowledge);
      if (reply) found.set(best.topic, reply);
    }
    // Cancelling and refunds share one policy
    if (found.has("refund")) found.delete("cancel");
    const replies = [...found].slice(0, 3).map(([topic, reply]) => ({ topic, reply }));
    if (replies.length > 1) return said(join(replies), { topic: replies.at(-1)!.topic, subject, aspect: found.has("price") ? "price" : undefined, market });
    if (long) return (replies[0] && give(replies[0].topic, subject, market)) || said(LONG_HANDOFF, { subject });
  }

  const matches = matchTopics(wording);
  const best = matches[0];

  // "What about a dashboard?" asks the last question again, about something else
  const named: Topic[] = ["ecommerce", "software", "saas", "ai", "automation", "mobileApp", "start", "redesign"];
  if (before.aspect && subject && short && (!best || named.includes(best.topic)) && (ASKS_ABOUT_ANOTHER.test(wording) || words <= 2)) {
    const turn = give(before.aspect, subject, market);
    if (turn) return turn;
  }

  if (strongEnough(best, true)) {
    // "And how much is that?" is about whatever we were just discussing
    const about = subject ?? (pointsBack || words <= 4 ? before.subject ?? subjectFrom(before.topic) : undefined);
    const talkedOf = before.topic && before.topic in ENTRIES || before.topic && before.topic in REPLIES ? (before.topic as Topic) : undefined;
    if (best.topic === "price" && !subject && (pointsBack || words <= 4) && talkedOf && PRICED_BY_STUDIO.has(talkedOf)) return give(talkedOf, before.subject, market) ?? keep(HANDOFF);
    const turn = give(best.topic, best.topic === "price" ? about : subject ?? subjectFrom(best.topic), market);
    if (turn) return turn;
  }

  if (refused && !(best && best.confidence >= UNSURE)) return said(REFUSED, { topic: "start" });

  // Back to DukaanX after talking about something else
  const earlier = before.knowsApp && dukaanxReply(question, true, knowledge);
  if (earlier && !earlier.build) return said(earlier.reply, { topic: "dukaanx", subject: undefined, aspect: undefined });

  // Not sure enough to answer: ask, rather than guess
  const options = matches.filter((m) => m.confidence >= UNSURE).slice(0, 3);
  if (options.length) {
    const list = options.map((m) => `- ${labelOf(m.topic).replace(/^./, (c) => c.toUpperCase())}`).join("\n");
    return { reply: `I'm not sure I understood that. Did you mean:\n\n${list}\n\nSay yes, or ask it another way. You can also ask the studio on ${PERSON_LINK}.`, context: { ...before, offered: options.map((m) => m.topic) } };
  }
  return keep(HANDOFF);
}

/** Topics whose own reply already explains what they cost. */
const PRICED_BY_STUDIO = new Set<Topic>(["hosting", "maintenance", "seo", "marketing", "notListed", "integrations", "revisions", "emi", "training"]);

function subjectFrom(topic: Context["topic"]): Subject | undefined {
  return topic === "ecommerce" || topic === "software" || topic === "saas" || topic === "ai" || topic === "automation" || topic === "mobileApp" || topic === "redesign" ? topic : undefined;
}

/**
 * Answers the last message. Earlier ones only give it context: what "it" or "the
 * second one" means. Our own replies are ignored, since the browser sends them.
 */
export function offlineAnswer(messages: Pick<ChatMessage, "role" | "content">[], knowledge: StudioKnowledge): string {
  let turn: Turn = { reply: HANDOFF, context: { market: "india", plans: [], offered: [] } };
  for (const { role, content } of messages) if (role === "user") turn = converse(content, turn.context, knowledge);
  return turn.reply;
}
