/**
 * The Workroom's own answer engine. It uses no AI: it matches a question, in
 * English, Hindi or Hinglish, to approved copy, and answers whenever live AI is
 * switched off or unavailable. Where nothing is approved it says so and points
 * to the studio. It must never state a price, date or policy of its own.
 */
import { MAIN_WHATSAPP, QUOTE_WHATSAPP, REFUND_POLICY, STUDIO_EMAIL } from "@/data/business";
import type { KnowledgeEntry, PriceEntry, StudioKnowledge } from "@/data/studio-knowledge";

/** Keeps combining marks: Hindi vowel signs are part of the word. */
const normalise = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

const QUOTE_LINK = `[Get a quotation on WhatsApp](${QUOTE_WHATSAPP.url})`;
const BRIEF_LINK = "[Send us your brief](/start-a-project)";
const ASK = `Message our studio on WhatsApp and we'll confirm it for your project.\n\n${QUOTE_LINK}`;

const HANDOFF = `That's one for the studio to answer properly. ${BRIEF_LINK}, email ${STUDIO_EMAIL} or message us on [WhatsApp](${MAIN_WHATSAPP.url}).\n\nI can help with our services, prices, timelines, policies and past work. For a custom quotation, message our studio here.\n\n${QUOTE_LINK}`;
const LONG_HANDOFF = `Thank you for the detail. It deserves a proper look from the studio rather than a quick answer from me. ${BRIEF_LINK} so nothing gets lost, or message our studio on WhatsApp for a quotation based on your requirements.\n\n${QUOTE_LINK}`;
const GREETING_REPLY = "Hello! I can help with our services, prices, timelines, policies and past work. What would you like to know?";

const GREETING = /^(hi+|hey+|hello+|hlo|namaste|namaskar|नमस्ते|नमस्कार|good (morning|afternoon|evening))( (there|team|deadcode( labs)?))?$/;
const THANKS = /^(ok(ay)? )?(thanks?|thank you|thankyou|thx|shukriya|dhanyavaad|dhanyawad|धन्यवाद|शुक्रिया)( (so much|a lot|very much|you))?$/;
const PORTFOLIO = /\b(portfolio|case (study|studies)|(?<!for )examples?|samples?|(your|past|previous|recent|other|similar|aapka|aapke|apke) (work|projects?|clients?)|experience (with|in)|(have you|you have) (built|made|done)|projects? (dikhao|dikhaiye|dekhna))\b/;
const PRICE = /\b(price|prices|prize|pricing|cost|costs|costing|charges?|fees?|costly|expensive|mehng[aei]|how much|kitna|kitne|kitni|rates?|budget)\b|कितन|कीमत|दाम|खर्च|रेट/;
const WEB_APP = /\b(web ?apps?|web applications?|dashboards?|portals?|crm|erp|software|(admin )?panels?|(booking|management|inventory|billing|appointment|ordering) (system|app|platform))\b/;

/** Longer messages describe something of their own, so a keyword is not enough to answer them. */
const MAX_TOPIC_WORDS = 14;

type Answer = string | ((knowledge: StudioKnowledge) => string | undefined);

