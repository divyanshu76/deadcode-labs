/** What THE WORKROOM says about DukaanX, and that nothing about FinFlow comes back. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { projects } from "@/data/projects";
import { BUNDLED_KNOWLEDGE, withoutRetired, type StudioKnowledge } from "@/data/studio-knowledge";
import { offlineAnswer } from "@/lib/workroom/offline";
import { buildSystemPrompt } from "@/lib/workroom/prompt";
import { updateSql } from "../scripts/knowledge-seed";

const LISTING = "https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx";
const BUTTON = `[Download DukaanX on Google Play](${LISTING})`;
const chat = (questions: string[], knowledge = BUNDLED_KNOWLEDGE) => offlineAnswer(questions.map((content) => ({ role: "user", content })), knowledge);

/** Something only the right approved answer says. */
const M = {
  what: /our own Android app for running a shop/, problem: /separate notebooks/, features: /With DukaanX you can/, manage: /Enter your shop's name/, bills: /scan, search or type each item/, scan: /phone's camera/,
  udhaar: /ledger for each customer/, stock: /Stock goes down when you save a bill/, buying: /what you buy from each supplier/, profit: /The profit is an estimate/, upi: /only records how a customer paid/, offline: /works fully offline/,
  backup: /save a backup file/, pdf: /makes PDF invoices/, hindi: /available in English and Hindi, including/, get: /Android 7\.0 or later/, free: /free to install, with no in-app purchases/, who: /designed and developed by us/, forWhom: /owners of small retail shops/,
  unknown: /isn't among the published features/, figures: /don't publish user, download/, support: /tell us what happened/,
};

const QUESTIONS: [string, RegExp][] = [
  ["What is DukaanX?", M.what], ["dukaanx", M.what], ["dukan x kya hai", M.what], ["dookaanx ke baare mein batao", M.what], ["dukaan-ex", M.what], ["what is dukaan", M.what], ["दुकानएक्स क्या है", M.what],
  ["What does DukaanX do?", M.features], ["What are its main features?", M.features], ["dukanx ke features kya kya hai", M.features],
  ["What problem does DukaanX solve?", M.problem], ["DukaanX ka fayda kya hai", M.problem], ["DukaanX kiske liye hai", M.forWhom],
  ["How can I manage my shop with DukaanX?", M.manage], ["How can I manage my shop?", M.manage], ["dukaanx kaise use kare", M.manage],
  ["Can I create bills?", M.bills], ["dukaan x me bill kaise banaye", M.bills], ["do you have a billing app for shops", M.bills], ["क्या दुकान एक्स में बिल बना सकते हैं", M.bills],
  ["Does it support barcode scanning?", M.scan], ["DukaanX barcod scaner", M.scan], ["Can I manage customer udhaar?", M.udhaar], ["dukaanx me udhar ka hisab rakh sakte hai", M.udhaar],
  ["Can I manage my inventory?", M.stock], ["dukaanx se stock manage hota hai kya", M.stock], ["does DukaanX record suppliers", M.buying], ["kya main dukaanx se munafa dekh sakta hu", M.profit],
  ["Does it process UPI payments?", M.upi], ["does DukaanX transfer money to my bank", M.upi], ["क्या DukaanX से UPI पेमेंट होता है", M.upi],
  ["Does it work without internet?", M.offline], ["Can it work offline?", M.offline], ["dukaanx offlne chalta hai", M.offline], ["bina internet ke chalega kya", M.offline],
  ["does DukaanX need an account", M.backup], ["can DukaanX make a pdf", M.pdf], ["is DukaanX in hindi", M.hindi],
  ["Is it available on Android?", M.get], ["Where can I download it?", M.get], ["How can I download the app?", M.get], ["Is DukaanX available on Google Play?", M.get], ["does DukaanX have an iPhone version", M.get], ["dukaanx kaise download kare", M.get],
  ["Is DukaanX free?", M.free], ["dukaanx ki price kya hai", M.free], ["Who developed DukaanX?", M.who], ["dukaanx kisne banaya", M.who],
  ["can DukaanX print bills on a thermal printer", M.unknown], ["does DukaanX support GST billing", M.unknown], ["does DukaanX do weather forecasts", M.unknown],
  ["how many customers does DukaanX have", M.figures], ["how much revenue does DukaanX make", M.figures], ["DukaanX is not working", M.support],
  ["Hi, I run a small kirana shop in my town and want to know, does DukaanX support barcode scanning and does it work without internet", /works fully offline[^]*phone's camera/],
];

test("DukaanX questions get the approved answer in English, Hinglish and Hindi", () => {
  for (const [question, expected] of QUESTIONS) assert.match(chat([question]), expected, question);
});

test("follow-ups stay on DukaanX without naming it", () => {
  const chats: [string, RegExp][][] = [
    [["What is DukaanX?", M.what], ["What features does it have?", M.features], ["Does it work offline?", M.offline], ["Where can I download it?", M.get], ["is it free", M.free], ["who made it", M.who], ["does it support Tally?", M.unknown], ["tell me more", M.features]],
    [["dukan x kya hai", M.what], ["isme kya kya features hai", M.features], ["hindi me hai kya", M.hindi], ["paise lagte hai kya", M.free], ["kahan se download karu", M.get]],
    [["दुकान एक्स क्या है", M.what], ["क्या यह बिना इंटरनेट के चलता है", M.offline], ["क्या इसमें उधार लिख सकते हैं", M.udhaar], ["क्या यह फ्री है", M.free], ["किसने बनाया", M.who]],
    // Something else in between, then back
    [["What is DukaanX?", M.what], ["how much does a website cost?", /₹15,000/], ["what is your refund policy", /non-refundable/], ["who is the founder", /Divyanshu/], ["what about reports", M.profit]],
    [["What is DukaanX?", M.what], ["do you accept UPI", /need to be confirmed/], ["how do I contact you", /General questions/]],
    [["What is DukaanX?", M.what], ["thanks", /welcome/], ["does it scan barcodes", M.scan], ["yes", M.get]],
  ];
  for (const turns of chats) turns.forEach(([question, expected], i) => assert.match(chat(turns.slice(0, i + 1).map(([q]) => q)), expected, question));
});

test("a shop is not DukaanX, and building one is still a service question", () => {
  for (const question of ["mujhe apni dukaan ke liye website chahiye", "online dukaan banwani hai", "dukan ka saman online bechna hai", "meri dukan ke liye app banwana hai", "dukaan app banwana hai", "I want a fine flow on my site", "do you take UPI?", "can you build a billing system", "do you build inventory software", "I need an android app for my store", "main udhar rehta hun", "invoice milega kya"])
    assert.doesNotMatch(chat([question]), /DukaanX/, question);
  assert.match(chat(["can you build an app like DukaanX for me"]), /Native Android/);
});

test("download answers carry one button to the official listing", () => {
  assert.equal(projects.find((p) => p.title === "DukaanX")?.liveUrl, LISTING);
  for (const question of ["What is DukaanX?", "How can I download DukaanX?", "is DukaanX free and where can I download it"]) assert.equal(chat([question]).split(BUTTON).length, 2, question);
  for (const [question] of QUESTIONS) for (const [, href] of chat([question]).matchAll(/\]\((https:\/\/play[^)]+)\)/g)) assert.equal(href, LISTING, question);
});

