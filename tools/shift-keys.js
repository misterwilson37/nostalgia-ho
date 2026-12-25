// Spaceward Ho! web remake — the Shift keys (docs/STATUS.md, "Keyboard shortcuts"): in every look, Shift+T ends the turn (the turn moves on or the
// program's own question about it comes up), Shift+- zooms out where the look has a zoom key, and nothing happens while a text box has the focus.
//   NODE_PATH=$(npm root -g) node tools/shift-keys.js [skin:rules,...]      (its own port, 8798)
//   ... tools/shift-keys.js --chat [--shots=<dir>]: two people's games with typed chat. Where the Chat Window takes whatever is typed (mac3, mac3c, mac4, mac4c, and mac5, whose strip never closes) a note
//   says that the Shift shortcuts are off while it is open, a capital goes to the message and ends no turn, Ctrl + the key still works, and with the window shut Shift+T ends the turn; the other
//   looks have no note and Shift+T ends the turn (outside the field).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PORT = +(process.env.PORT || 8798);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }).listen(PORT);
const ALL = 'mac10:10,mac12:12,mac2:mac20,mac3:301,mac4:405,mac5:original,dos:dos,w95:405,amiga:dos,palm:palm,ios:ios,classic:claude';
const NO_ZOOM = new Set(['w95', 'palm', 'ios', 'classic']); // (no zoom key in their menus: w95's zoom is Ctrl+I / Ctrl+J, so Shift+I / Shift+J)
const CHAT = process.argv.includes('--chat'), SHOTS = (process.argv.find(x => x.startsWith('--shots=')) || '').slice(8);
async function chat() {
  const br = await chromium.launch(); let bad = 0;
  for (const [skin, rules] of 'mac4c:mac405,mac4:mac405,mac3c:mac405,mac3:original,w95:405,mac5:original,mac2c:mac405,dos:405,classic:405'.split(',').map(x => x.split(':'))) {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), fails = [], must = (ok, t) => { if (!ok) fails.push(t); }; p.on('pageerror', e => fails.push(String(e)));
    const url = `http://localhost:${PORT}/?skin=${skin}`; await p.goto(url); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate((rules) => localStorage.setItem('ho5.save', HO.save(HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }, { name: 'Bert' }], seed: 7, size: 'small' }))), rules);
    const open = async () => { await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForFunction(() => HOAPI.G); await p.waitForTimeout(500);
      await p.evaluate(() => { const h = document.querySelector('#handover:not([hidden]) button'); if (h) h.click(); }); await p.waitForTimeout(1200); };
    await open(); const note = () => p.locator('.shellnote').count(), st = () => p.evaluate(() => HOAPI.G.turn + '/' + HOAPI.ME + '/' + document.querySelectorAll('.scrim, #handover:not([hidden])').length + '/' + JSON.stringify(HOAPI.G.done || [])), FIELD = skin === 'mac5' ? '#m5chat .m5cin' : '#chat301 .cin', field = () => p.locator(FIELD).inputValue();
    const takes = /^mac([34]c?|5)$/.test(skin); must((await note()) === (takes ? 1 : 0), 'notes: ' + await note());
    if (takes && await note()) {
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/shift-chat-${skin}.png` });
      await p.keyboard.press('Enter'); must(!await note(), 'Enter does not close the note'); const a = await st();
      await p.keyboard.type('This'); must(await field() === 'This', 'the message: ' + await field()); must(await st() === a, 'typing did something');
      await p.locator(FIELD).fill(''); await p.evaluate(() => { document.activeElement.blur(); HOAPI.renderPanel(); }); await p.waitForTimeout(900); must(!await note(), 'the note came twice');
      const z = () => p.evaluate(() => HOVIEW().view.s), z0 = await z(); await p.keyboard.press('Control+Minus'); await p.waitForTimeout(300); must(await z() < z0, 'Ctrl+- does nothing');
      const tick = () => p.evaluate(() => { const b = [...document.querySelectorAll('#menubar button[role=menuitem]')].find(x => /Shift \+ key/.test(x.textContent)); if (b) b.click(); return !!b; });
      const ho = () => p.evaluate(() => { document.querySelector('#menubar .logo').click(); }); await ho(); must(await tick(), 'no tick in the menu'); await p.waitForTimeout(200); must(!await note(), 'a note when it is turned off'); await ho(); await tick(); await p.waitForTimeout(1000); must(await note() === 1, 'no note when it is turned on');
      await p.click('.shellnote-chk input'); await p.keyboard.press('Escape'); await open(); must(!await note(), "the note after Don't show this again");
      if (skin === 'mac5') { const t = await st(); await p.keyboard.press('Shift+T'); await p.waitForTimeout(700); must(await st() === t && await field() === 'T', 'Shift+T is not typed'); console.log(fails.length ? 'FAIL' : 'ok  ', skin + '/' + rules, '(note)', fails.join(' | ')); bad += fails.length; await ctx.close(); continue; } // (its strip can't be closed)
      const c = await p.locator('#chat301 canvas.wd75').boundingBox(); await p.mouse.click(c.x + c.width * 10 / 250, c.y + c.height / 2); await p.waitForTimeout(200); must(!await p.locator('#chat301').count(), 'the window stays open');
    }
    for (let i = 0; i < 8; i++) { if (!(await p.evaluate(() => { const c = document.querySelector('#msg .card'); if (c) c.click(); return !!c; }))) break; await p.waitForTimeout(250); }
    if (skin === 'w95') { await p.click('#w95chat .clog'); const c = await st(); await p.keyboard.press('Shift+T'); await p.waitForTimeout(700); must(await st() === c, 'Shift+T acts with the Chat window active'); await p.evaluate(() => document.activeElement.blur()); }
    const b = await st(); await p.keyboard.press('Shift+T'); await p.waitForTimeout(1200); must(await st() !== b, 'Shift+T does not end the turn: ' + b);
    console.log(fails.length ? 'FAIL' : 'ok  ', skin + '/' + rules, takes ? '(note)' : '', fails.join(' | ')); bad += fails.length; await ctx.close();
  }
  await br.close(); srv.close(); process.exit(bad ? 1 : 0);
}
(async () => {
  if (CHAT) return chat();
  const br = await chromium.launch(); let bad = 0;
  for (const [skin, rules] of (process.argv.slice(2).find(x => !x.startsWith('--')) || ALL).split(',').map(x => x.split(':'))) {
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
