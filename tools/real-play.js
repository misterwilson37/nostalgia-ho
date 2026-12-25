#!/usr/bin/env node
// REAL PLAY: plays the game the way a person does, in every skin x ruleset x window size, and fails on what a person would hit. (docs/real-play.md)
//   NODE_PATH=$(npm root -g) node tools/real-play.js [--quick] [--skin=a,b] [--rules=a,b] [--size=phone-l,desktop] [--browser=chromium|firefox] [--jobs=3]
//        [--out=dir] [--port=8741] [--url=http://host/] [--strict] [--thorough] [--turns=5] [--no-contact] [--timeout=240] [--os=win31]
// --os: the OS look, picked in the New game window (else the skin's own first); with the dos skin and --os=win31 it also opens the Windows
// program's dialogs built so far from the menus (About, Battle Speed, Auto Play, Polling Time, List All Fleets, List All Explored Stars, Compare Players: js/skins/dos/win31/) and closes them as a person does.
// Sizes: phone-p 390x844 (touch), phone-l 844x390 (touch), pad 1024x768 (touch), desktop 1920x1080 (mouse), 4k 3840x2160 (mouse); numeric WxH[:touch] also works.
// Everything the tool DOES is done with real pointer input (mouse, or touch through CDP) aimed at the element's own point, after checking with
// document.elementFromPoint that the intended element is what is there (not covered, not off-screen, not zero-size). HOAPI is READ to verify only.
// --quick: every skin with its own ruleset, 'original' and one other ruleset, at 844x390, 1920x1080 and 3840x2160.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
let pw; try { pw = require('playwright'); } catch (e) { console.error('Playwright is needed (NODE_PATH=$(npm root -g)).'); process.exit(2); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, flag = (k) => args.includes('--' + k);
const ROOT = path.join(__dirname, '..');
const SCRATCH = '/tmp/claude-0/-home-user/f4e25d25-7ae4-5644-8ddc-00cda7d3e23b/scratchpad/realplay';
const OUT0 = opt('out', path.join(SCRATCH, 'run-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)));
const OS = opt('os', ''), BROWSER = opt('browser', 'chromium'), JOBS = +opt('jobs', 3), PORT = +opt('port', 8741), STRICT = flag('strict'), THOROUGH = flag('thorough'), TURNS = +opt('turns', 5), RUN_TIMEOUT = +opt('timeout', 240) * 1000;
// --url: play a copy served elsewhere (another checkout, another branch) instead of serving this one (it had been listed but not read: the page always came from here)
const BASE = (opt('url', '') || `http://localhost:${PORT}/`).replace(/\/?$/, '/');
// the zoom-out key: the DOS program's -, the Windows program's Ctrl+- (WINHO's menu; the skin takes only the look's own keys)
const ZOOM_OUT = OS === 'win31' ? 'Control+-' : '-';

// ---------- the matrix: skins and rulesets are read from the code, not listed here ----------
const SKIN_IDS = [...fs.readFileSync(path.join(ROOT, 'js/skins.js'), 'utf8').match(/const SKINS = \[([\s\S]*?)\n\]\.map/)[1].matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]);
const RULE_IDS = [...new Set(fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^rules-.*\.js$/.test(f)).flatMap(f => [...fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').matchAll(/registerRules\('(\w+)'/g)].map(m => m[1])))].sort();
const OWN = { classic: 'original', mac5: 'original', mac10: '10', dos: 'dos', amiga: 'amiga', amiga21: 'amiga21', mac12: '12', mac2: 'mac20', mac2c: 'mac20', mac3: '301', mac3c: '301', mac4: '405', mac4c: '405', w95: '405', palm: 'palm', ios: 'ios', android: 'android', cozy: 'claude', gemini: 'gemini' };
const SIZES = {
  'phone-p': { w: 390, h: 844, touch: true }, 'phone-l': { w: 844, h: 390, touch: true }, pad: { w: 1024, h: 768, touch: true },
  desktop: { w: 1920, h: 1080, touch: false }, '4k': { w: 3840, h: 2160, touch: false },
};
const sizeOf = (n) => SIZES[n] || (/^(\d+)x(\d+)(:touch)?$/.test(n) ? { w: +RegExp.$1, h: +RegExp.$2, touch: !!RegExp.$3 } : null);
function matrix() {
  const skins = (opt('skin', '') || SKIN_IDS.join(',')).split(',').filter(Boolean);
  const sizeNames = (opt('size', '') || (flag('quick') ? 'phone-l,desktop,4k' : Object.keys(SIZES).join(','))).split(',').filter(Boolean);
  const jobs = [];
  for (const skin of skins) {
    let rules = opt('rules', '') ? opt('rules', '').split(',') : flag('quick') ? [...new Set([OWN[skin], 'original', OWN[skin] === 'claude' ? 'mac405' : 'claude'])] : RULE_IDS;
    for (const r of rules) for (const sn of sizeNames) { const z = sizeOf(sn); if (!z) { console.error('unknown size ' + sn); process.exit(2); } jobs.push({ skin, rules: r, size: sn, ...z }); }
  }
  return jobs;
}

// ---------- the page-side helpers (read-only except the marker attribute used to point at an element) ----------
const PAGE_HELPERS = () => {
  const H = window.__rp = {
    vis(e) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none'; },
    desc(e) { if (!e) return 'nothing'; return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '') + ((e.textContent || '').trim() ? ' "' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24) + '"' : ''); },
    // candidates of a selector (optionally filtered by a text regex), the visible ones first
    cands(sel, re, within) {
      const root = within ? (typeof within === 'string' ? document.querySelector(within) : within) : document; if (!root) return [];
      let l = [...root.querySelectorAll(sel)]; if (re) { const rx = new RegExp(re, 'i'); l = l.filter(e => rx.test((e.textContent || '').trim()) || rx.test((e.getAttribute('aria-label') || '').trim()) || (e.tagName === 'INPUT' && rx.test(e.value || ''))); }
      return l;
    },
    // where to press: the element's centre (an element in a scrolling panel is scrolled into view first, as a person would)
    aim(sel, re, within, nth) {
      const all = H.cands(sel, re, within); if (!all.length) return { problem: 'absent' };
      let vis = all.filter(H.vis); if (!vis.length) return { problem: 'zero-size or hidden (' + all.length + ' match)', el: H.desc(all[0]) };
      const e = vis[Math.min(nth || 0, vis.length - 1)];
      let r = e.getBoundingClientRect(); const vw = innerWidth, vh = innerHeight;
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw || r.top < -1 || r.left < -1 || r.bottom > vh + 1 || r.right > vw + 1) { try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) {} r = e.getBoundingClientRect(); }
      const cx = Math.round(Math.min(Math.max(r.left + r.width / 2, 0), vw - 1)), cy = Math.round(Math.min(Math.max(r.top + r.height / 2, 0), vh - 1));
      const out = { x: cx, y: cy, w: r.width, h: r.height, el: H.desc(e), n: vis.length };
      if (r.right <= 0 || r.left >= vw || r.bottom <= 0 || r.top >= vh) { out.problem = 'off-screen at ' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' in ' + vw + 'x' + vh; return out; }
      const mostlyOut = (Math.min(r.right, vw) - Math.max(r.left, 0)) * (Math.min(r.bottom, vh) - Math.max(r.top, 0)) < 0.5 * r.width * r.height;
      if (mostlyOut) out.problem = 'mostly off-screen (' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' in ' + vw + 'x' + vh + ')';
      const hit = document.elementFromPoint(cx, cy);
      if (!hit || !(e === hit || e.contains(hit))) { out.problem = (out.problem ? out.problem + '; ' : '') + 'covered by ' + H.desc(hit); }
      return out;
    },
    // the dialogs on screen (outermost matches), newest last
    dialogs() {
      const l = [...document.querySelectorAll('.scrim .win, .win, .ios-gdlg, .ios-remake, .hoscreen, dialog[open], [role=dialog], [role=alertdialog], .ios-rotate')].filter(H.vis);
      // (the iOS skin's fleets box is a part of its screen, not a dialog)
      return l.filter(e => !l.some(o => o !== e && o.contains(e)) && !e.closest('.ios-fd, .ios-fdl, .ios-fdnode'));
    },
    // is a dialog on top: the points inside it must hit it (or something in it), else something lies over it
    topCheck(d) {
      const r = d.getBoundingClientRect(), bad = new Set(); let n = 0;
      for (const fx of [0.2, 0.5, 0.8]) for (const fy of [0.15, 0.5, 0.85]) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; n++;
        const hit = document.elementFromPoint(x, y); if (hit && !d.contains(hit)) bad.add(H.desc(hit));
      }
      return n ? [...bad] : ['(no point of it is on screen)'];
    },
    overflow(rootSel) {
      const out = []; const roots = [...document.querySelectorAll(rootSel)].filter(H.vis);
      for (const root of roots) for (const e of root.querySelectorAll('*')) {
        if (/^(SCRIPT|STYLE|CANVAS|INPUT|SELECT|TEXTAREA|IMG|SVG|OPTION|PATH|BR)$/i.test(e.tagName)) continue;
        if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(e); if (cs.display === 'inline' || cs.display === 'contents') continue;
        if (/(auto|scroll)/.test(cs.overflowX) || cs.textOverflow === 'ellipsis') continue;
        if (!H.vis(e)) continue; if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) {
          const t = e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30); out.push(H.desc(e) + ' scrollWidth ' + e.scrollWidth + ' > ' + e.clientWidth + (t ? '' : ''));
        }
      }
      return [...new Set(out)].slice(0, 6);
    },
    bounds(sel) { const out = []; for (const e of document.querySelectorAll(sel)) { if (!H.vis(e)) continue; const r = e.getBoundingClientRect(), pos = getComputedStyle(e).position, fixedish = pos === 'fixed' || pos === 'absolute' || pos === 'sticky'; if (r.right > innerWidth + 4 || r.left < -4 || (fixedish && (r.bottom > innerHeight + 4 || r.top < -4))) out.push(H.desc(e).slice(0, 40) + ' at ' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' in ' + innerWidth + 'x' + innerHeight); } return [...new Set(out)].slice(0, 4); },
    hscroll() { const d = document.documentElement, b = document.body; return Math.max(d.scrollWidth, b.scrollWidth) > innerWidth + 1 ? 'page scrolls horizontally: scrollWidth ' + Math.max(d.scrollWidth, b.scrollWidth) + ' > ' + innerWidth : ''; },
    snap() { const a = window.HOAPI, G = a && a.G; if (!G) return null; const p = a.me(); const mine = G.stars.filter(s => s.owner === a.ME);
      return JSON.stringify({ b: p.budget, t: p.talloc, sv: Math.round(p.savings), m: Math.round(p.metal), q: mine.map(s => (s.queue || []).map(i => i.n || 1)), c: mine.map(s => [s.ship, s.terra]) /* (a colony's own bars: Mac 1.0's Trrfmg, Mining and Ships; they had read as "changed nothing") */, f: G.fleets.filter(f => f.owner === a.ME).map(f => [f.id, f.star, f.dest, f.to, JSON.stringify(f.ships), (f.path || []).join('.')]), turn: G.turn }); },
  };
};

