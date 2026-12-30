/**
 * Recognises questions about DukaanX, our own app, in English, Hinglish and
 * Hindi, and picks the approved answers in data/studio-knowledge by title. The
 * app shares words with our services (bills, payments, inventory, Android), so
 * ./offline asks here first. Nothing here may say what the app can do.
 */
import { MAIN_WHATSAPP, STUDIO_EMAIL } from "@/data/business";
import { RETIRED_PROJECTS, type StudioKnowledge } from "@/data/studio-knowledge";
import { read } from "./intents";
import { FILLER, normalise } from "./language";

/** "dukaanx", "Dukan X", "dookaan-x", "dukaan ex", "दुकान एक्स". A plain "dukaan" is just a shop. */
const NAME = /(?<![a-z])d(?:u+|oo|ua|uu)k+h?[ae]*n+ ?(?:x+|ex|eks|ecks|ax)(?![a-z])|(?:दुकान|दूकान|डुकान|दुकां) ?(?:एक्स|ऐक्स|x)/;
/** "What is dukaan?" and "dukaan app" are the name cut short, not a question about a shop. */
const SHORT_NAME = /^(?:(?:what|whats|tell me)(?: is| s| about)? (?:the )?du+kaa?n(?: app)?|du+kaa?n(?: app)?(?: kya hai)?|du+kaa?n app .*)$/;
/** "FinFlow", spaced or misspelt. "Fin", "flow" and "a fine flow" are something else. */
const RETIRED_NAME = new RegExp(`(?<![a-z])(?:${RETIRED_PROJECTS.map((n) => n.toLowerCase()).join("|")}|fi+n+ ?fl(?:ows?|o|aw)|finefl(?:ows?|o))(?![a-z])|फिन ?फ्लो`);

interface Aspect {
  /** The approved entry that answers it, or a reply this file words itself. */
  entry: string;
  says: RegExp;
  /** Rules it out while the app is only the topic of the chat, not named in the question. */
  unless?: RegExp;
}

const ABOUT_US = /\b(you|your)\b/;
const UNCONFIRMED = "unconfirmed";
const SUPPORT = "support";
const FIGURES = "figures";
/** We publish none of these, so this comes before anything else that sounds similar, such as the price. */
const ASKS_FIGURES = /\bhowmuch (users?|customers?|client|people|person|log|downloads?|installs?|shop|money)\b.*\b(dukaanx|app|it|use|get|have|make)\b|\b(revenue|turnover|ratings?|reviews?|active users|total (users|downloads))\b|\bdukaanx .*\bearns?\b/;

