// Typical photos for shop products that don't have their own photo yet.
// Shown on the shop (cards, product page, cart, search…) only while the product has no uploaded photo:
// as soon as the admin uploads one (Admin → Products → Edit → Images), the upload is used instead.
// The product page marks these as "Typical photo" and credits the photographer, as the licences ask.
// They are NOT sent to Google Merchant Center: Google needs photos of the actual item being sold.
// Freely licensed photos from Wikimedia Commons, picked and checked by eye in Dec 2026.
export type ProductPhoto = { url: string; credit: string; license: string; licenseUrl?: string; sourceUrl: string };

const TH = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const UP = "https://upload.wikimedia.org/wikipedia/commons";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

const LICENSES: Record<string, string> = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

// Commons file → 960 px thumbnail (big files) or the original (small files).
function commons(hash: string, file: string, credit: string, license: string, original = false): ProductPhoto {
  return {
    url: original ? `${UP}/${hash}/${file}` : `${TH}/${hash}/${file}/960px-${file}`,
    credit,
    license,
    licenseUrl: LICENSES[license],
    sourceUrl: `${COMMONS}${file}`,
  };
}

export const PRODUCT_PHOTOS: Record<string, ProductPhoto> = {
  "igbt-gate-driver-board-3ph": commons("6/65", "Inverter_driver_board_%282925412014%29.jpg", "Marco d'Itri", "CC BY-SA 2.0"),
  "relay-board-4ch-24v": commons("5/56", "SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg", "Suyash Dwivedi", "CC BY-SA 4.0"),
  "hmi-4-3-touch": commons("9/90", "SiemensPanel.gif", "Kazantsev A.V.", "CC BY-SA 3.0", true),
  "component-tester-lcr": commons("0/09", "LCR-T4-ESR_Mega328_tester_from_China._10._Assembled.jpg", "Retired electrician", "CC0"),
  "dc-dc-24v-to-12v-10a": commons("3/37", "DC-DC-Converter.jpg", "Charly Whisky", "CC BY-SA 4.0"),
  "digital-input-module-16ch": commons("b/bb", "PLC_Digital_Input_Output_Module.jpg", "Raihan", "CC BY-SA 4.0", true),
  "multimeter-true-rms": commons("0/0b", "2017_Cyfrowy_miernik_uniwersalny.jpg", "Jacek Halicki", "CC BY-SA 4.0"),
  "capacitor-470uf-450v": commons("8/8d", "Nippon_Chemi-Con_Aluminum_Electrolytic_Capacitors.jpg", "Zhao JingC", "CC0"),
  "hot-air-rework-station": commons("2/2e", "Zhongdi_ZD-8907.JPG", "Dmitry G", "CC BY-SA 3.0"),
  "igbt-module-100a-1200v": commons("1/1b", "IGBT_2441.JPG", "Daniel*D", "CC BY-SA 3.0"),
  "inductive-proximity-m18": commons("8/8c", "Inductive_Proximity_Switch.jpg", "Wikimedia Commons contributor", "CC BY-SA 3.0"),
  "timer-relay-board-24v": commons("2/29", "Timer_ABB.jpg", "Air fans", "CC0"),
  "k-type-thermocouple-600c": commons("2/2c", "ThermocoupleProbe.jpg", "Harke", "CC BY-SA 3.0"),
  "mini-plc-8di-6do": commons("9/94", "Delta_Plc_Cpu.jpg", "Projuktiponno", "CC BY-SA 4.0", true),
  "mosfet-irfp460-pack5": commons("6/69", "MOSFET_transistors.jpg", "Mister rf", "CC BY-SA 4.0"),
  "photoelectric-sensor-diffuse": commons("7/7b", "SICK_WL12G-3B2531_Photoelectric_reflex_switch_angled_upright.png", "Lucasbosch", "CC BY-SA 3.0"),
  "pid-temperature-controller-board": commons("0/0c", "Industrial_PID_controllers_-_front_display.jpg", "Bitjungle", "CC BY-SA 4.0"),
  "pt100-rtd-3wire": commons("c/c8", "3_wire_PT100_Sensor.jpg", "Suyash Dwivedi", "CC BY-SA 4.0"),
  "s-type-load-cell-500kg": commons("8/8b", "HTC_load_cell.jpg", "Daraceleste", "CC BY-SA 4.0"),
  "single-point-load-cell-100kg": commons("7/77", "GCB3_load_cell.jpg", "Daraceleste", "CC BY-SA 4.0"),
  "smps-12v-10a-enclosed": commons("8/8b", "Mean_Well_Switching_Power_Supply_-_12VDC%2C_12.5A.jpg", "SparkFun Electronics", "CC BY 2.0", true),
  "smps-24v-5a-din": commons("f/f9", "24V_DC_power_supply_din_mount_2.5A.jpg", "Mithilrkadam", "CC BY-SA 4.0"),
  "smps-5v-20a": commons("8/84", "Mean_Well_Switching_Power_Supply_-_5VDC%2C_20A.jpg", "SparkFun Electronics", "CC BY 2.0", true),
  "ssr-40a-da": commons("4/4d", "Solid_State_Relay_-_40A_%283-32V_DC_Input%29_%2814775414951%29.jpg", "SparkFun Electronics", "CC BY 2.0", true),
  "soldering-station-60w": commons("8/82", "Soldering_Station_375A%2B.jpg", "Leisto", "CC BY-SA 4.0", true),
  "usb-rs485-converter": commons("2/24", "UART_to_USB_adapter.jpg", "Sunmist", "CC0"),
  "weighing-indicator-rs232": commons("2/27", "Electronic_indicator_for_a_weigh_bridge_%282%29.jpg", "Cjp24", "CC BY-SA 4.0"),
};

export function typicalProductPhoto(slug?: string | null): ProductPhoto | null {
  return (slug && PRODUCT_PHOTOS[slug]) || null;
}
