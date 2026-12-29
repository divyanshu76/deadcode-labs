/**
 * Turns a question in English, Hinglish or Hindi into one small vocabulary, so
 * that "kitne din lagenge", "कितने दिन लगेंगे" and "how many days will it take"
 * all read as "howmuch day take". Word order is kept.
 */

/** Keeps combining marks (Hindi vowel signs are part of the word) but drops the nukta, which people type inconsistently. */
export const normalise = (text: string) =>
  text.normalize("NFC").toLowerCase().replaceAll("\u093c", "").replaceAll("ँ", "ं").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

/** Wordings of more than one word, replaced before single words are looked up. */
const PHRASES: [RegExp, string][] = [
  [/\b\w+n t\b|\b(can|do|does|did|is|are|wo|would|should)nt\b|\bcannot\b/g, "not"],
  [/\bweb ?sites?\b/g, "website"],
  [/\bweb ?app(lication)?s?\b/g, "webapp"],
  [/\be ?com(merce)?\b|\bonline (stores?|shops?|dukaan|dukan|dookan|market ?place)\b|ई ?कॉमर्स|ऑनलाइन (दुकान|स्टोर|शॉप)/g, "ecommerce"],
  [/\bhow (much|many)\b/g, "howmuch"],
  [/\bhow (long|soon|fast|quick(ly)?)\b/g, "howmuch time"],
  [/\bsearch engine\w*( optimi[sz]ation)?\b/g, "seo"],
  [/\bartificial intelligence\b/g, "ai"],
  [/\bgoogle pay\b/g, "gpay"],
  [/\bknock (\w+ ){0,3}off\b/g, "discount"],
  [/\blook(s|ing)? after\b/g, "maintain"],
  [/\bset (me|us) back\b|\bwhat(s| is| s)? the damage\b/g, "price"],
  [/\b(sabse|sab se) (kam|sast[aei])\b|\bkam se kam\b|सबसे (कम|सस्त[ाीे])|कम से कम/g, "cheapest"],
  [/\b(kaun|kon) ?s[aie]\b|कौन ?स[ाीे]/g, "which"],
  [/\b(play|app) store\b/g, "android"],
];

