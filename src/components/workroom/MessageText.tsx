import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { FaGooglePlay, FaWhatsapp } from "react-icons/fa6";
import { MAIN_WHATSAPP, QUOTE_WHATSAPP } from "@/data/business";
import { projects } from "@/data/projects";
import { SITE_URL } from "@/lib/seo";

/** A project's own site may be linked to any page; on Google Play, only the project's listing. */
const PROJECT_HOSTS = projects.flatMap((p) => (p.liveUrl && !p.onGooglePlay ? [new URL(p.liveUrl).host] : []));
const APP_LISTINGS = projects.flatMap((p) => (p.liveUrl && p.onGooglePlay ? [p.liveUrl] : []));

/** Links only go to this site, the studio's contact details and its live projects. */
function safeHref(raw: string): string | null {
  if (/^\/(?![/\\])/.test(raw)) return raw;
  if (raw === "mailto:contact@deadcode.space") return raw;
  try {
    const url = new URL(raw);
    if (url.origin === SITE_URL) return `${url.pathname}${url.hash}`;
    if (url.origin + url.pathname === MAIN_WHATSAPP.url) return MAIN_WHATSAPP.url;
    // Always the studio's own prefilled message, whatever text the reply carried
    if (url.origin + url.pathname === QUOTE_WHATSAPP.url) return QUOTE_WHATSAPP.href;
    if (url.protocol === "https:" && (PROJECT_HOSTS.includes(url.host) || APP_LISTINGS.includes(url.href))) return url.href;
  } catch {
    /* not a link */
  }
  return null;
}

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s)]+[^\s).,!?])|(contact@deadcode\.space)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, label, target, url, email] = match;
    out.push(text.slice(last, match.index));
    last = match.index + whole.length;
    if (bold) {
      out.push(<strong key={match.index} className="font-semibold">{bold}</strong>);
      continue;
    }
    const href = safeHref(target ?? url ?? `mailto:${email}`);
    const content = label ?? url?.replace(/^https:\/\/|\/$/g, "") ?? email;
    const className = "font-semibold text-accent underline underline-offset-[3px] [overflow-wrap:anywhere]";
    if (!href) out.push(content);
    else if (href === QUOTE_WHATSAPP.href || (label && APP_LISTINGS.includes(href))) {
      const Icon = href === QUOTE_WHATSAPP.href ? FaWhatsapp : FaGooglePlay;
      out.push(
        <a key={match.index} href={href} target="_blank" rel="noopener noreferrer" className="clay-btn my-1 inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-full px-5 py-2.5 text-[15px] font-semibold leading-tight">
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {label ?? "Get a quotation on WhatsApp"}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      );
    }
    else if (href.startsWith("/")) out.push(<Link key={match.index} href={href} className={className}>{content}</Link>);
    else out.push(<a key={match.index} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className={className}>{content}</a>);
  }
  out.push(text.slice(last));
  return out;
}

/** The small part of Markdown the concierge writes: paragraphs, bullets, bold and links. */
export function MessageText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) {
      blocks.push({ list: false, lines: [] });
      continue;
    }
    const list = /^\s*[-•]\s+/.test(line);
    const current = blocks.at(-1);
    if (current && current.list === list && current.lines.length) current.lines.push(line);
    else blocks.push({ list, lines: [line] });
  }
  return (
    <div className="space-y-2.5">
      {blocks.filter((b) => b.lines.length).map((block, i) =>
        block.list ? (
          <ul key={i} className="list-disc space-y-1 pl-5 marker:text-accent">
            {block.lines.map((line, l) => <li key={l}>{inline(line.replace(/^\s*[-•]\s+/, ""))}</li>)}
          </ul>
        ) : (
          <p key={i}>
            {block.lines.map((line, l) => <Fragment key={l}>{l > 0 && <br />}{inline(line)}</Fragment>)}
          </p>
        )
      )}
    </div>
  );
}
