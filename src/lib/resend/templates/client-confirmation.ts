import { MAIN_WHATSAPP, REFUND_POLICY, STUDIO_EMAIL } from "@/data/business";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { BUDGET_OPTIONS, CONTACT_METHODS, PROJECT_TYPES } from "@/types/project-inquiry";
import type { InquiryEmailData } from "./inquiry";
import { button, card, details, escapeHtml, heading, hero, layout, link, paragraph, textRows, type Row } from "./layout";

const NEXT_STEPS = [
  "We read your brief and note anything we need to clarify.",
  "We contact you with questions or a suggested direction.",
  "You receive a written proposal with scope, timeline and price.",
];

/**
 * Nobody has proved they own this address, so the email must never carry text a
 * stranger wrote: that would let anyone send messages from the studio's domain.
 * Only the form's own options are repeated; anything else is left out.
 */
const chosen = (value: string | undefined, options: readonly string[]) => options.find((option) => option === value);

const summary = (d: InquiryEmailData): Row[] => [
  { label: "Project type", value: chosen(d.projectType, PROJECT_TYPES) },
  { label: "Budget", value: chosen(d.budget, BUDGET_OPTIONS) },
  { label: "Preferred contact", value: chosen(d.preferredContact, CONTACT_METHODS) },
];

/** Greets by name only when it reads like one: no links, digits or sentences. */
function greeting(name: string) {
  const clean = name.trim().replace(/ +/g, " ");
  const isName = clean.length <= 40 && clean.split(" ").length <= 4 && /^[\p{L}\p{M}'’ -]+(\. ?)?[\p{L}\p{M}'’ -]*$/u.test(clean) && !/\.\S/.test(clean);
  return isName ? `Thank you, ${clean}.` : "Thank you.";
}

const TERMS = "Prices on our website are starting prices and indicative ranges. Your written proposal sets the final amount.";

/** Sent to the address given on the form. */
export function clientConfirmationEmail(d: InquiryEmailData) {
  const thanks = greeting(d.name);
  const answers = summary(d).filter((row) => row.value);
  const steps = NEXT_STEPS.map((step, i) => paragraph(`<strong style="color:#3C2F3A;">${i + 1}.</strong>&nbsp; ${step}`)).join("");
  const html = layout({
    title: "We've received your project brief",
    preview: "Your brief is with the studio. Here's what happens next.",
    rows: [
      hero({ tone: "light", eyebrow: "Brief received", title: thanks, image: "/email/brief.png" }),
      card(paragraph("Your project brief has reached the studio. We'll read it properly before we reply, so our first message is about your project.")),
      ...(answers.length ? [card(heading("Your brief") + details(answers))] : []),
      card(heading("What happens next") + steps + button(`${SITE_URL}/work`, "See our recent work")),
      card(heading("Before you pay") + paragraph(TERMS) + paragraph(`${REFUND_POLICY.statement} ${REFUND_POLICY.law} ${link(`${SITE_URL}${REFUND_POLICY.path}`, "Read the refund policy")}`)),
      card(
        heading("Something to add?") +
          paragraph(`Email ${link(`mailto:${STUDIO_EMAIL}`, STUDIO_EMAIL)} or message us on WhatsApp at ${link(MAIN_WHATSAPP.url, MAIN_WHATSAPP.label)}.`)
      ),
    ],
    footer: `${SITE_NAME}<br>Digital product studio, Mirzapur, India. Working online with clients everywhere.<br>${link(SITE_URL, "deadcode.space")}<br><br>You received this because a project brief was sent with ${escapeHtml(d.email)} on our website. If that wasn't you, you can ignore this email.`,
  });

  const text = `${thanks}

Your project brief has reached the studio. We'll read it properly before we reply, so our first message is about your project.

${answers.length ? `YOUR BRIEF\n${textRows(answers)}\n\n` : ""}WHAT HAPPENS NEXT
${NEXT_STEPS.map((step, i) => `${i + 1}. ${step}`).join("\n")}

BEFORE YOU PAY
${TERMS}
${REFUND_POLICY.statement} ${REFUND_POLICY.law}
${SITE_URL}${REFUND_POLICY.path}

SOMETHING TO ADD?
Email ${STUDIO_EMAIL} or message us on WhatsApp: ${MAIN_WHATSAPP.url}

${SITE_NAME}
Digital product studio, Mirzapur, India
${SITE_URL}

You received this because a project brief was sent with this address on our website. If that wasn't you, you can ignore this email.`;

  return { subject: "We've received your project brief — DEADCODE LABS", html, text };
}
