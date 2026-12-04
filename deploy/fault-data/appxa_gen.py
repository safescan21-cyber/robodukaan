"""Turn the extracted Appendix A rows into src/lib/fault-codes-comm.ts (HMI & PLC communication error codes).

python3 -I appxa_gen.py appxa/rows.json /home/user/robodukaan/src/lib/fault-codes-comm.ts
"""
import json
import re
import sys

rows = json.load(open(sys.argv[1]))
SKIP = re.compile(r"^(success; no error\.?|not used|reserved|normal completion\.?|successful completion.*)$", re.I)

brands = {}


SHORT = {"cmore": "C-more HMI", "modbus": "Modbus", "automationdirect-plc": "AutomationDirect", "allen-bradley-df1": "AB DF1",
         "ge-snpx": "GE SNPX", "mitsubishi-q": "Mitsubishi Q", "omron-hostlink": "Omron Host Link", "omron-fins": "Omron FINS", "siemens-ppi": "S7-200 PPI"}


def brand(slug, name, series, intro, checks):
    brands.setdefault(slug, {"slug": slug, "brand": name, "short": SHORT[slug], "kind": "comm", "series": series, "intro": intro, "checks": checks, "codes": []})
    return brands[slug]


def add(slug, code, desc, name=None, aliases=None):
    desc = re.sub(r"\s+", " ", desc).strip()
    if not desc or SKIP.match(desc):
        return
    b = brands[slug]
    if any(c["code"] == code for c in b["codes"]):
        return
    if not name:
        first = re.split(r"(?<=[.;])\s", desc, maxsplit=1)
        name = first[0].rstrip(".;")
        rest = first[1] if len(first) > 1 else ""
    else:
        rest = desc
    if len(name) > 90:
        name, rest = name[:87].rsplit(" ", 1)[0] + "…", desc
    c = {"code": code, "name": name[0].upper() + name[1:], "causes": [rest] if rest else [desc]}
    if aliases:
        c["aliases"] = aliases
    b["codes"].append(c)


COMM = ["Check the serial / network cable, connectors and shield earthing", "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC", "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"]
brand("cmore", "AutomationDirect C-more Micro HMI", "C-more Micro-Graphic panels (EA1 series)",
      "C-more Micro HMI panels show communication errors as P-codes across the top of the screen (e.g. “P001: PLC COM Time Out”). P499 means the PLC itself returned an error – look up the hex value in the PLC's table.",
      COMM)
brand("modbus", "Modbus RTU exception codes", "Modbus RTU / ASCII (CLICK, DirectLOGIC Modbus, Modicon, any Modbus device)",
      "Modbus exception codes are returned by a slave device when it cannot carry out a request. On HMIs they often appear as a hex value, e.g. P499 0x0002 on C-more panels.",
      ["Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)", "Check the function code the master uses is supported by the slave", "Check slave ID, baud rate and parity settings"])
brand("automationdirect-plc", "AutomationDirect PLC (Do-more, Productivity, DirectLOGIC)", "Do-more, Productivity3000, DirectLOGIC K-Sequence",
      "Errors returned by AutomationDirect PLCs to a connected HMI (shown as P499 + hex value on C-more panels).",
      ["Check the PLC mode / keyswitch, permissions and password settings", "Make sure the HMI tag database matches the PLC project (re-import tags after changes)", "Check cabling and noise if messages are corrupted"])
brand("allen-bradley-df1", "Allen-Bradley DF1 / DH485 status codes", "MicroLogix, SLC 500, PLC-5, ControlLogix, CompactLogix (DF1 / DH485)",
      "Allen-Bradley PLCs return STS / EXT STS status codes on DF1 and DH485 links. HMIs show them as a 4-digit hex value: remote STS (high nibble), local STS (low nibble) and the EXT STS byte – e.g. F017 = EXT STS 0x17 “type mismatch”.",
      ["Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type", "Check node addresses, baud rate and error check (CRC / BCC) on both ends", "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"])
brand("ge-snpx", "GE Fanuc 90-30 / 90-70 / VersaMax SNPX errors", "Series 90-30, 90-70, Micro 90, VersaMax (SNP / SNP-X)",
      "GE Fanuc PLCs return major / minor error codes on SNP and SNP-X serial links (and in COMMREQ status words). HMIs show them as a 4-digit hex value.",
      ["Check SNP ID, baud rate, parity and timeouts on both ends", "Check the serial cable, CTS / RTS wiring and earthing", "Check the PLC memory type and address the HMI or COMMREQ is using"])
brand("mitsubishi-q", "Mitsubishi Q / QnA communication errors", "MELSEC Q, QnA series (serial / MC protocol)",
      "Mitsubishi Q and QnA CPUs return 4000-range error codes when a communication request (e.g. from an HMI) cannot be carried out.",
      ["Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off", "Check device / file (ZR) names and ranges in the HMI tags", "Check the serial cable, grounding and electrical noise"])
brand("omron-hostlink", "Omron Host Link end codes", "Omron C-series, CPM, CQM1, CJ / CS (Host Link)",
      "Omron PLCs return a 2-digit end code on Host Link when a command cannot be carried out.",
      ["Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command", "Check address ranges and data length in the HMI tags", "Check baud rate, parity, unit number and cable"])
brand("omron-fins", "Omron FINS end codes", "Omron CJ, CS, CP, NJ / NX (FINS)",
      "Omron PLCs return a 4-digit FINS end code (main + sub code) when a FINS command cannot be carried out.",
      ["Check node, network and unit numbers and routing tables", "Check the PLC mode and that the memory area / address exists", "Check cables, terminators and Ethernet / serial settings"])
