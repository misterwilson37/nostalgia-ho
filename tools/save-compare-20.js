#!/usr/bin/env node
// Turns in Mac 1.2F (or 2.0.1) against the same turns in the remake, every field (docs/game-file-20.md, "Comparing games exactly").
//   node tools/save-compare-20.js <F> <save of year T> <save of year T+10> [more saves in a row ...] [--only=<regexp>] [--max=<lines>]
//   node tools/save-compare-20.js --all <saves.tar.xz, or its folder unpacked> ...   every run kept in the private repo (audit/<version>/pinned-<date>/saves.tar.xz; its runs.txt lists them:
//     a name, F and the saves in their order, "a-3..14" for several), four at a time; it fails if a turn isn't exact
// The saves are the program's own (a disk image, MacBinary ...), from a copy whose RND(a, b) always gives a + (b - a + 1) * F / 32768 but in a battle's own shots (the
// private repo's emulators/system75/ho12-pinned/). The remake opens the first, its dice pinned the same, each battle's seed taken from the program's own record of it, plays
// the turn with no orders, writes the save, and every field is set against the second file's. HOOK=<file>: a function (G, HO, i) called before each turn.
// Not compared: bytes nothing reads (a spare fleet, slot or ship type row; passwords); a view's +0x2e, the ships drawn
// on the map (CalcFleetsAtAllStars counts them again as a player opens the turn); a player's +0x40 (the end has been told: the remake tells it in the turn); a battle's
// planet Weapons where no planet fought (never set).
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
if (require.main === module && process.argv[2] === '--all') return all(process.argv.slice(3));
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
const open = async (f) => { const { games, problem } = await MAC.find(new Uint8Array(fs.readFileSync(f)), path.basename(f)); if (!games.length) throw Error(f + ': ' + problem); return games[0]; };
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
    const seen = {}; fl.forEach((f, at) => { let K = `${N} fleet ${T[f.design] ? dn(T[f.design]) : f.design} ${f.star >= 0 ? '@' + sn(f.star) : ''}${f.next >= 0 ? '->' + sn(f.next) : ''}`; seen[K] = (seen[K] || 0) + 1; if (seen[K] > 1) K += ' #' + seen[K]; set(K + '.at', at); for (const x of ['count', 'used', 'colonists', 'w8', 'leg', 'legTurns', 'dest', 'stops', 'turns']) if (f.next >= 0 || !/leg|dest|stops|turns/.test(x)) set(`${K}.${x}`, f[x]); });
    vu.slice(0, X.stars.length).forEach((v, k) => { for (const x of ['explored', 'grav', 'temp', 'metal', 'pic', 'icon', 'battleYear', 'battleWinner', 'e16', 'e1a', 'e1e', 'e22', 'owner', 'pop']) if (v.explored || !/grav|temp|metal/.test(x)) set(`${N} view ${sn(k)}.${x}`, v[x]); });
  }
  const B = []; for (const k of Object.keys(c)) if (k.startsWith('BTL')) { const b = c[k], w = q => b.readInt16LE(q), l = q => b.readInt32LE(q); if (l(0xb4) !== S.year) continue; const r = { star: w(0xb2), A: w(0), D: w(2), seed: l(0xae), no: +k.slice(3) }; B.push(r); set(`battle ${pn(r.A)} at ${sn(r.star)} v ${pn(r.D)}`, `ships ${w(4)}:${w(6)} people ${l(0xa8)}>${l(0x10e)}${l(0xa8) > 0 ? ' W ' + w(0xac) : ''} debris ${l(0xb8)} won ${w(0xbc)} rounds ${w(0x112)} left ${Array.from({ length: Math.min(40, w(0x116)) }, (_, i) => w(0xbe + 2 * i)).join()}`); }
  Object.defineProperty(o, 'B', { value: B.sort((a, b) => a.no - b.no) }); return o;
}
module.exports = { fields, open, HO };
if (require.main === module) (async () => {
  const opt = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3), files = process.argv.slice(3).filter(a => !a.startsWith('--')), only = opt('only', ''), max = +opt('max', 60), tally = {}; let all = 0, off = 0, exact = 0;
  for (let i = 0; i + 1 < files.length; i++) {
    const a = await open(files[i]), b = await open(files[i + 1]), want = fields(b.game.records || b.game), { G } = HO2.convert(a.game), N = G.order20, rows = want.B.slice(), miss = [];
    await W.keep(G, a.file, {});
    global.SEED = (G, sid, A, D) => { const x = rows.findIndex(r => !r.used && r.star === sid && ((r.A === N[A] && r.D === N[D]) || (r.A === N[D] && r.D === N[A]))); if (x < 0) { miss.push(`${G.stars[sid].name} ${G.players[A].name} v ${G.players[D].name}`); return 12345; } rows[x].used = true; return rows[x].seed; };
    for (let k = a.game.records.GMS1.readInt16LE(6); k < N.length; k++) if (a.game.records.GMS1.readInt16LE(0x282 + 2 * k) === 3) G.players[N.indexOf(k)].auto = true; // (3: the computer plays for that person)
    if (process.env.HOOK) require(path.resolve(process.env.HOOK))(G, HO, i);
    global.PIN = PIN; HO.endTurn(G); global.PIN = null; global.SEED = null;
    const out = await W.write(G), got = fields(MAC.records(out.file).records || MAC.records(out.file));
    const WG = HO2.convert(b.game).G, txt = g => g.players[0].inbox.map(m => m.text), ta = txt(WG), tb = txt(G), left = ta.slice(), extra = tb.filter(t => { const x = left.indexOf(t); if (x >= 0) { left.splice(x, 1); return false; } return true; });
    const same = String(ta) === String(tb); want.reports = left.join(' / ') || (same ? 'ok' : 'ORDER ' + ta.join(' / ')); got.reports = extra.join(' / ') || (same ? 'ok' : left.length ? '-' : 'ORDER ' + tb.join(' / '));
    const keys = [...new Set(Object.keys(want).concat(Object.keys(got)))], bad = keys.filter(k => want[k] !== got[k]); all += keys.length; off += bad.length; if (!bad.length) exact++;
    console.log(`\n== ${path.basename(files[i])} -> ${want.year}: ${keys.length} fields, ${bad.length} differ` + (miss.length ? `; battles only here: ${miss.join(', ')}` : '') + (rows.some(r => !r.used) ? `; battles only there: ${rows.filter(r => !r.used).map(r => `star ${r.star} ${r.A} v ${r.D}`).join(', ')}` : ''));
    for (const k of bad) { const c = k.replace(/\[[^\]]*\]/, '[p]').replace(/(star|view|row|fleet|home|status|cmp\d|battle) .*?(\.\w+)?$/, '$1$2').replace(/type\d+/, 'type'); tally[c] = (tally[c] || 0) + 1; }
    let n = 0; for (const k of bad) if (!only || new RegExp(only).test(k)) { if (n++ < max) console.log(`  ${k}: original ${want[k]} | remake ${got[k]}`); }
  }
  console.log(`\n${files.length - 1} turns, ${exact} exact, ${all} fields, ${off} differ\nby field: ` + Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
function all(from) {
  const cp = require('child_process'), os = require('os'), jobs = [], tmp = []; let bad = 0, turns = 0, fields = 0, on = 0;
  for (const f of from) {
    let dir = path.resolve(f); if (!fs.statSync(dir).isDirectory()) { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ho-saves-')); tmp.push(dir); cp.execFileSync('tar', ['xf', path.resolve(f), '-C', dir]); }
    for (const l of fs.readFileSync(path.join(dir, 'runs.txt'), 'utf8').split('\n')) {
      const [name, F, ...L] = l.replace(/#.*/, '').trim().split(/\s+/); if (!name) continue;
      jobs.push({ name, F, files: L.flatMap(x => { const m = /^(.*?)(\d+)\.\.(\d+)(.*)$/.exec(x); return m ? Array.from({ length: m[3] - m[2] + 1 }, (_, i) => m[1] + (+m[2] + i) + m[4]) : [x]; }).map(x => path.join(dir, x)) });
    }
  }
  const next = () => {
    const j = jobs.shift(); if (!j) { if (!on) { for (const d of tmp) fs.rmSync(d, { recursive: true }); console.log(`${bad ? 'FAIL' : 'ok'}: ${turns} turns, ${fields} fields${bad ? `, ${bad} run(s) not exact` : ', all exact'}`); process.exitCode = bad ? 1 : 0; } return; }
    on++; cp.execFile(process.execPath, [__filename, j.F, ...j.files, '--max=8'], { maxBuffer: 1 << 28 }, (e, out, err) => {
      const m = /(\d+) turns, (\d+) exact, (\d+) fields, (\d+) differ/.exec(out), ok = m && m[1] === m[2]; if (m) { turns += +m[1]; fields += +m[3]; } if (!ok) bad++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${j.name} (F ${j.F}): ${m ? m[0] : err}`); if (!ok && m) console.log(out.split('\n').filter(l => /^  /.test(l) || (/^==/.test(l) && !/ 0 differ$/.test(l))).slice(0, 24).join('\n')); on--; next();
    });
  };
  for (let k = Math.min(4, jobs.length); k; k--) next();
}
