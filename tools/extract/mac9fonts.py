#!/usr/bin/env python3
"""Mac OS 9.0.4's own Geneva 9 and 10, as web fonts, for 5.0.5's skin: the bitmaps the running 5.0.5 draws its words with
(SheepShaver, 24 Dec 2026). They are the Fonts folder's Geneva suitcase: FOND 3, 9 plain NFNT 15197, 9 italic 2032, 10 plain NFNT 7227. Not
System 7.5's Geneva 9 (macfonts.py): the l, g, y, the comma and others are drawn differently. Bold is QuickDraw's, as there: the plain
glyph twice, a pixel apart, the advance one wider.

The suitcase is looked for in the raw disk image by its resource map (an HFS disk; the file in one piece, as it is on this one).
A technology's level over its report's picture is Geneva 16 bold: no bitmap of that size, so the outline (sfnt 26175), by its own instructions
(FreeType's interpreter 35, which keeps them all), smoothed, QuickDraw's bold, black and then red (221, 8, 6) a pixel up and left. The ten
figures are written as assets/skins/mac5/lev16.png, 14 x 20 each, the pen 1 from the left; within 5 of 255 on average of the running
program's 4 and 10 of its 6.

Writes assets/skins/mac5/fonts/os9-geneva9.ttf, os9-geneva9bold.ttf, os9-geneva9italic.ttf, os9-geneva10.ttf and os9-geneva10bold.ttf (each native at 12px CSS, one font
pixel a pixel).

    python3 -I tools/extract/mac9fonts.py <disk image with Mac OS 9>      (needs fonttools, macresources, Pillow)"""
import io, os, re, struct, sys
os.environ['FREETYPE_PROPERTIES'] = 'truetype:interpreter-version=35'
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]
from fontlsb import fix as lsbfix
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import macresources
src = open(os.path.join(HERE, 'macfonts.py')).read(); ns = {'struct': struct}
exec(src[src.index('def parse(b)'):src.index('ROOT = ')], ns); parse = ns['parse']  # (the FONT / NFNT reader only)
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'assets', 'skins', 'mac5', 'fonts'); U = 100
def suitcase(path):
    d = open(path, 'rb').read()
    for m in re.finditer(rb'\x00\x00\x01\x00', d):
        o = m.start()
        if o % 512: continue
        do, mo, dl, ml = struct.unpack('>IIII', d[o:o + 16])
        if mo != do + dl or not 30 <= ml <= 200000 or mo > 20000000 or b'\x06Geneva' not in d[o + mo:o + mo + ml]: continue
        try: rs = {(r.type, r.id): bytes(r) for r in macresources.parse_file(d[o:o + mo + ml])}
        except Exception: continue
        if (b'NFNT', 15197) in rs and (b'NFNT', 7227) in rs: return rs
    raise SystemExit('no Geneva suitcase with NFNT 15197 and 7227 in ' + path)
def main():
    rs = suitcase(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
    for fn, fam, rid, bold in (('os9-geneva9.ttf', 'OS9 Geneva 9', 15197, 0), ('os9-geneva9bold.ttf', 'OS9 Geneva 9 Bold', 15197, 1), ('os9-geneva9italic.ttf', 'OS9 Geneva 9 Italic', 2032, 0), ('os9-geneva10.ttf', 'OS9 Geneva 10', 7227, 0), ('os9-geneva10bold.ttf', 'OS9 Geneva 10 Bold', 7227, 1)):
        asc, h, g = parse(rs[(b'NFNT', rid)]); names = ['.notdef']; cmap, glyphs, metrics = {}, {}, {}
        for c in sorted(g):
            if c < 32 or c == 127: continue
            px, off, adv = g[c]; pen = TTGlyphPen(None); u = ord(bytes([c]).decode('mac_roman')); nm = 'u%04X' % u
            if nm in glyphs: continue
            for (x, y) in sorted(px, key=lambda p: (p[1], p[0])):
                for w in range(bold + 1):
                    x0 = (x + off + w) * U; y0 = (asc - 1 - y) * U
                    pen.moveTo((x0, y0)); pen.lineTo((x0, y0 + U)); pen.lineTo((x0 + U, y0 + U)); pen.lineTo((x0 + U, y0)); pen.closePath()
            names.append(nm); glyphs[nm] = pen.glyph(); metrics[nm] = ((adv + bold) * U, min([(x + off) * U for x, y in px], default=0)); cmap[u] = nm
        glyphs['.notdef'] = TTGlyphPen(None).glyph(); metrics['.notdef'] = (6 * U, 0)
        fb = FontBuilder(1200, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
        fb.setupHorizontalHeader(ascent=asc * U, descent=-(h - asc) * U); fb.setupNameTable({'familyName': fam, 'styleName': 'Regular'})
        fb.setupOS2(sTypoAscender=asc * U, sTypoDescender=-(h - asc) * U, usWinAscent=asc * U, usWinDescent=(h - asc) * U); fb.setupPost()
        p = os.path.join(OUT, fn); fb.save(p); lsbfix(p); print(fn, os.path.getsize(p), 'ascent', asc, 'height', h, 'glyphs', len(names))
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(io.BytesIO(rs[(b'sfnt', 26175)]), 16); W, H = 14, 20; out = Image.new('RGBA', (W * 10, H))
    for n in range(10):
        a = Image.new('L', (W, H)); ImageDraw.Draw(a).text((1, 3), str(n), font=f, fill=255); g = lambda x, y: a.getpixel((x, y)) if x >= 0 and y >= 0 else 0
        m = lambda x, y: min(255, g(x, y) + g(x - 1, y)) if x >= 0 and y >= 0 else 0
        for y in range(H):
            for x in range(W):
                r, k = m(x, y) / 255, m(x - 1, y - 1) / 255; al = r + k * (1 - r)
                if al: out.putpixel((n * W + x, y), tuple(round(c * r / al) for c in (221, 8, 6)) + (round(al * 255),))
    p = os.path.join(os.path.dirname(OUT), 'lev16.png'); out.save(p, optimize=True); print('lev16.png', os.path.getsize(p), 'advances', [f.getlength(str(n)) + 1 for n in range(10)])
if __name__ == '__main__': main()
