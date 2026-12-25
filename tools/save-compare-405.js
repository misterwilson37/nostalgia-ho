#!/usr/bin/env node
// One turn in Mac 4.0.5 against the same turn in the remake (docs/game-file-20.md, "Comparing games exactly"); tools/save-compare.js is 3.0.1's.
//   node tools/save-compare-405.js <F> <save of year T> <save of year T+10> [more saves in a row...] [--pairs] [--only=<regexp>] [--max=<lines>] [--quiet]
// The saves are 4.0.5's own (the data fork), from a copy of the program whose RND(a, b) always gives a + (b - a + 1) * F / 32768 (the private repo's emulators/system75/ho-save/pinned-405/). Two callers keep
// the program's generator: the four radical cards (dealt until they differ) and the seed of each battle. The remake opens the first save, its dice pinned the same and those two drawn from the generator at the
// saved galaxy's seed, plays the turn, writes the save, and every field is set against the second file's, the generator's seed too.
// --at=<name>: who was at the screen as the turn was played (of several people; the planet pictures go by their home). --at=<name>+<name>: these at Macs of their own on a network: each one's pictures by their own home, or <name>@mac405 or @405: what sort of machine, see net(); a second file that isn't there: the turn is played all the same), the computers' by the home of whichever of them played the turn (the file doesn't say who).
// --rules=mac405 or 405: which program worked out the turn, when the file can't say (Macs and Windows PCs in one network game: the machine that does the update plays it by its own rules).
// --day=<n>: the turns were played on that day of December, not the 24th (on the 25th every colony has another picture).
// --bw: the program ran in black and white, where a colony of Peter's or Howard's has the usual picture.
// HOOK=<file>: a function (G, HO, i) called before each turn. Not compared, as the harness can't know them or the program never reads them again: a fleet's byte 8, a type's +0x20, a budget row's colour, the metal recovered this turn (+0x20), a computer's reports it never answers, the reports of a
// computer that is out, and the length in turns a fleet with nowhere to go keeps from its last route.
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const REPO = process.env.REPO || path.join(__dirname, '..'), F = +process.argv[2]; const PIN = F / 32768;
{ const D = Date, DAY = +(process.argv.find(a => a.startsWith('--day=')) || '--day=24').slice(6); global.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(2026, 11, DAY, 12); } }; } // (the day the kept saves were made: on 25 December every colony has another picture, in the program and here)
const js = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => {
  const b = path.basename(f); if (b !== 'engine.js' && b !== 'rules-405.js') return js(m, f); let s = fs.readFileSync(f, 'utf8'); const put = (o, n) => { if (s.split(o).length !== 2) throw Error(o); s = s.replace(o, () => n); };
  if (b === 'engine.js') { put('const RI = (G, a, b) => ', 'const RI = (G, a, b) => global.PIN != null && global.MAC && (b - a + 1) * global.PIN * 32768 >= 4294967296 ? a + Math.floor((b - a + 1) * global.PIN * 32768 % 4294967296 / 32768) : '); /* (the patched Macs' product is kept in 32 bits: patch405.py, patch401.py; the Windows one in 64) */ put('function rngNext(G) {', 'function rngNext(G) { if (global.PIN != null) return global.PIN;'); }
  else {
    put('const seed = RI(G, 0, 65535) + RI(G, 0, 65535) * 65536;', 'const seed = global.PIN != null ? global.LCG() >>> 0 : RI(G, 0, 65535) + RI(G, 0, 65535) * 65536;');
    put('let r = RI(G, 0, 99), i = 0;', 'let r = global.PIN != null ? (global.LCG() >>> 12) % 100 : RI(G, 0, 99), i = 0;');
    put('const rand405 = (seed) => { let x = seed >>> 0;', 'const rand405 = (seed) => { if (global.PIN != null) { const P = global.PIN; return (a, b) => a > b ? a : a + Math.floor((b - a + 1) * P); } let x = seed >>> 0;');
  }
  m._compile(s, f);
};
// (--pairs: the files are pairs, a turn's orders and what came of them)
const HO = require(REPO + '/js/engine.js'), HO4 = require(REPO + '/js/ho4-save.js');
global.Z = 0; global.LCG = () => (global.Z = (Math.imul(global.Z, 0x10dcd) + 0x10dcd) | 0);
const V = b => new DataView(b.buffer, b.byteOffset, b.byteLength), ps = (b, o) => Buffer.from(b.subarray(o + 1, o + 1 + b[o])).toString('latin1');
// (js/ho4-save.js pieces, by the names used here: the galaxy's header and its stars apart)
function split(file, hist) { const F = HO4.pieces(HO4.is401(file) ? HO4.moved401(file, true) : file, hist); // (4.0.1's in 4.0.5's shape)
  return { head: F.box, game: F.gal.slice(0, 0x35c), sky: F.gal.slice(0x35c), P: F.P, H: F.hist ? { battles: F.battles, graph: Object.keys(F.graphs).reduce((a, k) => { a[k] = F.graphs[k]; return a; }, []) } : null }; }
