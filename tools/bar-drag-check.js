#!/usr/bin/env node
// A budget bar dragged slowly shares out the money as the program does (HO.barDragPm, rs.barPixels; Jake, 26 Dec 2026).
//   node tools/bar-drag-check.js [--rules=12] [--skins=mac12,mac2c,dos,classic]      (5.0.5: --rules=original --skins=mac5; the same with palm, ios, android) (needs Playwright's Chromium)
// A game with 18 colonies, shares set by hand; Tech is dragged from 33% to 8% by the mouse in steps of a quarter of a pixel. Every share asked for must be one the program's bar (rs.barPixels, 77 by default) can ask for,
// and each of the other bars must end within 1.5% of its fair part of what was let go.
'use strict';
const path = require('path'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 9280 + (process.pid % 90)), arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const SKINS = arg('skins', 'mac12,mac2c,dos,classic').split(','), RULES = arg('rules', '12'), GAME = HO.save(HO.newGame({ name: 'Ann', seed: 5, computers: 1, rules: RULES, size: 'medium', density: 'dense', shape: 'circle', iq: 'average', start: 'normal', cstart: 'normal' }));
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(); let bad = 0;
  const one = async (s) => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), wrong = []; p.on('pageerror', e => wrong.push('page error: ' + e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${s}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(500);
    await p.evaluate((t) => { HOAPI.openGameText(t); }, GAME); await p.waitForFunction(() => window.HOAPI && HOAPI.G); await p.waitForTimeout(600);
    if (s === 'palm') { await p.keyboard.press('Enter'); await p.waitForTimeout(400); } // (its first form)
    const r = await p.evaluate(() => { const A = HOAPI, G = A.G, me = A.me(), rs = HO.rules(G); A.closeModal(); A.UI.inbox = []; A.renderMsg();
      for (const s of G.stars.filter(s => s.owner < 0).slice(0, 17)) { s.owner = me.id; s.pop = 40; s.oInc = 1000; s.queue = []; if (window.HO.rules(G).dragTech === window.HO.RULESETS.original.dragTech) window.HO.rules(G).setBars(s, 500, 500); else s.bars = [500, 0, 500]; } if (rs.slots) rs.slots(G, me);
      const mine = HO.colonies(G, me.id), w = [145, 159, 122, 36, 19, 16, 47, 19, 57]; me.budget.col = {}; mine.forEach((s, i) => { me.budget.col[s.id] = (w[i] || 0) / 1000; }); me.budget.tech = 0.33; me.budget.savings = 0.05; A.renderPanel(); A.renderPanel();
      window.ASKED = []; const bp = rs.barPixels; window.LEN = typeof bp === 'object' ? (bp.look && HOTHEME.barPoints ? HOTHEME.barPoints() : bp.budget) : bp || 77; const mb = [...document.querySelectorAll('.palmbtn')].find(x => x.getAttribute('aria-label') === 'Money') || (getComputedStyle(document.querySelector('#panel')).visibility === 'hidden' && document.querySelector('.ios-col .ios-btn')); if (mb) mb.click(); const d = rs.dragShare; rs.dragShare = function (g, q, k, pm) { ASKED.push(pm); return d.apply(this, arguments); }; return [G.opts.rules, mine.length]; });
    // Tech's bar: the page's own row, or a drawn pane's (its data-bars)
    const at = () => p.evaluate(() => { const see = (n) => { const r = n.getBoundingClientRect(); return r.width > 20 && document.elementFromPoint(r.left + 3, r.top + r.height / 2) && n.contains(document.elementFromPoint(r.left + 3, r.top + r.height / 2)) ? r : null; };
      for (const n of document.querySelectorAll('.track[data-key="b:tech"]')) { n.scrollIntoView({ block: 'nearest' }); const r = see(n); if (r) return { x: r.left, y: r.top + r.height / 2, w: r.width }; }
      for (const c of document.querySelectorAll('canvas.low12, canvas[data-help="budget"][data-bars]')) { const b = JSON.parse(c.dataset.bars || '[]').find(x => /^tech/i.test(x.label)), r = c.getBoundingClientRect(), k = r.width / +c.dataset.w; if (b) return { x: r.left + b.x * k, y: r.top + (b.y + b.h / 2) * r.height / +c.dataset.h, w: b.w * k }; } // (drawn, with data-bars)
      for (const n of document.querySelectorAll('[data-kbar^="low:"]')) if (/^tech/i.test(n.getAttribute('aria-label') || '')) { const r = n.getBoundingClientRect(); return { x: r.left + r.width * 2 / 81, y: r.top + r.height / 2, w: r.width * 77 / 81 }; } // (keyBars301: 2 round the bar)
      return null; });
    await p.waitForTimeout(700); let T = await at(); for (let i = 0; !T && i < 24; i++) { const q = await p.evaluate(() => { const n = document.querySelector('canvas.low12, canvas[data-help="budget"][data-bars]'); if (!n) return null; const r = n.getBoundingClientRect(); return [r.right - r.width * 6 / +n.dataset.w, r.bottom - r.height * 6 / +n.dataset.h]; }); if (!q) break; await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.up(); /* (the pane's own down arrow) */ await p.waitForTimeout(100); T = await at(); }
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
    if (!T) wrong.push('no Tech bar found'); else {
      const shares = () => p.evaluate(() => { const q = HOAPI.me().budget, o = { savings: Math.round(q.savings * 1000), tech: Math.round(q.tech * 1000) }; for (const k in q.col) if (q.col[k]) o[HOAPI.G.stars[k].id] = Math.round(q.col[k] * 1000); return o; });
      const was = await shares(), [from, to] = await p.evaluate(() => { const sc = HOAPI.budgetScale(); return [sc.toX(330), sc.toX(80)]; }), n = Math.round(T.w * (from - to) * 4); await p.mouse.move(T.x + T.w * from, T.y); await p.mouse.down(); await p.mouse.move(T.x + T.w * to, T.y, { steps: Math.min(n, 160) }); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(150);
      const now = await shares(), rest = 1000 - was.tech, off = Object.keys(was).filter(k => k !== 'tech').map(k => [k, now[k] - was[k] * (1000 - now.tech) / rest]), most = Math.max(...off.map(x => Math.abs(x[1])));
      // (the 5 family's own rounding, FUN_1008a7a0, leaves small bars as they are in a slow drag: fairness isn't asked of it, but that no pixel is stepped twice; 2: iOS steps at every touch event)
      const [five, twice] = await p.evaluate(() => { const bp = HO.rules(HOAPI.G).barPixels; return [typeof bp === 'object' ? (bp.every ? 2 : 1) : 0, ASKED.filter((v, i) => i && v === ASKED[i - 1]).length]; });
      const px = await p.evaluate(() => { const g = HOAPI.G, sc = HOAPI.budgetScale(), ok = new Set([...Array(LEN + 1).keys()].map(i => Math.trunc(sc.toValue(i / LEN) + 1e-6))); return [ASKED.length, ASKED.filter(v => !ok.has(v)).length, sc.id]; });
      if (now.tech > 110 || now.tech < 50) wrong.push('Tech ended at ' + now.tech); if (px[1]) wrong.push(`${px[1]} of ${px[0]} shares asked for are not a whole pixel's`); if (most > 15 && !five) wrong.push('shared out unfairly: ' + JSON.stringify({ was, now })); if (five === 1 && twice) wrong.push(twice + ' steps within one pixel');
      console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${s}, rules ${r[0]}, ${r[1]} colonies, ${px[2]}: ${px[0]} steps, the furthest bar ${(most / 10).toFixed(1)}% from its fair part`);
    }
    if (wrong.length) { bad++; console.log('     ' + wrong.join('\n     ')); } await c.close();
  };
  try { await Promise.all(SKINS.map(one)); } finally { await b.close(); sv.kill(); }
  console.log(bad ? `FAIL ${bad}` : 'all ok'); process.exit(bad ? 1 : 0);
})();
