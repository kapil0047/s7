/**
 * Rule-based S7 Concierge. Used whenever the AI provider is not configured,
 * switched off, over its limits or unreachable — and for instant answers that
 * need no AI at all. Pure functions: safe to run in the browser and in tests.
 */
import type { ConciergePublicConfig, Faq, LeadDetails, PlanSuggestion, UiBlock } from "./types";

export type Lang = "en" | "hi" | "hinglish";
export type FallbackReply = { text: string; ui?: UiBlock[]; details?: LeadDetails };

const DEVANAGARI = /[ऀ-ॿ]/;
const HINGLISH =
  /\b(hai|hain|mujhe|muje|humein|hume|karni|karna|karwana|chahiye|chahte|chahti|kya|kitna|kitne|kitni|kab|aap|aapka|hum|mera|meri|mere|mein|me|ke|ki|liye|baat|shaadi|shadi|accha|acha|theek|nahi|nahin|kaise|wala|wali|ghumna|ghoomna|din|log|karo|kijiye|batao|bataiye|jana|jaana|rukna)\b/i;

export function detectLang(text: string): Lang {
  if (DEVANAGARI.test(text)) return "hi";
  const hits = text.toLowerCase().match(new RegExp(HINGLISH.source, "gi"))?.length ?? 0;
  return hits >= 2 || /\b(mujhe|chahiye|karni|kitna|shaadi|baat karni)\b/i.test(text) ? "hinglish" : "en";
}

/* ── service detection ── */
const SERVICE_PATTERNS: [string, RegExp][] = [
  ["hotel-management-marketing", /hotel management|manage (my|our) (hotel|property)|revenue management|hotel (marketing|branding)|\bota\b|property management|hospitality consult|digital marketing|होटल मैनेजमेंट|होटल मार्केटिंग/i],
  ["weddings-events", /wedding|shaadi|shadi|vivah|marriage|sangeet|mehendi|mehndi|reception|engagement|birthday|anniversary|celebration|party|\bevents?\b|शादी|विवाह|पार्टी|इवेंट|समारोह/i],
  ["corporate-hospitality", /corporate|conference|offsite|off-site|business travel|\bmice\b|team outing|company (trip|event)|board meeting|कॉर्पोरेट|कॉन्फ्रेंस/i],
  ["luxury-accommodation", /\bhotels?\b|resort|\bstay\b|\brooms?\b|villa|homestay|lodge|accommodation|palace stay|check.?in|rukna|rehna|ठहर|होटल|कमरा|कमरे|रिसॉर्ट|विला/i],
  ["transportation", /pick.?up|drop|airport|transfer|\bcar\b|taxi|\bcab\b|chauffeur|driver|gaadi|gadi|helicopter|jet|पिकअप|एयरपोर्ट|टैक्सी|गाड़ी|कार/i],
  ["food-dining", /dinner|lunch|breakfast|dining|chef|restaurant|candle.?light|catering|food|khana|खाना|डिनर|भोजन|शेफ/i],
  ["exclusive-experiences", /boat|boating|desert safari|camel|balloon|heritage walk|cultural (show|performance)|folk|experience|नाव|बोट|अनुभव|सफारी/i],
  ["wellness-spa", /\bspa\b|massage|yoga|meditation|wellness|ayurved|retreat|detox|स्पा|योग|मसाज|आयुर्वेद/i],
  ["travel-tourism", /\btrip\b|travel|\btour\b|holiday|vacation|honeymoon|wildlife|safari|itinerary|sightseeing|ghumna|ghoomna|yatra|यात्रा|घूम|टूर|हनीमून|छुट्टी/i],
  ["concierge", /concierge|\bvip\b|personal assist|shopping|reservation|guest assistance|कंसीयज/i],
];

export function detectServices(text: string, known: string[]): string[] {
  const found = SERVICE_PATTERNS.filter(([, re]) => re.test(text)).map(([slug]) => slug);
  // "hotel management" also matches "hotel" — don't add a stay unless a stay is clearly asked for.
  const out = found.includes("hotel-management-marketing") && !/\bstay\b|\brooms?\b|resort|villa|book a hotel|luxury hotel/i.test(text) ? found.filter((s) => s !== "luxury-accommodation") : found;
  return out.filter((s) => known.includes(s));
}

