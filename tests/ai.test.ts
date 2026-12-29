import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { BUNDLED_KNOWLEDGE } from "@/data/studio-knowledge";
import { getClientCountry, getClientIp } from "@/lib/rate-limit";
import { createAssistant } from "@/lib/workroom/ai/assistant";
import { FREE_MODELS, gemini, msUntilQuotaReset } from "@/lib/workroom/ai/gemini";
import type { AiProvider, AiUnavailable } from "@/lib/workroom/ai/types";
import type { ChatMessage } from "@/lib/workroom/shared";

const realFetch = globalThis.fetch;
const KEY = "test-key-not-real";
let sent: { url: string; headers: Headers; body: { contents: { role: string; parts: { text: string }[] }[]; systemInstruction: unknown; generationConfig: unknown } }[] = [];

/** Stands in for Google: records each request and gives the answer the test describes. */
function google(answer: (signal: AbortSignal) => Response | Promise<Response>) {
  process.env.GEMINI_API_KEY = KEY;
  sent = [];
  globalThis.fetch = async (url, init) => {
    sent.push({ url: String(url), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) });
    return answer(init!.signal!);
  };
}
const encode = (text: string) => new TextEncoder().encode(text);
const event = (value: unknown) => `data: ${JSON.stringify(value)}\r\n\r\n`;
const said = (text: string, extra = {}) => event({ candidates: [{ content: { role: "model", parts: [{ text }] }, ...extra }] });
const sse = (...events: string[]) => new Response(events.join(""), { headers: { "content-type": "text/event-stream" } });
const failure = (code: number, status: string, details: unknown[] = [], message = "echo of priya@example.com") => Response.json({ error: { code, status, message, details } }, { status: code });

afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;
});

const question: ChatMessage[] = [{ role: "user", content: "What do you do?" }];
type Ask = ReturnType<typeof createAssistant>;
async function run(ask: Ask, { messages = question, country = "IN", signal = new AbortController().signal } = {}) {
  const reply = ask({ knowledge: BUNDLED_KNOWLEDGE, messages, country, signal });
  let text = "";
  for (;;) {
    const { value, done } = await reply.next();
    if (done) return { text, ending: value };
    text += value;
  }
}
const reasonOf = (promise: Promise<unknown>) => promise.then(() => "answered", (e: AiUnavailable) => e.reason ?? e.name);

test("a Gemini reply streams through, without its thinking", async () => {
  google(() => sse(event({ candidates: [{ content: { parts: [{ text: "private thoughts", thought: true }] } }] }), said("We build "), said("websites."), said("", { finishReason: "STOP" })));
  assert.deepEqual(await run(createAssistant(gemini)), { text: "We build websites.", ending: "complete" });
});

test("a reply split at any byte still reads correctly", async () => {
  const bytes = encode(said("₹15,000 — ") + said("हाँ", { finishReason: "STOP" }));
  google(() => new Response(new ReadableStream({ start(c) { for (const b of bytes) c.enqueue(new Uint8Array([b])); c.close(); } })));
  assert.equal((await run(createAssistant(gemini))).text, "₹15,000 — हाँ");
});

test("the request carries the key in a header only, the approved knowledge, and no private details", async () => {
  google(() => sse(said("ok", { finishReason: "STOP" })));
  const messages: ChatMessage[] = [
    { role: "user", content: "I'm at priya@example.com, 98765 43210. Budget ₹50,000" },
    { role: "assistant", content: "Email contact@deadcode.space or [WhatsApp](https://wa.me/919453824472)." },
    { role: "user", content: "My name is Priya Sharma" },
  ];
  await run(createAssistant(gemini), { messages });
  const [{ url, headers, body }] = sent;
  assert.equal(url, `https://generativelanguage.googleapis.com/v1beta/models/${FREE_MODELS[0]}:streamGenerateContent?alt=sse`);
  assert.equal(headers.get("x-goog-api-key"), KEY);
  const raw = JSON.stringify(body);
  assert.doesNotMatch(raw, /priya|sharma|98765|43210|test-key/i);
  assert.match(raw, /₹50,000/);
  assert.match(raw, /contact@deadcode\.space or \[WhatsApp\]\(https:\/\/wa\.me\/919453824472\)/);
  assert.match(JSON.stringify(body.systemInstruction), /Starting from ₹15,000[^]*studio_knowledge/);
  assert.deepEqual(body.contents.map((c) => c.role), ["user", "model", "user"]);
});

