// The Windows 95 look's battle takes the time the program's own takes (FUN_00424088: 10 sixtieths of a second a shot unless Set Battle Speed changed it, js/skins/w95/screen.js battleWindow95), 27 Dec 2026:
//   node tools/battle-pace-check.js
// One battle is played in the w95 and mac4c looks, both by 4.0.5's rules, at two speeds, fully animated or not, shooting together or apart; each run's time is set beside the time worked out from
// the routine's waits. A shot's five bolt steps, a tick each, run inside its wait at the default speed.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), ROOT = path.join(__dirname, '..'), J = ROOT + '/js/', PORT = +process.env.PORT || 8786;
const HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
function game() { // (one whose last battle of yours has some shots, and not too many)
  for (let seed = 1; seed < 60; seed++) {
    const G = HO.newGame({ rules: '405', computers: 3, humans: [{ name: 'Ann' }], seed, size: 'small' }), me = G.players.find(p => p.human);
    for (let i = 0; i < 30; i++) {
      me.auto = true; HO.endTurn(G); if (!me.alive || G.over) break;
      const b = (G.battles || []).find(x => x.sides && x.sides.includes(me.id) && x.rounds.length > 1 && x.rounds.flat().length >= 8 && x.rounds.flat().length <= 14 && x.rounds.flat().some(e => e.k) && x.rounds.flat().some(e => e.pre));
      if (b) { me.auto = false; return { G, b }; }
    }
  }
}
// the routine's own waits, in ticks: T from the group's start or the last drawn shot, T more a kill (twice where it asks twice)
function ticks(b, T, full, tog) {
  const alive = b.start.map(() => true), grp = new Map(); (b.grp || []).forEach((L, s) => L.forEach((g, i) => { if (g !== -1) g.forEach(u => grp.set(u, { k: s + ':' + i, u: g })); }));
  let sum = 0;
  for (const R of b.rounds) { let carry = 0; const shots = []; for (const E of R) { for (const p of E.pre || []) shots.push(Object.assign({ a: E.a, t: E.t, q: 1 }, p)); shots.push(E); }
    for (const ev of shots) { const kill = ev.p ? ev.snd === 3003 : !!ev.k, last = !!ev.l; if (ev.k && !ev.p) alive[ev.ti] = false; const emptied = ev.p ? ev.php === 0 : !grp.get(ev.ti).u.some(i => alive[i]);
      if (kill && full && (!tog || last)) carry += T; if (tog && !ev.q && (emptied || kill)) carry += T;
      if (!tog || !ev.q) { sum += Math.max(5, T + carry); carry = 0; } } }
  return sum;
}
(async () => {
  const X = game(); if (!X) throw new Error('no battle to play'); const { G, b } = X, text = HO.save(G), id = G.battles.indexOf(b);
  const sv = spawn('python3', ['-m', 'http.server', '' + PORT, '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700)); const br = await chromium.launch(); let bad = 0;
  console.log(`a battle of ${b.rounds.length} rounds, ${b.rounds.flat().length} drawn shots`);
  async function run(look, speed, full, tog) {
    const cx = await br.newContext({ viewport: { width: 1100, height: 800 } }), p = await cx.newPage(); p.on('pageerror', e => { bad++; console.log('BAD ' + look + ': ' + e.message); });
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${look}${look === 'w95' ? '&os=win95' : ''}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'));
    await p.evaluate(t => HOAPI.openGameText(t), text); await p.waitForTimeout(2000);
    const ms = await p.evaluate(async ([i, s, f, t]) => { const a = HOAPI; a.Prefs.battleSpeed = s; a.Prefs.fullAnim = f; a.Prefs.groupsTogether = t; for (let k = 0; k < 4; k++) a.closeModal();
      const t0 = performance.now(); a.openBattle(a.G.battles[i].id); return new Promise(r => { const f = () => { const c = [...document.querySelectorAll('[role=dialog]')].find(n => n.querySelector('canvas') && [...n.querySelectorAll('button')].some(x => /^(Done|OK|Skip|Stop)$/.test(x.textContent.trim()))), b = c && [...c.querySelectorAll('button')].some(x => /^(Done|OK)$/.test(x.textContent.trim())); if (b) r(performance.now() - t0); else if (performance.now() - t0 > 12000) r(-1); else setTimeout(f, 15); }; f(); }); }, [id, speed, full, tog]);
    await cx.close(); const want = ticks(b, speed || 10, full, tog) * 1000 / 60, ok = ms > 0 && Math.abs(ms - want) < want * 0.12 + 350; if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'BAD'} ${look}, ${speed || 'the default (10)'} ticks, ${full ? 'fully animated' : 'plain'}, ${tog ? 'together' : 'apart'}: ${(ms / 1000).toFixed(1)} s, ${(want / 1000).toFixed(1)} by the code`);
  }
  try { const jobs = []; for (const look of ['w95', 'mac4c']) for (const [s, f, t] of [[null, true, true], [20, true, true], [null, true, false], [null, false, true]]) jobs.push([look, s, f, t]);
    await Promise.all([0, 1].map(async w => { for (let i = w; i < jobs.length; i += 2) await run(...jobs[i]); })); }
  finally { await br.close(); sv.kill(); }
  console.log(bad ? 'FAILED: ' + bad : 'all as the code has it'); process.exit(bad ? 1 : 0);
})();
