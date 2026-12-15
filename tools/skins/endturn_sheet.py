#!/usr/bin/env python3
"""A comparison sheet of every End Turn button picture that has words drawn in, each version's English original beside its
French, German, Turkish and Spanish (for a second reader to check the lettering and the words). Version 1.0.0 (15 Dec 2026).
    python3 -I tools/skins/endturn_sheet.py <out.png> [scale]        (from the repository root)
A row is a version's skin; a cell is that picture at <scale> (default 6), with where it came from under it:
  original = the originals' own picture (the German DOS 2.0's, 1.2F's "Fin Tour", the Amiga 2.0 German disk's, the French 3.0.1's);
  drawn    = drawn on 14-15 Dec 2026 in the skin's own lettering (tools/skins/endturn_langs.py, amiga_endturn.py).
The Windows 4.0.5, Mac 4.0.5 and 5.0.5 buttons have no words (a clock face with a window for the year), the Palm, iOS and Android's
are text, so they are not here."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
SK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'skins')
LANGS = ['en', 'de', 'fr', 'tr', 'es']
# (row label, skin dir, {lang: (sprite file, 'original'|'drawn'|'English')})
def mac(d, f='p5500', fr=('p5500-fr', 'original')):
    return (d, {'en': (f, 'original'), 'de': (f + '-de', 'drawn'), 'fr': fr, 'tr': (f + '-tr', 'drawn'), 'es': (f + '-es', 'drawn')})
ROWS = [
 ('DOS 2.0 (and the Windows look)', 'dos', {'en': ('d5000', 'original'), 'de': ('d5000-de', 'original'), 'fr': ('d5000-fr', 'drawn'), 'tr': ('d5000-tr', 'drawn'), 'es': ('d5000-es', 'drawn')}),
 ('Amiga 2.0 / 2.1', 'amiga', {'en': ('endturn', 'original'), 'de': ('d5000', 'original'), 'fr': ('endturn-fr', 'drawn'), 'tr': ('endturn-tr', 'drawn'), 'es': ('endturn-es', 'drawn')}),
 ('Mac 1.2 and the 1.0.1 patch (new)', 'mac12', {'en': ('endturn', 'original'), 'de': ('endturn-de', 'drawn'), 'fr': ('endturn-fr', 'drawn'), 'tr': ('endturn-tr', 'drawn'), 'es': ('endturn-es', 'drawn')}),
 ('Mac 2.0.1, black and white',) + mac('mac2', fr=('p5500-fr', 'drawn')),
 ('Mac 2.0.1, colour',) + mac('mac2c', fr=('p5500-fr', 'drawn')),
 ('Mac 3.0.1, black and white',) + mac('mac3', fr=('p5500-fr-clean', 'drawn')),
 ('Mac 3.0.1, colour (French: the patch)',) + mac('mac3c', fr=('p5500-fr-patch', 'drawn')),
]
def main():
    out = sys.argv[1]; S = int(sys.argv[2]) if len(sys.argv) > 2 else 6
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
    except Exception: F = FB = ImageFont.load_default()
    cw, ch, lab, pad, head = 60 * S, 38 * S, 330, 14, 40
    W = lab + len(LANGS) * (cw + pad) + pad; H = head + len(ROWS) * (ch + 34 + pad)
    im = Image.new('RGB', (W, H), (214, 214, 214)); d = ImageDraw.Draw(im)
    names = {'en': 'English (original)', 'de': 'Deutsch', 'fr': 'Français', 'tr': 'Türkçe', 'es': 'Español'}
    for c, l in enumerate(LANGS): d.text((lab + c * (cw + pad) + pad, 10), names[l], font=FB, fill=(0, 0, 0))
    for r, (name, skin, cells) in enumerate(ROWS):
        y = head + r * (ch + 34 + pad)
        d.text((8, y + ch // 2 - 10), name, font=F, fill=(0, 0, 0))
        for c, l in enumerate(LANGS):
            f, kind = cells[l]; x = lab + c * (cw + pad) + pad
            p = Image.open(os.path.join(SK, skin, 'sprites', f + '.png')).convert('RGBA')
            big = p.resize((p.width * S, p.height * S), Image.NEAREST)
            d.rectangle([x - 2, y - 2, x + cw + 1, y + ch + 1], fill=(255, 255, 255))
            im.paste(big, (x + (cw - big.width) // 2, y + (ch - big.height) // 2), big)
            d.text((x, y + ch + 6), kind + '  (' + f + ')', font=F, fill=(0, 90, 0) if kind == 'original' else (140, 40, 0))
    im.save(out); print('wrote', out, im.size)
main()