/** Replies for questions no approved entry covers. They restate published facts or say what needs confirming. */
const REPLIES = {
  assistant: `I'm the studio's automated assistant. I give answers prepared by the DEADCODE LABS team, not AI-written ones. To talk to a person, message us on [WhatsApp](${MAIN_WHATSAPP.url}) or email ${STUDIO_EMAIL}.`,
  language: `I recognise common questions in English, Hindi and Hinglish, though my answers are in English. Aap apna sawaal Hinglish mein pooch sakte hain. To talk to a person, message us on [WhatsApp](${MAIN_WHATSAPP.url}).`,
  nda: `An NDA can restrict us from showing your project in our portfolio. If you need one, please arrange it with the studio before sharing anything confidential: email ${STUDIO_EMAIL} or message us on [WhatsApp](${MAIN_WHATSAPP.url}).`,
  discount: `We don't publish any discounts, so I can't promise one. Our prices are starting prices and indicative ranges, and the final figure depends on what you need, so a smaller scope can change it. Tell our studio your budget on WhatsApp and we'll quote for what fits.\n\n${QUOTE_LINK}`,
  emi: `We don't publish an EMI option. Work is billed in milestones, and your project's agreement sets out the amounts and dates. ${ASK}`,
  hosting: `Domain and hosting charges aren't part of our published prices. They need to be confirmed for your project. Putting the finished site live is the last stage of how we work. ${ASK}`,
  revisions: `The number of revisions is confirmed for each project, so check that it's written in your proposal before you pay. Requests outside the agreed scope need a separate agreement and may add cost and time. ${REFUND_POLICY.short}\n\n${BRIEF_LINK} or ask our studio on WhatsApp.\n\n${QUOTE_LINK}`,
  mobileApp: `We build websites and web applications, which open in a phone's browser. Native Android or iPhone apps aren't on our published list of services, so please check with the studio before planning around one. ${ASK}`,
  seo: `SEO isn't on our published list of services, and we don't guarantee search rankings. Performance and responsive checks are part of how we refine every site. If SEO matters to you, mention it in your brief so the studio can confirm what's possible. ${ASK}`,
  notListed: `That isn't on our published list of services: we focus on websites, e-commerce, web applications, SaaS, AI features and automation. If you need it as part of a project, ask the studio.\n\nSee [all our services](/services) or message us on [WhatsApp](${MAIN_WHATSAPP.url}).`,
  integrations: `Integrations are quoted as part of your project, because they affect the price. Tell our studio which services you want to connect and we'll confirm what's possible. ${ASK}`,
  redesign: `Yes, you can bring us an existing website. ${BRIEF_LINK}: there's a place for your current address. The studio will look at what needs to change and quote for it.\n\n${QUOTE_LINK}`,
  terms: "The website shows starting prices and indicative ranges. A written proposal or signed agreement governs every project, and it sets out the scope and terms before work begins. You can read our [service terms](/service-terms) and [terms and conditions](/terms-and-conditions).",
  data: "Our [privacy policy](/privacy-policy) explains what we collect, why, and who processes it, and our [security page](/security) covers how we protect it. This chat stays in your browser tab, and we don't store it.",
  responsive: `Yes. Every project goes through responsive and cross-browser checks before launch, so it works on phones as well as computers. ${BRIEF_LINK} if you have a site in mind.`,
  social: "You'll find links to our founder's social profiles, including Instagram and LinkedIn, at the bottom of every page on this site, and our direct contact details on the [contact page](/contact).",
  careers: `We don't have any openings listed here. You're welcome to email ${STUDIO_EMAIL}.`,
  comparison: `The right choice depends on your project: what it has to do, your budget and who will look after it. I'd rather not guess. ${BRIEF_LINK} and the studio can advise you, or message us on WhatsApp.\n\n${QUOTE_LINK}`,
  thanks: "You're welcome! If anything else comes to mind, just ask.",
} as const;

