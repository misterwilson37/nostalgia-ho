#!/usr/bin/env node
// INFERRED LIST: the screens the remake marks with the small "i" (built from the original program's code, or from another edition, with no
// capture of a real game showing them yet), read from the code, checked against the master list in docs/missing-screenshots.md ("Screens
// marked i"). Every mark's id must have a row there and every row there a mark in the code.
//   node tools/inferred-list.js          (exit 1 when the two disagree)
// The code marks a screen with markInferred(win, 'id') or a window's { inferred: 'id' } (js/skins/classic/ui.js), or the 5.0.5 skin's
// inferred(w, 'id') (its own look in the title bar); an id chosen in an expression is found as any quoted screen id on a line that
// mentions the mark.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== 'vendor') walk(p); } else if (/\.js$/.test(f.name)) files.push(p); } })(path.join(ROOT, 'js'));
const inCode = new Map();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const re of [/markInferred\([^,()]+(?:\([^)]*\))?[^,()]*,\s*'([a-z0-9-]+)'\)/g, /inferred:\s*'([a-z0-9-]+)'/g, /\binferred\(w,\s*'([a-z0-9-]+)'\)/g]) {
    let m; while ((m = re.exec(src))) { const line = src.slice(0, m.index).split('\n').length; if (!inCode.has(m[1])) inCode.set(m[1], path.relative(ROOT, f) + ':' + line); }
  }
  // (an id chosen in an expression, as 3.0.1's alerts: any quoted screen id on a line that makes or passes the mark)
  src.split('\n').forEach((l, i) => { if (!/inferred/i.test(l)) return; for (const m of l.matchAll(/'((?:mac\d+|ios|win\d+|w95|dos|amiga|palm)-[a-z0-9-]+)'/g)) if (!inCode.has(m[1])) inCode.set(m[1], path.relative(ROOT, f) + ':' + (i + 1)); });
}
const doc = fs.readFileSync(path.join(ROOT, 'docs', 'missing-screenshots.md'), 'utf8');
const sec = doc.split(/^## /m).find(s => /^Screens marked i/.test(s)) || '';
const inDoc = new Set([...sec.matchAll(/^\|\s*`([a-z0-9-]+)`/gm)].map(m => m[1]));
let bad = 0;
for (const [id, at] of [...inCode].sort()) { const ok = inDoc.has(id); if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'NOT IN THE LIST'} ${id}  (${at})`); }
for (const id of [...inDoc].sort()) if (!inCode.has(id)) { bad++; console.log(`LISTED, NO MARK IN THE CODE  ${id}`); }
console.log(bad ? `\n${bad} disagreement(s) between the code and docs/missing-screenshots.md` : `\n${inCode.size} marked screen(s), all on the list`);
process.exit(bad ? 1 : 0);
