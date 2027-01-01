// Wikimedia Commons thumbnails come in set widths (…/960px-File.jpg). For a thumbnail URL this returns a
// srcset with smaller copies, so phones download a 500 or 960 px photo instead of the 1280 px one.
// Any other URL (e.g. an admin upload) gets no srcset and loads as before.
const THUMB = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/(?:lossy-page1-)?)(\d+)px-([^/]+)$/;
const WIDTHS = [500, 960, 1280];

export function wikimediaSrcSet(url: string): string | undefined {
  const m = THUMB.exec(url);
  if (!m) return undefined;
  const max = Number(m[2]);
  const widths = WIDTHS.filter((w) => w <= max);
  if (widths.length < 2) return undefined;
  return widths.map((w) => `${m[1]}${w}px-${m[3]} ${w}w`).join(", ");
}
