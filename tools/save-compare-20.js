#!/usr/bin/env node
// Turns in Mac 1.2F, Mac 2.0.1 or DOS and Windows 2.0 against the same turns in the remake, every field (docs/game-file-20.md, "Comparing games exactly").
//   node tools/save-compare-20.js <F> <save of year T> <save of year T+10> [more saves in a row ...] [--only=<regexp>] [--max=<lines>]
// The saves are the program's own (a disk image, MacBinary ..., a PC's .HO!), from a copy whose RND(a, b) always gives a + (b - a + 1) * F / 32768 but in a battle's own shots (the
// private repo's emulators/system75/ho12-pinned/). The remake opens the first, its dice pinned the same, each battle's seed taken from the program's own record of it, plays
// the turn with no orders, writes the save, and every field is set against the second file's. HOOK=<file>: a function (G, HO, i) called before each turn.
// --pairs: the files go by twos, a turn's start and its end (a start kept again once people had given their orders isn't the turn before's end).
// --win=<name> --windows=<year,year>: one game on a DOS and a Windows PC (25 Dec 2026): who sat at the Windows PC, and the years whose turn Windows worked out (DOS the others). Windows
// misreads what DOS wrote (js/ho2-write.js misread): every record as it works the turn out, its own person's as it opens the year.
// Not compared: bytes nothing reads (a spare fleet, slot or ship type row; passwords); a view's +0x2e, the ships drawn
// on the map (CalcFleetsAtAllStars counts them again as a player opens the turn); a player's +0x40 (the end has been told: the remake tells it in the turn); a battle's
// planet Weapons where no planet fought (never set).
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const REPO = process.env.REPO || path.join(__dirname, '..'), PIN = +process.argv[2] / 32768, js = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => {
  const b = path.basename(f); if (b !== 'engine.js' && b !== 'rules-dos.js') return js(m, f); let s = fs.readFileSync(f, 'utf8');
  const swap = (o, n) => { if (!s.includes(o)) throw Error('not found: ' + o); s = s.replace(o, () => n); };
  if (b === 'engine.js') swap('function rngNext(G) {', 'function rngNext(G) { if (global.PIN != null) return global.PIN;');
  else swap("const seed = seeded ? (RI(G, 0, 65535)", "const seed = seeded && global.SEED ? global.SEED(G, sid, A, D) : seeded ? (RI(G, 0, 65535)");
  m._compile(s, f);
};
const HO = require(REPO + '/js/engine.js'); for (const f of fs.readdirSync(REPO + '/js')) if (/^(rules|ai)-.*\.js$/.test(f)) require(REPO + '/js/' + f);
const HO2 = require(REPO + '/js/ho2-save.js'), W = require(REPO + '/js/ho2-write.js'), MAC = require(REPO + '/js/ho-mac-save.js'), GF = require(REPO + '/js/gamefile20.js');
const PC = (u) => u.length > 48 && Buffer.from(u.subarray(0, 18)).toString('latin1') === 'Spaceward Ho! v2.0';
const open = async (f) => { const u = typeof f === 'string' ? new Uint8Array(fs.readFileSync(f)) : f; if (PC(u)) return { game: u, file: u, records: HO2.chunks(HO2.Bytes.from ? HO2.Bytes.from(u) : u) }; const { games, problem } = await MAC.find(u, typeof f === 'string' ? path.basename(f) : 'Game'); if (!games.length) throw Error((typeof f === 'string' ? f : 'the file') + ': ' + problem); return Object.assign(games[0], { records: games[0].game.records || games[0].game }); };
const TE = ['range', 'speed', 'weapons', 'shields', 'mini'], CMP = 9;
function fields(c) {
  const S = GF.readGMS(c.GMS1, true), X = GF.readGLX(c.GLX1, true), n = S.players, o = { year: S.year }, set = (k, v) => { o[k] = v; }, pn = i => S.names[i] || String(i), sn = i => i >= 0 && X.stars[i] ? X.stars[i].name : i === -1 ? '*tech' : i === -2 ? '*sav' : String(i);
  set('hdr.winner', S.winner); set('hdr.winYear', S.winYear); set('hdr.w0c', S.w0c);
  for (let i = 0; i < n; i++) { set(`hdr.status ${pn(i)}`, S.status[i] === 3 ? 1 : S.status[i]); for (let k = 0; k < CMP; k++) set(`hdr.cmp${k} ${pn(i)}`, S.cmp[i][k]); set(`gal.home ${pn(i)}`, X.homes[i]); }
  X.stars.forEach((s) => { for (const k of ['temp', 'grav', 'owner', 'metal', 'tOwner', 'tPow', 'tPow2']) set(`star ${s.name}.${k}`, s[k]); });
  for (let i = 0; i < n; i++) {
    const p = GF.readPLR(c['PLR' + (1000 + i)], true), N = `[${pn(i)}]`, fl = GF.readFLT(c['FLT' + (1000 + i)], true).slice(0, p.nFleets), vu = GF.readVUE(c['VUE' + (1000 + i)], true);
    for (const k of ['money', 'moneyKept', 'income', 'incomeKept', 'metal', 'l14', 'metalKept', 'interest', 'homeT', 'homeG']) set(`${N} ${k}`, p[k]);
    TE.forEach((t, k) => { set(`${N} tech.${t}`, p.tech[k]); set(`${N} alloc.${t}`, p.talloc[k]); });
    for (const k of ['rebuild', 'upfront', 'addl', 'reqInc']) set(`${N} ai.${k}`, p.ai[k]); p.ai.words.slice(0, 14).forEach((v, k) => set(`${N} ai.w${k}`, v));
    const T = p.designs.slice(0, p.nDesigns), dn = (d) => `${['Sc', 'Fi', 'Co', 'Sa'][d.cls]} ${d.name} ${[d.R, d.V, d.W, d.S, d.M].join('/')}`; T.forEach((d, k) => { set(`${N} type${k}`, dn(d)); for (const x of ['c0c', 'c10', 'c14', 'att', 'built', 'w1e', 'w20', 'l22', 'scrap']) set(`${N} type${k}.${x}`, d[x]); });
    p.slots.slice(0, p.nSlots).forEach((s, k) => { const K = `${N} row ${sn(s.star)}`; set(K + '.at', k); for (const x of ['share', 'T', 'X', 'S', 'income', 'pop', 'w10', 'pic', 'sink', 'paid', 'paidMetal']) if (s.star >= 0 || x === 'share') set(`${K}.${x}`, s[x]); if (s.star >= 0) [0, 1, 2].forEach(j => { set(`${K}.q${j}`, s.qd[j] >= 0 ? `${s.qn[j]} ${T[s.qd[j]] ? dn(T[s.qd[j]]) : s.qd[j]}` : ''); }); });
    const seen = {}; fl.forEach((f, at) => { let K = `${N} fleet ${T[f.design] ? dn(T[f.design]) : f.design} ${f.star >= 0 ? '@' + sn(f.star) : ''}${f.next >= 0 ? '->' + sn(f.next) : ''}`; seen[K] = (seen[K] || 0) + 1; if (seen[K] > 1) K += ' #' + seen[K]; set(K + '.at', at); for (const x of ['count', 'used', 'colonists', 'w8', 'leg', 'legTurns', 'dest', 'stops', 'turns', 'w18']) if (x === 'w18' ? f.w18 && i >= S.computers && T[f.design] && T[f.design].cls === 3 : f.next >= 0 || !/leg|dest|stops|turns/.test(x)) set(`${K}.${x}`, f[x]); });
    vu.slice(0, X.stars.length).forEach((v, k) => { for (const x of ['explored', 'grav', 'temp', 'metal', 'pic', 'icon', 'battleYear', 'battleWinner', 'e16', 'e1a', 'e1e', 'e22', 'owner', 'pop']) if (v.explored || !/grav|temp|metal/.test(x)) set(`${N} view ${sn(k)}.${x}`, v[x]); });
  }
  const B = []; for (const k of Object.keys(c)) if (k.startsWith('BTL')) { const b = c[k], w = q => b.readInt16LE(q), l = q => b.readInt32LE(q); if (l(0xb4) !== S.year) continue; const r = { star: w(0xb2), A: w(0), D: w(2), seed: l(0xae), no: +k.slice(3) }; B.push(r); set(`battle ${pn(r.A)} at ${sn(r.star)} v ${pn(r.D)}`, `ships ${w(4)}:${w(6)} people ${l(0xa8)}>${l(0x10e)}${l(0xa8) > 0 ? ' W ' + w(0xac) : ''} debris ${l(0xb8)} won ${w(0xbc)} rounds ${w(0x112)} left ${Array.from({ length: Math.min(40, w(0x116)) }, (_, i) => w(0xbe + 2 * i)).join()}`); }
  Object.defineProperty(o, 'B', { value: B.sort((a, b) => a.no - b.no) }); return o;
}
module.exports = { fields, open, HO };
if (require.main === module) (async () => {
  const opt = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3), files = process.argv.slice(3).filter(a => !a.startsWith('--')), only = opt('only', ''), max = +opt('max', 60), tally = {}; let all = 0, off = 0, exact = 0;
  for (let i = 0; i + 1 < files.length; i += process.argv.includes('--pairs') ? 2 : 1) {
    let a = await open(files[i]); const at = opt('win', ''), b = await open(files[i + 1]), want = fields(b.records);
    if (at) { const S = GF.readGMS(a.records.GMS1, true); a = await open(W.misread(a.file, opt('windows', '').split(',').includes(String(S.year)) ? null : [S.names.indexOf(at)])); }
    const { G } = HO2.convert(a.game), N = G.order20, rows = want.B.slice(), miss = [];
    await W.keep(G, a.file, {});
    global.SEED = (G, sid, A, D) => { const x = rows.findIndex(r => !r.used && r.star === sid && ((r.A === N[A] && r.D === N[D]) || (r.A === N[D] && r.D === N[A]))); if (x < 0) { miss.push(`${G.stars[sid].name} ${G.players[A].name} v ${G.players[D].name}`); return 12345; } rows[x].used = true; return PC(a.file) ? rows[x].seed & 0xffff : rows[x].seed; }; // (a PC seeds srand with the low half)
    for (let k = a.records.GMS1.readInt16LE(6); k < N.length; k++) if (a.records.GMS1.readInt16LE(0x282 + 2 * k) === 3) G.players[N.indexOf(k)].auto = true; // (3: the computer plays for that person)
    // the names file the program had as the turn was played (<game>-F<dice>.names.json beside the save: { ships: { fighter: [...] } }), when a person had named a type in it
    const kept = files[i].replace(/-\d{4}\.\w+$/, '.names.json'); if (kept !== files[i] && fs.existsSync(kept)) (G.opts = G.opts || {}).namesKept = JSON.parse(fs.readFileSync(kept, 'utf8'));
    if (process.env.HOOK) require(path.resolve(process.env.HOOK))(G, HO, i);
    global.PIN = PIN; HO.endTurn(G); global.PIN = null; global.SEED = null;
    // who is out and who has won: told as a person opens the turn (the record's +0x40 is 1 then), which the harness doesn't do for people it isn't at the screen as; the remake tells it in the turn. Left out of the file here
    // when the original hadn't told it, so that what comes after stands in the same places
    const whole = G.players.map(p => [p.inbox, p.reportLog]), END = /has just been eliminated from the game\.$|^You have just been eliminated|has just won the game\.$|^Congratulations! You have just won/, untold = (c, n) => c['PLR' + (1000 + n)].readInt16LE(0x40) !== 1;
    N.forEach((n, id) => { const p = G.players[id]; if (!p.human) return; if (untold(b.records, n)) p.inbox = p.inbox.filter(m => !END.test(m.text)); if (untold(a.records, n)) p.reportLog = (p.reportLog || []).filter(m => m.r20 !== -1); });
    const out = await W.write(G); G.players.forEach((p, i) => { [p.inbox, p.reportLog] = whole[i]; });
    const got = fields(PC(a.file) ? HO2.chunks(out.bytes) : MAC.records(out.file).records || MAC.records(out.file));
    // each person's own reports: what one side has and the other hasn't, or the two lists when only their order differs
    const WG = HO2.convert(b.game).G, reports = (g, n) => g.players[g.order20.indexOf(n)].inbox.map(m => m.text);
    for (let n = a.records.GMS1.readInt16LE(6); n < N.length; n++) {
      const ta = reports(WG, n), tb = reports(G, n), left = ta.slice(), extra = tb.filter(t => { const x = left.indexOf(t); if (x >= 0) { left.splice(x, 1); return false; } return true; }), same = String(ta) === String(tb), k = `[${G.players[N.indexOf(n)].name}] reports`;
      want[k] = left.join(' / ') || (same ? 'ok' : extra.length ? '-' : 'ORDER ' + ta.join(' / ')); got[k] = extra.join(' / ') || (same ? 'ok' : left.length ? '-' : 'ORDER ' + tb.join(' / '));
    }
    // every player's list as the file holds it, the computers' too: how many, then each record's code, +2, +4 and the words or the text at +8 (a report with neither keeps the bytes that were there)
    // (a battle's number is the program's: the Mac takes a random one, UniqueID, so it stands here as which fight it was)
    const fight = (c, no) => { const x = c['BTL' + no]; return x ? `<star ${x.readInt16LE(0xb2)}, ${x.readInt16LE(0)} v ${x.readInt16LE(2)}, ${x.readInt32LE(0xb4)}>` : no; };
    const lists = (c, o) => N.forEach((id, n) => { const P = c['PLR' + (1000 + n)], K = `[${G.players[N.indexOf(n)].name}] record`; o[K + 's'] = P.readInt16LE(0x4d2);
      for (let k = 0; k < P.readInt16LE(0x4d2); k++) { const q = 0x4d4 + 49 * k, w = x => P.readInt16LE(q + x); const no = [1009, 1033, 1034, 1035].includes(w(0)); o[`${K} ${k}`] = `${w(0)} ${w(2)} ${no && w(0) !== 1033 && w(0) !== 1034 ? fight(c, P.readInt32LE(q + 4)) : P.readInt32LE(q + 4)} ` + ([1016, 1017, 1019, 1023, 1024, 1025].includes(w(0)) ? JSON.stringify(Buffer.from(P.subarray(q + 8, q + 49)).toString('latin1').replace(/\0[\s\S]*$/, '')) : `${w(8)},${w(10)},${no || (w(0) === 1052 && w(12)) ? fight(c, w(12)) : w(12)}`); } });
    lists(b.records, want); lists(PC(a.file) ? HO2.chunks(out.bytes) : MAC.records(out.file).records || MAC.records(out.file), got);
    const keys = [...new Set(Object.keys(want).concat(Object.keys(got)))], bad = keys.filter(k => want[k] !== got[k]); all += keys.length; off += bad.length; if (!bad.length) exact++;
    console.log(`\n== ${path.basename(files[i])} -> ${want.year}: ${keys.length} fields, ${bad.length} differ` + (miss.length ? `; battles only here: ${miss.join(', ')}` : '') + (rows.some(r => !r.used) ? `; battles only there: ${rows.filter(r => !r.used).map(r => `star ${r.star} ${r.A} v ${r.D}`).join(', ')}` : ''));
    for (const k of bad) { const c = k.replace(/\[[^\]]*\]/, '[p]').replace(/(star|view|row|fleet|home|status|cmp\d|battle) .*?(\.\w+)?$/, '$1$2').replace(/type\d+/, 'type'); tally[c] = (tally[c] || 0) + 1; }
    let n = 0; for (const k of bad) if (!only || new RegExp(only).test(k)) { if (n++ < max) console.log(`  ${k}: original ${want[k]} | remake ${got[k]}`); }
  }
  console.log(`\n${files.length - 1} turns, ${exact} exact, ${all} fields, ${off} differ\nby field: ` + Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
