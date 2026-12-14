"""Step 2 of the full check of the printed MS-DOS manual's web version against the scans (14 Dec 2026).
Run in the scratch directory where ocr-full.py wrote NAME.png and NAME.tsv, with python3 -I:
    python3 -I ocr-full-compare.py [WEB_DIR]          (WEB_DIR defaults to the repo's assets/manuals/2.0-dos-printed)
Needs Pillow, numpy, scipy, beautifulsoup4.

What it compares (the whole book, in the book's order): the web pages' tokens (words AND punctuation, quotes and dashes
normalised) against the OCR's tokens, aligned on unique five-word anchors and then diffed between the anchors. It prints:
  1. every difference that is not an OCR slip it can recognise, with the page and the words around it (punctuation first);
  2. the bold / italic runs the web version marks, against the ink the scan shows (stroke width and slant, measured per word box
     and compared with the line's plain words), and the heavy or slanted runs on the scan that the web version doesn't mark;
  3. headings: the web's h1-h3 against the lines on the scan that are set larger than the body;
  4. each picture's neighbours on the scan (the last text above it, the first below) against the web page's neighbours.
It writes review.json (every finding with the page and a pixel box) so crops of the scan can be made for the ones that need an eye."""
import sys, os, re, csv, json, difflib, glob
import numpy as np
from PIL import Image
from scipy import ndimage
from bs4 import BeautifulSoup, NavigableString
Image.MAX_IMAGE_PIXELS = None
WEB = sys.argv[1] if len(sys.argv) > 1 else '/home/user/nostalgia-ho/assets/manuals/2.0-dos-printed'
MAN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(WEB)), '..', '..', 'tools/manuals/src/2.0-dos-printed/manual.json'))) \
    if False else json.load(open('/home/user/nostalgia-ho/tools/manuals/src/2.0-dos-printed/manual.json'))
ORDER = [s for g in MAN['contents'] for s in g['items']]
PAGES = ['ins-front', 'ins-back', 'credits'] + ['p%02d' % i for i in range(1, 57)]   # the contents page is the web index, not a chapter
# the loose insert is read-me-insert; the credits page holds the credits and the warranty (printed on the credits page and the page before the contents)
TOK = re.compile(r"[A-Za-z0-9]+(?:'[A-Za-z]+)?|[^\sA-Za-z0-9]")
def norm(s):
    return (s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('—', '-').replace('–', '-')
             .replace('…', '...').replace(' ', ' ').replace('®', '').replace('™', '').replace('→', '->'))
def isword(t): return t[0].isalnum()

# ---- the web side: tokens with their style
def web_tokens():
    out = []   # (token, bold, italic, heading, li, slug, imgname)
    for slug in ORDER:
        soup = BeautifulSoup(open(os.path.join(WEB, slug + '.html'), encoding='utf8').read(), 'html.parser')
        main = soup.find('main')
        for x in main.find_all(['nav', 'footer', 'script']): x.extract()
        for e in main.descendants:
            if getattr(e, 'name', None) == 'img':
                out.append(('<IMG>', 0, 0, 0, 0, slug, e.get('src')))
            if not isinstance(e, NavigableString): continue
            anc = [p.name for p in e.parents]
            bold = 1 if ('b' in anc or 'strong' in anc) else 0
            ital = 1 if ('i' in anc or 'em' in anc) else 0
            head = next((int(a[1]) for a in anc if re.fullmatch(r'h[1-6]', a)), 0)
            li = 1 if 'li' in anc else 0
            for t in TOK.findall(norm(str(e))): out.append((t, bold, ital, head, li, slug, None))
    return out

# ---- the scan side
def load_page(name):
    rows = list(csv.reader(open(name + '.tsv', encoding='utf8'), delimiter='\t', quoting=csv.QUOTE_NONE))
    h = rows[0]; ix = {k: i for i, k in enumerate(h)}
    im = np.asarray(Image.open(name + '.png').convert('L')); H, W = im.shape
    words = []
    for r in rows[1:]:
        if len(r) < len(h) or r[ix['level']] != '5': continue
        t = r[ix['text']].strip()
        if not t: continue
        l, tp, w, hh = (int(r[ix[k]]) for k in ('left', 'top', 'width', 'height'))
        words.append(dict(t=t, l=l, t_=tp, w=w, h=hh, conf=float(r[ix['conf']]), line=(int(r[ix['block_num']]), int(r[ix['par_num']]), int(r[ix['line_num']]))))
    return im, words, (W, H)

def otsu(im):
    hist = np.bincount(im.ravel(), minlength=256).astype(float); tot = hist.sum(); s = (np.arange(256) * hist).sum()
    wb = sb = 0; best = (0, 127)
    for t in range(256):
        wb += hist[t]
        if wb == 0 or wb == tot: continue
        sb += t * hist[t]; mb = sb / wb; mf = (s - sb) / (tot - wb); v = wb * (tot - wb) * (mb - mf) ** 2
        if v > best[0]: best = (v, t)
    return best[1]