brand("siemens-ppi", "Siemens S7-200 PPI errors", "SIMATIC S7-200 (PPI)",
      "Siemens S7-200 PLCs return PDU header error codes on PPI links; HMIs show them as a 4-digit hex value (relay flag, main response code, sub code).",
      ["Check the address and data type used by the HMI exists in the S7-200", "Check the PPI station addresses, baud rate and cable / adapter", "Check the PLC mode for write requests"])

section = None
for r in rows:
    p, cells = r["page"], [c for c in r["cells"]]
    first = cells[0]
    joined = " ".join(c for c in cells if c)
    if p in (3, 4) and re.match(r"^P\d{3}\*?$", first):
        msg = cells[1]
        cause = cells[-1]
        code = first.rstrip("*")
        add("cmore", code, cause, name=msg, aliases=[f"{code}: {msg}"])
        continue
    if p == 4 and first.startswith("0x"):
        name = next(c for c in cells[1:] if c)
        meaning = cells[-1]
        hexv = "0x" + first[2:].lstrip("0").zfill(2)
        add("modbus", hexv, meaning, name=name.title(), aliases=[first, f"exception {int(first, 16)}", f"error {int(first, 16)}"])
        continue
    if p == 5 and first.startswith("0x"):
        add("automationdirect-plc", f"P3000 {first}", cells[-1], aliases=[f"Productivity {first}"])
        continue
    if p == 6 and first.startswith("0x"):
        add("automationdirect-plc", f"Do-more {first}", cells[-1], name=cells[1])
        continue
    if p == 7 and re.match(r"^0[0-9A-F]{3}$", first):
        add("automationdirect-plc", f"K-Seq {first}", cells[-1], aliases=[f"DirectLOGIC {first}"])
        continue
    if p in (9, 10, 11, 12):
        if "Remote STS" in joined:
            section = "remote"; continue
        if "Local STS" in joined:
            section = "local"; continue
        if "EXT STS" in joined:
            section = "ext"; continue
        if first.startswith("0x") and section:
            proto = "DF1" if p in (9, 10) else "DH485"
            code = {"remote": "STS", "local": "Local STS", "ext": "EXT STS"}[section] + " " + first
            same = next((c for c in brands["allen-bradley-df1"]["codes"] if c["code"] == code), None)
            if same:
                if same["causes"][0].rstrip(".").lower() == cells[-1].strip().rstrip(".").lower() or section != "ext":
                    same.setdefault("aliases", []).append(f"{proto} {first}")
                    continue  # same meaning on DF1 and DH485
                code = f"DH485 {code}"
            add("allen-bradley-df1", code, cells[-1], aliases=[f"{proto} {first}"] + ([f"F0{first[2:].zfill(2)}"] if section == "ext" else []))
        continue
    if 14 <= p <= 22:
        m = re.match(r"^(?:PLC Error )?(0x[0-9A-F]{4})$", first)
        if m:
            add("ge-snpx", m.group(1), cells[-1], aliases=[f"PLC Error {m.group(1)}"])
        continue
    if p in (23, 24) and re.match(r"^0x4[0-9A-F]{3}$", first):
        add("mitsubishi-q", first, cells[-1], aliases=[first[2:]])
        continue
    if p == 26 and re.match(r"^0x[0-9A-F]{2}$", first):
        add("omron-hostlink", first, cells[-1], aliases=[f"end code {first[2:]}"])
        continue
    if p in (27, 28, 29) and re.match(r"^0x[0-9A-F]{4}$", first):
        add("omron-fins", first, cells[-1], aliases=[f"FINS {first[2:]}", f"end code {first[2:]}"])
        continue
    if p == 31 and re.match(r"^0x[0-9A-F]{4}$", first):
        add("siemens-ppi", first, cells[-1], aliases=[f"PPI {first[2:]}"])
        continue

# Standard Modbus exception codes not in the appendix (from the Modbus specification).
for code, name, desc in [
    ("0x05", "Acknowledge – request accepted, still processing", "The slave accepted a long-running request and is still processing it; the master should poll again later."),
    ("0x06", "Slave device busy", "The slave is busy with another long request; the master should retry later."),
    ("0x08", "Memory parity error", "The slave found a parity error while reading a file / record area (function 20 / 21)."),
    ("0x0A", "Gateway path unavailable", "A gateway could not set up the path to the target device – usually a gateway configuration or overload problem."),
    ("0x0B", "Gateway target device failed to respond", "The gateway got no reply from the target device – check that it is powered, connected and set to the right ID."),
]:
    add("modbus", code, desc, name=name, aliases=[f"exception {int(code, 16)}", f"error {int(code, 16)}"])

out = []
for b in brands.values():
    checks = b.pop("checks")
    for c in b["codes"]:
        c["check"] = checks
    out.append(b)
total = sum(len(b["codes"]) for b in out)
print({b["slug"]: len(b["codes"]) for b in out}, total, file=sys.stderr)
ts = "// HMI & PLC communication error codes – generated from the AutomationDirect C-more Micro manual, Appendix A\n"
ts += "// (Panel & PLC Error Code Tables, EA1-TCL-M 2nd Ed. Rev. C) plus the standard Modbus exception codes.\n"
ts += "// Re-generate with deploy/fault-data/appxa_gen.py rather than editing by hand.\n"
ts += "import type { DriveBrand } from \"./fault-codes\";\n\n"
ts += "export const COMM_BRANDS: DriveBrand[] = " + json.dumps(out, indent=1, ensure_ascii=False) + ";\n"
open(sys.argv[2], "w", encoding="utf-8").write(ts)