/* ── detail extraction (only what is plainly stated) ── */
const CITIES = ["Udaipur", "Jaipur", "Jodhpur", "Jaisalmer", "Ranthambore", "Pushkar", "Delhi", "Agra", "Goa", "Kerala", "Rishikesh", "Mumbai", "Varanasi", "Shimla", "Manali", "Ladakh", "Kashmir", "Andaman", "Dubai", "Maldives", "Bali", "Thailand", "Singapore"];
const CITIES_HI: Record<string, string> = { उदयपुर: "Udaipur", जयपुर: "Jaipur", जोधपुर: "Jodhpur", जैसलमेर: "Jaisalmer", दिल्ली: "Delhi", आगरा: "Agra", गोवा: "Goa", केरल: "Kerala", ऋषिकेश: "Rishikesh", मुंबई: "Mumbai" };

export function extractDetails(text: string): LeadDetails {
  const d: LeadDetails = {};
  const city = CITIES.find((c) => new RegExp(`\\b${c}\\b`, "i").test(text)) ?? Object.entries(CITIES_HI).find(([hi]) => text.includes(hi))?.[1];
  if (city) d.destination = city;
  const guests = text.match(/(\d{1,4})\s*(guests?|people|persons?|pax|adults?|travell?ers|log|logon|mehmaan|मेहमान|लोग|व्यक्ति)/i);
  if (guests) d.guests = Number(guests[1]);
  const rooms = text.match(/(\d{1,3})\s*(rooms?|kamr[ae]|कमरे|कमरा)/i);
  if (rooms) d.rooms = Number(rooms[1]);
  const email = text.match(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i);
  if (email) d.email = email[0];
  return d;
}

/* ── intents ── */
const INTENTS: [Intent, RegExp][] = [
  ["handover", /human|real person|\bagent\b|someone|call me|call back|callback|contact (your|the) team|talk to|speak (to|with)|personal assistance|whatsapp|baat kar|baat karni|insaan|phone kar|call kar|संपर्क|बात कर|कॉल|फ़ोन|फोन/i],
  ["payment", /pay later|payment|advance|deposit|\bpay\b|\bcard\b|\bupi\b|भुगतान|पेमेंट/i],
  ["cancellation", /cancel|refund|रद्द|कैंसल/i],
  ["price", /\bprices?\b|\bpricing\b|\bcosts?\b|\brates?\b|\bcharges?\b|how much|tariff|package price|kitna|kitne|kitni|paisa|paise|kharcha|कीमत|कितना|कितने|दाम|खर्च|₹/i],
  ["availability", /availab|available|free on|book for|tomorrow|tonight|this weekend|khali|\bkal\b|उपलब्ध|खाली|कल/i],
  ["quote", /quot|enquir|inquir|\bbook\b|booking|reserve|बुक|कोटेशन/i],
  ["services", /what (do you|services)|your services|all services|services do|kya kya|सेवाएं|सेवाओं/i],
  ["thanks", /thank|thanks|dhanyavad|dhanyawad|shukriya|धन्यवाद|शुक्रिया/i],
  ["greeting", /^(?:(?:hi|hello|hey|namaste|namaskar|good (?:morning|afternoon|evening))\b|नमस्ते|नमस्कार)/i],
];
type Intent = "handover" | "payment" | "cancellation" | "price" | "availability" | "quote" | "services" | "thanks" | "greeting";

export const detectIntent = (text: string): Intent | null => INTENTS.find(([, re]) => re.test(text.trim()))?.[0] ?? null;

