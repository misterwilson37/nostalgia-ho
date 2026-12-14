# Version 1.1.0 (1.1.0: also writes a plain Markdown file per language, review-mac-win-<code>-<language>.md, lighter for an AI reader than the HTML). Run from the repo root: python3 tools/manuals/translate/helper-reviewpage-mac-win.py <out-dir> [codes...]
# Writes review-mac-win-<code>-<language>.html: the translations written on 14 Dec 2026 for the three manuals that had none
# (the Mac 1.0 manual, the Mac 2.0 manual, the Windows 2.0 help), each line beside its English, for a second reader (Gemini or a
# native speaker). Rows copied word for word from an earlier, already-reviewed manual (tables -0c/-0d/-0e/-0f) are marked "reused";
# the rest (table -1) are "new". Made from the tables, so regenerate it after any fix; don't keep copies.
import json, glob, re, html, sys, os
W = 'docs/translations-notes/manuals/'
LANG = {'fr': ('French', 'français', 'vous'), 'de': ('German', 'Deutsch', 'Sie'), 'es': ('Spanish', 'español', 'tú'), 'tr': ('Turkish', 'Türkçe', 'sen')}
TERMS = {'fr': 'Transport (Colony Ship), Éclaireur (Scout), Croiseur (Fighter), fenêtre du budget / des rapports / des dépenses de technologie, carte des étoiles, menus « Vaisseaux », « Galaxie », « Options », « Fenêtres »',
         'de': 'Kolonieschiff, Späher, Kampfschiff (Fighter), Budgetfenster, Berichtsfenster, Technik-Ausgaben-Fenster, Sternkarte, Menüs „Schiffe“, „Galaxis“, „Optionen“, „Fenster“',
         'es': 'Nave colonia, Explorador (Scout), nave de combate (Fighter), ventana del presupuesto / de informes / de gasto en tecnología, mapa estelar, menús “Naves”, “Galaxia”, “Opciones”, “Ventana”',
         'tr': 'Koloni Gemisi, İzci, Savaşcı (Fighter), Bütçe / Rapor / Teknoloji Harcamaları Penceresi, Yıldız Haritası, menüler “Gemiler”, “Galaksi”, “Seçenekler”, “Pencere”'}
MAN = [('1.0', 'Spaceward Ho! 1.0 manual (Mac, 1990)'), ('2.0-mac', 'Spaceward Ho! 2.0 manual (Mac, 1991–92)'), ('2.0-windows', 'Spaceward Ho! 2.0 help (Windows 3.1, 1993)')]
MK = re.compile(r'\{/?[a-z:_-]+\d+/?\}')
E = html.escape
def clean(t):
    t = re.sub(r'\{br\d+/\}', ' / ', t); t = MK.sub('', t); return re.sub(r'\s+', ' ', t).strip()
