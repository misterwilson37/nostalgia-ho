#!/usr/bin/env python3
"""convert.py GEMINI_HTML FIGS_DIR OUT_SRC_DIR   Needs bs4 and Pillow.
Turns Gemini's web version of the printed MS-DOS 2.0 manual (private repo, originals/dos-2.0-manual/scans-300dpi/, the .zip's index.html)
into tools/manuals/src/2.0-dos-printed/ (content.txt, manual.json, img/). Leaves out what Gemini added and the book doesn't have:
the "Archival Placement Note" / "Errata Notice" banners, section labels, page tags, figure descriptions (they become alt text), the
contents table (the build makes its own), the covers. The figures come from FIGS_DIR (figs.py: cut from the 300 dpi scans)."""
import sys, os, re, json, shutil
from bs4 import BeautifulSoup, NavigableString, Tag
SRC, FIGS, OUT = sys.argv[1:4]
soup = BeautifulSoup(open(SRC, encoding='utf-8').read(), 'html.parser')

def slug(t): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', t.lower())).strip('-')
def clean(t): return re.sub(r'\s+', ' ', t).strip()
def inline(node, raw=False):
    out = []
    for c in node.children:
        if isinstance(c, NavigableString): out.append(str(c))
        elif c.name == 'br': out.append('<br>' if raw else ' ')
        elif 'pg-tag' in (c.get('class') or []): pass
        elif c.name == 'strong': out.append(('<b>%s</b>' if raw else '**%s**') % inline(c, raw).strip())
        elif c.name in ('em', 'i'): out.append(('<i>%s</i>' if raw else '*%s*') % inline(c, raw).strip())
        else: out.append(inline(c, raw))
    s = ''.join(out)
    if raw: s = s.replace('&', '&amp;').replace('<br>', '\0').replace('<b>', '\1').replace('</b>', '\2').replace('<i>', '\3').replace('</i>', '\4').replace('<', '&lt;').replace('\0', '<br>').replace('\1', '<b>').replace('\2', '</b>').replace('\3', '<i>').replace('\4', '</i>')
    return clean(s) if not raw else re.sub(r'[ \t\n]+', ' ', s).strip()
def title_of(h): return clean(''.join(inline(h)))
def page_of(h):
    t = h.find(class_='pg-tag'); m = re.search(r'(\d+)', t.get_text()) if t else None
    return int(m.group(1)) if m else None
def pagetxt(t): return re.sub(r'\s*\(Page \d+\)\s*$', '', t).strip()

SLUGS = {'READ ME Before Installing the Game (loose insert)': 'read-me-insert'}
chapters = []   # {'slug','title','blocks','page','group'}
cur = None; group = None
def start(title, page, grp):
    global cur
    cur = {'slug': SLUGS.get(title, slug(title)), 'title': title, 'blocks': [], 'page': page, 'group': grp}; chapters.append(cur)
def add(b): cur['blocks'].append(b)
GROUPS = {'Playing the Game': 'Playing the game', 'Other Stuff': 'Other stuff'}
figs_used = []
def fig(img, cap, cls='center'):
    name = os.path.splitext(os.path.basename(img['src']))[0]
    if not os.path.exists(os.path.join(FIGS, name + '.png')): raise SystemExit('no figure ' + name)
    figs_used.append(name)
    add('!fig %s.png | %s | %s' % (name, clean(img.get('alt', '')).replace('|', '/'), cls))
def listing(ul, depth=0):
    items, nested = [], False
    for li in ul.find_all('li', recursive=False):
        sub = li.find(['ul', 'ol'], recursive=False)
        t = inline(li if not sub else BeautifulSoup(''.join(str(x) for x in li.children if x is not sub), 'html.parser'))
        items.append((t, sub))
        nested = nested or bool(sub)
    return items, nested
