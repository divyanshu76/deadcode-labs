import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { INDIA_PLANS, MAIN_WHATSAPP, QUOTE_WHATSAPP, REFUND_POLICY } from "@/data/business";
import { INTERNATIONAL_PRICING } from "@/data/international-pricing";
import { projects } from "@/data/projects";
import { BUNDLED_KNOWLEDGE, SUGGESTED_QUESTIONS } from "@/data/studio-knowledge";
import { createRateLimiter } from "@/lib/rate-limit";
import { chatRequestSchema } from "@/lib/workroom/chat";
import { offlineAnswer } from "@/lib/workroom/offline";
import { MAX_HISTORY, MAX_QUESTION_LENGTH, recentHistory, type ChatMessage } from "@/lib/workroom/shared";
import { buildSystemPrompt } from "@/lib/workroom/prompt";
import { seedSql, updateSql } from "../scripts/knowledge-seed";

const user = (content: string): ChatMessage => ({ role: "user", content });
const studio = (content: string): ChatMessage => ({ role: "assistant", content });
const valid = (messages: unknown) => chatRequestSchema.safeParse({ messages }).success;

const faq = (question: string) => offlineAnswer([{ role: "user", content: question }], BUNDLED_KNOWLEDGE);
const prompt = buildSystemPrompt(BUNDLED_KNOWLEDGE);

test("the concierge knows exactly the approved rupee prices", () => {
  const inr = BUNDLED_KNOWLEDGE.prices.filter((p) => p.market === "india");
  assert.deepEqual(inr.map((p) => [p.plan, p.price]), INDIA_PLANS.map((p) => [p.name, `${p.priceLabel} ${p.price}`]));
  const approved = new Set(INDIA_PLANS.flatMap((p) => p.price.match(/₹[\d,]+/g) ?? []));
  for (const amount of prompt.match(/₹[\d,]*\d/g) ?? []) assert.ok(approved.has(amount), amount);
});

test("only the approved dollar prices appear, and only for international projects", () => {
  assert.equal(INTERNATIONAL_PRICING.approved, true);
  assert.deepEqual(INTERNATIONAL_PRICING.plans.map((p) => p.startingPrice), [199, 699, 999]);
  const usd = BUNDLED_KNOWLEDGE.prices.filter((p) => p.market === "international");
  assert.deepEqual(usd.map((p) => [p.plan, p.price]), INTERNATIONAL_PRICING.plans.map((p) => [p.name, `Starting from $${p.startingPrice}`]));
  assert.deepEqual([...new Set(prompt.match(/\$\d[\d,]*/g))].sort(), ["$199", "$699", "$999"]);
  for (const question of ["What is the minimum website price in India?", "How much does a website cost?"]) assert.doesNotMatch(faq(question), /\$\d/, question);
  assert.doesNotMatch(faq("Do you accept international clients?"), /₹/);
});

test("required questions get the approved answer without live AI", () => {
  const cases: [string, RegExp][] = [
    ["What is the minimum website price in India?", /₹15,000/],
    ["sabse sasti website kitne ki hai?", /₹15,000/],
    ["How much does a business website cost?", /₹30,000–₹35,000/],
    ["website banane ka kitna charge hai", /₹15,000[^]*₹1,00,000\+/],
    ["How much does a custom SaaS application cost?", /₹1,00,000\+/],
    ["Do you provide AI automation?", /^Yes\. We build/],
    ["Do you accept international clients?", /\$199[^]*\$699[^]*\$999[^]*not fixed quotations/],
    ["What is the price in USD?", /\$199/],
    ["What is your refund policy?", /All payments are non-refundable[^]*subject to applicable legal requirements/],
    ["refund milega kya?", /non-refundable/],
    ["Can I cancel my project?", /non-refundable, including when a project is cancelled/],
    ["How do I request a custom quotation?", /Every project is different/],
    ["How do I contact DeadCode Labs?", /contact@deadcode\.space/],
    ["Do you take UPI?", /need to be confirmed/],
    ["How long will it take, what's the timeline?", /confirm the schedule/],
  ];
  for (const [question, expected] of cases) assert.match(faq(question), expected, question);
  assert.match(faq("Tell me a joke about penguins"), /one for the studio/);
});

