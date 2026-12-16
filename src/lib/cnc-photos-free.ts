// Freely licensed photos (Wikimedia Commons) of the exact machine model, shown with the credit and licence the
// licence requires. Only photos whose file page names that model are listed. Admin uploads (Admin → CNC photos)
// take priority over these. Checked: Commons has no free photos of the other listed models (Nov 2026).
import type { MachinePhoto } from "@/components/MachineArt";
import type { CncType } from "./cnc-machines";

export const FREE_CNC_PHOTOS: Record<string, MachinePhoto> = {
  "makino-iq300": {
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Makino_iQ300.jpg/500px-Makino_iQ300.jpg",
    credit: "Andreas Walbert",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Makino_iQ300.jpg",
  },
};

// One freely licensed photo per machine TYPE, shown (marked "typical") for models that have no photo of their own.
// They show what this kind of machine looks like – not the exact model. Credits are listed on /cnc-machines and
// under the photo on each machine page, as the licences require. Checked on Wikimedia Commons, Dec 2026.
const W = "https://upload.wikimedia.org/wikipedia/commons/thumb";
export const TYPE_PHOTOS: Record<CncType, MachinePhoto> = {
  vmc: {
    url: "https://upload.wikimedia.org/wikipedia/commons/8/8c/Kent_USA_MACHINING_CENTER_KVR-4020A.jpg",
    credit: "Mike Zielinski", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kent_USA_MACHINING_CENTER_KVR-4020A.jpg", representative: true,
  },
  hmc: {
    url: `${W}/2/2a/Makino_T2.jpg/960px-Makino_T2.jpg`,
    credit: "Andreas Walbert", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Makino_T2.jpg", representative: true,
  },
  "5axis": {
    url: `${W}/6/67/DeckelMaho-DMU50e-MachiningCenter.jpg/960px-DeckelMaho-DMU50e-MachiningCenter.jpg`,
    credit: "Glenn McKechnie", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:DeckelMaho-DMU50e-MachiningCenter.jpg", representative: true,
  },
  "drill-tap": {
    url: `${W}/6/6b/FANUC_ROBODRILL_090.jpg/960px-FANUC_ROBODRILL_090.jpg`,
    credit: "Mixabest", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:FANUC_ROBODRILL_090.jpg", representative: true,
  },
  turning: {
    url: `${W}/2/27/CTX_350.jpg/960px-CTX_350.jpg`,
    credit: "Eva Manzenreiter", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:CTX_350.jpg", representative: true,
  },
  vtl: {
    url: "https://upload.wikimedia.org/wikipedia/commons/1/1a/Vertical_Lathe.jpg",
    credit: "APTTayutthaya", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Vertical_Lathe.jpg", representative: true,
  },
};

// The model's own photo when there is one, else the typical photo for its type.
export function photoOrTypical(own: MachinePhoto | undefined | null, type: string): MachinePhoto | undefined {
  return own?.url ? own : TYPE_PHOTOS[type as CncType];
}
