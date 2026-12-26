// The terraform / mine bar by the keyboard and by the mouse, and Tab through the budget and technology bars while they are moved, in the 5 family's looks (25 Dec 2026) and 3.0.1's and 4.0.5's (26 Dec 2026).
//   node tools/gauge-keys-check.js [look ...] [--shots=<folder>]      (needs Playwright's Chromium; Firefox: node -r ./tools/other-browser.js tools/gauge-keys-check.js, see that file)
// Fails when Tab doesn't reach a bar, an arrow doesn't move it by 5%, the keyboard is off it afterwards, its value isn't told to a screen reader, or a press with the mouse no longer moves it.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs'), JS = path.join(__dirname, '..', 'js'), PORT = +(process.env.PORT || 8816);
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); for (const f of fs.readdirSync(JS)) if (/^(rules|ai)-.*\.js$/.test(f)) require(path.join(JS, f));
const LOOKS = [['mac5', 'original', '#m5info .ghit'], ['palm', 'palm', '.palmprod'], ['ios', 'ios', '.ios-sitm'], ['android', 'android', '.ios-sitm'],
  ...[['w95', '405', '.w95star .gauge'], ['mac4c', 'mac405', '.ksplit301'], ['mac4', 'mac405', '.ksplit301'], ['mac3c', '301', '.ksplit301'], ['mac3', '301', '.ksplit301']].map(l => [...l, 0])]; // (0: the value told is Terraform, not Mine)
const ONLY = process.argv.slice(2).filter(x => !x.startsWith('--')), SHOTS = (process.argv.find(x => x.startsWith('--shots=')) || '').slice(8);
let bad = 0;
async function look(b, [skin, rules, sel, part = 1]) {
  const said = [], no = (ok, t) => { if (!ok) said.push(t); }, G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }), me = G.players.find(p => p.human);
  for (let i = 0; i < 12; i++) { me.auto = true; HO.endTurn(G); } me.auto = false;
  const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(); p.on('pageerror', e => said.push('page error: ' + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, JSON.stringify(G));
  await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForTimeout(1200);
  await p.keyboard.press(skin === 'palm' ? 'Enter' : 'Escape'); await p.waitForTimeout(300);
  // the split set to half and half on a colony of yours, and the colony selected
  const got = await p.evaluate(async (sel) => { const a = HOAPI, rs = HO.rules(a.G); for (const s of a.G.stars) { if (s.owner !== a.ME) continue; rs.setBars(s, 500, 500); a.UI.selFleet = null; a.UI.sel = s.id; a.renderPanel(); a.draw(); await new Promise(r => setTimeout(r, 300)); const e = document.querySelector(sel); if (e && e.getClientRects().length) return s.name; } return null; }, sel);
  const at = () => p.evaluate(([sel, part]) => { const e = document.querySelector(sel); return { said: e && +e.getAttribute('aria-valuenow'), on: document.activeElement === e, mine: HO.rules(HOAPI.G).bars(HOAPI.G.stars[HOAPI.UI.sel])[part] }; }, [sel, part]);
  no(!!got, 'no bar on any colony');
  if (got) {
    await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /Galaxy|Graphs|Menu/.test(x.getAttribute('aria-label') || '')) || [...document.querySelectorAll('[role=slider]')].find(x => x.tabIndex >= 0 && x.getClientRects().length); e.focus(); });
    for (let i = 0; i < 40 && !(await at()).on; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); } no((await at()).on, 'Tab does not reach the bar');
    for (const [k, want] of [['ArrowRight', 550], ['ArrowRight', 600], ['ArrowLeft', 550]]) { await p.keyboard.press(k); await p.waitForTimeout(150); const z = await at(); no(z.on && z.mine === want && z.said === want / 10, `${k}: ${JSON.stringify(z)}, not ${want}`); }
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/gauge-${skin}.png` });
    const r = await p.evaluate((sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return [q.x + q.width * 0.6, q.y + q.height * 0.2]; }, sel); // (right of the middle: 3.0.1's pie starts at the top) await p.mouse.click(...r); await p.waitForTimeout(200); const z = await at(); no(z.mine < 450 && z.said === Math.round(z.mine / 10), 'the mouse: ' + JSON.stringify(z));
  }
  // Tab through the other bars, each moved on the way
  await p.evaluate(() => { const c = [...document.querySelectorAll('.palmbtn')].find(x => x.getAttribute('aria-label') === 'Money') || (getComputedStyle(document.querySelector('#panel')).visibility === 'hidden' && document.querySelector('.ios-col .ios-btn')); if (c) c.click(); }); await p.waitForTimeout(700); // (Android opens with the panel folded: its $ button)
  const names = await p.evaluate((sel) => { const L = [...document.querySelectorAll('#panel [role=slider]')].filter(x => x.tabIndex >= 0 && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && !x.matches(sel)); if (L[0]) L[0].focus(); return L.map(x => x.getAttribute('aria-label')); }, sel), seen = [];
  for (let i = 0; i < names.length; i++) { for (const k of ['ArrowRight', 'ArrowLeft']) { await p.keyboard.press(k); await p.waitForTimeout(90); } seen.push(await p.evaluate(() => document.activeElement.getAttribute('aria-label'))); await p.keyboard.press('Tab'); await p.waitForTimeout(60); }
  no(names.length > 2 && seen.join() === names.join(), `Tab: ${seen.join()}, not ${names.join()}`);
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, got, names.length + ' other bars', said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { for (const l of LOOKS) if (!ONLY.length || ONLY.includes(l[0])) await look(b, l).catch(e => { bad++; console.log('FAIL', l[0], e.message.slice(0, 200)); }); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