def do_list(el):
    items, nested = listing(el)
    letters = el.name == 'ol'
    if not nested and not letters:
        add('\n'.join('- ' + t for t, _ in items)); return
    def raw(el, letters):
        s = ['<%s%s>' % (el.name, ' type="A"' if letters else '')]
        for li in el.find_all('li', recursive=False):
            sub = li.find(['ul', 'ol'], recursive=False)
            t = inline(BeautifulSoup(''.join(str(x) for x in li.children if x is not sub), 'html.parser'), raw=True)
            s.append('<li>%s%s</li>' % (t, raw(sub, False) if sub else ''))
        s.append('</%s>' % el.name); return ''.join(s)
    add('!raw ' + raw(el, el.name == 'ol'))

SKIP_SEC = {'front-cover', 'title-page', 'contents', 'back-cover'}
for sec in soup.select('section.manual-section'):
    if sec.get('id') in SKIP_SEC: continue
    sid = sec.get('id'); first = True
    if sid == 'credits': start('Credits and Warranty', None, 'Front matter')
    if sid == 'supplement':
        start('READ ME Before Installing the Game (loose insert)', None, 'Front matter')
        for card in sec.select('div.errata-card'):
            for e in card.children:
                if not isinstance(e, Tag): continue
                if e.name == 'h3': add('## ' + title_of(e))
                elif e.name == 'p': add(inline(e))
                elif e.name in ('ul', 'ol'): do_list(e)
        continue
    for e in sec.children:
        if not isinstance(e, Tag): continue
        cls = e.get('class') or []
        if 'section-meta' in cls or 'errata-banner' in cls: continue
        if e.name == 'h2':
            t = title_of(e)
            if sid == 'credits' or t == 'Credits, Warranty': pass
            if t in GROUPS: group = GROUPS[t]; cur = None; continue
            group = group if t in GROUPS else None
            start(t, page_of(e), 'The rest' if t in ('The Prefs File', 'The Options Menu', 'Shortcuts', 'About Spaceward Ho!', 'Common Problems', 'Glossary', 'Technical Support') else None)
            if sid in ('playing-the-game',): pass
            continue
        if e.name in ('h3', 'h4', 'h5'):
            t = title_of(e)
            level = {'h3': 3, 'h4': 4, 'h5': 5}[e.name]
            in_group = cur is not None and cur['group'] in ('Playing the game', 'Other stuff') and cur['_h3'] if cur and '_h3' in cur else False
            if group and level == 3:   # a chapter of Playing the game / Other stuff
                start(t, page_of(e), group); cur['_h3'] = True; continue
            base = 3 if not (cur and cur.get('_h3')) else 4
            add(('## ' if level == base else '### ') + t); continue
        if e.name == 'p':
            if 'qa-question' in cls: add('*' + inline(e) + '*')
            elif e.find('br'): add('!raw <p>' + inline(e, raw=True) + '</p>')
            else: add(inline(e))
        elif e.name in ('ul', 'ol'): do_list(e)
        elif e.name == 'dl':
            rows = []
            for dt in e.find_all('dt'):
                dd = dt.find_next_sibling('dd'); rows.append('::%s | %s' % (inline(dt).rstrip(':').strip(), inline(dd)))
            add('\n'.join(rows))
        elif e.name == 'figure':
            img = e.find('img'); cap = e.find('figcaption'); ct = clean(cap.get_text(' ')) if cap else ''
            if 'cover-fig' in cls: continue
            name = os.path.splitext(os.path.basename(img['src']))[0]
            if name in ('back-cover', 'back-cover-nwc-emblem', 'front-cover', 'title-page-art'): continue
            printed = name.startswith('ui-budget-')   # these four captions are the book's own words, not Gemini's description
            fig(img, pagetxt(ct) if not printed else pagetxt(ct).split('.')[0] + '.', 'center')
            if printed: add(pagetxt(ct))
        elif 'address-block' in cls:
            add('!raw <p>' + inline(e, raw=True) + '</p>')
        elif e.name == 'div' and e.find('img'):
            raise SystemExit('unhandled div with image in ' + str(sid))

