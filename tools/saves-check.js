#!/usr/bin/env node
// The originals' saved games written by the remake (js/ho2-write.js: Mac 1.2, Mac 2.0.1, Mac 3.0.1, Mac and Windows 4.0.5, DOS and Windows 2.0; docs/game-file-20.md, "There and back"), without the
// originals' files: games begun here are played, given orders, a build queue and messages, written, read back and compared, the read copy played on in the game's
// place, and an untouched one must come out byte for byte. A file of an original's can be named to go the same way.
//   node tools/saves-check.js [turns] [--only=<ruleset, or none for the files alone>] [--seed=<n>: that game of 5.0.5's alone] [files …]
'use strict';
const fs = require('fs'), path = require('path');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const HO2 = require('../js/ho2-save.js'), MAC = require('../js/ho-mac-save.js'), WR = require('../js/ho2-write.js'), H5 = require('../js/ho5-save.js'), HP = require('../js/ho-palm-save.js'), HI = require('../js/ho-ios-save.js'), { fields } = require('./save-compare-505.js');
const turns = +process.argv[2] || 24, A = process.argv.slice(3), files = A.filter(x => !x.startsWith('--')), only = (A.find(x => x.startsWith('--only=')) || '').slice(7), just = +(A.find(x => x.startsWith('--seed=')) || '').slice(7), EVERY = 4; let bad = 0;
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

