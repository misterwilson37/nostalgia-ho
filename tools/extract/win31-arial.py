#!/usr/bin/env python3
"""Arial at 11 pixels, regular, bold and italic (a colony under its least share in the budget), as Windows 3.1 draws it: the face WINHO.EXE's own words are in (FUN_10c8_01d4: CREATEFONT with no name, only "swiss, variable",
which Windows 3.1 answers with its TrueType Arial). One square per ink pixel, as winfon.py's: font-size 11px x cell / 11 is 1:1 (the em is 11 pixels, so 11px). Advances from the font's own
device table (hdmx) for 11 pixels. Letters Windows 3.1's Arial lacks (the Turkish six) are left to the next face in the stack.

    pip install fonttools freetype-py
    python3 -I tools/extract/win31-arial.py <folder with ARIAL.TTF, ARIALBD.TTF and ARIALI.TTF from Windows 3.1>

Writes assets/skins/dos/fonts/win31-arial11.ttf, win31-arial11-bold.ttf and win31-arial11-italic.ttf."""
import os, sys
os.environ['FREETYPE_PROPERTIES'] = 'truetype:interpreter-version=35'  # (the letters' own hinting in full, as Windows 3.1 ran it)
import freetype
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from fontlsb import fix as lsbfix
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'assets', 'skins', 'dos', 'fonts'); SRC = sys.argv[1]; U = 100; PX = 11; ASC, DESC = 11, 3
for src, dst, style in (('ARIAL.TTF', 'win31-arial11.ttf', 'Regular'), ('ARIALBD.TTF', 'win31-arial11-bold.ttf', 'Bold'), ('ARIALI.TTF', 'win31-arial11-italic.ttf', 'Italic')):
    reg = style == 'Regular'
    path = os.path.join(SRC, src); tt = TTFont(path); face = freetype.Face(path); face.set_pixel_sizes(0, PX)
    hd = tt['hdmx'].hdmx.get(PX) if 'hdmx' in tt else None; order = tt.getGlyphOrder(); print(src, 'device widths for', PX, ':', bool(hd))
    cmap, glyphs, metrics, names = {}, {}, {}, ['.notdef']
    for cp in range(32, 256):
        ch = bytes([cp]).decode('cp1252', 'ignore')
        if not ch or not face.get_char_index(ch): continue
        gi = face.get_char_index(ch); face.load_glyph(gi, freetype.FT_LOAD_RENDER | freetype.FT_LOAD_TARGET_MONO); g = face.glyph; b = g.bitmap
        adv = hd[order[gi]] if hd else round(g.advance.x / 64)
        ink = {(g.bitmap_left + c, g.bitmap_top - 1 - r) for r in range(b.rows) for c in range(b.width) if b.buffer[r * b.pitch + (c >> 3)] & (0x80 >> (c & 7))}
        # where this FreeType and Windows 3.1 (seen on the running program) differ by a pixel: the a's foot, the n's and m's shoulders, the Q's tail, the closing bracket one to the right
        L, T = g.bitmap_left, g.bitmap_top - 1
        if reg and ch == 'a': ink -= {(L, 0)}
        if reg and ch == 'n': ink = ink - {(L + 1, T)} | {(L + 1, T - 1)}
        if reg and ch == 'm': ink = ink - {(L + 3, T), (L + 4, T)} | {(L + 4, T - 1)}
        if reg and ch == 'Q': ink -= {(max(x for x, y in ink if y == 0) - 1, 0)}
        if reg and ch == ')': ink = {(x + 1, y) for x, y in ink}
        if style == 'Italic' and ch in 'aeo': row = sorted(x for x, y in ink if y == {'a': 2, 'e': 4, 'o': 1}[ch]); ink -= {(row[{'a': 0, 'e': 1, 'o': -1}[ch]], {'a': 2, 'e': 4, 'o': 1}[ch])} # (win20-orig-vga16-italic-names.png)
        pen = TTGlyphPen(None)
        for x, y in sorted((x * U, y * U) for x, y in ink):
            pen.moveTo((x, y)); pen.lineTo((x, y + U)); pen.lineTo((x + U, y + U)); pen.lineTo((x + U, y)); pen.closePath()
        n = 'u%04X' % ord(ch); names.append(n); glyphs[n] = pen.glyph(); metrics[n] = (adv * U, 0); cmap[ord(ch)] = n
    glyphs['.notdef'] = TTGlyphPen(None).glyph(); metrics['.notdef'] = (6 * U, 0)
    fb = FontBuilder(PX * U, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ASC * U, descent=-DESC * U); fb.setupNameTable({'familyName': 'Win31 Arial 11', 'styleName': style})
    fb.setupOS2(sTypoAscender=ASC * U, sTypoDescender=-DESC * U, usWinAscent=ASC * U, usWinDescent=DESC * U); fb.setupPost()
    p = os.path.join(OUT, dst); fb.save(p); lsbfix(p); print(dst, os.path.getsize(p), 'bytes', len(names) - 1, 'letters')
