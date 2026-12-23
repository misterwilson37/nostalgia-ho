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
// play by mail, the Amiga's Aufteilen and Vereinen and its batch run (tools/ho-batch.js): a game with two people is split, each person
// ends the year in their own file, the files are joined, and the batch plays the year only once both have ended it (or when forced)
{
  const G = HO.newGame({ seed: 11, rules: 'amiga', computers: 2, humans: [{ name: 'Rover' }, { name: 'Vega' }], size: 'small' });
  for (let i = 0; i < 4; i++) { for (const p of HO.humans(G)) p.auto = true; HO.endTurn(G); }
  for (const p of HO.humans(G)) p.auto = false;
  const main = GF.fromGame(HO, G, {}), parts = GF.split(main, 'MULTI.HO!'), year = GF.decode(main).gms.year, files = {};
  const names = parts.map(x => x.name).join(' '), held = parts.map(x => GF.parse(x.bytes).records.filter(r => r.tag === 'PLR').map(r => r.ver - 1000).join()).join(' ');
  for (const x of parts) { const P = GF.parse(x.bytes), g = P.records.find(r => r.tag === 'GMS'); new DataView(g.body.buffer, g.body.byteOffset).setInt32(0x232 + 4 * x.n, year); files[x.n] = GF.build(false, P.records); }
  const turn = (b) => { const g = GF.toGame(HO, b, { rules: 'amiga' }); for (const p of HO.humans(g)) p.auto = false; HO.endTurn(g); return GF.fromGame(HO, g, {}); };
  const one = GF.batch(main, { 2: files[2] }, 'MULTI.HO!', turn, false), both = GF.batch(main, files, 'MULTI.HO!', turn, false);
  const forced = GF.batch(main, {}, 'MULTI.HO!', turn, true), stale = GF.join(main, { 2: parts[0].bytes });
  const ok = names === '2MULTI.HO! 3MULTI.HO!' && held === '2 3' && !one.played && one.joined.join() === '2' && both.played && both.joined.join() === '2,3'
    && GF.decode(both.bytes).gms.year === year + 10 && both.files.length === 2 && forced.played && stale.joined.length === 0;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} play by mail: split ${names} (players ${held}); one file in: ${one.played ? 'played' : 'waits'}; both: ${both.played ? 'played to ' + GF.decode(both.bytes).gms.year : 'waits'}; forced: ${forced.played ? 'played' : 'waits'}; a stale file: ${stale.joined.length ? 'taken' : 'refused'}`);
}
// report 10, "updated to the year": the English 2.1 reads its year from the long at +4 and writes the word at +2 too; the German 2.0
// reads and writes only the word (FUN_0010dc66; its DEMARS.HO!, 23 Dec 2026). Either way it is this year's, so it opens the inbox
{
  const G = HO.newGame({ seed: 5, rules: 'amiga', computers: 1, humans: [{ name: 'Rover' }], size: 'small' });
  HO.endTurn(G);
  const res = [];
  for (const [w2, l4] of [[G.year, 0], [G.year, G.year]]) {
    const P = GF.parse(GF.fromGame(HO, G, {})), r = P.records.filter(x => x.tag === 'PLR').pop(), v = new DataView(r.body.buffer, r.body.byteOffset);
    v.setInt16(0x4d2, 3); const o = 0x4d4 + 2 * 0x32; for (let k = 0; k < 0x32; k++) v.setUint8(o + k, 0);
    v.setInt16(o, 10); v.setInt16(o + 2, w2); v.setInt32(o + 4, l4);
    const g = GF.toGame(HO, GF.build(false, P.records), { rules: 'amiga' }), me = HO.humans(g)[0];
    res.push((me.inbox || []).some(m => String(m.text).includes(String(G.year))));
  }
  const ok = res.every(Boolean);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} report 10's year: the 2.0's word at +2 ${res[0] ? 'read' : 'missed'}, the 2.1's long at +4 ${res[1] ? 'read' : 'missed'}`);
}
process.exit(bad ? 1 : 0);
