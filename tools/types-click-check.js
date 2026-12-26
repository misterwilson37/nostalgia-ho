// List Ship Types by the mouse alone, in the looks with the programs' own window: every type in the list is clicked where it is seen, and the window must then show that type;
// the scroll bar's arrows, Scrap This Type, Rename and OK must take the click too. In all five languages. (Jake, 26 Dec 2026: 2.0.1's list took no clicks, a see-through layer lay over it; script clicks didn't notice.)
//   NODE_PATH=$(npm root -g) node tools/types-click-check.js [--skins=mac2,mac2c,mac12,dos] [--langs=en,fr,de,tr,es] [--shots=folder] [--dir=another checkout]      (Firefox: node -r ./tools/other-browser.js ...)
'use strict';
const path = require('path'), { chromium } = require('playwright'), { spawn } = require('child_process');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('=');
const RULES = { mac2: 'mac20', mac2c: 'mac20', mac12: '12', dos: 'dos', win31: 'dos' }, dir = path.resolve(arg('dir', path.join(__dirname, '..')));
(async () => {
  const port = 8900 + process.pid % 90, sv = spawn('python3', ['-m', 'http.server', '' + port, '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700)); const b = await chromium.launch(); let bad = 0;
  try {
    const jobs = arg('skins', 'mac2,mac2c,mac12,dos,win31').split(',').flatMap(s => arg('langs', 'en,fr,de,tr,es').split(',').map(L => [s, L]));
    await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let job; (job = jobs.shift());) await one(job); }));
    async function one([sk, L]) {
      const no = [], p = await (await b.newContext({ viewport: { width: 1100, height: 720 } })).newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => no.push('error ' + e.message)); p.on('dialog', d => d.accept());
      await p.goto(`http://127.0.0.1:${port}/?skin=${sk === 'win31' ? 'dos&os=win31' : sk === 'dos' ? 'dos&os=dos' : sk}`, { timeout: 25000 });
      await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 20000 }); await p.waitForTimeout(500);
      const g = HO.newGame({ name: 'Ann', seed: 5, computers: 1, rules: RULES[sk] }), me = g.players[0]; g.opts.lang = L;
      for (let i = 0; i < 3; i++) { const d = JSON.parse(JSON.stringify(me.designs[0])); d.id = 9000 + i; d.name = 'Extra' + i; me.designs.push(d); }
      await p.evaluate(t => HOAPI.openGameText(t), HO.save(g)); await p.waitForTimeout(2500);
      await p.evaluate(() => HOAPI.openScrapTypes()); await p.waitForTimeout(200);
      const list = p.locator('[role=dialog]:visible').last();
      if (arg('shots', '')) await p.screenshot({ path: `${arg('shots', '')}/types-${sk}-${L}.png` });
      const n = await list.getByRole('option').count(), seen = new Set();
      for (let i = 0; i < n; i++) {
        const o = list.getByRole('option').nth(i), name = await o.evaluate(e => (e.getAttribute('aria-label') || e.textContent).trim());
        await o.scrollIntoViewIfNeeded(); const q = await o.boundingBox(); await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(80);
        const now = await p.evaluate(() => { const e = [...document.querySelectorAll('[role=dialog] [role=option][aria-selected=true]')].pop(); return e && (e.getAttribute('aria-label') || e.textContent).trim(); });
        if (now !== name) no.push(`a click on "${name}" left "${now}"`); else seen.add(name);
      }
      // the remake's own table (1.2's and 2.0.1's looks in German, Spanish and Turkish): it says every type's costs, and a click marks the one it is on
      const rows = await list.locator('tr').count() - 1;
      if (!n && rows > 0) {
        const txt = (await list.innerText()).replace(/(\d)[\s\u00a0\u202f.](?=\d{3})/g, '$1,'), want = await p.evaluate(() => HOAPI.me().designs.map(d => HO.designCost(HOAPI.G, d).money.toLocaleString('en-US')));
        for (const w of want) if (!txt.includes('$' + w)) no.push('no cost $' + w);
        for (let i = 0; i < rows; i++) { await list.locator('tr').nth(i + 1).locator('label').click(); await p.waitForTimeout(80); const m = await p.evaluate(() => HOAPI.me().designs.map(d => +!!d.scrap301).join('')); if (m !== '0'.repeat(i) + '1' + '0'.repeat(rows - i - 1)) no.push(`row ${i + 1} marked ${m}`); else seen.add(i); await list.locator('tr').nth(i + 1).locator('label').click(); await p.waitForTimeout(80); }
      } else if (!n) no.push('no list');
      const box = p.locator('[role=dialog] input[type=checkbox]').last(); if (await box.count()) { await box.click().catch(() => no.push('the check box takes no click')); }
      console.log((no.length ? 'FAIL ' : 'ok   ') + sk + ' ' + L + ': ' + seen.size + ' of ' + (n || rows) + ' types' + (no.length ? '\n     ' + no.slice(0, 5).join('\n     ') : '')); bad += no.length; await p.context().close();
    }
  } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
