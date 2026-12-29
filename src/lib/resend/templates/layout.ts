import { PALETTE } from "@/lib/design-tokens";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

/**
 * Building blocks for the studio's emails: warm clay cards made from tables and
 * inline styles. Rounded corners, gradients and shadows are extras; clients
 * without them (Outlook on Windows) fall back to flat, solid cards.
 */

const FONT = "'Plus Jakarta Sans',Manrope,Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const INK_SOFT = "#5F454F";
/** Muted Rose, darkened just enough to carry white text. */
const BUTTON = "#7B505A";

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, "<br>");

export function formatDate(iso: string) {
  return `${new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short" })} IST`;
}

export interface Row {
  label: string;
  value?: string | null;
  href?: string;
}

const filled = (rows: Row[]) => rows.filter((row) => row.value?.trim());

export const link = (href: string, label: string) => `<a href="${escapeHtml(href)}" style="color:${BUTTON};font-weight:600;text-decoration:underline;white-space:nowrap;">${escapeHtml(label)}</a>`;

/** Accepts HTML: escape anything a visitor wrote before passing it in. */
export const paragraph = (html: string) => `<p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:1.65;color:${INK_SOFT};">${html}</p>`;

export const heading = (text: string) => `<h2 style="margin:0 0 16px;font-family:${FONT};font-size:19px;line-height:1.3;font-weight:700;color:${PALETTE.mauve};">${escapeHtml(text)}</h2>`;

export const quote = (text: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#F3DDD2" style="background-color:#F3DDD2;border-radius:18px;padding:18px 20px;font-family:${FONT};font-size:16px;line-height:1.65;color:${PALETTE.mauve};word-break:break-word;overflow-wrap:anywhere;">${multiline(text)}</td></tr></table>`;

/** Label above value on every screen, so nothing has to shrink on a phone. Empty rows are left out. */
export function details(rows: Row[]) {
  const cells = filled(rows).map(({ label, value, href }, i) => {
    const text = multiline(value!);
    const border = i ? `border-top:1px solid #E8CFC4;` : "";
    return `<tr><td style="${border}padding:12px 0;font-family:${FONT};">
<div style="font-size:13px;line-height:1.4;color:${PALETTE.plum};">${escapeHtml(label)}</div>
<div style="margin-top:3px;font-size:16px;line-height:1.5;font-weight:600;color:${PALETTE.mauve};word-break:break-word;overflow-wrap:anywhere;">${href ? `<a href="${escapeHtml(href)}" style="color:${BUTTON};text-decoration:underline;">${text}</a>` : text}</div>
</td></tr>`;
  });
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${cells.join("")}</table>`;
}

export const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td align="center" bgcolor="${BUTTON}" style="background-color:${BUTTON};border-radius:999px;box-shadow:0 8px 18px -8px rgba(60,47,58,0.55);"><a href="${escapeHtml(href)}" style="display:inline-block;padding:15px 28px;font-family:${FONT};font-size:16px;line-height:1.25;font-weight:700;color:#FBF0E9;text-decoration:none;border-radius:999px;">${escapeHtml(label)}</a></td></tr></table>`;

export const card = (html: string) =>
  `<tr><td style="padding:0 0 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="card" bgcolor="${PALETTE.ivory}" style="background-color:${PALETTE.ivory};background-image:linear-gradient(150deg,#FFF8F3,#F8E6DC);border-radius:28px;border:1px solid #F7E3D9;box-shadow:0 16px 30px -18px rgba(110,78,88,0.45);padding:30px 32px;">${html}</td></tr></table></td></tr>`;

interface HeroOptions {
  tone: "light" | "dark";
  eyebrow: string;
  title: string;
  image?: string;
}

/** The opening card. The dark tone marks internal mail so it is never mistaken for the client's copy. */
export function hero({ tone, eyebrow, title, image }: HeroOptions) {
  const dark = tone === "dark";
  const base = dark ? PALETTE.plum : PALETTE.dusty;
  const gradient = dark ? `${PALETTE.plum},${PALETTE.mauve}` : `#E3BFB3,#CFA197`;
  const ink = dark ? PALETTE.ivory : PALETTE.mauve;
  return `<tr><td style="padding:0 0 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="card" bgcolor="${base}" style="background-color:${base};background-image:linear-gradient(150deg,${gradient});border-radius:28px;box-shadow:0 18px 34px -18px rgba(60,47,58,0.55);padding:32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="font-family:${FONT};color:${ink};">
<div style="font-size:15px;line-height:1.4;font-weight:600;color:${dark ? PALETTE.peach : ink};">${escapeHtml(eyebrow)}</div>
<h1 class="title" style="margin:8px 0 0;font-family:${FONT};font-size:30px;line-height:1.18;font-weight:800;letter-spacing:-0.02em;color:${ink};word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(title)}</h1>
</td>${image ? `<td class="art" width="112" valign="middle" align="right" style="padding-left:16px;"><img src="${SITE_URL}${image}" width="104" height="104" alt="" style="display:block;width:104px;height:104px;border:0;"></td>` : ""}</tr></table>
</td></tr></table></td></tr>`;
}

/** Wraps rows (`hero`, `card`) in the page. `preview` is the line shown beside the subject in an inbox. */
export function layout({ title, preview, rows, footer }: { title: string; preview: string; rows: string[]; footer: string }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>
body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table,td{mso-table-lspace:0;mso-table-rspace:0}
@media (max-width:520px){.card{padding:24px 20px!important;border-radius:24px!important}.title{font-size:25px!important}.art{width:76px!important;padding-left:10px!important}.art img{width:72px!important;height:72px!important}}
</style>
</head>
<body style="margin:0;padding:0;background-color:${PALETTE.peach};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PALETTE.peach}" style="background-color:${PALETTE.peach};"><tr><td align="center" style="padding:28px 14px 36px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 6px 20px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:12px;"><img src="${SITE_URL}/email/mark.png" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border:0;border-radius:11px;"></td>
<td style="font-family:${FONT};font-size:17px;font-weight:800;letter-spacing:0.01em;"><a href="${SITE_URL}" style="color:${PALETTE.mauve};text-decoration:none;">${SITE_NAME}</a></td>
</tr></table></td></tr>
${rows.join("\n")}
<tr><td style="padding:10px 8px 0;font-family:${FONT};font-size:14px;line-height:1.7;color:${INK_SOFT};">${footer}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;
}

/** Plain-text version of a list of details. */
export const textRows = (rows: Row[]) =>
  filled(rows)
    .map(({ label, value }) => `${label}: ${value}`)
    .join("\n");
