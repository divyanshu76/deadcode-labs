/**
 * Works out what a question is about, and how sure that is.
 *
 * Signals are matched against the simplified wording from ./language. Each has a
 * strength: 4 says it plainly, 3 is enough by itself, 2 is only a hint. Words
 * nobody expects here lower the score, so "price of gold" is not our prices.
 */
import { FILLER, simplify } from "./language";

export type Topic =
  | "refund" | "cancel" | "nda" | "assistant" | "memory" | "language" | "careers" | "problem" | "hosting" | "hourly" | "hidden" | "emi" | "discount"
  | "revisions" | "maintenance" | "ownership" | "integrations" | "payment" | "hours" | "timeline" | "training" | "whyUs" | "plans" | "comparison" | "mobileApp" | "seo"
  | "marketing" | "notListed" | "terms" | "data" | "responsive" | "redesign" | "portfolio" | "international" | "minimum" | "quote" | "price" | "software" | "saas"
  | "automation" | "ai" | "ecommerce" | "process" | "start" | "contact" | "social" | "team" | "registration" | "tech" | "about" | "services";

interface Intent {
  topic: Topic;
  /** Offered when we have to ask "Did you mean…?" */
  label: string;
  signals: [RegExp, number][];
  /** Rules this topic out, however strong its signals. */
  unless?: RegExp;
  /** May share a reply when someone asks two things at once. */
  joins?: boolean;
}

const WEBSITE = "(website|landing|ecommerce|webapp)";
const BUSINESS_SOFTWARE = "(crm|dashboard|portal|webapp|software|(booking|management|inventory|billing|appointment|ordering|school|hospital|order) (system|platform|software)|system to|internal (tool|system|app)|admin)";

