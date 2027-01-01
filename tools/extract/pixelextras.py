#!/usr/bin/env python3
"""The few symbols the Mac pixel fonts (Chicago 12, Geneva 9) and the DOS 8x14 lack, drawn in pixels at the fonts' own scale, so no look falls back to a smoothed face for them:
U+2212 minus (the font's own hyphen), U+00D7 multiplication sign and U+2715 (a small X), the solid triangles U+25B2 U+25BC U+25C2 U+25B8 and U+25C0 U+25B6 and U+00BD one half (drawn 8 x 9); in Chicago U+2318 and U+2713, the menus' command key and check mark.
And the accented capitals and the low and single quotation marks the programs' fonts have only as blanks without width (26 Dec 2026: "Adlandir" lost its letter, a Spanish or German sentence its first
one): each capital with the accent the same font draws on another letter (acute from its E, grave and dieresis from its A, circumflex from its small e).
Writes assets/skins/dos/fonts/extras-{chicago12,geneva9,geneva9bold,bios}.ttf; js/os/pixel-fonts.css and system7.css add them by unicode-range.
(The fan fonts ChiKareGo2 and FindersKeepers by Giles Booth, CC BY, in the private repo, add only a multiplication sign for these: not used.)   pip install fonttools"""
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); from fontlsb import fix as lsbfix  # (side-bearings = the ink's left edge: fontlsb.py)
import os
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import RecordingPen
D = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets', 'skins', 'dos', 'fonts'); U = 100
def pixels(font, ch):  # the ink pixels of a glyph of one of the square-per-pixel fonts
    f = TTFont(os.path.join(D, font)); pen = RecordingPen(); f.getGlyphSet()[f.getBestCmap()[ord(ch)]].draw(pen); out = set(); cur = []
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op in ('closePath', 'endPath') and cur:
            xs = [p[0] for p in cur]; ys = [p[1] for p in cur]; out |= {(x, y) for x in range(min(xs) // U, max(xs) // U) for y in range(min(ys) // U, max(ys) // U)}; cur = []
    return out, f['hmtx'][f.getBestCmap()[ord(ch)]][0] // U, f
def tri(k, up):  # a solid isosceles triangle, base 2k+1, height k+1, apex up or down
    return {(x, y if up else k - y) for y in range(k + 1) for x in range(k - y, k + y + 1)}
def side(k, right):  # pointing left / right
    return {(x if right else k - x, y) for x in range(k + 1) for y in range(k - x, k + x + 1)}
def shape(px, dx=0, dy=0): return {(x + dx, y + dy) for x, y in px}
HALF = ['.#....#.', '##...#..', '.#...#..', '.#..#...', '###.#.##', '...#..#.', '..#..#.#', '..#...#.', '.#...###']  # the one-half sign, 8 x 9, drawn here (top row first)
def half(): return {(x, 8 - y) for y, r in enumerate(HALF) for x, c in enumerate(r) if c == '#'}
CAPS = [('Á', 'A', 'acute'), ('Í', 'I', 'acute'), ('Ó', 'O', 'acute'), ('Ú', 'U', 'acute'), ('È', 'E', 'grave'), ('Ì', 'I', 'grave'), ('Ò', 'O', 'grave'), ('Ù', 'U', 'grave'), ('Ë', 'E', 'dier'), ('Ï', 'I', 'dier'), ('Â', 'A', 'circ'), ('Ê', 'E', 'circ'), ('Î', 'I', 'circ'), ('Ô', 'O', 'circ'), ('Û', 'U', 'circ')]
# (the menus' own two signs, as the running 2.0.1's menus show them, 30 Dec 2026: 9 x 9 and 9 x 8, a pixel in from the left)
CMD = ['.##...##.', '#..#.#..#', '#..#.#..#', '.#######.', '...#.#...', '.#######.', '#..#.#..#', '#..#.#..#', '.##...##.']; CHECK = ['........#', '.......##', '......##.', '.....##..', '#...##...', '##.##....', '.###.....', '..#......']
# (the euro sign, as wide and high as each font's own C; 1 Jan 2027: the DOS fonts have it only as a blank without width, the Mac ones not at all)
EURO9 = ['..###', '.#...', '####.', '.#...', '####.', '.#...', '..###']; EURO12 = ['...####', '..##..#', '.##....', '######.', '.##....', '######.', '.##....', '..##..#', '...####']
def sign(rows): return {(x + 1, len(rows) - 1 - y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == '#'}
def build(name, base, asc, desc, k, xh, caps=True):  # xh: the font's x-height in pixels, where the symbols sit
    hy, hadv, f = pixels(base, '-'); g = {}
    cross = {(i, i) for i in range(5)} | {(i, 4 - i) for i in range(5)}
    g[0x2212] = (hy, hadv); g[0xD7] = (shape(cross, 0, max(0, (xh - 5) // 2 + 0)), 7); g[0x2715] = (shape(cross, 0, max(0, (xh - 5) // 2)), 7)
    g[0xBD] = (half(), 10)
    t = tri(k, True); w = 2 * k + 1; g[0x25B2] = (shape(t, 0, 0), w + 2); g[0x25BC] = (shape(tri(k, False), 0, 0), w + 2)
    s = side(k, False); g[0x25C2] = (s, k + 3); g[0x25C0] = (s, k + 3); r = side(k, True); g[0x25B8] = (r, k + 3); g[0x25B6] = (r, k + 3)
    if name != 'bios':
        e = {(x - 1, y) for x, y in sign(EURO12 if name == 'chicago12' else EURO9)}; e |= shape(e, 1) if name == 'geneva9bold' else set(); g[0x20AC] = (e, max(x for x, _ in e) + 2)
    if name == 'chicago12': g[0x2318] = (sign(CMD), 11); g[0x2713] = (sign(CHECK), 12)
    if caps:
        P = lambda ch: pixels(base, ch); m = lambda a, b: P(a)[0] - P(b)[0]; acc = {'acute': m('É', 'E'), 'grave': m('À', 'A'), 'dier': m('Ä', 'A'), 'circ': m('ê', 'e')}
        for ch, b, k2 in CAPS:
            bp, adv, _ = P(b); a = acc[k2]; top = max(y for _, y in bp); lo = min(y for _, y in a); ah = max(y for _, y in a) - lo; c = lambda q: min(x for x, _ in q) + max(x for x, _ in q); dx = (c(bp) - c(a)) // 2
            ay = min(top + 2, asc - 1 - ah); ap = shape(a, dx, ay - lo); mn = min(x for x, _ in ap | bp); sh = -mn if mn < 0 else 0; full = shape(ap | bp, sh); g[ord(ch)] = (full, max(adv, max(x for x, _ in full) + 2))
        for ch, b in (('‚', '’'), ('„', '”')):
            bp, adv, _ = P(b); g[ord(ch)] = (shape(bp, 0, -1 - min(y for _, y in bp)), adv)
        for ch, b in (('‹', '«'), ('›', '»')):
            bp, adv, _ = P(b); xs = sorted({x for x, _ in bp}); half2 = {q for q in bp if q[0] < xs[0] + (xs[-1] - xs[0] + 1) / 2}; g[ord(ch)] = (half2, max(x for x, _ in half2) + 2)
    cmap, glyphs, metrics, names = {}, {}, {}, ['.notdef']
    for u, (px, adv) in g.items():
        pen = TTGlyphPen(None)
        for (x, y) in sorted(px, key=lambda p: (-p[1], p[0])):
            x0, y0 = x * U, y * U; pen.moveTo((x0, y0)); pen.lineTo((x0, y0 + U)); pen.lineTo((x0 + U, y0 + U)); pen.lineTo((x0 + U, y0)); pen.closePath()
        nm = 'u%04X' % u; names.append(nm); glyphs[nm] = pen.glyph(); metrics[nm] = (adv * U, 0); cmap[u] = nm
    pen = TTGlyphPen(None); glyphs['.notdef'] = pen.glyph(); metrics['.notdef'] = (6 * U, 0)
    fb = FontBuilder((asc + desc) * U, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=asc * U, descent=-desc * U); fb.setupNameTable({'familyName': name, 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=asc * U, sTypoDescender=-desc * U, usWinAscent=asc * U, usWinDescent=desc * U); fb.setupPost()
    fb.save(os.path.join(D, 'extras-' + name + '.ttf')); lsbfix(os.path.join(D, 'extras-' + name + '.ttf')); print('extras-' + name + '.ttf')
# (name, base font, ascent, descent, triangle size, x-height)
build('chicago12', 'chicago12.ttf', 12, 3, 3, 7); build('geneva9', 'geneva9.ttf', 10, 2, 3, 5); build('geneva9bold', 'geneva9bold.ttf', 10, 2, 3, 5)
bf = TTFont(os.path.join(D, 'bios8x14.ttf')); build('bios', 'bios8x14.ttf', bf['hhea'].ascent // U, -bf['hhea'].descent // U, 3, 7, False)
