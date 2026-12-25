#!/usr/bin/env node
// What 5.0.5, iOS and Android play for their reports and at a turn's end, against the programs' own tables (Crossover 22, 25 Dec 2026; the others: tools/sounds-check.js, tools/sounds-check-34.js). The Palm program has the handheld's beeps alone.
//
//   node tools/sounds-check-5.js [mac5 ios android]      (needs Playwright's Chromium; NODE_PATH=$(npm root -g))
//
// Every report of the program's list is made, turned to in the bubble and picked from the list, and what the page really plays (the sound's file) must be the table's. Then: the report the bubble opens with,
// the last one put away, a turn ended alone, by two people and under Auto Play, Auto Play stopping itself, and what "only the most important" passes over.
// The table, written out here apart from the page's (js/data.js reportLook): 5.0.5's FUN_1009cff0, jump table at 0x248b8 of the unpacked data; iOS's 0x100038438 is the same but for the names.
'use strict';
const path = require('path'), fs = require('fs'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 8790 + (process.pid % 100)), JS = path.join(__dirname, '..', 'js');
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js')); for (const f of fs.readdirSync(JS)) if (/^(rules|ai)-.*\.js$/.test(f)) require(path.join(JS, f));
const TABLE = { none: '40c 40d 40e 47f', 2000: '3eb 3ec 3ed 3ee 3ef 3f0 406 43d 450 451 45c 45d 45e 45f 460 461 462 463 464 465 469 472', 2001: '3f3 433 434 444 44a 452 453 46f', 3002: '3f5', 3003: '431 438 43c', 5001: '419 429 47e', 5002: '417 427', 5003: '418 428', 7013: '402 403',
  7014: '471 482 485 486', 7015: '44c 44d 44e 44f 47b 47c 47d', 7016: '41d 42d', 7017: '443 449', 7018: '40b', 7019: '473', 7020: '3fd 43e 440 442 446 448 468 46a 46b 46c 474', 7021: '435 436', 8000: '46d 470', explore: '409 40a', elim: '432' };