// ---------- one run ----------
async function playRun(browser, job, outDir, idx) {
  const tag = `${job.skin}/${job.rules}/${job.size}`, fname = `${String(idx).padStart(3, '0')}-${job.skin}-${job.rules}-${job.size}`;
  const R = { tag, job, fails: [], warns: [], shots: [], notes: [], t0: Date.now(), status: 'ok' };
  const ctxOpt = { viewport: { width: job.w, height: job.h }, hasTouch: job.touch, isMobile: job.touch && BROWSER === 'chromium', deviceScaleFactor: 1 };
  const ctx = await browser.newContext(ctxOpt); await ctx.addInitScript(() => { window.print = () => { window.__rpPrints = (window.__rpPrints || 0) + 1; }; }); /* (Print menu items call window.print(): headless Firefox blocks the whole page on it, so the harness answers it, in popups too) */ const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  const errs = new Set();
  page.on('pageerror', e => errs.add('pageerror: ' + String(e.message).split('\n')[0].slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && /HO bug/.test(m.text())) errs.add('console: ' + m.text().replace(/\s+/g, ' ').slice(0, 220)); });
  page.on('dialog', d => d.accept().catch(() => {}));
  page.on('popup', p => p.close().catch(() => {}));
  await page.addInitScript(() => { try { localStorage.clear(); for (const k of ['rules.claude', 'rules.gemini', 'skins.cozy', 'skins.gemini']) localStorage.setItem('ho5.homage.hide.' + k, '1'); } catch (e) {} });
  await page.addInitScript(PAGE_HELPERS);
  let cdp = null; if (job.touch && BROWSER === 'chromium') cdp = await ctx.newCDPSession(page);
  // (a touch goes in the screen's pixels: where the page is wider than the phone and shown zoomed out (the older Mac skins at 390 wide lay out
  // 401), a point in the page's pixels is scaled by the page's zoom first; unscaled, the touch landed 10 pixels low, a bar row below the one aimed at)
  const tp = async (pts) => { const v = await page.evaluate(() => { const q = window.visualViewport; return q ? [q.scale, q.offsetLeft, q.offsetTop] : [1, 0, 0]; }); return pts.map(p => p && [(p[0] - v[1]) * v[0], (p[1] - v[2]) * v[0]]); };
  let stepName = 'boot';
  const fail = (m) => { R.fails.push(`[${stepName}] ${m}`); }, warn = (m) => { R.warns.push(`[${stepName}] ${m}`); }, note = (m) => R.notes.push(m);
  // a page wider than a phone: a phone's browser, and Chromium emulating one (isMobile), zooms it out to fit; Playwright's Firefox has no phone
  // viewport (no isMobile), so there it scrolls instead. The same page measures the same in both (12 Dec 2026: mac4 401, w95 405, mac10 396 at
  // 390 x 844), so in Firefox at a touch size the scroll is a warning, not a failure (docs/real-play.md, "Firefox")
  const hfail = (m) => (job.touch && BROWSER === 'firefox' ? warn(m + ' (Firefox has no phone viewport to zoom it out)') : fail(m));
  let nshot = 0;
  const shot = async (name, always) => { if (nshot > 40 && !always) return; try { const f = `${fname}-${String(++nshot).padStart(2, '0')}-${name.replace(/[^\w-]+/g, '_')}.jpg`; await page.screenshot({ path: path.join(outDir, f), type: 'jpeg', quality: 60 }); R.shots.push({ f, name }); } catch (e) {} };
  const ev = (fn, a) => page.evaluate(fn, a);
  // ---- pointer ----
  const ptr = {
    async tap(x, y) { if (cdp) { [[x, y]] = await tp([[x, y]]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else { await page.mouse.move(x, y); await page.mouse.down(); await sleep(30); await page.mouse.up(); } },
    async drag(pts, hold, mid) { // pts: [[x,y],...]: down at the first, move through, up at the last; mid(): called before letting go
      if (cdp) { pts = await tp(pts); const t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: p[0], y: p[1] }] }); await t('touchStart', pts[0]); for (const p of pts.slice(1)) { await t('touchMove', p); await sleep(25); } if (hold) await sleep(hold); if (mid) await mid(); await t('touchEnd', pts[pts.length - 1]); }
      else { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const p of pts.slice(1)) { await page.mouse.move(p[0], p[1]); await sleep(15); } if (hold) await sleep(hold); if (mid) await mid(); await page.mouse.up(); }
    },
    async dbl(x, y) { if (cdp) { await this.tap(x, y); await sleep(90); await this.tap(x, y); } else { await page.mouse.dblclick(x, y); } },
  };
  const lerp = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  // aim at an element (selector + optional text regex); a problem (covered, off-screen, ...) is a FAIL unless soft; returns the point or null
  const aim = async (sel, o = {}) => {
    const a = await ev(([s, re, w, n]) => window.__rp.aim(s, re, w, n), [sel, o.re ? o.re.source || o.re : null, o.within || null, o.nth || 0]);
    if (a.problem === 'absent') return null;
    if (a.problem) { const m = `${o.what || sel} ${a.problem}${a.el ? ' [' + a.el + ']' : ''}`; if (o.soft && /^zero-size/.test(a.problem)) return null; if (o.soft) { warn(m); } else { fail(m); await shot('problem-' + (o.what || sel)); } if (!a.x || /zero-size|hidden/.test(a.problem)) return null; if (!o.force) return null; }
    return a;
  };
  const press = async (sel, o = {}) => { const a = await aim(sel, o); if (process.env.RP_DEBUG) console.log('   press', stepName, sel.slice(0, 40), o.re ? String(o.re) : '', a ? `${a.el} @${a.x},${a.y}` : 'none'); if (!a) return false; await ptr.tap(a.x, a.y); await sleep(o.wait == null ? 160 : o.wait); return true; };
  const state = () => ev(() => window.__rp.snap());
  const read = (fn, a) => ev(fn, a);
  // ---- dialogs ----
  const dialogs = () => ev(() => window.__rp.dialogs().map(d => ({ cls: String(d.className).slice(0, 40), title: ((d.querySelector('.wtitle span, .wtitle, h2, h3') || {}).textContent || d.getAttribute('aria-label') || d.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), rect: (r => [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)])(d.getBoundingClientRect()) })));
  const mark = () => ev(() => { document.querySelectorAll('.scrim .win, .win, .ios-gdlg, .ios-remake, .hoscreen, dialog[open], [role=dialog]').forEach(e => { e.__seen = 1; }); });
  // checks of the newest dialog: on top, inside the window, text fitting, no horizontal page scroll
  const checkTop = async (what) => {
    const r = await ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; if (!d) return null; const rc = d.getBoundingClientRect(); return { cover: window.__rp.topCheck(d), fresh: !d.__seen, rect: [rc.left, rc.top, rc.width, rc.height].map(Math.round), vw: innerWidth, vh: innerHeight, desc: window.__rp.desc(d).slice(0, 50) }; });
    if (!r) return null;
    if (r.cover.length) fail(`${what}: ${r.desc} is covered by ${r.cover.slice(0, 3).join(' / ')}`);
    const [x, y, w, h] = r.rect; if (x < -2 || y < -2 || x + w > r.vw + 2 || y + h > r.vh + 2) warn(`${what}: window ${r.desc} extends beyond the screen (${x},${y} ${w}x${h} in ${r.vw}x${r.vh})`);
    return r;
  };
  const checkText = async (what, sel) => { const o = await ev((s) => window.__rp.overflow(s), sel || '.win, .ios-gdlg, .ios-remake, #panel, .card, .hoscreen'); for (const m of o.slice(0, 3)) warn(`text overflow (${what}): ${m}`); const h = await ev(() => window.__rp.hscroll()); if (h) hfail(`${what}: ${h}`);
    const bo = await ev(() => window.__rp.bounds('.win, .ios-gdlg, .ios-fd, .ios-fdl, .card, #msg, .toast, #panel > *, .ios-turn, .ios-col, .ios-btn, #routebar')); for (const m of bo.slice(0, 2)) warn(`runs off the screen (${what}): ${m}`); };
  // close the topmost dialog with its own button; returns how it closed
  const CLOSE_SEL = '.close, .ios-gx, .am-close, [aria-label*=lose i], button.x, .wclose, .dd [data-esc-close]'; // (the DOS skin's windows have no close box, as the program's: their Cancel closes)
  const closeWith = async (how) => {
    const n0 = (await dialogs()).length; if (!n0) return 'none';
    if (how === 'esc') { await page.keyboard.press('Escape'); await sleep(180); }
    else {
      const d = await ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; if (!d) return null; d.setAttribute('data-rp-top', '1'); return 1; });
      let ok = d && await press('[data-rp-top] ' + CLOSE_SEL.split(', ').join(', [data-rp-top] '), { what: 'close button', soft: true, wait: 220 });
      if (!ok && d) ok = await press('[data-rp-top] .ios-bcheck, [data-rp-top] .ios-bcancel', { what: 'the app dialog\'s check mark', soft: true, wait: 250 });
      // (Cancel / Close first: in a confirm (Surrender To, Armageddon) OK is an action that may leave the window open, not a way out)
      if (!ok && d) ok = await press('[data-rp-top] button, [data-rp-top] .btn', { re: /^(close|cancel|done|back|no|not now|×|✕|x|✓)$/i, what: 'dialog Close/Cancel button', soft: true, wait: 220 });
      if (!ok && d) ok = await press('[data-rp-top] button, [data-rp-top] .btn', { re: /^ok$/i, what: 'dialog OK button', soft: true, wait: 220 });
      await ev(() => document.querySelectorAll('[data-rp-top]').forEach(e => e.removeAttribute('data-rp-top')));
      if (!ok) return 'nobutton';
    }
    return (await dialogs()).length < n0 ? 'closed' : 'stuck';
  };
  const closeAll = async (what, strictClose) => {
    for (let i = 0; i < 6 && (await dialogs()).length; i++) {
      let r = await closeWith('btn'); if (r === 'closed') continue;
      const r2 = await closeWith('esc'); if (r2 === 'closed') { if (strictClose) warn(`${what}: closes with Escape but its own close button ${r === 'nobutton' ? 'is not found' : 'did nothing'}`); continue; }
      // the last resorts a person has: click the dimmed area, then give up
      await page.keyboard.press('Escape'); await sleep(100);
      if ((await dialogs()).length) { fail(`${what}: a window will not close (its close button: ${r}, Escape: ${r2})`); await shot('stuck-window'); await ev(() => { try { HOAPI.closeModal(); } catch (e) {} document.querySelectorAll('.scrim, .ios-gscrim').forEach(x => x.remove()); }); return false; }
    }
    return true;
  };
  // the message cards and dialogs that come with a turn: clicked away like a person does
  const drain = async (what) => {
    for (let n = 0; n < 60; n++) {
      // (the Palm's start-up splash, tFRM 1100: a person taps its OK)
      if (await ev(() => !!document.querySelector('.palmformhit .palmformclose[aria-label="OK"]') && document.documentElement.classList.contains('palmform'))) { await press('.palmformhit .palmformclose[aria-label="OK"]', { soft: true, what: 'the Palm splash OK', wait: 300 }); continue; }
      const card = await aim('.card:not(.end):not(.waiting):not(#routebar), #msg .mtext', { what: 'message card', soft: true });
      const ds = await dialogs();
      if (ds.length) {
        await checkTop('dialog on a turn');
        const lbl = await ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; return (d.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60); });
        if (/unexpected happened|HO bug/i.test(lbl)) fail(`the game's own bug window appeared: ${lbl}`);
        if (!await closeAll(what + ' dialog')) break; continue;
      }
      // (a card says "click to continue": tap that line when it has one; the middle of a card can be a button of its own, such as "Review battle", which opens a window)
      let cont = null; if (card) for (const sel of ['.card:not(.end):not(.waiting) .count', '.card:not(.end):not(.waiting) .icon, .card:not(.end):not(.waiting) img', '.card:not(.end):not(.waiting) p']) { cont = await aim(sel, { what: 'card continue point', soft: true }); if (cont) break; }
      // (a report with a button of its own, "Radical projects…", "Review battle": the middle of the card is that button and a tap there opens its window, which this loop then closed, tapped again, and so on to the end of the 60 rounds)
      if (card && cont) { await ptr.tap(cont.x, cont.y); await sleep(70); continue; }
      if (card) { // (no continue line: a point of the card off its own buttons)
        // a person taps the card where it is not one of its own buttons (the iOS skin's "Radical projects…" opens a dialog, and a touch within about a finger's width of a button is taken as a press of it)
        const pt = await ev(([x, y, w, h]) => { for (const [fx, fy] of [[0, 0], [-0.42, 0], [0.42, 0], [0, -0.38], [0, 0.38], [-0.42, -0.35], [0.42, 0.35], [0.42, -0.35], [-0.42, 0.35]]) { const px = x + fx * w, py = y + fy * h, e = document.elementFromPoint(px, py); if (e && e.closest('.card, #msg') && !e.closest('button') && ![...document.querySelectorAll('#msg button, .card button')].some(b => { const r = b.getBoundingClientRect(); return px > r.left - 24 && px < r.right + 24 && py > r.top - 24 && py < r.bottom + 24; })) return [px, py]; } return [x, y]; }, [card.x, card.y, card.w, card.h]);
        await ptr.tap(pt[0], pt[1]); await sleep(70); continue;
      }
      break;
    }
    // (the Palm skin's screen opens its Message History after a turn, as the Palm does with Jump To History on: a person reads it, then taps G)
    if (await ev(() => document.documentElement.classList.contains('palmhist'))) await press('.palmbtn[data-id="1405"]', { soft: true, what: 'the Palm G button', wait: 200 });
  };

  const T0 = Date.now(); const timedOut = () => Date.now() - T0 > RUN_TIMEOUT;
  const step = async (name, fn) => { if (timedOut()) { if (stepName !== 'timeout') { stepName = 'timeout'; fail('the run took longer than ' + RUN_TIMEOUT / 1000 + ' s'); } return; } stepName = name; const f0 = R.fails.length; try { await fn(); } catch (e) { fail('threw ' + String(e.message).split('\n')[0].slice(0, 200)); await shot('threw-' + name); } if (R.fails.length > f0) await shot('FAIL-' + name); };
  const G = (fn, a) => ev(fn, a);
  const rotateNotice = () => ev(() => { const e = document.querySelector('.ios-rotate'); return !!(e && window.__rp.vis(e)); });

  try {
    // ============ 1. boot, title, new game ============
    await step('boot', async () => {
      await page.goto(`${BASE}?skin=${job.skin}`); await sleep(500); await page.waitForSelector('#tnew', { state: 'visible', timeout: 12000 }).catch(() => {}); await sleep(400);
      // (DOS 2.0's licence window comes first when no licensee is kept, 7709ebf: a person types a name and OKs it)
      const lic = page.locator('[aria-label="Spaceward Ho! License"]').first();
      if (await lic.isVisible().catch(() => false)) { await shot('licence'); await lic.locator('input').first().fill('Player'); await page.keyboard.press('Enter'); await sleep(600); note('licence window answered (Player)'); }
      if (!await page.locator('#tnew').isVisible().catch(() => false)) { fail('the title screen has no visible New game button'); await shot('title'); }
      if (job.w < job.h && job.w <= 500) { if (await rotateNotice()) { note('rotate notice shown'); await shot('rotate-notice', true); } }
      await checkText('title', '#title, #tframe, body > *:not(script)');
    });
    if (await rotateNotice()) {
      // the app's own "turn the device" dialog: its buttons must work, and the game can be played from the page behind it only after turning
      await step('rotate-notice', async () => { const d = (await dialogs())[0]; const top = await ev(() => { const l = window.__rp.dialogs(); return l.length ? window.__rp.topCheck(l[l.length - 1]) : ['none']; }); if (top.length) fail('rotate notice is covered by ' + top.join('/')); });
      R.status = 'notice'; throw new Error('__done');
    }
    await step('new-game', async () => {
      if (!await press('#tnew', { what: 'New game button' })) return;
      const form = page.locator('form.newgame'); await form.waitFor({ state: 'attached', timeout: 6000 }); await sleep(250);
      // (the Palm's start-up splash, tFRM 1100, comes first: a person taps its OK, and Creation opens)
      if (await ev(() => !!document.querySelector('.palmformhit .palmformclose[aria-label="OK"]'))) await press('.palmformhit .palmformclose[aria-label="OK"]', { soft: true, what: 'the Palm splash OK', wait: 400 });
      await shot('new-game-form');
      const has = await ev((r) => !!document.querySelector(`form.newgame select[name=rules] option[value="${r}"]`), job.rules);
      if (!has) { fail(`the New game window has no ruleset "${job.rules}"`); return; }
      // (a person picks the ruleset from the list; a skin with its own New game window keeps this form as its model, hidden: set through it)
      const setSel = async (name, val) => { const l = form.locator(`select[name=${name}]`); if (!await l.count()) return; if (await l.isVisible().catch(() => false)) { try { await l.selectOption(val, { timeout: 3000 }); return; } catch (e) {} } await ev(([n, v]) => { const s = document.querySelector(`form.newgame select[name=${n}]`); if (s && [...s.options].some(o => o.value === v)) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); } }, [name, val]); note('form field ' + name + ' set through the hidden model'); };
      await setSel('rules', job.rules);
      if (await form.locator(`select[name=skin] option[value=${job.skin}]`).count()) await setSel('skin', job.skin); else if (await form.locator('select[name=skin]').count()) fail(`the New game window's skin list has no "${job.skin}"`);
      await setSel('computers', '2');
      if (OS) { if (await form.locator(`select[name=os] option[value=${OS}]`).count()) await setSel('os', OS); else fail(`the New game window's OS look list has no "${OS}"`); }
      let sub = await ev(() => { const b = document.querySelector('form.newgame button[type=submit]'); return !!(b && window.__rp.vis(b)); }) ? await aim('form.newgame button[type=submit]', { what: 'New game start button', soft: true }) : null;
      if (!sub) sub = await aim('.scrim .win button, .win button, .ios-gdlg button, button', { re: /^(big bang|start|play|begin|ok|new galaxy)$/i, what: 'the skin\'s own start button', soft: true });
      if (sub) await ptr.tap(sub.x, sub.y); else { note('started through the hidden form'); await ev(() => document.querySelector('form.newgame button[type=submit]').click()); }
      // (some skins ask for a name before the game exists, the Amiga's "Enter game": answer it while waiting, as a person would)
      for (let k = 0; k < 30 && !await G(() => !!(window.HOAPI && HOAPI.G)); k++) {
        // (and the Amiga's question after Big Bang, "Ok, ok" / Cancel, before the game is made)
        // (the Amiga's Enter game: a person types a name, then Ok; the program asks it before Player Registration)
        const nm = await aim('.am-enname', { soft: true, what: 'name field' });
        if (nm && await ev(() => { const i = [...document.querySelectorAll('.am-enname')].find(window.__rp.vis); return !!i && !i.value; })) { await ptr.tap(nm.x, nm.y); await page.keyboard.type('Tester'); await sleep(150); }
        if (nm || await ev(() => [...document.querySelectorAll('.scrim button, .win button')].some(b => b.offsetParent && /^ok, ok$/i.test(b.textContent.trim())))) await press('button', { re: /^(ok|ok, ok|enter|start)/i, soft: true, what: 'Enter game OK' });
        await sleep(500);
      }
      await page.waitForFunction(() => window.HOAPI && HOAPI.G, null, { timeout: 2000 }).catch(() => fail('the game did not start'));
      await sleep(700);
      const sk = await G(() => window.HOSKINS && HOSKINS.current); if (sk && sk !== job.skin) fail(`the game started in skin "${sk}", not "${job.skin}" (the New game window's skin choice)`);
      const r = await G(() => HOAPI.G && HOAPI.G.rules); if (r !== job.rules) fail(`the game started with rules "${r}", not "${job.rules}"`);
      // some skins ask for a name before the game (the Amiga's "Enter game")
      for (let i = 0; i < 3 && await aim('.am-enname', { soft: true, what: 'name field' }); i++) { await press('button', { re: /^(ok|ok, ok|enter|start)/i, soft: true, what: 'Enter game OK' }); await sleep(300); }
    });
    if (!await G(() => !!(window.HOAPI && HOAPI.G))) { R.status = 'FAIL'; throw new Error('__done'); }
    const info = await G(() => { const a = HOAPI, G = a.G, home = G.stars.find(s => s.owner === a.ME); return { home: home && home.id, waypoints: !!HO.feature(G, 'waypoints'), queue: !!HO.feature(G, 'buildQueue'), techBars: 0 }; });
    await step('intro-cards', async () => { await shot('start'); await drain('intro'); await sleep(200); await shot('after-intro'); await checkText('start screen'); });
    if (OS) await step('os-look', async () => { const o = await G(() => window.HOSKINS && HOSKINS.os); if (o !== OS) fail(`the game shows the look "${o}", not "${OS}"`); });
    // the Windows program's own dialogs (the dos skin, win31 look): each from its menu, looked at, closed as a person does
    if (OS === 'win31' && job.skin === 'dos') await step('win31-dialogs', async () => {
      for (const [menu, item, name] of [['File', /^About Ho!/, 'about'], ['Options', /^Set Battle Speed/, 'battle-speed'], ['Options', /^Auto Play/, 'auto-play'], ['Options', /^Set Polling Time/, 'polling-time'], ['Ships', /^List All Fleets/, 'fleets'], ['Galaxy', /^List All Explored Stars/, 'stars'], ['Galaxy', /^Compare Players/, 'compare']]) {
        if (await ev(() => !!document.querySelector('.scrim'))) await page.keyboard.press('Escape');
        // (the lists are the Windows dialogs with the DOS 2.0 rules only: another ruleset's list and chart are its own windows, and some have no Compare Players)
        const own = ['fleets', 'stars', 'compare'].includes(name) && !await ev((n) => { const r = HO.rules(HOAPI.G); return n === 'fleets' || (n === 'stars' ? !!(r.exploredList && r.exploredList.layout === 'text') : !!(r.compare && r.compare.style === 'win')); }, name);
        if (!await press('#menubar .mbtn', { re: new RegExp('^' + menu + '$'), what: menu + ' menu' })) continue;
        if (!await press('.dropdown button', { re: item, what: menu + ' > ' + item.source, soft: own })) { if (own) await page.keyboard.press('Escape'); continue; }
        await sleep(300);
        if (own) { for (let k = 0; k < 3 && await ev(() => !!document.querySelector('.scrim')); k++) { await page.keyboard.press('Escape'); await sleep(200); } continue; }
        if (!await ev(() => !!document.querySelector('.w31d'))) { fail(`${menu} > ${item.source} opened no Windows dialog`); continue; }
        await shot('win31-' + name, true); await checkText('win31 ' + name, '.w31d');
        if (name === 'about') await press('.w31d .w31pic', { what: 'the About box' }); else await press('.w31d button.w31b', { re: /^OK$/, what: name + ' OK' });
        await sleep(300); if (await ev(() => !!document.querySelector('.w31d'))) fail(`the ${name} dialog did not close`);
      }
    });

    // ============ 2. select the colony on the map ============
    const starPoint = async (id) => G(async (id) => { document.getElementById('map').scrollIntoView({ block: 'center', inline: 'nearest' }); const v = HOVIEW(), c = document.getElementById('map').getBoundingClientRect(), s = HOAPI.G.stars[id], kx = c.width / v.mapW, ky = c.height / v.mapH; return { x: c.left + (v.view.ox + s.x * v.view.s) * kx, y: c.top + (v.view.oy + ((window.HOTHEME || {}).mapUp ? HOAPI.G.H - s.y : s.y) * v.view.s) * ky }; }, id);
    // is a map point reachable: inside the window, and the map canvas is what is there
    const mapHit = (x, y) => G(([x, y]) => { if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) return 'off-screen'; let h = document.elementFromPoint(x, y);
      // (a floating window over the star, as 5.0.5's Message History: a person closes it by its close box, which the window names in data-rp-close)
      { const fw = h && h.closest && h.closest('[data-rp-close]'); const cb = fw && fw.querySelector(fw.dataset.rpClose); if (cb) { cb.click(); h = document.elementFromPoint(x, y); } }
      if (h && h.id === 'map') return ''; return 'covered by ' + window.__rp.desc(h); }, [x, y]);
    const clickStar = async (id, what, soft) => {
      const p = await starPoint(id); let m = await mapHit(p.x, p.y);
      if (m === 'off-screen') { await G((id) => { HOAPI.centerOn(id); HOAPI.draw(); }, id); await sleep(150); const q = await starPoint(id); p.x = q.x; p.y = q.y; m = await mapHit(p.x, p.y); } // (a person pans the map)
      // (a star under a box that stays put over the map, as the iOS iPad's graphs box or a picture: a person drags the map to bring it out; the DOS map below has its own way)
      if (m && /^covered/.test(m) && !await ev(() => !!document.querySelector('.dosbar'))) { await G((id) => { HOAPI.centerOn(id); HOAPI.draw(); }, id); await sleep(150); const q = await starPoint(id); p.x = q.x; p.y = q.y; m = await mapHit(p.x, p.y); }
      // (the DOS skin's map is a window onto the galaxy, as the program's: a star in its top corner lies under the End Turn button; a person scrolls with the bars or zooms out with the key the Galaxy menu shows, "-")
      for (let k = 0; k < 2 && m && /^covered/.test(m) && await ev(() => !!document.querySelector('.dosbar')); k++) { await page.keyboard.press(ZOOM_OUT); await sleep(250); const q = await starPoint(id); p.x = q.x; p.y = q.y; m = await mapHit(p.x, p.y); }
      if (m) { (soft ? warn : fail)(`${what}: the star at ${Math.round(p.x)},${Math.round(p.y)} is ${m}${soft ? ' (a person picks another star)' : ''}`); return false; }
      await ptr.tap(p.x, p.y); await sleep(250); return true;
    };
    await step('select-colony', async () => {
      await G((id) => { HOAPI.UI.sel = null; HOAPI.renderPanel(); HOAPI.draw(); }, info.home); // (start unselected: so the click has to do it)
      if (!await clickStar(info.home, 'your colony')) return;
      const sel = await G(() => HOAPI.UI.sel);
      // (the Mac 3.0.1 skin's year 2000 on a spiral or a cluster draws "Map will be created in 2010." and the lone colony: whether the original lets a person select the colony then is not settled, so no verdict)
      if (sel !== info.home && await G(() => window.HOMAC_VERSION === '3.0.1' && HOAPI.G.year === 2000 && !!HOAPI.G.opts && ['spiral', 'cluster'].includes(HOAPI.G.opts.shape))) { warn('3.0.1\'s year-2000 map ("Map will be created in 2010."): clicking the colony selected nothing; not settled whether the original does'); return; }
      if (sel !== info.home) fail(`clicking your colony selected star ${sel}, not ${info.home}`);
      await shot('colony-selected'); await checkText('colony selected');
    });

    // ============ 3. the budget and tech bars ============
    await step('drag-bars', async () => {
      let moved = 0, same = 0, total = 0;
      // (the iOS phone keeps the bars in the sidebar the $ and stars buttons open; the Palm skin's 160 x 160 screen behind its $ button)
      for (const opener of [null, '.ios-col [data-ios=dollar]', '.ios-col [data-ios=planet]', '.palmbtn[data-id="1403"]']) {
      if (opener) { if (await ev(() => document.querySelectorAll('#panel .track').length && [...document.querySelectorAll('#panel .track')].some(window.__rp.vis)) && !await ev(() => document.documentElement.classList.contains('skin-ios'))) break; if (!await press(opener, { soft: true, what: 'sidebar button', wait: 400 })) continue; }
      // (the Amiga: the spending window and Tech Spending are two windows, one in front of the other: the bars of the one behind are
      // out of reach until its depth gadget brings it forward, so only the front window's bars are a person's: window.__rp.front)
      await G(() => { window.__rp.front = (tr) => { if (!document.documentElement.classList.contains('amiga')) return true; let r = tr.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!h) { tr.scrollIntoView({ block: 'center', inline: 'nearest' }); r = tr.getBoundingClientRect(); h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); } /* (off the screen, the phone's column below the fold, had counted as in front) */ return !h || h === tr || tr.contains(h) || h.closest('.box') === tr.closest('.box'); }; });
      const n = await G(() => [...document.querySelectorAll('#panel .track')].filter(window.__rp.vis).filter(window.__rp.front).length);
      if (!n) continue; total += n;
      for (let i = 0; i < n; i++) {
        const t = await G((i) => { const tr = [...document.querySelectorAll('#panel .track')].filter(window.__rp.vis).filter(window.__rp.front)[i]; if (!tr) return null; tr.setAttribute('data-rp-bar', '1'); const fl = tr.querySelector('.fill'); const r = tr.getBoundingClientRect(), f = fl ? fl.getBoundingClientRect() : null; const vert = r.height > r.width * 1.5; return { vert, frac: f ? (vert ? f.height / r.height : f.width / r.width) : 0.5, tech: !!tr.closest('.tbar, .tech12, [class*=tech]') || !!(tr.parentElement && tr.parentElement.classList.contains('tbar')), label: ((tr.parentElement.querySelector('.blabel') || {}).textContent || '').trim() }; }, i);
        if (!t) continue;
        const a = await aim('[data-rp-bar]', { what: `bar "${t.label}"`, soft: false });
        // (the dragged bar's own fill, read while the finger is still down: it must follow the finger then, not only once let go; the DOS skin
        // drew the Tech bar moving while Savings was dragged, Jake 28 Nov 2026)
        const fillNow = () => G(() => { const tr = document.querySelector('[data-rp-bar]'), f = tr && tr.querySelector('.fill'); if (!f) return null; const r = tr.getBoundingClientRect(), q = f.getBoundingClientRect(); return r.height > r.width * 1.5 ? q.height / r.height : q.width / r.width; });
        const f0 = a ? await fillNow() : null; let fMid = null;
        if (!a) { await G(() => document.querySelectorAll('[data-rp-bar]').forEach(e => e.removeAttribute('data-rp-bar'))); continue; }
        const half = (t.vert ? a.h : a.w) / 2, c = [a.x, a.y], along = (f) => t.vert ? [c[0], c[1] + half - (f * 2 * half)] : [c[0] - half + f * 2 * half, c[1]]; // (a vertical bar grows upwards)
        const from = Math.max(0.05, Math.min(0.95, t.frac)), to = t.frac < 0.5 ? 0.85 : 0.15, s0 = await state();
        const over = t.vert ? [c[0], c[1] - half - 40] : [c[0] + half + 40, c[1]], under = t.vert ? [c[0], c[1] + half + 40] : [c[0] - half - 40, c[1]];
        await ptr.drag([along(from), ...lerp(along(from), along(to), 5).slice(1), over, under, along(to)], 60, async () => { for (let k = 0; k < 6; k++) { fMid = await fillNow(); if (fMid == null || Math.abs(fMid - to) <= 0.15) break; await sleep(100); } } /* (read again while the last moves are still being handled: a loaded machine read the swing past the bar's end, 0%, the Gemini skin's two false alarms) */); await sleep(120);
        await G(() => document.querySelectorAll('[data-rp-bar]').forEach(e => e.removeAttribute('data-rp-bar')));
        const s1 = await state(); if (s1 !== s0) moved++; else { same++; warn(`dragging bar "${t.label}" changed nothing (it may be locked)`); }
        if (s1 !== s0 && f0 != null && fMid != null && Math.abs(fMid - to) > 0.15) warn(`dragging bar "${t.label}": while held at ${Math.round(to * 100)}% along, its fill showed ${Math.round(fMid * 100)}% (another bar's value?)`);
        await G(() => { const s = HOAPI.G.stars.find(s => s.owner === HOAPI.ME); if (s && !HOAPI.UI.sel) { HOAPI.UI.sel = s.id; HOAPI.renderPanel(); } });
        if (R.fails.length && /pageerror|console/.test([...errs].join())) break;
      }
      }
      // (bars drawn on a canvas, the Mac 3.0.1 skin's panes: the canvas lists them in data-bars, in its own pixels, data-w x data-h)
      if (!total) {
        // (each bar found afresh, its canvas scrolled into view first, as a person scrolls the panel to it: a drag redraws the canvas)
        const where = (k) => G((k) => { const cs = [...document.querySelectorAll('#panel canvas[data-bars]')].filter(window.__rp.vis); let n = k; for (const c of cs) { const L = JSON.parse(c.dataset.bars); if (n >= L.length) { n -= L.length; continue; } c.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = c.getBoundingClientRect(), kx = r.width / +c.dataset.w, ky = r.height / +c.dataset.h, b = L[n]; return { x: r.left + (b.x + b.w / 2) * kx, y: r.top + (b.y + b.h / 2) * ky, half: (b.vert ? b.h * ky : b.w * kx) / 2, vert: b.vert, frac: b.frac, label: b.label }; } return null; }, k);
        for (let k = 0; ; k++) {
          const t = await where(k); if (!t) break; await sleep(100);
          total++;
          const c = [t.x, t.y], half = t.half, along = (f) => t.vert ? [c[0], c[1] + half - (f * 2 * half)] : [c[0] - half + f * 2 * half, c[1]];
          const from = Math.max(0.05, Math.min(0.95, t.frac)), to = t.frac < 0.5 ? 0.85 : 0.15, s0 = await state();
          await ptr.drag([along(from), ...lerp(along(from), along(to), 5).slice(1), along(to)]); await sleep(120);
          const s1 = await state(); if (s1 !== s0) moved++; else { same++; warn(`dragging bar "${t.label}" changed nothing (it may be locked)`); }
          await G(() => { const s = HOAPI.G.stars.find(s => s.owner === HOAPI.ME); if (s && !HOAPI.UI.sel) { HOAPI.UI.sel = s.id; HOAPI.renderPanel(); } });
        }
      }
      if (!total) { fail('no budget or tech bars are visible in the panel (and no button opens them)'); return; }
      // (the Palm skin's screen: back to the map with G, as a person does)
      if (await ev(() => document.documentElement.classList.contains('palmmoney'))) await press('.palmbtn[data-id="1405"]', { soft: true, what: 'the Palm G button', wait: 200 });
      if (!moved) fail(`none of the ${total} bars changed anything when dragged`);
      note(`${moved}/${total} bars moved`); await shot('bars-dragged'); await checkText('after dragging bars');
      const bsum = await G(() => { const b = HOAPI.me().budget; return (b.tech || 0) + (b.savings || 0) + Object.values(b.col || {}).reduce((a, x) => a + x, 0); });
      if (bsum < 0.97 || bsum > 1.03) warn(`the budget shares add up to ${bsum.toFixed(3)} after dragging`);
    });
    if (errs.size) { for (const e of errs) fail(e); errs.clear(); }

    const endTurn = async (what) => {
      const t0 = await G(() => HOAPI.G.turn);
      // a message that covers the End Turn button goes by itself in a few seconds, and a person waits for it (the route hint "Click the stars to visit..." at 844 x 390 in the Mac 3.0.1 skins covers it)
      await ev(() => document.querySelector('.toast') ? new Promise(r => { const i = setInterval(() => { if (!document.querySelector('.toast')) { clearInterval(i); r(); } }, 100); setTimeout(r, 4500); }) : 0);
      // the clock, or the skin's own End Turn button (a person finds it on screen)
      let ok = false; for (const sel of ['button.clock', '.clock', '.ios-endt', '.ios-end']) { if (await press(sel, { soft: true, what: 'End Turn clock', wait: 100 })) { ok = true; break; } }
      if (!ok) ok = await press('button, [role=button]', { re: /^end\s*turn/i, soft: true, what: 'End Turn button', wait: 100 });
      // a version with no End Turn on screen (1.0: File > End Turn; js/skins/mac10/ten.js endTurnShown): the menu command, as a person ends it
      if (!ok && await menuBarOn()) {
        const names = await ev(() => [...document.querySelectorAll('#menubar .mbtn')].map(b => b.textContent.trim()));
        for (let m = 0; m < names.length && !ok; m++) {
          if (!await press('#menubar .mbtn', { nth: m, what: 'menu ' + names[m], soft: true, wait: 200 })) continue;
          ok = await press('#menubar .dropdown.open [role=menuitem]:not([disabled])', { re: /^end\s*turn\b(?!.*switch)/i, soft: true, what: 'End Turn menu item', wait: 100 });
          if (!ok) await ev(() => document.body.click());
        }
      }
      if (!ok) { fail('no End Turn control found on screen'); return false; }
      // a question the program asks at End Turn, answered with its default button (the Mac 3.0.1 skins' play-alone alert, ALRT 3230: "Continue";
      // its other button, Wait, leaves the turn unended, so a person who wants to play presses Continue)
      await sleep(250); await press('.dl20 .def20', { soft: true, what: 'End Turn question (default button)', wait: 150 });
      // (the Windows 3.1 look's same question, ALERT 3230 in WINHO.EXE: "Continue" is the program's rightmost button, the leftmost, Wait, drawn as the default; docs/status-win31.md)
      await press('.w31alert button', { re: /^continue$/i, soft: true, what: 'End Turn question (Continue)', wait: 150 });
      // (and the DOS look's, the same alert in DOSHO.EXE: Wait drawn as the default, Continue the right button)
      await press('.dd-alert .dd-btn', { re: /^continue$/i, soft: true, what: 'End Turn question (DOS Continue)', wait: 150 });
      // (and the Amiga's, playAloneAsk in js/skins/amiga/ui.js: "Nope" the default, "Yep", the left one, plays)
      await press('.am-wask3 .am-abtn2 button', { nth: 0, soft: true, what: 'End Turn question (Amiga, Yes)', wait: 150 });
      for (let i = 0; i < 40; i++) { await sleep(150); if ((await G(() => HOAPI.G.turn)) !== t0) break; await drain('end turn'); }
      // (the Palm skin's " Processing Turn…" box, held 2 seconds as the Palm holds it: a person waits for it to go)
      await ev(() => new Promise(r => { const t = Date.now(), i = setInterval(() => { if (!document.documentElement.classList.contains('palmbusy') || Date.now() - t > 5000) { clearInterval(i); r(); } }, 100); }));
      await sleep(200); await drain(what || 'end turn');
      const t1 = await G(() => HOAPI.G.turn); if (t1 === t0 && !(await G(() => HOAPI.G.over))) { fail('End Turn did nothing (turn stays ' + t0 + ')'); return false; }
      return true;
    };
    // ============ 4. Build: queue / buy a ship ============
    const BUILD_RE = /^\s*(build|buy|ships?(?! power)|construct)\b|build ships/i; // (not 5.0.5's graph button "Ship Power": js/skins/mac5)
    await step('build', async () => {
      // (the 301 and Mac 4.0.5 rules start with $0 savings: the Build window then offers nothing to buy. A person ends a turn first, so the budget's savings share is paid in)
      if (await G(() => Math.round(HOAPI.me().savings || 0)) <= 0 && await G(() => HOAPI.G.turn) <= 1) { if (await endTurn('earning savings')) note('savings were $0 at the start: ended a turn first'); }
      await G((id) => { HOAPI.UI.sel = id; HOAPI.renderPanel(); HOAPI.draw(); }, info.home); await sleep(150);
      const s0 = await state(); await mark(); let how = '';
      const sels = ['#panel button', '.ios-pb-build, .ios-col [data-ios=build], .ios-rbtn[data-ios*=build]', '.ios-pb button, .ios-round button'];
      for (const sel of sels) { if (await press(sel, { re: BUILD_RE, soft: true, what: 'Build button' })) { how = 'button'; if ((await dialogs()).length) break; how = ''; } }
      if (!(await dialogs()).length) { const p = await starPoint(info.home); if (!await mapHit(p.x, p.y)) { await ptr.dbl(p.x, p.y); await sleep(500); if ((await dialogs()).length) how = 'double-click on the colony'; } }
      if (!(await dialogs()).length) { how = await menuOpen(/^(build|ships?\b.*build|buy)/i, ['Ships', 'Ship', 'Colony', 'Planet', 'Galaxy']); }
      if (!(await dialogs()).length) { fail('no way found to open Build (no Build button, double-click on the colony or Ships menu item opened a window)'); return; }
      note('build via ' + how); await sleep(300);
      const top = await checkTop('Build window'); await shot('build-open'); await checkText('Build window');
      // (the Palm skin's own Build Ships form, drawn on its screen: a person taps its Build button, 123 + 16, 135 + 6 in Palm pixels)
      if (await ev(() => !!document.querySelector('.palmformhit[data-form=build]'))) {
        const b = await ev(() => { const m = document.getElementById('main').getBoundingClientRect(), pp = +getComputedStyle(document.documentElement).getPropertyValue('--pp'); return { x: m.left + 139 * pp, y: m.top + 141 * pp }; });
        await ptr.tap(b.x, b.y); await sleep(400); await shot('build-done');
        const s1 = await state(); if (s1 === s0) fail('Build: nothing changed after the Palm form\'s Build'); return;
      }
      // buy or queue: the first "+" / item, then a confirm if there is one
      let did = false;
      for (const [sel, re] of [['.win button, .ios-gdlg button, .ios-remake button', /^\+$|^add$|^buy$/i], ['.ios-gdlg .ios-bitem, .ios-remake .ios-bitem', null], ['.am-wyard .am-ytype', null], ['.m5blist .m5brow', null], ['.win .li, .win li', 'dbl'], ['.win .drow, .win tr', null], ['.win .dd-type', null], ['.win .w31olist [role=option]', null]]) {
        if (re === 'dbl') { const a = await aim(sel, { soft: true, what: 'ship type in the list', nth: 99 }); if (!a) continue; await ptr.tap(a.x, a.y); await sleep(150); await ptr.dbl(a.x, a.y); await sleep(300); did = true; break; } // (a list: double-click a type to queue it)
        const a = await aim(sel, { re, soft: true, what: 'add a ship' }); if (!a) continue;
        await ptr.tap(a.x, a.y); await sleep(200); did = true;
        if (/w31olist/.test(sel)) { await ptr.dbl(a.x, a.y); await sleep(300); } // (the Windows 3.1 list takes a ship by a double click)
        // a second ship of another design (a second fleet: one to send, one to plan a route for)
        if (a.n > 1) { const b = await aim(sel, { re, soft: true, what: 'add a second ship', nth: Math.min(4, a.n - 1) }); if (b) { await ptr.tap(b.x, b.y); await sleep(200); } }
        break;
      }
      if (!did) warn('nothing like a "+"/ship row found in the Build window');
      await sleep(250); await shot('build-ship-chosen');
      if (!await press('.win button, .ios-gdlg button, .ios-remake button', { re: /^(ok|ok, ok|done|build|buy|queue|add|yes|apply|✓)$/i, soft: true, what: 'Build OK', wait: 350 })) await press('.ios-gdlg .ios-bcheck, .ios-remake .ios-bcheck, .ios-bcheck', { soft: true, what: 'Build check mark', nth: 99, wait: 350 });
      await closeAll('Build window');
      const s1 = await state(); if (s1 === s0) fail('Build: nothing changed (no ship queued or bought, no money spent) after choosing a ship and pressing OK');
      await shot('build-done');
    });
    // a window opened by a menu or toolbar: used by Build and by the menu sweep
    async function menuOpen(re, wantMenus) {
      if (!await menuBarOn()) return '';
      const names = await ev(() => [...document.querySelectorAll('#menubar .mbtn')].map(b => b.textContent.trim()));
      for (let m = 0; m < names.length; m++) {
        if (wantMenus && !wantMenus.some(w => names[m].toLowerCase().startsWith(w.toLowerCase())) && !/^ho/i.test(names[m])) continue;
        if (!await press(`#menubar .mbtn`, { nth: m, what: 'menu ' + names[m], soft: true, wait: 200 })) continue;
        const ok = await press('#menubar .dropdown.open [role=menuitem]:not([disabled])', { re, soft: true, what: 'menu item', wait: 350 });
        if (ok && (await dialogs()).length) return 'menu ' + names[m];
        await ev(() => document.body.click());
      }
      return '';
    }
    async function menuBarOn() {
      if (await ev(() => [...document.querySelectorAll('#menubar .mbtn')].some(window.__rp.vis))) return true;
      // the Amiga: the screen's title bar shows its menus while the pointer is on it (a person points at the bar; a finger taps it)
      if (await ev(() => !!document.querySelector('html.amiga #menubar'))) {
        const r = await ev(() => { const b = document.getElementById('menubar').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
        if (job.touch) await ptr.tap(r[0], r[1]); else await page.mouse.move(r[0], r[1]);
        await sleep(150);
        if (await ev(() => [...document.querySelectorAll('#menubar .mbtn')].some(window.__rp.vis))) return true;
      }
      // iOS and Android: the gear, then More menus
      if (await press('.ios-gear', { soft: true, what: 'gear', wait: 300 })) { if (await press('.ios-amx', { soft: true, what: 'More menus', wait: 300 })) { /* continues */ } }
      return await ev(() => [...document.querySelectorAll('#menubar .mbtn')].some(window.__rp.vis));
    }

    // ============ 5. send a fleet ============
    // make sure a fleet of yours is at home (queue rulesets build at End Turn)
    const myFleet = () => G(() => { const a = HOAPI, G = a.G, h = G.stars.find(s => s.owner === a.ME); const f = G.fleets.find(f => f.owner === a.ME && f.star === h.id && f.dest == null && f.to == null && !f.sat && Object.values(f.ships || {}).some(n => n > 0)); return f ? { id: f.id, star: f.star, fuel: f.fuel } : null; });
    await step('get-a-fleet', async () => { for (let i = 0; i < 3 && !(await myFleet()); i++) { if (i && !await endTurn('waiting for ships')) break; } if (!(await myFleet())) warn('no fleet of yours at home (nothing was built, or it is not here yet)'); });
    let sent = null;
    await step('send-fleet', async () => {
      const f = await myFleet(); if (!f) { warn('skipped: no fleet to send'); return; }
      await G((id) => { HOAPI.UI.sel = HOAPI.G.fleets.find(x => x.id === id).star; HOAPI.UI.selFleet = null; HOAPI.renderPanel(); HOAPI.draw(); }, f.id); await sleep(150);
      // (3.0.1 and 4.0.5 select the star's first fleet, RecalcFleetsAtNewStar; with more than one there, as a Novice start has, a person clicks the
      // fleet's row in the pane first: the pane is a canvas, so the row's click is made here)
      // (and where several fleets share a star and only one has a handle on the map, 1.2's, the same: the person picks the row first)
      await G((id) => { const U = HOAPI.UI; if ((U.selFleet != null && U.selFleet !== id) || ((U.dots || []).length && !(U.dots || []).some(d => d.f === id))) { U.selFleet = id; HOAPI.renderPanel(); HOAPI.draw(); } }, f.id); await sleep(100);
      // stars in reach, nearest first, that a person can see and click
      const cand = await G((fid) => { const a = HOAPI, G = a.G, f = G.fleets.find(x => x.id === fid); return G.stars.filter(s => s.id !== f.star && HO.starDist(G, f.star, s.id) <= f.fuel).sort((x, y) => HO.starDist(G, f.star, x.id) - HO.starDist(G, f.star, y.id)).slice(0, 40).map(s => s.id); }, f.id);
      if (!cand.length) { warn('no star within the fleet\'s fuel'); return; }
      // open the fleet list the skin's way (iOS: the move button / Fleets dialog), where it has one
      if (job.touch) await press('.ios-pb-move', { soft: true, what: 'move button', wait: 300 });
      // where to pick the fleet up: iOS's dialog row, else the fleet's dot on the map
      let src = null; const tryRow = async () => { const r = await G((fid) => { /* (the row of the fleet under test: 405 and mac405 start with three fleets at home, and the first row is not always this one) */ const ok = (x) => { if (!window.__rp.vis(x)) return false; const q = x.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return !!e && x.contains(e); }; /* (a row a person can press: on screen and nothing over its middle; 405 and mac405 start with three fleets and the list's last row can lie under the HUD or a message) */ const all = [...document.querySelectorAll('.ios-fdl .frow')].filter(ok), r = all.find(x => +x.dataset.fleet === fid) || all.find(x => HOAPI.G.fleets.some(g => g.id === +x.dataset.fleet && g.owner === HOAPI.ME && g.star === HOAPI.G.fleets.find(h => h.id === fid).star && g.dest == null && g.to == null && !g.sat)); if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: +r.dataset.fleet }; }, f.id); return r; };
      src = await tryRow();
      // (the iPad's Fleets box sits beside the star, so with the star at the map's edge it runs off the screen: a person drags the map to bring the star in)
      if (!src && await ev(() => !!document.querySelector('.ios-fd:not([hidden]) .frow'))) { await G((id) => { HOAPI.centerOn(id); HOAPI.draw(); }, f.star); await sleep(300); src = await tryRow(); if (src) note('the star moved to the middle to reach its Fleets box'); }
      const dotSrc = () => G((fid) => { document.getElementById('map').scrollIntoView({ block: 'center', inline: 'nearest' }); const UI = HOAPI.UI, c = document.getElementById('map').getBoundingClientRect(), v = HOVIEW(), kx = c.width / v.mapW, ky = c.height / v.mapH; const d = (UI.dots || []).find(d => d.f === fid); return d ? { x: c.left + (d.x + d.w / 2) * kx, y: c.top + (d.y + d.h / 2) * ky, id: fid, dot: true } : null; }, f.id);
      if (!src) { src = await dotSrc(); }
      let fid = f.id; if (src && !src.dot && src.id != null && src.id !== f.id) { fid = src.id; note(`fleet ${f.id}'s row is not reachable: tested with fleet ${fid}'s`); }
      // (3.0.1's and 4.0.5's own rules, 301 and mac405: no handle on the map, the fleet is dragged from its star itself: a press on the star starts the drag, mac12/ui.js starDrag301)
      if (!src && await G(() => ['301', 'mac405'].includes(HO.rules(HOAPI.G).id))) { const sp = await starPoint(f.star); if (sp && !(await mapHit(sp.x, sp.y))) { src = { x: sp.x, y: sp.y, id: f.id }; note('3.0.1/4.0.5 rules: no fleet handle, dragged from the star'); } }
      // (the DOS skin's map is a window onto the galaxy: a fleet's dot at the map's edge hangs outside it or under the menu bar; a person zooms out with the key the Galaxy menu shows, "-")
      const edge = () => ev(([x, y]) => { const c = document.getElementById('map').getBoundingClientRect(); return x > c.right - 22 || y > c.bottom - 22 || y < c.top + 8 || x < c.left + 8; }, [src.x, src.y]); // (a touch within a few pixels of the scroll bars goes to the bar, as a finger's would: a person brings the fleet in from the edge)
      for (let k = 0; k < 3 && src && src.dot && ((await mapHit(src.x, src.y)) || await edge()) && await ev(() => !!document.querySelector('.dosbar')); k++) { await page.keyboard.press(ZOOM_OUT); await sleep(250); src = await dotSrc(); }
      if (!src) { fail('no way to pick up the fleet: no row in a fleet dialog and no fleet dot on the map'); await shot('no-fleet-handle'); return; }
      const sh = await mapHit(src.x, src.y); if (src.dot && sh) fail(`the fleet's dot at ${Math.round(src.x)},${Math.round(src.y)} is ${sh}`);
      let tgt = null, close = false;
      // (a map window with every star in reach outside it or under another window, the Amiga's small one with Reports over its corner: a person zooms out, "-")
      for (let k = 0; k < 4 && !tgt; k++) {
      if (k && close && src.dot) { await page.mouse.move(src.x, src.y); for (let w = 0; w < 3; w++) { await page.mouse.wheel(0, -240); await sleep(120); } await sleep(250); src = await dotSrc(); if (!src) break; close = false; } // (stars in reach only a few pixels from the fleet, on a galaxy fitted to a phone: a person zooms in on it)
      else if (k) { if (!src.dot || !await ev(() => !!document.querySelector('.dosbar, html.amiga #mapwrap'))) break; await page.keyboard.press(ZOOM_OUT); await sleep(300); src = await dotSrc(); if (!src) break; }
      for (const id of cand) { const p = await starPoint(id); const m = await mapHit(p.x, p.y); const fd = await G(([x, y]) => { const e = document.querySelector('.ios-fd'); if (!e) return false; const r = e.getBoundingClientRect(); return x > r.left - 30 && x < r.right + 30 && y > r.top - 30 && y < r.bottom + 30; }, [p.x, p.y]); if (!m && !fd && Math.hypot(p.x - src.x, p.y - src.y) >= 30) { tgt = { id, ...p }; break; } if (!m && !fd) close = true; } } // (a star under the fleet's own dot, a few pixels away, cannot be dragged to: the drag would not pass the click's slop; a person takes another star)
      if (!tgt) { fail('every star in reach is off-screen or covered by the interface: ' + cand.slice(0, 4).join(',')); await shot('no-target'); return; }
      await shot('fleet-before-drag');
      await G(() => { window.__pe = []; const m = document.getElementById('map'); for (const t of ['pointerdown','pointermove','pointerup','pointercancel']) m.addEventListener(t, (e) => { if (window.__pe.length < 12 || t !== 'pointermove') window.__pe.push([t, e.pointerType, e.isTrusted, Math.round(e.offsetX), Math.round(e.offsetY)].join(' ')); }, true); });
      let pts = [[src.x, src.y], [src.x + (tgt.x - src.x) * 0.05, src.y + (tgt.y - src.y) * 0.05 - 6], ...lerp([src.x, src.y], [tgt.x, tgt.y], 14).slice(1)];
      // mid-drag screenshot: down and move, look, then drop
      if (cdp) { pts = await tp(pts); const t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: p[0], y: p[1] }] }); await t('touchStart', pts[0]); for (const p of pts.slice(1)) { await t('touchMove', p); await sleep(20); } await sleep(200); await shot('fleet-dragging'); await t('touchEnd'); }
      else { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const p of pts.slice(1)) { await page.mouse.move(p[0], p[1]); await sleep(15); } await sleep(200); await shot('fleet-dragging'); await page.mouse.up(); }
      await sleep(350);
      const dest = await G((fid) => { const x = HOAPI.G.fleets.find(f => f.id === fid); return x ? (x.dest != null ? x.dest : x.to) : null; }, fid);
      if (dest !== tgt.id) { const pe = await G(() => window.__pe).catch(() => null); const dbg = await G(([fid, tid]) => { window.__dbg = [window._dosTouch, window.HOSKINS && HOSKINS.current, document.documentElement.className]; const x = HOAPI.G.fleets.find(q => q.id === fid); return { dbg: window.__dbg, dots: (HOAPI.UI.dots || []).filter(d => d.f === fid), sel: HOAPI.UI.sel, drag: !!HOAPI.UI.drag, hover: HOAPI.UI.hover, dist: x && x.star != null ? HO.starDist(HOAPI.G, x.star, tid) : null, fuel: x && x.fuel, view: HOVIEW().view, mapW: HOVIEW().mapW, mapH: HOVIEW().mapH }; }, [f.id, tgt.id]).catch(() => null); fail(`dragging the fleet to star ${tgt.id} left its destination at ${dest} (events ${JSON.stringify(pe)}; from ${Math.round(src.x)},${Math.round(src.y)} to ${Math.round(tgt.x)},${Math.round(tgt.y)}; ${JSON.stringify(dbg)})`); await shot('fleet-not-sent'); return; }
      sent = { id: fid, to: tgt.id }; note(`fleet ${fid} sent to star ${tgt.id}${src.dot ? ' (dot)' : src.id === f.id && src.x === undefined ? '' : ' (dialog or star)'}`); await shot('fleet-sent');
    });
    // ============ 6. End Turn x N; the fleet moves and arrives ============
    const arrived = (fid, to) => G(([fid, to]) => { const f = HOAPI.G.fleets.find(x => x.id === fid); return f ? f.star === to : 'gone'; }, [fid, to]);
    await step('end-turns', async () => {
      for (let i = 1; i <= Math.max(1, TURNS - 1); i++) {
        if (!await endTurn('turn ' + i)) break;
        if (i === 1) await shot('after-turn-1');
        if (sent && (await arrived(sent.id, sent.to)) === true && !sent.arrivedAt) { sent.arrivedAt = i; note(`fleet arrived after ${i} turn(s)`); }
      }
      if (sent) { const f = await G(([fid]) => { const x = HOAPI.G.fleets.find(f => f.id === fid); return x ? { star: x.star, to: x.to, dest: x.dest, from: x.from } : null; }, [sent.id]); const st = await arrived(sent.id, sent.to);
        if (st !== true) { if (!f) warn('the sent fleet is gone (merged, destroyed or colonised)'); else if (f.to == null && f.dest == null) fail(`the fleet sent to star ${sent.to} is at ${f.star} with no destination after ${TURNS - 1} turns (it did not move)`); else note(`fleet still travelling after ${TURNS - 1} turns`); } }
      await shot('after-turns'); await checkText('after turns');
    });
    // ============ 7. plan a route; End Turn WITHOUT Done; the route must not be lost ============
    await step('plan-route', async () => {
      const f = await G(() => { const a = HOAPI, G = a.G; const f = G.fleets.find(f => f.owner === a.ME && f.dest == null && f.to == null && !f.sat && Object.values(f.ships || {}).some(n => n > 0)); return f ? { id: f.id, star: f.star } : null; });
      if (!f) { note('no idle fleet to plan a route for'); return; }
      await closeAll('before plan route');
      // (start unselected, as select-colony does: on a touch screen a tap on the star that is already selected is the iOS original's "deselect after 0.5 s" (TOUCH.HOLD), and the fleet's row would be gone)
      await G(() => { HOAPI.UI.sel = null; HOAPI.UI.selFleet = null; HOAPI.renderPanel(); HOAPI.draw(); });
      if (!await clickStar(f.star, 'the fleet\'s star')) return;
      // pick the fleet: its row in the panel (or the app's dialog)
      // (Mac 5.0.5 hides the star panel with the fleet rows in it, as the program has none: its fleets are chosen on the map)
      const rowShown = await ev(() => [...document.querySelectorAll('#panel .frow, .ios-fdl .frow, .ios-fd .frow')].some(r => r.getBoundingClientRect().width > 0));
      if (rowShown) await press('#panel .frow, .ios-fdl .frow, .ios-fd .frow', { soft: true, what: 'fleet row', wait: 250 });
      else note('this skin shows no fleet rows');
      let sel = await G(() => HOAPI.UI.selFleet); if (sel !== f.id) { if (rowShown) warn(`clicking the fleet's row selected fleet ${sel}, not ${f.id}`); await G((id) => { HOAPI.UI.selFleet = id; HOAPI.renderPanel(); HOAPI.draw(); }, f.id); }
      if (!await press('#panel button, .ios-pb button, .ios-fd button, .ios-fdl button, .win button', { re: /plan route|route/i, soft: true, what: 'Plan route button', wait: 300 })) { note(info.waypoints ? 'this skin offers no Plan route button' : 'no Plan route in this ruleset'); return; }
      const cand = await G((fid) => { const G = HOAPI.G, f = G.fleets.find(x => x.id === fid); return G.stars.filter(s => s.id !== f.star && HO.starDist(G, f.star, s.id) <= Math.min(HO.fleetMaxRange(G, f), f.fuel != null && f.fuel > 0 ? f.fuel : Infinity)).sort((x, y) => HO.starDist(G, f.star, x.id) - HO.starDist(G, f.star, y.id)).slice(0, 10).map(s => s.id); }, f.id);
      if (!cand.length) { if (!await G(() => !!HOAPI.UI.route)) fail('Plan route… was pressed and started no route plan (no HOAPI.UI.route)'); note('no star within the idle fleet\'s fuel: nothing to plan a route to'); await press('#routebar button', { re: /cancel/i, soft: true, what: 'Cancel route', wait: 250 }); await closeAll('plan route'); return; }
      let stops = 0; for (const id of cand) { if (stops >= 2) break; if (await clickStar(id, 'route stop', true)) stops++; }
      await shot('route-planned'); const r = await G(() => HOAPI.UI.route ? { n: HOAPI.UI.route.stops.length } : null);
      if (!r) { fail('Plan route… was pressed and started no route plan (no HOAPI.UI.route)'); return; } // (a warning until 12 Dec 2026, which hid the iOS skin's dead copied buttons: js/skins/ios/ui.js wireCopy)
      if (!r.n) { fail('clicking stars while planning a route added no stops'); return; }
      // End Turn, not Done
      if (!await endTurn('route turn')) return;
      const kept = await G((fid) => { const f = HOAPI.G.fleets.find(x => x.id === fid); return f ? { to: f.to, dest: f.dest, path: (f.path || []).length } : 'gone'; }, f.id);
      if (kept !== 'gone' && kept.to == null && kept.dest == null && !kept.path) fail('the planned route was lost at End Turn: the fleet has no orders and did not leave (Done was not pressed)');
      else note('route kept over End Turn');
      if (await G(() => !!HOAPI.UI.route)) fail('the Plan route bar is still open after End Turn');
      await shot('route-after-endturn');
    });
    if (errs.size) { for (const e of errs) fail(e); errs.clear(); }

    // ============ 8. every menu item / command: open, close with its button, open, close with Escape ============
    await step('menus', async () => {
      await G(() => { const a = HOAPI, s = a.G.stars.find(x => x.owner === a.ME); if (s) { a.UI.sel = s.id; a.centerOn(s.id); a.renderPanel(); a.draw(); } });
      await closeAll('before the menus');
      const SKIP = /^(new game|exit|quit|import|export|open|revert|auto-play|autoplay|force end|end turn|manual|spaceward ho|close|save\b|how to play|main menu)/i;
      const rx = (t) => new RegExp('^\\s*' + t.slice(0, 32).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); // (cut before escaping: a cut in the middle of an escape threw; the key text at the end is not part of the match)
      // the surfaces a person finds commands on: a menu bar's menus, or the iOS/Android gear's strip
      const surfaces = [];
      if (await menuBarOn()) { const names = await ev(() => [...document.querySelectorAll('#menubar .mbtn')].map(b => b.textContent.trim())); names.forEach((n, m) => surfaces.push({ name: n, itemSel: '#menubar .dropdown.open [role=menuitem]', list: () => ev(() => [...document.querySelectorAll('#menubar .dropdown.open [role=menuitem]')].map(x => ({ t: x.textContent.replace(/⌘.*/, '').trim(), off: x.disabled || x.getAttribute('aria-disabled') === 'true', chk: x.classList.contains('check') }))), open: async () => { await ev(() => document.body.click()); if (!await menuBarOn()) return false; return await press('#menubar .mbtn', { nth: m, what: 'menu ' + n, wait: 200 }); } })); }
      else if (await aim('.ios-gear', { soft: true, what: 'gear' })) surfaces.push({ name: 'gear', itemSel: '.ios-am .ios-ami', list: () => ev(() => [...document.querySelectorAll('.ios-am .ios-ami')].filter(window.__rp.vis).map(x => ({ t: x.textContent.trim(), off: x.disabled, chk: false }))), open: async () => { if (await ev(() => !!document.querySelector('.ios-am.open'))) return true; await closeAll('gear'); return await press('.ios-gear', { what: 'gear', wait: 350 }); } });
      if (!surfaces.length) { fail('no menu bar and no gear to open the commands from'); return; }
      let tried = 0, opened = 0, byBtn = 0, byEsc = 0, noBtn = [];
      for (const sf of surfaces) {
        if (timedOut()) break;
        if (!await sf.open()) continue;
        const items = await sf.list(); let k = 0;
        for (const it of items) {
          if (timedOut()) break;
          if (it.off || it.chk || !it.t || SKIP.test(it.t)) continue;
          const label = `${sf.name} > ${it.t}`; const idx = k++; tried++;
          await closeAll(label); await ev(() => document.querySelector('.toast') ? new Promise(r => { const i = setInterval(() => { if (!document.querySelector('.toast')) { clearInterval(i); r(); } }, 100); setTimeout(r, 4500); }) : 0); /* (a person waits for a message that covers the menu to go) */ if (!await sf.open()) continue;
          const before = await state(); await mark();
          const ok = await press(sf.itemSel, { re: rx(it.t), what: `menu item "${label}"`, wait: 330 });
          if (!ok) { await ev(() => document.body.click()); continue; }
          if (!(await dialogs()).length) continue;
          opened++; await checkTop(`"${label}"`);
          const bug = await ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; return /unexpected happened/i.test(d.textContent) ? d.textContent.trim().replace(/\s+/g, ' ').slice(0, 160) : ''; }); if (bug) fail(`"${label}" opened the game's bug window: ${bug}`);
          if (opened <= 14 || idx === 0) await shot('win-' + it.t.slice(0, 18)); await checkText(`"${label}"`);
          const first = THOROUGH || idx % 2 === 0 ? 'btn' : 'esc';
          const r = await closeWith(first);
          if (r === 'nobutton' && first === 'btn') { noBtn.push(label); if ((await dialogs()).length) { const r2 = await closeWith('esc'); if (r2 === 'closed') byEsc++; else { fail(`"${label}": a window will not close (no close button found, Escape: ${r2})`); await shot('stuck'); await closeAll(label); } } }
          else if (r === 'closed') first === 'btn' ? byBtn++ : byEsc++;
          else if (r === 'stuck') { const r2 = await closeWith(first === 'btn' ? 'esc' : 'btn'); if (r2 !== 'closed') { fail(`"${label}": a window will not close (${first}: stuck, other way: ${r2})`); await shot('stuck'); await closeAll(label); } else warn(`"${label}": ${first === 'btn' ? 'its close button' : 'Escape'} does not close it, the other way does`); }
          await closeAll(label);
          if (THOROUGH && await sf.open()) { await mark(); if (await press(sf.itemSel, { re: rx(it.t), soft: true, wait: 330 }) && (await dialogs()).length) { const r3 = await closeWith('esc'); if (r3 !== 'closed') fail(`"${label}": Escape does not close it`); byEsc++; } await closeAll(label); }
          if (errs.size) { for (const e of errs) fail(`after "${label}": ${e}`); errs.clear(); }
        }
        await ev(() => document.body.click());
      }
      note(`menus: ${tried} commands, ${opened} windows (${byBtn} closed by button, ${byEsc} by Escape)`);
      if (noBtn.length) warn(`windows with no findable close button: ${noBtn.slice(0, 5).join('; ')}${noBtn.length > 5 ? ' (+' + (noBtn.length - 5) + ')' : ''}`);
    });

    // ============ 8b. Preferences with modern conveniences on: every remake option is there ============
    await step('prefs-options', async () => {
      await closeAll('before prefs');
      const openPrefs = async () => { await mark(); let how = await menuOpen(/^preferences/i, null); if (!(await dialogs()).length && (await ev(() => !!document.querySelector('.ios-am.open')) || await press('.ios-gear', { soft: true, what: 'gear', wait: 350 }))) await press('.ios-am .ios-ami', { re: /^preferences/i, soft: true, what: 'Preferences', wait: 350 }); return (await dialogs()).length > 0; };
      if (!await openPrefs()) { warn('no Preferences window found to check'); return; }
      const modernBox = async () => ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; const c = [...d.querySelectorAll('label.chk')].find(x => /Modern conveniences/i.test(x.textContent)); if (!c) return null; const i = c.querySelector('input'); i.setAttribute('data-rp-modern', '1'); i.scrollIntoView({ block: 'center' }); /* (the window's body scrolls, as a person scrolls it; at 844 x 390 the option is under the fold) */ return i.checked; });
      // iOS and Android: Preferences is the app's own dialog; the remake's options are behind its "Remake options…" button
      if (await modernBox() === null && await ev(() => !!document.querySelector('.ios-bremake'))) await press('.ios-bremake', { what: 'Remake options…', soft: true, wait: 450 });
      let on = await modernBox();
      if (on === null) { fail('Preferences has no "Modern conveniences" option'); await shot('prefs'); await closeAll('prefs'); return; }
      if (!on) {
        await press('[data-rp-modern]', { what: 'Modern conveniences checkbox', wait: 300 }); await closeAll('prefs'); if (!await openPrefs()) return;
        if (await modernBox() === null && await ev(() => !!document.querySelector('.ios-bremake'))) await press('.ios-bremake', { what: 'Remake options…', soft: true, wait: 450 });
      }
      await ev(() => document.querySelectorAll('[data-rp-modern]').forEach(e => e.removeAttribute('data-rp-modern')));
      const txt = await ev(() => { const l = window.__rp.dialogs(), d = l[l.length - 1]; return d.textContent + ' ' + [...d.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '); });
      await shot('prefs-modern-on');
      const want = [[/Modern conveniences/i, 'Modern conveniences'], [/Help tips, with modern conveniences/i, 'Help tips, with modern conveniences']];
      if (/^(ios|android)$/.test(job.skin) && await G(() => !!(HOAPI.G.opts && HOAPI.G.opts.modern))) want.push([/Interface size/i, 'Interface size']);
      for (const [re, n] of want) if (!re.test(txt)) fail(`Preferences (modern on) lacks the remake option "${n}"`);
      await checkTop('Preferences'); await closeAll('prefs');
    });

    // ============ 9. a confirm opened from inside a window: it must be on top ============
    await step('confirm-on-top', async () => {
      // a confirm opened from inside a window (delete in Saved games, Scrap All in Build) must be the top one
      const fresh = () => ev(() => window.__rp.dialogs().some(d => !d.__seen));
      const verdict = async (what) => { await sleep(200); const cover = await ev(() => { const l = window.__rp.dialogs().filter(d => !d.__seen); const d = l[l.length - 1]; return d ? window.__rp.topCheck(d) : null; }); if (cover && cover.length) fail(`${what}: the confirm opened but is covered by ${cover.join(' / ')}`); await shot('confirm-' + what.replace(/\W+/g, '_')); await checkText(what + ' confirm'); };
      const screenBack = () => ev(() => { try { if (document.querySelector('.hoscreen')) HOAPI.closeScreen(); } catch (e) {} });
      let got = 0;
      // 1. Saved games / Account saves: delete
      await closeAll('before the confirm'); await ev(() => document.body.click());
      const how = await menuOpen(/^(saved games|account saves)/i, null);
      if ((await dialogs()).length || await ev(() => !!document.querySelector('.hoscreen'))) {
        await sleep(300); await shot('saved-games'); await mark();
        if (await press('.hoscreen button, .win button, .ios-gdlg button, .ios-remake button', { re: /delete|remove|trash|^×$|^x$/i, soft: true, what: 'delete button', wait: 400 })) { if (await fresh()) { got++; await verdict('delete in saved games'); } else warn('pressing delete in the saved games opened no confirm'); }
        await closeAll('saved games'); await screenBack();
      }
      // 2. Build: Scrap All
      if (!got) {
        await closeAll('before Build'); await G((id) => { HOAPI.UI.sel = id; HOAPI.renderPanel(); }, info.home); await mark();
        let opened = await press('#panel button', { re: BUILD_RE, soft: true, what: 'Build button', wait: 400 }); if (!(await dialogs()).length) { const p = await starPoint(info.home); if (!await mapHit(p.x, p.y)) { await ptr.dbl(p.x, p.y); await sleep(450); } }
        if ((await dialogs()).length) { await mark(); if (await press('.win button, .ios-gdlg button, .ios-remake button', { re: /scrap/i, soft: true, what: 'Scrap button', wait: 400 }) && await fresh()) { got++; await verdict('scrap in build'); } await closeAll('build'); }
      }
      if (!got) note('no window with a confirm found to test (no saves to delete, no Scrap)');
    });
    await step('final', async () => { await closeAll('end'); await ev(() => { try { if (document.querySelector('.hoscreen')) HOAPI.closeScreen(); } catch (e) {} }); await shot('final'); const h = await ev(() => window.__rp.hscroll()); if (h) hfail(h); });
  } catch (e) { if (e.message !== '__done') { fail('run aborted: ' + String(e.message).split('\n')[0]); } }
  for (const e of errs) { stepName = 'errors'; fail(e); }
  if (R.fails.length) R.status = 'FAIL'; else if (STRICT && R.warns.length) R.status = 'FAIL'; else if (R.status === 'ok' && R.warns.length) R.status = 'ok(warn)';
  R.ms = Date.now() - R.t0; await ctx.close().catch(() => {}); return R;
}