/* ── replies ── */
const T = {
  handover: {
    en: "Certainly. You can connect directly with our hospitality team below.",
    hi: "बिल्कुल। आप नीचे दिए गए विकल्पों से सीधे हमारी हॉस्पिटैलिटी टीम से जुड़ सकते हैं।",
    hinglish: "Bilkul. Aap neeche diye gaye options se seedhe hamari hospitality team se jud sakte hain.",
  },
  price: {
    en: "Pricing depends on your preferred dates, destination and requirements. I can help you request a personalised quotation from our team.",
    hi: "कीमत आपकी तारीखों, जगह और ज़रूरतों पर निर्भर करती है। मैं हमारी टीम से आपके लिए एक व्यक्तिगत कोटेशन मँगवाने में मदद कर सकता हूँ।",
    hinglish: "Pricing aapki dates, destination aur requirements par depend karti hai. Main hamari team se aapke liye personalised quotation request karne mein madad kar sakta hoon.",
  },
  availability: {
    en: "Let me help you request availability for your preferred date. Our team will confirm the details.",
    hi: "मैं आपकी पसंदीदा तारीख़ के लिए उपलब्धता का अनुरोध करने में मदद करता हूँ। हमारी टीम विवरण की पुष्टि करेगी।",
    hinglish: "Main aapki preferred date ke liye availability request karne mein madad karta hoon. Hamari team details confirm karegi.",
  },
  payment: {
    en: "Making an enquiry is free and nothing is charged here. Payment details are shared by our team with your personalised proposal, and nothing is booked until you approve it.",
    hi: "पूछताछ करना निःशुल्क है और यहाँ कोई भुगतान नहीं लिया जाता। भुगतान की जानकारी हमारी टीम आपके प्रस्ताव के साथ देगी, और आपकी स्वीकृति के बिना कुछ भी बुक नहीं होता।",
    hinglish: "Enquiry karna free hai aur yahan koi payment nahi li jaati. Payment ki details hamari team aapke proposal ke saath share karegi, aur aapki approval ke bina kuch bhi book nahi hota.",
  },
  cancellation: {
    en: "Cancellation terms depend on the services and partners involved, so our team confirms them in your proposal. You can also read our general Cancellation Policy on the website.",
    hi: "रद्द करने की शर्तें सेवाओं पर निर्भर करती हैं, इसलिए हमारी टीम इन्हें आपके प्रस्ताव में बताएगी। आप वेबसाइट पर हमारी सामान्य कैंसलेशन पॉलिसी भी पढ़ सकते हैं।",
    hinglish: "Cancellation terms services par depend karte hain, isliye hamari team unhe aapke proposal mein confirm karegi. Aap website par hamari general Cancellation Policy bhi padh sakte hain.",
  },
  services: {
    en: "We bring ten hospitality services together under one roof. Choose any to learn more, or tell me what you are planning.",
    hi: "हम दस हॉस्पिटैलिटी सेवाएँ एक ही छत के नीचे लाते हैं। किसी भी सेवा को चुनें, या बताइए आप क्या योजना बना रहे हैं।",
    hinglish: "Hum das hospitality services ek hi chhat ke neeche laate hain. Koi bhi service chuniye, ya bataiye aap kya plan kar rahe hain.",
  },
  thanks: {
    en: "It is a pleasure. Is there anything else I may arrange for you?",
    hi: "आपकी सेवा करना हमारा सौभाग्य है। क्या मैं आपके लिए कुछ और व्यवस्था कर सकता हूँ?",
    hinglish: "Aapki madad karke khushi hui. Kya main aapke liye kuch aur arrange kar sakta hoon?",
  },
  greeting: {
    en: "Good to hear from you. Are you planning a stay, a journey, a celebration or a special experience?",
    hi: "नमस्ते। क्या आप कोई ठहराव, यात्रा, समारोह या कोई ख़ास अनुभव प्लान कर रहे हैं?",
    hinglish: "Namaste. Kya aap koi stay, trip, celebration ya koi special experience plan kar rahe hain?",
  },
  plan: {
    en: "I've drafted a My S7 Plan with these services. You can add it to your plan, adjust it, or request a quotation.",
    hi: "मैंने इन सेवाओं के साथ आपका My S7 Plan तैयार किया है। आप इसे अपने प्लान में जोड़ सकते हैं, बदल सकते हैं, या कोटेशन माँग सकते हैं।",
    hinglish: "Maine in services ke saath aapka My S7 Plan draft kiya hai. Aap ise apne plan mein add kar sakte hain, customise kar sakte hain, ya quotation request kar sakte hain.",
  },
  quote: {
    en: "Of course. Please review your details below — our team will reply with a personalised proposal. This is an enquiry, not a confirmed booking.",
    hi: "ज़रूर। कृपया नीचे अपना विवरण देखें — हमारी टीम एक व्यक्तिगत प्रस्ताव के साथ जवाब देगी। यह एक पूछताछ है, पक्की बुकिंग नहीं।",
    hinglish: "Zaroor. Neeche apni details check kijiye — hamari team personalised proposal ke saath reply karegi. Yeh ek enquiry hai, confirmed booking nahi.",
  },
  unknown: {
    en: "I can help you explore our services, plan a stay, journey or celebration, or connect you with our team. What would you like to arrange?",
    hi: "मैं आपको हमारी सेवाएँ देखने, ठहराव, यात्रा या समारोह की योजना बनाने, या हमारी टीम से जुड़ने में मदद कर सकता हूँ। आप क्या व्यवस्था करना चाहेंगे?",
    hinglish: "Main aapko hamari services explore karne, stay, trip ya celebration plan karne, ya hamari team se connect karne mein madad kar sakta hoon. Aap kya arrange karna chahenge?",
  },
} satisfies Record<string, Record<Lang, string>>;