def page(code, OUT):
    name, native, voice = LANG[code]; out = []; total = [0, 0]
    out.append(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Review: the {name} translation of three Spaceward Ho! manuals</title>
<style>body{{font:15px/1.45 system-ui,sans-serif;max-width:1200px;margin:2em auto;padding:0 1em;color:#222}}table{{border-collapse:collapse;width:100%;margin-bottom:2em}}td,th{{border:1px solid #ccc;padding:.35em .5em;vertical-align:top;text-align:left}}th{{background:#eee}}td.id{{white-space:nowrap;color:#666;font:12px monospace}}td.en{{width:44%;color:#444}}h2{{margin-top:2.5em;border-bottom:2px solid #444}}.box{{background:#f6f6ee;border:1px solid #cc9;padding:1em 1.3em}}</style></head><body>
<h1>Review request: the {name} ({native}) translation of three Spaceward Ho! manuals</h1>
<div class="box">
<p><b>What this is.</b> Nostalgia Ho! is a fan-made, developer-approved web remake of the 1990s strategy game <i>Spaceward Ho!</i> (Delta Tao Software). Its manuals were translated from English into {name} by Claude (an AI made by Anthropic). The remake’s developer does not speak {name}, so nobody has checked this translation. You are asked to be that check.</p>
<p><b>What is on this page.</b> Three manuals that had no {name} version until now: the Macintosh 1.0 manual (1990), the Macintosh 2.0 manual (1991–92) and the Windows 2.0 help (1993). Each translated line sits beside its English. Formatting (links, bold, pictures) has been removed from both columns, and “ / ” marks a line break. Rows marked “picture” are image descriptions (alt text). The Mac 2.0 English is text read by machine (OCR) from a scan of the printed book, tidied by hand, so a few oddities in the English are the scan’s, not the translator’s.</p>
<p><b>The Status column.</b> <b>new</b>: written for these manuals; please check it with care. <b>reused</b>: the same sentence appears in an earlier manual of the game whose {name} you may already have reviewed; it was copied word for word so that the same English always reads the same. Flag a reused row only if you think it is wrong, and say so, so that all its copies can be fixed together.</p>
<p><b>Please look for:</b> mistranslations (the meaning differs from the English); grammar, spelling or agreement errors; unnatural or stiff phrasing a native speaker would not write; inconsistent terms for the same game thing; and jokes or idioms that no longer land, with a better {name} rendering.</p>
<p><b>Already decided, please don’t flag:</b> the address form is “{voice}” throughout. Game, book and product titles stay in English (books get a translated title in brackets). Sounds the game says aloud (“Hyaah!”) stay English. Menu, window and button names follow the game’s own {name} interface, even where another word would also work. The terms used for the game’s things are: {E(TERMS[code])}. Old phone numbers, addresses and 1990s computer instructions are translated as they stood; file names, commands and keys stay as they are. The books’ own jokes (the cowboy theme, the boss, the fraternity) are mirrored on purpose.</p>
<p><b>How to answer.</b> In English, one item per problem: the row’s ID (first column), the current {name} text (or the part of it at fault), your suggested {name}, and a short reason. End with an overall judgement of the translation’s quality. If a row is fine, say nothing about it.</p>
</div>''')
    for m, title in MAN:
        segs = json.load(open(W + m + '/segments.json', encoding='utf8')); tr = {}; src = {}
        for f in sorted(glob.glob(W + m + f'/{code}-*.tsv')):
            n = os.path.basename(f)[len(code) + 1:-4]
            for l in open(f, encoding='utf8'):
                if l.strip(): i, t = l.rstrip('\n').split('\t', 1); tr[int(i)] = t; src[int(i)] = n
        rows = []
        for x in segs:
            en = x['en']; pic = en.startswith('@alt:'); en = en[5:] if pic else en
            ce, ct = clean(en), clean(tr[x['id']])
            if not re.search(r'[A-Za-zÀ-ÿ]', ce): continue
            st = 'new' if src[x['id']] == '1' else 'reused'
            rows.append((f'{m} #{x["id"]}' + (' (picture)' if pic else ''), ce, ct, st))
        out.append(f'<h2>{E(title)} ({len(rows)} lines)</h2><table><tr><th>ID</th><th>English</th><th>{name}</th><th>Status</th></tr>')
        for rid, en, t, st in rows:
            out.append(f'<tr><td class="id">{E(rid)}</td><td class="en">{E(en)}</td><td lang="{code}">{E(t)}</td><td class="id">{st}</td></tr>'); total[st == 'new'] += 1
        out.append('</table>')
    out.append('</body></html>')
    md = [f'# Review request: the {name} ({native}) translation of three Spaceward Ho! manuals', '']
    b = re.search(r'<div class="box">(.*?)</div>', out[0], re.S).group(1)
    for para in re.findall(r'<p>(.*?)</p>', b, re.S):
        md += [re.sub(r'<b>(.*?)</b>', r'**\1**', re.sub(r'<i>(.*?)</i>', r'*\1*', html.unescape(para))), '']
    md += ['Each row below is: `ID` | English | ' + name + ' | status. Answer by row ID.', '']
    for m, title in MAN:
        md += [f'## {title}', '', f'| ID | English | {name} | Status |', '|---|---|---|---|']
        segs = json.load(open(W + m + '/segments.json', encoding='utf8')); tr = {}; src = {}
        for f in sorted(glob.glob(W + m + f'/{code}-*.tsv')):
            n = os.path.basename(f)[len(code) + 1:-4]
            for l in open(f, encoding='utf8'):
                if l.strip(): i, t = l.rstrip('\n').split('\t', 1); tr[int(i)] = t; src[int(i)] = n
        for x in segs:
            en = x['en']; pic = en.startswith('@alt:'); en = en[5:] if pic else en
            ce, ct = clean(en), clean(tr[x['id']])
            if not re.search(r'[A-Za-zÀ-ÿ]', ce): continue
            q = lambda t: t.replace('|', '\\|')
            md.append(f'| {m} #{x["id"]}{" (picture)" if pic else ""} | {q(ce)} | {q(ct)} | {"new" if src[x["id"]] == "1" else "reused"} |')
        md.append('')
    open(f'{OUT}/review-mac-win-{code}-{name.lower()}.md', 'w', encoding='utf8').write('\n'.join(md))
    p = f'{OUT}/review-mac-win-{code}-{name.lower()}.html'
    open(p, 'w', encoding='utf8').write('\n'.join(out)); print(p, total[1], 'new +', total[0], 'reused rows')
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
for c in (sys.argv[2:] or list(LANG)): page(c, OUT)