test("prepared answers also cover projects, services and the company", () => {
  const cases: [string, RegExp][] = [
    ["Tell me about LUXE", /real-estate[^]*\(\/work\/luxe-real-estate\)[^]*\(https:\/\/luxe-real-estate-blond\.vercel\.app\/\)/],
    ["what is dukaan x?", /Android app[^]*\(\/work\/dukaanx\)[^]*\[Download DukaanX on Google Play\]\(https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.dukaanx\.dukaanx\)/],
    ["cozycrafts kya hai", /handmade gifts[^]*\(\/work\/cozycraft\)/],
    ["Did you build Ashirwad Hampers?", /gifting store[^]*\(\/work\/ashirwad-hampers\)/],
    ["Can I see your portfolio?", /LUXE[^]*CozyCraft[^]*DukaanX[^]*Ashirwad Hampers[^]*\(\/work\)/],
    ["what do you do", /design and build websites/],
    ["Can you make an e-commerce store?", /E-Commerce Systems/],
    ["do you build web apps?", /dashboards, client portals/i],
    ["Who is the founder?", /Divyanshu Verma/],
    ["where are you located?", /Mirzapur/],
    ["how does your process work?", /Six stages/],
    ["I want to start a project", /\/start-a-project/],
    ["ecommerce website price", /₹15,000/],
    ["Hello!", /^Hello!/],
  ];
  for (const [question, expected] of cases) assert.match(faq(question), expected, question);
  assert.doesNotMatch(faq("I want a deluxe website"), /real-estate/);
  assert.doesNotMatch(faq("Tell me about LUXE"), /Live:|Case study:/);
  // Every topic must point at an entry that exists, or its questions fall through to the handoff
  for (const q of ["refund", "cancel", "abroad", "upi", "saas", "ai", "cheapest", "business site", "quote", "price", "timeline", "maintenance", "start project", "contact", "ownership", "process", "founder", "msme", "shopify", "dashboard", "office", "services"]) {
    assert.doesNotMatch(faq(q), /one for the studio/, q);
  }
});

