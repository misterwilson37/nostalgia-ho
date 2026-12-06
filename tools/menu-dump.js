// Spaceward Ho! web remake — dump every menu of a look (skin) with a ruleset, modern conveniences off and on.
// For the menu checklist (which commands each version had, and where each look puts a ruleset's commands).
//   NODE_PATH=$(npm root -g) node tools/menu-dump.js [--pairs=mac10:original,w95:405] [--modern=off|on|both] [--json=out.json]
// With no --pairs, each look with its own ruleset. Prints one line a menu: look/ruleset modern menu: items (— a separator,
// [dim] a dimmed item). Uses its own port (8797): don't run two at once.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PORT = 8797;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const OWN = 'mac10:10,mac12:12,dos:dos,mac2:mac20,mac3:301,mac4:405,w95:405,mac5:original,palm:palm,ios:ios,android:android,classic:claude';
const pairs = opt('pairs', OWN).split(',').map(x => x.split(':'));
const modes = { off: [false], on: [true], both: [false, true] }[opt('modern', 'off')];
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }).listen(PORT);
(async () => {
  const br = await chromium.launch(), out = [];
  for (const [skin, rules] of pairs) for (const modern of modes) {
    const ctx = await br.newContext({ viewport: { width: 1600, height: 1000 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('ho5.w31.warranty', '0'); localStorage.setItem('ho5.name', 'T'); } catch (e) {} });
    await p.goto(`http://localhost:${PORT}/?skin=${skin}&rules=${rules}`); await p.waitForTimeout(2500);
    await p.evaluate((m) => { if (window.HOAPI && HOAPI.G) HOAPI.G.opts.modern = m; }, modern);
    // (the iOS look: its page menus show behind the gear's "More menus…"; with the look's own ruleset there are none to read)
    const menus = await p.evaluate(async () => {
      const res = []; const btns = [...document.querySelectorAll('#menubar .mbtn')].filter(b => b.offsetParent);
      for (const b of btns) {
        b.click(); await new Promise(x => setTimeout(x, 80));
        const dd = document.querySelector('#menubar .dropdown.open'); if (!dd) continue;
        res.push({ menu: b.textContent.trim(), items: [...dd.children].map(x => x.tagName === 'HR' ? '—' : (x.textContent.trim() + (x.disabled || x.getAttribute('aria-disabled') === 'true' ? ' [dim]' : ''))) });
        document.body.click(); await new Promise(x => setTimeout(x, 30));
      }
      return res;
    });
    const tag = `${skin}/${rules} modern=${modern ? 'on' : 'off'}`;
    for (const m of menus) console.log(`${tag} ${m.menu}: ${m.items.join(', ')}`);
    if (errs.length) console.log(`${tag} ERROR ${errs[0]}`);
    out.push({ skin, rules, modern, menus, errors: errs });
    await ctx.close();
  }
  if (opt('json')) fs.writeFileSync(opt('json'), JSON.stringify(out, null, 1));
  await br.close(); srv.close();
})();