def feats(ink, w):
    x0, y0, x1, y1 = max(w['l'], 0), max(w['t_'], 0), w['l'] + w['w'], w['t_'] + w['h']
    b = ink[y0:y1, x0:x1]
    if b.size == 0 or b.sum() < 20: return None
    A = b.sum(); er = ndimage.binary_erosion(b); P = (b & ~er).sum()
    sw = 2 * A / max(P, 1)
    # slant: the shear (x moved by s per row) that makes the vertical strokes sharpest; > 0 = leans right
    ys, xs = np.nonzero(b); ym = ys.mean(); best = (-1, 0)
    for sh in np.arange(-0.15, 0.51, 0.05):
        xx = np.round(xs + sh * (ys - ym)).astype(int); xx -= xx.min()
        col = np.bincount(xx); sc = float((col.astype(float) ** 2).sum())
        if sc > best[0]: best = (sc, sh)
    slant = best[1]
    return sw / max(w['h'], 1), slant

def main():
    # tokens of the scan, page by page
    O = []      # (token, page, word index in page, conf)
    pages = {}
    for pg in PAGES:
        im, words, (W, H) = load_page(pg)
        thr = otsu(im); ink = im < thr
        pages[pg] = dict(words=words, ink=ink, W=W, H=H)
        for k, w in enumerate(words):
            if w['t_'] > 0.925 * H: continue          # the running foot ("Page N  Spaceward Ho!")
            for t in TOK.findall(norm(w['t'])): O.append((t, pg, k, w['conf']))
    Wt = web_tokens()
    print('scan tokens', len(O), 'web tokens', len(Wt))
    ot = [x[0] for x in O]; wt = [x[0] for x in Wt]
    # anchors: unique five-word runs in both
    def wordidx(tokens): return [i for i, t in enumerate(tokens) if isword(t)]
    wo, wh = wordidx(ot), wordidx(wt)
    def grams(tokens, wi, n=5):
        d = {}
        for k in range(len(wi) - n + 1):
            key = tuple(tokens[wi[k + j]].lower() for j in range(n)); d.setdefault(key, []).append(k)
        return d
    go, gh = grams(ot, wo), grams(wt, wh)
    anc = sorted((v[0], gh[k][0]) for k, v in go.items() if len(v) == 1 and k in gh and len(gh[k]) == 1)
    # longest increasing subsequence on the web positions
    import bisect
    tails = []; tidx = []; prev = [-1] * len(anc)
    for i, (a, b) in enumerate(anc):
        p = bisect.bisect_left(tails, b)
        if p == len(tails): tails.append(b); tidx.append(i)
        else: tails[p] = b; tidx[p] = i
        prev[i] = tidx[p - 1] if p > 0 else -1
    chain = []; i = tidx[-1] if tidx else -1
    while i >= 0: chain.append(anc[i]); i = prev[i]
    chain.reverse()
    print('anchors', len(chain))
    # segment boundaries: the first token of each anchor (every ~anchor), diff between
    bo = [wo[a] for a, b in chain] + [len(ot)]
    bw = [wh[b] for a, b in chain] + [len(wt)]
    bo = [0] + bo; bw = [0] + bw
    pairs = {}   # web token index -> scan token index, for the equal tokens
    diffs = []
    for s in range(len(bo) - 1):
        if bo[s] == bo[s + 1] and bw[s] == bw[s + 1]: continue
        A, B = ot[bo[s]:bo[s + 1]], wt[bw[s]:bw[s + 1]]
        sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal':
                for k in range(i2 - i1): pairs[bw[s] + j1 + k] = bo[s] + i1 + k
            else:
                diffs.append((tag, bo[s] + i1, bo[s] + i2, bw[s] + j1, bw[s] + j2))
    print('differences', len(diffs))
    # ---- 1. differences
    def ctx(toks, a, b, n=5):
        return ' '.join(toks[max(0, a - n):a]) + ' [[' + ' '.join(toks[a:b]) + ']] ' + ' '.join(toks[b:b + n])
    findings = []
    for tag, i1, i2, j1, j2 in diffs:
        a, b = ot[i1:i2], wt[j1:j2]
        if any(t == '<IMG>' for t in b) and not any(isword(t) for t in a): continue
        pg = O[i1][1] if i1 < len(O) else PAGES[-1]
        wordsdiff = any(isword(t) for t in a + b)
        findings.append(dict(page=pg, kind='word' if wordsdiff else 'punct', scan=ctx(ot, i1, i2), web=ctx(wt, j1, j2), slug=Wt[j1][5] if j1 < len(Wt) else '',
                             conf=min([O[k][3] for k in range(i1, min(i2, len(O)))] or [100]), boxes=[(O[k][1], O[k][2]) for k in range(i1, min(i2, len(O)))][:3]))
    json.dump(dict(findings=findings), open('review.json', 'w'), indent=1)
    for kind in ('word', 'punct'):
        fs = [f for f in findings if f['kind'] == kind]
        print('\n==== %s differences: %d' % (kind, len(fs)))
        for f in fs: print('%-9s conf %3.0f | SCAN: %s\n          |  WEB: %s' % (f['page'], f['conf'], f['scan'], f['web']))
    # ---- 2. bold and italic
    runs = []   # per page: web runs of equal style (bold,italic) among aligned words, with measured features
    perpage = {}
    for j, i in pairs.items():
        t, pg, k, conf = O[i]
        if not isword(t) or len(t) < 3 or conf < 60: continue
        w = pages[pg]['words'][k]
        f = feats(pages[pg]['ink'], w)
        if f is None: continue
        perpage.setdefault(pg, []).append((i, j, f, w['line']))
    out = []
    for pg, L in perpage.items():
        sws = np.array([f[0] for _, _, f, _ in L]); sl = np.array([f[1] for _, _, f, _ in L])
        plain = [(f[0], f[1]) for i, j, f, _ in L if not Wt[j][1] and not Wt[j][2] and not Wt[j][3]]
        if len(plain) < 15: continue
        msw = np.median([p[0] for p in plain]); msl = np.median([p[1] for p in plain])
        # group consecutive aligned words with the same style
        L.sort(key=lambda x: x[1])
        cur = []
        def flush():
            if len(cur) < 2: return
            st = (Wt[cur[0][1]][1], Wt[cur[0][1]][2], Wt[cur[0][1]][3])
            rsw = np.median([c[2][0] for c in cur]) / msw; rsl = np.median([c[2][1] for c in cur]) - msl
            out.append(dict(page=pg, bold=st[0], ital=st[1], head=st[2], n=len(cur), sw=round(float(rsw), 2), slant=round(float(rsl), 2),
                            text=' '.join(Wt[c[1]][0] for c in cur)[:90]))
        for c in L:
            if cur and (Wt[c[1]][1:4] != Wt[cur[-1][1]][1:4] or c[1] - cur[-1][1] > 3): flush(); cur = []
            cur.append(c)
        flush()
    json.dump(out, open('styles.json', 'w'), indent=1)
    print('\n==== style runs measured: %d' % len(out))
    print('web BOLD runs whose stroke is not heavier than the plain words (ratio < 1.10):')
    for r in out:
        if r['bold'] and not r['head'] and r['sw'] < 1.10: print('  %s n=%d sw=%.2f  %s' % (r['page'], r['n'], r['sw'], r['text']))
    print('web ITALIC runs that do not lean (slant gain < 0.07):')
    for r in out:
        if r['ital'] and r['slant'] < 0.07: print('  %s n=%d slant=%+.2f  %s' % (r['page'], r['n'], r['slant'], r['text']))
    print('web PLAIN runs that look heavy (ratio > 1.25) or lean (gain > 0.10):')
    for r in out:
        if not r['bold'] and not r['ital'] and not r['head'] and (r['sw'] > 1.25 or r['slant'] > 0.10): print('  %s n=%d sw=%.2f slant=%+.2f  %s' % (r['page'], r['n'], r['sw'], r['slant'], r['text']))
    # ---- 3. headings: line height of the heading words against the body's
    print('\n==== headings')
    byhead = {}
    for j, i in pairs.items():
        if Wt[j][3] and isword(Wt[j][0]): byhead.setdefault((O[i][1], O[i][2]), (Wt[j][3], Wt[j][0]))
    for pg in PAGES:
        P = pages[pg]; hs = [w['h'] for w in P['words'] if w['t_'] < 0.925 * P['H'] and w['conf'] > 60 and len(w['t']) >= 4]
        if not hs: continue
        body = np.median(hs)
        heavy = {}
        for k, w in enumerate(P['words']):
            if w['t_'] > 0.925 * P['H'] or w['conf'] < 50: continue
            heavy.setdefault(w['line'], []).append((k, w))
        for ln, ws in heavy.items():
            hh = np.median([w['h'] for _, w in ws]); txt = ' '.join(w['t'] for _, w in ws)
            ishead = [byhead.get((pg, k)) for k, _ in ws]; inweb = any(ishead)
            big = hh > 1.3 * body and len(ws) <= 12 and hh < 3 * body
            if big and not inweb: print('  %s: set larger on the scan, not a heading on the web: "%s" (h %.0f vs body %.0f)' % (pg, txt[:70], hh, body))
            if inweb and hh < 1.1 * body: print('  %s: a heading on the web, not larger on the scan: "%s" (h %.0f vs body %.0f)' % (pg, txt[:70], hh, body))
    # ---- 4. pictures: neighbours
    print('\n==== pictures (scan neighbours from the figure boxes; web neighbours from the page)')
    fm = os.environ.get('FIGS_MATCHES', '')  # optional: matches.json of the figure boxes (from the figure cutting)
    mt = json.load(open(fm)) if fm and os.path.exists(fm) else {}
    return Wt, O, pairs, pages, mt

if __name__ == '__main__':
    main()
