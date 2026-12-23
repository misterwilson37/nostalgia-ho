#!/usr/bin/env node
// BAR DRAG PROBE: drags every budget and technology bar of one skin x ruleset at one window size, the way tools/real-play.js does (down, along,
// past both ends, back, held, then let go), and prints for each bar what it showed WHILE HELD and what the game kept after. Quicker than a full
// real-play run when a drag looks wrong, and it says which bar moved instead. Made 29 Nov 2026 from the scratch scripts that found:
// the DOS skin's empty Savings bar losing a finger to the scale strip above it, Windows 95's lying-down Technology bars with no fill on phones,
// and the 28 Nov "dragging Savings moved Tech" bug (docs/real-play.md, "Bar drags, 29 Nov").
//
//   NODE_PATH=$(npm root -g) node tools/bar-drag.js --skin=dos --rules=dos [--os=win31] [--size=phone-l|390x844:touch|desktop] [--url=http://127.0.0.1:8765/]
//
// Serve the repo yourself first (python3 -m http.server 8765 --bind 127.0.0.1 &, and stop it by its PID). Touch sizes use CDP touches in the
// screen's pixels, scaled by the page's zoom (a page wider than the phone is shown zoomed out). DOM bars (.track) and canvas bars (a canvas's
// data-bars, the Mac 1.0 to 4.0.5 skins) are both covered; bars behind another window (the Amiga's) are skipped, as a person can't reach them.
// HOAPI is read to report, and used only to start the game where the skin's own start would need typing (the Amiga's Enter game name).
'use strict';
let pw; try { pw = require('playwright'); } catch (e) { console.error('Playwright is needed (NODE_PATH=$(npm root -g)).'); process.exit(2); }
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SIZES = { 'phone-p': [390, 844, true], 'phone-l': [844, 390, true], pad: [1024, 768, true], desktop: [1920, 1080, false], '4k': [3840, 2160, false] };
const size = opt('size', 'desktop'), m = /^(\d+)x(\d+)(:touch)?$/.exec(size), [W, H, TOUCH] = SIZES[size] || (m ? [+m[1], +m[2], !!m[3]] : SIZES.desktop);
const SKIN = opt('skin', 'classic'), RULES = opt('rules', ''), OS = opt('os', ''), URL0 = opt('url', 'http://127.0.0.1:8765/').replace(/\/?$/, '/');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pw.chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: TOUCH, isMobile: TOUCH }), p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.clear(); if (/[?&]form\b/.test(location.search)) localStorage.setItem('ho5.name', 'Tester'); } catch (e) {} });
  // the New Game window from the skin's own title screen (a ?rules= link can carry another skin's choice), the ruleset and look picked in it
  await p.goto(`${URL0}index.html?skin=${SKIN}`); await sleep(800);
  await p.click('#tnew', { timeout: 4000 }).catch(() => {});
  if (!await p.waitForSelector('form.newgame', { state: 'attached', timeout: 8000 }).catch(() => null)) { // (the DOS and Windows 3.1 screens open on their licence and startup windows: the form by its link)
    await p.goto(`${URL0}index.html?skin=${SKIN}&form${OS ? '&os=' + OS : ''}&rules=${RULES || 'dos'}`); await p.waitForSelector('form.newgame', { state: 'attached', timeout: 15000 });
  } // (the iOS and Android skins keep the form hidden behind their own screens)
  const picked = await p.evaluate(([r, os, skin]) => {
    const f = document.querySelector('form.newgame'), ed = f.querySelector('select[name=rules]');
    if (r && ed) { const o = ed.querySelector(`option[value="${r}"]`), fs = f.querySelector('select[name=version]'); if (fs && o && o.dataset.family) { fs.value = o.dataset.family; fs.dispatchEvent(new Event('change')); } ed.value = r; ed.dispatchEvent(new Event('change')); }
    const sk = f.querySelector('select[name=skin]'); if (sk && sk.value !== skin && sk.querySelector(`option[value="${skin}"]`)) { sk.value = skin; sk.dispatchEvent(new Event('change')); } // (picking the edition offers its own skin)
    const o = f.querySelector('select[name=os]'); if (os && o) { o.value = os; o.dispatchEvent(new Event('change')); }
    const got = [ed && ed.value, (f.querySelector('select[name=skin]') || {}).value, o && o.value]; f.requestSubmit(); return got;
  }, [RULES, OS, SKIN]);
  // (a skin can reload the page as the game starts, and the Amiga asks its Enter game name: a name, then Ok, ok; the game counts as started
  // once it has stayed up for a second)
  const up = () => p.evaluate(() => !!(window.HOAPI && HOAPI.G && HOAPI.G.stars)).catch(() => false);
  for (let k = 0, steady = 0; k < 80 && steady < 4; k++) {
    if (await up()) steady++; else steady = 0;
    if (await p.$('.am-enname').catch(() => null)) { await p.fill('.am-enname', 'Tester').catch(() => {}); await p.evaluate(() => { const x = [...document.querySelectorAll('.scrim button')].find(b => /^ok, ok$/i.test(b.textContent.trim())); if (x) x.click(); }).catch(() => {}); }
    await sleep(300);
  }
  if (!await up()) { await p.screenshot({ path: 'bar-drag-nostart.png' }).catch(() => {}); console.error('the game did not start (bar-drag-nostart.png: the screen)'); await b.close(); process.exit(2); }
  await sleep(800);
  // (a window the game opens as it starts, such as the AI homages' note: closed with Escape)
  for (let k = 0; k < 4 && await p.evaluate(() => !!document.querySelector('.scrim')); k++) { await p.keyboard.press('Escape'); await sleep(250); }
  await p.evaluate(() => { document.querySelectorAll('#msg .card').forEach(c => c.click()); const a = HOAPI, s = a.G.stars.find(s => s.owner === a.ME); if (s) a.UI.sel = s.id; a.renderPanel(); a.draw(); });
  await sleep(300);
  console.log(`${SKIN} / rules ${picked[0]} / look ${picked[2] || '-'} at ${W}x${H}${TOUCH ? ' touch' : ''}`);
  const cdp = TOUCH ? await ctx.newCDPSession(p) : null;
  const toScreen = async (pts) => { const v = await p.evaluate(() => { const q = window.visualViewport; return q ? [q.scale, q.offsetLeft, q.offsetTop] : [1, 0, 0]; }); return pts.map(q => [(q[0] - v[1]) * v[0], (q[1] - v[2]) * v[0]]); };
  const drag = async (pts, mid) => {
    if (cdp) { const sp = await toScreen(pts), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q[0], y: q[1] }] }); await T('touchStart', sp[0]); for (const q of sp.slice(1)) { await T('touchMove', q); await sleep(25); } await sleep(60); await mid(); await T('touchEnd', sp[sp.length - 1]); }
    else { await p.mouse.move(...pts[0]); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(...q); await sleep(15); } await sleep(60); await mid(); await p.mouse.up(); }
    await sleep(200);
  };
  const state = () => p.evaluate(() => { const a = HOAPI, me = a.me(); return JSON.stringify({ b: me.budget, t: me.talloc, c: a.G.stars.filter(s => s.owner === a.ME).map(s => [s.ship, s.terra]) }); });
  // every bar on screen against the game's shares (a .track's data-key: 'b:' a budget slot, 't:' a technology): the length drawn should be the
  // share on the bar's own scale. Run while the button is held and after it is let go; gives the bars that differ by more than 3% of their length
  // (a track's border makes up to about 2.5%: the cozy skin's; the 14 Dec 2026 bug was 20 to 50%).
  const agree = () => p.evaluate(() => {
    const a = HOAPI, me = a.me(), bsc = a.budgetScale(), tsc = HO.barScale(a.G, 'tech'), bad = [];
    for (const tr of document.querySelectorAll('#panel .track[data-key]')) {
      if (!tr.getClientRects().length) continue;
      const key = tr.dataset.key, k = key.slice(2), f = tr.querySelector('.fill'); if (!f) continue;
      const v = key[0] === 'b' ? (k === 'tech' ? me.budget.tech : k === 'savings' ? me.budget.savings : me.budget.col[k]) : me.talloc[k];
      const sc = key[0] === 'b' ? bsc : tsc, want = sc.toX(Math.max(0, Math.min(1000, (v || 0) * 1000)));
      const r = tr.getBoundingClientRect(), q = f.getBoundingClientRect(), vert = r.height > r.width * 1.5, got = vert ? q.height / r.height : q.width / r.width;
      if (Math.abs(got - want) > 0.03) bad.push(`${key} drawn ${Math.round(got * 100)}% share ${Math.round(want * 100)}%`);
    }
    return bad;
  });
  const pct = (x) => (x == null ? '  -' : String(Math.round(x * 100)).padStart(3) + '%');
  const rows = [];
  // DOM bars: each found afresh, scrolled into view; a bar behind another window is skipped
  for (let i = 0; ; i++) {
    const t = await p.evaluate((i) => {
      const all = [...document.querySelectorAll('#panel .track')].filter(e => e.getClientRects().length); const tr = all[i]; if (!tr) return null;
      tr.scrollIntoView({ block: 'center', inline: 'nearest' }); document.querySelectorAll('[data-bd]').forEach(e => e.removeAttribute('data-bd')); tr.setAttribute('data-bd', '1');
      const r = tr.getBoundingClientRect(), f = tr.querySelector('.fill'), q = f && f.getBoundingClientRect(), vert = r.height > r.width * 1.5, h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { x: r.x, y: r.y, w: r.width, h: r.height, vert, frac: q ? (vert ? q.height / r.height : q.width / r.width) : 0, label: tr.getAttribute('aria-label') || ((tr.parentElement.querySelector('.blabel') || {}).textContent || '').trim(), front: !h || h === tr || tr.contains(h), hit: h ? String(h.className || h.tagName).slice(0, 24) : '' };
    }, i);
    if (!t) break;
    if (!t.front) { rows.push([t.label, 'behind ' + t.hit, '', '', 'skipped']); continue; }
    const c = [t.x + t.w / 2, t.y + t.h / 2], half = (t.vert ? t.h : t.w) / 2, along = (f) => (t.vert ? [c[0], c[1] + half - 2 * f * half] : [c[0] - half + 2 * f * half, c[1]]);
    const from = Math.max(0.05, Math.min(0.95, t.frac)), to = t.frac < 0.5 ? 0.85 : 0.15, pts = [along(from)];
    for (let k = 1; k <= 5; k++) pts.push(along(from + (to - from) * k / 5));
    pts.push(t.vert ? [c[0], c[1] - half - 40] : [c[0] + half + 40, c[1]], t.vert ? [c[0], c[1] + half + 40] : [c[0] - half - 40, c[1]], along(to));
    const s0 = await state(); let held = null, heldBad = [];
    await drag(pts, async () => { for (let k = 0; k < 6; k++) { held = await p.evaluate(() => { const tr = document.querySelector('[data-bd]'), f = tr && tr.querySelector('.fill'); if (!f) return null; const r = tr.getBoundingClientRect(), q = f.getBoundingClientRect(); return r.height > r.width * 1.5 ? q.height / r.height : q.width / r.width; }); if (held == null || Math.abs(held - to) <= 0.15) break; await sleep(100); } heldBad = await agree(); });
    const s1 = await state(), afterBad = await agree();
    rows.push([t.label, pct(t.frac), pct(to), pct(held), s1 === s0 ? 'UNCHANGED' : held != null && Math.abs(held - to) > 0.15 ? 'WRONG WHILE HELD' : heldBad.length ? 'OTHERS WRONG WHILE HELD: ' + heldBad.join('; ') : afterBad.length ? 'WRONG AFTER: ' + afterBad.join('; ') : 'ok']);
  }
  // canvas bars (data-bars, in the canvas's own pixels, data-w x data-h)
  if (!rows.length) for (let k = 0; ; k++) {
    const t = await p.evaluate((k) => { let n = k; for (const c of document.querySelectorAll('#panel canvas[data-bars]')) { const L = JSON.parse(c.dataset.bars); if (n >= L.length) { n -= L.length; continue; } c.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = c.getBoundingClientRect(), kx = r.width / +c.dataset.w, ky = r.height / +c.dataset.h, b = L[n]; return { x: r.left + (b.x + b.w / 2) * kx, y: r.top + (b.y + b.h / 2) * ky, half: (b.vert ? b.h * ky : b.w * kx) / 2, vert: b.vert, frac: b.frac, label: b.label }; } return null; }, k);
    if (!t) break; await sleep(100);
    const c = [t.x, t.y], along = (f) => (t.vert ? [c[0], c[1] + t.half - 2 * f * t.half] : [c[0] - t.half + 2 * f * t.half, c[1]]);
    const from = Math.max(0.05, Math.min(0.95, t.frac)), to = t.frac < 0.5 ? 0.85 : 0.15, pts = [along(from)];
    for (let i = 1; i <= 5; i++) pts.push(along(from + (to - from) * i / 5));
    const s0 = await state(); await drag(pts, async () => {}); const s1 = await state();
    rows.push([t.label, pct(t.frac), pct(to), '  (canvas)', s1 === s0 ? 'UNCHANGED' : 'ok']);
  }
  console.log(['bar'.padEnd(16), 'from', '  to', 'held', 'result'].join('  '));
  for (const r of rows) console.log([String(r[0]).slice(0, 16).padEnd(16), ...r.slice(1)].join('  '));
  console.log('budget after:', await p.evaluate(() => JSON.stringify(HOAPI.me().budget)));
  await b.close();
  process.exit(rows.some(r => /UNCHANGED|WRONG/.test(r[4])) ? 1 : 0);
})();
