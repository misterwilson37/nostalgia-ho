#!/usr/bin/env node
// The 2.0 game file (js/gamefile20.js, docs/game-file-20.md) without the originals' files: a game begun in the remake under each 2.0
// ruleset, played some turns, is written as an Amiga file and as a PC one, read back, and written again; the second file must be the
// first byte for byte, and the game read back must play on. (The originals' own files are checked by hand: docs/game-file-20.md.)
//   node tools/gamefile-check.js [turns]
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const GF = require('../js/gamefile20.js');
const turns = +process.argv[2] || 15;
let bad = 0;
for (const rules of ['amiga', 'dos']) for (const seed of [3, 77]) {
  const G = HO.newGame({ seed, rules, computers: 2, humans: [{ name: 'Rover' }], size: 'small' });
  for (let i = 0; i < turns; i++) { for (const p of HO.humans(G)) p.auto = true; HO.endTurn(G); }
  for (const p of HO.humans(G)) p.auto = false;
  for (const pc of [false, true]) {
    const a = GF.fromGame(HO, G, { pc }), G2 = GF.toGame(HO, a, { rules }), b = GF.fromGame(HO, G2, { pc });
    const same = a.length === b.length && a.every((v, i) => v === b[i]);
    let played = true; try { for (let i = 0; i < 3; i++) { for (const p of HO.humans(G2)) p.auto = true; HO.endTurn(G2); } } catch (e) { played = String(e); }
    const ok = same && played === true;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${rules} seed ${seed} ${pc ? 'PC' : 'Amiga'} file, ${a.length} bytes, year ${G.year}: ${same ? 'written again the same' : 'differs when written again'}${played === true ? ', plays on' : ', ' + played}`);
  }
}
process.exit(bad ? 1 : 0);
