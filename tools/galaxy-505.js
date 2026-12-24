#!/usr/bin/env node
// A new game of Mac 5.0.5 or the Palm against the remake's of the same galaxy number (docs/status-505.md): 5.0.5 makes its galaxies with its 5,000 fixed dice, from the place the galaxy's number gives, and the number is in the save.
//   node tools/galaxy-505.js   (no file named: the private repo's nine, beside this one)
//   node tools/galaxy-505.js <save made by 5.0.5 in the year 2000, before the first turn> or the Palm's backup of one (.zip) [more ...] [--max=<lines>]
// The remake begins a game with the save's own settings, number and people (and the computers' names, which 5.0.5 takes from the clock's random numbers), and every field is set against the save's, by tools/save-compare-505.js.
'use strict';
const fs = require('fs'), HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const { fields, open } = require('./save-compare-505.js'), args = process.argv.slice(2), max = +((args.find(a => a.startsWith('--max=')) || '--max=30').slice(6));
const kept = (G) => { const p = G.players.find(p => p.human), k = { tech: p.talloc }, pm = (x) => Math.round(x * 1000), b = p.budget, C = p.slots301 || []; const cols = C.filter(x => typeof x !== 'string' || /^\d+$/.test(x)).map(x => pm(b.col[x])); if (p.startRank === 7) k.abundant = [pm(b.savings), pm(b.tech), cols[0]]; else k.normal = [pm(b.savings), pm(b.tech)]; return k; };
let bad = 0, files = args.filter(a => !a.startsWith('--'));
if (!files.length) for (const d of ['mac-5.0.5', 'palm-5']) { const at = require('path').join(__dirname, '../../nostalgia-ho-sources/audit', d, 'new-galaxies-2026-12-24'); if (fs.existsSync(at)) files = files.concat(fs.readdirSync(at).filter(f => /2000(\.zip)?$/.test(f)).map(f => at + '/' + f)); }
(async () => { for (const f of files) {
  const B = (await open(f)).G, o = B.opts, comps = B.players.filter(p => !p.human), rs = HO.rules(B), own = rs.computerIdentity;
  rs.computerIdentity = (G, k) => ({ female: comps[k].female, name: comps[k].name });
  const A = HO.newGame(Object.assign({}, o, { rules: B.rules, keptShares: kept(B), // (the first person's shares are the last game's, from the preferences: FUN_1006579c)
     computers: comps.length, humans: B.players.filter(p => p.human).map((p, i) => ({ name: p.name, female: p.female })) })); rs.computerIdentity = own;
  const a = fields(A), b = fields(B); let n = 0; for (const G of [[A, a], [B, b]]) { G[1].places = JSON.stringify(G[0].stars.map(s => [s.name, s.x10, s.y10])); G[1].homes = JSON.stringify(G[0].players.map(p => [p.homeStar, p.face])); }
  const blank = (v) => v == null || /^(-|0|null|false|\{\}|\{"metal":0,"money":0,"income":0\})$/.test(v); if (B.rules === 'palm') a[`[${B.players[0].name}] reports`] = b[`[${B.players[0].name}] reports`]; /* (tapped away there, one or two of them) */ a.no505 = a.no505 || '1'; if (a.no505 === '-') a.no505 = '1'; // (what the first turn sets)
  const D = [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k => a[k] !== b[k] && !(blank(a[k]) && blank(b[k]))); if (D.length) bad++;
  console.log(`${D.length ? 'BAD ' : 'ok  '} ${f.split('/').pop()}: galaxy ${o.seed}, ${o.shape}, ${B.stars.length} stars, ${B.players.length} players: ${Object.keys(b).length} fields, ${D.length} differ`);
  for (const k of D) if (n++ < max) { const x = a[k] ?? '-', z = b[k] ?? '-'; let i = 0; while (i < x.length && x[i] === z[i]) i++; i = Math.max(0, i - 40); console.log(`     ${k}: remake ${x.slice(i, i + 170)} | original ${z.slice(i, i + 170)}`); }
}
console.log(`${files.length - bad} of ${files.length} galaxies the same`); process.exitCode = bad ? 1 : 0; })();