test("only free models are ever called", async () => {
  for (const [wanted, used] of [["gemini-4-carbon", FREE_MODELS[0]], ["gemini-4-neon", FREE_MODELS[0]], ["../evil", FREE_MODELS[0]], ["gemini-helium", "gemini-helium"]]) {
    google(() => sse(said("ok", { finishReason: "STOP" })));
    process.env.GEMINI_MODEL = wanted;
    await run(createAssistant(gemini));
    assert.ok(sent[0].url.includes(`/models/${used}:`), `${wanted} -> ${sent[0].url}`);
  }
});

test("nothing is sent without a key, or for visitors Google's free terms exclude", async () => {
  google(() => sse(said("ok", { finishReason: "STOP" })));
  for (const country of ["DE", "FR", "IE", "NO", "GB", "CH", "XX", "T1", ""]) assert.equal(await reasonOf(run(createAssistant(gemini), { country })), "region", country);
  delete process.env.GEMINI_API_KEY;
  assert.equal(await reasonOf(run(createAssistant(gemini))), "not_configured");
  assert.equal(sent.length, 0);
  process.env.GEMINI_API_KEY = KEY;
  for (const country of ["IN", "US", "AE", "AU"]) assert.equal(await reasonOf(run(createAssistant(gemini), { country })), "answered", country);
});

test("a limit from Google pauses live AI for as long as it asks", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-29T12:00:00Z") });
  google(() => failure(429, "RESOURCE_EXHAUSTED", [{ violations: [{ quotaId: "GenerateRequestsPerMinutePerProjectPerModel-FreeTier" }] }, { retryDelay: "34s" }]));
  const ask = createAssistant(gemini);
  assert.equal(await reasonOf(run(ask)), "rate_limited");
  google(() => sse(said("ok", { finishReason: "STOP" })));
  t.mock.timers.tick(33_000);
  assert.equal(await reasonOf(run(ask)), "rate_limited");
  assert.equal(sent.length, 0, "no request while paused");
  t.mock.timers.tick(2_000);
  assert.equal(await reasonOf(run(ask)), "answered");
});

test("the daily quota pauses live AI until it resets at midnight Pacific", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-29T20:00:00Z") }); // noon in California
  google(() => failure(429, "RESOURCE_EXHAUSTED", [{ violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }, { retryDelay: "10s" }]));
  const ask = createAssistant(gemini);
  assert.equal(await reasonOf(run(ask)), "daily_quota");
  google(() => sse(said("ok", { finishReason: "STOP" })));
  t.mock.timers.tick(11 * 3600_000);
  assert.equal(await reasonOf(run(ask)), "daily_quota");
  t.mock.timers.tick(3600_000 + 61_000);
  assert.equal(await reasonOf(run(ask)), "answered");
  assert.equal(msUntilQuotaReset(new Date("2026-07-01T06:59:00Z")), 120_000); // summer time
});

test("a refused key or project pauses; one refused question does not", async () => {
  const cases: [Response, boolean][] = [
    [failure(400, "INVALID_ARGUMENT", [{ reason: "API_KEY_INVALID" }]), true],
    [failure(403, "PERMISSION_DENIED", [{ reason: "FREE_TIER_VERIFICATION_REQUIRED" }]), true],
    [failure(404, "NOT_FOUND"), true],
    [failure(400, "INVALID_ARGUMENT"), false],
  ];
  for (const [response, pauses] of cases) {
    const ask = createAssistant(gemini);
    google(() => response);
    const error = await run(ask).then(() => null, (e: AiUnavailable) => e);
    assert.equal(error?.reason, "rejected");
    assert.doesNotMatch(`${error?.message} ${error?.detail}`, /priya/, "the provider's message is not kept");
    google(() => sse(said("ok", { finishReason: "STOP" })));
    assert.equal(await reasonOf(run(ask)), pauses ? "rejected" : "answered");
  }
});

test("outages, dropped connections and nonsense are all reported as unreachable", async () => {
  const answers: (() => Response)[] = [
    () => failure(503, "UNAVAILABLE"),
    () => new Response("<html>bad gateway</html>", { status: 502 }),
    () => { throw new TypeError("fetch failed"); },
    () => sse("data: not json\n\n"),
    () => sse(),
    () => sse(said("", { finishReason: "STOP" })),
    () => sse(said("half a")),
    () => sse(event({ error: { code: 503, status: "UNAVAILABLE" } })),
  ];
  for (const answer of answers) {
    google(answer);
    assert.equal(await reasonOf(run(createAssistant(gemini))), "unreachable", String(answer));
  }
});