/** Matched against the question as typed and against its simplified wording. Several may apply. */
const SPECIFIC: Aspect[] = [
  { entry: UNCONFIRMED, says: /\b(gst|e ?way|tax|taxes|print|prints|printer|printers|printing|thermal|bluetooth|tally|excel|csv|staff|employees?|multiple|multi|two phones|cashier|online orders?|loyalty|integrat\w*|api|weighing scale|website banata)\b|जीएसटी|प्रिंट/ },
  { entry: "Does DukaanX process UPI payments?", says: /\b(upi|payments?|pay|paid by|gateways?|gpay|google pay|phonepe|phone pe|paytm|razorpay|banks?|(credit|debit) cards?|cash|transfers?|transactions?|bhugtan)\b|यूपीआई|पेमेंट|भुगतान|बैंक/, unless: ABOUT_US },
  { entry: "Does DukaanX work offline?", says: /\b(of+l(?:ine|ne|ain|aine|in)|internet|wi ?fi|data pack|network|(bina|without|no) net|net (ke )?(bina|bagair|nahi))\b|ऑफलाइन|इंटरनेट|(बिना|बगैर) नेट|नेट के/ },
  { entry: "Does DukaanX support barcode scanning?", says: /\b(bar ?codes?|barcod\w*|qr|scan\w*)\b|बारकोड|स्कैन/ },
  { entry: "Can I manage udhaar in DukaanX?", says: /\b(udh?aa?ri?|udhaari|khaa?ta|bahi|ledgers?|dues|baa?ki|on credit|customer credit|credit(?! card)|reminders?|who owes)\b|उधार|खात[ाे]|बकाया|बाकी/ },
  { entry: "Can I manage inventory in DukaanX?", says: /\b(inventor\w*|inventry|invantory|stocks?|low stock|alerts?|loose|maal|saa?maa?n|add (items|products?)|products? add)\b|इन्वेंट्री|इन्वेंटरी|स्टॉक|सामान/ },
  { entry: "Can I record purchases and suppliers in DukaanX?", says: /\b(purchases?|suppliers?|vendors?|distributors?|wholesaler?s?|kharid\w*)\b|खरीद|सप्लायर/ },
  { entry: "Can I track expenses and profit in DukaanX?", says: /\b(expenses?|profits?|loss|munaa?fa|reports?|sales|bikri|analytics|earnings?|kamai)\b|\b(kharcha|kharche|kharch)\b.*\b(track|record|manage|likh\w*|note|hisaa?b|add)\b|मुनाफा|रिपोर्ट|बिक्री|(खर्च|खर्चा|खर्चे) .*(लिख|हिसाब|ट्रैक)/ },
  { entry: "Can I create PDF documents in DukaanX?", says: /\b(pdfs?|receipts?|raseed|statements?|documents?|(send|share|bhej\w*) .*(bills?|invoices?|whatsapp|email)|(bills?|invoices?) .*(send|share|bhej\w*|whatsapp|email))\b|पीडीएफ|रसीद/ },
  { entry: "Can I create bills in DukaanX?", says: /\b(bills?|billing|biling|billling|invoices?|invoicing|invoic\w*|discount)\b|बिल|इनवॉइस/ },
  { entry: "Can I back up my DukaanX data?", says: /\b(back ?ups?|restore|cloud|sync|uninstall|new phone|(phone|mobile) (kho|lost|change|badal|toot|broken)\w*|lose (my )?(phone|data)|lost (my )?(phone|data)|data|privacy|safe|secure|log ?in|sign ?(up|in)|account|otp)\b|बैकअप|बैकप|डेटा|डाटा|सुरक्षित|लॉगिन/, unless: ABOUT_US },
  { entry: "Is DukaanX available in Hindi?", says: /\b(hindi|english|languages?|bhasha|marathi|gujarati|tamil|telugu|bengali|punjabi|kannada)\b|हिंदी|हिन्दी|अंग्रेजी|भाषा/, unless: /\b(talk|reply|answer|batao|bataiye|bolo|samjha\w*|explain|you)\b|बताओ/ },
  { entry: "How can I download DukaanX?", says: /\b(download\w*|downlod|donwload|dowload|instal\w*|links?|apk|google play|play ?store|android|androids?|iphones?|ios|ipad|app store|laptop|computer|pc|windows|available|availability|(kahan|kaha|kidhar) (se )?(mil\w*|le)|where .*\b(get|find)|latest version)\b|डाउनलोड|इंस्टॉल|इंस्टाल|एंड्रॉइड|प्ले ?स्टोर|लिंक|कहां (से )?मिल/ },
  { entry: "Is DukaanX free?", says: /\b(free|price|pricing|cost|charges?|fees?|subscriptions?|premium|trial|plans?|paid (app|version|or|hai|plan)|is .*\bpaid|how much (is|does|for)|muft|(paisa|paise|pese) .*(lag|de)\w*|fokat|kitne (ka|ki|rupaye|paise)|in app purchases?)\b|^how much$|फ्री|मुफ्त|पैसे (लग|दे)|कीमत|कितने (का|की|पैसे|रुपये)|दाम/, unless: /\b(you|your)\b|\bprice of (?!it\b|this\b|the app\b|app\b)/ },
  { entry: "Who developed DukaanX?", says: /\bwho\b.*\b(make|made|own\w*|behind|develop\w*|built|created?|publish\w*)\b|\b(developers?|developed by|made by|founder|kisne|kiski|kiska|kis company)\b|\byou\b.*\bmake (dukaanx|it|this)\b|किसने|किसकी|किस कंपनी/, unless: /\bfounder\b|\byour\b/ },
];
/** Used only when nothing above applies. */
const BROAD: Aspect[] = [
  { entry: "What problem does DukaanX solve?", says: /\b(solves?|why|benefits?|advantages?|fayda|faayda|fayde|useful|purpose|kyu|kyun|kyon|help)\b|फायदा|फायदे|हल कर|क्यों/ },
  { entry: SUPPORT, says: /\b(crash\w*|errors?|bugs?|hang\w*|not (work|open|load)\w*|(nahi|nhi) (chal|khul)\w*|complain\w*|feedback|customer care|support team|contact|helpline|problems?|dikkat)\b|नहीं (चल|खुल)|शिकायत|समस्या|दिक्कत/, unless: ABOUT_US },
  { entry: "Who is DukaanX for?", says: /\b(who (is|can|should)|whom|suitable|suits?|which (shops?|business\w*)|kirana|grocery|medical|kapde|general store|kis(ke)? liye|kaun use|kin)\b|किसके लिए|किराना/ },
  { entry: "What are the main features of DukaanX?", says: /\b(features?|feture\w*|featur\w*|functions?|functionality|capabilit\w*|khoobi\w*|khasiyat|what (all )?(can|does) .*\bdo|what can i|kya kya|kya kar\w*|details?|more)\b|फीचर\S*|खासियत|क्या क्या|क्या कर/ },
  { entry: "How can I manage my shop with DukaanX?", says: /\b(how .*\b(use|manage|run|work|start|set ?up)|kaise|manage|set ?up|use kar\w*|dukaa?n (chala|sambhal)\w*|track)\b|कैसे|मैनेज|संभाल/ },
];
const WHAT = "What is DukaanX?";
const NEUTRAL = new Set("dukaanx app baare bare बारे vs versus compare comparison difference between luxe cozycraft cozycrafts ashirwad hampers".split(" "));
const ASKS_WHAT = /^(ok |and |so |please )*(what|whats|tell|explain|describe|know|kya|show|about)\b(?: (?:is|s|me|us|about|on|the|a|an|it|this|that|app|project|product|exactly|more|hai|ye|yeh))*$/;

