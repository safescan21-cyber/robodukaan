// Real photos for the "Shop by category" tiles, used until the admin uploads a category photo
// (Admin → Categories → Edit → Image; an upload always wins, "Remove current image" goes back to this one).
// Freely licensed photos from Wikimedia Commons (credits shown under the tiles, as the licences ask),
// including a pneumatic cylinder for Pneumatics. Checked Dec 2026.
export type CategoryPhoto = { url: string; credit?: string; license?: string; licenseUrl?: string; sourceUrl?: string };

const W = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const CC0 = "http://creativecommons.org/publicdomain/zero/1.0/deed.en";

export const CATEGORY_PHOTOS: Record<string, CategoryPhoto> = {
  "industrial-control-boards": {
    url: `${W}/9/94/Marantz_SD-60_main_audio_PCB_-_NEC_uPC1297_Dolby_HX_Pro_IC.jpg/500px-Marantz_SD-60_main_audio_PCB_-_NEC_uPC1297_Dolby_HX_Pro_IC.jpg`,
    credit: "Retired electrician", license: "CC0", licenseUrl: CC0,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Marantz_SD-60_main_audio_PCB_-_NEC_uPC1297_Dolby_HX_Pro_IC.jpg",
  },
  "smps-power-supplies": {
    url: `${W}/8/80/24V3A_and_24V9A_AC-DC_SMPS_boards_02%28DXO%29.jpg/500px-24V3A_and_24V9A_AC-DC_SMPS_boards_02%28DXO%29.jpg`,
    credit: "Retired electrician", license: "CC0", licenseUrl: CC0,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:24V3A_and_24V9A_AC-DC_SMPS_boards_02(DXO).jpg",
  },
  "vfd-motor-drives": {
    url: `${W}/4/45/Small_variable-frequency_drive.jpg/500px-Small_variable-frequency_drive.jpg`,
    credit: "C J Cowie", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Small_variable-frequency_drive.jpg",
  },
  "plc-io-modules": {
    url: `${W}/f/f3/Siemens_Simatic_S7-416-3.jpg/500px-Siemens_Simatic_S7-416-3.jpg`,
    credit: "Mixabest", license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siemens_Simatic_S7-416-3.jpg",
  },
  "load-cells-weighing": {
    url: `${W}/1/11/Jrs1b.jpg/500px-Jrs1b.jpg`,
    credit: "Daraceleste", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Jrs1b.jpg",
  },
  "industrial-sensors": {
    url: `${W}/2/2e/Pepperl%2BFuchs_inductive_proximity_switch_3RG4113-3AG33-PF.jpg/500px-Pepperl%2BFuchs_inductive_proximity_switch_3RG4113-3AG33-PF.jpg`,
    credit: "Lucasbosch", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pepperl%2BFuchs_inductive_proximity_switch_3RG4113-3AG33-PF.jpg",
  },
  "relays-power-components": {
    url: `${W}/0/08/Schrack_RT_series_relay_01.jpg/500px-Schrack_RT_series_relay_01.jpg`,
    credit: "Retired electrician", license: "CC0", licenseUrl: CC0,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Schrack_RT_series_relay_01.jpg",
  },
  "displays-hmi": {
    url: `${W}/d/d7/Worker_interacts_with_machine_control_panel_in_a_manufacturing_facility.jpg/500px-Worker_interacts_with_machine_control_panel_in_a_manufacturing_facility.jpg`,
    credit: "Shixart1985", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Worker_interacts_with_machine_control_panel_in_a_manufacturing_facility.jpg",
  },
  "communication-modules": {
    url: `${W}/c/c4/Siemens_ESM_TP80.JPG/500px-Siemens_ESM_TP80.JPG`,
    credit: "Mixabest", license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siemens_ESM_TP80.JPG",
  },
  "test-repair-tools": {
    url: `${W}/5/52/SE_MM2003_Digital_Multimeter_VoltandAmp.jpg/500px-SE_MM2003_Digital_Multimeter_VoltandAmp.jpg`,
    credit: "Emspangler", license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:SE_MM2003_Digital_Multimeter_VoltandAmp.jpg",
  },
  "iot-sensors": {
    url: `${W}/d/de/Arduino_Uno_board.jpg/500px-Arduino_Uno_board.jpg`,
    credit: "JrawX", license: "CC0", licenseUrl: CC0,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Arduino_Uno_board.jpg",
  },
  semiconductors: {
    url: `${W}/1/1b/Integrated_circuit_on_microchip.jpg/500px-Integrated_circuit_on_microchip.jpg`,
    credit: "Stanmar", license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Integrated_circuit_on_microchip.jpg",
  },
  pneumatics: {
    url: `${W}/c/c8/Kaffeemaschine_2.0_Schieber_und_Pneumatikzylinder_ICEBE_B25.jpg/500px-Kaffeemaschine_2.0_Schieber_und_Pneumatikzylinder_ICEBE_B25.jpg`,
    credit: "Best Tech Nick 25", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kaffeemaschine_2.0_Schieber_und_Pneumatikzylinder_ICEBE_B25.jpg",
  },
};

// The photo a category tile shows: the admin's upload, else the default above.
export function categoryPhoto(c: { slug: string; image_url?: string | null }): { url: string; isDefault: boolean } | null {
  if (c.image_url) return { url: c.image_url, isDefault: false };
  const d = CATEGORY_PHOTOS[c.slug];
  return d ? { url: d.url, isDefault: true } : null;
}

// Credits needed for the default photos on screen (licences that ask for attribution).
export function photoCredits(categories: { slug: string; name: string; image_url?: string | null }[]) {
  return categories
    .filter((c) => !c.image_url && CATEGORY_PHOTOS[c.slug]?.license && CATEGORY_PHOTOS[c.slug].license !== "Public domain" && CATEGORY_PHOTOS[c.slug].license !== "CC0")
    .map((c) => ({ name: c.name, ...CATEGORY_PHOTOS[c.slug] }));
}
