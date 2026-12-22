import { getTourStops, tidy } from "@/lib/destinations";
import { google } from "@/lib/google";
import { formatRs, getTourBasePrice, getTourDifficulty, parseDays, parsePriceRs, type Region } from "@/lib/tour-meta";
import { getTourCardTitle } from "@/lib/tour-card-images";
import type { Tour } from "@/lib/tour-types";
import { tours } from "@/lib/tours";
import { brand, tourBookingMessage } from "@/lib/whatsapp";

/**
 * The site's assistant. It answers from the tour data in the browser,
 * so replies are instant and prices are always the ones on the page. Anything it cannot answer
 * comes back with `understood: false`, for the AI service or the team to pick up.
 */
export const ASSISTANT = "Moiz Assistant";

type Lang = "en" | "ur";
type People = "Family" | "Couple" | "Group" | "Solo";
type Slot = "days" | "people" | "budget";
type HireSlot = "from" | "to" | "dates" | "heads";
/** A request to hire a vehicle with driver, in the visitor's own words. */
type Hire = { vehicle: string; from?: string; to?: string; dates?: string; heads?: string };

/** What the conversation has settled so far. */
export type Trip = {
  lang?: Lang;
  tour?: string;
  place?: Region;
  days?: [number, number];
  people?: People;
  count?: number;
  budget?: number;
  hire?: Hire;
  /** Set while the trip finder or the hire form waits for an answer. */
  asking?: Slot | HireSlot;
};

export type Reply = {
  text: string;
  list?: string[];
  /** Slugs, shown as cards. */
  tours: string[];
  link?: { href: string; label: string };
  /** Message to pre-fill when a WhatsApp button belongs under the reply. */
  whatsapp?: string;
  /** Suggested next questions. */
  ask: string[];
  trip: Trip;
  understood: boolean;
};

/* ---------- Reading the question ---------- */

const urduWords: [RegExp, string][] = [
  [/ہنزہ/g, " hunza "], [/سکردو|اسکردو/g, " skardu "], [/کشمیر/g, " kashmir "], [/ناران|کاغان/g, " naran "],
  [/سوات|کالام/g, " swat "], [/کمراٹ/g, " kumrat "], [/شوگران/g, " shogran "], [/فیری ?میڈوز?/g, " fairy meadows "],
  [/قیمت|کتنے کا|خرچہ|ریٹ/g, " price "], [/دنوں?/g, " din "], [/ہوٹل|کمرہ/g, " hotel "], [/کھانا/g, " khana "],
  [/بچوں|بچے/g, " kids "], [/بکنگ|بک کر/g, " book "], [/فیملی/g, " family "], [/نمبر|رابطہ/g, " contact "],
  [/سلام/g, " salam "], [/شکریہ/g, " shukriya "], [/سستا/g, " sasta "], [/ٹور|پیکج/g, " tour "],
];

const placeWords: Record<Region, RegExp> = {
  Hunza: /\b(hunza|khunjerab|china border|attabad|passu|naltar)\b/,
  Skardu: /\b(skardu|iskardu|deosai|manthoka|shangrila|basho)\b/,
  Kashmir: /\b(kashmir|neelum|neelam|sharda|arang|taobat|keran)\b/,
  Naran: /\b(naran|kaghan|saif|babusar|lulusar)\b/,
  Swat: /\b(swat|kalam|malam|bahrain|mahodand)\b/,
  Kumrat: /\b(kumrat|jahaz banda|katora)\b/,
  "Fairy Meadows": /\b(fairy|meadows?|nanga parbat)\b/,
  Shogran: /\b(shogran|siri paye|khanpur)\b/,
};

const elsewhere =
  /\b(murree|chitral|kalash|ziarat|quetta|gwadar|astore|k2|dubai|turkey|baku|azerbaijan|malaysia|thailand|umrah|hajj|saudi|iran|europe|nepal|maldives|(?:lahore|islamabad|karachi) city)\b/;

const romanUrdu =
  /\b(kya|kia|kitn\w+|hai|hain|ho|ka|ki|ke|mein|mai|mujhe|humein|hum|chahiye|chahye|karna|karni|jana|jaana|batao|batain|bata|din|log|aap|ap|kab|kahan|kaise|kesa|kaisa|nahi|haan|acha|shukriya|bhai|sasta|sasti|sab|se|paise|kharcha|bach\w+|khana|dost|biwi|salam|alaikum|tak|sakte|sakta|kaun|wala|wali)\b/g;

