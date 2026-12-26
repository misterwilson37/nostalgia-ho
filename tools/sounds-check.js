#!/usr/bin/env node
// What a version plays: every report it can make, and one real turn, against its own sound table (Crossover 22, 25 Dec 2026).
//
//   node tools/sounds-check.js [skin[:os] ...] [--browser=firefox]      (needs Playwright's Chromium; NODE_PATH=$(npm root -g))
//
// The reports are made from their numbers by js/ho2-save.js (what the program's own file holds), put in the bubble one by one, and what the
// page really plays is recorded (the sound's file, or 'beep' for the system beep). The tables are the programs' (the numbers' meaning:
// docs/dos-findings.md, "Sounds"): 1.2F's PlayAnnounceSound @130f08, 2.0.1's @130e74, the jump tables read from the bytes; DOS and Windows 2.0's
// FUN_10c0_0c50, jump table @10c0:0cc6. Another version of the same family adds a row to LOOKS.
'use strict';
const path = require('path'), { spawn } = require('child_process');
const GOOD = [1002, 1003, 1004, 1005, 1006, 1010, 1028, 1032, 1054, 1057], NONE = [1000, 1001, 1033, 1034, 1035];
const table = (dflt, bad) => (c) => (NONE.includes(c) ? null : GOOD.includes(c) ? 2000 : bad.includes(c) ? 2001 : c === 1011 ? 3002 : c === 1031 ? 'explore' : dflt);
const T12 = table('beep', [1009, 1020, 1055, 1056, 1059]), T201 = table('beep', [1009, 1055, 1056]), T20 = table(1000, [1009, 1055, 1056]);
// want: the report table; turn: what End Turn plays (PollNextTurn's 7000; the DOS program's silence, recorded); first: the report the bubble opens
// with plays (no: PlayAnnounceSound's one caller is GoToNextAnnouncement, a step to the next); stay, go: a fleet's order (FollowPathDrag); next: stepping on has no sound of its own; mark, evac: no call in their routines
const MAC = { turn: 7000, first: false, stay: 4000, go: 4001, mark: null, evac: null };
const LOOKS = {
  mac12: Object.assign({ rules: '12', want: T12 }, MAC), mac2: Object.assign({ rules: 'mac20', want: T201 }, MAC), mac2c: Object.assign({ rules: 'mac20', want: T201 }, MAC),
  dos: Object.assign({ rules: 'dos', want: T20 }, MAC, { turn: null }), 'dos:win31': Object.assign({ rules: 'dos', want: T20 }, MAC),
  mac10: Object.assign({ rules: '10', want: T12 }, MAC, { about: false, noStep: true }), // (its reports go by themselves, no bubble to click) (Mac 1.0, amiga's: no program to read, so 1.2's sounds by design, docs/mac10-skin.md; its Report Window is the manual's plain text, no credits row: about false)
};
const args = process.argv.slice(2), br = (args.find(a => a.startsWith('--browser=')) || '=chromium').split('=')[1];
const looks = args.filter(a => !a.startsWith('--')), PORT = 8900 + (process.pid % 90);
(async () => {
  const pw = require('playwright'), sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700)); let bad = 0; const b = await pw[br].launch();
  const one = async (look) => {
    const L = LOOKS[look]; if (!L) throw new Error('no table for ' + look);
    const [skin, os] = look.split(':'), out = [], ctx = await b.newContext({ viewport: { width: 1100, height: 760 } }), p = await ctx.newPage(); p.on('pageerror', e => out.push('page error: ' + e.message));
    await p.addInitScript((os) => {
      window.__pl = []; const n = (s) => { const m = /(\d+)\.\w+(\?|$)/.exec(s || ''); return m ? +m[1] : s; };
      HTMLMediaElement.prototype.play = function () { window.__pl.push(n(this.src)); return Promise.resolve(); };
      const st = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__pl.push('beep'); return st.apply(this, a); };
      try { if (os) localStorage.setItem('ho5.os', os); } catch (e) {}
    }, os || '');
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}${os ? '&os=' + os : ''}`);
    await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(400);
    const lic = p.locator('[aria-label="Spaceward Ho! License"]').first(); if (await lic.isVisible().catch(() => false)) { await lic.locator('input').first().fill('Player'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); }
    await p.evaluate(() => document.querySelector('#tnew').click()); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('form.newgame').requestSubmit()); await p.waitForTimeout(1300);
    const got = await p.evaluate(async () => {
      const A = HOAPI, G = A.G, me = G.players[A.ME], foe = G.players.find(q => q !== me), wait = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 5 && document.querySelector('.scrim .win'); i++) A.closeModal();
      const R = { rules: G.rules, os: document.documentElement.className.match(/\bos-\S+/g), reports: {} }, home = G.stars.find(s => s.owner === me.id) || G.stars[0];
      const play = async (fn, ms) => { window.__pl.length = 0; await fn(); await wait(ms || 0); return window.__pl.slice(); };
      const word = (code, star) => { const B = new HO2SAVE.Bytes(60), V = B.dv; V.setInt16(0, code, true); V.setInt16(2, [1038, 1039, 1043, 1044, 1048, 1049, 1054, 1056].includes(code) ? foe.id : star == null ? home.id : star, true);
        if (code >= 1036) { if (code <= 1050) V.setInt16(4, foe.id, true); else V.setInt32(4, 500, true); } if (code === 1025) { V.setInt16(4, home.id, true); V.setInt16(6, G.stars[1].id, true); } V.setInt16(8, code === 1009 || code === 1035 ? foe.id : 100, true); if (code === 1033 || code === 1034) V.setInt16(4, foe.id, true);
        const t = 'one Scout'; if (![1009, 1035, 1033, 1034, 1031].includes(code)) for (let i = 0; i < t.length; i++) B[8 + i] = t.charCodeAt(i);
        return HO2SAVE.reportOf(G, me.id, B, 0, { player: k => G.players[k], battle: () => null }, new Set()); };
      const show = async (list, i) => { A.UI.inbox = list; A.UI.msgIdx = i; return play(() => A.renderMsg()); };
      const filler = { text: me.name, quiet: true };
      for (let c = 1000; c <= 1059; c++) {
        let m = null; try { m = word(c); } catch (e) { R.reports[c] = 'not made: ' + e.message; continue; }
        if (!m) { R.reports[c] = 'not made'; continue; }
        const won = [1009, 1033, 1034, 1035].includes(c) ? { battle: -9, _reviewed: true, won: c === 1033 ? true : c === 1034 ? false : undefined } : {}, x = Object.assign({ text: m[0] }, m[1], won);
        R.reports[c] = { text: m[0], kind: HO.report20Kind && HO.report20Kind(m[0]), pl: await show([filler, x], 1) };
        if (c === 1010) { R.first = await show([x], 0); await show([filler, x], 0); const go = () => document.querySelector('#msg .card').click(); R.step = await play(go); R.last = await play(go); R.left = A.UI.inbox.length - A.UI.msgIdx; }
      }
      R.explore = {}; for (const s of G.stars) { const q = HO.rules(G).exploreQuality(G, me, s); if (R.explore[q]) continue; const m = word(1031, s.id); R.explore[q] = await show([filler, Object.assign({ text: m[0] }, m[1])], 1); }
      A.UI.inbox = []; A.UI.msgIdx = 0; A.renderMsg();
      // a click on nothing, and on a report's row: the Macs' panel (ClickInMapWindow, ClickInTechWin, ClickInReportWindow), DOS's and Windows' Reports
      const at = (c, h, v, ty) => { const e = document.querySelector(c), r = e.getBoundingClientRect(), k = r.width / (+e.dataset.w || (/tech/.test(c) ? 228 : 226)), o = { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: r.x + h * k, clientY: r.y + v * k }; e.dispatchEvent(new PointerEvent(ty || 'pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o)); };
      const log = me.reportLog, ib = me.inbox, sel = A.UI.sel, top = () => [...document.querySelectorAll('.scrim .win, .dd-dlg, .w31dlg')].map(w => w.getAttribute('aria-label') || w.textContent.slice(0, 40)).pop() || '';
      me.reportLog = []; me.inbox = [{ text: HO.rules(G).welcome[0][0] }, { text: word(1010)[0] }, { text: word(1029)[0], star: home.id }]; A.renderPanel(); await wait(120);
      R.clicks = {};
      if (document.querySelector('.box.info12')) {
        const other = G.stars.find(s => s.owner !== me.id);
        A.UI.sel = other.id; A.renderPanel(); R.clicks['the planet pane, not your star'] = await play(() => at('.box.planet12 canvas', 20, 40)); A.UI.sel = home.id; A.renderPanel(); R.clicks['the money pane'] = await play(() => at('.box.info12 canvas', 20, 15));
        R.clicks['the Tech window, its words'] = await play(() => at('.box.tech12 canvas:not(.tbar12)', 20, 40)); R.quiet = await play(() => at('.box.fleets12 canvas', 20, 40)); }
      else if (!document.querySelector('.w31rep')) { A.openReports(); await wait(200); }
      const rows = () => [...document.querySelectorAll('.rep12 li, .w31rep, .dd-rep')], list = rows()[0] && rows()[0].parentElement;
      if (list) { R.clicks["the new year's row"] = await play(() => rows()[1].click(), 500); R.rowQuiet = await play(() => { const r = rows()[2]; if (r) r.click(); }, 500);
        R.clicks['below the last row'] = await play(() => list.dispatchEvent(new MouseEvent('click', { bubbles: true })), 100);
        const before = document.querySelectorAll('.scrim').length; rows()[0].click(); await wait(500); R.about = top(); R.aboutOpened = document.querySelectorAll('.scrim').length > before || /about/i.test(R.about); }
      for (let i = 0; i < 6 && document.querySelector('.scrim'); i++) { A.closeModal(); await wait(50); }
      me.reportLog = log; me.inbox = ib; A.UI.sel = sel; A.renderPanel();
      // the fleet's orders and marks, by the page's own functions
      const f = G.fleets && G.fleets.find(q => q.owner === me.id && q.star != null); if (f) { A.UI.selFleet = f.id; R.mark = await play(() => A.toggleScrapFleet(f)); await play(() => A.toggleScrapFleet(f)); }
      // a real turn: the page's End Turn, its question answered as a person does
      R.turn = await play(async () => { const t0 = G.turn, y = G.year; A.doEndTurn(); for (let i = 0; i < 60 && A.G.year === y; i++) { await wait(100); const q = [...document.querySelectorAll('.dl20 .def20, .w31alert button, .dd-alert .dd-btn')].filter(b => b.offsetParent && (b.matches('.def20') || /^continue$/i.test(b.textContent.trim()))); if (q[0]) q[0].click(); } }, 700);
      R.turnInbox = (A.UI.inbox || []).map(m => m.text);
      return R;
    });
    if (got.rules !== L.rules) out.push(`the game's rules are ${got.rules}, not ${L.rules}`);
    const line = (n, w, g, t) => { const G = JSON.stringify(g), W = JSON.stringify(w == null ? [] : [w]); if (G !== W) out.push(`${n}: plays ${G}, the program ${W}${t ? '  "' + t.slice(0, 70) + '"' : ''}`); };
    let n = 0; const notMade = [];
    for (const [c, r] of Object.entries(got.reports)) { if (typeof r === 'string') { notMade.push(c + (r === 'not made' ? '' : ' (' + r + ')')); continue; } n++; const w = L.want(+c); if (w !== 'explore') line('report ' + c, w, r.pl, r.text); }
    for (const [q, pl] of Object.entries(got.explore)) line('explored, ' + q, q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, pl);
    if (!L.noStep) { line('a click to the next report (1010)', L.want(1010), got.step); line('a click on the last', null, got.last); if (got.left) out.push(`the clicks left ${got.left} report(s)`); }
    line('the first report (1010)', L.first ? 2000 : null, got.first);
    for (const [k, pl] of Object.entries(got.clicks)) line('a click on ' + k, L.want(1007), pl);
    for (const k of ['quiet', 'rowQuiet']) if (got[k]) line(k === 'quiet' ? 'a click in the fleet pane' : "another report's row", null, got[k]);
    if (L.about !== false && !got.aboutOpened) out.push(`the credits' row opens "${got.about}", not About`);
    if (got.mark) line('mark a fleet for scrap', L.mark, got.mark);
    const t0 = got.turn; line('End Turn', L.turn, t0);
    console.log(`${out.length ? 'FAIL' : 'ok  '} ${look} (${got.rules}, ${(got.os || []).join(' ')}): ${n} reports, ${Object.keys(got.explore).length} kinds of star, ${Object.keys(got.clicks).length} clicks, About "${got.about}"; a turn: ${JSON.stringify(t0)} with "${(got.turnInbox[0] || '').slice(0, 50)}"`);
    if (notMade.length) console.log('     no such report: ' + notMade.join(', '));
    for (const o of out) console.log('     ' + o); bad += out.length; await ctx.close();
  };
  try { await Promise.all((looks.length ? looks : Object.keys(LOOKS)).map(l => one(l).catch(e => { bad++; console.log('FAIL ' + l + ': ' + e.message.split('\n')[0]); }))); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
