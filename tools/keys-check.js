// The originals' own keys on the map in 3.0.1's and both 4.0.5s' looks, in a browser: real key presses, no mouse.
//   node tools/keys-check.js [--only=<regexp of skin>] [--shots=<folder>]
// Mac (KeyTheHo, KeyPlanet, TabThroughFleets: js/skins/mac12/ui.js): a planet by the start of its name, Tab and the arrows through your fleets, Return and Space for the reports.
// Windows 4.0.5 (FUN_0040c1b7, FUN_0040d40e: js/skins/w95/screen.js): Tab, Shift+Tab, the arrows, Return, Space, the full stop (scrap); no letters.
// Then a whole turn by keyboard alone: the reports read, a planet and a fleet picked, the spending set, End Turn with Shift+T. (Sending a fleet takes the mouse, as in the originals.)
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = +(process.env.PORT || 8784);
const only = new RegExp((process.argv.find(a => a.startsWith('--only=')) || '').slice(7) || '.'), shots = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8); let bad = 0;
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const made = (rules) => { // (nine fleets at the home planet, more than the list's four rows; no reports but the year's)
  const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.modern = false; const me = G.players.find(p => p.human);
  for (let i = 0; i < 4; i++) { me.auto = true; HO.endTurn(G); } me.auto = false; // (the computer has built some ships)
  const home = G.stars.find(s => s.owner === me.id), f0 = G.fleets.find(f => f.owner === me.id); if (!f0) throw new Error('no fleet to copy');
  G.fleets = G.fleets.filter(f => f.owner !== me.id); for (let i = 0; i < 10; i++) G.fleets.push(Object.assign(JSON.parse(JSON.stringify(f0)), { id: G.nextId++, star: home.id, from: null, to: null, dest: null, path: null, routeTo: null, dist: 0, prog: 0, newThisTurn: false })); return HO.save(G); };
