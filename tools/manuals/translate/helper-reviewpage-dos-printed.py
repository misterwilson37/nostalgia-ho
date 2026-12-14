# Version 1.0.0. Run from the repo root: python3 tools/manuals/translate/helper-reviewpage-dos-printed.py <out-dir> [codes...]
# Writes review-dos-printed-<code>-<language>.html: the translations written for the printed MS-DOS manual (13 Dec 2026) for a second
# reader (Gemini or a native speaker): the manual (assets/manuals/2.0-dos-printed-<code>/), the hover tips taken from it, the patch's
# new fix note, and the older text file's four relabelled lines. Rows reused word for word from earlier, already-reviewed manuals are
# marked "reused" so the reviewer can spend the effort on the "new" ones. Made from the tables, so regenerate it after any fix; don't keep copies.
import json, glob, re, html, sys, subprocess, os, tempfile
W = 'docs/translations-notes/manuals/'
LANG = {'fr': ('French', 'français', 'vous', 1), 'de': ('German', 'Deutsch', 'Sie', 2), 'tr': ('Turkish', 'Türkçe', 'sen', 3), 'es': ('Spanish', 'español', 'tú', 4)}
TERMS = {'fr': 'Transports (Colony Ships), Éclaireurs (Scouts), Croiseurs (Fighters), fenêtre du budget / des rapports / des dépenses en technologie, carte des étoiles, menus « Galaxie », « Vaisseaux », « Fenêtres »',
         'de': 'Kolonieschiff, Späher, Kampfschiffe (Fighters), Budgetfenster, Berichtsfenster, Fenster für die Technikausgaben, Sternkarte, Menüs „Galaxie“, „Schiffe“, „Fenster“',
         'es': 'Nave colonia, Exploradores, Cazas (Fighters), ventana de presupuesto / de informes / de gasto en tecnología, mapa estelar, menús «Galaxia», «Naves», «Ventanas»',
         'tr': 'Koloni Gemisi, İzciler, Savaşçılar (Fighters), Bütçe / Rapor / Teknoloji Harcamaları Penceresi, Yıldız Haritası, menüler “Galaksi”, “Gemiler”, “Pencereler”'}
MK = re.compile(r'\{/?[a-z:_-]+\d+/?\}')
E = html.escape
def clean(t):
    t = re.sub(r'\{br\d+/\}', ' / ', t); t = MK.sub('', t); return re.sub(r'\s+', ' ', t).strip()
def tables(folder, code):
    segs = json.load(open(W + folder + '/segments.json', encoding='utf8')); tr = {}; src = {}
    for f in sorted(glob.glob(W + folder + f'/{code}-*.tsv')):
        n = os.path.basename(f)[len(code) + 1:-4]
        for l in open(f, encoding='utf8'):
            if l.strip(): i, t = l.rstrip('\n').split('\t', 1); tr[int(i)] = t; src[int(i)] = n
    return segs, tr, src
NODE_TIPS = r"""
global.window=global; global.self=global; let rows=[]; global.HOUI={add:r=>{rows.push(...r)}}; require(process.argv[1]); console.log(JSON.stringify(rows));
"""
def rows_of(path): return json.loads(subprocess.check_output(['node', '-e', NODE_TIPS, os.path.abspath(path)]))
def old_tips():
    old = subprocess.check_output(['git', 'show', '6c76aeab:js/ui-text-help.js'])
    with tempfile.NamedTemporaryFile('wb', suffix='.js', delete=False) as t: t.write(old)
    try: return {r[0] for r in rows_of(t.name)}
    finally: os.unlink(t.name)