# the loose insert's note in the DOS installation, and the group order
for c in chapters:
    c.pop('_h3', None)
    if c['slug'] == 'installing-the-game':
        out = []
        for b in c['blocks']:
            out.append(b)
            if b == '## Dos Installation':
                out.append("*Note from the remake: the loose insert, <<read-me-insert|READ ME Before Installing the Game>>, replaces this section (it gives 530K, not 384K, of memory for 256 colors, and VESA driver setup).*")
        c['blocks'] = out
os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
for n in sorted(set(figs_used)): shutil.copy(os.path.join(FIGS, n + '.png'), os.path.join(OUT, 'img', n + '.png'))
# the contents page's own page numbers
toc = {}
for tr in soup.select('table.toc-table tr'):
    a, n = tr.find('a'), tr.find('td', class_='num')
    if a and n: toc[slug(a.get_text())] = int(re.sub(r'\D', '', n.get_text()))
for c in chapters:
    c['page'] = toc.get(c['slug'], toc.get(slug(c['title'].replace('Exploring Planets', 'Exploring Planets')), c['page']))
txt = '#! Made by tools/manuals/import-2.0-dos/convert.py from Gemini\'s transcription of Jake\'s scans of the printed manual; read its README.\n\n'
for c in chapters:
    txt += '=== %s | %s\n\n%s\n\n' % (c['slug'], c['title'], '\n\n'.join(c['blocks']))
BOSS = '''

!raw <p class="note"><small>See also: the older text file words this answer differently, in its <a href="../2.0-dos/common-problems.html">Common Problems</a>.</small></p>'''
_m = re.search(r'(?m)^Explain to your boss that[^\n]*$', txt)
assert _m, 'the boss answer is not in the text'
txt = txt[:_m.end()] + BOSS + txt[_m.end():]
open(os.path.join(OUT, 'content.txt'), 'w', encoding='utf-8').write(txt)
order = []
for g in ['Front matter', None, 'Playing the game', 'Other stuff', 'The rest']:
    items = [c for c in chapters if c['group'] == g]
    if items: order.append({**({'group': g} if g else {}), 'items': [c['slug'] for c in items], 'pages': {c['slug']: 'p. %d' % c['page'] for c in items if c['page']}})
CREDIT = 'Provided by PC Games Vault (pcgamesvault.com) and scanned at 300 dpi by Jake Wilson.'
meta = {'title': 'Spaceward Ho! Manual (MS-DOS / Windows, 1992)',
 'footer': 'Spaceward Ho! Manual (MS-DOS / Windows, New World Computing, 1992) &mdash; ' + CREDIT.replace('Provided', 'provided') + ' The text was transcribed from the scans by a machine and checked against them only in part; the figures are cut from the scans.',
 'smart': False, 'script': 'typos.js', 'imgscale': 2.5,
 'front': ('!raw <p class="note">This is the printed manual that came with the MS-DOS and Windows editions of Spaceward Ho! 2.0 (New World Computing, 1992). '
           + CREDIT + ' The loose &ldquo;READ ME&rdquo; insert that came inside it is first below. Page numbers are the printed ones.</p>\n\n'
           '!raw <p class="note"><a href="../2.0-dos-printed.pdf" target="_blank" rel="noopener">The manual as the scanned pages (PDF)</a>. '
           'There is also an older text file, which is not this book: it is the words of the Mac 2.0 manual with some DOS and Windows notes, from a source nobody has recorded. It is still here, <a href="../2.0-dos/index.html">as web pages</a> and <a href="../dos-2.0.pdf" target="_blank" rel="noopener">as a PDF</a>. The one part of it that is not in this book is the Windows edition&rsquo;s <a href="../2.0-dos/read-me.html">READ.ME</a> (video modes, networks, sound).</p>'),
 'contents': order}
json.dump(meta, open(os.path.join(OUT, 'manual.json'), 'w'), indent=1)
print(len(chapters), 'chapters,', len(set(figs_used)), 'figures')
for c in chapters: print(c['group'], '|', c['slug'], '|', c['page'], '|', len(c['blocks']))