/** Common wordings and what answers them: a reply above, or the title of an approved entry. The first match wins, so narrow topics come first. */
const TOPICS: [RegExp, Answer][] = [
  [/\b(refund\w*|money back|chang\w+ (my|our) mind|(paisa|paise) (wapas|vapas))\b|रिफ|(पैसे|पैसा) वापस/, entryFor("What is your refund policy?")],
  [/\bcancel\w*\b/, entryFor("Can I cancel my project?")],
  [/\b(nda|non disclosure|confidential\w*)\b/, REPLIES.nda],
  [/\b(are you (a |an )?(real|human|person|bot|robot|ai|chatgpt)|is this (a |an )?(bot|robot|ai|human)|chatgpt)\b/, REPLIES.assistant],
  [/^(?!.*\b(make|build|web ?site|site|app)\b).*\b(hindi|hinglish)\b/, REPLIES.language],
  [/\b(hiring|vacanc(y|ies)|internships?|careers?|job openings?)\b/, REPLIES.careers],

  // Named services and extras, before the general price and timeline wordings they often come with
  [/\b(domains?|hosting|ssl)\b/, REPLIES.hosting],
  [/\b(maintenance|maintain|support (after|post)|(after|post) (the )?(launch|delivery)|bug fix\w*)\b/, entryFor("Do you provide maintenance?")],
  [/\b(revisions?|changes|(don t|do not|dont|didn t|did not) like|not (happy|satisfied)|unhappy|pasand (nahi|nhi|na))\b/, REPLIES.revisions],
  [/\b(discounts?|coupons?|any offers?|special offers?|negotia\w+|bargain|cheaper|sasta (kar|karo|kardo)|kam (karo|kar do|kijiye|karoge))\b/, REPLIES.discount],
  [/\b(emi|instal?lments?|pay later|pay in (parts|instal\w+)|kist(on)?)\b/, REPLIES.emi],
  [/\b(how long|how (soon|fast|quickly)|how much time|how many (days|weeks|months)|timelines?|deadlines?|delivery (time|date)|urgent(ly)?|asap|kitn[ae] (din|time|samay|hafte|mahine)|kab tak|(in|within) (a|an|one|two|three|\d+) (days?|weeks?|months?))\b|कितन[ाे] (दिन|समय|टाइम)|कब तक/, entryFor("How long does development take?")],
  [/\bwhy (should|would|do) (i|we)\b.*\b(you|deadcode)\b|\bwhy (choose )?(you|deadcode)\b|\b(freelancers?|reviews?|testimonials?|trust\w*|genuine|legit\w*|scam|fraud|fake)\b/, whyUs],
  [/\b(compare|versus|vs|better than|difference between|or (a |an )?(shopify|wordpress|wix))\b/, REPLIES.comparison],
  [/\b(mobile apps?|android|ios|iphone|play ?store|app ?store|flutter|react native|phone apps?)\b/, REPLIES.mobileApp],
  [/\b(seo|search engines?|google rank\w*|rank\w* (on|in) google)\b/, REPLIES.seo],
  [/\b(logos?|branding|graphics?( design\w*)?|video editing|social media|digital marketing|(google|facebook|meta) ads?|content writing|copywriting|photography)\b/, REPLIES.notListed],
  [/\b(integrat\w+|connect \w+( \w+)? (to|with)|razorpay|paytm|phonepe|paypal|shiprocket|payment gateways?|google (analytics|sheets)|zoho|tally)\b/, REPLIES.integrations],
  [/\b(down|broken|hacked|crash\w*|not working|slow|band (ho|hai))\b.*\b(web ?site|site|app)\b|\b(web ?site|site|app)\b.*\b(down|broken|hacked|crash\w*|not working|slow|band (ho|hai))\b/, entryFor("How do I contact DeadCode Labs?")],
  [/\b(contracts?|agreements?|proposals?|terms( and conditions)?|t c)\b(?<!payment terms)/, REPLIES.terms],
  [/\b((is|are|keep) (my|our) data|data (safe|privacy|security)|privacy)\b/, REPLIES.data],
  [/\b(work|open|look|opens|works|looks)\b.*\b(on|in) (a |my |the )?(mobiles?|phones?|tablets?)\b|\b(mobile (friendly|responsive)|responsive)\b/, REPLIES.responsive],
  [/\b(redesign\w*|revamp\w*|(old|existing|current|purani) (web ?)?sites?)\b/, REPLIES.redesign],

  [/\b(international\w*|overseas|abroad|outside india|foreign\w*|usd|dollars?|usa|uk|uae|canada|australia|america\w*|(us|u s) (clients?|customers?|compan(y|ies)|based|market))\b/, entryFor("Do you accept international clients?")],
  [/\b(advance|deposit|upfront|invoice|bill|milestones?|payment (terms?|methods?|options?|modes?)|how (do|can|should) (i|we) pay|kaise pay|upi|gst|tax(es)?)\b/, entryFor("What are your payment terms?")],
  [/\b(saas)\b/, entryFor("How much does a custom SaaS application cost?")],
  [/\b(ai|automation|automate|chatbots?)\b/, entryFor("Do you provide AI automation?")],
  [/\b(minimum|cheapest|lowest|sabse (kam|sasta|sasti)|kam se kam)\b/, entryFor("What is the minimum website price in India?")],
  [/\b(which|what|konsa|kaunsa|kaun sa)\b.*\b(package|plan)s?\b|\b(package|plan)s\b/, planList],
  [/\bbusiness (web ?site|site)\b/, entryFor("How much does a business website cost?")],
  [/\b(quot(e|es|ation|ations)|estimate)\b/, entryFor("How do I request a custom quotation?")],
  [PRICE, entryFor("How much does a website cost?")],

  [/\b(start|begin|shuru)\b.*\b(project|website|work|kaam)\b|\b(project|website|kaam)\b.*\b(start|begin|shuru)\b/, entryFor("How can I start a project?")],
  [/\b(own|owns|ownership|source code|copyright)\b/, entryFor("Ownership")],
  [/\b(process|stages|steps|what happens (next|after)|kaise (kaam|kam)|(kaam|kam) kaise|how (do|does) (you|it|a project) (work|run))\b/, entryFor("How a project runs")],
  [/\b(contact|phone|whatsapp|email|call|human|(talk|speak|baat)( \w+){0,3} (to|with|person|someone|team|founder|kar\w*))\b|संपर्क|फ़?ोन|नंबर/, entryFor("How do I contact DeadCode Labs?")],
  [/\b(instagram|insta|linkedin|github|facebook|twitter|social (links?|profiles?|handles?))\b/, REPLIES.social],
  [/\b(founders?|owner|ceo|team|who (runs|founded|made|owns))\b/, entryFor("Team")],
  [/\b(registered|registration|msme|udyam)\b/, entryFor("Registration")],
  [/\b(tech|technolog(y|ies)|stack|frameworks?|wordpress|wix|php|laravel|react|next ?js|python|tools)\b/, tools],
  [/\b(e ?commerce|online (stores?|shops?)|shopping|shopify|sell( \w+){0,3} online)\b/, entryFor("E-Commerce Systems")],
  [WEB_APP, entryFor("Web Applications")],
  [/\b(want|need|looking for|can you|could you|will you|chahiye|banwan[aei]|banana|banani)\b.*\b(web ?site|site|landing page)\b|\b(web ?site|site|landing page)\b.*\b(chahiye|banwan[aei]|banana|banani)\b|\b(simple|basic|small|new) (web ?site|site)\b|\b(web ?site|site) for (my|our|a|an)\b|(वेबसाइट|साइट).*(चाहिए|बनवा|बनान)/, entryFor("How can I start a project?")],
  [/\b(who are you|about (you|deadcode|the studio|your (studio|company))|where are you|located|location|office)\b/, entryFor("About DEADCODE LABS")],
  [/\b(services?|what (all )?(do|can) you (do|offer|build|make))\b|सेवा|क्या (करते|बनाते)/, entryFor("What services do you offer?")],
];

