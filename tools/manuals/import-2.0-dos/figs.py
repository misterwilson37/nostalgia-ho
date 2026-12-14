#!/usr/bin/env python3
"""figs.py GEMINI_IMAGES_DIR OUT_DIR   (HO_SOURCES = the private repo's checkout). Needs Pillow, numpy, scipy.
Gemini's web version of the printed manual has its figures as crops of its own 120 ppi page images. For each, this finds the same
picture on the 300 dpi page scan (normalised cross-correlation on the page shrunk to about 96 ppi, scale searched from 0.30 to 0.34,
on the page its caption names and the pages either side) and cuts that box from the 300 dpi scan, so the figure is at the scan's true size. A figure that doesn't match
well (score below 0.70) is reported and left out; the caller then decides. Writes OUT_DIR/<name>.png and matches.json."""
import sys, os, re, json
import numpy as np
from PIL import Image
from scipy.signal import fftconvolve
Image.MAX_IMAGE_PIXELS = None
S = os.environ.get('HO_SOURCES', '../nostalgia-ho-sources') + '/originals/dos-2.0-manual/scans-300dpi/HoDOS-%02d.jpg'
G, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
KS = [0.30 + 0.004 * i for i in range(11)]
def page(n):   # printed page n (1-56) at 300 dpi
    sp = (n + 11) // 2; im = Image.open(S % sp).rotate(90, expand=True); w, h = im.size
    return im.crop((0, 0, w // 2, h)) if n % 2 else im.crop((w // 2, 0, w, h))
def ncc(img, tpl):
    img = img.astype(np.float64); tpl = tpl.astype(np.float64); n = tpl.size
    t = tpl - tpl.mean(); tn = np.sqrt((t * t).sum())
    if tn == 0: return 0, (0, 0)
    ones = np.ones_like(tpl)
    s1 = fftconvolve(img, ones[::-1, ::-1], 'valid'); s2 = fftconvolve(img * img, ones[::-1, ::-1], 'valid')
    num = fftconvolve(img, t[::-1, ::-1], 'valid')
    den = np.sqrt(np.maximum(s2 - s1 * s1 / n, 1e-9)) * tn
    r = num / den; i = np.unravel_index(np.argmax(r), r.shape); return float(r[i]), i
figs = {  # file: printed page (from Gemini's captions)
 'ui-main-window': 10, 'icon-home-planet-p11': 11, 'icon-unexplored-planet-p11': 11, 'ui-reports-window': 12,
 'ui-budget-planet': 13, 'ui-budget-fleet': 13, 'ui-budget-global': 13, 'ui-budget-bars': 14, 'ui-tech-spending-window': 17,
 'ui-ship-design-dialog': 23, 'planet-colonized-profitable': 32, 'planet-colonized-potentially-profitable': 33,
 'planet-colonized-inhospitable': 33, 'planet-strip-mined-inhospitable': 34, 'planet-unexplored': 34, 'planet-soon-to-be-explored': 34,
 'planet-explored-habitable': 35, 'planet-explored-inhospitable': 35, 'planet-enemy-triptych': 35, 'planet-enemy-1': 35,
 'planet-enemy-2': 35, 'planet-enemy-3': 35, 'planet-almost-explored': 36, 'planet-satellites': 36, 'planet-fleets': 37}
res = {}
cache = {}
for name, pg in figs.items():
    p = os.path.join(G, name + '.png')
    if not os.path.exists(p): continue
    tpl = np.asarray(Image.open(p).convert('L'))
    best = (-1, None, None, None)
    h, w = tpl.shape
    for q in (pg, pg - 1, pg + 1):
        if not 1 <= q <= 56: continue
        if q not in cache: cache[q] = page(q).convert('L')
        im = cache[q]
        for K in KS:
            pi = np.asarray(im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS))
            sc, (y, x) = ncc(pi, tpl)
            if sc > best[0]: best = (sc, q, (x, y), K)
    sc, q, (x, y), K = best
    box = tuple(round(v / K) for v in (x, y, x + w, y + h))
    ok = sc >= 0.70
    res[name] = {'score': round(sc, 3), 'page': q, 'scale': round(K, 3), 'box': box, 'ok': ok}
    if ok:
        if name.startswith('ui-'): box = (box[0] - 8, box[1] - 8, box[2] + 8, box[3] + 8)   # the screen shots: Gemini's boxes clip their borders; the levelling takes out the show-through
        im = page(q).crop(box).convert('L')
        im = im.point(lambda v: 0 if v < 50 else 255 if v > 200 else int((v - 50) * 255 / 150))   # levelled like the PDF's pages
        im.save(os.path.join(OUT, name + '.png'))
    print('%-42s p.%-2s score %.3f %s' % (name, q, sc, 'ok' if ok else 'NOT MATCHED'))
json.dump(res, open(os.path.join(OUT, 'matches.json'), 'w'), indent=1)