// ---------- contact sheet ----------
async function contact(browser, results, outDir) {
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = 'body{background:#111;color:#ddd;font:12px/1.3 sans-serif;margin:8px}h2{font-size:14px;margin:14px 0 4px;color:#fc6}h2.f{color:#f66}h2.ok{color:#8d8}.row{display:flex;flex-wrap:wrap;gap:6px}.c{width:300px}.c img{width:300px;display:block;border:1px solid #444;background:#000}.c div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fl{color:#f88;white-space:normal!important;font-size:11px}.wn{color:#da6;white-space:normal!important;font-size:11px}';
  const head = results.map(r => `<h2 class="${r.status.startsWith('FAIL') ? 'f' : 'ok'}">${esc(r.tag)} - ${esc(r.status)}</h2>` + (r.fails.length ? `<div class="fl">${r.fails.map(esc).join('<br>')}</div>` : '') + (r.warns.length ? `<div class="wn">${r.warns.slice(0, 6).map(esc).join('<br>')}</div>` : '') + `<div class="row">${r.shots.map(s => `<div class="c"><a href="${s.f}"><img loading="lazy" src="${s.f}"></a><div>${esc(r.job.skin + ' / ' + r.job.rules + ' / ' + r.job.size + ' / ' + s.name)}</div></div>`).join('')}</div>`).join('\n');
  fs.writeFileSync(path.join(outDir, 'contact.html'), `<!doctype html><meta charset=utf-8><title>real-play contact sheet</title><style>${css}</style><h1>real-play contact sheet</h1>${head}`);
  // PNG pages of 24 shots (6 x 4), each captioned (the pictures are inlined as data: page.setContent runs on about:blank, which may not load file: pictures, and the sheet came out as grey boxes)
  const all = []; for (const r of results) for (const s of r.shots) all.push({ r, s });
  const per = 24; let page = null; const ctx = await browser.newContext({ viewport: { width: 2400, height: 1500 } }); page = await ctx.newPage();
  const pages = Math.ceil(all.length / per);
  for (let p = 0; p < pages; p++) {
    const cells = all.slice(p * per, (p + 1) * per).map(({ r, s }) => `<div class="g${r.status.startsWith('FAIL') ? ' bad' : ''}"><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(outDir, s.f)).toString('base64')}"><div>${esc(r.job.skin + ' / ' + r.job.rules + ' / ' + r.job.size)}</div><div>${esc(s.name)}</div></div>`).join('');
    await page.setContent(`<!doctype html><style>body{margin:0;background:#111;color:#eee;font:15px sans-serif}.w{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px}.g{background:#222;padding:4px;overflow:hidden}.g.bad{outline:2px solid #f55}img{width:100%;height:210px;object-fit:contain;background:#000;display:block}.g div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style><div class="w">${cells}</div>`);
    await page.waitForFunction(() => [...document.images].every(i => i.complete)).catch(() => {}); await sleep(100);
    await page.screenshot({ path: path.join(outDir, `contact-${String(p + 1).padStart(2, '0')}.png`), fullPage: true });
  }
  await ctx.close(); return pages;
}

