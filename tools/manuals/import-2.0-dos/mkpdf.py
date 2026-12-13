#!/usr/bin/env python3
"""mkpdf-dos.py: the MS-DOS 2.0 printed manual (New World Computing, 1992) as a PDF, from Jake's 300 dpi scans.
Usage: mkpdf-dos.py OUT.pdf   (HO_SOURCES = the private repo's checkout). Needs Pillow.
Every scan is turned a quarter (counter-clockwise); scans 05 to 33 are two pages each and are cut down the middle.
Order: front cover (02), the loose insert (00, 01), title page (04), credits and contents (05), pages 1-56 (06-33),
back cover (03). Body pages grey at 150 dpi, levelled to drop the show-through; covers colour at 120 dpi."""
import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S = os.environ.get('HO_SOURCES', '../nostalgia-ho-sources') + '/originals/dos-2.0-manual/scans-300dpi/HoDOS-%02d.jpg'
def load(n): return Image.open(S % n).rotate(90, expand=True)
def grey(im, dpi=150):
    im = im.convert('L'); w, h = im.size
    im = im.resize((w * dpi // 300, h * dpi // 300), Image.LANCZOS)
    return im.point(lambda v: 0 if v < 50 else 255 if v > 200 else int((v - 50) * 255 / 150))
def colour(im, dpi=120):
    im = im.convert('RGB'); w, h = im.size
    return im.resize((w * dpi // 300, h * dpi // 300), Image.LANCZOS)
def halves(im):
    w, h = im.size
    return im.crop((0, 0, w // 2, h)), im.crop((w // 2, 0, w, h))
pages = [colour(load(2)), grey(load(0)), grey(load(1)), grey(load(4))]
for n in range(5, 34):
    pages += [grey(p) for p in halves(load(n))]
pages.append(colour(load(3)))
pages[0].save(sys.argv[1], save_all=True, append_images=pages[1:], resolution=150, quality=62,
              title='Spaceward Ho! manual (MS-DOS / Windows, New World Computing, 1992)', author='New World Computing',
              subject='Provided by PC Games Vault (pcgamesvault.com) and scanned at 300 dpi by Jake Wilson.')
print(len(pages), 'pages')