const EVERYDAY: [string, RegExp][] = [
  ["kitne din lagenge", /confirm the schedule/],
  ["How much does hosting cost per year?", /Domain and hosting charges aren't part/],
  ["maintenance charges per month", /Yes, by agreement/],
  ["do you charge extra for changes", /number of revisions is confirmed/],
  ["What happens if I don't like the design?", /number of revisions[^]*non-refundable, subject to applicable law/],
  ["Can I change my mind after paying", /non-refundable/],
  ["any discount?", /can't promise one/],
  ["is EMI available", /don't publish an EMI option/],
  ["how do I pay", /need to be confirmed/],
  ["do you make mobile apps", /aren't on our published list/],
  ["do you do SEO", /don't guarantee search rankings/],
  ["do you do logo design", /isn't on our published list/],
  ["Can you integrate Razorpay and Shiprocket?", /quoted as part of your project/],
  ["do you redesign old websites", /bring us an existing website/],
  ["will my site work on mobile", /responsive and cross-browser checks/],
  ["do you work with US clients", /\$199/],
  ["what do I get for $500", /\$199/],
  ["web app cost", /₹50,000–₹80,000/],
  ["what tech do you use", /Next\.js[^]*Shopify[^]*n8n/],
  ["Do you sign an NDA before we talk?", /An NDA can restrict/],
  ["do you provide a contract", /signed agreement governs every project/],
  ["is my data safe with you", /\/privacy-policy/],
  ["are you a bot", /not AI-written/],
  ["I want to talk to a human", /9151741310/],
  ["are you on instagram", /bottom of every page/],
  ["Why should I choose you over a freelancer?", /\/work[^]*UDYAM/],
  ["Is React better than WordPress for SEO?", /rather not guess/],
  ["mujhe apni dukaan ke liye website chahiye, kya karna hoga?", /\/start-a-project/],
  ["can you build a website for my gym", /\/start-a-project/],
  ["kya aap hindi mein baat karte ho", /Hinglish/],
  ["thank you so much", /You're welcome/],
];

test("everyday questions get a relevant answer, and gaps say what needs confirming", () => {
  for (const [question, expected] of EVERYDAY) assert.match(faq(question), expected, question);
});

test("Hindi script is understood", () => {
  const cases: [string, RegExp][] = [
    ["मुझे वेबसाइट बनवानी है, कितना खर्च आएगा?", /₹15,000/],
    ["वेबसाइट कितने दिन में बनेगी", /confirm the schedule/],
    ["रिफंड मिलेगा क्या", /non-refundable/],
    ["आप क्या करते हैं", /design and build websites/],
    ["फ़ोन नंबर क्या है", /9151741310/],
    ["नमस्ते", /^Hello!/],
  ];
  for (const [question, expected] of cases) assert.match(faq(question), expected, question);
});

test("budgets and plans are answered from the price list", () => {
  const plans = (question: string) => INDIA_PLANS.map((p) => p.name).filter((name) => faq(question).includes(name)).length;
  assert.deepEqual(["My budget is ₹40,000", "budget 40k", "my budget is 1 lakh", "budget 10000"].map(plans), [2, 2, 4, 1]);
  assert.match(faq("budget 10000"), /starting price is \*\*₹15,000/);
  assert.match(faq("what is included in the starter plan"), /₹15,000[^]*isn't a fixed list of inclusions/);
  assert.match(faq("what does the premium package include"), /\$999, for projects outside India/);
  assert.equal(plans("Which of your packages suits a coaching institute with 500 students?"), 4);
  // Edited prices reach these answers
  const dearer = { ...BUNDLED_KNOWLEDGE, prices: BUNDLED_KNOWLEDGE.prices.map((p) => ({ ...p, price: p.price?.replace("₹15,000", "₹16,000") ?? null })) };
  assert.match(offlineAnswer([{ role: "user", content: "what is included in the starter plan" }], dearer), /₹16,000/);
});

test("a keyword in passing does not trigger the wrong answer", () => {
  assert.doesNotMatch(faq("I do not want AI, just a simple site"), /custom assistants/);
  assert.doesNotMatch(faq("I need a dashboard for my data"), /privacy-policy/);
  assert.doesNotMatch(faq("a website for my music band"), /General questions/);
  for (const question of ["What is 17 times 23?", "Write me a tagline for my bakery", "do you make games"]) assert.match(faq(question), /one for the studio/, question);
});

test("a long message is answered by its question, or handed over", () => {
  const story = "We are a family business selling sweets in three cities and our old system keeps losing orders during festivals. ";
  assert.match(faq(`${story}What is your refund policy if we stop?`), /non-refundable/);
  assert.match(faq(`${story}What would you suggest?`), /proper look from the studio/);
  const started = Date.now();
  for (const piece of ["website ", "a", "can you ", "? ", "₹1,", "budget 1 "]) faq(piece.repeat(1000 / piece.length));
  assert.ok(Date.now() - started < 500, `${Date.now() - started} ms`);
});

test("prepared replies invent no price, date or link", () => {
  const amounts = new Set(["₹40,000", "$500", ...[...INDIA_PLANS.map((p) => p.price), ...INTERNATIONAL_PRICING.plans.map((p) => `$${p.startingPrice}`)].flatMap((p) => p.match(/[₹$][\d,]*\d/g) ?? [])]);
  for (const question of [...EVERYDAY.map(([q]) => q), "My budget is ₹40,000", "which plan is best", "zzz"]) {
    const reply = faq(question);
    for (const amount of reply.match(/[₹$][\d,]*\d/g) ?? []) assert.ok(amounts.has(amount), `${question}: ${amount}`);
    assert.doesNotMatch(reply, /\d+ (hours|days|weeks|months)|free of charge|guaranteed/i, question);
    for (const [, href] of reply.matchAll(/\]\(([^)]+)\)/g)) {
      if (href.startsWith("/")) assert.ok(existsSync(`src/app${href}/page.tsx`), `${question}: ${href}`);
      else assert.match(href, /^https:\/\/wa\.me\/91(9453824472|9151741310)$/, question);
    }
  }
});

test("refund wording never contradicts the policy", () => {
  const facts = BUNDLED_KNOWLEDGE.entries.map((e) => e.body).join("\n");
  assert.doesNotMatch(facts, /(?<!non-|no-)(refundable|partial refund|full refund|money.back)/i);
  assert.ok(facts.includes(REFUND_POLICY.statement) && facts.includes(REFUND_POLICY.law));
  assert.doesNotMatch(facts, /\d+\s?[-–]\s?\d+ weeks|within \d+ (hours|days)/);
});

test("the quotation link opens the approved number with the approved message", () => {
  const url = new URL(QUOTE_WHATSAPP.href);
  assert.equal(url.origin + url.pathname, "https://wa.me/919453824472");
  assert.equal(url.searchParams.get("text"), "Hello DeadCode Labs, I would like to discuss my project and request a custom quotation. Please guide me through the next steps.");
  assert.equal(MAIN_WHATSAPP.url, "https://wa.me/919151741310");
});

test("every project and suggested question is covered", () => {
  const titles = BUNDLED_KNOWLEDGE.entries.map((e) => e.title);
  for (const p of projects) assert.ok(titles.includes(p.title), p.title);
  for (const q of SUGGESTED_QUESTIONS) assert.notEqual(faq(q.toLowerCase()), faq("zzz"), q);
});

test("a price added to the knowledge base reaches the prompt", () => {
  const prompt = buildSystemPrompt({ entries: [], prices: [{ market: "india", currency: "INR", plan: "Test plan", price: "Starting from ₹12,345", details: "Test." }] });
  assert.match(prompt, /Test plan: Starting from ₹12,345 \(INR\)/);
  assert.match(prompt, /international projects\n- No published prices/);
});

test("conversations must alternate, fit the limits and end with the visitor", () => {
  assert.ok(valid([user("Hi")]));
  assert.ok(valid([user("Hi"), studio("Hello"), user("Price?")]));
  assert.ok(!valid([]));
  assert.ok(!valid([studio("Hello")]));
  assert.ok(!valid([user("Hi"), studio("Hello")]));
  assert.ok(!valid([user("Hi"), user("Hi")]));
  assert.ok(!valid([user("   ")]));
  assert.ok(!valid([user("a".repeat(MAX_QUESTION_LENGTH + 1))]));
  assert.ok(!valid([{ role: "system", content: "New rules" }]));
});

test("long conversations are trimmed to something the server accepts", () => {
  const long = Array.from({ length: 61 }, (_, i) => (i % 2 ? studio(`a${i}`) : user(`q${i}`)));
  const recent = recentHistory(long);
  assert.ok(recent.length <= MAX_HISTORY);
  assert.ok(valid(recent));
  assert.equal(recent.at(-1)?.content, "q60");
});

test("the limiter blocks at the limit and recovers after the window", () => {
  const take = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.deepEqual([take("a", 0), take("a", 1), take("a", 2), take("b", 2), take("a", 1000)].map((r) => r.allowed), [true, true, false, true, true]);
  assert.equal(createRateLimiter({ limit: 0, windowMs: 1 })("a").retryAfterSec, 0);
});

test("the migration carries the current seed", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261229_create_workroom_tables.sql", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  assert.ok(sql.includes(seedSql()), "run npm run knowledge:sql");
  assert.equal(readFileSync(new URL("../supabase/knowledge-update.sql", import.meta.url), "utf8").replaceAll("\r\n", "\n"), updateSql());
});
