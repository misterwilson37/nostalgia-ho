// The Mac 3.0.1 look's windows in a French game (3.0.1F's words and places: PLACES301F in js/skins/mac12/ui.js) and the Mac 4.0.5 look's (WORDS405F and STRS405F there), in a browser:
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
// (Mac 4.0.5's: those it shares with 3.0.1, and its own)
const DONE = JSON.stringify(Object.assign(JSON.parse(ENTRY), { iq: 2, shape: 1, size: 4, density: 1, skill: 3 })), FORM = "{ querySelector: (q) => { const v = { w_shape: 'ring', w_size: 'huge', w_density: 'sparse', w_iq: 'smart', galaxy: 'Ann', name: 'Ann', humans: '1', computers: '4' }[/name=\"(\\w+)/.exec(q)[1]]; return v ? { value: v, selectedOptions: [] } : null; } }";
const W4 = Object.assign({}, W, { 4010: `join405(${FORM}, 'pw')`, 4020: 'autoPlay405()', 4021: 'config405(() => {})', 4080: "hall405('fame')", 4090: "hall405('shame')", 4100: `summary405(${DONE}, false, () => {})`, 4110: `summary405(${DONE}, true, () => {})`, 4130: 'terraform405(home)', 4131: 'terraform405(G().players[A().ME].homeStar)',
  6000: 'build405(G().players[A().ME].homeStar)', 6055: 'graph405()', 6110: '(G().opts.alliances = true, alliances405())', 6130: 'surrender405()', 6150: 'prefs405()', 6160: 'stats405()', 6180: 'master405()', 3380: "really405('Do you really, really, REALLY want to surrender?', () => {})", 6300: `wait405(${FORM})` });
delete W4[3230]; delete W4[4120];
let bad = 0; const say = (ok, ...t) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', ...t); };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async ([skin, lang]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), errs = [], out = [], V4 = skin.startsWith('mac4'), WS = V4 ? W4 : W; p.on('pageerror', e => errs.push(e.message)); let n = 0;
    await p.route('**/skins/mac12/ui.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(ROOT + '/js/skins/mac12/ui.js', 'utf8').replace('const alertById301 = ', 'window.__ev = (s, home) => eval(s); const alertById301 = ') }));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate(([lang, rules]) => { const G = HO.newGame({ rules, computers: 4, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.lang = lang; const q = G.players.find(x => x.human); for (let i = 0; i < 6; i++) { q.auto = true; HO.endTurn(G); } q.auto = false;
      localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.name', 'Ann'); localStorage.setItem('ho5.lang', lang); }, [lang, V4 ? 'mac405' : '301']);
    await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(800);
    for (const id in WS) {
      const r = await p.evaluate(async ([code, lang, V4]) => {
        const a = HOAPI; a.closeModal(); document.querySelectorAll('.scrim, .yp301').forEach(x => x.remove());
        const f = a.G.fleets.find(f => f.owner === a.ME && !f.sat && f.star != null && f.to == null), home = f ? f.star : a.UI.sel; a.UI.sel = home; if (f) a.UI.selFleet = f.id;
        try { window.__ev(code, home); } catch (e) { return ['threw: ' + e.message]; }
        await new Promise(r => setTimeout(r, 120));
        const w = [...document.querySelectorAll('.dl20, .origdlg')].filter(x => x.offsetWidth).pop(); if (!w) return ['no window'];
        const flat = (t) => String(t).replace(/[’']/g, '’').replace(/\s+/g, ' ').trim(), bad = [], E = HOLANG.mac301En.DITL, F = HOLANG.mac301Fr.DITL, ES = new Set(), FS = new Set();
        for (const id in E) if (F[id]) E[id].forEach((it, i) => { const g = F[id][i]; if (!g || !['text', 'button', 'check', 'radio'].includes(it[0]) || !/[A-Za-z]{2}/.test(it[1]) || /\^\d/.test(it[1])) return; ES.add(flat(it[1])); FS.add(flat(g[1])); });
        // (4.0.5's own words: all but the few that are the same in French)
        if (V4) { const same = new Set(['OK', 'Mini', 'Alliances', 'Points', 'Population:', 'Config…']); for (const id in HOLANG.mac405En.DITL) for (const it of HOLANG.mac405En.DITL[id]) if (['text', 'button', 'check', 'radio'].includes(it[0]) && /[A-Za-z]{2}/.test(it[1] || '') && !/\^\d/.test(it[1]) && !same.has(flat(it[1])) && (!FS.has(flat(it[1])) || it[1] === 'Name')) { ES.add(flat(it[1])); }
          for (const t of ['Net Income', 'Ship Money', 'Ship Power', 'Humongous', 'No One']) ES.add(t); }
        const wrong = lang === 'fr' ? new Set([...ES].filter(t => !FS.has(t))) : new Set([...FS].filter(t => !ES.has(t)));
        for (const n of w.querySelectorAll('.dt20, p, button, label, .cmptitle, .n20, span')) {
          const t = flat(n.textContent); if (wrong.has(t) && !bad.some(x => x.endsWith(t))) bad.push((lang === 'fr' ? 'English: ' : 'French: ') + t);
          if (n.matches('.dt20, p') && getComputedStyle(n).overflow !== 'visible' && (n.scrollHeight > n.clientHeight + 3 || n.scrollWidth > n.clientWidth + 1)) bad.push('cut off: ' + t);
          if (n.matches('button.ok20')) { const s = n.querySelector('span'); if (s && s.getBoundingClientRect().width > n.getBoundingClientRect().width) bad.push('wider than its button: ' + t); }
        }
        return bad;
      }, [WS[id], lang, V4]);
      n++; if (r.length) out.push(id + ' ' + r.join('; ')); if (O) await p.screenshot({ path: `${O}/fr-${skin}-${lang}-${id}.png` });
    }
    say(!out.length && !errs.length, skin, lang, n + ' windows', out.concat(errs).join(' / ')); await p.close();
  };
  const newGame = async (skin) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 960 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.newGameDialog()); await p.waitForTimeout(400);
    const dump = () => p.evaluate(() => [...document.querySelectorAll('.cg20 .dl20 > *')].map(n => n.style.cssText + '|' + n.textContent).join('\n'));
    const set = async (l) => { await p.evaluate((l) => { const s = document.querySelector('select[name=lang]'); s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); }, l); await p.waitForTimeout(200); };
    const e0 = await dump(); await set('fr'); const f0 = await dump(); if (O) await p.screenshot({ path: `${O}/fr-newgame-${skin}.png` }); await set('en'); const e1 = await dump(); await set('fr'); const f1 = await dump();
    say(/Création d'une nouvelle Galaxie/.test(f0) && /Monstre/.test(f0) && !/Galaxy|Humongous|Luck|Rating/.test(f0), skin, 'New Game in French'); say(e0 === e1 && f0 === f1 && !errs.length, skin, 'New Game back to English and to French again', errs.join(' / ')); await p.close();
  };
  await Promise.all([one(['mac3c', 'fr']), one(['mac3', 'fr']), one(['mac3c', 'en']), newGame('mac3c')]);
  await Promise.all([one(['mac4c', 'fr']), one(['mac4', 'fr']), one(['mac4c', 'en']), newGame('mac4c')]);
  await b.close(); sv.kill(); console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
})();