/** One wrong, missing or extra letter, with the first letter right. */
function nearly(a: string, b: string) {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

const spellings = ["hunza", "skardu", "kashmir", "naran", "kumrat", "shogran", "neelum", "deosai"];

function clean(raw: string) {
  let text = raw.toLowerCase().replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
  for (const [pattern, word] of urduWords) text = text.replace(pattern, word);
  return text
    .replace(/(\d),(?=\d{2,3})/g, "$1")
    .replace(/[^\p{L}\p{N}%.\s-]/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/[a-z]{5,}/g, (word) => spellings.find((name) => name === word) ?? spellings.find((name) => nearly(word, name)) ?? word)
    .replace(/\s+/g, " ")
    .trim();
}

const numberWords: Record<string, number> = { do: 2, two: 2, teen: 3, three: 3, char: 4, chaar: 4, four: 4, paanch: 5, panch: 5, five: 5, six: 6, seven: 7, eight: 8 };

function readDays(text: string): [number, number] | undefined {
  const value = text.replace(/\b(do|two|teen|three|chaa?r|four|paa?nch|five|six|seven|eight)(?= (?:din|days?|roz|nights?)\b)/g, (word) => String(numberWords[word]));
  const match = value.match(/\b(\d{1,2})(?:\s*(?:-|to|se|or|ya)\s*(\d{1,2}))?\s*-?\s*(?:days?|din|roz)\b(\s*(?:or more|se zyada|ya zyada|plus))?/);
  if (match) {
    const from = Number(match[1]);
    return [from, match[2] ? Number(match[2]) : match[3] ? 30 : from];
  }
  if (/\bweek ?end\b/.test(text)) return [2, 3];
  if (/\b(a|one|1|ek) (week|hafta|hafte)\b/.test(text)) return [6, 8];
}

function readBudget(text: string) {
  const match = text.match(/\b(\d+(?:\.\d+)?)\s*(k|hazaa?r|thousand|lakh|lac)\b/);
  if (match) return Number(match[1]) * (/^la/.test(match[2]) ? 100000 : 1000);
  const plain = text.match(/\b(\d{4,6})\b/);
  return plain && Number(plain[1]) >= 5000 ? Number(plain[1]) : undefined;
}

function readPeople(text: string): People | undefined {
  if (/\b(couple|honeymoon|wife|husband|biwi|mian|shohar|newly ?wed)\b/.test(text)) return "Couple";
  if (/\b(family|families|parents|ammi|walid\w*|bach\w+|kids?|children)\b/.test(text)) return "Family";
  if (/\b(friends?|dost\w*|group|bachelors?|colleagues|office trip)\b/.test(text)) return "Group";
  if (/\b(solo|alone|akel[aie]|just me)\b/.test(text)) return "Solo";
}

function readCount(text: string) {
  const match = text.match(/\b(\d{1,3})\s*(?:log\w*|people|persons?|adults?|bande|afraa?d|friends|dost\w*|of us|seats?|members?)\b/);
  return match ? Number(match[1]) : undefined;
}

type Topic =
  | "human" | "refund" | "pay" | "kids" | "food" | "seats" | "weather" | "hotel" | "jeep" | "excluded" | "included" | "pickup"
  | "when" | "cnic" | "pack" | "women" | "hard" | "custom" | "plan" | "reviews" | "compare" | "cheapest" | "longest" | "price" | "book" | "bot";

/** First match wins, so narrow topics come before broad ones. */
const topics: [Topic, RegExp][] = [
  ["bot", /\b(are you (a )?(real|human|bot|robot|ai)|who are you|your name|tum kaun|aap kaun|ap kaun|naam kya|insan ho|robot|what can you do)\b/],
  ["compare", /\b(compare|vs|versus|difference|better|behtar|farq)\b/],
  ["refund", /\b(refund|cancel\w*|wapas|wapis|money back)\b/],
  ["seats", /\b(seats?|slots?|availab\w+|jagah)\b/],
  ["weather", /\b(weather|mausam|snow|snowfall|baraf|barish|rain|temperature|season|best time|best month|road open|roads? (closed|open)|landslide)\b/],
  ["pay", /\b(pay|payment|advance|deposit|easypaisa|jazzcash|bank|install?ments?|registration)\b/],
  ["cnic", /\b(cnic|passport|id card|shanakhti|documents?|foreigners?|noc|visa)\b/],
  ["pack", /\b(pack|packing|bring|carry|clothes|kapre|kapray|shoes|jootay|saman)\b/],
  ["kids", /\b(kids?|child|children|baby|infant|bach[aeiy]\w*|bacho\w*)\b/],
  ["food", /\b(food|meals?|breakfast|dinner|lunch|khana|khane|nashta|menu)\b/],
  ["hotel", /\b(hotels?|rooms?|stay|accommodation|kamra|rehna|rehne|tents?|sharing)\b/],
  ["jeep", /\b(jeeps?|4x4|bus|coaster|transport|gari|gaari|vehicle)\b/],
  ["excluded", /\b(not included|exclud\w+|extra (cost|charges?|kharcha)|hidden|shamil nahi)\b/],
  ["included", /\b(includ\w+|shamil|services|facilities|kya kya mil\w+)\b/],
  ["pickup", /\b(pick ?-?up|pickups|kahan se|se ja\w+|where .*(leave|start|depart)|(from|se) (lahore|islamabad|karachi|multan|faisalabad|rawalpindi|pindi|gujranwala|sialkot)|(lahore|islamabad|karachi|multan|faisalabad|rawalpindi|pindi|gujranwala|sialkot))\b/],
  ["when", /\b(when|kab|dates?|tareekh|schedule|next (trip|tour|departure)|leaves?|departure|depart|friday|weekly|timing)\b/],
  ["women", /\b(girls?|females?|women|woman|ladies|larki\w*|safe|safety|mehfooz)\b/],
  ["hard", /\b(hard|difficult\w*|easy|easiest|mushkil|asaa?n|trek\w*|hik\w+|walk\w*|fitness|elderly|buzurg|old parents)\b/],
  ["custom", /\b(private|custom\w*|own (car|dates|group)|apni|alag|corporate|personal tour)\b/],
  ["plan", /\b(itinerary|day by day|day wise|daily plan|full plan|day ?1|route|schedule|din ka plan|kya kya dekh\w+|places (covered|to see|we visit)|what (will|do) we see)\b/],
  ["reviews", /\b(reviews?|ratings?|trust\w*|genuine|fraud|scam|bharosa|feedback)\b/],
  ["human", /\b(whats ?app|contact|call|phone|number|office|address|human|agent|real person|talk to|baat kar\w*|rabta)\b/],
  ["cheapest", /\b(cheap\w*|lowest|sast[aieo]\w*|least expensive|kam (price|paise|budget|qeemat))\b/],
  ["longest", /\b(longest|biggest|sab se (bara|lamba)|most days)\b/],
  ["book", /\b(book\w*|reserve|confirm|seat chahiye)\b/],
  ["price", /\b(prices?|cost\w*|rates?|fare|charges?|how much|kitn\w+|qeemat|keemat|kharcha|paise|total|rent)\b/],
];

const finder = /\b(help me (choose|pick|plan)|plan (my|a|karn\w*|kar\w*|bana\w*)|trip plan|suggest\w*|recommend\w*|which (tour|trip|one)|best (tour|trip)|kaunsa|konsa|find (me )?(a )?(trip|tour)|find my trip)\b/;
const vehicle = /\b(coasters?|grand ?cabins?|hiace|vans?|bus|buses|gari|gaari|vehicle)\b/;
const hireWords = /\b(hire|rent\w*|kiraya|kiraye|book\w*|chahiye|chahye|need|want|private|own|rates?|price|fare|how much|kitn\w+|get a)\b/;
const cities = /\b(lahore|islamabad|rawalpindi|pindi|karachi|multan|faisalabad|gujranwala|sialkot|peshawar|sargodha|gujrat|bahawalpur|sahiwal|wazirabad|abbottabad)\b/;
const allTours = /\b((all|your|sab|sare|saare|list|show|see|kaun kaun|kon kon)\b.*\b(tours?|trips?|packages?|packag\w*)|^(tours?|trips?|packages?))\b/;
const greeting = /^(hi+|hey+|hello+|helo|salam|slam|aoa|assala\w*|asalam\w*|good (morning|evening|afternoon)|start)\b/;
const thanks = /\b(thanks?|thank you|thx|shukriya|shukria|great|perfect|ok|okay|acha|theek|bye|allah hafiz|khuda hafiz)\b/;
/** Real questions the site holds no answer for. */
const unknowable = /\b(wi-?fi|internet|signals?|sim|network|electricity|bijli|atm|petrol|drone|pets?|dog|swim\w*|smok\w+|washroom\w*|toilets?|wheelchair|pregnan\w*|oxygen|doctor|hospital|insurance|visa)\b/;
const filler = new Set(
  "a an the is are am i we you me my our your it this that these those to of in on at for and or with about tell show want need like go going visit see have has do does can could would will please pls plz any some there from by be how what which tour tours trip trips package packages detail details info information more jana jaana hai hain ho ka ki ke ko mein mai mujhe humein hum chahiye chahye karna karni batao batain bata aap ap se sab per person head rs pkr up under upto within budget max less than tak din days day night nights places place valley lake border northern north pakistan also let us lets just know looking good nice best new next".split(" "),
);

/* ---------- Tour facts ---------- */

const bySlug = (slug?: string) => tours.find((tour) => tour.slug === slug);
const price = (tour: Tour) => getTourBasePrice(tour) ?? 0;
const other = /adventure explorers|saif ullah|0318/i;
const plain = (text: string) => tidy(text).replace(/ & /g, " and ");
const lines = (items: string[] = []) => items.filter((item) => !other.test(item)).flatMap((item) => item.split(" · ")).map(plain);

/** The weekday a tour leaves, when its page fixes one. */
function weekday(tour: Tour) {
  return `${tour.departureInfo}`.match(/every (\w+day)|^(\w+day) night departure/i)?.slice(1).find(Boolean);
}

function findTours(text: string) {
  const places = (Object.keys(placeWords) as Region[]).filter((place) => placeWords[place].test(text));
  if (!places.length) return { places, found: [] as Tour[] };
  let found = tours.filter((tour) => places.every((place) => getTourStops(tour).includes(place)));
  if (/taobat/.test(text)) found = tours.filter((tour) => tour.slug === "azad-kashmir-taobat");
  else if (/\b(sharda|arang)\b/.test(text)) found = tours.filter((tour) => tour.slug.includes("sharda"));
  if (/besham/.test(text)) found = found.filter((tour) => tour.slug.includes("besham"));
  // A bare "Naran" means the Naran trip first, then the longer routes that pass through.
  if (places.length === 1) {
    const rank = (tour: Tour) => (getTourCardTitle(tour).startsWith(places[0]) ? 0 : 1);
    found = [...found].sort((a, b) => rank(a) - rank(b));
  }
  return { places, found };
}

/** Tours that meet everything asked for. */
function matching({ place, days, people, budget }: Trip) {
  return tours
    .filter((tour) => !place || getTourStops(tour).includes(place))
    .filter((tour) => !days || (parseDays(tour.duration) >= days[0] && parseDays(tour.duration) <= days[1]))
    .filter((tour) => !budget || price(tour) <= budget)
    .filter((tour) => people !== "Family" || getTourDifficulty(tour) !== "Challenging");
}

/** Closest tours when nothing meets it all: the place counts most, then days, then price. */
function nearest({ place, days, people, budget }: Trip) {
  const away = (tour: Tour) => {
    const length = parseDays(tour.duration);
    return (
      (place && !getTourStops(tour).includes(place) ? 100 : 0) +
      (people === "Family" && getTourDifficulty(tour) === "Challenging" ? 60 : 0) +
      (days ? Math.max(days[0] - length, length - days[1], 0) * 10 : 0) +
      (budget ? Math.max(0, price(tour) - budget) / 1000 : 0)
    );
  };
  return [...tours].sort((a, b) => away(a) - away(b)).slice(0, 2);
}

/* ---------- Answering ---------- */

const chips = {
  en: {
    choose: "Help me choose a trip", price: "How much is it?", included: "What is included?", plan: "Show the day by day plan",
    pickup: "Where is the pickup?", when: "When does it leave?", book: "I want to book", human: "Talk to the team", pay: "How do I pay?",
    cheap: "Cheapest tour", kids: "Is there a child price?", pack: "What should I bring?", all: "Show all tours", food: "What food do we get?",
    hire: "Hire a coaster", stop: "Stop", dates: ["This weekend", "Next week", "Dates not fixed yet"], heads: ["10 people", "20 people", "30 people"],
    days: ["2 to 3 days", "4 to 5 days", "6 days or more"], people: ["Family", "Couple", "Group of friends", "Just me"],
    budget: ["Up to Rs. 20,000", "Up to Rs. 30,000", "Any budget"],
  },
  ur: {
    choose: "Trip choose karne mein help karein, suggest karein", price: "Price kitni hai?", included: "Kya kya shamil hai?", plan: "Din ka plan batao",
    pickup: "Pickup kahan se hai?", when: "Tour kab jata hai?", book: "Book karna hai", human: "Team se baat karni hai", pay: "Payment kaise karni hai?",
    cheap: "Sab se sasta tour", kids: "Bachon ka charge kya hai?", pack: "Kya saman lana hai, packing?", all: "Sab tours dikhao", food: "Khana kya milega?",
    hire: "Coaster hire karni hai", stop: "Rehne dein, stop", dates: ["Is weekend par", "Agle hafte", "Date abhi fix nahi"], heads: ["10 log", "20 log", "30 log"],
    days: ["2 se 3 din", "4 se 5 din", "6 din ya zyada"], people: ["Family", "Couple", "Dost, group", "Akela, solo"],
    budget: ["Rs. 20,000 tak", "Rs. 30,000 tak", "Koi bhi budget"],
  },
} as const;

/** First suggestions, chosen for the page the visitor is on. */
export function openingQuestions(pathname: string): string[] {
  const c = chips.en;
  if (bySlug(pathname.match(/^\/tours\/([^/]+)/)?.[1])) return [c.price, c.included, c.pickup, c.plan];
  const place = pathname.match(/^\/destinations\/([^/]+)/)?.[1]?.replace(/-/g, " ");
  if (place) return [`Tours to ${place.replace(/\b\w/g, (letter) => letter.toUpperCase())}`, c.choose, c.cheap, c.human];
  if (pathname.startsWith("/contact")) return [c.human, c.hire, c.pay, c.choose];
  return [c.choose, c.cheap, c.hire, "Mujhe family trip plan karni hai"];
}

export function answer(question: string, before: Trip = {}, pageTour?: string): Reply {
  const text = clean(question);
  const urduHits = text.match(romanUrdu)?.length ?? 0;
  const inUrduScript = /[\u0600-\u06ff]/.test(question);
  const lang: Lang = inUrduScript || urduHits ? "ur" : before.lang && text.split(" ").length < 4 ? before.lang : "en";
  const c = chips[lang];
  const t = (en: string, ur: string) => (lang === "ur" ? ur : en);

  const { places, found } = findTours(text);
  const topic = places.length > 1 && !found.length ? "compare" : topics.find(([, pattern]) => pattern.test(text))?.[0];
  const said: Trip = { days: readDays(text), people: readPeople(text), count: readCount(text), budget: readBudget(text) };
  const base: Trip = { ...before, lang, asking: undefined };
  if (places.length) base.place = places[0];
  if (said.days) base.days = said.days;
  if (said.people) base.people = said.people;
  if (said.count) base.count = said.count;
  if (said.budget) base.budget = said.budget;

  /** The one tour this is about: named now, or carried from before or the page. */
  const focus = places.length ? (found.length === 1 ? found[0] : undefined) : (bySlug(before.tour) ?? (before.place ? undefined : bySlug(pageTour)));
  base.tour = focus?.slug ?? (places.length ? undefined : before.tour);
  const scope = focus ? [focus] : places.length ? found : before.place || before.days || before.budget ? matching(before) : [];

  const reply = (body: Partial<Reply> & { text: string }): Reply => ({ tours: [], ask: [], trip: base, understood: true, ...body });
  const cards = (list: Tour[]) => list.slice(0, 4).map((tour) => tour.slug);
  const which = scope.length > 1 ? scope.slice(0, 3).map((tour) => getTourCardTitle(tour)) : [];
  const group = said.people ?? before.people;

  const giveUp = (): Reply =>
    reply({
      understood: false,
      text: t(
        `I don't have a sure answer to that, so I won't guess. The team can tell you on WhatsApp.`,
        `Is ka pakka jawab mere paas nahi, is liye andaza nahi lagaunga. Team WhatsApp par bata degi.`,
      ),
      whatsapp: `Hi ${brand.name}, ${question.trim()}`,
      tours: places.length ? cards(scope) : [],
      ask: [c.choose, c.all],
    });

  // A chip or a typed tour name: match the exact short title first.
  const named = tours.find((tour) => clean(getTourCardTitle(tour)) === text);
  if (named) return aboutTour(named);

  function aboutTour(tour: Tour): Reply {
    return reply({
      text: t(
        `${getTourCardTitle(tour)} is ${parseDays(tour.duration)} days and costs ${tour.pricePerHead} per person. ${tidy(tour.summary)}`,
        `${getTourCardTitle(tour)} ${parseDays(tour.duration)} din ka tour hai, ${tour.pricePerHead} per person. Raste mein: ${tour.attractions.slice(0, 5).join(", ")}.`,
      ),
      tours: [tour.slug],
      ask: [c.included, c.plan, c.pickup, c.book],
      trip: { ...base, tour: tour.slug },
    });
  }

  /* The trip finder: one question at a time, then tours. */
  const next = (trip: Trip, skip?: Slot): Reply => {
    const slot = (["days", "people", "budget"] as Slot[]).find((key) => key !== skip && trip[key] === undefined);
    if (!slot) return suggest(trip);
    const asks: Record<Slot, string> = {
      days: t("Happy to help. How many days do you have?", "Zaroor. Aap ke paas kitne din hain?"),
      people: t("Who is travelling?", "Kaun kaun ja raha hai?"),
      budget: t("What is your budget per person?", "Per person budget kitna hai?"),
    };
    return reply({ text: asks[slot], ask: [...c[slot]], trip: { ...trip, asking: slot } });
  };

  function suggest(trip: Trip): Reply {
    const fits = matching(trip);
    const wants = [
      trip.place,
      trip.days && (trip.days[1] >= 30 ? t(`${trip.days[0]} days or more`, `${trip.days[0]} din ya zyada`) : trip.days[0] === trip.days[1] ? t(`${trip.days[0]} days`, `${trip.days[0]} din`) : t(`${trip.days[0]} to ${trip.days[1]} days`, `${trip.days[0]} se ${trip.days[1]} din`)),
      trip.people && { Family: t("family", "family"), Couple: "couple", Group: t("friends", "dost"), Solo: t("one person", "akela safar") }[trip.people],
      trip.budget && trip.budget < 900000 && t(`up to ${formatRs(trip.budget)}`, `${formatRs(trip.budget)} tak`),
    ].filter(Boolean).join(", ");
    const done = { ...trip, asking: undefined, tour: fits.length === 1 ? fits[0].slug : undefined };
    if (!fits.length)
      return reply({
        text: t(
          `No tour fits all of that (${wants}). These come closest, and the team can also plan a private trip.`,
          `Is sab ke mutabiq (${wants}) koi tour nahi hai. Yeh sab se qareeb hain, aur team private trip bhi plan kar sakti hai.`,
        ),
        tours: cards(nearest(trip)),
        whatsapp: `Hi ${brand.name}, I am looking for a trip: ${wants}. Can you help?`,
        ask: [c.choose, c.all],
        trip: { lang },
      });
    const more = fits.length > 4 ? t(` Here are 4 of ${fits.length}.`, ` ${fits.length} mein se 4 yeh hain.`) : "";
    return reply({
      text:
        t(
          fits.length === 1 ? `This one fits: ${wants}.` : `These fit: ${wants}.`,
          fits.length === 1 ? `Yeh tour aap ke liye theek hai: ${wants}.` : `Yeh tours aap ke liye theek hain: ${wants}.`,
        ) + more,
      tours: cards(fits),
      ask: fits.length === 1 ? [c.included, c.pickup, c.book] : [...fits.slice(0, 2).map((tour) => getTourCardTitle(tour)), c.pay],
      trip: done,
    });
  }

  /* Vehicle hire: collects the request and hands it to the team. There are no fares on the site to quote. */
  function askHire(hire: Hire, retry = false): Reply {
    const slot = (["from", "to", "dates", "heads"] as HireSlot[]).find((key) => !hire[key]);
    if (!slot)
      return reply({
        text: t("Your request is ready. Send it on WhatsApp and the team will reply with the vehicle and fare.", "Aap ki request tayyar hai. WhatsApp par bhej dein, team gari aur kiraya bata degi."),
        list: [`${t("Vehicle", "Gari")}: ${hire.vehicle}`, `${t("From", "Kahan se")}: ${hire.from}`, `${t("To", "Kahan tak")}: ${hire.to}`, `${t("Dates", "Dates")}: ${hire.dates}`, `${t("People", "Log")}: ${hire.heads}`],
        whatsapp: `Hi ${brand.name}, I want to hire a vehicle.\nVehicle: ${hire.vehicle}\nFrom: ${hire.from}\nTo: ${hire.to}\nDates: ${hire.dates}\nPeople: ${hire.heads}\nPlease share availability and the fare.`,
        ask: [c.hire, c.choose],
        trip: { ...base, hire: undefined },
      });
    const asks: Record<HireSlot, string> = {
      from: t(`I'll put a ${hire.vehicle} request together for the team, who confirm the fare. Where do you start from?`, `Main ${hire.vehicle} ki request bana deta hoon, kiraya team confirm karegi. Kahan se nikalna hai?`),
      to: t("Where do you want to go?", "Kahan jana hai?"),
      dates: t("Which dates, and for how many days?", "Kaunsi date, aur kitne din ke liye?"),
      heads: retry ? t("Roughly how many people? A number is enough.", "Taqreeban kitne log? Sirf number likh dein.") : t("How many people are travelling?", "Kitne log hain?"),
    };
    const options: Record<HireSlot, readonly string[]> = { from: ["Lahore", "Islamabad", "Faisalabad"], to: ["Hunza", "Skardu", "Kashmir", "Naran", "Swat"], dates: c.dates, heads: c.heads };
    return reply({ text: asks[slot], ask: [...options[slot], c.stop], trip: { ...base, hire, asking: slot } });
  }

  if (before.hire && before.asking) {
    if (/\b(stop|cancel|never mind|rehne dein|chhoro)\b/.test(text))
      return reply({ text: t("No problem, I've dropped the request.", "Theek hai, request chhor di."), ask: [c.choose, c.hire], trip: { ...before, lang, hire: undefined, asking: undefined } });
    // City names, places and dates belong to the form. Anything that reads as another question leaves it.
    const another = question.includes("?") || /^(how|what|which|do|does|is|are|can|kya)\b/.test(text) || vehicle.test(text) || finder.test(text);
    if (!another) {
      const slot = before.asking as HireSlot;
      const typed = question.trim().slice(0, 80);
      const words = slot === "dates" ? typed : typed[0].toUpperCase() + typed.slice(1);
      const heads = text.match(/\d{1,3}/)?.[0];
      if (slot === "heads" && !heads) return askHire(before.hire, true);
      return askHire({ ...before.hire, [slot]: slot === "heads" ? heads : words });
    }
  }
  base.hire = undefined;
  const onlyVehicle = vehicle.test(text) && text.split(" ").length < 3;
  if (vehicle.test(text) && (hireWords.test(text) || onlyVehicle) && !/\b(tour|included?|ac)\b/.test(text)) {
    const start = text.match(new RegExp(`from ${cities.source}`))?.[1] ?? text.match(new RegExp(`${cities.source} se\\b`))?.[1] ?? text.match(cities)?.[1];
    return askHire({
      vehicle: /cabin/.test(text) ? "Grand Cabin" : /hiace|van/.test(text) ? "Van" : "Coaster",
      from: start && start[0].toUpperCase() + start.slice(1),
      to: places.join(" and ") || undefined,
      heads: said.count ? String(said.count) : undefined,
    });
  }

  if (before.asking && !before.hire) {
    const slot = before.asking as Slot;
    if (slot === "budget" && /\b(any|koi|flexible|no limit)\b/.test(text)) return next({ ...base, budget: 999999 });
    if (said[slot] !== undefined) return next(base);
    if (/\b(any|koi|not sure|pata nahi|flexible|skip)\b/.test(text)) return next(slot === "days" ? { ...base, days: [1, 30] } : slot === "people" ? { ...base, people: "Group" } : base);
  }
  if (!topic && finder.test(text)) {
    const fresh: Trip = { lang, place: base.place, ...Object.fromEntries(Object.entries(said).filter(([, value]) => value !== undefined)) };
    return next({ ...fresh, place: places[0] });
  }

  if (!topic || topic === "price" || topic === "pickup") {
    const gone = text.match(elsewhere)?.[0];
    if (gone)
      return reply({
        text: t(
          `We don't have a set tour to ${gone[0].toUpperCase()}${gone.slice(1)}. Our tours cover Hunza, Skardu, Kashmir, Fairy Meadows, Naran, Swat, Kumrat and Shogran. Ask the team if you need a private trip.`,
          `${gone[0].toUpperCase()}${gone.slice(1)} ka tour hamare paas nahi hai. Hamare tours Hunza, Skardu, Kashmir, Fairy Meadows, Naran, Swat, Kumrat aur Shogran ke hain. Private trip ke liye team se poochein.`,
        ),
        whatsapp: `Hi ${brand.name}, do you arrange trips to ${gone}?`,
        ask: [c.choose, c.all],
      });
  }
  if (unknowable.test(text)) return giveUp();

  const about = focus ? getTourCardTitle(focus) : "";
  const pickOne = t("Pick a tour and I'll show its details.", "Tour choose karein, main us ki detail dikhata hoon.");

  switch (topic) {
    case "bot":
      return reply({
        text: t(
          `I'm ${ASSISTANT}, the automated assistant for ${brand.name}. I'm not a real person, but I know our tours, prices, plans and pickup points. For dates and seats, the team is on WhatsApp.`,
          `Main ${ASSISTANT} hoon, ${brand.name} ka automated assistant. Mujhe tours, prices, plan aur pickup points maloom hain. Dates aur seats ke liye team WhatsApp par hai.`,
        ),
        ask: [c.choose, c.all, c.human],
      });

    case "compare": {
      const pair = places.length > 1
        ? places.map((place) => tours.find((tour) => getTourStops(tour)[0] === place && getTourStops(tour).length === 1) ?? matching({ place })[0]).filter(Boolean)
        : scope;
      if (pair.length < 2) return reply({ text: t("Tell me two places, for example Swat and Naran.", "Do jagah batayein, jaise Swat aur Naran."), ask: ["Compare Swat and Naran", "Compare Hunza and Skardu"] });
      const two = pair.slice(0, 2);
      return reply({
        text: t("Side by side:", "Dono ka muqabla:"),
        list: two.map((tour) => `${getTourCardTitle(tour)}: ${t(`${parseDays(tour.duration)} days`, `${parseDays(tour.duration)} din`)}, ${tour.pricePerHead} ${t("per person", "per person")}, ${getTourDifficulty(tour).toLowerCase()}`),
        tours: cards(two),
        ask: two.map((tour) => getTourCardTitle(tour)),
        trip: { ...base, place: undefined, tour: undefined },
      });
    }

    case "refund":
      return reply({
        text: t(
          "If the organiser cancels, tours that list a policy give a full refund. If you cancel, it depends on the tour and how close the date is, so ask for the current rule before you pay.",
          "Agar organiser tour cancel kare to jin tours par policy likhi hai un mein full refund hai. Agar aap cancel karein to yeh tour aur date par depend karta hai, is liye payment se pehle rule pooch lein.",
        ),
        whatsapp: `Hi ${brand.name}, what is the cancellation policy${about ? ` for the ${about} tour` : ""}?`,
        ask: [c.pay, c.choose],
      });

    case "seats":
    case "when": {
      const day = focus && weekday(focus);
      const ways = !focus && scope.length === 0 ? tours.filter(weekday) : scope.filter(weekday);
      const list = focus ? undefined : ways.map((tour) => `${getTourCardTitle(tour)}: ${t(`every ${weekday(tour)} night`, `har ${weekday(tour)} raat`)}`);
      return reply({
        text:
          (day ? t(`${about} leaves every ${day} night. `, `${about} har ${day} raat ko nikalta hai. `) : "") +
          t("I can't see live seats or dates. The team confirms them on WhatsApp.", "Live seats aur dates mujhe nazar nahi aatin. Team WhatsApp par confirm karti hai."),
        list: list?.length ? list : undefined,
        tours: focus ? [focus.slug] : [],
        whatsapp: about ? tourBookingMessage(about) : `Hi ${brand.name}, which tour dates have seats?`,
        ask: focus ? [c.pickup, c.price, c.pay] : [c.choose, c.pay],
      });
    }

    case "weather":
      return reply({
        text: t(
          "I don't have live weather or road reports. Mountain roads can change the route at short notice, so ask the team for this week's conditions before you book.",
          "Mere paas abhi ka mausam ya road report nahi hai. Pahari raste achanak badal sakte hain, is liye booking se pehle team se is hafte ke halaat pooch lein.",
        ),
        whatsapp: `Hi ${brand.name}, how are the weather and roads${base.place ? ` in ${base.place}` : " up north"} right now?`,
        ask: [c.pack, c.choose],
      });

    case "pay": {
      const own = lines(focus?.registration);
      return reply({
        text: own.length
          ? t(`To confirm ${about}:`, `${about} confirm karne ke liye:`)
          : t(
              "You pay an advance to confirm your seat, often 50%, and the rest at departure. The team sends the payment details on WhatsApp.",
              "Seat confirm karne ke liye advance hota hai, aksar 50%, baqi departure par. Payment ki detail team WhatsApp par bhejti hai.",
            ),
        list: own.length ? own : undefined,
        whatsapp: about ? tourBookingMessage(about) : `Hi ${brand.name}, how do I pay the advance?`,
        ask: ["Refund policy?", c.book],
      });
    }

    case "cnic":
      return reply({
        text: t(
          "Yes, every traveller carries an original CNIC for hotels and checkpoints. A valid passport also works. If you're visiting from abroad, ask the team about permits.",
          "Ji, har musafir ke paas original CNIC hona chahiye, hotel aur checkpoints ke liye. Valid passport bhi chalta hai.",
        ),
        ask: [c.pack, c.pay],
      });

    case "pack": {
      const own = lines(focus?.equipment);
      return reply({
        text: own.length ? t(`For ${about}, bring:`, `${about} ke liye saath laayein:`) : t("The basics for any northern tour:", "Har northern tour ke liye zaroori cheezein:"),
        list: own.length ? own : ["Original CNIC", "Warm jacket and raincoat", "Non-slip shoes", "Sunblock and sunglasses", "Power bank"],
        ask: [c.food, c.pickup],
      });
    }

    case "kids": {
      const own = lines(focus?.childrenPolicy);
      return reply({
        text: own.length
          ? t(`Child prices on ${about}:`, `${about} par bachon ke charges:`)
          : t(
              "Tours that list child prices take under 3s or 4s free and charge half up to about 8 years. Ask the team to confirm it for your tour.",
              "Jin tours par bachon ke charges likhe hain, un mein 3 ya 4 saal se chote free aur taqreeban 8 saal tak half charge hai. Apne tour ke liye team se confirm karein.",
            ),
        list: own.length ? own : undefined,
        whatsapp: own.length ? undefined : `Hi ${brand.name}, what is the child price${about ? ` on the ${about} tour` : ""}?`,
        ask: [t("Family trip for 3 days", "Family ke liye 3 din ka tour"), c.food],
      });
    }

    case "food": {
      const own = lines(focus?.mealInfo);
      const count = focus?.included.map((item) => item.match(/(\d+ breakfasts?).*?(\d+ dinners?)|(\d+ dinners?).*?(\d+ breakfasts?)/i)?.[0]).find(Boolean);
      return reply({
        text: focus
          ? t(`${about} includes ${plain(count ?? "breakfast and dinner")}.`, `${about} mein ${plain(count ?? "breakfast aur dinner")} shamil hain.`) + t(" Lunch and drinks are your own.", " Lunch aur drinks apne hain.")
          : t("Breakfasts and most dinners are included. Lunch, tea and cold drinks are your own.", "Breakfast aur aksar dinner shamil hain. Lunch, chai aur cold drinks apne hain."),
        list: own.length > 1 ? own : undefined,
        ask: focus ? [c.included, c.price] : [...which, c.choose],
      });
    }

    case "hotel": {
      const own = lines(focus?.included).filter((item) => /hotel|room|accommodation|sharing|tent/i.test(item));
      return reply({
        text: focus
          ? t(`Where you stay on ${about}:`, `${about} mein rehna:`)
          : t("Standard rooms are shared by 4 or 5 people. The couple price is for two, and the deluxe price is higher; both are on each tour page.", "Standard kamra 4 ya 5 log share karte hain. Couple price do logon ka hai, aur deluxe ka price alag hai; dono tour page par hain."),
        list: focus ? (own.length ? own : [t("Ask the team for the hotel names", "Hotel ke naam team se poochein")]) : undefined,
        whatsapp: `Hi ${brand.name}, which hotels do you use${about ? ` on the ${about} tour` : ""}?`,
        ask: focus ? [c.price, c.food] : [...which, c.choose],
      });
    }

    case "jeep":
      return reply({
        text: t(
          "You travel by AC coaster or Grand Cabin. Jeep rides on the mountain tracks are paid separately on most tours, so keep some cash for them.",
          "Safar AC coaster ya Grand Cabin mein hota hai. Pahari track par jeep ka kharcha aksar tours mein alag hota hai, is liye kuch cash saath rakhein.",
        ),
        whatsapp: `Hi ${brand.name}, how much is the jeep${about ? ` on the ${about} tour` : ""}?`,
        ask: focus ? [c.included, c.pickup, c.hire] : [c.hire, c.choose],
      });

    case "excluded":
    case "included": {
      if (!focus) return reply({ text: which.length ? pickOne : t("Most tours include AC transport, hotels, breakfasts and dinners, a guide, fuel and tolls. Jeeps, tickets and drinks are extra.", "Aksar tours mein AC transport, hotel, breakfast aur dinner, guide, fuel aur toll shamil hain. Jeep, tickets aur drinks alag hain."), ask: which.length ? which : [c.choose, c.all] });
      const out = topic === "excluded";
      return reply({
        text: out ? t(`Not included in ${about}:`, `${about} mein yeh shamil nahi:`) : t(`Included in ${about}:`, `${about} mein shamil hai:`),
        list: lines(out ? focus.excluded : focus.included),
        tours: [focus.slug],
        ask: [out ? c.included : t("What is not included?", "Kya shamil nahi hai?"), c.price, c.book],
      });
    }

    case "pickup": {
      const own = lines(focus?.pickupPoints);
      const far = /karachi/.test(text);
      return reply({
        text:
          (far ? t("From Karachi you join the group in Lahore or Islamabad. ", "Karachi se aap Lahore ya Islamabad mein group join karte hain. ") : "") +
          (own.length
            ? t(`Pickup points for ${about}:`, `${about} ke pickup points:`)
            : t("Most tours leave from Lahore and Islamabad, and some pick up in Faisalabad, Multan and Gujranwala. The team confirms the exact spot.", "Aksar tours Lahore aur Islamabad se nikalte hain, kuch Faisalabad, Multan aur Gujranwala se bhi. Exact jagah team confirm karti hai.")),
        list: own.length ? own : undefined,
        whatsapp: own.length && !far ? undefined : `Hi ${brand.name}, where can I join${about ? ` the ${about} tour` : " a tour"}${far ? " from Karachi" : ""}?`,
        ask: focus ? [c.when, c.price, c.book] : [...which, c.when],
      });
    }

    case "women":
      return reply({
        text: t(
          "Families, women, couples and groups all travel on our tours, with a guide on every trip. Ask the team who else is in your group and about room sharing before you book.",
          "Hamare tours par families, khawateen, couples aur groups sab jate hain, aur har trip par guide hota hai. Booking se pehle team se group aur room sharing ka pooch lein.",
        ),
        whatsapp: `Hi ${brand.name}, I'd like to know about the group and rooms for women travellers${about ? ` on the ${about} tour` : ""}.`,
        ask: ["Reviews?", c.choose],
      });

    case "hard": {
      if (focus) {
        const level = getTourDifficulty(focus);
        const walk = { Easy: t("mostly short walks", "zyada tar choti walk"), Moderate: t("some hikes and long drives", "kuch hiking aur lambi drive"), Challenging: t("a real trek, about three hours up on foot", "asli trek, taqreeban teen ghante paidal chadhai") }[level];
        return reply({ text: t(`${about} is ${level.toLowerCase()}: ${walk}.`, `${about} ${level.toLowerCase()} hai: ${walk}.`), tours: [focus.slug], ask: [c.plan, c.pack] });
      }
      const wantsTrek = /trek|hik/.test(text);
      const picks = tours.filter((tour) => (wantsTrek ? getTourDifficulty(tour) === "Challenging" || tour.slug.startsWith("kumrat") : getTourDifficulty(tour) === "Easy"));
      return reply({
        text: wantsTrek ? t("For walking and trekking, look at these:", "Hiking aur trekking ke liye yeh dekhein:") : t("These are our easiest tours, with short walks:", "Yeh sab se asaan tours hain, walk kam hai:"),
        tours: cards(picks),
        ask: [c.choose, c.pack],
      });
    }

    case "custom":
      return reply({
        text: t("Yes, the team plans private trips for families, couples and offices. Send your dates, group size and places.", "Ji, team families, couples aur offices ke liye private trip plan karti hai. Dates, log aur jagah bhej dein."),
        whatsapp: `Hi ${brand.name}, I want a private trip${base.place ? ` to ${base.place}` : ""}${base.count ? ` for ${base.count} people` : ""}. My dates are: `,
        ask: [c.hire, c.choose],
      });

    case "plan": {
      if (!focus) return reply({ text: which.length ? pickOne : t("Which tour? Start with a place.", "Kaunsa tour? Pehle jagah batayein."), ask: which.length ? which : ["Hunza", "Skardu", "Kashmir", c.choose] });
      return reply({
        text: t(`The plan for ${about}:`, `${about} ka plan:`),
        list: focus.itinerary.map((day) => plain(`${day.day}: ${day.title}`)),
        tours: [focus.slug],
        ask: [c.included, c.pickup, c.book],
      });
    }

    case "reviews":
      return reply({
        text: t(`Travellers rate us ${google.rating} out of 5 on Google, from ${google.reviewCount} reviews. You can read every one there.`, `Google par hamari rating ${google.rating} hai, ${google.reviewCount} reviews se. Sab wahan parh sakte hain.`),
        link: { href: google.profileUrl, label: t("Read Google reviews", "Google reviews parhein") },
        ask: [c.choose, c.human],
      });

    case "human":
      return reply({
        text: t(`Message or call the team on ${brand.phoneDisplay}.`, `Team ko ${brand.phoneDisplay} par message ya call karein.`),
        whatsapp: about ? tourBookingMessage(about) : `Hi ${brand.name}, I have a question about your tours.`,
        ask: [c.choose, c.pay],
      });

    case "cheapest":
    case "longest": {
      const pool = scope.length > 1 ? scope : tours;
      const sorted = [...pool].sort((a, b) => (topic === "cheapest" ? price(a) - price(b) : parseDays(b.duration) - parseDays(a.duration)));
      const top = sorted[0];
      return reply({
        text:
          topic === "cheapest"
            ? t(`Our lowest price${base.place && pool !== tours ? ` for ${base.place}` : ""} is ${top.pricePerHead} per person: ${getTourCardTitle(top)}, ${parseDays(top.duration)} days.`, `Sab se sasta ${top.pricePerHead} per person hai: ${getTourCardTitle(top)}, ${parseDays(top.duration)} din.`)
            : t(`The longest is ${getTourCardTitle(top)}, ${parseDays(top.duration)} days for ${top.pricePerHead} per person.`, `Sab se lamba ${getTourCardTitle(top)} hai, ${parseDays(top.duration)} din, ${top.pricePerHead} per person.`),
        tours: cards(sorted.slice(0, 3)),
        ask: [getTourCardTitle(top), c.included, c.choose],
        trip: { ...base, tour: top.slug },
      });
    }

    case "book":
      if (!focus) return reply({ text: which.length ? t("Good choice. Which one?", "Bohat khoob. Kaunsa tour?") : t("Which tour would you like? I can help you choose, or you can message the team now.", "Kaunsa tour? Main choose karne mein help kar sakta hoon, ya abhi team ko message karein."), tours: cards(scope), whatsapp: `Hi ${brand.name}, I want to book a tour${base.place ? ` to ${base.place}` : ""}.`, ask: which.length ? which : [c.choose, c.all] });
      return reply({
        text: t(`Send this to the team on WhatsApp and they'll confirm dates and seats for ${about}.`, `WhatsApp par yeh message bhej dein, team ${about} ki dates aur seats confirm kar degi.`),
        whatsapp: `${tourBookingMessage(about)}${base.count ? ` We are ${base.count} people.` : ""}${group ? ` Travelling as: ${group.toLowerCase()}.` : ""}`,
        tours: [focus.slug],
        ask: [c.pay, "CNIC?", c.pickup],
      });

    case "price": {
      if (!focus && !scope.length && !said.budget && !said.days)
        return reply({
          text: t(`Tours run from ${formatRs(Math.min(...tours.map(price)))} to ${formatRs(Math.max(...tours.map(price)))} per person. Where would you like to go?`, `Tours ${formatRs(Math.min(...tours.map(price)))} se ${formatRs(Math.max(...tours.map(price)))} per person tak hain. Kahan jana hai?`),
          ask: ["Hunza", "Skardu", "Kashmir", c.cheap],
        });
      const heads = said.count ?? before.count;
      if (!focus) {
        if (!scope.length || said.budget || said.days) break;
        const deluxe = /\b(deluxe|luxury|vip)\b/.test(text);
        return reply({
          text: deluxe ? t("Deluxe prices:", "Deluxe prices:") : heads && heads > 1 ? t(`Standard prices for ${heads} people:`, `${heads} logon ki standard price:`) : t("Standard prices:", "Standard prices:"),
          list: scope.slice(0, 4).map((tour) => {
            const each = (deluxe && parsePriceRs(tour.deluxePricePerHead)) || price(tour);
            return `${getTourCardTitle(tour)}: ${formatRs(each)} per person${heads && heads > 1 ? `, ${formatRs(each * heads)} total` : ""}`;
          }),
          tours: cards(scope),
          ask: [...which.slice(0, 2), c.pay],
        });
      }
      const extra = focus.deluxePricePerHead ? t(` Deluxe is ${focus.deluxePricePerHead} per person.`, ` Deluxe ${focus.deluxePricePerHead} per person hai.`) : "";
      const total = heads && heads > 1 && heads !== 2 ? t(` For ${heads} people that is ${formatRs(price(focus) * heads)} at the standard rate.`, ` ${heads} logon ka standard total ${formatRs(price(focus) * heads)} banta hai.`) : "";
      const couple = parsePriceRs(focus.couplePrice) ? t(` and ${focus.couplePrice} for a couple`, `, couple ke liye ${focus.couplePrice}`) : "";
      return reply({
        text: t(`${about} is ${focus.pricePerHead} per person${couple}.${total}${extra}`, `${about} ${focus.pricePerHead} per person hai${couple}.${total}${extra}`),
        tours: [focus.slug],
        ask: [c.included, t("What is not included?", "Kya shamil nahi hai?"), c.book],
      });
    }
  }

  /* No topic: a place, a set of wishes, or small talk. */
  const wished = said.days || said.budget || said.people || said.count;
  const leftover = text.split(" ").filter((word) => {
    if (filler.has(word) || /^[\d.k-]+$/.test(word)) return false;
    return !Object.values(placeWords).some((pattern) => pattern.test(word)) && !readPeople(word) && !/^(parbat|nanga|siri|paye|jahaz|banda|china|hazaa?r|log|people|persons?|weekend|week|cover\w*|package\w*)$/.test(word);
  });
  if ((places.length || wished) && !topic && leftover.length >= 3) return giveUp();
  if (wished) return suggest({ ...base, tour: undefined, place: places[0] ?? before.place });
  if (places.length) {
    const list = found.length ? found : matching({ place: places[0] });
    if (list.length === 1) return aboutTour(list[0]);
    const cheapest = Math.min(...list.map(price));
    return reply({
      text: t(
        `We have ${list.length} tours that go to ${places.join(" and ")}, from ${formatRs(cheapest)} per person.`,
        `${places.join(" aur ")} ke ${list.length} tours hain, ${formatRs(cheapest)} per person se shuru.`,
      ),
      tours: cards(list),
      ask: [...list.slice(0, 2).map((tour) => getTourCardTitle(tour)), c.pickup, c.cheap],
    });
  }
  if (allTours.test(text))
    return reply({
      text: t(`We run ${tours.length} tours, from 2 to 8 days. Pick a place, or open the full list.`, `Hamare ${tours.length} tours hain, 2 se 8 din tak. Jagah choose karein, ya poori list kholein.`),
      link: { href: "/tours", label: t("See all tours", "Sab tours dekhein") },
      ask: ["Hunza", "Skardu", "Kashmir", "Fairy Meadows", "Naran", "Swat"],
    });
  if (greeting.test(text))
    return reply({
      text: /sala|aoa|asala|slam/.test(text) ? t("Walaikum assalam! Where would you like to go?", "Walaikum assalam! Kahan jana hai?") : t("Hello! Where would you like to go?", "Hello! Kahan jana hai?"),
      ask: ["Hunza", "Skardu", "Kashmir", c.choose],
    });
  if (thanks.test(text) && text.split(" ").length < 6)
    return reply({ text: t("You're welcome. Anything else about your trip?", "Khushi hui. Trip ke baare mein kuch aur?"), ask: focus ? [c.book, c.pickup] : [c.choose, c.human] });
  return giveUp();
}
