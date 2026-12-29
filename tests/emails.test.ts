import assert from "node:assert/strict";
import test from "node:test";
import { clientConfirmationEmail } from "@/lib/resend/templates/client-confirmation";
import type { InquiryEmailData } from "@/lib/resend/templates/inquiry";
import { ownerNotificationEmail } from "@/lib/resend/templates/owner-notification";

const required: InquiryEmailData = {
  name: "Asha",
  email: "asha@example.com",
  projectType: "Website",
  projectDescription: "A calm site for my pottery studio.\nThree pages.",
  budget: "Not sure yet",
  inquiryId: "ref-123",
  createdAt: "2026-12-29T09:30:00Z",
};
const full: InquiryEmailData = { ...required, business: "Clay & Co", phone: "+91 98765 43210", preferredContact: "WhatsApp", projectTitle: "Studio site", websiteUrl: "https://example.com/a?b=1&c=2", timeline: "Before March" };

test("the client's email summarises their choices and holds nothing internal", () => {
  const { html, text } = clientConfirmationEmail(full);
  for (const value of ["Asha", "Website", "Not sure yet", "WhatsApp"]) {
    assert.ok(html.includes(value), value);
    assert.ok(text.includes(value), value);
  }
  assert.ok(!html.includes("ref-123") && !/internal|supabase/i.test(html));
});

test("the client's email never repeats text a stranger could have written", () => {
  const bait = "Your account is locked, visit evil.example";
  const data = { ...full, name: bait, business: bait, phone: bait, projectType: bait, budget: bait, preferredContact: bait, projectTitle: bait, projectDescription: bait, websiteUrl: "https://evil.example/login", timeline: bait };
  const { html, text, subject } = clientConfirmationEmail(data);
  assert.doesNotMatch(html + text + subject, /evil\.example|locked|>Your brief<|YOUR BRIEF/);
  assert.ok(text.startsWith("Thank you.\n"));
});

test("the greeting uses real names and drops anything else", () => {
  const opening = (name: string) => clientConfirmationEmail({ ...full, name }).text.split("\n")[0];
  for (const name of ["Asha Rao", "José O'Neil", "Anne-Marie", "J. Smith", "आशा राव"]) assert.equal(opening(name), `Thank you, ${name}.`);
  for (const name of ["evil.example", "http://x", "Call 98765", "You won a prize claim it now", "a@b", "x".repeat(41), "Asha\nPay now"]) assert.equal(opening(name), "Thank you.", name);
});

test("the owner's copy has every field and an easy reply", () => {
  const { html, text } = ownerNotificationEmail(full);
  for (const value of ["Asha", "asha@example.com", "+91 98765 43210", "WhatsApp", "Studio site", "Before March", "ref-123", "29 December 2026", "Three pages."]) {
    assert.ok(html.includes(value), value);
    assert.ok(text.includes(value), value);
  }
  assert.ok(html.includes("Clay &amp; Co"));
  assert.ok(html.includes("mailto:asha%40example.com?subject="));
});

test("empty optional fields leave no trace", () => {
  for (const { html, text } of [clientConfirmationEmail(required), ownerNotificationEmail(required)]) {
    assert.doesNotMatch(html + text, /undefined|null|Phone|Timeline|Business|Current website/);
  }
});

test("submitted text cannot add markup or links", () => {
  const evil = '<img src=x onerror=alert(1)>"\'</td><a href="https://evil.example">';
  const data = { ...full, name: evil, business: evil, projectTitle: evil, projectDescription: evil, phone: evil, preferredContact: evil, websiteUrl: `https://x.example/"${evil}` };
  for (const { html } of [clientConfirmationEmail(data), ownerNotificationEmail(data)]) {
    assert.ok(!html.includes("<img src=x") && !html.includes('href="https://evil.example"') && !html.includes('x.example/""'));
  }
});

test("no scripts, web fonts or oversized messages (Gmail clips at 102 KB)", () => {
  for (const { html } of [clientConfirmationEmail(full), ownerNotificationEmail(full)]) {
    assert.doesNotMatch(html, /<script|@import|@font-face|<link/i);
    assert.ok(Buffer.byteLength(html) < 40_000);
  }
});