async function open(bytes, name, as) { // -> the game, with its file kept in it, as the page's Open does
  let from = bytes, file = bytes; if (!HO2.is(bytes)) { const g = (await MAC.find(bytes, name)).games[0]; from = g.game; file = g.file; }
  const r = HO2.convert(from, { as }); await WR.keep(r.G, file); return { G: r.G, warn: r.warn.filter(w => /^battle|no words for|budget row|no record|a fleet of/.test(w)) };
}
// every difference between a game and its copy read back
function differ(G, B) {
  const out = [], no = (what, a, b) => { if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.length > 6) { const i = a.map((x, i) => i).filter(i => JSON.stringify(a[i]) !== JSON.stringify(b[i])); if (i.length) out.push(`${what} [${i}]: ${JSON.stringify(i.map(k => a[k]))} came back ${JSON.stringify(i.map(k => b[k]))}`); } else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${what}: ${JSON.stringify(a)} came back ${JSON.stringify(b)}`); }, R = (x, k = 1) => Math.round((x || 0) * k);
  const to = G.players.map(p => G.order20 ? B.order20.indexOf(G.order20[p.id]) : B.players.findIndex(q => q.name === p.name)), id = (x) => x == null || x < 0 ? -1 : to[x];
  no('year', G.year, B.year);
  G.stars.forEach((s, i) => { const t = B.stars[i], f = (x, own) => [x.name, own, R(x.metal), R(x.t, 10), R(x.g, 100)].concat(x.owner >= 0 ? [R(x.pop, 1000), R(x.oInc), R(x.yard), R(x.yardMetal), R(x.oSink), (x.queue || []).slice(0, 3).map(q => q.n)] : []); no('star', f(s, id(s.owner)), f(t, t.owner)); });
  for (const p of G.players) {
    const q = B.players[to[p.id]], D = [p, q].map(x => x.designs.filter(d => !d.scrapped)); if (!q) { no('player', p.name, null); continue; }
    const f = (x) => [x.name, R(x.savings), R(x.metal), R(x.oInc), R(x.oInterest), !!x.alive && !x.surrendered, Object.values(x.tprog).slice(0, 5).map(v => R(v)), HO.TECHS.map((k, i, L) => R(x.talloc[k] / (L.reduce((a, k) => a + x.talloc[k], 0) || 1), 1000)), x.alive && !x.surrendered ? [R(x.budget.savings, 1000), R(x.budget.tech, 1000), HO.colonies(x === p ? G : B, x.id).map(s => R(x.budget.col[s.id], 1000))] : 0, Object.values(x.chg || { a: 0, b: 0, c: 0 }).map(v => R(v)).sort()]; no('player', f(p), f(q));
    if (!p.human && p.ai) no('computer', ...[p, q].map(x => [/405/.test(G.rules) ? '' : x.iq].concat(Object.entries(x.ai ? { ...x.ai, ...x.ai.tw, tw: 0, built: 0, lastT: 0, ...(x.alive ? null : { ev: 0 }) } : {}).map(e => e.join(' ')).sort()))); // (ev, of one who is out: the last things it heard, which nobody will answer; built: counted within a turn, 3.0.1; lastT, 4.0.5's last ship built of each class, is the remake's note, made again each turn; 4.0.5's computers each have their own level, ai.iq, beside the game's)
    no('ship types', ...D.map(L => L.map(d => [d.name, d.type, d.R, d.V, d.W, d.S, d.M])));
    no('fleets', ...[[G, p, D[0]], [B, q, D[1]]].map(([g, x, L]) => g.fleets.filter(f => f.owner === x.id && HO.fleetCount(f) > 0).map(f => { const st = (f.to != null ? [f.to] : f.dest != null ? [f.dest] : []).concat(f.path || []), k = Object.keys(f.ships)[0]; return [f.star, L.findIndex(d => d.id === +k), f.ships[k], R(f.fuel), st[0], st[st.length - 1], f.colonists > 0].join(); }).sort()));
    no('messages', ...[[p, id], [q, x => x]].map(([x, m]) => (x.outbox || []).map(o => [m(o.from), typeof o.to === 'number' ? m(o.to) : o.to, /405/.test(G.rules) ? o.code === 0x410 || o.code === 0x411 || o.code === 0x41a ? m(o.a) : o.a : o.code >= 0x40e && o.code <= 0x40f ? m(o.a) : o.a, o.code])));
    no('gifts', ...[[G, p, id], [B, q, x => x]].map(([g, x, m]) => (g.gifts || []).filter(e => e.from === x.id).map(e => [m(e.to), R(e.money), R(e.metal)])));
    no('friends', ...[[p, id], [q, x => x]].map(([x, m]) => [(x.allies || []).map(m).sort(), (x.buddies || []).map(m).sort()]));
    no('stars known', ...[[p, id], [q, x => x]].map(([x, m]) => G.stars.map(s => { const k = x.know[s.id] || {}; return k.explored ? [m(k.owner), R(k.metal), R(k.g, 100), R(k.t, 10), k.seen] : 0; })));
    if (p.human) { // (1.2F's file keeps an exploring report's temperature in tenths of a °C: compared as the version prints it)
      const inC = (t) => HO.rules(G).id !== '12' ? t : t.replace(/Temp: (-?)(\d+)\.(\d)°F/, (x, s, a, b) => 'Temp: ' + Math.trunc(((s ? -1 : 1) * (+a * 10 + +b) - 324) * 5 / 9) + ' tenths of a °C');
      const L = [[G, p], [B, q]].map(([g, x]) => (x.reportLog || []).concat(x.inbox).map(m => { const b = /405|301/.test(G.rules) && m.battle != null && g.battles.find(b => b.id === m.battle); return inC(m.text) + (b ? ` [the battle at ${g.stars[b.star].name}, ${b.year}, ${b.rounds.length} rounds]` : ''); }));
      const n = Math.min(/405/.test(G.rules) ? 68 : 38, L[0].length, L[1].length); no('reports', ...L.map(x => x.slice(-n))); if (L[0].length < (/405/.test(G.rules) ? 80 : 40)) no('reports', L[0].length, L[1].length); }
  }
  for (const b of G.battles.filter(b => b.sides && b.sides.length === 2 && b.year >= G.year - 500)) { const c = B.battles.find(c => c.star === b.star && c.year === b.year && c.duel === b.duel && String(c.sides) === String(b.sides.map(id))); no(`battle ${b.year} at ${G.stars[b.star].name}`, b.sides.map(z => b.survivors[z] || 0).concat(b.rounds.length), c && c.sides.map(z => c.survivors[z] || 0).concat(c.rounds.length)); }
  return out;
}
function orders(G, t) { // what a person does: up to three kinds queued, a message, a far fleet
  const p = G.players[0], L = p.designs.filter(d => !d.scrapped); if (!p.alive || !L.length) return;
  const v5 = /^(original|palm|ios|android)$/.test(G.rules), v4 = v5 || /405/.test(G.rules), v3 = v4 || G.rules === '301'; // (no build queues, and its messages' codes start at 0x40a; 4.0.5's at 0x40e, and they go to a group too, and gifts with them)
  if (v4 && G.players.length > 1 && t % 8 === 4) { (G.gifts = G.gifts || []).push({ from: 0, to: 1, money: 0, metal: 7 }); p.metal -= 7; p.giftsThisTurn = 1; }
  if (v3) { const sum = HO.TECHS.reduce((a, k) => a + p.talloc[k], 0); for (const k of HO.TECHS) p.talloc[k] /= sum; } // (as the page keeps them)
  if (!v3) HO.colonies(G, 0).forEach((s, i) => { s.queue = [0, 1, 2].slice(0, 1 + i % 3).map(k => ({ did: L[(i + k) % L.length].id, n: 1 + k })); s.yardDid = s.queue[0].did; });
  if (!p.outbox) for (let k = 0; k <= t % 3; k++) HO.sendCanned(G, 0, { to: v4 && k === 2 && G.rules !== 'palm' ? 'all' : 1 + k % (G.players.length - 1), a: k ? 1 : 3, code: v5 ? 0x417 + k : (v4 ? 0x40e : v3 ? 0x40a : 0x40c) + (k ? 2 : 0) });
  let far = null; for (const f of G.fleets) if (f.owner === 0 && f.star != null && f.dest == null && !f.sat) for (const s of G.stars) { const r = HO.RULESETS.dos.findRoute(G, f, s.id); if (r && r.length > 1 && (!far || r.length > far.r.length)) far = { f, s, r }; }
  if (far) HO.orderMove(G, far.f, far.s.id);
}
async function run(name, G, win) {
  const errs = []; let n = 0, size = 0;
  for (let t = 0; t <= turns; t++) {
    if (t % EVERY === 0 || G.over) {
      if (t && !G.over) orders(G, t); const o = await WR.write(G, { win }); size = o.bytes.length; n++;
      const { G: B, warn } = await open(o.bytes, 'x', G.order20 ? G.order20[0] : undefined);
      for (const e of differ(G, B).concat(warn, o.warn.map(w => 'left out: ' + w))) errs.push(`${G.year} ${e}`);
      const again = await WR.write(B), F = o.file; if (F ? !same(again.file.data, F.data) || !same(again.file.rsrc, F.rsrc) : !same(again.bytes, o.bytes)) errs.push(`${G.year} not the same file when nothing was touched`);
      if (t) G = B; if (G.over) break;
    }
    for (const p of HO.humans(G)) p.auto = true; HO.endTurn(G); for (const p of HO.humans(G)) p.auto = false;
  }
  if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${name}: written and read ${n} times to ${G.year}, ${size} bytes`); for (const e of errs.slice(0, 6)) console.log('     ' + e.slice(0, 400));
}
(async () => {
  for (const [rules, win] of Object.keys(WR.KINDS).map(k => [k]).concat([['dos', true]])) for (const seed of [3, 77]) if (!only || only === rules) { const G = HO.newGame({ seed, rules, computers: 3, humans: [{ name: 'Rover' }], size: 'medium', iq: 'smart' }); G.opts.galaxy = 'Test Way';
    if (seed === 77) for (const p of G.players) if (!p.human) Object.assign(p.tprog, { range: 1001, speed: 501 }), Object.assign(p.tech, { range: 10, speed: 5 }); // (late technology: a computer then moves its research shares, whose sum leaves 1000)
    await run(`${rules}${win ? ' (Windows)' : ''} seed ${seed}`, G, win); }
  // the 2.0 group: a password lies in the file letter by letter, and Auto Play as state 3 (a pair of letters swapped both ways read back well here, and 2.0.1 refused the word: 24 Dec 2026)
  for (const rules of ['12', 'mac20', 'dos']) if (!only || only === rules) {
    const G = HO.newGame({ seed: 5, rules, computers: 1, size: 'small', humans: [{ name: 'Rover' }, { name: 'Kit' }] }), errs = []; HO.endTurn(G); G.players[0].pw = 'secret'; G.players[1].auto = true; const o = await WR.write(G);
    if (o.file) { const k = Buffer.from(MAC.plain(o.file.data.subarray(0, 0x61a), 0)).toString('hex', 0x156 + 9, 0x156 + 18); if (k !== '067365637265740000') errs.push('the password in the file: ' + k); } // (the first person comes after the one computer; a Pascal string)
    const { G: B } = await open(o.bytes, 'x', G.order20 ? G.order20[0] : undefined), by = (n) => B.players.find(p => p.name === n) || {}; if (by('Rover').pw !== 'secret' || by('Rover').auto || !by('Kit').auto) errs.push('read back: ' + [by('Rover').pw, by('Rover').auto, by('Kit').auto]);
    if (errs.length) bad++; console.log(errs.length ? 'BAD ' : 'ok  ', `${rules}: a password and Auto Play`); errs.forEach(e => console.log('     ' + e));
  }
  // "Just mark me done every turn" (state 2), and the game's own -1 in 2000, which makes the originals ask before the first year ends (CreateGalaxy @e0004; 0 from then on): 24 Dec 2026, from two Macs in one game
  for (const rules of ['12', 'mac20', 'dos']) if (!only || only === rules) {
    const G = HO.newGame({ seed: 6, rules, computers: 1, size: 'small', humans: [{ name: 'Rover' }, { name: 'Kit' }] }), errs = [], waits = async () => (await require('./save-compare-20.js').open(new Uint8Array((await WR.write(G)).bytes))).records.GMS1.readInt16LE(0xc);
    if (await waits() !== -1) errs.push('2000: not marked as waiting to start'); HO.endTurn(G); if (await waits() !== 0) errs.push('2010: still marked as waiting'); G.players[1].autoMark = true; const o = await WR.write(G);
    const { G: B } = await open(o.bytes, 'x', G.order20 ? G.order20[0] : undefined), by = (n) => B.players.find(p => p.name === n) || {}; if (!by('Kit').autoMark || by('Kit').auto || by('Rover').autoMark) errs.push('read back: ' + [by('Kit').autoMark, by('Kit').auto, by('Rover').autoMark]);
    if (errs.length) bad++; console.log(errs.length ? 'BAD ' : 'ok  ', `${rules}: marked done every turn, and a game not begun`); errs.forEach(e => console.log('     ' + e));
  }
  // Mac 4.0.1's kind of the file (js/ho4-save.js moved401), which this tool's games are never saved as: found on a disk and as a bare fork, read, handed back as it was, and still 4.0.1's after a turn
  if (!only || only === 'mac405') {
    const HO4 = require('../js/ho4-save.js'), errs = [], G = HO.newGame({ seed: 4, rules: 'mac405', size: 'medium', computers: 3, iq: 'average', humans: [{ name: 'Ann' }] }); for (let i = 0; i < 6; i++) HO.endTurn(G);
    const f = (await WR.write(G)).file, old = HO4.moved401(f.data, false), disk = MAC.disk({ name: 'Old', type: f.type, creator: f.creator, data: old, rsrc: new Uint8Array(0) }, 'Old');
    for (const [how, u] of [['a disk', disk], ['a bare fork', old]]) try {
      const x = (await MAC.find(u, 'Old')).games[0]; if (!x || !x.game.v401 || x.game.rules !== 'mac405' || x.year !== G.year) { errs.push(`${how}: not found as 4.0.1's of ${G.year}`); continue; }
      const { G: g } = HO2.convert(x.game); await WR.keep(g, x.file); if (!same((await WR.write(g)).file.data, old)) errs.push(`${how}: not the same bytes`);
      HO.endTurn(g); const w = await WR.write(g), y = (await MAC.find(w.bytes, w.name)).games[0]; if (!y || !y.game.v401 || y.year !== G.year + 10) errs.push(`${how}: after a turn, not 4.0.1's any more`);
    } catch (e) { errs.push(`${how}: ${e.message}`); }
    if (errs.length) bad++; console.log(errs.length ? 'BAD ' : 'ok  ', "mac405: Mac 4.0.1's kind of the file"); errs.forEach(e => console.log('     ' + e));
  }
  // who is out is told once: the program tells it as a player opens the turn, the remake as the turn ends, so its file must say it has been told (+0x58)
  for (const rules of ['301', '405', 'mac405']) if (!only || only === rules) {
    const G = HO.newGame({ seed: 9, rules, size: 'medium', computers: 3, humans: [{ name: 'Ann' }, { name: 'Bob' }] }); for (let i = 0; i < 4; i++) HO.endTurn(G); G.players.filter(p => !p.human).slice(0, 2).forEach(p => { p.surrenderTo = 0; }); HO.endTurn(G);
    const w = await WR.write(G), g = HO2.convert((await MAC.find(w.bytes, w.name)).games[0].game).G, told = (g) => [0, 1].map(i => g.players[i].inbox.filter(m => /eliminated/.test(m.text)).length).join(), okay = told(G) === '2,2' && told(g) === '2,2';
    if (!okay) bad++; console.log(`${okay ? 'ok  ' : 'BAD '} ${rules}: who is out is told once (${told(G)} in the game, ${told(g)} from its file)`);
  }
  // Mac 5.0.5 (js/ho5-save.js): written from nothing, then over the file each time, read back, and a turn played in both: every field the same (tools/save-compare-505.js), the dice too
  // the Palm's three databases the same way (js/ho-palm-save.js), which keep no graph, and the iOS and Android apps' one file (js/ho-ios-save.js)
  for (const [seed, shape, humans, rules = 'original'] of [[3, 'circle', 1], [77, 'spiral', 1], [12, 'ring', 2], [40, 'cluster', 1], [3, 'circle', 1, 'palm'], [78, 'spiral', 1, 'palm'], [40, 'cluster', 1, 'palm'], [3, 'circle', 1, 'ios'], [79, 'spiral', 1, 'ios'], [40, 'cluster', 1, 'android']]) if ((!only || only === rules) && (!just || just === seed)) {
    let G = HO.newGame({ seed, rules, computers: 5 - humans, humans: [{ name: 'Rover' }, { name: 'Spot', female: true }].slice(0, humans), size: 25, density: 10, shape, iqNum: 100, cstart: 'iq', start: 'normal', luck: true, alliances: true, novas: true }), K = null, n = 0, size = 0; const errs = []; G.opts.galaxy = 'Test Way';
    const palm = rules === 'palm', app = /^(ios|android)$/.test(rules), write = (G, K) => { if (app) { const o = HI.compose(G, K); return { data: o.bytes, warn: o.warn, same: o.same }; } const o = palm ? HP.compose(G, K) : H5.compose(G, K); return palm ? { data: HP.box(o.set), warn: o.warn, same: o.same } : o; }, read = (data) => app ? HI.convert({ name: 'x', ios: data, rules }) : palm ? HP.convert({ name: 'x', palm: HP.unbox(data) }) : H5.convert({ name: 'x', ho5: data }), was = (data) => app ? { own: data, data: HI.toMac(data), G: read(data).G } : palm ? { set: HP.unbox(data), data: HP.toMac(HP.unbox(data)), G: read(data).G } : { data, G: read(data).G }, blank = (v) => v == null || /^(-|0|null|false|\{\}|\[\]|\{"metal":0,"money":0,"income":0\})$/.test(v), diff = (A, B, what) => { const a = fields(A), b = fields(B); a.no505 = a.no505 === '-' ? '1' : a.no505; for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) if (a[k] !== b[k] && !(palm && / graph$/.test(k)) && !(blank(a[k]) && blank(b[k]))) errs.push(`${A.year} ${what}${k}: ${a[k]} | ${b[k]}`); };
    for (let t = 0; t <= turns; t++) {
      if (t && !G.over) orders(G, t);
      const o = write(G, K), { G: B, warn } = read(o.data); n++; size = o.data.length; for (const w of o.warn.concat(warn)) errs.push(`${G.year} ${w}`); diff(G, B, ''); if (G.over) break;
      if (!write(read(o.data).G, was(o.data)).same) errs.push(`${G.year} not the same file when nothing was touched`);
      const auto = t % 5 !== 2, play = (g) => { for (const p of HO.humans(g)) p.auto = auto; HO.endTurn(g); for (const p of HO.humans(g)) p.auto = false; }; play(B); play(G); diff(G, B, 'played on: ');
      if (t % 3 === 1) { G = B; K = was(o.data); } else if (t % 3 === 2) K = null;
    }
    if (palm) { const w = await HP.write(G), x = HP.find(await MAC.files(w.bytes, w.name)).games[0], g = x && await HP.keep(HP.convert(x.game).G, x.file), v = g && (await HP.write(HO.load(HO.save(g)))); if (!v || !same(v.bytes, w.bytes)) errs.push('by way of the page: not the same file'); }
    else if (app) { const w = await HI.write(G), x = HI.find(await MAC.files(w.bytes, w.name)).games[0], g = x && await HI.keep(HI.convert(Object.assign(x.game, { rules })).G, x.file), v = g && (await HI.write(HO.load(HO.save(g)))); if (!v || !same(v.bytes, w.bytes)) errs.push('by way of the page: not the same file'); }
    else { const w = await H5.write(G, MAC), x = (await H5.find(w.bytes, w.name, MAC.files)).games[0], g = x && await H5.keep(read(x.game.ho5).G, x.file), v = g && (await H5.write(HO.load(HO.save(g)), MAC)); 
if (!v || !same(x.file.data, w.file.data) || !same(v.file.data, w.file.data)) errs.push('by way of the page: not the same file'); } // (on its disk, found there, opened, saved in the browser and written again)
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${rules} seed ${seed}, ${shape}, ${humans} playing: written, read and played on ${n} times to ${G.year}, ${size} bytes`); for (const e of errs.slice(0, 6)) console.log('     ' + e.slice(0, 400));
  }
  // the two 4.0.5s open each other's games: the History left behind as the program does, or kept (the patch's crossHistory), and back again
  for (const rules of ['405', 'mac405']) if (!only || only === rules) {
    const G = HO.newGame({ seed: 3, rules, computers: 3, humans: [{ name: 'Rover' }], size: 'medium', iq: 'smart' }); G.opts.galaxy = 'Test Way'; for (let t = 0; t < 20; t++) { orders(G, t); HO.endTurn(G); }
    const w = await WR.write(G), x = (await MAC.find(w.bytes, w.name)).games[0], other = rules === '405' ? 'mac405' : '405', errs = [], read = async (x) => { const r = HO2.convert(x.game, {}); await WR.keep(r.G, x.file); return r.G; };
    const A = await read(x), K = await read(MAC.cross(x, true)), D = await read(MAC.cross(x, false)), hist = (g) => g.players[0].hist.length, rounds = (g) => String(g.battles.map(b => [b.year, b.star, b.rounds.length]));
    if (K.rules !== other || D.rules !== other) errs.push('the rules'); if (!A.battles.length || rounds(K) !== rounds(A) || hist(K) !== hist(A)) errs.push(`kept: battles ${A.battles.length} -> ${K.battles.length}, graph ${hist(A)} -> ${hist(K)}`);
    if (D.battles.length || hist(D)) errs.push('left behind: some of it came along');
    for (const g of [K, D]) { HO.endTurn(g); const v = await WR.write(g), y = (await MAC.find(v.bytes, v.name)).games[0]; if (y.game.rules !== other) errs.push('written, it reads as the other program\'s'); errs.push(...differ(g, await read(y))); const z = await read(MAC.cross(y, true)); if (z.rules !== rules || rounds(z) !== rounds(await read(y))) errs.push('back again'); }
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${rules} opened by ${other}: ${A.battles.length} battles`); for (const e of errs.slice(0, 6)) console.log('     ' + e.slice(0, 400));
  }
  // what was typed (4.0.5's Chat Window: docs/405-chat.md): the last twenty lines are in the file, the oldest line's place taken by the next; an empty one, accents, 240 characters, one typed before the game began; Mac 4.0.1's kind of the file too
  for (const rules of ['405', 'mac405']) if (!only || only === rules) {
    const H = require('../js/ho4-save.js'), G = HO.newGame({ seed: 9, rules, computers: 2, humans: [{ name: 'Ann' }, { name: 'Bert' }], size: 'small' }), errs = [], T = ['from the lobby', 'howdy', ' ', 'été', 'x'.repeat(rules === '405' ? 239 : 240), 'é' + 'y'.repeat(150), 'LOL :-)'], text = (g) => (g.chat405 || []).map(l => l.seat + ':' + l.text).join('|');
    const back = async (g) => { const w = await WR.write(g), x = (await MAC.find(w.bytes, w.name)).games[0], r = HO2.convert(x.game, {}).G; await WR.keep(r, x.file); return r; }, add = (g, L) => { for (const t of L) { const l = (g.chat405 || []).slice(-1)[0]; g.chat405 = (g.chat405 || []).concat([{ n: l ? l.n + 1 : 1, seat: t === T[0] ? 101 : (l ? l.n : 0) % 2, text: t }]).slice(-20); } };
    add(G, T); let g = await back(G); if (text(g) !== text(G)) errs.push('a new file: ' + text(g)); const w0 = await WR.write(g), w1 = await WR.write(HO.load(HO.save(g))); if (!same(w0.bytes, w1.bytes)) errs.push('nothing said since, and not the same file');
    add(g, [...Array(17).keys()].map(i => 'more ' + i)); HO.endTurn(g); const h = await back(g); if (text(h) !== text(g) || h.chat405.length !== 20) errs.push('seventeen more, over a turn: ' + text(h)); add(h, ['one more']); const k = await back(h); if (text(k) !== text(h)) errs.push('and one: ' + text(k));
    { const w = await WR.write(G), u = Uint8Array.from((await MAC.find(w.bytes, w.name)).games[0].game.sh4); u[3] = 9; const r = await MAC.find(u, 'Start.Ho!'); if (r.games.length !== 1) errs.push('not known by itself, people having joined nine times'); }
    if (rules === '405') { // (what follows a long line in the program's own file is kept as it is; one of ours has what the running program had: js/rules-405.js LEFT)
      const R = HO.RULESETS['405'].typedChat, say = (l, g) => R.say(R.line(l, { me: 0, name: () => '?', tl: (t) => t }), true, l, g)[0], z = HO.newGame({ seed: 9, rules, computers: 2, humans: [{ name: 'Ann' }, { name: 'Bert' }], size: 'small' }); z.chat405 = [{ n: 1, seat: 0, text: 'x'.repeat(128), tail: [83, 200, 1] }, { n: 2, seat: 0, text: 'y'.repeat(143) }, { n: 3, seat: 0, text: 'é' + 'y'.repeat(150) }];
      const q = await back(z), end = q.chat405.map(l => say(l, q).replace(/([xy])\1+/, '$1')).join('|'); if (end !== 'You: ▮xSÈ▮|You: ▮y▮▮|You: éy') errs.push('behind a long line: ' + end); if ('tail' in q.chat405[1]) errs.push('the usual is kept as if it were not');
    }
    if (rules === 'mac405') { const u = H.compose(k, null).data, r = HO2.convert({ name: 'Old', sh4: H.moved401(u, false), rules }, {}).G; if (text(r) !== text(k)) errs.push('Mac 4.0.1: ' + text(r)); }
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${rules}: the lines typed`); for (const e of errs) console.log('     ' + e.slice(0, 300));
  }
  // a network game saved before one machine had worked the new year out (js/ho4-save.js early, unstick; the patch's earlySave): the new year's file with one player's record of the year before. Known for what it is, and mended it goes on; the whole file raises nothing
  for (const rules of ['405', 'mac405']) if (!only || only === rules) {
    const H4 = require('../js/ho4-save.js'), G = HO.newGame({ seed: 9, rules, computers: 2, humans: [{ name: 'Ann' }, { name: 'Bob' }], size: 'medium', iq: 'smart' }), errs = []; G.opts.galaxy = 'Test Way'; for (let t = 0; t < 12; t++) { orders(G, t); HO.endTurn(G); }
    const sh = async () => (await MAC.find(...(w => [w.bytes, w.name])(await WR.write(G)))).games[0].game.sh4, A = await sh(), was = G.year; orders(G, 1); HO.endTurn(G); const B = await sh(), a = new DataView(A.buffer, A.byteOffset), u = Uint8Array.from(B), d = new DataView(u.buffer);
    const i = G.players.filter(p => !p.human).length + 1, at = (v) => v.getInt32(0x170) + v.getInt32(0x174) * i, n = a.getUint16(0x86 + 10 * i); // (the computers come first in the file: the second person)
    u.fill(0, at(d), at(d) + d.getInt32(0x174)); u.set(A.subarray(at(a), at(a) + n), at(d)); d.setUint16(0x86 + 10 * i, n); d.setInt16(at(d) + 2, was + 1); d.setInt16(0x84 + 10 * i, was + 1); d.setInt16(0x5a, was); d.setInt16(0x5c, 0);
    if (H4.early(A) || H4.early(B)) errs.push('a whole file taken for a stuck one'); const E = H4.early(u), m = H4.unstick(u); if (!E || E.year !== G.year || E.late.length !== 1) errs.push(`not known: ${E && [E.year, E.names]}`); if (H4.early(m)) errs.push('mended, and still stuck');
    const g = HO2.convert({ sh4: m, rules }, {}).G; if (g.year !== G.year) errs.push('the year'); for (const p of g.players) if (String([...p.colOrder].sort()) !== String(g.stars.filter(s => s.owner === p.id).map(s => s.id).sort())) errs.push(`${p.name}: colonies ${p.colOrder}`);
    for (let t = 0; t < 10 && !g.over; t++) { orders(g, t); HO.endTurn(g); } if (!g.over && g.year <= G.year) errs.push('it does not go on');
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${rules}: saved too early, ${E && E.names} left behind, mended, on to ${g.year}`); for (const e of errs.slice(0, 6)) console.log('     ' + e.slice(0, 400));
  }
  // the names scrapped types leave behind the list, which a new type can't take (p.oldNames), and a report of every level of every technology (Windows 4.0.5's Shields 20 has no name)
  for (const rules of ['12', 'mac20', 'dos', '301', '405', 'mac405']) if (!only || only === rules) {
    const G = HO.newGame({ seed: 5, rules, computers: 3, humans: [{ name: 'Ann' }], size: 'medium', iq: 'smart' }), errs = []; let behind = 0, reps = 0; G.opts.galaxy = 'Test Way';
    const back = async (g) => { const w = await WR.write(g), x = HO2.is(w.bytes) ? { game: w.bytes, file: w.bytes } : (await MAC.find(w.bytes, w.name)).games[0], r = HO2.convert(x.game, {}).G; await WR.keep(r, x.file); return r; }, old = (g) => g.players.map(p => { const L = (p.oldNames || []).slice(); while (L.length && !L[L.length - 1]) L.pop(); return p.name + ':' + L; }).sort().join('|');
    let g = G; for (let t = 0; t < 40 && !g.over; t++) { for (const p of g.players) if (t % 4 === 1) { const d = p.designs.find(d => !d.scrapped); if (d && p.designs.filter(d => !d.scrapped).length > 3) d.scrap301 = true; } HO.endTurn(g); if (t % 5 === 4) { behind += g.players.reduce((n, p) => n + (p.oldNames || []).filter(Boolean).length, 0); const r = await back(g); if (old(r) !== old(g)) errs.push(`${g.year}: ${old(g)} read as ${old(r)}`); g = r; } }
    if (!behind) errs.push('no type was scrapped'); if (/405/.test(rules)) { const p = g.players.find(p => p.human); for (const k of ['range', 'speed', 'weapons', 'shields', 'mini']) for (let L = 17; L < 21; L++) { p.inbox = []; const t = `You now have ${HO.techName405(g, k, L)} ${{ range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shield', mini: 'Miniaturization' }[k]} Technology (${L}).`; const r = require('../js/ho4-save.js'); if (!r._.recordOf(g, p, { text: t }, {}, () => null)) errs.push('not written: ' + t); else reps++; } }
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${rules}: ${behind} names behind the types${reps ? `, ${reps} technology reports` : ''}`); for (const e of errs.slice(0, 6)) console.log('     ' + e.slice(0, 300));
  }
  // the passwords of 2.0's files (header +0x156 + 9i): written, read back, one changed alone, and a game that doesn't know them (saved before the remake read them) leaves the file's
  for (const [rules, win] of [['dos', false], ['dos', true], ['mac20', false]]) if (!only || only === rules) {
    const G = HO.newGame({ seed: 5, rules, computers: 2, humans: [{ name: 'Ann' }, { name: 'Bénard' }], size: 'small' }), errs = []; G.players[0].pw = 'Secret12'; G.players[1].pw = 'été';
    const back = async (g) => { const w = await WR.write(g, { win }); if (rules === 'dos') { const r = HO2.convert(w.bytes, {}).G; await WR.keep(r, w.bytes, {}); return r; } const x = (await MAC.find(w.bytes, w.name)).games[0], r = HO2.convert(x.game, {}).G; await WR.keep(r, x.file, {}); return r; }, pws = (g) => HO.humans(g).map(p => p.pw).join('|');
    let g = await back(G); if (pws(g) !== 'Secret12|été') errs.push('written and read: ' + pws(g)); g.players.find(p => p.human).pw = 'new'; g = await back(g); if (pws(g) !== 'new|été') errs.push('one changed: ' + pws(g));
    for (const p of g.players) delete p.pw; HO.endTurn(g); g = await back(g); if (pws(g) !== 'new|été') errs.push('not known to the game: ' + pws(g));
    if (errs.length) bad++; console.log(`${errs.length ? 'FAIL' : 'ok  '} ${win ? 'win20' : rules}: passwords`); for (const e of errs) console.log('     ' + e);
  }
  // a game read from 3.0.1's or 4.0.5's file and written afresh, without that file (its copy gone from the browser): the person's reports are all still there (they weren't until 24 Dec 2026)
  for (const [rules, H, key] of [['301', require('../js/ho3-save.js'), 'sh3'], ['mac405', require('../js/ho4-save.js'), 'sh4'], ['405', require('../js/ho4-save.js'), 'sh4']]) if (!only || only === rules) {
    const G = HO.newGame({ seed: 9, rules, computers: 2, humans: [{ name: 'Ann' }], size: 'small' }), read = (d) => H.convert({ name: 'x', [key]: Uint8Array.from(d), rules }).G, said = (g) => g.players.filter(p => p.human).flatMap(p => p.reportLog.concat(p.inbox).map(m => m.text)).join('|');
    for (let t = 0; t < 12; t++) { orders(G, t); HO.endTurn(G); } const a = read(H.compose(G, null).data), b = read(H.compose(a, null).data), n = said(a).split('|').length, ok = n > 12 && said(a) === said(b);
    if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${rules}: written afresh, ${n} reports kept`);
  }
  for (const f of files) await run(path.basename(f), (await open(new Uint8Array(fs.readFileSync(f)), path.basename(f))).G);
  if (bad) { console.error(`${bad} game(s) did not come back as they went`); process.exit(1); }
})();
