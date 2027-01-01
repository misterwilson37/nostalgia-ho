// A new game in every ruleset in a skin: is anything cut off, and do the menus open inside the window?   (Jake, 1 Jan 2027)
// (the phone is a touch screen, as the looks that fit themselves to one ask: 1 Jan 2027)
//   node tools/look-check.js --skin=<id,id> [--rules=<id,id>] [--os=<id>] [--sizes=wide,small,phone] [--lang=en] [--shots=<folder>] [--port=8790]
// For each: a new game is opened, the words on the screen that run out of the window or out of a box that hides what sticks out are listed, then each menu is opened and its list measured the same way.
// --shots keeps a picture of each new game and of its longest menu: LOOK AT THEM, the check sees only words in the page (not what a skin paints on a canvas) and not what is merely ugly.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path');
const arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const PORT = +arg('port', 8790), SIZES = { wide: [1440, 800], small: [1024, 700], phone: [844, 390] }, shots = arg('shots', ''), lang = arg('lang', 'en'), os = arg('os', '');
const skins = arg('skin', 'ios').split(','), only = arg('rules', ''), sizes = arg('sizes', 'wide').split(',');
// the words that are cut off: [text, by how much and where]
const cut = (root) => {
  const out = [], W = innerWidth, H = innerHeight, seen = new Set(), R = document.querySelector(root) || document.body, w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), e = n.parentElement; if (!t || !e || /^(SCRIPT|STYLE|OPTION|TITLE)$/.test(e.tagName) || seen.has(e)) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || !e.getClientRects().length || e.closest('[aria-hidden=true],[hidden],.vh,.sr') || (e.id === 'title' && cs.textOverflow === 'ellipsis')) continue;
    r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let box = { l: 0, t: 0, r: W, b: H }, why = 'window', hide = false;
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p); if (c.clip !== 'auto' || /inset\(50%/.test(c.clipPath)) { hide = true; break; }
      const q = p.getBoundingClientRect(), nm = p.id ? '#' + p.id : '.' + String(p.className.baseVal != null ? '' : p.className).split(' ')[0];
      const scX = /auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1, scY = /auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1;
      // (what a list scrolls is not cut off up or down; off its left edge it can't be scrolled to)
      if (c.overflowX !== 'visible') { if (q.left > box.l) { box.l = q.left; if (b.left < q.left - 1.5) why = nm; } if (!scX && q.right < box.r) { box.r = q.right; if (b.right > q.right + 1.5) why = nm; } }
      if (scY) { box.t = -1e6; box.b = 1e6; if (b.bottom <= q.top || b.top >= q.bottom) { hide = true; break; } } else if (c.overflowY !== 'visible') { if (q.top > box.t) { box.t = q.top; if (b.top < q.top - 3) why = nm; } if (q.bottom < box.b) { box.b = q.bottom; if (b.bottom > q.bottom + 3) why = nm; } }
    }
    if (hide) continue; seen.add(e);
    const slack = Math.max(3, b.height * .36); // (the letters fill about two thirds of a line's height: less than that off its top or foot cuts nothing)
    const o = { left: box.l - b.left, right: b.right - box.r, top: box.t - b.top - slack, bottom: b.bottom - box.b - slack }, bad = Object.entries(o).filter(([, v]) => v > 1.5);
    if (bad.length) out.push(`"${t.slice(0, 40)}" ${bad.map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')} (${why})`);
  }
  return out;
};
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); process.on('exit', () => sv.kill());
  await new Promise(r => setTimeout(r, 800)); let bad = 0, n = 0; const b = await chromium.launch();
  for (const skin of skins) for (const size of sizes) {
    const [width, height] = SIZES[size], p = await (await b.newContext(Object.assign({ viewport: { width, height } }, size === 'phone' ? { hasTouch: true, isMobile: true, screen: { width, height } } : null))).newPage(); let errs = []; p.on('pageerror', e => errs.push('page error: ' + e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}${os ? '&os=' + os : ''}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'));
    const ids = (only ? only.split(',') : await p.evaluate(() => Object.keys(HO.RULESETS)));
    for (const id of ids) {
      errs = []; n++;
      await p.evaluate(([rules, lang]) => { const G = HO.newGame({ rules, computers: 4, humans: [{ name: 'Ann' }], seed: 5, size: 'small', patch: true, modern: true, lang }); HOAPI.openGameText(HO.save(G)); }, [id, lang]); await p.waitForTimeout(700);
      for (let i = 0; i < 4 && await p.evaluate(() => !!document.querySelector('.scrim')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
      if (skin === 'palm') { await p.keyboard.press('Enter'); await p.waitForTimeout(300); } // (its opening picture)
      const said = (await p.evaluate(cut, 'body')).map(x => 'screen: ' + x), shot = (k) => shots && p.screenshot({ path: path.join(shots, `${skin}-${size}-${id}${k}.png`) }); await shot('');
      if (await p.$('.ios-gear')) { await p.evaluate(() => document.querySelector('.ios-gear').click()); await p.waitForTimeout(150); said.push(...(await p.evaluate(cut, '.ios-am')).map(x => 'gear: ' + x)); const top = await p.$('.ios-amx'); if (top) await p.evaluate(() => document.querySelector('.ios-amx').click()); }
      const names = await p.evaluate(() => [...document.querySelectorAll('#menubar .mbtn, #menubar .logo')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').map(x => x.textContent.trim())); let long = [0, null];
      for (let i = 0; i < names.length; i++) {
        const h = await p.evaluate((i) => { const x = [...document.querySelectorAll('#menubar .mbtn, #menubar .logo')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden')[i]; if (!x) return 0; x.click(); const d = document.querySelector('#menubar .dropdown.open'); return d ? d.children.length : 0; }, i); await p.waitForTimeout(60);
        if (h) { said.push(...(await p.evaluate(cut, '#menubar .dropdown.open')).map(x => `menu ${names[i]}: ` + x)); if (h > long[0]) { long = [h, names[i]]; await shot('-menu'); } }
        else if (await p.evaluate(() => !document.querySelector('#menubar .dropdown'))) break;
      }
      await p.keyboard.press('Escape'); said.push(...errs); if (said.length) bad++;
      console.log(`${said.length ? 'LOOK' : 'ok  '} ${skin} ${size} ${id} (${names.length} menus)`); for (const s of said.slice(0, 12)) console.log('     ' + s); if (said.length > 12) console.log(`     and ${said.length - 12} more`);
    }
    await p.context().close();
  }
  await b.close(); console.log(`${n} new games, ${bad} to look at`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
