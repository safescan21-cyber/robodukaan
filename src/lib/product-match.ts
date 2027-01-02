// Finds the products a chat message is about ("price of 5 SMPS 24V 5A", "hot air rework station quote",
// "10 nos proximity sensor M18"). Whole-word matching with weights – the product name and SKU count most,
// specs like 24V / 5A / M18 / 500kg must match exactly, and common shorthand is understood both ways
// (SMPS = power supply, SSR = solid state relay, VFD = AC drive …). Pure functions: no database here.

export type MatchProduct = {
  name: string;
  sku?: string | null;
  brand?: string | null;
  short_description?: string | null;
  equivalents?: string | null;
  category?: string | null;
  keywords?: string | null;   // search keywords + focus keyword (Admin → SEO → Products)
  price?: number;
};

// Same phrase → one canonical word, added on both sides (the original words stay too).
const SYNONYMS: [RegExp, string][] = [
  [/\b(switch(?:ed|ing)?[\s-]*mode[\s-]*power[\s-]*suppl(?:y|ies)|power[\s-]*suppl(?:y|ies)|psu)\b/g, "smps"],
  [/\bsolid[\s-]*state[\s-]*relays?\b/g, "ssr"],
  [/\b(variable[\s-]*frequency[\s-]*drives?|ac[\s-]*drives?|inverter[\s-]*drives?)\b/g, "vfd"],
  [/\bpt[\s-]?100\b/g, "pt100"],
  [/\brtd\b/g, "pt100"],
  [/\bmulti[\s-]*meters?\b/g, "multimeter"],
  [/\bproximity[\s-]*(switch|sensor)e?s?\b/g, "proximity"],
  [/\bprox\b/g, "proximity"],
  [/\bthermo[\s-]*couples?\b/g, "thermocouple"],
  [/\bload[\s-]*cells?\b/g, "loadcell"],
  [/\bhmi\b|\btouch[\s-]*(panel|screen|display)s?\b/g, "hmi"],
  [/\bplc\b|\bprogrammable[\s-]*logic[\s-]*controllers?\b/g, "plc"],
  [/\bsoldering[\s-]*(iron|station)s?\b/g, "soldering"],
  [/\b(hot[\s-]*air|smd[\s-]*rework|rework[\s-]*station)\b/g, "rework"],
  [/\bphoto[\s-]*(electric|sensor|cell)s?\b/g, "photoelectric"],
  [/\bbuck[\s-]*converters?\b|\bdc[\s-]*to[\s-]*dc\b|\bdc[\s-]*dc\b/g, "dcdc"],
  [/\bstepper[\s-]*(motor[\s-]*)?drivers?\b/g, "stepper"],
  [/\bservo[\s-]*(drive|amplifier)s?\b/g, "servo"],
  [/\b(mosfets?|fets?)\b/g, "mosfet"],
  [/\bigbts?\b/g, "igbt"],
  [/\bcapacitors?\b|\bcaps\b/g, "capacitor"],
  [/\bconverters?\b/g, "converter"],
  [/\brelays?\b/g, "relay"],
  [/\bsensors?\b/g, "sensor"],
  [/\bboards?\b|\bcards?\b|\bpcbs?\b/g, "board"],
];

const UNIT_JOIN = /(\d+(?:\.\d+)?)\s*(v|vdc|vac|a|amp|amps|w|kw|kg|mm|hp|ch|channel|pin|uf|µf|kva|va|ma)\b/g;
const SPEC = /^\d+(?:\.\d+)?(v|a|w|kw|kg|mm|hp|ch|uf|kva|va|ma)$/;

export const MATCH_STOP = new Set(
  ("i im me my we our you your a an the and or for to of in on with is are be need want looking look find show any some have has do does can could please " +
   "price prices cost costs buy get best good which what kya hai chahiye mujhe ka ki ke se aur ko bhi koi hello hi hey quote quotation qtn rate rates " +
   "pricing costing estimate total pcs pc nos no qty quantity units unit pieces piece kitna kitne kitni daam bhav keemat kimat send give how much many " +
   "require required requirement enquiry inquiry offer best lowest available stock urgent asap kindly sir madam dear thanks thank wala wali").split(" "),
);

export function normalize(text: string): string {
  let s = ` ${text.toLowerCase()} `
    .replace(/[×✕]/g, " x ")
    .replace(/[–—→]/g, " ")
    .replace(/µ/g, "u")
    .replace(/(\d)-(?=[a-z])/g, "$1 ")                    // "4-channel" = "4 channel"
    .replace(/(\d)\s*v\s*dc\b/g, "$1v")
    .replace(UNIT_JOIN, (_, n: string, u: string) => ` ${n}${u.replace(/^(vdc|vac)$/, "v").replace(/^(amp|amps)$/, "a").replace(/^channel$/, "ch")} `)
    .replace(/[^a-z0-9.\s]/g, " ")
    .replace(/(\D)\.|\.(\D)/g, "$1 $2");
  for (const [re, canon] of SYNONYMS) s = s.replace(re, (m) => `${m} ${canon}`);
  return s.replace(/\s+/g, " ").trim();
}