const TE = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'], CL = ['Sc', 'Dr', 'Fi', 'Ta', 'Co', 'Sa', 'Bi'];
function parse(file, hist) {
  const P = split(file, hist), h = V(P.game), g = V(P.sky), n = P.game[0], nS = g.getInt16(10), out = { year: h.getInt16(4) }, set = (k, v) => { out[k] = v; }, names = [];
  for (let i = 0; i < n + 3; i++) names[i] = ps(P.game, 0x10 + 24 * i) || '#' + i; const pn = i => names[i] || String(i), sn = i => i < 0 || i >= nS ? String(i) : ps(P.sky, 0x6c + 0x2e * i + 0x1a);
  set('hdr.won', h.getInt32(0xc)); set('hdr.winYear', h.getInt16(6)); set('hdr.allyWarn', P.game[3]); set('hdr.arm', h.getInt32(0x2d8)); set('gal.arma', g.getInt16(0x22)); set('gal.seed', g.getInt32(6)); set('box.dead', V(P.head).getInt32(0x164));
  for (let i = 0; i < n; i++) { set(`hdr.pact ${pn(i)}`, h.getInt32(0x238 + 4 * i)); set(`hdr.buddy ${pn(i)}`, h.getInt32(0x288 + 4 * i)); set(`hdr.status ${pn(i)}`, h.getInt16(0x2dc + 2 * i)); set(`gal.home ${pn(i)}`, g.getInt16(0x24 + 2 * i)); }
  for (let i = 0; i < nS; i++) { const o = 0x6c + 0x2e * i, k = `star ${sn(i)}`; set(k + '.t', g.getInt16(o)); set(k + '.g', g.getInt16(o + 2)); set(k + '.owner', g.getInt8(o + 4)); set(k + '.nova', g.getInt16(o + 6)); set(k + '.metal', g.getInt32(o + 8)); set(k + '.pwWho', g.getInt16(o + 16)); set(k + '.pwAtt', g.getInt32(o + 18)); set(k + '.pwAll', g.getInt32(o + 22)); }
  P.P.forEach((q, i) => {
    const r = q.rec, d = V(r), N = `[${pn(i)}]`, w = o => d.getInt16(o), l = o => d.getInt32(o), W1 = (L, o0) => L.forEach((k, j) => set(`${N} ${k}`, w(o0 + 2 * j)));
    [['money', 0], ['gross', 4], ['net', 8], ['chgInc', 12], ['savings', 16], ['interest', 20], ['limit', 24], ['metal', 28], ['chgMetal', 36], ['allies', 0x18c2], ['buddies', 0x18c6], ['hand', 0x18ce], ['st.g', 0x18d6], ['st.k', 0x18da], ['st.ek', 0x18de], ['st.b', 0x18e2], ['st.d', 0x18e6], ['st.ed', 0x18ea], ['ai.reqInc', 0x700]].forEach(([k, o]) => set(`${N} ${k}`, l(o)));
    [['idealT', 0x30], ['idealG', 0x32], ['surr', 0x5a], ['radflags', 0x5c], ['f5e', 0x5e], ['giveTo', 0x64], ['arma', 0x18ca], ['miles', 0x18cc], ['ai.upfront', 0x6fc], ['ai.iq', 0x6fe], ['ai.colDef', 0x704], ['ai.metalDef', 0x706]].forEach(([k, o]) => set(`${N} ${k}`, w(o)));
    TE.forEach((t, k) => { set(`${N} tech.${t}`, w(0x34 + 2 * k)); set(`${N} prog.${t}`, w(0x40 + 2 * k)); set(`${N} alloc.${t}`, w(0x4c + 2 * k)); }); W1(TE.map(t => 'ai.tw.' + t).concat(['ai.attDom', 'ai.defDom', 'ai.aggr', 'ai.style', 'ai.metalF', 'ai.saveGoal', 'ai.satShield']), 0x708); set(`${N} ai.minFleet`, w(0x726));
    W1(CL.slice(0, 6).map(t => 'ai.retire.' + t), 0x750); W1(CL.slice(0, 6).map(t => 'ai.redesign.' + t), 0x75c); for (let j = 0; j < n; j++) { set(`${N} ai.att ${pn(j)}`, w(0x728 + 2 * j)); set(`${N} ai.told ${pn(j)}`, r[0x768 + j]); set(`${N} ai.prefG ${pn(j)}`, w(0x77c + 2 * j)); set(`${N} ai.prefT ${pn(j)}`, w(0x7a4 + 2 * j)); }
    const nt = w(0x6a), T = []; for (let k = 0; k < nt; k++) { const o = 0x6c + 0x38 * k, nm = `${CL[w(o)]} ${ps(r, o + 0x28)} ${[2, 4, 6, 8, 10].map(x => w(o + x)).join('/')}`; T.push(nm); set(`${N} type${k}`, nm); [12, 16, 20, 24, 34].forEach(x => set(`${N} type${k}.+${x}`, l(o + x))); [28, 30, 38].forEach(x => set(`${N} type${k}.+${x}`, w(o + x))); }
    const nr = w(0x28); for (let k = 0; k < nr; k++) { const o = 0x18ee + 0x18 * k, s = w(o + 0x16), K = `${N} row ${s >= 0 ? sn(s) : s === -1 ? '*tech' : '*ships'}`; set(K + '.at', k); set(K + '.share', w(o)); set(K + '.terra', w(o + 2)); set(K + '.mine', w(o + 4)); set(K + '.inc', l(o + 6)); set(K + '.pop', l(o + 10)); set(K + '.built', w(o + 14)); set(K + '.starve', r[o + 16]); set(K + '.abandon', r[o + 17]); set(K + '.done', r[o + 18]); set(K + '.sunk', w(o + 20)); }
    const f = V(q.fleets), nf = w(0x2c), seen = {}; for (let k = 0; k < nf; k++) { const o = 0x1c * k, W = x => f.getInt16(o + x), st = W(10); let K = `${N} fleet ${T[W(4)]} ${st >= 0 ? '@' + sn(st) : sn(W(12)) + '->' + sn(W(14))}`; seen[K] = (seen[K] || 0) + 1; if (seen[K] > 1) K += ' #' + seen[K]; set(K + '.n', W(0)); set(K + '.fuelUsed', W(2)); [6, 7, 9].forEach(x => set(K + '.b' + x, q.fleets[o + x])); [12, 14, 16, 18, 20, 22, 24].forEach(x => { if (x !== 24 || W(20) !== -1) set(K + '.+' + x, W(x)); }); set(K + '.order', k); }
    const v = V(q.view); for (let k = 0; k < nS; k++) { const o = 0x2e * k, K = `${N} view ${sn(k)}`; [['yr', 0], ['g', 2], ['t', 4], ['cls', 10], ['icon', 12], ['byr', 14], ['bwin', 16], ['owner', 34], ['battle', 36]].forEach(([a, x]) => { if ((a === 'g' || a === 't') && v.getInt16(o) < 2000) return; set(K + '.' + a, v.getInt16(o + x)); }); [['metal', 6], ['e12', 18], ['e16', 22], ['e1a', 26], ['e1e', 30], ['pop', 38]].forEach(([a, x]) => set(K + '.' + a, v.getInt32(o + x))); }
    const nl = w(0x7cc), L = []; let on = false; for (let k = 0; k < nl; k++) { const o = 0x7ce + 48 * k, c = w(o); if (c === 1012) { on = w(o + 2) === out.year; continue; } if (on && c !== 24) L.push(c + ' ' + HEX(BARE(r.slice(o, o + 48), c), 2)); }
    // (somebody who hasn't opened the turn yet, +0x58, isn't told who is out and who will win: CheckEndGame @e0280 adds those as they do, so they are added here; their rating with a win (1076) isn't known and is left out of both)
    if (!P.game[0x340 + i] && w(0x58) !== 1 && out.year !== 2000) { const per = Math.max(10, g.getInt16(0x18)), st = (j) => h.getInt16(0x2dc + 2 * j), tell = (c, a) => { const u = new Uint8Array(48); V(u).setInt16(0, c); V(u).setInt16(2, a); L.push(c + ' ' + HEX(BARE(u, c), 2)); }, won = h.getInt32(0xc), at = h.getInt16(6);
      for (let j = 0; j < n; j++) if (st(j) === 1 || st(j) < out.year && out.year - per < st(j)) tell(j === i ? 1074 : 1073, j); if (P.game[3] && !st(i)) tell(1124, 0); if (won && at <= out.year && out.year - per < at) for (let j = 0; j < n; j++) if (won & 1 << j && j !== i) tell(1075, j); out[`#wait ${pn(i)}`] = true; }
    out[`#log ${pn(i)}`] = L;
  });
  if (P.H) { for (const [no, b] of [...P.H.battles].sort((a, b) => a[0] - b[0])) { const d = V(b); if (d.getInt16(0x10a) !== out.year) continue; const nT = d.getInt16(0x194), k = `battle ${no} ${pn(d.getInt16(0))} at ${sn(d.getInt16(0x108))} v ${pn(d.getInt16(2))}`; set(k, [4, 6, 0xfc, 0xfe, 0x104, 0x106, 0x110, 0x190, 0x192].map(x => d.getInt16(x)).join() + ' ' + [0xf8, 0x100, 0x10c, 0x18c].map(x => d.getInt32(x)).join() + ' ' + [...Array(nT).keys()].map(x => d.getInt16(0x114 + 2 * x)).join()); }
    P.H.graph.forEach((b, i) => { const d = V(b), r = (d.getInt16(2) - d.getInt16(0)) / 10; for (let k = 0; k < 10; k++) { set(`[${pn(i)}] graph${k}`, d.getInt8(4 + 10 * r + k)); set(`[${pn(i)}] graphMax${k}`, d.getInt32(0x3ec + 4 * k)); } }); }
  return out;
}
// (a battle's number: the History file isn't at hand; 1008's word, the card, isn't printed)
function BARE(r, c) { if (c === 1035 || c === 1036) r.fill(0, 12, 14); if (c === 1037 || c === 1011) r.fill(0, 4, 8); if (c === 1008) r.fill(0, 2, 4); return r; }
function HEX(r, o) { return Buffer.from(r.subarray(o, o + 46)).toString('hex').replace(/(00)+$/, '').replace(/(....)/g, '$1 ').trim(); }
// Macs and PCs in one network game (--at=<name>@405+<name>@mac405). Every machine works out the whole turn from the same seed, keeps everybody as it worked them out, and never reads a computer player back
// (HandleTurnDoneEvent, GetAnyInfoFromClientINeed); the first to get the lock writes them. The Mac's lists of ships' names are longer, so the computers' types have another name on each sort of machine (and now and then their
// fleets another order), and the file's change with who wrote it. So: the turn by each sort's rules, the computers' records as that sort last had them; the nearest is who wrote; and each person's own planets and types are by their own machine.
const KEPT = {}; // sort of machine -> the file as it would have written it
function net(file, want) {
  const who = at_(process.argv).split('+').map(e => e.split('@')), kinds = [...new Set(who.map(e => e[1]))], of = {}, own = {}, G0 = HO4.convert({ sh4: file, name: 'X' }, { auto: true }).G, places = G0.players.filter(p => !p.human).map(p => G0.order20[p.id]);
  for (const kind of kinds) {
    const a = withComputers(file, KEPT[kind] && KEPT[kind].file, places), open = () => HO4.convert({ sh4: a, name: 'X', rules: kind }, { auto: true }).G, G = open(), head = V(split(a).head);
    for (const p of G.players) if (p.human) { if (HO.rules(G).openPlayer) HO.rules(G).openPlayer(G, p, true); if (head.getInt16(0x84 + 10 * G.order20[p.id]) > G.year) p.auto = false; } else if (KEPT[kind]) p.oldNames = KEPT[kind].old[p.name]; // (the names behind the list of types: a file of the remake's hasn't them)
    global.Z = V(split(a).sky).getInt32(6); global.PIN = PIN; global.MAC = kind === 'mac405'; HO.endTurn(G); global.PIN = null; const z = global.Z, K = open(), at = (name) => { const p = G.players.find(q => q.human && q.name === name); if (p) G.cur = p.id; const m = parse(HO4.compose(G, { sh4: a, G: K }).data); m['gal.seed'] = z; return m; };
KEPT[kind] = { file: new Uint8Array(HO4.compose(G, { sh4: a, G: K }).data), old: Object.fromEntries(G.players.map(p => [p.name, p.oldNames])) };
    for (const [n, k] of who) if (k === kind) { const m = of[kind] = at(n); for (const f in m) if (f.startsWith(`[${n}] `) && /\] (view .*\.icon|type\d+)$/.test(f)) own[f] = m[f]; }
  }
  if (!want) return null; { const v = want['box.dead'], w = ((v & 255) << 24 | (v & 0xff00) << 8 | v >>> 8 & 0xff00 | v >>> 24) | 0; for (const k of kinds) if (((v | w) & 0xffff) === of[k]['box.dead']) of[k]['box.dead'] = v; } // (who is dead: a PC writes this word, 0x164, the other way round, FUN_00474d9e leaves it out)
  for (const k of kinds) Object.assign(of[k], own); const miss = (m) => Object.keys(want).filter(k => k[0] !== '#' && m[k] !== want[k]).length, kind = kinds.sort((x, y) => miss(of[x]) - miss(of[y]))[0]; net.by = kind; global.Z = of[kind]['gal.seed']; return of[kind];
}
// the file with the computers' records out of another (each has a place of its own, at 0x170 + 0x174 * n; its length is in the header)
function withComputers(file, from, places) {
  if (!from) return file; const out = Uint8Array.from(file), h = V(out), f = V(from), o = (d, i) => d.getInt32(0x170) + d.getInt32(0x174) * i, n = Math.min(h.getInt32(0x174), f.getInt32(0x174));
  for (const i of places) { out.set(from.subarray(o(f, i), o(f, i) + n), o(h, i)); h.setInt16(0x86 + 10 * i, f.getInt16(0x86 + 10 * i)); } return out;
}
const at_ = (v) => (v.find(a => a.startsWith('--at=')) || '').slice(5);
module.exports = { parse, HO, HO4 };
if (require.main === module) {
  const files = process.argv.slice(3).filter(a => !a.startsWith('--')), only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7), max = +((process.argv.find(a => a.startsWith('--max=')) || '--max=60').slice(6)), quiet = process.argv.includes('--quiet'), AT = (process.argv.find(a => a.startsWith('--at=')) || '').slice(5), BW = process.argv.includes('--bw'), RULES = (process.argv.find(a => a.startsWith('--rules=')) || '').slice(8); const tally = {}; let turns = 0, exact = 0;
  for (let i = 0; i + 1 < files.length; i += process.argv.includes('--pairs') ? 2 : 1) {
    if (AT.includes('@') && !fs.existsSync(files[i + 1])) { net(new Uint8Array(fs.readFileSync(files[i])), null); continue; }
    const a = new Uint8Array(fs.readFileSync(files[i])), b = new Uint8Array(fs.readFileSync(files[i + 1])), want = parse(b), { G } = HO4.convert(Object.assign({ sh4: a, name: 'X' }, RULES && { rules: RULES }), { auto: true }), K = HO4.convert(Object.assign({ sh4: a, name: 'X' }, RULES && { rules: RULES }), { auto: true }).G;
    for (const p of G.players) if (p.human && HO.rules(G).openPlayer) HO.rules(G).openPlayer(G, p, true); // (OpenPlayer's own)
    if (process.env.HOOK) require(path.resolve(process.env.HOOK))(G, HO, i); if (G.over) { G.over = false; G.wonFile = G.winners; } // (the remake ends the game at the win; the program lets you play on)
    { const h = V(split(a).head); for (const p of G.players) if (p.human && h.getInt16(0x84 + 10 * G.order20[p.id]) > G.year) p.auto = false; } // (Auto Play has given its orders: the file was kept after them)
    global.Z = V(split(a).sky).getInt32(6); global.PIN = PIN; global.MAC = G.rules === 'mac405'; let got; try { HO.endTurn(G); global.PIN = null; const at = (name) => { const p = G.players.find(q => q.human && q.name === name); if (p) G.cur = p.id; return parse(HO4.compose(G, { sh4: a, G: K }).data); };
      if (AT.includes('@')) got = net(a, want);
      else if (AT.includes('+')) {
        const all = AT.split('+').map(n => [n, at(n)]), pics = (m) => Object.keys(m).filter(k => /\] view .*\.icon$/.test(k)), miss = (m) => pics(want).filter(k => m[k] !== want[k]).length;
        const own = all.flatMap(([n, m]) => pics(m).filter(k => k.startsWith(`[${n}] `)).map(k => [k, m[k]])); for (const [, m] of all) for (const [k, v] of own) m[k] = v; got = all.map(e => e[1]).sort((x, y) => miss(x) - miss(y))[0];
      }
      else got = AT ? at(AT) : parse(HO4.compose(G, { sh4: a, G: K }).data); } catch (e) { global.PIN = null; console.log(files[i], 'failed', e.stack.split('\n').slice(0, 5).join('\n')); continue; } got['gal.seed'] = global.Z; if (BW) for (const k in got) if (/\] view .*\.icon$/.test(k)) got[k] = { 3115: 1405, 3116: 1405, 3615: 1905, 3616: 1905 }[got[k]] || got[k];
    // the reports, one by one: codes and what they say
    for (const k of Object.keys(want)) if (k.startsWith('#log ')) { const x = want[k], y = (got[k] || []).filter(r => !want['#wait ' + k.slice(5)] || !r.startsWith('1076 ')), L = x.slice(), more = y.filter(r => { const j = L.indexOf(r); if (j >= 0) { L.splice(j, 1); return false; } return true; }), same = String(x) === String(y); want['reports ' + k.slice(5)] = same ? 'ok' : L.length || more.length ? L.join(' / ') || '-' : 'ORDER ' + x.join(' / '); got['reports ' + k.slice(5)] = same ? 'ok' : L.length || more.length ? more.join(' / ') || '-' : 'ORDER ' + y.join(' / '); }
    const keys = [...new Set(Object.keys(want).concat(Object.keys(got)))].filter(k => k[0] !== '#' && !/\] view .*\.battle$/.test(k) && !G.players.some(p => p.out405 && !p.human && (k === 'reports ' + p.name))), bad = keys.filter(k => want[k] !== got[k]); turns++; if (!bad.length) exact++;
    if (!quiet || bad.length) console.log(`== ${path.basename(files[i])} -> ${want.year}: ${keys.length} fields, ${bad.length} differ${net.by ? ', written by ' + net.by : ''}`);
    for (const k of bad) { const c = k.replace(/\[[^\]]*\]/, '[p]').replace(/(star|view|row|fleet|att|told|prefG|prefT|pact|buddy|status|battle|reports) [^.]*/, '$1').replace(/type\d+/, 'type'); tally[c] = (tally[c] || 0) + 1; }
    let n = 0; for (const k of bad) if (!only || new RegExp(only).test(k)) { if (n++ < max) console.log(`  ${k}: original ${want[k]} | remake ${got[k]}`); }
  }
  console.log(`\n${turns} turns, ${exact} exact. By field:`, Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ') || 'nothing differs');
}
