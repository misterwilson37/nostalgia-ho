#!/usr/bin/env node
// Playing a game on under another version's rules (js/switch-rules.js): for every two versions of each group, a game played in the one is
// switched to the other and back (nothing may have changed), and switched and played on there (every turn must go through, and what the
// new version keeps for itself must be there); then the versions a game mustn't be offered.
//   node tools/switch-check.js [turns before] [turns after]
'use strict';
const HO = require('../js/engine.js'), fs = require('fs'), path = require('path'); Object.assign(HO.DATA, require('../js/data.js'));
for (const f of fs.readdirSync(path.join(__dirname, '../js'))) if (/^(rules|ai)-.*\.js$|^languages\.js$/.test(f)) require('../js/' + f);
const S = require('../js/switch-rules.js'), HO2 = require('../js/ho2-save.js'), H4 = require('../js/ho4-save.js'), H5 = require('../js/ho5-save.js'), W = require('../js/ho2-write.js'), { open } = require('./save-compare-20.js'), before = +process.argv[2] || 18, after = +process.argv[3] || 25; let bad = 0, n = 0, saved = 0;
const WRITES = { 12: { bin: true }, mac20: { bin: true }, dos: {} };
const no = (what) => { bad++; console.log('BAD  ' + what); }, copy = (G) => HO.load(HO.save(G));
const sorted = (x) => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x;
const plain = (G) => { const g = JSON.parse(HO.save(G)); delete g.rulesWere; return g; };
const differ = (a, b, at = '') => { if (JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))) return []; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`.slice(0, 160)]; return [...new Set(Object.keys(a).concat(Object.keys(b)))].flatMap(k => differ(a[k], b[k], at + '.' + k)); };
const game = (rules, o, seed = 9) => { const G = HO.newGame(Object.assign({ seed, rules, size: 'medium', computers: 4, iq: 'smart', humans: [{ name: 'Ann' }, { name: 'Bob' }].slice(0, S.groupOf(rules) && S.groupOf(rules).id === '5' ? 1 : 2) }, S.groupOf(rules) && S.groupOf(rules).id === '5' ? { size: 'small' } : {}, o)); // (the Palm, iOS and Android take one person, the Palm 90 stars)
  for (const p of G.players) p.auto = p.human; for (let i = 0; i < before && !G.over; i++) HO.endTurn(G); if (!(HO.RULESETS[rules].autoStates || []).includes(rules)) for (const p of G.players) p.auto = false; /* (no Auto Play there to keep) */ return G.over ? game(rules, o, seed + 1) : G; }; // (one that is still going)
// (what a version keeps and another doesn't, gone after the way there and back: Compare Players' figures and the reports' places, 1.0 and 1.2)
const LOST = { cmp: 1, log20: 1 };
(async () => {
for (const g of S.GROUPS) for (const from of g.rules) {
  const G0 = game(from);
  for (const to of g.rules) if (to !== from) {
    n++; const at = `${from} to ${to}`, x = S.switchable(G0).find(v => v.id === to); if (!x) { no(at + ': not offered'); continue; } if (x.why) { no(`${at}: ${x.why}`); continue; }
    const A = S.switchRules(copy(G0), to), B = S.switchRules(copy(A), from), D = differ(plain(G0), plain(B)).filter(d => !Object.keys(LOST).some(k => new RegExp(`\\.${k}(\\.|:)`).test(d)) && !/^\.opts\.(rules|fast10|scouts10):/.test(d));
    if (D.length) no(`${at} and back: ` + D.slice(0, 4).join(' | '));
    // saved as the original's own file and opened again: the same players, stars, money and rules (1.2 begins every new game with one computer, and its files once couldn't hold more)
    if (WRITES[to]) try { const o = await W.write(copy(A), WRITES[to]), C = HO2.convert((await open(o.bytes)).game).G, sum = (G) => JSON.stringify([G.rules, G.year, G.stars.length, G.players.map(p => [p.name, p.savings, p.metal]).sort()]);
      if (sum(C) !== sum(A)) no(`${at}, saved and opened: ${sum(A).slice(0, 200)} -> ${sum(C).slice(0, 200)}`); saved++; } catch (e) { no(`${at}, saved and opened: ${e.message}`); }
    if (g.id === '4.0.5') try { const o = H4.compose(copy(A), null), C = H4.convert({ sh4: Uint8Array.from(o.data), rules: to }).G, sum = (G) => JSON.stringify([G.rules, G.year, G.stars.length, G.players.map(p => [p.name, p.savings, p.metal])]);
      if (sum(C) !== sum(A) || H4.ofWindows(Uint8Array.from(o.data)) !== (to === '405')) no(`${at}, saved and opened: ${sum(A).slice(0, 200)} -> ${sum(C).slice(0, 200)}`); saved++; } catch (e) { no(`${at}, saved and opened: ${e.message}`); }
    if (g.id === '5' && to === 'original') try { const o = H5.compose(copy(A), null), C = H5.convert({ name: 'x', ho5: Uint8Array.from(o.data) }).G, sum = (G) => JSON.stringify([G.rules, G.year, G.die5, G.stars.length, G.players.map(p => [p.name, p.savings, p.metal])]);
      if (sum(C) !== sum(A)) no(`${at}, saved and opened: ${sum(A).slice(0, 200)} -> ${sum(C).slice(0, 200)}`); saved++; } catch (e) { no(`${at}, saved and opened: ${e.message}`); }
    if (g.id === '5' && A.die5 == null) no(at + ': the wrong dice');
    if (A.rules !== to || HO.rules(A).id !== to) no(at + ': still the old rules');
    try { const T = HO.compareTable && HO.rules(A).compare ? HO.compareTable(A) : null; if (T && T.some((r, i) => A.players[i].alive && r.some(v => !Number.isFinite(v)))) no(at + ': Compare Players has no figures');
      const y = A.year; for (let i = 0; i < after && !A.over; i++) HO.endTurn(A); if (!A.over && A.year !== y + 10 * after) no(`${at}: stopped at ${A.year}`);
      const nan = JSON.stringify(A, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NOT A NUMBER' : v); if (nan.includes('NOT A NUMBER')) no(at + ': a figure is not a number'); } catch (e) { no(`${at}, played on: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
  }
}
// between the groups (BRIDGES: 4.0.5, Mac or Windows, and 5.0.5): what may differ after the way there and back is a turn's own workings, marks for the way back, and what the other keeps for itself
const OWN = /^\.(nextId|step405|bw301|big301|arr301|present301|pactPrev405|novaNow301|armFired301|armPrev301|scrapOver301|die5Was|opts4|opts5|pact405|seed5|at5|rsClock|scrapOver505|big505|battleAt505|arrivals505|visit505|surr505|armFired505|armFizzled505|miracle505|thrown505|bstage505|step505|dust505|pactPrev505|armPrev505|handovers|outNow405)(\.|:)|^\.opts\.(rules|density|size):|\.know\.\d+\.(x301\.(no|pop)|big505|by5|pop|battleOnly|est|x301)(\.|:)|\.ai\.(built|satShield|lastT|colOrder|budPrev|iq|auto|att)(\.|:)|\.players\.\d+\.(fleetOrder|out405|knows405|skill|st405|colOrder|refund505|outYear|outYear505|outNoted505|hx505|said505|hand505|told301)(\.|:)|\.fleets\.\d+\.(was5|arrived505|left301|colonists|delayed|stance|dstance)(\.|:)|\.r20:|\.(re|re4|re5)(\.|:)/;
for (const b of S.BRIDGES) for (const from of b.from) for (const to of b.to) for (const alliances of [false, true]) {
  n++; const at = `${from} to ${to}`, G0 = game(from, { alliances, luck: true, humans: [{ name: 'Ann' }, { name: 'Bob' }] }), x = S.switchable(G0).find(v => v.id === to), Up = to === 'original'; if (!x || x.why || x.across !== (Up ? 'up' : 'down')) { no(`${at}: ${x ? x.why || x.across : 'not offered'}`); continue; }
  try {
    const mine = (G) => G.fleets.filter(f => G.players[f.owner].human), bits = (G) => new Set(mine(G).flatMap(f => Object.keys(f.ships).map(id => (f.dstance || {})[id] || 0)));
    if (!Up) { // a fleet of two types with two attitudes, one of them late; it goes down as two, plays nothing and comes back as one
      const f = mine(G0).find(f => f.to == null && Object.keys(f.ships).length), d = G0.players[f.owner].designs.find(d => !d.scrapped && !f.ships[d.id] && d.type !== 'colony' && d.type !== 'satellite'); f.ships[d.id] = 2; const ids = Object.keys(f.ships); f.fuel = Math.min(...ids.map(id => HO.getDesign(G0, f.owner, +id).R)); f.dstance = { [ids[0]]: 5, [ids[1]]: 2 };
      const A = S.switchRules(copy(G0), to); if (A.fleets.some(f => Object.keys(f.ships).length !== 1 || f.dstance)) no(at + ': a fleet of several types, or with an attitude'); const ships = (G) => G.fleets.reduce((t, f) => t + Object.values(f.ships).reduce((a, b) => a + b, 0), 0); if (ships(A) !== ships(G0)) no(at + ': ships lost'); if (!S.remembers(A)) no(at + ': the attitudes are forgotten');
      const B = S.switchRules(copy(A), from), g = B.fleets.find(g => g.id === f.id); if (JSON.stringify(sorted(g.dstance)) !== JSON.stringify(sorted(f.dstance)) || JSON.stringify(sorted(g.ships)) !== JSON.stringify(sorted(f.ships)) || g.fuel !== f.fuel || B.fleets.length !== G0.fleets.length) no(`${at} and back: ${JSON.stringify(f)} -> ${JSON.stringify(g)}`);
    } else for (const [stance, want] of [['normal', [0]], ['offensive', [4]], ['defensive', [2]], ['random', [0, 2, 4]]]) { let k = 0; const A = S.switchRules(copy(G0), to, { stance, rnd: () => (k++ % 3) / 3 }), g = bits(A); if ([...g].sort().join() !== want.join()) no(`${at}, ${stance}: ${[...g]}`); if (A.fleets.some(f => !A.players[f.owner].human && f.dstance)) no(`${at}: a computer's ships changed`); }
    const A = S.switchRules(copy(G0), to, { stance: 'normal' }), B = S.switchRules(copy(A), from), D = differ(plain(G0), plain(B)).filter(d => !OWN.test(d)); if (D.length) no(`${at} and back: ${D.length}: ` + D.slice(0, 5).join(' | '));
    const o = Up ? H5.compose(copy(A), null) : H4.compose(copy(A), null), C = Up ? H5.convert({ name: 'x', ho5: Uint8Array.from(o.data) }).G : H4.convert({ sh4: Uint8Array.from(o.data), rules: to }).G, sum = (G) => JSON.stringify([G.rules, G.year, G.stars.length, G.fleets.length, G.players.map(p => [p.name, p.savings, p.metal, p.tech])]); if (sum(C) !== sum(A)) no(`${at}, saved and opened: ${sum(A).slice(0, 200)} -> ${sum(C).slice(0, 200)}`); saved++;
    const y = A.year; for (let i = 0; i < after && !A.over; i++) HO.endTurn(A); if (!A.over && A.year !== y + 10 * after) no(`${at}: stopped at ${A.year}`); if (JSON.stringify(A, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NOT A NUMBER' : v).includes('NOT A NUMBER')) no(at + ': a figure is not a number');
    if (!A.over) { const Z = S.switchRules(copy(A), from); for (let i = 0; i < 5 && !Z.over; i++) HO.endTurn(Z); } // (and home again after the turns played)
  } catch (e) { no(`${at}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
}
{ // a game of Mac 4.0.1's: by 4.0.5's rules while it is Windows', by its own again back on the Mac
  const G = game('mac405'); G.v401 = true; const A = S.switchRules(copy(G), '405'), a = !!A.v401, B = S.switchRules(A, 'mac405'); if (a || !B.v401 || B.was401) no('4.0.1 to Windows and back');
}
{ // what mustn't be offered
  const G = game('dos', { computers: 11 }), ten = S.switchable(G).find(v => v.id === '10'); if (!ten || !ten.why) no('13 players offered to 1.0'); if (S.switchable(G).some(v => v.id !== '10' && v.why)) no('13 players kept from a version that takes 20');
  const Q = game('10'), s = Q.stars.find(s => s.owner === 0), d = Q.players[0].designs.find(d => !d.scrapped); s.queue = Array.from({ length: 4 }, () => ({ did: d.id, n: 1 })); if (S.switchable(Q).some(v => !v.why)) no('a queue of four lines offered to a version with three');
  { const G = HO.newGame({ seed: 1, rules: 'original', computers: 3, size: 100, density: 25, humans: [{ name: 'Ann' }] }), x = S.switchable(G); if (G.stars.length <= 90 || !x.find(v => v.id === 'palm').why || x.some(v => v.id !== 'palm' && v.why)) no(`${G.stars.length} stars: only the Palm is in the way`); }
  if (S.switchable(game('original', { humans: [{ name: 'Ann' }, { name: 'Bob' }] })).some(v => !v.why && !v.across)) no('two people offered to a version for one');
  for (const id of ['301']) if (S.switchable(HO.newGame({ seed: 1, rules: id, computers: 2, humans: [{ name: 'Ann' }] })).length) no(id + ' is in a group'); // (3.0.1 stays alone)
  const O = game('dos'); O.online = {}; if (S.switchable(O).length) no('an online game offered');
}
console.log(bad ? `${bad} wrong` : `ok   ${n} switches, there and back and played on ${after} turns, ${saved} saved as the original's file and opened again`); process.exit(bad ? 1 : 0);
})();
