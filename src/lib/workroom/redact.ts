import { MAIN_WHATSAPP, QUOTE_WHATSAPP, STUDIO_EMAIL, UDYAM_REGISTRATION } from "@/data/business";
import { projects } from "@/data/projects";

/**
 * Takes private details out of a message before it goes to an outside AI
 * service. It errs towards removing too much, but prices, budgets and dates
 * must survive or the answers stop making sense.
 *
 * Patterns can't recognise everything: a name or address written in passing
 * will get through, which is why the chat also asks visitors not to share them.
 */

const digits = (text: string) => text.replace(/\D/g, "");
/** The studio's own published numbers: phones with and without the country code, and its registration. */
const STUDIO_NUMBERS = new Set([
  ...[MAIN_WHATSAPP, QUOTE_WHATSAPP].flatMap(({ url }) => [digits(url), digits(url).slice(-10)]),
  UDYAM_REGISTRATION.split("-").at(-1),
]);

/** Published project links, whose "?" or "#" part is needed to open the right page. */
const PROJECT_LINKS = new Set(projects.flatMap((p) => p.liveUrl ?? []));

const DATE = /^(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/. ]\d{1,2}[-/. ]\d{4})$/;
/** "30000 - 35000": two round amounts, which no phone number looks like. */
const BUDGET_RANGE = /^\d{2,6}00\s?[-–/]\s?\d{2,6}00$/;
/** "5000000": one round amount of up to nine digits. */
const ROUND_AMOUNT = /^\d{3,5}0000$/;

function longNumber(match: string): string {
  const text = match.trim();
  if (STUDIO_NUMBERS.has(digits(text)) || DATE.test(text) || BUDGET_RANGE.test(text) || ROUND_AMOUNT.test(text)) return match;
  return "[number removed]";
}

const NUMBER_WORD = "(?:zero|one|two|three|four|five|six|seven|eight|nine|double|triple|oh)";

type Rule = [RegExp, string | ((match: string, ...groups: string[]) => string)];

/** In order: a later rule sees what the earlier ones left. */
const RULES: Rule[] = [
  // Keys and tokens
  [/-----BEGIN [^-]+-----[\s\S]*?(?:-----END [^-]+-----|$)/g, "[secret removed]"],
  [/\b(?:sk|pk|rk|re|whsec|gh[a-z]|github_pat|glpat|xox[a-z]|sbp|vcp)[-_][\w-]{10,}/gi, "[secret removed]"],
  [/\b(?:AIza[\w-]{20,}|AKIA[A-Z0-9]{12,}|eyJ[\w-]{8,}\.[\w.-]+)/g, "[secret removed]"],
  // Links keep their page but lose sign-in details and anything after "?" or "#", unless they are our own projects'
  [/\b(https?:\/\/)[^\s/@]+@/gi, "$1"],
  [/\b(https?:\/\/[^\s?#]+)[?#][^\s)]*/gi, (match, page) => (PROJECT_LINKS.has(match) ? match : page)],
  // Email addresses, plain and disguised
  [/[\p{L}\p{N}._%+'-]{1,64}@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu, (match) => (match.toLowerCase() === STUDIO_EMAIL ? match : "[email removed]")],
  [/[\w.+-]{1,64}\s*(?:[[(]\s*at\s*[\])]|\s+at\s+)\s*[\w-]+\s*(?:[[(]\s*dot\s*[\])]|\s+dot\s+)\s*[a-z]{2,}(?:\s+dot\s+[a-z]{2,})?/gi, "[email removed]"],
  // UPI addresses: name@bank
  [/[\w.-]{2,64}@[a-z][a-z0-9]{1,}\b(?!\.)/gi, "[payment address removed]"],
  // Passwords and codes, when labelled
  [/\b(password|passcode|passwd|pwd|otp|cvv|cvc|upi pin|atm pin|pin)(\s*(?:is|hai|:|=|-)\s*)(?!\[)\S+/gi, "$1$2[secret removed]"],
  [/\b(api key|secret key|access token|secret|token)(\s*[:=]\s*)(?!\[)\S+/gi, "$1$2[secret removed]"],
  [/\b(password|passcode|passwd|pwd|otp|cvv|cvc|pin)(\s+)(?=\S*\d)(?!\[)\S+/gi, "$1$2[secret removed]"],
  // Indian tax, identity and bank codes
  [/\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]\b/gi, "[tax number removed]"],
  [/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[tax number removed]"],
  [/\b[A-Z]{4}0(?=[A-Z\d]*\d)[A-Z\d]{6}\b/gi, "[bank code removed]"],
  [/\b(?:[A-Z]{3}\d{7}|[A-Z]\d{7})\b/gi, "[ID number removed]"],
  // Personal facts, when labelled
  [/\b(date of birth|dob|born on)(\W{1,3}(?:is\s+)?)[^,.;\n]{4,30}/gi, "$1$2[date removed]"],
  [/\b(pin ?code|postal code|zip(?: code)?)(\W{1,3}(?:is\s+)?)\d[\d -]{3,9}/gi, "$1$2[removed]"],
  [/\b((?:my|our|home|delivery|billing|postal)\s+address)(\s*(?:is|hai|:|-)\s*)[^\n]+/gi, "$1$2[address removed]"],
  [/\b([Mm]y (?:full )?name is|[Mm]yself|[Mm]era naam|[Mm]era name)(\s+)\p{L}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,3}/gu, "$1$2[name removed]"],
  [/^(\s*(?:full )?name\s*[:=]\s*)[^\n,]+/gim, "$1[name removed]"],
  // Phone, card, Aadhaar and account numbers: seven or more digits, however they are spaced
  [/(?<![\p{L}\p{N}₹$€£.,]|\p{L}-|(?:rs\.?|inr|usd)\s?)[+(]{0,2}\p{Nd}(?:[ \t()./–-]{0,3}\p{Nd}){6,}/giu, longNumber],
  [new RegExp(`\\b${NUMBER_WORD}(?:[\\s,-]+${NUMBER_WORD}){6,}\\b`, "gi"), "[number removed]"],
  // Anything else that looks machine-made: 24 or more characters mixing letters and digits
  [/(?<![\w/.-])(?=[\w-]*\d)(?=[\w-]*[a-z])[\w-]{24,}/gi, "[secret removed]"],
];

export function redact(text: string): string {
  // Long runs of spaces would make the patterns slow. Line breaks stay: some patterns need the start of a line
  const compact = text.replace(/\s{4,}/g, (run) => (/[\n\r\u2028\u2029]/.test(run) ? "\n" : "   "));
  return RULES.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement as string), compact);
}
