// Modern conveniences on, the windows of 3.0.1 and 4.0.5 that no menu command leads to are still the program's own, not the remake's plain ones (26 Dec 2026: the Windows 95 battle window was not):
//   node tools/own-windows-check.js [look ...]      (w95, mac3, mac3c, mac4, mac4c)
// a battle; the window a double tap on a fleet opens; a fleet sent past its fuel (its box once, then nothing, and no sound); 4.0.5's Radical Research.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), ROOT = path.join(__dirname, '..'), J = ROOT + '/js/', PORT = +process.env.PORT || 8788;
const HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
const LOOKS = { w95: '405', mac3: '301', mac3c: '301', mac4: 'mac405', mac4c: 'mac405' }, want = process.argv.slice(2);
function game(rules) { // (one in which you have fought, with a fleet standing at a star)
  for (let seed = 1; seed < 20; seed++) {
    const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed, size: 'small' }), me = G.players.find(p => p.human);
    for (let i = 0; i < 25; i++) {
      me.auto = true; HO.endTurn(G); if (!me.alive || G.over) break;
      if (G.battles.some(b => b.sides.includes(me.id)) && G.fleets.some(f => f.owner === me.id && !f.sat && f.star != null && f.to == null && Object.keys(f.ships).length === 1)) { me.auto = false; G.opts.modern = G.opts.patch = true; if (rules !== '301') me.hand405 = 1 | 8 | 64 | 1024; return HO.save(G); }
    }
  }
  throw new Error('no game with a battle and a fleet: ' + rules);
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch(); let bad = 0;
  try {
    for (const [skin, rules] of Object.entries(LOOKS).filter(([k]) => !want.length || want.includes(k))) {
      const p = await (await b.newContext({ viewport: { width: 1100, height: 800 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'));
      await p.evaluate(t => HOAPI.openGameText(t), game(rules)); await p.waitForTimeout(700);
      const run = (body) => p.evaluate(async (body) => {
        const a = HOAPI, T = HOTHEME, snd = []; a.closeModal(); document.querySelectorAll('.scrim').forEach(e => e.remove());
        const f = a.G.fleets.find(f => f.owner === a.ME && !f.sat && f.star != null && f.to == null && Object.keys(f.ships).length === 1), o = a.Sound.play; a.Sound.play = (n) => { snd.push(n); };
        const r = (0, eval)('(function(a,T,f){' + body + '})')(a, T, f); await new Promise(r => setTimeout(r, 200)); a.Sound.play = o;
        const w = [...document.querySelectorAll('.scrim > *')].filter(e => e.offsetWidth).pop(), t = w && w.querySelector('.wtitle');
        return { cls: w ? w.className : '', bar: !!(t && t.offsetHeight), r, snd: snd.length, words: w ? w.innerText.replace(/\s+/g, ' ').slice(0, 200) : '' };
      }, body);
      const own = (q) => /w95dlgwin|w95msgwin|dl20w|bw12m/.test(q.cls) && !q.bar, say = (ok, what, q) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', skin, what, ok ? '' : JSON.stringify(q)); };
      let q = await run('a.openBattle(a.G.battles.find(b => b.sides.includes(a.ME)).id)'); say(own(q), 'battle', q);
      q = await run('HO.rules(a.G).organizeFleets ? a.openOrganize(f.star) : a.openSplit(f)'); say(own(q) && /Organize Fleets/.test(q.words), 'double tap on a fleet', q);
      q = await run('return T.quietRange() && T.outOfRangeAlert(f, 0)'); say(own(q) && /enough fuel/.test(q.words) && q.r === true && !q.snd, 'past its fuel', q);
      q = await run('return T.outOfRangeAlert(f, 0)'); say(!q.cls && q.r === true && !q.snd, 'past its fuel again', q);
      if (rules !== '301') { q = await run('a.openRadicalHand()'); say(own(q) && /cancel one research program/.test(q.words) && (skin === 'w95' || !/\./.test(q.words)), 'radical research', q); }
      say(!errs.length, 'no page errors', errs); await p.context().close();
    }
  } finally { await b.close(); process.kill(sv.pid); }
  process.exit(bad ? 1 : 0);
})();
