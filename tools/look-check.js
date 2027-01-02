// A new game in every ruleset in a skin: is anything cut off, and do the menus open inside the window?   (Jake, 1 Jan 2027)
// (the phone is a touch screen, as the looks that fit themselves to one ask: 1 Jan 2027)
//   node tools/look-check.js --skin=<id,id> [--windows] [--turns=30] [--rules=<id,id>] [--os=<id>] [--sizes=wide,small,phone] [--lang=en] [--shots=<folder>] [--port=8790]
// For each: a new game is opened, the words on the screen that run out of the window or out of a box that hides what sticks out are listed, then each menu is opened and its list measured the same way.
// --windows: every command of the menus is chosen too, in a game the computer has played for you for --turns turns (30), and the window it opens is measured (with --shots, a picture of each).
// --hard: an edited game, HARD: savings of $98,765,432, 9,876,543 metal, technology 20, every design and fleet with a 15-letter name, and eight more fleets of some ninety ships at your home.
// --game=<file>: a saved game (.hogame) in place of a new one; its own rules, whatever --rules says.
// What has something to look at is kept as a saved game: <--shots or the system's temporary folder>/<skin>-<size>-<rules>.hogame; open it in the page, or give it to --game.
// --shots keeps a picture of each new game and of its longest menu: LOOK AT THEM, the check sees only words in the page (not what a skin paints on a canvas) and not what is merely ugly.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os0 = require('os');
const arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const PORT = +arg('port', 8790), SIZES = { wide: [1440, 800], small: [1024, 700], phone: [844, 390] }, shots = arg('shots', ''), lang = arg('lang', 'en'), os = arg('os', '');
const hard = process.argv.includes('--hard'), gameFile = arg('game', ''), file = gameFile ? fs.readFileSync(gameFile, 'utf8') : null; // (see the top)
const windows = process.argv.includes('--windows'), turns = +arg('turns', windows ? 30 : 0);
// (commands that open no window of the game, or leave it)
const SKIP = /^(end turn|do turn|zug|quit|exit|close|main menu|save|export|import|open |open…|open\.|open local|connect|print|page setup|zoom|fit |turn (sound|theme)|how to play|.*manual|.*help\b|help topics|about balloon|show balloons|hide|clean|cleanup|revert|undo|can.t undo|cut|copy|paste|clear|select all|play one turn|auto-play this|force|full hoedown|modern conv|help tips|shift \+|boss|screenmode|split|join|map window|recent|next fleet|sound$|i.ll update|show |turn always|announce|review ann|give over|give help|always|graphic|scouts in|spend on|but only|tell you|normal|offensive|defensive|arrive)/i;
const onlyCmd = arg('only', '') && new RegExp(arg('only', ''), 'i'); // (--only=<words>: those commands alone)
if (!arg('skin', '')) { console.error('Which skin? --skin=<id,id>, as --skin=dos or --skin=ios,palm (--only= picks menu commands, not a skin)'); process.exit(2); }
const skins = arg('skin', '').split(','), only = arg('rules', ''), sizes = arg('sizes', 'wide').split(',');
// the words that are cut off: [text, by how much and where]
const cut = (root) => {
  const out = [], W = innerWidth, H = innerHeight, seen = new Set(), R = document.querySelector(root) || document.body, w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), e = n.parentElement; if (!t || !e || /^(SCRIPT|STYLE|OPTION|TITLE)$/.test(e.tagName) || seen.has(e)) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || !e.getClientRects().length || (e.checkVisibility && !e.checkVisibility()) || e.closest('[aria-hidden=true],[hidden],.vh,.sr') || (e.id === 'title' && cs.textOverflow === 'ellipsis')) continue;
    r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let box = { l: 0, t: 0, r: W, b: H }, why = 'window', hide = false, free = false;
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p); if (c.clip !== 'auto' || /inset\(50%/.test(c.clipPath)) { hide = true; break; }
      const q = p.getBoundingClientRect(), nm = p.id ? '#' + p.id : '.' + String(p.className.baseVal != null ? '' : p.className).split(' ')[0];
      const scX = /auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1, scY = /auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1;
      // (what a list scrolls is not cut off up or down; off its left edge it can't be scrolled to)
      if (c.overflowX !== 'visible') { if (q.left > box.l) { box.l = q.left; if (b.left < q.left - 1.5) why = nm; } if (!scX && q.right < box.r) { box.r = q.right; if (b.right > q.right + 1.5) why = nm; } }
      if (free) continue;
      if (scY) { free = true; /* (what scrolls is not cut off by what is round it either) */ box.t = -1e6; box.b = 1e6; if (b.bottom <= q.top || b.top >= q.bottom) { hide = true; break; } } else if (c.overflowY !== 'visible') { if (q.top > box.t) { box.t = q.top; if (b.top < q.top - 3) why = nm; } if (q.bottom < box.b) { box.b = q.bottom; if (b.bottom > q.bottom + 3) why = nm; } }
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
    await p.addInitScript(() => { try { for (const l of ['fr', 'de', 'tr', 'es']) localStorage.setItem('ho5.trnotice.' + l, '1'); } catch (e) {} }); // (the notice of the translations, shown once, is not wanted here)
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}${os ? '&os=' + os : ''}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'));
    const ids = (only ? only.split(',') : await p.evaluate(() => Object.keys(HO.RULESETS)));
    for (const id of file ? ['saved'] : ids) {
      errs = []; n++;
      await p.evaluate(([rules, lang, turns, hard, file]) => { if (file) { HOAPI.openGameText(file); return; } const G = HO.newGame({ rules, computers: 4, humans: [{ name: 'Ann' }], seed: 5, size: 'small', patch: true, modern: true, lang }), me = G.players.find(p => p.human); if (turns) { me.auto = true; for (let i = 0; i < turns && !G.over; i++) HO.endTurn(G); me.auto = false; }
        if (hard) { // (the edited game: see HARD at the top)
          me.savings = 98765432; me.metal = 9876543; for (const k of Object.keys(me.tech)) if (k !== 'radical') me.tech[k] = 20;
          (me.designs || []).forEach((d, i) => { d.name = 'Magnificent ' + String.fromCharCode(65 + i % 26) + 'MM'; });
          const home = G.stars.find(s => s.owner === me.id), one = G.fleets.find(f => f.owner === me.id && !f.sat); let top = Math.max(0, ...G.fleets.map(f => f.id)); for (const f of G.fleets) if (f.owner === me.id && f.name) f.name = 'Magnificent AMM';
          if (home) { home.metal = 65000; home.pop = Math.max(home.pop, 1250); if (one) for (let i = 0; i < 8; i++) { const f = JSON.parse(JSON.stringify(one)); Object.assign(f, { id: ++top, star: home.id, from: null, to: null, dest: null, path: null }); for (const k of Object.keys(f.ships)) f.ships[k] = 88 + i; G.fleets.push(f); } if (G.nextFleet != null) G.nextFleet = Math.max(G.nextFleet, top + 1); if (G.nextId != null) G.nextId = Math.max(G.nextId, top + 1); }
        }
        HOAPI.openGameText(HO.save(G)); }, [id, lang, turns, hard, file]); const start = await p.evaluate(() => HO.save(HOAPI.G)); await p.waitForTimeout(700);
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
      await p.keyboard.press('Escape');
      if (windows) {
        const list = await p.evaluate(() => [...document.querySelectorAll('#menubar .menu')].flatMap((m, i) => { const x = m.firstElementChild, d = m.querySelector('.dropdown'); if (!d) return []; if (!d.classList.contains('open')) x.click(); const L = [...d.querySelectorAll('button')].map((e, j) => [i, j, e.textContent.trim(), e.disabled]); d.classList.remove('open'); return L; }));
        const keep = await p.evaluate(() => HO.save(HOAPI.G));
        const top = () => { const L = [...document.querySelectorAll('.scrim, .ios-gscrim, .win, [role=dialog]')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && e.textContent.trim()); const e = L.pop(); document.querySelectorAll('[data-lookwin]').forEach(x => x.removeAttribute('data-lookwin')); if (e) e.setAttribute('data-lookwin', ''); return e ? e.className || e.tagName : null; };
        for (const [i, j, name, off] of list) {
          if (off || (onlyCmd && !onlyCmd.test(name)) || SKIP.test(name.replace(/^[^A-Za-z]+/, ''))) continue; const e0 = errs.length, before = await p.evaluate(top);
          await p.evaluate(([i, j]) => { const m = document.querySelectorAll('#menubar .menu')[i], d = m.querySelector('.dropdown'); if (!d.classList.contains('open')) m.firstElementChild.click(); const b = d.querySelectorAll('button')[j]; if (b) b.click(); }, [i, j]); await p.waitForTimeout(260);
          const w = await p.evaluate(top); if (w && w !== before) said.push(...(await p.evaluate(cut, '[data-lookwin]')).map(x => `window ${name}: ` + x));
          if (shots && (w || skin === 'palm')) await p.screenshot({ path: path.join(shots, `${skin}-${size}-${id}-w${i}-${name.replace(/[^A-Za-z0-9]+/g, '').slice(0, 24)}.png`) });
          if (errs.length > e0) errs[errs.length - 1] += ` (after ${name})`;
          for (let k = 0; k < 4 && await p.evaluate(() => !!document.querySelector('.scrim, .ios-gscrim')); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(80); }
          await p.evaluate(() => document.querySelectorAll('.shellnote').forEach(e => e.remove()));
          if (skin === 'palm') { await p.keyboard.press('Escape'); await p.waitForTimeout(60); }
          if (await p.evaluate(() => !HOAPI.G || !!document.querySelector('.scrim, .ios-gscrim'))) { await p.evaluate(() => document.querySelectorAll('.scrim, .ios-gscrim').forEach(e => e.remove())); await p.evaluate((t) => HOAPI.openGameText(t), keep); await p.waitForTimeout(300); if (skin === 'palm') await p.keyboard.press('Enter'); }
        }
      }
      said.push(...errs); if (said.length) bad++;
      if (said.length && !file) { const f = path.join(shots || os0.tmpdir(), `${skin}-${size}-${id}${hard ? '-hard' : ''}${lang ? '-' + lang : ''}.hogame`); fs.writeFileSync(f, start); console.log('game kept: ' + f); }
      console.log(`${said.length ? 'LOOK' : 'ok  '} ${skin} ${size} ${id} (${names.length} menus)`); for (const s of said.slice(0, 40)) console.log('     ' + s); if (said.length > 40) console.log(`     and ${said.length - 40} more`);
    }
    await p.context().close();
  }
  await b.close(); console.log(`${skins.join(', ')}: ${n} ${file ? 'saved' : 'new'} games, ${bad} to look at`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
