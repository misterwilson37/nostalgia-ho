#!/usr/bin/env node
// One turn in Mac 3.0.1 against the same turn in the remake (docs/game-file-20.md, "Comparing games exactly").
//   node tools/save-compare.js <F> <save of year T> <save of year T+10> [more saves in a row...] [--only=<regexp>] [--max=<lines>]
// The saves are 3.0.1's own (the data fork), from a copy of the program whose RND(a, b) always gives a + (b - a + 1) * F / 32768 but in a
// battle's own shots (the private repo's emulators/system75/ho-save/pinned/). The remake opens the first, its dice pinned the same, each
// battle's seed taken from the program's own record of it, plays the turn, writes the save, and every field is set against the second file's.
// NOOUT=0: also compare the ship types and technology of players who are out. HOOK=<file>: a function (G, HO, i) called before each turn.
// Not compared, as 3.0.1 never reads them again or the harness can't know them: +0x58, the refund and income-change figures, a fleet's byte 8,
// a planet row's byte 17, and the human's status (Auto Play or not).
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const REPO = process.env.REPO || path.join(__dirname, '..'), F = +process.argv[2]; const PIN = F / 32768;
const js = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => {
  const b = path.basename(f); if (b !== 'engine.js' && b !== 'rules-301.js') return js(m, f); let s = fs.readFileSync(f, 'utf8');
  if (b === 'engine.js') { const o = 'function rngNext(G) {'; if (!s.includes(o)) throw Error('rngNext'); s = s.replace(o, o + ' if (global.PIN != null) return global.PIN;'); }
  else { const o = 'const seed = RI(G, 0, 65535) + RI(G, 0, 32767) * 65536;'; if (!s.includes(o)) throw Error('seed'); s = s.replace(o, 'const seed = global.SEED ? global.SEED(G, sid, A, Dh, SA, SD) : ' + o.slice(13)); }
  m._compile(s, f);
};
const HO = require(REPO + '/js/engine.js'), HO3 = require(REPO + '/js/ho3-save.js');
const V = b => new DataView(b.buffer, b.byteOffset, b.byteLength), ps = (b, o) => Buffer.from(b.subarray(o + 1, o + 1 + b[o])).toString('latin1');
const TE = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'];
function parse(file) {
  const P = HO3.pieces(file), h = V(P.head), g = V(P.gal), n = P.head[0], nS = g.getInt16(10), out = { year: h.getInt16(4) }, set = (k, v) => { out[k] = v; };
  const pn = i => ps(P.head, 0x10 + 16 * i), sn = i => i < 0 || i >= nS ? String(i) : ps(P.gal, 0x4e + 0x34 * i + 26);
  set('hdr.won', h.getInt32(8)); set('hdr.winYear', h.getInt16(0xc)); set('hdr.allyWarn', P.head[7]); set('hdr.arm', h.getInt32(0x28c)); set('gal.arma', g.getInt16(0x1c));
  for (let i = 0; i < n; i++) { set(`hdr.pact ${pn(i)}`, h.getInt32(0x23c + 4 * i)); set(`hdr.status ${pn(i)}`, h.getInt16(0x2b8 + 2 * i)); for (let k = 0; k < 9; k++) set(`hdr.cmp${k} ${pn(i)}`, h.getInt32(0x358 + 4 * (20 * k + i))); set(`gal.home ${pn(i)}`, g.getInt16(0x20 + 2 * i)); }
  for (let i = 0; i < nS; i++) { const o = 0x4e + 0x34 * i, k = `star ${sn(i)}`; set(k + '.t', g.getInt16(o)); set(k + '.g', g.getInt16(o + 2)); set(k + '.owner', g.getInt16(o + 4)); set(k + '.metal', g.getInt32(o + 6)); set(k + '.nova', g.getInt16(o + 14)); set(k + '.pwWho', g.getInt16(o + 16)); set(k + '.pwAtt', g.getInt32(o + 18)); set(k + '.pwAll', g.getInt32(o + 22)); }
  P.P.forEach((q, i) => {
    const r = q.rec, d = V(r), N = `[${pn(i)}]`, w = o => d.getInt16(o), l = o => d.getInt32(o);
    [['money', 0], ['gross', 4], ['net', 8], ['chgInc', 12], ['savings', 16], ['interest', 20], ['lim18', 24], ['metal', 28], ['refund', 32], ['chgMetal', 36], ['alliesBits', 0x1960]].forEach(([k, o]) => set(`${N} ${k}`, l(o)));
    [['idealT', 0x30], ['idealG', 0x32], ['flag58', 0x58], ['surr', 0x5a], ['radflags', 0x5c], ['f5e', 0x5e], ['arma', 0x1964]].forEach(([k, o]) => set(`${N} ${k}`, w(o)));
    TE.forEach((t, k) => { set(`${N} tech.${t}`, w(0x34 + 2 * k)); set(`${N} prog.${t}`, w(0x40 + 2 * k)); set(`${N} alloc.${t}`, w(0x4c + 2 * k)); });
    [['ai.upfront', 0x4c2], ['ai.addl', 0x4c4], ['ai.colDef', 0x4ca], ['ai.metalDef', 0x4cc], ['ai.attDom', 0x4da], ['ai.defDom', 0x4dc], ['ai.aggr', 0x4de], ['ai.style', 0x4e0], ['ai.metalF', 0x4e2], ['ai.saveGoal', 0x4e4], ['ai.4e6', 0x4e6], ['ai.4e8', 0x4e8], ['ai.4ea', 0x4ea], ['ai.minFleet', 0x4ec]].forEach(([k, o]) => set(`${N} ${k}`, w(o))); set(`${N} ai.reqInc`, l(0x4c6));
    TE.forEach((t, k) => set(`${N} ai.tw.${t}`, w(0x4ce + 2 * k))); ['scout', 'fighter', 'colony', 'sat'].forEach((t, k) => { set(`${N} ai.retire.${t}`, w(0x516 + 2 * k)); set(`${N} ai.redesign.${t}`, w(0x51e + 2 * k)); });
    for (let j = 0; j < n; j++) { set(`${N} ai.att ${pn(j)}`, w(0x4ee + 2 * j)); set(`${N} ai.told ${pn(j)}`, r[0x526 + j]); set(`${N} ai.prefG ${pn(j)}`, w(0x53a + 2 * j)); set(`${N} ai.prefT ${pn(j)}`, w(0x562 + 2 * j)); }
    const nt = w(0x60), T = []; for (let k = 0; k < nt; k++) { const o = 0x62 + 0x38 * k, nm = `${['Sc', 'Fi', 'Co', 'Sa'][w(o)]} ${ps(r, o + 0x28)} ${[2, 4, 6, 8, 10].map(x => w(o + x)).join('/')}`; T.push(nm); set(`${N} type${k}`, nm); [12, 16, 20].forEach(x => set(`${N} type${k}.+${x}`, l(o + x))); [24, 26, 28, 30, 32, 34, 36, 38].forEach(x => set(`${N} type${k}.+${x}`, w(o + x))); }
    const nr = w(0x28); for (let k = 0; k < nr; k++) { const o = 0x1966 + 0x16 * k, s = w(o + 0x14), K = `${N} row ${s >= 0 ? sn(s) : s === -1 ? '*tech' : '*ships'}`; set(K + '.at', k); set(K + '.share', w(o)); set(K + '.terra', w(o + 2)); set(K + '.mine', w(o + 4)); set(K + '.inc', l(o + 6)); set(K + '.pop', l(o + 10)); set(K + '.b14', r[o + 14]); set(K + '.b15', r[o + 15]); set(K + '.b16', r[o + 16]); set(K + '.b17', r[o + 17]); set(K + '.w18', w(o + 18)); }
    const f = V(q.fleets), nf = w(0x2c), seen = {}; for (let k = 0; k < nf; k++) { const o = 0x1c * k, W = x => f.getInt16(o + x), st = W(10); let K = `${N} fleet ${T[W(4)]} ${st >= 0 ? '@' + sn(st) : sn(W(12)) + '->' + sn(W(14))}`; seen[K] = (seen[K] || 0) + 1; if (seen[K] > 1) K += ' #' + seen[K]; set(K + '.n', W(0)); set(K + '.fuelUsed', W(2)); [6, 7, 8, 9].forEach(x => set(K + '.b' + x, q.fleets[o + x])); [12, 14, 16, 18, 20, 22, 24, 26].forEach(x => set(K + '.+' + x, W(x))); }
    const v = V(q.view); for (let k = 0; k < nS; k++) { const o = 0x2e * k, K = `${N} view ${sn(k)}`; if (v.getInt16(o) < 2000 && false) continue; [['yr', 0], ['g', 2], ['t', 4], ['cls', 10], ['icon', 12], ['byr', 14], ['bwin', 16], ['owner', 34], ['w42', 42], ['w44', 44]].forEach(([a, x]) => { if ((a === 'g' || a === 't') && v.getInt16(o) < 2000) return; set(K + '.' + a, v.getInt16(o + x)); }); [['metal', 6], ['e16', 18], ['e1a', 22], ['e1e', 26], ['e22', 30], ['pop', 38]].forEach(([a, x]) => set(K + '.' + a, v.getInt32(o + x))); }
    const nl = w(0x58a), L = []; let on = false; for (let k = 0; k < nl; k++) { const o = 0x58c + 50 * k; if (w(o) === 1011) { on = w(o + 2) === out.year; continue; } if (on) L.push([0, 2, 4, 6, 8, 10, 12].map(x => w(o + x)).join(' ')); } out[`#log ${i}`] = L; out[`#all ${i}`] = Array.from({ length: nl }, (_, k) => { const u = HO3._.said(q.rec.slice(0x58c + 50 * k, 0x5be + 50 * k)); return V(u).getInt16(0) + ' ' + Buffer.from(u.subarray(2)).toString('hex').replace(/(00)+$/, ''); });
    for (let k = 0; k < 9; k++) { set(`${N} graph${k}`, d.getInt8(0x15b8 + 9 * 99 + k)); set(`${N} graphMax${k}`, l(0x193c + 4 * k)); }
  });
  const B = []; for (const [no, b] of [...P.battles].sort((a, b) => a[0] - b[0])) { const d = V(b); if (d.getInt16(0xba) === out.year) { B.push({ star: d.getInt16(0xb8), A: d.getInt16(0), D: d.getInt16(2), seed: d.getUint32(0xb0), k: `${pn(d.getInt16(0))} at ${sn(d.getInt16(0xb8))} v ${pn(d.getInt16(2))}`, r: [4, 6, 0xac, 0xae, 0xb4, 0xb6, 0xc0, 0x116].map(x => (x === 0xac || x === 0xae) && !(d.getInt32(0xa8) > 0) ? 0 : d.getInt16(x)).join() + ' ' + [0xa8, 0xbc, 0x112].map(x => d.getInt32(x)).join() }); } }
  Object.defineProperty(out, 'B', { value: B }); const c = {}; for (const b of B) { let k = 'battle ' + b.k; c[k] = (c[k] || 0) + 1; out[k + (c[k] > 1 ? ' #' + c[k] : '')] = b.r; } return out;
}
module.exports = { parse, HO, HO3 };
if (require.main === module) (async () => {
  const files = process.argv.slice(3).filter(a => !a.startsWith('--')), only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7), max = +((process.argv.find(a => a.startsWith('--max=')) || '--max=60').slice(6)); const tally = {};
  for (let i = 0; i + 1 < files.length; i++) {
    const a = new Uint8Array(fs.readFileSync(files[i])), b = new Uint8Array(fs.readFileSync(files[i + 1])), want = parse(b), M = { sh3: a, name: 'X' };
    const { G } = HO3.convert(M), K = HO3.convert(M).G, rows = want.B.slice(), miss = [];
    const N = G.order20 || null; global.SEED = (G, sid, A, Dh) => { const x = rows.findIndex(r => r.star === sid && r.used !== true && N && N[A] === r.A && N[Dh] === r.D); if (x < 0) { miss.push(G.stars[sid].name + ' ' + G.players[A].name + ' v ' + G.players[Dh].name); return 12345; } rows[x].used = true; return rows[x].seed; };
    { const h = V(HO3.pieces(a).head); for (const p of G.players) if (p.human) p.auto = h.getInt16(0x2b8 + 2 * (N ? N[p.id] : 0)) === 3; }
    for (const p of G.players) if (p.human) HO.rules(G).openPlayer(G, p, true); // (OpenPlayer's sort)
    if (process.env.HOOK) require(process.env.HOOK)(G, HO, i);
    if (G.over) { G.over = false; G.wonFile = G.winners; } // (the remake ends the game at the win; the program lets you play on)
    global.PIN = PIN; HO.endTurn(G); global.PIN = null;
    let got; try { got = parse(HO3.compose(G, { sh3: a, G: K }).data); } catch (e) { console.log(files[i], 'write failed', e.message); continue; }
    const WG = HO3.convert({ sh3: b, name: 'X' }).G, people = G.players.filter(p => p.human).map(p => p.id), txt = (g, id) => { const p = g.players[id]; return (p.inbox || []).filter(m => !/^Year/.test(m.text)).map(m => m.text); };
    people.forEach((id, no) => { const ta = txt(WG, id), tb = txt(G, id), rep = no ? 'reports ' + G.players[id].name : 'reports', L1 = ta.slice(), extra = tb.filter(t => { const x = L1.indexOf(t); if (x >= 0) { L1.splice(x, 1); return false; } return true; }); want[rep] = L1.join(' / ') || (String(ta) === String(tb) ? 'ok' : 'ORDER ' + ta.join(' / ')); got[rep] = extra.join(' / ') || (String(ta) === String(tb) ? 'ok' : L1.length ? '-' : 'ORDER ' + tb.join(' / ')); });
    // a computer's reports: its whole list, record by record (seven words each: the code and what it is about)
    for (const k of Object.keys(want).filter(k => k.startsWith('#all '))) { const i = k.slice(5), p = G.players.find(p => (N ? N[p.id] : p.id) === +i); if (!p || p.human) continue; const x = want[k], y = got[k] || [], left = y.slice(), miss1 = x.filter(r => { const j = left.indexOf(r); if (j >= 0) left.splice(j, 1); return j < 0; }), same = String(x) === String(y), K = `reports ${p.name} (computer)`; want[K] = same ? 'ok' : miss1.join(' / ') || (left.length ? '-' : 'ORDER ' + x.join(' / ')); got[K] = same ? 'ok' : left.join(' / ') || (miss1.length ? '-' : 'ORDER ' + y.join(' / ')); }
    if (process.env.NOOUT !== "0") for (const p of G.players) if (!p.alive) for (const o of [want, got]) for (const k of Object.keys(o)) if (k.startsWith(`[${p.name}] type`) || k.startsWith(`[${p.name}] tech`) || k.startsWith(`[${p.name}] prog`)) delete o[k];
    const keys = [...new Set(Object.keys(want).concat(Object.keys(got)))].filter(k => k[0] !== '#' && !/ (flag58|refund|chgInc)$|\.b8$|\.b17$/.test(k) && !G.players.some(p => p.human && k === `hdr.status ${p.name}`)), bad = keys.filter(k => want[k] !== got[k]);
    console.log(`\n== ${path.basename(files[i])} -> ${want.year}: ${keys.length} fields, ${bad.length} differ` + (miss.length ? `; battles only here: ${miss.join(', ')}` : '') + (rows.some(r => !r.used) ? `; battles only there: ${rows.filter(r => !r.used).map(r => r.k).join(', ')}` : ''));
    for (const k of bad) { const c = k.replace(/\[[^\]]*\]/, '[p]').replace(/(star|view|row|fleet|att|told|prefG|prefT|pact|status|cmp\d|battle) [^.]*/, '$1').replace(/type\d+/, 'type'); tally[c] = (tally[c] || 0) + 1; }
    let n = 0; for (const k of bad) if (!only || new RegExp(only).test(k)) { if (n++ < max) console.log(`  ${k}: original ${want[k]} | remake ${got[k]}`); }
  }
  console.log('\nby field:', Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
})();
