#!/usr/bin/env node
// Turns in the Amiga's Spaceward Ho! 2.0 (German) against the same turns in the remake, every field (docs/game-file-20.md, "Comparing games
// exactly"; the saved-games brief, job 4).
//   node tools/save-compare-amiga.js <F> <save of year T> <save of year T+10> [more saves in a row ...] [--only=<regexp>] [--max=<lines>] [--lang=de]
// The saves are the program's own, from a copy whose RND(a, b) always gives a + (b - a + 1) * F / 32768 (the private repo's
// emulators/amiga/pinned/make.py: the engine's every draw, through RND's two thunks); a battle draws from its record's seed, the clock,
// with the program's generator. The remake opens the first file (js/gamefile20.js), its dice pinned the same and each duel fought with
// rules-dos amigaRnd from the seed in the original's record of it, plays the turn with no orders, writes the file, and every field is
// set against the second file's, the battles' records and the views' battles written by js/gamefile20.js among them. (Both patches are made here, in memory, as tools/save-compare-20.js makes its own; the fields are its
// fields(), read big-endian, a copy of 24 Dec 2026.) HOOK=<file>: a function (G, HO, i) called before each turn.
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const REPO = process.env.REPO || path.join(__dirname, '..'), PIN = +process.argv[2] / 32768, js = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => {
  const b = path.basename(f); if (b !== 'engine.js' && b !== 'rules-dos.js') return js(m, f); let s = fs.readFileSync(f, 'utf8');
  const swap = (o, n) => { if (!s.includes(o)) throw Error('not found: ' + o); s = s.replace(o, () => n); };
  if (b === 'engine.js') swap('function rngNext(G) {', 'function rngNext(G) { if (global.PIN != null) return global.PIN;');
  else { // (each duel fought from the original's seed: the Amiga's duelSeed, rules-amiga, draws one; the original's comes from its record)
    swap('const seed = seeded ? (RI(G, 0, 65535)', "const seed = seeded === 'amiga' && global.SEEDA ? global.SEEDA(G, sid, A, D) : seeded ? (RI(G, 0, 65535)");
  }
  m._compile(s, f);
};
const HO = require(REPO + '/js/engine.js'); for (const f of fs.readdirSync(REPO + '/js')) if (/^(rules|ai)-.*\.js$/.test(f)) require(REPO + '/js/' + f);
const GF = require(REPO + '/js/gamefile20.js');
const recs = (buf) => { const c = {}; for (const r of GF.parse(buf).records) c[r.tag + r.ver] = Buffer.from(r.body); return c; };
const TE = ['range', 'speed', 'weapons', 'shields', 'mini'], CMP = 9;
function fields(c) {
  const S = GF.readGMS(c.GMS1, false), X = GF.readGLX(c.GLX1, false), n = S.players, o = { year: S.year }, set = (k, v) => { o[k] = v; }, pn = i => S.names[i] || String(i), sn = i => i >= 0 && X.stars[i] ? X.stars[i].name : i === -1 ? '*tech' : i === -2 ? '*sav' : String(i);
  set('hdr.winner', S.winner); set('hdr.winYear', S.winYear); set('hdr.w0c', S.w0c);
  for (let i = 0; i < n; i++) { set(`hdr.status ${pn(i)}`, S.status[i] === 3 ? 1 : S.status[i]); for (let k = 0; k < CMP; k++) set(`hdr.cmp${k} ${pn(i)}`, S.cmp[i][k]); set(`gal.home ${pn(i)}`, X.homes[i]); }
  X.stars.forEach((s) => { for (const k of ['temp', 'grav', 'owner', 'metal', 'tOwner', 'tPow', 'tPow2']) set(`star ${s.name}.${k}`, s[k]); });
  for (let i = 0; i < n; i++) {
    const p = GF.readPLR(c['PLR' + (1000 + i)], false), N = `[${pn(i)}]`, fl = GF.readFLT(c['FLT' + (1000 + i)], false).slice(0, p.nFleets), vu = GF.readVUE(c['VUE' + (1000 + i)], false);
    for (const k of ['money', 'moneyKept', 'income', 'incomeKept', 'metal', 'l14', 'metalKept', 'interest', 'homeT', 'homeG']) set(`${N} ${k}`, p[k]);
    TE.forEach((t, k) => { set(`${N} tech.${t}`, p.tech[k]); set(`${N} alloc.${t}`, p.talloc[k]); });
    for (const k of ['rebuild', 'upfront', 'addl', 'reqInc']) set(`${N} ai.${k}`, p.ai[k]); p.ai.words.slice(0, 14).forEach((v, k) => set(`${N} ai.w${k}`, v));
    const T = p.designs.slice(0, p.nDesigns), dn = (d) => `${['Sc', 'Fi', 'Co', 'Sa'][d.cls]} ${d.name} ${[d.R, d.V, d.W, d.S, d.M].join('/')}`; T.forEach((d, k) => { set(`${N} type${k}`, dn(d)); for (const x of ['c0c', 'c10', 'c14', 'att', 'built', 'w1e', 'w20', 'l22', 'scrap']) set(`${N} type${k}.${x}`, d[x]); });
    p.slots.slice(0, p.nSlots).forEach((s, k) => { const K = `${N} row ${sn(s.star)}`; set(K + '.at', k); for (const x of ['share', 'T', 'X', 'S', 'income', 'pop', 'w10', 'pic', 'sink', 'paid', 'paidMetal']) if (s.star >= 0 || x === 'share') set(`${K}.${x}`, s[x]); if (s.star >= 0) [0, 1, 2].forEach(j => { set(`${K}.q${j}`, s.qd[j] >= 0 ? `${s.qn[j]} ${T[s.qd[j]] ? dn(T[s.qd[j]]) : s.qd[j]}` : ''); }); });
    const seen = {}; fl.forEach((f, at) => { let K = `${N} fleet ${T[f.design] ? dn(T[f.design]) : f.design} ${f.star >= 0 ? '@' + sn(f.star) : ''}${f.next >= 0 ? '->' + sn(f.next) : ''}`; seen[K] = (seen[K] || 0) + 1; if (seen[K] > 1) K += ' #' + seen[K]; set(K + '.at', at); for (const x of ['count', 'used', 'colonists', 'w8', 'leg', 'legTurns', 'dest', 'stops', 'turns']) if (f.next >= 0 || !/leg|dest|stops|turns/.test(x)) set(`${K}.${x}`, f[x]); });
    vu.slice(0, X.stars.length).forEach((v, k) => { for (const x of ['explored', 'grav', 'temp', 'metal', 'pic', 'icon', 'battleYear', 'battleWinner', 'e16', 'e1a', 'e1e', 'e22', 'owner', 'pop']) if (v.explored || !/grav|temp|metal/.test(x)) set(`${N} view ${sn(k)}.${x}`, v[x]); });
  }
  const B = []; for (const k of Object.keys(c)) if (k.startsWith('BTL')) { const b = c[k], w = q => b.readInt16BE(q), l = q => b.readInt32BE(q); if (l(0xb4) !== S.year) continue; const r = { star: w(0xb2), A: w(0), D: w(2), seed: l(0xae), no: +k.slice(3) }; B.push(r); set(`battle ${pn(r.A)} at ${sn(r.star)} v ${pn(r.D)}`, `ships ${w(4)}:${w(6)} people ${l(0xa8)}>${l(0x10e)}${l(0xa8) > 0 ? ' W ' + w(0xac) : ''} debris ${l(0xb8)} won ${w(0xbc)} rounds ${w(0x112)} left ${Array.from({ length: Math.min(40, w(0x116)) }, (_, i) => w(0xbe + 2 * i)).join()}`); }
  Object.defineProperty(o, 'B', { value: B.sort((a, b) => a.no - b.no) }); return o;
}

