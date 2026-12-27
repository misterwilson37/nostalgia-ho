// Whose windows does a look show, and in which words? (Jake, 26 Dec 2026: "Where else are there remake windows? It should all be original all the time.")
//   NODE_PATH=$(npm root -g) node tools/windows-survey.js [--skins=mac12,mac2c,...] [--langs=en,de,tr,es,fr] [--shots=folder]      (mac2c:dos: a look with another version's rules)
// For each look and language every window of a game is opened. "own": the look drew it itself (its theme's window(), js/skins/classic/ui.js skinWindow); "remake": the page's general window, in the look's colours.
// And the words left in English: a text the look shows just the same in English and in the other language, with a word of English in it (js/ui-text.js's English column), names left out; the words drawn on
// a canvas too (its data-t). A list to read, not a verdict: a window the original never had can only be the remake's.
'use strict';
const path = require('path'), { chromium } = require('playwright'), { spawn } = require('child_process');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('=');
// look: [the page's skin, its rules, the OS look]
const LOOKS = { mac10: ['mac10', '10'], mac12: ['mac12', '12'], mac2: ['mac2', 'mac20'], mac2c: ['mac2c', 'mac20'], dos: ['dos', 'dos', 'dos'], win31: ['dos', 'dos', 'win31'], amiga: ['amiga', 'amiga'], mac3: ['mac3', '301'], mac3c: ['mac3c', '301'], mac4: ['mac4', 'mac405'], mac4c: ['mac4c', 'mac405'], w95: ['w95', '405'], mac5: ['mac5', 'original'], classic: ['classic', 'original'], cozy: ['cozy', 'claude'], gemini: ['gemini', 'gemini'], palm: ['palm', 'palm'], ios: ['ios', 'ios'], android: ['android', 'android'] };
const WIN = { main: '', colony: 'a.UI.sel=a.me().homeStar;a.renderPanel()', build: 'a.openBuild(a.me().homeStar)', types: 'a.openScrapTypes()', fleets: 'a.openFleetList()', stars: 'a.openStarList()', players: 'a.openPlayers()', compare: 'HO.rules(a.G).compare&&a.openCompare()', skills: 'HO.rules(a.G).compare&&a.openSkills()',
  prefs: 'a.openPrefs()', give: 'a.openGive()', chat: 'a.openChat()', autoplay: 'a.openAutoPlay()', surrender: 'a.openSurrender()', dip: 'a.openDip&&a.openDip()', battles: 'a.openBattles&&a.openBattles()', reports: 'a.openReports&&a.openReports()', about: 'a.openAbout()', hall: 'a.hasHall(a.G)&&a.openHall("fame")',
  ranks: 'HO.rules(a.G).masterPoints&&!HO.rules(a.G).gameCenter&&a.openRanks()' };