/** What to ask next for a single service, per language. */
const ASK: Record<string, Record<Lang, string>> = {
  "luxury-accommodation": {
    en: "Which destination and check-in date do you have in mind, and how many guests will be staying?",
    hi: "आप किस जगह और किस चेक-इन तारीख़ के बारे में सोच रहे हैं, और कितने मेहमान ठहरेंगे?",
    hinglish: "Aap kis destination aur check-in date ke baare mein soch rahe hain, aur kitne guests rukenge?",
  },
  "travel-tourism": {
    en: "May I know your preferred travel dates and how many guests will be travelling?",
    hi: "क्या मैं आपकी यात्रा की तारीख़ें और यात्रियों की संख्या जान सकता हूँ?",
    hinglish: "Kya main aapki travel dates aur kitne log travel karenge, yeh jaan sakta hoon?",
  },
  transportation: {
    en: "Where should we pick you up and drop you, and on which date and time?",
    hi: "हमें आपको कहाँ से लेना और कहाँ छोड़ना है, और किस तारीख़ व समय पर?",
    hinglish: "Aapko kahan se pick up aur kahan drop karna hai, aur kis date aur time par?",
  },
  "food-dining": {
    en: "Which city and date are you considering, and for how many guests?",
    hi: "आप किस शहर और तारीख़ के बारे में सोच रहे हैं, और कितने मेहमानों के लिए?",
    hinglish: "Aap kis city aur date ke baare mein soch rahe hain, aur kitne guests ke liye?",
  },
  "weddings-events": {
    en: "Approximately how many guests are you expecting, and in which month and city would you like to celebrate?",
    hi: "आप लगभग कितने मेहमानों की उम्मीद कर रहे हैं, और किस महीने व शहर में समारोह करना चाहेंगे?",
    hinglish: "Aap approximately kitne guests aur kis month mein wedding plan kar rahe hain?",
  },
  "exclusive-experiences": {
    en: "Which destination and date do you have in mind, and how many of you will join?",
    hi: "आप किस जगह और तारीख़ के बारे में सोच रहे हैं, और कितने लोग शामिल होंगे?",
    hinglish: "Aap kis destination aur date ke baare mein soch rahe hain, aur kitne log join karenge?",
  },
  "wellness-spa": {
    en: "Where and when would you like to unwind, and for how many guests?",
    hi: "आप कहाँ और कब आराम करना चाहेंगे, और कितने मेहमानों के लिए?",
    hinglish: "Aap kahan aur kab relax karna chahenge, aur kitne guests ke liye?",
  },
  concierge: {
    en: "What would you like us to arrange, and when?",
    hi: "आप हमसे क्या व्यवस्था करवाना चाहेंगे, और कब?",
    hinglish: "Aap humse kya arrange karwana chahenge, aur kab?",
  },
  "corporate-hospitality": {
    en: "What kind of event or travel is it, and roughly how many people, which city and which dates?",
    hi: "यह किस प्रकार का इवेंट या यात्रा है, और लगभग कितने लोग, कौन-सा शहर और कौन-सी तारीख़ें?",
    hinglish: "Yeh kis type ka event ya travel hai, aur roughly kitne log, kaunsa city aur kaunsi dates?",
  },
  "hotel-management-marketing": {
    en: "Could you tell me a little about your property — its location, number of rooms, and where you would like support?",
    hi: "क्या आप अपनी प्रॉपर्टी के बारे में बता सकते हैं — स्थान, कमरों की संख्या, और आपको किस क्षेत्र में सहायता चाहिए?",
    hinglish: "Kya aap apni property ke baare mein bata sakte hain — location, kitne rooms, aur kis area mein support chahiye?",
  },
};

const OPEN: Record<Lang, (name: string) => string> = {
  en: (n) => `Certainly — our ${n} team can help.`,
  hi: (n) => `बिल्कुल — हमारी ${n} टीम आपकी मदद कर सकती है।`,
  hinglish: (n) => `Bilkul — hamari ${n} team aapki madad kar sakti hai.`,
};