const want = (c) => { for (const k in TABLE) if (TABLE[k].split(' ').includes(c.toString(16))) return k === 'none' ? null : /^\d/.test(k) ? +k : k; return 7001; };
const SKIPS = '3f7 3f8 3fe 3ff 400 401 402 404 405 406 407 408 437 43a 473 480 481 484'.split(' ').map(x => parseInt(x, 16)); // (FUN_1009bbc4; iOS 0x10001d2dc)
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(), only = process.argv.slice(2).filter(a => !a.startsWith('--')); let bad = 0;
  const open = async (skin, rules, people, out) => {
    const p = await (await b.newContext({ viewport: { width: 1200, height: 860 } })).newPage(); p.on('pageerror', e => out.push('page error: ' + e.message));
    await p.addInitScript(() => { window.__pl = []; HTMLMediaElement.prototype.play = function () { const m = /(\w+)\.\w+(\?|$)/.exec(this.src || ''); window.__pl.push(m && /^\d+$/.test(m[1]) ? +m[1] : this.src); return Promise.resolve(); }; });
    const G = HO.newGame({ rules, computers: 2, humans: ['Ann', 'Bob'].slice(0, people).map(name => ({ name })), seed: 7, size: 'small' }); G.opts.modern = false;
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, HO.save(G)); await p.reload();
    await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(1200); return p;
  };
  const one = async (skin) => {
    const rules = skin === 'mac5' ? 'original' : skin, mac = skin === 'mac5', out = [], p = await open(skin, rules, 1, out);
    const words = HO.DATA.reports.map((t, i) => [i + 1000, String(t).replace(/%(\.\*|\d*\.?\d*)?s/g, 'Fez').replace(/%\d*d/g, '12').replace(/%%/g, '%')]).filter(x => x[1].trim());
    const got = await p.evaluate(async ({ words }) => {
      const A = HOAPI, G = A.G, me = G.players[A.ME], wait = (ms) => new Promise(r => setTimeout(r, ms)), R = { rep: {}, no: {}, list: {}, explore: {} }, shut = async () => { for (let k = 0; k < 9 && document.querySelector('.scrim, .ios-gscrim'); k++) { A.closeModal(); document.querySelectorAll('.ios-gscrim').forEach(x => x.remove()); await wait(20); } };
      const mk = (text, x) => Object.assign({ text, icon: 'm9000', _reviewed: true, _radical: true, lostSeen: true }, x), hold = mk('Year 2010:');
      const turn = async (m) => { await shut(); A.UI.inbox = [hold, m]; A.UI.msgIdx = 0; A.renderMsg(); window.__pl.length = 0; document.querySelector('#msg .card').click(); return window.__pl.slice(); };
      A.closeModal(); G.conqueredSeen = true;
      for (const [c, text] of words) { const m = mk(text); R.no[c] = A.msgReportNo(m); R.rep[c] = await turn(m); await shut(); window.__pl.length = 0; A.reportAction(m); R.list[c] = window.__pl.slice(); }
      for (const q of ['good', 'mediocre', 'bad']) R.explore[q] = await turn(mk(words.find(w => w[0] === 0x409)[1], { explore: q }));
      await shut(); A.UI.inbox = [hold, mk('Fez has run out of metal.')]; A.UI.msgIdx = 0; window.__pl.length = 0; A.renderMsg(); R.first = window.__pl.slice(); window.__pl.length = 0; A.renderMsg(); R.again = window.__pl.slice(); window.__pl.length = 0; A.reportAction(mk('Year 2010:')); R.year = window.__pl.slice(); await shut(); A.UI.msgIdx = 1; A.renderMsg(); window.__pl.length = 0; document.querySelector('#msg .card').click(); R.last = window.__pl.slice();
      A.Prefs.important = true; R.skips = []; for (const [c, text] of words) { const m = mk(text), z = mk('Fez has run out of metal.'); await turn(m); if (A.UI.msgIdx !== 1) R.skips.push(c); } A.Prefs.important = false; await shut();
      A.UI.inbox = []; A.UI.msgIdx = 0; A.renderMsg();
      return R;
    }, { words });
    const line = (n, w, g, t) => { if (JSON.stringify(g) !== JSON.stringify(w)) out.push(`${n}: plays ${JSON.stringify(g)}, the program ${JSON.stringify(w)}${t ? '  "' + t.slice(0, 80) + '"' : ''}`); }; let n = 0;
    for (const [c, t] of words) { let w = want(c); if (w === 'explore') continue; if (w === 'elim') w = 7021; w = w == null ? [] : [w];
      const k = got.no[c]; if (k !== c) { const v = k == null ? 'none' : want(k); if (JSON.stringify(v) !== JSON.stringify(want(c)) && !(k >= 1003 && k <= 1007)) console.log(`     ${skin}: 0x${c.toString(16)} has ${k == null ? 'no number' : '0x' + k.toString(16) + "'s words"}: "${t.slice(0, 70)}"`); if (v !== want(c)) continue; }
      n++; line('report 0x' + c.toString(16), w, got.rep[c], t); line('  picked from the list, 0x' + c.toString(16), w, got.list[c], t); }
    if (mac) for (const [q, s] of [['good', 6000], ['mediocre', 6002], ['bad', 6001]]) line('explored, ' + q, [s], got.explore[q]);
    line('the Year report, picked from the list', [7001], got.year); line('the same report drawn again', [], got.again);
    line('the report the bubble opens with', mac ? [] : [7001], got.first); line('the last one put away', [], got.last);
    const skips = words.map(x => x[0]).filter(c => SKIPS.includes(c)); line('"only the most important" passes over', skips.map(c => c.toString(16)), got.skips.map(c => c.toString(16)));
    const turns = await p.evaluate(async () => { const A = HOAPI, wait = (ms) => new Promise(r => setTimeout(r, ms)); A.closeModal(); window.__pl.length = 0; document.querySelector('#msg .clock').click(); await wait(1500); return [window.__pl.slice(), A.G.year]; });
    line('a turn ended alone' + (mac ? '' : ' (and its year\'s report)'), mac ? [] : [7001], turns[0]); if (turns[1] !== 2010) out.push('the turn wasn\'t played: ' + turns[1]);
    // the win: the report turned to, its You Won window with it, and one sound
    const won = await p.evaluate(async () => { const A = HOAPI, G = A.G, wait = (ms) => new Promise(r => setTimeout(r, ms)); const g0 = HO.save(G); A.closeModal(); G.over = true; G.winner = A.ME; G.winners = [A.ME]; G.winYear = G.year; G.conqueredSeen = false;
      const m = { text: 'Congratulations! You won a 12 difficulty game and have earned 12 master points.', big: 'p3030', won: true, icon: 'm9035' }; A.UI.inbox = [{ text: 'Year 2010:', icon: 'm9024' }, m]; A.UI.msgIdx = 0; A.renderMsg(); window.__pl.length = 0; document.querySelector('#msg .card').click(); await wait(700);
      const r = { up: !!document.querySelector('.scrim, .ios-gscrim, .modal'), early: window.__pl.slice() }; for (let k = 0; k < 9 && document.querySelector('.scrim'); k++) { A.closeModal(); await wait(60); } r.pl = window.__pl.slice(); return r; });
    if (mac) line('  while its window is up', [], won.early);
    // the loss, turned to and picked from the list: its sound once, after its box in 5.0.5
    const lost = await p.evaluate(async () => { const A = HOAPI, G = A.G, wait = (ms) => new Promise(r => setTimeout(r, ms)), R = {}; G.over = false; G.winner = -1; G.winners = null; const mk = () => ({ text: 'You have just been eliminated from the game.', big: 'p3040', icon: 'm9036' });
      const shut = async () => { for (let k = 0; k < 9 && document.querySelector('.scrim, .ios-gscrim'); k++) { A.closeModal(); await wait(60); } };
      await shut(); A.UI.inbox = [{ text: 'Year 2010:', icon: 'm9024' }, mk()]; A.UI.msgIdx = 0; A.renderMsg(); window.__pl.length = 0; document.querySelector('#msg .card').click(); await wait(400); R.up = !!document.querySelector('.scrim, .ios-gscrim'); R.early = window.__pl.slice(); await shut(); R.pl = window.__pl.slice();
      window.__pl.length = 0; A.reportAction(mk()); await wait(200); R.early2 = window.__pl.slice(); await shut(); R.pl2 = window.__pl.slice(); return R; });
    line('You Lost, turned to', [2001], lost.pl); line('You Lost, picked from the list', [2001], lost.pl2); if (!lost.up) out.push('no You Lost window came up'); if (mac) line('You Lost, while its window is up', [[], []], [lost.early, lost.early2]);
    line('You Won, the report and its window', [7021], won.pl); if (!won.up) out.push('no You Won window came up');
    const run = async (kind, f, ms) => { const q = await open(skin, rules, kind === 'two' ? 2 : 1, out); const r = await q.evaluate(f); await q.close(); return r; };
    // Auto Play for three turns with nothing to stop it: 7000 at each turn's end; then stopped by something interesting: 7007, no 7000
    const auto = await run('auto', async () => { const A = HOAPI, G = A.G, wait = (ms) => new Promise(r => setTimeout(r, ms)), y = G.year; const rs = HO.rules(G), was = rs.autoStops; rs.autoStops = () => false; A.closeModal(); window.__pl.length = 0; A.runAutoPlay({ turns: 3, computer: false, won: false, lost: false, news: false, every: 0 });
      for (let i = 0; i < 80 && G.year < y + 30; i++) await wait(100); await wait(500); const a = window.__pl.filter(x => x === 7000 || x === 7007 || x === 11111), ya = G.year - y; rs.autoStops = () => true; A.closeModal(); window.__pl.length = 0; A.runAutoPlay({ turns: 3, computer: false, won: true, lost: true, news: true, every: 0 }); await wait(1500); rs.autoStops = was; return { a, ya, b: window.__pl.filter(x => x === 7000 || x === 7007 || x === 11111), yb: G.year - y - ya }; });
    if (auto.ya !== 30 || auto.yb !== 10) out.push('Auto Play played ' + auto.ya + ' and ' + auto.yb + ' years, not 30 and 10'); line('Auto Play, three turns', [7000, 7000, 7000], auto.a); line('Auto Play stopping itself', [7007], auto.b);
    if (mac) { // two people at one computer: silent to the next person; 7000 at the end when it is over a second since End Turn, else nothing
      const two = await run('two', async () => { const A = HOAPI, G = A.G, wait = (ms) => new Promise(r => setTimeout(r, ms)), y = G.year, ts = (x) => x.filter(v => v === 7000 || v === 11111), res = []; const go = async (slow) => { const cover = document.querySelector('#handover:not([hidden]) button'); if (cover) { cover.click(); await wait(300); } A.closeModal(); A.UI.msgIdx = A.UI.inbox.length; A.renderMsg(); window.__pl.length = 0; const end = HO.endTurn; if (slow) HO.endTurn = function () { const t = Date.now(); while (Date.now() - t < 1100); return end.apply(this, arguments); }; document.querySelector('#msg .clock').click(); await wait(slow ? 1800 : 900); HO.endTurn = end; return ts(window.__pl); };
        res.push(await go(false), await go(false), await go(false), await go(true)); return { res, y: A.G.year - y }; });
      if (two.y !== 20) out.push('two people: ' + two.y + ' years played, not 20'); line('two people: passed, a quick turn, passed, a slow turn', [[], [], [], [7000]], two.res); }
    console.log(`${out.length ? 'FAIL' : 'ok  '} ${skin} (${rules}): ${n} reports, turned to and picked`); for (const o of out) console.log('     ' + o); bad += out.length;
  };
  try { await Promise.all((only.length ? only : ['mac5', 'ios', 'android']).map(s => one(s).catch(e => { bad++; console.log('FAIL ' + s + ': ' + e.message.split('\n')[0]); }))); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