module.exports = { fields, recs, HO };
if (require.main === module) {
  const opt = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3), files = process.argv.slice(3).filter(a => !a.startsWith('--')), only = opt('only', ''), max = +opt('max', 60), lang = opt('lang', 'en');
  let all = 0, off = 0, exact = 0; const tally = {};
  for (let i = 0; i + 1 < files.length; i++) {
    const A = fs.readFileSync(files[i]), Bf = fs.readFileSync(files[i + 1]), want = fields(recs(Bf)), rows = want.B.slice(), miss = [];
    const G = GF.toGame(HO, A, { lang }), nC = GF.decode(A).gms.computers;
    // (the file's player numbers are the remake's: toGame puts the players in the file's order)
    global.SEEDA = (G, sid, a, d) => { const x = rows.findIndex(r => !r.used && r.star === sid && ((r.A === a && r.D === d) || (r.A === d && r.D === a))); if (x < 0) { miss.push(`${G.stars[sid].name} ${G.players[a].name} v ${G.players[d].name}`); return 12345; } rows[x].used = true; return rows[x].seed; };
    if (process.env.HOOK) require(path.resolve(process.env.HOOK))(G, HO, i);
    global.PIN = PIN; HO.endTurn(G); global.PIN = null; global.SEEDA = null;
    const out = GF.fromGame(HO, G), got = fields(recs(out));
    // every player's report records as written, the computers' too (the remake's own reports since 24 Dec 2026), each: code, +2, +4, then the text or the words
    const recList = (buf) => { const F = GF.decode(buf), o = {}; for (let q = 0; q < F.gms.players; q++) { const P = F.players[q].plr; P.reports.slice(0, P.nReports).forEach((r, k) => {
      const tx = [0x10, 0x11, 0x13, 0x17, 0x18, 0x19].includes(r.code) ? JSON.stringify(String.fromCharCode(...r.raw.slice(8, 8 + 0x2a)).replace(/\0[\s\S]*$/, '')) : r.words.slice(0, 3).join(',');
      o[`[${F.gms.names[q]}] report ${k}`] = `${r.code} ${r.w2} ${r.l4} ${tx}`; }); o[`[${F.gms.names[q]}] nReports`] = P.nReports; } return o; };
    Object.assign(want, recList(Bf)); Object.assign(got, recList(out));
    const WG = GF.toGame(HO, Bf, { lang }), txt = g => (g.players[nC] || g.players[0]).inbox.map(m => lang === 'en' ? m.text : HO.say(g, m.text)), ta = txt(WG), tb = txt(G), left = ta.slice(), extra = tb.filter(t => { const x = left.indexOf(t); if (x >= 0) { left.splice(x, 1); return false; } return true; });
    const same = String(ta) === String(tb); want.reports = left.join(' / ') || (same ? 'ok' : 'ORDER ' + ta.join(' / ')); got.reports = extra.join(' / ') || (same ? 'ok' : left.length ? '-' : 'ORDER ' + tb.join(' / '));
    const keys = [...new Set(Object.keys(want).concat(Object.keys(got)))], bad = keys.filter(k => want[k] !== got[k]); all += keys.length; off += bad.length; if (!bad.length) exact++;
    console.log(`\n== ${path.basename(files[i])} -> ${want.year}: ${keys.length} fields, ${bad.length} differ` + (miss.length ? `; battles only here: ${miss.join(', ')}` : '') + (rows.some(r => !r.used) ? `; battles only in the original: ${rows.filter(r => !r.used).length}` : ''));
    for (const k of bad) { const c = k.replace(/\[[^\]]*\]/, '[p]').replace(/(star|view|row|fleet|home|status|cmp\d|battle) .*?(\.\w+)?$/, '$1$2').replace(/type\d+/, 'type'); tally[c] = (tally[c] || 0) + 1; }
    let n = 0; for (const k of bad) if (!only || new RegExp(only).test(k)) { if (n++ < max) console.log(`  ${k}: original ${want[k]} | remake ${got[k]}`); }
  }
  console.log(`\n${files.length - 1} turns, ${exact} exact, ${all} fields, ${off} differ\nby field: ` + Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
}
