#!/usr/bin/env node
// The New Game window's folded choices ("Version, skin and options", 26 Dec 2026), used as a person does, with real clicks.
//   node tools/newgame-pick-check.js [--skins=mac5,dos]      (needs Playwright's Chromium; Firefox: tools/other-browser.js)
// In each look: the choices are hidden when the window opens; the fold (or the look's own button for them) shows them; another version, the patch and the modern conveniences are picked; the heading says so;
// Create starts that game. Then a new game with nothing opened keeps the patch, as before.
'use strict';
const path = require('path'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 9080 + (process.pid % 90)), arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const OWN = { dos: '.dd-more', 'dos/win31': '.dd-more', w95: '.cngmore', mac10: '.cg10 button[title]', amiga: '.am-morebtn' }; // (the look's own way to them, in its version's own window)
const SKINS = arg('skins', 'mac5/macos9,mac5/macosx,mac12,mac10,dos,dos/win31,w95,amiga,classic,cozy,gemini').split(',');
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(); let bad = 0;
  try {
    const todo = SKINS.slice(), one = async () => { for (let s; (s = todo.shift());) {
      const [skin, os] = s.split('/'), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), wrong = []; p.on('pageerror', e => wrong.push('page error: ' + e.message));
      try {
        await p.addInitScript(([k, o]) => { localStorage.setItem('ho5.name', 'Ann'); if (o) localStorage.setItem('ho5.os.' + k, o); for (const i of ['claude', 'gemini', 'cozy']) for (const q of ['rules', 'skins']) localStorage.setItem(`ho5.homage.hide.${q}.${i}`, '1'); }, [skin, os]);
        await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); const ready = () => p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await ready(); await p.waitForTimeout(500);
        await p.evaluate(() => HOAPI.newGameDialog()); await p.waitForTimeout(400);
        const rules = p.locator('form.newgame select[name=rules]'), ver = p.locator('form.newgame select[name=version]'), keepSkin = p.locator('form.newgame select[name=skin]');
        if (await rules.isVisible()) wrong.push('the choices show before they are asked for');
        await p.locator(OWN[s] ? 'form.newgame ' + OWN[s] : 'form.newgame details.ngmore > summary').click({ timeout: 4000 }); await p.waitForTimeout(200);
        if (!await rules.isVisible()) wrong.push('the choices don’t show when asked for');
        const want = await ver.inputValue() === '3.0' ? '2.0' : '3.0'; await ver.selectOption(want, { timeout: 4000 }); await p.waitForTimeout(300); if (await keepSkin.inputValue() !== skin) await keepSkin.selectOption(skin, { timeout: 4000 });
        if (await p.locator('form.newgame :is(.cg20, .cg-dos, .w95cngh, .m5ngdeco, .am-nggroup)').filter({ visible: true }).count()) wrong.push('the look’s own window for its version stays up over another version’s'); for (const n of ['patch', 'modern']) await p.locator(`form.newgame input[name=${n}]`).setChecked(true, { timeout: 4000 });
        const id = await rules.inputValue(), said = await p.locator('form.newgame .ngnow').innerText(); if (!/patched/i.test(said) || !/modern conveniences/i.test(said)) wrong.push('the heading doesn’t say what is chosen: ' + said);
        await p.locator('form.newgame > .ngfoot > button[type=submit], form.newgame .am-more > .ngfoot > button[type=submit]').first().click({ timeout: 4000 }); await p.waitForTimeout(900); await p.waitForFunction(() => window.HOAPI && HOAPI.G, null, { timeout: 8000 });
        const G = await p.evaluate(() => [HOAPI.G.opts.rules, !!HOAPI.G.opts.patch, !!HOAPI.G.opts.modern]); if (JSON.stringify(G) !== JSON.stringify([id, true, true])) wrong.push(`the game is ${G}, not ${id} with both`);
        await p.evaluate(() => { HOAPI.closeModal(); HOAPI.newGameDialog(); }); await p.waitForTimeout(400); if (await rules.isVisible()) wrong.push('open again the second time');
        if (!await p.evaluate(() => document.querySelector('form.newgame input[name=patch]').checked)) wrong.push('the patch forgotten');
      } catch (e) { wrong.push(e.message.split('\n').slice(0, 2).join(' ')); }
      if (wrong.length) bad++; console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${s}${wrong.length ? '\n     ' + wrong.join('\n     ') : ''}`); await c.close(); } };
    await Promise.all([one(), one(), one(), one()]);
  } finally { await b.close(); sv.kill(); }
  console.log(bad ? `FAIL ${bad}` : 'all ok'); process.exit(bad ? 1 : 0);
})();