const FIELD_WORDS: Record<Lang, Record<"destination" | "date" | "guests", string>> = {
  en: { destination: "your preferred destination", date: "your preferred dates", guests: "how many guests" },
  hi: { destination: "कौन-सी जगह", date: "कौन-सी तारीख़ या महीना", guests: "कितने मेहमान" },
  hinglish: { destination: "kaunsi destination", date: "kaunsi dates ya month", guests: "kitne guests" },
};
function askFor(missing: ("destination" | "date" | "guests")[], lang: Lang) {
  const w = missing.map((m) => FIELD_WORDS[lang][m]);
  const list = w.length > 1 ? `${w.slice(0, -1).join(", ")} ${lang === "en" ? "and" : "aur"} ${w[w.length - 1]}` : w[0];
  if (lang === "hi") return `कृपया बताइए — ${list.replace(" aur ", " और ")}?`;
  if (lang === "hinglish") return `Kya aap bata sakte hain — ${list}?`;
  return `May I know ${list}?`;
}

const MONTHS: [RegExp, string][] = [
  [/\bjan(uary)?\b|जनवरी/i, "January"], [/\bfeb(ruary)?\b|फ़रवरी|फरवरी/i, "February"], [/\bmarch\b|मार्च/i, "March"], [/\bapril\b|अप्रैल/i, "April"],
  [/\bmay\b(?! i\b)|मई/i, "May"], [/\bjune?\b|जून/i, "June"], [/\bjuly\b|जुलाई/i, "July"], [/\baug(ust)?\b|अगस्त/i, "August"],
  [/\bsep(t|tember)?\b|सितंबर/i, "September"], [/\boct(ober)?\b|अक्टूबर/i, "October"], [/\bnov(ember)?\b|नवंबर/i, "November"], [/\bdec(ember)?\b|दिसंबर/i, "December"],
];
const monthIn = (text: string) => MONTHS.find(([re]) => re.test(text))?.[1];

/** Offerings named in the guest's words, limited to sub-services the site currently publishes. */
const OFFERING_HINTS: [RegExp, string][] = [
  [/airport|pick.?up|drop.?off/i, "Airport Transfers"], [/chauffeur|driver/i, "Chauffeur Services"], [/car rental|luxury car/i, "Luxury Car Rentals"],
  [/helicopter/i, "Helicopter Services"], [/private jet|\bjet\b/i, "Private Jet Booking"], [/yacht/i, "Private Boat & Yacht Experiences"],
  [/candle.?light/i, "Candlelight Dinners"], [/private chef|\bchef\b/i, "Private Chef Services"], [/catering/i, "Outdoor Catering"], [/rooftop|lakeside/i, "Rooftop & Lakeside Dining"],
  [/boat|boating|नाव|बोट/i, "Private Lake Boat Rides"], [/balloon/i, "Hot Air Balloon Rides"], [/desert safari|camel/i, "Desert Safari"], [/horse/i, "Horse Riding"],
  [/vintage car/i, "Vintage Car Experiences"], [/sunset/i, "Sunset Experiences"], [/folk|cultural (show|performance)/i, "Cultural & Folk Performances"],
  [/villa/i, "Private Villas"], [/palace|haveli|heritage hotel/i, "Heritage Hotels & Palaces"], [/boutique/i, "Boutique Hotels"], [/homestay/i, "Luxury Homestays"],
  [/jungle|wildlife lodge/i, "Jungle Lodges"], [/glamping|camping|tent/i, "Luxury Camping & Glamping"], [/\bhotels?\b|resort|होटल/i, "Luxury Hotels & Resorts"],
  [/destination wedding/i, "Destination Weddings"], [/palace wedding|royal wedding/i, "Royal Palace Weddings"], [/birthday|anniversary/i, "Birthday & Anniversary Events"],
  [/pre.?wedding|photoshoot/i, "Pre-Wedding Photoshoots"], [/decor/i, "Wedding Planning & Decoration"],
  [/honeymoon/i, "Honeymoon Packages"], [/wildlife|tiger safari|jungle safari/i, "Wildlife Safari Packages"], [/weekend/i, "Luxury Weekend Getaways"], [/spiritual|pilgrim|temple|religious/i, "Religious & Spiritual Tours"],
  [/\bspa\b|massage/i, "Luxury Spa Reservations"], [/ayurved/i, "Ayurvedic Treatments"], [/yoga|meditation/i, "Yoga & Meditation Retreats"],
  [/team.?building/i, "Team-Building Activities"], [/offsite|corporate retreat/i, "Corporate Retreats"], [/\bmice\b|conference/i, "MICE Tourism"],
  [/revenue/i, "Revenue Management"], [/\bota\b/i, "OTA Management"], [/social media/i, "Social Media Management"], [/branding/i, "Hotel Branding"], [/digital marketing/i, "Digital Marketing"],
];
export function detectOfferings(text: string, published: string[]) {
  return Array.from(new Set(OFFERING_HINTS.filter(([re, name]) => published.includes(name) && re.test(text)).map(([, name]) => name)));
}

