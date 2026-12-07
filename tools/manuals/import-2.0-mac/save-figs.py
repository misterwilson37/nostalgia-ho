"""Cut the figures (figboxes.json: scan file and box at 300 dpi) from the Mac 2.0 manual scans into tools/manuals/src/2.0-mac/img/:
levelled 50/190 like the scans' OCR, halved (manual.json imgscale 1.25), plus the cover (Ho2-00) as cover.jpg."""
import json, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S = os.environ.get('HO_SOURCES', '../nostalgia-ho-sources') + '/originals/mac-2.0-manual/scans-300dpi/Ho2-%s.jpg'
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', '2.0-mac', 'img') + '/'
here = os.path.dirname(os.path.abspath(__file__))
cache = {}
for n, (f, b) in json.load(open(os.path.join(here, 'figboxes.json'))).items():
    if f not in cache: cache[f] = Image.open(S % f).convert('L')
    im = cache[f].crop(tuple(b)).point(lambda v: 0 if v < 50 else 255 if v > 190 else int((v - 50) * 255 / 140))
    im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(D + n, optimize=True)
c = Image.open(S % '00').convert('RGB'); c.thumbnail((1000, 1400))
c.crop((0, 0, c.width - 10, c.height - 70)).save(D + 'cover.jpg', quality=85, optimize=True)
