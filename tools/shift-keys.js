// Spaceward Ho! web remake — the Shift keys (docs/STATUS.md, "Keyboard shortcuts"): in every look, Shift+T ends the turn (the turn moves on or the
// program's own question about it comes up), Shift+- zooms out where the look has a zoom key, and nothing happens while a text box has the focus.
//   NODE_PATH=$(npm root -g) node tools/shift-keys.js [skin:rules,...]      (its own port, 8798)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PORT = 8798;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }).listen(PORT);
const ALL = 'mac10:10,mac12:12,mac2:mac20,mac3:301,mac4:405,mac5:original,dos:dos,w95:405,amiga:dos,palm:palm,ios:ios,classic:claude';
const NO_ZOOM = new Set(['w95', 'palm', 'ios', 'classic']); // (no zoom key in their menus: w95's zoom is Ctrl+I / Ctrl+J, so Shift+I / Shift+J)
(async () => {
  const br = await chromium.launch(); let bad = 0;
  for (const [skin, rules] of (process.argv[2] || ALL).split(',').map(x => x.split(':'))) {
    const ctx = await br.newContext({ viewport: { width: 1600, height: 1000 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('ho5.w31.warranty', '0'); localStorage.setItem('ho5.name', 'T'); } catch (e) {} });
    await p.goto(`http://localhost:${PORT}/?skin=${skin}&rules=${rules}`); await p.waitForTimeout(2500);
    const st = () => p.evaluate(() => ({ turn: HOAPI.G && HOAPI.G.turn, scrim: document.querySelectorAll('.scrim').length, z: HOVIEW().view.s }));
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { const bs = document.querySelectorAll('.scrim button'); if (bs.length) bs[bs.length - 1].click(); }); await p.waitForTimeout(300); } // (a start-up window, the Amiga's licence)
    for (let i = 0; i < 8; i++) { if (!(await p.evaluate(() => { const c = document.querySelector('#msg .card'); if (c) c.click(); return !!c; }))) break; await p.waitForTimeout(250); }
    const a = await st(), fails = [];
    // typing: a text box with the focus keeps the key
    await p.evaluate(() => { const i = document.createElement('input'); i.id = 'shiftkeytest'; document.body.append(i); i.focus(); });
    await p.keyboard.press('Shift+T'); await p.waitForTimeout(500);
    const t = await st(); if (t.turn !== a.turn || t.scrim !== a.scrim) fails.push('Shift+T acted in a text box');
    await p.evaluate(() => document.getElementById('shiftkeytest').remove());
    if (!NO_ZOOM.has(skin)) { await p.keyboard.press('Shift+Minus'); await p.waitForTimeout(300); const z = await st(); if (!(z.z < a.z)) fails.push(`Shift+- did not zoom out (${a.z} -> ${z.z})`); }
    await p.keyboard.press('Shift+T'); await p.waitForTimeout(1200);
    const b = await st(); if (b.turn === a.turn && b.scrim === a.scrim) fails.push('Shift+T did not end the turn');
    if (errs.length) fails.push('page errors: ' + errs.join('; '));
    console.log(fails.length ? 'FAIL' : 'ok  ', skin + '/' + rules, fails.join(' | ')); bad += fails.length;
    await ctx.close();
  }
  await br.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
