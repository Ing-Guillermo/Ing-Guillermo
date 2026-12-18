"""Writes assets/fonts/overpass-metrics.json: advance widths of the embedded Overpass subset.

The layout code in scripts/ measures names with these widths so labels on the map and the
toolbox board never collide. Rerun it whenever overpass-subset.woff2 changes:

    pip install fonttools brotli
    python3 scripts/font-metrics.py
"""

import json
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "assets" / "fonts" / "overpass-subset.woff2"
OUT = ROOT / "assets" / "fonts" / "overpass-metrics.json"
WEIGHTS = [500, 600, 700, 800]

widths = {}
for weight in WEIGHTS:
    font = instantiateVariableFont(TTFont(FONT), {"wght": weight})
    hmtx = font["hmtx"]
    cmap = font.getBestCmap()
    widths[str(weight)] = {chr(code): hmtx[glyph][0] for code, glyph in sorted(cmap.items())}

upem = TTFont(FONT)["head"].unitsPerEm
OUT.write_text(json.dumps({"unitsPerEm": upem, "widths": widths}, ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"{OUT.relative_to(ROOT)}: {len(widths['600'])} glyphs at weights {WEIGHTS}")