/** The question is about our services or another project, even while DukaanX is the topic. */
const SOMETHING_ELSE = /\b(website|webapp|ecommerce|saas|seo|refund|cancel|domain|host|portfolio|quote|quotation|hire|project|service|studio|agreement|luxe|cozycraft\w*|ashirwad|hampers|founder|crm|chatbot|automate|redesign|brief|logo|marketing|nda)\b/;
/** "An app like DukaanX" once it is named; any app they want made while it is only the topic. */
const LIKE_IT = /\b(like|similar|jais[aie]|clone|custom|same)\b|जैस[ाी]/;
const WANTS_ONE_BUILT = /\b(make|want)\b.*\bapp\b|\bapp\b.*\b(make|want)\b/;

/** Questions that can only be about the app, even as the first thing someone asks. */
const ONLY_THE_APP = [
  /\bbar ?codes?\b|\budhaari?\b|\budhari\b|\bkhaata\b|\bcustomer ledger\b|बारकोड|उधार/,
  /\b(work|works|run|runs|use|chalta|chalti|chalega|chalegi|chal)\b.*\b(offline|without (the )?(internet|net|wifi))\b|\b(offline|bina (internet|net)|(internet|net) ke bina)\b.*\b(chal\w*|work\w*|kaam|use)\b|ऑफलाइन|बिना (इंटरनेट|नेट)|(इंटरनेट|नेट) के बिना/,
  /\b(download|install)\b.*\b(it|the app|this app|your app)\b|\b(it|the app|this app|your app|app)\b.*\b(download|install)\b/,
  /\b(it|the app|this app|your app)\b.*\b(android|play store|google play)\b/,
  /\b(it|the app|this app)\b.*\b(process|accept)\w*\b.*\b(upi|payments?)\b/,
  /\b(can|could|do|may) i\b.*\b(create|make|generate|manage|track|scan|record|keep)\b.*\b(bills?|invoices?|inventory|stock|expenses?|suppliers?|purchases?)\b/,
  /\b(bill|bills|stock|inventory|hisaa?b)\b.*\b(bana|manage|track|rakh)\b.*\b(sakt[aei])\b/,
  /\bits (main |key |best )?features\b/,
  /\bmanage (my|our|apni|meri|a) (\w+ )?(shop|store|dukaa?n)\b|\b(apni|meri) dukaa?n\b.*\b(manage|sambhal\w*)\b/,
];
/** "Is there a billing app for shops?" asks for what DukaanX is. "Make me a shop app" doesn't. */
const SHOP_APP = /\b(bill|bills|billing|udhaa?r|khaa?ta|stock|inventory|kirana|shop|store|dukaa?n)\b.*\bapp\b|\bapp\b.*\b(bill|bills|billing|udhaa?r|khaa?ta|stock|inventory|kirana|shop|store|dukaa?n)\b/;
const NOT_ONLY_THE_APP = /\b(website|webapp|ecommerce|software|system|crm|portal|dashboard|automate|chatbot|want|project|hire|shopify|domain|host|seo|saas|bank)\b/;

const POLITE = /\b(can|could|will|would) you (please |kindly )?(tell|explain|show|share|give|send)( me| us)?\b/g;

