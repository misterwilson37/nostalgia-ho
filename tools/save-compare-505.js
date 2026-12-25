#!/usr/bin/env node
// Turns of Mac 5.0.5 against the same turns in the remake (docs/game-file-20.md, "Mac 5.0.5"); tools/save-compare-405.js is 4.0.5's.
//   node tools/save-compare-505.js <save of year T> <save of year T+10> [more saves in a row...] [--pairs] [--max=<lines>] [--quiet]
// The saves are 5.0.5's own, from the program as it is: its dice are 5,000 fixed numbers and the place in them is in every save, so a turn needs no pinning (js/engine.js next5). The remake opens the first, plays the
// turn, and every field of the game is set against the second's, the place in the dice too. (--pairs: a turn's orders and what came of them, two by two. A bare number is passed over: tools/save-turns.js gives each version's tool its dice.) Not compared: the hint a turn may bring (report 500, from the
// system's own random numbers) and the reports of a player out of the game.
'use strict';
const fs = require('fs'), HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const H5 = require('../js/ho5-save.js'), args = process.argv.slice(2), files = args.filter(a => !a.startsWith('--') && !/^-?\d+$/.test(a)), quiet = args.includes('--quiet'), max = +((args.find(a => a.startsWith('--max=')) || '--max=60').slice(6));
const open = async (f) => { // (a zip: the Palm's three databases)
  const b = new Uint8Array(fs.readFileSync(f)); if (/\.game$/i.test(f)) { const HI = require('../js/ho-ios-save.js'); return HI.convert(HI.find([{ name: f.split('/').pop(), data: b }]).games[0].game); } // (the iPhone's, iPad's and Android's)
  if (b[0] !== 0x50 || b[1] !== 0x4b) return H5.convert({ name: 'x', ho5: b });
  const HP = require('../js/ho-palm-save.js'); return HP.convert(HP.find(await require('../js/ho-mac-save.js').files(b, f)).games[0].game);
};
const cost = (G, d) => { const c = HO.rules(G).designCost(G, d); return d.free ? Object.assign({}, c, { proto: 0, protoTotal: c.money }) : c; };
function fields(G, played) {
  const out = {}, set = (k, v) => { out[k] = JSON.stringify(v) ?? '-'; }, live = (p) => p.designs.filter(d => !d.scrapped), T = (p, id) => live(p).findIndex(d => d.id === +id);
  for (const k of ['year', 'die5', 'no505', 'armageddons', 'wonFile', 'over', 'winYear', 'allyWarn505', 'armMask505']) set(k, G[k]);
  for (const p of G.players) { const m = (G.pactCur505 || {})[p.id] || {}; set(`[${p.name}] pacts`, [m.allies, m.buddies].map(l => (l || []).slice().sort((a, b) => a - b))); }
  for (const p of G.players) {
    const N = `[${p.name}] `; for (const k of ['alive', 'female', 'outYear505', 'savings', 'metal', 'tm', 'oInc', 'net505', 'lim505', 'oInterest', 'dip', 'tech', 'tprog', 'slots301', 'flags', 'chg', 'mile505', 'armageddon', 'surrenderTo']) set(N + k, k === 'flags' ? Object.keys(p.flags || {}).filter(f => p.flags[f]).sort() : p[k]); // (the discoveries by name, not in the order they came)
    const pm = Object.values(p.talloc).reduce((a, b) => a + b, 0) <= 2 ? 1000 : 1; set(N + 'shares', Object.values(p.talloc).map(v => Math.round(v * pm))); set(N + 'budget', [p.budget.savings, p.budget.tech].concat(p.slots301.filter(s => typeof s === 'number').map(s => p.budget.col[s])).map(v => Math.round((v || 0) * 1000)));
    set(N + 'hand', p.deck.slice().sort((a, b) => a - b)); for (const k of ['allies', 'buddies']) set(N + k, (p[k] || []).slice().sort((a, b) => a - b));
    live(p).forEach((d, i) => { set(`${N}type ${i}`, [d.name, d.type, d.R, d.V, d.W, d.S, d.M, d.built, !!d.scrap301, cost(G, d)]); }); set(N + 'types', live(p).length);
    if (p.ai) for (const k in p.ai) if (!['ev', 'v505', 'auto', 'colOrder', 'budPrev'].includes(k)) set(`${N}ai.${k}`, p.ai[k]);
    set(N + 'graph', p.hist.map(h => [h.y].concat(['net', 'met', 'sav', 'pw', 'rk', 'tr'].map(k => h.hx[k]))));
    for (const s of G.stars) { const k = p.know[s.id] || {}, e = k.est || {}; set(`${N}knows ${s.name}`, k.explored || k.by505 ? [!!k.explored, k.owner ?? -1, Math.round(k.metal || 0), Math.round((k.g || 0) * 100), Math.round((k.t || 0) * 10), k.seen ?? -1, k.by505 || 0, k.owner === p.id ? 0 : Math.round((k.pop || 0) * 1000), e.e16 || 0, e.e1a || 0, e.e1e || 0, e.e22 || 0] : 0); }
    const L = G.fleets.filter(f => f.owner === p.id && HO.fleetCount(f) > 0); L.forEach((f, i) => set(`${N}fleet ${i}`, [f.star, f.to, (f.dest != null ? [f.dest] : []).concat(f.path || []), f.to != null ? [f.dist, Math.ceil((f.dist - f.prog) / Math.max(1, HO.fleetSpeed ? HO.fleetSpeed(G, f) : 1))] : 0, f.fuel, f.colonists || 0, Object.keys(f.ships).map(k => [T(p, k), f.ships[k], (f.dstance || {})[k] || 0]).sort((a, b) => a[0] - b[0]), !!f.scrap301, !!f.newThisTurn])); set(N + 'fleets', L.length);
    if (p.human && p.alive) set(N + 'reports', p.inbox.filter(m => !m.hint && m.icon !== 'm9049' && !HO.DATA.hints.includes(m.text)).map(m => m.text));
  }
  for (const s of G.stars) set(`star ${s.name}`, [s.t, s.g].map(v => Math.round(v * 100)).concat([s.metal, s.owner, Math.round(s.pop * 1000), s.nova]).concat(s.owner >= 0 && s.pop > 0 ? [s.oInc, s.oSink, s.bars, !!s.done301, !!s.abandon301, !!s.oStarve] : []));
  for (const b of G.battles) if (b.year === G.year) set(`battle at ${G.stars[b.star].name} ${b.duel || 0}`, [b.re.seed, b.re.rounds, b.sides, b.re.sides.map(q => [q.luck, q.ally, q.pop, q.W, q.S, q.n, q.t.map(t => t.slice(1, 5))])]);
  return out;
}
// a computer's reports: its whole list in the file, record by record, by what each says and its two numbers (+2, +4; a hint only as a hint), and where the last "Year" is (+0x154); wrote: the turn's file as the remake writes it over the one it came from
const HP = require('../js/ho-palm-save.js'), bytes = (f) => new Uint8Array(fs.readFileSync(f)), mac = async (f) => { const b = bytes(f); if (/\.game$/i.test(f)) return require('../js/ho-ios-save.js').toMac(b); return b[0] === 0x50 && b[1] === 0x4b ? HP.toMac(HP.find(await require('../js/ho-mac-save.js').files(b, f)).games[0].game.palm) : b; };
function told(G, data) {
  const out = {}, X = { G, nP: G.players.length, to: (n) => n, battle: (n) => n };
  H5.pieces(data).P.forEach((q, i) => { const p = G.players[i]; if (p.human) return; const d = new DataView(q.raw.buffer, q.raw.byteOffset, q.raw.length), n = d.getInt16(0x14e); out[p.name] = [`at ${d.getInt16(0x14c)}`].concat([...Array(n).keys()].map(k => { const r = q.raw.subarray(0x150 + 48 * k, 0x180 + 48 * k), c = d.getInt16(0x150 + 48 * k), w = c === 500 ? null : H5.reportOf(X, p, r); return c + ' ' + (c === 500 ? 'hint' : (w ? w[0] : '?') + ` (${d.getInt16(0x152 + 48 * k)}, ${d.getInt32(0x154 + 48 * k)})`); })); });
  return out;
}
module.exports = { open, fields };
if (require.main === module) (async () => {
  let turns = 0, exact = 0, shown = 0;
  for (let i = 0; i + 1 < files.length; i += args.includes('--pairs') ? 2 : 1) {
    const a = await open(files[i]), b = await open(files[i + 1]), y = a.G.year, was = await mac(files[i]), K = { data: was, G: (await open(files[i])).G }; HO.endTurn(a.G); const A = fields(a.G, true), B = fields(b.G); { const o = H5.compose(a.G, K), x = told(a.G, o.data), z = told(b.G, await mac(files[i + 1])); for (const w of o.warn) console.log(`${files[i]} played: ${w}`); for (const n in z) { A[`[${n}] told`] = JSON.stringify(x[n]); B[`[${n}] told`] = JSON.stringify(z[n]); } }
    const D = [...new Set(Object.keys(A).concat(Object.keys(B)))].filter(k => A[k] !== B[k] && !(a.G.rules === 'palm' && / graph$/.test(k))); turns++;
    for (const w of b.warn) console.log(`${files[i + 1]}: ${w}`); if (!D.length) exact++; if (!quiet || D.length) console.log(`== ${files[i].split('/').pop()}, ${y} to ${b.G.year}: ${Object.keys(B).length} fields, ${D.length} differ`);
    for (const k of D) if (shown++ < max) { let x = A[k] ?? '-', z = B[k] ?? '-', n = 0; while (n < x.length && x[n] === z[n]) n++; n = Math.max(0, n - 30); console.log(`  ${k}: remake ${x.slice(n, n + 160)} | original ${z.slice(n, n + 160)}`); }
  }
  console.log(`${exact} of ${turns} turns exact`); process.exitCode = exact === turns ? 0 : 1;
})();
