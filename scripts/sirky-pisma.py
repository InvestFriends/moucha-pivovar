#!/usr/bin/env python3
"""Vypíše míry titulkového písma jako modul TypeScriptu (src/lib/display-metrics.ts).

Velké titulky se sázejí přesně na šířku sloupce (název v úvodu, pozvánka, kontakty, údaje
o pivovaru). Aby to platilo pro jakýkoli text z content/site.json, musí stránka znát šířku
textu už při sestavení. Tento skript ji přečte ze souboru písma: šířky znaků, okraje, výšku
a hloubku kresby a vyrovnání párů. Po výměně titulkového písma ho spusťte znovu:

    python3 scripts/sirky-pisma.py > src/lib/display-metrics.ts

Potřebuje fontTools a brotli (pip install fonttools brotli). K běhu webu ani testů potřeba není.
"""
import json
import os
import sys
from collections import defaultdict

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

FONT = os.path.join(os.path.dirname(__file__), "..", "src", "app", "fonts", "young-serif.woff2")

# Základní latinka, čeština a interpunkce, která se v titulcích může objevit. Znak mimo tento
# výběr web počítá jako nejširší znak písma: titulek pak vyjde o něco menší, ale nikdy nepřeteče.
CHARS = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "\u00a0áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„“”‚‘’–—…°×·•"
)

# Verzálkové číslice (font-variant-numeric: lining-nums) jsou v písmu jiné glyfy než výchozí
# skákavé. V tabulce je zastupují znaky ze soukromé oblasti Unicode: U+E000 = 0 … U+E009 = 9.
LINING_BASE = 0xE000


def literal(text: str) -> str:
    """Řetězec pro TypeScript; pevnou mezeru a zástupné znaky verzálkových číslic zapíše jako \\uXXXX."""
    quoted = json.dumps(text, ensure_ascii=False)
    return "".join(f"\\u{ord(ch):04x}" if ch == "\u00a0" or 0xE000 <= ord(ch) <= 0xF8FF else ch for ch in quoted)


def single_substitutions(font: TTFont, feature: str) -> dict:
    """Náhrady glyfů jedna ku jedné, které zapíná daná vlastnost OpenType."""
    if "GSUB" not in font:
        return {}
    gsub = font["GSUB"].table
    indexes = sorted(
        {
            index
            for record in gsub.FeatureList.FeatureRecord
            if record.FeatureTag == feature
            for index in record.Feature.LookupListIndex
        }
    )
    mapping = {}
    for index in indexes:
        for sub in gsub.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if type(sub).__name__ == "SingleSubst":
                mapping.update(sub.mapping)
    return mapping


def kerning_lookups(font: TTFont) -> list:
    """Podtabulky párového vyrovnání (GPOS, vlastnost kern) v pořadí, v jakém je čte prohlížeč."""
    if "GPOS" not in font:
        return []
    gpos = font["GPOS"].table
    indexes = sorted(
        {
            index
            for record in gpos.FeatureList.FeatureRecord
            if record.FeatureTag == "kern"
            for index in record.Feature.LookupListIndex
        }
    )
    lookups = []
    for index in indexes:
        subtables = [getattr(sub, "ExtSubTable", sub) for sub in gpos.LookupList.Lookup[index].SubTable]
        lookups.append([sub for sub in subtables if type(sub).__name__ == "PairPos"])
    return lookups


def pair_kerning(lookups: list, left: str, right: str) -> int:
    """O kolik jednotek písma se změní rozestup dvojice glyfů."""
    total = 0
    for subtables in lookups:
        # V jednom vyhledávání platí první podtabulka, která dvojici zná.
        for sub in subtables:
            if left not in sub.Coverage.glyphs:
                continue
            if sub.Format == 1:
                pairs = sub.PairSet[sub.Coverage.glyphs.index(left)].PairValueRecord
                record = next((item for item in pairs if item.SecondGlyph == right), None)
                if record is None:
                    continue
                value = record.Value1
            else:
                first = sub.ClassDef1.classDefs.get(left, 0)
                second = sub.ClassDef2.classDefs.get(right, 0)
                value = sub.Class1Record[first].Class2Record[second].Value1
            total += (getattr(value, "XAdvance", 0) or 0) if value is not None else 0
            break
    return total


def main() -> None:
    font = TTFont(FONT)
    upm = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    metrics = font["hmtx"].metrics
    lining = single_substitutions(font, "lnum")

    def per_mille(value: float) -> int:
        return round(value * 1000 / upm)

    # znak v tabulce → název glyfu
    names = {}
    for ch in CHARS:
        name = cmap.get(ord(ch))
        if name is None:
            print(f"Znak {ch!r} v písmu chybí, do tabulky se nedostane.", file=sys.stderr)
            continue
        names[ch] = name
    for digit in range(10):
        name = cmap.get(ord(str(digit)))
        if name in lining:
            names[chr(LINING_BASE + digit)] = lining[name]

    rows = []
    for ch, name in names.items():
        advance = metrics[name][0]
        pen = BoundsPen(glyphs)
        glyphs[name].draw(pen)
        # Znak bez kresby (mezera) nemá okraje, výšku ani hloubku.
        if pen.bounds:
            left, right = pen.bounds[0], advance - pen.bounds[2]
            top, bottom = max(pen.bounds[3], 0), max(-pen.bounds[1], 0)
        else:
            left, right, top, bottom = 0, 0, 0, 0
        values = ", ".join(str(per_mille(value)) for value in (advance, left, right, top, bottom))
        rows.append(f"  {literal(ch)}: [{values}],")

    # Dvojice se stejnou hodnotou vyrovnání jdou za sebou do jednoho řetězce (po dvou znacích).
    lookups = kerning_lookups(font)
    by_value = defaultdict(list)
    for left, left_name in names.items():
        for right, right_name in names.items():
            value = per_mille(pair_kerning(lookups, left_name, right_name))
            if value:
                by_value[value].append(left + right)

    family = font["name"].getBestFamilyName()
    os2 = font["OS/2"]
    print("// Vygenerováno skriptem scripts/sirky-pisma.py, neupravovat ručně.")
    print(f"// Písmo: {family} (src/app/fonts/{os.path.basename(FONT)}).")
    print("// Hodnoty v tisícinách čtverčíku (1000 = velikost písma).")
    print()
    print("/** Výška verzálek a střední výška písma. */")
    print(f"export const displayCapHeight = {per_mille(os2.sCapHeight)};")
    print(f"export const displayXHeight = {per_mille(os2.sxHeight)};")
    print()
    print("/** Verzálkové číslice zastupují v tabulkách znaky od této pozice: základ + číslice. */")
    print(f"export const displayLiningBase = 0x{LINING_BASE:04x};")
    print()
    print("/** Znak: [šířka znaku, levý okraj kresby, pravý okraj kresby, výška kresby nad účařím, hloubka pod ním]. */")
    print("export const displayMetrics: Readonly<Record<string, readonly [number, number, number, number, number]>> = {")
    print("\n".join(rows))
    print("};")
    print()
    print("/** Vyrovnání párů: [o kolik se dvojice přiblíží nebo oddálí, dvojice znaků zapsané za sebou]. */")
    print("export const displayKerning: ReadonlyArray<readonly [number, string]> = [")
    for value in sorted(by_value):
        print(f"  [{value}, {literal(''.join(by_value[value]))}],")
    print("];")


if __name__ == "__main__":
    main()
