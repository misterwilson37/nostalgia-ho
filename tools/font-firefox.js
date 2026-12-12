// FONTS IN FIREFOX: does Firefox take every font the remake ships, and draw each at the width Chromium does?
//   NODE_PATH=$(npm root -g) node tools/font-firefox.js [--port=8743] [--size=14]
// (tools/font-audit.js asks Chrome which font drew each text, through CDP, which Firefox has no answer to; this is the Firefox half.)
// It serves the repo, opens the title page in Chromium and in Firefox, adds every style sheet that declares an @font-face (each
// skin's and each OS look's, read from the files, not listed here), loads every face, and reports:
//   - a face Firefox refuses (its stricter font sanitiser, OTS, can turn down a generated font that Chromium takes): "refused";
//   - a face whose sample line ("Spaceward Ho! 2010 $1,234 Galaxy") measures differently in the two browsers by more than half a
//     pixel at its declared size (the pixel fonts are drawn at their native sizes, so any difference is the browser's).
// Prints "fonts ok in firefox: n faces" or each difference (exit code 1). It cannot judge how a face looks: look at the screens for that.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { console.error('Playwright is needed (NODE_PATH=$(npm root -g)).'); process.exit(2); }
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ROOT = path.join(__dirname, '..'), PORT = +opt('port', 8743), SIZE = +opt('size', 14);
const SAMPLE = 'Spaceward Ho! 2010 $1,234 Galaxy';

// every style sheet under js/ with an @font-face
const sheets = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== 'vendor') walk(p); }
    else if (f.endsWith('.css') && /@font-face/.test(fs.readFileSync(p, 'utf8'))) sheets.push(path.relative(ROOT, p));
  }
})(path.join(ROOT, 'js'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.gif': 'image/gif', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), p = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
});

async function measure(type) {
  const b = await pw[type].launch();
  const page = await b.newPage();
  await page.goto(`http://127.0.0.1:${PORT}/index.html?skin=classic`);
  await page.waitForSelector('#titlescreen:not(.loading)', { timeout: 30000 });
  const out = await page.evaluate(async ({ sheets, SAMPLE, SIZE }) => {
    for (const s of sheets) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = s;
      await new Promise(res => { l.onload = l.onerror = res; document.head.append(l); });
    }
    const faces = [...document.fonts];
    await Promise.all(faces.map(f => f.load().catch(() => null)));
    const c = document.createElement('canvas').getContext('2d'), R = {};
    for (const f of faces) {
      const fam = f.family.replace(/^["']|["']$/g, ''), key = `${fam} | ${f.weight} | ${f.style}`;
      if (R[key] && R[key].status === 'loaded') continue;
      let w = null;
      if (f.status === 'loaded') { c.font = `${f.style} ${f.weight} ${SIZE}px "${fam}", monospace`; w = c.measureText(SAMPLE).width; }
      R[key] = { status: f.status, w };
    }
    return R;
  }, { sheets, SAMPLE, SIZE });
  await b.close();
  return out;
}

server.listen(PORT, '127.0.0.1', async () => {
  let code = 0;
  try {
    const cr = await measure('chromium'), ff = await measure('firefox');
    const bad = [];
    for (const k of Object.keys(cr).sort()) {
      const a = cr[k], f = ff[k];
      if (!f) { bad.push(`${k}: not seen in Firefox`); continue; }
      if (a.status === 'loaded' && f.status !== 'loaded') bad.push(`${k}: refused by Firefox (${f.status}), Chromium took it`);
      else if (a.status !== 'loaded') bad.push(`${k}: not loaded in Chromium either (${a.status})`);
      else if (Math.abs(a.w - f.w) > 0.5) bad.push(`${k}: "${SAMPLE}" at ${SIZE}px is ${a.w.toFixed(1)} px in Chromium, ${f.w.toFixed(1)} in Firefox`);
    }
    console.log(`${sheets.length} style sheets, ${Object.keys(cr).length} faces`);
    for (const x of bad) console.log('DIFF', x);
    if (bad.length) { console.log(`${bad.length} of ${Object.keys(cr).length} faces differ`); code = 1; } else console.log(`fonts ok in firefox: ${Object.keys(cr).length} faces`);
  } catch (e) { console.error(e); code = 2; }
  server.close(); process.exit(code);
});
