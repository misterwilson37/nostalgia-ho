#!/usr/bin/env node
// What 3.0.1 and the two 4.0.5s play for their reports, against the programs' own tables (Crossover 22 and 32, 25 Dec 2026; 1.2 to Windows 3.1: tools/sounds-check.js).
//
//   node tools/sounds-check-34.js [skin ...]      (needs Playwright's Chromium; NODE_PATH=$(npm root -g))
//
// Every report the save readers can word (js/ho3-save.js, js/ho4-save.js: by the program's number) goes in the bubble as the second one, and what the page really plays (the sound's
// file, 'beep' for the system beep) must be the table's below. Then: the report the bubble opens with, silent in all; clicks in the Report Window.
// The tables, written out here apart from the page's (js/ho3-save.js soundOf): 3.0.1's PlayAnnounceSound @16156e, jump table @161596; Mac 4.0.5's @151b6c, table @151b94; Windows' FUN_0046fe1b.
'use strict';
const path = require('path'), { spawn } = require('child_process'), PORT = +(process.env.PORT || 8790 + (process.pid % 100));
const T3 = { none: '1000 1001 1031 1032 1033', 2000: '1002-1007 1026 1030 1065 1068 1075 1077 1079 1081 1084 1085 1088 1089 1098-1102 1105 1113 1114', 2001: '1010 1019 1066 1067 1076 1078 1080 1082 1090 1091 1104 1106-1108 1111', 3002: '1012', explore: '1029', 5002: '1042 1056', 5003: '1043 1057', 5001: '1044 1058', 3003: '1064 1070 1074', 8000: '1109 1112' };
const T4 = { none: '1035-1037', 2000: '1003-1008 1029 1083 1102 1103 1114-1120 1124 1133', 2001: '1011 1074 1075 1090 1096 1104 1105 1130', 3002: '1013', 7020: '1020 1084 1086 1088 1092 1094 1123 1125-1127 1135', 7013: '1025 1026', explore: '1032 1033', 7018: '1034', 5002: '1046 1062', 5003: '1047 1063', 5001: '1048 1064 1145',
  7016: '1052 1068', 3003: '1072 1078 1082', 7021: '1073 1076', 7017: '1089 1095', 7015: '1098-1101 1142-1144', 8000: '1128 1131', 7014: '1132', 7019: '1134' };
