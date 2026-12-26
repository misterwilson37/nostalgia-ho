#!/usr/bin/env node
// What the Amiga 2.0 and 2.1 looks play for their reports, against the program's own table (Crossover 22, 26 Dec 2026; 1.2 to Windows 3.1:
// tools/sounds-check.js, whose way of making the reports this copies).
//
//   node tools/sounds-check-amiga.js [amiga|amiga21 ...]      (needs Playwright's Chromium; NODE_PATH=$(npm root -g))
//
// The table (the German 2.0's FUN_0010e1e6, the English 2.1's the same): the report's number (the Amiga's 0-59, DOS's less 1000) picks a record
// of sound.pff, which tools/extract/amiga.py turns into the DOS numbers: 0, 1, 33-35 none; 2-6, 10, 28, 32, 54, 57 record 2 (2000); 9, 55, 56
// record 11 (2001); 11 record 4 (3002); 31, a star explored, record 3 (6000) for a good one, 7 (6002) a mediocre, 0 (6001) a bad; any other
// record 1 (1000). Its one caller, FUN_0010e670, steps to the next card: the card the bubble opens with plays nothing.
// Not checked here, read in the code: a fleet sent to another star plays record 5 (4001), one dropped on its own star 13 (4000) (FUN_001191f4);
// the poll that finds a newer year in the file plays 9 (7000) (FUN_0010950e). What a lone player's End Turn plays isn't settled.
'use strict';
const path = require('path'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 8790 + (process.pid % 100));
const GOOD = [2, 3, 4, 5, 6, 10, 28, 32, 54, 57], BAD = [9, 55, 56], NONE = [0, 1, 33, 34, 35];
const want = (c) => { c -= 1000; return NONE.includes(c) ? null : GOOD.includes(c) ? 2000 : BAD.includes(c) ? 2001 : c === 11 ? 3002 : c === 31 ? 'explore' : 1000; };
const L = { amiga: 'amiga', amiga21: 'amiga21' };
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(), only = process.argv.slice(2).filter(a => !a.startsWith('--')); let bad = 0;
  const one = async (skin) => {
    const out = [], p = await (await b.newContext({ viewport: { width: 1100, height: 760 } })).newPage(); p.on('pageerror', e => out.push('page error: ' + e.message));
    await p.addInitScript(() => { window.__pl = []; const n = (s) => { const m = /(\d+)\.\w+(\?|$)/.exec(s || ''); return m ? +m[1] : s; }; HTMLMediaElement.prototype.play = function () { window.__pl.push(n(this.src)); return Promise.resolve(); };
      const st = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__pl.push('beep'); return st.apply(this, a); }; });
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`);
    await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('#tnew').click()); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('form.newgame').requestSubmit()); await p.waitForTimeout(1300);
    const got = await p.evaluate(async () => {
      const A = HOAPI, G = A.G, me = G.players[A.ME], foe = G.players.find(q => q !== me), wait = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 9 && document.querySelector('.scrim .win'); i++) { A.closeModal(); await wait(50); }
      const R = { rules: G.rules, reports: {} }, home = G.stars.find(s => s.owner === me.id) || G.stars[0];
      const play = async (fn, ms) => { window.__pl.length = 0; await fn(); await wait(ms || 0); return window.__pl.slice(); };
      const word = (code, star) => { const B = new HO2SAVE.Bytes(60), V = B.dv; V.setInt16(0, code, true); V.setInt16(2, [1038, 1039, 1043, 1044, 1048, 1049, 1054, 1056].includes(code) ? foe.id : star == null ? home.id : star, true);
        if (code >= 1036) { if (code <= 1050) V.setInt16(4, foe.id, true); else V.setInt32(4, 500, true); } if (code === 1025) { V.setInt16(4, home.id, true); V.setInt16(6, G.stars[1].id, true); } V.setInt16(8, code === 1009 || code === 1035 ? foe.id : 100, true); if (code === 1033 || code === 1034) V.setInt16(4, foe.id, true);
        const t = 'one Scout'; if (![1009, 1035, 1033, 1034, 1031].includes(code)) for (let i = 0; i < t.length; i++) B[8 + i] = t.charCodeAt(i);
        return HO2SAVE.reportOf(G, me.id, B, 0, { player: k => G.players[k], battle: () => null }, new Set()); };
      const show = async (list, i) => { A.UI.inbox = list; A.UI.msgIdx = i; return play(() => A.renderMsg()); }, filler = { text: me.name, quiet: true };
      for (let c = 1000; c <= 1059; c++) {
        let m = null; try { m = word(c); } catch (e) { continue; } if (!m) continue;
        const won = [1009, 1033, 1034, 1035].includes(c) ? { battle: -9, _reviewed: true, won: c === 1033 ? true : c === 1034 ? false : undefined } : {}, x = Object.assign({ text: m[0] }, m[1], won);
        R.reports[c] = { text: m[0], pl: await show([filler, x], 1) };
        if (c === 1010) R.first = await show([x, filler], 0);
      }
      R.explore = {}; for (const s of G.stars) { const q = HO.rules(G).exploreQuality(G, me, s); if (R.explore[q]) continue; const m = word(1031, s.id); R.explore[q] = await show([filler, Object.assign({ text: m[0] }, m[1])], 1); }
      // dismissed by a click on the card: the step plays only the next card's own sound (FUN_0010e670 calls FUN_0010e1e6 for it), and the last card's
      // going nothing (Crossover 56: the page's 7001 on each step, js/skins/classic/ui.js next0, unless the theme's quietNext)
      const m1 = word(1010), x1 = Object.assign({ text: m1[0] }, m1[1]), m2 = word(1003), x2 = Object.assign({ text: m2[0] }, m2[1]);
      A.UI.inbox = [x1, x2]; A.UI.msgIdx = 0; A.renderMsg(); await wait(50);
      const click = () => play(async () => { const c = document.querySelector('#msg .card'); if (c) c.click(); }, 80);
      R.step = await click(); R.stepWant = (await show([filler, x2], 1)); A.UI.inbox = [x1, x2]; A.UI.msgIdx = 1; A.renderMsg(); await wait(50); R.last = await click();
      A.UI.inbox = []; A.UI.msgIdx = 0; A.renderMsg();
      return R;
    });
    const line = (n, w, g, t) => { const G = JSON.stringify(g), W = JSON.stringify(w == null ? [] : [w]); if (G !== W) out.push(`${n}: plays ${G}, the program ${W}${t ? '  "' + t.slice(0, 70) + '"' : ''}`); };
    if (got.rules !== L[skin]) out.push(`the game's rules are ${got.rules}, not ${L[skin]}`);
    let n = 0; for (const [c, r] of Object.entries(got.reports)) { const w = want(+c); if (w === 'explore') continue; n++; line('report ' + c, w, r.pl, r.text); }
    for (const [q, pl] of Object.entries(got.explore)) line('explored, ' + q, q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, pl);
    line('the first card (1010)', null, got.first);
    { const G = JSON.stringify(got.step), W = JSON.stringify(got.stepWant); if (G !== W) out.push(`dismissed by a click: plays ${G}, the next card alone ${W}`); }
    if (got.last.length) out.push(`the last card dismissed: plays ${JSON.stringify(got.last)}, the program nothing`);
    console.log(`${out.length ? 'FAIL' : 'ok  '} ${skin} (${got.rules}): ${n} reports, ${Object.keys(got.explore).length} kinds of star, the first card, a card dismissed`); for (const o of out) console.log('     ' + o); bad += out.length;
  };
  try { await Promise.all((only.length ? only : Object.keys(L)).map(s => one(s).catch(e => { bad++; console.log('FAIL ' + s + ': ' + e.message.split('\n')[0]); }))); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
