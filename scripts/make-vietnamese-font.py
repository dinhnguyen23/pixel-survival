#!/usr/bin/env python3
"""Makes site/assets/fonts/press-start-2p-vietnamese.woff2 ("PixVi"): the Vietnamese letters that belong to Press Start 2P.

Each letter is the Press Start 2P letter itself (same 8 x 8 pixels, same size) with the accents drawn on top,
so titles look the same in English and Vietnamese. Needs: pip install fonttools brotli
Run it from the main folder: python3 scripts/make-vietnamese-font.py
"""
import unicodedata
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SRC, OUT, PX = 'site/assets/fonts/press-start-2p-latin.woff2', 'site/assets/fonts/press-start-2p-vietnamese.woff2', 125
GRAVE, ACUTE, CIRC, TILDE, BREVE, HOOK, HORN, DOT = '\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323'
# accents, top row first; column 0 is the left side of the letter
TOP = {
    ACUTE: ['...##..', '..##...'],
    GRAVE: ['..##...', '...##..'],
    CIRC: ['..###..', '.##.##.'],
    BREVE: ['.##.##.', '..###..'],
    TILDE: ['.##..#.', '#..##..'],
    HOOK: ['..###..', '....##.', '...#...'],
    CIRC + ACUTE: ['......##', '.###.##.', '##.##...'],
    CIRC + GRAVE: ['.....##.', '.###..##', '##.##...'],
    CIRC + HOOK: ['.....##.', '.###...#', '##.##.#.'],
    CIRC + TILDE: ['.##..#.', '#..##..', '.......', '..###..', '.##.##.'],
    BREVE + ACUTE: ['......##', '##.#.##.', '.###....'],
    BREVE + GRAVE: ['.....##.', '##.#..##', '.###....'],
    BREVE + HOOK: ['.....##.', '##.#...#', '.###..#.'],
    BREVE + TILDE: ['.##..#.', '#..##..', '.......', '.##.##.', '..###..'],
}
BASES = {'A': ['', CIRC, BREVE], 'E': ['', CIRC], 'I': [''], 'O': ['', CIRC, HORN], 'U': ['', HORN], 'Y': ['']}
TONES = ['', GRAVE, ACUTE, HOOK, TILDE, DOT]

src = TTFont(SRC)
cmap, glyphs = src.getBestCmap(), src.getGlyphSet()


def pixels(ch):
    """the letter as a set of (column, row), row 0 is the lowest"""
    pen = DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord(ch)]].draw(pen)
    edges, first, last = [], None, None
    for op, args in pen.value:
        if op == 'moveTo':
            first = last = args[0]
        elif op == 'lineTo':
            edges.append((last, args[0]))
            last = args[0]
        elif op == 'closePath':
            edges.append((last, first))
        else:
            raise ValueError('not a pixel letter: ' + ch)
    out = set()
    for c in range(8):
        for r in range(-2, 8):
            x, y, wind = (c + .5) * PX, (r + .5) * PX, 0
            for (x0, y0), (x1, y1) in edges:
                if x0 == x1 and x0 > x and min(y0, y1) < y < max(y0, y1):
                    wind += 1 if y1 > y0 else -1
            if wind:
                out.add((c, r))
    return out


def letter(base, marks):
    px, wide = pixels('\u0131' if base == 'i' else base), 8
    top, low = max(r for _, r in px), min(r for _, r in px)
    if HORN in marks:
        px |= {(6, top), (7, top), (7, top + 1)}
        wide = 9
    if DOT in marks:
        px |= {(3, low - 2), (4, low - 2)}
    rows = TOP.get(''.join(m for m in marks if m not in (HORN, DOT)), [])
    for i, row in enumerate(reversed(rows)):
        px |= {(c, top + 2 + i) for c, v in enumerate(row) if v == '#'}
    return px, wide


def draw(px):
    pen = TTGlyphPen(None)
    for r in sorted({r for _, r in px}):
        c = 0
        while c < 10:
            e = c
            while (e, r) in px:
                e += 1
            if e > c:
                x0, x1, y0, y1 = c * PX, e * PX, r * PX, (r + 1) * PX
                pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
            c = e + 1
    return pen.glyph()


order, shapes, widths, chars = ['.notdef'], {'.notdef': draw(set())}, {'.notdef': (1000, 0)}, {}
for upper, kinds in BASES.items():
    for base in (upper, upper.lower()):
        for kind in kinds:
            for tone in TONES:
                if not kind + tone:
                    continue
                ch = unicodedata.normalize('NFC', base + kind + tone)
                assert len(ch) == 1, (base, kind, tone)
                px, wide = letter(base, kind + tone)
                name = 'uni%04X' % ord(ch)
                order.append(name)
                shapes[name], chars[ord(ch)] = draw(px), name
                widths[name] = (wide * PX, min(c for c, _ in px) * PX)

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(chars)
fb.setupGlyf(shapes)
fb.setupHorizontalMetrics(widths)
fb.setupHorizontalHeader(ascent=1000, descent=0)  # the same as Press Start 2P, so lines keep their height
fb.setupNameTable({'familyName': 'PixVi', 'styleName': 'Regular',
                   'licenseDescription': 'SIL Open Font License 1.1. Based on Press Start 2P by CodeMan38.'})
fb.setupOS2(sTypoAscender=1000, sTypoDescender=0, sTypoLineGap=0, usWinAscent=1625, usWinDescent=250)
fb.setupPost()
fb.font.flavor = 'woff2'
fb.save(OUT)
print(len(chars), 'letters:', ''.join(map(chr, chars)))