const WORDS: Record<string, string> = {
  howmuch: "kitna kitne kitni kitney kitny ktna ktne kitnaa कितना कितने कितनी",
  price: "pricey prices prize pricing cost costs costing costly charge charges charging fee fees rate rates expensive kharcha kharch kharche karcha daam keemat kimat kimmat mehnga mehngi mahanga कीमत दाम खर्च खर्चा रेट चार्ज प्राइस लागत महंगा",
  money: "paisa paise paisey pese pesa पैसा पैसे",
  rupees: "rupee rupaye rupay rupaiye rs inr रुपये रुपए रुपया",
  time: "tym samay samey waqt vakt wakt समय टाइम वक्त",
  day: "days din dino dinon दिन दिनों",
  week: "weeks hafta hafte hafton हफ्ता हफ्ते हफ्तों सप्ताह",
  month: "months monthly mahina mahine mahino mahinon महीना महीने महीनों",
  year: "years yearly annual annually saal सालाना साल",
  when: "kab कब",
  take: "takes lagega lagegi lagenge lagta lagte lagti lgega lgenge lgta लगेगा लगेगी लगेंगे लगता लगते लगती",
  make: "makes making made build builds building built create creates creating develop develops developing development banana banane banani banate banati banata banao banado bana banaye banaoge banayenge banwana banwane banwani banwao bnana bnwana bnwani bnate banvana banvani banega banegi ban bane banne banti बनाना बनाने बनानी बनाते बनाती बनाता बनवाना बनवाने बनवानी बनवा बनेगा बनेगी बना बनाओ बनने",
  want: "wants wanna need needs require requires chahiye chaiye chahie chaahiye chahiyee chahta chahti chahte chiye चाहिए चाहिये चाहता चाहती चाहते",
  get: "gets getting receive milega milegi milenge milta milti milte mil मिलेगा मिलेगी मिलेंगे मिलता मिलती मिल",
  give: "gives provide provides dete deti doge denge dena deni देते देना देंगे",
  what: "whats kya kia क्या",
  which: "konsa konsi kaunsa kaunsi",
  how: "kaise kese kaisey कैसे",
  where: "kahan kaha kidhar kahaan कहां किधर",
  who: "whos kaun kon कौन",
  why: "kyu kyun kyon क्यों",
  not: "nahi nahin nhi nai nahii mat never नहीं मत ना",
  without: "bina बिना",
  website: "site sites webpage webiste websit wesite वेबसाइट वेबसाईट साइट",
  app: "apps application applications ऐप एप एप्प एप्लीकेशन",
  mobile: "mobiles smartphone मोबाइल",
  cheap: "cheaper affordable sasta sasti saste सस्ता सस्ती सस्ते",
  cheapest: "lowest minimum least",
  less: "lower reduce kam kum कम",
  discount: "discounts diskount discont dicount discunt coupon coupons concession chhoot chhut choot छूट डिस्काउंट",
  refund: "refunds refunded refundable rifund रिफंड रिफण्ड",
  back: "return wapas vapas wapis vapis waapas वापस",
  cancel: "cancelled canceled cancellation cancelling cancle cancal radd कैंसिल रद्द",
  emi: "emis kist kisht kishton kiston kiste kishte installment installments instalment instalments किस्त किश्त किस्तों किश्तों ईएमआई",
  pay: "pays paying paid payment payments bhugtan भुगतान पेमेंट",
  host: "hosting hosted server servers होस्टिंग सर्वर",
  domain: "domains डोमेन",
  maintain: "maintenance maintainance maintenence maintanance maintaining upkeep मेंटेनेंस मेंटेनेन्स",
  support: "supports सपोर्ट",
  broken: "break breaks broke kharab khrab खराब",
  client: "clients क्लाइंट",
  half: "aadha adha aadhi आधा",
  revise: "revision revisions rework badlav badlaav sudhar edits modification modifications बदलाव सुधार",
  change: "changes changing badal badalna badalwana बदल बदलना",
  shop: "shops store stores dukaan dukan dookan दुकान",
  sell: "selling bechna bechni bechne बेचना बेचने",
  talk: "speak discuss baat बात",
  contact: "contacts sampark संपर्क",
  number: "numbers नंबर नम्बर",
  phone: "फोन",
  call: "कॉल",
  start: "starts starting begin suru shuru शुरू",
  work: "works working kaam काम",
  show: "see view dikhao dikhaiye dikha dikhaye dekhna dekhni dekhne दिखाओ दिखाइए देखना",
  before: "previous previously past pehle pahle पहले",
  after: "baad बाद",
  like: "likes pasand पसंद",
  you: "u aap ap tum aapse apse tumse आप तुम आपसे तुमसे",
  your: "ur aapka aapke aapki apka apke apki tumhara tumhari tumhare आपका आपके आपकी",
  my: "our mera meri mere mujhe muje mujhko hamara hamari hamare humara hame hamen humein मेरा मेरी मेरे मुझे हमारा हमारी हमें",
  i: "main mai we hum मैं हम",
  office: "ऑफिस दफ्तर",
  online: "ऑनलाइन",
  ready: "taiyar tayar taiyaar तैयार",
  finish: "complete completed finished pura poora khatam पूरा",
  deliver: "delivery delivered delivering डिलीवरी",
  fix: "fixes fixing fixed repair theek thik ठीक",
  bug: "bugs issue issues problem problems error errors dikkat दिक्कत",
  dashboard: "dashboards dashbord panel panels डैशबोर्ड",
  software: "softwares sofware softwere सॉफ्टवेयर",
  portal: "portals पोर्टल",
  crm: "crms erp सीआरएम",
  ai: "एआई",
  automate: "automation automated automating automatic automatically ऑटोमेशन",
  chatbot: "chatbots चैटबॉट",
  project: "projects प्रोजेक्ट",
  plan: "plans package packages पैकेज प्लान",
  service: "services seva sewa सेवा सेवाएं सर्विस",
  hindi: "हिंदी हिन्दी",
  more: "aur और",
};

const LOOKUP = new Map(Object.entries(WORDS).flatMap(([meaning, words]) => words.split(" ").map((w): [string, string] => [w, meaning])));

/** Words long and distinctive enough to recognise when one letter is wrong. */
const SPELLINGS = "website refund discount maintenance hosting timeline payment quotation ecommerce application dashboard installment automation delivery services portfolio support whatsapp founder development revision international marketing software shopify".split(" ");