test("DukaanX is never said to move money, and no figures are invented", () => {
  const facts = BUNDLED_KNOWLEDGE.entries.filter((e) => /DukaanX/.test(e.title));
  assert.ok(facts.length > 15);
  for (const { title, body } of facts) {
    if (/process|transfer|bank/i.test(body)) assert.match(body, /doesn't process UPI payments, transfer money or connect to your bank/, title);
    assert.doesNotMatch(body, /₹|\d+[,\d]* (users|customers|shops|downloads)/, title);
  }
  assert.match(buildSystemPrompt(BUNDLED_KNOWLEDGE), /never say it processes payments/);
});

test("FinFlow is never described, even if its old row is published again", () => {
  const old = { category: "project", title: "FinFlow", body: "A financial analytics dashboard. Live: https://fin-flow-saa-s-analytics-dashboard.vercel.app/ Case study: /work/finflow" } as const;
  const stale: StudioKnowledge = { ...BUNDLED_KNOWLEDGE, entries: [old, ...BUNDLED_KNOWLEDGE.entries] };
  assert.deepEqual(withoutRetired(stale), BUNDLED_KNOWLEDGE);
  assert.match(readFileSync("src/lib/workroom/knowledge.ts", "utf8"), /withoutRetired\(await cachedKnowledge\(\)\)/);
  for (const question of ["What is the FinFlow project?", "tell me about fin flow", "finflo live link", "FinFlow price", "फिनफ्लो क्या है"]) {
    const reply = chat([question], stale);
    assert.match(reply, /no longer part of our featured work[^]*current featured product is DukaanX/, question);
    assert.doesNotMatch(reply, /financial|analytics|vercel\.app|\/work\/finflow/, question);
  }
  assert.match(chat(["What is FinFlow?", "where can I download it?"]), M.get);
  assert.doesNotMatch(JSON.stringify(BUNDLED_KNOWLEDGE), /fin ?flow/i);
  for (const question of ["show me your portfolio", "what have you made", "do you build dashboards"]) assert.doesNotMatch(chat([question]), /FinFlow/);
});

test("the update SQL hides FinFlow and deletes nothing", () => {
  assert.match(updateSql(), /set published = false\s+where category = 'project' and published and title in \('FinFlow'\);/);
  assert.doesNotMatch(updateSql(), /^\s*(delete|drop|truncate|alter|grant|create)\b/im);
});

test("scrollbars are hidden without switching scrolling off", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /\* \{\s*scrollbar-width: none;/);
  assert.match(css, /\*::-webkit-scrollbar \{\s*display: none;/);
  assert.doesNotMatch(css.match(/html \{[^}]*\}/)?.[0] ?? "", /overflow/);
});