/** "I don't want AI" is not a question about AI. */
const UNWANTED = /\b(don t|dont|do not|not|no|without|skip)( \w+){0,2} (ai|automation|chatbots?|saas|software|app|apps)\b/g;

function findEntry({ entries }: StudioKnowledge, title: string) {
  const matches = entries.filter((e) => normalise(e.title) === normalise(title));
  return matches.find((e) => e.category === "faq") ?? matches[0];
}

function entryFor(title: string) {
  return (knowledge: StudioKnowledge) => {
    const entry = findEntry(knowledge, title);
    return entry && describe(entry);
  };
}

/** Facts are written for the AI, so turn their addresses into links a visitor can use. */
const withLinks = (body: string) =>
  body.replace(/\s*Live: (https:\/\/\S+)\s*Case study: (\/\S+)$/, "\n\n[Read the case study]($2) or [visit the live site]($1).");

function describe(entry: KnowledgeEntry): string {
  if (entry.category === "faq") return entry.body;
  const more = entry.category === "service" ? "\n\nSee [all our services](/services) or [start a project](/start-a-project)." : "";
  return `**${entry.title}**: ${withLinks(entry.body)}${more}`;
}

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

const indian = ({ prices }: StudioKnowledge) => prices.filter((p) => p.market === "india" && p.price);
const NOT_FIXED = "These are starting prices and indicative ranges, not fixed quotations.";
const planLine = (p: PriceEntry) => `- **${p.plan}** (${p.price}): ${p.details.split(" Suited to: ")[0]}`;

function planList(knowledge: StudioKnowledge) {
  const plans = indian(knowledge);
  return plans.length ? `For projects in India:\n\n${plans.map(planLine).join("\n")}\n\n${NOT_FIXED} Tell our studio what you need and we'll suggest what fits.\n\n${QUOTE_LINK}` : undefined;
}

/** "What's in the starter plan?" The rupee plan answers unless only the dollar list has that name. */
function namedPlan(asked: string, knowledge: StudioKnowledge) {
  if (!/\b(plans?|packages?|includes?|included|kya milega|kya kya)\b/.test(asked)) return undefined;
  const names = [...new Set(asked.match(/\b(starter|professional|business|advanced|enterprise|premium)\b/g))].filter((n, _, all) => n !== "business" || all.length === 1);
  if (names.length > 1) return planList(knowledge);
  const [name] = names;
  const plan = name && [...knowledge.prices].sort((a, b) => a.market.localeCompare(b.market)).find((p) => p.price && normalise(p.plan).includes(name));
  return plan ? `**${plan.plan}** (${plan.price}, for projects ${plan.market === "india" ? "in India" : "outside India"}): ${plan.details}\n\nThis isn't a fixed list of inclusions. Your written proposal sets out exactly what you get.\n\n${QUOTE_LINK}` : undefined;
}