(async () => {
  const port = 8700 + process.pid % 90, sv = spawn('python3', ['-m', 'http.server', '' + port, '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700)); const b = await chromium.launch(), out = {};
  const looks = arg('skins', 'mac12,mac2,mac2c,dos,win31').split(','), langs = arg('langs', 'en,fr,de,tr,es').split(','); if (!langs.includes('en')) langs.unshift('en');
  async function one(k, L) {
    const [k0, r1] = k.split(':'), [skin, r0, os] = LOOKS[k0], rules = r1 || r0, p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(), R = out[k + ' ' + L] = {}; p.setDefaultTimeout(8000); p.on('dialog', d => d.dismiss());
    try {
      await p.goto(`http://127.0.0.1:${port}/?skin=${skin}${os ? '&os=' + os : ''}`, { timeout: 25000 }); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 20000 });
      const g = HO.newGame({ name: 'Ann', seed: 7, computers: 3, rules }), q = g.players[0]; for (let i = 0; i < 8; i++) { q.auto = true; HO.endTurn(g); } q.auto = false; g.opts.lang = L; if (L === HO.ownLanguage(HO.ownRules(g))) delete g.opts.lang; /* (as the page keeps it: 1.2's own is French) */
      await p.evaluate(t => HOAPI.openGameText(t), HO.save(g)); await p.waitForTimeout(2500);
      await p.evaluate(() => { const T = window.HOTHEME, w = T && T.window; if (w) Object.defineProperty(T, 'window', { configurable: true, value: function (...x) { const r = w.apply(this, x); if (r) window.__own = x[0]; return r; } }); });
      for (const id in WIN) {
        const r = await p.evaluate(async (code) => {
          const a = HOAPI; try { a.closeModal(); } catch (e) {} document.querySelectorAll('.scrim, .dd-over').forEach(x => x.remove()); await new Promise(r => setTimeout(r, 60)); window.__own = null;
          let err = null; try { new Function('a', 'HO', code)(a, HO); } catch (e) { err = e.message; } await new Promise(r => setTimeout(r, 200));
          const D = [...document.querySelectorAll('[role=dialog], .win, .scrim, .origdlg, dialog')].filter(e => e.offsetWidth), root = D[0] || null, T = new Set(), see = (n) => n.offsetWidth && getComputedStyle(n).visibility !== 'hidden';
          for (const at of root ? D : code && !/renderPanel/.test(code) ? [] : [document.body]) {
            const w = document.createTreeWalker(at, 4); for (let n; (n = w.nextNode());) { const t = n.data.trim(); if (t && n.parentElement && see(n.parentElement) && !n.parentElement.closest('script,style,option,#msg,.rep12,.reports')) T.add(t); }
            for (const c of at.querySelectorAll('canvas')) if (c.dataset.t && see(c)) c.dataset.t.split('\n').forEach(t => T.add(t.trim()));
          }
          // (a control that something see-through lies over takes no click: 2.0.1's List Ship Types, 26 Dec 2026)
          const dead = []; for (const at of D) for (const n of at.querySelectorAll('button,input,select,[role=option],[role=checkbox],[role=radio],[role=button]')) { const r = n.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (n.disabled || r.width < 3 || !see(n) || getComputedStyle(n).pointerEvents === 'none') continue;
            let box = n.parentElement, clipped = x < 0 || y < 0 || x > innerWidth || y > innerHeight; for (; box && !clipped; box = box.parentElement) if (getComputedStyle(box).overflowY !== 'visible') { const q = box.getBoundingClientRect(); clipped = x < q.left || x > q.right || y < q.top || y > q.bottom; } if (clipped) continue;
            const h = document.elementFromPoint(x, y); if (h && at.contains(h) && !at.querySelector('[role=dialog],.win') && h !== n && !n.contains(h) && !h.contains(n) && !(n.id && h.closest('label')) && !(h.closest('label') && h.closest('label').contains(n))) dead.push((n.getAttribute('aria-label') || n.textContent || n.name || n.tagName).trim().slice(0, 30) + ' under ' + h.tagName + '.' + String(h.className).slice(0, 20)); }
          const N = new Set(); for (const s of a.G.stars) N.add(s.name); for (const x of a.G.players) { N.add(x.name); x.designs.forEach(d => N.add(d.name)); }
          return { err, own: window.__own, any: !!root, title: root && (root.getAttribute('aria-label') || (root.querySelector('h2, .title') || {}).textContent) || '', dead, t: [...T].filter(t => !N.has(t)) };
        }, WIN[id]).catch(e => ({ err: e.message, t: [] }));
        R[id] = r; if (arg('shots', '')) await p.screenshot({ path: `${arg('shots', '')}/${k.replace(':', '-')}-${L}-${id}.png` });
      }
    } catch (e) { console.log('FAIL', k, L, e.message.split('\n')[0]); }
    await p.context().close();
  }
  try { const jobs = looks.flatMap(k => langs.map(L => [k, L])); await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let j; (j = jobs.shift());) await one(...j); })); } finally { await b.close(); sv.kill(); }
  // the same in every language: not a leftover
  const SAME = /^(OK|Mini|Terra|Spaceward Ho!.*|Ho! .*|Ann|Total|[^a-z]*|[A-Z]\w+ \d.*|\d+%.*|Tech|Log|Linear|Boris|Metal:?|Mini:|Mine|Fuel: .*|https:.*|Normal|Options|Radical|Info|Temp\.?:?|Pop:|Auto Play:?|Satellite|Name:?|Population:?|Points|Planet|Alliances)$/;
  for (const k of looks) for (const L of langs) {
    const R = out[k + ' ' + L] || {}, E = out[k + ' en'] || {}, ow = [], rm = [], no = [], left = [];
    for (const id in R) { const r = R[id]; if (r.err) no.push(id + ' (' + r.err.slice(0, 60) + ')'); else if (id === 'main' || id === 'colony') { /* the panes */ } else (r.own ? ow : r.any ? rm : no).push(id);
      if (L !== 'en' && E[id]) for (const t of r.t) if (E[id].t.includes(t) && /[a-z]{2}/.test(t) && !SAME.test(t) && !left.some(x => x.t === t)) left.push({ t, id }); }
    const dd = Object.keys(R).flatMap(id => (R[id].dead || []).map(x => `[${id}] ${x}`)); if (dd.length) console.log(`${k} ${L}: ${dd.length} control(s) that take no click: ${dd.slice(0, 6).join(' | ')}`);
    console.log(`${k} ${L}: own ${ow.join(' ')}\n   remake ${rm.join(' ') || '-'}${no.length ? '\n   nothing opened ' + no.join(' ') : ''}${left.length ? '\n   as in English: ' + left.map(x => `[${x.id}] ${x.t.slice(0, 90)}`).join(' | ') : ''}`);
  }
})();
