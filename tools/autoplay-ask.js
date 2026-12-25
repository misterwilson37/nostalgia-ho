// The patch's "a game saved on Auto Play waits for you" (fix autoOpens: 2.0 on every system, 3.0.1, Mac 4.0.5), in every look, in a browser:
//   node tools/autoplay-ask.js [--only=<regexp of "skin rules">] [--shots=<folder>]
// The Auto Play window is up when the game opens, on the saved choice, with one's own turns to choose; nothing is played while it is; OK plays on; closed without an answer, or answered "my own turns", nothing plays by itself. (Unpatched: tools/autoplay-run.js, tools/autoplay-check.js)
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs'), PORT = 8782;
const opt = (k) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), only = new RegExp(opt('only') || '.'), shots = opt('shots'); let bad = 0;
const own = { dos: 'dos', win31: 'dos', amiga: 'amiga', amiga21: 'amiga21', mac3: '301', mac3c: '301', mac4: 'mac405', mac4c: 'mac405' };
const LOOKS = fs.readdirSync(path.join(__dirname, '../js/skins')).filter(x => x !== 'mac12').concat('win31', 'mac12').map(s => [s, own[s] || 'mac20']).concat([['ios', 'mac405'], ['mac5', '301']]).filter(x => only.test(x.join(' ')));
async function look(b, [skin, rules]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = []; p.on('pageerror', e => said.push(e.message));
  const wait = (ms) => p.waitForTimeout(ms), year = () => p.evaluate(() => HOAPI.G.year), radios = () => p.evaluate(() => [...document.querySelectorAll('.scrim input[type=radio], .scrim [role=radio]')].map(r => r.checked || r.getAttribute('aria-checked') === 'true'));
  const ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen')); await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready();
  const open = async (state) => {
    const text = await p.evaluate(([rules, state]) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.patch = true; for (let i = 0; i < 3; i++) HO.endTurn(G);
      const q = G.players.find(x => x.human); if (state === 3) q.auto = true; else q.autoMark = true; return HO.save(G); }, [rules, state]);
    await p.goto(`http://127.0.0.1:${PORT}/README.md`); await p.evaluate((t) => localStorage.setItem('ho5.save', t), text); // (away from the page first: the last run may still be playing, and saves)
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`, { waitUntil: 'networkidle' }); await ready(); await wait(1200); await p.evaluate(() => { HOAPI.closeModal(); HOAPI.Prefs.poll = 1; HOAPI.Prefs.autoSecs = 0; HOAPI.continueChecked(); }); await wait(900); };
  const still = async (what) => { const a = await year(); await wait(2500); if (await year() !== a) said.push(`${what}: played by itself`); };
  const ok = () => p.evaluate(() => { const x = [...document.querySelectorAll('.scrim button, .scrim [role=button]')].filter(x => /^\s*(ok(, ok)?|start)\s*$/i.test(x.textContent || x.getAttribute('aria-label') || '')); x[x.length - 1].click(); });
  for (const state of rules === 'mac405' ? [3] : [3, 2]) {
    await open(state); const r = await radios(), at = r.indexOf(true); if (r.length < 3 || at !== 3 - state) { said.push(`state ${state}: the window has ${JSON.stringify(r)}`); if (shots) await p.screenshot({ path: `${shots}/ask-${skin}-${rules}.png` }); break; }
    if (shots && state === 3) await p.screenshot({ path: `${shots}/ask-${skin}-${rules}.png` }); await still(`state ${state}, the window up`);
    const y = await year(), t0 = Date.now(); await ok(); if (!await p.waitForFunction((y) => HOAPI.G.year > y, y, { timeout: 60000 }).then(() => 1, () => 0)) said.push(`state ${state}: OK did not play on`); if (process.env.TIMES) console.log(skin, state, Date.now() - t0, 'ms'); // (Windows 95's window keeps its own 2 seconds a report)
  }
  if (!said.length) {
    await open(3); await p.evaluate(() => HOAPI.closeModal()); await still('closed'); await wait(300); if (await p.evaluate(() => HO.load(localStorage.getItem('ho5.save')).players.some(x => x.human && (x.auto || x.autoMark)))) said.push('closed: the saved game still has it on');
    await open(3); await p.evaluate(() => { const R = [...document.querySelectorAll('.scrim input[type=radio], .scrim [role=radio]')]; R[R.length - 1].click(); }); await ok(); await still('my own turns');
  }
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = LOOKS.slice(); await Promise.all([0, 1, 2, 3].map(async () => { for (let x; (x = todo.shift());) await look(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
