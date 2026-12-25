#!/usr/bin/env node
// Two tabs of one browser: the tab whose game another tab's save has replaced says so, once, with the game as a file; and a game that doesn't fit in the browser's store is refused in words, the game on the
// screen left as it is (js/skins/classic/ui.js: the storage listener, putGame).   NODE_PATH=$(npm root -g) node tools/two-tabs.js [skin:rules ...]
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs'), PORT = 8768;
const runs = process.argv.slice(2).length ? process.argv.slice(2) : ['mac5:original', 'classic:original', 'dos:dos', 'mac12:12', 'w95:405', 'amiga:amiga', 'ios:ios', 'palm:palm'];
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 1000));
  const b = await chromium.launch(); let bad = 0;
  const one = async (run) => {
    const [skin, rules] = run.split(':'), errs = [], c = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const tab = async (id) => {
      const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); await p.goto(`http://localhost:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && window.HO); await p.waitForTimeout(800);
      if (id) await p.evaluate(([rules, id]) => { const G = HO.newGame({ seed: id, rules, size: 'small', computers: 2, iq: 'smart', humans: [{ name: 'Ann' }] }); G.gameId = id; localStorage.setItem('ho5.save', HO.save(G)); }, [rules, id]);
      await p.reload(); await p.waitForFunction(() => window.HOAPI && window.HO); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForFunction(() => HOAPI.G, null, { timeout: 8000 }); await p.waitForTimeout(500); return p;
    };
    const said = (p) => p.evaluate(() => document.querySelectorAll('.toast.othertab').length), save = async (p) => { await p.evaluate(() => { HOAPI.G.log9 = (HOAPI.G.log9 || 0) + 1; HOAPI.save(); }); await new Promise(r => setTimeout(r, 250)); };
    try {
      const own = rules === 'ios' || rules === 'android', r = {}, A = await tab(5); await save(A); r.alone = await said(A); // 0
      const B = await tab(6); await save(B); r.replaced = await said(A); r.theOther = await said(B); // 1 (0 where Saved Games keep both), 0
      if (!own) { const [d] = await Promise.all([A.waitForEvent('download'), A.evaluate(() => document.querySelector('.toast.othertab button').click())]); r.file = await A.evaluate(t => HO.load(t).gameId, fs.readFileSync(await d.path(), 'utf8')); await save(B); r.again = await said(A); }
      const C = await tab(0); await save(C); r.sameGame = await said(B); // the same game in two tabs: 1
      const full = await C.evaluate(async () => { const G = HOAPI.G, year = G.year, was = localStorage.getItem('ho5.save').length; for (const s of ['x'.repeat(100000), 'x'.repeat(300)]) try { for (let i = 0; ; i++) localStorage.setItem('fill' + s.length + '.' + i, s); } catch (e) { }
        const g = HO.load(HO.save(G)); g.pad9 = 'z'.repeat(90000); const ok = HOAPI.openGameText(HO.save(g)); await new Promise(r => setTimeout(r, 200)); return { ok, said: document.querySelectorAll('.toast:not(.notkept):not(.othertab)').length, here: HOAPI.G === G && G.year === year, kept: localStorage.getItem('ho5.save').length === was }; });
      const ok = r.alone === 0 && r.replaced === (own ? 0 : 1) && r.theOther === 0 && (own || (r.file === 5 && r.again === 0)) && r.sameGame === 1 && full.ok === false && full.said === 1 && full.here && full.kept && !errs.length; if (!ok) bad++;
      console.log(ok ? 'ok  ' : 'FAIL', run, JSON.stringify(r), JSON.stringify(full), errs.join(' ').slice(0, 200));
    } catch (e) { bad++; console.log('FAIL', run, String(e).split('\n')[0].slice(0, 220)); } finally { await c.close(); }
  };
  const q = runs.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); sv.kill(); console.log(bad ? `${bad} FAILED` : 'two tabs: ok'); process.exit(bad ? 1 : 0);
})();
