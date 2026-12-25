// The menus and the bars by keys alone, in every look (js/skins/classic/ui.js, "The menus without a mouse"; renderPanel): real key presses, no mouse.
//   node tools/menu-keys-check.js [--only=<regexp of skin>] [--shots=<folder>] [--height=<the window's, 960>]
// Menus: F2 to the menu bar, every menu opened, gone through and closed, the next one by the right arrow, a command chosen, the arrows the game's again afterwards.
// Bars: each one Tab-able on the panel moved by two presses of an arrow, the keyboard still on it.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = +(process.env.PORT || 8786);
const arg = (n) => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3), only = new RegExp(arg('only') || '.'), shots = arg('shots'), HIGH = +arg('height') || 960; let bad = 0;
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const LOOKS = [['mac10', '10'], ['mac12', '12'], ['mac2', 'mac20'], ['mac2c', 'mac20'], ['dos', 'dos', 'dos'], ['dos', 'dos', 'win31'], ['amiga', 'amiga'], ['amiga21', 'amiga21'], ['mac3', '301'], ['mac3c', '301'], ['mac4', 'mac405'], ['mac4c', 'mac405'],
  ['w95', '405'], ['mac5', 'original'], ['palm', 'palm'], ['ios', 'ios'], ['ios', '301'], ['android', 'android'], ['classic', 'claude'], ['cozy', 'claude'], ['gemini', 'gemini']];