const words = (s: string) => new Set(normalize(s).split(" ").filter(Boolean));
const singular = (w: string) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

// Saved keywords rarely change but every chat message is compared with every product, so their words are kept.
type KeywordWords = { words: Set<string>; compact: string };
const keywordCache = new Map<string, KeywordWords>();
const NO_KEYWORDS: KeywordWords = { words: new Set(), compact: "" };
function keywordWords(text: string | null | undefined): KeywordWords {
  if (!text) return NO_KEYWORDS;
  let hit = keywordCache.get(text);
  if (!hit) {
    hit = { words: new Set([...words(text)].map(singular)), compact: text.toLowerCase().replace(/[^a-z0-9,]/g, "") };
    if (keywordCache.size >= 10000) keywordCache.clear();
    keywordCache.set(text, hit);
  }
  return hit;
}

// The search words of a message: no filler, no quantities' units, specs kept ("24v", "m18", "5a").
export function queryTokens(text: string): string[] {
  const out: string[] = [];
  for (const w of normalize(text).split(" ")) {
    if (!w || MATCH_STOP.has(w)) continue;
    if (/^\d+$/.test(w)) continue;                       // bare numbers are quantities, not product words
    if (w.length < 3 && !/\d/.test(w)) continue;
    const t = singular(w);
    if (!out.includes(t)) out.push(t);
  }
  return out.slice(0, 10);
}

export function scoreProduct(p: MatchProduct, tokens: string[]): number {
  if (!tokens.length) return 0;
  const name = [...words(p.name)].map(singular);
  const nameSet = new Set(name);
  const cat = new Set([...words(p.category ?? "")].map(singular));
  const short = new Set([...words(p.short_description ?? "")].map(singular));
  const brand = (p.brand ?? "").toLowerCase();
  const codes = `${p.sku ?? ""} ${p.equivalents ?? ""} ${p.name}`.toLowerCase().replace(/[^a-z0-9]/g, " ");
  const codeCompact = codes.replace(/\s+/g, "");
  const keys = keywordWords(p.keywords);
  const nameSpecs = name.filter((w) => SPEC.test(w));

  let score = 0, matched = 0;
  for (const t of tokens) {
    let s = 0;
    if (nameSet.has(t)) s = SPEC.test(t) ? 3.5 : 3;
    else if (t.length >= 4 && name.some((w) => w.startsWith(t) && w.length - t.length <= 3)) s = 2;   // "rework" ~ "reworks", not "multi" ~ "multimeter"
    if (t.length >= 4 && /\d/.test(t) && /[a-z]/.test(t) && codeCompact.includes(t)) s = Math.max(s, 4);   // part numbers: tb6600, irfp460, e2e…
    if (!s && brand && brand === t) s = 2;
    // The owner's own search words: a saved part number counts almost like the SKU, other words almost like the name.
    if (!s && t.length >= 4 && /\d/.test(t) && /[a-z]/.test(t) && !SPEC.test(t) && keys.compact.includes(t)) s = 3;
    if (!s && keys.words.has(t)) s = 2.5;
    if (!s && cat.has(t)) s = 1.5;
    if (!s && short.has(t)) s = 1;
    // A spec that clashes with the product's own spec of the same unit (asked 12v, product is 24v).
    if (SPEC.test(t) && !nameSet.has(t)) {
      const unit = t.replace(/^[\d.]+/, "");
      if (nameSpecs.some((w) => w.replace(/^[\d.]+/, "") === unit)) s -= 2.5;
    }
    if (s > 0) matched++;
    score += s;
  }
  // Products that cover all the words beat those that hit one word many times.
  score += 2 * (matched / tokens.length);
  if ((p.price ?? 0) > 0) score += 0.1;   // tie-break: a product with a price can be quoted at once
  return Math.round(score * 100) / 100;
}

export function rankProducts<T extends MatchProduct>(products: T[], text: string, limit = 6): (T & { score: number })[] {
  const tokens = queryTokens(text);
  if (!tokens.length) return [];
  return products
    .map((p) => ({ ...p, score: scoreProduct(p, tokens) }))
    .filter((p) => p.score >= 2.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// One product clearly ahead of the rest → quote it straight away; otherwise show the choices.
export function isClearMatch(products: { score?: number }[]) {
  if (!products.length) return false;
  if (products.length === 1) return (products[0].score ?? 0) >= 3;
  const [a, b] = [products[0].score ?? 0, products[1].score ?? 0];
  return a >= 4 && a - b >= 1.5;
}
