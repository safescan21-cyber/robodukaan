// Brand names as coloured badges ("brands we repair"). Text only – no copied logo files. Brand names and
// colours identify the equipment we service; we are not affiliated with these manufacturers.
const COLORS: Record<string, string> = {
  siemens: "#009999", abb: "#E2000F", mitsubishi: "#E60012", schneider: "#3DCD58", "allen-bradley": "#CD163F", rockwell: "#CD163F",
  omron: "#005EB8", delta: "#0067B1", fanuc: "#E5B800", yaskawa: "#0068B7", danfoss: "#E2000F", "ls": "#00508F", lenze: "#004B87",
  fuji: "#C8102E", hitachi: "#E60027", toshiba: "#E60012", invt: "#E4002B", vacon: "#0A2240", panasonic: "#0041C0", weintek: "#0055A4",
  keyence: "#002D72", beckhoff: "#E30613", "mean well": "#1F4E9D", "phoenix contact": "#007A3D", fatek: "#E60012", kinco: "#E60012",
};
const color = (name: string) => {
  const k = name.toLowerCase();
  return Object.entries(COLORS).find(([key]) => k.startsWith(key))?.[1] ?? "#334155";
};

export function BrandBadges({ brands, className = "" }: { brands: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Brands we repair">
      {brands.map((b) => (
        <li key={b} className="rounded-md bg-white px-3 py-1.5 text-sm font-extrabold tracking-tight shadow-sm ring-1 ring-slate-200" style={{ color: color(b), borderLeft: `4px solid ${color(b)}` }}>{b}</li>
      ))}
    </ul>
  );
}