const made = (rules) => { const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }), me = G.players.find(p => p.human); for (let i = 0; i < 4; i++) { me.auto = true; HO.endTurn(G); } me.auto = false; return JSON.stringify(G); };
async function look(b, [skin, rules, os]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: HIGH } })).newPage(), said = [], no = (ok, t) => { if (!ok) said.push(t); return ok; }; p.on('pageerror', e => said.push('page error: ' + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.evaluate(([s, os, sk]) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); if (os) localStorage.setItem('ho5.os.' + sk, os); }, [made(rules), os, skin]);
  await p.reload(); await p.waitForFunction(() => window.HOAPI && document.querySelector('#tcont') && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForTimeout(1200);
  for (let i = 0; i < 6 && await p.evaluate(() => !!document.querySelector('.scrim')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
  if (skin === 'palm') { await p.mouse.click(360, 840); await p.waitForTimeout(500); } // (its licence form's OK: no key presses it, 25 Dec 2026)
  const cls = await p.evaluate(() => document.documentElement.className); if (os) no(cls.includes('os-' + os), 'not in the ' + os + ' look: ' + cls);
  const at = () => p.evaluate(() => { const e = document.activeElement, d = document.querySelector('#menubar .dropdown.open'), h = d && d.querySelector('.dhl'), w = (x) => (x ? x.textContent.trim() : null);
    return { tag: e === document.body ? 'body' : e.tagName, name: !!e.closest('#menubar .mbtn'), text: w(e), open: d ? w(d.previousElementSibling) : null, item: d ? (h ? w(h) : d.contains(e) ? w(e) : null) : null, n: d ? d.querySelectorAll('button[role=menuitem]:not(:disabled)').length : 0, seen: !d || !(h || d.contains(e)) || (() => { const r = (h || e).getBoundingClientRect(); return r.width > 0 && r.top >= -1 && r.bottom <= innerHeight + 1; })() }; });
  const key = async (k) => { await p.keyboard.press(k); await p.waitForTimeout(60); return at(); };
  const palm = await p.evaluate(() => ![...document.querySelectorAll('#menubar .mbtn')].some(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'));
  let menus = [], items = 0;
  const phone = palm && await p.evaluate(() => !!document.querySelector('.ios-gear'));
  if (phone) { // (the gear's menu, then the page's menus from its "More menus...")
    const g = () => p.evaluate(() => { const m = document.querySelector('.ios-am.open:not([hidden])'), e = document.activeElement; return { open: !!m, item: m && m.contains(e) ? e.textContent.trim() : null, n: m ? m.querySelectorAll('.ios-ami:not(.off):not(:disabled)').length : 0, body: e === document.body, name: !!e.closest('#menubar .mbtn'), more: !!(m && m.querySelector('.ios-amx')) }; });
    const k = async (x) => { await p.keyboard.press(x); await p.waitForTimeout(160); return g(); };
    let s = await k('F2'); no(s.open && !!s.item, 'F2 did not open the gear menu: ' + JSON.stringify(s)); const seen = [s.item]; for (let i = 1; i < s.n; i++) { s = await k('ArrowDown'); seen.push(s.item); } no(!seen.includes(null), 'a command of the gear menu not reached'); items = seen.length; menus = ['gear'];
    if (shots) await p.screenshot({ path: `${shots}/menu-${skin}.png` }); s = await k('Escape'); no(!s.open, 'Escape did not close the gear menu'); s = await k('F2'); s = await k('F2'); no(!s.open && s.body, 'F2 did not leave the gear menu');
    s = await k('F2'); const more = s.more; no(more || /^(ios|android)$/.test(rules), 'no More menus...'); for (let i = 0; i < 20 && !/^More menus/.test(s.item || ''); i++) s = await k('ArrowDown'); if (more) { s = await k('Enter'); no(s.name, 'More menus... did not reach the menus'); s = await key('ArrowDown'); no(!!s.item, 'its menus do not open'); s = await key('Escape'); no(!s.open, 'its menus do not close'); } else await k('Escape');
  } else if (palm && !await p.evaluate(() => document.documentElement.classList.contains('amiga'))) said.push('no menu bar shown'); else {
    await p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
    let s = await key('F2'); no(s.name, 'F2 did not reach the menu bar: ' + JSON.stringify(s)); s = await key('F2'); no(s.tag === 'body', 'F2 did not leave it'); s = await key('F2'); const first = s.text;
    s = await key('ArrowDown'); if (no(!!s.open, 'the down arrow opened nothing')) {
      for (let m = 0; m < 12; m++) {
        if (menus.includes(s.open)) break; menus.push(s.open); if (s.n) { no(!!s.item, `${s.open}: no command has the keyboard`); const seen = [s.item]; let out = !s.seen; for (let i = 1; i < s.n; i++) { s = await key('ArrowDown'); out = out || !s.seen; seen.push(s.item); }
          no(new Set(seen).size >= s.n - (skin === 'dos' ? 1 : 0) && !seen.includes(null), `${s.open}: ${new Set(seen).size} of ${s.n} commands reached`); no(!out, `${s.open}: a command with the keyboard is off the screen: ${await p.evaluate(() => { const d = document.querySelector('.dropdown.open'), r = d.getBoundingClientRect(); return [innerHeight, Math.round(r.top), Math.round(r.bottom), d.scrollHeight, d.clientHeight, getComputedStyle(d).overflowY, getComputedStyle(d).maxHeight].join(' '); })}`); items += seen.length; const end = s.item; s = await key('ArrowDown'); if (skin !== 'dos') no(s.item === seen[0], `${s.open}: did not go round`); s = await key('ArrowUp'); if (skin !== 'dos') no(s.item === end, `${s.open}: up`); }
        if (shots && m === 1) await p.screenshot({ path: `${shots}/menu-${skin}${os || ''}.png` });
        const was = s.open; s = await key('ArrowRight');
        if (skin === 'palm') { // (its own menus, drawn on its screen)
          const pic = () => p.evaluate(() => 0).then(async () => (await p.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 500 } })).toString('base64')), open = () => p.evaluate(() => document.documentElement.classList.contains('palmmenuopen'));
          no(await open(), 'the right arrow did not reach the Palm menus'); const a = await pic(); await key('ArrowDown'); if (shots) await p.screenshot({ path: `${shots}/menu-palm2.png` }); const b1 = await pic(); no(a !== b1, 'the down arrow marked nothing in the Palm menu'); await key('ArrowRight'); no(await pic() !== b1, 'the right arrow did not change the Palm menu');
          await key('Escape'); no(!await open(), 'Escape did not close the Palm menu'); menus.push('Palm'); no((await key('Escape')).tag === 'body', 'Escape did not leave the Palm Menu button'); await key('F2'); await key('ArrowDown'); break; } if (!no(s.open && (s.open !== was || menus.length === 1), `the right arrow from ${was} opened ${s.open}`)) break;
      }
      s = await key('Escape'); no(!s.open, 'Escape did not close it'); no(s.name, 'the menu bar lost the keyboard after Escape'); s = await key('Escape'); no(s.tag === 'body', 'a second Escape did not leave the menu bar');
      await key('F2'); s = await key('Enter'); no(!!s.open, 'Return opened nothing'); s = await key('Tab'); no(!s.open, 'Tab did not close it');
      // a command chosen: the sound switch or How to play, whichever the look has
      const has = await p.evaluate(() => { document.activeElement.blur(); return true; }); await key('F2'); s = await key('ArrowDown'); let got = null;
      for (let m = 0; m < menus.length && !got; m++) { for (let i = 0; i < s.n; i++) { if (/^(How to play|Skin and OS look|Spaceward Ho! Help|Règles|Comment jouer|Habillage|Apparence)/i.test(s.item || '')) { got = s.item; break; } s = await key('ArrowDown'); } if (!got) s = await key('ArrowRight'); }
      if (no(!!got, 'no window to choose')) { s = await key('Enter'); await p.waitForTimeout(500); no(!s.open, 'choosing left the menu open'); no(await p.evaluate(() => !!(document.querySelector('.scrim') || HOAPI.UI.modal || HOAPI.UI.screen)), `Return on "${got}" did nothing`); for (let i = 0; i < 4 && await p.evaluate(() => !!document.querySelector('.scrim')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } }
      // after a click on a menu and Escape the arrows are the game's
      if (!await p.evaluate(() => !!document.querySelector('.scrim'))) { if (/^amiga/.test(skin)) { await p.mouse.move(...await p.evaluate(() => { const r = document.querySelector('#menubar').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })); await p.waitForTimeout(100); } const bx = await p.evaluate(() => { const r = [...document.querySelectorAll('#menubar .mbtn')].find(b => b.getClientRects().length).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.mouse.click(...bx); await p.waitForTimeout(80); s = await at(); no(!!s.open, 'a click opened nothing');
        s = await key('Escape'); no(!s.open, 'Escape did not close a menu the mouse opened'); s = await key('ArrowDown'); no(!s.open, 'the down arrow opened a menu after a click and Escape'); }
    }
  }
  // the bars
  const n = await p.evaluate(() => { const L = [...document.querySelectorAll('[role=slider]')].filter(x => !x.closest('.scrim') && x.tabIndex >= 0 && x.getClientRects().length && x.getAttribute('aria-disabled') !== 'true'); window.__bars = L.map(x => [x.getAttribute('aria-label'), x.dataset.key]); return L.length; }); let lost = [];
  for (let i = 0; i < n; i++) { const r = await p.evaluate(async (i) => { const L = () => [...document.querySelectorAll('[role=slider]')].filter(x => !x.closest('.scrim') && x.tabIndex >= 0 && x.getClientRects().length && x.getAttribute('aria-disabled') !== 'true'); const e = L()[i]; if (!e) return null; e.focus(); return e.getAttribute('aria-label'); }, i); if (!r) { lost.push('gone ' + i); continue; }
    for (const k of ['ArrowRight', 'ArrowLeft']) { await p.keyboard.press(k); await p.waitForTimeout(80); const z = await p.evaluate(() => { const e = document.activeElement; return e.getAttribute('role') === 'slider' ? e.getAttribute('aria-label') : null; }); if (z !== r) { lost.push(`${r} (${z})`); break; } } }
  no(!lost.length, 'bars that lost the keyboard: ' + lost.join(', '));
  // the map in words: how many planets, and each star selected in turn, the words only what the player knows
  const W = await p.evaluate(() => { const A = HOAPI, G = A.G, me = G.players[A.ME], out = []; const sum = (document.querySelector('#mapsum') || {}).textContent; let bad = null;
    for (const s of G.stars) { A.UI.selFleet = null; A.UI.sel = s.id; A.renderPanel(); const t = document.querySelector('#mapsay').textContent, k = HO.know(G, me, s.id); if (!t.startsWith(s.name + '. ')) bad = bad || `${s.name}: "${t}"`; if (s.owner !== A.ME && !k.explored && /Temperature|Nobody/.test(t)) bad = bad || `${s.name} says too much: "${t}"`; out.push(t); }
    const f = G.fleets.find(x => x.owner === A.ME); if (f) { A.UI.sel = f.star != null ? f.star : A.UI.sel; A.UI.selFleet = f.id; A.renderPanel(); out.push(document.querySelector('#mapsay').textContent); }
    return { sum, bad, some: [...new Set(out.map(t => t.replace(/^[^.]*\. /, '').split('.')[0]))].slice(0, 6), last: out.pop() }; });
  no(/^Planets: \d+\. Yours: [1-9]/.test(W.sum || '') || skin === 'mac12', 'the map in words: ' + W.sum); no(!W.bad, 'the selected planet in words: ' + W.bad); if (process.argv.includes('--say')) console.log('    ', skin, W.sum, W.some.join(' | '), '|', W.last);
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, os || '', rules, `${menus.length} menus, ${items} commands, ${n} bars`, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = LOOKS.filter(x => only.test(x[0])); await Promise.all([0, 1, 2].map(async () => { for (let x; (x = todo.shift());) await look(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
