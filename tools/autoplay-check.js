// Auto Play's window over a saved game (3.0.1: js/ho3-save.js, 4.0.5: js/ho4-save.js), in a browser:
//   node tools/autoplay-check.js [folder for screenshots]
// A game is written as the original's file with the person on Auto Play, "Just mark me done every turn." (3.0.1 only: 4.0.5's file hasn't it) or neither, read
// again, and opened in the page. Unpatched, the Macs play on by themselves (seen in both programs, 24 Dec 2026); with the patch ('autoOpens') their Auto Play window
// is there first, showing it, and nothing is played until OK. Windows' 4.0.5 opens every game with it off (FUN_0047537d). While a run goes on, another window only
// holds it up, the saved game has it on (so it goes on when the page is opened again), and the Auto Play window shows it; "I'll play my own turns, thank you." with
// OK turns it off and keeps it off.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8779; let bad = 0;
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); const H3 = require('../js/ho3-save.js'), H4 = require('../js/ho4-save.js');
const made = (rules, state, patch, first) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); if (!first) HO.endTurn(G); const p = G.players.find(q => q.human); p.auto = state === 0; if (state === 1) p.autoMark = true;
  const B = Uint8Array.from((rules === '301' ? H3 : H4).compose(G, null).data); const R = (rules === '301' ? H3.convert({ name: 'x', sh3: B }) : H4.convert({ name: 'x', sh4: B, rules })).G; R.opts.patch = patch; return HO.save(R); };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  await Promise.all([['mac3', '301', 3], ['mac3c', '301', 3], ['mac4c', 'mac405', 4], ['w95', 'mac405', 4], ['w95', '405', 4]].map(async ([skin, rules, n]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), errs = [], said = []; p.on('pageerror', e => errs.push(e.message));
    const ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen').offsetWidth && !document.querySelector('#titlescreen').classList.contains('loading') && document.querySelector('#tcont').offsetWidth), picked = () => p.evaluate(() => [...document.querySelectorAll('.scrim input[type=radio]')].findIndex(r => r.checked));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.waitForTimeout(500);
    const year = () => p.evaluate(() => HOAPI.G.year), up = () => p.evaluate(() => !!document.querySelector('.scrim input[type=radio]')), press = () => p.evaluate(() => [...document.querySelectorAll('.scrim button')].filter(x => x.innerText.trim() === 'OK').pop().click());
    const kept = () => p.evaluate(() => { const s = HO.load(localStorage.getItem('ho5.save')).players.find(x => x.human); return s.auto ? 0 : s.autoMark ? 1 : -1; }), goes = (y) => p.waitForFunction((y) => HOAPI.G.year > y, y, { timeout: 20000 }).then(() => true, () => false);
    const open = async (json) => { if (json) await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); const k = 'ho5.prefs'; localStorage.setItem(k, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(k) || '{}'), { autoSecs: 0.2, poll: 1 }))); }, json); await p.reload(); await ready(); await p.waitForTimeout(500); await p.click('#tcont'); await p.waitForFunction(() => document.querySelector('#titlescreen').hidden); };
    const ask = async () => { for (let k = 0; k < 4; k++) { await p.evaluate(() => { HOAPI.closeModal(); HOAPI.openAutoPlay(); }); await p.waitForTimeout(300); if (await p.evaluate(() => /Auto Play/.test((document.querySelector('.scrim [aria-label]') || document.body).getAttribute('aria-label') || '') || /my own turns/.test((document.querySelector('.scrim') || {}).innerText || ''))) return; } }; // (again when a report's own window came in the same moment)
    for (const patch of [false, true]) for (const state of rules === '301' ? [0, 1, n - 1] : [0, n - 1]) {
      const on = rules !== '405' && state < n - 1, say = (t) => said.push(`${patch ? 'patched' : 'unpatched'}, state ${state}: ${t}`); await open(made(rules, state, patch)); const y0 = await year();
      if (on && !patch) {
        if (!await goes(y0)) say('did not play on'); if (await kept() !== state) say('the saved game does not have it on');
        await p.evaluate(() => HOAPI.modal('Held', document.createElement('p'))); await p.waitForTimeout(600); const y = await year(); await p.waitForTimeout(1500); if (await year() !== y) say('a window did not hold it up');
        await p.evaluate(() => HOAPI.closeModal()); if (!await goes(y)) say('did not go on after the window'); const z = await year(); await open(); if (!await goes(z)) say('did not go on when the page was opened again');
        await ask();
      } else {
        await p.waitForTimeout(1500); if (await year() !== y0) say('played by itself'); if (await up() !== (on && patch)) say(on ? 'its window is not there' : 'the window is there'); if (on && await kept() !== state) say('the saved game lost it while the window was up');
        if (on) { await press(); if (!await goes(y0)) say('OK did not play on'); }
        await ask();
      }
      await p.waitForTimeout(400); const got = await picked(); if (got !== (on ? state : n - 1)) say(`${got} is chosen in the window`); if (O) await p.screenshot({ path: `${O}/auto-${skin}-${rules}-${patch ? 'patch-' : ''}${state}.png` });
      await p.evaluate((i) => document.querySelectorAll('.scrim input[type=radio]')[i].click(), n - 1); await press(); await p.waitForTimeout(400); const y1 = await year(); if (await kept() !== -1) say('still on in the saved game');
      await p.waitForTimeout(1200); if (await year() !== y1) say('went on after it was turned off'); await p.evaluate(() => HOAPI.openAutoPlay()); await p.waitForTimeout(300); if (await picked() !== n - 1) say('opened again, not off'); await p.evaluate(() => HOAPI.closeModal());
    }
    if (rules === '301') { // (its first year: only after the person's own End Turn, as seen in 3.0.1)
      await open(made(rules, 0, false, true)); await p.waitForTimeout(1500); if (await year() !== 2000) said.push('2000: played by itself'); await p.evaluate(() => HOAPI.doEndTurn()); await p.waitForTimeout(500); await p.evaluate(() => { const b = [...document.querySelectorAll('.scrim button')].find(x => x.innerText.trim() === 'Continue'); if (b) b.click(); }); if (!await goes(2010)) said.push('2000: did not play on after End Turn');
    }
    if (errs.length) said.push(errs.join('; ')); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, said.join(' / '));
  }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
