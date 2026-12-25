#!/usr/bin/env node
// Pictures that don't load (Crossover 33, 25 Dec 2026): starts a game in each look with one of its pictures refused, again and again with another, and
// says whether the map is still drawn. One broken picture used to stop the whole map at every draw ("the HTMLImageElement provided is in the 'broken' state").
//
//   node tools/broken-picture-check.js [skin ...] [--browser=firefox] [--most=4]     (NODE_PATH=$(npm root -g); in a stock Firefox: tools/other-browser.js)
//
// First the look is loaded whole, and what it draws on the map in a new game and after a turn is noted (drawImage's pictures); the ones refused are those, the most used first.
'use strict';
const path = require('path'), http = require('http'), fs = require('fs'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const LOOKS = args.filter(a => !a.startsWith('--')), ROOT = path.join(__dirname, '..'), MOST = +opt('most', 4);
if (!LOOKS.length) LOOKS.push('classic', 'mac12', 'mac2c', 'dos', 'amiga', 'mac3c', 'mac4c', 'w95', 'mac5', 'ios', 'palm', 'cozy');
const RULES = { classic: 'original', cozy: 'claude', gemini: 'gemini', mac10: '10', mac12: '12', mac2: 'mac20', mac2c: 'mac20', dos: 'dos', amiga: 'amiga', mac3: '301', mac3c: '301', mac4: 'mac405', mac4c: 'mac405', w95: '405', mac5: 'original', palm: 'palm', ios: 'ios', android: 'android' };
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', wav: 'audio/wav', woff2: 'font/woff2', svg: 'image/svg+xml' };
(async () => {
  // its own server: a picture named in the page's cookie-free query (?no=) of the page is refused, by the Referer
  const refuse = new Map(), sv = http.createServer((q, r) => { const m = /^\/([a-z0-9]+)\/(.*?)(\?.*)?$/.exec(q.url), f = m && path.join(ROOT, decodeURIComponent(m[2] || 'index.html'));
    if (!m || !f.startsWith(ROOT) || refuse.get(m[1]) === decodeURIComponent(m[2])) { q.socket.destroy(); return; }
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } }); });
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const PORT = sv.address().port, b = await require('playwright')[opt('browser', 'chromium')].launch(); let bad = 0, nth = 0;
  const run = async (skin, no) => {
    const id = 'r' + (++nth), ctx = await b.newContext({ viewport: { width: 1000, height: 700 } }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); if (no) refuse.set(id, no);
    try {
      await p.goto(`http://127.0.0.1:${PORT}/${id}/index.html?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 25000 }); await p.waitForTimeout(300);
      return Object.assign(await p.evaluate(async (rules) => {
        const wait = (ms) => new Promise(r => setTimeout(r, ms)), A = HOAPI, G0 = HO.newGame({ seed: 7, rules, computers: 3, humans: [{ name: 'Ann' }], size: 'small' });
        const O = CanvasRenderingContext2D.prototype.drawImage, seen = {}, faults = []; let last = null;
        CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (im && im.src) seen[im.src] = (seen[im.src] || 0) + 1; return O.call(this, im, ...a); };
        const T = CanvasRenderingContext2D.prototype.fillText; let names = 0; CanvasRenderingContext2D.prototype.fillText = function (...a) { names++; return T.apply(this, a); };
        A.openGameText(HO.save(G0)); await wait(500);
        const look = async (what) => { for (let i = 0; i < 6 && document.querySelector('.scrim .win'); i++) A.closeModal(); names = 0; let drawn = 0; const c = document.querySelector('#map');
          for (const fn of ['draw', 'renderPanel', 'renderMsg']) try { A[fn](); if (fn === 'draw') drawn = names; } catch (e) { faults.push(what + ', ' + fn + ': ' + e.message); }
          await wait(150); const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const h = {}; for (let i = 0; i < x.length; i += 16) h[x[i] + ',' + x[i + 1] + ',' + x[i + 2]] = 1; last = { colours: Object.keys(h).length, names: drawn }; };
        await look('new game'); const G = A.G; if (!G) return { faults: ['no game'], seen, last }; HO.endTurn(G); A.UI.inbox = G.players[A.ME].inbox.slice(); A.UI.msgIdx = 0; await look('a turn on');
        A.UI.sel = G.stars.find(s => s.owner === A.ME).id; await look('your star'); return { faults, seen, last }; }, RULES[skin] || 'original'), { errs });
    } catch (e) { return { faults: ['the page: ' + e.message.split('\n')[0]], seen: {}, errs }; } finally { await ctx.close(); }
  };
  const one = async (skin) => {
    const whole = await run(skin); const pics = Object.entries(whole.seen).filter(([u]) => /\/r\d+\//.test(u)).sort((a, b) => b[1] - a[1]).map(([u]) => decodeURIComponent(u.replace(/^.*?\/r\d+\//, '').replace(/\?.*/, '')));
    if (whole.faults.length || whole.errs.length) { bad++; console.log(`FAIL ${skin}, whole: ${whole.faults.concat(whole.errs).join('; ').slice(0, 200)}`); return; }
    const out = await Promise.all(pics.slice(0, MOST).map(async (f) => [f, await run(skin, f)])); let n = 0;
    for (const [f, r] of out) { const w = [...new Set(r.faults.concat(r.errs))]; if (w.length || !r.last || r.last.names < whole.last.names) { n++; console.log(`     ${skin} without ${f.replace(/.*assets\//, '')}: ${w.join('; ').slice(0, 220) || 'fewer names: ' + (r.last && r.last.names) + ' of ' + whole.last.names}`); } }
    bad += n; console.log(`${n ? 'FAIL' : 'ok  '} ${skin}: ${out.length} pictures refused in turn (${pics.length} drawn), ${n} stop something; whole: ${JSON.stringify(whole.last)}`);
  };
  try { const q = LOOKS.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); })); } finally { await b.close(); sv.close(); sv.closeAllConnections(); }
  process.exit(bad ? 1 : 0);
})();