test("safety blocks and cut-off replies are told apart", async () => {
  google(() => sse(event({ promptFeedback: { blockReason: "PROHIBITED_CONTENT" } })));
  assert.equal(await reasonOf(run(createAssistant(gemini))), "blocked");
  google(() => sse(said("Well, "), said("", { finishReason: "SAFETY" })));
  assert.equal((await run(createAssistant(gemini))).ending, "blocked");
  google(() => sse(said("A long "), said("answer", { finishReason: "MAX_TOKENS" })));
  assert.equal((await run(createAssistant(gemini))).ending, "cut_short");
});

const hang = (signal: AbortSignal, first = "") =>
  new Response(new ReadableStream({ start(c) { if (first) c.enqueue(encode(first)); signal.addEventListener("abort", () => c.error(signal.reason)); } }));

test("silence, a stall and an endless reply each time out", async () => {
  google((signal) => hang(signal));
  assert.equal(await reasonOf(run(createAssistant(gemini, { firstTextMs: 40 }))), "timeout");
  google((signal) => hang(signal, said("Hello")));
  assert.equal(await reasonOf(run(createAssistant(gemini, { idleMs: 40 }))), "timeout");
  google((signal) => new Response(new ReadableStream({ start(c) { const t = setInterval(() => c.enqueue(encode(said("more "))), 10); signal.addEventListener("abort", () => { clearInterval(t); c.error(signal.reason); }); } })));
  assert.equal(await reasonOf(run(createAssistant(gemini, { totalMs: 80 }))), "timeout");
});

test("a visitor who leaves does not pause live AI for the next one", async () => {
  const ask = createAssistant(gemini);
  const leaving = new AbortController();
  google((signal) => hang(signal));
  const pending = reasonOf(run(ask, { signal: leaving.signal }));
  setTimeout(() => leaving.abort(), 20);
  assert.equal(await pending, "AbortError");
  google(() => sse(said("ok", { finishReason: "STOP" })));
  assert.equal(await reasonOf(run(ask)), "answered");
});

test("live replies are capped per minute", async () => {
  google(() => sse(said("ok", { finishReason: "STOP" })));
  const ask = createAssistant(gemini, { perMinute: 2 });
  assert.deepEqual([await reasonOf(run(ask)), await reasonOf(run(ask)), await reasonOf(run(ask))], ["answered", "answered", "site_limit"]);
  assert.equal(sent.length, 2);
});

test("another provider works through the same interface, with the same protection", async () => {
  let received = "";
  const other: AiProvider = {
    name: "Other",
    isConfigured: () => true,
    servesCountry: () => true,
    async *stream({ messages }) {
      received = messages[0].content;
      yield "Hello";
      return "complete";
    },
  };
  assert.deepEqual(await run(createAssistant(other), { messages: [{ role: "user", content: "I'm a@b.com" }] }), { text: "Hello", ending: "complete" });
  assert.equal(received, "I'm [email removed]");
});

test("Cloudflare's visitor headers count only when the connection is Cloudflare's", () => {
  const from = (ip: string) => new Request("https://deadcode.space", { headers: { "x-forwarded-for": ip, "cf-connecting-ip": "203.0.113.9", "cf-ipcountry": "DE", "x-vercel-ip-country": "SG" } });
  assert.deepEqual([getClientIp(from("162.158.1.1")), getClientCountry(from("162.158.1.1"))], ["203.0.113.9", "DE"]);
  assert.deepEqual([getClientIp(from("2606:4700::1")), getClientCountry(from("2606:4700::1"))], ["203.0.113.9", "DE"]);
  assert.deepEqual([getClientIp(from("198.51.100.7")), getClientCountry(from("198.51.100.7"))], ["198.51.100.7", "SG"]);
  // Cloudflare without a country must not fall back to where Cloudflare is
  assert.equal(getClientCountry(new Request("https://deadcode.space", { headers: { "x-forwarded-for": "162.158.1.1", "x-vercel-ip-country": "SG" } })), "");
  assert.deepEqual([getClientIp(new Request("http://localhost")), getClientCountry(new Request("http://localhost"))], ["unknown", ""]);
});

test("addresses in one IPv6 network count as one visitor", () => {
  const key = (ip: string) => getClientIp(new Request("https://deadcode.space", { headers: { "x-forwarded-for": "162.158.1.1", "cf-connecting-ip": ip } }));
  assert.equal(key("2001:db8:1:2::1"), key("2001:0DB8:1:2:ffff:abcd:1:9"));
  assert.notEqual(key("2001:db8:1:2::1"), key("2001:db8:1:3::1"));
  assert.equal(key("2001:db8::1"), "2001:db8:0:0::/64");
  assert.equal(key("::ffff:203.0.113.9"), "203.0.113.9");
  assert.equal(key("203.0.113.9"), "203.0.113.9");
});
