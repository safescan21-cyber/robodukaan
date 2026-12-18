import type { Faq } from "./types";

// Industry pages (/industries/<slug>): which machines each industry runs, which electronics in them fail
// most, and the repairs and spare parts PCBDukaan offers for them. Plain, practical content for plant
// maintenance teams – no claims about specific customers. Links only to repair services (seo-content
// REPAIR_SERVICES) and shop categories that exist.
export type Industry = {
  slug: string;
  name: string;
  icon: string;
  short: string;          // one line for the index card
  title: string;          // page title
  description: string;    // meta description (≤ 158 chars)
  intro: string;
  machines: { name: string; electronics: string }[];
  failures: string[];     // what fails most, and why
  repairs: string[];      // REPAIR_SERVICES slugs
  categories: string[];   // shop category slugs
  tips: string[];         // prevention tips for the maintenance team
  faqs: Faq[];
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "pharma",
    name: "Pharmaceutical",
    icon: "💊",
    short: "Tablet presses, blister packing, granulators, AHUs and checkweighers.",
    title: "PCB & drive repair and spares for pharma plants",
    description: "Repair of VFDs, servo drives, PLC, HMI and weighing electronics used in pharma machines – tablet presses, blister packers, RMG/FBD, AHUs. Spares with GST invoice.",
    intro: "Pharma lines stop when one board fails – and a new OEM board can take weeks. We repair the drives, controllers and weighing electronics in tablet, capsule, granulation, coating, packing and HVAC equipment at component level, and supply the common spares from stock.",
    machines: [
      { name: "Tablet compression machines", electronics: "Main motor VFD, PLC and HMI, force/load-cell amplifiers, SMPS" },
      { name: "Blister packing & cartonators", electronics: "Servo drives and motors, PLC, HMI, temperature controllers for sealing, photo sensors" },
      { name: "RMG, FBD, coating pans", electronics: "VFDs for impeller, chopper and blowers; PLC/HMI; temperature and pressure transmitters" },
      { name: "AHUs and HVAC", electronics: "Fan VFDs, DDC/PLC controllers, differential-pressure and humidity sensors" },
      { name: "Checkweighers & dispensing booths", electronics: "Load cells, weighing indicators, junction boxes" },
      { name: "Purified water / WFI plants", electronics: "Pump VFDs, PLC, conductivity and level transmitters (4–20 mA)" },
    ],
    failures: [
      "AHU and blower VFDs running 24×7 – DC-bus capacitors and cooling fans age, then overcurrent/overvoltage trips",
      "Servo drives on blister and cartoning machines – encoder errors and failed IGBT stages",
      "HMI touch screens and backlights on machines cleaned with IPA and water every shift",
      "Load cells and indicators on dispensing booths drifting after moisture or overload",
      "SMPS failures in panels after voltage spikes from DG change-over",
    ],
    repairs: ["vfd-drive-repair", "servo-drive-repair", "hmi-repair", "plc-repair", "weighing-indicator-repair", "smps-repair"],
    categories: ["vfd-motor-drives", "smps-power-supplies", "plc-io-modules", "load-cells-weighing", "industrial-sensors"],
    tips: [
      "Back up PLC programs, HMI projects and drive parameters before a board is removed – keep a copy with the machine file.",
      "Clean AHU drive heat sinks and check the cooling fans every PM; most AHU VFD failures start with heat.",
      "Keep one spare SMPS and one spare HMI for each critical machine type – they are the quickest swaps.",
    ],
    faqs: [
      { q: "Do you change the software or parameters of a validated machine?", a: "No. We repair the board at component level and return the same board; firmware, programs and parameters are not changed. Refit it under your own change-control and requalification procedure, as your QA requires." },
      { q: "Can you repair a drive that the machine maker says is obsolete?", a: "Usually yes – component-level repair does not need the OEM to still sell the board. Send photos of the board and its label for a free quote." },
      { q: "Do you give a GST invoice for spares and repairs?", a: "Yes. Every order and repair gets a GST tax invoice with your company GSTIN." },
    ],
  },
  {
    slug: "food-beverage",
    name: "Food & beverage",
    icon: "🍪",
    short: "Packing machines, fillers, ovens, conveyors, cold rooms and checkweighers.",
    title: "PCB & drive repair and spares for food & beverage plants",
    description: "Repair of VFDs, temperature controllers, servo drives, HMI and weighing electronics in food plants – packing, filling, ovens, conveyors. Spares with GST invoice.",
    intro: "Food plants run fast lines in wet, hot and washed-down areas – hard on electronics. We repair the drives, temperature controllers, HMIs and weighing electronics in packing, filling, baking, frying and conveying equipment, and stock the sensors, SSRs and power supplies that fail most.",
    machines: [
      { name: "VFFS / FFS packing machines", electronics: "Servo drives, PLC, HMI, sealing-jaw temperature controllers and SSRs, registration photo sensors" },
      { name: "Filling & capping machines", electronics: "VFDs, servo drives, load cells, proximity sensors" },
      { name: "Ovens, fryers, roasters", electronics: "PID temperature controllers, SSRs, thermocouples and RTDs, burner controls" },
      { name: "Conveyors & mixers", electronics: "VFDs, motor starters, relays" },
      { name: "Checkweighers & metal detectors", electronics: "Load cells, weighing indicators, control boards" },
      { name: "Cold rooms & chillers", electronics: "Compressor drives, temperature controllers and sensors" },
    ],
    failures: [
      "SSRs and temperature controllers on sealing jaws and ovens – heat and wrong heat-sinking",
      "Proximity and photo sensors in washdown areas – water entry at the cable gland",
      "Conveyor VFDs – moisture and flour/sugar dust on the boards",
      "Load cells on fillers and checkweighers – overload and water",
      "HMI touch screens damaged by cleaning chemicals",
    ],
    repairs: ["vfd-drive-repair", "servo-drive-repair", "weighing-indicator-repair", "hmi-repair", "machine-control-board-repair", "smps-repair"],
    categories: ["relays-power-components", "industrial-sensors", "vfd-motor-drives", "load-cells-weighing", "smps-power-supplies"],
    tips: [
      "Use IP67 sensors with proper drip loops in washdown zones, and seal unused panel entries.",
      "Mount SSRs on a heat sink with thermal paste – a dry SSR fails within weeks at full load.",
      "Cover drives and HMIs before high-pressure cleaning.",
    ],
    faqs: [
      { q: "Can you repair a checkweigher or metal detector board?", a: "We repair weighing indicators, load-cell electronics and many machine control boards. Send photos of the board and the fault for a free quote." },
      { q: "Do you supply SSRs, PID controllers and thermocouples?", a: "Yes – solid-state relays, PID temperature controllers, K-type thermocouples and PT100 sensors are in the shop with GST invoice and cash on delivery." },
    ],
  },
  {
    slug: "textile",
    name: "Textile",
    icon: "🧵",
    short: "Ring frames, looms, knitting, dyeing machines, stenters and humidification.",
    title: "PCB & drive repair and spares for textile mills",
    description: "Repair of VFDs, servo drives, PLC, HMI and machine boards used in textile mills – ring frames, looms, knitting, dyeing, stenters. Spares with GST invoice.",
    intro: "A textile mill can run hundreds of drives, and lint, humidity and heat shorten their life. We repair VFDs, servo drives, PLCs, HMIs and machine control cards from spinning, weaving, knitting and processing machines, and supply drive spares and power supplies.",
    machines: [
      { name: "Ring frames, speed frames, carding", electronics: "Main and spindle VFDs, PLC, HMI, encoders" },
      { name: "Air-jet and rapier looms", electronics: "Servo drives, main motor drives, control cards, sensors" },
      { name: "Circular knitting machines", electronics: "VFD, control board, yarn and needle sensors" },
      { name: "Dyeing machines", electronics: "Pump VFDs, PLC/HMI controllers, temperature and level transmitters" },
      { name: "Stenters & dryers", electronics: "Chain and fan VFDs, temperature controllers, burner controls" },
      { name: "Humidification plants & compressors", electronics: "Fan and pump VFDs, PLC" },
    ],
    failures: [
      "Lint clogging drive heat sinks and fans – overheating trips, then failed IGBTs",
      "High humidity in spinning and weaving halls – tracking and corrosion on boards",
      "Encoder and feedback faults on loom servo drives",
      "Dyeing-machine controllers failing after steam leaks near the panel",
    ],
    repairs: ["vfd-drive-repair", "servo-drive-repair", "plc-repair", "hmi-repair", "machine-control-board-repair", "smps-repair"],
    categories: ["vfd-motor-drives", "smps-power-supplies", "plc-io-modules", "semiconductors", "industrial-sensors"],
    tips: [
      "Blow lint out of drive heat sinks and panels every week in spinning and weaving – this alone prevents most drive failures.",
      "Keep panel doors closed and filters clean; a panel fan without a filter pulls lint straight onto the boards.",
      "Note the drive's last fault code before switching off – it tells the repairer where to look.",
    ],
    faqs: [
      { q: "Can you repair many drives at once for a mill?", a: "Yes. Send the list of drives (make, model, fault) on the bulk quote page and we quote for the batch." },
      { q: "Where can I look up a drive fault code?", a: "Our free fault-code pages cover Delta, Yaskawa, Mitsubishi, Siemens, ABB, Schneider, Danfoss and more, with causes and checks." },
    ],
  },
  {
    slug: "plastics",
    name: "Plastics & moulding",
    icon: "🧴",
    short: "Injection moulding, extrusion, blow moulding, chillers and dryers.",
    title: "PCB & drive repair and spares for plastic moulding plants",
    description: "Repair of servo drives, VFDs, temperature controllers, PLC and HMI in plastics – injection moulding, extruders, blow moulding. SSRs and spares with GST invoice.",
    intro: "Moulding machines combine heavy hydraulics, many heater zones and precise motion. We repair the servo-pump drives, extruder drives, controllers and HMIs, and stock the SSRs, temperature controllers and thermocouples that heater zones use up.",
    machines: [
      { name: "Injection moulding machines", electronics: "Servo-pump drives, machine controller, HMI, heater-zone SSRs and thermocouples" },
      { name: "Extruders", electronics: "Main AC/DC drive, temperature controllers, pressure transducers" },
      { name: "Blow moulding machines", electronics: "PLC, HMI, parison controller, servo drives" },
      { name: "Chillers, dryers, MTCs", electronics: "Compressor and pump drives, temperature controllers" },
      { name: "Robots and pickers", electronics: "Servo drives, controller cards, sensors" },
    ],
    failures: [
      "Heater-zone SSRs and thermocouples – the most common stoppage",
      "Servo-pump drives on energy-saving IMMs – power-stage and encoder faults",
      "Machine controller and HMI boards damaged by heat in the panel",
      "Extruder drives tripping on overload or overvoltage during start-up",
    ],
    repairs: ["servo-drive-repair", "vfd-drive-repair", "machine-control-board-repair", "hmi-repair", "plc-repair", "smps-repair"],
    categories: ["relays-power-components", "industrial-sensors", "vfd-motor-drives", "semiconductors", "smps-power-supplies"],
    tips: [
      "Keep spare SSRs and thermocouples of each rating in the store – they fail more than anything else.",
      "Check panel cooling fans and filters monthly; moulding-shop heat cooks controller boards.",
      "Write down servo-pump drive parameters before sending a drive for repair.",
    ],
    faqs: [
      { q: "Can you repair the controller of an older injection moulding machine?", a: "Often yes, at component level, even when the maker no longer supplies the board. Send photos for a free quote." },
      { q: "Do you sell solid-state relays for heater zones?", a: "Yes – SSRs (for example 40 A DC-controlled), heat sinks, PID controllers and thermocouples are in the shop." },
    ],
  },
  {
    slug: "packaging-printing",
    name: "Packaging & printing",
    icon: "📦",
    short: "Printing presses, slitter-rewinders, carton and labelling machines.",
    title: "PCB & drive repair and spares for packaging and printing units",
    description: "Repair of servo drives, VFDs, tension controllers, PLC and HMI in packaging and printing – flexo, slitters, carton, labelling machines. Spares with GST invoice.",
    intro: "Printing and converting machines depend on synchronised drives, tension control and registration sensors. We repair servo drives, VFDs, tension and load-cell electronics, PLCs and HMIs, and supply the sensors and power supplies these lines use.",
    machines: [
      { name: "Flexo and rotogravure presses", electronics: "Servo drives, VFDs, registration sensors, PLC/HMI" },
      { name: "Slitter-rewinders", electronics: "Unwind/rewind drives, tension controllers, load cells" },
      { name: "Carton making & folder-gluers", electronics: "VFDs, servo drives, glue controllers, photo sensors" },
      { name: "Labelling & shrink machines", electronics: "Stepper/servo drives, label sensors, heater controllers" },
    ],
    failures: [
      "Servo drives on printing units – encoder cable faults and power-stage failures",
      "Tension control drifting after load-cell damage",
      "Registration and label sensors dirty or misaligned",
      "Static and dust from paper and film reaching drive boards",
    ],
    repairs: ["servo-drive-repair", "vfd-drive-repair", "weighing-indicator-repair", "plc-repair", "hmi-repair", "machine-control-board-repair"],
    categories: ["vfd-motor-drives", "industrial-sensors", "load-cells-weighing", "plc-io-modules", "smps-power-supplies"],
    tips: [
      "Earth machine frames and use static eliminators – static discharges damage sensor and drive inputs.",
      "Check encoder cables and connectors first when a servo drive shows a feedback alarm.",
    ],
    faqs: [
      { q: "Do you repair tension controllers and load-cell amplifiers?", a: "We repair weighing and load-cell electronics and many controller boards; send photos and the model for a free quote." },
    ],
  },
  {
    slug: "automotive",
    name: "Automotive & auto parts",
    icon: "🚗",
    short: "CNC machining, presses, welding, assembly lines and test rigs.",
    title: "PCB, CNC & drive repair and spares for auto component plants",
    description: "Repair of CNC control boards, servo and spindle drives, PLC, HMI and VFDs for auto component plants – machining, presses, assembly lines. Spares with GST invoice.",
    intro: "Auto component plants run CNC machines, presses and assembly lines to tight schedules. We repair CNC control cards, servo and spindle drives, PLCs, HMIs and VFDs, and help compare CNC machines before you buy.",
    machines: [
      { name: "VMC, HMC and turning centres", electronics: "CNC control boards, servo and spindle drives, SMPS, I/O cards" },
      { name: "Power presses", electronics: "PLC, safety relays, VFDs, HMI" },
      { name: "Assembly lines & conveyors", electronics: "PLC and remote I/O, VFDs, sensors" },
      { name: "Test rigs & leak testers", electronics: "Controllers, pressure transducers, load cells, HMIs" },
    ],
    failures: [
      "Servo and spindle amplifiers on CNC machines – coolant mist and metal dust reaching the boards",
      "CNC power supplies failing after voltage dips",
      "PLC I/O cards damaged by shorted sensor cables",
      "Proximity sensors on fixtures broken by chips and impacts",
    ],
    repairs: ["machine-control-board-repair", "servo-drive-repair", "plc-repair", "vfd-drive-repair", "hmi-repair", "smps-repair"],
    categories: ["plc-io-modules", "industrial-sensors", "smps-power-supplies", "vfd-motor-drives", "relays-power-components"],
    tips: [
      "Keep CNC cabinet doors shut and air-conditioners working – coolant mist kills drive boards.",
      "Take a full parameter and program backup of every CNC before sending any card for repair.",
    ],
    faqs: [
      { q: "Do you repair CNC machine cards?", a: "Yes – CNC and machine control cards, servo and spindle amplifiers and CNC power supplies, at component level with a test before return." },
      { q: "Can you help us choose a new CNC machine?", a: "Our CNC comparison pages put VMCs, HMCs and turning centres side by side with the makers' published specifications." },
    ],
  },
  {
    slug: "cement-steel",
    name: "Cement, steel & heavy industry",
    icon: "🏗️",
    short: "Kilns, crushers, conveyors, cranes, rolling mills and weighbridges.",
    title: "Drive, PLC & weighing repair and spares for cement and steel plants",
    description: "Repair of large VFDs, DC drives, PLC, IGBT power stages and weighing electronics for cement and steel plants – conveyors, cranes, mills, weighbridges.",
    intro: "Heavy plants run large drives in hot, dusty conditions where a stopped conveyor or crane costs a lot every hour. We repair VFD and drive power and control cards, PLC modules and weighing electronics, and supply IGBT modules and other semiconductors.",
    machines: [
      { name: "Conveyors, feeders, crushers", electronics: "VFDs and soft starters, belt-weigher electronics, PLC" },
      { name: "Kiln, cooler and ID/FD fans", electronics: "Large VFDs (MV/LV), PLC/DCS I/O" },
      { name: "EOT cranes", electronics: "Hoist and travel VFDs, braking units, radio remotes" },
      { name: "Rolling mills", electronics: "DC and AC drives, thyristor and IGBT stacks" },
      { name: "Weighbridges & bagging", electronics: "Load cells, junction boxes, weighing indicators" },
    ],
    failures: [
      "Dust and heat on drive power stages – failed IGBT modules and rectifiers",
      "Crane VFDs failing in braking circuits",
      "Weighbridge load cells and junction boxes damaged by water and lightning surges",
      "PLC I/O cards hit by surges on long field cables",
    ],
    repairs: ["vfd-drive-repair", "plc-repair", "weighing-indicator-repair", "smps-repair", "machine-control-board-repair"],
    categories: ["semiconductors", "vfd-motor-drives", "load-cells-weighing", "plc-io-modules", "smps-power-supplies"],
    tips: [
      "Fit surge protection on weighbridge and long sensor cables; lightning is a top cause of weighing failures.",
      "Pressurise or filter drive rooms – dust on IGBT heat sinks is the main killer of large drives.",
    ],
    faqs: [
      { q: "Do you repair large drives above 75 kW?", a: "Yes – power and control cards of large drives are repaired at component level; the price comes in the free quote after the photo check." },
      { q: "Do you supply IGBT modules?", a: "Yes, IGBT modules, rectifiers, thyristors and gate-driver parts are in the semiconductors category; ask for a quote for larger quantities." },
    ],
  },
  {
    slug: "utilities",
    name: "Utilities: pumps, compressors, HVAC & water",
    icon: "💧",
    short: "Pumps, compressors, AHUs, cooling towers, STP/ETP and UPS – in every plant.",
    title: "Repair and spares for plant utilities – pumps, compressors, HVAC, water",
    description: "Repair of VFDs, soft starters, PLC, UPS and inverter cards for plant utilities – pumps, compressors, AHUs, cooling towers, STP/ETP. Sensors and spares in stock.",
    intro: "Utilities keep every plant running – and they are often the first place a VFD or PLC fails. We repair the pump, fan and compressor drives, PLCs, UPS and inverter cards in utility areas, and supply the 4–20 mA sensors, SMPS and relays they use.",
    machines: [
      { name: "Water pumps & boosters", electronics: "VFDs, pressure transmitters, PLC" },
      { name: "Air compressors", electronics: "Main VFD, controller board, temperature and pressure sensors" },
      { name: "AHUs, cooling towers", electronics: "Fan VFDs, DDC controllers, temperature and humidity sensors" },
      { name: "STP / ETP / RO plants", electronics: "PLC, HMI, pump VFDs, level and flow transmitters" },
      { name: "UPS and inverters", electronics: "Control cards, power boards, batteries' charging circuits" },
    ],
    failures: [
      "Pump VFDs in damp pump houses – corrosion and failed fans",
      "Compressor controller boards after power cuts and DG change-over",
      "UPS and inverter control cards failing on charging or changeover",
      "4–20 mA transmitters giving wrong readings after cable damage",
    ],
    repairs: ["vfd-drive-repair", "inverter-ups-repair", "plc-repair", "hmi-repair", "smps-repair"],
    categories: ["vfd-motor-drives", "industrial-sensors", "smps-power-supplies", "relays-power-components", "iot-sensors"],
    tips: [
      "Mount pump-house drives away from water and keep the panel ventilated but dry.",
      "Add IoT energy or vibration sensors on critical pumps and compressors to catch problems early.",
    ],
    faqs: [
      { q: "Do you repair UPS and inverter cards?", a: "Yes – inverter and UPS control and power cards are repaired at component level with a load test before return." },
      { q: "Can you help monitor pumps and compressors?", a: "Our IoT category has energy, vibration, temperature and pressure sensors and gateways to bring utility data to your phone or SCADA." },
    ],
  },
];

export function getIndustry(slug: string) {
  return INDUSTRIES.find((i) => i.slug === slug);
}

// Location pages (lib/locations.ts) name each area's industries; this links them to the industry pages.
const FROM_LOCATION: Record<string, string> = {
  pharma: "pharma", food: "food-beverage", textiles: "textile", plastics: "plastics", packaging: "packaging-printing",
  automotive: "automotive", steel: "cement-steel", foundry: "cement-steel", "machine-tools": "automotive",
  engineering: "automotive", chemicals: "utilities", power: "utilities", ceramics: "cement-steel",
};
export function industryForLocation(industry: string): Industry | undefined {
  const slug = FROM_LOCATION[industry];
  return slug ? getIndustry(slug) : undefined;
}
