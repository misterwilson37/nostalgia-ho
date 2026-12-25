// The one-button alerts of 3.0.1's and 4.0.5's looks (StandardAlert, You Won, You Lost), in a browser:
//   node tools/alert-box-check.js [folder for screenshots]
// Every line the programs have for StandardAlert (STR# 4001, 6180), and the alerts the page shows by 1.2's to 4.0.5's rules, is drawn in the program's own box with no word cut off, and none in the
// page's plain window; a French game has 3.0.1F's words and places, a German, Turkish or Spanish one every line in its language; You Won and You Lost have their picture, in black and white too.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8784; let bad = 0;
const all = [['mac3', '301', 'fr'], ['mac3c', '301', 'fr'], ['mac3c', '301', 'de'], ['mac4c', 'mac405', 'fr'], ['mac4c', 'mac405', 'es'], ['mac4c', 'mac405', 'tr'], ['mac3c', '12', 'en'], ['mac3c', '12', 'fr'], ['mac3', '301', 'en'], ['mac4', 'mac405', 'en'], ['mac2', 'mac20', 'en'], ['mac2c', 'mac20', 'en']];
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async ([skin, rules, lang]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = []; p.on('pageerror', e => said.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate(([rules, lang]) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.lang = lang; localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.name', 'Ann'); localStorage.setItem('ho5.lang', lang); }, [rules, lang]);
    await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(800);
    if (!skin.startsWith('mac2')) said.push(...await p.evaluate(([rules, lang]) => {
      const L = HOLANG, T = [], out = [], add = (t) => { if (Array.isArray(t)) t = t.join('\n'); if (typeof t === 'string' && t) T.push(t); };
      if (rules === '12') { const W = HO.rulesById('12').alertWords; for (const k in W) add(W[k][lang] || W[k].en); }
      else { L.mac301En['4001'].forEach(add); if (lang === 'fr') L.mac301Fr['4001'].forEach(add); L.mac405En['6180'].forEach(add); for (const id of ['301', '405', 'mac405']) { const R = HO.rulesById(id); add(R.battleGone); if (R.turnEnded) add(R.turnEnded.text); } }
      for (const t of T) {
        const a = HOAPI.alertOver([t]), d = a.querySelector('.dt20');
        if (!d) out.push('plain window: ' + t.slice(0, 40)); else if (d.scrollHeight > d.clientHeight + 1) out.push('cut off: ' + t.slice(0, 40)); else if (lang === 'fr' && d.clientHeight < 115) out.push('not in 3.0.1F’s place: ' + t.slice(0, 40)); a.remove();
      }
      if (lang === 'fr' && rules !== '12') { const a = HOAPI.alertOver([L.mac301En['4001'][13]]); if (!a.innerText.replace(/\s+/g, ' ').startsWith(L.mac301Fr['4001'][13].slice(0, 40))) out.push('not 3.0.1F’s words'); a.remove(); }
      // (and in German, Turkish and Spanish every line of 3.0.1's list, and of its ALRTs of its own, has its words)
      // (but those the remake never shows: files, disks and networks a page has none of, and the taken star name, which the rules say: rs.nameAStar)
      const NEVER = /^(Sorry, but this galaxy is already full|Sorry, but Spaceward Ho! 3|All currently registered|Sorry, your turn can’t be saved|Sorry, but the (game )?file wa[sy] busy|Auto play has been turned off|Please unlock|Please enter both your name|The game has been updated to the next|Sorry, there’s already a star|Sorry, but you have no specific|Sorry, but this game was created with|Whoa! The game)/;
      if (!['en', 'fr'].includes(lang) && rules !== '12') for (const t of L.mac301En['4001'].concat([3020, 3030, 3060, 3280, 3330, 3410, 3420].flatMap(id => L.mac301En.DITL[id].filter(x => x[0] === 'text').map(x => x[1])))) {
        if (typeof t !== 'string' || !/[a-z]{3}/.test(t) || /%/.test(t)) continue; const f = t.replace(/\s+/g, ' ').trim(); if (NEVER.test(f)) continue; if (HOUI.tr(t) === t && HOUI.tr(f) === f) out.push('not translated: ' + f.slice(0, 50));
      }
      return out;
    }, [rules, lang]));
    if (lang === 'en' && rules !== '12' || lang === 'fr') for (const w of ['openYouWon', 'openYouLost']) {
      const r = await p.evaluate((w) => { document.querySelectorAll('.scrim').forEach(x => x.remove()); HOAPI[w](); const i = document.querySelector('.scrim .win img'); return i ? i.decode().then(() => i.naturalWidth, () => 0) : 0; }, w);
      if (!r) said.push(w + ': no picture'); if (O) await p.screenshot({ path: `${O}/alert-${skin}-${rules}-${lang}-${w}.png` });
    }
    bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, lang, said.slice(0, 6).join(' / ')); await p.close();
  };
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < all.length; i += 4) await one(all[i]).catch(e => { bad++; console.log('FAIL', all[i].join(' '), e.message.split('\n')[0]); }); }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
