"""Extract the error-code tables from the C-more Micro Appendix A PDF into JSON rows.

python3 -I appxa_tables.py <pdf> <out.json>
Each row: {"page": n, "table": "<title row>", "cells": [...]}
"""
import json
import re
import sys

import pdfplumber

pdf, out = sys.argv[1], sys.argv[2]
rows = []
with pdfplumber.open(pdf) as doc:
    for i, page in enumerate(doc.pages, start=1):
        for t in page.extract_tables():
            title = ""
            for r in t:
                cells = [re.sub(r"\s+", " ", (c or "")).strip() for c in r]
                if not any(cells):
                    continue
                nonempty = [c for c in cells if c]
                if len(nonempty) == 1 and not re.match(r"^(0x|P\d|PLC Error|No error)", nonempty[0]):
                    title = nonempty[0]
                    continue
                rows.append({"page": i, "table": title, "cells": cells})
json.dump(rows, open(out, "w"), indent=0, ensure_ascii=False)
print(len(rows), "rows")
