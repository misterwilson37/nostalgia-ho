// Auto Play as 2.0 (DOS, Windows, Mac 2.0.1, the Amiga) and 3.0.1 keep it: a state of the player, in the saved game (js/skins/classic/ui.js autoState, autoIdle), in a browser:
//   node tools/autoplay-run.js [--only=<regexp of skin>] [--shots=<folder>]
// (With the patch on: tools/autoplay-ask.js)
// A game on Auto Play (state 3) or "Just mark me done every turn." (2) goes on by itself as soon as it is open; one of own turns (1) doesn't, nor one in 2000; an open window holds it; turned off, it stops. 1.2 has none.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = 8780;
const opt = (k) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), only = new RegExp(opt('only') || '.'), shots = opt('shots'); let bad = 0;
const LOOKS = [['mac2', 'mac20'], ['dos', 'dos'], ['mac3', '301'], ['amiga', 'amiga'], ['win31', 'dos'], ['mac2', '12']].filter(x => only.test(x[0]));
async function look(b, [skin, rules]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = [], has = rules !== '12'; p.on('pageerror', e => said.push(e.message));
  const ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen')), wait = (ms) => p.waitForTimeout(ms), year = () => p.evaluate(() => HOAPI.G.year);
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready();
  const load = async (state, first) => {
    await p.evaluate(([rules, state, first]) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.modern = false; if (!first) for (let i = 0; i < 3; i++) HO.endTurn(G);
      const q = G.players.find(x => x.human); if (state === 3) q.auto = true; if (state === 2) q.autoMark = true; localStorage.setItem('ho5.save', HO.save(G)); }, [rules, state, first]);
    await p.reload({ waitUntil: 'networkidle' }); await ready(); await wait(1500); await p.evaluate(() => { HOAPI.closeModal(); HOAPI.Prefs.poll = 1; HOAPI.Prefs.autoSecs = 0; HOAPI.continueChecked(); }); await wait(700);
    await p.evaluate(() => { const x = [...document.querySelectorAll('#handover button, .scrim button')].find(x => /ok/i.test(x.textContent)); if (x) x.click(); }); }; // (the title page's own windows are done with first: DOS's licence, the Amiga's startup)
  const goes = async (what, want, ms) => { const a = await year(); if (want) await p.waitForFunction((y) => HOAPI.G.year > y, a, { timeout: 25000 }).catch(() => {}); else await wait(ms); const z = await year(); // (a battle takes its time)
    if ((z > a) !== want) said.push(`${what}: ${a} -> ${z}`); };
  for (const state of [3, 2, 1]) { await load(state); await goes(`state ${state}`, has && state > 1, 7000); }
  if (has) {
    await load(3); await p.waitForFunction(() => !HOAPI.UI.modal && !document.querySelector('.scrim') && (HOAPI.openAutoPlay(), true), null, { timeout: 25000 }); // (not over a battle, as nobody could)
    await wait(300); await goes('its window open', false, 3500); if (shots) await p.screenshot({ path: `${shots}/autorun-${skin}.png` });
    await p.evaluate(() => HOAPI.closeModal()); await goes('its window closed', true, 5000); await p.evaluate(() => HOAPI.setAutoState(1)); await goes('turned off', false, 3000);
    await load(3, true); await goes('in 2000', false, 4000);
  }
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = LOOKS.slice(); await Promise.all([0, 1, 2].map(async () => { for (let x; (x = todo.shift());) await look(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
