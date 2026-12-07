// DOCS CHECK: fails when the docs stop matching the repository, so they can't quietly go stale again
// (CLAUDE.md, "Keeping the docs true"; docs/README.md is the map it checks against).
//
//   node tools/docs-check.js         prints each problem and exits 1 if there is any
//
// What it checks:
//  1. every relative Markdown link [text](path) in a tracked .md resolves;
//  2. every path in backticks that starts with one of this repo's own folders (js/, docs/, tools/, assets/) exists,
//     in the live docs (the root's .md files, docs/*.md and docs/briefs/; not the history: docs/archive/, the
//     package folders, the logs in HISTORY below). A path with a pattern in it (NNN, .., *, <, {, a/b/c) is skipped;
//  3. every docs/... path named in the code's comments (js/, tools/, index.html) exists;
//  4. docs/README.md names every doc in docs/ and docs/briefs/, and every folder in docs/;
//  5. every brief in docs/briefs/ has a banner (a "> " line in its first lines) saying what is "open";
//     every brief in docs/archive/ and every package hand-off (FOR-THE-MAIN-CLAUDLING*.md, HANDOFF.md) has a banner.
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const root = path.join(__dirname, '..');
const tracked = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const staged = execSync('git ls-files --others --exclude-standard', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean); // (new files not yet added)
const files = new Set(tracked.concat(staged).filter(f => fs.existsSync(path.join(root, f))));
const dirs = new Set();
for (const f of files) { const p = f.split('/'); for (let i = 1; i < p.length; i++) dirs.add(p.slice(0, i).join('/')); }
const exists = (p) => files.has(p) || dirs.has(p) || fs.existsSync(path.join(root, p));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// History: written once, read for the why; they may name files that have since moved or gone.
const HISTORY = new Set(['docs/research-log.md', 'docs/proofread-2026-10.md', 'docs/contrast-2026-10.md', 'docs/notes-and-manuals-integration.md']);
// Files a brief asks someone to make: named before they exist.
const PLANNED = new Set(['js/os/android5.css']);

const problems = [];
const bad = (f, line, msg) => problems.push(`${f}:${line}: ${msg}`);
const md = [...files].filter(f => f.endsWith('.md'));
const live = (f) => !HISTORY.has(f) && (!f.includes('/') || /^docs\/[^/]+\.md$/.test(f) || f.startsWith('docs/briefs/'));
const pattern = /NNN|\.\.|[*<>{}]|\/[a-z]{2}\/[a-z]{2}\b|-\d+$|^\S+\/\d+$/;

for (const f of md) {
  const text = read(f).replace(/```[\s\S]*?```/g, (m) => m.replace(/[^\n]/g, ' '));
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {                       // 1
      const t = decodeURI(m[1].split('#')[0].split('?')[0]);
      if (!t || /^[a-z]+:/i.test(t)) continue;
      const p = path.posix.normalize(path.posix.join(path.posix.dirname(f), t));
      if (!exists(p)) bad(f, i + 1, `link to ${m[1]}: no such file`);
    }
    if (!live(f)) return;
    for (const m of line.matchAll(/`((?:js|docs|tools|assets)\/[^`\s]*)`/g)) {  // 2
      const p = m[1].replace(/[/.,:;]+$/, '').replace(/^(.*?\.[a-z0-9]+)\s.*$/, '$1');
      if (pattern.test(p) || PLANNED.has(p) || exists(p)) continue;
      bad(f, i + 1, `\`${p}\`: no such file or folder`);
    }
  });
}

for (const f of files) {                                                          // 3
  if (!/^(js|tools)\/.*\.(js|css|py)$|^index\.html$/.test(f) || f.startsWith('js/vendor/')) continue;
  read(f).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\bdocs\/[A-Za-z0-9_./-]*[A-Za-z0-9_]\.(?:md|json|tsv)\b/g))
      if (!exists(m[0])) bad(f, i + 1, `${m[0]}: no such doc`);
  });
}

const map = read('docs/README.md');                                              // 4
for (const f of files) {
  const m = f.match(/^docs\/([^/]+\.md)$/) || f.match(/^docs\/briefs\/([^/]+\.md)$/);
  if (m && f !== 'docs/README.md' && !map.includes(m[1])) bad('docs/README.md', 1, `doesn't name ${f}`);
}
for (const d of dirs) {
  const m = d.match(/^docs\/([^/]+)$/);
  if (m && !map.includes(m[1] + '/')) bad('docs/README.md', 1, `doesn't name the folder ${d}/`);
}

const banner = (f) => read(f).split('\n').slice(0, 8).filter(l => l.startsWith('>')).join(' ');  // 5
for (const f of files) {
  if (/^docs\/briefs\/.*\.md$/.test(f)) { if (!/open/i.test(banner(f))) bad(f, 1, 'a brief in docs/briefs/ needs a banner saying what is open (else move it to docs/archive/)'); }
  else if (/^docs\/archive\/.*\.md$/.test(f) || /^docs\/[^/]+\/(FOR-THE-MAIN-CLAUDLING[^/]*|HANDOFF)\.md$/.test(f)) { if (!banner(f)) bad(f, 1, 'needs a banner (done and history, or what is still open)'); }
}

for (const p of problems) console.log('  x ' + p);
console.log(problems.length ? `docs check: ${problems.length} problem(s)` : 'docs check: ok');
process.exit(problems.length ? 1 : 0);
