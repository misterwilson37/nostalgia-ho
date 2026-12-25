// What the end of the game does to Auto Play in 4.0.5 and 5.0.5 (rs.autoEnds; js/skins/classic/ui.js runAutoPlay), in a browser:
//   node tools/autoplay-end.js [--only=<regexp of skin/rules>] [--shots=<folder>]
// The end is SET UP (the others', or the person's, planets and ships are taken away), and the version's own rules then find it, with "Have computer play for me" on.
//   Mac 4.0.5: after a win its reports wait for the person, and the turn ends by itself when they are read (IdleTheHo @1a14bc, CheckOnAutoplay @14114a); after a loss it plays on.
//   Windows 4.0.5: plays on after a win, reports and all (FUN_0047d52b); You Lost switches Auto Play off (FUN_00470dec, case 0x432).
//   Both: "until something interesting happens" stops at either. 5.0.5 plays on after either (seen running); the Palm, iOS and Android stop.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = +(process.env.PORT || 8783);
const opt = (k) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), only = new RegExp(opt('only') || '.'), shots = opt('shots'); let bad = 0;
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const made = (rules, end) => {
  const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.modern = false; for (let i = 0; i < 2; i++) HO.endTurn(G);
  const out = G.players.filter(p => p.human === (end === 'lost')), ids = out.map(p => p.id); // (as tools/skin-endgame.js sets it up)
  for (const s of G.stars) if (ids.includes(s.owner)) { s.owner = -1; s.pop = 0; } G.fleets = G.fleets.filter(f => !ids.includes(f.owner)); for (const p of out) { p.alive = false; delete p.slots301; } return HO.save(G);
};
// what each must do: 'on' (turn after turn by itself), 'waits' (for the reports, then on), 'off'
const CASES = [['mac4c', 'mac405', 'won', 'computer', 'waits'], ['mac4', 'mac405', 'won', 'done', 'waits'], ['mac4c', 'mac405', 'won', 'until', 'off'], ['mac4c', 'mac405', 'lost', 'computer', 'on'], ['mac4c', 'mac405', 'lost', 'until', 'off'],
  ['w95', '405', 'won', 'computer', 'on'], ['w95', '405', 'won', 'done', 'on'], ['w95', '405', 'won', 'until', 'off'], ['w95', '405', 'lost', 'computer', 'off'], ['mac5', 'original', 'won', 'computer', 'on'], ['mac5', 'original', 'won', 'done', 'on'], ['mac5', 'original', 'won', 'until', 'off'], ['mac5', 'original', 'lost', 'computer', 'on'], ['mac5', 'original', 'lost', 'until', 'off'], ['palm', 'palm', 'won', 'computer', 'off'], ['ios', 'ios', 'won', 'computer', 'off'], ['android', 'android', 'won', 'computer', 'off']].filter(c => only.test(`${c[0]}/${c[1]}`));
async function one(b, [skin, rules, end, mode, want]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = [], ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen')); p.on('pageerror', e => said.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready(); await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, made(rules, end)); await p.reload(); await p.waitForFunction(() => window.HOAPI && document.querySelector('#tcont') && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForFunction(() => document.querySelector('#titlescreen').hidden); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => ({ year: HOAPI.G.year, left: HOAPI.UI.inbox.length - HOAPI.UI.msgIdx, modal: !!document.querySelector('.scrim') }));
  // the person's part: a window that takes no OK by itself (Name a Star, the Hall) is answered after two seconds; You Won and You Lost must go alone
  let shut = 0, since = 0; const windows = async () => { const w = await p.evaluate(() => { const w = document.querySelector('.scrim .win'); return w ? (w.querySelector('[data-ends]') ? 'end' : 'other') + w.textContent.slice(0, 40) : null; });
    if (!w) { since = 0; return; } if (!since) { since = Date.now(); return; }
    if (w.startsWith('end')) { if (Date.now() - since > 6000) said.push('You Won / You Lost did not go by itself'); return; }
    if (Date.now() - since > 2000) { since = 0; shut++; await p.evaluate(() => { const x = [...document.querySelectorAll('.scrim .win button')].filter(x => !x.classList.contains('close') && !x.disabled); (x.find(y => /^(Not now|Cancel)/i.test(y.textContent.trim())) || x[x.length - 1] || { click() { HOAPI.closeModal(); } }).click(); }); } };
  const pass = async (ms, till) => { const t = Date.now(); while (Date.now() - t < ms) { if (till && till(await st())) return true; await windows(); await p.waitForTimeout(150); } return !till; };
  await p.evaluate((mode) => { HOAPI.closeModal(); HOAPI.Prefs.autoSecs = 1; const u = mode === 'until'; HOAPI.runAutoPlay({ turns: Infinity, computer: mode === 'computer', won: u, lost: u, news: u, every: 1 }); }, mode);
  const ended = await p.waitForFunction((lost) => { const G = HOAPI.G; return lost ? G.players[HOAPI.ME].inbox.some(m => /^You have just been eliminated/.test(m.text)) : G.wonFile != null; }, end === 'lost', { timeout: 20000 }).catch(() => null), y = (await st()).year;
  if (!ended) said.push('the end was not found');
  if (want === 'on') { if (!await pass(45000, (s) => s.year >= y + 20)) said.push(`did not play on: ${JSON.stringify(await st())} from ${y}`); }
  else {
    await pass(10000); const s = await st(); if (s.year !== y) said.push(`went on by itself: ${y} -> ${s.year}`); if (s.modal) said.push('a window is still open'); if (want === 'waits' && !(s.left > 0)) said.push('no report is waiting');
    if (shots) await p.screenshot({ path: `${shots}/end-${skin}-${end}-${mode}.png` });
    // (the person reads them, a click at a time; the win's windows come up on the way)
    for (let t = Date.now(); Date.now() - t < 12000;) { const s = await st(); if (s.year > y || s.left <= 0) break; if (s.modal) await windows(); else await p.evaluate(() => { const c = document.querySelector('#msg .card:not(.waiting)'); if (c) c.click(); }); await p.waitForTimeout(150); }
    const went = await pass(5000, (s) => s.year > y); if (went !== (want === 'waits')) said.push(went ? 'went on after the reports were read' : 'did not end the turn when the reports were read: ' + JSON.stringify(await st()));
  }
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, end, mode, want, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = CASES.slice(); await Promise.all([0, 1, 2, 3].map(async () => { for (let x; (x = todo.shift());) await one(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
