#!/usr/bin/env node
// The browser's store full: the game must say it isn't being saved, once a turn, and hand the game over as a file that opens again; and be quiet once there is room (save, notKept: js/skins/classic/ui.js).
//   NODE_PATH=$(npm root -g) node tools/store-full.js [skin:rules[:lang] ...]     (in Firefox: tools/other-browser.js; the file itself is then not looked at)
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const LIST = process.argv.slice(2).filter(a => !a.startsWith('--')), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8), PORT = 8767, OTHER = process.env.OTHER;
const runs = LIST.length ? LIST : ['mac5:original', 'classic:original:fr', 'mac10:10', 'mac12:12', 'mac2:mac20', 'dos:dos:de', 'amiga:amiga', 'mac3:301', 'mac4c:405', 'w95:405', 'palm:palm', 'ios:ios:tr', 'android:android', 'cozy:claude:es'];
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 1000));
  const b = await chromium.launch(); let bad = 0;
  const one = async (run) => {
    const [skin, rules, lang] = run.split(':'), errs = []; const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
    try {
      await p.goto(`http://localhost:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && window.HO); await p.waitForTimeout(800);
      await p.evaluate(([rules, lang]) => { const G = HO.newGame({ seed: 5, rules, size: 'small', computers: 2, iq: 'smart', humans: [{ name: 'Ann' }], lang }); G.gameId = 111; localStorage.setItem('ho5.save', HO.save(G)); if (lang) localStorage.setItem('ho5.language', lang); }, [rules, lang]);
      await p.reload(); await p.waitForFunction(() => window.HOAPI && window.HO); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForFunction(() => HOAPI.G, null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const T = () => [...document.querySelectorAll('.toast.notkept')], o = {}; if (!HOAPI.G) return { none: true };
        for (const s of ['x'.repeat(100000), 'x'.repeat(300)]) try { for (let i = 0; ; i++) localStorage.setItem('fill' + s.length + '.' + i, s); } catch (e) { }
        HOAPI.G.players[0].notes9 = 'z'.repeat(70000); HOAPI.save(); HOAPI.save(); o.said = T().length; T().forEach(d => d.querySelectorAll('button')[1].click()); HOAPI.save(); o.again = T().length;
        HOAPI.G.turn++; HOAPI.save(); o.nextTurn = T().length; const q = T()[0].getBoundingClientRect(); o.inside = q.left >= 0 && q.top >= 0 && q.right <= innerWidth + 1 && q.bottom <= innerHeight + 1; const k = T()[0].querySelector('button').getBoundingClientRect(), hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); o.reach = !!(hit && hit.closest('.notkept')); return o;
      });
      if (r.none) throw new Error('the game did not open');
      await p.waitForTimeout(300); r.text = await p.evaluate(() => document.querySelector('.toast.notkept').textContent.slice(0, 40)); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `full-${skin}.png`) });
      let file = 'not looked at';
      if (!OTHER) { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.toast.notkept button').first().click()]); const t = fs.readFileSync(await d.path(), 'utf8'); file = await p.evaluate(t => HO.load(t).players[0].notes9.length === 70000, t); }
      const quiet = await p.evaluate(() => { HOAPI.G.turn++; HOAPI.save(); const was = document.querySelectorAll('.toast.notkept').length; for (const k of Object.keys(localStorage)) if (k.startsWith('fill')) localStorage.removeItem(k); HOAPI.save(); return was === 1 && !document.querySelector('.toast.notkept') && localStorage.getItem('ho5.save').includes('zzzz'); });
      const ok = r.said === 1 && r.again === 0 && r.nextTurn === 1 && r.inside && r.reach && file && quiet && !errs.length; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', run, JSON.stringify(r), 'file', file, 'quiet', quiet, errs.join(' ').slice(0, 200));
    } catch (e) { bad++; console.log('FAIL', run, String(e).split('\n')[0].slice(0, 200)); } finally { await c.close(); }
  };
  const q = runs.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); sv.kill(); console.log(bad ? `${bad} FAILED` : 'store full: ok'); process.exit(bad ? 1 : 0);
})();