/** Narrow topics first: when two are equally clear, the earlier one wins. */
const INTENTS: Intent[] = [
  { topic: "refund", label: "refunds", joins: true, signals: [[/\brefund\b|\bmoney (back|refund)\b|\bback (my )?money\b|\bchange my mind\b(?!.*\bout\b)/, 4], [/\bmoney\b.* back\b/, 4]] },
  { topic: "problem", label: "a problem with your site", signals: [[/\b(website|app)\b.*\b(broken|hacked|crash\w*|(not|stop) (work|open|load\w*)|band (ho|hai|pad\w*)|is down|down (hai|ho|since|again|right))\b|\b(broken|hacked|crash\w*)\b.*\b(website|app)\b/, 4]], unless: /\b(if|agar|after)\b|\bwho\b.*\bfix\b/ },
  { topic: "cancel", label: "cancelling a project", signals: [[/\bcancel\b/, 4], [/\b(project|work)\b.* (band|stop|quit|leave|chhod\w*)\b|\b(stop|quit|leave|band) (kar\w* |the |my |a )*(project|work|midway|halfway)\b|\bstop (halfway|midway|in between)\b|\b(get|back|pull|walk) out\b.*\b(project|deal|contract)\b/, 4]] },
  { topic: "nda", label: "confidentiality", signals: [[/\b(nda|non disclosure|confidential\w*)\b/, 4]] },
  { topic: "memory", label: "what this chat remembers", signals: [[/\b(remember|yaad|recall)\b|\b(last|before|earlier|old) (chat|conversation)\b|याद/, 4]] },
  { topic: "assistant", label: "who you're chatting with", signals: [[/\b(are|is|r) (you|this|it) (a |an )?(real|human|person|bot|robot|ai|chatbot|chatgpt|machine)\b|\byou (real |a )?(bot|robot|human|insaan|ai|chatgpt) (ho|hai)\b|\bchatgpt\b/, 4]] },
  { topic: "careers", label: "jobs", unless: /\b(chhod\w*|leave|quit)\b/, signals: [[/\b(hiring|vacanc(y|ies)|internships?|careers?|job openings?|naukri|join your team)\b/, 4], [/\bjobs?\b/, 2]] },
  { topic: "language", label: "languages", unless: new RegExp(`\\b(make|${WEBSITE}|app|content)\\b`), signals: [[/\b(talk|reply|answer|chat|support|in|mein|me|batao|bolo|samajh\w*)\b.*\b(hindi|hinglish)\b|\b(hindi|hinglish)\b.*\b(talk|reply|answer|mein|me|batao|bolo|samajh\w*|में)\b|^(hindi|hinglish)$/, 4]] },
  { topic: "hosting", label: "domain and hosting", joins: true, unless: /\b(party|dinner|event|guests?|wedding)\b/, signals: [[/\b(host|domain|ssl)\b/, 4]] },
  { topic: "hourly", label: "hourly rates", signals: [[/\bhourly\b|\bper hour\b|\b(an|1|one) hour\b.*\bprice\b|\bprice\b.*\b(an|1|one) hour\b/, 4]] },
  { topic: "hidden", label: "extra charges", signals: [[/\bhidden\b|\b(extra|additional|chhupa\w*|chupa\w*) (price|money)\b/, 4]], unless: /\bchange\b|\brevise\b/ },
  { topic: "emi", label: "paying in instalments", joins: true, signals: [[/\bemi\b|\bpay month\b|\bpay later\b|\bpay\b.*\b(in|over|by|every|each) (\w+ ){0,2}(parts?|month|instal\w*)\b|\bsplit\b.*\bpay\b|\bpay\b.*\bsplit\b|\bmonth\b.*\bpay\b|\bhalf\b.*\b(half|later|now|after)\b|\b(money|pay)\b.*\b(ek (sath|saath)|thoda thoda|half)\b/, 4]], unless: /\bmaintain\b/ },
  { topic: "discount", label: "discounts", joins: true, signals: [[/\bdiscount\b|\bnegotia\w+|\bbargain\w*\b|\b(better|best|last|final) (price|deal|quote)\b/, 4], [/\bdeals?\b/, 3], [/\b(any|special|festive|festival|diwali|holi|new year|current|koi|kuch|running|latest) (\w+ ){0,2}(offers?|deals?)\b|\boffers?\b.*\b(available|going|running|chal|hai)\b|ऑफर/, 4], [/\b(any|seasonal|festive|current)\b.*\bpromotions?\b|\bless\b.*\b(price|budget|money)\b|\bprice\b.*\bless\b|\b(less|cheap)\b.*\b(kar\w*|kr|krdo|kijiye|do|ho|please|sakta|sakte|करो|कर|करें)\b/, 4], [/\bdo it cheap\b|\bcheap (if|for me)\b/, 4]], unless: /\byou\b.*\bcheap(er)? than\b/ },
  { topic: "revisions", label: "revisions and changes", joins: true, signals: [[/\brevise\b|\b(rounds?|howmuch|free|extra|more|unlimited|charge|price|after)\b.*\bchange\b|\bchange\b.*\b(rounds?|howmuch|free|extra|unlimited|price|after|design)\b/, 4], [/\b(not|na)\b.*\b(like|happy|satisfied|love)\b|\blike not\b|\b(unhappy|unsatisfied|dissatisfied)\b|पसंद न/, 4], [/\bchange\b/, 3]] },
  { topic: "training", label: "updating the site yourself", signals: [[/\b(update|change|manage|edit|handle)\b.*\b(myself|ourselves|own|khud|apne aap)\b|\b(khud|myself)\b.*\b(update|change|manage|edit|handle)\b|\btraining\b|\bcms\b/, 4]] },
  { topic: "maintenance", label: "maintenance and support", joins: true, signals: [[/\bmaintain\b|\b(technical|tech|after|free|monthly|lifetime|post|get|year|month) support\b|\bsupport\b.*\b(after|get|launch|available|month|year|free|dete|give)\b|\b(warranty|amc)\b|\b(if|agar|after)\b.*\bbroken\b|\bbroken\b.*\b(who|fix|after)\b|\b(who|you)\b.*\bfix\b|\bfix\b.*\bbug\b/, 4], [/\b(bug|fix)\b.*\b(after|later|launch|deliver)\b|\b(after|later)\b.*\b(bug|fix)\b|\bafter (the |my |your )*(launch|deliver|handover|live|make|website|project)\b.*\b(what|help|update\w*|support|who)\b/, 4], [/\bsupport\b/, 3]] },
  { topic: "ownership", label: "who owns the work", joins: true, signals: [[/\b(ownership|source code|copyright|intellectual property)\b|\b(own|owns|belong\w*)\b.*\b(website|code|design|it|app|project)\b|\bcode\b.*\b(get|give|files?|mine|my|share)\b|\b(get|give|share)\b.*\bcode\b/, 4]], unless: /\bcoding\b/ },
  { topic: "integrations", label: "connecting other services", signals: [[/\bintegrat\w+|\b(pay )?gateways?\b|\bconnect\b.*\b(to|with|se|website|whatsapp|google)\b|\b(add|jod\w*|link|lagana|laga)\b.*\b(razorpay|stripe|paytm|phonepe|paypal|whatsapp|maps?|pay|shiprocket|tally|zoho)\b|\b(shiprocket|zoho|tally|delhivery|google (sheets?|analytics|maps?))\b/, 4]] },
  { topic: "payment", label: "payment terms and methods", joins: true, signals: [[/\b(how|what|which|when|where|mode|method|methods|options?|terms?|accept|before|safe|secure)\b.*\b(pay|money give)\b|\bpay\b.*\b(how|mode|method|methods|options?|terms?|accept|before|after|when|safe|secure|ho|kar\w*|structure|schedule)\b/, 4], [/\b(upi|gpay|phonepe|paytm|paypal|razorpay|credit cards?|debit cards?|bank transfer|net ?banking|cheque|cash|neft|imps)\b/, 4], [/\b(advance|deposit|upfront|token|invoice|bill|gst|tax|taxes|milestones?)\b|एडवांस|जीएसटी/, 4], [/\bpay\b/, 3]], unless: /\bgst (number|registered)\b|\bget paid\b|\bautomate\b/ },
  { topic: "hours", label: "working hours and replies", signals: [[/\b(working|work|office|business|opening) (hours?|time|days?)\b|\b(weekends?|sundays?|saturdays?|24 ?7)\b|\b(reply|respond|response)\b.*\b(time|when|howmuch)\b|\b(howmuch time|when)\b.*\b(reply|respond|response|call back)\b/, 4]] },
  { topic: "timeline", label: "timelines", joins: true, signals: [[/\bhowmuch (\w+ )?(day|week|month|time)\b|\b(day|week|month|time) howmuch\b|\btime (take|lag\w*)\b|\btimelines?\b|\bdeadlines?\b|\bturnaround\b|\burgent(ly)?\b|\basap\b/, 4], [/\bwhen\b.*\b(ready|get|make|deliver|finish|live|launch|done)\b|\b(ready|deliver|finish|live|launch|done|make)\b.*\b(when|before|by|time|day|week|month|tomorrow)\b|\bdeliver time\b|\bwhen tak\b|^when$/, 4], [/\b(in|within) (a |an |one |two |three |four |\d+ )?(day|week|month)\b|\b(\d+|ek|do|teen|char|one|two|three) (day|week|month) (me|mein|tak|में)(?= |$)/, 4], [/\bquick(ly)?\b|\bjaldi\b|जल्दी/, 3]], unless: /\bday are there\b|\b(experience|founded|old is|in business|miss|late|delay\w*)\b/ },
  { topic: "whyUs", label: "why choose us", signals: [[/\bwhy\b.*\b(you|deadcode|choose|your)\b|\b(trust\w*|genuine|legit\w*|scam|fraud|fake|bharosa|reliable|reviews?|testimonials?)\b|\bfreelancers?\b|\bwhat makes you\b|\bother (agency|agencies|company|companies)\b/, 4]] },
  { topic: "plans", label: "our plans", unless: /\bcheapest\b/, signals: [[/\bplan\b/, 4], [/\b(starter|enterprise|premium)\b/, 3]] },
  { topic: "comparison", label: "choosing between options", signals: [[/\b(compare|comparison|versus|vs|better than|difference between|which (one )?is better|konsa better)\b|\bshould i\b.*\bor\b|\bor (a |an )?(shopify|wordpress|wix|webflow)\b/, 4]] },
  { topic: "mobileApp", label: "mobile apps", joins: true, signals: [[/\bmobile app\b|\bapp\b.*\b(mobile|phone)\b|\b(android|flutter|react native)\b|\b(ios|iphone|ipad)\b.*\bapp\b|\bapp\b.*\b(ios|iphone)\b/, 4], [/\bapp\b/, 3]], unless: /\bweb app\b|\b(work|open|look)\b.*\b(on|in|me|mein) (my |a |the )?(android|iphone)\b|\bphone number\b/ },
  { topic: "seo", label: "SEO", joins: true, signals: [[/\bseo\b|\b(rank\w*|top|upar|higher|first|page 1|found|find|visib\w+|show|aa\w*)\b.*\bgoogle\b|\bgoogle\b.*\b(rank\w*|top|upar|higher|first|show|aa\w*|ऊपर)\b|एसईओ/, 4], [/\branking\b/, 3]], unless: /\bgoogle ads?\b/ },
  { topic: "marketing", label: "digital marketing", joins: true, signals: [[/\bmarketing\b|\b(google|facebook|fb|instagram|insta|meta) ads?\b|\bsocial media\b|\b(run|paid) ads?\b|\binfluencer\b|\bfollowers?\b|\b(manage|handle|grow|run)\b.*\b(instagram|insta|facebook|page|account)\b|\blead generation\b|\bpromote\w*|मार्केटिंग/, 4], [/\bads?\b/, 3]] },
  { topic: "notListed", label: "design and content work", signals: [[/\blogos?\b|\bbranding\b|\bgraphics?\b|\bvideo (edit\w*|make)\b|\bcontent writ\w+|\bwrite\b.*\b(content|text)\b|\bcopywriting\b|\bphotograph\w*|\bbrochures?\b|\bvisiting cards?\b|\bposters?\b|लोगो/, 4]] },
  { topic: "terms", label: "contracts and terms", signals: [[/\b(contract|contracts|agreement|agreements|proposal|proposals|legal|guarantee\w*|likhit)\b|\bterms\b|\bt c\b|\b(miss|late|delay\w*)\b/, 4]], unless: /\bnda\b/ },
  { topic: "data", label: "privacy", signals: [[/\bprivacy\b|\bmy data\b.*\b(safe|secure|share\w*|sell|store\w*|protect\w*)\b|\b(safe|secure|protect\w*|store|share)\b.*\bmy (data|information|details)\b|\bdata (safe|privacy|security)\b/, 4]] },
  { topic: "responsive", label: "how sites work on phones", signals: [[/\b(work|open|look|fit|chal\w*|khul\w*)\b.*\b(mobile|phone|tablet|iphone|android)\b|\b(mobile|phone|tablet)\b.*\b(work|open|look|fit|chal\w*|khul\w*|friendly)\b|\bresponsive\b/, 4]] },
  { topic: "redesign", label: "redesigning a site", signals: [[/\bredesign\w*|\brevamp\w*|\b(old|existing|current|purani|purana|slow) (\w+ )?(website|ecommerce)\b|\bwebsite\b.*\b(purani|old|slow|outdated|redesign|naya look)\b|\b(improve|refresh|modernise|modernize)\b.*\bwebsite\b|\balready have a website\b|पुरानी (website|वेबसाइट)/, 4]] },
  { topic: "portfolio", label: "our past work", signals: [[/\bportfolio\b|\bcase stud(y|ies)\b|\bsamples?\b|\breferences?\b|\b(your|before|recent|other|similar|purana) (\w+ )?(work|project|clients?)\b|\b(work|project)\b.*\b(show|portfolio)\b|\bshow\b.*\b(work|project|make|built|samples?|designs?)\b|\b(have you|you have|you) .*\b(make|work|done)\b.*\b(before|already)\b|\bexperience\b|\bwho are your clients\b/, 4], [/(?<!for )\bexamples?\b/, 4]], unless: /\b(how|what|kaise)\b.*\bwork start\b|\bhow (do |does |will )?(you|your|it|this|the)\b.*\bwork\b|\byour team\b/ },
  { topic: "international", label: "projects outside India", signals: [[/\b(international\w*|overseas|abroad|foreign\w*|outside india|usd|dollars?|nri|videsh)\b|विदेश|डॉलर/, 4], [/\b(from|in|based|live|am|client|clients|customers?|project|market|company|for|with|work)\b.*\b(usa|america\w*|uk|england|london|canada|toronto|australia|sydney|dubai|uae|singapore|germany|france|europe\w*|nepal|bangladesh|sri lanka|qatar|kuwait|oman|saudi|bahrain|new zealand|ireland|malaysia|africa|new york|california|berlin|paris|italy|spain|netherlands|sweden|japan|china|melbourne|abu dhabi|texas|chicago)\b|\b(usa|uk|canada|australia|dubai|uae|singapore|germany|nepal)\b.*\b(based|client|clients|se|from|me|mein|customers?|company|market)\b/, 4], [/\b(usa|uk|canada|australia|dubai|uae|singapore|germany|nepal|qatar|kuwait|oman|saudi)\b/, 3]] },
  { topic: "minimum", label: "our lowest price", signals: [[/\bcheapest\b|\bcheap (\w+ )?website\b/, 4]] },
  { topic: "quote", label: "getting a quotation", signals: [[/\b(quote|quotes|quotation|quotations|estimate|estimates)\b|कोटेशन/, 4]] },
  { topic: "price", label: "prices", joins: true, signals: [[/\bprice\b|\bhowmuch\b.*\b(money|website|app|make|you|your|webapp|ecommerce|project|design|give|pay|budget)\b|\b(money|website|make|budget)\b.*\bhowmuch\b|\bbudget\b/, 4], [/\bhowmuch\b(?! (day|week|month|time)\b)/, 3]], unless: /\bhowmuch (people|persons?|project|clients?|customers?|pages?|employees?|developers?|members?|year)\b|^(?!.*\b(app|make|website)\b).*\b(iphone|ipad|mobile|phone)\b/ },
  { topic: "saas", label: "SaaS products", signals: [[/\bsaas\b|\bmvp\b|\bstart ?ups?\b.*\b(product|idea|platform)\b/, 4]] },
  { topic: "ecommerce", label: "online stores", signals: [[/\becommerce\b|\bshopify\b|\bsell\b.*\bonline\b|\bonline\b.*\bsell\b|\bshopping (website|app|cart)\b|\bmarketplaces?\b|\bonline (\w+ )?(shopping|shop)\b|\bmake\b.*\bshop\b|\bcustomer\b.*\b(order|buy)\b|\b(order|buy)\b.*\b(from|on|through) (my|the) website\b/, 4]] },
  { topic: "software", label: "dashboards, CRMs and web applications", signals: [[new RegExp(`\\b${BUSINESS_SOFTWARE}\\b`), 4], [/\b(manage|track)\b.*\b(inventory|stock|orders?|staff|bookings?|leads?|students?|patients?|data)\b/, 4]] },
  { topic: "automation", label: "workflow automation", signals: [[/\bautomate\b|\bworkflows?\b|\bn8n\b|\bzapier\b/, 4]] },
  { topic: "ai", label: "AI features", signals: [[/\bchatbot\b|\bai\b.*\b(make|you|want|agents?|assistants?|website|add|my|features?|answer|service|bot|model)\b|\b(make|you|want|agents?|assistants?|website|add|my|use)\b.*\bai\b|\bai\b.*\b(reply|replies|leads?|customer)\b|\bwhatsapp bot\b/, 4], [/\bai\b/, 3]] },
  { topic: "process", label: "how a project runs", signals: [[/\b(process|stages?|steps?|procedure|workflow)\b|\bwhat happens (after|next|once|when)\b|\bhow (do |does |will )?(you|it|this|project|a project|everything) work\b|\b(work|project) how\b|\bhow (work|kam)\b|\bless how\b|प्रोसेस/, 4]] },
  { topic: "team", label: "our team", signals: [[/\b(founders?|owner|ceo|malik|divyanshu|alok)\b|\bwho (are you|make you|run\w*|is behind|start|make)\b|\byour (team|developers?)\b|\b(in house|team size)\b|\bhowmuch (people|developers?|employees?|members?)\b|मालिक|फाउंडर/, 4], [/\bteam\b/, 3]], unless: /\b(talk|speak|call|contact)\b/ },
  { topic: "start", label: "starting a project", signals: [[/\b(start|get started)\b.*\b(project|work|website|with you|we)\b|\b(project|website|work)\b.*\bstart\b|\bhow\b.*\bstart\b|\b(hire|order|book) you\b/, 4], [new RegExp(`\\b(want|make|design|redo|looking for|get)\\b.*\\b${WEBSITE}\\b|\\b${WEBSITE}\\b.*\\b(want|make|design)\\b|\\b${WEBSITE} (for|of) (my|a|an|the|new)\\b|\\bmy \\w+( \\w+)? (ke liye|के लिए) .*\\b${WEBSITE}\\b`), 4], [/\b(simple|basic|small|new|normal|personal|business) website\b|वेबसाइट/, 3], [/^website$/, 3]] },
  { topic: "contact", label: "contacting the studio", unless: /\b(phone|mobile)\b.*\bbroken\b/, signals: [[/\bcontact\b|\b(phone|whatsapp|mobile|call) number\b|\bnumber\b|\bemail\b|\bget in touch\b|\breach (you|out)\b|\b(talk|call|meet|meeting|speak)\b.*\b(you|person|someone|team|human|founder|divyanshu|kar\w*|hai|ho|insaan)\b|\b(you|person|someone|team|human|founder|divyanshu|insaan)\b.*\b(talk|call|meet|meeting)\b|\b(video|phone) call\b|\bhuman\b/, 4], [/\b(phone|whatsapp|call|meeting)\b/, 3]] },
  { topic: "social", label: "our social profiles", signals: [[/\b(instagram|insta|linkedin|github|facebook|twitter|youtube)\b|\bsocial (links?|profiles?|handles?|accounts?)\b/, 4]], unless: /\bmy\b/ },
  { topic: "registration", label: "our registration", signals: [[/\b(registered|registration|msme|udyam)\b|\bgst number\b/, 4]] },
  { topic: "tech", label: "the tools we use", signals: [[/\b(tech stack|technolog(y|ies)|stack|frameworks?|wordpress|wix|webflow|php|laravel|django|react|next ?js|python|programming|node ?js|tools|coding)\b|\bwhich tech\b|\bwhat tech\b/, 4], [/\btech\b/, 3]] },
  { topic: "about", label: "where we are", signals: [[/\bwhere\b.*\b(you|your|office|located|based|company|studio)\b|\b(you|your|office|company|studio)\b.*\bwhere\b|\b(location|located|office|address)\b|\babout (you|your|deadcode|the studio)\b|\bwhat is deadcode\b/, 4]] },
  { topic: "services", label: "our services", signals: [[/\bservice\b|\bwhat (all )?(can |do |does |all )*you (all |actually )?(make|do|offer|give)\b|\bwhat\b.*\byou (offer|make|do)\b$|\byou (log |लोग )?(what (what )?)+(make|do|kar\w*|कर\w*)|\bwhat (what )?(make|kaam|work)\b.*\byou\b/, 4], [/\boffer\b/, 2]] },
];

