// The Mac 3.0.1 look's windows in a French game (3.0.1F's words and places: PLACES301F in js/skins/mac12/ui.js), in a browser:
//   node tools/french-windows-check.js [folder for screenshots]
// Each window is opened and must have no word the French program has another word for (HOLANG.mac301En's DITLs beside mac301Fr's), no text cut off in its place, and no button narrower than its word
// but the ones 3.0.1F's own are; opened in an English game it must have no French. New Game goes to French and back with its Language menu.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), O = process.argv[2], PORT = 8786, ROOT = path.join(__dirname, '..');
const ARM = (n, i) => `armAsk405(HO.rules(G()).armageddonAsk[${n}][${i}], () => {}, HO.rules(G()).armageddonButtons[${n}][${i}])`;
const ENTRY = JSON.stringify({ name: 'Ann', time: 4e9, difficulty: 99, year: 2150, humans: 1, computers: 4, allies: 0, iq: 'smart', shape: 'circle', density: 'dense', size: 'small', skill: 'beginner', replays: 0, armageddons: 0 });
const W = { 3230: 'playAlone301(G(), () => {})', 4000: "identifyMac({ name: 'Ann', nameMax: 15, pwMax: 15, ok() {}, cancel() {} }, 50)", 4020: 'autoPlay301()', 4021: 'config301(() => {})', 4050: 'A().openNameStar(home)', 4070: 'dip405()', 4080: "hall301('fame')", 4090: "hall301('shame')",
  4100: `details301(${ENTRY}, false, () => {})`, 4110: `details301(${ENTRY}, true, () => {})`, 4120: 'yearsPerTurn301(null, () => {})', 6000: 'build301(home)', 6030: 'fleets301()', 6040: 'stars405()', 6050: 'A().openCompare()', 6055: 'graph301()', 6060: 'organize301(home)',
  6070: 'chat301()', 6100: 'A().openSkills()', 6110: 'alliances301()', 6120: 'give301()', 6130: 'surrender301()', 6150: 'prefs301()' };
for (let i = 0; i < 5; i++) W[3240 + i] = ARM(0, i);
for (let i = 0; i < 6; i++) W[3250 + i] = ARM(1, i);
let bad = 0; const say = (ok, ...t) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', ...t); };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async ([skin, lang]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), errs = [], out = []; p.on('pageerror', e => errs.push(e.message)); let n = 0;
    await p.route('**/skins/mac12/ui.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(ROOT + '/js/skins/mac12/ui.js', 'utf8').replace('const alertById301 = ', 'window.__ev = (s, home) => eval(s); const alertById301 = ') }));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate((lang) => { const G = HO.newGame({ rules: '301', computers: 4, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.lang = lang; const q = G.players.find(x => x.human); for (let i = 0; i < 6; i++) { q.auto = true; HO.endTurn(G); } q.auto = false;
      localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.name', 'Ann'); localStorage.setItem('ho5.lang', lang); }, lang);
    await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(800);
    for (const id in W) {
      const r = await p.evaluate(async ([code, lang]) => {
        const a = HOAPI; a.closeModal(); document.querySelectorAll('.scrim, .yp301').forEach(x => x.remove());
        const f = a.G.fleets.find(f => f.owner === a.ME && !f.sat && f.star != null && f.to == null), home = f ? f.star : a.UI.sel; a.UI.sel = home; if (f) a.UI.selFleet = f.id;
        try { window.__ev(code, home); } catch (e) { return ['threw: ' + e.message]; }
        await new Promise(r => setTimeout(r, 120));
        const w = [...document.querySelectorAll('.dl20, .origdlg')].filter(x => x.offsetWidth).pop(); if (!w) return ['no window'];
        const flat = (t) => String(t).replace(/[’']/g, '’').replace(/\s+/g, ' ').trim(), bad = [], E = HOLANG.mac301En.DITL, F = HOLANG.mac301Fr.DITL, ES = new Set(), FS = new Set();
        for (const id in E) if (F[id]) E[id].forEach((it, i) => { const g = F[id][i]; if (!g || !['text', 'button', 'check', 'radio'].includes(it[0]) || !/[A-Za-z]{2}/.test(it[1]) || /\^\d/.test(it[1])) return; ES.add(flat(it[1])); FS.add(flat(g[1])); });
        const wrong = lang === 'fr' ? new Set([...ES].filter(t => !FS.has(t))) : new Set([...FS].filter(t => !ES.has(t)));
        for (const n of w.querySelectorAll('.dt20, p, button, label, .cmptitle, .n20, span')) {
          const t = flat(n.textContent); if (wrong.has(t) && !bad.some(x => x.endsWith(t))) bad.push((lang === 'fr' ? 'English: ' : 'French: ') + t);
          if (n.matches('.dt20, p') && getComputedStyle(n).overflow !== 'visible' && (n.scrollHeight > n.clientHeight + 3 || n.scrollWidth > n.clientWidth + 1)) bad.push('cut off: ' + t);
          if (n.matches('button.ok20')) { const s = n.querySelector('span'); if (s && s.getBoundingClientRect().width > n.getBoundingClientRect().width) bad.push('wider than its button: ' + t); }
        }
        return bad;
      }, [W[id], lang]);
      n++; if (r.length) out.push(id + ' ' + r.join('; ')); if (O) await p.screenshot({ path: `${O}/fr-${skin}-${lang}-${id}.png` });
    }
    say(!out.length && !errs.length, skin, lang, n + ' windows', out.concat(errs).join(' / ')); await p.close();
  };
  const newGame = async () => {
    const p = await b.newPage({ viewport: { width: 1280, height: 960 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=mac3c`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.newGameDialog()); await p.waitForTimeout(400);
    const dump = () => p.evaluate(() => [...document.querySelectorAll('.cg20 .dl20 > *')].map(n => n.style.cssText + '|' + n.textContent).join('\n'));
    const set = async (l) => { await p.evaluate((l) => { const s = document.querySelector('select[name=lang]'); s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); }, l); await p.waitForTimeout(200); };
    const e0 = await dump(); await set('fr'); const f0 = await dump(); if (O) await p.screenshot({ path: `${O}/fr-newgame.png` }); await set('en'); const e1 = await dump(); await set('fr'); const f1 = await dump();
    say(/Création d'une nouvelle Galaxie/.test(f0) && /Monstre/.test(f0) && !/Galaxy|Humongous/.test(f0), 'New Game in French'); say(e0 === e1 && f0 === f1 && !errs.length, 'New Game back to English and to French again', errs.join(' / ')); await p.close();
  };
  await Promise.all([one(['mac3c', 'fr']), one(['mac3', 'fr']), one(['mac3c', 'en']), newGame()]);
  await b.close(); sv.kill(); console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
})();