const ASK_STUDIO = `message us on [WhatsApp](${MAIN_WHATSAPP.url}) or email ${STUDIO_EMAIL}`;
const OWN_REPLIES: Record<string, string> = {
  [UNCONFIRMED]: `That isn't among the published features of DukaanX, so the studio needs to confirm it. Please ${ASK_STUDIO}.`,
  [FIGURES]: "We don't publish user, download, rating or revenue figures for DukaanX, so I can't give you one.",
  [SUPPORT]: `For help with DukaanX, please ${ASK_STUDIO}, and tell us what happened and which phone you use.`,
};

export const namesRetiredProject = (asked: string) => RETIRED_NAME.test(asked);

/** Approved bodies joined into one reply, with a single download button at the end. */
function compose(titles: string[], { entries }: StudioKnowledge): string | undefined {
  const bodies = titles.flatMap((title) => OWN_REPLIES[title] ?? entries.find((e) => e.category === "faq" && normalise(e.title) === normalise(title))?.body ?? []);
  if (!bodies.length) return undefined;
  const button = /\s*(\[Download DukaanX[^\]]*\]\([^)]+\))\s*$/;
  const last = bodies.map((b) => b.match(button)?.[1]).find(Boolean);
  return [...bodies.map((b) => b.replace(button, "")), ...(last ? [last] : [])].join("\n\n");
}

/** What we say about a project that is no longer ours to show. */
export function retiredReply(knowledge: StudioKnowledge): string {
  const now = compose([WHAT], knowledge);
  return `${RETIRED_PROJECTS[0]} is no longer part of our featured work, so I don't have details to share about it.${now ? ` Our current featured product is DukaanX.\n\n${now}` : " You can see our current work on the [work page](/work)."}`;
}

/**
 * The approved answer when a question is about DukaanX, or undefined when it is
 * about something else. `current` says DukaanX is what the chat is about, so
 * "does it work offline?" needs no name.
 */
export function dukaanxReply(question: string, current: boolean, knowledge: StudioKnowledge): { reply: string; build?: boolean } | undefined {
  const typed = normalise(question);
  const short = SHORT_NAME.test(typed) && !NAME.test(typed) && !/\b(make|want)\b/.test(read(typed));
  const named = short || NAME.test(typed);
  const asked = typed.replace(short ? /du+kaa?n/ : NAME, " dukaanx ").replace(POLITE, " ").replace(/ +/g, " ").trim();
  const wording = read(asked);
  const only = !named && !current && (ONLY_THE_APP.some((p) => p.test(asked)) || (SHOP_APP.test(asked) && !/\b(make|price|howmuch|work)\b|\b(app|play) store\b/.test(`${wording} ${asked}`))) && !NOT_ONLY_THE_APP.test(wording);
  if (!named && !only && (!current || SOMETHING_ELSE.test(wording))) return undefined;

  const says = (pattern: RegExp) => pattern.test(asked) || pattern.test(wording);
  if (named ? /\b(make|want)\b/.test(wording) && says(LIKE_IT) : WANTS_ONE_BUILT.test(wording) && !/\bwho\b|\byou make (it|this|the) /.test(wording)) return { reply: "", build: true };

  const applies = ({ says: pattern, unless }: Aspect) => says(pattern) && (named || only || !unless || !unless.test(wording));
  const specific = SPECIFIC.filter(applies);
  // "GST bills" and "print a PDF" ask about the GST and the printing
  if (specific[0]?.entry === UNCONFIRMED) specific.splice(1, specific.length, ...specific.slice(1).filter((a) => !/bills|PDF/.test(a.entry)));
  const found = says(ASKS_FIGURES) ? [FIGURES] : (specific.length ? specific.slice(0, 2) : BROAD.filter(applies).slice(0, 1)).map((a) => a.entry);
  if (!found.length) {
    const rest = asked.replace("dukaanx", " ").replace(/ +/g, " ").trim();
    const unfamiliar = wording.split(" ").some((word) => word.length > 1 && !NEUTRAL.has(word) && !FILLER.has(word));
    if (only) found.push(WHAT);
    else if (named) found.push(unfamiliar && !ASKS_WHAT.test(rest) ? UNCONFIRMED : WHAT);
    else if (ASKS_WHAT.test(rest) && /\b(it|this|that|app)\b/.test(rest)) found.push(WHAT);
    else if (/^(does|can|will|has|is|kya) (it|this|this app|the app|isme|ye|yeh)\b/.test(asked)) found.push(UNCONFIRMED);
    else return undefined;
  }
  const reply = compose(found, knowledge);
  return reply ? { reply } : undefined;
}
