#!/usr/bin/env node
// Space and Enter turn the reports in every look, after a window has opened and closed and after a command by its key (Jake, 26 Dec 2026).
//   node tools/report-keys-check.js [--skins=mac12,dos]      (needs Playwright's Chromium)
// Five reports are put in the bubble; the key is pressed; whatever opened is closed with Escape; then Space and Enter must each turn one (after Fix Spending each takes a step of it first). Mac 1.0 has no bubble: left out.
// A report that can't be seen (the Palm look draws its own screens over it) must not turn, and with the reports read the keys must not end the turn.
'use strict';
const path = require('path'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 9180 + (process.pid % 90)), arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SKINS = arg('skins', 'mac12,mac2c,dos,amiga,mac3c,mac4c,w95,mac5,palm,ios,android,classic,cozy,gemini').split(',');
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(); let bad = 0;
  try {
    const todo = SKINS.slice(), one = async () => { for (let s; (s = todo.shift());) {
      const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), wrong = []; p.on('pageerror', e => wrong.push('page error: ' + e.message));
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${s}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(500);
      await p.evaluate(() => { HOAPI.newGameDialog(); document.querySelector('form.newgame').requestSubmit(); }); await p.waitForTimeout(1500);
      const at = () => p.evaluate(() => HOAPI.UI.msgIdx + ((document.querySelector('#msg .mtext') || {}).textContent || '').replace(/more…|\d of \d.*/, ''));
      const seen = () => p.evaluate(() => { const c = document.querySelector('#msg .card[role=button]'); if (!c) return false; const r = c.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && c.contains(at); }), year = () => p.evaluate(() => HOAPI.G.year), y0 = await year(); let n = 0, hid = 0;
      for (const k of ['', 'Shift+F', 'Shift+L', 'Shift+E', 'Shift+=']) {
        await p.evaluate(() => { HOAPI.closeModal(); HOAPI.UI.inbox = [1, 2, 3, 4, 5].map(i => ({ text: 'The game has been updated to the year ' + i + '.', icon: 'm9024', quiet: true })); HOAPI.UI.msgIdx = 0; HOAPI.renderMsg(); }); await p.waitForTimeout(120);
        if (k) { await p.keyboard.press(k); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
        for (const q of ['Space', 'Enter']) { const was = await at(), up = await seen(); await p.keyboard.press(q); await p.waitForTimeout(200); const same = await at() === was; up ? n++ : hid++;
          if (up && same) wrong.push(`${q} did nothing after ${k || 'nothing'}`); if (!up && !same) wrong.push(`${q} turned a report that can't be seen, after ${k || 'nothing'}`); }
      }
      for (let i = 0; i < 8; i++) { await p.keyboard.press(i % 2 ? 'Enter' : 'Space'); await p.waitForTimeout(120); } if (await year() !== y0) wrong.push('the keys ended the turn');
      if (wrong.length) bad++; console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${s}: ${n} presses on a report in sight, ${hid} with none${wrong.length ? '\n     ' + wrong.join('\n     ') : ''}`); await c.close(); } };
    await Promise.all([one(), one(), one(), one()]);
  } finally { await b.close(); sv.kill(); }
  console.log(bad ? `FAIL ${bad}` : 'all ok'); process.exit(bad ? 1 : 0);
})();