export const UNAVAILABLE_NOTE = "I can still help you explore our services or connect you directly with our team.";

/* ── FAQ matching ── */
const STOP = new Set("a an the is are do does i you we your our my me to of for in on and or can what how with be it this that will".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

export function matchFaq(text: string, faqs: Faq[]): Faq | null {
  const q = new Set(words(text));
  if (q.size < 2) return null;
  let best: Faq | null = null;
  let bestScore = 0;
  for (const f of faqs) {
    const fw = new Set(words(f.q));
    const hit = [...q].filter((w) => fw.has(w)).length;
    const score = hit / Math.max(3, Math.min(q.size, fw.size));
    if (hit >= 2 && score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  return bestScore >= 0.5 ? best : null;
}

/** Answers one guest message without AI. `known` is what the guest already told us. */
export function fallbackRespond(text: string, cfg: Pick<ConciergePublicConfig, "services" | "faqs">, known: LeadDetails = {}): FallbackReply {
  const lang = detectLang(text);
  const slugs = cfg.services.map((s) => s.slug);
  const nameOf = (slug: string) => cfg.services.find((s) => s.slug === slug)?.name ?? slug;
  const services = detectServices(text, slugs);
  const details = extractDetails(text);
  if (services.length) details.services = Array.from(new Set([...(known.services ?? []), ...services]));
  const intent = detectIntent(text);

  if (intent === "handover") return { text: T.handover[lang], ui: [{ kind: "handover" }], details };
  if (intent === "payment") return { text: T.payment[lang], details };
  if (intent === "cancellation") return { text: T.cancellation[lang], details };
  if (intent === "price") return { text: T.price[lang], ui: [{ kind: "summary" }], details };
  if (intent === "availability") return { text: T.availability[lang], ui: [{ kind: "summary" }], details };

  if (services.length >= 2) {
    const items: PlanSuggestion[] = services.map((slug) => ({ slug, items: detectOfferings(text, cfg.services.find((s) => s.slug === slug)?.subServices ?? []) }));
    return { text: T.plan[lang], ui: [{ kind: "plan", items }], details };
  }
  if (services.length === 1) {
    const slug = services[0];
    const merged = { ...known, ...details };
    const month = monthIn(text);
    if (month && !merged.dateFrom && !merged.requirements) details.requirements = `Preferred month: ${month}`;
    const have = { destination: !!merged.destination, date: !!(merged.dateFrom || month || /preferred month/i.test(merged.requirements ?? "")), guests: !!merged.guests };
    const missing = (Object.keys(have) as (keyof typeof have)[]).filter((k) => !have[k]);
    if (slug === "hotel-management-marketing" || slug === "concierge" || missing.length === 3) return { text: `${OPEN[lang](nameOf(slug))} ${ASK[slug]?.[lang] ?? T.unknown[lang]}`, details };
    if (!missing.length) return { text: `${OPEN[lang](nameOf(slug))} ${T.quote[lang]}`, ui: [{ kind: "summary" }], details };
    return { text: `${OPEN[lang](nameOf(slug))} ${askFor(missing, lang)}`, details };
  }
  if (intent === "quote") return { text: T.quote[lang], ui: [{ kind: "summary" }], details };

  const faq = matchFaq(text, cfg.faqs);
  if (faq) return { text: faq.a, details };

  if (intent === "services") return { text: T.services[lang], ui: [{ kind: "services" }], details };
  if (intent === "thanks") return { text: T.thanks[lang], details };
  if (intent === "greeting") return { text: T.greeting[lang], details };
  if (details.destination) return { text: `${details.destination} — ${T.unknown[lang]}`, ui: [{ kind: "services" }], details };
  return { text: T.unknown[lang], ui: [{ kind: "services" }], details };
}
