#!/usr/bin/env node
// The Amiga 2.1's automatic evaluation, done by the remake: what "HO! MULTI.HO! BATCH=AN FORCE=AN" does on the Amiga (the tool types
// BATCH and FORCE, read at start-up, 0x1005ca; Briefspiel.dok's nightly script runs it at 5:45 and mails the files out again).
//   1. Vereinen: each person's file "<n>MULTI.HO!" beside the game is joined into it (js/gamefile20.js join), and the game is saved.
//   2. If every person has ended the year (their done-year, GMS +0x232, has reached the game's), or with --force: the year is played
//      (the remake's own turn, under the Amiga 2.1 ruleset), and Aufteilen writes each person's file again.
// A game with fewer than two people is left alone, as the program quits then. The game file and the persons' files are written in
// place, as the Amiga's are.
//   node tools/ho-batch.js path/to/MULTI.HO! [--force]
const fs = require('fs'), path = require('path');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const GF = require('../js/gamefile20.js');
const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--')), force = process.argv.includes('--force');
if (!file) { console.error('usage: node tools/ho-batch.js path/to/MULTI.HO! [--force]'); process.exit(2); }
const dir = path.dirname(file), base = path.basename(file), main = fs.readFileSync(file);
const D = GF.decode(main);
if (D.gms.humans < 2) { console.log(`${base}: fewer than two people play it; nothing done (as the Amiga's batch run)`); process.exit(0); }
const files = {};
for (let n = D.gms.computers; n < D.gms.players; n++) {
  const f = path.join(dir, n + base);
  if (fs.existsSync(f)) files[n] = fs.readFileSync(f);
}
const turn = (bytes) => {
  const G = GF.toGame(HO, bytes, { rules: 'amiga' });
  for (const p of HO.humans(G)) p.auto = false; // the people's orders are the ones in the file
  HO.endTurn(G);
  return GF.fromGame(HO, G, {});
};
const R = GF.batch(main, files, base, turn, force);
fs.writeFileSync(file, R.bytes);
const names = D.gms.names;
console.log(`${base}, ${D.gms.year}: joined ${R.joined.length ? R.joined.map(n => `${n + base} (${names[n]})`).join(', ') : 'no file'}`);
if (!R.played) {
  const D2 = GF.decode(R.bytes), waiting = [];
  for (let n = D2.gms.computers; n < D2.gms.players; n++) if (D2.gms.doneYear[n] < D2.gms.year) waiting.push(names[n]);
  console.log(`not played: waiting for ${waiting.join(', ')} (--force plays it anyway)`);
} else {
  for (const f of R.files) fs.writeFileSync(path.join(dir, f.name), f.bytes);
  console.log(`played to ${GF.decode(R.bytes).gms.year}; wrote ${R.files.map(f => f.name).join(', ')}`);
}