/** Whether two words differ by one letter added, dropped, replaced or swapped with its neighbour. */
function oneSlip(a: string, b: string): boolean {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/** "stopped" to "stop", "requested" to "request": plain English endings, tried only on words we don't know. */
const withoutEnding = (word: string) =>
  /^[a-z]{5,}$/.test(word) ? [/s$/, /es$/, /d$/, /ed$/, /ing$/, /ly$/].filter((ending) => ending.test(word)).flatMap((ending) => { const stem = word.replace(ending, ""); return [stem, stem.replace(/(.)\1$/, "$1"), `${stem}e`]; }) : [];

/** `known` says which words already mean something and must not be treated as misspellings. */
export function simplify(question: string, known: (word: string) => boolean): string {
  // "US clients" is a country, "contact us" is not
  let text = normalise(/[a-z]/.test(question) ? question.replace(/\bU\.?S\.?(?=\W|$)/g, "usa") : question);
  for (const [pattern, meaning] of PHRASES) text = text.replace(pattern, meaning);
  return text
    .split(" ")
    .map((word) => {
      const meaning = LOOKUP.get(word);
      if (meaning || known(word)) return meaning ?? word;
      for (const stem of withoutEnding(word)) if (LOOKUP.has(stem) || known(stem)) return LOOKUP.get(stem) ?? stem;
      if (word.length < 6 || word.length > 14) return word;
      const meant = SPELLINGS.find((s) => oneSlip(word, s));
      return meant ? LOOKUP.get(meant) ?? meant : word;
    })
    .join(" ");
}

/** Words that carry no topic of their own. Anything outside this list and the topics' own words counts as unfamiliar. */
export const FILLER = new Set(
  (
    "a an the this that these those it its is am are was were be been being do does did done doing can could will would shall should may might must have has had having " +
    "i me my you your he she they them their us one some any all every each no yes ok okay please pls plz sir madam bhai bro yaar dear hi hello hey thanks thank " +
    "to of in on at by for from with without into about as if then than so but and or not only just also too very much more most other another same new good best great nice " +
    "what which who whom when where why how there here now today tomorrow soon still yet already again ever before after during while until till over under up down out off " +
    "let lets go going come coming tell know think say ask want give take make get put use using used need like see show help find look looking possible available really actually exactly approx approximately around roughly " +
    "send submit brief required include included includes padega padegi padta padti dene question questions info information detail details thing things something anything everything everyone someone kind type sort way ways lot bit little big small large simple basic full total complete own per each " +
    "ka ki ke ko se me mein mei par pe tak hai hain h ho hu hoon hun hoga hogi honge hota hoti hote tha thi the ye yeh wo woh vo iska iski iske uska uski uske isme usme inka unka ek do teen koi kuch bhi hi na to toh jo jaise agar lekin magar ya phir fir ab abhi yahan wahan kar karna karne karni karo karta karte karti karke karu karun karoge karenge krna krte kro kr sakta sakte sakti sakte raha rahi rahe gaya gayi jaye jayega jayegi ja kiya kiye kijiye liya diya together shop customer customers business company im ive id whats thats aaya aayi aaye january february march april june july august september october november december gym school clinic restaurant cafe hotel salon boutique hospital coaching institute startup members member next monday tuesday wednesday thursday friday times baar bar sath saath stuff include karwa karwana karwani rehta rehti rehte waha yaha mind out char paanch jana batao bataiye bata btao bataye batana samjhao log ji wala wali wale liye lie sirf bas bilkul thoda thodi zyada jyada achha acha accha accha hona kaisa kaisi " +
    "है हैं हो हूं था थी थे का की के को में से पर तक और या तो भी ही यह वह ये वो एक दो कुछ कोई अगर लेकिन कर करना करने करनी करते करता करती करो करें सकता सकते सकती रहा रही रहे गया गई होगा होगी होंगे होता होती जी लिए बस सिर्फ थोड़ा थोडा ज्यादा आएगा आएगी आता बताओ बताइए बताएं इसका इसकी उसका उसकी वाला वाली साथ साल बार करवा "
  )
    .split(" ")
    .filter(Boolean)
);
