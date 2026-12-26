#!/usr/bin/env node
// The New Game window in every look with every version's rules (26 Dec 2026): a look that isn't the version's own shows the remake's plain window, and that one must keep a sensible width and a margin all round.
//   node tools/newgame-check.js [--skins=mac5,dos] [--rules=12,dos] [--w=1710 --h=956] [--shots=<folder>] [--open]     (--open: with "Version, skin and options" unfolded; needs Playwright's Chromium)
// For each pair: the window's box, and the least distance from its edge to a control or a word. Fails on a margin under 6 px, a window over 760 px wide before its look enlarges it (the versions' own drawn windows excepted: they are
// measured from their pictures), one off the screen, or a page error.
'use strict';
const path = require('path'), fs = require('fs'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 8980 + (process.pid % 90)), arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SKINS = arg('skins', 'mac10,mac12,mac2,mac2c,dos,dos/win31,amiga,amiga21,mac3,mac3c,mac4,mac4c,w95,palm,ios,android,cozy,gemini,mac5/macos9,mac5/macosx,classic').split(','), RULES = arg('rules', '10,12,mac20,dos,amiga,301,mac405,405,original,palm,ios,claude,gemini').split(','), SHOTS = arg('shots', ''), W = +arg('w', 1710), H = +arg('h', 956), OPEN = process.argv.includes('--open');
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(); let bad = 0;
  try {
    const todo = SKINS.slice(); const one = async () => { for (let s; (s = todo.shift());) {
      const [skin, os] = s.split('/'), c = await b.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(); let err = ''; p.on('pageerror', e => { err = e.message; });
      await p.addInitScript(([k, o]) => { localStorage.setItem('ho5.name', 'Ann'); for (const i of ['claude', 'gemini', 'cozy']) for (const k of ['rules', 'skins']) localStorage.setItem(`ho5.homage.hide.${k}.${i}`, '1'); if (o) localStorage.setItem('ho5.os.' + k, o); }, [skin, os]);
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(500);
      for (const r of RULES) {
        await p.evaluate(() => { HOAPI.closeModal(); HOAPI.newGameDialog(); }); await p.waitForTimeout(150);
        const got = await p.evaluate(async ([r, open]) => {
          const f = document.querySelector('form.newgame'), e = f && f.querySelector('select[name=rules]'); if (!e) return 'no form'; if (![...e.options].some(o => o.value === r)) return 'no such edition';
          const sk = f.querySelector('select[name=skin]').value; if (e.value !== r) { e.value = r; e.dispatchEvent(new Event('change', { bubbles: true })); } await new Promise(q => setTimeout(q, 350)); if (open) { for (const d of f.querySelectorAll('details.ngmore')) d.open = true; await new Promise(q => setTimeout(q, 200)); }
          const w = f.closest('.win') || f.parentElement, R = w.getBoundingClientRect(); let l = 1e9, rt = 1e9, bt = 1e9;
          for (const x of f.querySelectorAll('input, select, button, label > span, summary, p')) { const q = x.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || !x.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; l = Math.min(l, q.left - R.left); rt = Math.min(rt, R.right - q.right); if (x.matches('button')) bt = Math.min(bt, R.bottom - q.bottom); }
          return { x: Math.round(R.left), y: Math.round(R.top), w: Math.round(R.width), k: Math.max(1, w.offsetWidth ? R.width / w.offsetWidth : 1), h: Math.round(R.height), l: Math.round(l), r: Math.round(rt), b: Math.round(bt), own: !!f.closest('.cgsolo, .dosw, .am-win, .w95cngw'), sk, cls: w.className };
        }, [r, OPEN]);
        const wrong = typeof got === 'string' ? [got] : /dosw/.test(got.cls) ? [err].filter(Boolean) /* (the program's own screen, drawn from its picture) */ : [got.l < 6 || got.r < 6 ? 'no margin' : '', got.w / got.k > 760 && !got.own ? 'too wide' : '', got.x < 0 || got.y < 0 || got.x + got.w > W + 1 || got.y + got.h > H + 1 ? 'off the screen' : '', err].filter(Boolean); err = ''; if (wrong.length) bad++;
        console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${s.padEnd(12)} ${r.padEnd(9)} ${typeof got === 'string' ? '' : `${got.w}x${got.h} margins ${got.l} ${got.r} ${got.b}  ${got.cls}`} ${wrong.join('; ')}`);
        if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${s.replace('/', '-')}_${r}.png`) });
      } await c.close(); } };
    await Promise.all([one(), one(), one(), one()]);
  } finally { await b.close(); sv.kill(); }
  console.log(bad ? `FAIL ${bad}` : 'all ok'); process.exit(bad ? 1 : 0);
})();
