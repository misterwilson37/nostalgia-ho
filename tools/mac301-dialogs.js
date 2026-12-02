// Mac 3.0.1's windows from the menus (the display audit's gaps, 2 Dec 2026), each beside Jake's capture where there is one.
//
//   NODE_PATH=$(npm root -g) node tools/mac301-dialogs.js [views] [skin] [outdir] [captures]
//
// views: comma-separated, default all: prefs (capture 197), fame (198), shame (199), graph (201), dip (202), surrender (208), autoplay,
// config, details, years. skin: mac3c (default) or mac3. The repo's files are served from disk by the browser itself (page.route), so no
// server is needed. Writes <outdir>/m301_<view>.png (the Mac's 640 x 480 screen at 1x, the window at the screen's middle) and, with the
// captures folder (the sources repo's audit/mac-3.0.1/captures, cropped to 640 x 480), pair_<view>.png: ours left, the capture right.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ALL = ['prefs', 'fame', 'shame', 'graph', 'dip', 'surrender', 'autoplay', 'config', 'details', 'years'];
const views = (process.argv[2] || ALL.join(',')).split(','), SKIN = process.argv[3] || 'mac3c', OUT = process.argv[4] || '.', CAP = process.argv[5] || '';
const SHOT = { prefs: 197, fame: 198, shame: 199, graph: 201, dip: 202, surrender: 208 };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.ico': 'image/x-icon', '.webp': 'image/webp' };
// each view: [menu, item] from the menu bar, then what to do in the page
const MENU = { prefs: ['Options', 'Preferences…'], fame: ['Options', 'Hall Of Fame…'], shame: ['Options', 'Hall Of Shame…'], graph: ['Galaxy', 'Graph History…'],
  dip: ['Galaxy', 'Dip Into Savings…'], surrender: ['Galaxy', 'Surrender To…'], autoplay: ['Options', 'Auto Play…'], config: ['Options', 'Auto Play…'], details: ['Options', 'Hall Of Fame…'], years: ['File', 'New…'] };
const AFTER = {
  config: `(() => { const r = document.querySelector('.scrim input[type=radio]'); r.click(); [...document.querySelectorAll('.scrim button')].find(b => /Config/.test(b.textContent)).click(); })()`,
  details: `(() => { [...document.querySelectorAll('.scrim button')].find(b => /Details/.test(b.textContent)).click(); })()`,
  years: `(() => { const b = [...document.querySelectorAll('.scrim button, .scrim a')].find(b => /Years Per Turn/.test(b.textContent)); if (b) b.click(); return !!b; })()`,
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 960 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.route('http://ho.test/**', (r) => {
    const u = new URL(r.request().url()); let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await p.route(/^https?:\/\/(?!ho\.test)/, (r) => r.abort());
  await p.goto(`http://ho.test/?skin=${SKIN}`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('tnew').click()); await p.waitForTimeout(800);
  await p.evaluate(() => { const f = document.querySelector('form.newgame'); const rr = f.querySelector('[name=rules]'); if (rr) rr.value = '301'; f.querySelector('button[type=submit]').click(); });
  for (let k = 0; k < 30 && !await p.evaluate(() => !!(window.HOAPI && HOAPI.G)); k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
  for (let i = 0; i < 10; i++) { if (!await p.evaluate(() => !!document.querySelector('.scrim'))) break; await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
  console.log(await p.evaluate(() => HOAPI.G.rules + ' ' + (window.HOSKINS && HOSKINS.current)));
  const year = () => p.evaluate(() => HOAPI.G.year);
  // a game to look at: ten turns played, a game in each Hall
  for (let t = 0; t < 10; t++) {
    const y0 = await year();
    await p.evaluate(() => HOAPI.doEndTurn());
    for (let i = 0; i < 80 && (await year()) === y0; i++) { await p.evaluate(() => { const d = document.querySelector('.scrim button.def20') || document.querySelector('.scrim button'); if (d) d.click(); }); await p.keyboard.press('Enter'); await p.waitForTimeout(200); }
    for (let i = 0; i < 40; i++) { if (!await p.evaluate(() => { const d = document.querySelector('.scrim button.def20') || document.querySelector('.scrim button'); if (d) { d.click(); return true; } if (HOAPI.UI.msgIdx < (HOAPI.UI.inbox || []).length) { HOAPI.UI.msgIdx = HOAPI.UI.inbox.length; HOAPI.renderMsg && HOAPI.renderMsg(); } return false; })) break; await p.waitForTimeout(150); }
  }
  console.log('year', await year());
  await p.evaluate(() => { const a = HOAPI, G = a.G, rs = HO.rules(G); const e = rs.hall.entry(G, a.me(), true); e.time = Math.floor(Date.UTC(1994, 2, 5) / 1000); e.rules = G.rules;
    try { localStorage.setItem('ho5.hall.' + G.rules, JSON.stringify(rs.hall.record(a.hallTables(G), e, true))); } catch (err) {} });
  await p.waitForTimeout(500);
  for (const v of views) {
    await p.evaluate(() => { try { HOAPI.closeModal(); } catch (e) {} document.querySelectorAll('.scrim,.yp301').forEach(s => s.remove()); });
    const [mn, item] = MENU[v];
    await p.locator('#menubar .mbtn', { hasText: mn }).first().click(); await p.waitForTimeout(200);
    await p.locator('#menubar .dropdown.open [role=menuitem]', { hasText: item }).first().click(); await p.waitForTimeout(500);
    const ok = AFTER[v] ? await p.evaluate(AFTER[v]) : true;
    await p.waitForTimeout(700);
    const file = path.join(OUT, `m301_${v}.png`);
    // the Mac's screen: the page's #mac box at the skin's scale, read back at 1x
    const box = await p.evaluate(() => { const w = document.querySelector('.scrim .win, .yp301 .win') || document.querySelector('.win'); const r = w.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, z: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mac')) || 1 }; });
    await p.screenshot({ path: file, clip: { x: Math.max(0, box.x - 4), y: Math.max(0, box.y - 4), width: Math.min(1280, box.w + 8), height: Math.min(960, box.h + 8) } });
    console.log(v, ok, JSON.stringify(box));
  }
  await b.close();
})();
