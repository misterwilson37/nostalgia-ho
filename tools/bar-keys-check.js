#!/usr/bin/env node
// The spending bars and Tab by keys alone in the 1.2, 2.0.1, DOS and Windows 2.0 looks (Crossover 37, 25 Dec 2026): real key presses, from a page nothing on which has the keyboard.
//   node tools/bar-keys-check.js [look ...] [--browser=firefox] [--shots=<folder>]     (NODE_PATH=$(npm root -g))
// Shift+Tab leaves the map; every bar is come to by Tab; each arrow moves it the right way (a bar that can't move any further aside), it keeps the keyboard, a second press moves it on;
// the shares still sum to 1. Then two fleets at a star: Tab from the map goes through them, after a click on a button too, and with one fleet Tab goes on to the page.
'use strict';
const path = require('path'), { spawn } = require('child_process'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, PORT = +(process.env.PORT || 8791), shots = opt('shots');
const LOOKS = [['mac12', '12'], ['mac2', 'mac20'], ['mac2c', 'mac20'], ['mac2c', 'original'], ['dos', 'dos'], ['dos', 'dos', 'win31'], ['mac10', '10']], only = args.filter(a => !a.startsWith('--'));
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await require('playwright')[opt('browser', 'chromium')].launch(); let bad = 0;
  const one = async ([skin, rules, os]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), out = [], no = (ok, t) => { if (!ok) out.push(t); return ok; }; p.on('pageerror', e => out.push('error: ' + e.message)); let n = 0;
    try {
      if (os) await p.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ho5.os.' + skin, os]);
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(400);
      const load = (two) => p.evaluate(async ([rules, two]) => { const G = HO.newGame({ seed: 7, rules, computers: 2, humans: [{ name: 'Ann' }], size: 'small' }), me = G.players.findIndex(q => q.human), h = G.stars.find(s => s.owner === me);
        for (let i = 0; i < two; i++) { const D = HO.findOrCreateDesign(G, G.players[me], { type: 'fighter', R: 6, V: 2, W: 2 + i, S: 2, M: 0, name: 'Wren ' + i }); G.fleets.push({ id: G.nextId++, owner: me, star: h.id, from: null, to: null, dist: 0, prog: 0, ships: { [D.id]: 1 }, fuel: 6, sat: false, newThisTurn: false, name: '', delayed: false }); }
        HOAPI.openGameText(HO.save(G)); await new Promise(r => setTimeout(r, 500)); for (let i = 0; i < 6 && document.querySelector('.scrim .win'); i++) HOAPI.closeModal(); HOAPI.UI.sel = h.id; HOAPI.UI.selFleet = null; HOAPI.renderPanel(); HOAPI.draw(); if (document.activeElement) document.activeElement.blur(); }, [rules, two]);
      const at = () => p.evaluate(() => { const e = document.activeElement, s = e.getAttribute('role') === 'slider' && !e.closest('.scrim'), G = HOAPI.G, m = G.players[HOAPI.ME], r = s && e.getBoundingClientRect(), t = m.talloc, bu = m.budget; return { bar: s ? e.getAttribute('aria-label') + '/' + (e.dataset.kbar12 || e.dataset.kbar10 || e.dataset.key || '') : null, now: s ? +e.getAttribute('aria-valuenow') : null, big: !s || (r.width > 4 && r.height > 4), body: e === document.body, fleet: HOAPI.UI.selFleet,
        sum: Object.values(t).reduce((x, y) => x + y, 0), bsum: bu.tech + bu.savings + Object.values(bu.col).reduce((x, y) => x + y, 0) }; });
      const key = async (k) => { await p.keyboard.press(k); await p.waitForTimeout(50); return at(); };
      await load(0); let s = await key('Shift+Tab'); const seen = []; await p.evaluate(() => { document.activeElement.blur(); });
      const got = new Set(); for (let i = 0; i < 90; i++) { s = await key('Tab'); if (s.bar && !got.has(s.bar)) { got.add(s.bar); seen.push(s.bar); no(s.big, s.bar + ' has no size'); if (shots && seen.length === 2) await p.screenshot({ path: `${shots}/bk-${skin}${os || ''}.png` });
        for (const [k, d] of [['ArrowUp', 1], ['ArrowDown', -1]]) { const a0 = s; s = await key(k); if (!no(s.bar === a0.bar, `${a0.bar} lost the keyboard to ${s.bar} on ${k}`)) break; no((s.now - a0.now) * d > 0 || (d > 0 ? a0.now >= 98 : a0.now <= 2) , `${k} took ${a0.bar} from ${a0.now} to ${s.now}`); no(Math.abs(s.bsum - 1) < 0.02, 'the budget sums to ' + s.bsum); }
        const a1 = s; s = await key('ArrowRight'); const s2 = await key('ArrowRight'); no(s2.now > a1.now || a1.now >= 95, `${a1.bar}: two presses, ${a1.now} to ${s2.now}`); s = s2; } else if (s.bar) break; }
      n = seen.length; const want = skin === 'mac2c' && rules === 'original' ? 11 : 10; no(n >= want, `${n} bars come to by Tab, not ${want}: ${seen.join(', ')}`);
      if (skin !== 'mac10') { await load(2); s = await key('Tab'); const f1 = s.fleet; no(f1 != null && s.body, 'Tab from the map took no fleet'); s = await key('Tab'); no(s.fleet !== f1 && s.fleet != null, 'the second Tab, the same fleet');
        const c = await p.evaluate(() => { const e = [...document.querySelectorAll('#menubar .mbtn, #panel button, #msg button')].find(x => x.getClientRects().length); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.mouse.click(...c); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(100); const f2 = (await at()).fleet; s = await key('Tab'); no(s.fleet !== f2, 'after a click on a button Tab went to the page, not the next fleet');
        await load(1); await key('Tab'); s = await key('Tab'); no(!s.body, 'with one fleet, selected, Tab stays on the map'); }
    } catch (e) { out.push(e.message.split('\n')[0]); }
    await p.close(); if (out.length) bad++; console.log(`${out.length ? 'FAIL' : 'ok  '} ${skin}${os ? ':' + os : ''} (${rules}): ${n} bars${out.length ? '; ' + out.join('; ').slice(0, 700) : ''}`);
  };
  try { const q = LOOKS.filter(l => !only.length || only.includes(l[0])); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
