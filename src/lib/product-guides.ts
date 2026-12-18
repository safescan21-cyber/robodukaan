// Extra buying-guide sections for key product pages (H2 outlines from the PCBDukaan SEO guide, section 7).
// Shown under the product tabs. Exact ratings stay in the product's own Specifications tab, so the text here
// never contradicts what is set in Admin → Products.

export type GuideSection = { h2: string; text?: string; points?: string[]; links?: { href: string; label: string }[] };

export const PRODUCT_GUIDES: Record<string, GuideSection[]> = {
  "igbt-gate-driver-board-3ph": [
    {
      h2: "Key specifications & compatibility",
      text: "This board drives the six IGBTs of a 3-phase inverter bridge (three high-side and three low-side switches) in VFDs and inverters up to 7.5 kW. It takes the PWM signals from the drive's control card and turns them into isolated gate pulses for each IGBT.",
      points: [
        "Check the isolation voltage, gate drive voltages and protections in the Specifications tab against your IGBT module's datasheet.",
        "Match the PWM logic level of your control card to the board's input.",
        "For drives above 7.5 kW, or a module with a different gate charge, ask us before ordering.",
      ],
    },
    {
      h2: "Common VFD & inverter faults this board solves",
      points: [
        "Overcurrent (OC) or short-circuit trips at start or under load caused by a failed gate driver stage.",
        "Gate misfiring: one output phase missing, unbalanced motor current or motor vibration.",
        "Repeated IGBT failure after a module replacement, when the old driver stage was also damaged.",
        "Desaturation or gate driver fault alarms that stay after the IGBT module is changed.",
      ],
      links: [
        { href: "/fault-codes", label: "Look up your drive's fault code" },
        { href: "/repair-guides/vfd-overcurrent-fault", label: "VFD overcurrent fault guide" },
      ],
    },
    {
      h2: "Installation & pre-power checks",
      points: [
        "Switch off, wait for the DC bus capacitors to discharge and measure the bus voltage before touching the drive.",
        "Test the IGBT module with a multimeter diode test and replace it if any switch is shorted or open.",
        "Check the driver's supply rails before connecting the IGBTs.",
        "Check the gate pulses on every channel with the DC bus disconnected, then make the first power-up through a current-limited supply or a series lamp.",
      ],
      links: [
        { href: "/repair-guides/how-to-test-igbt-module", label: "How to test an IGBT module" },
        { href: "/products/igbt-module-100a-1200v", label: "IGBT module 100A 1200V" },
      ],
    },
    {
      h2: "GST billing, shipping & replacement vs. repair options",
      text: "Every order comes with a GST invoice, and cash on delivery is available across India. If the whole drive is faulty, or you can't find a matching driver board, our VFD drive PCB repair service fixes the original board at component level.",
      links: [
        { href: "/pcb-repair/vfd-drive-repair", label: "VFD drive PCB repair" },
        { href: "/shipping-returns", label: "Shipping & returns" },
      ],
    },
  ],
  "smps-24v-5a-din": [
    {
      h2: "Electrical & mounting specifications",
      text: "A 24 V DC, 5 A (120 W) switch-mode power supply that clips onto a standard 35 mm DIN rail. The input range, output adjustment and protections are listed in the Specifications tab.",
    },
    {
      h2: "Best applications",
      points: [
        "PLC power and I/O racks in control panels.",
        "HMI and operator displays that run on 24 V DC.",
        "Proximity sensors, photo sensors and transmitters.",
        "24 V DC relay and contactor coils, indicator lamps and small solenoid valves.",
      ],
      links: [
        { href: "/category/plc-io-modules", label: "PLC & I/O modules" },
        { href: "/category/industrial-sensors", label: "Industrial sensors" },
      ],
    },
    {
      h2: "Panel wiring & thermal derating tips",
      points: [
        "Size the supply with 20–30% spare current above your total load.",
        "Protect the AC input with its own fuse or MCB and use wire rated for the current.",
        "Mount it upright as marked and leave free space above and below for air to flow.",
        "In hot panels, follow the derating curve in the datasheet and reduce the load or choose a bigger supply.",
        "Set the output with the adjust pot while measuring at the load end of long cable runs.",
      ],
    },
    {
      h2: "GST invoice, COD & dispatch details",
      text: "Every order comes with a GST invoice and cash on delivery is available. In-stock items are dispatched within 24 hours on working days and delivered across India by courier. A faulty supply of any brand can also be sent to us for component-level repair.",
      links: [
        { href: "/shipping-returns", label: "Shipping & returns" },
        { href: "/pcb-repair/smps-repair", label: "SMPS repair" },
        { href: "/category/smps-power-supplies", label: "All SMPS & DC-DC converters" },
      ],
    },
  ],
  "smc-cq2-compact-air-cylinder-4-100-mm": [
    {
      h2: "Bore sizes, stroke options & mounting overview",
      text: "The CQ2 is SMC's short-body compact cylinder. It comes in bores from ø4 to ø100 mm with short strokes, double or single acting, and in through-hole, tapped, foot, flange and double clevis mounting styles. The full bore, stroke and port table is in the Specifications tab.",
    },
    {
      h2: "Where compact cylinders fit best",
      points: [
        "Clamps in jigs and welding or assembly fixtures.",
        "Stoppers and pushers on conveyors and packaging lines.",
        "Short lifts and pick-and-place moves where a standard cylinder is too long.",
      ],
    },
    {
      h2: "Pairing with valves, FRL units & sensors",
      points: [
        "A solenoid valve switches the air from the PLC.",
        "Speed controllers on the cylinder ports set how fast it moves.",
        "An FRL unit keeps the air clean, dry and at a steady pressure.",
        "Auto switches tell the PLC where the piston is.",
      ],
      links: [{ href: "/category/pneumatics", label: "SMC pneumatics" }],
    },
    {
      h2: "Dealer pricing & bulk quotes",
      text: "PCBDukaan is an authorised SMC dealer. Send a Request price with the full SMC part number, or the bore, stroke and options you need, and we email the price and delivery time with a GST invoice. For several part numbers at once, use a bulk quote.",
      links: [{ href: "/bulk-quote", label: "Bulk quote" }],
    },
  ],
};
