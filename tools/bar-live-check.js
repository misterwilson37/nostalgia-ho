// A budget bar follows the pointer while the button is down, not only when it is let go (Jake, 26 Dec 2026: in 3.0.1's look it stood still until then), as DoHBarClick's loop does:
//   node tools/bar-live-check.js [look:rules ...]      (mac3:301 mac3c:301 mac4c:mac405 w95:405 mac12:12 dos:dos ...; in Firefox or WebKit: tools/other-browser.js)
// Each bar of the pane is pressed, moved in 12 steps and let go; the share must have changed at every step and the pane's picture with it.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), ROOT = path.join(__dirname, '..'), J = ROOT + '/js/', PORT = +process.env.PORT || 8789;
const HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
const L = process.argv.slice(2).length ? process.argv.slice(2) : ['mac3:301', 'mac3c:301', 'mac4:mac405', 'mac4c:mac405', 'w95:405'];
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch(); let bad = 0;
  try {
    for (const [skin, rules] of L.map(x => x.split(':'))) {
      const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 5, size: 'small' }), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'));
      await p.evaluate(t => HOAPI.openGameText(t), HO.save(G)); await p.waitForTimeout(700);
      await p.evaluate(() => { const a = HOAPI; a.closeModal(); a.UI.inbox = []; a.renderMsg(); document.querySelectorAll('.scrim').forEach(e => e.remove()); a.renderPanel(); }); await p.waitForTimeout(400);
      const bars = await p.evaluate(() => {
        const k = [...document.querySelectorAll('[data-kbar^="low:"]')].filter(n => n.offsetWidth).map(n => { const r = n.getBoundingClientRect(); return { n: n.getAttribute('aria-label'), x: r.left + r.width * 2 / 81, y: r.top + r.height / 2, w: r.width * 77 / 81 }; });
        for (const c of document.querySelectorAll('canvas.low12')) if (!k.length && c.offsetWidth) { const r = c.getBoundingClientRect(), z = r.width / +c.dataset.w, zv = r.height / +c.dataset.h; for (const b of JSON.parse(c.dataset.bars || '[]')) k.push({ n: b.label, x: r.left + b.x * z, y: r.top + (b.y + b.h / 2) * zv, w: b.w * z }); } // (1.0 to 2.0.1)
        return k.length ? k : [...document.querySelectorAll('.track[data-key^="b:"]')].filter(n => n.offsetWidth > 20).map(n => { const r = n.getBoundingClientRect(); return { n: n.dataset.key, x: r.left, y: r.top + r.height / 2, w: r.width }; });
      });
      if (!bars.length) { bad++; console.log('FAIL', skin, 'no bars found'); }
      for (const B of bars) {
        if (await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return !e || !(e.closest('.track[data-key^="b:"], .kbars301, [data-kbar]') || e.matches('canvas')); }, [B.x + B.w * 0.85, B.y])) { console.log('--  ', skin, B.n, 'covered by another window, not tried'); continue; }
        const now = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => {
          const m = HOAPI.me().budget, pic = [...document.querySelectorAll('.kbars301 canvas, canvas.low12')].filter(c => c.offsetWidth).map(c => { let h = 0; for (const v of c.getContext('2d').getImageData(0, 0, c.width, c.height).data) h = (h * 31 + v) | 0; return h; }).join() + [...document.querySelectorAll('.track[data-key^="b:"] .fill')].map(f => f.getBoundingClientRect().width).join();
          r([JSON.stringify([m.savings, m.tech, m.col]), pic]); }))));
        await p.mouse.move(B.x + B.w * 0.85, B.y); await p.mouse.down(); const shares = new Set(), pics = new Set();
        for (let i = 0; i < 12; i++) { await p.mouse.move(B.x + B.w * (0.85 - 0.05 * i), B.y); const q = await now(); shares.add(q[0]); pics.add(q[1]); }
        await p.mouse.up(); const ok = shares.size === 12 && pics.size === 12; if (!ok) bad++;
        console.log(ok ? 'ok  ' : 'FAIL', skin, B.n, `12 steps: ${shares.size} shares, ${pics.size} pictures`);
      }
      // (the planet's own gauge or dial, terraforming against mining: a colony with both to do)
      const D = await p.evaluate(() => { const a = HOAPI, G = a.G, me = a.me(), rs = HO.rules(G), s = G.stars.find(s => s.owner < 0); s.owner = me.id; s.pop = 50; s.oInc = 1000; s.queue = []; s.metal = 5000; s.t = 100; if (rs.setBars) rs.setBars(s, 500, 500); a.UI.sel = s.id; a.renderPanel();
        const g = document.querySelector('#panel .gauge'), c = document.querySelector('.planet301 canvas'), n = g || c; if (!n) return null; const r = n.getBoundingClientRect(); return { g: !!g, x: r.left, y: r.top, w: r.width, h: r.height, v: G.rules === '301' ? 'dial' : 'slider' }; });
      if (D) {
        const at = (i) => { const f = i / 11; if (D.g) return [D.x + D.w / 2, D.y + D.h * (0.05 + 0.5 * f)]; const k = D.w / 226; if (D.v === 'dial') { const q = 0.4 + 5 * f; return [D.x + (152 + 24 * Math.sin(q)) * k, D.y + (34 - 24 * Math.cos(q)) * k]; } return [D.x + 103 * k, D.y + (6 + 50 * f) * k]; };
        const now = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const s = HOAPI.G.stars[HOAPI.UI.sel], rs = HO.rules(HOAPI.G), t = document.querySelector('#panel .gauge .gth'), c = document.querySelector('.planet301 canvas'); let h = 0; if (t) h = t.style.top; else { const k = c.width / 226, d = c.getContext('2d').getImageData(98 * k, 0, 108 * k, c.height).data; for (const v of d) h = (h * 31 + v) | 0; } r([JSON.stringify(rs.bars ? rs.bars(s) : s.terra), String(h)]); })));
        await p.mouse.move(...at(0)); await p.mouse.down(); const shares = new Set(), pics = new Set(); for (let i = 0; i < 12; i++) { await p.mouse.move(...at(i)); const q = await now(); shares.add(q[0]); pics.add(q[1]); } if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + skin + '.png' }); await p.mouse.up();
        const ok = shares.size === 12 && pics.size === 12; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', skin, "the planet's " + (D.g ? 'gauge' : D.v), `12 steps: ${shares.size} shares, ${pics.size} pictures`);
      }
      if (errs.length) { bad++; console.log('FAIL', skin, errs[0]); } await p.context().close();
    }
  } finally { await b.close(); process.kill(sv.pid); }
  process.exit(bad ? 1 : 0);
})();
