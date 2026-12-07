"""Assemble the Mac 2.0 manual's content.txt draft from the tesseract TSVs (ocr2/Ho2-NN.tsv)."""
import csv, json, re, sys
from collections import defaultdict

FILES = ['%02d' % i for i in range(4, 52) if i not in (38, 39)] + ['82'] + ['%02d' % i for i in range(52, 81)]
def page_of(f):
    n = int(f)
    if f == '82': return 47
    if n <= 37: return n - 3
    if n <= 51: return n - 5
    return n - 4

TOC = [("Ultra-Quick Ho! Instructions", 1), ("A Quick Summary", 2), ("More Detailed Information", 4), ("The Economy", 13),
       ("Ships", 15), ("Exploring Planets: Temperature & Gravity", 20), ("Advancing Technology", 30), ("Sending Messages", 35),
       ("Reviewing Battles", 36), ("Comparing Players", 38), ("Multiple Players", 39), ("Custom Galaxies", 41),
       ("The Computer Players", 43), ("Fix Spending", 44), ("The Prefs File", 45), ("The Options Menu", 46), ("Shortcuts", 50),
       ("System 7.0", 52), ("The Story of Delta Tao", 53), ("About Delta Tao", 57), ("About the Packaging", 59),
       ("About This Manual", 60), ("About Spaceward Ho!", 61), ("Organize a Ho! Down", 63), ("Future Directions", 64),
       ("About the Space Program", 65), ("Common Problems", 66), ("Changes From Version 1", 69), ("Recommended Reading", 71),
       ("Delta Tao's Favorite Games", 72), ("Glossary", 73), ("The Fine Print", 75), ("Technical Support", 76)]
START = {p: t for t, p in TOC}
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower().replace("'", '')).strip('-')

FIG = json.load(open('figboxes.json'))
FIGS = defaultdict(list)
for name, (k, b) in FIG.items(): FIGS[k].append((name, b))
ALT = json.load(open('figalt.json'))

def lines_of(f):
    L = defaultdict(list)
    for r in csv.DictReader(open('ocr2/Ho2-%s.tsv' % f), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r['level'] != '5' or not r['text'].strip(): continue
        x, y, w, h = int(r['left']), int(r['top']), int(r['width']), int(r['height'])
        cx, cy = x + w / 2, y + h / 2
        if any(b[0] - 20 <= cx <= b[2] + 20 and b[1] - 20 <= cy <= b[3] + 20 for _, b in FIGS[f]): continue
        L[(r['block_num'], r['par_num'], r['line_num'])].append(dict(x=x, y=y, w=w, h=h, t=r['text']))
    out = []
    for ws in L.values():
        hs = sorted(w['h'] for w in ws); h = hs[len(hs) // 2]
        t = ' '.join(w['t'] for w in ws).strip()
        y = min(w['y'] for w in ws); x = min(w['x'] for w in ws); x1 = max(w['x'] + w['w'] for w in ws)
        if re.fullmatch(r'(Page\s*\S+\s*)?(\|?\s*Spaceward\s*Ho!?\s*2\.0\s*)?(Page\s*\S+)?', t.replace('|', ' ').strip()) and y > 2700: continue
        if y > 2850 and len(t) < 40: continue
        out.append(dict(x=x, x1=x1, y=y, h=h, t=t))
    out.sort(key=lambda l: l['y'])
    # figures as pseudo-lines, at their top
    for name, b in FIGS[f]: out.append(dict(x=b[0], x1=b[2], y=b[1], h=0, t='!fig ' + name, fig=True))
    out.sort(key=lambda l: l['y'])
    return out

def dehyphen(a, b):
    if a.endswith('-') and b[:1].islower() and not a.endswith('--'): return a[:-1] + b
    return a + ' ' + b

blocks = []  # (page, kind, text)
for f in FILES:
    p = page_of(f)
    L = lines_of(f)
    if p in START:
        blocks.append((p, 'chapter', START[p]))
        # drop the title's own lines (the first lines up to the title's height)
        while L and not L[0].get('fig') and L[0]['h'] >= 120: L.pop(0)
    para = None; prev = None
    for l in L:
        if l.get('fig'):
            if para: blocks.append((p, 'para', para)); para = None
            blocks.append((p, 'fig', l['t'][5:])); prev = None; continue
        t = l['t']
        if l['h'] >= 125:
            if para: blocks.append((p, 'para', para)); para = None
            blocks.append((p, 'h2', t)); prev = l; continue
        gap = l['y'] - prev['y'] if prev else 999
        if para is not None and gap < 160 and prev and prev['h'] < 125:
            para = dehyphen(para, t)
        else:
            if para: blocks.append((p, 'para', para))
            para = t
        prev = l
    if para: blocks.append((p, 'para', para + '\u0000'))  # page end marker

# join paragraphs across pages
out = []
for b in blocks:
    p, k, t = b
    if out and out[-1][1] == 'para' and out[-1][2].endswith('\u0000'):
        last = out[-1][2][:-1]
        if k == 'para' and not re.search(r'[.!?:"”)]$', last) and (t[:1].islower() or last.endswith('-')):
            out[-1] = (out[-1][0], 'para', dehyphen(last, t)); continue
        out[-1] = (out[-1][0], 'para', last)
    out.append(b)
if out and out[-1][2].endswith('\u0000'): out[-1] = (out[-1][0], out[-1][1], out[-1][2][:-1])

res = []
for p, k, t in out:
    t = t.replace('\u0000', '')
    if k == 'chapter': res.append('=== %s | %s\n\n<!-- p. %d -->' % (slug(t), t, p))
    elif k == 'h2': res.append('## ' + t)
    elif k == 'fig': res.append('!fig %s | %s | center' % (t, ALT.get(t, '')))
    else:
        # an italic subhead: a short title-like line on its own
        if len(t) < 70 and not re.search(r'[.!?,]$', t) and re.match(r'^[A-Z“"]', t) and t.count(' ') < 10:
            res.append('### ' + t)
        else: res.append(t)
open(sys.argv[1], 'w').write('\n\n'.join(res) + '\n')
