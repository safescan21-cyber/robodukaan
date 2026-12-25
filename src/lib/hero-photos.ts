// Real photos for the home page hero banners, used until the admin uploads a banner image
// (Admin → Banners → Image or video; an upload always wins). The photo is picked from what the banner
// links to (a category page → that category's photo, PCB repair → a control board), then from words in
// its title, and otherwise from a rotation of free photos. Same Wikimedia Commons photos as the
// category tiles, in a larger size; licences that ask for credit get a small credit line on the banner.
import { CATEGORY_PHOTOS, type CategoryPhoto } from "./category-photos";

export type HeroPhoto = { url: string; credit?: string; needsCredit: boolean };

const KEYWORDS: [RegExp, string][] = [
  [/repair|pcb|board|inverter card|control card/i, "industrial-control-boards"],
  [/smps|power suppl|dc-?dc|converter/i, "smps-power-supplies"],
  [/weigh|load ?cell|scale|indicator/i, "load-cells-weighing"],
  [/vfd|drive|inverter|servo|motor/i, "vfd-motor-drives"],
  [/plc|i\/o|automation/i, "plc-io-modules"],
  [/sensor|proximity|encoder/i, "industrial-sensors"],
  [/relay|contactor|ssr/i, "relays-power-components"],
  [/hmi|display|panel meter/i, "displays-hmi"],
  [/rs-?485|modbus|communication|gateway/i, "communication-modules"],
  [/multimeter|tool|solder|test/i, "test-repair-tools"],
  [/semiconductor|igbt|mosfet|ic\b|chip|capacitor/i, "semiconductors"],
  [/pneumatic|smc|valve|cylinder/i, "pneumatics"],
];

// Banners with nothing to match get these, in turn.
const ROTATION = ["industrial-control-boards", "relays-power-components", "smps-power-supplies", "load-cells-weighing"];

// Wikimedia thumbnails come in set widths; the hero is wide, so ask for 1280px instead of the tiles' 500px.
const large = (url: string) => url.replace(/\/500px-/, "/1280px-");

// Wider, more eye-catching scenes picked for the hero (the category tiles keep their product photos).
const U = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const BOARD: CategoryPhoto = {
  url: `${U}/1/13/Circuit_Board_%28260854457%29.jpeg/1280px-Circuit_Board_%28260854457%29.jpeg`,
  credit: "Tobias Hanf", license: "CC BY-SA 3.0",
};
const CABINET: CategoryPhoto = {
  url: `${U}/8/89/M1M3_Cabinet_Delivery_to_CAID_%28rubin-20180518-101345%29.tiff/lossy-page1-1280px-M1M3_Cabinet_Delivery_to_CAID_%28rubin-20180518-101345%29.tiff.jpg`,
  credit: "Rubin Observatory/NSF/AURA", license: "CC BY 4.0",
};
const PANEL: CategoryPhoto = {
  url: `${U}/c/c8/%D0%9C%D0%BE%D0%B4%D1%83%D0%BB%D1%8C%D0%BD%D1%8B%D0%B5_%D0%B1%D0%BB%D0%BE%D0%BA%D0%B8_%D0%B7%D0%B0%D1%89%D0%B8%D1%82%D1%8B_%D1%80%D0%BE%D1%81%D1%81%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D1%85_%D0%B1%D1%80%D0%B5%D0%BD%D0%B4%D0%BE%D0%B2.jpg/1280px-%D0%9C%D0%BE%D0%B4%D1%83%D0%BB%D1%8C%D0%BD%D1%8B%D0%B5_%D0%B1%D0%BB%D0%BE%D0%BA%D0%B8_%D0%B7%D0%B0%D1%89%D0%B8%D1%82%D1%8B_%D1%80%D0%BE%D1%81%D1%81%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D1%85_%D0%B1%D1%80%D0%B5%D0%BD%D0%B4%D0%BE%D0%B2.jpg`,
  credit: "Retired electrician", license: "CC0",
};
const INDICATOR: CategoryPhoto = {
  url: `${U}/2/27/Electronic_indicator_for_a_weigh_bridge_%282%29.jpg/1280px-Electronic_indicator_for_a_weigh_bridge_%282%29.jpg`,
  credit: "Cjp24", license: "CC BY-SA 4.0",
};
const HERO_PHOTOS: Record<string, CategoryPhoto> = {
  "industrial-control-boards": BOARD,
  semiconductors: BOARD,
  "smps-power-supplies": CABINET,
  "vfd-motor-drives": CABINET,
  "plc-io-modules": CABINET,
  "relays-power-components": PANEL,
  "communication-modules": PANEL,
  "load-cells-weighing": INDICATOR,
};

function fromSlug(slug: string | undefined): HeroPhoto | null {
  const p: CategoryPhoto | undefined = slug ? HERO_PHOTOS[slug] ?? CATEGORY_PHOTOS[slug] : undefined;
  if (!p) return null;
  const free = !p.license || p.license === "CC0" || p.license === "Public domain";
  return { url: large(p.url), credit: p.credit ? `Photo: ${p.credit}${p.license ? ` · ${p.license}` : ""}` : undefined, needsCredit: !free && !!p.credit };
}

export function heroPhoto(banner: { link?: string | null; title?: string | null; subtitle?: string | null }, index: number): HeroPhoto {
  const link = banner.link ?? "";
  const cat = link.match(/\/category\/([a-z0-9-]+)/)?.[1];
  const byCategory = fromSlug(cat);
  if (byCategory) return byCategory;
  if (/\/(pcb-)?repair/.test(link)) return fromSlug("industrial-control-boards")!;
  const text = `${banner.title ?? ""} ${banner.subtitle ?? ""}`;
  const hit = KEYWORDS.find(([re]) => re.test(text));
  return fromSlug(hit?.[1]) ?? fromSlug(ROTATION[index % ROTATION.length])!;
}