// ---------- main ----------
const up = (u) => new Promise(r => { http.get(u, (res) => { res.resume(); r(res.statusCode < 500); }).on('error', () => r(false)); });
(async () => {
  if (flag('list')) { console.log('skins: ' + SKIN_IDS.join(' ')); console.log('rules: ' + RULE_IDS.join(' ')); console.log('sizes: ' + Object.keys(SIZES).join(' ')); return; }
  const jobs = matrix(); fs.mkdirSync(OUT0, { recursive: true });
  let srv = null; if (!opt('url', '') && !(await up(BASE))) { srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: ROOT, stdio: 'ignore' }); for (let i = 0; i < 50 && !(await up(`http://localhost:${PORT}/`)); i++) await sleep(100); }
  let browser; try { browser = await pw[BROWSER].launch(); } catch (e) { console.error(`cannot launch ${BROWSER}: ${String(e.message).split('\n')[0]}`); if (srv) srv.kill(); process.exit(2); }
  console.log(`real-play: ${jobs.length} runs in ${BROWSER} (${JOBS} at a time) -> ${OUT0}`);
  const results = []; let next = 0;
  const worker = async () => { let wb = BROWSER === 'firefox' && JOBS > 1 ? await pw.firefox.launch() : browser; /* Firefox pages sharing one browser steal each other's focus and pointer events, so each worker gets its own */ while (next < jobs.length) { const i = next++; const job = jobs[i]; let R; try { R = await Promise.race([playRun(wb, job, OUT0, i + 1), new Promise((_, rej) => setTimeout(() => rej(new Error(`hung: no end after ${RUN_TIMEOUT / 1000 + 120} s (the page stopped answering)`)), RUN_TIMEOUT + 120000).unref())]); } catch (e) { R = { tag: `${job.skin}/${job.rules}/${job.size}`, job, fails: ['harness error: ' + String(e.message).split('\n')[0]], warns: [], shots: [], notes: [], status: 'FAIL', ms: 0 }; }
    if (wb !== browser && /^harness error: hung/.test(R.fails[0] || '')) { await Promise.race([wb.close().catch(() => {}), sleep(10000)]); wb = await pw.firefox.launch(); }
    results[i] = R; console.log(`${R.status.startsWith('FAIL') ? 'FAIL' : R.status === 'notice' ? 'ok  ' : 'ok  '} ${R.tag} (${Math.round(R.ms / 1000)}s)${R.notes.length ? '  ' + R.notes.join('; ') : ''}${R.fails.length ? '\n     - ' + R.fails.join('\n     - ') : ''}${R.warns.length ? '\n     ~ ' + R.warns.slice(0, 4).join('\n     ~ ') + (R.warns.length > 4 ? '\n     ~ (+' + (R.warns.length - 4) + ' more warnings)' : '') : ''}`); } if (wb !== browser) await Promise.race([wb.close().catch(() => {}), sleep(10000)]); };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(JOBS, jobs.length)) }, worker));
  fs.writeFileSync(path.join(OUT0, 'results.json'), JSON.stringify(results.map(r => ({ tag: r.tag, status: r.status, fails: r.fails, warns: r.warns, notes: r.notes, shots: r.shots })), null, 1));
  let pages = 0; if (!flag('no-contact')) pages = await contact(browser, results, OUT0);
  await browser.close(); if (srv) srv.kill();
  // summary: skin x size
  const bad = results.filter(r => r.status.startsWith('FAIL')), skins = [...new Set(results.map(r => r.job.skin))], sizes = [...new Set(results.map(r => r.job.size))];
  console.log('\nsummary (runs ok/total, warnings in brackets): ' + BROWSER);
  console.log('skin'.padEnd(9) + sizes.map(s => s.padEnd(12)).join(''));
  for (const sk of skins) console.log(sk.padEnd(9) + sizes.map(sz => { const l = results.filter(r => r.job.skin === sk && r.job.size === sz); if (!l.length) return '-'.padEnd(12); const ok = l.filter(r => !r.status.startsWith('FAIL')).length, w = l.filter(r => r.warns.length).length; return `${ok}/${l.length}${w ? ' [' + w + 'w]' : ''}`.padEnd(12); }).join(''));
  // failures grouped by message shape
  const groups = {}; for (const r of bad) for (const f of r.fails) { const k = f.replace(/\d+/g, 'N').replace(/"[^"]*"/g, '"…"').slice(0, 110); (groups[k] = groups[k] || []).push(r.tag); }
  console.log(`\n${bad.length} of ${results.length} runs FAILED; contact sheet: ${path.join(OUT0, 'contact.html')} (${pages} PNG pages)`);
  for (const [k, v] of Object.entries(groups).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${String(v.length).padStart(3)}x ${k}   e.g. ${[...new Set(v)].slice(0, 3).join(', ')}`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
