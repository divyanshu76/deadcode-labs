import type { InquiryEmailData } from "./inquiry";
import { button, card, details, formatDate, heading, hero, layout, paragraph, quote, textRows, type Row } from "./layout";

/** Sent to the studio's notification inbox. Replying goes to the client (Reply-To is set by the route). */
export function ownerNotificationEmail(d: InquiryEmailData) {
  const reply = `mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent("Your project brief to DEADCODE LABS")}`;
  const project: Row[] = [
    { label: "Project type", value: d.projectType },
    { label: "Project title", value: d.projectTitle },
    { label: "Budget", value: d.budget },
    { label: "Timeline", value: d.timeline },
    { label: "Current website", value: d.websiteUrl, href: d.websiteUrl },
  ];
  const client: Row[] = [
    { label: "Name", value: d.name },
    { label: "Business", value: d.business },
    { label: "Email", value: d.email, href: `mailto:${encodeURIComponent(d.email)}` },
    { label: "Phone", value: d.phone, href: `tel:${d.phone?.replace(/[^\d+]/g, "")}` },
    { label: "Prefers to be contacted by", value: d.preferredContact },
  ];
  const record: Row[] = [
    { label: "Submitted", value: formatDate(d.createdAt) },
    { label: "Reference", value: d.inquiryId },
    { label: "Source", value: "Website project form" },
  ];

  const html = layout({
    title: "New project inquiry",
    preview: `${d.projectType}, ${d.budget}. ${d.projectDescription.slice(0, 90)}`,
    rows: [
      hero({ tone: "dark", eyebrow: "New project inquiry", title: `${d.name} · ${d.projectType} · ${d.budget}` }),
      card(heading("Client") + details(client) + button(reply, "Reply to the client") + `<div style="height:14px;line-height:14px;">&nbsp;</div>` + paragraph("Pressing Reply in your inbox also goes straight to them.")),
      card(heading("Project") + details(project)),
      card(heading("What they wrote") + quote(d.projectDescription)),
      card(heading("Record") + details(record)),
    ],
    footer: "Internal notification from deadcode.space. The brief is saved in Supabase, in the project_inquiries table.",
  });

  const text = `NEW PROJECT INQUIRY

CLIENT
${textRows(client)}

PROJECT
${textRows(project)}

WHAT THEY WROTE
${d.projectDescription}

RECORD
${textRows(record)}

Reply to this email to answer the client directly.`;

  return { subject: "New Project Inquiry — DEADCODE LABS", html, text };
}