const NAMES = { 2000: 'burst', 2001: 'shucks', 3002: 'hit', 3003: 'explode', 5001: 'sonofa', 5002: 'thanks', 5003: 'sorry', 6000: 'goodmmm', 6001: 'bad', 6002: 'medex', 7001: 'click', 7013: 'biochomp', 7014: 'whew', 7015: 'hereyago', 7016: 'nocheat', 7017: 'buddy', 7018: 'colony', 7019: 'verygood', 7020: 'awww', 7021: 'wow', 8000: 'scream' };
const want = (T, c) => { for (const k in T) for (const r of T[k].split(' ')) { const [a, b] = r.split('-').map(Number); if (c >= a && c <= (b || a)) return k === 'none' ? null : k === 'explore' ? k : +k; } return 7001; };
const L = { mac3: ['301', T3], mac3c: ['301', T3], mac4: ['mac405', T4], mac4c: ['mac405', T4], w95: ['405', T4, true] };
const HO = require('../js/engine.js'); Object.assign(HO.DATA, require('../js/data.js'));
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await require('playwright').chromium.launch(), only = process.argv.slice(2).filter(a => !a.startsWith('--')); let bad = 0;
  const one = async (skin) => {
    const [rules, T, win] = L[skin], out = [], p = await (await b.newContext({ viewport: { width: 1200, height: 860 } })).newPage(); p.on('pageerror', e => out.push('page error: ' + e.message));
    await p.addInitScript(() => { window.__pl = []; const n = (s) => { const m = /([\w]+)\.\w+(\?|$)/.exec(s || ''); return m ? (/^\d+$/.test(m[1]) ? +m[1] : m[1]) : s; }; HTMLMediaElement.prototype.play = function () { window.__pl.push(n(this.src)); return Promise.resolve(); };
      const st = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__pl.push('beep'); return st.apply(this, a); }; });
    const G = HO.newGame({ rules, computers: 2, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }); G.opts.modern = false; G.opts.alliances = true; const me = G.players.find(x => x.human); for (let i = 0; i < 3; i++) { me.auto = true; HO.endTurn(G); } me.auto = false;
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI); await p.evaluate((s) => { localStorage.setItem('ho5.save', s); localStorage.setItem('ho5.name', 'Ann'); }, HO.save(G)); await p.reload();
    await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(600); await p.locator('#tcont').click(); await p.waitForFunction(() => document.querySelector('#titlescreen').hidden); await p.waitForTimeout(900);
    const got = await p.evaluate(async ({ three, win }) => {
      const A = HOAPI, G = A.G, me = G.players[A.ME], foe = G.players.find(q => q !== me), S = three ? HO3SAVE : HO4SAVE, wait = (ms) => new Promise(r => setTimeout(r, ms)), R = { rep: {}, same: {}, explore: {}, clicks: {} }; A.closeModal();
      const home = G.stars.find(s => s.owner === me.id), other = G.stars.find(s => s !== home), X = { G, nP: G.players.length, to: (i) => i, battle: () => null }, big = 50, play = async (f, ms) => { window.__pl.length = 0; await f(); await wait(ms || 0); return window.__pl.slice(); };
      // a record of the program's for a number: a star or a player in its first word, a player or an amount after it; the first that the reader can word
      const word = (c, star) => { for (const a of star != null ? [star] : [home.id, foe.id, 0, 1, 2, 3]) for (const l of [foe.id, 500, home.id]) for (const w of [100, foe.id, 3]) { const r = new Uint8Array(three ? 50 : 48), d = new DataView(r.buffer); d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, l); d.setInt16(8, w); d.setInt16(10, w); d.setInt16(12, w);
        let m = null; try { m = S._.reportOf(X, me, r); } catch (e) { continue; } if (m && m[0]) return Object.assign({ text: m[0] }, m[1], { _reviewed: true, _radical: true, lostSeen: true }); } return null; };
      const show = (list, i) => { A.UI.inbox = list; A.UI.msgIdx = i; return play(() => A.renderMsg()); }, filler = { text: 'Year 2010:' };
      for (let c = 1000; c <= 1145; c++) { const m = word(c); if (!m) continue; const k = three ? S.codeOf(m.text) : S.codeOf(G, m); if (k !== c) R.same[c] = k; let pl = await show([filler, m], 1); if (/gone supernova|It.s armageddon/.test(m.text)) for (let k = 0; k < 150 && !pl.length; k++) { await wait(100); pl = window.__pl.slice(); } // (their graphics come first)
        R.rep[c] = { t: m.text, pl }; if (!R.first && !m.battle) R.first = await show([m, filler], 0); }
      R.firsts = await show([word(three ? 1012 : 1013), filler], 0);
      for (const s of G.stars) { const q = HO.rules(G).exploreQuality(G, me, s); if (R.explore[q]) continue; R.explore[q] = await show([filler, Object.assign(word(three ? 1029 : 1032, s.id), { explore: q })], 1); }
      // turning the reports, by a click and by the space bar: every sound that is heard, one a report, and none as the last goes (GoToNextAnnouncement, FUN_004709ca)
      R.turn = {}; for (const by of ['click', 'space']) { const L = [filler, word(1000), filler, word(three ? 1010 : 1011), word(three ? 1012 : 1013)].map(m => Object.assign({}, m)); await show(L, 0); const heard = [];
        for (let i = 0; i < L.length; i++) { const c = document.querySelector('#msg .card'); heard.push(await play(() => by === 'click' ? c.click() : c.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })), 60)); } R.turn[by] = heard; }
      A.UI.inbox = []; A.UI.msgIdx = 0; A.renderMsg(); await wait(500); for (let k = 0; k < 9 && document.querySelector('.scrim'); k++) { A.closeModal(); await wait(60); }
      // the Report Window's rows
      me.reportLog = []; me.inbox = [word(1000), word(three ? 1011 : 1012), word(three ? 1012 : 1013), word(three ? 1077 : 1085)]; A.renderPanel(); await wait(150);
      const li = () => [...document.querySelectorAll(win ? '.rl li' : '.rep12 li')], tops = () => [...document.querySelectorAll('.scrim .win, .scrim [role=dialog]')].map(w => w.getAttribute('aria-label') || w.textContent.slice(0, 30)).pop() || '';
      for (const [i, n] of [[0, 'credits'], [1, 'year'], [2, 'funds'], [3, 'alliance']]) { if (!li()[i]) { R.clicks[n] = 'no row'; continue; } const s = await play(() => li()[i].click(), 450); R.clicks[n] = [s, tops()]; for (let k = 0; k < 4 && document.querySelector('.scrim'); k++) { A.closeModal(); await wait(40); } }
      if (li()[0]) R.clicks.below = [await play(() => li()[0].parentElement.dispatchEvent(new MouseEvent('click', { bubbles: true })), 200), ''];
      return R;
    }, { three: rules === '301', win: !!win });
    const nm = (s) => (s == null ? [] : [win ? NAMES[s] : s]), line = (n, w, g, t) => { if (JSON.stringify(g) !== JSON.stringify(w)) out.push(`${n}: plays ${JSON.stringify(g)}, the program ${JSON.stringify(w)}${t ? '  "' + t.slice(0, 80) + '"' : ''}`); };
    let n = 0; for (const [c, r] of Object.entries(got.rep)) { const w = want(T, +c); if (w === 'explore') continue; if (got.same[c] != null && want(T, got.same[c]) !== w) { console.log(`     ${skin}: ${c} has ${got.same[c]}'s words, so its sound: "${r.t.slice(0, 60)}"`); continue; } n++; line('report ' + c, nm(w), r.pl, r.t); }
    for (const [q, pl] of Object.entries(got.explore)) line('explored, ' + q, nm(q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001), pl);
    line('the first report', [], got.first); line('the first report, no funds', [], got.firsts);
    for (const by in got.turn) [rules === '301' ? null : 7001, 7001, 2001, 3002, null].forEach((w, i) => line(`report ${i + 1} dismissed by ${by}`, w == null ? [] : nm(w), got.turn[by][i]));
    const K = got.clicks, three = rules === '301', click = (k, s, top) => { line('a click on ' + k, s, K[k] && K[k][0]); if (top && !top.test((K[k] || [])[1] || '')) out.push(`a click on ${k} opens "${(K[k] || [])[1]}"`); };
    click('credits', skin === 'mac3c' ? [10000] /* (the colour About box's own, DoAppleMenu @f3b48) */ : three ? [] : nm(7001), /about|spaceward/i); click('year', three ? ['beep'] : nm(7001)); click('funds', three ? [] : nm(3002)); click('alliance', three ? [] : nm(7001), three ? null : /alliance/i); click('below', win ? [] : ['beep']);
    console.log(`${out.length ? 'FAIL' : 'ok  '} ${skin} (${rules}): ${n} reports, ${Object.keys(got.explore).length} kinds of star, ${Object.keys(K).length} clicks`); for (const o of out) console.log('     ' + o); bad += out.length;
  };
  try { await Promise.all((only.length ? only : Object.keys(L)).map(s => one(s).catch(e => { bad++; console.log('FAIL ' + s + ': ' + e.message.split('\n')[0]); }))); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