const LABELS = Object.fromEntries(INTENTS.map((i) => [i.topic, i.label])) as Record<Topic, string>;
export const labelOf = (topic: Topic) => LABELS[topic];
const JOINS = new Set(INTENTS.filter((i) => i.joins).map((i) => i.topic));

/** Every word a signal mentions is a word we know: "timelines?" gives both forms, and "rank\w*" any ending. */
const SOURCES = INTENTS.flatMap((i) => i.signals.map(([pattern]) => pattern.source));
const KNOWN = new Set([
  ...FILLER,
  ...SOURCES.flatMap((source) => [source.replace(/(\p{L})\?/gu, "$1"), source.replace(/\p{L}\?/gu, "")]).flatMap((source) => source.replace(/\\[a-z]/g, " ").match(/[\p{L}\p{M}]{2,}/gu) ?? []),
]);
const STEMS = [...new Set(SOURCES.flatMap((source) => [...source.matchAll(/(?<![\\\p{L}])(\p{L}{3,})(?:\\w[*+]|\()/gu)].map(([, stem]) => stem)))];
const isKnown = (word: string) => word.length < 2 || KNOWN.has(word) || /^\p{N}+\p{L}{0,3}$/u.test(word) || STEMS.some((stem) => word.startsWith(stem));

export const read = (question: string) => simplify(question, isKnown);

/** Mentions of the studio or its work. Without one, unfamiliar words count for much more against an everyday topic. */
const ANCHOR = /\b(you|your|website|webapp|ecommerce|project|plan|studio|deadcode|service|developers?|software|dashboard|crm|chatbot|design|brief)\b|\bmake\b.*\bapp\b|\bapp\b.*\bmake\b|\bonline (\w+ )?shop\b|\bwant (an )?app\b|\bit\b.*\bready\b/;

/** Everyday words that mean something else outside this site: "price of gold", "start a car", "refund my order". */
const EVERYDAY = new Set<Topic>(["price", "minimum", "timeline", "refund", "cancel", "ai", "start", "mobileApp", "about", "comparison", "team", "contact", "process", "plans", "problem", "international", "hours", "terms", "tech", "careers"]);

/** At or above this a topic is answered; between the two we ask what was meant. */
export const SURE = 3;
export const UNSURE = 2;

export interface Match {
  topic: Topic;
  /** Strength of the best signal, up to 4. */
  strength: number;
  /** Strength less the doubt raised by unfamiliar words. */
  confidence: number;
}

/** Topics in the question, surest first. `wording` comes from `read`. */
export function matchTopics(wording: string): Match[] {
  const unfamiliar = new Set(wording.split(" ").filter((word) => !isKnown(word))).size;
  const mild = Math.min(0.75, unfamiliar * 0.25);
  const heavy = ANCHOR.test(wording) ? mild : Math.min(3, unfamiliar * 1.5);
  return INTENTS.flatMap(({ topic, signals, unless }) => {
    if (unless?.test(wording)) return [];
    const strength = Math.max(0, ...signals.map(([pattern, points]) => (pattern.test(wording) ? points : 0)));
    return strength ? [{ topic, strength, confidence: strength - (EVERYDAY.has(topic) ? heavy : mild) }] : [];
  }).sort((a, b) => b.strength - a.strength);
}

/** What a price or timeline question is about, when it names something. */
export type Subject = "ecommerce" | "software" | "saas" | "ai" | "automation" | "mobileApp" | "redesign" | "business" | "simple" | "website";

const SUBJECTS: [RegExp, Subject][] = [
  [/\b(redesign\w*|revamp\w*)\b/, "redesign"],
  [/\becommerce\b|\bshopify\b|\bshopping\b|\bsell\b.*\bonline\b|\bonline\b.*\bsell\b|\bonline (\w+ )?shop\b/, "ecommerce"],
  [/\bsaas\b/, "saas"],
  [new RegExp(`\\b${BUSINESS_SOFTWARE}\\b`), "software"],
  [/\bapp\b|\bandroid\b/, "mobileApp"],
  [/\bchatbot\b|\bai\b/, "ai"],
  [/\bautomate\b/, "automation"],
  [/\bbusiness website\b/, "business"],
  [/\b(landing|personal|simple|basic|(single|one|1) page)\b/, "simple"],
  [/\bwebsite\b/, "website"],
];
export const subjectOf = (wording: string): Subject | undefined => SUBJECTS.find(([pattern]) => pattern.test(wording))?.[1];

const REFUSABLE = "(ai|automate|chatbot|app|mobile app|saas|software|seo|maintain|host|domain|ecommerce|dashboard|crm|logo|marketing)";
const REFUSALS = [
  new RegExp(`\\b(not (want|looking for|interested in|include|add|use|put|like)|without|no|skip|remove|not) (any |a |an |the |to use |use |using )*${REFUSABLE}( (or|and|more) ${REFUSABLE})*\\b`, "g"),
  new RegExp(`\\b${REFUSABLE}( (wala|wali|features?|ki|ka|ke|stuff|kuch))* (not want|want not|without|not lena|nahi lena)\\b`, "g"),
];

/** "I don't want AI" is not a question about AI: drops what the visitor says they don't want. */
export function dropRefusals(wording: string): { wanted: string; refused: boolean } {
  const wanted = REFUSALS.reduce((text, pattern) => text.replace(pattern, " "), wording).replace(/ +/g, " ").trim();
  return { wanted, refused: wanted !== wording };
}

/** Separate requests in one message: "price and how many days?" */
export const clauses = (question: string) => question.split(/[.?!।;,\n&]+|\s(?:and|aur|also|plus|और|तथा)\s/i).map((c) => c.trim()).filter(Boolean);

export const canJoin = (topic: Topic) => JOINS.has(topic);
