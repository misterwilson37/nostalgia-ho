# Version 1.0.0. Run from the repo root: python3 tools/manuals/translate/helper-reviewpage-ui.py <out-dir> [codes...]
# Writes review-ui-<code>-<language>.html for a Gemini (or native-speaker) pass over the remake's own INTERFACE words: every
# row of js/ui-text.js and js/ui-text-help.js whose translation in that language is the remake's own (or adapted from an
# official line), beside its English, plus the translation notice's paragraphs (js/ui-text-notice.js). Official translations are
# left out (they are kept verbatim by rule). Row IDs: ui-N (js/ui-text.js, N-th row from 1), help-N (js/ui-text-help.js),
# notice-<part>. The page is made from the files, so regenerate it after any fix; don't keep copies.
import json, html, sys, subprocess
LANG = {'fr': ('French', 'français', 'vous', 1), 'de': ('German', 'Deutsch', 'Sie', 2), 'tr': ('Turkish', 'Türkçe', 'sen', 3), 'es': ('Spanish', 'español', 'tú', 4)}
NODE = r"""
global.window=global; global.self=global;
const fs=require('fs'); const out={ui:[],help:[]}; let into=null;
global.HOUI={add:r=>{out[into].push(...r)}};
into='ui'; require('./js/ui-text.js'); into='help'; require('./js/ui-text-help.js');
require('./js/ui-text-notice.js');
out.notice=global.HOTRN; console.log(JSON.stringify(out));
"""
data = json.loads(subprocess.check_output(['node', '-e', NODE]))
E = html.escape
def own(row, j, code):
    src = (row[5] if len(row) > 5 and isinstance(row[5], dict) else {}).get(code)
    if src and not str(src).startswith('~'): return None          # official: kept verbatim
    return str(src)[1:] if src else ''                             # '' = the remake's own; else the line it was adapted from
def page(code):
    name, native, voice, j = LANG[code]
    out = [f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Review: the remake's {name} interface words</title>
<style>body{{font:15px/1.45 system-ui,sans-serif;max-width:1300px;margin:2em auto;padding:0 1em;color:#222}}table{{border-collapse:collapse;width:100%;margin-bottom:2em}}td,th{{border:1px solid #ccc;padding:4px 8px;vertical-align:top;text-align:left}}th{{background:#eee}}td.id{{white-space:nowrap;font:12px monospace;color:#666}}td.en{{background:#fafafa}}.box{{background:#f4f8ff;border:1px solid #bcd;padding:.5em 1em;margin-bottom:1.5em}}</style></head><body>
<h1>Review request: the {name} ({native}) interface of the Spaceward Ho! remake</h1>
<div class="box">
<p><b>What this is.</b> Nostalgia Ho! is a fan-made, developer-approved web remake of the 1990s strategy game <i>Spaceward Ho!</i> (Delta Tao Software). Its menus, buttons, window titles, messages, option descriptions and hover help were translated into {name} by an AI (Claude); no native speaker has read them. This page lists them beside the English.</p>
<p><b>What is on this page.</b> (1) the interface rows; (2) the hover-help paragraphs; (3) the paragraphs of a notice that tells the player the translation was made by an AI. Lines that are an <i>official</i> {name} translation of the original game are not listed: they are kept exactly as shipped, slips and all. The column "From" is empty for the remake's own wording; "adapted from an official line" means the wording follows an official line with only the changes the new English needs.</p>
<p><b>Please look for:</b> mistranslations (the meaning differs from the English); grammar, spelling, agreement or punctuation errors; stiff or unnatural phrasing a native speaker would not write; terms used inconsistently from row to row (the game's words: fleet, star, planet, colony, ship type, scrap, terraform, metal, ally, gift); anything rude or crude (the game's tone is playful, never rude); a label too long to fit a button where a shorter word exists.</p>
<p><b>Already decided, please don’t flag:</b> the address form is “{voice}” throughout. Game, book and product names stay in English. <code>%s</code>, <code>%d</code>, <code>%1$s</code> are fillings the program replaces: keep them, and their order may differ from the English where the grammar needs it. A line break inside a cell is a real line break. Where a filling is followed by a word in the {name} (for example a case ending glued to a name in Turkish), the official game does the same: don’t flag it. Short forms like “Max pop.”, “Temp”, “n/a” are column heads in a narrow window.</p>
<p><b>How to answer.</b> In English, one item per problem: the row’s ID (first column), the current {name} text (or the part at fault), your suggested {name}, and a short reason. If a language-wide pattern needs changing, say so once. End with an overall judgement of how natural the {name} reads and anything you were unsure of. Do not rewrite rows that are fine.</p>
</div>''']
    total = 0
    def table(title, rows, prefix):
        nonlocal total
        body = []
        for i, r in enumerate(rows, 1):
            t = r[j] if len(r) > j else None
            if not t or t == r[0]: continue
            src = own(r, j, code)
            if src is None: continue
            body.append(f'<tr><td class="id">{prefix}-{i}</td><td class="en">{E(r[0])}</td><td lang="{code}">{E(t)}</td><td>{E("adapted from an official line" if src else "")}</td></tr>'); total += 1
        out.append(f'<h2>{title} ({len(body)} rows)</h2><table><tr><th>ID</th><th>English</th><th>{name}</th><th>From</th></tr>')
        out.extend(body); out.append('</table>')
    table('Interface rows', data['ui'], 'ui')
    table('Hover help', data['help'], 'help')
    n = data['notice']['text'].get(code)
    if n:
        out.append(f'<h2>The translation notice (what the player reads, in {name}: it says the translation was made by an AI and has not been read by a native speaker. “first-1” is the first paragraph while no second AI has checked the language, “first-2” once one has; the rest are its other paragraphs and the prompts of a feedback form)</h2><table><tr><th>ID</th><th>Text</th></tr>')
        for k, v in n.items():
            vs = v if isinstance(v, list) else [v]
            if v is None: continue
            for x, s in enumerate(vs):
                out.append(f'<tr><td class="id">notice-{k}{"-" + str(x + 1) if len(vs) > 1 else ""}</td><td lang="{code}">{E(str(s))}</td></tr>'); total += 1
        out.append('</table>')
    out.append('</body></html>')
    p = f'{OUT}/review-ui-{code}-{name.lower()}.html'
    open(p, 'w', encoding='utf8').write('\n'.join(out)); print(p, total, 'rows')
OUT = sys.argv[1]
for c in (sys.argv[2:] or list(LANG)): page(c)