async function look(b, [skin, rules]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = [], mac = skin !== 'w95'; p.on('pageerror', e => said.push(e.message)); const no = (ok, t) => { if (!ok) said.push(t); };
  await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, made(rules)); await p.reload();
  await p.waitForFunction(() => window.HOAPI && document.querySelector('#tcont') && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('#tcont').click()); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => { const u = HOAPI.UI, g = HOAPI.G; return { year: g.year, left: u.inbox.length - u.msgIdx, star: u.sel, name: u.sel != null ? g.stars[u.sel].name : '', fleet: u.selFleet }; });
  const key = async (...ks) => { for (const k of ks) { await p.keyboard.press(k); await p.waitForTimeout(40); } await p.waitForTimeout(120); return st(); }, blur = () => p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
  // (a window a report brings, a battle or the radical cards, is answered from the keyboard too: Escape, else Return on its last button)
  const answer = async () => { for (let i = 0; i < 8 && await p.evaluate(() => !!document.querySelector('.scrim')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); if (i > 1 && await p.evaluate(() => { const x = [...document.querySelectorAll('.scrim button:not(:disabled)')].pop(); if (x) x.focus(); return !!x; })) { await p.keyboard.press('Enter'); await p.waitForTimeout(250); } } };
  await answer(); await blur(); let s = await st(); no(s.left > 0, 'no report to begin with'); const n0 = s.left; s = await key('Enter'); no(s.left === n0 - 1, 'Return did not turn the report'); for (let i = 0; i < 30 && s.left > 0; i++) { await p.waitForTimeout(120); await answer(); await blur(); s = await key('Space'); } await answer(); no(s.left === 0, 'Space did not turn the reports');
  await p.evaluate(() => { HOAPI.UI.sel = HOAPI.G.stars.find(x => x.owner === HOAPI.ME).id; HOAPI.UI.selFleet = null; HOAPI.renderPanel(); HOAPI.draw(); }); s = await st(); // (a report selects its own planet)
  const home = s.star, F = await p.evaluate(() => HOAPI.fleetOrder(HOAPI.G.fleets.filter(f => f.owner === HOAPI.ME && f.star === HOAPI.UI.sel && f.to == null)).map(f => f.id)); no(F.length === 10, `${F.length} fleets, not ten`);
  const shown = () => p.evaluate(() => { const r = document.querySelector('.w95flist .row.sel'); if (!r) return true; const R = r.getBoundingClientRect(), B = r.parentElement.getBoundingClientRect(); return R.top >= B.top - 1 && R.bottom <= B.bottom + 1; });
  await blur(); const i0 = Math.max(0, F.indexOf(s.fleet)); s = await key('Tab'); no(s.fleet === F[i0 + 1], 'Tab'); s = await key('ArrowDown', 'ArrowDown'); no(s.fleet === F[i0 + 3], 'the down arrow'); s = await key('ArrowUp'); no(s.fleet === F[i0 + 2], 'the up arrow');
  for (let k = i0 + 2; k < F.length - 1; k++) { s = await key('Tab'); no(await shown(), 'the list did not follow'); } no(s.fleet === F[F.length - 1], 'Tab to the last'); s = await key('Tab'); no(s.fleet === F[0], 'Tab round to the first'); s = await key('ArrowUp'); no(s.fleet === F[F.length - 1], 'the up arrow round to the last');
  if (!mac) { s = await key('Shift+Tab'); no(s.fleet === F[F.length - 2], 'Shift+Tab'); const m = () => p.evaluate(() => !!HOAPI.curFleet().scrap301); await key('.'); no(await m(), 'the full stop did not mark the fleet'); await key('.'); no(!await m(), 'the full stop did not take the mark off'); }
  // a planet by its name: one whose first letter another, earlier planet shares, so that the later letters decide
  const T = await p.evaluate(() => { const S = HOAPI.G.stars, low = (x) => x.name.toLowerCase(); for (const x of S) { const y = S.find(z => low(z)[0] === low(x)[0]); if (x.id !== HOAPI.UI.sel && y !== x && y.id !== HOAPI.UI.sel && low(x).length > 3 && low(S[HOAPI.UI.sel])[0] !== low(x)[0]) return { name: x.name, id: x.id, first: y.id }; } return null; });
  if (!T) said.push('no two planets with the same first letter'); else {
    s = await key(T.name[0].toLowerCase()); no(s.star === (mac ? T.first : home), mac ? 'one letter: not the first planet with it' : 'a letter did something'); s = await key(...T.name.slice(1).toLowerCase().split('')); no(s.star === (mac ? T.id : home), `"${T.name}" typed: ${s.name}`);
    if (mac) { s = await key('q', 'q', 'q'); no(s.star === T.id, 'letters that fit nothing moved it'); await p.waitForTimeout(2100); const back = await p.evaluate((h) => HOAPI.G.stars[h].name, home); s = await key(...back.toLowerCase().split('')); no(s.star === home, 'back home by name after two seconds: ' + s.name);
      await p.waitForTimeout(2100); s = await key(back[0].toLowerCase()); no(s.star === home, 'the planet selected did not stay while it fits'); }
  }
  // the spending bars: reached by Tab from the menu bar, moved by the arrows, the keyboard still on them; the shares still add up
  const bars = [], bar = () => p.evaluate(() => { const e = document.activeElement; return e.getAttribute('role') === 'slider' ? { name: e.getAttribute('aria-label'), v: +e.getAttribute('aria-valuenow') } : null; });
  await p.evaluate(() => document.querySelector('#menubar button').focus()); for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); const x = await bar(); if (!x) continue; if (bars.some(q => q.name === x.name)) break;
    await p.keyboard.press(x.v > 50 ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(60); const z = await bar(); if (!z || z.name !== x.name) no(false, `the ${x.name} bar lost the keyboard`); else no(z.v !== x.v, `the ${x.name} bar did not move from ${x.v}`); bars.push(x);
    if (shots && bars.length === 2) await p.screenshot({ path: `${shots}/keys-${skin}.png` }); }
  no(bars.length >= 9, `${bars.length} bars reached: ${bars.map(x => x.name)}`); const sum = await p.evaluate(() => { const q = HOAPI.me(), t = Object.values(q.talloc).reduce((a, b) => a + b, 0), b = q.budget; return [t, b.tech + b.savings + Object.values(b.col).reduce((a, x) => a + x, 0)]; }); no(sum.every(x => Math.abs(x - 1) < 0.02), 'the shares add up to ' + sum); await blur();
  // the turn, and the next one's reports
  const y = s.year; await p.waitForTimeout(300); s = await key('Shift+T'); await p.waitForFunction((y) => HOAPI.G.year > y, y, { timeout: 8000 }).catch(() => said.push('Shift+T did not end the turn')); await p.waitForTimeout(700);
  await blur(); s = await st(); for (let i = 0; i < 40 && s.left > 0; i++) { await p.waitForTimeout(120); await answer(); await blur(); s = await key('Enter'); } no(s.left === 0, 'the next reports were not read');
  await p.close(); bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, said.join(' / '));
}
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  try { const todo = [['mac3', '301'], ['mac3c', '301'], ['mac4', 'mac405'], ['mac4c', 'mac405'], ['w95', '405']].filter(x => only.test(x[0])); await Promise.all([0, 1, 2].map(async () => { for (let x; (x = todo.shift());) await look(b, x).catch(e => { bad++; console.log('FAIL', x.join(' '), e.message.slice(0, 200)); }); })); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
