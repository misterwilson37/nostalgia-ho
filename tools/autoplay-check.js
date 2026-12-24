// Auto Play's window over a saved game (3.0.1: js/ho3-save.js, 4.0.5: js/ho4-save.js), in a browser:
//   node tools/autoplay-check.js [folder for screenshots]
// A game is written as the original's file with the person on Auto Play, "Just mark me done every turn." (3.0.1 only: 4.0.5's file hasn't it) or neither, read
// again, and opened in the page: the window must show it (the Macs; Windows' 4.0.5 opens every game with it off, FUN_0047537d), and "I'll play my own
// turns, thank you." with OK must turn it off and keep it off.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8779; let bad = 0;
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); const H3 = require('../js/ho3-save.js'), H4 = require('../js/ho4-save.js');
const made = (rules, state) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); HO.endTurn(G); const p = G.players.find(q => q.human); p.auto = state === 0; if (state === 1) p.autoMark = true;
  const B = Uint8Array.from((rules === '301' ? H3 : H4).compose(G, null).data); return HO.save((rules === '301' ? H3.convert({ name: 'x', sh3: B }) : H4.convert({ name: 'x', sh4: B, rules })).G); };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  await Promise.all([['mac3', '301', 3], ['mac3c', '301', 3], ['mac4c', 'mac405', 4], ['w95', 'mac405', 4], ['w95', '405', 4]].map(async ([skin, rules, n]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), errs = [], said = []; p.on('pageerror', e => errs.push(e.message));
    const ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen')), picked = () => p.evaluate(() => [...document.querySelectorAll('.scrim input[type=radio]')].findIndex(r => r.checked));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready(); await p.waitForTimeout(500);
    for (const state of rules === '301' ? [0, 1, n - 1] : [0, n - 1]) {
      const want = rules === '405' ? n - 1 : state; await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, made(rules, state)); await p.reload(); await ready(); await p.waitForTimeout(600);
      await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(1500); await p.evaluate(() => { HOAPI.closeModal(); HOAPI.openAutoPlay(); }); await p.waitForTimeout(400);
      const got = await picked(); if (got !== want) said.push(`state ${state}: ${got} is chosen, not ${want}`); if (O) await p.screenshot({ path: `${O}/auto-${skin}-${rules}-${state}.png` });
      await p.evaluate((i) => { const r = document.querySelectorAll('.scrim input[type=radio]')[i]; r.click(); [...document.querySelectorAll('.scrim button')].filter(x => x.innerText.trim() === 'OK').pop().click(); }, n - 1); await p.waitForTimeout(300);
      const after = await p.evaluate(() => { const q = HOAPI.me(), s = HO.load(localStorage.getItem('ho5.save')).players.find(x => x.human); return [q.auto, q.autoMark, s.auto, s.autoMark].some(Boolean); }); if (after) said.push(`state ${state}: still on`);
      await p.evaluate(() => HOAPI.openAutoPlay()); await p.waitForTimeout(300); if (await picked() !== n - 1) said.push(`state ${state}: opened again, not off`);
    }
    if (errs.length) said.push(errs.join('; ')); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, said.join(' / '));
  }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
