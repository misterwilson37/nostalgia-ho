// Leaving the page while Auto Play runs: the iOS and Android rules stop it, as the apps do (rs.autoAway); their patch (fix autoAway) and the other rulesets play on.
//   node tools/autoplay-away.js
// The page is told it is hidden (document.hidden set, visibilitychange sent); a real browser also slows a hidden page down, which this doesn't try.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = 8783; let bad = 0;
const RUNS = [['ios', 'ios', false], ['ios', 'ios', true], ['android', 'android', false], ['android', 'android', true], ['mac5', 'ios', false], ['mac5', 'original', false], ['palm', 'palm', false]];
async function run(b, [skin, rules, patch]) {
  const c = await b.newContext({ viewport: { width: 1024, height: 768 } }), p = await c.newPage(), said = []; p.on('pageerror', e => said.push(e.message));
  const ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen')), year = () => p.evaluate(() => HOAPI.G.year);
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready();
  await p.evaluate(([rules, patch]) => { const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 10, density: 12, shape: 'spiral', iqNum: 70 }); G.opts.patch = patch; localStorage.setItem('ho5.save', HO.save(G)); }, [rules, patch]);
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`, { waitUntil: 'networkidle' }); await ready(); await p.waitForTimeout(1000);
  await p.evaluate(() => { HOAPI.continueChecked(); }); await p.waitForFunction(() => HOAPI.G); await p.waitForTimeout(500);
  await p.evaluate(() => HOAPI.runAutoPlay({ turns: Infinity, computer: true, every: 0, stopButton: true }));
  const y0 = await year(); await p.waitForFunction((y) => HOAPI.G.year > y, y0, { timeout: 20000 });
  const hide = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await hide(true); await p.waitForTimeout(700); const y1 = await year(); await p.waitForTimeout(2500); const y2 = await year(); await hide(false); await p.waitForTimeout(1500);
  const y3 = await year(), btn = await p.evaluate(() => !!document.querySelector('#autostop')), stops = (rules === 'ios' || rules === 'android') && !patch, over = await p.evaluate(() => !!(HOAPI.G.over || HOAPI.UI.modal));
  if (stops ? y3 !== y1 || btn : y2 === y1 && !over) said.push(`${y1}, away ${y2}, back ${y3}, STOP button ${btn}`);
  if (stops) { await p.evaluate(() => HOAPI.runAutoPlay({ turns: Infinity, computer: true, every: 0 })); await p.waitForTimeout(2500); if (await year() === y3) said.push('it can’t be switched on again'); }
  await c.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, patch ? 'patched' : '', stops ? 'stops' : 'plays on', y1, y2, y3, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = RUNS.slice(); await Promise.all([0, 1, 2].map(async () => { for (let x; (x = todo.shift());) await run(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
