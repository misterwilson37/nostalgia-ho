#!/usr/bin/env node
// Planning a route where a star lies beside a fleet's marker (Crossover 29, 25 Dec 2026): in each look, with the rules that have Plan route, a star is put a few pixels from the marker of a
// waiting fleet of yours, Plan route is begun, and the star is pressed by a finger, and by the mouse: it must be the route's stop. Then, with no route: the marker still takes the finger.
//
//   node tools/route-tap-check.js [skin ...] [--root=<a copy of the site>]     (NODE_PATH=$(npm root -g))
'use strict';
const path = require('path'), http = require('http'), fs = require('fs'), args = process.argv.slice(2), ROOT = path.resolve((args.find(a => a.startsWith('--root=')) || '--root=' + path.join(__dirname, '..')).slice(7));
const LOOKS = args.filter(a => !a.startsWith('--')); if (!LOOKS.length) LOOKS.push('classic', 'cozy', 'gemini', 'mac10', 'mac12', 'mac2c', 'dos', 'amiga', 'mac3c', 'mac4c', 'w95', 'mac5', 'ios'); // (not the Palm: its opening card lies over the map here)
const OWN = { mac3c: ['301'], mac4c: ['mac405'], w95: ['405'], gemini: ['gemini'], cozy: ['claude'] }, TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg' };
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html'))); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); } }); });
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const b = await require('playwright').chromium.launch(); let bad = 0;
  const one = async (skin, rules) => {
    const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true }), p = await ctx.newPage(), out = []; p.on('pageerror', e => out.push('error: ' + e.message));
    try {
      await p.goto(`http://127.0.0.1:${sv.address().port}/index.html?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 25000 }); await p.waitForTimeout(300);
      const have = await p.evaluate(async (rules) => { const G = HO.newGame({ seed: 7, rules, computers: 2, humans: [{ name: 'Ann' }], size: 'small' });
        const me = G.players.findIndex(q => q.human), home = G.stars.find(s => s.owner === me); // (a scout of yours, waiting at home)
        const f0 = { id: G.nextId++, owner: me, star: home.id, from: null, to: null, dist: 0, prog: 0, ships: {}, fuel: 0, sat: false, newThisTurn: false, name: '', delayed: false }, D = HO.findOrCreateDesign(G, G.players[me], { type: 'fighter', R: 12, V: 4, W: 2, S: 2, M: 0, name: 'Wren' }); f0.ships[D.id] = 1; f0.fuel = 99; G.fleets.push(f0); HOAPI.openGameText(HO.save(G)); await new Promise(r => setTimeout(r, 500)); return HO.feature(HOAPI.G, 'waypoints') && (HOAPI.UI.dots.some(d => d.mine && !d.sat && !d.transit) ? 'dots' : 'none'); }, rules);
      if (!have) { console.log(`--   ${skin} (${rules}): no Plan route`); return; }
      for (const how of have === 'dots' ? ['finger', 'mouse', 'finger, no route'] : ['finger', 'mouse']) // (no marker drawn: the star is put beside your own, whose fleet the look drags from the star)
        for (const [ax, ay] of [[9, 3], [5, 0], [0, 6], [-7, -4]]) {
        const at = await p.evaluate(([route, ax, ay]) => { const A = HOAPI, G = A.G, U = A.UI, cv = document.querySelector('#map'); for (let i = 0; i < 5 && document.querySelector('.scrim .win'); i++) A.closeModal(); U.route = null; U.sel = null; U.selFleet = null; U.drag = null; A.draw();
          { const f = G.fleets.find(x => x.owner === A.ME && !x.sat), h = G.stars[f.star], H = window.HOTHEME || {}, m = (H.mapPixel && H.mapPixel()) || [1, 1]; U.view.ox = cv.offsetWidth / m[0] * 0.45 - h.x * U.view.s; U.view.oy = cv.offsetHeight / m[1] * 0.35 - (H.mapUp ? G.H - h.y : h.y) * U.view.s; A.draw(); }
          for (const w of document.querySelectorAll('.am-rep, #msg, #palmformhit')) w.style.pointerEvents = 'none'; // (the windows over the map)
          const d = U.dots.find(d => d.mine && !d.sat && !d.transit) || (() => { const f = G.fleets.find(x => x.owner === A.ME && !x.sat), h = G.stars[f.star]; return { f: f.id, x: h.x * U.view.s + U.view.ox + 40, y: ((window.HOTHEME || {}).mapUp ? G.H - h.y : h.y) * U.view.s + U.view.oy, w: 0, h: 0 }; })(), f = G.fleets.find(x => x.id === d.f), v = U.view, s = window.__s = window.__s || G.stars.filter(s => s.id !== f.star && s.owner !== A.ME).sort((a, b) => HO.starDist(G, f.star, a.id) - HO.starDist(G, f.star, b.id))[0];
          const X = d.x + d.w / 2 + ax, Y = d.y + d.h / 2 + ay, h = G.stars[f.star]; const k = v.s; s.x = (X - v.ox) / k; s.y = (Y - v.oy) / k; if ((window.HOTHEME || {}).mapUp) s.y = G.H - s.y; if (route) U.route = { fleet: f.id, stops: [] }; A.draw();
          const r = cv.getBoundingClientRect(), z = [cv.offsetWidth / r.width, cv.offsetHeight / r.height], T = window.HOTHEME || {}, m = (T.mapPixel && T.mapPixel()) || [1, 1]; const x = r.x + X * m[0] / z[0], y = r.y + Y * m[1] / z[1]; const top = document.elementFromPoint(x, y); return { x, y, s: s.id, f: f.id, top: top === cv ? '' : (top && (top.id || top.className)) }; }, [!/no route/.test(how), ax, ay]);
        if (how === 'mouse') await p.mouse.click(at.x, at.y); else await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(60);
        const got = await p.evaluate(() => ({ stops: HOAPI.UI.route && HOAPI.UI.route.stops, sf: HOAPI.UI.selFleet })), ok = /no route/.test(how) ? skin === 'ios' || got.sf === at.f : got.stops && got.stops.length === 1 && got.stops[0] === at.s;
        if (!ok) out.push(`${how} at ${ax},${ay}: ${JSON.stringify(got)}${at.top ? ' (under ' + at.top + ')' : ''}`);
      }
    } catch (e) { out.push(e.message.split('\n')[0]); } finally { await ctx.close(); }
    if (out.length) bad++; console.log(`${out.length ? 'FAIL' : 'ok  '} ${skin} (${rules})${out.length ? ': ' + out.length + ' presses: ' + out.join('; ').slice(0, 420) : ''}`);
  };
  try { const q = LOOKS.flatMap(s => [...(OWN[s] || []), 'original'].map(r => [s, r])); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(...q.shift()); })); } finally { await b.close(); sv.close(); sv.closeAllConnections(); }
  process.exit(bad ? 1 : 0);
})();
