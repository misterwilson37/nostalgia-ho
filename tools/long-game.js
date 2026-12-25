#!/usr/bin/env node
// A long game through the page (the private repo's CROSSOVER 24, 25 Dec 2026): speed, memory, the browser's store and the lists after hundreds of turns.
//
//   node tools/long-game.js mac5 original [--turns=250] [--every=50] [--os=win31]      (needs Playwright's Chromium; Firefox: node -r ./tools/other-browser.js tools/long-game.js ..., see that file)
//
// The biggest game the rules allow is made and opened with Continue; the person's side is planned by the computer (so its colonies, fleets and designs grow), and every turn is ended with the page's own End
// Turn and every report read with a click. Printed: the turn's time from the click to the reports, all the reports' time, the heap (Chromium), the page's elements, what the store holds. At the end each long
// list is opened and timed, and the page is loaded again and the game continued. Fails on a page error, a turn that isn't played, a refused save or a game that comes back different.
'use strict';
const path = require('path'), fs = require('fs'), { spawn } = require('child_process'), JS = path.join(__dirname, '..', 'js'), PORT = +(process.env.PORT || 8890 + (process.pid % 90));
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); for (const f of fs.readdirSync(JS)) if (/^(rules|ai)-.*\.js$/.test(f)) require(path.join(JS, f));
const [skin, rules] = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? +a.split('=')[1] : d; }, TURNS = opt('turns', 250), EVERY = opt('every', 50), OS = (process.argv.find(x => x.startsWith('--os=')) || '').slice(5);
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(process.env.OTHER ? {} : { args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] }), bad = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 1200, height: 860 } })).newPage(); p.on('pageerror', e => bad.push('page error: ' + e.message));
    const G = HO.newGame({ rules, computers: 19, humans: [{ name: 'Ann' }], seed: opt('seed', 7), size: 'huge' }); G.opts.modern = false;
    const url = `http://127.0.0.1:${PORT}/?skin=${skin}`, start = async () => { await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(1500); };
    await p.goto(url); await p.waitForFunction(() => window.HOAPI); await p.evaluate(([s, k, os]) => { localStorage.setItem('ho5.save', s); if (os) localStorage.setItem(k, os); localStorage.setItem('ho5.name', 'Ann'); }, [HO.save(G), 'ho5.os.' + skin, OS]); await p.reload(); await start();
    console.log(`${skin} (${rules}): ${G.players.length} players, ${G.stars.length} stars\nturn year  turn ms: median  longest   reports: a turn, ms each   heap MB  elements  fleets  mine  battles  game, chars  store, chars  players in`);
    let done = 0, over = false;
    while (done < TURNS && !over) {
      const r = await p.evaluate(async (n) => {
        const A = HOAPI, wait = (ms) => new Promise(r => setTimeout(r, ms)), T = [], R = { n: 0, ms: 0 }, clear = async () => { for (let k = 0; k < 12 && document.querySelector('.scrim, .ios-gscrim'); k++) { A.closeModal(); document.querySelectorAll('.ios-gscrim').forEach(x => x.remove()); await wait(10); } };
        A.Prefs.review = false; let stuck = null;
        for (let i = 0; i < n && !A.G.over; i++) {
          await clear(); let t = performance.now(), k = 0, idle = 0;
          while (A.UI.msgIdx < A.UI.inbox.length && k++ < 2000) { const was = A.UI.msgIdx, c = document.querySelector('#msg .card'); if (c) c.click(); if (A.UI.msgIdx === was) { k--; if (++idle > 400) { stuck = 'a report that doesn’t go: ' + (c ? c.textContent.slice(0, 80) : 'no card'); break; } const w = performance.now(); await wait(20); t += performance.now() - w; continue; } idle = 0; // (the Palm takes no tap while it is busy)
          if (document.querySelector('.scrim, .ios-gscrim')) await clear(); }
          if (stuck) break; R.n += k; R.ms += performance.now() - t; await wait(5); await clear();
          const y = A.G.year; A.G.players[A.ME].auto = true; t = performance.now(); const e = document.querySelector('#msg .clock') || document.querySelector('#msg button'); if (e) e.click(); else A.doEndTurn();
          for (let w = 0; w < 1200 && A.G.year === y; w++) { await wait(5); if (w < 600) { const q = [...document.querySelectorAll('.scrim button')].find(x => x.textContent.trim() === 'Continue'); if (q) q.click(); } /* (3.0.1's "do you want to play alone") */ if (w === 600 && A.G.year === y) { await clear(); A.doEndTurn(); } } await new Promise(q => requestAnimationFrame(q)); T.push(performance.now() - t); A.G.players[A.ME].auto = false;
          if (A.G.year === y) { stuck = y + ': ' + document.querySelector('#msg').textContent.slice(0, 100) + ' | ' + [...document.querySelectorAll('.win, .ios-gdlg')].map(x => x.textContent.slice(0, 100)).join(' | '); break; }
        }
        T.sort((a, b) => a - b); if (window.gc) window.gc(); let store = 0; for (let i = 0; i < localStorage.length; i++) store += localStorage.key(i).length + localStorage.getItem(localStorage.key(i)).length; const G = A.G;
        return { stuck, n: T.length, over: !!G.over, line: [G.year, Math.round(T[T.length >> 1]), Math.round(T[T.length - 1]), (R.n / Math.max(1, T.length)).toFixed(1), (R.ms / Math.max(1, R.n)).toFixed(1), performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : '-', document.querySelectorAll('*').length, G.fleets.length, G.fleets.filter(f => f.owner === A.ME).length, (G.battles || []).length, HO.save(G).length, store, G.players.filter(q => !q.out && !q.dead).length].join('  '), note: !!document.querySelector('.toast.notkept'), toasts: [...document.querySelectorAll('.toast')].map(x => x.textContent.slice(0, 90)) };
      }, Math.min(EVERY, TURNS - done));
      done += r.n; over = r.over; console.log(String(done).padStart(4) + '  ' + r.line + (r.toasts.length ? '   ' + JSON.stringify(r.toasts) : '')); if (r.note) bad.push('the browser refused the save'); if (r.stuck) { bad.push('stuck at ' + r.stuck); break; }
    }
    const lists = await p.evaluate(async () => { const A = HOAPI, out = []; for (const f of ['openFleetList', 'openStarList', 'openReports', 'openPlayers', 'openCompare', 'openBattleList', 'openScrapTypes', 'openSavedGames']) { const t = performance.now(); try { A[f](); await new Promise(q => requestAnimationFrame(() => setTimeout(q, 0))); out.push(f.slice(4) + ' ' + Math.round(performance.now() - t) + ' ms, ' + document.querySelectorAll('.scrim *, .hoscreen *, .ios-gscrim *').length); } catch (e) { out.push(f + ' threw ' + e.message); } A.closeModal(); if (A.closeScreen) A.closeScreen(); document.querySelectorAll('.ios-gscrim').forEach(x => x.remove()); await new Promise(q => setTimeout(q, 30)); } const t = performance.now(); for (let i = 0; i < 10; i++) A.draw(); out.push('the map drawn ' + ((performance.now() - t) / 10).toFixed(1) + ' ms'); return out; });
    for (const l of lists) if (/threw/.test(l)) bad.push(l); console.log('the lists (elements in each): ' + lists.join('; '));
    const was = await p.evaluate(() => { HOAPI.save(true); return HO.save(HOAPI.G); }); await p.reload(); const t0 = Date.now(); await start(); const now = await p.evaluate(() => HOAPI.G ? [HOAPI.G.year, HOAPI.G.fleets.length, HOAPI.G.players.map(q => q.cash)] : null), W = HO.load(was);
    console.log('loaded again and continued in ' + (Date.now() - t0) + ' ms'); if (JSON.stringify(now) !== JSON.stringify([W.year, W.fleets.length, W.players.map(q => q.cash)])) bad.push('the game came back different: ' + JSON.stringify(now).slice(0, 120));
  } catch (e) { bad.push(e.message.split('\n')[0]); } finally { await b.close(); sv.kill(); }
  console.log(bad.length ? 'FAIL ' + skin + '\n  ' + bad.join('\n  ') : 'ok   ' + skin); process.exit(bad.length ? 1 : 0);
})();