const UNITS: Record<string, number> = { k: 1e3, thousand: 1e3, hazar: 1e3, hazaar: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5 };

/** "My budget is ₹40,000": the plans that start within it. */
function withinBudget(question: string, knowledge: StudioKnowledge) {
  const text = question.toLowerCase();
  if (!/\bbudget\b|(₹|\brs\b|\binr\b|\brupees\b).*\b(get|enough|possible|milega|banegi|ban)\b|\b(get|build)\b.*(₹|\brs\b|\binr\b)/.test(text)) return undefined;
  const amounts = [...text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|haza+r|lakhs?|lacs?)?\b/g)].map(([, n, unit]) => Number(n.replaceAll(",", "")) * (UNITS[unit] ?? 1));
  const budget = Math.max(...amounts);
  if (!(budget >= 1000)) return undefined;
  const plans = indian(knowledge).filter((p) => Number(p.price!.match(/₹([\d,]+)/)?.[1].replaceAll(",", "")) <= budget);
  if (!plans.length) return entryFor("What is the minimum website price in India?")(knowledge);
  return `With a budget of ₹${budget.toLocaleString("en-IN")}, these plans start within it, for projects in India:\n\n${plans.map(planLine).join("\n")}\n\n${NOT_FIXED} The final figure depends on what you need.\n\n${QUOTE_LINK}`;
}

/** A project mentioned by name, however it is spaced: "fin flow", "cozy crafts". */
function namedProject(asked: string, projects: KnowledgeEntry[]) {
  const words = asked.split(" ");
  const joined = words.join("");
  return projects.find((p) => {
    const name = normalise(p.title);
    return words.includes(name.split(" ")[0]) || (name.length > 5 && joined.includes(name.replaceAll(" ", "")));
  });
}

function match(question: string, knowledge: StudioKnowledge): string | undefined {
  const asked = normalise(question);
  const exact = knowledge.entries.find((e) => e.category === "faq" && normalise(e.title) === asked);
  if (exact) return exact.body;
  if (GREETING.test(asked)) return GREETING_REPLY;
  if (THANKS.test(asked)) return REPLIES.thanks;
  if (asked.split(" ").length > MAX_TOPIC_WORDS) return undefined;

  const projects = knowledge.entries.filter((e) => e.category === "project");
  const project = namedProject(asked, projects);
  if (project) return describe(project);
  if (projects.length && PORTFOLIO.test(asked)) {
    const list = projects.map((p) => `- **${p.title}**: ${p.body.split(" Live: ")[0]}`).join("\n");
    return `Here is some of our work:\n\n${list}\n\n[See the case studies](/work)`;
  }

  // A dollar sign is punctuation, so it is gone from `asked`
  if (/\$\s?\d/.test(question)) return entryFor("Do you accept international clients?")(knowledge);
  const priced = withinBudget(question, knowledge) ?? namedPlan(asked, knowledge);
  if (priced) return priced;

  const wanted = asked.replace(UNWANTED, " ");
  for (const [pattern, answer] of TOPICS) {
    if (!pattern.test(wanted)) continue;
    // Web applications have their own price range
    const chosen = pattern === PRICE && WEB_APP.test(wanted) ? entryFor("How much does a custom SaaS application cost?") : answer;
    const reply = typeof chosen === "string" ? chosen : chosen(knowledge);
    if (reply) return reply;
  }
  return undefined;
}

export function offlineAnswer(question: string, knowledge: StudioKnowledge): string {
  const answer = match(question, knowledge);
  if (answer) return answer;
  if (normalise(question).split(" ").length <= MAX_TOPIC_WORDS) return HANDOFF;
  // A long message often ends with the actual question
  const questions = question.match(/[^.?!।\n]+\?/g) ?? [];
  for (const q of questions.reverse()) {
    const reply = match(q, knowledge);
    if (reply) return reply;
  }
  return LONG_HANDOFF;
}
