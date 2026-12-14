"""Step 1 of the full check of the printed MS-DOS manual's web version against the scans (14 Dec 2026).
Run in an empty scratch directory with python3 -I:   python3 -I ocr-full.py
For each of the 60 page images (the insert's two sides, the credits, the contents and pages 1-56; as ocr.py) it writes NAME.png
(grey, 300 dpi) and NAME.tsv (tesseract's word boxes and confidences), four at a time. HO_SOURCES is not used: edit S."""
import os, subprocess
from multiprocessing import Pool
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S = '/home/user/nostalgia-ho-sources/originals/dos-2.0-manual/scans-300dpi/HoDOS-%02d.jpg'
jobs = [('ins-front', 0, None), ('ins-back', 1, None), ('credits', 5, 0), ('contents', 5, 1)]
for n in range(6, 34): jobs += [('p%02d' % (2 * n - 11), n, 0), ('p%02d' % (2 * n - 10), n, 1)]
def go(j):
    name, n, half = j
    if not os.path.exists(name + '.png'):
        im = Image.open(S % n).rotate(90, expand=True).convert('L'); w, h = im.size
        if half is not None: im = im.crop((0, 0, w // 2, h)) if half == 0 else im.crop((w // 2, 0, w, h))
        im.save(name + '.png')
    if not os.path.exists(name + '.tsv'):
        subprocess.run(['tesseract', name + '.png', name, '--psm', '1', '-l', 'eng', 'tsv'], capture_output=True)
    return name
if __name__ == '__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(go, jobs): print(r, flush=True)
