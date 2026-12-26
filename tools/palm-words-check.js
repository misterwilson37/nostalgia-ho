#!/usr/bin/env node
// The Palm look's words in every language: node tools/palm-words-check.js [--langs=fr,de,tr,es] [--shots=<folder>]      (needs Playwright's Chromium)
// Opens each of the handheld's forms, Message History, the strip and the $ form, reads every text the look draws (PS.log in js/skins/palm/screen.js) and lists: words with English letters drawn the same as in English (names left out),
// texts that lie over each other where the English ones don't, and texts that run off the 160-pixel screen. A list to read: a word may be the same in both languages. Ends with 1 when texts overlap or run off.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), { spawn } = require('child_process'), R = path.join(__dirname, '..'), PORT = +(process.env.PORT || 8871), arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('=');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); for (const f of fs.readdirSync(path.join(R, 'js'))) if (/^(rules|ai)-.*\.js$/.test(f)) require(path.join(R, 'js', f));
const FORMS = { G: '', planet: 'a.UI.selFleet=null;a.UI.sel=a.me().homeStar;a.renderPanel();a.draw()', money: '@Money', tech: '@Money@Tech', history: '@Message History', build: 'a.openBuild(a.me().homeStar)', buildS: 'a.openBuild(a.me().homeStar)#S', fleets: 'a.openFleetList()', stars: 'a.openStarList()', types: 'a.openScrapTypes()', players: 'a.openPlayers()', dip: 'a.openDip()', give: 'a.openGive()',
  chat: 'a.openChat()', surrender: 'a.openSurrender()', prefs: 'HOTHEME.palmOpen("prefs")', auto: 'HOTHEME.palmOpen("auto")', arm: 'HOTHEME.window("armageddon")', about: 'HOTHEME.palmOpen("about")', organize: 'a.UI.sel=a.G.fleets.find(f=>f.owner===a.ME&&f.star!=null&&f.dest==null).star@Organize Fleets', ranks: 'HOTHEME.palmOpen("ranks")', congrats: 'HOTHEME.palmOpen("congrats")', find: 'HOTHEME.palmOpen("find")', menu0: 'HOTHEME.palmOpen("menu0")', menu1: 'HOTHEME.palmOpen("menu1")', menu2: 'HOTHEME.palmOpen("menu2")', menu3: 'HOTHEME.palmOpen("menu3")', creation: 'HOTHEME.palmOpen("menu");a.newGameDialog();const q=document.querySelector("select[name=lang]");q.value=window.__L;q.dispatchEvent(new Event("change",{bubbles:true}))', radical: 'a.openRadicalHand()' };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: R, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700)); process.on('exit', () => sv.kill()); const b = await chromium.launch(), out = {}; let bad = 0;
  const G0 = HO.newGame({ rules: 'palm', computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }), q = G0.players.find(p => p.human); for (let i = 0; i < 8; i++) { q.auto = true; HO.endTurn(G0); } q.auto = false;
  const names = new Set([...G0.stars.map(s => s.name), ...G0.players.map(p => p.name), ...G0.players.flatMap(p => p.designs.map(d => d.name))]);
  const one = async (L) => {
    const G = JSON.parse(JSON.stringify(G0)); if (L !== 'en') G.opts.lang = L; G.opts.modern = false; const p = await (await b.newContext({ viewport: { width: 700, height: 700 } })).newPage(); p.on('pageerror', e => { console.log(L, 'page error', e.message); bad++; });
    await p.goto(`http://127.0.0.1:${PORT}/?skin=palm`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(t => HOAPI.openGameText(t), HO.save(G)); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); out[L] = {}; await p.evaluate((l) => { window.__L = l; }, L);
    const LABELS = await p.evaluate(() => [...document.querySelectorAll('.palmbtn')].map(x => x.getAttribute('aria-label'))), EN = ['Galaxy', 'Money', 'Message History', 'Build Ships', 'Organize Fleets', 'End Turn', 'Information strip', 'Planets', 'Tech'];
    for (const f in FORMS) {
      for (let i = 0; i < 4; i++) { if (!await p.evaluate(() => /palm(form|alert|build|org)/.test(document.documentElement.className) || !!document.querySelector('.scrim'))) break; await p.keyboard.press('Escape'); await p.waitForTimeout(120); }
      const press = (n) => p.evaluate(([l]) => { const x = [...document.querySelectorAll('.palmbtn')].find(e => e.getAttribute('aria-label') === l); if (x) x.click(); }, [LABELS[EN.indexOf(n)]]);
      await press('Galaxy'); await p.waitForTimeout(60); const [code, tap] = FORMS[f].split('#');
      const [js, ...btns] = code.split('@'); if (js) await p.evaluate((c) => { new Function('a', c)(HOAPI); }, js); for (const n of btns) { await press(n); await p.waitForTimeout(120); } await p.waitForTimeout(150);
      if (tap) { await p.keyboard.press(tap); await p.waitForTimeout(100); }
      out[L][f] = await p.evaluate(async () => { const S = HOTHEME.palmScreen; S.log = []; HOTHEME.palmPaint(); const r = S.log; S.log = null; return r; }); if (arg('shots', '')) await p.screenshot({ path: `${arg('shots', '')}/palm-${L}-${f}.png` });
    }
    await p.context().close();
  };
  const langs = arg('langs', 'fr,de,tr,es').split(','); await Promise.all(['en', ...langs].map(one)); await b.close(); sv.kill();
  const over = (T) => { const O = []; for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) { const a = T[i], c = T[j]; if (a.s.trim() && c.s.trim() && a.x < c.x + c.w - 1 && c.x < a.x + a.w - 1 && a.y < c.y + c.h - 1 && c.y < a.y + a.h - 1) O.push([c, a]); } return O.filter(([c, a]) => c.s !== a.s); };
  const at = (o) => o.map(t => `${t.x},${t.y}`).join(' ');
  for (const L of langs) for (const f in FORMS) {
    const T = out[L][f], E = out.en[f], known = new Set(over(E).map(at)), es = new Set(E.map(t => t.s)), cut = T.filter(t => t.s.trim() && t.x + t.w > 160 && !E.some(e => e.x === t.x && e.y === t.y && e.x + e.w > 160));
    for (const o of over(T)) if (!known.has(at(o))) { bad++; console.log(`${L} ${f}: “${o[0].s}” and “${o[1].s}” overlap by ${o[0].x < o[1].x ? o[0].x + o[0].w - o[1].x : o[1].x + o[1].w - o[0].x}`); }
    for (const t of cut) { bad++; console.log(`${L} ${f}: “${t.s}” runs off the screen by ${t.x + t.w - 160}`); }
    for (const t of T) if (t.room && t.w > t.room) { bad++; console.log(`${L} ${f}: “${t.s}” is wider than its button by ${t.w - t.room}`); }
    const same = [...new Set(T.filter(t => /[A-Za-z]{2}/.test(t.s) && es.has(t.s) && ![...names].some(n => t.s.includes(n))).map(t => t.s))]; if (same.length) console.log(`${L} ${f}: as in English: ${same.join(' | ')}`);
  }
  console.log(Object.entries(out.en).map(([f, t]) => `${f} ${t.length}`).join(', ')); console.log(bad ? 'FAIL ' + bad : 'all ok'); process.exit(bad ? 1 : 0);
})();
