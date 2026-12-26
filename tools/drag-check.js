// Dragging on the galaxy map in the looks of Mac 1.2F, Mac 2.0.1, DOS 2.0 and Windows 2.0, by the mouse: a press on any star starts the line, with a fleet of yours or without; over empty space it
// stays on the last star; let go there and nothing changes; on the fleet's own star a short press changes nothing and one of 16 ticks or more clears its orders; at the pane's edge the map
// scrolls (FollowPathDrag, 1.2F @c69d6; FUN_1080_09e5 and 0ba7). (26 Dec 2026)
//   NODE_PATH=$(npm root -g) node tools/drag-check.js [--skins=mac10,mac12,mac2,mac2c,dos,win31] [--modern] [--shots=folder]
'use strict';
const path = require('path'), { chromium } = require('playwright'), { spawn } = require('child_process');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('='), modern = process.argv.includes('--modern');
const RULES = { mac10: '10', mac2: 'mac20', mac2c: 'mac20', mac12: '12', dos: 'dos', win31: 'dos' };
(async () => {
  const port = 8700 + process.pid % 90, sv = spawn('python3', ['-m', 'http.server', '' + port, '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700)); const b = await chromium.launch(); let bad = 0;
  try { await Promise.all(arg('skins', 'mac10,mac12,mac2,mac2c,dos,win31').split(',').map(one)); } finally { await b.close(); sv.kill(); }
  async function one(sk) {
    const no = [], p = await (await b.newContext({ viewport: { width: sk.startsWith('mac') ? 660 : 1100, height: sk.startsWith('mac') ? 500 : 760 } })).newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => no.push('error ' + e.message));
    await p.goto(`http://127.0.0.1:${port}/?skin=${sk === 'win31' ? 'dos&os=win31' : sk === 'dos' ? 'dos&os=dos' : sk}`, { timeout: 25000 });
    await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 20000 }); await p.waitForTimeout(500);
    const G = HO.newGame({ name: 'Ann', seed: 119, computers: 1, rules: RULES[sk], size: 'large', density: 'dense' }); G.opts.modern = modern; G.players[0].auto = true; for (let i = 0; i < 9; i++) HO.endTurn(G); G.players[0].auto = false;
    const me = G.players[0], hs = me.homeStar, f = G.fleets.find(q => q.owner === 0 && !q.sat && !HO.fleetDesigns(G, q).some(d => d.type === 'colony')); f.star = hs; f.to = f.dest = null; f.path = null; f.fuel = HO.fleetMaxRange(G, f);
    const near = G.stars.filter(s => s.id !== f.star && HO.canReach(G, f, s.id)).sort((a, c) => HO.starDist(G, f.star, a.id) - HO.starDist(G, f.star, c.id))[0];
    G.fleets = G.fleets.filter(q => q === f || q.star !== f.star || q.owner !== 0); HO.orderMove(G, f, near.id); me.msgs = [];
    await p.evaluate(t => HOAPI.openGameText(t), HO.save(G)); await p.waitForTimeout(1500); for (let i = 0; i < 8; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(60); }
    const st = () => p.evaluate(([fid]) => { const A = HOAPI, d = A.UI.drag, q = A.G.fleets.find(x => x.id === fid); return { drag: d && { fleet: d.fleet, from: d.from, last: d.last, hover: A.UI.hover }, dest: q.dest != null ? q.dest : q.to, sel: A.UI.sel, ox: A.UI.view.ox, oy: A.UI.view.oy, s: A.UI.view.s }; }, [f.id]);
    // where a star is on the page, and the pane
    const at = (sid) => p.evaluate((i) => { const A = HOAPI, v = A.UI.view, s = A.G.stars[i], c = [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0], r = c.getBoundingClientRect(), m = A.map(), k = r.width / m.w; return { x: r.x + (v.ox + s.x * v.s) * k, y: r.y + (v.oy + s.y * v.s) * k, L: r.x, T: r.y, W: r.width, H: r.height, k }; }, sid);
    const pane = await at(f.star), inside = async (sid) => { const q = await at(sid); return q.x > q.L + 40 && q.x < q.L + q.W - 60 && q.y > q.T + 60 && q.y < q.T + q.H - 60; };
    const vis = []; for (const s of G.stars) if (await inside(s.id)) vis.push(s.id);
    const all = await Promise.all(G.stars.map(s => at(s.id))), empty = (() => { for (let y = pane.T + 120; y < pane.T + pane.H - 80; y += 7) for (let x = pane.L + 90; x < pane.L + pane.W - 80; x += 7) if (all.every(q => Math.hypot(q.x - x, q.y - y) > 45)) return { x, y }; return null; })();
    const other = vis.find(i => i !== f.star && !G.fleets.some(q => q.star === i && q.owner === 0)), third = vis.find(i => i !== f.star && i !== other), S = await at(f.star), O = await at(other), T3 = await at(third);
    if (!empty) no.push('no empty place found'); const shot = async (n) => { if (arg('shots', '')) await p.screenshot({ path: `${arg('shots', '')}/drag-${sk}-${n}.png` }); };
    const go = async (...L) => { for (const q of L) await p.mouse.move(q.x, q.y, { steps: 4 }); }, down = async (q) => { await p.mouse.move(q.x, q.y); await p.mouse.down(); };
    // a star with no fleet: the line all the same, kept over empty space
    await down(O); await go(T3); let q = await st(); if (!q.drag || q.drag.from !== other || q.drag.last !== third) no.push('no line from a star without a fleet ' + JSON.stringify(q.drag));
    await go(empty); await shot('kept'); q = await st(); if (!q.drag || q.drag.last == null || q.drag.hover != null) no.push('the line left its last star over empty space'); await p.mouse.up();
    // a fleet let go over empty space keeps its orders
    await down(S); await go(T3, empty); q = await st(); if (!q.drag || q.drag.fleet == null) no.push('the fleet was not picked up from its star'); await shot('fleet'); await p.mouse.up(); q = await st(); if (q.dest !== near.id) no.push('let go over empty space, its orders became ' + q.dest);
    // its own star: a short press, then a long one
    await p.mouse.move(S.x, S.y); await p.mouse.down(); await p.mouse.up(); q = await st(); if (q.dest !== near.id) no.push('a short press cleared the orders'); await p.waitForTimeout(700);
    await p.mouse.down(); await p.waitForTimeout(420); await p.mouse.up(); q = await st(); if (q.dest != null) no.push('a long press left the orders'); await p.waitForTimeout(700);
    // the edges: whichever way the map can scroll
    const v0 = await st(); let moved = 0; await down(S);
    for (const e of [{ x: pane.L + 4, y: S.y }, { x: pane.L + pane.W - 4, y: S.y }, { x: S.x, y: pane.T + 4 }, { x: S.x, y: pane.T + pane.H - 4 }]) { const a = await st(); await go(e); for (let i = 0; i < 4; i++) await p.mouse.move(e.x, e.y + (i % 2 ? 1 : 0)); const c = await st(); if (a.ox !== c.ox || a.oy !== c.oy) moved++; await go(S); }
    await shot('edge'); await p.mouse.move(S.x, S.y); await p.mouse.up(); const fits = await p.evaluate(() => [...document.querySelectorAll('[role=scrollbar][aria-valuemax]')].every(e => +e.getAttribute('aria-valuemax') === 0)); if (!moved && !fits) no.push('no edge scrolls the map'); void v0;
    if (no.length) bad++; console.log(`${sk}${modern ? ' (modern)' : ''}: ${no.length ? no.join('; ') : `ok (${fits ? 'the whole map shows' : moved + ' edges scroll'})`}`); await p.context().close();
  }
  process.exit(bad ? 1 : 0);
})();