def page(code, OLD):
    name, native, voice, j = LANG[code]; out = []; total = [0, 0]
    def tbl(title, rows, cols=('ID', 'English', name, 'Status')):
        out.append(f'<h2>{E(title)} ({len(rows)} lines)</h2><table><tr>' + ''.join(f'<th>{E(c)}</th>' for c in cols) + '</tr>')
        for rid, en, t, st in rows:
            out.append(f'<tr><td class="id">{E(rid)}</td><td class="en">{E(en)}</td><td lang="{code}">{E(t or "")}</td><td class="id">{st}</td></tr>')
            total[1 if st == 'new' else 0] += 1
        out.append('</table>')
    out.append(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Review: the {name} translation of the printed MS-DOS manual</title>
<style>body{{font:15px/1.45 system-ui,sans-serif;max-width:1200px;margin:2em auto;padding:0 1em;color:#222}}table{{border-collapse:collapse;width:100%;margin-bottom:2em}}td,th{{border:1px solid #ccc;padding:.35em .5em;vertical-align:top;text-align:left}}th{{background:#eee}}td.id{{white-space:nowrap;color:#666;font:12px monospace}}td.en{{width:44%;color:#444}}h2{{margin-top:2.5em;border-bottom:2px solid #444}}.box{{background:#f6f6ee;border:1px solid #cc9;padding:1em 1.3em}}</style></head><body>
<h1>Review request: the {name} ({native}) translation of the printed MS-DOS manual of Spaceward Ho!</h1>
<div class="box">
<p><b>What this is.</b> Nostalgia Ho! is a fan-made, developer-approved web remake of the 1990s strategy game <i>Spaceward Ho!</i> (Delta Tao Software). Its help texts were translated from English into {name} by Claude (an AI made by Anthropic). The remake’s developer does not speak {name}, so nobody has checked this translation. You are asked to be that check.</p>
<p><b>What is on this page.</b> The printed manual that came with the MS-DOS and Windows editions of <i>Spaceward Ho!</i> 2.0 (New World Computing, 1992), translated in full, then the game’s hover tips that quote it, one note about a patch fix, and four lines of another (older) text file’s cover page. Each translated line sits beside its English. Formatting (links, bold, pictures) has been removed from both columns, and “ / ” marks a line break. Rows marked “picture” are image descriptions (alt text).</p>
<p><b>The Status column.</b> <b>new</b>: written for this manual; please check it with care. <b>reused</b>: the same sentence appears in an earlier manual of the game whose {name} you may already have reviewed; it was copied word for word so that the same English always reads the same. Flag a reused row only if you think it is wrong, and say so, so that all its copies can be fixed together.</p>
<p><b>Please look for:</b> mistranslations (the meaning differs from the English); grammar, spelling or agreement errors; unnatural or stiff phrasing a native speaker would not write; inconsistent terms for the same game thing; and jokes or idioms that no longer land, with a better {name} rendering.</p>
<p><b>Already decided, please don’t flag:</b> the address form is “{voice}” throughout. Game, book and product titles stay in English. Sounds the game says aloud (“Hyahh!”) stay English. Menu, window and button names follow the game’s own {name} interface, even where another word would also work. The terms used for the game’s things are: {E(TERMS[code])}. Old phone numbers, addresses and 1990s computer instructions (DOS, Windows 3.1, NetWare, Lantastic, SoundBlaster) are translated as they stood; file names, commands and keys (A:SETUP, INSTALL, F10, Ctrl-/) stay as they are. The book’s own oddities are mirrored on purpose (for example its jokes about the boss and the cowboy theme). The English source is the printed book, and its two typos are not translated (the page-3 attribute list reads “Read, Write, Create, Erase, Modify” in every language).</p>
<p><b>How to answer.</b> In English, one item per problem: the row’s ID (first column), the current {name} text (or the part of it at fault), your suggested {name}, and a short reason. End with an overall judgement of the translation’s quality. If a row is fine, say nothing about it.</p>
</div>''')
    # 1. the patch fix note
    notes = rows_of(f'js/ui-text-notes-{code}.js'); fx = [(r[0], r[j]) for r in notes if r[0].startswith('The printed manual that Help opens')]
    tbl('The patch’s note about the book’s typos', [(f'patch-fix-{i}', en, t, 'new') for i, (en, t) in enumerate(fx, 1)])
    # 2. the hover tips
    new = [r for r in rows_of('js/ui-text-help.js') if r[0] not in OLD]
    tbl('Hover tips taken from the manual (each: the tip, then the chapter and page it comes from)', [(f'tip-{i}', clean(r[0]), r[j], 'new') for i, r in enumerate(new, 1)])
    # 3. the manual
    segs, tr, src = tables('2.0-dos-printed', code); rows = []
    for x in segs:
        en = x['en']; pic = en.startswith('@alt:'); en = en[5:] if pic else en
        ce, ct = clean(en), clean(tr[x['id']])
        if not re.search(r'[A-Za-zÀ-ÿ]', ce): continue
        rows.append((f'manual #{x["id"]}' + (' (picture)' if pic else ''), ce, ct, 'reused' if src[x['id']] in ('0c', '0d') else 'new'))
    tbl('The printed MS-DOS manual', rows)
    # 4. the older text file's cover
    segs, tr, src = tables('2.0-dos', code); keep = {7, 183, 185, 186}
    tbl('The older text file’s cover page (a text copy of the Mac manual’s words, relabelled)', [(f'older #{x["id"]}', clean(x['en']), clean(tr[x['id']]), 'new') for x in segs if x['id'] in keep])
    out.append('</body></html>')
    p = f'{OUT}/review-dos-printed-{code}-{name.lower()}.html'
    open(p, 'w', encoding='utf8').write('\n'.join(out)); print(p, total[1], 'new rows,', total[0], 'reused')
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); OLD = old_tips()
for c in (sys.argv[2:] or list(LANG)): page(c, OLD)
