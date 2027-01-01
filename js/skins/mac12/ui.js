// Spaceward Ho! web remake — the Mac 1.2 skin (see js/skins.js)
//
// Spaceward Ho! 1.2 for the Macintosh (the French edition, 1992), with 1.2's
// own black-and-white pictures and sounds. This file is also the Mac skins' shared
// code: mac10, mac2/mac2c, mac3/mac3c and mac4/mac4c load it with a flag set (below);
// it then loads js/skins/mac3/pictures.js, which loads js/skins/dos/ui.js, which loads
// js/skins/classic/ui.js. (1.2's pictures and sounds: tools/extract/mac12.py writes them to assets/skins/mac12.)
// 1.2's colour pictures were in a separate file that we haven't got.
//
// In its own skin a version's windows are its own: their contents, words,
// order, dimming and sounds (docs/display/12.json, the display audit). The
// words are written here in English as the Mac 2.0.1 program has them (the
// nearest official English: 1.2 is a pre-release of 2.0, docs/12-findings.md
// "English"); in French the interface puts them in 1.2F's own words (its
// MENU, DITL and STR# lines, paired with 2.0.1's: js/languages.js windows12,
// and the rows of js/ui-text.js marked 1.2F).
// The Mac 3.0.1 skins (js/skins/mac3, window.HOMAC3) load it too, and take from it only what 3.0.1 shares with 2.0.1: window.HOMAC301 below.
// The Mac 4.0.5 skins (js/skins/mac4, window.HOMAC4V) run its 3.0.1 path: 4.0.5's main screen is 3.0.1's (ResetWindows @8477a = 3.0.1's
// @f4b9a, with the Chat window added); where 4.0.5's own routine differs, V4 below (docs/status-mac405.md says which part rests on what).
window.HOMAC_VERSION = window.HOMAC4V ? '4.0.5' : window.HOMAC3 ? '3.0.1' : window.HOMAC2 ? '2.0.1' : '1.2'; // (the Mac 2.0.1 skins, js/skins/mac2, load this file: 2.0.1 is 1.2's program with additions)
(function () {
'use strict';
const V2 = window.HOMAC_VERSION === '2.0.1';
const V4 = window.HOMAC_VERSION === '4.0.5';
const V3 = window.HOMAC_VERSION === '3.0.1' || V4; // (3.0.1's path: 4.0.5 takes it too, with V4 where it differs)
const WINKEY12 = 'mac' + (window.HOMAC_VERSION || '1.2') + '.'; // (the windows' kept places, a version's own: classic ui.js winDrag)
const COLOUR3 = !!(window.HOMAC3_COLOUR || window.HOMAC4_COLOUR); // (a colour 3.0.1 or 4.0.5)
const A = () => window.HOAPI;
// ---------- the Mac's screen, made as big as the window allows (Jake, 17 November 2026: "scale the whole Mac", every Mac skin) ----------
// As the DOS look's frame (js/skins/dos/ui.js setUnit): S is how many times the program's 640 x 480 screen fits the window, in half steps, from
// 1.5 (below it, a phone, the page is as it was). The map is drawn in the Mac's pixels, S CSS pixels each (T.mapPixel: its clicks and drags
// follow), so its zooms are the program's 6, 9, 12 and 17 pixels a cell, S times bigger; the panel is the Mac's 226 pixels wide, and it, the
// menu bar, the windows, the report bubble and the map's scroll bars are zoomed by S (html.macscale, --mac: js/skins/mac12/panel.css). A
// window that big shows as much of the galaxy as the Mac's screen did, in the same proportion.
// The remake's panel holds more than the program's (the Report Window under Tech Spending, where 3.0.1 put it under the map), so the screen
// is fitted to the panel's height too: S is the largest quarter step at which the Mac's 640 pixels fit across and the menu bar and the whole
// panel fit down (its height in the Mac's pixels, measured after each drawing; the zoom doesn't change it).
const MACS = { s: 1, need: 480 };
// (quarter steps since 18 Nov: 3.0.1's panel is the tallest, and in half steps a laptop's screen left it at x1.5 with a band to spare, Jake's report)
function macScale() { const u0 = Math.min(window.innerWidth / 640, window.innerHeight / Math.max(480, MACS.need)); return u0 >= 1.25 ? Math.floor(u0 * 4) / 4 : 1; }
function measureMac() {
  const p = document.getElementById('panel'), m = document.getElementById('menubar'); if (!p || !p.firstChild || MACS.s <= 1 || document.documentElement.classList.contains('mac75')) { if (MACS.need !== 480 && document.documentElement.classList.contains('mac75')) { MACS.need = 480; setMacScale(); } return; } // (only in the Mac's layout: the page's own panel is wider, so taller)
  const z = MACS.s, pr = p.getBoundingClientRect(), last = p.lastElementChild.getBoundingClientRect();
  const t3 = document.documentElement.classList.contains('mac301lay') && document.getElementById('tech301'); // (3.0.1's bottom row: Tech Spending's height too)
  const need = Math.ceil((last.bottom - pr.top + p.scrollTop * z) / z + 16 + (m ? m.getBoundingClientRect().height / z : 20) + (t3 ? t3.getBoundingClientRect().height / z : 0)); // (the content's foot, the panel's padding above and below, the menu bar)
  if (need !== MACS.need) { MACS.need = need; setMacScale(); }
}
function setMacScale() {
  const s0 = MACS.s, de = document.documentElement; MACS.s = macScale();
  de.style.setProperty('--mac', String(MACS.s)); de.classList.toggle('macscale', MACS.s > 1);
  if (s0 !== MACS.s && A() && A().G) { A().UI.fitted = false; A().resize(); A().renderPanel(); }
}
setMacScale(); window.addEventListener('resize', setMacScale);
// a dialog wider (or taller) than the window, as Build / Design Ships (3.0.1's 470, 4.0.5's 500 pixels) on a phone held upright: shown smaller, to fit,
// so its list and its OK are on the screen (they had run off both sides, and a ship could not be built: real-play, 29 Nov 2026); the dialog's own
// zoom (the large screens' --mac) is put back first, and the scale is never more than it
function fitMacDialogs() {
  const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
  for (const w of document.querySelectorAll('.scrim > .win')) {
    if (w.dataset.fitZ0 == null) w.dataset.fitZ0 = w.style.zoom || ''; else w.style.zoom = w.dataset.fitZ0;
    const r = w.getBoundingClientRect(); if (!r.width) continue;
    const k = Math.min((vw - 8) / r.width, (vh - 8) / r.height);
    if (k < 1) w.style.zoom = String((parseFloat(getComputedStyle(w).zoom) || 1) * k);
  }
}
new MutationObserver((ms) => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches('.scrim, .scrim > .win') || n.querySelector && n.querySelector('.scrim > .win'))))) requestAnimationFrame(fitMacDialogs); }).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('resize', () => requestAnimationFrame(fitMacDialogs));
document.documentElement.classList.add('macfam'); // (the Mac 1.2, 2.0.1 and 3.0.1 skins: their End Turn's place, js/skins/mac12/panel.css)
const macPixel = () => (MACS.s > 1 ? [MACS.s, MACS.s] : null);
// a pane's canvas has enough pixels for the zoom and the screen (twice the Mac's at the least)
const QK = () => Math.max(2, Math.ceil(MACS.s * (window.devicePixelRatio || 1)));
const G = () => A() && A().G;
const H = () => window.HO;
// the selected star and fleet
const selStar = () => { const a = A(); return a && a.UI.sel != null && G() ? G().stars[a.UI.sel] : null; };
let scrapItem = 'Scrap Current Fleet'; // (with no fleet selected the Ships menu's item is dimmed and keeps its last words: SetMenuItems @e29aa)
const selFleet = () => { const a = A(); const f = a && a.curFleet ? a.curFleet() : null; return f && f.owner === a.ME ? f : null; };
const mine = () => { const s = selStar(); return !!(s && s.owner === A().ME); };
const lastBattle = () => { const s = selStar(); if (!s) return null; const bs = A().lastBattles(s.id); return bs.length ? bs[bs.length - 1] : null; };
// the remake's own command for an item it already has (setupMenus' menus), by its English
let ITEMS = {};
const run = (k) => () => { const it = ITEMS[k]; if (it) it[1](); };
// an item: [label, fn, shown, checked, ghosted, key]
const it = (label, fn, o) => [label, fn, (o && o.shown) || null, (o && o.checked) || null, (o && o.ghost) || null, (o && o.key) || null];
const noGame = () => !G();

// the map's four zooms (MapWinProc, the setup's +0x26: 6, 9, 12 and 17 pixels to two light years' unit, 17 to start; Zoom + / Zoom -
// step them and are dimmed at the ends); at the smallest a star is a dot, with no picture and no name (DrawOneBWStarSubProc @c38ce:
// PaintOval), names from the second on
const LY = 2, ZOOMS = [6, 9, 12, 17].map(z => z * LY);
// With modern conveniences, three closer zooms beyond the original's largest (the remake's: on a big screen 17 is small); the plain game keeps the four.
const ZOOMS_MODERN = ZOOMS.concat([24, 34, 48].map(z => z * LY));
const zoomsBase = () => { const g = G(); return g && g.opts && g.opts.modern ? ZOOMS_MODERN : ZOOMS; };
// The window filled (Jake, 19 Nov 2026, the remake's own: on a big screen the whole galaxy shows at 17 with a wide empty band at the right or
// the foot): when every star fits at the largest zoom with room to spare, that zoom becomes the one that fills the window, the stars and their
// names as far from the top as from the foot (or from the left as from the right, whichever binds); the smaller zooms are the program's, and a
// galaxy that doesn't fit at 17 is shown as the program shows it. The edge round the stars: half a planet's picture, and its name under it.
const FILL = { key: '', s: 0 };
const planetPx12 = (s) => (window.HOMAC10 || V3 ? Math.max(18, Math.min(52, s * 0.9)) : s >= ZOOMS[3] ? 32 * s / ZOOMS[3] : s < 7 * LY ? 6 : 16); // (the picture's square: 32 pixels at 17, 16 at 12 and 9, drawStar12; for 3.0.1's looks and 1.0's the classic map's planet size, js/skins/classic/ui.js planetPx)
function starBox(g, s) { // the stars' extent at scale s, in map pixels, with each one's picture and name
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const st of g.stars) { x0 = Math.min(x0, st.x); x1 = Math.max(x1, st.x); y0 = Math.min(y0, st.y); y1 = Math.max(y1, st.y); }
  const ps = planetPx12(s), side = Math.max(ps / 2, 30), top = ps / 2 + 2, foot = ps / 2 + 15;
  return { x0: x0 * s - side, x1: x1 * s + side, y0: y0 * s - top, y1: y1 * s + foot };
}
function fillZoom() {
  const g = G(), a = A(); if (!g || !a || !g.stars || !g.stars.length) return 0;
  const [w, h] = mapSize(); if (!w || !h) return 0;
  const key = [w, h, g.stars.length, g.W, g.H, g.stars[0].x, g.stars[0].y].join();
  if (FILL.key === key) return FILL.s;
  const GAP = 16; let s = ZOOMS[3];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const st of g.stars) { x0 = Math.min(x0, st.x); x1 = Math.max(x1, st.x); y0 = Math.min(y0, st.y); y1 = Math.max(y1, st.y); }
  for (let i = 0; i < 6; i++) { // (the edge grows with the zoom until the planets are their largest: a few rounds settle it)
    const ps = planetPx12(s), padX = 2 * Math.max(ps / 2, 30), padY = ps + 17;
    s = Math.min((w - 2 * GAP - padX) / Math.max(1, x1 - x0), (h - 2 * GAP - padY) / Math.max(1, y1 - y0));
  }
  FILL.key = key; FILL.s = s > ZOOMS[3] * 1.02 ? Math.floor(s * 100) / 100 : 0;
  return FILL.s;
}
const zooms = () => { const Z = zoomsBase(), f = own() ? fillZoom() : 0; return f ? ZOOMS.slice(0, 3).concat([f], Z.slice(4).filter(z => z > f * 1.1)) : Z; };
const zoomIdx = (s) => { const Z = zooms(); let b = 0; Z.forEach((z, i) => { if (Math.abs(Math.log(z / s)) < Math.abs(Math.log(Z[b] / s))) b = i; }); return b; };
const snapZoom = (s) => zooms()[zoomIdx(s)];
function zoomTo(s, f) {
  const Z = zooms(), cur = zoomIdx(s);
  let i = zoomIdx(s * f);
  if (i === cur && Math.abs(Math.log(f)) >= 0.13) i = cur + (f > 1 ? 1 : -1);
  return Z[Math.max(0, Math.min(Z.length - 1, i))];
}
const atZoom = (k) => { const a = A(); return !!a && zoomIdx(a.UI.view.s) === (k < 0 ? zooms().length + k : k); };

// The menus, as 1.2's MENU resources 128-134 have them (SetMenuItems @e29aa: what is dimmed, the words that
// change with the selection, the check marks). The Apple menu is the skin's "Ho! 1.2" menu.
// A later ruleset's fleet orders, the remake's own (1.2 had none; the classic fleet row has them as a select and a check box, and this skin's
// own panel has no such row): Battle stance (5.0.5, the Palm, iOS, Android, Claude, Gemini) and Arrive late, as check-marked items at the foot
// of the Ships menu, on the selected fleet of yours that is on the ground, dimmed otherwise, as 1.2's Organize Ships and Scrap Current Fleet are.
// 1.2's own rules have neither feature, so its Ships menu is as it was. The words are the table's (js/ui-text.js: iOS's and the Palm's).
// A later ruleset's preferences as 1.2 keeps its own, check-marked items in the Options menu (1.2 had no Preferences window): only the most
// important messages, the between-turn hints, the stars your best buddies explore, in the words of the ruleset's own Preferences window
// (rs.prefsWindow: 5.0.5's, the Palm's, iOS's rows) or the generic ones; each only where the ruleset's Preferences window has it, dimmed while
// "Show Event Messages" is off (as 5.0.5's window disables them), and none under 1.2's own rules. The Preferences window stays: the rest of it
// (the player's sex, °C, the Palm's choices) is there.
const tr12 = (x) => (window.HOUI && HOUI.tr ? HOUI.tr(x) : x);
function prefItems12() {
  const rs = () => H().rules(G()), W = () => (G() && rs().prefsWindow) || null;
  const row = (k) => { const w = W(); return w && w.rows ? (w.rows.find(r => r[0] === k) || [])[1] : null; };
  // (iOS words its row "Messages", "Only Important")
  const spec = {
    important: { word: () => { const w = W(); if (!w) return 'Show only the most important messages'; if (w.important) return w.important; const r = (w.rows || []).find(x => x[0] === 'important'); return r ? `${tr12(r[1])}: ${tr12(r[2])}` : null; /* (the two words apart: joined, "Messages: Only Important" is in no table and stayed English in every language) */ }, avail: () => !W() ? !rs().options : !!(W().important || row('important')), get: () => !!A().Prefs.important, set: (v) => { A().Prefs.important = v; } },
    hints: { word: () => { const w = W(); return !w ? 'Give helpful game play hints' : w.hints || row('hints'); }, avail: () => !W() ? rs().hints !== false : !!(W().hints || row('hints')), get: () => !!A().Prefs.hints, set: (v) => { A().Prefs.hints = v; } },
    buddies: { word: () => { const w = W(); return w && (w.buddies || row('buddies')); }, avail: () => !!W() && !!(W().buddies || row('buddies')), get: () => A().Prefs.buddyStars !== false, set: (v) => { A().Prefs.buddyStars = v; } },
  };
  return Object.entries(spec).map(([k, d]) => it(() => d.word() || k, () => { d.set(!d.get()); A().savePrefs(); A().renderPanel(); },
    { shown: () => !!G() && !own12Rules() && !!d.avail(), ghost: () => noGame() || (!!W() && A().Prefs.showMsgs === false), checked: d.get }));
}
function fleetOrders12() {
  // (the menus are laid out once, before any game: the items are always in the list and each says by `shown` whether its ruleset has the
  // feature when the menu is opened; the dimmed "Battle stance" is the heading, as a separator cannot be hidden)
  const has = (k) => () => !!G() && H().feature(G(), k);
  const f = () => { const x = selFleet(); return x && x.owner === A().ME && !x.sat && x.star != null && x.to == null ? x : null; };
  return [
    it('Battle stance', () => {}, { shown: has('stances'), ghost: () => true }),
    ...[['normal', 'Normal'], ['offensive', 'Offensive'], ['defensive', 'Defensive']].map(([v, t]) => it(t, () => { const x = f(); if (x) { x.stance = v; A().save(); } },
      { shown: has('stances'), ghost: () => !f(), checked: () => !!f() && (f().stance || 'normal') === v })),
    it('Arrive late', () => { const x = f(); if (x) { x.delayed = !x.delayed; A().save(); } }, { shown: has('lateArrival'), ghost: () => !f(), checked: () => !!f() && !!f().delayed })];
}
function menuLayout() { if (V3) return menuLayout301(); const M = menuLayout12(); return V2 ? menuLayout20(M) : M; }
// Mac 3.0.1's menus: MENU 128-134 in its words (HOLANG.mac301En.MENU; 3.0.1F's French through the interface), the words that change
// from STR# 1010, and what is dimmed and checked as SetMenuItems @f4492 sets them:
// - no game: Ships, Galaxy and Window dimmed whole; File's Save, Revert, Close, End Turn, End Turn & Switch Players, Page Setup, Print
//   and Options' Auto Play, Sound, I'll Update Turns, Preferences dimmed (the Halls and Force Turn Update are not touched);
// - Save and Revert only with unsaved changes (the remake saves every change: always dimmed); Force Turn Update for the player whose
//   number is the header's +3 byte, with two humans or more (+2); I'll Update Turns dimmed with fewer than two humans;
// - the selected star yours (GetPlayerStarNum): Ships 1 "Build/Design Ships…" (1010.3) and Galaxy's Abandon Planet ("Don't Abandon
//   Planet" / "Abandon Planet", 1010.15/.16, by the colony's flag), else "Can't Build Ships Here…" (1010.4) and both dimmed;
// - the star's selected fleet: Organize Ships… (1010.7) and Scrap Current Fleet / Don't (1010.9/.10), else "No ships to organize…" (.8)
//   and both dimmed; the star's last battle in 2000 or later: "Review Battle at %s…" (.5), else "No Battles here…" (.6), dimmed;
// - the year 2000 or less: Alliances, Give Money/Metal, Surrender To, Send Message dimmed; a player out of the game (mode 4 and up):
//   Alliances, Surrender, Auto Play and Armageddon dimmed; Armageddon checked while the player's switch is on;
// - Fix Spending dimmed while reports are unread; Zoom In dimmed at the largest zoom (17), Zoom Out at the smallest (6);
//   Window 6 "Hide Information" / "Show Information" (1010.11/.12: ShowHideMapInfo, the info panes' width 226 or 0).
// Print and Page Setup are there and dimmed (a browser has no Mac printing); Clean Up Windows does nothing here (the remake's windows
// are always where ResetWindows puts them). The Apple menu is the skin's "Ho! 3.0.1" menu.
let INFO301 = true;
function menuLayout301() {
  const P = () => A().Prefs, g = () => G(), me = () => A().me();
  const cmd = (re) => () => { const k = Object.keys(ITEMS).find(n => re.test(n)); if (k) ITEMS[k][1](); };
  const out = () => { const p = me(); return !p.alive || !!p.surrendered; };
  const early = () => g().year <= 2000;
  const humans = () => g().players.filter(p => p.human).length;
  const gone = () => true;
  // (Save: a copy of the game kept beside the saved games, which Open… lists: saveCopy; the game in play saves itself at every change)
  const noSave = () => noGame() || !!(G() && G().online);
  const S = (i) => (STR301(1010)[i - 1] || '');
  const fleetHere = () => { const s = selStar(), f = selFleet(); return s && f && f.star === s.id ? f : null; };
  const abandonMarked = () => { const t = H().rules(g()).evacuateToggle, s = selStar(); return !!(s && (t ? t.marked(g(), s.id) : V3 && s.abandon301)); }; // (3.0.1: SetMenuItems @f47e0, STR# 1010.15 while the colony's +0xf is set; 4.0.5 the same: SheepShaver, 6 Dec, 405c-menu-dont)
  const hideInfo = () => { INFO301 = !INFO301; document.documentElement.classList.toggle('mac301noinfo', !INFO301); A().resize(); A().renderPanel(); A().draw(); };
  const M = {
    File: [
      it('New…', () => A().newGameDialog(), { key: 'N' }),
      it('Open…', () => A().openSavedGames(), { key: 'O' }),
      it('Save', () => A().saveCopy(), { ghost: noSave, key: 'S' }),
      it('Revert To Saved…', () => {}, { ghost: gone }),
      it('Close…', cmd(/^quit to title/i), { ghost: noGame, key: 'W' }),
      '-',
      it('End Turn', () => { const b = document.querySelector('#msg .clock'); if (b) b.click(); else if (G()) A().doEndTurn(); }, { ghost: noGame, key: 'T' }),
      it('End Turn & Switch Players', () => { if (A().hotSeat()) A().switchPlayers(); else { const b = document.querySelector('#msg .clock'); if (b) b.click(); else A().doEndTurn(); } }, { ghost: noGame, key: '†' }),
      it('Force Turn Update…', cmd(/force end turn/i), { ghost: () => noGame() || humans() < 2 || A().ME !== g().players.findIndex(p => p.human) }),
      '-',
      it('Page Setup…', () => {}, { ghost: gone }),
      it('Print…', () => {}, { ghost: gone, key: 'P' }),
      '-',
      it('Quit', cmd(/^quit to title/i), { key: 'Q' })],
    Edit: [it('Undo', () => {}, { key: 'Z' }), '-', it('Cut', () => {}, { key: 'X' }), it('Copy', () => {}, { key: 'C' }), it('Paste', () => {}, { key: 'V' }), it('Clear', () => {})],
    Options: [
      it('Auto Play…', cmd(/^auto play/i), { ghost: () => noGame() || out(), shown: () => !A().autoPlayOwn || A().autoPlayOwn('auto') }), // (a ruleset whose original had none: not shown, Jake 5 Dec 2026)
      '-',
      it('Sound', () => { A().Sound.on = !A().Sound.on; A().savePrefs(); }, { ghost: noGame, checked: () => A().Sound.on }),
      it('I’ll Update Turns', () => {}, { ghost: () => noGame() || humans() < 2, checked: () => true }),
      '-',
      it('Preferences…', () => (V4 ? prefs405() : V3 ? prefs301() : A().openPrefs()), { ghost: noGame }),
      it('Hall Of Fame…', () => A().openHall('fame')),
      it('Hall Of Shame…', () => A().openHall('shame'))],
    Ships: [
      it(() => (noGame() || mine() ? S(3) : S(4)), () => { if (mine()) (V4 ? build405 : build301)(selStar().id); }, { ghost: () => noGame() || !mine(), key: 'B' }),
      '-',
      it('List All Fleets…', () => A().openFleetList(), { ghost: noGame, key: 'L' }),
      it(() => (noGame() || fleetHere() ? S(7) : S(8)), () => { const s = selStar(); if (fleetHere()) organize301(s.id); }, { ghost: () => noGame() || !fleetHere(), key: 'G' }),
      it(() => (fleetHere() && fleetHere().scrap301 ? S(10) : S(9)), () => { const f = fleetHere(); if (f) A().toggleScrapFleet(f); }, { ghost: () => noGame() || !fleetHere() }),
      '-',
      it(() => (lastBattle() ? S(5).replace('%s', selStar().name) : S(6)), () => { const b = lastBattle(); if (b) A().openBattle(b.id); }, { ghost: () => noGame() || !lastBattle(), key: 'R' })],
    Galaxy: [
      it('Compare Players…', () => A().openCompare(), { ghost: noGame }),
      it('Graph History…', () => (V4 ? graph405() : V3 ? graph301() : A().openPlayers()), { ghost: noGame }),
      it('List All Explored Stars…', () => A().openStarList(), { ghost: noGame }),
      '-',
      it('Fix Spending', cmd(/^fix spending/i), { ghost: () => noGame() || A().UI.msgIdx < (A().UI.inbox || []).length, key: 'F' }),
      it('Dip Into Savings…', () => A().openDip(), { ghost: noGame, key: 'D' }),
      it(() => (mine() ? (abandonMarked() ? S(15) : S(16)) : 'Abandon Planet…'), () => { if (mine()) { if (V3) abandon301(selStar().id); else A().evacuateClick(selStar().id); } }, { ghost: () => noGame() || !mine(), key: 'A' }),
      '-',
      it('Alliances…', () => (V4 ? alliances405() : alliances301()), { ghost: () => noGame() || early() || out() }),
      it('Give Money/Metal…', () => A().openGive(), { ghost: () => noGame() || early() }),
      it('Surrender To…', () => A().openSurrender(), { ghost: () => noGame() || early() || out() }),
      it('Send Message…', () => A().openChat(), { ghost: () => noGame() || early(), key: 'M' }),
      '-',
      it('Armageddon', () => A().toggleArmageddon(), { ghost: () => noGame() || out(), checked: () => !!G() && !!me().armageddon })],
    Window: [
      it('Tech Spending Window', () => { if (wins75()) return winToggle75('tech'); const t = document.querySelector('#panel .tech301'); if (t) t.scrollIntoView({ block: 'nearest' }); }, { ghost: noGame, key: '1', checked: () => !wins75() || !winShut75('tech') }),
      it('Report Window', () => { if (wins75()) return winToggle75('rep'); const r = document.querySelector('#panel .rep12box'); if (r) r.scrollIntoView({ block: 'nearest' }); else A().openReports(); }, { ghost: noGame, key: '2', checked: () => !wins75() || !winShut75('rep') }),
      ...(V4 ? [] : [it('Chat Window', () => chatToggle(!chatShut()), { shown: chatOn75, key: '3', checked: () => !chatShut() })]), // (not 3.0.1's: only where the game's rules have chat)
      '-',
      it('Zoom In', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1.3); }, { ghost: () => noGame() || atZoom(-1), key: '=' }),
      it('Zoom Out', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1 / 1.3); }, { ghost: () => noGame() || atZoom(0), key: '-' }),
      it(() => (INFO301 ? S(11) : S(12)), hideInfo, { ghost: noGame, key: 'I' }),
      '-',
      it('Clean Up Windows', () => { if (V3 && document.documentElement.classList.contains('mac75')) cleanUp75(); }, { ghost: noGame })],
  };
  return V4 ? menuLayout405(M, { pick: (L, name) => L.find(x => x !== '-' && x[0] === name), cmd, out, gone }) : M;
}
// Mac 4.0.5's menus (MENU 129-134 of its resource fork, HOLANG.mac405En.MENU; Jake's shots 011-013, 022-024, 166, 251): 3.0.1's commands
// in 4.0.5's words and order. File: New Game, Open Game, Begin Game (network: dimmed), Close Game, Save Game (a copy beside the saved
// games, saveCopy: the game in play saves itself), End Turn, End Turn and Switch Players, Page Setup, Print, Quit. Options: Auto Play, Sound, Master Point List, Hall of Fame, Hall
// of Shame, Preferences. Galaxy: Compare Players (Y), Graph History (H), Statistics, List All Explored Stars, Dip Into Savings, Abandon Planet, Alliances, Give Money/Metal, Surrender To, Send Message,
// Armageddon (no Fix Spending); Statistics from the rules' counters (p.st405). Window: Tech Spending, Report, Chat (network: dimmed), Zoom In, Zoom Out, Hide Information, Clean Up Windows.
function menuLayout405(M, o) {
  const p = (menu, name) => o.pick(M[menu], name), keyed = (x, key) => x && [x[0], x[1], x[2], x[3], x[4], key];
  const named = (x, label) => x && [label, x[1], x[2], x[3], x[4], x[5]];
  return {
    File: [
      named(p('File', 'New…'), 'New Game…'), named(p('File', 'Open…'), 'Open Game…'), it('Begin Game', () => {}, { ghost: o.gone, key: 'B' }), '-',
      named(p('File', 'Close…'), 'Close Game'), named(p('File', 'Save'), 'Save Game'), '-',
      p('File', 'End Turn'), named(p('File', 'End Turn & Switch Players'), 'End Turn and Switch Players'), '-',
      p('File', 'Page Setup…'), p('File', 'Print…'), '-', p('File', 'Quit')],
    Edit: M.Edit,
    Options: [
      p('Options', 'Auto Play…'), '-', p('Options', 'Sound'), '-',
      it('Master Point List…', o.cmd(/master point/i), { ghost: () => noGame() || !(A().hasHall && A().hasHall(G())) || (H().rules(G()).hall || {}).master === false || !Object.keys(ITEMS).some(n => /master point/i.test(n)) }), // (only where the rules keep the list, as the classic menu: a 3.0.1 game in this skin has none)
      named(p('Options', 'Hall Of Fame…'), 'Hall of Fame…'), named(p('Options', 'Hall Of Shame…'), 'Hall of Shame…'), '-', p('Options', 'Preferences…')],
    Ships: M.Ships,
    Galaxy: [
      keyed(p('Galaxy', 'Compare Players…'), 'Y'), keyed(p('Galaxy', 'Graph History…'), 'H'), it('Statistics…', () => stats405(), { ghost: () => noGame() || !A().me().st405 }), p('Galaxy', 'List All Explored Stars…'), '-', // (Statistics: a game begun before the counters is dimmed; MENU 133's order)
      p('Galaxy', 'Dip Into Savings…'), M.Galaxy.find(x => x !== '-' && x[5] === 'A'), '-',
      p('Galaxy', 'Alliances…'), p('Galaxy', 'Give Money/Metal…'), p('Galaxy', 'Surrender To…'), p('Galaxy', 'Send Message…'), '-', p('Galaxy', 'Armageddon')],
    Window: [
      p('Window', 'Tech Spending Window'), p('Window', 'Report Window'), it('Chat Window', () => chatToggle(!chatShut()), { ghost: () => !chatOn75(), key: '3', checked: () => chatOn75() && !chatShut() }), '-',
      p('Window', 'Zoom In'), p('Window', 'Zoom Out'), M.Window.find(x => x !== '-' && x[5] === 'I'), '-', p('Window', 'Clean Up Windows')],
  };
}
// Mac 2.0.1's menus: MENU 129 (File), 131 (Options) and 133 (Galaxy) as that program has them (the rest are 1.2's, in the same words), from the resource fork
// (audit/mac-2.0.1/tools/menu.py in the private repo). What the remake has no command for is there and dimmed (printing: a browser has no Mac Page Setup or
// Print Map; the network polling), and a command it has only in a hot-seat game is dimmed otherwise.
function menuLayout20(M) {
  const pick = (L, name) => L.find(x => x !== '-' && x[0] === name);
  const cmd = (re) => () => { const k = Object.keys(ITEMS).find(n => re.test(n)); if (k) ITEMS[k][1](); };
  const has = (re) => () => { const k = Object.keys(ITEMS).find(n => re.test(n)); return !!k && (!ITEMS[k][2] || !!ITEMS[k][2]()); };
  const no = (f) => () => noGame() || !f();
  const gone = () => true;
  const F = M.File, O = M.Options, Gx = M.Galaxy;
  const speed = pick(O, 'Set Battle Speed…'), shows = pick(O, 'Show Event Messages'), review = pick(O, 'Review Announced Battles'), warn = pick(O, 'Give Overspending Warnings'), snd = pick(O, 'Sound');
  const extra = O.filter(x => x !== '-' && ![speed, shows, review, warn, snd].includes(x));
  M.File = [pick(F, 'New…'), pick(F, 'Open…'), pick(F, 'Save…'), pick(F, 'Revert To Saved…'), pick(F, 'Close…'), '-', pick(F, 'End Turn'),
    it('End Turn & Switch Players', cmd(/switch players/i), { ghost: no(has(/switch players/i)) }), '-',
    it('Page Setup…', () => {}, { ghost: gone }), it('Print Map…', () => {}, { ghost: gone, key: 'P' }), '-', pick(F, 'Quit')];
  M.Options = [// (SetMenuItems @e2f2e: Force Turn Update needs the player whose number is the game header's +6 word, the number of computers, so the first human, and two humans; Auto Play a player still in the game: mode below 4)
    it('Force Turn Update…', cmd(/force end turn/i), { ghost: () => noGame() || !has(/force end turn/i)() || A().ME !== G().players.findIndex(p => p.human) }), it('Auto Play…', cmd(/^auto play/i), { shown: () => !A().autoPlayOwn || A().autoPlayOwn('auto'), ghost: () => noGame() || !has(/^auto play/i)() || !(A().me().alive && !A().me().surrendered) }),
    it('I’ll Update Turns', () => {}, { ghost: gone, checked: () => true }), '-', it('Set Polling Time…', () => pollingTime20(), { ghost: noGame }), speed, '-', shows, review, warn, snd, ...extra];
  M.Galaxy = [it('Compare Players…', cmd(/^compare players/i), { ghost: no(has(/^compare players/i)) }), pick(Gx, 'List All Explored Stars…'), it('Send Message…', cmd(/^send a message/i), { ghost: () => noGame() || !has(/^send a message/i)() || G().year <= 2000 }) /* (SetMenuItems @e2f2e: item 3 is dimmed while the year is 2000 or less) */, '-',
    ...Gx.slice(Gx.findIndex(x => x !== '-' && x[0] === 'Zoom In'))];
  return M;
}
function menuLayout12() {
  const P = () => A().Prefs;
  return {
    File: [
      it('New…', () => A().newGameDialog(), { key: 'N' }),
      it('Open…', () => A().openSavedGames(), { key: 'O' }),
      // (Save: a copy of the game beside the saved games, which Open… lists, saveCopy; Revert: dimmed, the game in play saves every change)
      it('Save…', () => A().saveCopy(), { ghost: () => noGame() || !!(G() && G().online), key: 'S' }),
      it('Revert To Saved…', () => {}, { ghost: () => true }),
      it('Close…', run('Quit to title'), { ghost: noGame, key: 'W' }),
      '-',
      it('End Turn', () => { const b = document.querySelector('#msg .clock'); if (b) b.click(); else if (G()) A().doEndTurn(); }, { ghost: noGame, key: 'T' }),
      '-',
      it('Quit', run('Quit to title'), { key: 'Q' })],
    // (for desk accessories: they do nothing in the game, but are never dimmed: SetMenuItems @e29aa / @e2f2e, 1.2F's MENU 130, the running 2.0.1, 30 Dec 2026)
    Edit: [it('Undo', () => {}, { key: 'Z' }), '-', it('Cut', () => {}, { key: 'X' }), it('Copy', () => {}, { key: 'C' }),
      it('Paste', () => {}, { key: 'V' }), it('Clear', () => {})],
    Options: [
      it('Set Battle Speed…', () => battleSpeed12(), { ghost: noGame }),
      '-',
      it('Show Event Messages', () => { P().showMsgs = P().showMsgs === false; A().savePrefs(); }, { ghost: noGame, checked: () => P().showMsgs !== false }),
      it('Review Announced Battles', () => { P().review = !A().prefReview(); A().savePrefs(); }, { ghost: noGame, checked: () => A().prefReview() }),
      it('Give Overspending Warnings', () => { const g = G(); g.opts.overspendWarnings = g.opts.overspendWarnings === false; A().save(); }, { ghost: noGame, checked: () => !!G() && G().opts.overspendWarnings !== false }),
      it('Sound', () => { A().Sound.on = !A().Sound.on; A().savePrefs(); }, { ghost: noGame, checked: () => A().Sound.on }),
      ...prefItems12()],
    Ships: [
      it('List Ship Types…', () => A().openScrapTypes(), { ghost: () => noGame() || !A().me().designs.some(d => !d.scrapped) }),
      it('Create New Ship Type…', () => createType(), { ghost: noGame, key: 'K' }),
      '-',
      it('List All Fleets…', () => A().openFleetList(), { ghost: noGame, key: 'L' }),
      // (1010.7 / .8: the selected fleet's ships to organize)
      it(() => (selFleet() && selFleet().star != null ? 'Organize Ships…' : 'No ships to organize…'), () => { const f = selFleet(); if (f && f.star != null && f.to == null) organize(f); },
        { ghost: () => noGame() || !(selFleet() && selFleet().star != null) }),
      // (1010.3 / .4: the selected star, yours)
      it(() => (mine() ? `Build Ships at ${selStar().name}…` : 'Can’t Build Ships Here…'), () => { if (mine()) A().openBuild(selStar().id); },
        { ghost: () => noGame() || !mine(), key: 'B' }),
      // (1010.9 / .10)
      it(() => (selFleet() ? (scrapItem = selFleet().scrap301 ? 'Don’t Scrap Current Fleet' : 'Scrap Current Fleet') : scrapItem), () => { const f = selFleet(); if (f) A().toggleScrapFleet(f); },
        { ghost: () => noGame() || !selFleet() }),
      '-',
      // (1010.5 / .6: a battle seen at the selected star)
      it(() => (lastBattle() ? `Review Battle at ${selStar().name}…` : 'No Battles here…'), () => { const b = lastBattle(); if (b) A().openBattle(b.id); },
        { ghost: () => noGame() || !lastBattle(), key: 'R' }),
      ...fleetOrders12()],
    Galaxy: [
      it('List All Explored Stars…', () => A().openStarList(), { ghost: noGame }),
      '-',
      it('Zoom In', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1.3); }, { ghost: () => noGame() || atZoom(-1), key: '=' }),
      it('Zoom Out', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1 / 1.3); }, { ghost: () => noGame() || atZoom(0), key: '-' }),
      '-',
      // (dimmed while announcements are still to be read: SetMenuItems' message count)
      it('Fix Spending', () => fixStep(), { ghost: () => noGame() || A().UI.msgIdx < (A().UI.inbox || []).length, key: 'F' }),
      // the remake's own: a later ruleset's Evacuate (3.0.1 on; 1.2 and DOS 2.0 had none, rs.evacuateCommand false), on the selected colony of yours,
      // in the ruleset's own words ("Evacuate Planet" / "Don't Evacuate Planet" in 5.0.5, which marks the colony instead). Not on the planet's
      // box: this skin's own is 1.2's, which has no such button, and a context menu would need a right click
      it(() => (mine() && A().evacuateLabel ? A().evacuateLabel(selStar().id, 'Evacuate planet…') : 'Evacuate planet…'), () => { if (mine()) A().evacuateClick(selStar().id); },
        { shown: () => !!G() && A().evacuateShown(), ghost: () => noGame() || !mine() || !A().evacuateHere(selStar()) })],
    Window: [
      it('Tech Spending Window', () => { const t = document.querySelector('#panel .box.tech, #panel section:nth-of-type(3)'); if (t) t.scrollIntoView({ block: 'nearest' }); }, { ghost: noGame, key: '1', checked: () => V2 }),
      it('Report Window', () => { const r = own() && document.querySelector('#panel .rep12box'); if (r) { r.scrollIntoView({ block: 'nearest' }); const li = r.querySelector('li[data-now]') || r.querySelector('li'); if (li) li.focus(); } else A().openReports(); }, { ghost: noGame, key: '2', checked: () => V2 }),
      '-',
      it('Clean Up Windows', () => {}, { ghost: () => true })],
  };
}


// ---------- the windows (in English as Mac 2.0.1 words them; in French the interface puts 1.2F's DITL words) ----------
// the game's language: the one chosen at New Game, else the ruleset's own (1.2's is French, 5.0.5's English). Only a game with its language
// unset in a later ruleset used to read French here (docs/mac12-remake-controls/FINDINGS.md, "Remake-only controls"); 1.2's own rules are as before.
const lang = () => (G() && G().opts && G().opts.lang) || (G() && H().ownLanguage && H().ownRules ? H().ownLanguage(H().ownRules(G())) : null) || 'fr';
// The program's own panes and windows are for every language in 1.2 and 2.0.1 (Jake, 26 Dec 2026: "It should all be original all the time"); until then German, Turkish and Spanish, which these versions
// never had, got the remake's general ones. Their words come from js/ui-text.js (loc), put in where they are written (raw, qdCanvas), never a name in the game, and made to fit their DITL places (fitWords).
// (3.0.1 and 4.0.5 too since 26 Dec 2026, Crossover 48; in French they keep 3.0.1F's own words and places, french301. Mac 1.0's look too, the same day: js/skins/mac10/ten.js)
const ALL5 = true;
const own = () => ALL5 || lang() === 'en' || lang() === 'fr';
const uiLang = () => (V3 && window.HOUI && HOUI.lang) || lang(); // (3.0.1's and 4.0.5's windows open from the title too, with no game to ask)
const LOC = () => ALL5 && uiLang() !== 'en' && uiLang() !== 'fr';
// (French: 1.2F's own words where it had them, which are French already; the lines it lacks, 2.0.1's windows most of all, stood in English: 26 Dec 2026. "Mine" and "Fuel:" are 1.2F's own)
const LOCT = () => ALL5 && uiLang() !== 'en' && !(V3 && uiLang() === 'fr'), // (in French 3.0.1 has 3.0.1F's own words, and 4.0.5 french301's)
   FR_OWN = /^(Mine|Fuel: ?[\d/]*|Mini|Tech|Pop:|Temp:)$/;
let NAMES = null;
const isName = (t) => { const g = G(); if (!g) return false; if (!NAMES || NAMES.g !== g || NAMES.n !== g.players.reduce((n, p) => n + p.designs.length, 0)) NAMES = { g, n: g.players.reduce((n, p) => n + p.designs.length, 0), s: new Set([...g.stars.map(x => x.name), ...g.players.map(x => x.name)]) }; return NAMES.s.has(t) || g.players.some(p => p.designs.some(d => d.name === t)); };
const loc = (t) => { if (!LOCT() || typeof t !== 'string' || (lang() === 'fr' && FR_OWN.test(t)) || !/[A-Za-z]{2}/.test(t) || isName(t)) return t; const w = H().fleetIn(lang(), t, H().fixed(G(), 'translations')) || A().tl(t); if (window.HOMISS && w === t) window.HOMISS.add(t); return w.indexOf('{') >= 0 ? H().trSuffixes(w) : w; };
const pickW = (d) => d[lang()] || d.en; // (a table of the program's words: English where it has no words in the language, for loc)
// 1.2F's four classes; the later ones are not in 1.2F or 3.0.1F, so iOS's French (docs/glossary-fr.md): Epouvante, Tanker, Biologique, Leurre
const CLASS_FR = { scout: 'Eclaireur', fighter: 'Croiseur', colony: 'Transport', satellite: 'Satellite', dread: 'Epouvante', tanker: 'Tanker', bio: 'Biologique', decoy: 'Leurre' };
// the classes a ruleset lets you build, 1.2's four first (MENU 6015), then the later ones in the order the classic Build window lists them
const CLASSES = () => ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => H().canBuildType(G(), A().me(), t));
const cls = (t) => (lang() === 'fr' ? CLASS_FR[t] : LOC() ? A().tl((H().TYPES[t] || { name: t }).name) : (H().TYPES[t] || { name: t }).name);
const nice = (n) => (H().rules(G()).fmtNum || H().niceNum)(Math.round(n));
const fill = (t, ...a) => { let i = 0; return t.replace(/%(\.\*)?[sd]/g, () => String(a[i++])).replace(/%%/g, '%'); };
// a text the interface must not translate (the program's own words, already in the language, or names)
const raw = (tag, t, attrs) => { const e = A().el(tag, attrs || null); e.append(document.createTextNode(loc(t))); e.setAttribute('translate', 'no'); return e; };
// MakeFleetDescription with no count (the lists of designs): "Columbus (1/1) Scout" / "Eclaireur Columbus (1/1)"
const desc0 = (d) => (lang() === 'fr' ? `${cls(d.type)} ${d.name} (${d.W}/${d.S})` : `${d.name} (${d.W}/${d.S}) ${cls(d.type)}`).slice(0, 40);
// (a ruleset without shipsDesc, a later one: the same English form, 1.2's shipsDesc12)
const descN = (d, n) => (lang() === 'fr' ? (n === 1 ? `1 ${cls(d.type)} ${d.name} (${d.W}/${d.S})` : `${n} ${cls(d.type)}s ${d.name} (${d.W}/${d.S})`) : (H().rules(G()).shipsDesc ? H().rules(G()).shipsDesc(G(), d, n) : n === 1 ? `one ${d.name} (${d.W}/${d.S}) ${cls(d.type)}` : `${n} ${d.name} (${d.W}/${d.S}) ${cls(d.type)}s`)).slice(0, 40);
const say = (t) => H().say(G(), t);
const shipCount = (did) => G().fleets.filter(f => f.owner === A().ME).reduce((a, f) => a + (f.ships[did] || 0), 0);
function win(body, cls2) { A().modal('', body, { cls: 'mid mac12 ' + (cls2 || ''), label: 'Spaceward Ho!' }); }
const btn = (t, fn, o) => A().el('button', Object.assign({ onclick: fn }, o || {}), t);

// DLOG 6000 "Modèles existants…" (ListShipTypes @110fc0, InitShipTypesList, DRAWSHIPTYPEPICTURE @1114ae, SetShipTypeAttrs @11153c; 430 x 301,
// DITL 6000 read in 1.2F's resource fork; Jake's capture list-ship-types): the types at the left (3, 3, 137 x 214) as 53-pixel cells, each the
// small picture over "Classe Nom (A/B)", the chosen one inverted, with the list's scroll bar; the chosen type's big picture (149, 3, 243 x 76);
// "Nom du modèle:", "Classe:", the three costs, the five levels in two columns, "Construits:" and "En service:", the check box "Modèle à
// recycler", Renommer (253, 271) and OK. English has no 1.2: 2.0.1's English window (shipTypes20).
const whole = (c, w) => Math.floor(c - Math.round(w) / 2) + w / 2; // (the centre that puts words w wide on a whole pixel, rounded down as the Mac's integers do: 1.2F's 01 and 06-2250)
const R6000 = { name: [[87, 148, 102, 261], [87, 311, 103, 419]], cls: [[107, 148, 123, 203], [105, 311, 120, 419]],
  costs: [[[132, 148, 148, 309], [132, 311, 148, 415]], [[150, 148, 166, 296], [150, 311, 166, 415]], [[167, 148, 183, 276], [167, 311, 183, 415]]],
  lv: [[[196, 151, 211, 236], [195, 258, 211, 278]], [[215, 151, 231, 206], [215, 258, 231, 279]], [[235, 151, 251, 217], [235, 258, 251, 280]], [[196, 311, 212, 375], [196, 388, 212, 412]], [[215, 311, 231, 365], [215, 388, 231, 414]]],
  built: [[226, 14, 242, 91], [226, 94, 242, 133]], exist: [[246, 14, 262, 87], [246, 94, 262, 133]], chk: [270, 14, 288, 188], ren: [271, 253, 290, 329], ok: [271, 343, 291, 401] };
let L6000 = { top: 0 };
function shipTypes(selId) {
  if (lang() !== 'fr') return shipTypes20(selId);
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g);
  const ds = p.designs.filter(d => !d.scrapped).reverse();
  if (!ds.length) return true;
  let cur = ds.find(d => d.id === selId) || ds[0];
  const pane = el('div', { style: 'position:absolute;left:0;top:0;width:430px;height:301px' });
  const picOf = (d) => (a.shipPic ? a.shipPic(d, a.ME) : null);
  const putPic = (q, d, l, t, w, h) => { const im = picOf(d); if (!im || !im.width) return; const k = Math.min(w / im.width, h / im.height), pw = Math.round(im.width * k), ph = Math.round(im.height * k); q.x.imageSmoothingEnabled = false; q.x.drawImage(im, l + Math.round((w - pw) / 2), t + Math.round((h - ph) / 2), pw, ph); };
  const T = (t, r) => { const n = txt20(String(t), r); n.style.overflow = 'visible'; n.style.whiteSpace = 'nowrap'; return n; };
  const show = () => {
    pane.innerHTML = '';
    // the list
    const LW = 137, LH = 214, rows = Math.floor((LH - 2) / 53), maxTop = Math.max(0, ds.length - rows);
    const ci = ds.indexOf(cur); if (ci < L6000.top) L6000.top = ci; if (ci >= L6000.top + rows) L6000.top = ci - rows + 1;
    L6000.top = Math.max(0, Math.min(L6000.top, maxTop));
    const lq = qdCanvas(LW, LH, 'Modèles'); lq.c.style.cssText = at20([3, 3, 3 + LH, 3 + LW]); lq.x.strokeStyle = '#000'; lq.x.strokeRect(0.5, 0.5, LW - 1, LH - 1);
    const lb = el('div', { role: 'listbox', 'aria-label': 'Modèles existants', style: at20([4, 4, 2 + LH, 3 + LW - 16]) });
    ds.slice(L6000.top, L6000.top + rows).forEach((d, i) => {
      const t = 1 + 53 * i; lq.x.drawImage(smallShip(d), 1, t, 120, 40);
      const lab = desc0(d); { const cond = lq.width(lab, G9) > LW - 18; lq.text(lab, 0, t + 50, G9, { center: whole(61, cond ? 0 : lq.width(lab, G9)), cond }); }
      if (d === cur) { lq.x.globalCompositeOperation = 'difference'; lq.rect(1, t, LW - 16, t + 53, '#fff'); lq.x.globalCompositeOperation = 'source-over'; }
      lb.append(el('div', { class: 'li', role: 'option', tabindex: 0, 'aria-selected': d === cur ? 'true' : 'false', 'aria-label': lab, style: `position:absolute;left:0;right:0;top:${53 * i}px;height:53px;cursor:default`, onclick: () => { cur = d; show(); } }));
    });
    drawBar(lq.x, LW - 16, 0, true, LH, 16, { on: true, value: L6000.top, max: maxTop });
    lq.c.addEventListener('click', (ev) => { const pt = lq.at(ev); if (pt.h < LW - 16 || !maxTop) return; L6000.top += pt.v < 16 ? -1 : pt.v >= LH - 16 ? 1 : pt.v < LH / 2 ? -rows : rows; show(); });
    wheel12(lq.c, (n) => { L6000.top += n; show(); }, () => !!maxTop);
    // the chosen type
    const bq = qdCanvas(243, 76, cur.name); bq.c.style.cssText = at20([3, 149, 79, 392]); putPic(bq, cur, 0, 0, 243, 76);
    const c = H().designCost(g, cur), R = R6000;
    // (the name breaks inside its rectangle, as TextBox breaks it, and only the first line shows: a 15-letter name loses its end. The running 1.2F, 23 Dec 2026)
    const nameT = (t) => { const n = txt20(t, R.name[1]); n.style.whiteSpace = 'normal'; n.style.overflowWrap = 'anywhere'; n.style.lineHeight = '16px'; return n; };
    pane.append(lq.c, lb, bq.c, T('Nom du modèle:', R.name[0]), nameT(cur.name), T('Classe:', R.cls[0]), T(cls(cur.type), R.cls[1]),
      ...[['Coût de développement:', '$' + nice(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0))], ['Coût de production:', '$' + nice(c.money)], ['Coût en métal:', nice(c.metal)]].flatMap(([l, v], i) => [T(l, R.costs[i][0]), T(v, R.costs[i][1])]),
      ...[['Distance', cur.R], ['Vitesse', cur.V], ['Armes', cur.W], ['Boucliers', cur.S], ['Mini', cur.M]].flatMap(([l, v], i) => [T(l, R.lv[i][0]), T(v, R.lv[i][1])]),
      T('Construits:', R.built[0]), T(nice(cur.built || 0), R.built[1]), T('En service:', R.exist[0]), T(nice(shipCount(cur.id)), R.exist[1]),
      put20(el('label', { class: 'chk', style: 'display:flex;align-items:center;gap:1px;padding-left:2px;translate:0 2px' }, el('input', { type: 'checkbox', checked: cur.scrap301 ? 'checked' : false, onchange: (e) => {
        if (rs.flagScrapDesign) { rs.flagScrapDesign(g, p, cur, 'command'); a.save(); show(); return; }
        e.target.checked = false; } }), raw('span', 'Modèle à recycler')), R.chk));
  };
  show();
  const B = (t, r, fn, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
  a.modal('', dlog20(430, 301, pane, B('Renommer', R6000.ren, () => renameType(cur, show)), B('OK', R6000.ok, () => a.closeModal(), true)), { cls: 'mac12 dl20w dlg6010', label: 'Modèles existants' });
  return true;
}
// DLOG 6000 "List Ship Types" (ListShipTypes @111b0c; 430 x 301, DITL 6000): the list of types at (3, 3, 137 x 214), the ship picture at (3, 149, 243 x 76), then the lines at their rectangles: Name (87), Class (107),
// Development / Production / Metal Cost (127, 147, 167) with their values at x 279, Range, Speed, Weapons (195, 215, 235; x 188 and 258) and Shields, Mini (195, 215; x 298 and 358), # Built and #Existing
// (226, 246; x 14 and 94), the Scrap This Type check box (90, 272), Rename (253, 271) and OK (343, 271).
// DrawShipPicture @113f9e (1.2F's the same) with its small size: the 40 x 40 parts PICT 2600 on (in colour 12600 on), which are white on black, not the big ones made smaller. In the lists,
// the queue's slots and the Organize piles the ground is white: black and white change places (notSrcCopy, MYBITSPROC's mode 4; in colour InvertRect in hilite mode); the picked row is the plain picture on black.
// Jake's captures of 2.0.1 (022, System 6's 029) and the 1.2F's three windows (01, 05 and 06-2250). 25 Dec 2026. on: the picked one's
function smallShip(d, on) {
  const c = A().el('canvas', { width: 120, height: 40, style: 'display:block;margin:0 auto;width:120px;height:40px;image-rendering:pixelated' }), x = c.getContext('2d'), IMG = A().IMG, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sp = d.type !== 'colony' && d.type !== 'satellite';
  const parts = d.type === 'satellite' ? [null, 'p' + (2901 + clamp(d.W - 1, 0, 25)), null] : sp && d.W === 12 && d.S === 12 && d.R >= 9 && d.R <= 11 ? ['p2751', 'p2752', 'p2753'] : sp && d.W === 15 && d.S === 15 && d.R >= 12 && d.R <= 14 ? ['p2754', 'p2755', 'p2756']
    : ['p' + (2600 + clamp(d.R + d.V - 8, 0, 23)), 'p' + (d.type === 'colony' ? 2750 : 2699 + clamp(d.S - 1, 0, 25)), 'p' + (2850 + clamp(d.W - 1, 0, 29))];
  x.fillStyle = '#000'; x.fillRect(0, 0, 120, 40); x.imageSmoothingEnabled = false;
  parts.forEach((n, i) => { const im = n && IMG['dos:' + n]; if (im && im.complete && im.naturalWidth) x.drawImage(im, 40 * i, 0, 40, 40); });
  if (!on) swapBW30(c); return c;
}
function shipTypes20(selId) {
  const a = A(), el = a.el, p = a.me(), rs = H().rules(G());
  const ds = p.designs.filter(d => !d.scrapped);
  if (!ds.length) return true;
  let cur = ds.find(d => d.id === selId) || ds[ds.length - 1];
  // (the list: 53-pixel cells, each the small picture over its words in Geneva 9, the picked one inverted, and the scroll bar: Jake's captures 022 and System 6's 029; it had been
  // words alone. 25 Dec 2026)
  const list = el('div', { class: 'types301 types20', role: 'listbox', 'aria-label': 'Ship types', style: at20([4, 4, 216, 124]) });
  const pane = el('div', { style: 'position:absolute;left:0;top:0;width:430px;height:301px;pointer-events:none' }); // (over the whole window, so the clicks go through it to the list and its bar: Jake, 26 Dec 2026)
  const T = (t, r, right) => raw('span', String(t), { class: 'dt20', style: at20(r) + (right ? ';text-align:right' : '') });
  const show = () => {
    const at = list.scrollTop; list.textContent = '';
    for (const d of ds.slice().reverse()) list.append(el('div', { class: 'tr301' + (d === cur ? ' sel' : ''), role: 'option', tabindex: 0, 'aria-selected': d === cur ? 'true' : 'false', onclick: () => { cur = d; show(); } }, smallShip(d, d === cur), raw('div', desc0(d), { class: 'tl301' })));
    list.scrollTop = at;
    requestAnimationFrame(() => { const z = list.getBoundingClientRect().width / list.offsetWidth || 1, R = document.createRange(); // (condensed when too wide, a pixel closer; the words from a whole pixel)
      for (const t of list.querySelectorAll('.tl301')) { if (t.scrollWidth > t.clientWidth) t.style.letterSpacing = '-1px'; R.selectNodeContents(t); t.style.textAlign = 'left'; t.style.textIndent = Math.trunc((120 - Math.round(R.getBoundingClientRect().width / z)) / 2) + 'px'; } }); // (LDEF 1002, 2.0.1: from (left + right - width) / 2 even when the closer words are still too wide, so both their ends are cut: 1 Jan 2027)
    const c = H().designCost(G(), cur);
    pane.innerHTML = '';
    const pic = a.shipImgEl(cur, 76); pic.setAttribute('style', (pic.getAttribute('style') || '') + ';height:76px;width:auto;max-width:100%;display:block');
    const pbox = el('div', { style: at20([3, 149, 79, 392]) + ';display:flex;justify-content:center;overflow:hidden' }, pic);
    pane.append(pbox, T('Name:', [87, 149, 103, 205]), T(cur.name, [87, 279, 103, 421]), T('Class:', [107, 149, 123, 204]), T(cls(cur.type), [107, 279, 123, 417]),
      T('Development Cost:', [127, 149, 143, 277]), T('$' + nice(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0)), [127, 279, 143, 383]), T('Production Cost:', [147, 149, 163, 277]), T('$' + nice(c.money), [147, 279, 163, 383]),
      T('Metal Cost:', [167, 149, 183, 277]), T(nice(c.metal), [167, 279, 183, 383]),
      T('Range', [195, 188, 211, 235]), T(cur.R, [195, 258, 211, 278]), T('Speed', [215, 188, 231, 235]), T(cur.V, [215, 258, 231, 279]), T('Weapons', [235, 188, 251, 254]), T(cur.W, [235, 258, 251, 280]),
      T('Shields', [195, 298, 211, 352]), T(cur.S, [195, 358, 211, 382]), T('Mini', [215, 298, 231, 352]), T(cur.M, [215, 358, 231, 384]),
      T('# Built:', [226, 14, 242, 86]), T(nice(cur.built || 0), [226, 94, 242, 133]), T('#Existing:', [246, 14, 262, 87]), T(nice(shipCount(cur.id)), [246, 94, 262, 133]),
      put20(CHK, [272, 90, 290, 224]));
  };
  const CHK = el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: cur.scrap301 ? 'checked' : false, onchange: (e) => { if (rs.flagScrapDesign) { rs.flagScrapDesign(G(), p, cur, 'command'); a.save(); show(); return; }
          // (a ruleset that marks nothing, Gemini: scrapped at once, after the question the classic window asks)
          e.target.checked = false; const n = shipCount(cur.id); a.confirmBox(`Scrap this ship type and all ${n} existing ship${n === 1 ? '' : 's'} of it?`, () => { const m = H().scrapDesign(G(), a.ME, cur.id); a.Sound.play(7003); a.toast(`Scrapped 1 type for ${a.fmt(m)} metal.`); a.renderPanel(); a.draw(); a.save(); show(); }); } }), el('span', null, 'Scrap This Type'));
  CHK.classList.add('chk6000'); CHK.style.pointerEvents = 'auto';
  show();
  a.modal('', dlog20(430, 301, el('div', { style: at20([3, 3, 217, 140]) + ';border:1px solid #000;box-sizing:border-box' }), list, listBar20(list, [3, 124, 217, 140], 53), pane, put20(el('button', { type: 'button', class: 'ok20', onclick: () => renameType(cur, show) }, raw('span', 'Rename')), [271, 253, 291, 311]),
    put20(el('button', { type: 'button', class: 'ok20 def20', onclick: () => a.closeModal() }, raw('span', 'OK')), [271, 343, 291, 401])), { cls: 'mac12 dl20w', label: 'List Ship Types' });
  return true;
}
const put20 = (n, r) => { n.setAttribute('style', (n.getAttribute('style') || '') + ';' + at20(r) + ';min-width:0;padding:0'); return n; };
// DLOG 6090: a type's new name, 15 letters at most (a beep past them), "Name It" draws one from the list
// DLOG 6090 (doRenameTypeDialog @11170e; 236 x 143, DITL 6090, the same rects in 1.2F and 2.0.1; Jake's captures rename-type*): the line
// (13, 13, 211 x 48), the field (16, 68, 205 x 20; its frame 3 outside), Idée / Name It (13, 104), Annuler (91, 104), OK (156, 104) with the
// default ring; over the List Ship Types window, which shows the new name when it closes. 15 letters at most, a beep past them.
function renameType(d, back) {
  const a = A(), el = a.el, fr = lang() === 'fr';
  const W = fr ? ['Entrez le nouveau nom du vaisseau ou cliquez sur Idée:', 'Idée', 'Annuler', 'OK'] : ['Type your new ship name or click on “Name It” for a suggestion:', 'Name It', 'Cancel', 'OK'];
  // (OK takes what the field holds, blank too: pStrCopy at the end of doRenameTypeDialog; a nameless "Croiseur (9/8)" in the running 1.2F, 23 Dec 2026)
  const close = (ok) => { if (ok) { d.name = inp.value.slice(0, 15); a.save(); a.renderPanel(); } scr.remove(); if (back) back(); };
  const inp = el('input', { type: 'text', maxlength: 15, value: d.name, 'aria-label': W[0], style: at20([65, 13, 91, 224]) + ';padding-bottom:' + (V2 ? 8 : 6) + 'px',
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); close(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } else if (e.key.length === 1 && inp.value.length >= 15 && inp.selectionStart === inp.selectionEnd && a.beep) a.beep(); } });
  inp.setAttribute('translate', 'no'); if (V2) inp.classList.add('ren201');
  const B = (t, r, fn, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
  const txt = txt20(W[0], [13, 13, 61, 224]); txt.style.whiteSpace = 'normal';
  const scr = el('div', { class: 'scrim' }, el('div', { class: 'win small notitle mac12 dl20w dlg6010 ct6010', role: 'dialog', 'aria-modal': 'true', 'aria-label': W[0] },
    dlog20(236, 143, txt, inp, B(W[1], [104, 13, 124, 71], () => { inp.value = H().designName(G(), a.me(), d.type); inp.focus(); inp.select(); allSel405(inp); }), B(W[2], [104, 91, 124, 149], () => close(false)), B(W[3], [104, 156, 124, 214], () => close(true), true))));
  document.body.append(scr); inp.focus(); inp.select(); allSel405(inp);
}

// DLOG 6030 "List All Fleets…" (ListAllFleets @1120dc, InitFleetsList @1123a0): every fleet of yours but satellites, one line each
// (STR# 4000.24-27 / Mac 2.0.1's literals), the fleets that are stuck last; "Go To Fleet" selects it (ALRT 3290 in hyperspace)
const FLEET_LINES = {
  en: { at: '%s stationed at %s.', leave: '%s leaving %s for %s to arrive in %d.', fly: '%s to arrive at %s in %d.', stuck: '%s marooned at %s.',
    hyper: 'Sorry, but that fleet is currently in hyperspace and can’t be contacted until it arrives at its next location.' },
  fr: { at: '%s en orbite à %s.', leave: '%s quittant %s pour %s. Prévision: %d.', fly: '%s arrivant à %s en %d.', stuck: '%s en panne sèche à %s.',
    hyper: 'Désolé, mais cette flotte est actuellement en hyperespace et ne pourra être contactée qu\'arrivée à destination.' },
};
function stuck(f) {
  if (f.star == null || G().stars[f.star].owner === A().ME) return false;
  return !G().stars.some(s => s.id !== f.star && H().starDist(G(), f.star, s.id) <= f.fuel + 1e-9);
}
function fleetsStatus() {
  const a = A(), W = pickW(FLEET_LINES), g = G();
  const fs = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && !f.sat));
  const order = fs.filter(f => !stuck(f)).concat(fs.filter(stuck));
  const turns = (f) => Math.ceil((f.dist - (f.prog || 0)) / H().fleetSpeed(g, f) - 1e-9);
  const line = (f) => {
    const d = loc(H().fleetText(g, f)), st = (i) => g.stars[i].name, T = (k) => loc(W[k]);
    if (stuck(f)) return fill(T('stuck'), d, st(f.star));
    if (f.to != null) return fill(T('fly'), d, st(f.to), H().arrivalYear(g, turns(f)));
    if (f.dest != null) return fill(T('leave'), d, st(f.star), st(f.dest), H().arrivalYear(g, Math.ceil(H().starDist(g, f.star, f.dest) / H().fleetSpeed(g, f) - 1e-9)));
    return fill(T('at'), d, st(f.star));
  };
  let cur = order[0] || null;
  function go() {
    if (!cur) return;
    if (V2 && !H().fixed(g, 'goToFleet')) return go201();
    if (V2) a.closeModal(); // (2.0.1 disposes the dialog before the alert, patched or not)
    if (cur.to != null) { alertBox([W.hyper]); return; }
    a.UI.selFleet = cur.id; a.UI.sel = cur.star; a.closeModal(); a.centerOn(cur.star); a.renderPanel(); a.draw();
  }
  // Mac 2.0.1's Go To Fleet (ListAllFleets @1121b4, 13 Dec 2026; docs/coverage-mac201.md): the dialog is disposed first, then the chosen row's
  // number r is used three ways, none of them the row's fleet: the hyperspace alert (ALRT 3290) tests fleet r of all your fleets, satellites
  // included; the star is that of the r-th fleet that is not a satellite, in the fleet records' order (the list's stuck-last order ignored); and
  // fleet r is made that star's fleet (+0x30). SelectNewStar @c64b0 does nothing when the star is the one already chosen (so the info box,
  // DrawSelectedFleetInfo, shows fleet r wherever it is); else RecalcFleetsAtNewStar @c6534 keeps fleet r if it is at the star, or takes the
  // first of yours there. Then CenterOnStar on the chosen star. When the r-th fleet is itself in hyperspace, its star is -1: SelectNewStar
  // returns, and the program's write of r lands two bytes before the star table (not reproduced: what it hits is not known); the map is
  // re-centred on the star already chosen. The patch ('goToFleet') goes to the row's fleet, as 1.2 does.
  function go201() {
    const r = order.indexOf(cur), all = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME)), away = (f) => f.to != null || f.star == null;
    a.closeModal();
    const fr = all[r], t = fs[r];
    if (!fr || away(fr)) { alertBox([W.hyper]); return; }
    if (t && !away(t)) {
      if (t.star !== a.UI.sel) {
        a.UI.sel = t.star;
        const first = fr.star === t.star ? fr : all.find(f => f.star === t.star && f.to == null);
        a.UI.selFleet = first ? first.id : null; a.UI.away201 = null;
      } else { a.UI.selFleet = fr.id; a.UI.away201 = { star: t.star, fleet: fr.id }; }
    }
    if (a.UI.sel != null) a.centerOn(a.UI.sel);
    a.renderPanel(); a.draw();
  }
  const fr = lang() === 'fr';
  return list6030(fr ? 'Statut des flottes:' : 'List of All Fleets:', order.map(f => ({ id: f, cells: [[4, line(f)]] })), fr ? 'Rejoindre flotte' : 'Go To Fleet',
    (f) => { cur = f; go(); }, { head: fr ? [5, 12, 24, 210] : [2, 13, 18, 200], go: fr ? [264, 238, 283, 352] : [264, 260, 284, 342], first: true, h: 225, base: 12 }); // (the first fleet chosen when it opens: Jake's capture)
}
// DLOG 6030 and 6040 (ListAllFleets @1120dc, ListExploredStars @120004; 486 x 296, DITL 6030 / 6040: the line at (12, 5) / (13, 2), the list user item
// (13, 26, 455 x 225), "Rejoindre flotte" (238, 264, 114 x 19) / "Rejoindre planète" (229, 264, 124 x 19), OK (364, 264, 82 x 20) with the default ring):
// a List Manager list in Chicago 12, 16 pixels a row, the text a pixel in from the cell, the fields at 1, 101, 176, 251, 326 (Jake's shot078, read
// pixel by pixel: the frame at the window's 90, 60), its 16-pixel scroll bar inside the frame at the right, the chosen row inverted (the explored
// stars open with the first chosen, shot078); a double click is the button. rows: [{ id, cells: [[x, text]] }]
function list6030(title, rows, goWord, onGo, o) {
  const a = A(), el = a.el, LW = 455, LH = o.h || 226, n = Math.floor((LH - 2) / 16), base = o.base || 13; // (n: the whole rows. The fleets' list is a pixel lower than 14 rows, DITL 6030's 251 to DITL 6040's 252, so it scrolls from 14 fleets on)
  let pick = o.first && rows.length ? 0 : -1, top = 0;
  const lq = qdCanvas(LW, LH, title), lb = el('div', { role: 'listbox', 'aria-label': title, style: at20([27, 14, 25 + LH, 13 + LW - 16]) });
  const draw = () => {
    top = Math.max(0, Math.min(top, rows.length - n));
    lq.rect(0, 0, LW, LH, '#fff'); lq.x.strokeStyle = '#000'; lq.x.lineWidth = 1; lq.x.strokeRect(0.5, 0.5, LW - 1, LH - 1);
    lq.x.save(); lq.x.beginPath(); lq.x.rect(1, 1, LW - 17, LH - 2); lq.x.clip();
    lb.innerHTML = '';
    rows.slice(top, top + Math.ceil((LH - 2) / 16)).forEach((r, i) => {
      const y = 1 + 16 * i;
      r.cells.forEach(([cx, t]) => lq.text(t, 1 + cx, y + base, SYS12, r.cells.length === 1 ? { max: LW - 20 } : undefined));
      if (top + i === pick) { lq.x.globalCompositeOperation = 'difference'; lq.rect(1, y, LW - 16, y + 16, '#fff'); lq.x.globalCompositeOperation = 'source-over'; }
      const k = top + i;
      lb.append(el('div', { class: 'li', role: 'option', tabindex: 0, 'aria-selected': k === pick ? 'true' : 'false', 'aria-label': r.cells.map(c => c[1]).join(' '),
        style: `position:absolute;left:0;right:0;top:${16 * i}px;height:16px;cursor:default`,
        onclick: dbl12('l' + k, () => { pick = k; draw(); }, () => { pick = k; onGo(rows[k].id); }), onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); pick = k; onGo(rows[k].id); } } }));
    });
    lq.x.restore();
    drawBar(lq.x, LW - 16, 0, true, LH, 16, { on: true, value: top, max: Math.max(0, rows.length - n), at: [13, 26] });
  };
  lq.c.style.cssText = at20([26, 13, 26 + LH, 13 + LW]);
  lq.c.addEventListener('click', (ev) => { const pt = lq.at(ev); if (pt.h < LW - 16 || rows.length <= n) return; top += pt.v < 16 ? -1 : pt.v >= LH - 16 ? 1 : pt.v < LH / 2 ? -(n - 1) : n - 1; draw(); });
  wheel12(lq.c, (k) => { top += k; draw(); }, () => rows.length > n);
  draw();
  const B = (t, r, fn, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
  const head = txt20(title, o.head); head.style.overflow = 'visible'; head.style.whiteSpace = 'nowrap';
  a.modal('', dlog20(486, 296, head, lq.c, lb, B(goWord, o.go, () => { if (pick >= 0) onGo(rows[pick].id); }), B('OK', [264, 364, 284, 446], () => a.closeModal(), true)), { cls: 'mac12 dl20w dlg6010', label: title });
  return true;
}
// the explored stars (ListExploredStars @120004, DITL 6040; rs.exploredList and the classic code's exploredData: 1.2's order and its words)
function stars6040() {
  const a = A(), X = a.exploredData ? a.exploredData() : null; if (!X) return false;
  const L = X.L, rows = X.plain().map(s => { const c = X.climate(s), cells = [[0, s.name]];
    if (c) cells.push([100, c.t], [175, c.g], [250, c.m]); else cells.push([100, L.noClimate]);
    cells.push([325, X.status(s)]); return { id: s.id, cells }; });
  const fr = lang() === 'fr';
  return list6030(L.title, rows, L.go, (sid) => { a.closeModal(); a.UI.sel = sid; a.centerOn(sid); a.renderPanel(); a.draw(); },
    { head: fr ? [2, 13, 22, 299] : [2, 13, 18, 300], go: fr ? [264, 229, 283, 353] : [264, 260, 284, 342], first: true });
}
// 4.0.5's List All Explored Stars (ListExploredStars @10000c, InitStarsList @1001a2, MakeOneListedStar @1005d0; DLOG / DITL 6040, 424 x 303):
// "List of All Explored Stars:" (13, 2); the list (user item 4, (13, 26)-(375, 248), framed; inset a pixel, its scroll bar 15 in from the
// right) of 20-pixel rows, one column; the Sort By pop-up (CNTL 6040, (20, 264)-(234, 284), its title 64 wide, MENU 6040 Metal, Quality,
// Gravity, Owner; the choice is the preferences' +0x8e, kept between openings); Go To Star (229, 264) and OK (321, 264, default).
// The stars: those the player's record has explored or seen owned (+0 or +0xe from 2000), not gone nova (+0x72), sorted by name and then
// swap-sorted by the menu: metal and quality down, gravity and owner up, the unexplored last. A row (MakeOneListedStar: five fields of 20,
// 100, 75, 75, 75): the star's small icon (its record's +0xc, the map's picture: 4.0.5 numbers its small icons as its planets), the name,
// then "%d.%1.1d°F", "%d.%2.2dG" (100 x the star's gravity over your home's) and the metal with commas; a star never explored has STR#
// "No Climate Info." across 150. Chicago 12. A double click, or Go To Star, selects the star and centres the map on it (SelectNewStar,
// CenterOnStar). Checked beside Jake's System 7 capture (index 6, 20 Nov): the frame at (13, 26), the columns at 35, 135, 210, 285.
// CreateTempString @172758 and CalcDisplayTemp @1726f6: a temperature from d, the star's over your home's in tenths: 720 + d tenths of a degree
// Fahrenheit ("%d.%1.1d°F", STR# 6170.2), or, with the Preferences' "Temp. in Celsius" (the setup's +0x8c), (396 + d) x 5 / 9 truncated
// ("%d.%1.1d°C", .3: the program's own 396, so 72°F shows as 22.0°C)
function temp405(d) {
  // (a ruleset released in °C writes its own, unless the Preferences' box speaks: the Amiga's, the German DOS ...; 22 Dec 2026)
  const g0 = A().G, tc = g0 && H().panelTemp && !(V4 && A().Prefs && A().Prefs.celsius) ? H().panelTemp(g0, (720 + d) / 10) : null;
  if (tc && /C$/.test(tc)) return tc;
  const c = V4 && !!(A().Prefs && A().Prefs.celsius), v = c ? // (3.0.1 has no Celsius)
    Math.trunc((396 + d) * 5 / 9) : 720 + d, S7 = STR405(6170);
  return cfmt((c ? S7[3] : S7[2]) || (c ? '%d.%1.1d°C' : '%d.%1.1d°F'), Math.trunc(v / 10), Math.abs(v % 10));
}
let EX405 = null;
function stars405() {
  const a = A(), el = a.el, p = a.me(), X = a.exploredData ? a.exploredData() : null; if (!X || !X.L) return false; // (no rs.exploredList: the page's own window)
  const L = X.L, P = a.Prefs || {}, menu = L.sortBy || ['Metal', 'Quality', 'Gravity', 'Owner'];
  // (3.0.1 sets Quality at every opening, rules-301 exploredList; 4.0.5 keeps the Preferences' choice)
  let mode = V4 && P.starSort405 != null ? P.starSort405 : V4 && EX405 != null ? EX405 : (L.sortDefault != null ? L.sortDefault : 1);
  const rec = X.rec, ex = (s) => !!rec(s).explored, ownerOf = X.ownerOf;
  const order = () => {
    const arr = X.swapSort(X.seen.filter(s => !s.nova), (x, y) => x.name < y.name);
    const val = [(s) => ex(s) ? Math.max(0, rec(s).metal || 0) : -1, (s) => ex(s) ? X.q(s) : -1, (s) => ex(s) ? Math.round(rec(s).g * 100) : 0x7fff, (s) => ownerOf(s) < 0 ? 0x15 : ownerOf(s)][mode];
    return X.swapSort(arr, mode >= 2 ? (x, y) => val(x) < val(y) : (x, y) => val(x) > val(y));
  };
  const icon = (s) => { const b = (a.starLook(s.id) || {}).base || '', m = /^dos:i(\d+)$/.exec(b), im = m && a.IMG['dos:s' + m[1]]; return im && im.src ? im : null; };
  let list = order(), pick = list.length ? 0 : -1;
  const box = el('div', { class: 'lst301 ex405', role: 'listbox', 'aria-label': L.title.replace(/:$/, ''), style: at20([27, 14, 247, 359]) });
  const cell = (t, l, w) => raw('span', t, { style: `position:absolute;left:${l}px;top:0;width:${w}px;overflow:hidden;white-space:nowrap` });
  const go = () => { const s = list[pick]; if (!s) return; a.closeModal(); a.UI.sel = s.id; a.UI.selFleet = null; a.centerOn(s.id); a.renderPanel(); a.draw(); };
  const show = () => {
    box.textContent = '';
    list.forEach((s, i) => {
      const k = rec(s), im = icon(s), kids = [im ? el('img', { src: im.src, alt: '', style: 'position:absolute;left:2px;top:2px;width:16px;height:16px;image-rendering:pixelated' }) : null, cell(s.name, 21, 99)];
      if (k.explored) {
        const gr = Math.trunc(100 * k.g / Math.max(0.01, p.homeG));
        kids.push(cell(temp405(Math.round(10 * (k.t - p.homeT))), 121, 74), cell(cfmt('%d.%2.2dG', Math.trunc(gr / 100), gr % 100), 196, 74), cell(H().niceNum(Math.max(0, Math.round(k.metal || 0))), 271, 74));
      } else kids.push(cell(say301(L.noClimate || 'No Climate Info.'), 121, 149));
      box.append(el('div', { class: 'li405' + (i === pick ? ' sel' : ''), role: 'option', 'aria-selected': i === pick ? 'true' : 'false', 'aria-label': s.name,
        onclick: () => { pick = i; show(); }, ondblclick: () => { pick = i; go(); } }, ...kids));
    });
  };
  const sel = el('select', { class: 'pop12', 'aria-label': L.sortLabel || 'Sort By:', style: at20([264, 84, 283, 219]), // (the box as the captures show it: 84..218 and its shadow; CNTL 6040 is 200 wide from 20, less 2 for the shadow: 072, 21 Dec 2026)
   
    onchange: (e) => { mode = +e.target.value; if (V4) { EX405 = mode; P.starSort405 = mode; if (a.savePrefs) a.savePrefs(); } list = order(); pick = list.length ? 0 : -1; box.scrollTop = 0; show(); } },
    ...menu.map((t, i) => el('option', { value: i, selected: i === mode ? 'selected' : false }, t)));
  show();
  a.modal('', dlog20(424, 303, txt20(L.title, [2, 13, 23, 191]),
    el('div', { style: at20([26, 13, 248, 375]) + ';border:1px solid #000;box-sizing:border-box;background:#fff' }), box, listBar20(box, [26, 359, 248, 375], 20),
    txt20(L.sortLabel || 'Sort By:', [265, 19, 284, 84]), sel, // (the CDEF's title at the control's left, 20: a pixel left of a DITL text's place, captures 072 and 4.0.5's 6)
    ok20(L.go || 'Go To Star', [264, 229, 284, 311], go),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([264, 321, 284, 403]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: L.title.replace(/:$/, '') });
  return true;
}
// an alert over what is open (the dialog stays under it), in the program's words; its picture 3020 is the skin's
// Mac 2.0.1's alerts (ALRT size and DITL: text, picture and button rectangles, from the resource fork; made by audit/mac-2.0.1 of the private repo): an alert is drawn at those rectangles,
// the words being the paragraphs the page gives (the same lines) in the order of the DITL's text items
if (V2) document.documentElement.classList.add('mac201'); // (2.0.1's dialogs: panel.css)
else if (!V3) document.documentElement.classList.add('mac12f'); // (1.2's and 1.0's)
if (!V3 && !window.HOMAC10) document.documentElement.classList.add('ctl7'); // (1.2's and 2.0.1's dialogs have the System's own buttons, check boxes and radio buttons to the pixel, as 3.0.1's: panel.css; both programs running, 26 Dec 2026)
// 2.0.1's colour look on System 7: the System's colour scroll bars wherever it has one, as Jake's captures 022 and 047 and the running program show
const C20S7 = () => !!window.HOMAC2_COLOUR && !V3 && document.documentElement.dataset.os === 'system7';
if (window.HOMAC2_COLOUR || (V3 && COLOUR3)) document.documentElement.classList.add('col20'); // (the colour Mac's bevelled dialog frame: panel.css, html.col20; 3.0.1's too, Jake's captures 015, 018)
const ALERTS20 = {"128":[432,160,[["b",[123,312,143,402],"OK"],["t",[13,84,45,406],"Sorry ^0 requires the follow things to be able to run:"],["t",[58,110,74,380],"• ^1 CPU or better"],["t",[74,110,90,380],"• System Software ^2 or later"],["t",[90,110,106,380],"• ^3"]]],"2000":[230,172,[["b",[143,91,163,220],"Return To Finder"],["t",[26,26,128,224],"Sorry, but this is a development version of Spaceward Ho! 2.0 that's past it's prime. To get a newer copy, call Delta Tao Software, Inc. at (408) 730-9336."]]],"2010":[282,200,[["b",[169,156,189,253],"Play in B/W"],["p",[117,26,191,100],3010],["t",[13,13,48,279],"Sorry, but Spaceward Ho! 2.0 requires 32-bit Color Quickdraw to run in color."],["t",[52,13,106,278],"You can obtain Color Quickdraw from any Apple dealer for a nominal charge."]]],"3000":[240,228,[["b",[195,169,215,227],"OK"],["t",[39,26,71,227],"^0"],["t",[117,26,149,226],"File: ^1"],["t",[78,26,110,227],"Error Type: ^2"],["t",[156,26,172,225],"Error Code: ^3"],["t",[13,91,29,166],"File Error"]]],"3001":[237,210,[["b",[182,169,202,227],"OK"],["t",[39,26,71,227],"^0"],["t",[78,26,110,227],"Error Type: ^2"],["t",[117,26,133,225],"Error Code: ^3"],["t",[13,78,30,200],"Memory Error"],["t",[143,26,175,226],"Please quit Spaceward Ho! and start again."]]],"3010":[235,159,[["b",[130,169,150,227],"OK"],["p",[78,13,152,87],3020],["t",[13,13,65,229],"Sorry, but that is not the correct password for “^0”. Please try again."]]],"3020":[240,149,[["b",[117,169,137,227],"OK"],["t",[13,13,48,236],"Sorry, but this galaxy is already full. No more players can join."],["p",[65,13,139,87],3020]]],"3030":[232,180,[["b",[143,156,163,214],"OK"],["p",[91,26,165,100],3010],["t",[13,26,77,223],"Sorry, but Spaceward Ho! 2.0 can't read galaxy files created with versions 1.0 - 1.1.2."]]],"3040":[218,150,[["b",[110,150,130,208],"OK"],["t",[10,10,49,212],"Please name your new ship type."],["p",[60,10,134,84],3020]]],"3050":[218,150,[["b",[110,150,130,208],"OK"],["t",[10,10,49,212],"Please set your new ship type’s tech levels."],["p",[60,10,134,84],3020]]],"3060":[301,206,[["b",[162,207,182,265],"OK"],["t",[13,13,80,290],"Sorry, but the name you just typed in doesn’t match any of those in this game. And since the game has  progressed past the year 2000, it’s too late to join…"],["p",[120,17,194,91],3020],["t",[92,13,112,284],"Maybe you typed your name in wrong?"]]],"3070":[335,210,[["b",[143,223,163,292],"Continue"],["b",[143,117,163,186],"Wait"],["p",[117,13,191,87],3020],["t",[13,13,46,327],"^0, all of the ^1 currently registered players have finished their first turn. "],["t",[52,13,92,328],"Should we continue with the game, or wait for more human players to join?"]]],"3080":[240,200,[["b",[156,169,176,227],"OK"],["p",[104,26,178,100],3020],["t",[13,26,98,232],"All currently registered players have ended their first turn. We’re waiting for the game administrator to give his okay to continue…"]]],"3090":[236,132,[["t",[10,14,74,223],"^0’s Star System “^1” has had a revolution, and is now under your control."],["b",[100,157,120,215],"OK"]]],"3100":[236,132,[["t",[10,14,74,223],"^0 has offerred ^1 units of metal for ^2 dollars."],["b",[100,157,120,215],"OK"]]],"3110":[236,132,[["t",[10,14,74,223],"You have found an additional ^0 units of metal on ^0."],["b",[100,157,120,215],"OK"]]],"3120":[236,132,[["t",[10,14,74,223],"Your fleet of ^0 ^1 unexpectedly disappeared in hyperspace on their way to ^2."],["b",[100,157,120,215],"OK"]]],"3130":[236,132,[["t",[10,14,74,223],"^0 has gone nova.  Everything there has been destroyed."],["b",[100,157,120,215],"OK"]]],"3140":[236,132,[["t",[10,14,74,223],"Your Terraforming Technology has reached level ^0."],["b",[100,157,120,215],"OK"]]],"3150":[236,132,[["t",[10,14,74,223],"^0 has turned all his planets over to your control.  "],["b",[100,157,120,215],"OK"]]],"3160":[236,132,[["t",[10,14,74,223],"You have destroyed the Star System ^0, previously owned by ^1."],["b",[100,157,120,215],"OK"]]],"3170":[236,132,[["t",[10,14,74,223],"You have stolen ^0 Technology from ^1.  Your Tech level is now ^2."],["b",[100,157,120,215],"OK"]]],"3180":[233,177,[["b",[143,143,163,210],"OK"],["t",[13,13,84,224],"Sorry, your turn can’t be saved. Although you are in the year ^0, the game has already been updated to ^1…"],["p",[91,13,165,87],3020]]],"3190":[237,161,[["b",[104,156,124,214],"OK"],["p",[65,26,139,100],3020],["t",[13,26,66,224],"The game has been updated to the year ^0. Click “OK” to go to the next turn…"]]],"3200":[234,185,[["b",[143,156,163,214],"OK"],["t",[13,13,93,232],"Sorry, but the file was busy and your new auto play setting was not changed. Please try again shortly."],["p",[104,13,178,87],3020]]],"3210":[335,210,[["b",[143,222,163,299],"Force End"],["b",[143,117,163,194],"Wait"],["p",[117,13,191,87],3020],["t",[13,13,46,327],"^0, ^1 of the ^2 players haven’t finished their turn yet. "],["t",[52,13,92,328],"Do you really want to force an end of turn, or do you want to wait for them to finish?"]]],"3220":[238,201,[["b",[154,156,174,214],"OK"],["p",[102,26,176,100],3020],["t",[13,26,84,230],"Sorry, but the file way busy and the turn could not be marked “done”. Please try again in a moment."]]],"3230":[286,190,[["b",[145,188,165,257],"Continue"],["b",[145,110,165,168],"Wait"],["p",[99,13,173,87],3020],["t",[13,13,52,268],"^0, do you want to play alone, or wait for more humans to join?"],["t",[64,13,84,264],"(Computer Opponents: ^1)"]]],"3240":[230,182,[["b",[125,156,145,214],"OK"],["t",[13,13,80,220],"Auto play has been turned off, but your current turn has already been marked “done.” Update may occur at any time."],["p",[86,13,160,87],3020]]],"3250":[216,137,[["b",[78,143,98,201],"OK"],["t",[13,26,45,211],"Please unlock this disk and try again."],["p",[52,26,126,100],3020]]],"3260":[228,159,[["b",[117,156,137,214],"OK"],["t",[13,13,65,222],"Please enter both your name and a company name or address."],["p",[65,13,139,87],3020]]],"3270":[227,184,[["b",[156,156,176,214],"OK"],["t",[13,13,102,223],"The game has been updated to the next turn. You made some changes since ending your turn that you didn’t save. These changes have now been lost."],["p",[104,13,178,87],3020]]],"3280":[329,258,[["b",[208,182,228,240],"OK"],["p",[182,26,256,100],3020],["t",[13,26,49,320],"Sorry, but Spaceward Ho! allows you to have only 20 ship types at one time. "],["t",[52,26,119,320],"If you would like to create another ship type, scrap an old type by checking the “Scrap” box for it in the “List Ship Types…” Dialog."],["t",[130,26,178,325],"The ship will be scrapped during the turn update and you can create a new type next turn…"]]],"3290":[231,174,[["b",[143,156,163,214],"OK"],["t",[13,13,81,227],"Sorry, but that fleet is currently in hyperspace and can’t be contacted until it arrives at its next location."],["p",[91,13,165,87],3020]]],"3300":[240,200,[["b",[156,156,176,214],"OK"],["t",[13,13,46,223],"There are no colonists aboard that colony ship."],["p",[117,26,191,100],3020],["t",[56,14,106,223],"To refill it, you must either wait one turn or abandon the colony."]]],"3310":[259,249,[["b",[192,156,212,214],"OK"],["t",[14,13,68,252],"Sorry, but the battle information on that battle is no longer available."],["p",[140,13,214,87],3020],["t",[70,13,134,251],"Battle reports that are more that 500 years old are automatically deleted to keep the game file size small."]]],"3320":[235,192,[["b",[156,156,176,214],"OK"],["t",[13,13,98,224],"Sorry, but the game file was busy, and the battle information could not be read for this battle. Please try again in a moment."],["p",[104,13,178,87],3020]]],"3330":[240,200,[["b",[171,156,191,214],"OK"],["p",[119,13,193,87],3020],["t",[13,13,61,234],"Sorry, but that fleet doesn’t have enough fuel to reach the selected destination. "],["t",[67,13,117,234],"You can tell this because there are no arrows on either end of the dragged line."]]],"3340":[240,200,[["b",[156,169,176,227],"OK"],["p",[104,26,178,100],3020],["t",[13,26,82,228],"Sorry, there’s already a star named  “^0.” Please pick another name."]]],"5000":[325,140,[["b",[104,247,124,305],"Save"],["b",[104,26,124,98],"Don't Save"],["b",[104,156,124,214],"Cancel"],["t",[13,78,86,306],"^0, do you want to save the changes you've made before closing the current game?"]]],"5010":[240,200,[["b",[156,156,176,214],"OK"],["p",[117,13,191,87],3020],["t",[13,13,107,230],"^0^1^2^3"]]],"5020":[325,140,[["b",[104,247,124,305],"Save"],["b",[104,78,124,150],"Don't Save"],["b",[200,200,220,258],"Cancel"],["t",[13,78,86,306],"^0, do you want to save the changes you've made before updating the turn?"]]],"5030":[305,234,[["b",[195,234,215,292],"OK"],["t",[13,13,99,297],"Oops! Something kinda funny has happened in TheHo 2.0. Please write down the following problem with as much information as you can on what you think led up to it. Then let us know. Thanks."],["t",[104,13,185,295],"^0^1^2^3"]]],"5040":[227,249,[["b",[216,91,236,149],"OK"],["t",[13,13,49,215],"Congratulations! You have conquered the galaxy!"],["p",[52,39,203,188],3030]]],"5041":[227,249,[["b",[216,91,236,149],"OK"],["t",[13,13,49,215],"Congratulations! You have conquered the galaxy!"],["p",[52,39,203,188],3530]]],"5050":[235,244,[["b",[212,78,232,149],"Oh, well…"],["p",[52,39,203,188],3040],["t",[13,13,47,222],"Unfortunately, you have been eliminated from the game…"]]],"5051":[235,244,[["b",[212,78,232,149],"Oh, well…"],["p",[52,39,204,188],3540],["t",[13,13,47,222],"Unfortunately, you have been eliminated from the game…"]]],"5060":[282,177,[["b",[143,193,163,272],"Let ’em Die"],["b",[143,104,163,181],"Cancel"],["p",[91,13,165,87],3020],["t",[13,13,83,263],"Warning! You are not spending enough money to support some of your colonies. Do you really want to abandon them?"]]],"5070":[232,153,[["b",[104,156,124,214],"OK"],["t",[13,13,64,224],"Sorry, but the file was busy. Please try again in a few seconds."],["p",[65,13,139,87],3020]]],"5080":[262,153,[["b",[104,182,124,240],"Revert"],["b",[104,117,124,175],"Cancel"],["p",[65,13,139,87],3020],["t",[13,13,62,254],"Do you really want to revert to the saved version of the game? All changes will be lost…"]]],"5090":[228,191,[["b",[143,143,163,201],"OK"],["p",[104,13,178,87],3020],["t",[13,13,72,219],"Sorry, but this game was created with a newer version of Spaceward Ho! "]]]};
// 1.2F's own alerts (ALRT and DITL from its resource fork: size, items' rectangles, French words, pictures), for the 1.2 skin in French: the
// abandon question (5060 "Qu'elles meurent!"), "Merci de baptiser…" (3040), eliminated (5050), as Jake's captures 025, 081 and 165 show them.
// English, which 1.2 never had, takes 2.0.1's (ALERTS20).
const ALERTS12 = {"128":[432,160,[["b",[123,312,143,402],"OK"],["t",[13,84,45,406],"Désolé, ^0 requiert les éléments suivants:"],["t",[58,110,74,380],"• ^1 CPU ou davantage"],["t",[74,110,90,380],"• System ^2 ou plus"],["t",[90,110,106,380],"• ^3"]]],"2000":[230,172,[["b",[143,91,163,220],"Return To Finder"],["t",[26,26,128,224],"Sorry, but this is a development version of Spaceward Ho! 2.0 that's past it's prime. To get a newer copy, call Delta Tao Software, Inc. at (408) 730-9336."]]],"3000":[240,228,[["b",[195,169,215,227],"OK"],["t",[39,26,71,227],"^0"],["t",[117,26,149,226],"Fichier: ^1"],["t",[78,26,110,227],"Type erreur: ^2"],["t",[156,26,172,225],"Code erreur: ^3"],["t",[13,77,28,175],"Erreur Fichier"]]],"3001":[237,210,[["b",[182,169,202,227],"OK"],["t",[39,26,71,227],"^0"],["t",[78,26,110,227],"Type erreur: ^2"],["t",[117,26,133,225],"Code erreur: ^3"],["t",[13,78,30,200],"Erreur mémoire"],["t",[143,26,175,226],"Merci de quitter Spaceward Ho! et de recommencer."]]],"3010":[235,159,[["b",[130,169,150,227],"OK"],["p",[78,13,152,87],3020],["t",[12,12,64,228],"Désolé, mais ce n'est pas le bon mot de passe pour “^0”. Merci de réessayer."]]],"3020":[240,149,[["b",[117,169,137,227],"OK"],["t",[13,13,67,237],"Désolée mais cette Galaxie est complète. Aucun Joueur supplémentaire n'est admis."],["p",[65,13,139,87],3020]]],"3030":[232,180,[["b",[143,156,163,214],"OK"],["p",[91,26,165,100],3010],["t",[13,26,77,223],"Désolé, mais Spaceward Ho! 2.0 ne peut lire les fichiers créés avec les versions 1.0 - 1.1.2."]]],"3040":[218,150,[["b",[110,150,130,208],"OK"],["t",[10,10,49,212],"Merci de baptiser votre nouveau modèle de vaisseau."],["p",[60,10,134,84],3020]]],"3050":[218,150,[["b",[110,150,130,208],"OK"],["t",[10,10,59,212],"Merci d'affecter un minimum technologique à votre nouveau modèle."],["p",[60,10,134,84],3020]]],"3060":[301,206,[["b",[162,207,182,265],"OK"],["t",[13,13,80,290],"Désolé, mais le nom que vous venez de taper ne correspond pas à ceux qui sont prévus pour ce jeu. Il est désormais trop tard pour y participer."],["p",[120,17,194,91],3020],["t",[92,13,112,284],"Aviez-vous fait une fraute de fappe?"]]],"3070":[335,210,[["b",[143,223,163,292],"Continuer"],["b",[143,117,163,186],"Attendre"],["p",[117,13,191,87],3020],["t",[14,13,47,327],"^0, tous les Joueurs enregistrés (^1) ont fini leur premier tour. "],["t",[52,13,92,328],"Devons nous continuer le jeu, ou attendre l'arrivée d'autres Joueurs humains?"]]],"3080":[240,200,[["b",[156,169,176,227],"OK"],["p",[104,26,178,100],3020],["t",[13,26,98,232],"Psst! Tous mes Joueurs enregistrés ont fini leur premier tour. J'attends l'accord de l'administrateur du Jeu pour continuer."]]],"3090":[236,132,[["t",[9,14,73,223],"Le système  “^1” de ^0 vient de se révolter et se trouve maintenant sous votre contrôle."],["b",[100,157,120,215],"OK"]]],"3100":[236,132,[["t",[10,14,74,223],"^0 a proposé ^1 unités de métal pour ^2 dollars galactiques."],["b",[100,157,120,215],"OK"]]],"3110":[236,132,[["t",[10,14,74,223],"Vous avez trouvé ^0 unités de métal supplémentaires sur ^0."],["b",[100,157,120,215],"OK"]]],"3120":[236,132,[["t",[9,13,73,222],"Votre flotte ^0 ^1 a bizarrement disparu dans l'hyperespace sur la route de ^2."],["b",[100,157,120,215],"OK"]]],"3130":[236,132,[["t",[10,14,74,223],"^0 s'est transformée en nova.  Tout y a été détruit."],["b",[100,157,120,215],"OK"]]],"3140":[236,132,[["t",[10,14,74,223],"Votre technologie de terraformatage a atteint le niveau ^0."],["b",[100,157,120,215],"OK"]]],"3150":[236,132,[["t",[10,14,74,223],"^0 a placé l'ensemble de ses planètes sous votre contrôle.  "],["b",[100,157,120,215],"OK"]]],"3160":[236,132,[["t",[10,14,74,223],"Vous avez détruit le système ^0, jusqu'à présent contrôlé par ^1."],["b",[100,157,120,215],"OK"]]],"3170":[236,132,[["t",[10,14,74,223],"Vous avez volé la technologie ^0 de ^1.  Votre niveau de technologie est maintenant de ^2."],["b",[100,157,120,215],"OK"]]],"3180":[233,177,[["b",[143,143,163,210],"OK"],["t",[13,13,84,224],"Désolé, votre tour ne peut être sauvé. Bien que vous soyez en année ^0, le Jeu a déjà été mis à jour vers l'année ^1…"],["p",[91,13,165,87],3020]]],"3190":[237,161,[["b",[104,156,124,214],"OK"],["p",[65,26,139,100],3020],["t",[13,26,66,224],"Le jeu a été mis à jour vers l'année ^0. Cliquez sur “OK” pour le prochain tour…"]]],"3200":[234,185,[["b",[143,156,163,214],"OK"],["t",[13,13,93,232],"Désolé, mais le fichier était en service et votre nouveau réglage de jeu automatique n'a pas été pris en compte. Réessayez sous peu."],["p",[104,13,178,87],3020]]],"3210":[335,210,[["b",[143,222,163,299],"Fin du tour"],["b",[143,117,163,194],"Attendre"],["p",[117,13,191,87],3020],["t",[13,13,46,327],"^0,  des Joueurs (^1 sur ^2) n'ont pas encore fini leur tour. "],["t",[52,13,92,328],"Voulez-vous vraiment forcer la fin du tour, ou voulez-vous attendre qu'ils aient fini?"]]],"3220":[238,201,[["b",[154,156,174,214],"OK"],["p",[102,26,176,100],3020],["t",[13,26,84,230],"Désolé, le fichier était en service et le tour n'a pu être marqué \"fini\". Merci de réessayer dans un instant."]]],"3230":[286,190,[["b",[145,188,165,257],"Continuer"],["b",[145,110,165,174],"Attendre"],["p",[99,13,173,87],3020],["t",[12,13,64,269],"^0, voulez-vous jouer seul, ou attendre que d'autres Humains arrivent?"],["t",[64,13,84,264],"(Joueurs de Silicium: ^1)"]]],"3240":[230,182,[["b",[125,156,145,214],"OK"],["t",[4,13,88,218],"Le jeu automatique est arrêté mais votre tour a déjà été marqué \"fini\". La mise à jour va se produire n'importe quand."],["p",[86,13,160,87],3020]]],"3250":[216,137,[["b",[78,143,98,201],"OK"],["t",[13,26,45,211],"Merci de déverrouiller ce disque et de recommencer."],["p",[52,26,126,100],3020]]],"3260":[228,159,[["b",[117,156,137,214],"OK"],["t",[13,13,65,222],"Merci d'entrer non seulement votre nom mais aussi votre adresse."],["p",[65,13,139,87],3020]]],"3270":[227,184,[["b",[156,156,176,214],"OK"],["t",[13,13,102,223],"Le jeu a été mis à jour vers le nouveau tour. Depuis la fin de votre tour vous avez fait des modifications. Elles n'ont pas été sauvées."],["p",[104,13,178,87],3020]]],"3280":[329,258,[["b",[208,182,228,240],"OK"],["p",[182,26,256,100],3020],["t",[13,26,61,320],"Désolé, mais Spaceward Ho! vous autorise seulement 20 modèles de vaisseaux simultanés. "],["t",[64,26,117,318],"Pour créer ce nouveau modèle, recyclez-en d'abord un ancien en cochant la case correspondante de la boîte de dialogue."],["t",[130,26,178,325],"Ce modèle sera détruit lors de la mise à jour du tour, et vous pourrez en créer un autre au prochain tour."]]],"3290":[231,174,[["b",[143,156,163,214],"OK"],["t",[13,13,81,227],"Désolé, mais cette flotte est actuellement en hyperespace et ne pourra être contactée qu'arrivée à destination."],["p",[91,13,165,87],3020]]],"3300":[240,200,[["b",[156,156,176,214],"OK"],["t",[9,13,42,223],"Il n'y a pas de colons sur ce Transport.\r"],["p",[117,26,191,100],3020],["t",[41,13,120,222],"Si vous confirmez votre départ, ceux qui ont débarqué seront récupérés et vous abandonnerez cette planète.\rOu alors attendez un tour..."]]],"3310":[259,249,[["b",[192,156,212,214],"OK"],["t",[14,13,68,252],"Désolé mais il n'y a plus d'informations disponibles sur cette bataille."],["p",[140,13,214,87],3020],["t",[70,13,134,251],"Les rapports de batailles de plus de 500 ans ne sont pas conservés."]]],"3320":[235,192,[["b",[156,156,176,214],"OK"],["t",[13,13,98,224],"Désolé, mais j'étais occupé, et je n'ai pu vous fournir cette information. Soyez assez aimable pour me redemander ça dans un instant."],["p",[104,13,178,87],3020]]],"3330":[240,200,[["b",[171,156,191,214],"OK"],["p",[119,13,193,87],3020],["t",[13,13,61,234],"Désolé, mais cette flotte ne dispose pas d'assez de carburant pour atteindre cette destination."],["t",[61,14,122,233],"Soit dit en passant, il suffisait d'observer l'absence de flèche aux extrémités du trajet..."]]],"3340":[240,200,[["b",[156,169,176,227],"OK"],["p",[104,26,178,100],3020],["t",[13,26,82,228],"Désolé, il y a déjà une Etoile nommée “^0.” Soyons créatifs!"]]],"3350":[240,178,[["b",[143,169,163,227],"OK"],["b",[143,91,163,149],"Annuler"],["t",[13,13,84,231],"Le Jeu que vous venez d'ouvrir a été créé par une version antérieure de Spaceward Ho! Voulez-vous le mettre à niveau?"],["p",[91,13,165,87],3020]]],"3370":[240,200,[["b",[156,169,176,227],"OK"],["t",[13,13,63,229],"Sorry, but this version of Spaceward Ho! is for up to two human players."],["t",[78,13,113,229],"Contact us to get the upgraded 20 player version, if you’d like."]]],"5000":[325,140,[["b",[104,226,124,315],"Enregistrer"],["b",[105,10,124,143],"Ne pas enregistrer"],["b",[105,156,124,214],"Annuler"],["t",[13,78,86,306],"^0, voulez-vous enregistrer les changements effectués avant de clore cette partie?"]]],"5010":[240,200,[["b",[156,156,176,214],"OK"],["p",[117,13,191,87],3020],["t",[13,13,107,230],"^0^1^2^3"]]],"5020":[325,140,[["b",[104,216,124,311],"Enregistrer"],["b",[104,78,124,208],"Ne pas enregistrer"],["b",[200,200,220,258],"Cancel"],["t",[13,78,86,306],"^0, voulez-vous enregistrer les changements effectués avant de mettre à jour le tour?"]]],"5030":[305,234,[["b",[195,234,215,292],"OK"],["t",[13,13,99,297],"Oops! Quelque d'imprévu vient de se produire dans The Ho 2.0. Merci de nous décrire le problème en nous fournissant le maximum d'information sur les circonstances de l'accident."],["t",[104,13,185,295],"^0^1^2^3"]]],"5040":[227,249,[["b",[216,91,236,149],"OK"],["t",[13,13,49,215],"Bravo, vous venez de conquérir la Galaxie!"],["p",[52,39,203,188],3030]]],"5041":[227,249,[["b",[216,91,236,149],"OK"],["t",[13,13,49,215],"Bravo, vous venez de conquérir la galaxie!"],["p",[52,39,203,188],3530]]],"5050":[235,244,[["b",[212,72,232,163],"Bon, ça va…"],["p",[52,39,203,188],3040],["t",[13,13,47,222],"Il est regrettable que vous ayez été éliminé…"]]],"5051":[235,244,[["b",[212,67,232,158],"Bon, ça va..."],["p",[52,39,204,188],3540],["t",[13,13,47,222],"Il est regrettable que vous ayez été éliminé..."]]],"5060":[282,177,[["b",[142,158,163,279],"Qu'elles meurent!"],["b",[143,89,162,150],"Annuler"],["p",[91,13,165,87],3020],["t",[13,13,83,263],"Attention, vous n'investissez pas assez pour soutenir vos colonies. Voulez-vous vraiment les abandonner?"]]],"5070":[232,153,[["b",[104,156,124,214],"OK"],["t",[13,13,64,224],"Désolé, le fichier était en service. Merci de recommencer dans un instant."],["p",[65,13,139,87],3020]]],"5080":[262,153,[["b",[103,171,124,245],"Retourner"],["b",[104,98,124,156],"Annuler"],["p",[65,13,139,87],3020],["t",[5,13,67,257],"Voulez-vous vraiment retourner à une version antérieure du jeu? Toutes les modifications seront perdues."]]],"5090":[228,191,[["b",[143,143,163,201],"OK"],["p",[104,13,178,87],3020],["t",[13,13,83,221],"Désolé, mais ce jeu a été créé avec une version de Spaceward HO que je ne connais pas encore."]]]};
// 3.0.1F's You Won and You Lost (ALRT 5040 / 5041, 5050 / 5051), its own words and places
const ALERTS301FEND = {"5040":[227,249,[["b",[216,91,236,149],"OK"],["t",[13,39,49,204],"Bravo, vous venez de conquérir la Galaxie!"],["p",[52,39,203,188],3030]]],"5041":[227,249,[["b",[216,91,236,149],"OK"],["t",[12,39,49,189],"Bravo, vous venez de conquérir la galaxie!"],["p",[52,39,203,188],3530]]],
  "5050":[235,244,[["b",[212,72,232,163],"Bon, ça va…"],["p",[52,39,203,188],3040],["t",[12,23,46,205],"Il est regrettable que vous ayez été éliminé…"]]],"5051":[235,244,[["b",[212,67,232,158],"Bon, ça va..."],["p",[52,39,204,188],3540],["t",[13,25,45,209],"Il est regrettable que vous ayez été éliminé..."]]]};
const alertTables = () => (!V2 && !V3 && lang() === 'fr' ? [ALERTS12, ALERTS20] : [ALERTS20]);
// (a box of ALERTS20 by its id, with its own words: the won and lost boxes, ALRT 5040 / 5041 and 5050 / 5051, in the captures `shot103`-`105`, `lost027`)
function alertById20(id, paras, ok, done, own) {
  const [w, h, items] = own || alertTables().map(T => T[id]).find(Boolean), a = A(), el = a.el; let ti = 0;
  const close = () => { back.remove(); if (done) done(); };
  const kids = items.map(it => {
    if (it[0] === 't') return raw('span', paras[ti++], { class: 'dt20', style: at20(it[1]) + ';white-space:pre-wrap' });
    if (it[0] === 'p') { const im = a.IMG['dos:p' + it[2]] || a.IMG['dos:p' + ({ 3030: 3530, 3040: 3540 })[it[2]]]; /* (a colour skin keeps its 3030 and 3040 under the black and white ones' numbers) */ return im ? el('img', { src: it[2] === 3020 ? PIC3020(im) : im.src, alt: '', style: at20(it[1]) + ';image-rendering:pixelated' }) : null; }
    return el('button', { type: 'button', class: 'ok20' + (it === items.find(x => x[0] === 'b') ? ' def20' : ''), style: at20(it[1]) + ';min-width:0;padding:0', onclick: close }, raw('span', ok || it[2]));
  });
  // (preventDefault: without it the rest of the same key press went to whatever opened as this closed. Return on You Won answered Name a Star with a blank name, unseen, until 27 Dec 2026)
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': paras[0] }, dlog20(w, h, ...kids)));
  document.body.append(back); const b = back.querySelector('button'); if (b) b.focus();
  return back;
}
// (a line is 16 pixels, Chicago 12's: Jake's 2.0.1 shot 002; the fourth line of ALRT 3060 was cut. The picture 3020 is the program's black-and-white one on a colour Mac too:
// shots 002, 008, 032 and 092. 24 Dec 2026)
const PIC3020 = (im) => (V2 ? 'assets/skins/mac2/sprites/p3020.png' : im.src);
function alert20(paras) {
  const norm = (t) => String(t).replace(/[‘’“”]/g, "'").replace(/\s+/g, ' ').replace(/\^\d|%[sd]/g, '').trim();
  const p0 = norm(paras[0]); if (p0.length < 8) return null;
  const common = (x) => { let i = 0; while (i < x.length && i < p0.length && x[i] === p0[i]) i++; return i; };
  let id = null, best = 17, TB = null;
  for (const T of alertTables()) for (const k of Object.keys(T)) { const t = T[k][2].find(x => x[0] === 't'); const c = t ? common(norm(t[2])) : 0; if (c > best) { best = c; id = k; TB = T; } }
  if (!id) return null;
  const [w, h, items] = TB[id], a = A(), el = a.el; let ti = 0;
  const done = () => back.remove();
  const kids = items.map(it => {
    if (it[0] === 't') return raw('span', paras[ti] != null && items.filter(x => x[0] === 't').length === paras.length ? paras[ti++] : (ti++, it[2]), { class: 'dt20', style: at20(it[1]) + ';white-space:pre-wrap;line-height:16px' });
    if (it[0] === 'p') { const im = a.IMG['dos:p' + it[2]]; return im ? el('img', { src: it[2] === 3020 ? PIC3020(im) : im.src, alt: '', style: at20(it[1]) + ';image-rendering:pixelated' }) : null; }
    return el('button', { type: 'button', class: 'ok20' + (it === items.find(x => x[0] === 'b') ? ' def20' : ''), style: at20(it[1]) + ';min-width:0;padding:0', onclick: done }, raw('span', it[2]));
  });
  const back = el('div', { class: 'scrim', onclick: (e) => { if (e.target === back) done(); }, onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': paras[0] }, dlog20(w, h, ...kids)));
  document.body.append(back); const b = back.querySelector('button'); if (b) b.focus();
  return back;
}
function alertBox(paras) { const b = ((V2 || own12Rules()) && alert20(paras)) || A().alertOver(paras, lang()); if (b) b.setAttribute('translate', 'no'); }

// DLOG 6020 "Build Ships at …" (BuildShips @112946): "Shipbuilding Queue at:" the star; "Available Types" (the designs);
// "In The Queue:" (each line MakeFleetDescription of the design and its count); for the type picked, "$%s (D)" its development and
// "$%s (P)" its production cost (STR# 4000.28-29), and "%d%% Done" of the first ship queued (4000.30). A double click on a type adds one
// (AddTypeToQueue: a beep when it can't), on a queued line takes one off (RemoveTypeFromQueue). (One click, not two, and the type isn't left chosen: LClick, then AddTypeToQueue, then LSetSelect off, 1.2F @112c4a and 2.0.1 @112bc4; the running 2.0.1, 26 Dec 2026.) OK keeps the queue, Cancel puts it back.
const DONE = { en: '%d%% Done', fr: '%d%% finition' };
function buildShips(sid) {
  const a = A(), g = G(), s = g.stars[sid];
  if (!s || s.owner !== a.ME) return false;
  if (!H().feature(g, 'buildQueue')) return buyShips(sid); // (a later ruleset buys ships at once, as its own window does; only 1.2's and DOS 2.0's queue)
  const before = JSON.stringify(s.queue || []);
  return build6020(sid, before);
}
// DLOG 6020 drawn as BuildShips @112946 draws it (476 x 304; DITL 6020, 1.2F's, 2.0.1's for that skin; Jake's shot035 and shot077):
// "En production à:" and the star; the production box (item 5, 245 x 78, DRAWBUILDSHIPTYPEPICTURE @1132e4): framed, the first queued type's
// picture, and over the part not yet built (the right (100 - done)% of the box) the 50% grey painted white (PenMode patOr, ForeColor white),
// so it shows as a dotted sketch (Jake's captures at 0, 44, 67 and 89%), "$x (D)" while the type has never been built, else "$x (P)" (STR# 4000.28-29), and
// "%d%% finition" (.30) under it; "En attente:" and the queue's three slots (items 6-8, 124 x 55, DRAWBUILDLISTSHIPBORDER @112f7c: framed,
// the type's small picture, MakeFleetDescription of the type and count in Geneva 9, condensed when wider, centred); "Modèles disponibles:"
// and the types (item 4, 137 x 214: a list of 53-pixel cells, each the small picture over its description, with its scroll bar), Annuler,
// OK with the default ring. A double click on a type queues one (AddTypeToQueue: its slot, or the first free of three; a beep when none);
// a click on a slot takes one off (RemoveTypeFromQueue, the slot inverted meanwhile). Annuler puts the queue back.
const D6020 = {
  12: { head: [0, 39, 15, 150], star: [0, 156, 16, 231], prod: [26, 39, 104, 284], dev: [107, 39, 124, 136], pct: [107, 159, 124, 274], wait: [129, 39, 145, 132],
    slots: [[130, 143, 185, 267], [186, 143, 241, 267], [242, 143, 297, 267]], avail: [2, 323, 17, 468], list: [28, 323, 242, 460], cancel: [250, 286, 270, 344], ok: [250, 366, 270, 424] },
  20: { head: [0, 0, 16, 150], star: [0, 156, 16, 231], prod: [26, 39, 104, 284], dev: [107, 65, 124, 162], pct: [107, 182, 125, 265], wait: [143, 39, 159, 132],
    slots: [[130, 143, 185, 267], [186, 143, 241, 267], [242, 143, 297, 267]], avail: [2, 323, 18, 430], list: [28, 323, 242, 460], cancel: [250, 286, 270, 344], ok: [250, 366, 270, 424] },
};
const W6020 = { fr: { head: 'En production à:', wait: 'En attente:', avail: 'Modèles disponibles:', cancel: 'Annuler', ok: 'OK' },
  en: { head: 'Shipbuilding Queue at:', wait: 'In The Queue:', avail: 'Available Types', cancel: 'Cancel', ok: 'OK' } };
let B6020 = { top: 0 };
function build6020(sid, before) {
  const a = A(), el = a.el, g = G(), p = a.me(), s = g.stars[sid], D = D6020[V2 || lang() !== 'fr' ? 20 : 12], Wd = W6020[lang()] || W6020.en; // (English has no 1.2 of its own: 2.0.1's English dialog)
  const ds = p.designs.filter(d => !d.scrapped).reverse(); // (InitBuildShipsTypesList: every type, the newest first)
  let pick = null; // (none chosen when it opens: shot035)
  const picOf = (d) => (a.shipPic ? a.shipPic(d, a.ME) : null);
  const putPic = (q, d, l, t, w, h) => { const im = picOf(d); if (!im || !im.width) return; const k = Math.min(w / im.width, h / im.height), pw = Math.round(im.width * k), ph = Math.round(im.height * k); q.x.imageSmoothingEnabled = false; q.x.drawImage(im, l + Math.round((w - pw) / 2), t + Math.round((h - ph) / 2), pw, ph); };
  const centre = (q, t, w, v) => { const cond = q.width(t, G9) > Math.min(w - 2, 120); q.text(t, 0, v, G9, { center: whole(Math.ceil(w / 2), cond ? 0 : q.width(t, G9)), cond }); };
  const box = el('div', { style: 'position:absolute;left:0;top:0;width:476px;height:304px' });
  const draw = () => {
    box.innerHTML = '';
    const Q = s.queue || [], first = Q[0] ? H().getDesign(g, a.ME, Q[0].did) : null;
    // the production box
    const pr = D.prod, pw = pr[3] - pr[1], ph = pr[2] - pr[0], q = qdCanvas(pw, ph, ''); q.c.style.cssText = at20(pr);
    q.x.strokeStyle = '#000'; q.x.strokeRect(0.5, 0.5, pw - 1, ph - 1);
    let devT = '', pctT = '';
    if (first) {
      putPic(q, first, 1, 1, pw - 2, ph - 2);
      const c = H().designCost(g, first), never = first.built === 0 && !first.free;
      devT = fill(never ? '$%s (D)' : '$%s (P)', nice(never ? (c.protoTotal != null ? c.protoTotal : c.money) : c.money));
      const yp = H().rules(g).yardProgress ? H().rules(g).yardProgress(g, p, s) : null, pct = yp ? Math.max(0, Math.min(100, Math.round(yp.pct))) : 0;
      pctT = fill(loc(pickW(DONE)), pct);
      // (the part not yet built: the right (100 - done)% of the box, drawn over in white every other pixel, so it shows as a dotted sketch:
      // Jake's captures at 0, 44, 67 and 89%; the asm moves the rect's left to right - (100 - done) x width / 100; the grey goes by the window's corner, not the box's: the running 2.0.1)
      const left = Math.round((pw - 1) - (100 - pct) * (pw - 2) / 100);
      for (let y = 1; y < ph - 1; y++) for (let x = left; x < pw - 1; x++) if ((x + y + pr[0] + pr[1]) % 2 === 0) q.rect(x, y, x + 1, y + 1, '#fff');
    }
    q.c.setAttribute('aria-label', first ? descN(first, Q[0].n) : '');
    const lab = (t, r) => { const n = txt20(t, r); n.style.overflow = 'visible'; n.style.whiteSpace = 'nowrap'; return n; }; // (a static text item draws past its rectangle: TextBox wraps, it doesn't clip a word that fits the line)
    box.append(lab(Wd.head, D.head), lab(s.name, D.star), q.c, lab(devT, D.dev), lab(pctT, D.pct), lab(Wd.wait, D.wait), lab(Wd.avail, D.avail));
    // the queue's three slots
    D.slots.forEach((r, i) => {
      const w = r[3] - r[1], h = r[2] - r[0], qs = qdCanvas(w, h, ''), it = Q[i], d = it ? H().getDesign(g, a.ME, it.did) : null;
      qs.c.style.cssText = at20(r) + ';cursor:default'; qs.x.strokeStyle = '#000'; qs.x.strokeRect(0.5, 0.5, w - 1, h - 1);
      if (d) { qs.x.drawImage(smallShip(d), 2, 2, 120, 40); centre(qs, descN(d, it.n), w, h - 5); qs.c.setAttribute('aria-label', descN(d, it.n)); }
      qs.c.addEventListener('click', () => { if (!d) return; qs.x.globalCompositeOperation = 'difference'; qs.rect(0, 0, w, h, '#fff'); qs.x.globalCompositeOperation = 'source-over';
        setTimeout(() => { H().unqueueShip(g, a.ME, sid, i); draw(); }, 120); });
      box.append(qs.c);
    });
    // the types: 53-pixel cells, 121 wide, the scroll bar at the right
    const L = D.list, lw = L[3] - L[1], lh = L[2] - L[0], rows = Math.floor((lh - 2) / 53), maxTop = Math.max(0, ds.length - rows);
    B6020.top = Math.max(0, Math.min(B6020.top, maxTop));
    const lq = qdCanvas(lw, lh, Wd.avail); lq.c.style.cssText = at20(L); lq.x.strokeStyle = '#000'; lq.x.strokeRect(0.5, 0.5, lw - 1, lh - 1);
    ds.slice(B6020.top, B6020.top + rows).forEach((d, i) => {
      const t = 1 + 53 * i; lq.x.drawImage(smallShip(d), 1, t, 120, 40); centre(lq, desc0(d), lw - 16, t + 50);
      if (d === pick) { lq.x.globalCompositeOperation = 'difference'; lq.rect(1, t, lw - 16, t + 53, '#fff'); lq.x.globalCompositeOperation = 'source-over'; if (window.HOMAC2_COLOUR) lq.x.drawImage(smallShip(d, true), 1, t, 120, 40); } // (in colour the hilite swaps only black and white: capture 022's list)
    });
    drawBar(lq.x, lw - 16, 0, true, lh, 16, { on: true, value: B6020.top, max: maxTop, at: [L[1], L[0]] });
    lq.c.addEventListener('click', (ev) => {
      const pt = lq.at(ev);
      if (pt.h >= lw - 16) { if (maxTop) { B6020.top += pt.v < 16 ? -1 : pt.v >= lh - 16 ? 1 : pt.v < lh / 2 ? -rows : rows; draw(); } return; }
    });
    // each cell an option over the picture (a reader, the keyboard and the test tools have something to click; the drawing is the canvas's)
    const lb = el('div', { role: 'listbox', 'aria-label': Wd.avail, style: at20([L[0] + 1, L[1] + 1, L[2] - 1, L[3] - 16]) });
    ds.slice(B6020.top, B6020.top + rows).forEach((d, i) => {
      const queueOne = () => { if (d.scrap301 || !H().canBuildType(g, p, d.type) || !H().queueShips(g, a.ME, sid, d.id, 1)) { if (a.beep) a.beep(); } draw(); };
      lb.append(el('div', { class: 'li', role: 'option', tabindex: 0, 'aria-selected': d === pick ? 'true' : 'false', 'aria-label': desc0(d), style: `position:absolute;left:0;right:0;top:${53 * i}px;height:53px;cursor:default`,
        onclick: queueOne, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); queueOne(); } } }));
    });
    wheel12(lq.c, (n) => { B6020.top += n; draw(); }, () => !!maxTop);
    box.append(lq.c, lb);
  };
  draw();
  const B = (t, r, fn, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
  const dl = dlog20(476, 304, box, B(Wd.cancel, D.cancel, () => { s.queue = JSON.parse(before); a.closeModal(); a.renderPanel(); }), B(Wd.ok, D.ok, () => { a.closeModal(); a.save(); a.renderPanel(); }, true));
  a.modal('', dl, { cls: 'mac12 dl20w dlg6010', label: Wd.head + ' ' + s.name });
  return true;
}

// The remake's own, in 1.2's window: Build Ships in a ruleset that buys ships at once (3.0.1, 4.0.5, 5.0.5, the Palm, iOS ...: 1.2 and DOS 2.0
// queue them, above, and a ship queued here would never be built). The same two lists as 1.2's: "Available Types" (a double click buys one,
// at its price, in money and metal) and what was bought here (a double click gives one back: HO.unbuildShip refunds it). The ruleset's own
// rules hold: its prices (HO.shipCostNow), its borrowing limit, rs.manyShips (5.0.5: ten Scouts or Tankers ask first, Alert Strings 35 and 36;
// iOS: the same words under the types), rs.allowDebt (iOS, the Palm: a check box that lets purchases go below $0).
let BUY12 = null;
function buyShips(sid) {
  const a = A(), el = a.el, g = G(), p = a.me(), s = g.stars[sid], rs = H().rules(g);
  const c0 = BUY12 && BUY12.carry && BUY12.sid === sid ? BUY12 : { sid, session: {}, asked: {}, debt: !!(rs.allowDebt && rs.allowDebt.on) };
  c0.carry = false; BUY12 = c0;
  const AD = rs.allowDebt, MS = rs.manyShips, session = c0.session, asked = c0.asked;
  const ds = p.designs.filter(d => !d.scrapped && CLASSES().includes(d.type)).reverse();
  let pick = ds.find(d => !d.scrap301) || ds[0] || null;
  const types = el('div', { class: 'lb', role: 'listbox' }), bought = el('div', { class: 'lb', role: 'listbox' });
  const dev = raw('span', ''), pro = raw('span', ''), funds = el('div', { class: 'funds12' }), warn = el('div', { class: 'fine' });
  const floor = () => (AD && !c0.debt ? 0 : H().borrowLimit(g, p));
  const affordable = (d) => { const c = H().shipCostNow(g, p, d); return p.savings - c.money >= floor() && p.metal >= c.metal; };
  const manyText = (d) => (d.type === 'scout' ? H().DATA.alerts[35] : d.type === 'tanker' ? H().DATA.alerts[36] : null);
  const show = () => {
    types.innerHTML = ''; bought.innerHTML = '';
    for (const d of ds) types.append(raw('div', desc0(d), { class: 'li' + (d === pick ? ' sel' : '') + (d.scrap301 && !rs.queueMarked ? ' dim12' : ''), role: 'option', 'aria-selected': d === pick ? 'true' : 'false', tabindex: 0, onclick: dbl12('t' + d.id, () => { pick = d; show(); }, () => add(d)), onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); add(d); } } }));
    for (const d of ds) if (session[d.id] > 0) bought.append(raw('div', descN(d, session[d.id]), { class: 'li', role: 'option', tabindex: 0, onclick: dbl12('b' + d.id, () => {}, () => take(d)), onkeydown: (e) => { if (e.key === 'Enter' || e.key === 'Delete') { e.preventDefault(); take(d); } } }));
    const c = pick ? H().shipCostNow(g, p, pick) : null;
    dev.textContent = c && c.proto ? fill('$%s (D)', nice(c.proto)) : '';
    pro.textContent = c ? fill('$%s (P)', nice(c.money)) : '';
    funds.textContent = ''; funds.append(el('span', null, 'Savings'), raw('b', ' ' + (rs.buildSavingsPlain ? a.fmt(p.savings) : a.money(p.savings))), ' · ', el('span', null, 'Metal'), raw('b', ' ' + nice(p.metal)));
    warn.textContent = MS && MS.how === 'warn' && pick && manyText(pick) && (session[pick.id] || 0) >= MS.at ? H().say(g, manyText(pick)) : '';
  };
  const done = () => { a.renderPanel(); a.draw(); show(); };
  const buy = (d) => { if (H().buildShips(g, a.ME, sid, d.id, 1)) session[d.id] = (session[d.id] || 0) + 1; else if (a.beep) a.beep(); done(); };
  const add = (d) => {
    if (d.scrap301 && !rs.queueMarked) { if (a.beep) a.beep(); return; } // (a type marked for scrapping can't be bought)
    if (AD && !affordable(d)) { if (a.beep) a.beep(); return; }
    if (MS && MS.how === 'ask' && manyText(d) && (session[d.id] || 0) + 1 >= MS.at && !asked[d.id]) {
      c0.carry = true; // (the question is a window of its own; the purchases so far stay)
      a.confirmBox(H().say(g, manyText(d)), () => { asked[d.id] = true; c0.carry = true; buy(d); buyShips(sid); }, null);
      return;
    }
    buy(d);
  };
  const take = (d) => { if (session[d.id] > 0 && H().unbuildShip(g, a.ME, sid, d.id)) { session[d.id]--; done(); } else if (a.beep) a.beep(); };
  show();
  const debt = AD ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: c0.debt ? 'checked' : false, onchange: (e) => { c0.debt = e.target.checked; show(); } }), el('span', null, AD.label || 'Allow Debt')) : null;
  rwin('', el('div', { class: 'build12 buy12' },
    el('div', { class: 'kv' }, el('span', null, 'Build ships at'), raw('b', s.name)),
    el('div', { class: 'cols' }, el('div', null, el('p', null, 'Ships Bought Here'), bought, dev, ' ', pro), el('div', null, el('p', null, 'Available Types'), types)),
    funds, debt, warn,
    el('div', { class: 'btns right' }, btn('OK', () => { BUY12 = null; a.closeModal(); a.save(); a.renderPanel(); a.draw(); }))), 'buy12w', { sticky: false, onClose: () => { if (!(BUY12 && BUY12.carry)) BUY12 = null; a.save(); } });
  return true;
}

// The Rank history (5.0.5 and the Palm: ranks by master points), the remake's own in 1.2's manner: the rank's 1-bit picture in a frame with
// its name and the points beside it, the ranks as a list box (the player's own rank selected in inverse, as 1.2's lists select, the ranks
// earned starred), and what the wins were below. What the classic window shows, in a list box not a ruled table.
function ranksWindow() {
  const a = A(), el = a.el, R = H().DATA.ranks || [];
  if (!R.length || !a.profile) return false;
  const pr = a.profile(), cur = a.rankOf(pr.points), fmt = a.fmt;
  const row = (cls, ...c) => el('div', { class: 'prow ' + cls }, ...c.map(x => (x && x.nodeType ? x : el('span', null, x))));
  const ranks = el('div', { class: 'rk12 lb', role: 'listbox', 'aria-label': 'Rank' });
  ranks.append(row('head', 'Rank', 'Points', 'Unlocks'));
  R.forEach((r, i) => ranks.append(row(i === cur ? 'sel' : '', el('span', null, i <= cur ? '★ ' : '', r[0]), fmt(r[1]), r[2] || ''))); // (the star and the name apart: joined, "★ City Slicker" is in no table, and every earned rank stayed English in every language)
  const wins = pr.games && pr.games.length ? el('div', null, el('p', { class: 'cap' }, 'Wins'),
    el('div', { class: 'rk12 wins lb' }, row('head', 'Date', 'Year', 'Difficulty', 'Points'),
      ...pr.games.slice(-30).reverse().map(g => row('', g.date, String(g.year), String(g.difficulty), fmt(g.points))))) : null;
  const pic = el('img', { class: 'rkpic', src: a.A.jpg[cur], alt: '', width: 160 });
  const top = el('div', { class: 'rktop' }, pic, el('div', { class: 'rkinfo' }, raw('b', R[cur][0]), el('div', null, `Total master points: ${fmt(pr.points)}`),
    el('p', { class: 'fine' }, 'You earn master points by winning games with the 5.0.5 or Palm OS 5 rules. The harder the game, the more points.')));
  setTimeout(() => { const s = ranks.querySelector('.prow.sel'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' }); }, 0);
  rwin('Rank history', el('div', { class: 'ranks12' }, top, ranks, wins, el('div', { class: 'btns' }, el('span', { class: 'fill' }), btn('OK', () => a.closeModal()))), 'ranks12w');
  return true;
}

// ======================================================================================================================================
// 1.2's WIDGETS for the remake's windows (the remake's own windows, in 1.2's look): a vertical bar as 1.2 draws its bars, a list box with the
// chosen row in inverse (as 1.2's own lists), and the question box. Every window below calls the engine as the classic window does.
// ======================================================================================================================================
// A vertical bar as DrawVBarControl draws one (the Tech Spending bars): an axis with ticks, a base line, a black bar rising from it. Dragged, or
// moved by the keys (Up/Down, PageUp/PageDown by a tenth, Home, End): o { max, value, h (50 as 1.2's), ticks (10), label, text(v), onchange(v) }
function vbar12(o) {
  const H0 = o.h || 50, W0 = 34, max = Math.max(0, o.max | 0), ticks = o.ticks || 10;
  const q = qdCanvas(W0, H0 + 4, o.label), c = q.c; let v = Math.max(0, Math.min(max, o.value | 0));
  c.classList.add('vbar12'); c.tabIndex = max > 0 ? 0 : -1; c.setAttribute('role', 'slider'); c.style.touchAction = 'none';
  c.setAttribute('aria-valuemin', '0'); c.setAttribute('aria-valuemax', String(max)); if (o.label) c.setAttribute('aria-label', o.label);
  const draw = () => {
    q.rect(0, 0, W0, H0 + 4, '#fff');
    q.vline(8, 1, H0 + 2); for (let i = 0; i <= ticks; i++) q.hline(5, 8, H0 + 1 - Math.round(H0 * i / ticks));
    q.hline(8, 32, H0 + 1);
    const px = max > 0 ? Math.round(H0 * v / max) : 0; if (px > 0) q.rect(12, H0 + 1 - px, 30, H0 + 1, '#000');
    c.setAttribute('aria-valuenow', String(v)); c.setAttribute('aria-valuetext', o.text ? o.text(v) : String(v));
  };
  const step = o.step || 1; // (a bar that moves in steps: the generic Dip's 5%)
  const set = (n, fire) => { n = Math.max(0, Math.min(max, Math.round(Math.round(n / step) * step))); if (n === v) return; v = n; draw(); if (fire !== false && o.onchange) o.onchange(v); };
  const fromY = (ev) => { const pt = q.at(ev); return max * (H0 + 1 - pt.v) / H0; };
  c.addEventListener('pointerdown', (ev) => { if (!max) { A().beep(); return; } ev.preventDefault(); c.focus(); const move = (e) => set(fromY(e)); const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev); });
  c.addEventListener('keydown', (e) => { const st = Math.max(step, Math.round(max / H0)), d = { ArrowUp: st, ArrowRight: st, ArrowDown: -st, ArrowLeft: -st, PageUp: Math.max(step, Math.round(max / 10)), PageDown: -Math.max(step, Math.round(max / 10)) }[e.key]; if (d != null) { e.preventDefault(); set(v + d); } else if (e.key === 'Home') { e.preventDefault(); set(0); } else if (e.key === 'End') { e.preventDefault(); set(max); } });
  draw();
  return { el: c, get: () => v, set };
}
// A double click counted by the window itself, for the lists that redraw their rows on the first click (Build Ships, the fleet list): the
// second click then lands on a new row, and Firefox and Safari send no dblclick for it (Chrome does). Two clicks within 500 ms on the same item
// (key) are a double click, as the Mac's own; the first click does what a click does. A mouse and a finger alike.
let DBL12 = null;
function dbl12(key, one, two) {
  return () => { const t = Date.now(), hit = !!DBL12 && DBL12.k === key && t - DBL12.t < 500; DBL12 = hit ? null : { k: key, t }; if (hit) two(); else one(); };
}
// A list box, the chosen row in inverse: items [{ id, label, pic, disabled }] (a null item is a rule between rows); o { value, label, onpick, ondbl }
function list12(items, o) {
  const a = A(), el = a.el, box = el('div', { class: 'lb list12', role: 'listbox', 'aria-label': (o && o.label) || '' }); let cur = o ? o.value : null; const rows = [];
  const mark = () => { for (const r of rows) { const on = r.id === cur; r.row.classList.toggle('sel', on); r.row.setAttribute('aria-selected', on ? 'true' : 'false'); r.row.tabIndex = on || (cur == null && r === rows.find(x => !x.disabled)) ? 0 : -1; } };
  const pick = (id) => { cur = id; mark(); if (o && o.onpick) o.onpick(id); };
  for (const it of items) {
    if (!it) { box.append(el('div', { class: 'li rule12', role: 'separator' })); continue; }
    const row = el('div', { class: 'li' + (it.disabled ? ' dim12' : ''), role: 'option', 'aria-disabled': it.disabled ? 'true' : null, onclick: () => { if (!it.disabled) pick(it.id); }, ondblclick: () => { if (!it.disabled && o && o.ondbl) o.ondbl(it.id); } },
      it.pic ? el('img', { src: it.pic, alt: '', width: it.picSize || 16, height: it.picSize || 16 }) : null, typeof it.label === 'string' ? raw('span', it.label) : it.label);
    rows.push({ id: it.id, row, disabled: !!it.disabled }); box.append(row);
  }
  box.addEventListener('keydown', (e) => {
    const live = rows.filter(r => !r.disabled), i = live.findIndex(r => r.id === cur), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d != null && live.length) { e.preventDefault(); const n = live[Math.max(0, Math.min(live.length - 1, (i < 0 ? (d > 0 ? -1 : live.length) : i) + d))]; pick(n.id); n.row.focus(); }
    else if (e.key === 'Enter' && cur != null && o && o.ondbl) { e.preventDefault(); o.ondbl(cur); }
  });
  mark();
  return { el: box, get: () => cur, set: (id) => { cur = id; mark(); } };
}
// the question box (the plain "Are you sure?" of a later ruleset's commands: Armageddon, Evacuate, Surrender ...): 1.2's alert, no title, the
// default button ringed; under 1.2's own rules the classic box stays, as 1.2's own questions are not this skin's to restyle
// a question the program asks with an alert of two buttons (ALRT 5060's "Qu'elles meurent!" / "Annuler": GiveSpendingWarning @102498): the table's
// box by its words, the first button (the default, with its ring) answers yes
function ask12alert(text, yes, kind) {
  const norm = (t) => String(t).replace(/[‘’“”]/g, "'").replace(/\s+/g, ' ').trim(), p0 = norm(text);
  let hit = null;
  for (const T of alertTables()) for (const k of Object.keys(T)) { const t = T[k][2].find(x => x[0] === 't'); if (t && T[k][2].filter(x => x[0] === 'b').length === 2 && norm(t[2]).slice(0, 30) === p0.slice(0, 30)) { hit = T[k]; break; } }
  if (!hit) return false;
  const [w, h, items] = hit, a = A(), el = a.el, bs = items.filter(x => x[0] === 'b');
  const close = (ok) => { back.remove(); if (ok) yes(); };
  const kids = items.map(it => {
    if (it[0] === 't') return raw('span', it[2], { class: 'dt20', style: at20(it[1]) + ';white-space:pre-wrap' });
    if (it[0] === 'p') { const im = a.IMG['dos:p' + it[2]]; return im ? el('img', { src: it[2] === 3020 ? PIC3020(im) : im.src, alt: '', style: at20(it[1]) + ';image-rendering:pixelated' }) : null; }
    return el('button', { type: 'button', class: 'ok20' + (it === bs[0] ? ' def20' : ''), style: at20(it[1]) + ';min-width:0;padding:0', onclick: () => close(it === bs[0]) }, raw('span', it[2]));
  });
  // (the remake's "Why?", over the default button, a modern convenience: js/why.js; the keyboard comes back to it, not to the default button, so a second Return can't answer the question)
  const why = kind === 'underfunded' && a.whyAsk ? a.whyAsk(bs[0][2], bs[1][2]) : null, r = bs[0][1];
  const wb = why ? el('button', { type: 'button', class: 'whyb whyal', style: `right:${w - r[3]}px;top:${r[0] - 28}px`, onclick: () => a.showWhy(why, () => { if (back.isConnected) wb.focus(); }) }, 'Why?') : null; if (wb) kids.push(wb);
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } else if (e.key === 'Enter') { e.stopPropagation(); if (e.target !== wb) { e.preventDefault(); close(true); } } else if (e.key === '?' && wb) { e.preventDefault(); e.stopPropagation(); wb.click(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': text }, dlog20(w, h, ...kids)));
  document.body.append(back); const b = back.querySelector('button.def20'); if (b) b.focus();
  return true;
}
function ask12(text, yes, labels) {
  if (G() && own12Rules() && typeof text === 'string') return ask12alert(text, yes);
  if (!G() || own12Rules()) return false;
  const a = A(), el = a.el;
  const no = btn(labels ? labels[1] : 'Cancel', () => a.closeModal(), { class: 'quiet' }), ok = btn(labels ? labels[0] : 'OK', () => { a.closeModal(); yes(); });
  const w = rwin('', el('div', null, text && text.nodeType ? text : el('p', { style: 'white-space: pre-line' }, text), el('div', { class: 'btns right' }, no, ok)), 'ask12w');
  a.markYesNo(w, ok, no); // (the typed yes or no of modern conveniences: js/skins/classic/ui.js markYesNo)
  return true;
}

// Give Money/Metal, one window for every ruleset that has gifts (3.0.1's face grid, 4.0.5's, 5.0.5's two upright sliders, the Palm's and iOS's
// steps): the players to give to as a list, the two amounts as 1.2's bars, each with its figure to type. HO.give as the classic window calls it;
// each ruleset's own words (rs.giveWindow), its limit of three a turn, the Palm's steps and iOS's tenth-thousandths of what you have.
function give12() {
  const a = A(), el = a.el, g = G(), p = a.me(), ME = a.ME, W = H().rules(g).giveWindow || {}, out = (q) => !q.alive || q.surrendered;
  const lim = () => a.toast(H().say(g, W.limit || H().DATA.alerts[5] || 'Sorry, but you may only give 3 gifts per turn.'));
  if (H().rules(g).giveWindow && (p.giftsThisTurn || 0) >= 3) { lim(); return true; } // (the other rulesets' limit comes back from HO.give)
  const order = W.order ? W.order(g) : g.players, can = order.filter(q => q.id !== ME && (W.style ? !out(q) : !!a.others().find(o => o.id === q.id)));
  if (W.style !== 'grid' && !can.length) { a.toast(H().say(g, W.none || H().DATA.alerts[6] || 'There is no one else to give anything to.')); return true; }
  const last = W.remember ? p[W.remember] : null, first = can.some(q => q.id === last) ? last : can.length ? can[0].id : null;
  const have = Math.max(0, Math.floor(p.savings)), hasM = Math.max(0, Math.floor(p.metal));
  // (what a bar's position means: the amount itself; the Palm's: a number of steps; iOS's: tenth-thousandths of what you have)
  const amtOf = W.style === 'palm' ? (Hh, n) => n >= W.steps ? Hh : n <= 0 ? 0 : Math.trunc(Hh / W.steps) * n : W.style === 'ios' ? (Hh, n) => Math.trunc(Math.fround(Math.fround(Hh) * Math.fround(n / 10000))) : (Hh, n) => n;
  const range = (Hh) => Hh <= 0 ? 0 : W.style === 'palm' ? W.steps : W.style === 'ios' ? 10000 : Hh;
  let mAmt = 0, xAmt = 0;
  const face = (q) => a.IMG[q.human ? 'white0_' + (q.female ? 1 : 0) : 'bad' + q.face + '_' + (q.female ? 1 : 0)];
  const who = list12(can.map(q => ({ id: q.id, label: q.name, pic: face(q) && face(q).src })), { value: first, label: W.to || W.recipient || 'Give to' });
  const col = (label, Hh, key) => {
    const fig = el('input', { type: 'text', inputmode: 'numeric', size: 8, autocomplete: 'off', value: '0', 'aria-label': label, class: 'fig12' });
    const bar = vbar12({ max: range(Hh), value: 0, h: 80, label, text: (n) => String(amtOf(Hh, n)), onchange: (n) => { const m = amtOf(Hh, n); if (key === 'm') mAmt = m; else xAmt = m; fig.value = a.fmt(m); } });
    fig.addEventListener('input', () => { const n = Math.max(0, Math.min(Hh, parseInt(fig.value.replace(/\D/g, ''), 10) || 0)); if (key === 'm') mAmt = n; else xAmt = n; const r = range(Hh); bar.set(Hh > 0 && r > 0 ? n * r / Hh : 0, false); });
    fig.addEventListener('blur', () => { fig.value = a.fmt(key === 'm' ? mAmt : xAmt); });
    return el('div', { class: 'givecol12' }, el('div', { class: 'cap12' }, label), bar.el, el('div', { class: 'ends12' }, el('span', null, a.fmt(Hh)), el('span', null, '0')), fig);
  };
  const submit = () => {
    const to = who.get(); if (to == null || (W.style === 'grid' && !(mAmt > 0 || xAmt > 0))) { a.closeModal(); return; }
    const r = H().give(g, ME, to, mAmt, xAmt);
    if (r === 'limit') { lim(); return; }
    if (r === 'short') { a.toast('You don’t have that much to give.'); return; }
    if (r !== 'ok') return;
    if (W.remember) p[W.remember] = to;
    a.Sound.play(5000); a.closeModal(); a.renderPanel(); a.save();
  };
  rwin(W.title || 'Give money or metal', el('div', { class: 'give12' },
    el('div', { class: 'give12cols' }, el('div', null, el('p', { class: 'cap12' }, W.to || W.recipient || 'Give to'), who.el),
      col(W.money || 'Money:', have, 'm'), col(W.metal || 'Metal:', hasM, 'x')),
    el('div', { class: 'btns right' }, btn(W.cancel || 'Cancel', () => a.closeModal(), { class: 'quiet' }), btn(W.ok || 'Give', submit))), 'give12w');
  return true;
}

// Send Message: to whom and what to say, two lists side by side as 1.2's Build window has its two. The ruleset's own forms (rs.cannedChat: 5.0.5's
// and the Palm's "popup", 2.0's, 3.0.1's and 4.0.5's "steps" with what the line needs under the lists: a star, a player, a line of text), or the
// generic form (a few lines or your own words). HO.sendCanned / HO.sendChat as the classic window calls them; the limit per turn, the words.
function chat12() {
  const a = A(), el = a.el, g = G(), ME = a.ME, C = H().rules(g).cannedChat, val = (v) => /^\d+$/.test(String(v)) ? +v : v;
  const sent = (r) => { if (r === 'limit') { a.chatLimitToast(); return false; } if (r !== 'ok') return false; a.Sound.play(5000); a.closeModal(); a.save(); return true; };
  const none = () => a.toast(H().say(g, H().DATA.alerts[6] || 'There is no one else to send something to.'));
  const lists = (toItems, sayItems, toVal) => { const to = list12(toItems, { value: toVal, label: 'To whom' }), say = list12(sayItems, { value: sayItems[0].id, label: 'Say what' }); return { to, say }; };
  const two = (c1, l1, c2, l2) => el('div', { class: 'chat12cols' }, el('div', null, el('p', { class: 'cap12' }, c1), l1.el), el('div', null, el('p', { class: 'cap12' }, c2), l2.el));
  if (C) {
    const tos = C.to(g, ME), ok = tos.filter(o => !o[2]);
    if (!ok.length) { none(); return true; }
    const toItems = tos.map(o => ({ id: String(o[0]), label: o[1], disabled: !!o[2] }));
    if (C.style === 'popup') {
      const cur = C.remember && ok.some(o => o[0] === a.me().chatTo) ? a.me().chatTo : ok[0][0];
      const L = lists(toItems, C.lines.map((l, i) => ({ id: i, label: l })), String(cur));
      rwin(C.title, el('div', { class: 'chat12' }, two(C.prompts[0], L.to, C.prompts[1], L.say),
        el('div', { class: 'btns right' }, btn(C.buttons[0], () => a.closeModal(), { class: 'quiet' }), btn(C.buttons[1], a.guard(() => {
          const t = val(L.to.get()); if (C.remember) a.me().chatTo = t; sent(H().sendCanned(g, ME, C.make(g, ME, t, +L.say.get())));
        })))), 'chat12w');
      return true;
    }
    // "steps" (2.0, 3.0.1, 4.0.5): what the line needs is chosen under the lists, one popup each (a star, a player, "About What?" then "Which One?", a line of text)
    const L = lists(toItems, C.actions.map((x, i) => ({ id: i, label: x.label })), String(ok[0][0]));
    const more = el('div', { class: 'chat12more' }); let parts = [];
    const sel = (name, opts) => el('select', { name, 'aria-label': name }, ...opts.map(o => el('option', { value: String(o[0]), disabled: o[2] ? 'disabled' : false }, o[1])));
    const build = () => {
      more.textContent = ''; parts = []; let kind = null;
      for (const [prompt, k, opts] of C.actions[+L.say.get()].parts) {
        let c;
        if (k === 'text') c = el('input', { name: prompt, maxlength: opts || 24, 'aria-label': prompt });
        else if (k === 'about') { c = sel(prompt, opts.map((o, i) => [i, o[0]])); c.addEventListener('change', a.guard(() => which())); kind = opts; }
        else c = sel(prompt, C.list(g, ME, k === 'which' ? kind[0][1] : k, a.UI.sel));
        c.dataset.kind = k; parts.push(c); more.append(el('label', { class: 'chat12part' }, el('span', null, prompt.replace('\n', ' ')), c));
      }
    };
    const which = () => { // (2.0's "Which One?" follows its "About What?")
      const ab = parts.find(x => x.dataset.kind === 'about'), w = parts.find(x => x.dataset.kind === 'which'); if (!ab || !w) return;
      const opts = C.actions[+L.say.get()].parts.find(x => x[1] === 'about')[2];
      const n = sel(w.name, C.list(g, ME, opts[+ab.value][1], a.UI.sel)); n.dataset.kind = 'which'; w.replaceWith(n); parts[parts.indexOf(w)] = n;
    };
    L.say.el.addEventListener('click', a.guard(() => { build(); which(); }));
    L.say.el.addEventListener('keyup', a.guard(() => { build(); which(); }));
    build(); which();
    rwin(C.title, el('div', { class: 'chat12' }, two(C.prompts[0].replace('\n', ' '), L.to, C.prompts[1], L.say), more,
      el('div', { class: 'btns right' }, btn('Cancel', () => a.closeModal(), { class: 'quiet' }), btn('Send', a.guard(() => {
        if (parts.some(x => x.dataset.kind !== 'text' && x.value === '')) return;
        const v = parts.map(x => x.dataset.kind === 'text' ? null : val(x.value)), t = parts.find(x => x.dataset.kind === 'text'); if (t) v.text = t.value;
        sent(H().sendCanned(g, ME, C.make(g, ME, val(L.to.get()), +L.say.get(), v)));
      })))), 'chat12w');
    return true;
  }
  const others = a.others();
  if (!others.length) { none(); return true; }
  const lines = ['Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I need money.', 'I need metal.', 'I like you.', 'I hate you.', 'Let’s be allies.'];
  const L = lists(others.map(q => ({ id: String(q.id), label: q.name })), lines.map((l, i) => ({ id: i, label: l })), String(others[0].id));
  const own = el('input', { name: 'custom', maxlength: 80, 'aria-label': 'Or type your own', class: 'chat12own' });
  rwin('Send a message', el('div', { class: 'chat12' }, two('Send to', L.to, 'Say', L.say), el('label', { class: 'chat12part' }, el('span', null, 'Or type your own'), own),
    el('div', { class: 'btns right' }, btn('Cancel', () => a.closeModal(), { class: 'quiet' }), btn('Send', () => { const text = own.value.trim() || lines[+L.say.get()]; const r = H().sendChat(g, ME, +L.to.get(), text); if (r === 'limit') { a.chatLimitToast(); return; } /* (HO.sendChat says nothing on success) */ a.Sound.play(5000); a.closeModal(); a.save(); }))), 'chat12w');
  return true;
}

// Radical Research (4.0.5, 5.0.5, the Palm, iOS): the programs your radical researchers are working on, as a list with each one's picture; the
// one picked is cancelled by OK. The ruleset's own forms (rs.radicalHand.words: its prompt, the picture beside each program, "keep" as the last
// choice and picked at first in 5.0.5, the Palm and iOS, none picked in 4.0.5; 4.0.5's five minutes, after which the window answers OK as it
// stands), or the plain one (a "Cancel Project" button beside OK). RH.discard as the classic window calls it.
function radical12() {
  const a = A(), el = a.el, g = G(), p = a.me(), RH = H().rules(g).radicalHand;
  if (!RH || g.over) return true;
  const cards = RH.cards(g, p);
  if (!cards.length || (RH.full && cards.length < RH.full)) { a.toast(cards.length ? 'Your radical researchers have fewer than four projects: none can be cancelled.' : 'Your radical researchers have no projects yet.'); return true; }
  const W = RH.words, pre = (window.HOTHEME && HOTHEME.prefix) || 'dos:';
  const pic = W && W.pic ? (a.IMG[pre + 'fill/classic-' + W.pic] || a.IMG[W.pic]) : null; // (the skin's 1-bit stand-in for the colour picture)
  if (!W) {
    let sel = null;
    const list = list12(cards.map((c, i) => ({ id: i, label: H().say(g, c.text) })), { label: 'Radical Research', onpick: (i) => { sel = i; go.disabled = false; } });
    const go = btn('Cancel Project', () => { if (sel == null) return; RH.discard(g, p, cards[sel].id); a.save(); a.closeModal(); a.Sound.play(7002); a.toast('That project has been cancelled.'); }, { disabled: true });
    rwin('Radical Research', el('div', { class: 'rad12' }, el('p', null, 'Your radical researchers are working on these projects. You may cancel one; another takes its place after the next discovery.'), list.el,
      el('div', { class: 'btns right' }, go, btn('OK', () => a.closeModal()))), 'rad12w');
    return true;
  }
  const items = cards.map((c, i) => ({ id: String(i), label: H().say(g, c.text), pic: pic && pic.src, picSize: 36 }));
  if (W.keep) items.push(null, { id: 'keep', label: W.keep });
  let timer = null;
  const list = list12(items, { value: W.keep ? 'keep' : null, label: W.prompt || 'Radical Research', onpick: () => a.Sound.play(7001) });
  const timed = (b) => { b.dataset.timed = 1; return b; }; // (Auto Play answers it: js/skins/classic/ui.js runAutoPlay)
  const done = () => { clearTimeout(timer); const v = list.get(); a.closeModal(); if (v == null || v === 'keep') return; RH.discard(g, p, cards[+v].id); a.save(); a.Sound.play(7002); };
  rwin(W.title || '', el('div', { class: 'rad12' }, W.prompt ? el('p', null, W.prompt) : null, list.el, el('div', { class: 'btns right' }, timed(btn(W.ok || 'OK', done)))), 'rad12w', { onClose: () => clearTimeout(timer) });
  if (RH.timeout) timer = setTimeout(() => { if (a.UI.modal && a.UI.modal.contains(list.el)) done(); }, RH.timeout * 1000);
  return true;
}

// Auto Play: the computer plays your turns until something interesting happens. 1.2 had none; the later versions' windows are three (5.0.5's
// with its "Auto Play" box, iOS's with Play One Turn and a STOP button, the generic one with a number of turns and what to stop for), here in one
// layout of 1.2's: the way to play as a two-row list, the computer's settings as 1.2's sliders (the classic code's own, autoPlaySliders), the
// check boxes, "Click through messages every" as a slider. runAutoPlay as the classic window calls it; the settings kept as it keeps them.
function autoplay12() {
  const a = A(), el = a.el, g = G(), rs = H().rules(g), kind = rs.autoPlayWindow === 'ios' ? 'ios' : rs.autoPlayWindow === '505' ? '505' : 'generic', where = a.autoPlayWhere();
  const D = Object.assign(kind === '505' ? { on: true, computer: true } : {}, rs.autoPlayDefaults || { stop: true, every: 4 }, kind === '505' ? (a.Prefs.auto505 || {}) : {});
  const chk = (name, label, on, o) => { const i = el('input', Object.assign({ type: 'checkbox', name, checked: on ? 'checked' : false }, o || {})); return { i, el: el('label', { class: 'chk' }, i, el('span', null, label)) }; };
  const modeWords = kind === '505' ? ['Have Computer Play For Me', 'Just End My Turns'] : kind === 'ios' ? ['Computer Play For Me', 'Just End My Turns Only'] : ['Have the computer play for me', 'Just end my turns'];
  const mode = list12([{ id: 'computer', label: modeWords[0] }, { id: 'end', label: modeWords[1] }], { value: kind === '505' ? (D.computer ? 'computer' : 'end') : 'computer', label: 'Play', onpick: () => sync() });
  mode.el.classList.add('ap12mode');
  let sl = null;
  const showSl = kind === '505' || where === 'autoplay';
  if (showSl) sl = a.autoPlaySliders();
  const on = kind === '505' ? chk('on', 'Auto Play', D.on) : null, stop = kind !== 'generic' ? chk('stop', 'Turn Off When Something Interesting Happens', D.stop !== false) : null;
  const secs = el('b', null, String(D.every || 0));
  const every = el('input', { type: 'range', name: 'every', min: 0, max: 10, value: D.every || 0, 'aria-label': 'Seconds', oninput: (e) => { secs.textContent = e.target.value; } });
  const turns = kind === 'generic' ? el('input', { type: 'number', name: 'turns', min: 1, max: 500, value: 20, class: 'ap12turns', 'aria-label': 'For up to this many turns' }) : null;
  const gen = kind === 'generic' ? { won: chk('won', 'Battles I win', true), lost: chk('lost', 'Battles I lose', true), news: chk('news', 'Colonies, tech levels and other news', true) } : null;
  const sync = () => { if (sl) for (const i of sl.box.querySelectorAll('input')) i.disabled = kind === '505' && mode.get() !== 'computer'; };
  const go = (start) => {
    if (sl) sl.apply();
    if (kind === '505') { const o = { on: on.i.checked, computer: mode.get() === 'computer', stop: stop.i.checked, every: +every.value || 0 }; a.Prefs.auto505 = o; a.savePrefs(); a.closeModal(); if (o.on) a.runAutoPlay({ turns: Infinity, computer: o.computer, won: o.stop, lost: o.stop, news: o.stop, every: o.every, stopButton: true }); return; }
    a.closeModal();
    if (kind === 'ios') { const s = stop.i.checked; a.runAutoPlay({ turns: Infinity, computer: mode.get() === 'computer', won: s, lost: s, news: s, every: +every.value || 0, stopButton: true }); return; }
    a.runAutoPlay({ turns: +turns.value || 10, computer: mode.get() === 'computer', won: gen.won.i.checked, lost: gen.lost.i.checked, news: gen.news.i.checked });
  };
  const btns = el('div', { class: 'btns right' });
  if (where === 'config') btns.append(btn('Config…', () => { a.closeModal(); a.openAutoPlaySettings(a.openAutoPlay); }, { class: 'quiet' }));
  if (kind === 'ios') btns.append(btn('Play One Turn', () => { if (sl) sl.apply(); a.closeModal(); a.playOneTurn(); }, { class: 'quiet' }));
  if (kind === '505') btns.append(btn('Cancel', () => a.closeModal(), { class: 'quiet' }));
  btns.append(btn(kind === '505' ? 'OK' : 'Start', () => go()));
  rwin(kind === '505' ? 'Auto Play' : 'Auto play', el('div', { class: 'ap12' },
    on ? on.el : null, el('p', { class: 'cap12' }, 'Play'), mode.el, sl ? sl.box : null,
    gen ? el('div', null, el('p', { class: 'cap12' }, 'Stop when something interesting happens'), gen.won.el, gen.lost.el, gen.news.el) : null,
    stop ? el('div', null, stop.el, kind === '505' ? el('p', { class: 'fine' }, 'Battles, colonizations, tech level changes, etc.') : null) : null,
    kind !== 'generic' ? el('label', { class: 'slide ap12every' }, el('span', null, kind === '505' ? 'Click through messages every:' : 'Click through the messages every'), every, el('output', null, secs, ' ', 'Seconds')) : null,
    turns ? el('label', { class: 'chat12part' }, el('span', null, 'For up to this many turns'), turns) : null, btns), 'ap12w');
  sync();
  return true;
}

// Dip Into Savings (3.0.1 on): the question, one bar (the share of the savings that goes into the budget each turn), what it is now, Cancel, OK.
// The ruleset's own words (rs.windowWords.dip: 5.0.5's PPob 157) and its maximum (rs.dipMax), as the classic window has them.
function dip12() {
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g), W = a.winWords('dip'), max = rs.dipMax || 100;
  const now = raw('b', (p.dip || 0) + '%');
  const bar = vbar12({ max, value: p.dip || 0, h: 60, ticks: Math.min(10, max), step: rs.dipMax ? 1 : 5, label: W ? W.title : 'Dip into savings', text: (n) => n + '%', onchange: (n) => { now.textContent = n + '%'; } });
  const marks = W && W.marks ? W.marks : [max + '%', Math.round(max / 2) + '%', '0%'];
  const ok = () => { const v = bar.get(); if (rs.dipSet) rs.dipSet(g, p, v); else p.dip = v; a.closeModal(); a.renderPanel(); a.save(); };
  rwin(W ? W.title : 'Dip into savings', el('div', { class: 'dip12' },
    el('div', { class: 'dip12row' }, el('p', null, W ? W.text : 'Each turn, move this share of your savings into the budget'),
      el('div', { class: 'dip12bar' }, bar.el, el('div', { class: 'marks12' }, ...marks.map(m => el('span', null, m))))),
    el('p', { class: 'fine' }, W ? W.note : 'Once started, you will continue to dip each turn until cancelled.', ' ', now),
    el('div', { class: 'btns right' }, btn(W ? W.cancel : 'Cancel', () => a.closeModal(), { class: 'quiet' }), btn(W ? W.ok : 'OK', ok))), 'dip12w');
  return true;
}

// Surrender (3.0.1 on): who to surrender to, a list; yourself and those out dimmed, then "No One". The questions and the words as the classic window's
// (rs.windowWords.surrender: 5.0.5's PPob 147: OK the first time asks Alert 1, Cancel while surrendering takes it back, Alert 2).
function surrender12() {
  const a = A(), el = a.el, g = G(), p = a.me(), ME = a.ME, W = a.winWords('surrender');
  const set = (to) => { H().surrender(g, ME, to); a.save(); a.renderPanel(); };
  if (W) {
    const cur = p.surrenderTo;
    const list = list12([...g.players.map(q => ({ id: q.id, label: q.name, disabled: q.id === ME || !q.alive || q.surrendered })), null, { id: -1, label: W.noOne }], { value: cur == null || cur === -1 ? -1 : cur, label: W.text });
    rwin(W.title, el('div', { class: 'surr12' }, el('p', null, W.text), list.el,
      el('div', { class: 'btns right' },
        btn(W.cancel, () => { a.closeModal(); if (cur != null) { set(null); a.toast(H().say(g, H().DATA.alerts[2] || 'You are no longer surrendering to anyone.')); } }, { class: 'quiet' }),
        btn(W.ok, () => { const to = list.get(); a.closeModal(); if (cur == null) a.confirmBox(H().say(g, H().DATA.alerts[1] || 'Do you really want to surrender?'), () => set(to)); else if (to !== cur) set(to); }))), 'surr12w');
    return true;
  }
  if (p.surrenderTo != null) { a.confirmBox('You are surrendering at the end of this turn. Take it back?', () => { H().surrender(g, ME, null); a.save(); }); return true; }
  const list = list12([...a.others().map(q => ({ id: q.id, label: q.name })), { id: -1, label: 'No one' }], { value: a.others().length ? a.others()[0].id : -1, label: 'Surrender to' });
  rwin('Surrender', el('div', { class: 'surr12' }, el('p', null, H().say(g, H().DATA.alerts[1] || 'Do you really want to surrender?')), el('p', { class: 'cap12' }, 'Surrender to'), list.el,
    el('p', { class: 'fine' }, 'Your fleets are dismantled. Whoever you surrender to gets your savings, your metal, and your planets.'),
    el('div', { class: 'btns right' }, btn('Cancel', () => a.closeModal(), { class: 'quiet' }), btn('Surrender', () => { H().surrender(g, ME, list.get()); a.closeModal(); a.save(); a.toast('You will surrender at the end of this turn.'); }))), 'surr12w');
  return true;
}

// DLOG 6010 "Create New Ship Type…" ⌘K (CreateShipType @111866): ALRT 3280 first when there are 20 types; "Name of New Ship Type:" (15
// letters, "Name It For Me"), the class menu (MENU 6015), five sliders each "%d/%d" (its level / the most), "Dev. Cost:", "Prod. Cost:",
// "Metal Cost:"; "Create" asks ALRT 3040 until a name is given and ALRT 3050 until a slider has been moved
const ALERT_TYPES = {
  en: { full: ['Sorry, but Spaceward Ho! allows you to have only 20 ship types at one time. ', 'If you would like to create another ship type, scrap an old type by checking the “Scrap” box for it in the “List Ship Types…” Dialog.', 'The ship will be scrapped during the turn update and you can create a new type next turn…'],
    name: ['Please name your new ship type.'], tech: ['Please set your new ship type’s tech levels.'] },
  fr: { full: ['Désolé, mais Spaceward Ho! vous autorise seulement 20 modèles de vaisseaux simultanés. ', 'Pour créer ce nouveau modèle, recyclez-en d\'abord un ancien en cochant la case correspondante de la boîte de dialogue.', 'Ce modèle sera détruit lors de la mise à jour du tour, et vous pourrez en créer un autre au prochain tour.'],
    name: ['Merci de baptiser votre nouveau modèle de vaisseau.'], tech: ['Merci d\'affecter un minimum technologique à votre nouveau modèle.'] },
};
// The dialog as DITL 6010 lays it out (1.2F's, read in its resource fork; 2.0.1's is the same dialog, 458 x 270, a few items a pixel or two
// apart and in English), Jake's System 6 capture of 1.2F (19 Nov 2026): "Nom du nouveau modèle:" (10, 40), the field (13, 70, 174 x 16),
// the ship's picture in user item 4 (210, 20, 243 x 76: DRAWNEWSHIPTYPEPICTURE, DrawShipPicture of the levels set), the five rows: the
// level's name (7, 110 ...), "%d/%d" (its level / the most, 80, 110 ...: CreateShipType's sprintf) and its scroll bar (CNTL 6010-6014, 70 x 16
// at 123, 110 ...: the standard bar, empty when the level can't move), the Class pop-up (CNTL 6015, 214 x 20 at 221, 114, its title 90
// wide), "CT Dév:" / "CT Prod:" / "CT Métal:" (220, 140 ...) and their values (310), "Donner un nom" (76, 220), Annuler (280, 220), Créer
// (360, 221) with the default's ring (user item 3). SetSBMinMax @111c3c sets the bars' ranges: rs.designLimits / designMin.
const DITL6010 = {
  12: { title: [40, 10, 57, 190], field: [70, 13, 86, 187], pic: [20, 210, 96, 453], rows: [110, 130, 150, 170, 190], lab: [7, 74], num: 80, bar: 123,
    pop: [114, 221, 134, 435], popW: 90, costL: [220, 85], costV: [310, 104], costY: [140, 160, 180], name: [220, 76, 240, 194], cancel: [220, 280, 240, 338], ok: [221, 360, 241, 418] },
  20: { title: [40, 10, 58, 179], field: [70, 13, 86, 187], pic: [20, 210, 96, 453], rows: [110, 130, 150, 170, 190], lab: [10, 66], num: 80, bar: 123,
    pop: [110, 220, 130, 434], popW: 90, costL: [220, 85], costV: [310, 104], costY: [140, 160, 180], name: [220, 85, 240, 195], cancel: [220, 280, 240, 338], ok: [220, 360, 240, 418] },
};
const WORDS6010 = {
  fr: { title: 'Nom du nouveau modèle:', rows: ['Distance', 'Vitesse', 'Armes', 'Boucliers', 'Mini'], cls: 'Classe:', costs: ['CT Dév:', 'CT Prod:', 'CT Métal:'], name: 'Donner un nom', cancel: 'Annuler', ok: 'Créer' },
  en: { title: 'Name of New Ship Type:', rows: ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'], cls: 'Class:', costs: ['Dev. Cost:', 'Prod. Cost:', 'Metal Cost:'], name: 'Name It For Me', cancel: 'Cancel', ok: 'Create' },
};
// a dialog's scroll bar (the standard control, drawn as the map's: paintBar), horizontal, L long; arrows a step, the grey a step towards the
// pointer, the thumb dragged and let go; the keyboard's arrows (the remake's)
function dlgBar(L, get, set, at) {
  const a = A(), c = a.el('canvas', { class: 'cv12' }), b = { c, L };
  const el = a.el('div', { class: 'dbar12', role: 'scrollbar', tabindex: 0, 'aria-orientation': 'horizontal' }, c);
  let press = null, ghost = null;
  const paint = () => { const g = get(), span = g.max - g.min; el.setAttribute('aria-valuemin', g.min); el.setAttribute('aria-valuemax', g.max); el.setAttribute('aria-valuenow', g.v);
    el.setAttribute('aria-disabled', span > 0 ? 'false' : 'true'); paintBar(b, false, L, { on: true, value: g.v - g.min, max: span, press, ghost, at }); };
  const pos = (e) => { const r = c.getBoundingClientRect(); return (e.clientX - r.left) / r.width * L; };
  const thumbAt = () => { const g = get(); return 15 + Math.round((L - 46) * (g.v - g.min) / Math.max(1, g.max - g.min)); };
  const step = (d) => { const g = get(), n = Math.max(g.min, Math.min(g.max, g.v + d)); if (n !== g.v) set(n); paint(); };
  let timer = 0, drag = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); el.focus({ preventScroll: true });
    const g = get(); if (g.max <= g.min) return;
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    const p = pos(e), t = thumbAt();
    if (p >= t && p < t + 16 && p >= 16 && p < L - 16) { drag = { p0: p, t0: t }; ghost = t; paint(); return; }
    const d = p < 16 ? -1 : p >= L - 16 ? 1 : p < t ? -1 : 1;
    press = p < 16 ? 'lo' : p >= L - 16 ? 'hi' : null;
    const tick = () => { step(d); timer = setTimeout(tick, 100); }; tick();
  });
  el.addEventListener('pointermove', (e) => { if (drag) { ghost = Math.max(15, Math.min(L - 31, drag.t0 + pos(e) - drag.p0)); paint(); } });
  const up = (e) => {
    clearTimeout(timer); press = null;
    if (drag) { const g = get(), T = L - 46, n = g.min + Math.round(Math.max(0, Math.min(1, T > 0 ? (ghost - 15) / T : 0)) * (g.max - g.min)); drag = null; ghost = null; if (e.type !== 'pointercancel' && n !== g.v) set(n); }
    paint();
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  return { el, paint };
}
function createType() {
  const a = A(), el = a.el, g = G(), p = a.me(), W = pickW(ALERT_TYPES);
  if (p.designs.filter(d => !d.scrapped).length >= (H().rules(g).maxDesigns || 20)) { alertBox(W.full); return; }
  const types = CLASSES(), D = DITL6010[V2 || lang() !== 'fr' ? 20 : 12], /* (English has no 1.2 of its own: 2.0.1's English dialog) */ Wd = WORDS6010[lang()] || WORDS6010.en, K = ['R', 'V', 'W', 'S', 'M'];
  const st = { type: types[0] || 'scout', R: 0, V: 0, W: 0, S: 0, M: 0, name: '' };
  let named = false, moved = false;
  const lim = (k) => { const L = H().designLimits(g, p, st.type), min = k === 'R' && st.type === 'satellite' ? 0 : H().designMin(g, k, st.type); return { min, max: k === 'R' && st.type === 'satellite' ? 0 : Math.max(min, L[k] || min) }; };
  const clamp = () => { for (const k of K) { const l = lim(k); st[k] = Math.max(l.min, Math.min(l.max, st[k])); } };
  clamp();
  // the field: its frame 3 pixels outside the text's rectangle, as a dialog's edit text item is drawn
  const fr = D.field, name = el('input', { type: 'text', maxlength: 15, value: '', 'aria-label': Wd.title, style: at20([fr[0] - 3, fr[1] - 3, fr[2] + 3, fr[3] + 3]),
    oninput: () => { st.name = name.value.trim(); named = !!st.name; },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } else if (e.key.length === 1 && name.value.length >= 15 && name.selectionStart === name.selectionEnd && a.beep) a.beep(); } });
  name.setAttribute('translate', 'no');
  const pr = D.pic, picBox = el('div', { style: at20(pr) + ';display:flex;justify-content:center;align-items:center;overflow:hidden', 'aria-hidden': 'true' });
  const drawPic = () => { picBox.innerHTML = ''; const im = a.shipImgEl({ type: st.type, R: st.R, V: st.V, W: st.W, S: st.S, M: st.M, name: st.name }, pr[2] - pr[0]); im.style.maxWidth = '100%'; im.style.width = 'auto'; im.style.imageRendering = 'pixelated'; picBox.append(im); };
  const nums = [], bars = [], parts = [];
  K.forEach((k, i) => {
    const y = D.rows[i];
    parts.push(txt20(Wd.rows[i], [y, D.lab[0], y + 16, D.lab[0] + D.lab[1]]));
    const n = raw('span', '', { class: 'dt20', style: at20([y, D.num, y + 16, D.num + 43]) }); nums.push(n); parts.push(n);
    const b = dlgBar(70, () => Object.assign({ v: st[k] }, lim(k)), (v) => { st[k] = v; moved = true; show(); }, [D.bar, y]);
    b.el.setAttribute('aria-label', Wd.rows[i]); b.el.setAttribute('style', at20([y, D.bar, y + 16, D.bar + 70])); bars.push(b); parts.push(b.el);
  });
  // the Class pop-up (CNTL 6015, the standard pop-up menu control): its title, then the box with its shadow and the black triangle; the menu the system's
  const pp = D.pop, sel = el('select', { class: 'pop12', 'aria-label': Wd.cls, style: at20([pp[0], pp[1] + D.popW, pp[2] - 1, pp[3] - 1]),
    onchange: () => { st.type = sel.value; clamp(); show(); } }, ...types.map(t => raw('option', cls(t), { value: t })));
  const costs = D.costY.map((y, i) => { parts.push(txt20(Wd.costs[i], [y, D.costL[0], y + 16, D.costL[0] + D.costL[1]])); const v = raw('span', '', { class: 'dt20', style: at20([y, D.costV[0], y + 16, D.costV[0] + D.costV[1]]) }); parts.push(v); return v; });
  const show = () => {
    K.forEach((k, i) => { nums[i].textContent = `${st[k]}/${lim(k).max}`; bars[i].paint(); });
    const c = H().designCost(g, st);
    costs[0].textContent = '$' + nice(c.protoTotal != null ? c.protoTotal : c.money); costs[1].textContent = '$' + nice(c.money); costs[2].textContent = nice(c.metal);
    drawPic();
  };
  const create = () => {
    if (!named || !st.name) { alertBox(W.name); return; }
    if (!moved) { alertBox(W.tech); return; }
    H().findOrCreateDesign(g, p, { type: st.type, R: st.R, V: st.V, W: st.W, S: st.S, M: st.M, name: st.name });
    a.closeModal(); a.save(); a.renderPanel();
  };
  const B = (t, r, fn, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
  const box = dlog20(458, 270, txt20(Wd.title, D.title), name, picBox, ...parts, txt20(Wd.cls, [pp[0] + 1, pp[1] - (V2 ? 1 : 0), pp[2], pp[1] + D.popW]), sel, ...[],
    B(Wd.name, D.name, () => { st.name = H().designName(g, p, st.type); name.value = st.name; named = true; name.focus(); name.select(); allSel405(name); }), // (selected: CreateShipType's SelIText)
    B(Wd.cancel, D.cancel, () => a.closeModal()), B(Wd.ok, D.ok, create, true));
  box.classList.add('ct6010');
  show();
  a.modal('', box, { cls: 'mac12 dl20w dlg6010', label: Wd.title });
  setTimeout(() => name.focus(), 0);
}

// the players' strip at the foot of the map window (DrawIconRect @c5452): each player's face (your own planet for you), the name, a cross
// over a player who is out, and a check mark by a player who has ended the turn
function roster(panel) {
  const a = A(), el = a.el, g = G();
  if (!g) return;
  const later = H().rules(g).id !== '12'; // 1.2's own rules: the strip is as 1.2 draws it
  const box = el('section', { class: 'box roster12', 'aria-label': 'Players' });
  for (const p of g.players) {
    const key = p.id === a.ME ? 'white0_0' : 'bad' + (p.face || 0) + '_0', im = a.IMG[key];
    const done = !p.human || (g.done || []).includes(p.id);
    // (the remake's own: a later ruleset's pacts, a ring round the face, double for a best buddy: the idea of 3.0.1's halo drawn in 1 bit,
    // as the halo's picture is only the top of a planet's ring; 1.2's own rules show none)
    const bud = later && p.id !== a.ME && p.alive && H().isBuddy(g, a.ME, p.id), ally = bud || (later && p.id !== a.ME && p.alive && H().isAllied(g, a.ME, p.id));
    const face0 = im ? el('img', { src: im.src, alt: '', width: 16, height: 16 }) : el('span');
    const face = ally ? el('span', { class: 'rface remake12 ' + (bud ? 'buddy' : 'ally'), title: bud ? 'Your best buddy' : 'Your ally' }, face0) : face0;
    box.append(el('div', { class: 'rrow' + (p.alive ? '' : ' out') },
      face, raw('span', p.name, { class: 'rname' }),
      done && p.alive ? raw('span', '✓', { class: 'rdone', 'aria-label': 'done' }) : null));
  }
  // (the remake's own: in a later ruleset the strip opens the Players window, where the pacts are; no right click)
  if (later) { box.classList.add('remake12', 'rclick'); box.setAttribute('role', 'button'); box.tabIndex = 0; box.title = 'Players'; box.addEventListener('click', () => a.openPlayers()); box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.openPlayers(); } }); }
  panel.append(box);
}

// the status window while the turn is worked out (EndTurn @a0004, OpenStatusDialog: DLOG 7000, its text and progress bar; STR# 1040)
const PASSES = {
  en: ['Processing Turn...', 'Pass 1 for Player %d...', 'Battle Stage...', 'Pass 2 for Player %d...', 'Writing Game File...'],
  fr: ['Calcul du tour...', 'Phase 1 pour Joueur %d...', 'Phase des batailles...', 'Phase 2 pour Joueur %d...', 'Ecriture fichier Jeu...'],
};
// the status window (DLOG 7000, shot031, lost003-007): 243 x 73 inside the frame, the words in Chicago 12 at (13, 15) and a 200 x 16 bar at (13, 39), black line, filled with a black and white checker as far as the work has got
function status20(text, max) {
  const a = A(), el = a.el, txt = raw('span', text, { class: 'dt20', style: 'position:absolute;left:13px;top:15px;white-space:nowrap' }), fill = el('div', { class: 'fill20' });
  const bar = el('div', { class: 'bar20', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, style: 'position:absolute;left:13px;top:39px' }, fill);
  const st = { txt, box: dlog20(237, 67, txt, bar), set value(v) { fill.style.width = Math.round(198 * Math.min(1, v / max)) + 'px'; bar.setAttribute('aria-valuenow', v); } };
  st.value = 0; return st;
}
function turnProgress(g, go) {
  const a = A(), el = a.el, W = pickW(PASSES), n = g.players.length;
  const steps = [W[0]];
  if (V4) { // (4.0.5: PerformEndTurn @c000c, DoOneTurn: "Processing Year %d..." for each ten years of the turn, then "Seeing What Happened...": shots 194-201)
    steps.length = 0; const yp = (g.opts && +g.opts.yearsPerTurn) || 10;
    for (let y = 10; y <= yp; y += 10) { steps.push(`Processing Year ${g.year + y}...`); steps.push(`Processing Year ${g.year + y}...`); }
    steps.push('Seeing What Happened...', 'Seeing What Happened...');
  } else {
  for (let i = 1; i <= n; i++) steps.push(fill(W[1], i));
  steps.push(W[2]);
  for (let i = 1; i <= n; i++) steps.push(fill(W[3], i));
  steps.push(W[4]);
  }
  const st = status20(steps[0], steps.length), txt = st.txt, bar = st;
  a.modal('', st.box, { cls: 'small mac12 dl20w', label: steps[0] });
  let i = 0;
  const step = () => {
    if (++i >= steps.length) { a.closeModal(); go(); return; }
    txt.textContent = loc(steps[i]); bar.value = i;
    setTimeout(step, 40);
  };
  setTimeout(step, 40);
}

// the budget and technology boxes as 1.2 draws them: the budget bars' heading strip (DrawHBarControl @c091e: "0%" at the left, "100%"
// at the right, STR# 1001.6 and .10, and the scale's word "Lin" / "Log", 1005.24 / .23; English Mac 2.0.1 "Linear" / "Log"), the slots
// "Tech" and "Epargne" (1005.25, .26), a colony's name in italics when its share is under what pays its loss and underlined when it is
// the selected star, a tick at that least share; the technology window's "Technologie" / "Niveaux actuels" (1001.11-12; English
// "Tech Spending", "Current Levels:") over the five bars
const BAR_WORDS = { fr: { lin: 'Lin', log: 'Log', tech: 'Tech', sav: 'Epargne', head: 'Technologie', levels: 'Niveaux actuels' },
  en: { lin: 'Linear', log: 'Log', tech: 'Tech', sav: 'Savings', head: 'Tech Spending', levels: 'Current Levels:' } };
function bars(panel, B) {
  const a = A(), el = a.el, g = G(), W = pickW(BAR_WORDS), rs = H().rules(g), p = a.me();
  if (B.budget) {
    const h = B.budget.querySelector('h3');
    if (h) {
      const sc = a.budgetScale();
      h.textContent = ''; h.classList.add('strip12');
      h.append(raw('span', '0%'), raw('span', sc.id === 'log' ? W.log : W.lin), raw('span', '100%'));
    }
    const rows = B.budget.querySelectorAll('.barrow'), low = new Set((rs.underfunded ? rs.underfunded(g, p) : []).map(s => s.id));
    (B.ents || []).forEach((e, i) => {
      const r = rows[i]; if (!r) return;
      const lab = r.querySelector('.blabel');
      if (lab && e.key === 'tech') { lab.textContent = loc(W.tech); lab.setAttribute('translate', 'no'); }
      if (lab && e.key === 'savings') { lab.textContent = loc(W.sav); lab.setAttribute('translate', 'no'); }
      if (e.star != null && lab) {
        lab.style.fontStyle = low.has(e.star) ? 'italic' : '';
        lab.style.textDecoration = a.UI.sel === e.star ? 'underline' : '';
        lab.style.fontWeight = 'normal';
        // (FollowStarNameClick @c2388: a click on a colony's name selects it and brings the map to it)
        lab.style.cursor = 'pointer'; lab.onclick = (ev) => { ev.stopPropagation(); a.UI.sel = e.star; a.centerOn(e.star); a.renderPanel(); a.draw(); };
        const min = rs.minShare ? rs.minShare(g, p, e.star) : 0, tr = r.querySelector('.track');
        if (min > 0 && tr) { tr.style.position = 'relative'; tr.append(el('div', { class: 'mintick', style: `left:${(a.budgetScale().toX(min) * 100).toFixed(1)}%` })); }
      }
    });
  }
  if (B.tech) {
    const h = B.tech.querySelector('h3');
    if (h) { h.textContent = loc(W.head); h.setAttribute('translate', 'no'); h.after(raw('p', W.levels, { class: 'sub' })); }
  }
}

// WaitForInput (1.2F @e2672, 2.0.1 @e2b88, 3.0.1 @f3c24: a mouse-down or a key-down ends it): any key shuts the window, as a click does
function anyKey(d) {
  d.tabIndex = -1; d.style.outline = 'none'; setTimeout(() => d.focus({ preventScroll: true }), 0);
  d.addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || /^(Shift|Meta|Control|Alt|CapsLock|Tab)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); A().closeModal(); });
}
// The licensee's plate of 3.0.1 and 4.0.5, PICT 4010 (CreateLicensePict 3.0.1 @c036a, 4.0.5 @40364), 384 x 46: "Licensed to:" in Chicago 12 condensed in the left 74, then, red (ForeColor 205) on
// a colour screen, "%P\r%P\rSpaceward Ho! 3.0.1 (%3.3d-%3.3d-%2.2d)" from 74: the name, the organisation and a number the program makes once, when it is personalized (GetLicenseStrings @c0112,
// @40126): the years since 1992 and the month, and two random ones. 4.0.5's own string says 4.0.3. The remake doesn't ask: the licensee is DOS 2.0's (a.licensee()), the number is made
// the first time the plate is seen and kept on the device
function licence301() {
  const k = V4 ? 'ho5.licence.mac405' : 'ho5.licence.mac301', z = (n, w) => String(n).padStart(w, '0'), D = new Date();
  let n = null; try { n = localStorage.getItem(k); } catch (e) { /* no storage */ }
  if (!/^\d{3,}-\d{3}-\d\d$/.test(n || '')) {
    n = z(Math.max(1, D.getFullYear() - 1992) * 100 + D.getMonth() + 1, 3) + '-' + z(Math.floor(Math.random() * 1000), 3) + '-' + z(Math.floor(Math.random() * 100), 2);
    try { localStorage.setItem(k, n); } catch (e) { /* no storage */ }
  }
  return `Spaceward Ho! ${V4 ? '4.0.3' : '3.0.1'} (${n})`;
}
function plate(t, l, colour) {
  const L = A().licensee(), line = (s, i) => raw('span', s, { class: 'dt20', translate: 'no', style: at20([t + 16 * i, l + 74, t + 16 * i + 16, l + 384]) + ';white-space:nowrap' + (colour ? ';color:#d00' : '') });
  return [raw('span', 'Licensed to:', { class: 'dt20', style: at20([t, l, t + 16, l + 74]) + ';letter-spacing:-1px;white-space:nowrap' }), line(L.name, 0), line(L.org, 1), line(licence301(), 2)];
}
// the Apple menu's "About Spaceward Ho! 1.2…" (DoAppleMenu @e2604: DLOG 1101, PICT 1001 over PICT 4010; a click closes it, WaitForInput)
function aboutBox() {
  const a = A(), el = a.el, im = a.IMG['dos:p1001'], pl = a.IMG['dos:p4010'];
  // 3.0.1 (DoAppleMenu @f3b48): a plain dialog box (procID 1), no title bar or close box; in black and white DLOG 1101, 383 x 304: PICT 1001 at (-2, -1) to (384, 257), the licensee's
  // plate, PICT 4010, at (258, -1); in colour 1100, 384 x 316: PICT 1000 at (0, 0) to (384, 270), the plate at (270, -1). 4.0.5 (@82f9e): 1101 and 1100 are both 304 x 310: the start-up
  // window's splash (PICT 1003 / 1002), the credits, PICT 1001, at (200, 0, 264, 261), New World Computing's mark, PICT 7081 / 7080, at (208, 236, 250, 305), the plate at (264, 0),
  // cut off by the window. In colour both play 10000, "Move 'em out!", and 4.0.5's cowboy moves (WaitForInputAndAnimate @83136). Any key or a click shuts them (WaitForInput @f3c24).
  // Beside Jake's shot 026 and the Mac OS 9 captures of 3.0.1 27 Dec 2026: until then the plate was blank, 3.0.1's colour picture was squeezed into the black-and-white window, and 4.0.5's was 3.0.1's window with 4.0.5's credits stretched over it
  if (V3) {
    const src = (n) => { const i = a.IMG['dos:p' + n]; return i && i.src; }, pic = (n, r, alt) => src(n) ? el('img', { src: src(n), alt: alt || '', style: at20(r) + ';image-rendering:pixelated' }) : null;
    const c = COLOUR3; // (the colour skins have PICT 1000 as p1001, 1002 as p1003)
    let d;
    if (V4) {
      const cv = el('canvas', { width: 304, height: 200, 'aria-hidden': 'true', style: at20([0, 0, 200, 304]) + ';image-rendering:pixelated' });
      d = dlog20(304, 310, pic(1003, [0, 0, 200, 304], 'Spaceward Ho!'), c ? cv : null, pic(1001, [200, 0, 264, 261]), pic(c ? 7080 : 7081, [208, 236, 250, 305]), ...plate(264, 0, c));
      if (c) setTimeout(() => window.HOMAC4.cowboy(cv.getContext('2d'), a.IMG, a.Sound, () => cv.isConnected), 0);
    } else d = dlog20(c ? 384 : 383, c ? 316 : 304, pic(1001, c ? [0, 0, 270, 384] : [-1, -2, 257, 384], 'Spaceward Ho!'), ...plate(c ? 270 : 258, -1, c));
    d.style.overflow = 'hidden'; d.addEventListener('click', () => a.closeModal());
    a.modal('', d, { cls: 'mac12 dl20w', label: V4 ? 'About Spaceward Ho! 4.0…' : 'About Spaceward Ho! 3.0…' }); anyKey(d);
    if (COLOUR3) a.Sound.play(10000);
    return;
  }
  // 2.0.1 and 1.2F (DoAppleMenu @e2b1a; DLOG 1100 in colour, 385 x 284, 1101 in black and white, 383 x 282: the plain dialog box, procID 1): the picture 1000 / 1001 at (0, 0, 236, 383) and
  // under it the licensee's plate, PICT 4010, at (238, 0) or (236, -1), 384 x 46. 1.2F's file has its plate. 2.0.1's CreateLicensePict @b0238 draws it: "Licensed to:" in Chicago 12 condensed in the
  // left 94, then, red (ForeColor 205) on a colour screen, the name, the organisation and "Spaceward Ho! Version 2.0.1" from 94 (GetLicenseStrings @b006a, asked for once: "Personalize"; the
  // remake doesn't ask, its licensee is DOS 2.0's: a.licensee()). A click or a key shuts it (WaitForInput). Beside the running colour program 27 Dec 2026; until then the page's own window, with a close box
  const c = V2 && window.HOMAC2_COLOUR, L = V2 ? a.licensee() : null, [t, l] = c ? [238, 0] : [236, -1], w = c ? 385 : 383, h = c ? 284 : 282;
  const line = (s, i) => raw('span', s, { class: 'dt20', style: at20([t + 16 * i, l + 94, t + 16 * i + 16, 384]) + ';white-space:nowrap' + (c ? ';color:#d00' : '') });
  const d = dlog20(w, h, im ? el('img', { src: im.src, alt: 'Spaceward Ho!', style: at20([0, 0, 236, 383]) + ';image-rendering:pixelated' }) : null,
    ...(L ? [raw('span', 'Licensed to:', { class: 'dt20', style: at20([t, l, t + 16, l + 94]) + ';letter-spacing:-1px;white-space:nowrap' }), line(L.name, 0), line(L.org, 1), line('Spaceward Ho! Version 2.0.1', 2)]
      : [pl ? el('img', { src: pl.src, alt: '', style: at20([t, l, t + 46, l + 384]) + ';image-rendering:pixelated' }) : null]));
  d.style.overflow = 'hidden'; d.addEventListener('click', () => a.closeModal());
  a.modal('', d, { cls: 'mac12 dl20w', label: V2 ? 'About Spaceward Ho! 2.0…' : 'About Spaceward Ho! 1.2…' }); anyKey(d);
}

// DLOG 6060 "Organize “<type>” Fleets…" (OrganizeFleets @113896): the fleets of the selected fleet's design at the star as piles of ship
// pictures; "To Organize Fleets:", "• Click and drag fleets into desired number of piles", "• Shift-Click selects an entire pile";
// "Group All" (one pile), "Divide All" (a pile per ship); OK makes the piles the fleets (the first fleets keep their records and orders,
// a new pile is a new fleet: rs.organized), Cancel leaves them
function organize(f0) {
  // a fleet of more than one design (5.0.5's can be): this window moves ships of one design between single-design fleets (1.2's rule), so the classic
  // organizer, whose piles are a design in a fleet, does it
  if (Object.keys(f0.ships).length > 1 && A().organizeStyle && A().organizeStyle()) { A().openOrganize(f0.star); return; }
  const a = A(), el = a.el, g = G(), did = +Object.keys(f0.ships)[0], d = H().getDesign(g, a.ME, did);
  const fleets = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === f0.star && f.to == null && Object.keys(f.ships).length === 1 && +Object.keys(f.ships)[0] === did));
  // OrganizeFleets @113896 / DRAWORGFLEETS @113ea8, DrawOneOrgFleet @113f10 (2.0.1's @1137e6 on, the same code; the 1.2F's 05-2250-organize and Jake's organize-*): twelve places, four to a column,
  // each 135 x 40, 45 apart; a fleet each in the order of the records, from the twelfth on all in the last. The small picture 15 in, the count ending where it starts, its baseline 6 above the
  // bottom; the pile held down is inverted, its picture only. A drag carries the outline and moves one ship (Shift: the pile) to the place the pointer is let go over; an empty place beeps.
  // (25 Dec 2026: it had been three to a column, 50 apart, with a pile for every fleet and ship, and OK went through merges that could lose a kept fleet's destination)
  const piles = new Array(12).fill(0); fleets.forEach((f, i) => { piles[Math.min(i, 11)] += f.ships[did]; });
  const box = el('div', { class: 'org12', style: 'position:relative;overflow:hidden;background:#fff' });
  let drag = null;
  const show = () => {
    box.textContent = '';
    piles.forEach((n, i) => {
      if (!(n > 0)) return;
      const pic = smallShip(d, !!drag && drag.i === i); pic.style.cssText += ';position:absolute;left:15px;top:0;margin:0';
      box.append(el('div', { class: 'opile', 'data-pile': i, 'aria-label': `${n} × ${d.name}`, style: `position:absolute;left:${Math.floor(i / 4) * 135}px;top:${(i % 4) * 45}px;width:135px;height:40px` }, pic, raw('span', nice(n), { class: 'ocount' })));
    });
  };
  // the drag: pointer events (a mouse and a finger alike), the outline following the pointer
  const at = (e) => { const r = box.getBoundingClientRect(), z = r.width / box.offsetWidth || 1, x = (e.clientX - r.left) / z - 1, y = (e.clientY - r.top) / z - 1; return { x, y, k: x < 0 || y < 0 || x >= 405 || y >= 180 ? -1 : Math.floor(x / 135) * 4 + Math.floor(y / 45) }; };
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const p = at(e); if (p.k < 0) return; if (!piles[p.k]) { if (a.beep) a.beep(); return; }
    drag = { i: p.k, x: p.x, y: p.y, all: e.shiftKey, ghost: el('div', { class: 'oghost', style: `position:absolute;width:135px;height:40px;left:${Math.floor(p.k / 4) * 135}px;top:${(p.k % 4) * 45}px` }) };
    show(); box.append(drag.ghost); try { box.setPointerCapture(e.pointerId); } catch (x) {}
  });
  box.addEventListener('pointermove', (e) => { if (!drag) return; const p = at(e); drag.ghost.style.translate = `${Math.round(p.x - drag.x)}px ${Math.round(p.y - drag.y)}px`; });
  const drop = (e) => {
    if (!drag) return; const { i, all } = drag, k = e.type === 'pointercancel' ? -1 : at(e).k; drag = null;
    if (k >= 0 && k !== i) { const n = all || e.shiftKey ? piles[i] : 1; piles[i] -= n; piles[k] += n; }
    show();
  };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
  show();
  const total = () => piles.reduce((x, y) => x + y, 0);
  const grp = () => { const t = total(); piles.fill(0); piles[0] = t; show(); };
  const dvd = () => { let t = total(); const per = Math.max(1, Math.floor(t / 12)); for (let k = 0; k < 11; k++) { piles[k] = Math.min(per, t); t -= piles[k]; } piles[11] = Math.max(0, t); show(); };
  // OK: the first fleets keep their records (orders, colonists aboard or not) and take the piles; one whose place is empty, or past the twelfth, is removed; each place past the fleets is a new fleet
  // (NewFleet @110004: Colony Ships loaded); every one gets the least fuel used among them
  // (another version's rules played in this look: its own rs.organized, through the engine's split and merge)
  const engine = () => {
    const P = fleets.map((f, i) => ({ f, n: i < 12 ? piles[i] : 0 })).concat(piles.slice(fleets.length).map(n => ({ f: null, n })));
    // the piles that stay with a fleet, the ships to hand out, then the new piles
    const temps = [];
    for (const p of P) if (p.f && p.n < p.f.ships[did]) {
      if (p.n === 0) temps.push(p.f); else { const t = H().splitFleet(g, p.f, { [did]: p.f.ships[did] - p.n }); if (t) temps.push(t); }
    }
    const take = (need) => { // a fleet of exactly `need` ships from the temps
      let got = null;
      while (need > 0 && temps.length) {
        let t = temps[0];
        if (t.ships[did] > need) t = H().splitFleet(g, t, { [did]: need }); else temps.shift();
        need -= t.ships[did];
        if (got) H().mergeFleets(g, got, t); else got = t;
      }
      return got;
    };
    for (const p of P) if (p.f && p.n > (p.f.ships[did] || 0)) { const t = take(p.n - p.f.ships[did]); if (t) H().mergeFleets(g, p.f, t); }
    for (const p of P) if (!p.f && p.n > 0) take(p.n);
    a.closeModal(); a.save(); a.renderPanel(); a.draw();
  };
  const apply = () => {
    if (H().rules(g).organized !== H().RULESETS['12'].organized) { engine(); return; }
    const fuel = Math.max(...fleets.map(f => f.fuel || 0)), fresh = fleets.every(f => !!f.newThisTurn), col = d.type === 'colony';
    fleets.forEach((f, i) => {
      if (i < 12 && piles[i] > 0) { f.ships[did] = piles[i]; f.fuel = fuel; if (col) f.colonists = (f.colonists || 0) > 0 ? 10 * piles[i] : 0; }
      else { g.fleets.splice(g.fleets.indexOf(f), 1); if (a.UI.selFleet === f.id) a.UI.selFleet = null; }
    });
    for (let k = fleets.length; k < 12; k++) if (piles[k] > 0) { const nf = H().newFleet(g, a.ME, f0.star, !!f0.sat); nf.ships[did] = piles[k]; nf.fuel = fuel; nf.newThisTurn = fresh; if (col) nf.colonists = 10 * piles[k]; if (H().rules(g).placeFleet) H().rules(g).placeFleet(g, nf); }
    if (a.UI.selFleet == null) { const f = a.fleetOrder(g.fleets.filter(x => x.owner === a.ME && x.star === f0.star && x.to == null))[0]; if (f) a.UI.selFleet = f.id; }
    a.closeModal(); a.save(); a.renderPanel(); a.draw();
  };
  if (!V2 && lang() === 'fr') { // 1.2F's DITL 6060 (439 x 285): the heading (13, 5), the two lines (16, 21) and (16, 35), the piles (12, 56, 405 x 180), Tout regrouper (11, 249), Tout diviser (126, 249), Annuler (263, 249), OK (340, 249)
    const b2 = (t, fn, r, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
    box.style.border = '1px solid #000'; box.style.boxSizing = 'border-box';
    const T = (t, r) => { const n = txt20(t, r); n.style.whiteSpace = 'nowrap'; n.style.overflow = 'visible'; return n; };
    a.modal('', dlog20(439, 285, T('Pour organiser les flottes:', [5, 13, 20, 207]), T('•\u00a0Cliquer et tirer chaque vaisseau vers le groupe final.', [21, 16, 37, 427]), T('•\u00a0Shift-Clic sélectionne un groupe de vaisseaux.', [35, 16, 51, 362]),
      put20(box, [55, 11, 237, 418]), b2('Tout regrouper', grp, [249, 11, 271, 117]), b2('Tout diviser', dvd, [249, 126, 271, 214]), b2('Annuler', () => a.closeModal(), [249, 263, 271, 328]), b2('OK', apply, [249, 340, 269, 412], true)), { cls: 'mac12 dl20w dlg6010', label: 'Pour organiser les flottes' });
    return;
  }
  if (V2 || lang() !== 'fr') { // DLOG 6060 (439 x 285, DITL 6060): the heading (0, 13), the two lines (18, 16) and (35, 16), the piles (56, 12, 405 x 180), the buttons at y 249: Group All (45), Divide All (131), Cancel (232), OK (340)
    box.style.border = '1px solid #000'; box.style.boxSizing = 'border-box';
    const b2 = (t, fn, r, def) => put20(el('button', { type: 'button', class: 'ok20' + (def ? ' def20' : ''), onclick: fn }, raw('span', t)), r);
    a.modal('', dlog20(439, 285, txt20('To Organize Fleets:', [0, 13, 16, 142]), pre20('•  Click and drag fleets into desired number of piles', [18, 16, 35, 363]), pre20('•  Shift-Click selects an entire pile', [35, 16, 51, 362]),
      put20(box, [55, 11, 237, 418]), b2('Group All', grp, [249, 45, 269, 110]), b2('Divide All', dvd, [249, 131, 269, 196]), b2('Cancel', () => a.closeModal(), [249, 232, 269, 297]), b2('OK', apply, [249, 340, 269, 412], true)), { cls: 'mac12 dl20w', label: 'Organize Fleets' });
    return;
  }
}

// keys on the map (KeyTheHo): letters pick a star by the first letters of its name (KeyPlanet @c6252: what was typed within a second, six
// letters at most, a beep past them), Tab the next fleet of yours at the selected star (TabThroughFleets @c68c2); End Turn is ⌘T
// (3.0.1's and 4.0.5's differ: keys301, below)
const typed = { s: '', t: 0 };
document.addEventListener('keydown', (e) => {
  const a = A(), g = G();
  if (V3 || !a || !g || !own() || a.UI.modal || document.querySelector('.scrim') || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || (e.shiftKey && a.shiftItem && a.shiftItem(e))) return; // (Shift + a command's key runs the command)
  if (e.key === 'Tab') { // (the page's own from a bar or button the keyboard is on, with Shift, and where there is no other fleet to go to: tabPage)
    if (tabPage(e)) { if (e.target === document.body) e.stopImmediatePropagation(); return; }
    const s = selStar(); if (!s) return;
    const fs = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === s.id && f.to == null));
    e.stopImmediatePropagation(); if (!fs.length || (fs.length === 1 && fs[0].id === a.UI.selFleet)) return;
    e.preventDefault();
    const i = fs.findIndex(f => f.id === a.UI.selFleet);
    a.UI.selFleet = fs[(i + 1) % fs.length].id; a.renderPanel(); a.draw();
    return;
  }
  if (!/^[A-Za-z]$/.test(e.key)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const now = Date.now();
  if (now - typed.t > 1000) typed.s = '';
  typed.t = now;
  if (typed.s.length >= 6) { if (a.beep) a.beep(); return; }
  typed.s += e.key.toLowerCase();
  const st = g.stars.find(x => x.name.toLowerCase().startsWith(typed.s));
  if (st) { a.UI.sel = st.id; a.centerOn(st.id); a.renderPanel(); a.draw(); }
}, true);
// CONFIRMED (3.0.1 KeyTheHo @180fcc, KeyPlanet @1504a0, TabThroughFleets @15102e; 4.0.5 @1a1384, @111a1c, @110c6e, the same but where said; read 25 Dec 2026):
// - letters pick a planet by the start of its name: seven at most, started again after two seconds without one (120 ticks), a beep past the seventh. The planet
//   selected stays while it fits; else the first that does. A name shorter than what was typed fits too. (3.0.1: not in 2000 while a galaxy with a shape is being drawn up)
// - Tab and the down arrow: the next of your fleets at the planet, the up arrow the one before, round and round, the list scrolled to it, with a click (7001). With fewer than
//   two there is nothing to go through, and Tab is the page's. Shift+Tab too: the way out to the page's buttons without a mouse (the Mac's Shift+Tab was a Tab)
// - Return, Enter and Space: the next report, wherever the pointer last clicked, and the next step of Fix Spending (3.0.1's program; in 4.0.5's only a click on the bubble took it)
const tabFleets301 = (up) => {
  const a = A(), g = G(), s = selStar(), fs = s ? a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === s.id && f.to == null)) : []; if (fs.length < 2) return false;
  const i = (Math.max(0, fs.findIndex(f => f.id === a.UI.selFleet)) + (up ? fs.length - 1 : 1)) % fs.length, rows = 4 + (paneP301() - 129) / 10;
  a.UI.selFleet = fs[i].id; if (i < FLT301.top) FLT301.top = i; else if (i >= FLT301.top + rows) FLT301.top = i - rows + 1;
  if (a.Sound) a.Sound.play(7001); a.renderPanel(); a.draw(); return true;
};
if (V3) document.addEventListener('keydown', (e) => {
  const a = A(), g = G(), t = e.target;
  if (!a || !g || !own() || e.defaultPrevented || a.UI.modal || document.querySelector('.scrim, .dropdown.open, #handover:not([hidden]), #titlescreen:not([hidden])') || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  if (t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
  const page = !t || t === document.body || !!(t.closest && t.closest('#msg .card')), take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp') { // (a button or a bar that has the keyboard keeps its arrows, and Tab goes on from it)
    if (!page) return;
    if (e.key === 'Tab' && e.shiftKey) { e.stopImmediatePropagation(); return; }
    if (tabFleets301(e.key === 'ArrowUp')) take(); else e.stopImmediatePropagation();
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (t && t !== document.body) return;
    const c = document.querySelector('#msg .card:not(.waiting):not(.end)'); if (c) { take(); c.click(); }
    return;
  }
  if (!/^[A-Za-z]$/.test(e.key) || (chatOn75() && !chatShut()) || (e.shiftKey && a.shiftItem && a.shiftItem(e)) || in2000(g)) return; // (the Chat Window takes what is typed; Shift + a command's key runs it)
  take();
  const now = Date.now(); if (now - typed.t > 2000) typed.s = '';
  if (typed.s.length >= 7) { if (a.beep) a.beep(); return; }
  typed.s += e.key.toLowerCase(); typed.t = now;
  const fits = (x) => { const n = x.name.toLowerCase(), k = Math.min(n.length, typed.s.length); return n.slice(0, k) === typed.s.slice(0, k); }, cur = selStar();
  if (cur && fits(cur)) return;
  const st = g.stars.find(fits); if (st) { a.UI.sel = st.id; a.UI.selFleet = null; a.centerOn(st.id); a.renderPanel(); a.draw(); }
}, true);

// Correction dépenses ⌘F (FixSpendingBars @c1fb0, FixNextSpendingBar @c1b48): one step at a time, its line in the announcement bubble
// (DrawAnnounceBubble: the report picture 3110, the line, "Suite…" while slots are left to look at); a click on the bubble, or ⌘F
// again, takes the next step; when none is left the bubble goes and the End Turn button is back
const FIX = { cur: null, n: 0 };
function fixStep() {
  const a = A(), g = G(), FS = H().rules(g).fixSpending;
  if (!FS) return;
  const r = FS.next(g, a.me(), FIX.cur == null ? -1 : FIX.cur);
  FIX.cur = r.cur; a.renderPanel(); a.save();
  const box = document.querySelector('#msg');
  if (r.text == null || !box) { FIX.cur = null; a.renderMsg(); return; }
  const el = a.el, im = a.IMG[(window.HOTHEME && HOTHEME.prefix || 'dos:') + 'i3110'] || a.IMG['m9024'];
  const slots = 2 + H().colonies(g, a.ME).length, more = FIX.cur < slots - 1;
  // (the End Turn button stays on the map while the bubble is up, and still ends the turn: the running 1.2F, 23 Dec 2026)
  const clk = own() && box.querySelector('.clock');
  if (clk && box.parentElement) { const h = el('div', { class: 'fixclk12' }); h.append(clk); box.parentElement.append(h); }
  box.innerHTML = '';
  const card = el('div', { class: 'card', tabindex: 0, role: 'button', onclick: fixStep });
  card.append(im ? el('img', { src: im.src, alt: '', class: 'micon' }) : el('span'), el('div', { class: 'mtext' }, raw('p', r.text.indexOf('{') >= 0 ? H().trSuffixes(r.text) : r.text), more ? raw('div', H().rules(g).bubbleMore[lang()] || (LOC() && A().tl(H().rules(g).bubbleMore.en || 'more…')) || '', { class: 'count' }) : null));
  box.append(card); bubble12(box); card.focus({ preventScroll: true });
}

// ---------- Mac 2.0.1's own dialogs (the DLOGs it added; read in audit/mac-2.0.1 of the private repo) ----------
// The wheel over a pane's or a dialog's list drawn by this skin (a modern convenience: Jake, 22 Nov 2026; the originals had no wheel, their
// lists moved by the bars alone): the classic page's wheelList (whole rows, a trackpad's small deltas added up; nothing with the
// conveniences off). step(rows, event); can(): there is more than fits.
function wheel12(el, step, can) { const a = A(); if (a && a.wheelList) a.wheelList(el, step, can); return el; }
// a dialog's item at its DITL rectangle (top, left, bottom, right), in the DLOG's pixels
const at20 = (r) => `position:absolute;left:${r[1]}px;top:${r[0]}px;width:${r[3] - r[1]}px;height:${r[2] - r[0]}px`;
const dlog20 = (w, h, ...items) => { const d = A().el('div', { class: 'dl20', style: `position:relative;width:${w}px;height:${h}px` }, ...items); if (V3 && !LOC()) french301(d, w, h); else if (LOC() || (V2 && LOCT())) fitWords(d, w, h); return d; };
// A window's words in a language the program never had, made to fit their places: a label or a button first takes the free room beside it (as 3.0.1F's own dialogs were widened), then its letters go a pixel
// closer, as the program condenses a list's line, and last it is narrowed
function fitWords(d, W, Hh) {
  const go = () => {
    if (!d.isConnected) return;
    const D = d.getBoundingClientRect(), z = D.width / W || 1, R = (n) => { const q = n.getBoundingClientRect(); return { l: (q.left - D.left) / z, t: (q.top - D.top) / z, r: (q.right - D.left) / z, b: (q.bottom - D.top) / z }; };
    const items = [...d.querySelectorAll('.dt20, button, input, select, canvas, img, label, [role=listbox], .dbar12')].filter(n => n.offsetWidth && !(n.matches('.dt20, input') && n.closest('button, label')));
    const words = (n) => { const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); return { w: q.width / z, h: q.height / z }; };
    for (const n of items) if (n.matches('select') && n.selectedOptions && !n.dataset.fit) { n.dataset.fit = '1'; const st = getComputedStyle(n), q = document.createElement('canvas').getContext('2d'); q.font = st.font; if (Math.max(...[...n.options].map(o => q.measureText(o.text).width)) > n.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight)) n.style.letterSpacing = '-1px'; } // (a pop-up's line the same way)
    for (const n of items) {
      if (!n.matches('.dt20, button, label') || n.dataset.fit || !n.textContent.trim() || !/absolute/.test(getComputedStyle(n).position)) continue;
      n.dataset.fit = '1';
      const b = R(n), btn = n.matches('button'), pad = btn ? 10 : 0, one = b.b - b.t < 30 || btn, others = items.filter(x => x !== n && !x.contains(n) && !n.contains(x)).map(R);
      if (one) {
        n.style.whiteSpace = 'nowrap'; let need = words(n).w + pad, has = b.r - b.l;
        if (need <= has + 0.5) continue;
        const row = others.filter(o => o.t < b.b - 2 && o.b > b.t + 2), right = Math.min(W - 6, ...row.filter(o => o.l >= b.r - 3).map(o => o.l - (btn ? 8 : 2))), left = Math.max(6, ...row.filter(o => o.r <= b.l + 3).map(o => o.r + (btn ? 8 : 2)));
        let l = b.l, rr = b.r; const g = need - has;
        if (btn) { const a = Math.min(g / 2, b.l - left), c = Math.min(g - a, right - b.r); l -= Math.max(0, Math.min(g - Math.max(0, c), b.l - left)); rr += Math.max(0, c); }
        else if (getComputedStyle(n).textAlign === 'right') l = Math.max(left, b.l - g); else rr = Math.max(b.r, Math.min(right, b.r + g));
        n.style.left = Math.round(l) + 'px'; n.style.width = Math.round(rr - l) + 'px'; has = Math.round(rr - l);
        if (need > has + 0.5) { n.style.letterSpacing = '-1px'; need = words(n).w + pad; }
        if (need > has + 0.5) { const t = btn && n.firstElementChild ? n.firstElementChild : n; t.style.display = btn ? 'inline-block' : t.style.display; t.style.transformOrigin = btn ? 'center' : 'left'; t.style.transform = `scaleX(${((has - pad) / (need - pad)).toFixed(3)})`; if (!btn) n.style.width = Math.ceil(need) + 'px'; if (btn) t.style.margin = `0 ${-Math.ceil((need - has) / 2) - 2}px`; }
      } else {
        if (n.scrollWidth > n.clientWidth + 1) { n.style.letterSpacing = '-1px'; if (n.scrollWidth > n.clientWidth + 1) { const k = n.clientWidth / n.scrollWidth; n.style.width = Math.ceil((b.r - b.l) / k) + 'px'; n.style.transformOrigin = 'top left'; n.style.transform = `scaleX(${k.toFixed(3)})`; continue; } } // (one word wider than a narrow column)
        const need = words(n).h, has = b.b - b.t; if (need <= has + 1) continue;
        const under = Math.min(Hh - 4, ...others.filter(o => o.l < b.r - 2 && o.r > b.l + 2 && o.t >= b.t + 8).map(o => o.t - 2)), room = Math.max(has, under - b.t);
        n.style.height = Math.round(Math.min(room, need)) + 'px';
        if (need > room + 1) { n.style.letterSpacing = '-1px'; const k = words(n).h; if (k > room + 1) { const q = Math.max(0.6, room / k); n.style.width = Math.round((b.r - b.l) / q) + 'px'; n.style.transformOrigin = 'top left'; let f = q; for (let i = 0; i < 6 && words(n).h > room + 1; i++) { f -= 0.04; n.style.transform = `scale(${f.toFixed(3)})`; n.style.width = Math.round((b.r - b.l) / f) + 'px'; } n.style.transform = `scale(${f.toFixed(3)})`; } }
      }
    }
  };
  requestAnimationFrame(go);
}
// The French 3.0.1's windows (3.0.1F: read from its DLOG, ALRT and DITL resources beside the English program's, 25 Dec 2026). They have the English ones' sizes and items; the words are French
// (HOLANG.mac301Fr) and some items stand elsewhere, or are wider, to hold them. id: [width, height, DITL, { item from 0: [the English place, the French one] }], [top, left, bottom, right]; the
// default button's ring goes with its button. A French game's window is drawn from the English one: each item found by its words (or, a field, a list or a pop-up, by its place), given the French
// words and moved by as much as 3.0.1F moved it, so the pixels settled against the captures stay settled. 4.0.5 was never French: its windows that are 3.0.1's own take this too.
const PLACES301F = {4000:[201,197,4000,{6:[[13,13,29,193],[13,13,29,176]],7:[[39,13,55,109],[38,14,53,162]],8:[[91,13,108,133],[91,13,109,162]]}],4010:[360,223,4010,{0:[[180,284,200,342],[180,252,200,337]],1:[[180,208,200,266],[180,176,200,234]],2:[[4,116,22,315],[4,129,22,328]],3:[[24,116,41,264],[24,129,41,277]],13:[[4,8,19,104],[4,8,19,112]],14:[[24,8,40,83],[24,8,39,103]]}],4020:[347,244,4020,{2:[[39,12,57,236],[39,12,57,226]],7:[[38,259,58,324],[37,232,57,335]],9:[[164,39,180,95],[164,39,179,103]],10:[[13,13,29,88],[13,13,29,204]]}],4021:[345,162,4021,{8:[[70,250,86,325],[70,250,100,327]],9:[[70,10,86,85],[70,10,104,97]]}],4040:[317,220,4040,{3:[[32,8,50,114],[32,8,50,145]],4:[[56,8,74,132],[56,8,74,152]],6:[[32,152,50,258],[32,164,50,270]],7:[[56,152,74,258],[56,164,74,270]],8:[[144,8,162,70],[144,8,162,107]],9:[[144,88,162,205],[144,166,162,305]]}],4050:[281,217,4050,{6:[[119,95,135,206],[119,95,135,274]]}],4060:[334,239,4060,{}],4070:[226,178,4070,{3:[[13,13,77,222],[7,10,86,219]],4:[[91,13,107,112],[104,12,120,111]]}],4080:[344,247,4080,{5:[[8,16,24,128],[8,16,24,155]]}],4090:[344,247,4090,{}],4100:[410,272,4100,{18:[[24,105,39,159],[25,96,40,157]],19:[[44,121,60,159],[44,120,60,158]],21:[[84,86,100,159],[84,38,101,156]],22:[[104,66,120,159],[104,24,120,156]],23:[[144,4,160,159],[144,24,160,157]],24:[[184,70,200,159],[184,102,200,157]],25:[[124,101,140,159],[124,115,140,157]],26:[[164,80,180,159],[164,120,180,157]],27:[[224,49,240,159],[224,97,240,157]],28:[[204,77,221,159],[204,105,222,157]]}],4110:[420,265,4110,{5:[[184,244,200,319],[184,243,200,318]],18:[[24,115,39,159],[24,99,39,157]],21:[[84,86,100,159],[84,40,100,158]],22:[[104,66,120,159],[104,25,120,158]],23:[[144,4,160,159],[144,23,160,156]],24:[[184,70,200,159],[184,101,200,157]],25:[[124,101,140,159],[124,103,140,161]],26:[[164,80,180,159],[164,119,180,158]],27:[[224,49,240,159],[224,102,240,155]],28:[[204,77,221,159],[204,104,221,156]],29:[[244,60,260,158],[244,59,260,157]]}],4120:[293,228,4120,{}],6000:[492,285,6000,{6:[[247,224,267,300],[248,222,268,328]],10:[[112,144,132,358],[112,146,132,360]],30:[[249,96,265,171],[253,8,269,83]],31:[[249,15,265,93],[234,8,250,128]],35:[[136,309,152,356],[136,309,151,368]],36:[[156,309,172,356],[156,309,172,361]],38:[[196,309,212,364],[196,309,212,372]],40:[[196,144,212,216],[196,144,211,218]],43:[[4,144,20,234],[4,144,20,228]]}],6030:[486,296,6030,{0:[[264,364,284,446],[263,386,283,468]],2:[[264,260,284,342],[264,248,284,367]],4:[[265,13,285,213],[265,14,285,214]],5:[[2,13,22,145],[4,13,24,145]]}],6040:[424,303,6040,{0:[[264,321,284,403],[265,351,285,414]],2:[[264,229,284,311],[265,219,285,342]],4:[[264,20,284,234],[265,15,285,215]],5:[[2,13,23,191],[4,13,21,285]]}],6050:[478,292,6050,{0:[[260,400,280,458],[264,364,284,446]],3:[[260,290,280,377],[264,243,284,330]]}],6055:[492,304,6055,{}],6056:[492,304,6056,{}],6060:[427,283,6060,{0:[[249,340,269,412],[249,357,269,416]],2:[[249,264,269,329],[249,285,269,350]],4:[[249,107,269,172],[249,100,269,190]],5:[[249,187,269,252],[249,193,269,280]],6:[[249,27,269,92],[249,12,269,87]],7:[[0,13,16,142],[1,14,17,207]],8:[[18,16,35,363],[18,16,35,395]]}],6070:[392,261,6070,{8:[[47,44,63,74],[47,52,62,70]],9:[[85,15,101,74],[85,7,101,70]]}],6080:[456,263,6080,{3:[[40,170,87,442],[40,175,87,447]],9:[[188,220,208,343],[179,221,199,344]],10:[[190,348,206,380],[181,349,197,381]],12:[[0,143,19,284],[0,122,19,335]],13:[[20,170,38,262],[20,175,38,314]],14:[[20,10,38,119],[20,10,38,153]],16:[[180,10,198,211],[180,10,198,219]],17:[[100,220,117,342],[100,220,117,371]]}],6100:[377,294,6100,{3:[[260,169,280,266],[261,92,278,189]],4:[[2,13,22,299],[5,13,23,250]],5:[[260,13,279,168],[261,13,280,93]]}],6110:[443,300,6110,{9:[[88,8,137,42],[80,8,128,47]],10:[[171,7,239,43],[163,7,242,42]],11:[[5,7,38,428],[5,7,38,436]]}],6120:[463,214,6120,{6:[[20,260,36,423],[20,260,35,417]],7:[[80,260,95,422],[80,260,95,440]]}],6130:[357,211,6130,{}],6140:[240,200,6140,{0:[[160,160,180,218],[173,160,193,218]],1:[[10,10,97,230],[5,10,124,231]],3:[[110,10,184,84],[123,10,197,84]]}],6141:[240,200,6141,{0:[[160,160,180,218],[172,159,192,217]],1:[[10,10,97,230],[4,10,119,228]],3:[[110,10,184,84],[122,9,196,83]]}],6150:[466,292,6150,{1:[[256,300,276,358],[256,319,276,377]],7:[[116,272,132,411],[99,269,115,408]],9:[[172,16,188,192],[170,301,186,454]],10:[[172,200,188,392],[151,301,167,401]],11:[[228,160,244,290],[221,157,237,287]],12:[[228,336,244,356],[221,304,237,324]],14:[[92,256,108,392],[77,258,93,394]],16:[[152,116,168,150],[171,156,187,211]],17:[[152,292,168,335],[171,244,187,287]],18:[[228,24,244,114],[221,18,237,95]],19:[[228,120,244,153],[241,158,256,212]],20:[[228,296,244,331],[241,245,257,287]],21:[[228,360,244,435],[221,328,237,403]],25:[[208,8,224,402],[201,9,217,403]]}],7000:[237,67,7000,{0:[[15,11,31,220],[15,12,31,221]]}],7010:[445,310,7010,{}],7011:[445,300,7011,{}],3000:[240,228,3000,{5:[[13,91,29,166],[13,77,28,175]]}],3001:[237,210,3001,{}],3010:[361,258,3010,{1:[[10,10,27,237],[10,10,27,323]]}],3020:[250,144,3020,{2:[[16,8,55,222],[5,7,52,244]]}],3030:[273,166,3030,{2:[[16,8,66,233],[5,8,74,266]]}],3060:[301,206,3060,{}],3070:[335,210,3070,{3:[[13,13,66,327],[14,13,47,327]],4:[[72,12,112,327],[52,13,92,328]]}],3090:[236,132,3090,{0:[[10,14,74,223],[9,14,73,223]]}],3100:[236,132,3100,{}],3110:[236,132,3110,{}],3120:[236,132,3120,{0:[[10,14,74,223],[9,13,73,222]]}],3130:[236,132,3130,{}],3140:[236,132,3140,{}],3150:[236,132,3150,{}],3160:[236,132,3170,{}],3170:[236,132,3160,{}],3180:[240,131,3180,{1:[[16,8,87,230],[2,8,86,230]]}],3210:[335,210,3210,{3:[[13,13,65,326],[13,13,46,327]],4:[[72,12,112,327],[52,13,92,328]]}],3230:[286,190,3230,{1:[[145,110,165,168],[145,110,165,174]],3:[[13,13,63,278],[12,13,64,269]]}],3240:[291,194,3240,{2:[[16,12,72,273],[17,12,96,273]]}],3241:[291,194,3241,{2:[[16,12,72,273],[16,12,98,273]]}],3242:[291,194,3242,{2:[[16,12,87,275],[16,12,106,281]]}],3243:[291,194,3243,{2:[[16,12,72,273],[16,12,101,273]]}],3244:[291,194,3244,{2:[[16,12,72,273],[16,12,97,273]]}],3250:[291,194,3250,{2:[[16,12,72,273],[16,12,83,273]]}],3251:[291,194,3251,{0:[[160,180,180,275],[160,181,181,282]],1:[[160,100,180,164],[160,94,181,171]],2:[[10,10,66,271],[10,10,78,271]]}],3252:[291,194,3252,{0:[[160,212,180,270],[160,184,180,287]],1:[[160,140,180,198],[160,109,180,167]]}],3253:[291,194,3253,{0:[[160,212,180,270],[160,202,180,279]],1:[[160,140,180,198],[160,122,180,180]],2:[[16,12,72,273],[16,12,89,274]]}],3254:[291,194,3254,{1:[[160,120,180,200],[160,98,180,203]]}],3255:[291,194,3255,{0:[[160,212,180,282],[159,139,179,234]],1:[[160,116,180,199],[131,90,151,289]],2:[[16,12,72,273],[16,12,88,274]]}],3280:[329,258,3280,{2:[[13,26,49,320],[13,26,61,320]],3:[[52,26,119,320],[64,26,117,318]]}],3330:[240,200,3330,{3:[[67,13,117,234],[61,14,122,233]]}],3350:[240,178,3350,{}],3370:[240,200,3370,{1:[[13,13,63,229],[13,15,63,231]],2:[[78,13,113,229],[70,14,156,230]]}],3380:[277,162,3380,{0:[[120,210,140,268],[120,198,140,268]],2:[[10,20,49,232],[10,20,49,260]]}],3390:[277,162,3390,{0:[[120,210,140,268],[119,202,140,269]],2:[[10,20,49,232],[10,20,68,262]]}],3410:[236,149,3410,{3:[[11,92,71,223],[11,92,81,223]]}],3420:[236,149,3420,{}],5000:[325,140,5000,{0:[[104,247,124,305],[104,226,124,315]],1:[[104,26,124,98],[105,10,124,143]],2:[[104,156,124,214],[105,156,124,214]]}],5010:[240,200,5010,{2:[[8,12,116,236],[13,13,107,230]]}],5020:[325,140,5020,{0:[[104,247,124,305],[104,216,124,311]],1:[[104,78,124,150],[104,78,124,208]]}],5030:[305,234,5030,{}],5040:[227,249,5040,{1:[[13,13,49,215],[13,39,49,204]]}],5041:[227,249,5041,{1:[[13,13,49,215],[12,39,49,189]]}],5050:[235,244,5050,{0:[[212,78,232,149],[212,72,232,163]],2:[[13,13,47,222],[12,23,46,205]]}],5051:[235,244,5051,{0:[[212,78,232,149],[212,67,232,158]],2:[[13,13,47,222],[13,25,45,209]]}],5060:[282,177,5060,{0:[[143,193,163,272],[142,158,163,279]],1:[[143,104,163,181],[143,89,162,150]]}],5070:[232,153,5070,{}],5080:[262,153,5080,{0:[[110,190,130,248],[103,171,124,245]],1:[[110,120,130,178],[104,98,124,156]],3:[[13,13,62,254],[5,13,67,257]]}]};
const french3 = () => (window.HOUI && HOUI.lang ? HOUI.lang : lang()) === 'fr'; // (the title's windows have no game to ask: lang())
const rectOf20 = (n) => { const q = (k) => parseFloat(n.style[k]); return n.style.left && n.style.width ? [q('top'), q('left'), q('top') + q('height'), q('left') + q('width')] : null; };
const wordOf20 = (n) => (n.matches('.dt20, p, span, .cmptitle') ? n : n.matches('button, label') ? n.querySelector('span') || (n.matches('button') ? n : null) : null);
// Mac 4.0.5's own windows in a French game (25 Dec 2026). There was no French 4.0.5, so these are the remake's: 3.0.1F's words wherever 4.0.5's window says the same thing in the same English (french301 puts
// those in first), and words made in its manner (its « Joueurs de Silicium », no space before a colon) for what only 4.0.5 has. Each window by its size: { English: [French, its place where the English one is too
// narrow, or a list of places where the word comes more than once] }, and "at": what else moves to make room, [from, to].
const WORDS405F = {
  '437,305': { 'Create New Galaxy': ["Création d'une nouvelle Galaxie", [0, 112, 16, 330]], 'Galaxy Style:': ['Forme de la Galaxie:', [20, 160, 38, 320]], 'Galaxy Density:': ['Densité de la Galaxie:', [20, 8, 38, 158]], 'Computer Intelligence:': ['Intelligence du Silicium:'], 'Galaxy Size:': ['Taille de la Galaxie:', [96, 204, 113, 370]],
    'Number of Computer Players:': ['Nombre de Joueurs Silicium:'], 'Luck in Battles': ['Hasard en bataille', [220, 8, 238, 170]], 'Automatically end turn for unconnected players': ['Fin de tour automatique pour les Joueurs déconnectés'],
    'Turn Time Limit:': ['Durée du tour:'], 'Years Per Turn:': ['Ans par tour:'], 'Base Difficulty Rating:': ['Difficulté de base:'], Create: ['Créer'], Cancel: ['Annuler'] },
  '409,231': { 'Auto Play Options:': ['Options du Jeu automatique:', [8, 12, 24, 230]], 'Have computer play for me.': ["L'ordinateur joue pour moi."], 'Just mark me done every turn.': ['Signalez-moi la fin de chaque tour.', [61, 12, 79, 300]], 'Mark me done until something interesting happens.': ["Finissez mes tours jusqu'à un fait intéressant.", [88, 12, 106, 390]],
    'I’ll play my own turns, thank you.': ["C'est moi qui joue désormais, merci."], 'Config…': ['Configurer…', [34, 292, 54, 380]], 'Under auto play, event messages disappear after:': ['En jeu automatique, les messages disparaissent après:', [152, 12, 168, 400]], Seconds: ['secondes', [172, 38, 188, 100]] },
  '500,318': { 'Dev. Cost:': ['Dévelop.:'], 'Pro. Cost:': ['Product.:'], 'Metal Cost:': ['Métal:'], Range: ['Distance', [166, 146, 182, 213]], Speed: ['Vitesse', [186, 146, 202, 213]], Weapons: ['Armes', [206, 146, 222, 213]], Shields: ['Boucliers', [226, 146, 242, 214]], Mini: ['Mini', [246, 146, 262, 213]],
    'Savings:': ['Placements:', [6, 344, 23, 432]], 'Metal:': ['Métal:'], 'Built:': ['Construits:', [132, 348, 148, 422]], 'In Service:': ['En service:'], '# To Build:': ['Construire:'], 'Build & Continue': ['Produire et continuer', [252, 338, 272, 490]], 'Max Out': ['Au maximum', [284, 228, 304, 322]], Cancel: ['Annuler', [284, 344, 304, 402]],
    at: [[[132, 388, 148, 427], [132, 424, 148, 463]], [[284, 108, 304, 188], [284, 102, 304, 214]]] },
  '531,303': { 'Select an icon to see recent recorded history:': ["Cliquez sur une icône pour voir l'historique récent:"] },
  '487,284': { 'To Organize Fleets:': ['Pour organiser les flottes:', [0, 13, 16, 220]], '• Click and drag fleets into desired number of piles': ['•  Cliquer et tirer chaque vaisseau vers le groupe final.', [18, 16, 35, 420]], '• Shift-Click selects an entire pile': ['•  Shift-Clic sélectionne un groupe de vaisseaux.', [35, 16, 51, 420]],
    'Next Type': ['Autre type', [248, 5, 268, 81]], 'Group All': ['Tout grouper', [248, 84, 268, 173]], 'Divide All': ['Tout diviser', [248, 176, 268, 260]], 'Split All': ['Tout séparer', [248, 263, 268, 351]], Cancel: ['Annuler', [248, 354, 268, 410]] },
  '472,302': { 'Click on a player’s icon to move it horizontally to specify whether you would or would not like to ally with that player.': ["Cliquez sur l'icône d'un Joueur pour la déplacer horizontalement afin de signaler si vous voulez ou non établir une alliance.", [4, 4, 37, 464]], 'Their icon represents what their current opinion of you is.': ["Leur icône montre ce qu'ils pensent de vous en ce moment."],
    'I Really Like Them': ['Je les adore', [60, 36, 75, 137]], 'I Like Them': ['Je les aime', [60, 198, 75, 290]], 'I Don’t Like Them': ['Je les déteste', [60, 344, 75, 458]], Cancel: ['Annuler'] },
  '482,297': { Preferences: ['Préférences'], 'After Every Turn Update:': ['Après chaque fin de tour:'], 'On The Star Map:': ['Sur la carte galactique:', [24, 282, 40, 478]], 'Automatically Sort Planet List': ['Trier la liste des planètes'], 'Show Event Messages': ['Afficher les messages'], 'But Only The Most Important Ones': ['Seulement les plus importants', [84, 28, 100, 276]],
    'Review Event Battles': ['Revoir les batailles'], 'Give Helpful Game Play Hints': ['Donner des conseils utiles'], 'Show Fleets Paths': ['Afficher les trajectoires'], 'Temp. in Celsius (not °F)': ['Temp. en Celsius (pas °F)', [64, 290, 80, 480]], 'Your Password:': ['Votre mot de passe:', [92, 282, 108, 440]],
    'When Reviewing Battles:': ['En revoyant les batailles:', [154, 8, 169, 200]], 'Battle Speed:': ['Vitesse:'], Fast: ['Rapide', [[174, 108, 190, 156], [238, 108, 254, 156]]], Slow: ['Lente', [[174, 292, 190, 340], [238, 294, 254, 333]]], 'Fully Animated Battles': ['Animation complète'], 'Groups Shoot Together': ['Tirs groupés'],
    'When Checking To See If All Players Have Ended Their Turn:': ['Lors du test de la Fin du tour des Joueurs:'], 'Polling Time:': ['Périodicité:', [238, 22, 254, 106]], Seconds: ['Secondes'], Cancel: ['Annuler'] },
  '359,236': { 'Cumulative Statistics:': ['Statistiques cumulées:'], 'Total Population Gained:': ['Population totale gagnée:', [44, 16, 60, 203]], 'Total Population Killed:': ['Population totale tuée:'], 'Enemy Population Killed:': ['Population ennemie tuée:'], 'Total # of Ships Built:': ['Total vaisseaux construits:', [116, 16, 132, 203]],
    'Total # of Ships Destroyed:': ['Total vaisseaux détruits:', [140, 16, 156, 203]], 'Total # of Enemy Ships Destroyed:': ['Total vaisseaux ennemis détruits:'] },
  '451,220': { 'Master Points:': ['Points de maître:', [8, 16, 24, 180]], Name: ['Nom'], Points: ['Points'], Rank: ['Rang'] },
  '396,204': { 'Planet Info For:': ['Infos planète:'], 'Population:': ['Population:'], 'Temperature:': ['Température:'], 'Gravity:': ['Gravité:'], 'Metal:': ['Métal:'], 'Owner:': ['Contrôle:'], 'Info Date:': ['Date info:'], 'Battle Date:': ['Bataille:'], 'Income:': ['Revenu:'], 'Ships Built This Turn:': ['Construits ce tour:'], Cancel: ['Annuler'],
    'Never Explored.': ['Inexplorée'], unknown: ['inconnu'], 'No battles.': ['Aucune'], 'n/a': ['n/d'] },
};
function french405(kids, D) {
  const n = {}, put = (k, q) => Object.assign(k.n.style, { top: q[0] + 'px', left: q[1] + 'px', height: q[2] - q[0] + 'px', width: q[3] - q[1] + 'px' }), L = new Map(Object.entries(D).filter(([e]) => e !== 'at').map(([e, v]) => [flat301(e), v]));
  for (const k of kids) {
    const at = (D.at || []).find(([e]) => e.every((v, i) => v === k.r[i])); if (at) { put(k, at[1]); if (!k.n.matches('button')) continue; }
    const t = k.t && flat301(k.t.textContent), v = t && L.get(t);
    if (!v) { if (k.n.matches('button')) { const w = say301(k.t.textContent); if (w !== k.t.textContent) { k.t.textContent = w; k.t.lang = 'fr'; } } continue; }
    k.t.textContent = v[0]; k.t.lang = 'fr'; if (!v[1]) continue;
    const q = Array.isArray(v[1][0]) ? v[1][n[t] = t in n ? n[t] + 1 : 0] : v[1]; if (q) put(k, q);
  }
}
// "^0" in a DITL's words is filled in: the English one's as a pattern
const pat301 = (t) => new RegExp('^' + flat301(t).replace(/[.*+?$()[\]{}|\\]/g, '\\$&').replace(/\^(\d)/g, '(?<p$1>.*?)') + '$');
function french301(box, w, h) {
  const HL = window.HOLANG; if (!HL || !HL.mac301En || !HL.mac301Fr || !french3() || box.dataset.fr301) return;
  box.dataset.fr301 = '1'; // (once: a second time would move it all again)
  const was = [...box.children].map(n => { const t = wordOf20(n); return [n, n.style.cssText, t, t && t.textContent]; });
  box.unfrench = () => { for (const [n, css, t, w0] of was) { n.style.cssText = css; if (t && t.lang === 'fr') { t.textContent = w0; t.removeAttribute('lang'); } } delete box.dataset.fr301; }; // (New Game's, when its Language menu is turned)
  const kids = [...box.children].map(n => ({ n, r: rectOf20(n), t: wordOf20(n) })).filter(k => k.r);
  if (V4 && WORDS405F[w + ',' + h]) { french405(kids, WORDS405F[w + ',' + h]); return; }
  const find = ([, , di, ch]) => {
    const Ed = HL.mac301En.DITL[di] || [], Fd = HL.mac301Fr.DITL[di] || [], used = new Set(), hits = [];
    for (const k of kids) {
      const t = k.t && flat301(k.t.textContent); if (!t) continue; let best = null;
      Ed.forEach((it, i) => {
        if (used.has(i) || !['text', 'button', 'check', 'radio'].includes(it[0]) || !/[A-Za-z]{2}/.test(it[1] || '')) return;
        const m = /\^\d/.test(it[1]) ? pat301(it[1]).exec(t) : flat301(it[1]) === t || flat301((Fd[i] || [])[1] || '') === t || flat301(tr12(it[1])) === t; if (!m) return; // (English, or French already: the rules' own words, or the interface's)
        const e = ch[i] && ch[i][0], far = (e ? Math.abs(e[0] - k.r[0]) + Math.abs(e[1] - k.r[1]) : 1000) + (m === true && flat301(it[1]) !== t ? 5000 : 0); // (the English first: « Date: » is the French of "Game Date:")
         if (!best || far < best.far) best = { i, m, far };
      });
      if (best) { used.add(best.i); hits.push([k, best.i, best.m]); }
    }
    return hits;
  };
  let P = null, H0 = [], n0 = 0;
  for (const id in PLACES301F) { const Q = PLACES301F[id]; if (Q[0] !== w || Q[1] !== h) continue; const x = find(Q), n = x.reduce((z, [k]) => { const t = flat301(k.t.textContent); return z + (t === 'OK' ? 0 : t.length); }, 0); if (n > n0) { P = Q; H0 = x; n0 = n; } }
  if (!P) return;
  const Fd = HL.mac301Fr.DITL[P[2]] || [], ch = P[3], move = (k, [e, f]) => { const q = k.r.map((v, j) => v + f[j] - e[j]); Object.assign(k.n.style, { top: q[0] + 'px', left: q[1] + 'px', height: q[2] - q[0] + 'px', width: q[3] - q[1] + 'px' }); };
  const done = new Set();
  for (const [k, i, m] of H0) {
    done.add(k); const f = Fd[i] && Fd[i][1];
    if (f) { k.t.textContent = m && m.groups ? f.replace(/\^(\d)/g, (x, d) => m.groups['p' + d] ?? x) : f; if (/^\s|\n/.test(f)) k.t.style.whiteSpace = 'pre-wrap'; k.t.setAttribute('lang', 'fr'); }
    if (ch[i]) move(k, ch[i]);
  }
  const words = new Set(H0.map(x => String(x[1])));
  for (const k of kids) {
    if (done.has(k)) continue;
    let best = null; for (const i in ch) { if (words.has(i)) continue; const e = ch[i][0]; if (k.r[0] >= e[0] - 3 && k.r[1] >= e[1] - 3 && k.r[2] <= e[2] + 3 && k.r[3] <= e[3] + 3) { const z = (e[2] - e[0]) * (e[3] - e[1]); if (!best || z < best.z) best = { i, z }; } }
    if (best) { const [e, f] = ch[best.i], dy = f[0] - e[0], dx = f[1] - e[1]; move(k, k.n.matches('canvas') || (k.t && !k.n.matches('button')) ? [[0, 0, 0, 0], [dy, dx, dy, dx]] : [e, f]); } // (a drawn bar and a pop-up's title keep their size)
    // (a pop-up's title, or a button of the remake's: never a value, which can be a player's or a star's name)
    if (k.t && (k.n.matches('button, label') || /:$/.test(k.t.textContent))) { const t = say301(k.t.textContent); if (t !== k.t.textContent) { k.t.textContent = t; k.t.lang = 'fr'; } }
  }
}
// A dialog drawn at its own size inside a window that can be narrower (a phone): zoomed down to fit the window's width, the remake's own (fit20; the New Game windows'
// Create New Galaxy, which sit over the remake's form). The dialog's margins (up to 7 on each side, panel.css) are counted in.
const fit20 = (holder, box) => {
  const host = holder.parentElement; if (!host || typeof ResizeObserver === 'undefined') return;
  const go = () => { if (holder.closest('.cgsolo')) { holder.style.zoom = ''; return; } const w = host.clientWidth, need = (parseFloat(box.style.width) || box.offsetWidth) + 14; holder.style.zoom = w && need > w ? String(Math.max(0.5, Math.floor(w / need * 1000) / 1000)) : ''; };
  new ResizeObserver(go).observe(host); go();
};
const txt20 = (t, r) => raw('span', t, { class: 'dt20', style: at20(r) });
const pre20 = (t, r) => { const s = txt20(t, r); s.style.whiteSpace = 'pre-wrap'; return s; }; // (a DITL text whose spaces count: DITL 6060's "•", 0xCA and a space, drawn as two spaces, the remake's Chicago having no 0xCA of its own)
// A List Manager list's scroll bar (3.0.1, 4.0.5: 16 wide inside the list's frame at its right; System 7.5's colour bar in a colour skin,
// shot 016, the plain one in black and white): r = [top, left, bottom, right] in the window, the list's place in it; arrows a row, the grey a page
function listBar20(listEl, r, rowH) {
  const L = r[2] - r[0], c = A().el('canvas', { width: 32, height: 2 * L, 'aria-hidden': 'true', style: at20(r) + ';image-rendering:pixelated;touch-action:none' });
  const draw = () => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; const max = Math.max(0, listEl.scrollHeight - listEl.clientHeight), o = { on: true, value: max ? listEl.scrollTop : 0, max }; if (COLOUR3 || C20S7()) drawBar75(x, 0, 0, true, L, o, ...(V3 ? [] : [r[1] + 2, r[0]])); else drawBar(x, 0, 0, true, L, 16, o); };
  listEl.classList.add('nosb12'); listEl.addEventListener('scroll', draw);
  c.addEventListener('pointerdown', (e) => { const b = c.getBoundingClientRect(), v = (e.clientY - b.top) * L / b.height; listEl.scrollTop += v < 16 ? -rowH : v >= L - 16 ? rowH : v < L / 2 ? -listEl.clientHeight : listEl.clientHeight; draw(); });
  new MutationObserver(draw).observe(listEl, { childList: true }); requestAnimationFrame(draw);
  return c;
}
const ok20 = (t, r, fn) => A().el('button', { type: 'button', class: 'ok20', onclick: fn, style: at20(r) + ';min-width:0;padding:0' }, raw('span', t));
const okD20 = (t, r, fn) => { const b = ok20(t, r, fn); b.classList.add('def20'); return b; }; // (the default button, with its ring: an item 0x80 round it in the DITL)
// DLOG 4060 (doPollingTimeDialog @1227b4, DITL 4060, CNTL 4060: the setup +0x3e in ticks / 60 as seconds, 1 to 30 (SetCtlMin 1, SetCtlMax $1e), the number
// in the text at (56, 99); OK only, no Cancel: the value is kept when the slider is let go and OK is pressed)
function pollingTime20() {
  const a = A(), P = a.Prefs, O = (H().rules(G()).options || {}).poll || H().rulesById('mac20').options.poll, v0 = P.poll != null ? P.poll : O.def; // (another ruleset in the 2.0.1 skin: 2.0.1's own setting)
  const num = raw('span', String(v0), { class: 'dt20', style: at20([56, 99, 72, 124]) });
  const sb = sbar405([39, 58, 55, 188], { min: 1, max: 30 }, v0), sl = sb.cv; // (CNTL 4060, a scroll bar with its arrows, as 4020 and 6080; 25 Dec 2026)
  sl.setAttribute('aria-label', 'Polling Time'); sb.onset = () => { num.textContent = String(sb.v); };
  a.modal('', dlog20(263, 194, txt20('Polling Time:', [13, 13, 33, 168]), txt20('Fast', [39, 26, 55, 58]), sl, txt20('Slow', [39, 190, 55, 235]), num, txt20('Seconds', [56, 125, 72, 200]),
    txt20('A fast polling time will let you know about turn updates more quickly but may slow down the computer.', [78, 13, 142, 250]),
    okD20('OK', [147, 173, 167, 231], () => { P.poll = sb.v; a.savePrefs(); a.closeModal(); })), { cls: 'mac12 dl20w', label: 'Polling Time' }); sb.draw();
  return true;
}
// DLOG 4020 (doAutoPlayDialog @12243c, DITL 4020, CNTL 4020): three radio buttons (the player's state: 3 "Have computer play for me", 2 "Just mark me done every turn",
// else "I'll play my own turns, thank you."), the seconds an event message stays (setup +0x40 in ticks / 60, 0 to 15); OK only. The state is kept in the game, as the
// program keeps it in the file (js/skins/classic/ui.js setAutoState); its alerts 3200 "the file was busy" and 3240 "your current turn has already been marked done" are for a game
// on a file server and have nothing to say here
function autoPlay20() {
  const a = A(), P = a.Prefs, secs0 = P.autoSecs != null ? P.autoSecs : 2;
  const words = ['Have computer play for me.', 'Just mark me done every turn.', 'I’ll play my own turns, thank you.'], rects = [[39, 12, 57, 236], [65, 12, 82, 275], [90, 12, 109, 300]];
  let mode = 3 - a.autoState(); // (0, 1, 2)
  const radios = words.map((w, i) => { const r = a.el('input', { type: 'radio', name: 'ap20', checked: i === mode ? 'checked' : false, onchange: () => { mode = i; } }); return a.el('label', { style: at20(rects[i]) + ';display:flex;align-items:center;gap:4px' }, r, raw('span', w)); });
  const num = raw('span', String(secs0), { class: 'dt20', style: at20([164, 13, 180, 34]) });
  const sb = sbar405([164, 104, 180, 234], { min: 0, max: 15 }, secs0), sl = sb.cv;
  sl.setAttribute('aria-label', 'Seconds'); sb.onset = () => { num.textContent = String(sb.v); };
  a.modal('', dlog20(314, 241, txt20('Auto Play:', [13, 13, 29, 88]), ...radios, txt20('Under auto play, event messages disappear after:', [121, 13, 153, 245]), num, txt20('Seconds', [164, 39, 180, 95]), sl,
    okD20('OK', [205, 235, 225, 293], () => {
      P.autoSecs = sb.v; a.savePrefs(); a.closeModal(); if (mode === 2) a.setAutoState(1);
      else a.runAutoPlay({ turns: Infinity, computer: mode === 0, won: false, lost: false, news: false, every: P.autoSecs });
    })), { cls: 'mac12 dl20w', label: 'Auto Play' }); sb.draw();
  return true;
}

// A list of cells as the program draws them (LDEF 1001 @ the resource fork; InitMessageLists @121c4c, SetCellsToPlayers / Actions / ObjTypes): a grid of 45 x 45 cells, each an
// icon 32 x 32 (ICN#, at the cell's centre less (16, 21)) with its name under it (a 13 pixel strip, Geneva 9, centred, condensed when too wide), the picked cell inverted;
// no scroll bars. cells: [{ icon: 'dos:i3000', name, id, off }]
// (in colour the picked cell is hilited, not inverted: LDEF 1001 clears HiliteMode's bit before its InvertRect, which then swaps only the white and the highlight colour,
// black in Jake's captures; the picture keeps its colours. 3.0.1's and 4.0.5's LDEF 1001 the same: Give's chosen Alexis in 4.0.5's shot 021 beside the same
// face not chosen in 022, every pixel by this rule. 25 Dec 2026)
function hiliteSrc20(im) {
  if (im.hil20) return im.hil20;
  try {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const p = x.getImageData(0, 0, c.width, c.height), d = p.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === d[i + 1] && d[i] === d[i + 2] && (d[i] === 0 || d[i] === 255)) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
    x.putImageData(p, 0, 0); return im.hil20 = c.toDataURL();
  } catch (e) { return im.src; }
}
function cells20(cols, rows, cells, o) {
  const a = A(), el = a.el, W = (o && o.W) || 45, box = el('div', { class: 'cl20', role: 'listbox', style: `position:relative;width:${cols * W}px;height:${rows * W}px;border:0` });
  let sel = o && o.sel != null ? o.sel : null;
  const draw = () => {
    box.textContent = '';
    setTimeout(() => fitNames(), 0);
    cells.forEach((c, i) => {
      const x = (i % cols) * W, y = Math.floor(i / cols) * W, im = c.icon && a.IMG[c.icon];
      const d = el('div', { class: 'c20' + (sel === i ? ' sel' : '') + (c.off ? ' off' : ''), role: 'option', 'aria-selected': sel === i ? 'true' : 'false', tabindex: c.off ? -1 : 0, style: `position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${W}px`, onclick: () => { if (c.off || !o || !o.pick) return; sel = i; draw(); o.pick(c, i); } },
        im ? el('img', { src: (window.HOMAC2_COLOUR || (V3 && COLOUR3)) && sel === i ? hiliteSrc20(im) : im.src, alt: '', style: `position:absolute;left:${Math.floor(W / 2) - 16}px;top:${Math.floor(W / 2) - 21}px;width:32px;height:32px;image-rendering:pixelated` }) : null,
        raw('span', c.name, { class: 'n20', style: 'position:absolute;left:0;right:0;top:33px;height:13px;line-height:13px;text-align:center;white-space:nowrap;overflow:hidden' }));
      box.append(d);
    });
  };
  // (LDEF 1001, the same code in 2.0.1, 3.0.1 and 4.0.5: Geneva 9; a name wider than the cell is set condensed (TextFace $20) and measured
  // again; it is drawn from (left + right - width) / 2, a whole pixel: shot 002's names to the pixel; CSS's centring had put the even-width
  // ones on half pixels, blurred. 21 Dec 2026.) Condensed, a bitmap font's letters are the plain ones a pixel closer each (shot 002's
  // "Extra Large" and "Humongous", every gap the plain advance less 1; 22 Dec 2026): letter-spacing -1, and the width so measured is
  // QuickDraw's condensed StringWidth, centred the same way.
  const fitNames = () => { for (const n of box.querySelectorAll('.n20')) {
    Object.assign(n.style, { transform: '', right: 'auto', textAlign: 'left', overflow: 'visible', letterSpacing: '' }); let w = n.offsetWidth;
    if (w > W) { n.style.letterSpacing = '-1px'; w = n.offsetWidth; }
    n.style.left = Math.floor((W - w) / 2) + 'px'; } };
  draw(); fitNames(); setTimeout(fitNames, 0);
  return { el: box, set(c, s2) { cells = c; sel = s2 == null ? null : s2; draw(); } };
}
// DLOG 6070 "Send Message" (SendMessage @120f42, DITL 6070, STR# 3000-3002): "Send Message:" at (7, 6), the prompt of the step at (7, 154) (STR# 3002: "Send Message To Who?", "Saying What?",
// "About What?", "Which One?"), the left list (item 4, one column of four cells, 47 x 182 at (33, 81)) holding what has been chosen (labelled "To:" at (47, 44) and "Content:" at (85, 15)),
// the right list (item 5, five columns of four cells, 227 x 182 at (33, 154)) the choices of this step: the other players (their hats), "I Like" / "I Don’t Like" / "I Own" (ICN# 3000-3002),
// "Planet" / "Player" (ICN# 3010, 3011; "I Own" has only the planet), then the stars or the players. Send (default, dimmed until all four are chosen) and Cancel at (227, 318) and (228, 241);
// a chosen cell on the left takes the message back to its step. The lines the choices make are the ruleset's (rs.cannedChat: report codes $40c-$410).
function chat20() {
  const a = A(), el = a.el, g = G(), ME = a.ME, C = H().rules(g).cannedChat;
  // (2.0.1's players stand by their face's number, header +0x2d2 (SetCellsToPlayers @121432; the running program, 26 Dec 2026), and I Own's planets in the colony slots' order (SetCellsToOwnedStars
  // @1216d0). Windows' 1070:0e52 works the same place out and never uses it: its players, and DOS's, are in their own order)
  const fc = (id) => { const p = g.players[+id]; return p && p.face != null ? p.face : 99; }, byFace = (L) => (V3 ? L : L.slice().sort((x, y) => fc(x[0]) - fc(y[0])));
  const bySlot = (L) => { if (V3) return L; const o = a.me().colOrder || [], at = (id) => { const k = o.indexOf(+id); return k < 0 ? 999 : k; }; return L.slice().sort((x, y) => at(x[0]) - at(y[0])); };
  const tos = byFace(C.to(g, ME)), ok = tos.filter(o => !o[2]);
  if (!ok.length) { a.toast(H().say(g, H().DATA.alerts[6] || 'There is no one else to send something to.')); return true; }
  const PR = ['Send Message To Who?', 'Saying What?', 'About What?', 'Which One?'];
  const hat = (q) => 'dos:i' + (q.id === ME ? (q.female ? 1500 : 1000) : (q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const pl = (id) => g.players[+id];
  let step = 0; const ch = [null, null, null, null]; // each: { id, name, icon, i }
  const prompt = raw('span', PR[0], { class: 'dt20', style: at20([7, 154, 24, 355]) });
  const left = cells20(1, 4, [], {}), right = cells20(5, 4, [], {});
  const send = a.el('button', { type: 'button', class: 'ok20 def20', disabled: 'disabled', style: at20([227, 318, 247, 376]) + ';min-width:0;padding:0', onclick: a.guard(() => {
    const r = H().sendCanned(g, ME, C.make(g, ME, isNaN(+ch[0].id) ? ch[0].id : +ch[0].id, ch[1].i, [ch[2].i, isNaN(+ch[3].id) ? ch[3].id : +ch[3].id]));
    if (r === 'limit') { a.chatLimitToast(); return; } if (r !== 'ok') return; a.Sound.play(5000); a.closeModal(); a.save();
  }) }, raw('span', 'Send'));
  const choices = () => {
    if (step === 0) return tos.map(o => ({ id: String(o[0]), name: o[1], icon: pl(o[0]) ? hat(pl(o[0])) : null, off: !!o[2] }));
    if (step === 1) return C.actions.map((x, i) => ({ id: i, i, name: x.label, icon: 'dos:i' + (3000 + i) }));
    if (step === 2) return C.actions[ch[1].i].parts[0][2].map((o, i) => ({ id: i, i, name: o[0], icon: 'dos:i' + (3010 + i), kind: o[1] }));
    // (a star's cell: the star's picture as you know it, the map's own (SetCellsToNearbyStars @121910 / SetCellsToOwnedStars @1216d0: the
    // icon whose id is the word at +$e of your record of the star), with its name)
    const kind = ch[2].kind, look = (id) => { const b = ((a.starLook && a.starLook(+id)) || {}).base; return typeof b === 'string' && /^dos:i\d+$/.test(b) ? b : null; };
    const list = C.list(g, ME, kind, a.UI.sel); return (kind === 'players' ? byFace(list) : kind === 'owned' ? bySlot(list) : list).map(o => ({ id: String(o[0]), name: o[1], icon: kind === 'players' ? (pl(o[0]) ? hat(pl(o[0])) : null) : look(o[0]), off: !!o[2] }));
  };
  const refresh = () => {
    prompt.textContent = step > 3 && !V3 ? '' : loc(PR[Math.min(step, 3)]); // (nothing left to choose: the line is blank, the running 2.0.1)
    left.set(ch.map(c => c ? { name: c.name, icon: c.icon } : { name: '' }), null);
    right.set(step > 3 ? [] : choices(), null);
    right.el.querySelectorAll('.c20').forEach((d, i) => { const c = step > 3 ? null : choices()[i]; if (c) d.onclick = () => { if (c.off) return; ch[step] = { id: c.id, i: c.i, name: c.name, icon: c.icon, kind: c.kind }; step = ch[1] && ch[1].i === 2 && step === 1 ? 2 : step + 1; if (step === 2 && ch[1].i === 2) { /* "I Own": the planet is the one choice */ } refresh(); }; });
    left.el.querySelectorAll('.c20').forEach((d, i) => { d.onclick = () => { if (!ch[i]) return; for (let k = i; k < 4; k++) ch[k] = null; step = i; refresh(); }; });
    if (step > 3) send.removeAttribute('disabled'); else send.setAttribute('disabled', 'disabled');
  };
  const frame = (r) => a.el('div', { style: at20(V3 ? [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1] : r) + ';border:1px solid #000;box-sizing:border-box' });
  const put = (n, r) => { n.setAttribute('style', (n.getAttribute('style') || '') + ';' + at20(r)); return n; };
  refresh();
  a.modal('', dlog20(392, 261, txt20('Send Message:', [7, 6, 25, 137]), prompt, txt20('To:', [47, 44, 63, 74]), txt20('Content:', [85, 15, 101, 74]), frame([33, 81, 215, 128]), frame([33, 154, 215, 381]),
    put(left.el, [34, 82, 214, 127]), put(right.el, [34, 155, 214, 380]), send,
    a.el('button', { type: 'button', class: 'ok20', style: at20([228, 241, 248, 299]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'Cancel'))), { cls: 'mac12 dl20w', label: 'Send Message' });
  return true;
}

// File > New Game… shows Create New Galaxy alone, as the program's own dialog box (dl20w: no title bar, its version's frame), with nothing
// round it (Jake, 7 Dec 2026: what is not the original's goes under modern conveniences). The remake's New Game window round it (its title
// bar, the version / edition / language row, its own Create) and its choices (names, hat, players taking turns, skill, the patch, modern
// conveniences, sounds) open from the Ho! menu's "New game options…", the remake's own (NG_FULL). on(): the form's ruleset is this dialog's.
let NG_FULL = false;
function cgDress(f, holder, box, on) {
  const win = f.closest('.win'), full = NG_FULL; NG_FULL = false;
  const rest = [...f.childNodes].filter(n => n !== holder), mb = f.querySelector('.ngmore'); if (full && mb) mb.open = true; // ("New game options…" asks for them)
  const dress = () => { const mine = on(), solo = mine && !full; box.style.display = holder.style.display = mine ? '' : 'none'; // (the holder too: empty, it had left a hole in the form's first place)
    if (win) { win.classList.toggle('dl20w', solo); win.classList.toggle('cgsolo', solo); }
    for (const n of rest) if (n.style) n.style.display = solo ? 'none' : '';
    // (placed as System 7 puts 4.0.5's dialogs, place405: 3.0.1's DLOG 6080 has no position word, but its shots 005, 006 and 165 all show
    // the box there, its frame at (84, 56))
    if (solo && win && V3) requestAnimationFrame(() => place405(win)); };
  const rs = f.querySelector('[name="rules"]'); if (rs) rs.addEventListener('change', dress); dress();
}

// DLOG 6080 "Create New Galaxy" (CreateGalaxyDlg @e03dc, InitCreateGalaxyLists @e06e8, DITL 6080, 460 x 273): four lists of one row of 45 x 45 picture cells (the ICN# 3020-3024 shapes, 3050-3051
// densities, 3030-3032 computer intelligence, 3040-3044 sizes: each cell's name is its icon's resource name), the number of computers on a slider from 0 to 19 with its number at (234, 13),
// Create (225, 351) and Cancel (225, 273). It sits over the New Game window's own fields, which it sets (the form stays the model; the version, language, skin, names and
// skill, which the original asked in its Identify and Join dialogs, open from the Ho! menu's "New game options…": the remake's own, cgDress).
function createGalaxy20(f, ctx) {
  const a = A(), el = a.el, win = f.closest('.win'); if (!win) return;
  const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  const LISTS = [
    { sel: 'd_shape', rect: [52, 221, 99, 448], icons: [3020, 3021, 3022, 3023, 3024], names: ['Circle', 'Random', 'Ring', 'Spiral', 'Grid'], label: ['Galaxy Style:', [26, 221, 46, 356]] },
    { sel: 'd_density', rect: [52, 13, 99, 105], icons: [3050, 3051], names: ['Dense', 'Sparse'], label: ['Galaxy Density:', [26, 13, 49, 153]] },
    { sel: 'd_iq', rect: [143, 13, 190, 150], icons: [3030, 3031, 3032], names: ['Dumb', 'Average', 'Smart'], label: ['Computer Intelligence:', [117, 13, 135, 193]] },
    { sel: 'd_size', rect: [143, 221, 190, 448], icons: [3040, 3041, 3042, 3043, 3044], names: ['Small', 'Medium', 'Large', 'Extra Large', 'Humongous'], label: ['Galaxy Size:', [117, 221, 136, 343]] }];
  // (the form's untouched choices become the program's: 'Stup' 1000, +$2c on: Medium, Random, Dense, Dumb, one computer player, as the running program opens it, 27 Dec 2026; the DOS and Windows looks do the same with theirs)
  if ((field('rules') || {}).value === 'mac20') for (const [n, from, to] of [['d_shape', 'ring', 'random'], ['d_iq', 'average', 'dumb'], ['computers', '4', '1']]) { const e = field(n); if (e && e.value === from && [...e.options].some(o => o.value === to)) { e.value = to; fire(e); } }
  const comp = field('computers'), parts = [];
  const frame = (r) => el('div', { style: at20(r) + ';border:1px solid #000;box-sizing:border-box' }); // (the list's own rectangle, as 3.0.1's)
  const lists = LISTS.map((L) => {
    const sel = field(L.sel); if (!sel) return null;
    const vals = [...sel.options].map(o => o.value), cl = () => cells20(L.icons.length, 1, L.icons.map((n, i) => ({ icon: 'dos:i' + n, name: L.names[i], id: vals[i] })), { sel: Math.max(0, vals.indexOf(sel.value)),
      pick: (c) => { sel.value = c.id; fire(sel); } }), w = cl();
    w.el.setAttribute('style', w.el.getAttribute('style') + ';' + at20([L.rect[0] + 1, L.rect[1] + 1, L.rect[2] - 1, L.rect[3] - 1]));
    parts.push(frame(L.rect), txt20(L.label[0], L.label[1]), w.el); return w;
  });
  const num = raw('span', comp ? comp.value : '', { class: 'dt20', style: at20([234, 13, 250, 38]) });
  // (the System's scroll bar with its arrows, the number at the left of its box: Jake's captures 006 and System 6's 005; it had been a plain slider. 25 Dec 2026)
  const sb = sbar405([234, 39, 250, 169], { min: 0, max: 19 }, comp && /^\d+$/.test(comp.value) ? +comp.value : 4), sl = sb.cv;
  sl.setAttribute('aria-label', 'Number of Computer Players');
  sb.onset = () => { if (comp && comp.value !== String(sb.v)) { comp.value = String(sb.v); fire(comp); } num.textContent = String(sb.v); };
  const box = dlog20(460, 273, txt20('Create New Galaxy', [0, 143, 19, 284]), ...parts, txt20('Number of Computer Players:', [208, 13, 228, 216]), num, sl,
    el('button', { type: 'button', class: 'ok20 def20', style: at20([225, 351, 245, 409]) + ';min-width:0;padding:0', onclick: () => identify201(f) }, raw('span', 'Create')),
    el('button', { type: 'button', class: 'ok20', style: at20([225, 273, 245, 331]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'Cancel')));
  const holder = el('div', { class: 'cg20' }, box);
  f.prepend(holder); fit20(holder, box); sb.draw(); snapTitles301(box);
  cgDress(f, holder, box, () => { const rs = field('rules'); return !rs || rs.value === 'mac20'; });
}

// 2.0.1 goes on from Create as RegisterOrCreatePlayer (@101916) does: Please Identify Yourself, both fields empty (DoPasswordDlg; OK without a name is Cancel), and Join. With
// modern conveniences on, or more than one person, the New Game window's own names stand
function identify201(f) {
  const a = A(), nm = f.querySelector('[name="name"]'), R = a.loginRules('mac20'), modern = f.querySelector('[name="modern"]'), humans = f.querySelector('[name="humans"]');
  if (!R || (modern && modern.checked) || (humans && +humans.value > 1)) { f.requestSubmit(); return; }
  identifyMac({ name: '', nameMax: R.name, pwMax: R.password, cancel() {},
    ok(v, pw) { v = v.trim(); if (v) { if (nm) { nm.value = v; nm.dispatchEvent(new Event('change', { bubbles: true })); } a.joinPassword(pw); setTimeout(() => join201(f, v, pw), 0); } return true; } }, 1000);
}
// DLOG / DITL 4010 (DoNewPlayerDlg @101faa, 405 x 201): the name and password as typed, the picture, the skill and the sex (as last chosen: the preferences' +$34 and +$36,
// written by Join), Cancel and Join
function join201(f, name, pass) {
  const a = A(), el = a.el, sk = f.querySelector('[name="d_skill"]'), fe = f.querySelector('[name="female"]'), SK = [['novice', 'Novice'], ['beginner', 'Beginner'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['expert', 'Expert']];
  let last = []; try { last = (localStorage.getItem('ho5.join20') || '').split(','); } catch (e) {}
  let skill = SK.some(s => s[0] === last[0]) ? last[0] : 'novice', female = last[1] === '1';
  const radio = (group, t, r, on, pick) => el('label', { style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, el('input', { type: 'radio', name: group, checked: on ? 'checked' : false, onchange: pick }), raw('span', t));
  const im = a.IMG['dos:p3020'], set = (n, v) => { if (n) { n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); } };
  const go = () => { set(sk, skill); set(fe, female ? '1' : '0'); try { localStorage.setItem('ho5.join20', skill + ',' + (female ? 1 : 0)); } catch (e) {} L.close(); f.requestSubmit(); };
  const L = layer405(dlog20(405, 201, txt20('Your Name:', [15, 13, 31, 109]), raw('span', name, { class: 'dt20', style: at20([15, 117, 31, 205]) }), txt20('Password:', [15, 208, 31, 304]), raw('span', pass || '', { class: 'dt20', style: at20([15, 312, 31, 400]) }),
    im ? el('img', { src: PIC3020(im), alt: '', style: at20([80, 13, 154, 87]) + ';image-rendering:pixelated' }) : null, txt20('Skill Level:', [54, 117, 70, 202]), txt20('Sex:', [54, 260, 70, 335]),
    ...SK.map(([v, t], i) => radio('sk201', t, [72 + 19 * i, 130, 90 + 19 * i, 236], v === skill, () => { skill = v; })),
    radio('sx201', 'Male', [80, 273, 98, 345], !female, () => { female = false; }), radio('sx201', 'Female', [106, 273, 124, 345], female, () => { female = true; }),
    ok20('Cancel', [162, 247, 182, 305], () => L.close()), el('button', { type: 'button', class: 'ok20 def20', style: at20([162, 325, 182, 383]) + ';min-width:0;padding:0', onclick: go }, raw('span', 'Join'))), 'Join', 1000);
  setTimeout(() => { const b = L.el.querySelector('.def20'); if (b) b.focus(); }, 0);
}
// 3.0.1's Create New Galaxy (doCreateGalaxyDlg @f0550; DLOG 6080, 456 x 263, DITL 6080 read in the private repo's resource fork): the
// four lists at their user items (Style 3020-3025 with Cluster, Density 3050-3051, Intelligence 3030-3033 with Diabolical, Size 3040-3044;
// LDEF 1001's 45 x 45 cells, as 2.0.1's), "Number of Computer Players:" with its number (200, 10) and slider (CNTL 6080 at 200, 36),
// "Years Per Turn…" (188, 220) and the years (190, 348), "Alliances" (230, 10), Cancel (228, 301) and Create (228, 379), the default ring
// (user item 3). Jake's captures 005, 006, 165. The remake's own choices (version, skin, language, the rest) in the Ho! menu's "New game options…" (cgDress).
// (New Game's Language menu turned: the window in French, or back in the English program's words)
function frenchTurns(box, w, h, names) {
  let lg = french3();
  if (window.HOUI && HOUI.onChange) HOUI.onChange(() => { if (!box.isConnected || french3() === lg) return; lg = french3(); if (lg) french301(box, w, h); else if (box.unfrench) box.unfrench(); names.forEach(fn => fn()); snapTitles301(box); });
}
function createGalaxy301(f) {
  const a = A(), el = a.el, win = f.closest('.win'); if (!win) return;
  const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  const LISTS = [
    { sel: 'm_shape', rect: [40, 170, 87, 442], icons: [3020, 3021, 3022, 3023, 3024, 3025], names: ['Circle', 'Random', 'Ring', 'Spiral', 'Grid', 'Cluster'], label: ['Galaxy Style:', [20, 170, 38, 262]] },
    { sel: 'm_density', rect: [40, 10, 87, 102], icons: [3050, 3051], names: ['Dense', 'Sparse'], label: ['Galaxy Density:', [20, 10, 38, 119]] },
    { sel: 'm_iq', rect: [120, 10, 167, 192], icons: [3030, 3031, 3032, 3033], names: ['Dumb', 'Average', 'Smart', 'Diabolical'], label: ['Computer Intelligence:', [100, 10, 118, 190]] },
    { sel: 'm_size', rect: [120, 220, 167, 447], icons: [3040, 3041, 3042, 3043, 3044], names: ['Small', 'Medium', 'Large', 'Extra Large', 'Humongous'], label: ['Galaxy Size:', [100, 220, 117, 342]] }];
  const comp = field('computers'), years = field('m_years'), all = field('alliances'), parts = [], names = [];
  // (the list's own rectangle framed, as 4.0.5's: capture 165; it had been a pixel outside. 21 Dec 2026)
  const frame = (r) => el('div', { style: at20(r) + ';border:1px solid #000;box-sizing:border-box' });
  for (const L of LISTS) {
    const sel = field(L.sel); if (!sel) continue;
    const vals = [...sel.options].map(o => o.value);
    const cells = () => L.icons.map((n, i) => ({ icon: 'dos:i' + n, name: french3() ? say301(L.names[i]) : L.names[i], id: vals[i] }));
    const w = cells20(L.icons.length, 1, cells(), { sel: Math.max(0, vals.indexOf(sel.value)), pick: (c) => { sel.value = c.id; fire(sel); } });
    w.el.setAttribute('style', w.el.getAttribute('style') + ';' + at20([L.rect[0] + 1, L.rect[1] + 1, L.rect[2] - 1, L.rect[3] - 1]));
    names.push(() => w.set(cells(), Math.max(0, vals.indexOf(sel.value))));
    parts.push(frame(L.rect), txt20(L.label[0], L.label[1]), w.el);
  }
  const nums = comp ? [...comp.options].map(o => +o.value).filter(n => !isNaN(n)) : [0, 9];
  const num = raw('span', comp ? comp.value : '', { class: 'dt20', style: at20([200, 10, 216, 35]) });
  // (CNTL 6080 is the System's scroll bar, procID 16, as 4.0.5's: System 7.5's in colour, with its arrows: captures 005, 165; it had been a plain slider. 21 Dec 2026)
  const sb = sbar405([200, 36, 216, 166], { min: Math.min(...nums), max: Math.max(...nums) }, comp && /^\d+$/.test(comp.value) ? +comp.value : 4), sl = sb.cv;
  sl.setAttribute('aria-label', 'Number of Computer Players');
  sb.onset = () => { if (comp && comp.value !== String(sb.v)) { comp.value = String(sb.v); fire(comp); } num.textContent = String(sb.v); };
  const yrs = raw('span', years ? years.value : '10', { class: 'dt20', style: at20([190, 348, 206, 380]) });
  const cb = el('input', { type: 'checkbox', checked: !all || all.checked ? 'checked' : false, onchange: (e) => { if (all) { all.checked = e.target.checked; fire(all); } } });
  const box = dlog20(456, 263, txt20('Create New Galaxy', [0, 143, 19, 284]), ...parts, txt20('Number of Computer Players:', [180, 10, 198, 211]), num, sl,
    ok20('Years Per Turn…', [188, 220, 208, 343], () => yearsPerTurn301(years, (v) => { yrs.textContent = v; })), yrs,
    el('label', { style: at20([230, 10, 248, 116]) + ';display:flex;align-items:center;gap:4px' }, cb, raw('span', 'Alliances')),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([228, 379, 248, 437]) + ';min-width:0;padding:0', onclick: () => f.requestSubmit() }, raw('span', 'Create')),
    el('button', { type: 'button', class: 'ok20', style: at20([228, 301, 248, 359]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'Cancel')));
  const holder = el('div', { class: 'cg20' }, box);
  f.prepend(holder); fit20(holder, box); sb.draw();
  cgDress(f, holder, box, () => { const rs = field('rules'); return !rs || /^301/.test(rs.value); });
  frenchTurns(box, 456, 263, names);
}
// 4.0.5's Create New Galaxy (doCreateGalaxyDlg @10f5e; DLOG / DITL 6080, 437 x 305, Jake's captures 002, 003, 188): the four lists at their
// user items (Density 3050-3051 at (8, 40), Style 3020-3025 with Cluster at (160, 40), Intelligence 3030-3033 with Diabolical at (8, 116), Size
// 3040-3044 with Humongous at (204, 116); LDEF 1001's 45 x 45 cells), "Number of Computer Players:" with its number (212, 172) and scroll bar
// (CNTL 6080 at (232, 172), SetCtlMin 0, SetCtlMax 19), Alliances (8, 196), Luck in Battles (8, 220), "Automatically end turn for unconnected
// players" (8, 244), the Turn Time Limit and Years Per Turn pop-ups (CNTL 6050 at (172, 196), 6060 at (172, 220): titles 106 wide, MENU 6050
// No Time Limit / Fast (30/120) / Medium (60/180) / Slow (90/180), MENU 6060 10 / 20 / 30 / 50), "Base Difficulty Rating:" and its number
// (AdjustDifficulty: the remake's 405 rating, which leaves the skill out: shot 002's Dumb, 3 computers, gives its 49), Cancel and Create.
// Create goes on as the program does: Please Identify Yourself (4000), then the Join window (4010), and the game. The remake's own choices
// (version, skin, language, the rest) in the Ho! menu's "New game options…" (cgDress), as 3.0.1's.
function createGalaxy405(f) {
  const a = A(), el = a.el, win = f.closest('.win'); if (!win) return;
  const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  const LISTS = [
    { sel: 'w_density', rect: [40, 8, 87, 100], icons: [3050, 3051], names: ['Dense', 'Sparse'] },
    { sel: 'w_shape', rect: [40, 160, 87, 432], icons: [3020, 3021, 3022, 3023, 3024, 3025], names: ['Circle', 'Random', 'Ring', 'Spiral', 'Grid', 'Cluster'] },
    { sel: 'w_iq', rect: [116, 8, 163, 190], icons: [3030, 3031, 3032, 3033], names: ['Dumb', 'Average', 'Smart', 'Diabolical'] },
    { sel: 'w_size', rect: [116, 204, 163, 431], icons: [3040, 3041, 3042, 3043, 3044], names: ['Small', 'Medium', 'Large', 'Extra Large', 'Humongous'] }];
  const parts = [], names = [];
  // (the list's own rectangle framed, the cells just inside it: shot 002; it had been drawn a pixel outside, a white line between. 21 Dec 2026)
  const frame = (r) => el('div', { style: at20(r) + ';border:1px solid #000;box-sizing:border-box' });
  for (const L of LISTS) {
    const sel = field(L.sel); if (!sel) continue;
    const vals = [...sel.options].map(o => o.value);
    const cells = () => L.icons.map((n, i) => ({ icon: 'dos:i' + n, name: french3() ? say301(L.names[i]) : L.names[i], id: vals[i] }));
    const w = cells20(L.icons.length, 1, cells(), { sel: Math.max(0, vals.indexOf(sel.value)), pick: (c) => { sel.value = c.id; fire(sel); } });
    w.el.setAttribute('style', w.el.getAttribute('style') + ';' + at20([L.rect[0] + 1, L.rect[1] + 1, L.rect[2] - 1, L.rect[3] - 1]));
    names.push(() => w.set(cells(), Math.max(0, vals.indexOf(sel.value))));
    parts.push(frame(L.rect), w.el);
  }
  const comp = field('computers'), num = raw('span', '', { class: 'dt20', style: at20([172, 212, 187, 231]) });
  const c0 = comp && /^\d+$/.test(comp.value) ? +comp.value : 4, sb = sbar405([172, 232, 188, 362], { min: 0, max: 19 }, c0);
  sb.cv.setAttribute('aria-label', 'Number of Computer Players');
  sb.onset = () => { num.textContent = String(sb.v); if (comp && comp.value !== String(sb.v)) { comp.value = String(sb.v); fire(comp); } };
  const check = (name, r, t) => { const n = field(name), cb = el('input', { type: 'checkbox', checked: n && n.checked ? 'checked' : false, onchange: (e) => { if (n) { n.checked = e.target.checked; fire(n); } } });
    return el('label', { style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, cb, raw('span', t)); };
  const pop = (name, r, title, words) => { const n = field(name), vals = n ? [...n.options].map(o => o.value) : [];
    const sel = el('select', { 'aria-label': title, style: at20([r[0], r[1] + 106, r[2] - 1, r[3] - 1]) + (r[3] - r[1] - 106 < 60 ? ';padding:0 15px 0 14px' : ''), onchange: (e) => { if (n) { n.value = e.target.value; fire(n); } } },
      ...words.map((t, i) => el('option', { value: vals[i] != null ? vals[i] : t, selected: n && vals[i] === n.value ? 'selected' : false }, t)));
    return [txt20(title, [r[0] + 1, r[1] - 1, r[2], r[1] + 106]), sel]; }; // (the CDEF draws the title from the item's left: shot 002, 21 Dec 2026)
  const rating = f.querySelector('.rating b'), diff = raw('span', rating ? rating.textContent : '', { class: 'dt20', style: at20([276, 160, 292, 188]) });
  if (rating) new MutationObserver(() => { diff.textContent = rating.textContent; }).observe(rating, { childList: true, characterData: true, subtree: true });
  const box = dlog20(437, 305, txt20('Create New Galaxy', [0, 160, 16, 300]), txt20('Galaxy Style:', [20, 160, 38, 252]), txt20('Galaxy Density:', [20, 8, 38, 117]),
    txt20('Computer Intelligence:', [96, 8, 114, 188]), txt20('Galaxy Size:', [96, 204, 113, 326]), ...parts,
    txt20('Number of Computer Players:', [172, 8, 188, 209]), num, sb.cv,
    check('alliances', [196, 8, 214, 106], 'Alliances'), check('luck', [220, 8, 238, 132], 'Luck in Battles'), check('autoend', [244, 8, 262, 425], 'Automatically end turn for unconnected players'),
    ...pop('timelimit', [196, 172, 216, 427], 'Turn Time Limit:', ['No Time Limit', 'Fast (30/120)', 'Medium (60/180)', 'Slow (90/180)']),
    ...pop('w_years', [220, 172, 240, 328], 'Years Per Turn:', ['10', '20', '30', '50']),
    txt20('Base Difficulty Rating:', [276, 8, 292, 158]), diff,
    el('button', { type: 'button', class: 'ok20 def20', style: at20([272, 366, 292, 424]) + ';min-width:0;padding:0', onclick: () => identify405(f) }, raw('span', 'Create')),
    ok20('Cancel', [272, 288, 292, 346], () => a.closeModal()));
  const holder = el('div', { class: 'cg20' }, box);
  f.prepend(holder); fit20(holder, box);
  cgDress(f, holder, box, () => { const rs = field('rules'); return !rs || rs.value === '405' || rs.value === 'mac405'; });
  frenchTurns(box, 437, 305, names);
  sb.draw();
}
// a 4.0.5 dialog over the New Game window (itself a modal): a layer of its own, placed as the program's (place405); close() takes it away
function layer405(dl, label, z) {
  const a = A(), el = a.el;
  const back = el('div', { class: 'yp301', style: 'position:fixed;inset:0;z-index:' + (z || 1000) + ';display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0)' },
    el('div', { class: 'win mac12 dl20w', role: 'dialog', 'aria-modal': 'true', 'aria-label': label, style: 'background-color:#fff;zoom:var(--mac, 1)' }, dl)); // (background-color: the colour frame is drawn as backgrounds, which the whole "background" had wiped from Join and the wait, 27 Dec 2026)
  document.body.append(back);
  // (on whole pixels: centred, a window with an odd side stood half a pixel off and its letters were smeared: 2.0.1's sign-in beside the running program, 27 Dec 2026)
  queueMicrotask(() => { // (once the caller has dressed it)
    const w = back.firstChild, r = w.getBoundingClientRect(), k = r.width / (w.offsetWidth || 1) || 1; w.style.marginLeft = 2 * (Math.round(r.left) - r.left) / k + 'px'; w.style.marginTop = 2 * (Math.round(r.top) - r.top) / k + 'px'; snapTitles301(back); }); // (centred: a margin moves it by its half; a translate had left it smeared)
  return { el: back, close: () => back.remove() };
}
// DLOG / DITL 4000 (201 x 197; Jake's captures 005, 189): "Please Identify Yourself:" (13, 13), "Player Name:" (13, 39) and its field (13, 65,
// 160, 81: the New Game window's name, all of it selected), "Player Password:" (13, 91) and its field (13, 117), Cancel (39, 160), OK (117, 160,
// default). A blank name: standard alert 21. Over the New Game window (Join comes next), and, 3.0.1's the same (DITL 4000), whenever the program
// asks who is playing (T.identify: askWho, js/skins/classic/ui.js; o: { name, nameMax, pwMax, ok(name, password) -> true closes, cancel() }).
function identify405(f) {
  const a = A(), nm = f.querySelector('[name="name"]'), R = a.loginRules(V4 ? 'mac405' : '301');
  identifyMac({ name: nm ? nm.value : '', nameMax: 31, pwMax: R.password, cancel() {},
    ok(v, pw) {
      if (!v.trim()) { a.alertOver([R.empty]); return false; }
      if (nm) { nm.value = v.trim(); nm.dispatchEvent(new Event('change', { bubbles: true })); }
      a.joinPassword(pw); setTimeout(() => join405(f, pw), 0); return true;
    } }, 50);
}
function identifyMac(o, z) {
  const a = A(), el = a.el;
  const name = el('input', { type: 'text', value: o.name, maxlength: o.nameMax, 'aria-label': 'Player Name', autocomplete: 'off', spellcheck: 'false', style: at20([65, 13, 81, 160]) });
  const pw = el('input', { type: 'text', spellcheck: 'false', maxlength: o.pwMax, autocomplete: 'off', /* (the letters show: seen in 4.0.1, 24 Dec 2026; DoPasswordDlg hides nothing in 3.0.1 and 4.0.5 either) */ 'aria-label': 'Player Password', style: at20([117, 13, 133, 160]) });
  const ok = () => { if (o.ok(name.value, pw.value)) { L.close(); return; } pw.value = ''; if (o.blank) { name.value = ''; A().afterAlert(L.el, () => name.focus()); return; } allSel405(name); }, no = () => { L.close(); o.cancel(); };
  const L = layer405(dlog20(201, 197, txt20('Please Identify Yourself:', [13, 13, 29, 193]), txt20('Player Name:', [39, 13, 55, 109]), name,
    txt20('Player Password:', [91, 13, 108, 133]), pw, ok20('Cancel', [160, 39, 180, 97], no),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([160, 117, 180, 175]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK'))), 'Please Identify Yourself', z);
  for (const i of [name, pw]) i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } if (e.key === 'Escape') { e.preventDefault(); no(); } });
  if (V2) { const w = L.el.querySelector('.win'); w.style.border = '1px solid #000'; w.style.outline = '0'; w.style.boxShadow = '2px 2px 0 #000'; w.style.padding = '0'; w.style.borderImage = 'none'; const D = L.el.querySelector('.dl20'); D.style.margin = '0'; D.querySelectorAll('.dt20').forEach(t => { t.style.translate = '1px 0'; t.style.overflow = 'visible'; }); [[name, [62, 10, 84, 163]], [pw, [114, 10, 136, 163]]].forEach(([i, r]) => i.setAttribute('style', at20(r) + ';border:1px solid #000;border-radius:0;outline:0;box-shadow:none;padding:0 3px 2px;box-sizing:border-box')); } // (2.0.1's is the plain window with a shadow, a field's frame 3 pixels outside it: Jake's shot 007; the words and buttons beside the running program 27 Dec 2026: the words had been 2 pixels high and the buttons' corners square)
  setTimeout(() => { name.focus(); name.select(); allSel405(name); }, 0);
}
// DLOG / DITL 4010, the Join window (DoNewPlayerDlg @144696: 360 x 223; Jake's captures 006, 191): "Your Name:" (8, 4) and the name (116, 4),
// "Password:" (8, 24) and the password (116, 24), as typed, the picture (user item 13 at (13, 80), 74 x 74: PICT 3020, the shot's), "Skill Level:" (117, 54)
// over five radio buttons, Novice to Expert (130, 72 .. 148), "Sex:" (260, 54) over Male (273, 80) and Female (273, 106), Cancel (208, 180),
// Join (284, 180, default). Novice chosen when it opens (both shots). Join starts the game.
function join405(f, pass) {
  const a = A(), el = a.el, field = (n) => f.querySelector(`[name="${n}"]`), nm = field('name'), sk = field('w_skill'), fe = field('female');
  const SK = [['novice', 'Novice'], ['beginner', 'Beginner'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['expert', 'Expert']];
  let skill = 'novice', female = fe && fe.value === '1';
  const radios = SK.map(([v, t], i) => el('label', { style: at20([72 + 19 * i, 130, 90 + 19 * i, 236]) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' },
    el('input', { type: 'radio', name: 'sk405', checked: v === skill ? 'checked' : false, onchange: () => { skill = v; } }), raw('span', t)));
  const sex = [['Male', [80, 273, 98, 328], false], ['Female', [106, 273, 124, 345], true]].map(([t, r, w]) => el('label', { style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' },
    el('input', { type: 'radio', name: 'sx405', checked: w === female ? 'checked' : false, onchange: () => { female = w; } }), raw('span', t)));
  const im = a.IMG['dos:p3020'], pic = im ? el('img', { src: im.src, alt: '', style: at20([80, 13, 154, 87]) + ';image-rendering:pixelated' }) : null;
  const go = () => {
    if (sk) { sk.value = skill; sk.dispatchEvent(new Event('change', { bubbles: true })); }
    if (fe) { fe.value = female ? '1' : '0'; fe.dispatchEvent(new Event('change', { bubbles: true })); }
    L.close(); wait405(f);
  };
  const L = layer405(dlog20(360, 223, txt20('Your Name:', [4, 8, 19, 104]), txt20(nm ? nm.value : '', [4, 116, 22, 315]), txt20('Password:', [24, 8, 40, 83]), raw('span', pass || '', { class: 'dt20', style: at20([24, 116, 41, 264]) }),
    pic, txt20('Skill Level:', [54, 117, 70, 202]), ...radios, txt20('Sex:', [54, 260, 70, 335]), ...sex,
    ok20('Cancel', [180, 208, 200, 266], () => L.close()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([180, 284, 200, 342]) + ';min-width:0;padding:0', onclick: go }, raw('span', 'Join'))), 'Join');
  setTimeout(() => { const b = L.el.querySelector('.def20'); if (b) b.focus(); }, 0);
}
// The server's waiting window after Join (Jake's shots 007, 192; measured from them, the routines not read): PICT 3020 at (15, 8); in Geneva 9
// from (100, 19), ten pixels a line, "Current Game: %s", "Current Player: %s", "The game is waiting to start. Humans: %d", "Computer Players:
// %d"; the galaxy's Style, Size, Density and Intelligence icons (32 x 32 at 100, 150, 200, 250, top 55) with their names under them; "I'm
// Playing Alone" (195, 106), which starts the game. A windoid with a striped title bar, about 300 x 136.
function wait405(f) {
  const a = A(), el = a.el, v = (n) => { const e = f.querySelector(`[name="${n}"]`); return e ? e.value : ''; };
  const opt = (n) => { const e = f.querySelector(`[name="${n}"]`); return e && e.selectedOptions[0] ? e.selectedOptions[0].textContent : ''; };
  const ICON = { w_shape: { circle: 3020, random: 3021, ring: 3022, spiral: 3023, grid: 3024, cluster: 3025 }, w_size: { small: 3040, medium: 3041, large: 3042, xl: 3043, huge: 3044 },
    w_density: { dense: 3050, sparse: 3051 }, w_iq: { dumb: 3030, average: 3031, smart: 3032, diabolical: 3033 } };
  const NAME = { xl: 'Extra Large', huge: 'Humongous' }; // (the STR# words, with the space, in 2.0.1, 3.0.1 and 4.0.5 alike)
  const t = (s0, top) => raw('span', s0, { style: `position:absolute;left:100px;top:${top}px;white-space:nowrap;font:12px/10px 'Mac Geneva 9', Geneva, sans-serif` });
  const icons = ['w_shape', 'w_size', 'w_density', 'w_iq'].flatMap((n, i) => { const val = v(n), im = a.IMG['dos:i' + ICON[n][val]], x0 = 100 + 50 * i;
    return [im ? el('img', { src: im.src, alt: '', style: `position:absolute;left:${x0}px;top:55px;width:32px;height:32px;image-rendering:pixelated` }) : null,
      raw('span', french3() ? say301(NAME[val] || val.replace(/^./, c => c.toUpperCase())) : NAME[val] || opt(n), { style: `position:absolute;left:${x0 - 9}px;top:92px;width:50px;text-align:center;font:12px/10px 'Mac Geneva 9', Geneva, sans-serif` })]; });
  const pic = a.IMG['dos:p3020'], F = (e, f) => (french3() ? f : e); // (4.0.5's window; the French is the remake's: WORDS405F)
  const humans = +v('humans') || 1, comps = v('computers') === 'any' ? '?' : v('computers');
  const go = () => { L.close(); f.requestSubmit(); };
  const L = layer405(dlog20(300, 136, pic ? el('img', { src: pic.src, alt: '', style: 'position:absolute;left:15px;top:8px;width:74px;height:74px;image-rendering:pixelated' }) : null,
    t(F('Current Game: ', 'Jeu actuel: ') + v('galaxy'), 19), t(F('Current Player: ', 'Joueur actuel: ') + v('name'), 29), t(F('The game is waiting to start. Humans: ', 'Le Jeu attend de commencer. Humains: ') + humans, 39), t(F('Computer Players: ', 'Joueurs de Silicium: ') + comps, 49), ...icons,
    el('button', { type: 'button', class: 'ok20', style: at20([106, 195, 122, 292]) + ";min-width:0;padding:0;font:12px 'Mac Geneva 9', Geneva, sans-serif !important", onclick: go }, raw('span', F('I’m Playing Alone', 'Je joue seul')))), 'Waiting to start');
  const w = L.el.querySelector('.win'); if (w) w.style.borderTop = '9px solid transparent', w.style.borderImage = 'repeating-linear-gradient(#000 0 1px, #fff 1px 2px) 9 0 0 0';
  setTimeout(() => { const b = L.el.querySelector('button'); if (b) b.focus(); }, 0);
}
// DLOG 4120 (doYearsPerTurnDialog @f0c28, 293 x 228; DITL 4120): "How many years should go by every time the turn is ended?" (12, 12), five
// radio buttons 10 (Normal), 20, 30, 50, 100 Years (56, 80, 104, 128, 152 at 12), Cancel (192, 144) and OK (192, 220, default ring);
// user item 9 (80, 188, 154, 262): the picture below. Captured 6 Dec 2026 on Mac OS 9 (black and white, PICT 3020): as built.
function yearsPerTurn301(sel, done) {
  const a = A(), el = a.el, V = ['10', '20', '30', '50', '100'], W = ['10 Years (Normal)', '20 Years', '30 Years', '50 Years', '100 Years'];
  let pick = Math.max(0, V.indexOf(sel ? sel.value : '10'));
  const radios = V.map((v, i) => el('label', { style: at20([56 + 24 * i, 12, 74 + 24 * i, i ? 118 : 160]) + ';display:flex;align-items:center;gap:4px' },
    el('input', { type: 'radio', name: 'ypt301', checked: i === pick ? 'checked' : false, onchange: () => { pick = i; } }), raw('span', W[i])));
  // (user item 9, DRAWBWCOLORNEUTRALGUY @110a22 (SetDItemProc 9, jump table 0x5c2): PICT 3520 on a screen of 4 bits or more, else 3020; the
  // skin's p3020 is the one for its screen: mac3c's is the colour file's 3520)
  const im = a.IMG['dos:p3020'], pic = im && im.src ? el('img', { src: im.src, alt: '', style: at20([80, 188, 154, 262]) + ';image-rendering:pixelated' }) : null;
  const dl = dlog20(293, 228, txt20('How many years should go by every time the turn is ended?', [12, 12, 44, 283]), ...radios, pic,
    ok20('Cancel', [192, 144, 212, 202], () => close()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([192, 220, 212, 278]) + ';min-width:0;padding:0', onclick: () => { if (sel) { sel.value = V[pick]; sel.dispatchEvent(new Event('change', { bubbles: true })); } done(V[pick]); close(); } }, raw('span', 'OK')));
  // (over the New Game window, which is a modal itself: a layer of its own)
  const scrim = el('div', { class: 'yp301', style: 'position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0)' },
    el('div', { class: 'win mac12 dl20w', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Years Per Turn', style: 'background:#fff;border:1px solid #000;box-shadow:2px 2px 0 #000;padding:0;zoom:var(--mac, 1)' }, dl));
  const close = () => scrim.remove();
  document.body.append(scrim);
}

// DLOG 6000 "Build / Design Ships" (BuildDesignShips @131150 and its helpers, read in the decompile and, for the item cases, the assembly's
// jump table at $1313e4; 492 x 285, DITL 6000; Jake's capture 065). Left, the list of your types (InitShipTypesList), newest first: the
// small picture and "Name (W/S) Class", "15 Name (W/S) Fighters" while 15 are ordered. Right: Ship Money and Metal with their bars
// (DRAWSHIPMONEYBAR: 153 wide, nothing at its middle, 75 pixels either way for the money over 5 x the income, at least 10,000, green;
// DRAWMETALBAR: 75 pixels for 100,000 metal), the big picture, # To Build with + and -, Name, the Class menu, Dev. Cost, Pro. Cost,
// Metal Cost, # Built, #Existing, the five levels "n/most" with their scroll bars, "Building At:" (STR# 4000.40) or "Viewing At:" (.41,
// not your colony: + dimmed) and the star, Scrap All / Don't Scrap, Cancel, OK.
// - Picking a type shows it; moving the Class menu or a scroll bar shows the type with those levels if you have one (FindMatchingType),
//   else a new design, with a new name; the Name field (15 letters at most, a beep past them) renames the type shown.
// - + / - / the field: one ship at a time, each costing the development cost while the type has never been built (this visit's orders
//   counted), else the production cost, and its metal; too little metal is the standard alert 4001.19, money past the borrowing limit
//   4001.25. + on a new design first makes it a type: 4001.5 if it has no name, ALRT 3280 at 20 types.
// - Scrap All marks the type to be scrapped (Don't Scrap unmarks it) and takes back this visit's orders of it; - and Scrap are dimmed
//   as SetButtonStates has them.
// - OK builds every type's count at once (BuildAShip a ship: 3.0.1 builds when OK is pressed); Cancel builds nothing (a type made stays).
// DrawShipPicture @1346ea's size 30 (the Organize Fleets piles, DrawOneOrgFleet; the type list's rows, LDEF 1002 handed DrawShipPicture):
// in colour the picture is drawn on black off screen, then InvertRect in hilite mode (BitClr of HiliteMode) swaps the background colour,
// white, with the highlight colour; in black and white it is drawn notSrcCopy (MYBITSPROC's mode 4) on white. Jake's shots 065 and 069
// show the ground white: black and white swapped. A picked row or pile is inverted again (the List Manager's hilite, InvertRect), so black.
function swapBW30(cv) {
  const x = cv.getContext('2d'), im = x.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r === 0 && g === 0 && b === 0) d[i] = d[i + 1] = d[i + 2] = 255; else if (r === 255 && g === 255 && b === 255) d[i] = d[i + 1] = d[i + 2] = 0; }
  x.putImageData(im, 0, 0);
}
let BUILD301 = null; // (the setup's +0x72: the type last shown)
// The names in the ship types' list (LDEF 1002, the same in 3.0.1 and 4.0.5, +b6 to +11c: Geneva 9; wider than the cell, condensed (TextFace $20, each letter a pixel closer) and measured again; drawn from
// (left + right - width) / 2, so what is still too wide runs out at both edges, as in the program). In a language the program never had it is narrowed to fit instead. (4.0.5's were cut at the right
// and 3.0.1's squeezed smoothly until 1 Jan 2027, Crossover 82)
function typeNames(list, which) {
  const z = list.getBoundingClientRect().width / list.offsetWidth || 1, R = document.createRange();
  for (const t of list.querySelectorAll(which)) {
    const W = t.clientWidth; if (!W) continue; Object.assign(t.style, { letterSpacing: '', transform: '', textIndent: '', textAlign: 'left', overflow: 'visible' }); R.selectNodeContents(t);
    const wide = () => Math.round(R.getBoundingClientRect().width / z); let w = wide(); if (w > W) { t.style.letterSpacing = '-1px'; w = wide(); }
    if (w > W && LOC()) { t.style.transform = `scaleX(${(W - 1) / w})`; t.style.transformOrigin = 'left'; } else t.style.textIndent = Math.trunc((W - w) / 2) + 'px';
  }
}
function build301(sid) {
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g), star = g.stars[sid], S4 = STR301(4000), S41 = STR301(4001);
  const mine = star && star.owner === a.ME;
  const live = () => p.designs.filter(d => !d.scrapped);
  const counts = {};
  let money = p.savings, metal = p.metal;
  let sel = (live().find(d => d.id === BUILD301) || live()[live().length - 1] || null);
  const spec = sel ? { type: sel.type, R: sel.R, V: sel.V, W: sel.W, S: sel.S, M: sel.M, name: sel.name } : { type: 'fighter', R: 6, V: 2, W: 2, S: 2, M: 0, name: H().designName(g, p, 'fighter') };
  const K = ['R', 'V', 'W', 'S', 'M'], KW = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'];
  const clampSpec = () => { const L = H().designLimits(g, p, spec.type); for (const k of K) { const lo = H().designMin(g, k, spec.type); spec[k] = Math.max(lo, Math.min(Math.max(lo, L[k] || lo), spec[k])); } return L; };
  clampSpec();
  const beep = () => { if (a.beep) a.beep(); };
  const cost1 = (d) => { const c = H().designCost(g, d), first = d.built === 0 && !(counts[d.id] > 0) && !d.free && rs.paysPrototype(g, p, d); return { money: c.money + (first ? c.proto : 0), metal: c.metal, first }; };
  const picOf = (d) => (a.shipPic ? a.shipPic(d, a.ME) : null);
  // (the picture keeps its shape: a ship's three parts fill the 120 x 40, a satellite's one square part is drawn 40 high in the middle, as
  // DrawShipPicture does, Jake's report of a stretched satellite)
  const drawPic = (cv, d) => { const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); const im = picOf(d); if (!im) return; const k = Math.min(cv.width / im.width, cv.height / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); };
  // the list
  const list = el('div', { class: 'lst301 types301', role: 'listbox', 'aria-label': 'Ship types', style: at20([5, 5, 217, 125]) });
  const drawList = () => {
    list.textContent = '';
    for (const d of live().slice().reverse()) {
      const n = counts[d.id] || 0, row = el('div', { class: 'tr301' + (sel && d.id === sel.id ? ' sel' : '') + (d.scrap301 ? ' scrap' : ''), role: 'option', onclick: () => pick(d) });
      const cv = el('canvas', { width: 120, height: 40, style: 'display:block;margin:0 auto;width:120px;height:40px' }); drawPic(cv, d); if (!(sel && d.id === sel.id)) swapBW30(cv);
      row.append(cv, raw('div', n > 0 ? descN(d, n) : desc0(d), { class: 'tl301' }));
      list.append(row);
    }
    requestAnimationFrame(() => typeNames(list, '.tl301'));
  };
  // the right side
  const big = el('canvas', { width: 240, height: 80, style: at20([42, 222, 82, 342]) });
  const shown = () => sel || Object.assign({ id: null, built: 0, free: false }, spec);
  const numIn = el('input', { type: 'text', inputmode: 'numeric', style: at20([56, 432, 72, 459]), 'aria-label': '# To Build' });
  const nameIn = el('input', { type: 'text', maxlength: 40, style: at20([88, 224, 104, 364]), 'aria-label': 'Name' });
  // (DITL 6000 item 11 (112, 144, 132, 358) is CNTL 6015: the program's CDEF 1000, its title "Class:" in the first 78 pixels (the control's max), the
  // box after them, from 222 to 2 short of the right: Jake's capture 065, 21 Dec 2026; it had been at 202)
  const clsSel = el('select', { style: at20([112, 222, 132, 357]), 'aria-label': 'Class' }, ...CLASSES().map(t => el('option', { value: t }, cls(t))));
  const T = {}; const tx = (k, r, right) => (T[k] = raw('span', '', { class: 'dt20', style: at20(r) + (right ? ';text-align:right' : '') }));
  const bars = K.map((k, i) => el('input', { type: 'range', 'aria-label': KW[i], style: at20([136 + 20 * i, 417, 152 + 20 * i, 487]) }));
  const mBar = el('canvas', { width: 153, height: 12, style: at20([23, 161, 35, 314]) }), tBar = el('canvas', { width: 77, height: 12, style: at20([22, 370, 34, 447]) });
  const plus = ok20('+', [44, 464, 64, 484], () => change(1)), minus = ok20('-', [68, 464, 88, 484], () => change(-1));
  const scrapB = ok20('Scrap All', [247, 224, 267, 300], () => toggleScrap());
  const colour = COLOUR3;
  const drawBars = () => {
    const scale = Math.max(10000, p.oInc || 0) * 5, x = mBar.getContext('2d'); x.clearRect(0, 0, 153, 12); x.fillStyle = '#fff'; x.fillRect(0, 0, 153, 12); x.strokeStyle = '#000'; x.strokeRect(0.5, 0.5, 152, 11);
    const w = Math.max(-75, Math.min(75, Math.trunc(money * 75 / scale)));
    x.fillStyle = w >= 0 ? (colour ? '#090' : '#000') : (colour ? '#d00' : '#000'); if (w > 0) x.fillRect(76, 1, w, 10); else if (w < 0) x.fillRect(76 + w, 1, -w, 10);
    const y = tBar.getContext('2d'), mw = Math.max(0, Math.min(75, Math.trunc(metal * 75 / 100000))); y.fillStyle = '#fff'; y.fillRect(0, 0, 77, 12); y.strokeStyle = '#000'; y.strokeRect(0.5, 0.5, 76, 11); y.fillStyle = '#000'; y.fillRect(1, 1, mw, 10);
  };
  const refresh = () => {
    const d = shown(), c = H().designCost(g, d), L = clampSpec();
    drawPic(big, d);
    T.money.textContent = String(money); T.metal.textContent = String(metal);
    T.dev.textContent = '$' + nice(c.money + (c.proto || 0)); T.pro.textContent = '$' + nice(c.money); T.mc.textContent = nice(c.metal);
    T.built.textContent = String(sel ? sel.built || 0 : 0); T.exist.textContent = String(sel ? shipCount(sel.id) : 0);
    K.forEach((k, i) => { T['l' + k].textContent = `${spec[k]}/${Math.max(H().designMin(g, k, spec.type), L[k] || 0)}`; const lo = H().designMin(g, k, spec.type); bars[i].min = lo; bars[i].max = Math.max(lo, L[k] || lo); bars[i].value = spec[k]; bars[i].disabled = bars[i].max == lo; });
    numIn.value = String(sel ? counts[sel.id] || 0 : 0); nameIn.value = spec.name; clsSel.value = spec.type;
    plus.disabled = !mine || !!(sel && sel.scrap301); minus.disabled = !sel || !(counts[sel.id] > 0);
    scrapB.disabled = !sel; scrapB.firstChild.textContent = say301(sel && sel.scrap301 ? 'Don’t Scrap' : 'Scrap All');
    drawBars(); drawList();
  };
  const pick = (d) => { sel = d; BUILD301 = d.id; Object.assign(spec, { type: d.type, R: d.R, V: d.V, W: d.W, S: d.S, M: d.M, name: d.name }); refresh(); };
  const rematch = () => {
    const had = sel, m = live().find(d => d.type === spec.type && K.every(k => d[k] === spec[k]));
    if (m) { pick(m); return; }
    sel = null; if (had || !spec.name) spec.name = H().designName(g, p, spec.type); refresh();
  };
  clsSel.addEventListener('change', () => { spec.type = clsSel.value; clampSpec(); rematch(); });
  bars.forEach((b, i) => b.addEventListener('input', () => { spec[K[i]] = +b.value; rematch(); }));
  nameIn.addEventListener('input', () => { let v = nameIn.value; if (v.length > 15) { beep(); v = v.slice(0, 15); nameIn.value = v; } spec.name = v; if (sel) { sel.name = v; drawList(); } });
  numIn.addEventListener('change', () => { let v = parseInt(numIn.value, 10); if (!(v >= 0)) v = 0; change(v - (sel ? counts[sel.id] || 0 : 0)); });
  function change(dn) {
    if (dn > 0 && !sel) {
      if (live().length >= 20) { alertById301(3280); refresh(); return; }
      if (!spec.name.trim()) { std301(S41[4] || 'Please name your new ship type.'); refresh(); return; }
      sel = H().findOrCreateDesign(g, p, Object.assign({}, spec)); BUILD301 = sel.id;
    }
    if (!sel) return;
    for (; dn > 0; dn--) {
      const c = cost1(sel);
      if (c.metal > metal) { std301(S41[18] || 'Sorry, but you don’t have any metal to build more ships.'); break; }
      if (money - c.money < H().borrowLimit(g, p)) { std301(S41[24] || 'You can’t build that ship because you can’t go any further into debt!'); break; }
      money -= c.money; metal -= c.metal; counts[sel.id] = (counts[sel.id] || 0) + 1;
    }
    for (; dn < 0 && counts[sel.id] > 0; dn++) { counts[sel.id]--; const c = cost1(sel); money += c.money; metal += c.metal; }
    refresh();
  }
  function toggleScrap() {
    if (!sel) return;
    const on = rs.flagScrapDesign ? rs.flagScrapDesign(g, p, sel, 'command') : (sel.scrap301 = !sel.scrap301);
    if (on) while (counts[sel.id] > 0) { counts[sel.id]--; const c = cost1(sel); money += c.money; metal += c.metal; }
    refresh();
  }
  const ok = () => {
    for (const [did, n] of Object.entries(counts)) if (n > 0) H().buildShips(g, a.ME, sid, +did, n);
    a.closeModal(); a.save(); a.renderPanel(); a.draw();
  };
  const L = (t, r) => txt20(t, r);
  const box = dlog20(492, 285, el('div', { style: at20([4, 4, 218, 141]) + ';border:1px solid #000;box-sizing:border-box' }), list, listBar20(list, [4, 125, 218, 141], 53), // (InitShipTypesList @131e9a: item 8 inset 1, the bar's 15 off the right; cells 53 high)
    L('Ship Money:', [4, 144, 20, 234]), tx('money', [4, 236, 20, 337]), mBar, L('Metal:', [4, 347, 20, 393]), tx('metal', [4, 396, 20, 492]), tBar,
    big, L('# To Build:', [56, 352, 72, 427]), numIn, plus, minus,
    L('Name:', [88, 144, 104, 200]), nameIn, L('Class:', [113, 143, 129, 200]) /* (the CDEF's title at the control's left, on the menu's line: a pixel left and up of a DITL text's place, capture 065) */, clsSel,
    L('Dev. Cost:', [136, 144, 152, 223]), tx('dev', [136, 224, 152, 306]), L('Pro. Cost:', [156, 144, 172, 223]), tx('pro', [156, 224, 172, 306]),
    L('Metal Cost:', [176, 144, 192, 222]), tx('mc', [176, 224, 192, 306]), L('# Built:', [196, 144, 212, 216]), tx('built', [196, 224, 212, 263]), L('#Existing:', [216, 144, 232, 217]), tx('exist', [216, 224, 232, 263]),
    ...KW.map((w, i) => L(w, [136 + 20 * i, 309, 152 + 20 * i, 370])), ...K.map((k, i) => tx('l' + k, [136 + 20 * i, 372, 152 + 20 * i, 414])), ...bars,
    L(mine ? (S4[39] || 'Building At:') : (S4[40] || 'Viewing At:'), [249, 15, 265, 93]), L(star ? star.name : '', [249, 96, 265, 171]),
    scrapB, ok20('Cancel', [247, 354, 267, 412], () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([246, 426, 266, 484]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')));
  a.modal('', box, { cls: 'mac12 dl20w', label: 'Build / Design Ships' });
  refresh();
  // (the name selected as the window opens: BuildDesignShips @131276 calls SetShipTypeAttrs with -1, which SelITexts item 10 when that isn't 6;
  // Jake's capture 065 shows the whole field inverted. 21 Dec 2026)
  setTimeout(() => { nameIn.focus(); nameIn.select(); allSel405(nameIn); }, 0);
  return true;
}
// 4.0.5's DLOG 6000 "Build / Design Ships" (BuildDesignShips @f0d8e; 500 x 318, DITL 6000 read from the program's resource fork, items
// as (top, left, bottom, right); Jake's shot 015). Left (9: 2, 2, 269, 139): your types, newest first, each its 120 x 40 picture and
// "Name (W/S) Class" under it (Geneva 9), the one shown on black, with its scroll bar. The picture (10: 4, 184, 44, 304) on black, the
// name (11) and the class menu (12, CNTL 6015); Dev. Cost (33/13), Pro. Cost (34/14), Metal Cost (35/15); Range ... Mini (36-40) with
// "n/most" (16-20) and their scroll bars (21-25, 70 wide). Right: Savings: (43) and the money left (30) with the coins (28: PICT 4050, 4052
// in debt; DRAWSHIPMONEYCHIPS: at most 36 coins, one a 36th of five times the income, at least $250,000, three piles), Metal: (44, 31)
// and its bars (29: PICT 4060, one a 2,778 metal, DRAWMETALCHIPS); Built: (41, 26), In Service: (42, 27); # To Build: (45) and its field
// (7) with + (5) and - (6); Build & Continue (2); Scrap All / Don't Scrap (8), Max Out (32), Cancel (3), OK (1, default, its ring 4).
// The money and metal shown follow # To Build as it changes (BuildSomeShips / UnbuildSomeShips @f1552 / @f1870, the prototype's price with
// the first of an unbuilt type); the ships are bought at OK or Build & Continue, which keeps the window open; Cancel buys nothing. The
// window opens on the type it last showed (the preferences' +0x82), else the newest. (The same program as the Windows 4.0.5's dialog 176:
// js/skins/w95/screen.js buildDialog, whose rules this follows.)
function build405(sid) {
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g), star = g.stars[sid];
  if (!star || star.owner !== a.ME) return false;
  const types = CLASSES(), K = ['R', 'V', 'W', 'S', 'M'], KW = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'];
  const live = () => p.designs.filter(d => !d.scrapped && types.includes(d.type));
  let spec = null, name = '', want = 0;
  const same = (d) => d.type === spec.type && K.every(k => d[k] === spec[k]);
  const clampSpec = () => { const L = H().designLimits(g, p, spec.type); for (const k of K) { const lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo); spec[k] = Math.max(lo, Math.min(hi, spec[k] == null ? hi : spec[k])); } return L; };
  const pickD = (d) => { spec = { type: d.type, R: d.R, V: d.V, W: d.W, S: d.S, M: d.M }; name = d.name; BUILD301 = d.id; };
  const fresh = (type) => { spec = { type }; clampSpec(); const d = live().find(same); name = d ? d.name : H().designName(g, p, type); };
  const d0 = live().find(d => d.id === BUILD301) || live()[live().length - 1];
  if (d0) pickD(d0); else fresh(types[0] || 'scout');
  const cur = () => live().find(same) || null;
  const R = (t, l, b, r) => [t, l, b, r];
  // the list (9)
  const list = el('div', { class: 'lst405 nosb12', role: 'listbox', 'aria-label': 'Ship types', style: at20(R(3, 3, 268, 122)) + ';overflow-y:auto;background:#fff' });
  // its scroll bar (System 7.5's, 16 wide, inside the list's frame at its right: shot 015), the list's place in it; arrows a row of 54, the grey a page
  const lbar = el('canvas', { width: 32, height: 2 * 267, 'aria-hidden': 'true', style: at20(R(2, 123, 269, 139)) + ';image-rendering:pixelated;touch-action:none' });
  const drawLbar = () => { const x = lbar.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); const max = Math.max(0, list.scrollHeight - list.clientHeight), v = list.scrollTop, o = { on: true, value: max ? v : 0, max }; if (COLOUR3) drawBar75(x, 0, 0, true, 267, o); else drawBar(x, 0, 0, true, 267, 16, o); };
  list.addEventListener('scroll', drawLbar);
  lbar.addEventListener('pointerdown', (e) => { const r = lbar.getBoundingClientRect(), v = (e.clientY - r.top) * 267 / r.height; list.scrollTop += v < 16 ? -54 : v >= 251 ? 54 : v < 133 ? -list.clientHeight : list.clientHeight; drawLbar(); });
  const unBlack = (c) => { const x = c.getContext('2d'), W = c.width, H2 = c.height; let im; try { im = x.getImageData(0, 0, W, H2); } catch (e) { return; } const D = im.data, seen = new Uint8Array(W * H2), st = [];
    const dark = (i) => D[i * 4] < 24 && D[i * 4 + 1] < 24 && D[i * 4 + 2] < 24 && D[i * 4 + 3] > 0;
    for (let i = 0; i < W; i++) { st.push(i, (H2 - 1) * W + i); } for (let j = 0; j < H2; j++) { st.push(j * W, j * W + W - 1); }
    while (st.length) { const i = st.pop(); if (seen[i] || !dark(i)) continue; seen[i] = 1; D[i * 4 + 3] = 0; const xx = i % W, yy = (i - xx) / W; if (xx > 0) st.push(i - 1); if (xx < W - 1) st.push(i + 1); if (yy > 0) st.push(i - W); if (yy < H2 - 1) st.push(i + W); }
    x.putImageData(im, 0, 0); };
  const picCv = (d, w, h, bg) => { const c = el('canvas', { width: w * 2, height: h * 2, style: `display:block;width:${w}px;height:${h}px;background:${bg || 'transparent'}` }); const x = c.getContext('2d'); x.scale(2, 2); const im = a.shipPic ? a.shipPic(d, a.ME) : null; if (im) { const k = Math.min(w / im.width, h / im.height); x.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); } return c; };
  const drawList = () => {
    list.textContent = ''; const c = cur();
    for (const d of live().slice().reverse()) {
      const on = c && d.id === c.id, row = el('div', { class: 'tr405' + (on ? ' sel' : '') + (d.scrap301 ? ' scrap' : ''), role: 'option', 'aria-selected': on ? 'true' : 'false', style: `padding:2px 0 3px;text-align:center;background:${on ? '#000' : '#fff'};color:${on ? '#fff' : '#000'};font:12px 'Mac Geneva 9',Geneva,sans-serif;cursor:pointer`, onclick: () => { pickD(d); want = 0; refresh(); } });
      const pc = picCv(d, 120, 40); if (!on) unBlack(pc); pc.style.margin = '0 auto'; /* (on white, but the type shown on black: shot 015) */ row.append(pc, raw('div', desc0(d), { style: 'white-space:nowrap;overflow:hidden' })); list.append(row);
    }
    const sel = list.querySelector('.sel'); requestAnimationFrame(() => { if (sel) sel.scrollIntoView({ block: 'nearest' }); drawLbar(); typeNames(list, '.tr405 > div'); });
  };
  // the picture (10), the name (11), the class (12)
  const big = el('div', { style: at20(R(4, 184, 44, 304)) + ';background:#000' });
  const nameIn = el('input', { type: 'text', maxlength: 15, style: at20(R(52, 176, 68, 316)), 'aria-label': 'Name' });
  const clsSel = el('select', { style: at20(R(78, 156, 98, 332)), 'aria-label': 'Class' }, ...types.map(t => el('option', { value: t }, cls(t))));
  const T = {}; const tx = (k, r, right) => (T[k] = raw('span', '', { class: 'dt20', style: at20(r) + (right ? ';text-align:right' : '') }));
  // the five scroll bars (21-25): System 7.5's, 70 x 16
  const bars = K.map((k, i) => { const c = el('canvas', { width: 140, height: 32, 'aria-label': KW[i], role: 'slider', tabindex: 0, style: at20(R(166 + 20 * i, 260, 182 + 20 * i, 330)) + ';image-rendering:pixelated;touch-action:none' }); return c; });
  const drawSlider = (c, v, lo, hi, on) => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; if (COLOUR3) drawBar75(x, 0, 0, false, 70, { on: true, value: v - lo, max: on ? hi - lo : 0 }); else drawBar(x, 0, 0, false, 70, 16, { on: true, value: v - lo, max: on ? hi - lo : 0 }); };
  bars.forEach((c, i) => {
    const k = K[i];
    const set = (v) => { const L = H().designLimits(g, p, spec.type), lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo); spec[k] = Math.max(lo, Math.min(hi, v)); const d = cur(); name = d ? d.name : (nameIn.value && !cur() ? nameIn.value : H().designName(g, p, spec.type)); refresh(); };
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect(), h = (e.clientX - r.left) * 70 / r.width, L = H().designLimits(g, p, spec.type), lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo);
      if (hi <= lo) return; e.preventDefault();
      if (h < 16) set(spec[k] - 1); else if (h >= 54) set(spec[k] + 1); else set(lo + Math.round((h - 24) / 22 * (hi - lo)));
    });
    c.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') set(spec[k] - 1); if (e.key === 'ArrowRight') set(spec[k] + 1); });
  });
  // the piles (28, 29)
  const coins = el('canvas', { width: 126, height: 100, style: at20(R(4, 434, 54, 497)) + ';image-rendering:pixelated' }), mbars = el('canvas', { width: 126, height: 100, style: at20(R(64, 434, 114, 497)) + ';image-rendering:pixelated' });
  const pile = (c, pic, count) => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 63, 50); const im = a.IMG[pic]; if (!im || !im.width) return; const n = Math.min(36, count), n1 = Math.trunc(n / 2), n2 = Math.trunc(n / 3), n3 = n - n1 - n2, base = 50 - im.height - 7; [[n1, 0, 0], [n2, 14, 3], [n3, 28, 6]].forEach(([m, dx, dy]) => { for (let j = 0; j < m; j++) x.drawImage(im, dx, base + dy - 2 * j); }); };
  const numIn = el('input', { type: 'text', inputmode: 'numeric', value: '0', style: at20(R(208, 428, 224, 455)), 'aria-label': '# To Build' });
  const plus = ok20('+', R(196, 460, 216, 480), () => { want = Math.min(999, want + 1); refresh(); }), minus = ok20('-', R(220, 460, 240, 480), () => { want = Math.max(0, want - 1); refresh(); });
  const scrapB = ok20('Scrap All', R(284, 108, 304, 188), () => { const d = cur(); if (!d) return; if (rs.flagScrapDesign) rs.flagScrapDesign(g, p, d, 'command'); else d.scrap301 = !d.scrap301; a.save(); a.renderPanel(); refresh(); });
  const maxOut = ok20('Max Out', R(284, 230, 304, 294), () => { const L = H().designLimits(g, p, spec.type); K.forEach(k => { spec[k] = L[k]; }); clampSpec(); const d = cur(); name = d ? d.name : H().designName(g, p, spec.type); refresh(); });
  const queued = () => { if (!want) return { money: 0, metal: 0 }; const d = cur() || Object.assign({ built: 0, free: false }, spec), c = H().designCost(g, d), proto = d.built === 0 && !d.free && rs.paysPrototype(g, p, d) ? c.proto : 0; return { money: want * c.money + proto, metal: want * c.metal }; };
  const inService = (did) => g.fleets.filter(f => f.owner === a.ME).reduce((t, f) => t + (f.ships[did] || 0), 0);
  function refresh() {
    const L = clampSpec(), d = cur(), c = H().designCost(g, spec);
    big.textContent = ''; big.append(picCv(Object.assign({ name }, spec), 120, 40, '#000'));
    if (document.activeElement !== nameIn || !nameIn.dataset.typed) nameIn.value = d ? d.name : name; clsSel.value = spec.type;
    T.dev.textContent = '$' + nice(c.protoTotal != null ? c.protoTotal : (c.money + (c.proto || 0))); T.pro.textContent = '$' + nice(c.money); T.mc.textContent = nice(c.metal);
    K.forEach((k, i) => { const lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo), sat = k === 'R' && spec.type === 'satellite'; T['l' + k].textContent = sat ? '0/0' : `${spec[k]}/${hi}`; drawSlider(bars[i], spec[k], lo, hi, !sat && hi > lo); });
    const q = queued(), sv = p.savings - q.money, mt = p.metal - q.metal;
    T.sav.textContent = nice(Math.round(sv)); /* (no dollar sign: shot 015, "169,204") */ T.met.textContent = nice(Math.round(mt));
    const scale = Math.max(50000, Math.round(H().projected(g, p).income || 0)) * 5;
    pile(coins, sv < 0 ? 'dos:p4053' : 'dos:p4051', Math.trunc(Math.abs(sv) / Math.trunc((scale + 35) / 36)) + 1); pile(mbars, 'dos:p4061', Math.trunc(Math.max(0, mt) / 2778) + 1);
    T.built.textContent = d ? String(d.built || 0) : '0'; T.serv.textContent = d ? String(inService(d.id)) : '0';
    numIn.value = String(want); minus.disabled = want <= 0;
    scrapB.disabled = !d; scrapB.firstChild.textContent = say301(d && d.scrap301 ? 'Don’t Scrap' : 'Scrap All');
    drawList();
  }
  clsSel.addEventListener('change', () => { fresh(clsSel.value); want = 0; refresh(); });
  nameIn.addEventListener('input', () => { nameIn.dataset.typed = '1'; name = nameIn.value.slice(0, 15); const d = cur(); if (d && name.trim()) { d.name = name; drawList(); } }); // (the name renames the type shown, as 3.0.1's)
  numIn.addEventListener('change', () => { let v = parseInt(numIn.value, 10); want = v >= 0 ? Math.min(999, v) : 0; refresh(); });
  const buy = () => {
    if (!want) return true;
    let d = cur();
    if (!d) { const lim = rs.maxDesigns; if (lim && H().liveDesigns(p) >= lim) { a.toast(H().say(g, H().DATA.alerts[15] || 'Your assembly lines are full.')); return false; }
      const sp = Object.assign({}, spec); if (name && name.trim()) sp.name = name.trim(); d = H().findOrCreateDesign(g, p, sp); }
    if (d.scrap301) { a.toast(`${d.name} is marked for scrapping.`); return false; }
    let made = 0; for (let i = 0; i < want; i++) { if (H().buildShips(g, a.ME, sid, d.id, 1)) made++; else break; }
    if (made < want) a.toast(made ? `Built ${made} of ${want}: not enough money, metal or people.` : 'Not enough money or metal.');
    BUILD301 = d.id; want = 0; a.save(); a.renderPanel(); a.draw(); return made > 0 || !want;
  };
  const okB = el('button', { type: 'button', class: 'ok20 def20', style: at20(R(284, 420, 304, 478)) + ';min-width:0;padding:0', onclick: () => { if (buy() !== false) a.closeModal(); else refresh(); } }, raw('span', 'OK'));
  const Lb = (t, r) => txt20(t, r);
  const box = dlog20(500, 318,
    el('div', { style: at20(R(2, 2, 269, 139)) + ';border:1px solid #000;box-sizing:border-box;background:#fff' }), list, lbar,
    big, nameIn, clsSel,
    Lb('Dev. Cost:', R(102, 160, 118, 239)), tx('dev', R(102, 240, 118, 322)), Lb('Pro. Cost:', R(122, 160, 138, 239)), tx('pro', R(122, 240, 138, 322)), Lb('Metal Cost:', R(142, 160, 158, 238)), tx('mc', R(142, 240, 158, 322)),
    ...KW.map((w, i) => Lb(w, R(166 + 20 * i, 152, 182 + 20 * i, 213))), ...K.map((k, i) => tx('l' + k, R(166 + 20 * i, 215, 182 + 20 * i, 257))), ...bars,
    Lb('Savings:', R(6, 344, 23, 400)), tx('sav', R(26, 344, 42, 432)), coins, Lb('Metal:', R(66, 344, 82, 390)), tx('met', R(86, 344, 102, 432)), mbars,
    Lb('Built:', R(132, 348, 148, 386)), tx('built', R(132, 388, 148, 427)), Lb('In Service:', R(156, 348, 172, 421)), tx('serv', R(156, 424, 172, 463)),
    Lb('# To Build:', R(208, 348, 224, 423)), numIn, plus, minus,
    ok20('Build & Continue', R(252, 368, 272, 479), () => { buy(); refresh(); }),
    scrapB, maxOut, ok20('Cancel', R(284, 348, 304, 406), () => a.closeModal()), okB);
  a.modal('', box, { cls: 'mac12 dl20w', label: 'Build / Design Ships' });
  refresh();
  return true;
}
// ALRT 5010 (3.0.1: 240 x 200; "^0^1^2^3" at (8, 12, 116, 236), PICT 3020 at (117, 13), OK at (156, 156)): the program's alert of a line
function alert5010(text) {
  const a = A(), el = a.el, im = V3 ? { src: BW3020() } : a.IMG['dos:p3020'];
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); back.remove(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': text },
      dlog20(240, 200, txt20(text, [8, 12, 116, 236]), im ? el('img', { src: im.src, alt: '', style: at20([117, 13, 191, 87]) + ';image-rendering:pixelated' }) : null,
        el('button', { type: 'button', class: 'ok20 def20', style: at20([156, 156, 176, 214]) + ';min-width:0;padding:0', onclick: () => back.remove() }, raw('span', 'OK')))));
  document.body.append(back); back.querySelector('button').focus();
}
// DLOG 6120 "Give Stuff" (DoGiveThingsDlg @1437e0, InitGTPlayerList @143b00, SetCellsToPlayers @141776; 463 x 214, DITL 6120; Jake's capture
// 074): with three gifts given this turn, ALRT 5010 with STR# 1020.21 and no window. "Give Stuff To:" (0, 20) over the players' cells (20,
// 20, 202, 247: 5 x 4 cells of 45, the icon 2000 + face, + 500 a woman, and the name; the other players still in the game, in the players'
// order; the first picked); "Give How Much Money?" (20, 260) and its field (40, 263), "Give How Much Metal?" (80, 260) and its field
// (100, 263), each put back between 0 and the Ship Savings (the metal) as it is typed; Cancel (140, 384) above Give (168, 384, default).
// Give with both 0 or no cell gives nothing; else the gift is recorded and taken at once (rules: HO.give), sound 5000.
function give301() {
  const a = A(), el = a.el, g = G(), me = a.me(), ME = a.ME;
  if ((me.giftsThisTurn || 0) >= 3) { alert5010(STR301(1020)[20] || 'Sorry, you can only give three gifts per turn.'); return true; }
  const hat = (q) => 'dos:i' + ((q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const order = (H().rules(g).giveWindow && H().rules(g).giveWindow.order) ? H().rules(g).giveWindow.order(g) : g.players;
  const ps = order.filter(q => q.id !== ME && q.alive && !q.surrendered);
  let pick = ps.length ? 0 : null;
  const cl = cells20(5, 4, ps.map((q, i) => ({ icon: hat(q), name: q.name, id: i })), { sel: pick, pick: (c) => { pick = c.id; } });
  cl.el.setAttribute('style', cl.el.getAttribute('style') + ';' + at20([21, 21, 201, 246]));
  const maxM = Math.max(0, me.savings), maxT = Math.max(0, me.metal);
  const field = (r, max, label) => { const f = el('input', { type: 'text', inputmode: 'numeric', value: '0', 'aria-label': label, style: at20(r) });
    f.addEventListener('input', () => { let v = parseInt(f.value, 10); if (!(v >= 0)) v = 0; if (v > max) v = max; if (String(v) !== f.value && f.value !== '') f.value = String(v); }); return f; };
  const fm = field([40, 263, 56, 335], maxM, 'Give How Much Money?'), ft = field([100, 263, 116, 335], maxT, 'Give How Much Metal?');
  const go = () => {
    const m = Math.min(maxM, parseInt(fm.value, 10) || 0), t = Math.min(maxT, parseInt(ft.value, 10) || 0);
    a.closeModal();
    if (pick == null || (m <= 0 && t <= 0)) return;
    if (H().give(g, ME, ps[pick].id, m, t) === 'ok') { a.Sound.play(5000); a.save(); a.renderPanel(); }
  };
  a.modal('', dlog20(463, 214, txt20('Give Stuff To:', [0, 20, 18, 173]), el('div', { style: at20([20, 20, 202, 247]) + ';border:1px solid #000;box-sizing:border-box' }), cl.el,
    txt20('Give How Much Money?', [20, 260, 36, 423]), fm, txt20('Give How Much Metal?', [80, 260, 95, 422]), ft,
    ok20('Cancel', [140, 384, 160, 442], () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([168, 384, 188, 442]) + ';min-width:0;padding:0', onclick: go }, raw('span', 'Give'))),
    { cls: 'mac12 dl20w', label: 'Give Stuff' });
  setTimeout(() => { fm.focus(); fm.select(); }, 0);
  return true;
}

// 4.0.5's DLOG 6150 "Preferences" (482 x 297, DITL 6150, read from the resource fork; checked beside Jake's System 7 capture, docs/status-mac405.md). Wired to the remake's settings as
// the Windows 4.0.5's dialog 350 (js/skins/w95/screen.js prefsDialog, the same program): Show Event Messages, But Only The Most Important
// Ones, Review Event Battles, Give Helpful Game Play Hints, Battle Speed (its scroll bar, Fast to Slow), Fully Animated Battles, Polling
// Time (and its seconds), Temp. in Celsius, Show Fleets Paths (`fleetPaths301`, DrawFleetPaths), Automatically Sort Planet List
// (`rs.openPlayer`); kept as chosen with nothing to act on: Groups Shoot Together (HaveGroupShoot, to
// be read with the battle routines); Your Password (pass301). The remake's own options: "Remake options…" (the classic window).
// Preferences' "Your Password:": the player's own, kept with the game at OK (rs.login; dimmed in a game by rules that have none, and in an online game)
function pass301(r) {
  const a = A(), L = G().online ? null : a.loginRules(), p = a.me();
  const i = a.el('input', { type: 'text', spellcheck: 'false', 'aria-label': 'Your Password', autocomplete: 'off', maxlength: L ? (L.prefs ? L.prefs(G()) : L.password) : 8, value: (L && p.pw) || '', disabled: L ? false : 'disabled', style: at20(r) });
  i.keep = () => { if (L && (!L.keeps || L.keeps(G())) && i.value !== (p.pw || '')) { p.pw = i.value; a.save(); } }; return i;
}
function prefs405() {
  const a = A(), el = a.el, P = a.Prefs, O = (a.verOpts && a.verOpts()) || {};
  const R = (t, l, b, r) => [t, l, b, r];
  const ck = (label, r, on) => { const i = el('input', { type: 'checkbox' }); i.checked = !!on; const lb = el('label', { class: 'chk20', style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, i, raw('span', label)); return { lb, i }; };
  const sort = ck('Automatically Sort Planet List', R(44, 16, 60, 232), P.sortPlanets !== false), show = ck('Show Event Messages', R(64, 16, 80, 189), P.showMsgs !== false);
  const imp = ck('But Only The Most Important Ones', R(84, 28, 100, 271), !!P.important), rev = ck('Review Event Battles', R(104, 28, 120, 216), a.prefReview ? a.prefReview() : !!P.review);
  const hint = ck('Give Helpful Game Play Hints', R(124, 16, 140, 250), !!P.hints), paths = ck('Show Fleets Paths', R(44, 290, 60, 483), P.fleetPaths !== false), cel = ck('Temp. in Celsius (not °F)', R(64, 290, 80, 470), !!P.celsius);
  const full = ck('Fully Animated Battles', R(194, 16, 210, 192), P.fullAnim !== false), grp = ck('Groups Shoot Together', R(194, 200, 210, 392), P.groupsTogether !== false);
  const sync = () => { imp.i.disabled = rev.i.disabled = !show.i.checked; }; show.i.addEventListener('change', sync); sync();
  const pw = pass301(R(116, 298, 132, 437));
  // the two scroll bars (CNTL 4040, 4060): System 7.5's (sbar405)
  const bar = (r, C, key) => { const c0 = C || { min: 1, max: 10, def: 5 }; return sbar405(r, c0, P[key] != null ? P[key] : c0.def); };
  const bs = bar(R(174, 156, 190, 286), O.battleSpeed, 'battleSpeed'), po = bar(R(238, 158, 254, 288), O.poll, 'poll');
  const pv = raw('span', '', { class: 'dt20', style: at20(R(238, 334, 254, 354)) }); // (from the item's left, as Jake's System 7 capture of Preferences shows: "Slow 1   Seconds")
  po.onset = () => { pv.textContent = String(po.v); };
  const okFn = () => {
    pw.keep(); P.sortPlanets = sort.i.checked; P.showMsgs = show.i.checked; P.important = imp.i.checked; P.review = rev.i.checked; P.hints = hint.i.checked;
    P.fullAnim = full.i.checked; P.groupsTogether = grp.i.checked; P.fleetPaths = paths.i.checked;
    P.battleSpeed = O.battleSpeed && bs.v === O.battleSpeed.def ? null : bs.v; P.poll = O.poll && po.v === O.poll.def ? null : po.v;
    if (cel.i.checked !== !!P.celsius) { P.celsius = cel.i.checked; P.temp = null; }
    a.savePrefs(); a.closeModal(); a.renderPanel(); a.draw();
  };
  a.modal('', dlog20(482, 297, txt20('Preferences', R(0, 188, 15, 286)), txt20('After Every Turn Update:', R(24, 8, 40, 191)), txt20('On The Star Map:', R(24, 282, 40, 444)),
    sort.lb, show.lb, imp.lb, rev.lb, hint.lb, paths.lb, cel.lb, txt20('Your Password:', R(92, 282, 108, 418)), pw,
    txt20('When Reviewing Battles:', R(154, 8, 169, 180)), txt20('Battle Speed:', R(174, 16, 190, 111)), txt20('Fast', R(174, 116, 190, 150)), bs.cv, txt20('Slow', R(174, 292, 190, 335)), full.lb, grp.lb,
    txt20('When Checking To See If All Players Have Ended Their Turn:', R(218, 6, 234, 400)), txt20('Polling Time:', R(238, 22, 254, 112)), txt20('Fast', R(238, 118, 254, 151)), po.cv, txt20('Slow', R(238, 294, 254, 329)), pv, txt20('Seconds', R(238, 358, 254, 433)),
    (() => { const b = ok20('Remake options…', R(266, 8, 286, 150), () => { a.closeModal(); a.openPrefs(); }); b.classList.add('ios-bremake'); return b; })(), // (the class the test tools know the remake's options button by, as the w95 skin's)
    ok20('Cancel', R(266, 324, 286, 382), () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20(R(266, 400, 286, 458)) + ';min-width:0;padding:0', onclick: okFn }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Preferences' });
  bs.draw(); po.draw();
  return true;
}
// 4.0.5's DLOG 6160 "Statistics" (DoStatisticsDlg @52080; 359 x 236, DITL 6160; Jake's shot 019): "Cumulative Statistics:" (12, 12),
// six lines at (16, 44 + 24k) with their numbers (LongToNiceString) at (204, ...): the player's counters (js/rules-405.js p.st405).
function stats405() {
  const a = A(), el = a.el, st = a.me().st405; if (!st) return false;
  const L = [['Total Population Gained:', st.g], ['Total Population Killed:', st.k], ['Enemy Population Killed:', st.ek], ['Total # of Ships Built:', st.b], ['Total # of Ships Destroyed:', st.d], ['Total # of Enemy Ships Destroyed:', st.ed]];
  a.modal('', dlog20(359, 236, txt20('Cumulative Statistics:', [12, 12, 28, 216]),
    ...L.map(([t], k) => txt20(t, k === 5 ? [164, 16, 196, 182] : [44 + 24 * k, 16, 60 + 24 * k, 197])),
    ...L.map(([, v], k) => txt20(nice(v), [44 + 24 * k, 204, 60 + 24 * k, 334])),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([200, 288, 220, 346]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Statistics' });
  return true;
}
// 4.0.5's DLOG 4130 "Terraform Planet Dialog" (DoTerraformDlg @521ce; 396 x 204, DITL 4130; built from the code, then captured 6 Dec 2026): opened for
// the selected star by a click in the planet pane anywhere but its slider column (ClickInMapWindow @11000c) or a double-click on a colony's
// name in the budget pane (DoHBarClick @514e2). The DITL's text in Geneva 9 (TextFont 3, TextSize 9 before ShowCentered); its defaults stay
// when the code sets nothing: the star's name (4); with the player's record of it from 2000 on (+0): that year (5, else "Never Explored."),
// the gravity (100 x the record's over the home's, "%d.%2.2dG", STR# 6170.5; 7), the temperature (CreateTempString; 8), the metal
// (LongToNiceString; 9); the owner (+0x22): nobody: population "" (6), "No One" (6170.30; 10) and income "$0" (11); you: "you" (6170.19),
// the colony's people (6) and income ("$%.*s"; 11); another: the player's name, population and income left "unknown". The battle year
// (+0xe) from 2000 on (12, else "No battles."); your colony's ships built there this turn (13, else "n/a"). User item 14 is DRAWFRACTALPICT
// @52610: with the record from 2000 on, PICT 6000-6005 by the star's temperature over the home's in tenths (above 1500, 750, 0, -750, -1500,
// else 6005), or 6050 on a screen of fewer than 4 bits. OK or Cancel closes it; nothing is changed (its terraform setting is dead code).
function terraform405(sid) {
  const a = A(), el = a.el, g = G(), p = a.me(), s = sid != null ? g.stars[sid] : null; if (!s || !p) return false;
  const S7 = STR405(6170), yours = s.owner === a.ME, k = H().know(g, p, sid), rs = H().rules(g);
  const yr = yours ? g.year : k && k.explored ? g.year - (g.turn - Math.max(0, k.seen)) * (rs.yearsPerTurn || 10) : 0;
  const src = yours ? s : k, own = yours ? a.ME : k ? k.owner : -1;
  const v = { 5: 'Never Explored.', 6: 'unknown', 7: 'unknown', 8: 'unknown', 9: 'unknown', 10: 'unknown', 11: 'unknown', 12: 'No battles.', 13: 'n/a' };
  let pict = null;
  if (yr >= 2000) {
    const gr = Math.trunc(100 * src.g / Math.max(0.01, p.homeG)), d10 = Math.round(10 * (src.t - p.homeT));
    v[5] = String(yr); v[7] = cfmt(S7[4] || '%d.%2.2dG', Math.trunc(gr / 100), gr % 100); v[8] = temp405(d10); v[9] = H().niceNum(Math.round(src.metal));
    if (own < 0) { v[6] = ''; v[10] = S7[29] || 'No One'; v[11] = '$0'; }
    else if (own === a.ME) { v[10] = S7[18] || 'you'; v[6] = H().niceNum(H().popNum(g, s.pop)); v[11] = '$' + H().niceNum(Math.round(H().planetIncome(g, p, s))); }
    else v[10] = (g.players[own] || {}).name || '';
    pict = !COL301() ? 'p6050' : 'p' + (d10 > 1500 ? 6000 : d10 > 750 ? 6001 : d10 > 0 ? 6002 : d10 > -750 ? 6003 : d10 > -1500 ? 6004 : 6005);
  }
  const bs = a.lastBattles ? a.lastBattles(sid) : [], by = Math.max(bs.length ? bs[bs.length - 1].year : 0, (k && k.x301 && k.x301.by) || 0);
  if (by >= 2000) v[12] = String(by);
  if (yours) v[13] = String((p.spentThisTurn || []).filter(e => e.sid === sid).length);
  const R = (x, y, w, h) => [y, x, y + h, x + w], t9 = (t, r) => { const e = txt20(t, r); e.style.font = G9M; e.style.whiteSpace = 'nowrap'; return e; };
  const cv = el('canvas', { width: 190, height: 100, style: at20(R(6, 6, 190, 100)) + ';image-rendering:pixelated' });
  const img = pict && a.IMG['dos:' + pict]; if (img && img.width) { const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0); }
  const close = () => a.closeModal();
  a.modal('', dlog20(396, 204,
    el('button', { type: 'button', class: 'ok20 def20', style: at20(R(312, 160, 58, 20)) + ';min-width:0;padding:0', onclick: close }, raw('span', 'OK')),
    ok20('Cancel', R(232, 160, 58, 20), close),
    t9(s.name, R(308, 12, 78, 14)), t9(v[5], R(308, 32, 75, 14)), t9(v[6], R(308, 52, 75, 14)), t9(v[7], R(88, 112, 75, 14)), t9(v[8], R(88, 132, 75, 14)),
    t9(v[9], R(88, 152, 75, 14)), t9(v[10], R(88, 172, 75, 14)), t9(v[11], R(308, 128, 75, 14)), t9(v[12], R(308, 74, 75, 14)), t9(v[13], R(308, 98, 75, 14)), cv,
    t9('Planet Info For:', R(224, 12, 74, 14)), t9('Population:', R(224, 52, 75, 14)), t9('Temperature:', R(8, 132, 75, 14)), t9('Gravity:', R(8, 112, 75, 14)),
    t9('Metal:', R(8, 152, 75, 14)), t9('Owner:', R(8, 172, 75, 14)), t9('Info Date:', R(224, 32, 75, 14)), t9('Battle Date:', R(224, 74, 77, 14)),
    t9('Income:', R(224, 128, 75, 14)), (() => { const e = t9('Ships Built This Turn:', R(224, 94, 75, 30)); e.style.whiteSpace = 'normal'; return e; })()),
    { cls: 'mac12 dl20w terra405', label: 'Planet Info' }); // (captured in SheepShaver on Mac OS 9, 6 Dec 2026: the layout as built, within a pixel)
  return true;
}
// 4.0.5's Hall of Fame and Hall of Shame (doHallOfFameDlg @105020, InitHOFList @105166: DLOG 4080 / 4090, 344 x 247). "Hall Of Fame" /
// "Hall Of Shame" (16, 8), the heads Name, When, Difficulty (16 / 116 / 216, 32); the list (user item 3, 16..333 x 48..200, a List Manager
// list inset a pixel, its scroll bar on the right): three columns 100 wide, rows 15 high, each game's name, its date ("%d/%d/%d") and its
// difficulty ("%d"); the first game picked when it opens (Jake's System 7 capture 74). Details (Fame's at 20, Shame's at 104; dimmed with no
// games) or a double-click opens the game's summary (DLOG 4100 / 4110); OK closes. The games are the remake's Hall for this edition
// (hallTables); the remake's own window (every edition's games, everyone's online) is a button away: "All editions…" (a modern convenience).
// Checked beside Jake's System 7 captures 1 (empty) and 74 (one game), and its Details beside 75 (Summary of Game Victory).
function hall405(kind) {
  const a = A(), el = a.el, g = G(), Hh = H().rules(g).hall; if (!Hh || !a.hallTables) return false;
  const shame = kind === 'shame', L = a.hallTables(g)[shame ? 'shame' : 'fame'] || [];
  const date = (e) => Hh.date ? Hh.date(e.time, g) : '';
  let cur = 0, picked = L.length ? 0 : -1;
  const box = el('div', { class: 'lst301 hall405', role: 'listbox', 'aria-label': shame ? 'Hall Of Shame' : 'Hall Of Fame', style: at20([49, 17, 199, 317]) });
  const show = () => {
    box.textContent = '';
    L.forEach((e, i) => box.append(el('div', { class: 'li301' + (i === picked ? ' sel' : ''), role: 'option', 'aria-selected': i === picked ? 'true' : 'false', style: 'display:flex;height:15px;line-height:15px;padding:0',
      onclick: () => { cur = picked = i; show(); }, ondblclick: () => { cur = picked = i; details(); } },
      ...[e.name, date(e), String(e.difficulty)].map(t => raw('span', t, { style: 'flex:none;width:100px;padding-left:3px;box-sizing:border-box;overflow:hidden' })))));
  };
  const details = () => { if (L[cur]) summary405(L[cur], shame, () => hall405(kind)); };
  const det = ok20('Details', shame ? [212, 104, 232, 162] : [212, 20, 232, 78], details); if (!L.length) det.disabled = true;
  // (the remake's every-edition window, always offered (Jake, 21 Nov), opening on this game's edition each time)
  const more = ok20('', [212, 168, 232, 260], () => { a.closeModal(); a.UI.hallRules = null; a.classic('hall', a.openHall, kind); }); more.textContent = ''; more.append(el('span', null, french3() ? 'Éditions…' : 'All editions…'));
  show();
  a.modal('', dlog20(344, 247, el('button', { type: 'button', class: 'ok20 def20', style: at20([212, 268, 232, 326]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK')), /* (first: the window's focus, the default button) */ txt20(shame ? 'Hall Of Shame' : 'Hall Of Fame', [8, 16, 24, 128]), txt20('Name', [32, 16, 46, 66]), txt20('When', [32, 116, 47, 176]), txt20('Difficulty', [32, 216, 48, 316]),
    el('div', { style: at20([48, 16, 200, 333]) + ';border:1px solid #000;box-sizing:border-box;background:#fff' }), box, listBar20(box, [48, 317, 200, 333], 15),
    det, more),
    { cls: 'mac12 dl20w', label: shame ? 'Hall Of Shame' : 'Hall Of Fame' });
  return true;
}
// The game's summary (doDetailsDlg @1057e4: DLOG 4100 "Summary of Game Victory", 410 x 272, its picture PICT 3500 (3000 in black and
// white: DRAWBWCOLORGOODGUY); DLOG 4110 "Summary of Game Loss", 420 x 265, PICT 3510 / 3010, DRAWBWCOLORBADGUY): the labels right-aligned to
// 159, the values from 164: the name, the date ("%d/%d/%d"), the difficulty, the humans, the computers, the allies, the computers'
// intelligence, the game's year, the galaxy's size, density and style (164, 244, 324), the player's skill, the Armageddons; OK.
function summary405(e, shame, back) {
  const a = A(), el = a.el, g = G(), Hh = H().rules(g).hall, N = (Hh && Hh.names) || {}, nm = (k, i) => (N[k] && N[k][i] && say301(N[k][i])) || '';
  const R = (l, t, r, b) => [t, l, b, r]; // (the DITL's left, top, right, bottom)
  const lab = (t, r) => raw('span', t, { class: 'dt20', style: at20(r) + ';text-align:right' });
  const pic = a.IMG['dos:p' + (shame ? 3510 : 3500)];
  const items = [
    el('button', { type: 'button', class: 'ok20 def20', style: at20(R(308, 224, 366, 244)) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK')), // (first: the window's focus)
    txt20(shame ? 'Summary of Game Loss' : 'Summary of Game Victory', R(4, 4, 183, 21)),
    lab(shame ? 'Loser:' : 'Winner:', shame ? R(115, 24, 159, 39) : R(105, 24, 159, 39)), lab('Date:', R(121, 44, 159, 60)), lab('Difficulty:', shame ? R(90, 64, 159, 80) : R(89, 64, 159, 80)),
    lab('# Humans:', R(86, 84, 159, 100)), lab('# Computers:', R(66, 104, 159, 120)), lab('# Allies:', R(101, 124, 159, 140)), lab('Computer Intelligence:', R(4, 144, 159, 160)),
    lab('Game Date:', R(80, 164, 159, 180)), lab('Galaxy Style:', R(70, 184, 159, 200)), lab('Player Skill:', R(77, 204, 159, 220)), lab('Armageddons:', shame ? R(60, 224, 158, 240) : R(60, 224, 157, 240)),
    txt20(e.name || '', R(164, 24, shame ? 363 : 354, 41)), txt20(Hh && Hh.date ? Hh.date(e.time, g) : '', R(164, 44, 269, 60)), txt20(String(e.difficulty), R(164, 64, 239, 80)),
    txt20(String(e.humans), R(164, 84, 239, 100)), txt20(String(e.computers), R(164, 104, 239, 120)), txt20(String(e.allies), R(164, 124, 239, 140)),
    txt20(nm('iq', e.iq), R(164, 144, 239, 160)), txt20(String(e.year), R(164, 164, 239, 180)),
    txt20(nm('size', e.size), R(164, 184, 239, 200)), txt20(nm('density', e.density), R(244, 184, 319, 200)), txt20(nm('shape', e.shape), R(324, 184, 399, 200)),
    txt20(nm('skill', e.skill), R(164, 204, 239, 220)), txt20(String(e.armageddons), R(164, 224, 239, 240)),
    pic && pic.width ? el('img', { src: pic.src, alt: '', style: at20(shame ? R(300, 44, 374, 118) : R(308, 52, 382, 126)) + ';image-rendering:pixelated' }) : null];
  a.modal('', dlog20(shame ? 420 : 410, shame ? 265 : 272, ...items), { cls: 'mac12 dl20w', label: shame ? 'Summary of Game Loss' : 'Summary of Game Victory', onClose: back });
}
// 4.0.5's Master Point List (doMasterListDlg @10538e: DLOG 6180, 451 x 220). "Master Points:" (16, 8); the heads Name, Points, Rank (16 / 141 /
// 266, 32); the list (user item 3, 16..441 x 48..170, inset a pixel, its scroll bar on the right): three columns of 136, rows 15, each player's
// name, points (NumToString: plain digits) and rank (STR# 6280 by the points: rs.hall.rank); the first row picked. DRAWMASTERICON @10569e:
// at (408, 8) the picked player's 32 x 32 icon by the points, cicn 3030 under 5,000, 3031 from 5,000, 3032 from 50,000, 3033 from
// 500,000 (ICN# in black and white). OK closes. Not checked against a capture (none yet).
function master405() {
  const a = A(), el = a.el, g = G(), Hh = H().rules(g).hall; if (!Hh || !a.hallTables) return false;
  const L = (a.hallTables(g).master || {}).list || [];
  let cur = L.length ? 0 : -1;
  const icon = el('img', { alt: '', style: at20([8, 408, 40, 440]) + ';image-rendering:pixelated' });
  const box = el('div', { class: 'lst301 master405', role: 'listbox', 'aria-label': 'Master Points', style: at20([49, 17, 169, 425]) });
  const show = () => {
    box.textContent = '';
    L.forEach((e, i) => box.append(el('div', { class: 'li301' + (i === cur ? ' sel' : ''), role: 'option', 'aria-selected': i === cur ? 'true' : 'false', style: 'display:flex;height:15px;line-height:15px;padding:0', onclick: () => { cur = i; show(); } },
      ...[e.name, String(Math.trunc(e.points || 0)), Hh.rank ? Hh.rank(e.points || 0, g) : ''].map(t => raw('span', t, { style: 'flex:none;width:136px;padding-left:3px;box-sizing:border-box;overflow:hidden;white-space:nowrap' })))));
    const pts = cur >= 0 ? L[cur].points || 0 : null, id = pts == null ? null : pts >= 500000 ? 3033 : pts >= 50000 ? 3032 : pts >= 5000 ? 3031 : 3030, im = id && a.IMG['dos:i' + id];
    if (im && im.src) { icon.src = im.src; icon.style.visibility = ''; } else icon.style.visibility = 'hidden';
  };
  show();
  a.modal('', dlog20(451, 220, el('button', { type: 'button', class: 'ok20 def20', style: at20([184, 380, 204, 438]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK')),
    txt20('Master Points:', [8, 16, 24, 128]), txt20('Name', [32, 16, 48, 66]), txt20('Points', [32, 141, 48, 216]), txt20('Rank', [32, 266, 48, 341]), icon,
    el('div', { style: at20([48, 16, 170, 441]) + ';border:1px solid #000;box-sizing:border-box;background:#fff' }), box, listBar20(box, [48, 425, 170, 441], 15)),
    { cls: 'mac12 dl20w', label: 'Master Points' });
  return true;
}
// 4.0.5's Surrender (DoSurrenderToDlg @103eb8: DLOG 6130, 357 x 211). "Surrender To:" (0, 20) over the players' cells (20, 20, 202, 247: the
// Give window's, 5 across, the icon and the name), the last cell "No One" (STR# 6170.30) with ICON 1402; the player's choice (+0x5a) picked
// when it opens. Cancel (140, 274) leaves it as it was; OK (180, 274, default): nothing picked ends a surrender; "No One" asks ALRT 3380 "Do
// you really, really, REALLY want to surrender?", a player ALRT 3390 "... to ^0?" (Really / Cancel, PICT 3020), Really making it so
// (rules: HO.surrender, -1 for no one). Not checked against a capture (none yet).
function really405(text, go, no) { // (no: what Cancel does besides closing, 3.0.1's surrender)
  const a = A(), el = a.el, im = V3 ? { src: BW3020() } : a.IMG['dos:p3020'], close = () => back.remove(), cancel = () => { close(); if (no) no(); };
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); cancel(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': text },
      dlog20(277, 162, el('button', { type: 'button', class: 'ok20 def20', style: at20([120, 210, 140, 268]) + ';min-width:0;padding:0', onclick: () => { close(); go(); } }, raw('span', 'Really')),
        ok20('Cancel', [120, 120, 140, 178], cancel), txt20(text, [10, 20, 49, 232]),
        im ? el('img', { src: im.src, alt: '', style: at20([70, 20, 144, 94]) + ';image-rendering:pixelated' }) : null)));
  document.body.append(back); back.querySelector('button').focus();
}
function surrender405() {
  const a = A(), el = a.el, g = G(), me = a.me(), ME = a.ME;
  const hat = (q) => 'dos:i' + ((q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const order = (H().rules(g).giveWindow && H().rules(g).giveWindow.order) ? H().rules(g).giveWindow.order(g) : g.players; // (SetCellsToPlayers @10188c: by the players' numbers)
  const ps = order.filter(q => q.id !== ME && q.alive && !q.surrendered);
  const cells = ps.map((q, i) => ({ icon: hat(q), name: q.name, id: i })).concat([{ icon: 'dos:i1402', name: STR405(6170)[29] || 'No One', id: ps.length }]);
  const cur = me.surrenderTo, at0 = cur == null ? null : cur === -1 ? ps.length : ps.findIndex(q => q.id === cur);
  let pick = at0 != null && at0 >= 0 ? at0 : null;
  const cl = cells20(5, 4, cells, { sel: pick, pick: (c) => { pick = c.id; } });
  cl.el.setAttribute('style', cl.el.getAttribute('style') + ';' + at20([21, 21, 201, 246]));
  const set = (to) => { H().surrender(g, ME, to); a.save(); a.renderPanel(); };
  const ok = () => {
    a.closeModal();
    if (pick == null) { if (cur != null) set(null); return; }
    if (pick === ps.length) really405('Do you really, really, REALLY want to surrender?', () => set(-1));
    else really405(LOC() ? A().tl('Do you really, really, REALLY want to surrender to %s?', ps[pick].name) : fill('Do you really, really, REALLY want to surrender to %s?', ps[pick].name), () => set(ps[pick].id));
  };
  a.modal('', dlog20(357, 211, el('button', { type: 'button', class: 'ok20 def20', style: at20([180, 274, 200, 332]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')),
    txt20('Surrender To:', [0, 20, 18, 173]), el('div', { style: at20([20, 20, 202, 247]) + ';border:1px solid #000;box-sizing:border-box' }), cl.el,
    ok20('Cancel', [140, 274, 160, 332], () => a.closeModal())),
    { cls: 'mac12 dl20w', label: 'Surrender To' });
  return true;
}
// 4.0.5's Dip Into Savings (DipIntoSavings @83c66: DLOG 4070, 226 x 178). "You currently have $^0 in ship money. You can take out up to $^1.
// How much would you like?" (13, 13, 222, 77), ^0 the Ship Savings, ^1 the most there is (the savings less what may be borrowed), both
// NumToString's plain digits; the amount (13, 91, 112, 107) starting at the savings (0 if below), put back between 0 and the most as it is
// typed; Cancel (78, 134), OK (156, 134, default). The program moves it at once; the remake at the turn's end (rules: dipAmount), so a second
// dip in the same turn counts the first.
function dip405() {
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g); if (!rs.dipAmount || !rs.dipLimit) return false;
  const pend = Math.max(0, Math.trunc(p.dipAmt || 0)), sav = Math.trunc(p.savings) - pend, max = Math.max(0, rs.dipLimit(g, p) - pend);
  const f = el('input', { type: 'text', inputmode: 'numeric', value: String(Math.max(0, sav)), 'aria-label': 'How much would you like?', style: at20([91, 13, 107, 112]) });
  let v = Math.max(0, sav);
  f.addEventListener('input', () => { const n = parseInt(f.value, 10); v = !(n >= 0) ? 0 : Math.min(n, max); if (f.value !== '' && String(v) !== f.value) f.value = String(v); });
  const ok = () => { a.closeModal(); if (v > 0) { rs.dipAmount(g, p, pend + v); a.save(); a.renderPanel(); } };
  a.modal('', dlog20(226, 178, el('button', { type: 'button', class: 'ok20 def20', style: at20([134, 156, 154, 214]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')),
    txt20(fill('You currently have $%s in ship money. You can take out up to $%s. How much would you like?', String(sav), String(max)), [13, 13, 77, 222]), f, // (16-pixel lines: Chicago 12's ascent, descent and leading, four in the item's 64)
    ok20('Cancel', [134, 78, 154, 136], () => a.closeModal())),
    { cls: 'mac12 dl20w', label: 'Dip Into Savings' });
  const q = document.querySelector('.dl20 .dt20'); if (q) q.style.lineHeight = '16px';
  setTimeout(() => { f.focus(); f.select(); allSel405(f); }, 0);
  return true;
}
// a field whose whole text is selected shows black to its right edge, as TextEdit's in the program's dialog (panel.css .all405), until a key or a click
function allSel405(f) { if (!f.value) { f.classList.remove('all405'); return; } f.classList.add('all405'); const off = () => f.classList.remove('all405'); f.addEventListener('keydown', off, { once: true }); f.addEventListener('pointerdown', off, { once: true }); f.addEventListener('blur', off, { once: true }); }
// a dialog's scroll bar as 4.0.5 sets them (Preferences' CNTL 4040 and 4060, Auto Play's 4020): System 7.5's in colour (drawBar75), a click on an
// arrow a step, on the grey to that place, the keyboard's arrows; r [top, left, bottom, right], c { min, max }, v0 the value; o.onset after each change
function sbar405(r, c0, v0) {
  const W = r[3] - r[1], cv = A().el('canvas', { width: 2 * W, height: 32, role: 'slider', tabindex: 0, 'aria-valuemin': c0.min, 'aria-valuemax': c0.max, style: at20(r) + ';image-rendering:pixelated;touch-action:none' });
  const o = { v: v0, c: c0, cv };
  o.draw = () => { const x = cv.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); const m = { on: true, value: o.v - c0.min, max: c0.max - c0.min }; if (COLOUR3 || C20S7()) drawBar75(x, 0, 0, false, W, m, ...(V3 ? [] : [r[1] + 2, r[0]])); else drawBar(x, 0, 0, false, W, 16, m); cv.setAttribute('aria-valuenow', o.v); if (o.onset) o.onset(); };
  const set = (v) => { o.v = Math.max(c0.min, Math.min(c0.max, Math.round(v))); o.draw(); };
  cv.addEventListener('pointerdown', (e) => { const b = cv.getBoundingClientRect(), h = (e.clientX - b.left) * W / b.width; if (h < 16) set(o.v - 1); else if (h >= W - 16) set(o.v + 1); else set(c0.min + (h - 24) / (W - 48) * (c0.max - c0.min)); });
  cv.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') set(o.v - 1); if (e.key === 'ArrowRight') set(o.v + 1); });
  return o;
}
// 4.0.5's Auto Play (doAutoPlayDialog @10417e: DLOG 4020, 409 x 231). "Auto Play Options:" (12, 8); four radio buttons, the player's mode
// (2 "Have computer play for me.", 1 "Just mark me done every turn.", 3 "Mark me done until something interesting happens.", else "I'll play
// my own turns, thank you."); Config… (292, 34) opens DLOG 4021; "Under auto play, event messages disappear after:" (12, 152), the seconds
// (12, 172) and their scroll bar (CNTL 4020, 103..233 x 172, 0 to 15), "Seconds"; OK (332, 192). The remake plays the turns in the page
// (runAutoPlay), "something interesting" being a battle or a message; "I'll play my own turns" stops it.
function autoPlay405(mode0) {
  const a = A(), el = a.el, P = a.Prefs, secs0 = P.autoSecs != null ? P.autoSecs : 2;
  const opts = [['Have computer play for me.', [35, 12, 53, 236]], ['Just mark me done every turn.', [61, 12, 79, 275]], ['Mark me done until something interesting happens.', [88, 12, 106, 377]], ['I’ll play my own turns, thank you.', [116, 12, 134, 300]]];
  let mode = mode0 != null ? mode0 : { computer: 0, done: 1, until: 2 }[a.autoNow()] ?? 3; // (JoinCurrentGame @143b32, every game opened: the player's bit in the file, +0x60, turns "Have computer play for me" on; the other two are not in the file)
  const radios = opts.map(([w, r], i) => { const b = el('input', { type: 'radio', name: 'ap405', checked: i === mode ? 'checked' : false, onchange: () => { mode = i; dimCfg(); } });
    return el('label', { style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, b, raw('span', w)); });
  const num = raw('span', String(secs0), { class: 'dt20', style: at20([172, 12, 188, 33]) });
  const sb = sbar405([172, 103, 188, 233], { min: 0, max: 15 }, secs0), sl = { get value() { return sb.v; } }; // (CNTL 4020: the System 7.5 scroll bar, Jake's System 7 capture 10)
  sb.cv.setAttribute('aria-label', 'Seconds'); sb.onset = () => { num.textContent = String(sb.v); };
  const ok = () => {
    P.autoSecs = +sl.value; a.savePrefs(); a.closeModal(); if (mode === 3) a.setAutoState(1);
    if (mode < 3) a.runAutoPlay({ turns: Infinity, computer: mode === 0, won: mode === 2, lost: mode === 2, news: mode === 2, every: P.autoSecs });
  };
  const cfg = H().rules(G()).autoPlaySettings ? ok20('Config…', [34, 292, 54, 357], () => { P.autoSecs = +sl.value; a.savePrefs(); const w = cfg.closest('.win'), r = w.getBoundingClientRect(); w.remove(); a.closeModal(); config405(() => autoPlay405(mode)); under20(w, r); }) : null;
  // (Config…, item 9, is hilited 0 only while item 3, "Have computer play for me.", is chosen, else 255: dimmed; Jake's capture 10)
  function dimCfg() { if (cfg) cfg.disabled = mode !== 0; }
  dimCfg();
  a.modal('', dlog20(409, 231, el('button', { type: 'button', class: 'ok20 def20', style: at20([192, 332, 212, 390]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')),
    txt20('Auto Play Options:', [8, 12, 24, 140]), ...radios, cfg, txt20('Under auto play, event messages disappear after:', [152, 12, 168, 358]), num, sb.cv, txt20('Seconds', [172, 38, 188, 94])),
    { cls: 'mac12 dl20w', label: 'Auto Play Options' });
  sb.draw();
  return true;
}
// DoConfigAutoPlayDialog @10440e: DLOG 4021, 345 x 162. "Configure Computer's Auto Play Style:" (10, 10); Friendly (10, 40) to Aggressive (250, 40)
// on CNTL 4021 (100..230, 0 to 10); No Defense (10, 70) to Dig In (250, 70) on CNTL 4022 (0 to 100, the share of colonies defended);
// Cancel (190, 114), OK (260, 114). (rules: autoPlaySettings)
function config405(back) {
  const a = A(), el = a.el, g = G(), rs = H().rules(g), cur = rs.autoPlaySettings(g, a.me()) || { aggr: 0, colDef: 50 };
  // (two scroll bars, CNTL 4021 and 4022, as the Auto Play window's: captured in SheepShaver on Mac OS 9, 6 Dec 2026, both 130 wide, the thumb where the value puts it)
  const b1 = sbar405([40, 100, 56, 230], { min: 0, max: 10 }, cur.aggr), b2 = sbar405([70, 100, 86, 230], { min: 0, max: 100 }, cur.colDef);
  b1.cv.setAttribute('aria-label', 'Friendly to Aggressive'); b2.cv.setAttribute('aria-label', 'No Defense to Dig In');
  const s1 = { get value() { return b1.v; } }, s2 = { get value() { return b2.v; } };
  const done = (save) => { if (save) { rs.autoPlaySettings(g, a.me(), { aggr: +s1.value, colDef: +s2.value }); a.save(); } a.closeModal(); if (back) back(); };
  a.modal('', dlog20(345, 162, el('button', { type: 'button', class: 'ok20 def20', style: at20([114, 260, 134, 318]) + ';min-width:0;padding:0', onclick: () => done(true) }, raw('span', 'OK')),
    txt20('Configure Computer’s Auto Play Style:', [10, 10, 27, 269]), txt20('Friendly', [40, 10, 58, 73]), b1.cv, txt20('Aggressive', [40, 250, 56, 333]),
    txt20('No Defense', [70, 10, 86, 85]), b2.cv, txt20('Dig In', [70, 250, 86, 325]), ok20('Cancel', [114, 190, 134, 248], () => done(false))),
    { cls: 'mac12 dl20w', label: 'Configure Computer’s Auto Play Style' });
  b1.draw(); b2.draw();
}
// ---------- Mac 3.0.1's own windows from the menus (the display audit's gaps, 2 Dec 2026) ----------
// Each from its DLOG / DITL in 3.0.1's resource fork (rectangles [top, left, bottom, right]) and its 3.0.1 routine (decompiled/mac-3.0.1 in the
// sources repo, the assembly where Ghidra lost a jump table). Jake's captures 197-209 (System 7.5.5, colour, 23 Nov) show Preferences (197), the
// two Halls (198, 199), Graph History (201), Dip Into Savings (202) and Surrender To (208); Auto Play, its Config… and a Hall's Details are in
// no capture: those open with the i.
//
// doPreferencesDialog @1443f6 (DLOG 6150, 466 x 292; capture 197): Show Fleets Paths (4, 'Stup' +0x5c), Automatically Sort Planet List (5,
// +0x5e), Show Event Messages (6, +0x44), Review Event Battles (7, +0x46), Fully Animated Battles (10, +0x48), Groups Shoot Together (11, +0x4a),
// all on by default; Your Password (8: the player's, 8 letters at most, a beep past them: pass301); Battle Speed (CNTL
// 4040: 4 to 60, +0x52, 10: the ticks a drawn shot, rs.options.battleSpeed); Polling Time (CNTL 4060: 1 to 30 seconds, +0x40 / 60, 8; its
// seconds in item 13 as the bar moves, PreferencesSBResponse @144720). OK keeps them, Cancel leaves them. 4.0.5's window has more (But Only
// The Most Important Ones, Hints, Celsius) and other places. The remake's own options: "Remake options…" (not the program's).
function prefs301() {
  const a = A(), el = a.el, P = a.Prefs, O = (a.verOpts && a.verOpts()) || {};
  const ck = (label, r, on) => { const i = el('input', { type: 'checkbox' }); i.checked = !!on; const lb = el('label', { class: 'chk20', style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, i, raw('span', label)); return { lb, i }; };
  const paths = ck('Show Fleets Paths', [52, 264, 68, 457], P.fleetPaths !== false), sort = ck('Automatically Sort Planet List', [52, 16, 68, 232], P.sortPlanets !== false);
  const show = ck('Show Event Messages', [72, 16, 88, 189], P.showMsgs !== false), rev = ck('Review Event Battles', [92, 16, 108, 204], a.prefReview ? a.prefReview() : P.review !== false);
  const full = ck('Fully Animated Battles', [172, 16, 188, 192], P.fullAnim !== false), grp = ck('Groups Shoot Together', [172, 200, 188, 392], P.groupsTogether !== false);
  const pw = pass301([116, 272, 132, 411]);
  const BS = O.battleSpeed || { min: 4, max: 60, def: 10 }, PO = O.poll || { min: 1, max: 30, def: 8 };
  const val = (C, k) => { const v = P[k]; return v != null && v >= C.min && v <= C.max ? v : C.def; };
  const bs = sbar405([152, 156, 168, 286], { min: 4, max: 60 }, val(BS, 'battleSpeed')), po = sbar405([228, 160, 244, 290], { min: 1, max: 30 }, val(PO, 'poll'));
  bs.cv.setAttribute('aria-label', 'Battle Speed'); po.cv.setAttribute('aria-label', 'Polling Time');
  const pv = raw('span', '', { class: 'dt20', style: at20([228, 336, 244, 356]) });
  po.onset = () => { pv.textContent = String(po.v); };
  const okFn = () => {
    pw.keep(); P.fleetPaths = paths.i.checked; P.sortPlanets = sort.i.checked; P.showMsgs = show.i.checked; P.review = rev.i.checked; P.fullAnim = full.i.checked; P.groupsTogether = grp.i.checked;
    P.battleSpeed = bs.v === BS.def ? null : bs.v; P.poll = po.v === PO.def ? null : po.v;
    a.savePrefs(); a.closeModal(); a.renderPanel(); a.draw();
  };
  a.modal('', dlog20(466, 292, el('button', { type: 'button', class: 'ok20 def20', style: at20([256, 390, 276, 448]) + ';min-width:0;padding:0', onclick: okFn }, raw('span', 'OK')),
    ok20('Cancel', [256, 300, 276, 358], () => a.closeModal()),
    paths.lb, sort.lb, show.lb, rev.lb, pw, bs.cv, full.lb, grp.lb, po.cv, pv,
    txt20('Preferences', [4, 188, 19, 286]), txt20('Your Password:', [92, 256, 108, 392]), txt20('Battle Speed:', [152, 16, 168, 111]), txt20('Fast', [152, 116, 168, 150]), txt20('Slow', [152, 292, 168, 335]),
    txt20('Polling Time:', [228, 24, 244, 114]), txt20('Fast', [228, 120, 244, 153]), txt20('Slow', [228, 296, 244, 331]), txt20('Seconds', [228, 360, 244, 435]),
    txt20('After Every Turn Update:', [32, 8, 48, 191]), txt20('On The Star Map:', [32, 256, 48, 418]), txt20('When Reviewing Battles:', [132, 8, 147, 180]),
    txt20('When Checking To See If All Players Have Ended Their Turn:', [208, 8, 224, 402]),
    (() => { const b = ok20('Remake options…', [256, 8, 276, 150], () => { a.closeModal(); a.openPrefs(); }); b.classList.add('ios-bremake'); return b; })()), // (the remake's, not the program's: the class the test tools know)
    { cls: 'mac12 dl20w', label: 'Preferences' });
  bs.draw(); po.draw();
  return true;
}
// doAutoPlayDialog @143f70 (DLOG 4020 "Auto Play Dialog", 347 x 244; captured 6 Dec 2026 on Mac OS 9, black and white: as built). "Auto Play:" (13, 13); three radio buttons, the player's
// state (+0x2b8: 3 "Have computer play for me.", 2 "Just mark me done every turn.", else "I'll play my own turns, thank you."; 4.0.5 adds "Mark me
// done until something interesting happens."); Config… (38, 259), hilited only while the first is chosen (the assembly at @144086); "Under auto
// play, event messages disappear after:" (121, 13), the seconds (164, 13) on CNTL 4020 (164, 104 .. 234: 0 to 15, 'Stup' +0x42 / 60, 2;
// AutoplaySBResponse @14419a), "Seconds"; OK (204, 263). The item cases are the jump table at @1440c4 (3-5 a radio button, 8 Config…).
function autoPlay301(mode0) {
  const a = A(), el = a.el, P = a.Prefs, secs0 = P.autoSecs != null ? P.autoSecs : 2;
  const opts = [['Have computer play for me.', [39, 12, 57, 236]], ['Just mark me done every turn.', [65, 12, 82, 275]], ['I’ll play my own turns, thank you.', [90, 12, 109, 300]]];
  let mode = mode0 != null ? mode0 : 3 - a.autoState();
  const radios = opts.map(([w, r], i) => el('label', { style: at20(r) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' },
    el('input', { type: 'radio', name: 'ap301', checked: i === mode ? 'checked' : false, onchange: () => { mode = i; dimCfg(); } }), raw('span', w)));
  const num = raw('span', String(secs0), { class: 'dt20', style: at20([164, 13, 180, 34]) });
  const sb = sbar405([164, 104, 180, 234], { min: 0, max: 15 }, secs0);
  sb.cv.setAttribute('aria-label', 'Seconds'); sb.onset = () => { num.textContent = String(sb.v); };
  const ok = () => { P.autoSecs = sb.v; a.savePrefs(); a.closeModal(); if (mode === 2) a.setAutoState(1); else a.runAutoPlay({ turns: Infinity, computer: mode === 0, every: P.autoSecs }); };
  const cfg = H().rules(G()).autoPlaySettings ? ok20('Config…', [38, 259, 58, 324], () => { P.autoSecs = sb.v; a.savePrefs(); const w = cfg.closest('.win'), r = w.getBoundingClientRect(); w.remove(); a.closeModal(); config301(() => autoPlay301(mode)); under20(w, r, true); }) : null;
  function dimCfg() { if (cfg) cfg.disabled = mode !== 0; }
  dimCfg();
  a.modal('', dlog20(347, 244, el('button', { type: 'button', class: 'ok20 def20', style: at20([204, 263, 224, 321]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')),
    ...radios, sb.cv, num, cfg, Object.assign(txt20('Under auto play, event messages disappear after:', [121, 13, 153, 245]), { style: at20([121, 13, 153, 245]) + ';line-height:16px' }),
    txt20('Seconds', [164, 39, 180, 95]), txt20('Auto Play:', [13, 13, 29, 88])),
    { cls: 'mac12 dl20w', label: 'Auto Play' });
  sb.draw();
  return true;
}
// DoConfigAutoPlayDialog @144226 (DLOG 4021, 345 x 162; captured 6 Dec 2026 on Mac OS 9: as built): "Configure Computer’s Auto Play Style:" (10, 10); Friendly to
// Aggressive on CNTL 4021 (40, 100 .. 230: 0 to 10, player +0x4de), No Defense to Dig In on CNTL 4022 (70, 100 .. 230: 0 to 100, +0x4ca, the
// share of colonies defended); Cancel (114, 190), OK (114, 260) writes both (rules: autoPlaySettings). 4.0.5's has the same items elsewhere.
// The original opens DLOG 4021 over DLOG 4020, which stays on screen until Config's OK or Cancel (captured 6 Dec 2026 on Mac OS 9, both
// editions). The remake has one modal at a time, so the Auto Play box is kept, inert, behind the new one, where it was. 3.0.1's two share a
// top, each centred across (sameTop); 4.0.5's are placed by place405 (alertPositionMainScreen), which puts Config 14 lower, as the capture shows.
function under20(w, r, sameTop) {
  const top = document.querySelector('.scrim .win.dl20w'); if (!top || !w) return;
  w.inert = true; w.setAttribute('aria-hidden', 'true'); Object.assign(w.style, { position: 'fixed', left: '0px', top: '0px', margin: '0' });
  top.parentNode.insertBefore(w, top);
  const q = w.getBoundingClientRect(), k = q.width / w.offsetWidth || 1; // (the page's scale, --mac)
  w.style.left = (r.left - q.left) / k + 'px'; w.style.top = (r.top - q.top) / k + 'px';
  if (sameTop) { const t = top.getBoundingClientRect(); top.style.position = 'relative'; top.style.top = (r.top - t.top) / k + 'px'; }
}
function config301(back) {
  const a = A(), el = a.el, g = G(), rs = H().rules(g), cur = rs.autoPlaySettings(g, a.me()) || { aggr: 5, colDef: 50 };
  const s1 = sbar405([40, 100, 56, 230], { min: 0, max: 10 }, cur.aggr), s2 = sbar405([70, 100, 86, 230], { min: 0, max: 100 }, cur.colDef);
  s1.cv.setAttribute('aria-label', 'Friendly to Aggressive'); s2.cv.setAttribute('aria-label', 'No Defense to Dig In');
  const done = (save) => { if (save) { rs.autoPlaySettings(g, a.me(), { aggr: s1.v, colDef: s2.v }); a.save(); } a.closeModal(); if (back) back(); };
  a.modal('', dlog20(345, 162, el('button', { type: 'button', class: 'ok20 def20', style: at20([114, 260, 134, 318]) + ';min-width:0;padding:0', onclick: () => done(true) }, raw('span', 'OK')),
    ok20('Cancel', [114, 190, 134, 248], () => done(false)), s1.cv, s2.cv,
    txt20('Configure Computer’s Auto Play Style:', [10, 10, 27, 269]), txt20('Friendly', [40, 10, 58, 73]), txt20('Aggressive', [40, 250, 56, 333]), txt20('Dig In', [70, 250, 86, 325]), txt20('No Defense', [70, 10, 86, 85])),
    { cls: 'mac12 dl20w', label: 'Configure Computer’s Auto Play Style' });
  s1.draw(); s2.draw();
  return true;
}
// DoSurrenderToDlg @143c14 (DLOG 6130, 357 x 211, 4.0.5's same resource; capture 208). "Surrender To:" (0, 20) over the Give window's list
// (InitGTPlayerList, SetCellsToPlayers: the other players still in the game, by the players' numbers (+0x2f4), five across), then a cell of its own: ICON
// 1009 and "No One" (STR# 4000.38), whose number is the count of players (the three constants 4.0.5's routine lacks). The player's choice (+0x5a)
// is selected as it opens, at the cell of that number (No One's: the count less one): the original's own indexing, which misses when you come
// before the one chosen. OK (180, 274): nothing selected, no surrender; No One, ALRT 3380 "Do you really, really, REALLY want to surrender?",
// a player, ALRT 3390 "... to ^0?": Really makes it so, Cancel there takes the surrender back (+0x5a = -1). Cancel (140, 274) leaves it as it was.
function surrender301() {
  const a = A(), el = a.el, g = G(), me = a.me(), ME = a.ME;
  const hat = (q) => 'dos:i' + ((q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const order = (H().rules(g).giveWindow && H().rules(g).giveWindow.order) ? H().rules(g).giveWindow.order(g) : g.players;
  const ps = order.filter(q => q.id !== ME && q.alive && !q.surrendered);
  const cells = ps.map((q, i) => ({ icon: hat(q), name: q.name, id: i })).concat([{ icon: 'dos:i1009', name: STR301(4000)[37] || 'No One', id: ps.length }]);
  const cur = me.surrenderTo, own0 = g.players.filter(q => !q.human).concat(g.players.filter(q => q.human)), at0 = cur == null ? null : cur === -1 ? g.players.length - 1 : own0.findIndex(q => q.id === cur); // (+0x5a: the player's place in the program's own order, computers first)
  let pick = at0 != null && at0 < cells.length ? at0 : null;
  const cl = cells20(5, 4, cells, { sel: pick, pick: (c) => { pick = c.id; } });
  cl.el.setAttribute('style', cl.el.getAttribute('style') + ';' + at20([21, 21, 201, 246]));
  const set = (to) => { H().surrender(g, ME, to); a.save(); a.renderPanel(); };
  // (the question comes over Surrender To, which stays behind it; Really and Cancel close both: 301c-alert3380, 3390)
  const ok = () => {
    if (pick == null) { a.closeModal(); if (cur != null) set(null); return; }
    const back = () => { a.closeModal(); if (me.surrenderTo != null) set(null); }, to = pick === ps.length ? -1 : ps[pick].id;
    if (pick === ps.length) really405('Do you really, really, REALLY want to surrender?', () => { a.closeModal(); set(to); }, back);
    else really405(LOC() ? A().tl('Do you really, really, REALLY want to surrender to %s?', ps[pick].name) : fill('Do you really, really, REALLY want to surrender to %s?', ps[pick].name), () => { a.closeModal(); set(to); }, back);
  };
  a.modal('', dlog20(357, 211, el('button', { type: 'button', class: 'ok20 def20', style: at20([180, 274, 200, 332]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK')),
    ok20('Cancel', [140, 274, 160, 332], () => a.closeModal()),
    el('div', { style: at20([20, 20, 202, 247]) + ';border:1px solid #000;box-sizing:border-box' }), cl.el, txt20('Surrender To:', [0, 20, 18, 173])),
    { cls: 'mac12 dl20w', label: 'Surrender To' });
  return true;
}
// doHallOfFameDlg @144af4, InitHOFList @144c8e (DLOG 4080 / 4090, 344 x 247; captures 198, 199, both empty). "Hall Of Fame" / "Hall Of Shame"
// (8, 16), the heads Name, When, Difficulty (32: 16 / 116 / 216); the list (user item 3, 48, 16 .. 200, 333, DRAWLISTBORDER; inset a pixel,
// its scroll bar on the right): three columns 100 wide, rows 15 high, from 'HaLL' 1000 / 1001 (58 bytes a game): the name, the date
// ("%d/%d/%d") and the difficulty ("%d"). Nothing is selected as it opens; Details (100, Shame's 104) and Play Again (176) work on the row last
// clicked (the first until then) and are dimmed with no games; a double-click opens Details (doDetailsDlg). Play Again closes the window and
// starts the game again from that entry's setup (NewGame with the entry; rules: hall.again). OK closes. The remake's every-edition window is a
// button away ("All editions…", the remake's: Jake, 21 Nov).
function hall301(kind) {
  const a = A(), el = a.el, g = G(), Hh = H().rules(g).hall; if (!Hh || !a.hallTables) return false;
  const shame = kind === 'shame', L = a.hallTables(g)[shame ? 'shame' : 'fame'] || [];
  const date = (e) => Hh.date ? Hh.date(e.time, g) : '';
  let cur = 0, picked = -1;
  const box = el('div', { class: 'lst301 hall405', role: 'listbox', 'aria-label': shame ? 'Hall Of Shame' : 'Hall Of Fame', style: at20([49, 17, 199, 317]) });
  const show = () => {
    box.textContent = '';
    L.forEach((e, i) => box.append(el('div', { class: 'li301' + (i === picked ? ' sel' : ''), role: 'option', 'aria-selected': i === picked ? 'true' : 'false', style: 'display:flex;height:15px;line-height:15px;padding:0',
      onclick: () => { cur = picked = i; show(); }, ondblclick: () => { cur = picked = i; details(); } },
      ...[e.name, date(e), String(e.difficulty)].map(t => raw('span', t, { style: 'flex:none;width:100px;padding-left:3px;box-sizing:border-box;overflow:hidden;white-space:nowrap' })))));
  };
  const details = () => { if (L[cur]) details301(L[cur], shame, () => hall301(kind)); };
  const det = ok20('Details', shame ? [212, 104, 232, 162] : [212, 100, 232, 158], details);
  const again = ok20('Play Again', [212, 176, 232, 250], () => { const e = L[cur], o = e && Hh.again && Hh.again(e); if (o) { a.closeModal(); a.playAgain(o); } });
  if (!L.length) det.disabled = again.disabled = true;
  const more = ok20('', [212, 4, 232, shame ? 98 : 94], () => { a.closeModal(); a.UI.hallRules = null; a.classic('hall', a.openHall, kind); }); more.textContent = ''; more.append(el('span', null, french3() ? 'Éditions…' : 'All editions…')); // (3.0.1F's three buttons leave no room for « Toutes les éditions… »)
  show();
  a.modal('', dlog20(344, 247, el('button', { type: 'button', class: 'ok20 def20', style: at20([212, 268, 232, 326]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK')),
    el('div', { style: at20([48, 16, 200, 333]) + ';border:1px solid #000;box-sizing:border-box;background:#fff' }), box, listBar20(box, [48, 317, 200, 333], 15),
    again, det, txt20(shame ? 'Hall Of Shame' : 'Hall Of Fame', [8, 16, 24, 128]), txt20('Name', [32, 16, 46, 66]), txt20('When', [32, 116, 47, 176]), txt20('Difficulty', [32, 216, 48, 316]), more),
    { cls: 'mac12 dl20w tx301', label: shame ? 'Hall Of Shame' : 'Hall Of Fame' });
  snapTitles301([...document.querySelectorAll('.win.tx301')].pop() || document.body);
  return true;
}
// doDetailsDlg @144f4e (DLOG 4100 "Details (Fame)" 410 x 272, 4110 "Details (Shame)" 420 x 265; Shame's seen in colour in SheepShaver, 6 Dec: 301c-hall-details). The labels (Winner: / Loser:,
// Date:, Difficulty:, # Humans:, # Computers:, # Allies:, Computer Intelligence:, Game Date:, Galaxy Style:, Player Skill:, Times Replayed:,
// Armageddons:) each from its rect's left (their rects end at 159); the values from 164, each in its item: the name (14), the date (12, "%d/%d/%d": month/day/year), the difficulty
// (13), humans (3), computers (4), allies (10), intelligence (8), the game's year (9), the size, density and style (7, 6, 5: 164, 244, 324),
// the skill (15), times replayed (11), Armageddons (16); user item 17 the picture, DRAWBWCOLORGOODGUY (PICT 3500 in colour, 3000 in black and
// white) or DRAWBWCOLORBADGUY (3510 / 3010): the skin's p3500 / p3510. OK (224, 308). The rows are the ruleset's hall.summary.
function details301(e, shame, back) {
  const a = A(), el = a.el, g = G(), Hh = H().rules(g).hall, S = Hh && Hh.summary ? Hh.summary(g, e, shame) : [];
  // (each label a static text drawn from its rect's left, as the Dialog Manager draws one; the rects end where the words do: Basilisk II and Mac OS 9, 21 Dec 2026)
  const lab = (t, r) => raw('span', t, { class: 'dt20', style: at20(r) + ';white-space:nowrap' });
  const v = (k) => (S[k] || []).slice(1).map(t => (k === 6 || k === 8 || k === 9 ? say301(String(t)) : String(t))); // (intelligence, galaxy, skill: words)
  // [label's rect, the values' rects] for each row of hall.summary, in its order
  const L = [[shame ? [24, 115, 39, 159] : [24, 105, 39, 159], [[24, 164, 41, shame ? 363 : 354]]], [[44, 121, 60, 159], [[44, 164, 60, 269]]], [[64, shame ? 90 : 89, 80, 159], [[64, 164, 80, 239]]],
    [[84, 86, 100, 159], [[84, 164, 100, 239]]], [[104, 66, 120, 159], [[104, 164, 120, 239]]], [[124, 101, 140, 159], [[124, 164, 140, 239]]], [[144, 4, 160, 159], [[144, 164, 160, 239]]],
    [[164, 80, 180, 159], [[164, 164, 180, 239]]], [[184, 70, 200, 159], [[184, 164, 200, 239], [184, 244, 200, 319], [184, 324, 200, 399]]], [[204, 77, 221, 159], [[204, 164, 220, 239]]],
    [[224, 49, 240, 159], [[224, 164, 240, 239]]], [[244, 60, 260, 159], [[244, 164, 260, 239]]]];
  const items = [];
  L.forEach(([lr, vr], k) => { if (!S[k]) return; items.push(lab(S[k][0], lr)); v(k).forEach((t, j) => { if (vr[j]) items.push(txt20(t, vr[j])); }); });
  const pic = a.IMG['dos:p' + (shame ? 3510 : 3500)];
  a.modal('', dlog20(shame ? 420 : 410, shame ? 265 : 272, el('button', { type: 'button', class: 'ok20 def20', style: at20([224, 308, 244, 366]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK')),
    ...items, pic && pic.width ? el('img', { src: pic.src, alt: '', style: at20(shame ? [44, 300, 118, 374] : [52, 308, 126, 382]) + ';image-rendering:pixelated' }) : null,
    txt20(shame ? 'Summary of Game Loss' : 'Summary of Game Victory', [4, 4, 21, 183])),
    { cls: 'mac12 dl20w tx301', label: shame ? 'Summary of Game Loss' : 'Summary of Game Victory', onClose: back }); // (Fame's 4100 seen 21 Dec 2026 in Basilisk II: the private repo's audit/mac-3.0.1/captures-basilisk-2026-12-21/)
  snapTitles301([...document.querySelectorAll('.win.tx301')].pop() || document.body);
}
// GraphHistory @14293c (DLOG 6055 in colour, 6056 in black and white, 492 x 304; capture 201). "Your Stats Over the last 1000 years:" (1, 4);
// the graph (user item 3, DRAWGHBARGRAPH @142e26); the icons (item 4: a list of nine 45-pixel cells, InitGraphIconList @142a74, framed by
// DRAWGRAPHICONBORDER), each ICON and its name (STR# 1011.1-9: Total Money 3110, Metal 3162, Ship Money 3117, Ship Power 4011, Range ... Mini
// 3100-3104; SetGraphIconList @142c74), chosen ones inverted, a click flipping one; under them each series' colour (item 5, DRAWGRAPHBARS
// @142b8a: a 35-pixel line 2 thick from 5 in; in black and white black, dark grey, grey, light grey by turn). OK keeps the choice ('Stup'
// +0x6e, 7: the first three; here this browser's). The graph: Geneva 9; the axis 14 above the item's foot and 50 in from its left, the top
// 13 below its top (a tick there); a step of (width - 70) / 99 = 4 pixels a record, the newest at the 100th; for each chosen money series
// (0-3) its most, LongToNiceString'd into STR# 1011.10-13 ("$%s", "%sM", "$%s", "%sP"), right-aligned 3 left of the axis, a line each, in
// its colour; the years under the axis every 100 from 2000 (the year less 990 + 10 a record: 10 years a turn); each chosen series a line 2
// thick through its records, a gap (-1) left out. The records (SaveGraphInfo @a6732, each turn; CreatePlayer @f26a0): a ring of the last 100
// turns, nine signed bytes each. The money series (Total Money +8, Metal +0x1c, Ship Money +0x10, Ship Power CalcShipPower) are their value
// over a hundred-and-twenty-seventh of their most; the most starts at $100,000, 50,000, $100,000, 10,000 and when passed becomes the value
// rounded up to 50,000s, the older records scaled down with it. The techs (from 2010) are where the player stands: 6 for each other player
// still in the game whose level is below his, 3 for one level with him, over 6 x (those players): drawn as that share of the height. The remake's records are the
// players' p.hist (engine recordHistory: hx.net, met, sav, pw; hx.t301 and hx.o301, the techs' standing and the others still in, where the ruleset asks for it: rs.graphStanding).
const GRAPH301 = {
  pics: [3110, 3162, 3117, 4011, 3100, 3101, 3102, 3103, 3104],
  colors: ['#996633', '#dd0000', '#330099', '#00bb00', '#663300', '#cccccc', '#ff6600', '#0000dd', '#444444'], // (capture 201, item 5)
  start: [100000, 50000, 100000, 10000],
  get mask() { try { const v = localStorage.getItem('ho5.mac3.graph'); return v == null ? 7 : +v || 0; } catch (e) { return 7; } },
  set mask(v) { try { localStorage.setItem('ho5.mac3.graph', String(v)); } catch (e) {} },
};
// the records as SaveGraphInfo keeps them: { max: [the four mosts], ring: the last 100 records' nine values (-1 none; the techs as a share) }
function graphRecords301(p) {
  const h = (p.hist0 ? [p.hist0] : []).concat(p.hist || []).filter(e => e && e.y != null) /* (hist0: the start's record) */, max = GRAPH301.start.slice(), rows = [];
  for (const e of h) {
    const hx = e.hx || {}, vals = [hx.net != null ? hx.net : e.inc, hx.met, hx.sav, hx.pw], row = [];
    for (let i = 0; i < 4; i++) {
      const v = vals[i];
      if (v == null) { row.push(-1); continue; }
      if (v > max[i]) { const old = max[i]; max[i] = Math.trunc((v + 49999) / 50000) * 50000; for (const r of rows) if (r[i] !== -1) r[i] = Math.trunc(r[i] * old / max[i]); }
      const q = Math.trunc(max[i] / 127); row.push(q ? Math.trunc(v / q) << 24 >> 24 /* (a signed byte, cut and not clamped: a debt deeper than the scale comes round again, SaveGraphInfo @a692e) */ : -1);
    }
    for (let i = 0; i < 5; i++) row.push(hx.t301 ? (hx.o301 > 0 ? hx.t301[i] / hx.o301 : 0) : -1); // (a share: the original's bytes, scaled again whenever the count of players changes)
    rows.push(row);
  }
  return { max, ring: rows.slice(-100) };
}
function graph301() {
  const a = A(), el = a.el, g = G(), p = a.me(), S = STR301(1011), names = S.slice(0, 9), fmt = S.slice(9, 13);
  const rec = graphRecords301(p), col = COL301();
  const W = 484, Hh = 223, K = 2, cv = el('canvas', { width: (W + 4) * K, height: Hh * K, style: at20([20, 0, 243, 488]), 'aria-label': 'History graph', role: 'img' });
  // (black and white: the pen patterns by turn, QuickDraw's black, dkGray, gray and ltGray)
  const PATS = [[255, 255, 255, 255, 255, 255, 255, 255], [0x77, 0xdd, 0x77, 0xdd, 0x77, 0xdd, 0x77, 0xdd], [0xaa, 0x55, 0xaa, 0x55, 0xaa, 0x55, 0xaa, 0x55], [0x88, 0x22, 0x88, 0x22, 0x88, 0x22, 0x88, 0x22]];
  const pat = (x, i) => { const c = document.createElement('canvas'); c.width = c.height = 8; const y = c.getContext('2d'); PATS[i % 4].forEach((b, r) => { for (let k = 0; k < 8; k++) if (b & (128 >> k)) { y.fillStyle = '#000'; y.fillRect(k, r, 1, 1); } }); return x.createPattern(c, 'repeat'); };
  const ink = (x, i) => (col ? GRAPH301.colors[i] : pat(x, i));
  const icons = GRAPH301.pics.map((pic, i) => {
    const im = a.IMG['dos:i' + pic];
    const c = el('div', { role: 'button', tabindex: 0, 'aria-label': names[i] || '', style: `position:absolute;left:${5 + 45 * i}px;top:248px;width:45px;height:45px;cursor:pointer;text-align:center;font:12px 'Mac Geneva 9',Geneva,sans-serif;line-height:10px;overflow:hidden` },
      im ? el('img', { src: im.src, alt: '', style: 'display:block;margin:1px auto 0;width:32px;height:32px;image-rendering:pixelated' }) : null, raw('span', names[i] || '', { style: 'display:inline-block;white-space:nowrap;transform-origin:center' }));
    const flip = () => { mask ^= 1 << i; paint(); };
    c.addEventListener('click', flip); c.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
    return c;
  });
  let mask = GRAPH301.mask;
  const lines = el('canvas', { width: 407 * K, height: 7 * K, 'aria-hidden': 'true', style: at20([295, 4, 302, 411]) });
  function paint() {
    icons.forEach((c, i) => { const on = !!(mask & (1 << i)); c.style.background = on ? '#000' : '#fff'; c.style.color = on ? '#fff' : '#000'; const im = c.querySelector('img'); if (im && !col) { im.style.background = '#fff'; im.style.filter = on ? 'invert(1)' : ''; } /* (black and white: the whole cell inverted, the icon too; in colour the icon stays, shot 201) */ c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const y = lines.getContext('2d'); y.setTransform(K, 0, 0, K, 0, 0); y.clearRect(0, 0, 407, 7);
    for (let i = 0; i < 9; i++) { y.fillStyle = ink(y, i); y.fillRect(5 + 45 * i, 1, 37, 2); } // (MoveTo(left + 5 + 45i, top + 1), Line(35, 0) with a 2 x 2 pen)
    const x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 4 * K, 0); x.fillStyle = '#fff'; x.fillRect(-4, 0, W + 4, Hh); // (4 more on the left: a seven-figure scale runs out of its rectangle)
    const top = 0, axis = Hh - 14, x0 = 50, step = Math.trunc((W - x0 - 20) / 99), cH = axis - top - 13;
    x.fillStyle = '#000'; x.fillRect(x0, top, 2, axis - top + 2); x.fillRect(x0, axis, W - x0 + 1, 2); x.fillRect(x0 - 2, top + 13, 6, 2); // (the axes and the top's tick, pen 2 x 2)
    x.font = G9; x.textBaseline = 'alphabetic'; x.textAlign = 'right';
    for (let i = 0; i < 4; i++) if (mask & (1 << i)) { x.fillStyle = col ? GRAPH301.colors[i] : '#000'; x.fillText(fill(fmt[i] || '%s', nice(rec.max[i])), x0 - 3, top + 8 + i * 10); }
    x.fillStyle = '#000'; x.textAlign = 'center';
    for (let k = 0; k < 100; k++) { const yr = g.year - 990 + k * 10; if (yr >= 2000 && (g.year - yr) % 100 === 0) { const px = x0 + step * k; x.fillRect(px, axis - 2, 1, 5); x.fillText(String(yr), px, axis + 14); } }
    const n = rec.ring.length;
    for (let i = 0; i < 9; i++) {
      if (!(mask & (1 << i))) continue;
      x.strokeStyle = ink(x, i); x.lineWidth = 2; x.lineCap = 'square'; x.beginPath(); let on = false;
      rec.ring.forEach((r, j) => {
        const v = r[i]; if (v == null || v === -1) return;
        const k = 100 - n + j, px = x0 + step * k + 1, py = axis - Math.trunc(i < 4 ? v * cH / 127 : v * cH) + 1;
        if (!on) { x.moveTo(px, py); on = true; } else x.lineTo(px, py);
      });
      x.stroke();
    }
  }
  const close = () => { GRAPH301.mask = mask; a.closeModal(); };
  a.modal('', dlog20(492, 304, el('button', { type: 'button', class: 'ok20 def20', style: at20([263, 423, 283, 477]) + ';min-width:0;padding:0', onclick: close }, raw('span', 'OK')),
    cv, el('div', { style: at20([247, 4, 294, 411]) + ';border:1px solid #000;box-sizing:border-box' }), ...icons, lines, txt20('Your Stats Over the last 1000 years:', [1, 4, 18, 456])),
    { cls: 'mac12 dl20w', label: 'Graph History' });
  paint();
  // (a name wider than its cell condensed, as the list draws it: capture 201; measured again once the bitmap font is in)
  const fit = () => icons.forEach((c) => { const sp = c.querySelector('span'); if (!sp) return; sp.style.transform = ''; const w = sp.scrollWidth; if (w > 44) { sp.style.transformOrigin = '0 0'; sp.style.transform = `scaleX(${44 / w})`; } });
  requestAnimationFrame(fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fit));
  return true;
}
// 4.0.5's end of the game (SimpleOKDialog @17209e: DLOG 5040 / 5050 in colour, 5041 / 5051 in black and white, 226 x 262; shot 163; from 25 Dec 2026: until then 3.0.1's box stood in its place): "Congratulations! You have conquered
// the galaxy!" (13, 13, 215, 49), PICT 3530 (39, 52), OK (92, 220); "Unfortunately, you have been eliminated from the game…" (13, 13, 222, 47),
// PICT 3540 (39, 52), "Oh, well…" (80, 220). The colour screen's are 3030 / 3040, kept under the black and white ones' numbers.
function youWon405(kind, Y, done) {
  const a = A(), el = a.el, won = kind === 'won', im = a.IMG['dos:p' + (won ? 3530 : 3540)];
  const close = () => { back.remove(); if (done) done(); };
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': Y.text },
      dlog20(226, 262, el('button', { type: 'button', 'data-ends': 1, class: 'ok20 def20', style: at20(won ? [220, 92, 240, 150] : [220, 80, 240, 151]) + ';min-width:0;padding:0', onclick: close }, raw('span', won ? 'OK' : tr12('Oh, well…'))),
        txt20(tr12(won ? 'Congratulations! You have conquered the galaxy!' : 'Unfortunately, you have been eliminated from the game…'), won ? [13, 13, 49, 215] : [13, 13, 47, 222]),
        im ? el('img', { src: im.src, alt: '', style: at20(won || COLOUR3 ? [52, 39, 203, 188] : [52, 39, 204, 188]) + ';image-rendering:pixelated' }) : null)));
  document.body.append(back); back.querySelector('button').focus();
  return true;
}
// 4.0.5's Radical Choice (DLOG 6170, 439 x 232, no title; DITL 6170; DoRadicalChoiceDlg @1529e2, read 26 Dec 2026, no capture): "You can cancel one research program:"
// (4, 4), the four programs a row each: ICN# 3105 (user items 7-10, DRAWRADICALICON @152d7a) and the words (3-6, DRAWLINEDTEXTITEM @152cb8: 3 in, the baseline 2 above the foot).
// A click on either picks that program: its icon is 4023 and a line goes through its words, 6 wider than they are; the same again un-picks it. OK cancels the one picked, none
// picked cancels nothing; five minutes answer OK. With fewer than four programs there is no window. (It had been the remake's own window until then.)
// (Jake's captures 009 and 010, to the pixel, 26 Dec 2026. The Mac's STR# has no full stop after a program; Windows' has)
function radical405() {
  const a = A(), el = a.el, g = G(), RH = H().rules(g).radicalHand; if (!RH || g.over) return false;
  const cards = RH.cards(g, a.me()); if (cards.length !== 4) return false;
  let pick = -1;
  const src = (n) => { const im = a.IMG['dos:i' + n]; return im && im.src ? im.src : ''; };
  const rows = cards.map((c, i) => {
    const y = 40 + 36 * i, hit = (e) => { e.preventDefault(); pick = pick === i ? -1 : i; paint(); };
    const pic = el('img', { src: src(3105), alt: '', style: at20([y - 8, 4, y + 24, 36]) + ';image-rendering:pixelated', onclick: hit });
    const words = raw('span', H().say(g, c.text).replace(/\.$/, ''), { class: 'rad405', role: 'button', tabindex: '0', 'aria-pressed': 'false', style: `position:absolute;left:44px;top:${y}px;height:18px`, onclick: hit, onkeydown: (e) => { if (e.key === ' ') hit(e); } });
    return { pic, words };
  });
  const paint = () => rows.forEach((r, i) => { r.pic.src = src(i === pick ? 4023 : 3105); r.words.classList.toggle('cut405', i === pick); r.words.setAttribute('aria-pressed', String(i === pick)); });
  const ok = () => { a.closeModal(); if (pick >= 0) { RH.discard(g, a.me(), cards[pick].id); a.save(); } };
  a.modal('', dlog20(439, 232, txt20(tr12('You can cancel one research program:'), [4, 4, 21, 434]), ...rows.flatMap(r => [r.pic, r.words]),
    el('button', { type: 'button', 'data-timed': 1, class: 'ok20 def20', style: at20([188, 368, 208, 426]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Radical Research' });
  return true;
}
// 4.0.5's Armageddon question (ALRT 3240-3244, one at random: 291 x 194; the line (12, 16, 273, 72: left, top, right, bottom), PICT 3020 (16, 112), Cancel (140, 160), OK
// (212, 160, default); shot 167). The ruleset's line is the Windows program's ("?  It'll"): the Mac's has one space and its own apostrophe.
// 3.0.1's ALRTs 3240-3244 and 3250-3255 (4.0.1's and 4.0.5's are the same, byte for byte): 291 x 194, OK (160, 212, 180, 270), Cancel (160, 140, 180, 198), the words (16, 12, 72, 273), but
// in these, whose buttons have longer words (the resources, 25 Dec 2026: 3255 is Jake's capture 153). A French game's are 3.0.1F's (french301).
const ARM301 = { 3242: [,, [16, 12, 87, 275]], 3250: [[160, 188, 180, 282], [160, 100, 180, 176]], 3251: [[160, 180, 180, 275], [160, 100, 180, 164], [10, 10, 66, 271]], 3254: [[160, 212, 180, 282], [160, 120, 180, 200]], 3255: [[160, 212, 180, 282], [160, 116, 180, 199]] };
// (one of the two questions, in any of the languages: its place in the game's own lists, and there the English one, by which its alert is known)
const armEn = (t) => { const g = G(), L = g && H().rules(g).armageddonAsk, E = g && H().ownRules(g).armageddonAsk; if (L && E) for (let i = 0; i < L.length; i++) { const j = L[i].indexOf(String(t)); if (j >= 0) return E[i][j]; } return null; };
const isArm = (t) => !!armEn(t) || /armageddon|losing big time|sissy way|ultimate feeling|laughing matter|really late|not launching/.test(String(t));
const armId301 = (t) => { const L = window.HOLANG && [HOLANG.mac301En, HOLANG.mac301Fr], f = flat301(t); return L && L[0] && [3240, 3241, 3242, 3243, 3244, 3250, 3251, 3252, 3253, 3254, 3255].find(id => L.some(D => D && flat301(D.DITL[id][2][1]) === f)); };
function armAsk405(text, yes, labels) {
  const a = A(), el = a.el, im = { src: 'assets/skins/mac4/sprites/p3020.png' }, t = String(text).replace(/\?\s+/, '? ').replace(/'/g, '’'), R = ARM301[armId301((LOC() && armEn(text)) || t)] || [], close = () => back.remove(); // (the alert's PICT 3020 is the black and white one, in colour too: shot 167)
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t },
      // (the second question's alerts, 3250-3255, have their own words: "That’s It!" and "Never mind", item 1 and item 2: rs.armageddonButtons)
      dlog20(291, 194, el('button', { type: 'button', class: 'ok20 def20', style: at20(R[0] || [160, 212, 180, 270]) + ';min-width:0;padding:0', onclick: () => { close(); yes(); } }, raw('span', labels && labels[0] ? labels[0] : 'OK')),
        ok20(labels && labels[1] ? labels[1] : 'Cancel', R[1] || [160, 140, 180, 198], close), txt20(t, R[2] || [16, 12, 72, 273]),
        im ? el('img', { src: im.src, alt: '', style: at20([112, 16, 186, 90]) + ';image-rendering:pixelated' }) : null)));
  document.body.append(back); back.querySelector('button').focus();
  const q = back.querySelector('.dt20'); if (q) q.style.font = "15px/16px 'Mac Chicago 12', Chicago, sans-serif";
  return true;
}
// 4.0.5's Graph History (GraphHistory @102922: DLOG 6055 in colour, 6056 in black and white; 531 x 303; DRAWGHBARGRAPH @102f46,
// SetGraphIconList @102d14; Jake's shot 018). "Select an icon to see recent recorded history:" (1, 4); the graph (20, 4, 243, 488): the
// legends of the chosen money series right-aligned at 76, a row of 10 each, in their colours; the plot from 84, grey (#cccccc) in a
// 2-pixel black frame, the axis a sixth up from the foot, the years every max(100, span / 4) under it; a line per chosen series, one point
// a turn, 100 turns across (the same program as the Windows 4.0.5's Graph History: js/skins/w95/screen.js graphDialog, whose reading of
// the record this follows). The icons (247, 4, 294, 456): ten cells of 45, ICON 3110, 3162, 3117, 4011, 4017, 3100-3104, black behind
// a chosen one, their names under them (Geneva 9); their colours' lines under the row (295, 4, 302, 456); a click flips one (the
// preferences' +0x7e, kept in this browser). Colours: the program's own table (SetupMiscStructures @1a0cba fills -$272a(a5), 6 bytes a
// series, R G B: Income 9090 7171 3a3a, Metal dddd 0808 0606, Ship Money 4646 0000 a5a5, Ship Power 1f1f b7b7 1414, Population 5656 2c2c
// 0505, Range 7ffe 0 0, Speed ffff 6464 0202, Weapons 0 0 d4d4, Shields 4040 4040 4040; Mini is never set, black), drawn with RGBForeColor
// on the 8-bit screen (css8): #996633, #dd0000 and #330099 as Jake's shot 018 shows them. Ship Power: the history's hx.pw (engine recordHistory with rs.shipPower; turns recorded before it have none).
const GRAPH405 = {
  pics: [3110, 3162, 3117, 4011, 4017, 3100, 3101, 3102, 3103, 3104],
  names: ['Net Income', 'Metal', 'Ship Money', 'Ship Power', 'Population', 'Range', 'Speed', 'Weapons', 'Shields', 'Mini'],
  rgb: [[0x9090, 0x7171, 0x3a3a], [0xdddd, 0x0808, 0x0606], [0x4646, 0, 0xa5a5], [0x1f1f, 0xb7b7, 0x1414], [0x5656, 0x2c2c, 0x0505], [0x7ffe, 0, 0], [0xffff, 0x6464, 0x0202], [0, 0, 0xd4d4], [0x4040, 0x4040, 0x4040], [0, 0, 0]],
  get colors() { return this.rgb.map(c => css8(c)); },
  fmt: ['$%s', '%sM', '$%s', '%sP', '%s'], start: [100000, 50000, 100000, 10000, 1000000],
  get mask() { try { const v = localStorage.getItem('ho5.mac4.graph'); return v == null ? 7 : +v || 0; } catch (e) { return 7; } },
  set mask(v) { try { localStorage.setItem('ho5.mac4.graph', String(v)); } catch (e) {} },
};
function graph405() {
  const a = A(), el = a.el, g = G(), p = a.me();
  const h = (p.hist || []).filter(e => e && e.y != null);
  let sr = null;
  if (h.length) {
    const end = h[h.length - 1].y, first = Math.max(h[0].y, end - 990), rows = h.filter(e => e.y >= first);
    const val = [(e) => (e.hx && e.hx.net != null ? e.hx.net : e.inc), (e) => e.hx && e.hx.met, (e) => e.hx && e.hx.sav, (e) => (e.hx && e.hx.pw != null ? e.hx.pw : null), (e) => e.pop];
    const max = GRAPH405.start.slice();
    val.forEach((f, i) => rows.forEach(e => { const v = f(e); if (v == null) return; const m = v < 1 ? v * -5 : v; if (m > max[i]) max[i] = Math.ceil(m / 50000) * 50000; }));
    const pts = [];
    for (let i = 0; i < 10; i++) pts.push(rows.map(e => { const b = Math.round((e.y - first) / 10); if (i < 5) { const v = val[i](e), q = Math.trunc(max[i] / 127); return [b, v == null || !q ? 0 : Math.trunc(v / q) << 24 >> 24 /* (a signed byte, cut and not clamped: a debt deeper than the scale comes round again, SaveGraphInfo @a692e) */]; } const t = e.hx && e.hx.tr ? e.hx.tr[i - 5] : null; return [b, t == null ? 0 : t * 127 / 100]; }));
    sr = { first, end, n: Math.round((end - first) / 10), max, pts };
  }
  const W = 484, Hh = 223, K = 2, cv = el('canvas', { width: W * K, height: Hh * K, style: at20([20, 4, 243, 488]), 'aria-label': 'History graph', role: 'img' });
  const icons = GRAPH405.pics.map((pic, i) => {
    const im = a.IMG['dos:i' + pic];
    const nm = french3() ? { 'Net Income': 'Revenus' }[GRAPH405.names[i]] || say301(GRAPH405.names[i]) : GRAPH405.names[i]; // (3.0.1F's words for its own graph and columns)
    const c = el('div', { role: 'button', tabindex: 0, 'aria-label': nm, style: `position:absolute;left:${4 + 45 * i}px;top:248px;width:45px;height:46px;cursor:pointer;text-align:center;font:12px 'Mac Geneva 9',Geneva,sans-serif;line-height:10px;overflow:hidden` },
      im ? el('img', { src: im.src, alt: '', style: 'display:block;margin:1px auto 0;width:32px;height:32px;image-rendering:pixelated' }) : null, raw('span', nm, { style: 'display:inline-block;white-space:nowrap;transform-origin:center' }));
    const flip = () => { GRAPH405.mask = GRAPH405.mask ^ (1 << i); paint(); };
    c.addEventListener('click', flip); c.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
    return c;
  });
  const lines = el('canvas', { width: 452 * K, height: 7 * K, 'aria-hidden': 'true', style: at20([295, 4, 302, 456]) });
  const kfmt = (n) => nice(n);
  // (black and white, DRAWGHBARGRAPH @102f46 and DRAWGRAPHBARS @102c40 on a screen of under 4 bits: no grey ground, frame, shadow or
  // colours; the legends black and each series' pen (2 x 2) black in QuickDraw's black, dkGray, gray or ltGray by its number mod 4, copied
  // (the 0 bits white), the patterns aligned to the window: the graph at (4, 20) in it, the swatches at (4, 295))
  const bw = !COL301(), PATS = [[255, 255, 255, 255, 255, 255, 255, 255], DKGRAY, GRAY, LTGRAY];
  const penOf = (c2, i, ox, oy) => { if (!bw) return GRAPH405.colors[i];
    const t = document.createElement('canvas'); t.width = t.height = 8; const c = t.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#000';
    PATS[i % 4].forEach((r, v) => { for (let h = 0; h < 8; h++) if (r & (0x80 >> h)) c.fillRect(h, v, 1, 1); });
    const pt = c2.createPattern(t, 'repeat'); pt.setTransform(new DOMMatrix([1, 0, 0, 1, -ox, -oy])); return pt; };
  function paint() {
    const m = GRAPH405.mask;
    icons.forEach((c, i) => { const on = !!(m & (1 << i)); c.style.background = on ? '#000' : '#fff'; c.style.color = on ? '#fff' : '#000'; c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const y = lines.getContext('2d'); y.setTransform(K, 0, 0, K, 0, 0); y.clearRect(0, 0, 452, 7); GRAPH405.colors.forEach((col, i) => { y.fillStyle = penOf(y, i, 4, 295 % 8); y.fillRect(45 * i + 4, 2, 37, 2); });
    const x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0); x.clearRect(0, 0, W, Hh);
    const L = 80, T0 = 0, R = W, B = Hh;
    if (!bw) { x.fillStyle = '#cccccc'; x.fillRect(L, T0, R - L, B - T0); x.fillStyle = '#000'; x.fillRect(L, T0, R - L, 2); x.fillRect(L, B - 2, R - L, 2); x.fillRect(L, T0, 2, B - T0); x.fillRect(R - 2, T0, 2, B - T0); }
    x.fillStyle = '#000';
    const d0 = Math.round(B - Hh / 6), cH = d0 - T0 - 13, col = Math.trunc((R - L) / 100);
    x.fillRect(L, d0, R - L, 2); x.fillRect(L - 3, T0 + 13, 4, 1);
    x.font = G9; x.textBaseline = 'alphabetic';
    let ink = '#000';
    if (sr) for (let e = 0; e < 5; e++) if (m & (1 << e)) { ink = bw ? '#000' : GRAPH405.colors[e]; x.fillStyle = ink; x.textAlign = 'right'; x.fillText(GRAPH405.fmt[e].replace('%s', kfmt(sr.max[e])), L - 4, T0 + 9 + e * 10); }
    if (sr) {
      let step = Math.trunc((sr.end - sr.first) / 4); if (step < 101) step = 100; step -= step % 10;
      x.textAlign = 'center';
      for (let yr = sr.first; yr <= sr.end; yr += step) { const px = R - 20 - (Math.trunc((sr.end - yr) / 10) + 1) * col; x.fillStyle = '#000'; x.fillRect(px, d0 - 2, 1, 5); x.fillText(String(yr), px, d0 + 14); }
      for (let i = 0; i < 10; i++) {
        if (!(m & (1 << i))) continue;
        for (const [pen, dy] of bw ? [[penOf(x, i, 4, 20), 0]] : [['#fff', 1], [GRAPH405.colors[i], 0]]) {
          x.strokeStyle = pen; x.lineWidth = 2; x.beginPath(); let on = false;
          for (const [b, v] of sr.pts[i]) { if (!(v > 0)) continue; const px = R - (sr.n + 1 - b) * col - 19, py = d0 - Math.trunc(v * cH / 127) + dy; if (!on) { x.moveTo(px, py); on = true; } else x.lineTo(px, py); }
          x.stroke();
        }
      }
    }
  }
  a.modal('', dlog20(531, 303, txt20('Select an icon to see recent recorded history:', [1, 4, 18, 456]), cv,
    el('div', { style: at20([247, 4, 295, 456]) + ';border:1px solid #000;box-sizing:border-box' }), ...icons, lines,
    el('button', { type: 'button', class: 'ok20 def20', style: at20([266, 468, 286, 522]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Graph History' });
  paint();
  requestAnimationFrame(() => icons.forEach((c) => { const sp = c.querySelector('span'); if (!sp) return; const w = sp.scrollWidth; if (w > 44) { sp.style.transformOrigin = '0 0'; sp.style.transform = `scaleX(${44 / w})`; } })); // (a name wider than its cell condensed, as the list draws it: shot 018; from its left edge, where a name too wide for the cell starts: 2 Dec, it was clipped)
  return true;
}
// 4.0.5's DLOG 6110 "Alliances" (DoAlliancesDlg @10349a, SetAllianceLists @103880; 472 x 302, DITL 6110; Jake's shot 020): "Click on a
// player's icon to move it horizontally ..." (4, 4) and "Their icon represents what their current opinion of you is." (36, 4); three lists
// (80, 4 / 160 / 316, each 152 x 182, cells three across), headed "I Really Like Them" (60, 16), "I Like Them" (60, 200), "I Don't Like
// Them" (60, 336): a player is in the first if you count them a best buddy and an ally, the second an ally only, else the third, in the
// players' order (the header's +0x318), out players left off. Each one's icon is their opinion of you: ICON 4021 if they count you a
// best buddy, 4020 an ally, 4019 neither. A click moves a player one column (not liked -> liked -> really liked -> not liked); on
// yourself, a beep. OK keeps it (your allies and best buddies), Cancel (272, 332) leaves it. Only with alliances on and you in the game.
function alliances405() {
  if ((A().turnLock && A().turnLock('alliances'))) return;
  const a = A(), el = a.el, g = G(), ME = a.ME, me = a.me();
  if (!me.alive || me.surrendered || !(g.opts && g.opts.alliances)) { if (a.beep) a.beep(); return true; }
  const order = (H().rules(g).giveWindow && H().rules(g).giveWindow.order) ? H().rules(g).giveWindow.order(g) : g.players;
  const ps = order.filter(q => q.alive && !q.surrendered);
  const ally = new Set(me.allies || []), bud = new Set((me.buddies || []).filter(x => ally.has(x)));
  const opinion = (q) => q.id === ME ? 4021 : (q.buddies || []).includes(ME) && (q.allies || []).includes(ME) ? 4021 : (q.allies || []).includes(ME) ? 4020 : 4019;
  const R = [[80, 4, 262, 156], [80, 160, 262, 312], [80, 316, 262, 468]];
  const lists = R.map(r => { const c = cells20(3, 4, [], { pick: (x) => tap(x.id) }); c.el.setAttribute('style', c.el.getAttribute('style') + ';' + at20([r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 16]) + ';overflow-y:auto'); return c; }); // (three 45-pixel cells and the list's scroll bar: shot 020)
  const draw = () => {
    const by = [[], [], []];
    for (const q of ps) by[q.id === ME || bud.has(q.id) ? 0 : ally.has(q.id) ? 1 : 2].push({ icon: 'dos:i' + opinion(q), name: q.name, id: q.id });
    by.forEach((L, i) => lists[i].set(L, null));
  };
  function tap(id) {
    if (id === ME) { if (a.beep) a.beep(); return; }
    if (bud.has(id)) { bud.delete(id); ally.delete(id); } else if (!ally.has(id)) ally.add(id); else bud.add(id);
    draw();
  }
  const ok = () => { for (const q of g.players) if (q.id !== ME) { H().setPact(g, ME, q.id, 'ally', ally.has(q.id)); H().setPact(g, ME, q.id, 'buddy', bud.has(q.id)); } a.closeModal(); a.save(); a.renderPanel(); a.draw(); };
  draw();
  a.modal('', dlog20(472, 302, Object.assign(txt20('Click on a player’s icon to move it horizontally to specify whether you would or would not like to ally with that player.', [4, 4, 37, 425]), { style: at20([4, 4, 37, 425]) + ';line-height:16px' }), // (Chicago 12's 16-pixel lines: shot 020)
    txt20('Their icon represents what their current opinion of you is.', [36, 4, 52, 464]),
    txt20('I Really Like Them', [60, 16, 75, 137]), txt20('I Like Them', [60, 200, 75, 279]), txt20('I Don’t Like Them', [60, 336, 75, 458]),
    ...R.map(r => el('div', { style: at20(r) + ';border:1px solid #000;box-sizing:border-box;background:#fff' })), ...lists.map(c => c.el), ...lists.map((c, i) => listBar20(c.el, [R[i][0], R[i][3] - 16, R[i][2], R[i][3]], 45)),
    ok20('Cancel', [272, 332, 292, 390], () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([272, 404, 292, 462]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Alliances' });
  return true;
}
// DLOG 6110 "Alliances" (DoAlliancesDlg @1432a4, InitAllianceLists @1434b6, SetAllianceLists @143600; 443 x 300, DITL 6110; Jake's capture
// 073): the line "Click on a player's icon…" (5, 7), "I Like Them" (43, 97) and "I Don't Like Them" (43, 268) over the columns, "They Like
// Me" (88, 8) and "They Don't Like Me" (171, 7) beside the rows; four lists (63, 52) (63, 236) (157, 52) (157, 236), each 182 x 92, four
// cells across: the players still in the game in the players' order, yourself too (your icon 1000, + 500 a woman; another's 2000 + face),
// each in the list of whether you like them and whether they like you. A click on another player moves them across (your like of them
// turned over); on yourself, a beep. OK keeps it (the player's +0x1960 mask: the remake's allies), Cancel (261, 289) leaves it.
function alliances301() {
  if ((A().turnLock && A().turnLock('alliances'))) return;
  const a = A(), el = a.el, g = G(), ME = a.ME, me = a.me();
  const order = (H().rules(g).giveWindow && H().rules(g).giveWindow.order) ? H().rules(g).giveWindow.order(g) : g.players;
  const ps = order.filter(q => q.alive && !q.surrendered);
  const like = new Set(me.allies || []);
  const theyLike = (q) => q.id === ME || (q.allies || []).includes(ME);
  const hat = (q) => 'dos:i' + (q.id === ME ? (q.female ? 1500 : 1000) : (q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const R = [[63, 52, 155, 234], [63, 236, 155, 418], [157, 52, 249, 234], [157, 236, 249, 418]];
  const lists = R.map(r => { const c = cells20(4, 2, [], { pick: (x) => tap(x.id) }); c.el.setAttribute('style', c.el.getAttribute('style') + ';' + at20([r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1]) + ';overflow-y:auto'); return c; });
  const draw = () => {
    const by = [[], [], [], []];
    for (const q of ps) by[((q.id === ME || like.has(q.id)) ? 0 : 1) + (theyLike(q) ? 0 : 2)].push({ icon: hat(q), name: q.name, id: q.id });
    by.forEach((L, i) => lists[i].set(L, null));
  };
  function tap(id) { if (id === ME) { if (a.beep) a.beep(); return; } if (like.has(id)) like.delete(id); else like.add(id); draw(); }
  const ok = () => { for (const q of g.players) if (q.id !== ME) H().setPact(g, ME, q.id, 'ally', like.has(q.id)); a.closeModal(); a.save(); a.renderPanel(); a.draw(); };
  draw();
  a.modal('', dlog20(443, 300, txt20('Click on a player’s icon to move it horizontally to specify whether you would or would not like to ally with that player.', [5, 7, 38, 428]),
    txt20('I Like Them', [43, 97, 58, 176]), txt20('I Don’t Like Them', [43, 268, 58, 390]), txt20('They Like Me', [88, 8, 137, 42]), txt20('They Don’t Like Me', [171, 7, 239, 43]),
    ...R.map(r => el('div', { style: at20(r) + ';border:1px solid #000;box-sizing:border-box' })), ...lists.map(c => c.el),
    ok20('Cancel', [261, 289, 281, 347], () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([261, 361, 281, 419]) + ';min-width:0;padding:0', onclick: ok }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'Alliances' });
  return true;
}

// DLOG 6070 "Send Message" (SendMessage @140fa2, InitMessageLists @1421de (the same code as 2.0.1's), SetCellsToPlayers; 392 x 261, DITL
// 6070; Jake's capture 075). "Send Message:" (7, 6), the step's prompt (7, 154; STR# 3002: "Send Message To Who?", "Saying What?", then the
// message's own: "Which Star?", "Who?", "Where?"), "To:" and "Content:" beside the left list (33, 81: one column of four 45 cells, what is
// chosen, a click on one taking the message back to that step) and the right list (33, 154: 5 x 4 cells, this step's choices: the players
// still in and "Everyone"; the fourteen messages, ICN# 3000-3013; then the stars or players the message names). Erase (229, 164) clears it,
// dimmed with nothing chosen; Send (228, 241, the default ring) is enabled once the message is whole and Done (228, 314) is dimmed then;
// a message sent (rs.cannedChat, the engine's cannedSteps: 3.0.1's codes $40a-$417) plays sound 5000 and the window starts again for the next;
// ten in a turn: ALRT 5010 with STR# 1020.17, and the window closes. Done closes it.
function chat301() {
  const a = A(), el = a.el, g = G(), ME = a.ME, C = H().rules(g).cannedChat, me = a.me();
  if (!C) return false; // (a ruleset without 3.0.1's canned messages: the page's own window)
  const limitText = STR301(1020)[16] || 'Sorry, you can only send ten messages per turn.';
  const lim = H().rules(g).chatLimit;
  if (lim && (me.outbox || []).length >= lim) { alert5010(limitText); return true; }
  const tos = C.to(g, ME);
  const P = STR301(3002);
  const hat = (q) => 'dos:i' + (q.id === ME ? (q.female ? 1500 : 1000) : (q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const pl = (id) => g.players[+id];
  let ch = [];
  const act = () => (ch[1] ? C.actions[ch[1].i] : null);
  const steps = () => 2 + (act() ? act().parts.length : 0);
  const whole = () => !!act() && ch.length >= steps() && ch.slice(0, steps()).every(Boolean);
  const prompt = raw('span', '', { class: 'dt20', style: at20([7, 154, 24, 355]) });
  const left = cells20(1, 4, [], {}), right = cells20(5, 4, [], {});
  const choices = (k) => {
    // (4.0.5's groups: Everyone ICON 1402, Your Allies and Your Buddies 4018, matched pixel for pixel in Jake's shot 022)
    // (3.0.1's Everyone: SendMessage @140fa2's case 0 gives its cell icon 0x3f1, ICN# / icl8 1009, the grey ball with the red cross; its 459 pixels match Jake's shot 075)
    const GI4 = { all: 'dos:i1402', allies: 'dos:i4018', buddies: 'dos:i4018' };
    if (k === 0) return tos.map(o => ({ id: String(o[0]), name: pl(o[0]) && !isNaN(+o[0]) ? o[1] : say301(o[1]), icon: pl(o[0]) && !isNaN(+o[0]) ? hat(pl(o[0])) : V4 ? GI4[o[0]] || null : o[0] === 'all' ? 'dos:i1009' : null, off: !!o[2] }));
    if (k === 1) return C.actions.map((x, i) => ({ id: i, i, name: x.label, icon: 'dos:i' + (3000 + i) }));
    const part = act().parts[k - 2], kind = part[1];
    return C.list(g, ME, kind, a.UI.sel).map(o => ({ id: String(o[0]), name: o[1], icon: kind === 'players' && pl(o[0]) ? hat(pl(o[0])) : null, off: !!o[2] }));
  };
  const step = () => { for (let k = 0; k < steps(); k++) if (!ch[k]) return k; return steps(); };
  const erase = ok20('Erase', [229, 164, 249, 222], () => { ch = []; refresh(); });
  const done = ok20('Done', [228, 314, 248, 372], () => a.closeModal());
  const send = el('button', { type: 'button', class: 'ok20 def20', style: at20([228, 241, 248, 299]) + ';min-width:0;padding:0', onclick: a.guard(() => {
    if (!whole()) return;
    const v = ch.slice(2).map(c => (isNaN(+c.id) ? c.id : +c.id));
    const r = H().sendCanned(g, ME, C.make(g, ME, isNaN(+ch[0].id) ? ch[0].id : +ch[0].id, ch[1].i, v));
    if (r === 'limit') { a.closeModal(); alert5010(limitText); return; }
    if (r !== 'ok') return;
    a.Sound.play(5000); a.save(); ch = []; refresh();
    if (lim && (me.outbox || []).length >= lim) { a.closeModal(); alert5010(limitText); }
  }) }, raw('span', 'Send'));
  function refresh() {
    const k = step();
    prompt.textContent = k === 0 ? (P[0] || 'Send Message To Who?') : k === 1 ? (P[1] || 'Saying What?') : k < steps() ? act().parts[k - 2][0] : '';
    left.set([0, 1, 2, 3].map(i => ch[i] ? { name: ch[i].name, icon: ch[i].icon } : { name: '' }), null);
    const list = k < steps() ? choices(k) : [];
    right.set(list, null);
    right.el.querySelectorAll('.c20').forEach((d, i) => { const c = list[i]; if (c) d.onclick = () => { if (c.off) { if (a.beep) a.beep(); return; } ch[k] = c; ch.length = k + 1; refresh(); }; });
    left.el.querySelectorAll('.c20').forEach((d, i) => { d.onclick = () => { if (!ch[i]) return; ch.length = i; refresh(); }; });
    const w = whole();
    send.disabled = !w; done.disabled = w; erase.disabled = !ch.some(Boolean);
  }
  const frame = (r) => el('div', { style: at20([r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1]) + ';border:1px solid #000;box-sizing:border-box' });
  const put = (n, r) => { n.setAttribute('style', (n.getAttribute('style') || '') + ';' + at20(r)); return n; };
  refresh();
  a.modal('', dlog20(392, 261, txt20('Send Message:', [7, 6, 25, 137]), prompt, txt20('To:', [47, 44, 63, 74]), txt20('Content:', [85, 15, 101, 74]), frame([33, 81, 215, 128]), frame([33, 154, 215, 381]),
    put(left.el, [34, 82, 214, 127]), put(right.el, [34, 155, 214, 380]), erase, send, done), { cls: 'mac12 dl20w', label: 'Send Message' });
  return true;
}

// an ALRT of 3.0.1's (its DITL in HOLANG.mac301En: the static texts joined, OK), as the standard alert
// (the ALRTs no capture of a 3.0.1 game has shown (docs/status-301.md, "Not in Jake's games"): the "i", one id for them all on the master list)
// 3.0.1's ALRTs by their DITLs ([width, height, the items' rects in DITL order], [top, left, bottom, right]; the words are HOLANG.mac301En's
// DITL): 3020 and 3030 (the Abandon jokes), 3280 (a 21st ship type), 3330 (out of fuel), 3410 and 3420 (Abandon). Seen in colour in SheepShaver
// (6 Dec: 301c-alert3280, 3330, 3410, 3420); every picture item is PICT 3020 in black and white, in colour too. Mac 4.0.5's eight are the same
// resources, byte for byte, and take this too (SheepShaver, 6 Dec: 405c-abandon-saiph, 405c-hope, the Hope joke on a star of that name).
const ALERTS301 = {"3020":[250,144,[[108,168,128,226],[108,92,128,150],[16,8,55,222],[60,8,134,82]]],"3030":[273,166,[[132,180,152,256],[132,92,152,168],[16,8,66,233],[80,8,154,82]]],"3280":[329,258,[[208,182,228,240],[182,26,256,100],[13,26,49,320],[52,26,119,320],[130,26,178,325]]],"3330":[240,200,[[171,156,191,214],[119,13,193,87],[13,13,61,234],[67,13,117,234]]],"3410":[236,149,[[104,164,124,222],[104,92,124,150],[11,10,85,84],[11,92,71,223]]],"3420":[236,149,[[104,164,124,222],[104,92,124,150],[11,10,85,84],[11,92,92,228]]]};
// 3.0.1F's own places for the items of those alerts (its ALRT and DITL resources, 25 Dec 2026): the same windows, the texts' rectangles larger for the French words
const ALERTS301F = {"3020":[250,144,[[108,168,128,226],[108,92,128,150],[5,7,52,244],[60,8,134,82]]],"3030":[273,166,[[132,180,152,256],[132,92,152,168],[5,8,74,266],[80,8,154,82]]],"3180":[240,131,[[96,172,116,230],[2,8,86,230]]],"3280":[329,258,[[208,182,228,240],[182,26,256,100],[13,26,61,320],[64,26,117,318],[130,26,178,325]]],"3330":[240,200,[[171,156,191,214],[119,13,193,87],[13,13,61,234],[61,14,122,233]]],"3410":[236,149,[[104,164,124,222],[104,92,124,150],[11,10,85,84],[11,92,81,223]]]};
// an alert's words in the game's language: 3.0.1F's own (STR# 4001 and the alerts' DITLs beside the English 3.0.1's, item for item), else the interface's (js/ui-text.js),
// else the program's English
const flat301 = (t) => String(t).replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim();
let FR301 = null;
function say301(t) {
  const l = window.HOUI && HOUI.lang ? HOUI.lang : lang(); if (l === 'en') return t;
  if (l === 'fr') {
    if (!FR301 && window.HOLANG && HOLANG.mac301En && HOLANG.mac301Fr) {
      FR301 = new Map(); const E = HOLANG.mac301En, F = HOLANG.mac301Fr, add = (e, f) => { if (typeof e === 'string' && typeof f === 'string' && f && !FR301.has(flat301(e))) FR301.set(flat301(e), f); };
      E['4001'].forEach((e, i) => add(e, F['4001'][i]));
      for (const id of [3020, 3030, 3060, 3180, 3280, 3330, 3410, 3420]) (E.DITL[id] || []).forEach((it, i) => { if (it[0] === 'text' && F.DITL[id] && F.DITL[id][i]) add(it[1], F.DITL[id][i][1]); });
      // (then the rest of its windows' words but the makers' debug windows', 500 and 502, left in English; the pop-ups' titles and its lists, where the same English comes again the first one's)
      for (const id in E.DITL) if (id !== '500' && id !== '502' && F.DITL[id] && F.DITL[id].length === E.DITL[id].length) E.DITL[id].forEach((it, i) => { if (['text', 'button', 'check', 'radio'].includes(it[0]) && /[A-Za-z]{2}/.test(it[1] || '') && !/\^\d/.test(it[1])) add(it[1], F.DITL[id][i][1]); });
      // (the New Game window's lists, and Details': the names of the icons themselves, ICN# 3020 to 3051 in each program)
      [['Circle', 'Cercle'], ['Random', 'Aléatoire'], ['Ring', 'Anneau'], ['Spiral', 'Spirale'], ['Grid', 'Grille'], ['Cluster', 'Amas'], ['Dumb', 'Stupide'], ['Average', 'Moyen'], ['Smart', 'Brillant'], ['Diabolical', 'Diabolique'],
        ['Small', 'Petite'], ['Medium', 'Moyenne'], ['Large', 'Grande'], ['Extra Large', 'Géante'], ['Humongous', 'Monstre'], ['Dense', 'Forte'], ['Sparse', 'Faible']].forEach(([e, f]) => add(e, f));
      add(E['1020'][0], F['1020'][0]); add('Scrap All', F['1020'][21]); // (No Climate Info.; Build's button, whose two words end 3.0.1F's list)
      for (const id in E.CNTL || {}) add(E.CNTL[id], (F.CNTL || {})[id]);
      for (const id of ['1007', '1008', '1009', '1010', '1011', '4000']) (E[id] || []).forEach((e, i) => { if (typeof e === 'string' && !/%/.test(e)) add(e, (F[id] || [])[i]); });
    }
    const f = FR301 && FR301.get(flat301(t)); if (f) return f;
  }
  const w = tr12(t); return w !== t ? w : tr12(t.replace(/\s+/g, ' ').trim()); // (the resources' own spaces and line ends)
}
const NOTSEEN301 = new Set([3010, 5000]); // (3030, the Ship joke, seen 21 Dec 2026 in Basilisk II; 3180, Joshua's greeting, 24 Dec)
let FUEL301 = false;
const BW3020 = () => 'assets/skins/' + (V4 ? 'mac4' : 'mac3') + '/sprites/p3020.png'; // (4.0.5: shot 167 and 405c-hope)
// (acts: what each button does besides closing, in DITL order; item 1 is the default, Return; Escape is the second button when there is one)
// A push button's title is centred by the Control Manager with a whole division, (width - the words' width) / 2, so it never sits on half
// a pixel as the browser's centring can (Basilisk II, 21 Dec 2026: 3030's Don't Jump): once the window is in place, each button's words go
// back to the whole pixel at their left (a layout shift; a transform would blur them).
function snapTitles301(root) {
  const go = () => root.querySelectorAll('button.ok20 > span').forEach(t => {
    t.style.position = 'relative'; t.style.left = '0px';
    const d = window.devicePixelRatio || 1, x = t.getBoundingClientRect().left * d, f = x - Math.floor(x + 0.001);
    if (f > 0.01) t.style.left = `${+(-f / d).toFixed(3)}px`;
    // (a dimmed button's word is drawn through the grey pattern, which QuickDraw lines up with the window's origin: the checker placed from
    // the dialog's corner, panel.css; 22 Dec 2026)
    const dl = t.closest('.dl20'); if (dl) { const R = dl.getBoundingClientRect(), q = t.getBoundingClientRect(), z = (R.width / dl.offsetWidth) || 1;
      t.style.backgroundPosition = `${-Math.round((q.left - R.left) / z)}px ${-Math.round((q.top - R.top) / z)}px`; }
  });
  // (the program's dress for the classic page's windows, Compare Players and the rest: their buttons' words are bare text, moved by padding on the right;
  // Compare's OK was at x .5 and drawn soft, capture 067, 21 Dec 2026)
  const bare = () => root.querySelectorAll('.origdlg > button').forEach(b => {
    b.style.removeProperty('padding-right');
    const t = b.firstChild; if (!t || t.nodeType !== 3 || b.childNodes.length !== 1) return;
    const r = document.createRange(); r.selectNodeContents(b);
    const d = window.devicePixelRatio || 1, x = r.getBoundingClientRect().left * d, f = x - Math.floor(x + 0.001);
    if (f > 0.01) b.style.setProperty('padding-right', `${+(2 * f / d).toFixed(3)}px`, 'important');
  });
  root.querySelectorAll('.origdlg').forEach(d => (LOC() ? fitWords : french301)(d, Math.round(parseFloat(d.style.width)), Math.round(parseFloat(d.style.height)))); // (the page's own windows in this dress: Compare Players, the skills)
  root.querySelectorAll('.origdlg.skills').forEach(skBar301);
  requestAnimationFrame(() => requestAnimationFrame(() => { go(); bare(); }));
}
// (and every other 3.0.1 or 4.0.5 dialog as it opens: Surrender To's OK was at x .5 and drawn soft, capture 208, 21 Dec 2026)
// (2.0.1's skills list has the scroll bar too: InitSkillsList @122240 calls LNew as 3.0.1's does, 25 Dec 2026)
if (V2) new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) n.querySelectorAll('.origdlg.skills').forEach(d => requestAnimationFrame(() => skBar301(d))); }).observe(document.body, { childList: true, subtree: true });
new MutationObserver((ms) => {
  if (!document.documentElement.matches('.mac301, .ctl7')) return;
  for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList && (n.classList.contains('scrim') || n.classList.contains('win')) && (n.matches('.win.dl20w, .win:has(.origdlg)') || n.querySelector('.win.dl20w, .origdlg'))) snapTitles301(n);
}).observe(document.documentElement, { childList: true, subtree: true });
function alert301(id, acts = [], done, own, words) {
  const G3 = (lang() === 'fr' && ALERTS301F[id]) || own || ALERTS301[id], F3 = lang() === 'fr' && window.HOLANG && HOLANG.mac301Fr.DITL[String(id)], D0 = words || (window.HOLANG && HOLANG.mac301En.DITL[String(id)]) || [];
  // (3.0.1F's buttons are by place, "Dehors" and "Rester"; the others' words one by one)
  const D = lang() === 'en' ? D0 : D0.map((it, i) => (it[0] === 'pict' ? it : [it[0], F3 && F3[i] && F3[i][0] === it[0] ? F3[i][1] : say301(it[1]), ...it.slice(2)]));
  if (!G3) return alertById301std(id, D);
  const a = A(), el = a.el, [w, h, R] = G3, btns = [];
  const close = (i) => { back.remove(); if (acts[i]) acts[i](); if (done) done(); };
  const kids = D.map((it, n) => {
    if (it[0] === 'pict') return el('img', { src: BW3020(), alt: '', style: at20(R[n]) + ';image-rendering:pixelated' });
    if (it[0] === 'text') return raw('span', it[1], { class: 'dt20', style: at20(R[n]) + ';white-space:pre-wrap;line-height:16px' }); // (TextEdit's line for the system font, 16: 3420's four lines in 301c-alert3420)
    const i = btns.length, b = el('button', { type: 'button', class: 'ok20' + (i ? '' : ' def20'), style: at20(R[n]) + ';min-width:0;padding:0', onclick: () => close(i) }, raw('span', it[1]));
    btns.push(b); return b;
  });
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(0); } else if (e.key === 'Escape') { e.stopPropagation(); close(btns.length > 1 ? 1 : 0); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w tx301', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': (D.find(x => x[0] === 'text') || [0, ''])[1] }, dlog20(w, h, ...kids)));
  document.body.append(back); btns[0].focus();
  // (a translation too long for the English places takes 3.0.1F's: Joshua's greeting in German and Spanish)
  if (ALERTS301F[id] && tooLong301(back)) [...back.querySelector('.dl20').children].forEach((n, i) => { const q = ALERTS301F[id][2][i]; if (q) Object.assign(n.style, { top: q[0] + 'px', left: q[1] + 'px', height: q[2] - q[0] + 'px', width: q[3] - q[1] + 'px' }); });
  snapTitles301(back);
  if (NOTSEEN301.has(+id) && a.markInferred) a.markInferred(back.querySelector('.win'), 'mac301-alerts-not-seen'); // (Hope and Ship: the i)
  return back;
}
function alertById301std(id, D) { std301(D.filter(x => x[0] === 'text').map(x => x[1]).join(' '), null, NOTSEEN301.has(+id) ? 'mac301-alerts-not-seen' : null); } // (inferred: the "i" on the alerts no capture has shown)
const alertById301 = (id) => alert301(id);
// the login's own alerts (T.programAlert; rs.login): 3.0.1's 3060 and 3180, 4.0.5's 3080, at their DITLs' places
const LOGIN301 = { 3060: [301, 206, [[162, 207, 182, 265], [13, 13, 80, 290], [120, 17, 194, 91], [92, 13, 112, 284]]], 3180: [240, 131, [[96, 172, 116, 230], [16, 8, 87, 230]]], 3080: [300, 101, [[60, 116, 80, 195], [60, 216, 80, 274], [8, 12, 46, 292]]] };
function loginAlert301(id, acts) {
  const g = G(), D = HOLANG[V4 ? 'mac405En' : 'mac301En'].DITL[String(id)]; if (V4 && id === 3080 && g && g.v401) { const [w, h, [n, o, t]] = LOGIN301[id]; return alert301(id, [acts && acts[1], acts && acts[0]], null, [w, h, [o, n, t]], [D[1], D[0], D[2]]); } // (4.0.1 has OK first, so OK is its default: seen 24 Dec 2026)
  return LOGIN301[id] ? alert301(id, acts, null, LOGIN301[id], D) : null;
}
// DoGalaxyMenu @f3ece-f4110, 3.0.1's Abandon Planet: turning the mark on asks by the star's name and the colony's income (the slot's +6,
// s.oInc): "Hope" ALRT 3020, "Ship" 3030, an income of 0 or more 3410, between -$7,500 and 0 3420, else nothing; item 1 goes on. Turning it
// off asks nothing. (A new colony starts at -$7,501, so it goes without a question: SheepShaver, 6 Dec, 301c-alert3410 and 3420.) Mac 4.0.5's
// DoGalaxyMenu case 7 is the same (the flag at +0x18ff and the income at +0x18f4 of a 24-byte entry), and its Hope joke was seen on a star of that name (405c-hope).
function abandon301(sid) {
  if ((A().turnLock && A().turnLock('evacuate'))) return;
  const a = A(), g = G(), s = g.stars[sid];
  const go = () => { H().evacuate(g, a.ME, sid); if (a.Sound) a.Sound.play(7002); a.renderPanel(); a.draw(); a.save(); };
  if (s.abandon301) return go();
  const nm = H().ownName(g, s.name, 'stars'), inc = s.oInc || 0;
  const id = nm === 'Hope' ? 3020 : nm === 'Ship' ? 3030 : inc >= 0 ? 3410 : inc > -7500 ? 3420 : null;
  if (id) return alert301(id, [go]);
  if (H().hoedownEvacuate(g, s)) return a.evacuateClick(sid); // (Full Hoedown's "Every version's jokes": the Kansas joke, the remake's)
  go();
}

// DLOG 6060 "Organize Fleets" (OrganizeFleets @133d14, DrawOneOrgFleet @13459a, DRAWORGFLEETS @134532; 427 x 283, DITL 6060: the heading
// (0, 13), the two lines (18, 16) and (35, 16) ("•", 0xCA and a space before each: pre20), the piles (56, 12, 236, 417), Next Type (249, 27), Group All (249, 107), Divide All (249, 187),
// Cancel (249, 264), OK (249, 340, default)). The fleets of the selected fleet's design at the selected star, in the order of the fleet records,
// one a pile (from the twelfth on, all in the last); twelve piles in three columns of four, a pile 135 x 45 (col = pile / 4, row = pile mod 4),
// its ship count (condensed past 99) at its left and the small ship picture (120 x 40) 15 in, the pile being dragged inverted. A drag from a
// pile to another moves one ship, with Shift the whole pile; an empty pile is a beep. Group All puts all in the first pile; Divide All gives
// each of the first eleven the total / 12 (at least 1) while they last, the rest to the last. OK: the piles become the fleets in order (a
// fleet beyond the piles is removed, a pile beyond the fleets is a new fleet), with the ruleset's rule for fuel, "built this turn" and colonists
// (rules-301 organized301: the least fuel of them; a fleet whose count changed stops counting as built this turn unless all were, and its
// colony ships are unloaded unless all were loaded; a new pile the same; the fleets kept keep their orders). Next Type does
// OK, then opens the window again on the star's next fleet of another design (in record order, round), a beep when there is none.
// Jake's capture 069.
function organize301(sid) {
  const a = A(), el = a.el, g = G(), me = a.me();
  const at = g.fleets.filter(f => f.owner === a.ME && f.star === sid && !f.sat && Object.keys(f.ships).length === 1);
  let f0 = at.find(f => f.id === a.UI.selFleet) || at[0];
  if (!f0) { if (a.beep) a.beep(); return true; }
  const did = +Object.keys(f0.ships)[0], d = me.designs.find(x => x.id === did);
  const fleets = at.filter(f => +Object.keys(f.ships)[0] === did);
  const piles = new Array(12).fill(0); fleets.forEach((f, i) => { piles[Math.min(i, 11)] += f.ships[did]; });
  const fuel = Math.min(...fleets.map(f => f.fuel || 0)), allNew = fleets.every(f => !!f.newThisTurn), colony = d && d.type === 'colony', allLoaded = colony && fleets.every(f => (f.colonists || 0) > 0);
  const flags = (f, changed) => { f.fuel = fuel; if (!changed) return; if (!allNew) f.newThisTurn = false; if (colony) f.colonists = allLoaded ? 10 * f.ships[did] : 0; };
  const pic = a.shipPic ? a.shipPic(d, a.ME) : null;
  // (the frame a pixel outside the item's rectangle, the piles from its corner: capture 069, 21 Dec 2026; the frame had been a pixel inside)
  const area = el('div', { class: 'org301', style: at20(V4 ? [55, 35, 237, 442] : [55, 11, 237, 418]) + ';border:1px solid #000;box-sizing:border-box;touch-action:none' });
  let drag = -1;
  const draw = () => {
    area.textContent = '';
    piles.forEach((n, k) => {
      const c = el('div', { class: 'pile301' + (k === drag ? ' sel' : ''), 'data-pile': k, style: `position:absolute;left:${Math.floor(k / 4) * 135}px;top:${(k % 4) * 45}px;width:135px;height:40px` });
      if (n > 0) {
        if (pic) { const cv = el('canvas', { width: 120, height: 40, style: 'position:absolute;left:15px;top:0;width:120px;height:40px' }), q = cv.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 120, 40); q.drawImage(pic, 0, 0, 120, 40); if (k !== drag) swapBW30(cv); c.append(cv); }
        c.append(raw('span', a.fmt ? a.fmt(n) : String(n), { class: 'n301' + (n > 99 ? ' cond' : ''), style: 'position:absolute;left:0;top:21px' })); // (its top 25 down the pile, capture 069)
      }
      area.append(c);
    });
  };
  const pileAt = (e) => { const r = area.getBoundingClientRect(), z = r.width / 405, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, k = Math.floor(x / 135) * 4 + Math.floor(y / 45); return x < 0 || y < 0 || k < 0 || k > 11 ? -1 : k; };
  let shift = false;
  area.addEventListener('pointerdown', (e) => { const k = pileAt(e); if (k < 0 || !piles[k]) { if (a.beep) a.beep(); return; } drag = k; shift = e.shiftKey; area.setPointerCapture(e.pointerId); draw(); });
  area.addEventListener('pointerup', (e) => {
    if (drag < 0) return;
    const k = pileAt(e);
    if (k >= 0 && k !== drag) { if (shift) { piles[k] += piles[drag]; piles[drag] = 0; } else { piles[drag]--; piles[k]++; } }
    drag = -1; draw();
  });
  const total = () => piles.reduce((x, y) => x + y, 0);
  const group = () => { const t = total(); piles.fill(0); piles[0] = t; draw(); };
  // 4.0.5's Split All (OrganizeFleets @f3804, item 8): each pile of more than one that held ships when it was pressed gives half (rounded down)
  // to the next empty pile after it, if there is one
  const split = () => { const had = piles.map(n => n > 0); for (let k = 0; k < 11; k++) { if (piles[k] < 2 || !had[k]) continue; let j = k + 1; while (j <= 11 && piles[j] !== 0) j++; if (j > 11) continue; piles[j] = Math.floor(piles[k] / 2); piles[k] -= piles[j]; } draw(); };
  const divide = () => { let t = total(); const per = Math.max(1, Math.floor(t / 12)); for (let k = 0; k < 11; k++) { piles[k] = Math.min(per, t); t -= piles[k]; } piles[11] = Math.max(0, t); draw(); };
  const apply = () => {
    fleets.forEach((f, i) => {
      if (i < 12 && piles[i] > 0) { const ch = f.ships[did] !== piles[i]; f.ships[did] = piles[i]; flags(f, ch); }
      else { const j = g.fleets.indexOf(f); if (j >= 0) g.fleets.splice(j, 1); if (a.UI.selFleet === f.id) a.UI.selFleet = null; }
    });
    for (let k = fleets.length; k < 12; k++) if (piles[k] > 0) { const nf = H().newFleet(g, a.ME, sid, false); nf.ships[did] = piles[k]; nf.newThisTurn = allNew; flags(nf, true); }
    if (a.UI.selFleet == null) { const f = g.fleets.find(x => x.owner === a.ME && x.star === sid && x.ships[did]); if (f) a.UI.selFleet = f.id; }
    a.save(); a.renderPanel(); a.draw();
  };
  const next = () => {
    apply(); a.closeModal();
    const mine = g.fleets.filter(f => f.owner === a.ME && !f.sat), i0 = mine.findIndex(f => f.ships[did] && f.star === sid);
    for (let s = 1; s <= mine.length; s++) { const f = mine[(Math.max(0, i0) + s) % mine.length]; if (f.star === sid && f.to == null && Object.keys(f.ships).length === 1 && !f.ships[did]) { a.UI.selFleet = f.id; a.renderPanel(); organize301(sid); return; } }
    if (a.beep) a.beep();
  };
  draw();
  // (4.0.5's DLOG 6060: 487 x 284, the piles from 36, Next Type, Group All, Divide All, Split All, Cancel, OK along 248)
  const B = V4 ? { w: 487, h: 284, next: [248, 16, 268, 88], group: [248, 108, 268, 174], divide: [248, 184, 268, 250], split: [248, 260, 268, 326], cancel: [248, 340, 268, 405], ok: [248, 416, 268, 474] }
    : { w: 427, h: 283, next: [249, 27, 269, 92], group: [249, 107, 269, 172], divide: [249, 187, 269, 252], cancel: [249, 264, 269, 329], ok: [249, 340, 269, 412] };
  a.modal('', dlog20(B.w, B.h, el('button', { type: 'button', class: 'ok20 def20', style: at20(B.ok) + ';min-width:0;padding:0', onclick: () => { apply(); a.closeModal(); } }, raw('span', 'OK')), /* (first: the window's focus) */ txt20('To Organize Fleets:', [0, 13, 16, 142]), pre20('•  Click and drag fleets into desired number of piles', [18, 16, 35, 363]), pre20('•  Shift-Click selects an entire pile', [35, 16, 51, 362]), area,
    ok20('Next Type', B.next, next), ok20('Group All', B.group, group), ok20('Divide All', B.divide, divide), B.split ? ok20('Split All', B.split, split) : null, ok20('Cancel', B.cancel, () => a.closeModal())),
    { cls: 'mac12 dl20w', label: 'Organize Fleets' });
  return true;
}

// 3.0.1's standard alert (StandardAlert @13030: DLOG 6140, colour 6141, 240 x 200; DITL: the line of STR# 4001 at (10, 10, 97, 230), OK at
// (160, 160) with the default ring, PICT 3020 at (110, 10)); the system beep. On a colour screen DLOG 6141 draws the colour guy (4.0.5 in
// SheepShaver on Mac OS 9, 6 Dec: 405c-stdalert), unlike the ALRTs, which draw the black-and-white PICT 3020. 3.0.1 the same: StandardAlert
// asks DLOG 6140 + (depth > 4) (@13040-1304c), the resources 4.0.5's byte for byte; the skin's p3020 is the screen's (b&w on mac3 / mac4)
// 3.0.1F has the same windows with a taller text, the picture and OK lower: DLOG 6140 (5, 10, 124, 231), 6141 in colour (4, 10, 119, 228). A French game takes them, and so do words the
// English box can't hold (none of 3.0.1's or 4.0.5's own: 1.2's words in this skin, or a translation), 25 Dec 2026
const STD301 = [[10, 10, 97, 230], [110, 10, 184, 84], [160, 160, 180, 218]], STD301F = COLOUR3 ? [[4, 10, 119, 228], [122, 9, 196, 83], [172, 159, 192, 217]] : [[5, 10, 124, 231], [123, 10, 197, 84], [173, 160, 193, 218]];
const tooLong301 = (b) => { const t = b.querySelector('.dt20'); return !!t && t.scrollHeight > t.clientHeight + 1; };
function std301(text, done, inferred) { // (inferred: the screen's id on the master list of uncaptured screens, docs/missing-screenshots.md: the "i")
  text = say301(text);
  const a = A(), el = a.el, im = a.IMG['dos:p3020'], place = (R) => [...back.querySelectorAll('.dt20, .dl20 img, .ok20')].forEach((n, i) => { const [t, l, b, r] = R[n.matches('.dt20') ? 0 : n.matches('img') ? 1 : 2]; Object.assign(n.style, { top: t + 'px', left: l + 'px', height: b - t + 'px', width: r - l + 'px' }); });
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } } },
    el('div', { class: 'win small alert notitle mac12 dl20w', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': text },
      dlog20(240, 200, txt20(text, STD301[0]), im ? el('img', { src: im.src, alt: '', style: at20(STD301[1]) + ';image-rendering:pixelated' }) : null,
        el('button', { type: 'button', class: 'ok20 def20', style: at20(STD301[2]) + ';min-width:0;padding:0', onclick: () => close() }, raw('span', 'OK')))));
  const close = () => { back.remove(); if (done) done(); };
  document.body.append(back); if (lang() === 'fr' || tooLong301(back)) place(STD301F); back.querySelector('button').focus();
  if (inferred && a.markInferred) a.markInferred(back.querySelector('.win'), inferred);
  if (a.beep) a.beep();
  return back;
}
// DLOG 6030 "List of All Fleets" (ListAllFleets @13311a, InitFleetsList @133378, MakeListFleetsStr @1336e8; 486 x 296, DITL 6030: the heading at
// (2, 13), the list at (26, 13, 252, 468) less its scroll bar, the Sort By menu CNTL 6030 (MENU 6030 "Ship Power", "Ship Class") at (265, 13),
// Go To Fleet (264, 260), OK (264, 364, default)). Your fleets but satellites, in the order of the fleet records, then swap-sorted: Ship Power
// (each fleet's ships times its design's power, CalcShipPower's +0x7a: rs.shipPower), the strongest first; Ship Class (scout, fighter, colony
// ship), the lower first. Ship Power when it opens; the first row picked. A row: STR# 4000.24-27, "%s stationed at %s.", "%s leaving %s for %s
// to arrive in %d.", "%s to arrive at %s in %d.", "%s marooned at %s." (FleetStuck), the year being this year plus ten a turn left (the patch:
// the game's years per turn, 'listYears'). Go To Fleet: a fleet in hyperspace gets the standard alert 4001.14; else its star is selected,
// the fleet made the star's fleet and the map centred on it. Jake's capture 068.
function fleets301() {
  const a = A(), el = a.el, g = G(), rs = H().rules(g), S4 = STR301(4000), CL = ['scout', 'fighter', 'colony', 'satellite'];
  const mine = g.fleets.filter(f => f.owner === a.ME && !f.sat);
  const design = (f) => { const k = Object.keys(f.ships || {}).find(x => f.ships[x] > 0); return a.me().designs.find(d => String(d.id) === k) || {}; };
  const cls = (f) => { const i = CL.indexOf(design(f).type); return i < 0 ? 9 : i; };
  const count = (f) => Object.values(f.ships || {}).reduce((x, y) => x + y, 0);
  const power = (f) => count(f) * (rs.shipPower ? rs.shipPower(g, design(f)) : 0);
  const list0 = mine.filter(f => cls(f) !== 3);
  const sorted = (mode) => { const L = list0.slice(); for (let i = 0; i < L.length - 1; i++) for (let j = i + 1; j < L.length; j++) if (mode === 1 ? power(L[i]) < power(L[j]) : cls(L[j]) < cls(L[i])) { const t = L[i]; L[i] = L[j]; L[j] = t; } return L; };
  const yr = (t) => H().fixed(g, 'listYears') ? H().arrivalYear(g, t) : g.year + t * 10;
  const turns = (f) => Math.ceil((f.dist - (f.prog || 0)) / H().fleetSpeed(g, f) - 1e-9);
  const line = (f) => {
    const d = H().fleetText(g, f), st = (i) => g.stars[i].name;
    if (stuck(f)) return fill(S4[26] || '%s marooned at %s.', d, st(f.star));
    if (f.to != null) return fill(S4[25] || '%s to arrive at %s in %d.', d, st(f.to), yr(turns(f)));
    if (f.dest != null) return fill(S4[24] || '%s leaving %s for %s to arrive in %d.', d, st(f.star), st(f.dest), yr(Math.ceil(H().starDist(g, f.star, f.dest) / H().fleetSpeed(g, f) - 1e-9)));
    return fill(S4[23] || '%s stationed at %s.', d, st(f.star));
  };
  let mode = 1, list = sorted(mode), cur = 0;
  const box = el('div', { class: 'lst301', role: 'listbox', 'aria-label': 'List of All Fleets', style: at20([27, 14, 251, 452]) });
  const show = () => { box.textContent = ''; list.forEach((f, i) => box.append(raw('div', line(f), { class: 'li301' + (i === cur ? ' sel' : ''), role: 'option', 'aria-selected': i === cur ? 'true' : 'false', onclick: () => { cur = i; show(); }, ondblclick: () => { cur = i; go(); } }))); if (LOC()) requestAnimationFrame(() => { for (const t of box.children) if (t.scrollWidth > t.clientWidth) { const k = (t.clientWidth - 2) / t.scrollWidth; Object.assign(t.style, { width: `${t.scrollWidth}px`, boxSizing: 'border-box', transform: `scaleX(${k})`, transformOrigin: 'left' }); } }); }; // (a language the program never had: a longer line narrowed to fit)
  const go = () => {
    const f = list[cur]; if (!f) return;
    a.closeModal(); // (the list goes first, then the alert over the map: ListAllFleets disposes the dialog before StandardAlert; 3.0.1 and 4.0.5 in SheepShaver, 6 Dec)
    if (f.to != null || f.star == null) { std301(STR301(4001)[13] || FLEET_LINES.en.hyper); return; } a.UI.sel = f.star; a.UI.selFleet = f.id; a.centerOn(f.star); a.renderPanel(); a.draw();
  };
  const M = (window.HOLANG && HOLANG.mac301En && HOLANG.mac301En.MENU && HOLANG.mac301En.MENU['6030']) || [0, 'Ship Power', 'Ship Class'];
  // (the pop-up menu's title, "Sort By:", is drawn inside the control's rectangle at its left, as capture 068 shows; the box after the title's 64
  // pixels, CNTL 6030's max, from 77: 21 Dec 2026, it had been at 80)
  const sel = el('select', { 'aria-label': 'Sort By', style: at20([265, 77, 285, 212]), onchange: (e) => { mode = +e.target.value; list = sorted(mode); cur = 0; show(); } },
    el('option', { value: 1 }, M[1]), el('option', { value: 2 }, M[2]));
  show();
  a.modal('', dlog20(486, 296, txt20('List of All Fleets:', [2, 13, 22, 145]), txt20('Sort By:', [266, 12, 284, 78]) /* (the CDEF's title, capture 068: as Build's Class:) */, el('div', { style: at20([26, 13, 252, 468]) + ';border:1px solid #000;box-sizing:border-box' }), box, V3 ? listBar20(box, [26, 452, 252, 468], 16) : null, sel,
    ok20('Go To Fleet', [264, 260, 284, 342], go),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([264, 364, 284, 446]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'OK'))),
    { cls: 'mac12 dl20w', label: 'List of All Fleets' });
  return true;
}

// 3.0.1's ALRT 3230 (EndTurnMenuCall @120da4: 286 x 190; DITL 3230 "Continue" (145, 188, default), "Wait" (145, 110), PICT 3020 at
// (99, 13), "^0, do you want to play alone, or wait for more humans to join?" (13, 13, 63, 278), "(Computer Opponents: ^1)" (64, 13)):
// asked when the year-2000 turn is done, with fewer than two humans, until it is answered Continue (the header's +6 byte, -1 till then).
// Wait leaves the game unupdated (CheckTurnDone's +6 test), so End Turn asks again. Jake's captures 015 and 166.
// (With two humans or more the program asks ALRT 3070 instead, when the last one is done: the remake's hot seat has its own hand-over.)
function playAlone301(g, go) {
  const a = A(), el = a.el, im = V3 ? { src: BW3020() } : a.IMG['dos:p3020'], me = a.me(), comps = g.players.filter(p => !p.human).length;
  const pic = im ? el('img', { src: im.src, alt: '', style: at20([99, 13, 173, 87]) + ';image-rendering:pixelated' }) : null;
  a.modal('', dlog20(286, 190, pic, txt20(LOC() ? a.tl('%s, do you want to play alone, or wait for more humans to join?', me.name) : `${me.name}, do you want to play alone, or wait for more humans to join?`, [13, 13, 63, 278]), txt20(LOC() ? a.tl('(Computer Opponents: %s)', String(comps)) : `(Computer Opponents: ${comps})`, [64, 13, 84, 264]),
    ok20('Wait', [145, 110, 165, 168], () => a.closeModal()),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([145, 188, 165, 257]) + ';min-width:0;padding:0', onclick: () => { g.alone301 = true; a.closeModal(); go(); } }, raw('span', 'Continue'))),
    { cls: 'mac12 dl20w', label: 'Play alone?' });
}

// ALRT / DITL 3210 (ForceEndTurn @122382, 335 x 210): PICT 3020 at (117, 13), the two paragraphs at (13, 13) and (52, 13), "Wait" at (143, 117) and "Force End" (default) at (143, 222);
// the words are the ruleset's (rs.forceEndTurn.ask, the paragraphs split at the blank line). The second alert (3220, "the file was busy") has no cause in a page.
function forceEnd20(text, go) {
  const a = A(), el = a.el, im = V3 ? { src: BW3020() } : a.IMG['dos:p3020'], [p1, p2] = String(text).split('\n\n');
  const pic = im ? el('img', { src: im.src, alt: '', style: at20([117, 13, 191, 87]) + ';image-rendering:pixelated' }) : null;
  a.modal('', dlog20(335, 210, pic, raw('span', p1, { class: 'dt20', style: at20([13, 13, 46, 327]) }), raw('span', p2 || '', { class: 'dt20', style: at20([52, 13, 92, 328]) }),
    el('button', { type: 'button', class: 'ok20', style: at20([143, 117, 163, 194]) + ';min-width:0;padding:0', onclick: () => a.closeModal() }, raw('span', 'Wait')),
    el('button', { type: 'button', class: 'ok20 def20', style: at20([143, 222, 163, 299]) + ';min-width:0;padding:0', onclick: () => { a.closeModal(); go(); } }, raw('span', 'Force End'))), { cls: 'mac12 dl20w', label: 'Force End Turn' });
  return true;
}

// DLOG 4040 "Vitesse des batailles…" (doBattleSpeedDialog @120c48: 265 x 168; DITL 4040: "Vitesse des batailles:" at (26, 13),
// "Rapide" (27, 46), the slider CNTL 4040 (84, 46, 214, 62; 4 to 60 ticks a shot: the CNTL says 10, the code sets 4, @120c8c, and 2.0.1's @1226a0), "Lente" (215, 46), the value's text at 295,
// outside the window, "Animation complète" (26, 74), OK (186, 116, 244, 136)); Stup +0x4e and +0x48
function battleSpeed12() {
  const a = A(), el = a.el, P = a.Prefs, O = (H().rules(G()).options || {}).battleSpeed || { min: 4, max: 60, def: 30 };
  if (!own()) return a.openPrefs();
  if (V2) { // (2.0.1's DLOG 4040 as its Auto Play and Polling Time: DITL 4040, a real scroll bar; it stood here as 1.2's, with a slider. 26 Dec 2026)
    const v0 = P.battleSpeed != null && P.battleSpeed >= O.min && P.battleSpeed <= O.max ? P.battleSpeed : O.def, sb = sbar405([47, 59, 63, 189], { min: O.min, max: O.max }, v0), cb = el('input', { type: 'checkbox', checked: P.fullAnim !== false ? 'checked' : false });
    sb.cv.setAttribute('aria-label', 'Battle Speed');
    a.modal('', dlog20(265, 168, txt20('Battle Speed:', [13, 13, 31, 108]), txt20('Fast', [47, 27, 63, 59]), sb.cv, txt20('Slow', [47, 191, 63, 236]),
      el('label', { class: 'chk20', style: at20([74, 27, 92, 243]) + ';display:flex;align-items:center;gap:4px' }, cb, raw('span', 'Fully Animated Battles')),
      okD20('OK', [116, 186, 136, 244], () => { P.battleSpeed = sb.v; P.fullAnim = cb.checked; a.savePrefs(); a.closeModal(); })), { cls: 'mac12 dl20w', label: 'Battle Speed' }); sb.draw();
    return;
  }
  const fr = lang() === 'fr', W = fr ? ['Vitesse des batailles:', 'Rapide', 'Lente', 'Animation complète', 'OK'] : ['Battle Speed:', 'Fast', 'Slow', 'Fully Animated Battles', 'OK'];
  const v = P.battleSpeed != null && P.battleSpeed >= O.min && P.battleSpeed <= O.max ? P.battleSpeed : O.def;
  const at = (l, t, w, h) => `position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
  const sl = el('input', { type: 'range', min: O.min, max: O.max, value: v, style: at(84, 46, 130, 16), 'aria-label': W[0] });
  const cb = el('input', { type: 'checkbox', checked: P.fullAnim !== false ? 'checked' : false });
  const ok = () => { P.battleSpeed = +sl.value; P.fullAnim = cb.checked; a.savePrefs(); a.closeModal(); };
  const box = el('div', { class: 'bs12', style: 'position:relative;width:265px;height:168px' },
    raw('span', W[0], { style: at(26, 13, 155, 17) }), raw('span', W[1], { style: at(27, 46, 57, 14) }), sl, raw('span', W[2], { style: at(215, 46, 45, 16) }),
    el('label', { style: at(26, 74, 216, 18) + ';display:flex;align-items:center;gap:4px' }, cb, raw('span', W[3])),
    el('button', { onclick: ok, style: at(186, 116, 58, 20) + ';min-width:0;padding:0' }, raw('span', W[4])));
  a.modal('', box, { cls: 'mac12 bs12w', label: W[0] });
}

// DLOG 4050 (NameAStar @120a04: a dialog box with no title, 281 x 217; DITL 4050: the two lines at (9, 6) and (9, 45), the
// "(Si vous ne voulez pas…)" line at (9, 82), a picture item for PICT 3000 at (10, 118), which 1.2F's file hasn't got (its colour
// pictures were in a file of their own; only 3500 and up are here), so nothing, "Nouveau nom d'étoile:" at (95, 119), the field
// (97, 144, 187, 160) and OK (196, 179, 254, 199); no Cancel)
function nameStarLayout(f, o) {
  if (!own()) return false;
  const a = A(), el = a.el, NS = o.NS, at = (l, t, w, h) => `position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
  o.inp.setAttribute('style', at(97, 144, 90, 16) + ';box-sizing:border-box;padding:0 2px');
  o.err.setAttribute('style', at(97, 162, 180, 14) + ';margin:0;font-size:10px');
  // 1.2's dialog has no Cancel (its hint says: OK with the name blank, to name no star), but the classic form ignores a blank name and relies on its Cancel
  // button, which is removed below: the form was never dismissable without a name (found by playing a win to its end). A blank OK presses that Cancel's own
  // handler, as the classic window's Cancel does (the "no longer asking" record included).
  const decline = f.querySelector('button[type=button]');
  f.addEventListener('submit', (e) => { if (!o.inp.value.trim() && decline) { e.preventDefault(); e.stopImmediatePropagation(); decline.click(); } }, true);
  f.innerHTML = '';
  f.setAttribute('style', 'position:relative;width:281px;height:217px');
  // (4.0.5's DITL 4050 words: its rules give none of their own)
  const T4 = V4 || (V3 && LOC()) ? ['You won the game, so you get to name a star.', 'Star names must be 2 to 7 characters long. ', '(If you’d rather not name a star, click “OK” with the name blank.)', 'New Star Name:'] : null;
  f.classList.add('dl20'); // (3.0.1's DLOG 4050 is 4.0.5's: Jake's 3.0.1 shot 151; 1.2F's and 2.0.1's the same box: until 26 Dec 2026 they had the page's own window, with a close box and room to spare)
  f.append(raw('p', T4 ? T4[0] : NS.text, { style: at(9, 6, 265, 35) + ';margin:0' }), raw('p', T4 && (NS.min === 2 || !NS.rule) ? T4[1] : NS.rule || '', { style: at(9, 45, 263, 34) + ';margin:0' }),
    raw('p', T4 ? T4[2] : NS.hint || '', { style: at(9, 82, 263, 34) + ';margin:0' }),
    V2 || V3 || V4 ? el('img', { src: V4 || V3 ? (a.IMG['dos:p3500'] || {}).src : window.HOMAC2_COLOUR ? 'assets/skins/mac2/sprites/p3500.png' : (a.IMG['dos:p3500'] || {}).src, // (4.0.5: PICT 3500 drawn by DRAWBWCOLORGOODGUY, shot 164) // (the colour game shows the black and white sketch too: the colour pictures' file has no 3500, shot105)
       alt: '', style: at(10, 118, 74, 74) + ';image-rendering:pixelated' }) : null, // (2.0.1's DITL 4050 item 4: PICT 3500 at (118, 10, 192, 84))
    raw('span', T4 ? T4[3] : NS.label || '', { style: at(95, 119, 150, 16) }), o.inp, o.err,
    el('button', { type: 'submit', class: 'ok20 def20', style: at(196, 179, 58, 20) + ';min-width:0;padding:0' }, raw('span', NS.ok || 'OK')));
  [...f.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent === 'null') n.remove(); }); // (1.2 has no picture there: append wrote its null as the word "null", 17 Dec 2026)
  { // (Chicago 12 with its 16-pixel lines; the field a plain box 3 pixels round its DITL rect (97, 144, 187, 160): shot 164)
    f.querySelectorAll('p, span:not(button span)').forEach(q => { q.style.font = "15px/16px 'Mac Chicago 12', Chicago, sans-serif"; });
    o.inp.setAttribute('style', at(94, 141, 96, 22) + ";box-sizing:border-box;padding:0 3px;border:1px solid #000;border-radius:0;background:#fff;color:#000;font:15px/16px 'Mac Chicago 12', Chicago, sans-serif;outline:none");
  }
  if (V3) french301(f, 281, 217); // (4.0.5's window is the same)
  return 'mac12 dl20w'; // (4.0.5 and 3.0.1: the dialog frame and place of every 4.0.5 dialog)
}

// Modern conveniences: Space answers a box of words and buttons as Return does (js/skins/classic/ui.js, T.spaceBox; Crossover 70, 30 Dec 2026). The box is the front window when it has a
// default button (or only one) and nothing to fill in, pick or drag; not a battle, which has its own keys. When the keyboard isn't in it, the box takes it, and Return and Space press the default
function spaceBox12() {
  const w = [...document.querySelectorAll('.scrim')].pop(), box = w && w.querySelector('.win'); if (!box || w.querySelector('input, select, textarea, canvas, [role=listbox], [role=option], [role=slider], [role=radio], [role=checkbox], [role=scrollbar], [contenteditable]')) return null;
  const bs = [...w.querySelectorAll('button')].filter(b => !b.disabled && !b.matches('.close, .whyb') && b.getClientRects().length), def = bs.find(b => b.matches('.def20, .def12')) || (bs.length === 1 ? bs[0] : null); if (!def) return null;
  if (!w.contains(document.activeElement)) {
    if (!box._sp12) { box._sp12 = true; box.tabIndex = -1; box.style.outline = 'none'; box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === box && !e.repeat) { e.preventDefault(); e.stopPropagation(); def.click(); } }); }
    box.focus({ preventScroll: true });
  }
  return box;
}

// ---------- a route line (StarLine @c70c4, 2.0.1 @c70a8; MakeArrowRegion @12da0, 2.0.1 @12d70) ----------
// A region from star centre to star centre, 2 pixels wide, with an open arrow head at an end the fleet can reach (the far end when it can get there, the near one too when it can come
// back); its corners turned by whole degrees with sines and cosines in hundredths (the 'MaTh' tables, DOS 2.0's slips and all), each cut off. White (PaintRgn after ForeColor 30), in qd.gray when the
// fleet can't get there (every other pixel white, the others black). The distance in white on a black box beside the middle, moved by the angle, always there, under the line. One of the
// program's pixels is one of the map's; the remake's closer zooms are in proportion. Of 23 lines in the running 1.2F and 2.0.1 every pixel matched but two of one line, 26 Dec 2026 (the private repo's
// audit/mac-2.0.1/drag-line-2026-12-26 and audit/mac-1.2F/drag-line-2026-12-26). Until then the heads and the number were twice their size.
const TRIG12 = { s: { 30: 49, 90: 99, 150: 50, 210: -49, 270: -99, 330: -50 }, c: { 60: 50, 120: -49, 180: -99, 240: -50, 300: 49 } };
const sin12 = (a) => TRIG12.s[a] || Math.trunc(Math.sin(a * Math.PI / 180) * 100), cos12 = (a) => TRIG12.c[a] || Math.trunc(Math.cos(a * Math.PI / 180) * 100);
// (PtToAngle, the Mac's own: whole degrees clockwise from straight up. AngleFromSlope takes the first degree whose tangent is no less than the slope less 500/65536: read in the ROM the captures ran on)
function angle12(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1; if (!dy) return dx < 0 ? 270 : dx ? 90 : 0;
  const s = Math.abs(dx / dy) - 500 / 65536; let a = 0; while (a < 90 && Math.tan(a * Math.PI / 180) < s) a++;
  return (dy < 0 ? (dx >= 0 ? a : 360 - a) : dx > 0 ? 180 - a : 180 + a) % 360;
}
const LABEL12 = (a) => (a < 0x17 || a > 0x152 ? [5, 5] : a < 0x44 ? [5, 10] : a < 0x71 ? [0, -3] : a < 0x9e ? [2, -3] : a < 0xcb ? [5, 5] : a < 0xf8 ? [5, 10] : a < 0x125 ? [0, -3] : [2, -3]);
function legRegion12(x1, y1, x2, y2, ok, back) { // the region's pixels as [x, y, how many] runs
  const a = angle12(x1, y1, x2, y2), L = Math.trunc(Math.trunc(Math.hypot(x2 - x1, y2 - y1)) / 2), mx = Math.trunc((x1 + x2) / 2), my = Math.trunc((y1 + y2) / 2);
  let up = ok, dn = ok && back, b = a; if (a === 90 || a === 180) [up, dn] = [dn, up]; if (a === 180 || a === 270) b -= 180;
  const turn = b === 90; if (turn) b = 0;
  const P = [[1, L - 2], [1, 2 - L]];
  if (up) P.push([12, 10 - L], [14, 8 - L], [0, -L], [-14, 8 - L], [-12, 10 - L]);
  P.push([-1, 2 - L], [-1, L - 2]);
  if (dn) P.push([-12, L - 10], [-14, L - 8], [0, L], [14, L - 8], [12, L - 10]);
  const c = cos12(b), s = sin12(b), Q = P.map(([x, y]) => { const p = [Math.trunc((x * c - y * s) / 100), Math.trunc((x * s + y * c) / 100)]; return turn ? [p[1], p[0]] : p; });
  // (where an edge crosses a row, as QuickDraw puts it into a region: by its slope's way and whether it is nearer upright or level)
  const cross = (t, u, y) => { const dx = u[0] - t[0], dy = u[1] - t[1], m = dx / dy, j = y - t[1]; return t[0] + (dx > 0 && dx <= dy ? Math.floor((j + 1.5) * m + 0.499) : dx < 0 && -dx > dy ? Math.floor((j + 0.5) * m + 1.5 + 1e-9) : Math.floor((j + 0.5) * m + 0.5 + 1e-9)); };
  const runs = [], ys = Q.map(p => p[1]);
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    const X = [];
    Q.forEach((p, i) => { const r = Q[(i + 1) % Q.length], [t, u] = p[1] < r[1] ? [p, r] : [r, p]; if (y >= t[1] && y < u[1]) X.push(cross(t, u, y)); });
    X.sort((g, h) => g - h);
    for (let i = 0; i + 1 < X.length; i += 2) if (X[i + 1] > X[i]) runs.push([mx + X[i], my + y, X[i + 1] - X[i]]);
  }
  return { runs, a, mx, my };
}
// a star's cell on the map: its corner and the pixels it is wide (the program's four zooms), and k, the size of a pixel (the closer zooms, the remake's, in proportion)
function cell12(x, y, u) { const z = u < 7.5 ? 6 : u < 10.5 ? 9 : u < 14.5 ? 12 : 17; return { z, k: z === 17 ? u / 17 : 1, h: Math.round(x - u / 2), v: Math.round(y - u / 2) }; }
function starLine(cx, d) {
  const u = A().UI.view.s / LY, p = cell12(d.x1, d.y1, u), q = cell12(d.x2, d.y2, u), k = p.k, half = Math.trunc(p.z / 2), at = (c) => [Math.round(c.h / k) + half, Math.round(c.v / k) + half];
  const [x1, y1] = at(p), [x2, y2] = at(q); if (x1 === x2 && y1 === y2) return true;
  const r = legRegion12(x1, y1, x2, y2, !!d.ok, !!d.round);
  const box = (x, y, w, h) => { const X = Math.round(x * k), Y = Math.round(y * k); cx.fillRect(X, Y, Math.round((x + w) * k) - X, Math.round((y + h) * k) - Y); };
  cx.save(); cx.imageSmoothingEnabled = false;
  const t = d.dist != null ? String(d.dist) : d.turns != null ? String(d.turns) : null; // (MapLine passes the leg's distance)
  if (t != null) {
    cx.font = G9; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.letterSpacing = '0px';
    const [ox, oy] = LABEL12(r.a), x = r.mx + ox, y = r.my + oy;
    cx.fillStyle = '#000'; box(x, y - 11, Math.round(cx.measureText(t).width) + 4, 11);
    cx.fillStyle = '#fff'; cx.save(); cx.translate(Math.round((x + 3) * k), Math.round((y - 2) * k)); cx.scale(k, k); cx.fillText(t, 0, 0); cx.restore();
  }
  cx.fillStyle = d.ok ? '#fff' : '#000'; for (const [x, y, w] of r.runs) box(x, y, w, 1);
  if (!d.ok) { cx.fillStyle = '#fff'; for (const [x, y, w] of r.runs) for (let i = 0; i < w; i++) if (!((x + i + y) & 1)) box(x + i, y, 1, 1); }
  cx.restore();
  return true;
}
// ---------- a star on the map (DrawOneBWStarSubProc @c38ce, DrawOneColorStarSubProc @c33a6; 2.0.1 @c391a, @c3414) ----------
// From the corner of the star's cell: at 17 the 32 x 32 picture 7 up and left, and the ring round the selected star (PICT 502, 500 in colour) 12 left and 9 up of it; at 12 and 9 the program's own
// 16 x 16 picture 1 up and left, and the small ring (503, 501) 5 out all round. A fleet of yours there: in black and white a 5 x 5 square of qd.gray, in colour the ship, icon 3114.
// Satellites: FrameOval on the picture's square. The name in white Geneva 9, centred under the picture, condensed at 9. At 6 a star is a grey circle in its cell, the selected one in a grey frame 3 out
// (2 in colour, where it is white and the star's own colour: SetPlanetTypesForStar @a2f92). The stars at all four zooms matched the running 1.2F and 2.0.1 in black and white to the pixel (one
// pixel of one picture aside), 26 Dec 2026; the colour at 17 Jake's captures of 2.0.1; the colour at the smaller zooms is from the code. Until then the pictures were 44 pixels wide in place of 32.
const RING32 = [[12, 0, 4, 1], [9, 1, 3, 1], [7, 2, 2, 1], [6, 3, 2, 1], [5, 4, 1, 1], [4, 5, 1, 1], [3, 6, 1, 1], [2, 7, 2, 1], [2, 8, 1, 1], [1, 9, 1, 3], [0, 12, 1, 4]];
const RING16 = [[5, 0, 3, 1], [3, 1, 2, 1], [2, 2, 2, 1], [1, 3, 2, 1], [1, 4, 1, 1], [0, 5, 1, 3]]; // (the top left quarter; the others mirrored)
const DOT6 = [[1, 4], [0, 6], [0, 6], [0, 6], [0, 6], [1, 4]];
const STARRGB20 = [[0x1f21, 0xb793, 0x1431], [0xdd6b, 0x08c2, 0x06a2], [0x7ffe, 0, 0], [0x7fff, 0x8000, 0x7fff], [0, 0, 0xd400], [0, 0, 0]];
const starIdx20 = (n) => (n >= 2000 ? 4 : n === 1007 || n === 1008 ? 5 : n === 1009 ? 4 : n >= 1004 && n <= 1006 ? 3 : n % 500 === 0 ? 0 : n % 500 === 1 ? 1 : 2);
const star12 = () => !V3 && !window.HOMAC10 && own();
function starRect12(x, y, u) { const c = cell12(x, y, u); return c.z === 17 ? { ...c, x: c.h - Math.round(7 * c.k), y: c.v - Math.round(7 * c.k), w: Math.round(32 * c.k), n: 32 } : c.z === 6 ? { ...c, x: c.h, y: c.v, w: 6, n: 6 } : { ...c, x: c.h - 1, y: c.v - 1, w: 16, n: 16 }; }
function drawStar12(cx, i) {
  const r = starRect12(i.x, i.y, i.view.s / LY), k = r.k, col = !!(V2 && window.HOMAC2_COLOUR), IMG = i.IMG, K = (n) => Math.round(n * k), base = String((i.look && i.look.base) || '');
  const grey = (x, y, w, h, on, off) => { const X = Math.round(x / k), Y = Math.round(y / k); cx.fillStyle = off; cx.fillRect(x, y, K(w), K(h)); cx.fillStyle = on; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if ((X + a + Y + b) & 1) cx.fillRect(x + K(a), y + K(b), K(a + 1) - K(a), K(b + 1) - K(b)); };
  cx.save(); cx.imageSmoothingEnabled = false;
  if (r.n === 6) {
    const m = col && i.sel && /:i(\d+)$/.exec(base), on = m ? css8(STARRGB20[starIdx20(+m[1])]) : '#fff', off = m ? '#fff' : '#000', o = col ? 2 : 3;
    DOT6.forEach(([x, w], y) => grey(r.x + x, r.y + y, w, 1, on, off));
    if (i.sel) { const w = 6 + 2 * o, X = r.x - o, Y = r.y - o; grey(X, Y, w, 1, on, off); grey(X, Y + w - 1, w, 1, on, off); grey(X, Y + 1, 1, w - 2, on, off); grey(X + w - 1, Y + 1, 1, w - 2, on, off); }
    cx.restore(); return 'all';
  }
  const big = r.n === 32, ring = i.sel && (IMG['dos:p' + (big ? 502 : 503)] || IMG['dos:d' + (big ? 500 : 501)]);
  if (ring && ring.width) cx.drawImage(ring, r.x - (big ? K(12) : 5), r.y - (big ? K(9) : 5), big ? K(56) : 26, big ? K(51) : 26);
  const small = !big && /:i\d+$/.test(base) && IMG[base.replace(/:i(\d+)$/, ':s$1')], im = small || (i.look && i.look.pic) || IMG[base];
  if (small && !col) { cx.fillStyle = '#000'; cx.fillRect(r.x, r.y, 16, 16); } // (LoadDrawBWIcon @12848: the small picture's whole square is black where the picture isn't white, over the ring)
  if (im && im.width) { if (im.width > r.w * 1.01 && im !== small) cx.imageSmoothingEnabled = true; cx.drawImage(im, r.x, r.y, r.w, r.w); cx.imageSmoothingEnabled = false; }
  const mine = i.G.fleets.filter(f => f.star === i.s.id && f.to == null && f.owner === i.ME);
  if (mine.some(f => !f.sat)) {
    const ship = col && (IMG['dos:s3114'] || IMG['dos:i3114']);
    if (ship && ship.width) cx.drawImage(ship, r.x + r.w - (big ? K(5) : 9), r.y - (big ? K(10) : 8), K(16), K(16));
    else if (big) grey(r.x + r.w, r.y - K(5), 5, 5, '#fff', '#000'); else grey(r.x + 13, r.y - 2, 5, 5, '#fff', '#000');
  }
  cx.fillStyle = '#fff';
  if (mine.some(f => f.sat)) for (const [x, y, w, h] of big ? RING32 : RING16) for (const [X, Y] of [[x, y], [r.n - x - w, y], [x, r.n - y - h], [r.n - x - w, r.n - y - h]]) cx.fillRect(r.x + K(X), r.y + K(Y), K(X + w) - K(X), K(Y + h) - K(Y));
  cx.font = G9; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.letterSpacing = '0px';
  const thin = r.z === 9, w = Math.round(cx.measureText(i.s.name).width) - (thin ? i.s.name.length : 0);
  cx.letterSpacing = thin ? '-1px' : '0px'; cx.fillText(i.s.name, r.x + Math.round(r.w / 2) - Math.trunc(w / 2), r.y + r.w + 8);
  cx.restore(); return 'all';
}

// ---------- the map window's boxes as 1.2 draws them (MapWinProc; the rects from the program's initial data: planet 0,0-226,68,
// fleets 0,70-226,132, totals 0,132-226,166, then the players' icons 0-67 and the budget bars 79-214 down to the foot; the
// Tech Spending window, 228 x 80, sits under the map window's left: Stup 1000 +0xa). Drawn in the window's font, Geneva 9,
// at the panel's width (226 pixels to it), as canvases: the planet box (DrawPlanetRect @c4334), the totals (DrawIncomeRect
// @c3f70) and the technology window (UpdateTechWin @1400f0); the vertical bars are DrawVBarControl @c0164 and DoVBarClick
// @c0446: an axis 50 high with ten ticks (linear for a colony, the log table for the technologies), bars 18 wide 27 apart
// on a base line, each name centred under its bar (the technologies' every other one 10 lower), a finished part's bar empty
// and a click on it the system beep; a drag sets the share and spreads the rest over the others in proportion. ----------
// (the Mac's own bitmap Geneva 9, Geneva 9 Bold and Chicago 12, as the DOS 2.0 program carries them: js/skins/dos/style.css's faces, 12 and 15
// pixels to the em for one font pixel to one of the Mac's; a browser without them draws with the fallbacks)
const G9 = "12px 'Mac Geneva 9', Geneva, Verdana, sans-serif", G9B = "12px 'Mac Geneva 9 Bold', Geneva, Verdana, sans-serif", SYS12 = "15px 'Mac Chicago 12', Chicago, Charcoal, Geneva, sans-serif";
try { if (document.fonts) Promise.all([G9, G9B, SYS12].flatMap(f => [document.fonts.load(f), document.fonts.load(f, '€')])).then(() => { const a = A(); if (a && a.G && a.renderPanel) a.renderPanel(); }).catch(() => {}); } catch (e) { /* (the fallbacks) */ }
function qdCanvas(w, h, label) { // a box drawn at twice its pixels, as wide as the panel
  let lastR = null;
  const K = QK(), c = A().el('canvas', { class: 'qd12', width: w * K, height: h * K, role: 'img', 'aria-label': label || '' });
  c.style.aspectRatio = w + ' / ' + h; c.dataset.k = String(K);
  // (a finger's moves on a pane are its own (the bars, the lists' arrows): consumed, so Chromium starts no scroll gesture. Let go while still
  // moving, as a flick, it took the drag for a fling (touch-action: none notwithstanding) and swallowed the next tap to stop it: End Turn's,
  // real-play at the iPad size, docs/status-301.md (a3b). On the canvas itself: a drag replaces the pane, and an event aimed at a node out of
  // the page never reaches the document. 22 Dec 2026)
  c.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  const x = c.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0); if (!V3 && !window.HOMAC10) x.imageSmoothingEnabled = false; /* (the program's pictures came out blurred: Build Ships' types, the faces) */ x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 1;
  const api = {
    c, x,
    text(t, h0, v, font, o) { t = loc(t); if (t.includes && t.includes('€')) t = t.replace(/\u00a0/g, ' '); /* (these fonts' no-break space is a missing letter's width) */ c.dataset.t = (c.dataset.t ? c.dataset.t + '\n' : '') + t; /* (what the box says, for a reader or a test: the canvas has no text of its own) */ x.font = font || G9; x.letterSpacing = o && o.cond ? '-1px' : '0px'; x.fillStyle = (o && o.color) || '#000'; const w0 = x.measureText(t).width; const room = o && o.fit ? o.fit : LOC() && o ? o.max || (o.right != null ? o.right : 0) : 0; if (room && w0 > room) { /* (a word of the languages the program never had, too long for its place: its letters closer, as the program condenses a list's line, then narrower) */ x.letterSpacing = '-1px'; const k = Math.min(1, room / x.measureText(t).width); x.save(); x.translate(Math.round(o.right != null ? o.right - x.measureText(t).width * k : o.center != null ? o.center - x.measureText(t).width * k / 2 : h0), 0); x.scale(k, 1); if (o.shadow) { x.fillStyle = o.shadow; x.fillText(t, 1, v + 1); x.fillStyle = o.color || '#000'; } x.fillText(t, 0, v); x.restore(); x.letterSpacing = '0px'; return room; } const at = o && o.right != null ? o.right - w0 : o && o.center != null ? o.center - Math.trunc(w0 / 2) : h0; if (o && o.shadow) { /* (drawn first one pixel down and right in the shadow's colour, then in its own: 4.0.5's panes) */ x.fillStyle = o.shadow; x.fillText(t, at + 1, v + 1); x.fillStyle = o.color || '#000'; } x.fillText(t, at, v); x.letterSpacing = '0px'; return w0; },
    width(t, font) { x.font = font || G9; return x.measureText(loc(t)).width; },
    hline(h0, h1, v) { x.fillStyle = '#000'; x.fillRect(h0, v, h1 - h0, 1); },
    vline(h0, v0, v1) { x.fillStyle = '#000'; x.fillRect(h0, v0, 1, v1 - v0); },
    rect(l, t, r, b, col) { x.fillStyle = col; x.fillRect(l, t, r - l, b - t); },
    // pointer position in the box's pixels
    // (a drag that redraws its pane replaces this canvas with a new one: the pointer is then measured against where this one last was, not
    // against the detached canvas, whose box is empty and put every move at the far right: Jake, 18 Nov, a click on a budget bar gave it all)
    at(ev) { const r = c.isConnected || !lastR ? (lastR = c.getBoundingClientRect()) : lastR; return { h: (ev.clientX - r.left) * w / r.width, v: (ev.clientY - r.top) * h / r.height }; },
  };
  return api;
}
// 2.0.1 on a colour Mac (Mac 1.2F has no colour). A budget row's bar and name are in the colour of the colony's class (the slot's +0x12 in the table at 0xeffcfa that SetupMiscStructures @150812 fills): 0 paying, 1 losing,
// 2 losing and never to pay; Savings and Tech black (DrawHBarControl @c091e)
const COL20 = () => !!window.HOMAC2_COLOUR && !V3, SLOT20 = [[0x1f21, 0xb793, 0x1431], [0xdd6b, 0x08c2, 0x06a2], [0x7ffe, 0, 0]];
// DrawVBarControl(x, y, values per mille (-1: finished), kind 1 colony / 2 technologies, names)
function vbars(q, x0, y0, vals, kind, names, toPix, geo) {
  const BW = (geo && geo.b) || 18, GP = (geo && geo.g) || 9; // (a bar 18 wide with 9 before it, as DrawVBarControl; narrower for the remake's sixth)
  const d5 = y0 + 50;
  q.vline(x0, y0, d5 + 1);
  if (kind === 2) for (let v = 100; v <= 1000; v += 100) q.hline(x0 - 2, x0, d5 - toPix(v));
  else for (let i = 1; i <= 10; i++) q.hline(x0 - 2, x0, d5 - Math.trunc(50 * i / 10));
  let d4 = x0;
  vals.forEach((v, i) => {
    q.hline(d4, d4 + GP + BW, d5 + 1); d4 += GP;
    const hpx = v <= 0 ? 0 : kind === 2 ? toPix(v) : Math.trunc(50 * v / 1000);
    // (2.0.1 on a colour Mac: the bar's hue is its height's, blue for a low one through violet to red: DrawVBarControl @c0164. Seen running and in Jake's shot047, 26 Dec 2026)
    q.rect(d4, d5 - hpx, d4 + BW, d5, COL20() ? css8(hsv2rgb([(hpx * 0x1ba - 0x5673) & 0xffff, 0xffff, 0xffff])) : '#000'); q.rect(d4, y0, d4 + BW, d5 - hpx, '#fff');
    const w = q.width(names[i]);
    q.text(names[i], d4 + Math.trunc((BW - w) / 2), d5 + 10 + (kind === 2 ? 10 * (i % 2) : 0), null, LOC() ? { center: d4 + BW / 2, max: (GP + BW) * (kind === 2 ? 2 : 1) - 3 } : undefined);
    d4 += BW;
  });
  q.hline(d4, d4 + GP + 1, d5 + 1);
}
// The bars without a mouse (the remake's own, as keyBars301 below and 1.0's keys10; nothing to see but the ring round the one that has the keyboard; 25 Dec 2026, Crossover 37): a slider over
// each bar in L ({ x, y, w, h, vert, frac, label }, null: a finished part, none), which a screen reader speaks. An arrow presses the bar a twentieth of its length further on and lets go
// there, so the pane's own click code moves it by the version's rule, and the bar keeps the keyboard. page(d): Page Up and Down, where more bars than show.
function keys12(c, id, W, H1, L, page) {
  const a = A(), wrap = a.el('div', { class: 'kw12' }, c);
  const back = (i) => { const all = document.querySelectorAll(`[data-kbar12^="${id}:"]`), n = document.querySelector(`[data-kbar12="${id}:${i}"]`) || all[all.length - 1]; if (n) n.focus({ preventScroll: true }); };
  L.forEach((b, i) => {
    if (!b) return;
    const pct = Math.round(b.frac * 100), n = a.el('div', { class: 'kbar12', role: 'slider', tabindex: 0, 'data-kbar12': id + ':' + i, 'aria-label': b.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': pct + '%', 'aria-orientation': b.vert ? 'vertical' : 'horizontal',
      style: `left:${100 * (b.x - 2) / W}%;top:${100 * (b.y - 2) / H1}%;width:${100 * (b.w + 4) / W}%;height:${100 * (b.h + 4) / H1}%` });
    n.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key], pg = { PageDown: 1, PageUp: -1 }[e.key];
      if (pg && page) { e.preventDefault(); e.stopPropagation(); page(pg); back(i); return; }
      if (d == null) return;
      e.preventDefault(); e.stopPropagation();
      const f = Math.max(0, Math.min(1, b.frac + d)), r = c.getBoundingClientRect();
      const h = b.vert ? b.x + b.w / 2 : b.x + f * b.w, v = b.vert ? b.y + b.h * (1 - f) + 0.01 : b.y + b.h / 2; // (the upright bars measure from the top, floored)
      const at = { clientX: r.left + h * r.width / W, clientY: r.top + v * r.height / H1, bubbles: true, button: 0, buttons: 1, isPrimary: true, pointerId: 1, pointerType: 'mouse' };
      c.dispatchEvent(new PointerEvent('pointerdown', at)); window.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, at, { buttons: 0 })));
      back(i);
    });
    wrap.append(n);
  });
  return wrap;
}
// Tab is the program's next fleet, and the page's own while the keyboard is on something of the page's (a button or a bar reached by keys, not one left lit by a click): KEYON
const KEYON = { key: false, on: false };
document.addEventListener('pointerdown', (e) => { if (e.isTrusted) { KEYON.key = false; KEYON.on = false; } }, true);
document.addEventListener('keydown', (e) => { if (e.isTrusted) KEYON.key = true; }, true);
document.addEventListener('focusin', () => { KEYON.on = KEYON.key; }, true);
const tabPage = (e) => { const t = e.target, on = KEYON.on && t !== document.body && !(t.closest && t.closest('#msg .card'));
  // (where Firefox's Tab goes on from: js/skins/classic/ui.js, tabCaret)
  return e.shiftKey || on; };
// which bar a point is on, and its value from the height (DoVBarClick)
function vbarHit(x0, y0, n, pt, geo) { const BW = (geo && geo.b) || 18, GP = (geo && geo.g) || 9, i = Math.floor((pt.h - x0 - GP) / (GP + BW)), off = (pt.h - x0 - GP) - (GP + BW) * i; return i >= 0 && i < n && off >= 0 && off < BW && pt.v >= y0 - 2 && pt.v <= y0 + 52 ? i : -1; }
// the share set on one bar, the rest spread over the others that are not finished, in proportion (equally when they are all 0)
function spread(vals, i, nv) {
  const out = vals.slice(); out[i] = Math.max(0, Math.min(1000, Math.round(nv)));
  const others = vals.map((v, j) => (j !== i && v >= 0 ? j : -1)).filter(j => j >= 0), tot = others.reduce((a, j) => a + vals[j], 0), rest = 1000 - out[i];
  others.forEach(j => { out[j] = tot > 0 ? Math.round(rest * vals[j] / tot) : Math.round(rest / others.length); });
  if (!others.length) out[i] = 1000;
  return out;
}
// step(i, v): the ruleset's drag (rs.dragColonyBar: DoVBarClick's own sharing, js/rules-dos.js vbarDrag), returning the bars as they now are;
// else spread. Either way each move starts from the bars as the last one left them, as DoVBarClick's loop does (until 14 Dec 2026 every move
// started again from the bars as the drag began). The value: kind 2 the log table at the pixel (0-50 up from the foot), kind 1
// (foot - v) x 1000 / 50 in whole numbers, held to 0-1000.
function dragBars(q, x0, y0, getVals, kind, set, fromPix, geo, step) {
  q.c.style.touchAction = 'none';
  q.c.addEventListener('pointerdown', (ev) => {
    // 1.2 and 2.0.1: every place in the window from the bars' corner on is some bar's (the whole planet pane; the Tech window from 80, 15): (h - x0 - 4) / 27, held to the first and the
    // last (DoVBarClick @c0446; seen in the running 1.2F, 25 Dec 2026: between two bars the left one, on a technology's name 0, right of them the last)
    const pt0 = q.at(ev), whole = !V3 && !window.HOMAC10 && !geo;
    if (whole && kind === 2 && (pt0.h < x0 || pt0.v < y0)) return; // (ClickInTechWin: the beep, below)
    const i = whole ? Math.max(0, Math.min(getVals().length - 1, Math.trunc((pt0.h - x0 - 4) / 27))) : vbarHit(x0, y0, getVals().length, pt0, geo); if (i < 0) return;
    ev.preventDefault();
    if (getVals()[i] < 0) { A().beep(); return; } // (a finished part: PlaySound(-1))
    if (A().turnLock && A().turnLock(kind === 2 ? 'tech' : 'gauge')) return; // (online, after End Turn: rs.turnEnded)
    const move = (e) => { const pt = q.at(e), dv = y0 + 50 - Math.floor(pt.v), v = kind === 2 ? fromPix(Math.max(0, Math.min(50, dv))) : Math.max(0, Math.min(1000, Math.trunc(dv * 1000 / 50)));
      set(step ? step(i, v) : spread(getVals(), i, v), false); };
    const up = (e) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); move(e); set(null, true); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev);
  });
}
// a colony's three bars per mille from the remake's shares (the production share; terraforming's part of the rest), -1 when finished
function colonyBars(s, p) {
  const rs = H().rules(G()); if (rs.colonyBars3) return rs.colonyBars3(G(), p, s); // (the ruleset's own bars, -1 finished: 1.0 to 2.0)
  const tf = Math.abs(H().seenT(p, s) - 72) <= 0.5, mf = !(s.metal > 0), ship = s.ship || 0, rest = 1 - ship, t = s.terra || 0;
  return [tf ? -1 : Math.round(1000 * rest * (mf ? 1 : t)), mf ? -1 : Math.round(1000 * rest * (tf ? 1 : 1 - t)), Math.round(1000 * ship)];
}
function setColonyBars(s, v) {
  const terra = Math.max(0, v[0]), mine = Math.max(0, v[1]);
  s.ship = Math.max(0, v[2]) / 1000;
  if (terra + mine > 0) s.terra = terra / (terra + mine);
}
const kvText = (box, key) => { const r = box && box.querySelector(`.kv[data-help="${key}"]`); if (!r) return null; const b = r.querySelector('b'); return { label: r.querySelector('span').textContent, value: b ? Array.from(b.childNodes).filter(n => !(n.classList && n.classList.contains('chg'))).map(n => n.textContent).join('').trim() : '', chg: (b && b.querySelector('.chg') || {}).textContent || '' }; };
// a click on nothing beeps (PlaySound(-1)): the money pane, and the planet pane when the star isn't yours (ClickInMapWindow @c5da4: no rect of its own); in the Tech Spending
// window the words, left of 80 or above 15 (ClickInTechWin @1401fe). 2.0.1's three routines are the same. (The players' pane is silent, ClickInIconRect being empty.)
function beepOn(q, when) { if (!V3 && !window.HOMAC10) q.c.addEventListener('pointerdown', (ev) => { if (!ev.button && when(q.at(ev))) A().beep(); }); }
const battleYear = (sid) => { const a = A(), k = H().know(G(), a.me(), sid), bs = a.lastBattles ? a.lastBattles(sid) : []; return Math.max((k.x12 && k.x12.by) || 0, bs.length ? bs[bs.length - 1].year : 0) || null; };
function planetBox12(old) {
  const a = A(), g = G(), p = a.me(), s = a.UI.sel != null ? g.stars[a.UI.sel] : null, rs = H().rules(g), W = planetWords(g);
  const q = qdCanvas(226, 68, s ? s.name : '');
  const box = a.el('section', { class: 'box planet12' }, q.c); let kb = null;
  beepOn(q, () => !!s && s.owner !== a.ME); // (yours: DoVBarClick)
  if (s) {
    q.text(s.name, 0, 11, SYS12, { center: 43 });
    // (rules without words of their own for this pane, Claude's and Gemini's: 1.2's, which fit it; the page's "Population" lost its first letter. 26 Dec 2026)
    const PK = { planetIncome: 'income', population: 'pop', temp: 'temp', gravity: 'grav', planetMetal: 'metal' }, R = (k) => { const r = kvText(old, k); return r && !rs.planetInfo && W[PK[k]] ? { ...r, label: W[PK[k]] } : r; };
    const note = old && old.querySelector('p.note');
    // (the last battle's year at a planet that isn't yours, whatever else is known of it: DrawPlanetRect's last lines, 1.2F @c4b50, 2.0.1 @c4b3e, Windows 1088:21e7; a planet known only by a battle had
    // none. The running 2.0.1, 26 Dec 2026)
    const bt = s.owner !== a.ME && battleYear(s.id); if (bt) { q.text(W.battleDate || 'Battle Date:', 100, 32, G9, { max: 53 }); q.text(String(bt), 155, 32); }
    if (s.owner !== a.ME && R('temp') == null) q.text(W.noInfo || (note && note.textContent) || '', 3, 22);
    else {
      const L = (t, v) => q.text(t, 0, v, G9, { right: 40 });
      const own = s.owner === a.ME;
      if (own) { const r = R('planetIncome'); if (r) { LOC() ? L(r.label, 22) : q.text(r.label, 5, 22); q.text(r.value, 45, 22); } }
      else {
        const o = R('owner'), d = R('infodate');
        if (o) { L(o.label, 22); q.text(o.value, 45, 22); }
        if (d) { q.text(d.label, 100, 22, G9, { max: 53 }); q.text(d.value, 155, 22); }
      }
      // (another version's millions, 1.0 to 2.1 aside, drawn closer in the 44 before the bars: 1 Jan 2027; in this family's own games the bars cut a long number)
      const other20 = !/^(10|12|mac20|dos|amiga|amiga21)$/.test(g.rules);
      [['population', 32], ['temp', 42], ['gravity', 52], ['planetMetal', 62]].forEach(([k, v]) => { const r = R(k); if (r) { L(r.label, v); q.text(r.value, 45, v, null, other20 ? { fit: 44 } : undefined); } });
      if (own) {
        const vals = colonyBars(s, p);
        if (vals[0] >= 0 || vals[1] >= 0) {
          const draw = () => { q.rect(90, 0, 225, 66, '#fff'); vbars(q, 100, 2, colonyBars(s, p), 1, [W.terra || 'Terra', W.mine || 'Mine', W.prod || 'Prod']); };
          draw(); kb = vals.map((v, i) => v < 0 ? null : { x: 109 + 27 * i, y: 2, w: 18, h: 50, vert: true, frac: Math.trunc(50 * v / 1000) / 50, label: [W.terra || 'Terra', W.mine || 'Mine', W.prod || 'Prod'][i] });
          dragBars(q, 100, 2, () => colonyBars(s, p), 1, (v, end) => { if (v) { if (!rs.dragColonyBar) setColonyBars(s, v); draw(); } if (end) { a.save(); a.renderPanel(); } }, null, null, rs.dragColonyBar ? (i, v) => rs.dragColonyBar(g, p, s, i, v) : null);
        } else { // (both parts finished: the queue in place of the bars, "En cours:" and up to three MakeFleetDescription lines, or "Néant.")
          q.text(W.queued || 'En cours:', 100, 10);
          const r12q = RS12(), say = rs.shipsText ? [rs, g] : r12q && [r12q, langView(g)]; // (only 1.2's rules have the words: in 2.0.1's own, and every other's, a full queue read "None." until 1 Jan 2027)
          const lines = (s.queue || []).map(it => { const d = H().getDesign(g, a.ME, it.did); return d && say ? say[0].shipsText(say[1], d, it.n) : null; }).filter(Boolean).slice(0, 3);
          if (!lines.length) q.text(W.none || 'Néant.', 103, 22);
          lines.forEach((t, i) => { const cond = q.width(t) > 226 - 103; q.text(t, 103, 22 + 10 * i, G9, { cond }); });
        }
      }
    }
    // (DrawPlanetRect: a double rule along the foot and a rule down the right)
  }
  q.hline(0, 226, 65); q.hline(0, 226, 67); q.vline(225, 0, 68);
  // (a double click on your colony opens Build Ships, as on the map: ClickInPlanetRect)
  if (s && s.owner === a.ME) q.c.addEventListener('dblclick', () => a.openBuild(s.id));
  if (kb) box.append(keys12(q.c, 'colony', 226, 68, kb));
  return box;
}
// the fleets box (DrawFleetRect @c4c6c, DrawSelectedFleetInfo @c4f7e, DrawOneFleet @c4e3a): 226 x 62; the selected fleet's two
// lines at the top (its place or orders at 3, the star or the trip at 70; then fuel at 3, speed at 70 and "Recycl." or "Plein" /
// "Vide" at 125), a rule at 18 over the rows, your fleets at the star four rows of 10 (MakeFleetDescription at 3, bold when it has
// orders, condensed when wider than the row, the selected one inverted) with the scroll bar at the right, or "Pas de vaisseau sur
// cette planète." (4000.11); a double rule along the foot and a rule down the right.
let FLEET_TOP = 0;
// 1.2's own routines for what only its ruleset defines (the fleet rows and the selected fleet's lines, the panels' words, the battle panel), lent to a
// later ruleset: shipsText, fleetInfo, planetInfo and battlePanel exist only in rules-12, so in every other ruleset the fleet box was blank and the
// planet box had no words. They read G.opts.lang and say French when it is unset (a ruleset played in its own language), so they are handed the game as
// the player's language sees it: a view of it, not a change to it.
const RS12 = () => (H().RULESETS || {})['12'] || null;
const langView = (g) => Object.assign(Object.create(g), { opts: Object.assign({}, g.opts, { lang: LOC() ? 'en' : lang() }) });
const planetWords = (g) => { const rs = H().rules(g), r12 = RS12(); const I = ((rs.planetInfo || (r12 && r12.planetInfo)) || {}); return I[lang()] || I.en || {}; };
function fleetBox12() {
  const a = A(), g = G(), rs = H().rules(g), s = a.UI.sel != null ? g.stars[a.UI.sel] : null, W = planetWords(g), r12 = RS12();
  const q = qdCanvas(226, 64, 'Fleets'); // (the window's 68 to 132: the fleet rect starts two rows under the planet's, Jake's shot015)
  const here = s ? a.fleetOrder(g.fleets.filter(f => f.star === s.id && f.to == null && f.owner === a.ME)) : [];
  let sel = here.find(f => f.id === a.UI.selFleet);
  // (Mac 2.0.1's Go To Fleet, go201 in fleetsStatus: the star's fleet set to one that is elsewhere; DrawSelectedFleetInfo shows it all the same,
  // and the strip highlights none. Only while that star and that fleet stay chosen.)
  const aw = a.UI.away201;
  if (aw && !sel && aw.star === a.UI.sel && aw.fleet === a.UI.selFleet) sel = g.fleets.find(f => f.id === aw.fleet && f.owner === a.ME) || null;
  else if (aw) a.UI.away201 = null;
  FLEET_TOP = Math.max(0, Math.min(FLEET_TOP, here.length - 4));
  if (sel) { // (the words from 4, 71 and 126: both running programs, 26 Dec 2026; they stood a pixel to the left)
    const L = rs.fleetInfo ? rs.fleetInfo(LOC() ? langView(g) : g, sel) : r12 ? r12.fleetInfo(langView(g), sel) : [];
    const first = L[0] || '', m = /^(.*?:) (.*)$/.exec(first);
    if (m && !sel.scrap301 && !/ via /.test(first)) { const w = LOC() ? q.width(m[1]) : 0, h = Math.max(71, 8 + Math.ceil(w)); q.text(m[1], 4, 8); q.text(m[2], h, 8, G9, { max: 211 - h }); } else q.text(first, 4, 8);
    const at = LOC() ? (() => { const w = [1, 2, 3].map(i => L[i] ? Math.ceil(q.width(L[i])) : 0), a2 = Math.max(71, 4 + w[0] + 5), a3 = Math.max(126, a2 + w[1] + 5), over = a3 + w[2] - 222; return over <= 0 ? [a2, a3] : [Math.max(4 + w[0] + 4, a2 - over), Math.max(4 + w[0] + 4 + w[1] + 4, a3 - over)]; })() : [71, 126];
    if (L[1]) q.text(L[1], 4, 18); if (L[2]) q.text(L[2], at[0], 18); if (L[3]) q.text(L[3], at[1], 18, G9, { max: 224 - at[1] });
  }
  q.hline(0, 214, 20);
  if (!here.length) q.text(W.noFleets || '', 3, 30);
  here.slice(FLEET_TOP, FLEET_TOP + 4).forEach((f, i) => {
    const top = 21 + 10 * i, ds = H().fleetDesigns(g, f), d = ds[0], n = H().fleetCount ? H().fleetCount(f) : Object.values(f.ships).reduce((x, y) => x + y, 0);
    // (a ruleset without shipsText: 1.2's line for a fleet of one design; the engine's own label, "6 ships", for a mixed fleet)
    const t = rs.shipsText ? (d ? rs.shipsText(g, d, n) : '') : ds.length === 1 && r12 ? r12.shipsText(langView(g), d, n) : H().fleetLabel(g, f);
    const font = f.dest != null ? G9B : G9, cond = q.width(t, font) > 214 - 3;
    q.text(t, 3, top + 8, font, { cond });
    if (f.id === a.UI.selFleet) { q.x.globalCompositeOperation = 'difference'; q.rect(0, top, 214, top + 10, '#fff'); q.x.globalCompositeOperation = 'source-over'; }
  });
  // the list's scroll bar, 12 wide, from the rule (the window's 88) to the first of the two rules under it (129, 131): shot015
  drawBar(q.x, 214, 20, true, 42, 12, { on: true, value: FLEET_TOP, max: Math.max(0, here.length - 4) });
  q.hline(0, 226, 61); q.hline(0, 226, 63); q.vline(225, 0, 64);
  q.c.addEventListener('click', (ev) => { // ClickInFleetRect @c67d0: a row selects its fleet
    const pt = q.at(ev);
    if (pt.h >= 214) { if (here.length > 4 && pt.v >= 20 && pt.v < 62) { FLEET_TOP += pt.v < 41 ? -1 : 1; a.renderPanel(); } return; } // (the bar: a row up or down)
    if (pt.v < 21) return;
    const f = here[FLEET_TOP + Math.floor((pt.v - 21) / 10)]; if (f) { a.UI.selFleet = f.id; a.renderPanel(); a.draw(); }
  });
  wheel12(q.c, (n) => { FLEET_TOP += n; a.renderPanel(); }, () => here.length > 4);
  return a.el('section', { class: 'box fleets12' }, q.c);
}
function incomeBox12(old) {
  const a = A(), q = qdCanvas(226, 32, 'Totals'); // (its rule, the window's 164, is the first row of the players and budget pane below: lowBox12)
  const rows = old ? Array.from(old.querySelectorAll('.kv')) : [];
  rows.slice(0, 3).forEach((r, i) => {
    const t = kvText(old, r.getAttribute('data-help')) || { label: r.querySelector('span').textContent, value: '', chg: '' }, v = 10 + 10 * i;
    q.text(t.label, 0, v, G9B, { right: 87, ...(lang() === 'fr' && (V2 || !own12Rules()) ? { fit: 87 } : null) }); /* (another version's French, its space before the colon) */ q.text(t.value, 90, v, G9B); if (t.chg) q.text(t.chg, 0, v, G9, { right: 225 });
  });
  q.vline(225, 0, 32);
  beepOn(q, () => true);
  return a.el('section', { class: 'box info12' }, q.c);
}
// The small windows' title bar (Tech Spending, the Report Window: Jake's shot010, rows 371-381): 11 rows, the frame, then four rows dotted on
// every other pixel round a 7 x 7 close box at 7..13 (two white pixels either side of it), and a rule; no title.
function titleBar12(w) {
  const q = qdCanvas(w, 11, ''); q.c.setAttribute('aria-hidden', 'true'); q.c.classList.add('tbar12');
  q.hline(0, w, 0); q.hline(0, w, 10);
  for (let r = 2; r <= 8; r += 2) for (let h = 0; h < w; h += 2) if (h < 5 || h > 15) q.rect(h, r, h + 1, r + 1, '#000');
  q.x.strokeStyle = '#000'; q.x.lineWidth = 1; q.x.strokeRect(7.5, 2.5, 6, 6);
  return q.c;
}
const TECH12 = ['range', 'speed', 'weapons', 'shields', 'mini'];
const TECH_NAMES12 = { fr: ['Distance', 'Vitesse', 'Armes', 'Boucliers', 'Mini'], en: ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'] };
// (the remake's own, in 1.2's drawing: a later ruleset's sixth bar, Radical research (5.0.5 and the Palm; 1.2's rules have none: noRadical).
// "Radical" is the word of every version that has it, French included; the bar is one more of the same vertical bars, and the box a little
// same size, the bars 14 wide with 8 before them (not 18 and 9) so the six fit where the five did; the levels are the five's, Radical has none)
function techBox12() {
  const a = A(), g = G(), p = a.me(), W = pickW(BAR_WORDS);
  // (1.2F's own French reads "Bouclier" here, not STR# 1001.4's "Boucliers": LoadMiscStrings @1502c6 keeps the five names in slots of 9 bytes, a length and 8 letters, so the next
  // name's length falls on the 9th letter. Seen in the running program, 23 Dec 2026. The dialogs' words are DITL text, and whole.)
  const names0 = pickW(TECH_NAMES12).map(n => !V2 && lang() === 'fr' ? n.slice(0, 8) : n);
  const rad = !H().feature(g, 'noRadical') && H().TECHS.includes('radical');
  const keys = rad ? TECH12.concat('radical') : TECH12, names = rad ? names0.concat('Radical') : names0;
  const bw = 228, x0 = 80, geo = rad ? { b: 14, g: 8 } : null;
  const q = qdCanvas(bw, 96, W.head), sc = H().barScale(g, 'tech'); // (96 high, its second row of names at 85: shot010's window 382..477)
  const toPix = (v) => Math.trunc(50 * sc.toX(v)), fromPix = (px) => sc.toValue(px / 50);
  const vals = () => { const t = keys.reduce((s, k) => s + (p.talloc[k] || 0), 0) || 1; return keys.map(k => Math.round(1000 * (p.talloc[k] || 0) / t)); };
  const draw = () => {
    q.rect(0, 0, bw, 96, '#fff');
    q.text(W.head, 3, 10); q.text(W.levels, 3, 25);
    TECH12.forEach((k, i) => { q.text(names[i], 5, 35 + 10 * i, null, { max: 43 }); q.text(String(p.tech[k]), 50, 35 + 10 * i); });
    vbars(q, x0, 15, vals(), 2, names, toPix, geo);
  };
  draw();
  dragBars(q, x0, 15, vals, 2, (v, end) => { if (v) draw(); if (end) { a.save(); a.renderPanel(); } }, fromPix, geo, (i, v) => { a.dragTech(p, keys[i], v); return vals(); }); // (DoVBarClick kind 2: rs.dragTech)
  beepOn(q, (pt) => pt.h < 80 || pt.v < 15);
  if (rad) q.c.classList.add('remake12');
  const tb = titleBar12(bw), box = a.el('section', { class: 'box tech12', 'aria-label': W.head }, tb, keys12(q.c, 'tech', bw, 96, vals().map((v, i) => ({ x: x0 + (rad ? 8 + 22 * i : 9 + 27 * i), y: 15, w: rad ? 14 : 18, h: 50, vert: true, frac: (v <= 0 ? 0 : toPix(v)) / 50, label: names[i] }))));
  if (a.winDrag) a.winDrag(box, tb, WINKEY12 + 'tech'); // (a windoid: its title bar moves it, HandleMouseDown's inDrag; classic ui.js winDrag)
  return box;
}
// a windoid's own scroll bar and grow box beside a list, row pixels a line (len(): the window's height, where the list isn't all of it): the Report Window's, the Chat Window's
function windoidBar(list, row, len) {
  const a = A(), el = a.el;
  const bc = el('canvas', { class: 'cv12' }), bar = el('div', { class: 'rbar12', role: 'scrollbar', 'aria-orientation': 'vertical', tabindex: 0 }, bc), bb = { c: bc };
  const grow = qdCanvas(16, 16, ''); grow.c.classList.add('grow12'); grow.c.setAttribute('aria-hidden', 'true');
  grow.rect(0, 0, 16, 16, '#000'); grow.rect(1, 1, 15, 15, '#fff'); grow.x.strokeStyle = '#000'; grow.x.strokeRect(3.5, 3.5, 6, 6); grow.x.strokeRect(5.5, 5.5, 7, 7); grow.rect(6, 6, 12, 12, '#fff'); grow.x.strokeRect(5.5, 5.5, 7, 7);
  const vals = () => { const max = Math.max(0, Math.ceil((list.scrollHeight - list.clientHeight) / row)); return { v: Math.min(max, Math.round(list.scrollTop / row)), max }; };
  let press = null, ghost = null, timer = 0, drag = null;
  const L = () => Math.max(34, Math.round(len ? len() : list.clientHeight) - 15 + (BAR75() ? 2 : 0)); // (System 7.5's: from the title bar's black row to the grow box's, html.mac75)
  if (BAR75()) { const x = grow.x; x.setTransform(grow.x.getTransform()); drawGrow75(x); }
  const paint = () => { const o = vals(); bar.setAttribute('aria-valuenow', o.v); bar.setAttribute('aria-valuemax', o.max); paintBar(bb, true, L(), { on: true, value: o.v, max: o.max, press, ghost }); };
  const go = (d) => { list.scrollTop = Math.max(0, list.scrollTop + d); paint(); };
  bar.addEventListener('pointerdown', (e) => {
    const o = vals(); if (!o.max) return; e.preventDefault();
    try { bar.setPointerCapture(e.pointerId); } catch (x) {}
    const r = bc.getBoundingClientRect(), p0 = (e.clientY - r.top) / r.height * L(), t = 15 + Math.round((L() - 46) * o.v / o.max);
    if (p0 >= t && p0 < t + 16 && p0 >= 16 && p0 < L() - 16) { drag = { p0, t0: t, r }; ghost = t; paint(); return; }
    const page = Math.max(row, list.clientHeight - row), d = p0 < 16 ? -row : p0 >= L() - 16 ? row : p0 < t ? -page : page;
    press = p0 < 16 ? 'lo' : p0 >= L() - 16 ? 'hi' : null;
    const tick = () => { go(d); timer = setTimeout(tick, 100); }; tick();
  });
  bar.addEventListener('pointermove', (e) => { if (drag) { ghost = Math.max(15, Math.min(L() - 31, drag.t0 + (e.clientY - drag.r.top) / drag.r.height * L() - drag.p0)); paint(); } });
  const up = () => { clearTimeout(timer); press = null; if (drag) { const o = vals(), T = L() - 46; list.scrollTop = Math.round(Math.max(0, Math.min(1, T > 0 ? (ghost - 15) / T : 0)) * o.max) * row; drag = null; ghost = null; } paint(); };
  bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  bar.addEventListener('keydown', (e) => { const d = { ArrowUp: -row, ArrowDown: row, PageUp: -2 * row, PageDown: 2 * row }[e.key]; if (d) { e.preventDefault(); go(d); } });
  wheel12(list, (n) => go(row * n), () => vals().max > 0); // (the wheel, a report a row: modern conveniences only)
  list.addEventListener('wheel', (e) => { const a2 = A(); if (a2 && a2.modern && !a2.modern()) e.preventDefault(); }, { passive: false }); // (the browser would scroll this list itself: not without the conveniences, as the program)
  return { bar, grow, paint };
}
// the Report Window (CreateReportWin @1300b8: 250 x 96 under the map window, Stup +0x12, beside the Tech Spending window;
// UpdateReportWin @130370, DrawMessage @130652): the last 50 reports, 32 a row, each its icon (GetIconID) at the row's left and its
// sentence in a text box from 35, wrapped; opened at the current year's first (ScrollReportToCurrentDate); a click on one is
// ClickInReportWindow's (inverted 5 ticks, then its star and DoMessageAction). Here under the Tech Spending window.
const REP12 = { key: null, top: null };
// A click on a report in 3.0.1 (ClickInReportWindow @16049c, DoMessageAction @161e44 with 1): the credits open About, the new year's beeps, and no report plays its sound. In 4.0.5
// (@150498, @1523c2): the credits open About, a report of an alliance (1085 to 1096) opens Alliances, and every one plays its sound (PlayAnnounceSound). True: done here (25 Dec 2026)
function tap301(m) {
  const a = A(), g = G(), S3 = window.HO3SAVE, S4 = window.HO4SAVE, code = V4 ? S4 && S4.codeOf(g, m) : S3 && S3.codeOf(m.text), T = window.HOTHEME;
  const look = V4 && T.messageLook ? T.messageLook(m, {}, { G: g, ME: a.ME, starLook: a.starLook }) : null, play = () => { if (look && look.sound) a.Sound.play(look.sound); };
  if (code === 1000 || code === (V4 ? 1002 : 1001)) { aboutBox(); play(); return true; }
  if (!V4 && code === 1011) { a.beep(); return true; }
  if (V4 && code >= 1085 && code <= 1096) { alliances405(); play(); return true; }
  play(); return false;
}
function reportsBox12() {
  const a = A(), el = a.el, g = G(), p = a.me(), rs = H().rules(g);
  const old = rs.reportHistory ? (p.reportLog || []) : [], ms = old.concat(p.inbox || []);
  const list = el('ul', { class: 'reports rep12' + (V3 && !programs301() ? ' tall12' : ''), 'aria-label': 'Report Window' });
  // (ClickInReportWindow @1304f8, DoMessageAction @1315f0 with 1; 2.0.1's the same: a credit opens About, MenuProc(0x800001); the new year's report beeps; so does a click below the last)
  const old12 = !V3 && !window.HOMAC10, tap = (m) => {
    if (old12 && Array.isArray(rs.welcome) && rs.welcome.some(w => w[0] === m.text)) { aboutBox(); return; }
    if (old12 && H().report20Kind && H().report20Kind(m.text) === 1010) a.beep();
    if (V3 && own() && tap301(m)) return;
    a.reportAction(m); };
  if (old12 || (V3 && own())) list.addEventListener('click', (e) => { if (e.target === list) a.beep(); });
  ms.forEach((m, i) => {
    const li = el('li', { class: 'click', tabindex: 0, 'data-now': i === old.length ? '1' : null, onclick: () => tap(m) }, own() ? rawIcon12(a.msgIconEl(m)) : a.msgIconEl(m));
    const t = el('span', { class: 'rt' }); t.append(a.degText(H().say(g, m.text))); li.append(t); li.en12 = m.text;
    list.append(li);
  });
  if (V3 && !document.documentElement.classList.contains('mac75')) { // (3.0.1's layout gives the list its own window: js/skins/mac12/panel.css #rep301; on the System 7.5 screen, html.mac75, its scroll bar and grow box too, below)
    const box3 = el('section', { class: 'box rep12box' }, list), key3 = a.ME + ':' + g.turn + ':' + ms.length;
    setTimeout(() => { if (REP12.key === key3 && REP12.top != null) list.scrollTop = REP12.top; else { const now = list.querySelector('li[data-now]'); if (now) list.scrollTop = now.offsetTop - list.offsetTop; } REP12.key = key3; }, 0);
    list.addEventListener('scroll', () => { REP12.top = list.scrollTop; });
    return box3;
  }
  // its scroll bar (16 wide, the window's right edge, above the grow box: shot010) over the list's rows of 32 pixels (InitDelta: an arrow a row,
  // the grey a window less a row), and the grow box (16 x 16, its two squares); the browser's own scroll bar never shows
  list.classList.add('nosb12');
  const { bar, grow, paint } = windoidBar(list, 32);
  const body = el('div', { class: 'rep12body' }, list, bar, grow.c);
  const tb12 = V3 ? null : titleBar12(226), box = V3 ? el('section', { class: 'box rep12box' }, body) : el('section', { class: 'box rep12box' }, tb12, body); // (3.0.1, 4.0.5: the windoid's title bar is frame75's)
  if (tb12 && a.winDrag) a.winDrag(box, tb12, WINKEY12 + 'rep');
  // (kept where the player scrolled it while the reports are the same; a new turn, or another player's (hot seat), opens it at the current year's first:
  // OpenPlayer -> SetupPlayerWindows -> SetWindowLocations -> ScrollReportToCurrentDate @162274, FindDateMessageNumber's report 1011 of the year; 4.0.5's @1528ec, report 1012)
  const key = a.ME + ':' + g.turn + ':' + ms.length;
  setTimeout(() => { if (REP12.key === key && REP12.top != null) list.scrollTop = REP12.top; else { const now = list.querySelector('li[data-now]'); if (now) list.scrollTop = now.offsetTop - list.offsetTop; } REP12.key = key; paint(); }, 0);
  list.addEventListener('scroll', () => { REP12.top = list.scrollTop; paint(); });
  return box;
}

// The players and the budget bars under the totals, as 1.2 draws them (the same code in 2.0.1), one canvas from the totals' rule (R, the map
// window's 164) to the window's foot (R + 166 at 640 x 480), each pixel placed as Jake's captures show it (captures/shot010, captures-system6/):
//   DrawIconRect @c5452: the players' rect 0..67 from R + 2, 18 pixels a row; each player's 16 x 16 icon at (9, row + 3) (you 1000, the
//     others 2000 + their face), the name at (28, row + 16) clipped at 67, a cross (pen 2) from (9, row + 3) to (25, row + 19) over a player
//     who is out, and a check mark (1, row + 11) (3, row + 15) (7, row + 7) by one who has ended the turn; before 2010 only you, on the first
//     row. Its scroll bar, 12 wide, 67..79 from R to the foot. ClickInIconRect @c745a does nothing.
//   DrawBudgetRect @c53bc, DrawHBarControl @c091e (79, R + 1): the heading "0%" at 124, "Lin" or "Log" at 146 and "100%" ending at 202 on
//     R + 13, ten ticks 2 high above a rule along R + 16 from 123 (linear: every 77 / 10 pixels; log: GetHPercBarAmt of 100, 200 ...);
//     then a row every 14 pixels from R + 16, Savings ("Epargne"), Tech, then the colonies: a rule down 123, the bar from 124 as long as
//     the share (77 at most), 9 high from the row's 5th pixel, black, or 50% grey for a colony losing money (its slot's +0x3c1, set by
//     ComputeIncomeAndPopulation when its income is below 0); for such a colony a tick 12 high from the row's 3rd pixel at its least share
//     (ComputeMinPercent; at 202 when it can't be met); the name right-aligned at 122 on the row's 13th pixel, italic below its least share,
//     underlined for the selected star. A rule down 123 to the foot. Its scroll bar, 12 wide, 214..226 from R + 16 to the foot.
//   DoHBarClick @c1002: a drag on a bar sets its share (rs.dragShare), a click above the bars switches the scale; a click on a colony's name
//     selects it (FollowStarNameClick); the bars' arrows scroll a row.
// The remake's own, for a later ruleset: a ring round an ally's icon (double for a best buddy), and a click on the players opens the Players window.
const LOW12 = { pTop: 0, bTop: 0, g: null, sel: null };
function lowBox12(B) {
  const a = A(), g = G(), p = a.me(), rs = H().rules(g), Wd = pickW(BAR_WORDS), later = rs.id !== (V2 ? 'mac20' : '12');
  const HT = 167, q = qdCanvas(226, HT, ''), x = q.x, FOOT = HT - 1;
  if (window.HOMAC10) x.imageSmoothingEnabled = false; // (the faces and the grey bars came out blurred; the others' by qdCanvas)
  q.hline(0, 226, 0); // (the totals' rule, R)
  // DrawIconRect
  const prow = Math.trunc((FOOT - 2) / 18), early = g.year < 2010;
  // (a player's row is their face's number, dealt when the game starts, not the order they joined in: DrawIconRect @c5452 in 1.2F and @c54c8 in 2.0.1, header +0x2d2, and both seen running, 26 Dec 2026)
  const fc = (i) => (g.players[i].face == null ? 99 : g.players[i].face), order = early ? [a.ME] : g.players.map((pl, i) => i).sort((i, j) => fc(i) - fc(j) || i - j);
  LOW12.pTop = early ? 0 : Math.max(0, Math.min(LOW12.pTop, order.length - prow));
  x.save(); x.beginPath(); x.rect(0, 2, 67, FOOT - 2); x.clip();
  order.slice(LOW12.pTop, LOW12.pTop + prow).forEach((i, r) => {
    const pl = g.players[i], top = 2 + 18 * r;
    // (LoadDrawBWIcon: the icon's own pixels inside its mask and black outside it, so on the pane it reads as a black square: shot015)
    const im = a.IMG['dos:s' + ((i === a.ME ? 1000 : 2000 + (pl.face || 0)) + (pl.female ? 500 : 0))] || a.IMG[i === a.ME ? 'white0_0' : 'bad' + (pl.face || 0) + '_0'];
    if (!COL20()) q.rect(9, top + 3, 25, top + 19, '#000'); /* (LoadDrawColorIcon leaves the pane round the face as it is) */ if (im && im.width) x.drawImage(im, 9, top + 3, 16, 16);
    if (later && i !== a.ME && pl.alive && H().isAllied(g, a.ME, i)) { // (the remake's ring for an ally, double for a best buddy)
      x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.arc(17, top + 11, 10.5, 0, Math.PI * 2); x.stroke();
      if (H().isBuddy(g, a.ME, i)) { x.beginPath(); x.arc(17, top + 11, 12.5, 0, Math.PI * 2); x.stroke(); }
    }
    q.text(pl.name, 28, top + 16, G9);
    if (!pl.alive || pl.surrendered) { x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.moveTo(10, top + 4); x.lineTo(26, top + 20); x.moveTo(26, top + 4); x.lineTo(10, top + 20); x.stroke(); x.lineWidth = 1; }
    if (!pl.human || (g.done || []).includes(i)) { x.fillStyle = '#000'; [[7, 7], [6, 8], [6, 9], [5, 10], [1, 11], [5, 11], [2, 12], [4, 12], [2, 13], [4, 13], [3, 14], [3, 15]].forEach(([h, v]) => x.fillRect(h, top + v, 1, 1)); } // (QuickDraw's own dots for (1, 11), (3, 15), (7, 7), from the running program)
  });
  x.restore();
  drawBar(x, 67, 0, true, HT, 12, { on: true, value: LOW12.pTop, max: Math.max(0, order.length - prow) });
  // DrawHBarControl
  const x0 = 124, sc = a.budgetScale(), log = sc.id === 'log';
  q.text('0%', x0, 13, G9); q.text(log ? Wd.log : Wd.lin, log ? 153 : 147, 13, G9); q.text('100%', 0, 13, G9, { right: 202 }); // ("Lin" at 147 and "100%" ending at 201 in both running programs, 26 Dec 2026; English "Linear" / "Log" at 2.0.1's 147 / 153, as the 3.0.1 skin has them)
  for (let k = 1; k <= 10; k++) { const tx = x0 + (log ? hPercBar(100 * k) : Math.trunc(77 * k / 10)); q.vline(tx, 14, 16); }
  q.hline(123, 226, 16);
  const ents = B.ents || [], brow = Math.trunc((FOOT - 16) / 14);
  // the slots in the player's order (CreatePlayer: Savings, Tech, home; ColonizeStar puts each new colony's slot in front: shot015, Regor
  // above Epargne): the newer colonies newest first (rs colOrder, p.colOrder), Savings, Tech, then the home star
  const cols = ents.filter(e => e.star != null), ord = p.colOrder || [], home = p.homeStar;
  if (ord.length) cols.sort((e1, e2) => { const i1 = ord.indexOf(e1.star), i2 = ord.indexOf(e2.star); return (i1 < 0 ? 1e9 : i1) - (i2 < 0 ? 1e9 : i2); });
  const first = cols.filter(e => e.star !== home), last = cols.filter(e => e.star === home);
  const own20 = rs.budgetSlots && rs.budgetSlots(g, p), entOf = (k) => ents.find(e => k === 'sav' ? e.key === 'savings' : k === 'tech' ? e.key === 'tech' : e.star === k);
  const slots = own20 ? own20.map(entOf).filter(Boolean) : first.concat(ents.filter(e => e.key === 'savings'), ents.filter(e => e.key === 'tech'), last);
  // CenterOnStarBar @c5c26, from SelectNewStar: a star newly chosen whose row is out of sight is scrolled to the top (or as far as the bar goes); a
  // game just opened starts at the first row
  if (LOW12.g !== g) { LOW12.g = g; LOW12.bTop = 0; LOW12.sel = a.UI.sel; }
  else if (LOW12.sel !== a.UI.sel) { LOW12.sel = a.UI.sel; const i = slots.findIndex(e => e.star != null && e.star === a.UI.sel); if (i >= 0 && (i < LOW12.bTop || i >= LOW12.bTop + brow)) LOW12.bTop = i; }
  LOW12.bTop = Math.max(0, Math.min(LOW12.bTop, slots.length - brow));
  const low = new Set((rs.underfunded ? rs.underfunded(g, p) : []).map(st => st.id));
  const lenOf = (pm) => pm < 1 ? 0 : log ? hPercBar(pm) : Math.trunc((pm * 77 + 999) / 1000);
  let y = 16; const tb = [];
  slots.slice(LOW12.bTop, LOW12.bTop + brow).forEach((e) => {
    const pm = Math.round(e.get() * 1000), len = Math.min(77, lenOf(pm)), st = e.star != null ? g.stars[e.star] : null;
    const losing = !!(st && (st.oInc != null ? st.oInc : H().planetIncome(g, p, st)) < 0); // (the slot's +0x3c1, set from the income the last turn left)
    // (the fill's grey is the slot's class, +0x12 (1 or 2: @c0c26), which a turn sets; the smallest share's line is its income, @c0c98: a game saved
    // with the two apart shows them apart, the running 1.2F, 23 Dec 2026)
    const cls = st && st.cls20 != null ? st.cls20 : losing ? 1 : 0;
    q.vline(123, y, y + 14);
    const tint = st && COL20() ? css8(SLOT20[cls] || [0, 0, 0]) : '#000';
    x.fillStyle = cls && !COL20() ? orPat(x, GRAY, '#000') : tint; x.fillRect(x0, y + 5, len, 9);
    if (losing) { const mn = rs.minShare ? rs.minShare(g, p, st.id) : 0; const loss = -(st.oInc != null ? st.oInc : H().planetIncome(g, p, st)), M = Math.round(p.savings), tx = !M || loss > M ? 202 : x0 + Math.min(78, lenOf(mn)); // (no money, or less than the loss: at the far end, @c0cd4)
      q.vline(tx, y + 3, y + 16); }
    const name = e.key === 'savings' ? Wd.sav : e.key === 'tech' ? Wd.tech : st.name;
    tb.push({ x: x0, y: y + 3, w: 77, h: 12, vert: false, frac: len / 77, label: name });
    const font = st && low.has(st.id) ? 'italic ' + G9 : G9;
    const w = q.text(name, 0, y + 13, font, st ? { right: 122, color: tint } : { right: 122, max: 38 });
    if (st && a.UI.sel === st.id) q.rect(122 - Math.ceil(w), y + 14, 122, y + 15, tint);
    y += 14;
  });
  q.vline(123, y, FOOT);
  drawBar(x, 214, 16, true, HT - 16, 12, { on: true, value: LOW12.bTop, max: Math.max(0, slots.length - brow) });
  q.c.dataset.bars = JSON.stringify(tb); q.c.dataset.w = '226'; q.c.dataset.h = String(HT);
  q.c.setAttribute('aria-label', (W => W)(lang() === 'fr' ? 'Joueurs et budget' : 'Players and budget'));
  q.c.classList.add('low12');
  // the clicks
  q.c.style.touchAction = 'none';
  const scroll = (k, d) => { LOW12[k] += d; a.renderPanel(); };
  q.c.addEventListener('pointerdown', (ev) => {
    const pt = q.at(ev), v = pt.v;
    if (pt.h >= 67 && pt.h < 79) { if (v < 12) scroll('pTop', -1); else if (v >= HT - 12) scroll('pTop', 1); return; }
    if (pt.h >= 214) { if (v >= 16 && v < 28) scroll('bTop', -1); else if (v >= HT - 12) scroll('bTop', 1); return; }
    if (pt.h < 67) { if (later && a.openPlayers) a.openPlayers(); return; } // (ClickInIconRect: nothing in 1.2; the remake's Players window for a later ruleset)
    if (pt.h < 79) return;
    if (v < 16) { if (pt.h >= 123 && a.flipBarScale) a.flipBarScale(); return; }
    const e = slots[LOW12.bTop + Math.floor((v - 16) / 14)]; if (!e) return;
    if (pt.h < 123) {
      // a name held down drags its row's outline up and down (FollowStarNameClick @c2388: DragGrayRgn, upright only), and let go it takes the place under it
      const at = slots.indexOf(e), v0 = v, c0 = q.c, can = own20 && own20.length === slots.length; let cv = c0, out = null;
      if (e.star != null) { a.UI.sel = e.star; if (a.centerOn) a.centerOn(e.star); a.renderPanel(); a.draw(); cv = box.isConnected ? box.querySelector('canvas') || c0 : document.querySelector('#panel canvas.low12') || c0; }
      if (!can || (a.turnLock && a.turnLock('budget'))) return;
      ev.preventDefault();
      const top = 16 + 14 * (at - LOW12.bTop), vOf = (e2) => { const b = cv.getBoundingClientRect(); return (e2.clientY - b.top) * HT / b.height; };
      const move = (e2) => {
        const b = cv.getBoundingClientRect(), k = b.height / HT, y = Math.max(16, Math.min(HT - 14, top + vOf(e2) - v0));
        if (!out) { out = document.createElement('div'); out.className = 'rowdrag12'; document.body.append(out); }
        Object.assign(out.style, { left: b.left + 80 * k + 'px', top: b.top + y * k + 'px', width: 42 * k + 'px', height: 14 * k + 'px' });
      };
      const up = (e2) => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (!out) return; out.remove(); if (e2.type === 'pointercancel') return;
        if (rs.moveSlot(g, p, at, LOW12.bTop + Math.floor((vOf(e2) - 16) / 14))) { a.save(); a.renderPanel(); }
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      return;
    }
    ev.preventDefault();
    if ((A().turnLock && A().turnLock('budget'))) return; // (online, after End Turn: rs.turnEnded, DoHBarClick's GiveTurnEndedWarning)
    const lk = rs.barLocked ? rs.barLocked(g, p, e.key) : null; if (lk) { a.beep(); return; }
    // (each move from the shares as the last move left them, as every original's drag loop does: DoHBarClick, FUN_1008a7a0, docs/fallbacks.md)
    const set = (e2) => { const h = q.at(e2).h, f = Math.max(0, Math.min(1, (h - x0) / 77)), pm = H().barDragPm(g, sc, f);
      if (rs.dragShare) { const b = p.budget; const r = rs.dragShare(g, p, e.key, Math.max(0, Math.min(1000, Math.round(pm)))); if (r) { if (r.tech != null) b.tech = r.tech / 1000; if (r.savings != null) b.savings = r.savings / 1000; for (const k in r.col || {}) b.col[k] = r.col[k] / 1000; } }
      else e.set(pm / 1000);
      const c = lowBox12(B); box.replaceWith(c); box = c; };
    let pend = null, raf = 0;
    const later2 = (e2) => { pend = e2; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pend) { const e3 = pend; pend = null; set(e3); } }); };
    const up = (e2) => { window.removeEventListener('pointermove', later2); window.removeEventListener('pointerup', up); if (raf) { cancelAnimationFrame(raf); raf = 0; } pend = null; set(e2); a.save(); a.renderPanel(); };
    window.addEventListener('pointermove', later2); window.addEventListener('pointerup', up); set(ev);
  });
  wheel12(q.c, (n, ev) => { const pt = q.at(ev); scroll(pt.h < 79 ? 'pTop' : 'bTop', n); });
  let box = a.el('section', { class: 'box low12c' }, keys12(q.c, 'budget', 226, HT, tb, (d) => scroll('bTop', d * brow)));
  return box;
}

function panel12(panel, B) {
  const a = A(), el = a.el;
  bars(panel, B);
  const old = B.planet;
  const pb = planetBox12(old);
  const fb = fleetBox12();
  const ib = incomeBox12(B.info);
  const low = lowBox12(B);
  const tb = techBox12();
  panel.innerHTML = '';
  panel.append(pb, fb, ib, low, tb, reportsBox12());
}

// ---------- Mac 3.0.1's main screen (js/skins/mac3, docs/status-301.md) ----------
// The arrangement is 2.0.1's (ResetWindows and SetWindowLocations are the same code in 3.0.1; Jake's shot012 and shot040): down the
// map window's left side the planet pane, the fleet pane, the money pane, then the players beside the budget bars; under it the Tech
// Spending window and the Report Window (CreateTechWin, UpdateTechWin and CreateReportWin are the same code). A pane that 3.0.1 draws
// with its own routine (DrawPlanetRect and DrawPieChart, DrawFleetRect, DrawIncomeRect, DrawIconRect, DrawBudgetRect and
// DrawHBarControl, DrawVBarControl, UpdateReportWin) is built from that routine; until it is, its place is left empty (white, as
// the window's background, with a dotted edge), never 2.0.1's drawing. data-todo names the routine still to read.
// the Tech Spending window (UpdateTechWin @1700f0, the same code as 2.0.1's: its heading, "Current Levels:" and the five levels; erased, grey on a
// colour screen), and its bars: DrawVBarControl @d0164 (80, 15, 6 bars, technologies, depth): an axis down 80 from 15 to 65 with ten ticks to its
// left at GetVPercBarAmt (the 50-pixel log table: x / 20.85); each bar a 22-pixel step from 80: a base line along 66, the bar from x + 7, 15 wide,
// as high as GetVPercBarAmt of its share (player +0x4c), painted in hue (50 - height) x 0x1BA - 0x5655 at full saturation and value (black in black
// and white), with two lines up its left and along its top at half saturation and two down its right at half value, the slot above it erased;
// its name (STR# 1001.1-6) centred under it at 75, every other one at 85; a last base line 7 long. DoVBarClick: a drag sets the share, the others
// spread in proportion over the rest.
// The bars without a mouse (the remake's own, nothing to see but the ring round the one that has the keyboard; 25 Dec 2026): a slider laid over each bar of a canvas
// (its data-bars), which a screen reader speaks. The arrows move it a twentieth of its length, as the other looks' bars, by the program's own rule for a drag. put(i, f): bar i
// set to f of its length, false when it wasn't; then the game is saved and drawn afresh, and the bar keeps the keyboard. page(d): Page Up and Page Down, where more bars than show.
function keyBars301(box, q, id, put, o) {
  const a = A(), W = +q.c.dataset.w, H1 = +q.c.dataset.h, L = JSON.parse(q.c.dataset.bars || '[]'); box.classList.add('kbars301');
  const back = (i) => { const all = document.querySelectorAll(`[data-kbar^="${id}:"]`), n = document.querySelector(`[data-kbar="${id}:${i}"]`) || all[all.length - 1]; if (n) n.focus({ preventScroll: true }); };
  L.forEach((b, i) => {
    const pct = Math.round(o.share(i) * 100), n = a.el('div', { class: 'kbar301', role: 'slider', tabindex: 0, 'data-kbar': id + ':' + i, 'aria-label': b.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': pct + '%', 'aria-orientation': b.vert ? 'vertical' : 'horizontal',
      style: `left:${100 * (b.x - 2) / W}%;top:${100 * (b.y - 2) / H1}%;width:${100 * (b.w + 4) / W}%;height:${100 * (b.h + 4) / H1}%` });
    n.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key], pg = { PageDown: 1, PageUp: -1 }[e.key];
      if (pg && o.page) { e.preventDefault(); e.stopPropagation(); o.page(pg); a.renderPanel(); back(i); return; }
      if (d == null) return;
      e.preventDefault(); e.stopPropagation();
      if (put(i, Math.max(0, Math.min(1, b.frac + d))) === false) return;
      a.save(); a.renderPanel(); back(i);
    });
    box.append(n);
  });
  return box;
}
const VLOG = Array.from({ length: 51 }, (_, x) => x === 50 ? 1000 : Math.trunc(10 * (Math.exp(2.302 + x / 20.85) - 10)));
const vPercBar = (pm) => { for (let x = 0; x < 51; x++) if (VLOG[x] >= pm) return Math.max(0, x - 1); return 50; };
function techBox301() {
  const a = A(), p = a.me(), W = pickW(BAR_WORDS), names = pickW(TECH_NAMES12), S1 = STR301(1001), col = COL301();
  const keys = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'].slice(0, H().feature(G(), 'noRadical') ? 5 : 6); // (rules without Radical: no word for a bar that isn't there)
  const q = qdCanvas(228, 96, W.head), x = q.x, bg = col ? (V4 ? '#cccccc' /* (4.0.5's window grey, shot 008) */ : RGB301.grey) : '#fff';
  const vals = () => { const t = keys.reduce((s0, k) => s0 + (p.talloc[k] || 0), 0) || 1; return keys.map(k => Math.round(1000 * (p.talloc[k] || 0) / t)); };
  const draw = () => {
    q.rect(0, 0, 228, 96, bg);
    q.text(S1[11] || W.head, 3, 10); q.text(S1[12] || W.levels, 3, 25);
    TECH12.forEach((k, i) => { q.text(names[i], LOC() ? Math.max(0, Math.min(5, 47 - Math.ceil(q.width(names[i])))) : 5, 35 + 10 * i); q.text(String(p.tech[k]), 50, 35 + 10 * i); });
    const X0 = 80, Yb = 66;
    q.vline(X0, 15, 66); for (let k = 10; k <= 100; k += 10) q.hline(X0 - 2, X0, 65 - vPercBar(10 * k));
    let x1 = X0;
    vals().forEach((v, i) => {
      q.hline(x1, x1 + 23, Yb);
      const h = v < 1 ? 0 : vPercBar(v), l = x1 + 7, r = x1 + 22, t = Yb - h;
      if (col) {
        const hue = ((50 - h) * 0x1ba - 0x5655) & 0xffff;
        q.rect(l, t, r, Yb, css8(hsv2rgb([hue, 0xffff, 0xffff])));
        if (h > 0) {
          const hi = css8(hsv2rgb([hue, 0x7fff, 0xffff])), lo = css8(hsv2rgb([hue, 0xffff, 0x7fff]));
          q.rect(l - 2, t - 2, l - 1, Yb, hi); q.rect(l - 2, t - 2, r + 2, t - 1, hi); q.rect(l - 1, t - 1, l, Yb, hi); q.rect(l - 1, t - 1, r + 1, t, hi);
          q.rect(r, t, r + 1, Yb, lo); q.rect(r + 1, t - 1, r + 2, Yb, lo);
        }
      } else q.rect(l, t, r, Yb, '#000');
      const nm = S1[i] || names[i] || 'Radical', w = q.width(nm);
      q.text(nm, l + Math.trunc((15 - w) / 2), 75 + (i % 2) * 10);
      x1 += 22;
    });
    q.hline(x1, x1 + 8, Yb);
    q.c.dataset.bars = JSON.stringify(vals().map((v, i) => ({ x: 87 + 22 * i, y: 16, w: 15, h: 50, vert: true, frac: (v < 1 ? 0 : vPercBar(v)) / 50, label: S1[i] || names[i] || 'Radical' }))); q.c.dataset.w = '228'; q.c.dataset.h = '96';
  };
  draw();
  q.c.style.touchAction = 'none';
  q.c.addEventListener('pointerdown', (ev) => {
    const pt = q.at(ev), i = Math.floor((pt.h - 87) / 22), off = (pt.h - 87) - 22 * i;
    if (i < 0 || i >= keys.length || off < 0 || off >= 15 || pt.v < 13 || pt.v > 74) return; // (to just above the names: a finger on a short bar lands under its base line)
    ev.preventDefault();
    if ((A().turnLock && A().turnLock('tech'))) return; // (ClickInTechWin's GiveTurnEndedWarning)
    const sc = H().barScale(G(), 'tech');
    // (DoVBarClick kind 2 @d0582, 4.0.5's @5060c: each step from the shares as they stand, rs.dragTech)
    const move = (e) => { const px = Math.max(0, Math.min(50, 66 - q.at(e).v)); A().dragTech(p, keys[i], Math.trunc(sc.toValue(px / 50))); draw(); };
    const up = (e) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); move(e); a.save(); a.renderPanel(); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev);
  });
  return keyBars301(a.el('section', { class: 'box tech12 tech301', 'aria-label': W.head }, q.c), q, 'tech', (i, f) => {
    if (a.turnLock && a.turnLock('tech')) return false; const v0 = vals()[i];
    A().dragTech(p, keys[i], Math.trunc(H().barScale(G(), 'tech').toValue(Math.round(f * 50) / 50))); return v0 !== vals()[i];
  }, { share: (i) => vals()[i] / 1000 });
}
// 3.0.1's words: its STR# lists (English 3.0.1; in French 3.0.1F's), js/lang-data.js
// (in a language the program never had, its lines are the interface's: a name's "%.*s" is js/ui-text.js's "%s"; not the reports, 1000, which are read against the English)
const LSTR = {}, strIn = (S, k) => { if (!LOC() || !S.length) return S; const c = uiLang() + k + (H().fixed(G(), 'translations') ? '+' : ''); return LSTR[c] || (LSTR[c] = S.map(t => (typeof t === 'string' && /[A-Za-z]{3}/.test(t) ? A().tl(t.replace(/%\.\*s/g, '%s')) : t))); };
const STR301 = (id) => { const L = window.HOLANG && (lang() === 'fr' ? HOLANG.mac301Fr : HOLANG.mac301En), S = (L && L[String(id)]) || []; return +id === 1000 ? S : strIn(S, '3:' + id); };
const COL301 = () => COLOUR3;
// The 3.0.1 skins draw these panes for any ruleset played in them: 3.0.1's own keeps a colony's terraform / mine split as rs.bars (per mille
// of the two, -1 finished); any other the remake's s.terra, with a part finished as the 1.2 panes see it (colonyBars)
function bars301(s) {
  const rs = H().rules(G()); if (rs.bars) return rs.bars(s);
  const v = colonyBars(s, A().me()); if (v[0] < 0 && v[1] < 0) return [-1, -1]; if (v[0] < 0) return [-1, 1000]; if (v[1] < 0) return [1000, -1];
  const t = Math.round(1000 * (s.terra == null ? 0.5 : s.terra)); return [t, 1000 - t];
}
const setBars301 = (s, t, x) => { const rs = H().rules(G()); if (rs.setBars) rs.setBars(s, t, x); else s.terra = t / 1000; };
// sprintf as 3.0.1's strings need it: %s, %d, %.*s and %N.Md (at least M digits: "%d.%1.1d°F", "%d.%2.2dG")
const cfmt = (t, ...v) => { let i = 0; return t.replace(/%(\.\*)?(\d*)(?:\.(\d+))?([sd])|%%/g, (m, star, w, prec, c) => { if (m === '%%') return '%'; let x = String(v[i++]); if (c === 'd' && prec) { const neg = x.startsWith('-'); x = (neg ? '-' : '') + x.replace('-', '').padStart(+prec, '0'); } return w ? x.padStart(+w) : x; }); };
// The money pane (DrawIncomeRect @154294): the rect (the window's +0x70 + 4 down, 34 high, 226 wide) erased (black and white) or, on a
// colour screen (the window's depth, +0xc2, 4 or more), painted in the panes' grey (RGBForeColor -$ba6: 0xBBBB, shot012) less its 2 bottom
// rows. In bold, right-aligned at 87: "Reserve Metal:", "Ship Savings:", "Total Money:" (STR# 1005.4, .2, .3) on the base lines 10, 20, 30;
// at 90 the reserve metal (player +0x1c, LongToNiceString), Ship Savings (+0x10, "$%s", 1005.9; red, ForeColor 205, when below 0) and
// Total Money (+8, "$%s"). Then plain, right-aligned at the right edge less 1: the metal's change ((+0x24) "(up %s)" / "(down %s)", 1005.7
// and .8, in full), the interest (+0x14, the program's own "(Int: %s)", LongToNiceShortString) and Total Money's change ((+0xc) "(up $%s)" /
// "(down $%s)", 1005.5 and .6, short). A line along the bottom less 2, and one down the right edge less 1.
// 4.0.5's words (HOLANG.mac405En: its STR# lists by number; English only, as the program is)
const STR405 = (id) => { const L = window.HOLANG && HOLANG.mac405En, S = (L && L[String(id)]) || []; return S.length && french3() ? STRS405F[id] || (STRS405F[id] = S.map(t => LINES405F[t] || (/%/.test(t) ? t : say301(t)))) : strIn(S, '4:' + id); };
// (the panes' lines in a French game: 3.0.1F's STR# 1005, 4000 and 4001 where the English is the same or says the same of the same thing; « Revenu net: » is ours)
const STRS405F = {}, LINES405F = { 'Savings:': 'Placements:', 'Net Income:': 'Revenu net:', '(up $%s)': '(+ $%s)', '(down $%s)': '(- $%s)', '(up %s)': '(+ %s)', '(down %s)': '(- %s)', '(Int: $%s)': '(intérêt $%s)', 'No One': 'Personne', 'Gravity:': 'Gravité:', Uninhabited: 'Inhabitée', Unknown: 'Inconnue', 'You have no information about this planet.': "Pas d'information sur cette planète.",
  '%s (Dist %d; Time %d)': '%s (Dist %d; Temps %d)', 'Going to %s (D %d; T %d) via %s': 'Allant à %s (D %d; T %d) via %s', 'Speed: %d': 'Vitesse: %d', 'Scrap: %s': 'Recycl.: %s', '%.*s stationed at %s.': '%.*s en orbite à %s.', '%.*s leaving %s for %s to arrive in %d.': '%.*s quittant %s pour %s. Prévision: %d.',
  '%.*s to arrive at %s in %d.': '%.*s arrivant à %s en %d.', '%.*s marooned at %s.': '%.*s en panne sèche à %s.', '%s dead': '%s morts', 'You’re allied with %s.': 'Vous êtes allié avec %s.' };
// Mac 4.0.5's DrawIncomeRect @113340, the same three rows as 3.0.1's in its own words and look: Geneva (TextFont 3) bold, on a colour
// screen (depth 4 or more) the pane painted grey first (RGBForeColor, #cccccc in Jake's shot 012) and on a 1-bit one erased; every
// string drawn twice, white (ForeColor 30) one pixel down and right, then black (33) on it. Left, right-aligned at 87: "Metal:",
// "Savings:", "Net Income:" (STR# 6070.4, .2, .3) on baselines 10, 20, 30; at 90 the metal (player +0x1c, LongToNiceString), the savings
// (+0x10, "$%s" 6070.9; ForeColor 205, red, below zero) and the net income (+8, "$%s"). Then plain (TextFace 0), right-aligned at the
// pane's right less 1: the metal's change ("(up %s)" / "(down %s)", .7 / .8, in full), the interest (+0x14, "(Int: $%s)" .10,
// LongToNiceShortString) and the net income's change ("(up $%s)" / "(down $%s)", .5 / .6, short). A line along the bottom less 2 and one
// down the right edge less 1, as 3.0.1's. (The remake's p.net301 is the +8 the rules keep: equal to HO.projected's net each turn.)
// (4.0.5's panes in the Mac's own Geneva 9, plain and bold: the bitmap faces the DOS skin carries, js/skins/dos/style.css, at 12 CSS pixels a 9-point
// line as the battle window's GEN93; the 3.0.1 panes' G9 / G9B fall back to the system's Geneva or Verdana)
const G9M = "12px 'Mac Geneva 9', Geneva, Verdana, sans-serif", G9MB = "12px 'Mac Geneva 9 Bold', Geneva, Verdana, sans-serif";
// (another version's rules keep no such figures, and these rows read $0 under them: the turn's own reckoning there, as Windows 4.0.5's pane. 1 Jan 2027, Crossover 79)
const net301 = (g, p) => p.net301 != null ? p.net301 : H().projected(g, p).net || 0, interest301 = (g, p) => p.oInterest != null ? p.oInterest : H().projected(g, p).interest || 0;
function incomeBox405() {
  const a = A(), g = G(), p = a.me(), S = STR405(6070), col = COL301();
  // (33 rows: its rule, the window's 165, is the last; the players' and budget's pane starts under it at 166, shot 008's 206)
  const q = qdCanvas(226, 33, S[3] || 'Metal:');
  if (col) q.rect(0, 0, 226, 32, '#ccc');
  const sh = { shadow: '#fff' };
  const L = (t, v) => q.text(t, 0, v, G9MB, Object.assign({ right: 87 }, sh));
  const V = (t, v, color) => q.text(t, 90, v, G9MB, Object.assign({ color }, sh));
  const R = (t, v) => q.text(t, 0, v, G9M, Object.assign({ right: 225 }, sh));
  L(S[3] || 'Metal:', 10); L(S[1] || 'Savings:', 20); L(S[2] || 'Net Income:', 30);
  V(H().niceNum(Math.round(p.metal)), 10);
  V(fill(S[8] || '$%s', H().niceNum(Math.round(p.savings))), 20, p.savings < 0 && col ? '#dd0000' : null);
  V(fill(S[8] || '$%s', H().niceNum(Math.round(net301(g, p)))), 30);
  const ch = (which) => { const c = (p.chg && p.chg[which]) || 0, up = c >= 0, n = Math.abs(Math.round(c));
    return which === 'metal' ? fill(S[up ? 6 : 7] || (up ? '(up %s)' : '(down %s)'), H().niceNum(n)) : fill(S[up ? 4 : 5] || (up ? '(up $%s)' : '(down $%s)'), H().niceShort(n)); };
  R(ch('metal'), 10);
  R(fill(S[9] || '(Int: $%s)', H().niceShort(Math.round(interest301(g, p)))), 20);
  R(ch('income'), 30);
  q.hline(0, 227, 32); q.vline(225, 0, 33);
  return a.el('section', { class: 'box info12 info301 info405' }, q.c);
}
function incomeBox301() {
  if (V4) return incomeBox405();
  const a = A(), g = G(), p = a.me(), rs = H().rules(g), S = STR301(1005), col = COL301();
  // (33 rows: its rule, the window's 165, is the last; the players' and budget's pane starts under it at 166, shot 012's 206)
  const q = qdCanvas(226, 33, S[3] || 'Reserve Metal:');
  if (col) q.rect(0, 0, 226, 32, '#bbb');
  const L = (t, v) => q.text(t, 0, v, G9B, { right: 87 });
  const V = (t, v, color) => q.text(t, 90, v, G9B, { color });
  const R = (t, v) => q.text(t, 0, v, G9, { right: 225 });
  const fmt = (t, x) => fill(t, x);
  L(S[3] || 'Reserve Metal:', 10); L(S[1] || 'Ship Savings:', 20); L(S[2] || 'Total Money:', 30);
  V(H().niceNum(Math.round(p.metal)), 10);
  V(fmt(S[8] || '$%s', H().niceNum(Math.round(p.savings))), 20, p.savings < 0 && col ? '#dd0000' : null); // (redColor, as an 8-bit screen shows it; black on a 1-bit screen)
  V(fmt(S[8] || '$%s', H().niceNum(Math.round(net301(g, p)))), 30);
  const ch = (which) => { const c = (p.chg && p.chg[which]) || 0, up = c >= 0, n = Math.abs(Math.round(c));
    return which === 'metal' ? fmt(S[up ? 6 : 7] || (up ? '(up %s)' : '(down %s)'), H().niceNum(n)) : fmt(S[up ? 4 : 5] || (up ? '(up $%s)' : '(down $%s)'), H().niceShort(n)); };
  R(ch('metal'), 10);
  R(rs.interestRow ? rs.interestRow(Math.round(interest301(g, p)), H().currency(g)) : `(Int: ${H().niceShort(Math.round(interest301(g, p)))})`, 20); // (the window's own words, whatever the rules)
  R(ch('income'), 30);
  q.hline(0, 227, 32); q.vline(225, 0, 33);
  return a.el('section', { class: 'box info12 info301' }, q.c);
}
// QuickDraw's ltGray and dkGray patterns (the QD globals' ltGray at A5-$485c, dkGray at -$4864: 88 22 88 22 ..., 77 DD 77 DD ...), as canvas patterns
const qdPat = (x, rows) => { const t = document.createElement('canvas'); t.width = t.height = 8; const c = t.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#000';
  rows.forEach((r, v) => { for (let h = 0; h < 8; h++) if (r & (0x80 >> h)) c.fillRect(h, v, 1, 1); }); return x.createPattern(t, 'repeat'); };
const LTGRAY = [0x88, 0x22, 0x88, 0x22, 0x88, 0x22, 0x88, 0x22], DKGRAY = [0x77, 0xdd, 0x77, 0xdd, 0x77, 0xdd, 0x77, 0xdd];
// 3.0.1's colour table (XWinProc @180bae: eighteen SetRGB at A5-$bf4..), as an 8-bit screen shows them (the system palette: Jake's shot012, shot042)
const RGB301 = { terra: '#00bb00' /* 1F21 B793 1431 */, poor: '#dd0000' /* DD6B 08C2 06A2 */, mine: '#0000dd' /* 0000 0000 D400 */, grey: '#bbbbbb' /* BBBB BBBB BBBB */ };
// DrawPieChart @d2da8 (h, v, depth, ring): a 44 x 44 oval at (h, v); on a colour screen PICT 600 (a bevelled ring) 3 pixels round it; then, unless
// terraforming or mining is finished (-1), the terraform share (player's star slot +0, per mille of the two) as an arc from 12 o'clock clockwise,
// green (A5-$bf4) or, when the planet's gravity is more than 2.56 times the player's either way, red (-$bee), ltGray in black and white; "Terra"
// (1005.17) at (h + 44, v - 2) in the arc's colour; the rest, mine, blue (-$bdc; dkGray), "Mine" (1005.18) right-aligned at (h, v - 2); a frame
// round the oval in black and white
function pieChart301(q, h, v, s, T, X) {
  const a = A(), p = a.me(), col = COL301(), S = STR301(1005), x = q.x;
  if (col) { const ring = a.IMG['dos:p600']; if (ring && ring.width) x.drawImage(ring, h - 3, v - 3, 50, 50); }
  if (T === -1 || X === -1) return;
  const r = Math.max(s.g, p.homeG) / Math.max(0.01, Math.min(s.g, p.homeG));
  const cx = h + 22, cy = v + 22, d6 = Math.trunc(360 * T / 1000);
  const arc = (from, to, fill) => { x.fillStyle = fill; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 22, (from - 90) * Math.PI / 180, (to - 90) * Math.PI / 180); x.closePath(); x.fill(); };
  const tc = col ? (Math.trunc(100 * r) > 256 ? RGB301.poor : RGB301.terra) : qdPat(x, LTGRAY), mc = col ? RGB301.mine : qdPat(x, DKGRAY);
  if (d6 > 0) arc(0, d6, tc);
  q.text(S[16] || 'Terra', h + 44, v - 2, G9, { color: col ? tc : '#000' });
  if (d6 < 360) arc(d6, 360, mc);
  q.text(S[17] || 'Mine', 0, v - 2, G9, { right: h, color: col ? mc : '#000' });
  if (!col) { x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, 21.5, 21.5, 0, 0, Math.PI * 2); x.stroke(); }
}
// The turning planet (DoGratuitousGraphics @1571c2, its first part; the second twinkles the map's stars): called by DrawPlanetRect (1) and by the
// idle loop (IdleTheHo, 0) at most every 10 ticks. Only for your colony with terraforming or mining finished, in the pane's black region (CreateMapWin:
// the rect 96..224 x 0..65 less the planet's 56 x 56 oval at (132, 4)). Each call: the frame count (-$1006) goes on by 1 in 0..223 and the picture
// slides by (count mod 112) pixels. Every fourth frame the 14 stars (-$a58: v, h, from 0, 0, never set first) are drawn out in black, moved a pixel
// left by the idle call, put back at h 127, v RND(1, 64) once past the left edge, and drawn in white: so they cross together as a column, and only
// in the region (behind the planet they don't show). The planet is a 168 x 56 picture strip by the planet's gravity against yours (bigger x 100 over
// smaller): under 150 PICT 6100 + star mod 6, to 200 6110 + mod 3, to 256 6120 + mod 4, else 6130; black and white: the strip's PICT through the oval.
// Colour (depth 4 or more): the strip (PPMp) into a 56 x 56 offscreen at -slide; a cold planet (your ideal temperature over the planet's, in tenths,
// / 107, at most 22: n) gets its ice caps, PICT 6150 at (-slide, n - 22) through RGN 6150 and PICT 6151 at (-slide, 22 - n) through RGN 6151 at
// (-slide, 48 - n); a hot one (the other way, at most 30) the desert strip PPMp 6140 through the square less RGN 6150 at (-slide, -n) and RGN 6151
// at (-slide, 26 + n); then the night side, blended 0xBFFF of black over it (a quarter of the picture left), the region by the count: a half
// (left under 112, right from it) less (count < 56, >= 168) or with (else) an oval as tall as the planet and as wide as how far the count is from 56,
// 112 or 168 or 224; then through the oval into the window.
// (4.0.5's SetupMiscStructures @1a0cba deals each star its own place, h aSynchRand(0, 127) and v (1, 64), so they start scattered and stay
// so, each put back at 127 on its own (Jake's shot 008); 3.0.1 starts them all at 0, 0: a column)
const GRAT = { c: 0, stars: Array.from({ length: 14 }, () => (V4 ? { v: 1 + Math.floor(Math.random() * 64), h: Math.floor(Math.random() * 128) } : { v: 0, h: 0 })), timer: null };
// (4.0.5's region starts at 108 and its planet at 139, 4: Jake's shots 008, 027, 158; 3.0.1's at 96 and 132)
const GREG = { l: V4 ? 108 : 96, r: V4 ? 226 : 224 };
const OVAL301 = { h: V4 ? 139 : 132, v: 4, d: 56 }, inOval301 = (h, v) => { const r = OVAL301.d / 2, dx = h + 0.5 - (OVAL301.h + r), dy = v + 0.5 - (OVAL301.v + r); return dx * dx + dy * dy <= r * r; };
function gratuitous301(x, s, idle) {
  const a = A(), p = a.me(), col = COL301(), IMG = a.IMG;
  GRAT.c = (GRAT.c + 1) % 224;
  const c = GRAT.c, off = c % 112, sid = s.id;
  if ((c & 3) === 3) GRAT.stars.forEach((st) => {
    const put = (fill) => { const h = GREG.l + st.h, v = st.v; if (h >= GREG.l && h < GREG.r && v >= 0 && v < 65 && !inOval301(h, v)) { x.fillStyle = fill; x.fillRect(h, v, 1, 1); } };
    put('#000');
    if (idle) st.h -= 1;
    if (st.h < 0) { st.h = V4 ? 127 : GREG.r - GREG.l - 1; st.v = 1 + Math.floor(Math.random() * 64); }
    put('#fff');
  });
  const r = Math.trunc(100 * Math.max(s.g, p.homeG) / Math.max(0.01, Math.min(s.g, p.homeG)));
  const pic = r < 150 ? 6100 + sid % 6 : r <= 200 ? 6110 + sid % 3 : r <= 256 ? 6120 + sid % 4 : 6130;
  const tex = IMG['dos:p' + pic]; if (!tex || !tex.width) return;
  const D = OVAL301.d, o = document.createElement('canvas'); o.width = o.height = D;
  const ox = o.getContext('2d'); ox.imageSmoothingEnabled = false;
  ox.drawImage(tex, -off, 0);
  if (col) {
    // a picture at (ih, iv) through masks: inside the first (cap), or through the square less all of them (desert)
    const through = (im, masks, ih, iv, minus) => {
      if (!im || !im.width || masks.some(([m]) => !m || !m.width)) return;
      const t = document.createElement('canvas'); t.width = t.height = D; const tx = t.getContext('2d');
      tx.drawImage(im, ih, iv); tx.globalCompositeOperation = minus ? 'destination-out' : 'destination-in';
      masks.forEach(([m, h, v]) => tx.drawImage(m, h, v));
      ox.drawImage(t, 0, 0);
    };
    const d10 = Math.round(10 * (p.homeT - s.t)); // (your ideal less the planet's: above 0 it is colder)
    if (d10 > 0) {
      const n = Math.min(22, Math.trunc(d10 / 107));
      through(IMG['dos:p6150'], [[IMG['dos:rgn6150'], -off, n - 22]], -off, n - 22, false);
      through(IMG['dos:p6151'], [[IMG['dos:rgn6151'], -off, 48 - n]], -off, 22 - n, false);
    } else if (d10 < 0) {
      const n = Math.min(30, Math.trunc(-d10 / 107));
      through(IMG['dos:p6140'], [[IMG['dos:rgn6150'], -off, -n], [IMG['dos:rgn6151'], -off, 26 + n]], -off, 0, true);
    }
    // the night side
    const m = document.createElement('canvas'); m.width = m.height = D; const mx = m.getContext('2d');
    const half = c < 112 ? [0, D / 2] : [D / 2, D], w = c < 56 ? 56 - c : c < 112 ? c - 56 : c < 168 ? 168 - c : c - 168, el = Math.trunc((D - w) / 2);
    mx.fillStyle = '#000'; mx.fillRect(half[0], 0, half[1] - half[0], D);
    mx.globalCompositeOperation = (c < 56 || c >= 168) ? 'destination-out' : 'source-over';
    if (w > 0) { mx.beginPath(); mx.ellipse(el + w / 2, D / 2, w / 2, D / 2, 0, 0, Math.PI * 2); mx.fill(); }
    mx.globalCompositeOperation = 'source-in'; mx.fillStyle = 'rgba(0,0,0,' + (0xbfff / 0xffff) + ')'; mx.fillRect(0, 0, D, D);
    ox.drawImage(m, 0, 0);
  }
  x.save(); x.beginPath(); x.ellipse(OVAL301.h + D / 2, OVAL301.v + D / 2, D / 2, D / 2, 0, 0, Math.PI * 2); x.clip();
  x.imageSmoothingEnabled = false; x.drawImage(o, OVAL301.h, OVAL301.v); x.restore();
}
// the idle loop's call, every 10 ticks, on the pane as it is now
function gratuitousTick() {
  const cv = document.querySelector('#panel .planet301 canvas[data-planet]');
  const g = G(); if (!cv || !g) { clearInterval(GRAT.timer); GRAT.timer = null; return; }
  const s = g.stars[+cv.dataset.planet]; if (!s) return;
  const K = +cv.dataset.k || 2, x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0);
  gratuitous301(x, s, true);
}
// The planet pane (DrawPlanetRect @15491e): 226 x 68. Erased, or on a colour screen painted grey (A5-$ba6) less its right column (and, for your colony
// with terraforming or mining finished, less the 130 pixels at the right, which are black: the region -$10a8, CreateMapWin's rect round the planet's oval,
// where DoGratuitousGraphics draws the turning planet). The star's name in Chicago 12 centred at 43, base line 11; then Geneva 9:
//   no information (its info year below 2000): "You have no information about this planet." (1005.20) at (3, 22);
//   else "Pop:", "Temp:", "Gravity:", "Metal:" (1005.13-16) right-aligned at 40 on 32, 42, 52, 62; at 45 the temperature (720 less the player's
//   ideal plus the star's, in tenths: "%d.%1.1d°F", 4000.3), the gravity (100 x the star's over the player's: "%d.%2.2dG", 4000.4) and the metal;
//   yours: "Income:" (1005.12) at (5, 22), at 45 the colony's income ("$%s") and its population (on 32), then the pie chart at (130, 12) or the
//     planet's picture;
//   another's or nobody's: "Owner:" (4000.5) right-aligned at 40 on 22, at 45 the owner's name or "No One" (4000.38); at 45 on 32 "Uninhabited" or
//     "Unknown" (1005.21, .22); "Info Date:" (4000.7) at (100, 22) and the year at 155; "Battle Date:" (4000.10) at (100, 32) and the year at 155
//     when you know of a battle there.
// Rules at 65 and 67 and down 225. A click on your colony's pane while one part is not finished is DoPieClick @d3028: the beep if the other is finished;
// else, while the button is down, the angle round the pie (PtToAngle, 1 to 359; across 12 o'clock it stops at the end it came from) sets terraforming
// to (angle - 1) x 1000 / 358 and mining to the rest, and the pie and the budget bars are drawn again.
// Mac 4.0.5's DrawPlanetRect @113ab0: 226 x 68, erased or on a colour screen painted grey (#cccccc) to 108, or to the whole width when you have
// no information (the info year below 2000), or to 98 when your colony's slider is there; the rest black, DoGratuitousGraphics' stars and the
// planet's picture (3.0.1's routine, as gratuitous301: here for every star you know, not only your finished colonies). Every string twice, white
// one pixel down and right, then black: the star's name in Chicago 12 centred at 43 on 11; then Geneva 9: "You have no information about this
// planet." at (3, 22); else "Pop:", "Temp:", "Gravity:", "Metal:" (STR# 6070.13-16) right-aligned at 40 on 32, 42, 52, 62 and at 45 the figures
// (the temperature by CreateTempString, °F or °C); yours: "Income:" (6070.12) at (5, 22) and the colony's income at 45 ("$%s"), its people on 32;
// another's or nobody's: "Owner:" (6170.6) right-aligned at 40 on 22, the owner or "No One" (6170.30) at 45, "Uninhabited" / "Unknown" (6070.21,
// .22) at 45 on 32. No Info Date or Battle Date (3.0.1's). Three rules along the bottom (65, 66, 67) and one down the right. Your colony with
// both terraforming and mining unfinished (star +0x18f0, +0x18f2 not -1) has DrawVSliderBar @11448c at (98, 0): PICT 900 (colour 901, 10 x 67)
// and the thumb PICT 902 (903, 8 x 4) at (99, 1 + terraforming x 62 / 1000); ClickVSliderControl @110180 sets terraforming to
// clamp(v - 2, 0, 62) x 1000 / 62 and mining to the rest while the button is down, and draws the budget bars again.
function planetBox405() {
  const a = A(), g = G(), p = a.me(), sid = a.UI.sel, s = sid != null ? g.stars[sid] : null, S = STR405(6070), S7 = STR405(6170), col = COL301();
  const q = qdCanvas(226, 68, s ? s.name : '');
  let box = a.el('section', { class: 'box planet12 planet301 planet405' }, q.c);
  const yours = !!s && s.owner === a.ME, k = s ? H().know(g, p, sid) : null, info = !!s && (yours || !!(k && k.explored));
  const B = yours ? bars301(s) : null, slider = !!B && B[0] !== -1 && B[1] !== -1;
  const sh = { shadow: '#fff' }, T = (t, h0, v, o) => q.text(t, h0, v, (o && o.font) || G9M, Object.assign({}, sh, o));
  if (col) q.rect(0, 0, !info ? 225 : slider ? 98 : 108, 65, '#ccc');
  if (s) {
    T(s.name, 0, 11, { font: SYS3, center: 43 }); // (Chicago 12: the battle window's bitmap face)
    if (!info) T(S[19] || 'You have no information about this planet.', 3, 22);
    else {
      const src = yours ? s : k, L = (t, v) => T(t, 0, v, { right: 40 }), at = (t, v) => T(t, 45, v);
      L(S[12] || 'Pop:', 32); L(S[13] || 'Temp:', 42); L(S[14] || 'Gravity:', 52); L(S[15] || 'Metal:', 62);
      const t10 = Math.round(10 * (72 + (src.t - p.homeT))), gr = Math.trunc(100 * src.g / Math.max(0.01, p.homeG));
      at(temp405(Math.round(10 * (src.t - p.homeT))), 42); // (CreateTempString: °F, or °C with the Preferences' box)
      at(cfmt(S7[4] || '%d.%2.2dG', Math.trunc(gr / 100), gr % 100), 52);
      at(H().niceNum(Math.round(src.metal)), 62);
      if (yours) { T(LOC() ? 'Inc.:' : S[11] || 'Income:', french3() || LOC() ? 0 : 5, 22, french3() || LOC() ? { right: 40 } : null); at(fill(S[8] || '$%s', H().niceNum(Math.round(H().planetIncome(g, p, s)))), 22); at(H().niceNum(H().popNum(g, s.pop)), 32); }
      else { L(S7[5] || 'Owner:', 22); at(k.owner >= 0 ? g.players[k.owner].name : (S7[29] || 'No One'), 22); at(k.owner >= 0 ? (S[21] || 'Unknown') : (S[20] || 'Uninhabited'), 32); }
      q.rect(108, 0, 226, 65, '#000');
      q.c.dataset.planet = String(s.id); gratuitous301(q.x, s, false); if (!GRAT.timer) GRAT.timer = setInterval(gratuitousTick, 1000 / 6);
      if (slider) {
        const IMG = a.IMG, bar = IMG['dos:p901'], th = IMG['dos:p903'], off = Math.max(0, Math.min(62, Math.trunc(B[0] * 62 / 1000)));
        q.x.imageSmoothingEnabled = false;
        if (bar && bar.width) q.x.drawImage(bar, 98, 0); else q.rect(98, 0, 108, 67, '#888');
        if (th && th.width) q.x.drawImage(th, 99, 1 + off); else q.rect(99, 1 + off, 107, 5 + off, '#fff');
        q.c.style.touchAction = 'none';
        q.c.addEventListener('pointerdown', (ev) => {
          const pt0 = q.at(ev); if (pt0.h < 98 || pt0.h >= 108) return;
          ev.preventDefault();
          if ((A().turnLock && A().turnLock('gauge'))) return; // (ClickVSliderControl's GiveTurnEndedWarning)
          const move = (e) => { const v = q.at(e).v, t = Math.trunc(Math.max(0, Math.min(62, Math.trunc(v) - 2)) * 1000 / 62); if (t !== bars301(s)[0]) { setBars301(s, t, 1000 - t); const c = planetBox405(); box.replaceWith(c); box = c; } };
          const up = (e) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); move(e); a.save(); a.renderPanel(); };
          window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev);
        });
      }
    }
  }
  q.hline(0, 226, 65); q.hline(0, 226, 66); q.hline(0, 226, 67); q.vline(225, 0, 68);
  if (slider) keySplit301(box, q, s, [97, 0, 12, 67]);
  // (ClickInMapWindow: a click in the pane but its slider column, right - 130 .. right - 120 while the slider is there, opens DoTerraformDlg)
  if (s) q.c.addEventListener('click', (ev) => { const h = q.at(ev).h; if (slider && h >= 96 && h < 108) return; terraform405(s.id); });
  return box;
}
// The terraform / mine split by the keyboard (the remake's own; 26 Dec 2026): a slider over 3.0.1's pie or 4.0.5's gauge, at x, y, w, h of the pane's canvas. The arrows move it by 5%, right and down as the thumb
// goes and the pie's hand turns: more terraforming.
function keySplit301(box, q, s, at) {
  const a = A(), W = 226, H1 = 68, tl = a.tl || ((t) => t), v = bars301(s)[0], pct = Math.round(v / 10); box.classList.add('kbars301');
  const n = a.el('div', { class: 'kbar301 ksplit301', role: 'slider', tabindex: 0, 'data-key': 'split', 'aria-label': tl('Terraform') + ' / ' + tl('Mine'), 'aria-orientation': 'vertical', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': `${tl('Terraform')} ${pct}%, ${tl('Mine')} ${100 - pct}%`,
    style: `left:${100 * at[0] / W}%;top:${100 * at[1] / H1}%;width:${100 * at[2] / W}%;height:${100 * at[3] / H1}%` });
  n.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 50, ArrowDown: 50, ArrowLeft: -50, ArrowUp: -50 }[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation(); if (a.turnLock && a.turnLock('gauge')) return;
    const t = Math.max(0, Math.min(1000, bars301(s)[0] + d)); setBars301(s, t, 1000 - t); a.save(); a.renderPanel();
  });
  box.append(n);
}
function planetBox301() {
  if (V4) return planetBox405();
  const a = A(), g = G(), p = a.me(), rs = H().rules(g), sid = a.UI.sel, s = sid != null ? g.stars[sid] : null, S = STR301(1005), S4 = STR301(4000), col = COL301();
  const q = qdCanvas(226, 68, s ? s.name : '');
  let box = a.el('section', { class: 'box planet12 planet301' }, q.c);
  const yours = !!s && s.owner === a.ME, B = yours ? bars301(s) : null, done = !!B && (B[0] === -1 || B[1] === -1);
  if (col) q.rect(0, 0, done ? 96 : 225, 68, RGB301.grey);
  if (done) q.rect(96, 0, 224, 65, '#000');
  if (s) {
    const k = H().know(g, p, sid);
    q.text(s.name, 0, 11, SYS12, { center: 43 });
    if (!yours && !(k && k.explored)) q.text(S[19] || 'You have no information about this planet.', 3, 22);
    else {
      const src = yours ? s : k, L = (t, v) => q.text(t, 0, v, G9, { right: 40 }), at = (t, v) => q.text(t, 45, v);
      L(S[12] || 'Pop:', 32); L(S[13] || 'Temp:', 42); L(S[14] || 'Gravity:', 52); L(S[15] || 'Metal:', 62);
      const t10 = Math.round(10 * (72 + (src.t - p.homeT))), gr = Math.trunc(100 * src.g / Math.max(0.01, p.homeG));
      const tc = H().panelTemp ? H().panelTemp(g, t10 / 10) : null; // (a ruleset released in °C writes its own: the Amiga's, the German DOS ...; 22 Dec 2026)
      at(tc && /C$/.test(tc) ? tc : cfmt(S4[2] || '%d.%1.1d°F', Math.trunc(t10 / 10), Math.abs(t10 % 10)), 42);
      at(cfmt(S4[3] || '%d.%2.2dG', Math.trunc(gr / 100), gr % 100), 52);
      at(H().niceNum(Math.round(src.metal)), 62);
      if (yours) {
        q.text(LOC() ? 'Inc.:' : S[11] || 'Income:', 5, 22, null, LOC() ? { right: 40 } : null); at(fill(S[8] || '$%s', H().niceNum(Math.round(H().planetIncome(g, p, s)))), 22);
        at(H().niceNum(H().popNum(g, s.pop)), 32);
        if (!done) pieChart301(q, 130, 12, s, B[0], B[1]);
        else { q.c.dataset.planet = String(s.id); gratuitous301(q.x, s, false); if (!GRAT.timer) GRAT.timer = setInterval(gratuitousTick, 1000 / 6); }
      } else {
        L(S4[4] || 'Owner:', 22); at(k.owner >= 0 ? g.players[k.owner].name : (S4[37] || 'No One'), 22);
        at(k.owner >= 0 ? (S[21] || 'Unknown') : (S[20] || 'Uninhabited'), 32);
        q.text(S4[6] || 'Info Date:', 100, 22, null, { max: 53 }); q.text(String(2000 + Math.max(0, k.seen) * 10), 155, 22);
        const bs = a.lastBattles(sid); if (bs.length) { q.text(S4[9] || 'Battle Date:', 100, 32, null, { max: 53 }); q.text(String(bs[bs.length - 1].year), 155, 32); }
      }
    }
  }
  q.hline(0, 226, 65); q.hline(0, 226, 67); q.vline(225, 0, 68);
  if (yours && B && !done) keySplit301(box, q, s, [128, 10, 48, 48]);
  if (yours && B && !(B[0] === -1 && B[1] === -1)) {
    q.c.style.touchAction = 'none';
    q.c.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (done) { a.beep(); return; }
      if ((A().turnLock && A().turnLock('gauge'))) return;
      let last = Math.trunc(358 * B[0] / 1000) + 1, moved = false; // (DoPieClick: Terraform x 0x166 / 1,000 + 1; 360 until 14 Dec 2026)
      const move = (e) => {
        const pt = q.at(e); let ang = Math.round(Math.atan2(pt.h - 152, -(pt.v - 34)) * 180 / Math.PI); if (ang < 0) ang += 360;
        if (last < 20 && ang > 338 && moved) ang = 1; if (last > 339 && ang < 20 && moved) ang = 359;
        ang = Math.max(1, Math.min(359, ang));
        const t = Math.trunc((ang - 1) * 1000 / 358);
        if (t !== bars301(s)[0]) { setBars301(s, t, 1000 - t); const c = planetBox301(); box.replaceWith(c); box = c; }
        last = ang; moved = true;
      };
      const up = (e) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); move(e); a.save(); a.renderPanel(); };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev);
    });
  }
  return box;
}
// The fleet pane, in the panel's rows 68 to 132 (A5 world: the fleet rect 70..129 x 0..226, the drag bar 130..132 under it; the fleet list's scroll
// bar, GrowMapWin: 214..226 x 89..131; here drawn as a plain System 7 scroll bar).
//   DrawSelectedFleetInfo @155826: the rect (1, 68)..(225, 89) erased or grey; for the star's selected fleet (one of yours there): "Fleet to be
//     scrapped for metal." (4000.12) at (4, 76) if it is marked (fleet +7); else with no orders "Stationed at:" (4000.13) at (4, 76) and the star at
//     (71, 76); with orders to its next stop "Departing to:" (.14) and "%s (Dist %d; Time %d)" (.15) at 71; on a route "Going to %s (D %d; T %d)
//     via %s" (.16) at 4. Then "Fuel: %d/%d" (.17: the design's range less the fuel used, the range) at (4, 86), "Speed: %d" (.18) at 71 and at
//     126 a colony fleet's "Full" or "Empty" (.19, .20; colonists aboard, +6), another's "Scrap: %s" (.21, LongToNiceString: what scrapping it
//     returns you, ScrapFleetsAndTypes: three quarters of its metal; shot012's one Columbus (1/1) Scout 497 = 663 x 3 / 4).
//   DrawFleetRect @1551a0: the list (0, 90)..(214, 130) erased or grey; four rows of 10 from 90: your fleets at the star from the scroll bar's
//     value (DrawOneFleet @155516), then the other players' (DrawOneOtherFleet @155728: RecalcFleetsAtNewStar's "%P’s %P", the owner and the
//     fleet, for a star you own or have a fleet at, fleets not built this turn; the ruleset's otherFleetRow), "There are no fleets at this planet."
//     (4000.11) at (3, 99) when there are none; a rule along 89 and one down 225; the drag bar painted black. (A bracket joins a fleet to the
//     one it will join, fleet +0x1a: 3.0.1 has no way to set one, so none is drawn.)
//   DrawOneFleet: the row erased (grey in colour), the selected fleet's in black with the words in grey (white in black and white); bold with
//     orders (+0x12), italic when built this turn (+9), condensed when wider than the row; at (3, row + 8) the fleet's description
//     (MakeFleetDescription); a fleet marked for scrapping gets the 50% grey pattern ORed over its row in grey (black on the selected row; white
//     in black and white).
//   ClickInFleetRect @150f3c: a click on a row of your fleets selects it.
const FLT301 = { top: 0 };
// The drag bar's place (ClickInDragBar @150de2, 4.0.5 @110a10; GrowMapWin @1523fc, 4.0.5 @120306): 'Stup' +0x70 (4.0.5's +0x80), P, is the
// fleet rect's foot, 129 at first; the drag bar is P + 1 to P + 4, the money pane P + 4 to P + 38, the players and budget below it. A drag on the
// bar (DragGrayRgn, the bar's outline in grey, up and down only, the pointer held to 129 .. the window's foot less 100 and to the bar's width;
// let go outside that, nothing) sets P to the old one plus the move, held to those, then down to 129 + 10 k: k more rows of fleets. GrowMapWin sets
// it back to 129 when less than 85 would be left under it (the foot less 15). Kept with the Preferences, as 'Stup' is.
let FOOT301 = 331;
const DRAGKEY = () => (V4 ? 'dragBar405' : 'dragBar301');
const paneP301 = () => { const v = A().Prefs[DRAGKEY()], P = typeof v === 'number' && v >= 129 && (v - 129) % 10 === 0 ? v : 129; return (FOOT301 - 15) - P < 85 ? 129 : P; };
function dragBar301(ev, cv, P, Y0) {
  const a = A(), r = cv.getBoundingClientRect(), k = r.height / (parseFloat(cv.dataset.h) || 65); // (screen pixels a window pixel)
  const lo = 129, hi = FOOT301 - 100, top = (v) => r.top + (v - Y0) * k;
  const ghost = a.el('div', { 'aria-hidden': 'true', style: `position:fixed;left:${r.left}px;width:${r.width}px;top:${top(P + 1)}px;height:${3 * k}px;box-sizing:border-box;border:${Math.max(1, k)}px solid transparent;border-image:repeating-conic-gradient(#000 0 25%, #fff 0 50%) 1 / ${Math.max(1, k)}px / 0 round;mix-blend-mode:difference;pointer-events:none;z-index:50` });
  document.body.append(ghost);
  const vOf = (e) => (e.clientY - r.top) / k + Y0, v0 = vOf(ev);
  const inside = (e) => { const v = vOf(e); return e.clientX >= r.left && e.clientX < r.right && v >= lo && v <= hi; };
  const dv = (e) => Math.round(Math.max(lo, Math.min(hi, vOf(e))) - v0);
  const move = (e) => { ghost.style.top = top(P + 1 + dv(e)) + 'px'; };
  const up = (e) => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); ghost.remove();
    if (e.type !== 'pointerup' || !inside(e)) return;
    const n = Math.max(lo, Math.min(hi, P + dv(e))), P2 = 129 + 10 * Math.trunc((n - 129) / 10);
    if (P2 !== P) { a.Prefs[DRAGKEY()] = P2; a.savePrefs(); a.renderPanel(); }
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
const GRAY = [0xaa, 0x55, 0xaa, 0x55, 0xaa, 0x55, 0xaa, 0x55];
const orPat = (x, rows, colour) => { const t = document.createElement('canvas'); t.width = t.height = 8; const c = t.getContext('2d'); c.fillStyle = colour; rows.forEach((r, v) => { for (let h = 0; h < 8; h++) if (r & (0x80 >> h)) c.fillRect(h, v, 1, 1); }); return x.createPattern(t, 'repeat'); };
// (4.0.5's STR# 6170 has 3.0.1's STR# 4000 lines at four places less: "There are no fleets at this planet." 6170.7 = 4000.11 ... "Scrap: %s"
// 6170.17 = 4000.21, the same words; DrawSelectedFleetInfo @114c12 reads them there)
const FLEETWORDS = () => (V4 ? [0, 0, 0, 0].concat(STR405(6170)) : STR301(4000));
function fleetInfo301(g, f) {
  const S = FLEETWORDS(), star = (i) => g.stars[i].name, sp = H().fleetSpeed(g, f), L = [];
  if (f.scrap301) L.push([S[11] || 'Fleet to be scrapped for metal.']);
  else if (f.dest == null) L.push([S[12] || 'Stationed at:', star(f.star)]);
  else {
    const hops = [f.star, f.dest].concat(f.path || []);
    let dist = 0, time = 0;
    for (let i = 0; i + 1 < hops.length; i++) { const d = H().starDist(g, hops[i], hops[i + 1]); dist += d; time += Math.ceil(d / sp - 1e-9); }
    const end = hops[hops.length - 1];
    if (end === f.dest) L.push([S[13] || 'Departing to:', cfmt(S[14] || '%s (Dist %d; Time %d)', star(end), Math.round(dist), time)]);
    else L.push([cfmt(S[15] || 'Going to %s (D %d; T %d) via %s', star(end), Math.round(dist), time, star(f.dest))]);
  }
  const ds = H().fleetDesigns(g, f), col = ds.some(d => d.type === 'colony');
  let third;
  if (col) third = (f.colonists || 0) > 0 ? (S[18] || 'Full') : (S[19] || 'Empty');
  else {
    let m = 0; for (const k in f.ships) { const d = H().getDesign(g, f.owner, +k); if (d) m += f.ships[k] * H().designCost(g, d).metal; }
    // (4.0.5, DrawSelectedFleetInfo @114c12: 7/8 once the player has improved the recycling program, player +0x5c bit 0x10; else 3/4)
    const own = g.players[f.owner], rec = V4 && own && own.flags && own.flags.recycle;
    third = cfmt(S[20] || 'Scrap: %s', H().niceNum(rec ? Math.trunc(m * 7 / 8) : Math.trunc(m * 3 / 4)));
  }
  L.push([cfmt(S[16] || 'Fuel: %d/%d', Math.round(f.fuel || 0), H().fleetMaxRange(g, f)), cfmt(S[17] || 'Speed: %d', sp), third]);
  return L;
}
function fleetBox301() {
  const a = A(), g = G(), rs = H().rules(g), sid = a.UI.sel, s = sid != null ? g.stars[sid] : null, S = FLEETWORDS(), col = COL301();
  // (4.0.5 draws every line of the pane twice, white one pixel down and right, then black, on its grey (DrawSelectedFleetInfo @114c12,
  // DrawOneFleet @1148d6), in the Mac's Geneva 9)
  const T4 = V4 ? { shadow: '#fff' } : null, F9 = V4 ? G9M : G9, BG = col ? (V4 ? '#ccc' : RGB301.grey) : '#fff';
  const P = paneP301(), D = P - 129, NR = 4 + D / 10; // (the drag bar's place: NR rows of fleets)
  const Y0 = 68, q = qdCanvas(226, 65 + D, 'Fleets'), x = q.x, Y = (v) => v - Y0;
  const here = s ? a.fleetOrder(g.fleets.filter(f => f.star === s.id && f.to == null && f.owner === a.ME)) : [];
  const others = s && (s.owner === a.ME || here.length) ? g.fleets.filter(f => f.star === s.id && f.to == null && f.owner !== a.ME && !f.newThisTurn) : [];
  const total = here.length + others.length;
  FLT301.top = Math.max(0, Math.min(FLT301.top, total - NR));
  // RecalcFleetsAtNewStar (3.0.1 @15078c, 4.0.5 @110644, the same start): the selected fleet is dropped when it isn't at the star, and the
  // first of yours there becomes the selected one (Jake's 4.0.5 shots 008, 027, 065: the star's first fleet highlighted)
  // (the patch's firstShip, Jake 20 Nov 2026: a ship that can move first, Scout, Fighter, Dreadnought, Tanker, Colony Ship, then the rest,
  // the satellites last; ties keep the list's order)
  const SHIP_FIRST = { scout: 0, fighter: 1, dread: 2, tanker: 3, colony: 4, bio: 5, decoy: 6 };
  const firstOf = (list) => { if (!H().fixed(g, 'firstShip')) return list[0]; const k = (f) => { if (f.sat) return 99; const d = H().fleetDesigns(g, f)[0]; return d && d.type === 'satellite' ? 99 : d && SHIP_FIRST[d.type] != null ? SHIP_FIRST[d.type] : 50; }; return list.map((f, i) => [f, i]).sort((p, q) => k(p[0]) - k(q[0]) || p[1] - q[1])[0][0]; };
  if (here.length && !here.some(f => f.id === a.UI.selFleet)) a.UI.selFleet = firstOf(here).id;
  const sel = here.find(f => f.id === a.UI.selFleet);
  // DrawSelectedFleetInfo
  q.rect(1, Y(68), 225, Y(89), BG);
  if (sel) {
    const L = fleetInfo301(g, sel), t = (w, h0, v) => q.text(w, h0, v, F9, T4);
    t(L[0][0], 4, Y(76)); if (L[0][1]) t(L[0][1], 71, Y(76));
    t(L[1][0], 4, Y(86)); t(L[1][1], 71, Y(86)); t(L[1][2], 126, Y(86));
  }
  // DrawFleetRect: the list
  q.rect(0, Y(90), 214, Y(130 + D), BG);
  const rows = [];
  here.forEach((f) => rows.push({ f }));
  others.forEach((f) => rows.push({ f, other: true }));
  rows.slice(FLT301.top, FLT301.top + NR).forEach((r, i) => {
    const top = Y(90 + 10 * i), f = r.f, selRow = !r.other && sel && f.id === sel.id;
    x.save(); x.beginPath(); x.rect(0, top, 214, 10); x.clip();
    q.rect(0, top, 214, top + 10, selRow ? '#000' : BG);
    let t;
    if (r.other) t = rs.otherFleetRow ? (rs.otherFleetRow(langView(g), f) || '') : '';
    else t = H().fleetText(g, f);
    const style = (r.other || f.newThisTurn ? 'italic ' : '') + (!r.other && f.dest != null ? G9MB : G9M); // (the bitmap Geneva 9 and its bold face, no synthetic bold over it; 3.0.1's list too, shot 012)
    q.text(t, 3, top + 8, style, Object.assign({ cond: q.width(t, style) > 214, color: selRow ? (col ? BG : '#fff') : '#000' }, V4 && !selRow ? T4 : null));
    if (!r.other && f.scrap301) { x.fillStyle = orPat(x, GRAY, selRow ? (col ? '#000' : '#fff') : (col ? RGB301.grey : '#fff')); x.fillRect(0, top, 214, 10); }
    x.restore();
  });
  if (!total) q.text(S[10] || 'There are no fleets at this planet.', 3, Y(99), F9, T4);
  q.hline(0, 227, Y(89)); q.vline(225, 0, 65 + D);
  q.rect(0, Y(130 + D), 226, Y(133 + D), '#000'); // DrawDragBarRect
  // the scroll bar (an OS control), 214..226 x 89..131: arrows at its ends, the thumb when there is more than fits
  if (BAR75()) scrollBar75s(q, x, 214, Y(89), Y(131 + D), Math.max(0, total - NR), FLT301.top, 2, 108); // (216..227 x 129..170 on the screen, the last column under the divider: shots 008, 012)
  else {
  q.rect(214, Y(89), 226, Y(130 + D), '#fff'); x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(214.5, Y(89) + 0.5, 11, 41 + D);
  [[Y(89), 1], [Y(119 + D), -1]].forEach(([t0, d]) => { x.strokeRect(214.5, t0 + 0.5, 11, 11); x.beginPath(); const cy = t0 + 6; x.moveTo(217, cy + 2 * d); x.lineTo(220, cy - 2 * d); x.lineTo(223, cy + 2 * d); x.closePath(); x.stroke(); });
  if (total > NR) { x.fillStyle = orPat(x, GRAY, '#000'); x.fillRect(215, Y(101), 10, 18 + D); const ty = Y(101) + Math.round((10 + D) * FLT301.top / (total - NR)); q.rect(215, ty, 225, ty + 8, '#fff'); x.strokeRect(214.5, ty + 0.5, 11, 7); }
  }
  q.c.addEventListener('click', (ev) => {
    const pt = q.at(ev), v = pt.v + Y0;
    if (v > P && v < P + 4) return; // (the drag bar: pointerdown, below)
    if (pt.h >= 214) return; // (the scroll bar: pointerdown, below)
    if (v <= 89 || v >= 131 + D) return;
    const r = rows[FLT301.top + Math.floor((v - 90) / 10)];
    if (r && !r.other && r.f.id !== a.UI.selFleet) { a.UI.selFleet = r.f.id; a.renderPanel(); a.draw(); }
  });
  wheel12(q.c, (n) => { FLT301.top += n; a.renderPanel(); }, () => total > NR);
  q.c.dataset.h = String(65 + D);
  q.c.addEventListener('pointerdown', (ev) => { const v = q.at(ev).v + Y0; if (v > P && v < P + 4) { ev.preventDefault(); dragBar301(ev, q.c, P, Y0); return; }
    track301(ev, q, { l: 214, t: Y(89), b: Y(131 + D), max: Math.max(0, total - NR), val: FLT301.top, page: 3, set: (n) => { FLT301.top = n; a.renderPanel(); } }); });
  return a.el('section', { class: 'box fleets12 fleets301' }, q.c);
}
// 3.0.1's colour table (XWinProc @180bae), all eighteen, as RGB 0..65535: the bars mix and shade them
const CT301 = [[0x1F21, 0xB793, 0x1431], [0xDD6B, 0x08C2, 0x06A2], [0x7FFE, 0, 0], [0x7FFF, 0x8000, 0x7FFF], [0, 0, 0xD400], [0x0500, 0x0500, 0x0500],
  [0x46E3, 0, 0xA53E], [0xFFFF, 0xFFFF, 0xFFFF], [0, 0x64AF, 0x11B0], [0, 0, 0], [0xF2D7, 0x0856, 0x84EC], [0x0FA0, 0x8FA7, 0x12DC], [0x7C00, 0x737E, 0],
  [0xBBBB, 0xBBBB, 0xBBBB], [0x1F21, 0xB793, 0xD400], [0xFFFF, 0x85A6, 0x12CA], [0xFFFF, 0x557A, 0], [0xB1B1, 0x8D8D, 0xD9D9]];
// The 8-bit screen's colour (the Mac's standard 256-colour clut 8: the 6 x 6 x 6 cube, ten-step red, green, blue and grey ramps, black) that
// the Color Manager gives an RGBForeColor: its inverse table at 4 bits a component, each cell the entry nearest the cell's colour. The 3.0.1
// and 4.0.5 shots (008, 012) were taken on such a screen: the bars' (255,128,231) shows as (255,153,255), (255,178,131) as (255,204,153).
const CLUT8 = (() => { const o = [], c = [255, 204, 153, 102, 51, 0], r = [238, 221, 187, 170, 136, 119, 85, 68, 34, 17];
  c.forEach(R => c.forEach(G => c.forEach(B => o.push([R, G, B])))); r.forEach(v => o.push([v, 0, 0])); r.forEach(v => o.push([0, v, 0])); r.forEach(v => o.push([0, 0, v])); r.forEach(v => o.push([v, v, v])); return o; })();
const css8 = (c) => { const q = c.map(v => 17 * (Math.max(0, Math.min(65535, Math.round(v))) >> 12)); let best = null, bd = 1e9;
  CLUT8.forEach(e => { const d = (e[0] - q[0]) ** 2 + (e[1] - q[1]) ** 2 + (e[2] - q[2]) ** 2; if (d < bd) { bd = d; best = e; } });
  return '#' + best.map(v => v.toString(16).padStart(2, '0')).join(''); };
// the Color Picker's RGB2HSV and HSV2RGB (Pack12 selectors 8 and 7), in SmallFracts (0..65535)
function rgb2hsv([r, g, b]) { const R = r / 65535, Gc = g / 65535, B = b / 65535, mx = Math.max(R, Gc, B), mn = Math.min(R, Gc, B), d = mx - mn; let h = 0;
  if (d > 0) h = mx === R ? ((Gc - B) / d + 6) % 6 : mx === Gc ? (B - R) / d + 2 : (R - Gc) / d + 4; return [Math.round(h / 6 * 65535) & 0xffff, mx ? Math.round(d / mx * 65535) : 0, Math.round(mx * 65535)]; }
function hsv2rgb([h, s, v]) { const H = (h & 0xffff) / 65536 * 6, S = s / 65535, V = v / 65535, i = Math.floor(H), f = H - i, p = V * (1 - S), q = V * (1 - S * f), t = V * (1 - S * (1 - f));
  const [R, Gc, B] = [[V, t, p], [q, V, p], [p, V, t], [p, q, V], [t, p, V], [V, p, q]][i % 6]; return [R, Gc, B].map(x => Math.round(x * 65535)); }
// GetHPercBarAmt @d0a30: a share's length on the 77-pixel log bar (InitHLogBarAmts: pixel x worth trunc(10 (e^(2.302 + x / 32.11) - 10)), the
// last 1,000): the first pixel from 1 worth more than it, less one; 77 when none is (4.0.5's @50a40 the same, its table built by
// InitHLogBarAmts @50924 with the same 10, 2.302 and 32.11)
const HLOG = Array.from({ length: 78 }, (_, x) => x === 77 ? 1000 : Math.trunc(10 * (Math.exp(2.302 + x / 32.11) - 10)));
const hPercBar = (pm) => { for (let x = 1; x < 78; x++) if (pm < HLOG[x]) return x - 1; return 77; };
// The players and the budget, the panel's rows 166 to 330 (the map window's foot):
//   DrawIconRect @155d9e: the players' rect (0..67 x 167..330), 18 pixels a row; each player on the row of its place in the order (the
//     header's +0x2f4 bytes, which are also its face: CreateGalaxy numbers them, DoGameSolidificationStuff shuffles them; before 2010 only
//     you, on the first); its 16 x 16 icon at (9, row + 3) (you: 1000, another 2000 + face; +500 a woman), the allies' halo icon 5000 over
//     it, the name at (28, row + 16) (condensed when wider than 39), a cross (pen 2) over the icon of a player who is out (mode above 3)
//     and a check mark at the left of one who has ended the turn. Its scroll bar 67..79 x 165..331.
//   DrawBudgetRect @155c86: the budget rect (79..214 x 166..330) and the strip at its right erased or grey; DrawHBarControl @d0a7c (79, 166,
//     10 rows, 100): the heading: a "Sort" button (FrameRoundRect 6) ending at 122, "0%" (STR# 1001.7) at 124, "100%" (.11) ending at 202,
//     "Log" (1005.23) at 153 or "Linear" (.24) at 147 by the switch, a rule along 181 from 124 to 214 and ten ticks up from it; then a row
//     every 14 from 181 for each slot (Ships, Tech, the colonies): a rule down 123, the bar from 124, as long as its share (log: GetHPercBarAmt;
//     linear: the share x 77 / 1000 rounded up), 7 high at the row's foot, painted in its colour (Ships: the two oranges, 16 and 15 of the
//     table, mixed by its share; Tech: hue -(200 x length + 1), full saturation and value; a colony: blue (4) for mining and green (0; red,
//     1, on a planet of poor gravity) for terraforming, mixed by its two shares), with two lines above it in the colour at half saturation
//     and two below and at its right at half value (black and white: black, a colony losing money 50% grey, a row higher and lower); the row
//     past it erased to 203; the name right-aligned at 122 on the foot (underlined for the selected star), near black (5), or for a colony
//     losing money red (1; 2 on a planet of poor gravity); "Abandoning" at 127 for a colony being abandoned, else "$" and the income
//     there for a colony with both its parts finished. A rule down 123 to the foot. Its scroll bar 214..226 x 181..331.
//   DoHBarClick: a drag on a bar sets its share (the ruleset's rs.dragShare, the others moved as it says); a click on the heading switches
//     the scale. ("Sort" is not built.)
const LOW301 = { pTop: 0, bTop: 0 };
// (System 7.5's colour bars wherever the panes are on its screen in colour, BAR75: 4.0.5's shot 008 and 3.0.1's shot 012 both show them)
function scrollBar301(q, x, l, t, b, max, val, oy) { // an OS scroll bar, drawn plainly: arrows at the ends, the grey track and its thumb when it scrolls
  if (BAR75()) return scrollBar75s(q, x, l, t, b, max, val, 2, oy == null ? 206 : oy); // (the canvas's place on the 640 x 480 screen: its dots as the screen's; the players and budget pane's from (2, 206))
  q.rect(l, t, l + 12, b, '#fff'); x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(l + 0.5, t + 0.5, 11, b - t - 1);
  [[t, 1], [b - 12, -1]].forEach(([t0, d]) => { x.strokeRect(l + 0.5, t0 + 0.5, 11, 11); x.beginPath(); const cy = t0 + 6; x.moveTo(l + 3, cy + 2 * d); x.lineTo(l + 6, cy - 2 * d); x.lineTo(l + 9, cy + 2 * d); x.closePath(); x.stroke(); });
  if (max > 0) { const tr = b - t - 24; x.fillStyle = orPat(x, GRAY, '#000'); x.fillRect(l + 1, t + 12, 10, tr); const ty = t + 12 + Math.round((tr - 8) * val / max); q.rect(l + 1, ty, l + 11, ty + 8, '#fff'); x.strokeRect(l + 0.5, ty + 0.5, 11, 7); }
}
// The panes' scroll bars as the original tracks them (ContentClick: FindControl, then TrackControl). An arrow moves the list a line, the
// grey track above or below the thumb a page, the page each control's refCon (GrowMapWin: 3 lines for the fleets and players panes; the
// colonies pane 3 in 3.0.1, its rows less 3 in 4.0.5); held, CONTROLPROC repeats it while the pointer stays in the part it went down in,
// every 6 ticks in 3.0.1 and 3 in 4.0.5 (ScrollMapWindow, InitDelta). The thumb is dragged as an outline and the list moves when it is let
// go (TrackControl on inThumb, then ThumbMapWindow); the outline a grey frame drawn by XOR, as the Control Manager draws it. An inactive bar (nothing to scroll) does nothing.
// bar: { l, t, b, max, val, page, set(v) }, its place in q's own pixels.
function track301(ev, q, bar, beside) {
  const { l, t, b, max } = bar; if (max <= 0) return true;
  const B75 = BAR75(), TH = B75 ? 12 : 8, TR = b - t - 24 - TH;
  const thumbAt = (val) => t + 12 + Math.round(TR * Math.max(0, Math.min(1, val / max)));
  let val = bar.val;
  const part = (v) => v < t + 12 ? -1 : v >= b - 12 ? 1 : v < thumbAt(val) ? -bar.page : v >= thumbAt(val) + TH ? bar.page : 0;
  const pt0 = q.at(ev); if (pt0.h < l || pt0.h >= l + 12 || pt0.v < t || pt0.v >= b) return false;
  ev.preventDefault();
  const P0 = part(pt0.v);
  if (P0 === 0) { // the thumb: an outline follows the pointer down the track, the list goes there when it is let go
    const x = q.x, K = +q.c.dataset.k || 2, keep = x.getImageData(l * K, t * K, 12 * K, (b - t) * K), dy0 = pt0.v - thumbAt(val);
    let to = val;
    const move = (e) => {
      const v = q.at(e).v, h = q.at(e).h, top = Math.max(t + 12, Math.min(t + 12 + TR, v - dy0));
      x.putImageData(keep, l * K, t * K);
      if (h < l - 30 || h > l + 42) { to = val; return; } // (dragged too far aside, the thumb goes back: the Control Manager's slop)
      to = TR > 0 ? Math.round((top - t - 12) * max / TR) : val;
      const im = x.getImageData(l * K, top * K, 12 * K, TH * K), d = im.data; // (the Control Manager's outline: a frame in the grey pattern, drawn by XOR)
      for (let v = 0; v < TH; v++) for (let h = 0; h < 12; h++) { if ((v > 0 && v < TH - 1 && h > 0 && h < 11) || ((h + l + v + top) & 1)) continue; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const o = ((v * K + j) * 12 * K + h * K + i) * 4; d[o] = 255 - d[o]; d[o + 1] = 255 - d[o + 1]; d[o + 2] = 255 - d[o + 2]; } }
      x.putImageData(im, l * K, top * K);
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); x.putImageData(keep, l * K, t * K); if (to !== val) bar.set(to); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return true;
  }
  let last = ev;
  const step = () => { if (part(q.at(last).v) !== P0 || q.at(last).h < l - 30 || q.at(last).h > l + 42) return; const nv = Math.max(0, Math.min(max, val + P0)); if (nv !== val) { val = nv; bar.set(val); } };
  step();
  const iv = setInterval(step, V4 ? 50 : 100);
  const move = (e) => { last = e; };
  const up = () => { clearInterval(iv); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  return true;
}
// 4.0.5's 12-pixel scroll bars (the panes': players, colonies, fleets), System 7.5's colour bar copied from Jake's shot 008: the frame black
// both sides, an arrow box 10 rows (#dddddd, the arrow #9999cc edged #333366, a #777777 last row and column), black dividers, the track's
// #777777 dots on #dddddd aligned to the screen, a 12-row thumb (#555555, #ccccff, #aaaaaa, a #9999cc / #666699 grip, #333366); with nothing to
// scroll, #eeeeee with the arrows outlined in #777777 and no thumb.
const AR75S = [' ', '    E', '   EFE', '  EEFFE', ' EFFFFFE', 'EEEEFFEEE', '   EFFE', '   EFFE', '   EEEE'];
// (the outlined arrow of a bar with nothing to scroll is its own shape, a pixel wider, its tip two pixels: shot 008's colony list, pixel by pixel)
const AR75I = [' ', '    EE', '   E  E', '  EE  EE', ' E      E', 'EEEE  EEEE', '   E  E', '   E  E', '   EEEE'];
function scrollBar75s(q, x, l, t, b, max, val, ox, oy) {
  const on = max > 0, R = (h, v, w, hh, c) => q.rect(h, v, h + w, v + hh, c);
  R(l, t, 12, b - t, '#000'); R(l + 1, t + 1, 10, b - t - 2, on ? '#dddddd' : '#eeeeee');
  const box = (t0, down) => {
    R(l + 1, t0, 10, 10, on ? '#dddddd' : '#eeeeee'); if (on) { R(l + 10, t0, 1, 10, '#777777'); R(l + 1, down ? t0 + 9 : t0 + 9, 10, 1, '#777777'); }
    (on ? AR75S : AR75I).forEach((row, i) => { for (let j = 0; j < row.length; j++) { const ch = row[j]; if (ch === ' ' || (!on && ch === 'F')) continue; R(l + 1 + j, down ? t0 + 9 - i : t0 + i, 1, 1, on ? (ch === 'E' ? '#333366' : '#9999cc') : '#777777'); } });
  };
  box(t + 1, false); R(l + 1, t + 11, 10, 1, on ? '#000' : '#777777'); R(l + 1, b - 12, 10, 1, on ? '#000' : '#777777'); box(b - 11, true);
  if (!on) return;
  for (let v = t + 12; v < b - 12; v++) for (let h = l + 1; h < l + 11; h++) { const gx = h + ox, gy = v + oy; if ((gy & 1) ? (gx & 3) === 0 : (gx & 3) === 2) R(h, v, 1, 1, '#777777'); }
  const T = b - t - 36; if (T < 0) return;
  const tp = t + 12 + Math.round(T * Math.max(0, Math.min(1, val / max)));
  R(l + 1, tp, 10, 12, '#aaaaaa'); R(l + 1, tp, 10, 1, '#555555'); R(l + 1, tp + 1, 1, 10, '#ccccff'); R(l + 10, tp + 1, 1, 10, '#333366'); R(l + 1, tp + 11, 10, 1, '#333366');
  R(l + 4, tp + 2, 4, 1, '#9999cc'); [3, 6, 9].forEach(k => R(l + 4, tp + k, 4, 1, '#ccccff')); [4, 5, 7, 8].forEach(k => R(l + 4, tp + k, 4, 1, '#666699'));
}
// 4.0.5's map effects for the armageddon and supernova reports (DoMessageAction @1523c2, before the bubble is drawn: Jake's shots 176-186):
// - 1128 "Oh No! It's armageddon!": DoArmageddonGraphic @116e68 shakes the map: ScrollRect by (2, 2), (0, -2), (-2, 2), (0, -2), 6 ticks
//   after each, twice, the uncovered strip black, the End Turn clock and the bubble left out of it; then the map is drawn again;
// - 1130 "The armageddon device has caused half of the stars to supernova!" (the stars gone this step) and 1081 "%s has just gone supernova."
//   (that star): DoSupernovaGraphic @1168b8 centres the map on the first, then in colour at zoom 17 draws on each star the colour icons 728
//   to 741 (32 x 32 about its centre, 6 ticks each), flashes the screen white and back (DoFadeAndBack), and draws PICT 750 to 758 (64 x 64, 6 ticks
//   each); otherwise (black and white, or another zoom) it frames ovals growing a pixel a tick to 3 x the zoom, red going to yellow
//   (RGBForeColor 65535, r x zoom x 2000, 0). Then the map is drawn again. The remake draws them on a canvas laid over the map.
function beforeCard405(m, again) {
  const g = G(), t = String(m.text || '');
  if (/armageddon!\s*$/i.test(t) && /^Oh No!/.test(t)) { shake405(again); return true; }
  let ids = null;
  if (/armageddon device has caused half of the stars to supernova/i.test(t)) ids = (g.novaNow301 || []).slice();
  else if (/has just gone supernova/.test(t) && m.star != null) ids = [m.star];
  if (!ids || !ids.length) return false;
  nova405(ids, again);
  return true;
}
function mapBox405() { const c = document.getElementById('map'); return c ? { c, r: c.getBoundingClientRect() } : null; }
function shake405(done) {
  const M = mapBox405(); if (!M) return false;
  const px = MACS.s || 1; // (a Mac pixel in the page's)
  const at = [[2, 2], [2, 0], [0, 2], [0, 0], [2, 2], [2, 0], [0, 2], [0, 0]]; // (where the picture stands after each ScrollRect)
  const bg = M.c.parentElement; const was = bg ? bg.style.background : '';
  if (bg) bg.style.background = '#000';
  let i = 0;
  const step = () => {
    if (i >= at.length) { M.c.style.transform = ''; if (bg) bg.style.background = was; A().draw(); done(); return; }
    M.c.style.transform = `translate(${at[i][0] * px}px, ${at[i][1] * px}px)`; i++; setTimeout(step, 100);
  };
  step();
  return true;
}
function nova405(ids, done) {
  const a = A(), g = G();
  // (SelectNewStar, as DoSupernovaGraphic does when the selected star has gone (+0x72 set): your first colony still there, else the first star left)
  const gone = (sid) => sid != null && g.stars[sid] && !!g.stars[sid].nova;
  if (gone(a.UI.sel)) { const mine = g.stars.find(s => s.owner === a.ME && !s.nova), any = g.stars.find(s => !s.nova); const t = mine || any; if (t) { a.UI.sel = t.id; a.UI.selFleet = null; a.renderPanel(); } }
  a.centerOn(ids[0]); a.draw();
  const M = mapBox405(); if (!M || !window.HOVIEW) { done(); return; }
  const v = HOVIEW(), kx = M.r.width / v.mapW, ky = M.r.height / v.mapH;
  const ov = a.el('canvas', { width: Math.round(M.r.width), height: Math.round(M.r.height), 'aria-hidden': 'true',
    style: `position:fixed;left:${M.r.left}px;top:${M.r.top}px;width:${M.r.width}px;height:${M.r.height}px;pointer-events:none;z-index:50;image-rendering:pixelated` });
  document.body.append(ov);
  const x = ov.getContext('2d'); x.imageSmoothingEnabled = false;
  // (the clip: the map less the End Turn clock and the bubble, as the program's DiffRgn of both)
  x.beginPath(); x.rect(0, 0, ov.width, ov.height);
  for (const e of document.querySelectorAll('.bub301, #map ~ .clock, .clock')) { const b = e.getBoundingClientRect(); if (b.width && b.height) x.rect(b.left - M.r.left, b.top - M.r.top, b.width, b.height); }
  x.clip('evenodd');
  const at = (id) => { const s = g.stars[id]; return [(v.view.ox + s.x * v.view.s) * kx, (v.view.oy + s.y * v.view.s) * ky]; };
  const unit = kx; // (one Mac pixel of the map in the page's pixels)
  // (4.0.5's zooms are 6, 9, 12 and 17 (ZoomIn @102346; ZOOMS, stored x LY); 17 is the top one, which the remake's fill zoom stands in for)
  const top = v.view.s >= ZOOMS[3] - 0.5, zoom = top ? 17 : Math.round(v.view.s / LY), icons = COLOUR3 && top;
  const end = () => { ov.remove(); a.draw(); done(); };
  const frames = [];
  if (icons) {
    for (let n = 728; n <= 741; n++) frames.push({ im: a.IMG['dos:i' + n], half: 16 });
    frames.push({ fade: true });
    for (let n = 750; n <= 758; n++) frames.push({ im: a.IMG['dos:p' + n], half: 32 });
  }
  let i = 0;
  const pic = () => {
    if (i >= frames.length) { end(); return; }
    const f = frames[i++];
    if (f.fade) { // DoFadeAndBack @172240: the whole screen white at once through the gamma (FadeToWhite), 2 ticks, then FadeFromWhite lifts the
      // ramp's foot by 61, then 60 a step, 2 ticks apart (255, 194, 134, 74, 14, then none): a white veil of that share over the screen
      const fd = a.el('div', { 'aria-hidden': 'true', style: 'position:fixed;inset:0;background:#fff;opacity:1;z-index:60;pointer-events:none' });
      document.body.append(fd);
      const steps = [194, 134, 74, 14, 0]; let k = 0;
      const next = () => { if (k >= steps.length) { fd.remove(); pic(); return; } fd.style.opacity = String(steps[k++] / 255); setTimeout(next, 2000 / 60); };
      setTimeout(next, 2000 / 60);
      return;
    }
    x.clearRect(0, 0, ov.width, ov.height);
    if (f.im && f.im.width) for (const id of ids) { const [cx, cy] = at(id); x.drawImage(f.im, cx - f.half * unit, cy - f.half * unit, 2 * f.half * unit, 2 * f.half * unit); }
    setTimeout(pic, 100);
  };
  const rings = () => {
    const R = 3 * Math.max(1, zoom); let r = 0;
    const one = () => {
      if (r >= R) { end(); return; }
      x.strokeStyle = COLOUR3 ? `rgb(255, ${((r * zoom * 2000) & 0xffff) >> 8}, 0)` : '#000'; x.lineWidth = unit; // (the green a 16-bit word: it wraps)
      for (const id of ids) { const [cx, cy] = at(id); x.beginPath(); x.ellipse(cx, cy, Math.max(0.5, r * unit), Math.max(0.5, r * unit), 0, 0, 2 * Math.PI); x.stroke(); }
      r++; setTimeout(one, 17);
    };
    one();
  };
  setTimeout(icons ? pic : rings, 400); // (the stars marked and drawn again, then 24 ticks before the graphic)
}
// 4.0.5's order of the players' pane (DrawIconRect @11537c, its first loops): a swap sort over the players, the ones still in first, by Total
// Money (the player record's +0: last turn's income, rules-405 p.tm) from the most down, then the ones out (the galaxy's +0x2dc: the year out, 1
// for this year) from the latest out; the values carried with a swap as the program does. So the list starts with the richest player, not
// you: Jake's lost game, shot 204 (2160, losing), shows seven richer rivals and him below them, scrolled out of sight (shot 203 the same).
function order405(g) {
  const n = g.players.length, idx = g.players.map((pl, i) => i);
  const out = (i) => { const pl = g.players[i]; return pl.alive ? 0 : (pl.outYear != null ? pl.outYear : g.year); }, tm = (i) => g.players[i].tm || 0;
  for (let a = 0; a < n - 1; a++) {
    let s15 = out(idx[a]), v6 = tm(idx[a]);
    for (let b = a + 1; b < n; b++) {
      const s12 = out(idx[b]), v7 = tm(idx[b]);
      if ((s15 === 0 && s12 === 0 && v6 < v7) || (s15 !== 0 && s12 === 0) || (s15 !== 0 && s12 !== 0 && s15 < s12)) { const t = idx[a]; idx[a] = idx[b]; idx[b] = t; v6 = v7; s15 = s12; }
    }
  }
  return idx;
}
function lowBox301(B) {
  const a = A(), g = G(), p = a.me(), rs = H().rules(g), col = COL301(), S5 = STR301(1005), S1 = STR301(1001);
  // (the window's foot: 331 on the 640 x 480 screen; on a taller one GrowMapWin runs the players' and budget's rects and scroll bars to the
  // map window's foot, eff60c (4.0.5 @120306), so the pane grows with the window: html.mac75)
  const pnl = document.getElementById('panel'), FT0 = document.documentElement.classList.contains('mac75') && pnl ? Math.max(331, Math.floor(pnl.getBoundingClientRect().height / (MACS.s || 1))) : 331;
  FOOT301 = FT0; const FT = FT0 - (paneP301() - 129); // (the drag bar moved down by D: the players and budget panes D shorter, drawn from their own top)
  const Y0 = 166, q = qdCanvas(226, FT - 166, ''), x = q.x, Y = (v) => v - Y0, bg = col ? (V4 ? '#ccc' : RGB301.grey) : '#fff'; // (4.0.5's grey: #cccccc, shot 008)
  // 4.0.5 (Jake's shot 008, at 640 x 480): the players' rect 0..77 with its scroll bar 77..89, 22 pixels a row from 166, the icon at (10, row + 7),
  // the name at (29, row + 19), the check mark (2, row + 15) (4, row + 19) (7, row + 12), every player from the start (2000 shows all seven);
  // the budget from 89 (DrawBudgetRect @115252: DrawHBarControl at the rect's left - 1)
  const PW = V4 ? 77 : 67, RH = V4 ? 22 : 18, BL = V4 ? 89 : 79, SH = V4 ? { shadow: '#fff' } : null;
  // DrawIconRect
  q.rect(0, Y(166), PW, Y(FT), bg);
  const prow = V4 ? Math.trunc((FT - 1 - 166) / RH) : Math.trunc((FT - 1 - 167 - 3) / 18);
  // (the remake's faces are picked from the twenty, not numbered 0 to n - 1 as 3.0.1's are: the order is the players sorted by face, a player with
  // none, the human, after them)
  const ranked = V4 ? order405(g) : g.players.map((pl, i) => i).sort((i, j) => ((g.players[i].face ?? 99) - (g.players[j].face ?? 99)) || i - j);
  const early = g.year < 2010 && !V4;
  const order = g.players.map((pl, i) => ({ pl, i, at: early ? (i === a.ME ? 0 : -1) : ranked.indexOf(i) }));
  const nP = early ? 1 : g.players.length;
  LOW301.pTop = Math.max(0, Math.min(LOW301.pTop, nP - prow));
  order.forEach(({ pl, i, at }) => {
    const r = at - (early ? 0 : LOW301.pTop); if (at < 0 || r < 0 || r >= prow) return;
    const top = V4 ? Y(166 + RH * r) + 4 : Y(167 + 18 * r); // (4.0.5: the icon at row + 7, the 3.0.1 code's + 3)
    const ic = a.IMG['dos:s' + ((i === a.ME ? (V4 ? 1406 : 1000) : 2000 + (pl.face || 0)) + (pl.female ? 500 : 0))]; // (4.0.5 numbers its small icons as its planets: you are 1406, shot 008)
    if (ic && ic.width) x.drawImage(ic, 9, top + 3, 16, 16);
    if (i !== a.ME && pl.alive && H().isAllied(g, a.ME, i)) { const h = a.IMG['dos:s5000']; if (h && h.width) x.drawImage(h, 9, top + 3, 16, 16); }
    // (4.0.5's DrawIconRect @11537c: a rival whose home you know (made best buddies, or everything shown when you are out or the game is over:
    // ExploreEverything) has the name 4 higher and "%d.%d, %d°" under it: their home's gravity over yours in tenths and its temperature; shot 204)
    const knows = V4 && i !== a.ME && (p.out405 || g.over || (p.knows405 && p.knows405[i]));
    q.text(pl.name, V4 ? 29 : 28, top + (V4 ? (knows ? 11 : 15) : 16), G9, Object.assign({ cond: q.width(pl.name) > (V4 ? 48 : 39) }, SH));
    if (knows) { const g10 = Math.round(10 * (pl.homeG || 1) / Math.max(0.01, p.homeG || 1)), tF = Math.round(72 + ((pl.homeT || 0) - (p.homeT || 0))), t = a.Prefs && a.Prefs.celsius ? Math.round((tF - 32) * 5 / 9) : tF;
      q.text(`${Math.trunc(g10 / 10)}.${g10 % 10}, ${t}°`, 29, top + 20, G9, SH); }
    if (!pl.alive || pl.surrendered) { x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.moveTo(10, top + 4); x.lineTo(25, top + 19); x.moveTo(25, top + 4); x.lineTo(10, top + 19); x.stroke(); x.lineWidth = 1; }
    if (!pl.human || (g.done || []).includes(i)) {
      if (V4) [[7, 8], [7, 9], [6, 10], [2, 11], [6, 11], [3, 12], [5, 12], [3, 13], [5, 13], [4, 14], [4, 15]].forEach(([h, v]) => q.rect(h, top + v, h + 1, top + v + 1, '#000')); // (shot 008's pixels)
      else { x.strokeStyle = '#000'; x.beginPath(); x.moveTo(1.5, top + 11.5); x.lineTo(3.5, top + 15.5); x.lineTo(7.5, top + 7.5); x.stroke(); }
    }
  });
  scrollBar301(q, x, PW, Y(165), Y(FT), Math.max(0, nP - prow), LOW301.pTop);
  // DrawBudgetRect, DrawHBarControl
  q.rect(BL, Y(166), 214, Y(FT), bg); q.rect(214, Y(166), 225, Y(FT), bg); /* (DrawBudgetRect @155c86: the strip from the budget's right to the window's less 1, from the same top: the corner above the scroll bar grey too, shot 012) */ if (V4 && col) q.rect(224, Y(166), 225, Y(FT), '#fff');
  const L = BL, x0 = L + 45, sc = a.budgetScale(), log = sc.id === 'log';
  x.font = G9;
  const pc100 = S1[10] || '100%';
  if (V4) { // (4.0.5's heading, DrawHBarControl @50a80-50b24: "100%" ending at the left + 123, base line top + 12, over its white shadow one
    // right and one down, and the ticks; no Sort, no "0%", no scale's name: shot 008)
    q.text(pc100, 0, Y(178), G9, Object.assign({ right: L + 123 }, SH)); q.hline(x0 - 1, 215, Y(181));
  } else {
    const SW = SORT301(), sw = q.width(SW);
    x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.roundRect(x0 - sw - 7 + 0.5, Y(169) + 0.5, (x0 - 2) - (x0 - sw - 7) - 1, 10, 3); x.stroke();
    q.text(SW, x0 - sw - 4, Y(178));
    q.text(pc100, L + 123 - q.width(pc100), Y(178)); q.text(S1[6] || '0%', x0, Y(178));
    q.hline(x0, 215, Y(181));
    q.text(log ? (S5[22] || 'Log') : (S5[23] || 'Linear'), log ? L + 74 : L + 68, Y(178));
  }
  for (let k = 1; k <= 10; k++) { const tx = x0 + (log ? hPercBar(100 * k) : Math.trunc(77 * k / 10)); q.vline(tx, Y(179), Y(181)); }
  const ents = B.ents || [], brow = Math.trunc((FT - 1 - 167 - 15) / 14);
  // 3.0.1's slots: Ships first, then Tech, then the colonies
  // (the colonies in the slots' order, rs.slots301: the newest first, or as SortPlayerStars left them; HO.colonies is the stars' order)
  const SO = rs.slots301 ? rs.slots301(g, p) : null, cols = ents.filter(e => e.star != null);
  if (SO) cols.sort((e1, e2) => SO.indexOf(e1.star) - SO.indexOf(e2.star));
  const slots = ents.filter(e => e.key === 'savings').concat(ents.filter(e => e.key === 'tech'), cols);
  LOW301.bTop = Math.max(0, Math.min(LOW301.bTop, slots.length - brow));
  const low = new Set((rs.underfunded ? rs.underfunded(g, p) : []).map(st => st.id));
  const lenOf = (pm) => pm < 1 ? 0 : log ? hPercBar(pm) : Math.trunc((pm * 77 + 999) / 1000);
  let y = Y(181);
  const tb = []; // (where the bars are, in the canvas's pixels: for a test tool, data-bars)
  // 4.0.5 (DrawHBarControl @50a80): Ships and Tech always on top; at the third slot a rule down the bars' left, then 7 lower a rule across to
  // the rect's right, and the colonies below it, scrolled by their own bar (shot 008: the rule at 256, the colonies' bar from 257)
  const shown = V4 ? slots.slice(0, 2).concat(slots.slice(2).slice(LOW301.bTop, LOW301.bTop + brow - 2)) : slots.slice(LOW301.bTop, LOW301.bTop + brow);
  let sepY = null;
  shown.forEach((e, k) => {
    if (V4 && k === 2) { q.vline(L + 44, y, y + 14); y += 7; q.hline(L + 44, 226, y); sepY = y; }
    const pm = Math.round(e.get() * 1000), len = Math.min(77, lenOf(pm)), st = e.star != null ? g.stars[e.star] : null;
    const inc = st ? H().planetIncome(g, p, st) : 0, abandoning = !!(st && st.abandon301);
    const ratio = st ? Math.trunc(100 * Math.max(st.g, p.homeG) / Math.max(0.01, Math.min(st.g, p.homeG))) : 0;
    q.vline(L + 44, y, y + 15);
    let top = y + 7, bottom = y + 14;
    if (!col) {
      top -= 1; bottom += 1;
      x.fillStyle = st && inc < 0 ? orPat(x, GRAY, '#000') : '#000'; x.fillRect(x0, top, len, bottom - top);
    } else {
      let rgb, hsv;
      if (e.key === 'tech') { hsv = [(len * -200 - 1) & 0xffff, 0xffff, 0xffff]; rgb = hsv2rgb(hsv); }
      else {
        if (e.key === 'savings') rgb = [0, 1, 2].map(k => Math.trunc((CT301[16][k] * pm + CT301[15][k] * (1000 - pm)) / 1000));
        else { const bb = bars301(st), T = bb[0], X = bb[1], tc = ratio <= 256 ? CT301[0] : CT301[1]; rgb = [0, 1, 2].map(k => Math.trunc((CT301[4][k] * X + tc[k] * T) / 1000)); }
        hsv = rgb2hsv(rgb);
      }
      x.fillStyle = css8(rgb); x.fillRect(x0, top, len, bottom - top);
      if (len > 0 && !abandoning) {
        const hi = css8(hsv2rgb([hsv[0], hsv[1] >> 1, hsv[2]])), lo = css8(hsv2rgb([hsv[0], hsv[1], hsv[2] >> 1]));
        q.rect(x0, top - 1, x0 + len + 1, top, hi); q.rect(x0, top - 2, x0 + len + 2, top - 1, hi);
        q.rect(x0, bottom, x0 + len + 1, bottom + 1, lo); q.rect(x0 + len, top, x0 + len + 1, bottom + 1, lo);
        q.rect(x0, bottom + 1, x0 + len + 2, bottom + 2, lo); q.rect(x0 + len + 1, top - 1, x0 + len + 2, bottom + 2, lo);
      }
    }
    const name = e.key === 'savings' ? (S5[25] || 'Ships') : e.key === 'tech' ? (S5[24] || 'Tech') : st.name;
    tb.push({ x: x0, y: y + 3, w: 77, h: 13, vert: false, frac: len / 77, label: name });
    const lc = !col ? '#000' : !st || inc >= 0 ? css8(CT301[5]) : css8(ratio <= 256 ? CT301[1] : CT301[2]);
    const w = q.text(name, 0, y + 14, G9, Object.assign({ right: L + 43, color: lc }, !st && LOC() ? { max: 41 } : {}, SH));
    if (st && a.UI.sel === st.id) q.rect(L + 43 - w, y + 15, L + 43, y + 16, lc);
    if (abandoning) q.text('Abandoning', L + 48, y + 14, G9, { color: lc });
    else if (st) { const bb = bars301(st); if (bb[0] === -1 && bb[1] === -1) q.text('$' + H().niceNum(Math.round(inc)), L + 48, y + 14, G9, { color: lc }); }
    y += 14;
  });
  q.vline(L + 44, y, Y(FT));
  if (V4 && sepY == null) { q.vline(L + 44, y, y + 14); y += 7; q.hline(L + 44, 226, y); sepY = y; }
  q.c.dataset.bars = JSON.stringify(tb); q.c.dataset.w = '226'; q.c.dataset.h = String(FT - 166);
  if (V4) scrollBar301(q, x, 214, sepY, Y(FT), Math.max(0, slots.length - 2 - (brow - 2)), LOW301.bTop);
  else scrollBar301(q, x, 214, Y(181), Y(FT), Math.max(0, slots.length - brow), LOW301.bTop);
  // a bar set to f of its length (0 to 1), from the shares as they stand
  const put = (e, f) => { const pm = H().barDragPm(g, sc, f);
      if (rs.dragShare) { const b = p.budget; const r = rs.dragShare(g, p, e.key, Math.max(0, Math.min(1000, Math.round(pm)))); if (r) { if (r.tech != null) b.tech = r.tech / 1000; if (r.savings != null) b.savings = r.savings / 1000; for (const k in r.col || {}) b.col[k] = r.col[k] / 1000; } }
      else e.set(pm / 1000);
  };
  // DoHBarClick: a drag on a bar, a click on the heading; the scroll bars; a click on a colony's name selects it (FollowStarNameClick)
  q.c.style.touchAction = 'none';
  q.c.addEventListener('pointerdown', (ev) => {
    const pt = q.at(ev), v = pt.v + Y0;
    if (pt.h >= PW && pt.h < PW + 12) { track301(ev, q, { l: PW, t: Y(165), b: Y(FT), max: Math.max(0, nP - prow), val: LOW301.pTop, page: 3, set: (n) => { LOW301.pTop = n; a.renderPanel(); } }); return; }
    if (pt.h >= 214 && (!V4 || v > 181 + 35)) { // (4.0.5's colonies page by their rows less 3, GrowMapWin @120306; 3.0.1's by 3)
      const bt = V4 ? sepY : Y(181), bm = V4 ? Math.max(0, slots.length - 2 - (brow - 2)) : Math.max(0, slots.length - brow);
      track301(ev, q, { l: 214, t: bt, b: Y(FT), max: bm, val: LOW301.bTop, page: V4 ? Math.max(0, brow - 2 - 3) : 3, set: (n) => { LOW301.bTop = n; a.renderPanel(); } }); return;
    }
    if (pt.h < BL) return;
    // (3.0.1's Sort: FollowRoundRectClick @d18e2 inverts the round rect while the pointer is in it; let go inside, SortPlayerStars, then the
    // pane drawn again)
    const sw = q.width(SORT301()), inSort = (h, vv) => !V4 && h >= x0 - sw - 7 && h < x0 - 2 && vv >= 169 && vv < 179;
    if (inSort(pt.h, v)) {
      ev.preventDefault();
      const inv = (on) => { x.save(); x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(x0 - sw - 6, Y(170), sw + 3, 8, 3); x.fill(); x.restore(); };
      let shown = true; inv(true);
      const mv = (e2) => { const p2 = q.at(e2), now = inSort(p2.h, p2.v + Y0); if (now !== shown) { shown = now; inv(now); } };
      const up = (e2) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        const p2 = q.at(e2); if (inSort(p2.h, p2.v + Y0) && rs.sortSlots301) { rs.sortSlots301(g, p); a.save(); } a.renderPanel(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); return;
    }
    if (v < 181) { if (pt.h >= x0 && a.flipBarScale) a.flipBarScale(); return; }
    const e = V4 ? (v < 181 + 28 ? slots[Math.floor((v - 181) / 14)] : v >= 181 + 35 ? slots[2 + LOW301.bTop + Math.floor((v - 181 - 35) / 14)] : null) : slots[LOW301.bTop + Math.floor((v - 181) / 14)]; if (!e) return;
    if (pt.h < x0 - 1) {
      // (4.0.5's DoHBarClick: a second click on the same name within the double-click time opens DoTerraformDlg for it)
      if (V4 && e.star != null && LOW301.dbl && LOW301.dbl.star === e.star && ev.timeStamp - LOW301.dbl.t < 500) { LOW301.dbl = null; terraform405(e.star); return; }
      if (V4) LOW301.dbl = { star: e.star, t: ev.timeStamp };
      if (e.key === 'tech' && wins75() && winShut75('tech')) { winToggle75('tech'); return; } // (the hidden Tech Spending window comes back: 3.0.1's DoHBarClick, its slot -1 with Stup +0x22 at 0; 4.0.5 the same with +0x32)
      if (e.star != null) { a.UI.sel = e.star; if (a.centerOn) a.centerOn(e.star); a.renderPanel(); a.draw(); } return; }
    ev.preventDefault();
    if ((A().turnLock && A().turnLock('budget'))) return; // (online, after End Turn: rs.turnEnded, DoHBarClick's GiveTurnEndedWarning)
    const lk = rs.barLocked ? rs.barLocked(g, p, e.key) : null; if (lk) { a.beep(); return; }
    // (each move from the shares as the last move left them, as every original's drag loop does: DoHBarClick, FUN_1008a7a0, docs/fallbacks.md)
    const set = (e2) => { put(e, Math.max(0, Math.min(1, (q.at(e2).h - x0) / 77))); const c = lowBox301(B); box.replaceWith(c); box = c; }; // (the box now on the page: until 26 Dec 2026 only the first move was drawn)
    // (a move redraws the whole pane: at most once a frame, the last position, so a drag keeps up with the pointer, Jake's report, Firefox, 18 Nov)
    let pend = null, raf = 0;
    const later = (e2) => { pend = e2; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pend) { const e3 = pend; pend = null; set(e3); } }); };
    const up = (e2) => { window.removeEventListener('pointermove', later); window.removeEventListener('pointerup', up); if (raf) { cancelAnimationFrame(raf); raf = 0; } pend = null; set(e2); a.save(); a.renderPanel(); };
    window.addEventListener('pointermove', later); window.addEventListener('pointerup', up); set(ev);
  });
  wheel12(q.c, (n, ev) => { const pt = q.at(ev); if (pt.h < BL) LOW301.pTop += n; else LOW301.bTop += n; a.renderPanel(); });
  let box = a.el('section', { class: 'box low301' }, q.c);
  keyBars301(box, q, 'low', (i, f) => { const e = shown[i]; if (!e || (a.turnLock && a.turnLock('budget'))) return false; if (rs.barLocked && rs.barLocked(g, p, e.key)) { a.beep(); return false; } put(e, f); },
    { share: (i) => shown[i].get(), page: (d) => { LOW301.bTop += d * Math.max(1, brow - (V4 ? 3 : 1)); } });
  return box;
}
// The Report Window (CreateReportWin, the same code as 2.0.1's: 250 x 96 under the map window; UpdateReportWin @1603aa: a row every 32 pixels from
// its scroll bar's value; DrawMessage @160620: the row erased, the report's sentence wrapped from (35, 1) (MyTextBox), its icon (GetIconID: the
// skin's messageLook) 32 x 32 at the row's left, then DrawSpecial @160732 over it: for the chat reports (STR# 1000.35-62: "%.*s says, ...", "You told
// %.*s ...") and the alliance ones (.78-.83) the player's face (2000 + face, +500 a woman) 16 x 16 in the icon's middle; for the two eliminations
// (.66, .67) a cross 2 x 2 from corner to corner; none for the others. ClickInReportWindow: as 2.0.1's (the click handler above).
const SORT301 = () => (lang() === 'fr' ? 'Tri ' : loc('Sort')); // (DrawHBarControl's own word: "Tri " in 3.0.1F, its space with it)
let RE301 = null;
function special301(t) {
  const g = G(), L = STR301(1000);
  if (!RE301 || RE301.L !== L) {
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    RE301 = L.map((x, i) => ({ i, re: new RegExp('^' + String(x).trim().split(/(%(?:\.\*|\d*\.?\d*)?[sdP]|%%)/).map((y, j) => j % 2 ? (y === '%%' ? '%' : '(.*?)') : esc(y)).join('') + '$'), len: String(x).length }))
      .filter(o => (o.i >= 34 && o.i <= 82)).sort((a2, b) => b.len - a2.len);
    RE301.L = L;
  }
  const hit = RE301.find(o => o.re.test(t));
  if (!hit) { // (4.0.5's own alliance and best buddy reports, 0x43d-0x448, which 3.0.1's list lacks: GetIconID @151682)
    const pl = V4 && /\b(ally|allies|alliance|buddy|buddies)\b/.test(t) && g.players.find(p0 => p0.id !== A().ME && t.includes(p0.name));
    return pl ? 'dos:s' + (2000 + (pl.face || 0) + (pl.female ? 500 : 0)) : null;
  }
  const k = 1000 + hit.i;
  if (k === 1065 || k === 1066) return 'cross';
  if ((k >= 1034 && k <= 1061) || (k >= 1077 && k <= 1082)) {
    const caps = hit.re.exec(t).slice(1), pl = g.players.find(p0 => caps.includes(p0.name));
    // (a message to Everyone: the face kept in the first place after the players', then Your Allies' and Your Buddies' in the next two. A place's face is its
    // own number until the players' own are shuffled among themselves (galaxy +0x318, 3.0.1 +0x2f4); seen in the running 4.0.5, 24 Dec 2026)
    const gr = pl ? -1 : ['Everyone', 'Your Allies', 'Your Buddies'].findIndex(x => caps.includes(x)); if (gr >= 0) return 'dos:s' + (2000 + g.players.length + gr);
    if (pl) return 'dos:s' + ((pl.id === A().ME ? (V4 ? 1406 : 1000) : 2000 + (pl.face || 0)) + (pl.female ? 500 : 0));
  }
  return null;
}
function reportsBox301() {
  const box = reportsBox12();
  const g = G(), list = box.querySelector('ul');
  list.querySelectorAll('li').forEach((li) => {
    const t = (LOC() && li.en12) || (li.querySelector('.rt') || {}).textContent || '', sp = special301(t), ic = li.querySelector('img');
    if (!sp || !ic) return;
    const wrap = A().el('span', { class: 'ric301' }); ic.replaceWith(wrap); wrap.append(ic);
    if (sp === 'cross') wrap.append(A().el('span', { class: 'x301' }));
    else { const im = A().IMG[sp]; if (im && im.src) wrap.append(A().el('img', { class: 'sp301', src: im.src, alt: '' })); }
  });
  return box;
}
function panel301(panel, B) {
  const a = A(), el = a.el;
  const low = lowBox301(B || {});
  { const de = document.documentElement, on = !NARROW301.matches && !!document.getElementById('main'); de.classList.toggle('mac301lay', on); de.classList.toggle('mac75', on); } // (before the boxes: the Report Window's scroll bar follows html.mac75)
  const rep = reportsBox301();
  panel.innerHTML = '';
  const tech = techBox301();
  // (a page wide enough for the panel beside the map: Tech Spending and the Report Window in #main's bottom row, as the original's screen; js/skins/mac12/panel.css)
  const main = document.getElementById('main'), wide = !NARROW301.matches;
  let t3 = document.getElementById('tech301'), r3 = document.getElementById('rep301');
  document.documentElement.classList.toggle('mac301lay', wide && !!main);
  if (wide && main) {
    if (!t3) { t3 = el('div', { id: 'tech301', class: 'p301x' }); r3 = el('div', { id: 'rep301', class: 'p301x' }); main.append(t3, r3); }
    t3.replaceChildren(tech); r3.replaceChildren(rep);
    panel.append(planetBox301(), fleetBox301(), incomeBox301(), low);
  } else {
    if (t3) t3.remove(); if (r3) r3.remove();
    panel.append(planetBox301(), fleetBox301(), incomeBox301(), low, tech, rep);
  }  frame75();
}
// ---------- the Chat Window (4.0.5's; docs/405-chat.md) ----------
// CreateMessageWin @130176, GrowMessageWin @1302f4, UpdateMessageWin @130682, KeyInMessageWindow @130762, KeyTheHo @1a1384; the running 4.0.5, 25 Dec 2026 (private repo
// audit/mac-4.0.5/chat-2026-12-25): a windoid 250 x 96 in the middle of the screen's foot (ResetWindows @8477a), over Tech Spending and the Report Window where there isn't room between.
// Geneva 9, 12 a row: the lines (five rows, whole ones only), a rule 28 above the foot, the field of two rows, the scroll bar and the grow box: 250 x 80 at least, a whole number of
// rows high (32 and 12 a row); its size is kept, and Clean Up Windows gives back the first (the Report Window's grow box does nothing here). What is typed goes to it while it shows. The menu's Chat Window hides and shows it; a line from somebody shows it again. Whether it shows is kept, as in the program's setup.
// 3.0.1 had no chat: under 4.0.5's or 5.0.5's rules its look has this same window (its own windoids are the same), and 5.0.5's rules' "Send To:" takes a row of it in either look.
const CHAT75 = { who: null, key: 'ho5.chatwin.' + WINKEY12 + 'shut' };
const chatRules = () => !!(G() && window.HOCHAT && HOCHAT.on());
const chatOn75 = () => V3 && document.documentElement.classList.contains('mac75') && own() && chatRules();
const chatShut = () => { try { return localStorage.getItem(CHAT75.key) === '1'; } catch (e) { return CHAT75.shut; } };
const HOME75 = [250, 96], sizeKey75 = 'ho5.chatwin.' + WINKEY12 + 'size';
const chatSize = () => { if (!CHAT75.size) { let s = null; try { s = JSON.parse(localStorage.getItem(sizeKey75)); } catch (e) {} CHAT75.size = Array.isArray(s) && s[0] >= 250 && s[1] >= 80 ? s : HOME75; } return CHAT75.size; };
const chatSave = () => { try { localStorage.setItem(sizeKey75, JSON.stringify(CHAT75.size)); } catch (e) {} };
// GrowMessageWin: the lines from 2 to 32 above the foot, whole rows; the field's two rows; what was in view at the foot stays there
function chatFit(w) {
  const [W, h] = chatSize(), log = w.querySelector('.clog'), foot = log.scrollTop + log.clientHeight, drawn = log.clientHeight > 0; for (const [k, v] of [['--cw', W], ['--ch', h], ['--cl', Math.floor((h - 32) / 12) * 12], ['--cs', Math.floor((h - 48) / 12) * 12]]) w.style.setProperty(k, v + 'px');
  drawWd75(w.firstChild, W); if (drawn) log.scrollTop = Math.max(0, foot - log.clientHeight); w._bar.paint();
}
function chatGrow(w, g) {
  g.style.cursor = 'nwse-resize'; g.style.touchAction = 'none';
  g.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); const r = w.getBoundingClientRect(), [W, h] = chatSize(), k = r.width / (W + 2), x0 = e.clientX, y0 = e.clientY; let moved = false; try { g.setPointerCapture(e.pointerId); } catch (x) {}
    const mv = (ev) => {
      if (!moved) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return; moved = true; A().winKeep(w, WINKEY12 + 'chat'); w.style.width = ''; }
      const most = [Math.floor((innerWidth - r.left) / k) - 2, Math.floor((innerHeight - r.top) / k) - 12];
      CHAT75.size = [Math.max(250, Math.min(most[0], Math.round(W + (ev.clientX - x0) / k))), 32 + 12 * Math.max(4, Math.floor((Math.min(most[1], h + (ev.clientY - y0) / k) - 32) / 12))]; chatFit(w);
    };
    const up = () => { for (const n of ['pointermove', 'pointerup', 'pointercancel']) g.removeEventListener(n, n === 'pointermove' ? mv : up); if (moved) chatSave(); };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
}
// ResetWindows @8477a: the windoids where they first stood, the Chat Window its first size
function cleanUp75() {
  CHAT75.size = HOME75; chatSave(); for (const [id, k] of [['tech301', 'tech'], ['rep301', 'rep'], ['chat301', 'chat']]) A().winHome(document.getElementById(id), WINKEY12 + k);
  const w = document.getElementById('chat301'); if (w) chatFit(w);
}
// The Window menu's Tech Spending Window and Report Window, and the two windoids' close boxes (3.0.1's DoWindowMenu @f43a4 and ToggleToolWindow @180f50, 4.0.5's @83eec and @1a1304): the window is hidden, or
// shown again in front, and its item loses or gets its check mark; whether it shows is kept with the window places (Stup +0x22, +0x24; 4.0.5 +0x32, +0x34). Clean Up Windows moves them and shows neither (SetWindowLocations)
const wins75 = () => V3 && document.documentElement.classList.contains('mac75'), SHUT75 = {};
const shutKey75 = (k) => 'ho5.toolwin.' + WINKEY12 + k, winShut75 = (k) => { try { return localStorage.getItem(shutKey75(k)) === '1'; } catch (e) { return !!SHUT75[k]; } };
function winToggle75(k) {
  const shut = !winShut75(k), w = document.getElementById(k + '301'); SHUT75[k] = shut; try { localStorage.setItem(shutKey75(k), shut ? '1' : '0'); } catch (e) {}
  if (!shut && w) for (const o of document.querySelectorAll('#tech301, #rep301, #chat301')) o.classList.toggle('front75', o === w);
  A().renderPanel();
}
function chatToggle(shut) { CHAT75.shut = shut; try { localStorage.setItem(CHAT75.key, shut ? '1' : '0'); } catch (e) {} chatWin75(true); }
const reportsWait = () => { const u = A().UI; return !!(u.inbox && u.msgIdx < u.inbox.length); };
function nextReport75() { const c = document.querySelector('#msg .card'); if (c) c.click(); }
function chatSend75(f) {
  const t = f.value; if (!t && !HOCHAT.rule().empty) return;
  f.value = ''; HOCHAT.send(t, (x) => { if (!f.value) f.value = x; if (A().beep) A().beep(); }); // (a line that couldn't be sent: SysBeep, and it stays)
}
function chatWin75(bottom) {
  const main = document.getElementById('main'), on = !!main && chatOn75() && !chatShut(); let w = document.getElementById('chat301');
  if (!on) { if (w) w.remove(); return; }
  if (A().chatShiftNote) A().chatShiftNote();
  const a = A(), el = a.el, HC = window.HOCHAT, g = G(), who = (g.online ? 'o' + g.online.id : g.gameId || g.seed) + '|' + a.ME;
  if (!w) {
    const c = el('canvas', { class: 'wd75', 'aria-hidden': 'true' }), log = el('div', { class: 'clog', role: 'log', tabindex: 0, translate: 'no' }), f = el('textarea', { class: 'cin', rows: 2, spellcheck: 'false', autocomplete: 'off', enterkeyhint: 'send', translate: 'no' });
    const to = el('select', { class: 'cto', translate: 'no', onchange: () => HC.setTo(to.value) }), tl = el('label', { class: 'ctol' }, el('span'), to), b = windoidBar(log, 12, () => chatSize()[1]), body = el('div', { class: 'cbody' }, log, tl, el('i', { class: 'crule' }), f, b.bar, b.grow.c);
    w = el('section', { id: 'chat301', class: 'p301x', role: 'group' }, c, body); w._bar = b; main.append(w); bottom = true;
    chatFit(w); chatGrow(w, b.grow.c);
    c.addEventListener('click', (e) => { const r = c.getBoundingClientRect(), h = (e.clientX - r.left) * chatSize()[0] / r.width; if (h >= 6 && h < 15) chatToggle(true); }); // (its close box)
    if (a.winDrag) a.winDrag(w, c, WINKEY12 + 'chat');
    log.addEventListener('scroll', () => b.paint());
    f.addEventListener('keydown', (e) => {
      e.stopPropagation(); if (e.isComposing) return;
      const empty = !f.value, k = e.key;
      if (k === 'Tab') { if (!e.shiftKey) { e.preventDefault(); a.nextFleet(); } return; }
      if (k === 'Escape') { f.blur(); return; }
      if ((k === 'Enter' || k === ' ') && empty && reportsWait()) { e.preventDefault(); nextReport75(); return; }
      if (k === ' ' && empty) { e.preventDefault(); return; }
      if (k !== 'Enter') return;
      e.preventDefault(); chatSend75(f);
    });
    f.addEventListener('input', () => { const n = HC.field(); if (/\n/.test(f.value)) f.value = f.value.replace(/\n/g, ' '); if (f.value.length > n) { f.value = f.value.slice(0, n); if (a.beep) a.beep(); } });
    f.addEventListener('scroll', () => { if (still75()) f.scrollTop = 0; });
  }
  const f = w.querySelector('.cin'), log = w.querySelector('.clog'), sel = w.querySelector('.cto'), items = HC.choices(), L = HC.lines();
  if (CHAT75.who !== who) { CHAT75.who = who; f.value = ''; bottom = true; } // (another person's turn: nothing the last one typed shows)
  w.setAttribute('aria-label', a.tl('Chat Window')); f.setAttribute('aria-label', a.tl('Message'));
  w.classList.toggle('sendto', items.length > 0);
  const ik = JSON.stringify([items, a.tl('Send To:')]);
  if (sel.dataset.key !== ik) { sel.dataset.key = ik; sel.previousSibling.textContent = a.tl('Send To:'); sel.replaceChildren(...items.map(([v, t, ok]) => { const o = new Option(t, v); o.disabled = !ok; return o; })); }
  if (items.length && sel.value !== String(HC.to())) sel.value = String(HC.to());
  const key = who + '|' + a.Prefs.vocal + '|' + a.tl('You') + '|' + L.map(l => l.id).join();
  if (log.dataset.key !== key) { log.dataset.key = key; const low = bottom !== false || log.scrollHeight - log.scrollTop - log.clientHeight < 12; log.replaceChildren(...L.map(l => el('div', null, HC.shown(l) || ' '))); if (low) log.scrollTop = log.scrollHeight; }
  w._bar.paint();
}
// (the program's field doesn't follow what is typed past its two rows: seen; the patch's does, and so does it under other rules)
const still75 = () => { const g = G(); return !!g && H().rules(g).id === 'mac405' && !H().fixed(g, 'chatField'); };
// (KeyTheHo: every key typed while it shows is the Chat Window's, but Shift + a command's key, the remake's own; Return and Space bring the next report while one waits)
if (V3) window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !e.key || (e.key.length !== 1 && e.key !== 'Enter') || document.querySelector('.scrim, #handover:not([hidden])')) return;
  const f = document.querySelector('#chat301 .cin'), t = e.target, a = A(); if (!f || !a || a.UI.modal || t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
  if ((e.key === ' ' || e.key === 'Enter') && (reportsWait() || t && t !== document.body && t.closest && t.closest('button, a, [role=button], [tabindex]'))) return;
  // (Shift + a command's key is the chat's too while the window shows: T.typesToChat, js/skins/classic/ui.js shiftItem)
  f.focus({ preventScroll: true }); if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); chatSend75(f); return; } if (e.key === ' ' && !f.value) { e.preventDefault(); e.stopPropagation(); return; } // (the letter goes to the field that has the keyboard now)
}, true);
// (a click brings a windoid to the front of the others: WMSelectWindow)
if (V3) document.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#tech301, #rep301, #chat301'); if (w && document.getElementById('chat301')) for (const o of document.querySelectorAll('#tech301, #rep301, #chat301')) o.classList.toggle('front75', o === w); }, true);
// ---------- the System 7.5 screen (html.mac75; js/skins/mac12/panel.css): 3.0.1's and 4.0.5's windows as Jake's shots show them ----------
// The map window's title bar and the windoids' (Tech Spending, Report Window) are System 7.5's window definition, read pixel by pixel in Jake's
// 4.0.5 shot 008 (3.0.1's shot 012 the same): colour, interior rows of the title bar: a #ccccff row, #eeeeee with a #ccccff left column and a
// #9999cc right one, #777777 stripes on rows 3-13 (every other row) but for the close box (11 x 11 from the interior's x 8), the zoom box (11 x 11
// ending 8 from the right) and the title (Chicago 12, centred in the window, stripes stopped 6 pixels each side); a #9999cc foot row. A windoid's
// 9 rows: #9999cc, then #eeeeee / #888888 stripes, a 7 x 7 close box (black frame, white) at x 7, #9999cc (the windoids are the program's own
// WDEF 1000; Claude's Mac OS 9 colour captures show them the same). Black and white: the windoids as captured on Mac OS 9 (drawWd75); the map
// window's title bar (CreateMapWin's procID 0x3e98: the program's WDEF 1001 "Document", 112 bytes that only call the System's WDEF 0, so the
// System draws it; Mac OS 9 draws its own Platinum shape in black and white, so that capture doesn't apply; no capture of System 7.5 in black
// and white) the same shapes in black on white, and so they are: System 7.5.3 in black and white captured 18 Dec 2026 (Basilisk II, the
// Quadra ROM; private repo audit/mac-4.0.5/captures-system75-bw/), the bar matching pixel for pixel. Inactive in black and white: the bar
// white, the title in black (not grey) at the same place, the frame black.
const TB75 = { title: '', obs: null, on: null };
function tbBox75(x, cx0, l, t, zoom) { // the close and zoom boxes' colours: dark top-left frame, light inner top-left, grey face, dark inner bottom-right
  const R = (h, v, w, hh, c) => { x.fillStyle = c; x.fillRect(l + h, t + v, w, hh); };
  if (!COLOUR3) { R(0, 0, 11, 11, '#000'); R(1, 1, 9, 9, '#fff'); if (zoom) { R(1, 1, 6, 6, '#000'); R(1, 1, 5, 5, '#fff'); } return; }
  R(0, 0, 11, 11, '#ccccff'); R(0, 0, 11, 1, '#333366'); R(0, 0, 1, 11, '#333366'); R(2, 2, 7, 7, '#aaaaaa'); R(9, 2, 1, 8, '#333366'); R(2, 9, 8, 1, '#333366');
  if (zoom) { R(6, 2, 1, 5, '#333366'); R(2, 6, 5, 1, '#333366'); }
}
function drawTb75(cv, W, title) {
  const K = QK(); if (cv.width !== W * K || cv.height !== 17 * K) { cv.width = W * K; cv.height = 17 * K; }
  const x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0); x.imageSmoothingEnabled = false;
  // (inactive, while a dialog is in front: System 7.5 draws the title bar white, no stripes or boxes, the title in grey (136, 136, 136), and
  // the frame's lines (85, 85, 85): Jake's shots 016-022 with a dialog open, beside 008 without)
  if (document.documentElement.classList.contains('inact75')) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, 17); x.font = SYS;
    if (title) { const tw0 = Math.ceil(x.measureText(title).width); x.fillStyle = COLOUR3 ? '#888888' : '#000'; x.textBaseline = 'alphabetic'; x.fillText(title, Math.floor((W + 2 - tw0) / 2) - 1, 13); }
    return;
  }
  const C = COLOUR3, R = (h, v, w, hh, c) => { x.fillStyle = c; x.fillRect(h, v, w, hh); };
  R(0, 0, W, 17, C ? '#eeeeee' : '#fff'); if (C) { R(0, 0, W, 1, '#ccccff'); R(0, 0, 1, 16, '#ccccff'); R(W - 1, 0, 1, 17, '#9999cc'); R(0, 16, W, 1, '#9999cc'); }
  x.font = SYS; const tw = title ? Math.ceil(x.measureText(title).width) : 0, tx = Math.floor((W + 2 - tw) / 2) - 1; // (centred in the window, its frame counted)
  const gaps = [[7, 20], [W - 20, W - 7]]; if (tw) gaps.push([tx - 6, tx + tw + 6]);
  for (let v = 3; v <= 13; v += 2) { let h = 1; gaps.slice().sort((a2, b) => a2[0] - b[0]).forEach(([g0, g1]) => { if (g0 > h) R(h, v, g0 - h, 1, C ? '#777777' : '#000'); h = Math.max(h, g1); }); if (W - 1 > h) R(h, v, W - 1 - h, 1, C ? '#777777' : '#000'); }
  tbBox75(x, 0, 8, 3, false); tbBox75(x, 0, W - 19, 3, true);
  if (tw) { x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; x.fillText(title, tx, 13); }
}
function drawWd75(cv, W) {
  const K = QK(); if (cv.width !== W * K || cv.height !== 9 * K) { cv.width = W * K; cv.height = 9 * K; }
  const x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0);
  const C = COLOUR3, R = (h, v, w, hh, c) => { x.fillStyle = c; x.fillRect(h, v, w, hh); };
  R(0, 0, W, 9, C ? '#eeeeee' : '#fff');
  if (C) { R(0, 0, W, 1, '#9999cc'); R(0, 8, W, 1, '#9999cc'); }
  if (C) for (let v = 2; v <= 6; v += 2) { R(0, v, 6, 1, '#888888'); R(15, v, W - 15, 1, '#888888'); }
  // (black and white: the program's own WDEF 1000 "Floating Window", so the same under any System; captured 17 Dec 2026 on Mac OS 9 in
  // SheepShaver, black and white, Tech Spending's and the Report Window's: single dots every other pixel on rows 1, 3, 5 and 7, at x 0-4 and
  // from 16 to the end, none in the 2-pixel gaps either side of the close box)
  else for (let v = 1; v <= 7; v += 2) for (let h = 0; h < W; h += 2) if (h < 5 || h >= 16) R(h, v, 1, 1, '#000');
  R(7, 1, 7, 7, '#000'); R(8, 2, 5, 5, '#fff');
}
function frame75() {
  const de = document.documentElement, on = V3 && de.classList.contains('mac301lay');
  de.classList.toggle('mac75', on); de.classList.toggle('mac405', V4); de.classList.toggle('bw75', on && !COLOUR3); // (bw75: System 7.5 in black and white, panel.css)
  // (the frame changes the map's box: the first view, fitted before it, is fitted again once it is in place, so a home star near the foot
  // isn't left under the windows there: real-play's 4k select-colony failures, 19-20 Nov)
  if (TB75.on !== on) { TB75.on = on; requestAnimationFrame(() => { const a = A(); if (a && a.G) { a.UI.fitted = false; a.resize(); a.renderPanel(); } }); }
  const main = document.getElementById('main'); let mw = document.getElementById('mapwin301');
  if (!on) { if (mw) mw.remove(); for (const id of ['clock405', 'mbclock75', 'mbhelp75', 'mbapp75']) { const e = document.getElementById(id); if (e) e.remove(); } return; }
  if (!mw) { mw = A().el('div', { id: 'mapwin301', 'aria-hidden': 'true' }, A().el('canvas', { class: 'tb75' })); main.prepend(mw); }
  const t = document.getElementById('title');
  if (t && !TB75.obs) { TB75.obs = new MutationObserver(() => frame75()); TB75.obs.observe(t, { childList: true, characterData: true, subtree: true }); }
  const S = MACS.s || 1, W = Math.round(mw.clientWidth / S);
  if (W > 0) drawTb75(mw.firstChild, W, t ? t.textContent : '');
  ['tech301', 'rep301'].forEach((id) => {
    const w = document.getElementById(id); if (!w) return;
    let c = w.querySelector(':scope > canvas.wd75'); if (!c) { c = A().el('canvas', { class: 'wd75', 'aria-hidden': 'true' }); w.prepend(c); }
    drawWd75(c, id === 'tech301' ? 225 : 250); const k = id === 'tech301' ? 'tech' : 'rep'; w.hidden = winShut75(k);
    if (!c.dataset.box) { c.dataset.box = '1'; c.addEventListener('click', (e) => { const q = c.getBoundingClientRect(), h = (e.clientX - q.left) * (k === 'tech' ? 225 : 250) / q.width; if (h >= 6 && h < 15) winToggle75(k); }); } // (its close box)
    if (A().winDrag) A().winDrag(w, c, WINKEY12 + (id === 'tech301' ? 'tech' : 'rep')); // (the windoids move by their title bars)
  });
  const cn = document.querySelector('#mapwrap .mapcorner12');
  if (cn && BAR75() && !cn.querySelector('canvas')) { const c = A().el('canvas', { width: 64, height: 64, 'aria-hidden': 'true' }); const x = c.getContext('2d'); x.setTransform(4, 0, 0, 4, 0, 0); drawGrow75(x); cn.append(c); }
  chatWin75(false);
  if (V4) clock405();
  menuClock75();
  watchInact75();
}
// the map window goes inactive while a dialog or alert of the program's is in front (a .scrim, or a layer over the New Game window), and
// active again when it goes
const INACT75 = { obs: null };
function watchInact75() {
  if (INACT75.obs || !V3) return;
  const check = () => { const on = !!document.querySelector('body > .scrim, body > .yp301, .scrim .win'); const de = document.documentElement;
    if (on !== de.classList.contains('inact75')) { de.classList.toggle('inact75', on); const mw = document.getElementById('mapwin301'), t = document.getElementById('title'); if (mw && mw.firstChild && de.classList.contains('mac75')) drawTb75(mw.firstChild, Math.round(mw.clientWidth / (MACS.s || 1)), t ? t.textContent : ''); } };
  INACT75.obs = new MutationObserver(check); INACT75.obs.observe(document.body, { childList: true }); check();
}
// The menu bar's right end under System 7.5 (Jake's shots, 4.0.5's 008 and 3.0.1's 012): the Date & Time control panel's clock, the day and
// the time to the second ("Sun 7:25:45 PM"), Chicago 12 in (102, 51, 204), ending at 569; then the Help menu's icon (Apple's balloon, `mbhelp75`)
// and the application menu's icon, 16 x 16 at (608, 1) in 4.0.5 and (608, 2) in 3.0.1: the program's own (not the Color Picts file's) ics8
// 200 in 3.0.1, icl8 200 made small by System 7.5's rule in 4.0.5 (tools/extract/shrink_icon.py; both the shots' pixels exactly; app16.png
// in mac3c and mac4c; black and white: the 1-bit members, ics# 200 / ICN# 200 made small by the same rule, in mac3 and mac4: no capture). The time is this computer's.
function menuClock75() {
  const mb = document.getElementById('menubar'); if (!mb) return;
  let ck = document.getElementById('mbclock75');
  if (!ck) {
    mb.style.position = 'relative';
    ck = A().el('span', { id: 'mbclock75', 'aria-hidden': 'true', style: `position:absolute;right:70px;top:1px;height:20px;line-height:20px;white-space:nowrap;pointer-events:none;color:${COLOUR3 ? '#6633cc' : '#000'};font:15px/20px 'Mac Chicago 12', Chicago, Charcoal, Geneva, sans-serif` });
    mb.append(ck);
    { // the Help menu's balloon, 15 x 15 at (579, 2) in 4.0.5's s7-67 and (580, 2) in 3.0.1's shot 012, the same pixels: System 7.5.5's
      // icon -16490 (its ics8 those pixels exactly). In black and white its ics# -16490, the dotted balloon (no capture: the System's 1-bit member)
      const P = COLOUR3 ? { '.': '#fff', 0: '#aaa', 1: '#bbb', 2: '#ccc', 3: '#eee', 4: '#555', 5: '#333', 6: '#000', 7: '#ff0', 8: '#ddd', 9: '#111', A: '#222', B: '#777', C: '#888', D: '#444' } : { '#': '#000', o: '#fff' };
      const R = !COLOUR3 ? ['  #o#o#o#o#o#  ', ' #ooo#####ooo# ', '#ooo#ooo###ooo#', 'ooo###ooo###oo#', '#oo###ooo###oo#', 'oooo#ooo####oo#', '#ooooooo###ooo#',
        'ooooooo###oooo#', '#oooooo##ooooo#', 'ooooooo#oooooo#', '#oooo#####oooo#', 'oooooooooooooo#', '#oooo#####ooo##', ' #oooo###ooo## ', '  ###########  '] : ['..00000000000..', '.1231456541320.', '023160716661324', '08796A..9666784', '087B6C.75666784', '087.8..86661784', '0877..1C6A27784', '08377.C6B177384',
        '008377CD1773814', '0018372C8738104', 'C00184D6D4810C4', 'CC0012838210CC4', 'CBCC04D6D40CCB4', '.BBCC0A6A0CCB4.', '..44444444444..'];
      const cv = A().el('canvas', { id: 'mbhelp75', width: 15, height: 15, style: `position:absolute;left:auto;right:${V4 ? 46 : 45}px;top:2px;width:15px;height:15px;image-rendering:pixelated;pointer-events:none` });
      const x = cv.getContext('2d'); R.forEach((r, y) => [...r].forEach((c, i) => { if (!P[c]) return; x.fillStyle = P[c]; x.fillRect(i, y, 1, 1); }));
      mb.append(cv);
    }
    mb.append(A().el('img', { id: 'mbapp75', src: `assets/skins/${V4 ? 'mac4' : 'mac3'}${COLOUR3 ? 'c' : ''}/sprites/app16.png`, alt: '', style: `position:absolute;left:auto;right:16px;top:${V4 ? 1 : 2}px;width:16px;height:16px;image-rendering:pixelated;pointer-events:none` }));
    const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const tick = () => { const c = document.getElementById('mbclock75'); if (!c) return; const d = new Date(), h = d.getHours() % 12 || 12;
      c.textContent = `${D[d.getDay()]} ${h}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`; clear(c); setTimeout(tick, 1000 - d.getMilliseconds()); };
    // (System 7.5's own clock goes when the menus reach it: seen in the running 7.5.3 with longer and longer menu names, 25 Dec 2026: there while the last name's letters end 7 pixels before it, gone at 3; the title's 6 pixels of room and this test give the same)
    const clear = (c) => { const r = c.getBoundingClientRect(); c.style.visibility = [...mb.querySelectorAll('button, .mi, .menu')].some(m => { const q = m.getBoundingClientRect(); return q.width && q.height && q.top < r.bottom && q.bottom > r.top && q.right > r.left && q.left < r.right; }) ? 'hidden' : ''; };
    tick();
  }
}
// 4.0.5's clock (DrawTimeClock @115af2; EndTurnButtonShowing @111944: shown whenever the turn is open, reports read or not): PICT 5500, the time
// the turn has taken (no time limit: hours and minutes, "%d:%02d") in its black window, green (0, 187, 0) in Geneva 9, and a seconds hand 23
// pixels long from (28, 30), two pixels wide, orange (255, 153, 0), turning 6 degrees a second (shots 008, 031: "0:00" and "0:02").
// A click on it ends the turn (ClickInMapWindow). The time's pen is at (20, 43), left-aligned (DrawTimeClock's MoveTo; shot 008's "0:00" starts
// at 20). Pressed (ClickInGalaxyMap -> FollowButtonClick @171d38): PICT 5501 alone, no time and no hand, and PICT 5500 alone while the pointer
// is off it with the button still down; nothing redraws the time until the button is let go. In black and white (DrawTimeClock's other branch,
// captured 17 Dec 2026 on Mac OS 9 in SheepShaver, black and white): the time white (ForeColor 30), the hand a 2 x 2 pen from (29, 29) in a 50%
// grey pattern, black on white (ForeColor 33, BackColor 30, PenPat), so it shows as a checker: black dots on the face, white over the readout.
// The pattern is the window's; here its black dots are where x + y is even in the clock's own pixels, as the capture has it. The straight hands
// match the capture pixel for pixel, and since 18 Dec 2026 the slanting ones too (hand405: all 60 seconds captured).
// The pixels QuickDraw's Line(dx, dy) paints with a 2 x 2 pen from (0, 0), as "x,y": the pen's square stamped once for each step along the
// longer axis, drawn from the line's lower end up (a downward hand from its tip), the shorter axis's coordinate rounded half a step back,
// round((i - 1/2) * d / n) for step i of n, the last at the end. Worked out 18 Dec 2026 from all 60 seconds captured in SheepShaver (black and
// white, one grab a second; private repo audit/mac-4.0.5/captures-os9-bw/): with it every one of the 60 hands matches its capture pixel for
// pixel (outside the readout), and the colour hand matches Jake's shots 008 (12 degrees) and 031 (18 degrees) exactly. What decides a tie
// was not found: the six angles in HAND405_AWAY round a tie down, the rest up; at 204 and 210 degrees the capture's steps by the hub fit
// neither, and HAND405_PATH holds them as captured (the shorter axis's coordinate at each step, base 36).
const HAND405_AWAY = new Set([96, 174, 276, 318, 330, 354]), HAND405_PATH = { 204: '001222334455667778899', 210: '0012333455677889aabb' };
function hand405(dx, dy, ang) {
  const ymaj = Math.abs(dy) >= Math.abs(dx), n = Math.max(Math.abs(dx), Math.abs(dy)), F = new Set();
  const su = Math.sign(ymaj ? dy : dx) || 1, sv = Math.sign(ymaj ? dx : dy) || 1;
  let seq = HAND405_PATH[ang] ? [...HAND405_PATH[ang]].map(c => parseInt(c, 36)) : null;
  if (!seq) {
    const flip = dy > 0, d0 = ymaj ? dx : dy, D = flip ? -d0 : d0; seq = [];
    for (let i = 0; i <= n; i++) {
      let f = 0;
      if (i === n) f = D;
      else if (i > 0) { const num = D * (2 * i - 1) + n, den = 2 * n; f = Math.floor(num / den); if (num % den === 0 && D < 0 && HAND405_AWAY.has(ang)) f -= 1; }
      seq.push(Math.abs((flip ? d0 : 0) + f));
    }
    if (flip) seq.reverse();
  }
  seq.forEach((v, i) => { const px = ymaj ? sv * v : su * i, py = ymaj ? su * i : sv * v; F.add(px + ',' + py); F.add(px + 1 + ',' + py); F.add(px + ',' + (py + 1)); F.add(px + 1 + ',' + (py + 1)); });
  return F;
}
const CK405 = { turn: null, t0: 0, last: '' };
function clock405() {
  const a = A(), g = G(), wrap = document.getElementById('mapwrap'); if (!wrap) return;
  let b = document.getElementById('clock405');
  const open = !!(g && !g.over && !document.querySelector('#msg .waiting') && document.documentElement.classList.contains('mac75'));
  if (!open) { if (b) b.hidden = true; return; }
  if (!b) {
    b = a.el('button', { id: 'clock405', type: 'button', 'aria-label': 'End turn', 'aria-keyshortcuts': 'T', 'data-help': 'endTurn' }, a.el('canvas', { width: 60 * 4, height: 61 * 4 }));
    b.addEventListener('click', () => { const c = document.querySelector('#msg .clock'); if (c) c.click(); else a.doEndTurn(); });
    const set = (v) => { if (v) b.dataset.down = v; else delete b.dataset.down; CK405.last = ''; clock405(); };
    b.addEventListener('pointerdown', () => set('1'));
    b.addEventListener('pointerleave', () => { if (b.dataset.down) set('off'); }); // (FollowButtonClick: off it, PICT 5500 alone)
    b.addEventListener('pointerenter', (e) => { if (b.dataset.down === 'off' && (e.buttons & 1)) set('1'); });
    ['pointerup', 'pointercancel'].forEach(t => b.addEventListener(t, () => set('')));
    document.addEventListener('pointerup', () => { if (b.dataset.down) set(''); });
    wrap.append(b);
  }
  b.hidden = false;
  if (CK405.turn !== g.turn) { CK405.turn = g.turn; CK405.t0 = Date.now(); }
  const secs = Math.floor((Date.now() - CK405.t0) / 1000), txt = Math.floor(secs / 3600) + ':' + String(Math.floor(secs / 60) % 60).padStart(2, '0'), ang = (secs % 60) * 6;
  const key = txt + '|' + ang + '|' + (b.dataset.down || ''); if (key === CK405.last) return; CK405.last = key;
  const cv = b.firstChild, x = cv.getContext('2d'); x.setTransform(4, 0, 0, 4, 0, 0); x.clearRect(0, 0, 60, 61); x.imageSmoothingEnabled = false;
  const im = a.IMG[b.dataset.down === '1' ? 'dos:p5501' : 'dos:p5500'] || a.IMG['dos:p5500']; if (im && im.complete) x.drawImage(im, 0, 0);
  if (b.dataset.down) return; // (pressed, or the pointer off it: the picture alone)
  x.font = G9; x.fillStyle = COLOUR3 ? 'rgb(0,187,0)' : '#fff'; x.fillText(txt, 20, 43);
  // (the colour hand's start, (28, 30), is read in shots 008 and 031; the black-and-white one's, (29, 29), in the SheepShaver captures and the code)
  // (the hand's end: MaTh 1000 / 1001, 100 x sin and cos of the degree truncated with pi 3.14159, as js/rules-405.js; times 23, over 100, truncated)
  const r = ang * 3.14159 / 180, ox = COLOUR3 ? 28 : 29, oy = COLOUR3 ? 30 : 29, ex = ox + Math.trunc(23 * Math.trunc(100 * Math.sin(r)) / 100), ey = oy - Math.trunc(23 * Math.trunc(100 * Math.cos(r)) / 100);
  // (QuickDraw's Line with a 2 x 2 pen: hand405's footprint, each of its pixels in the pen's colour, or the 50% pattern's)
  for (const k of hand405(ex - ox, ey - oy, ang)) { const [hx, hy] = k.split(',').map(Number), px = ox + hx, py = oy + hy;
    x.fillStyle = COLOUR3 ? 'rgb(255,153,0)' : (px + py) % 2 ? '#fff' : '#000'; x.fillRect(px, py, 1, 1); }
}
if (V4) setInterval(() => { if (document.getElementById('clock405') || (G() && document.documentElement.classList.contains('mac75'))) clock405(); }, 250);
window.addEventListener('resize', () => { if (V3 && G()) { frame75(); if (document.documentElement.classList.contains('mac75')) A().renderPanel(); } }); // (the players and budget pane follows the window's height)
const NARROW301 = window.matchMedia('(max-width: 760px)');
NARROW301.addEventListener('change', () => { if (window.HOMAC301 && A() && A().G) { A().renderPanel(); A().resize(); } });

// ---------- the battle window (DoOneBattle @d07d0, DLOG 7010: 445 x 310, black; drawn at twice the size) ----------
// Everything here is read in the decompile (docs/display/12.json rows DoOneBattle, DrawAllGroups, DrawOneGroup, HaveGroupShoot,
// DrawLaserBlast, DrawExplosion, DrawX, CalcBattleStars, DrawBattleStars, DrawShipPicture): the black-and-white program's drawing.
// The window (DLOG 7010, the black-and-white one; 7011, the colour one, is 300 high and black by its dctb) is white on black
// (ForeColor 30, BackColor 33, the content erased; DrawBattleStars' 35 white points at random, h 10-435, v 35-290);
// "Résumé de la bataille" (STR# 1030.3) at (155, 13) and "à %s en %d:" at (155, 29) in the system font; each side's face
// (ICN#: yours 1000, +500 for a woman; another's 2000 + face, +500) at (x, 2), 32 x 32, its player's name at (x + 35, 24); x is
// 25 for the viewer's side and 300 for the other. A side's groups (CalculateGroups: at most five, a design cut into groups of
// the same size; the colony's first) in one column, group k's 120 x 40 picture at (x, 53k + 35) (DrawShipPicture, small: the
// 40 x 40 parts PICT 2600 + Range + Speed - 8, 2699 + Shields (2750 a colony ship's), 2850 + Weapons; a satellite's 2900 +
// Weapons between two black squares, the colony's 2757; never mirrored in black and white), its words in Geneva 9 centred
// under it (baseline 53k + 85; condensed when wider than 120 in the system font), its damage as a qd.gray PaintRect in patOr.
// "Round %d" at (194, 256) each round. A shot (HaveGroupShoot @d1746 with "full animation", Stup +0x48, on: every shot; off:
// a group's last shot of its turn, and a group wiped out): DrawLaserBlast, a bolt a fifth of the way long that moves from the
// shooter's facing edge to the target's in five steps of a tick (Stup +0x52 = 1), five white lines one pixel apart, the last
// step erased in black; its sound; the target redrawn; DrawExplosion: a hit puts ics# 12000 + (damage mod 3) 17 x 17 at
// (damage mod 103, damage mod 23) in the target's cell, a colony wiped out (snd 3003) gray ovals growing from the cell's
// centre (inset s across and s/3 down, s from 59 to 1, two a tick) then erased in black the other way. Each shot waits for
// the battle speed (Stup +0x4e, ticks a shot). At the end a cross (pen 2) over the face of a side with nothing left, STR#
// 1030.6-7 or .8-9 at (155, 135) and (155, 150) with PICT 3500 (won) or 3510 at (180, 175, 254, 239), and the button
// (DITL 7010: "Passe" at 193, 273, 58 x 20, which skips to the end) says "Bien". A viewer who lost a battle of one round sees
// nothing of the other side (DrawAllGroups: STR# 1030.11 and .12 at (155, 85) and (155, 100)) and no shots.
// (the battle window's text in the Mac's own bitmap Chicago 12 and Geneva 9, as the panes: Jake's battle captures; they were the browser's Chicago / Geneva)
const SYS = "15px 'Mac Chicago 12', Chicago, Charcoal, Geneva, sans-serif", GEN9 = "12px 'Mac Geneva 9', Geneva, Verdana, sans-serif";
// (3.0.1's battle window in the skins' bitmap Chicago 12 and Geneva 9, the sizes the dialogs use: js/skins/dos/style.css's faces)
const SYS3 = SYS, GEN93 = GEN9;
function battleWindow(b, k) {
  const a = A(), g = G(), rs = H().rules(g), el = a.el, IMG = a.IMG, ME = a.ME;
  const fr = lang() === 'fr', W = 445, Hh = V4 ? 300 : 310, S = 2, TICK = 1000 / 60; // (4.0.5's DLOG 7011: 445 x 300, shot 033)
  const pic = (n) => { const im = IMG['dos:' + n]; return im && im.complete && im.naturalWidth ? im : null; };
  // (the pace: 2.0.1's 30 ticks a shot; 3.0.1's 'Stup' 1000 has long +0x50 = 10 ticks, which HaveGroupShoot adds to the deadline after each
  // drawn shot and again for each ship or planet destroyed)
  const VB = k.verBattle(), speed = VB.ticks || Math.max(1, Math.round((V3 ? 10 : 30) * VB.f));
  // (3.0.1 and 4.0.5's Preferences: Groups Shoot Together, Stup +0x4a / +0x5a, default on: off, every shot is drawn, each with its own sound;
  // Fully Animated Battles, +0x48 / +0x58, is VB.full; the Battle Speed scroll bar, +0x50 / +0x60, the ticks a shot, is speed)
  const TOG = !V3 || a.Prefs.groupsTogether !== false;
  let planetSeen = false, DF = 0; // (3.0.1's DAT_00efdd24: the planet has been shot this battle; 4.0.5's DAT_00efd6e4: the Dreadnought's frame, 0-14)
  // the state as the shots go
  const alive = b.start.map(() => true), hurt = []; let seq = 0, pop = b.pop0;
  const st = () => ({ alive, hurt, pop, over: false, won: false });
  const P0 = (rs.battlePanel || RS12().battlePanel)(rs.battlePanel ? g : langView(g), b, st(), ME);
  const leftSide = P0.leftSide, rightSide = b.sides.find(o => o !== leftSide);
  // the final result (a dry run of the record)
  const fAlive = b.start.map(() => true); let fPop = b.pop0;
  for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) fAlive[ev.ti] = false;
  if (b.popR && b.popR.length) fPop = b.popR[b.popR.length - 1];
  const viewer = b.sides.includes(ME) ? ME : b.sides[0];
  const foe = (o) => o !== viewer && !H().isAllied(g, o, viewer);
  const liveF = (pred) => b.start.some((u, i) => fAlive[i] && pred(u.o));
  const won = (liveF(o => !foe(o)) || (b.planetOwner >= 0 && !foe(b.planetOwner) && fPop > 0.0005)) && !liveF(foe) && !(b.planetOwner >= 0 && foe(b.planetOwner) && fPop > 0.0005);
  // the groups, each column's (the record's grp: the fight's own groups; an old record: one a design)
  let sides;
  if (b.grp) sides = b.grp.map(L => L.map(x => (x === -1 ? { planet: true, units: [] } : { units: x })));
  else sides = [[], []], P0.cols.forEach((c, ci) => c.forEach(r => sides[ci].push({ planet: r.planet, units: r.units })));
  const ownerOf = (L) => { const s = L.find(x => !x.planet && x.units.length); return s ? b.start[s.units[0]].o : b.planetOwner; };
  if (b.grp && ownerOf(sides[0]) !== leftSide && ownerOf(sides[1]) === leftSide) sides.reverse();
  const cols = sides.map((L, ci) => L.slice().sort((p, q) => (q.planet ? 1 : 0) - (p.planet ? 1 : 0)).map((x, row) => Object.assign(x, { o: x.planet ? b.planetOwner : b.start[x.units[0]] ? b.start[x.units[0]].o : -1, ci, row })));
  const colX = [V4 ? 5 : 25, 300], owners = [leftSide, rightSide]; // (4.0.5's DoOneBattle @6099e: the sides at 5 and 300, shots 033-100)
  const where = new Map(), planetAt = {};
  cols.forEach(L => L.forEach(x => { x.units.forEach(i => where.set(i, x)); if (x.planet) planetAt[x.o] = x; }));
  // a viewer who lost a battle of one round sees nothing of the other side (DrawAllGroups)
  const hidden = [0, 1].map(ci => !won && b.rounds.length === 1 && owners[ci] !== ME && !(owners[ci] != null && H().isAllied(g, owners[ci], ME)));
  // the canvas, twice the size
  const c = el('canvas', { class: 'bw12', width: W * S, height: Hh * S, 'aria-label': 'Summary of battle' });
  const x = c.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); x.imageSmoothingEnabled = false;
  const btn = el('button', { class: 'bw12b', onclick: () => { if (done) a.closeModal(); else skip = true; } });
  const setBtn = (t) => { btn.textContent = ''; btn.append(document.createTextNode(t)); btn.setAttribute('translate', 'no');
    if (LOC()) requestAnimationFrame(() => { btn.style.setProperty('padding', '3px 0', 'important'); const w = btn.scrollWidth, c = btn.clientWidth - 6; if (c > 0 && w > btn.clientWidth) { const e = el('span', { style: `display:inline-block;white-space:nowrap;transform-origin:center;margin:0 -100px;transform:scaleX(${(c / Math.max(w, 1)).toFixed(3)})` }, btn.textContent); btn.replaceChildren(e); const q = e.getBoundingClientRect(), z = btn.getBoundingClientRect(), k = c / btn.clientWidth * z.width; if (q.width > k) e.style.transform = `scaleX(${(c / btn.clientWidth * z.width / (q.width / (c / Math.max(w, 1)))).toFixed(3)})`; } }); };
  setBtn(fr ? 'Passe' : lang() === 'de' ? 'Ende' : loc('Skip')); // (Ende: the German DOS 2.0's own word on this button)
  const box0 = el('div', { class: 'bw12w' + (V4 ? ' bw405' : '') }, c, btn);
  // (4.0.5, shot 033: four rings round a 4-pixel black margin, white; #ccccff over #666699; #bbbbbb; #666699 over #ccccff)
  const ring = (inner, tl, br) => el('div', { style: `border:1px solid;border-color:${tl} ${br} ${br} ${tl};background:#000` }, inner);
  const box = V4 ? ring(ring(ring(ring(el('div', { style: 'padding:4px;background:#000' }, box0), '#669', '#ccf'), '#bbb', '#bbb'), '#ccf', '#669'), '#fff', '#fff') : box0;
  let stop = false, skip = false, done = false;
  a.modal('', box, { cls: 'bw12m', label: 'Summary of battle', sticky: true, onClose: () => { stop = true; } });
  // While it is fought the program takes only a press on Skip (CheckForButtonClick, mouse-downs alone: 1.2F @d3bf0, 2.0.1 @d3c26, 3.0.1 @e451c, 4.0.5 @63ace; TIMEDOKMODALFILTER at the end) and Escape does nothing; at the end Return and Enter press the button. The remake's own, modern
  // conveniences: Space, Return or a tap anywhere on the battle skips to the result and then closes it (not in the half second after the result comes, so that a press meant to skip doesn't take it
  // away unread; a key held down counts once), and Escape skips to it too. Crossover 65 and 66, 30 Dec 2026: Escape had shut the window before the result was seen, conveniences or not
  let doneAt = 0; const press = () => { if (!done) skip = true; else if (performance.now() - doneAt > 500) a.closeModal(); };
  const keys = (e) => {
    if (!box.isConnected) { for (const n of ['keydown', 'keyup']) window.removeEventListener(n, keys, true); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || [...document.querySelectorAll('.scrim')].pop() !== box.closest('.scrim')) return;
    const easy = a.modern(), ok = e.key === 'Enter' || e.key === ' '; if (ok ? !(easy || !done) || e.shiftKey : e.key !== 'Escape' || done) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.repeat && easy) press();
  };
  for (const n of ['keydown', 'keyup']) window.addEventListener(n, keys, true);
  box.closest('.scrim').addEventListener('click', (e) => { if (a.modern() && !e.target.closest('button')) press(); });
  // (4.0.5 puts the window with its frame's corner at (89, 48) on the 640 x 480 screen, shot 033; the remake's own windows stay centred)
  if (V4) { const w = box.closest('.win'), m = document.getElementById('main'); if (w && m && document.documentElement.classList.contains('mac75')) { const r = m.getBoundingClientRect(), k = MACS.s || 1, sc = w.closest('.scrim'); if (sc) { sc.style.placeItems = 'start'; sc.style.padding = '0'; sc.style.background = 'none'; } w.style.position = 'fixed'; w.style.margin = '0'; w.style.left = (r.left / k + 89) + 'px'; w.style.top = ((r.top - 20 * k) / k + 48) + 'px'; } }
  // QuickDraw's qd.gray in patOr with black: every other pixel black
  const grayPat = (() => { const p = document.createElement('canvas'); p.width = 2; p.height = 2; const q = p.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); return x.createPattern(p, 'repeat'); })();
  const whiteGray = (() => { const p = document.createElement('canvas'); p.width = 2; p.height = 2; const q = p.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); return x.createPattern(p, 'repeat'); })();
  const text = (t, h, v, font, cond) => { x.font = (V3 && font !== GEN9 ? SYS3 : V3 ? GEN93 : null) || font || SYS; x.letterSpacing = cond ? '-1px' : '0px'; x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; if (LOC()) t = loc(t); x.fillText(t, h, v); x.letterSpacing = '0px'; };
  // DrawBattleStars: 35 points (CalcBattleStars, the record's seed: one field a battle)
  let seed = (b.id | 0) * 7919 + 13;
  const rnd = (lo, hi) => { seed = (seed * 16807) % 2147483647; return lo + (seed % (hi - lo + 1)); };
  const stars = Array.from({ length: 35 }, () => [rnd(10, 435), rnd(35, 290)]);
  const drawStars = () => { x.fillStyle = '#fff'; for (const [h, v] of stars) x.fillRect(h, v, 1, 1); };
  const face = (o, ci) => {
    const p = g.players[o]; if (!p) return;
    const id = o === ME ? (V4 ? (p.female ? 1906 : 1406) : (p.female ? 1500 : 1000)) : (p.female ? 2500 : 2000) + ((p.face || 0) % 20); // (4.0.5: you are ICON 1406, +500 a woman, @60baa)
    const im = pic('i' + id); if (im) x.drawImage(im, colX[ci], 2, 32, 32);
    // (3.0.1's DoOneBattle @e0aee: the side's luck, ICN# 3141 + luck (3140 bad, 3142 good, none for 0), 32 to the right of the face, and the
    // name at +67; 1.2 and 2.0.1 have no luck and the name at +35)
    if (V3) { const L = b.lk ? b.lk[b.sides.indexOf(o)] : 0, li = L ? pic('i' + (3141 + L)) : null; if (li) x.drawImage(li, colX[ci] + 32, 2, 32, 32); }
    text(p.name || '', colX[ci] + (V3 ? 67 : 35), 24);
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const tile = (gr, gx, gy) => { // DrawShipPicture, small
    const parts = [];
    if (gr.planet) parts.push(null, 'p2757', null);
    else {
      const d = H().getDesign(g, gr.o, b.start[gr.units[0]].did) || { type: b.start[gr.units[0]].t, R: 1, V: 1, W: 1, S: 1 };
      // (4.0.5's DrawShipPicture @f40b4: whole 120 x 40 pictures for the Dreadnought, 2263, in colour its frames 12263-12277 (DF), the
      // Biological, 2261, the basic Scout (weapons and shields 1), 2260, and a Scout with weapons or shields over 7, 2262; the tanker's
      // middle 2758; its hidden designs at weapons and shields 10 (range 10 up) and 13 (13 up), 3.0.1's too (@1346ea), not 1.2's and 2.0.1's 12 and 15)
      if (V4 && d.type === 'dread') parts.push(['p' + (2263 + (COLOUR3 ? DF : 0))]);
      else if (V4 && d.type === 'bio') parts.push(['p2261']);
      else if (d.type === 'satellite') parts.push(null, 'p' + (2901 + clamp(d.W - 1, 0, 25)), null);
      else if (V3 && d.type !== 'colony' && d.W === 10 && d.S === 10 && d.R >= 10) parts.push('p2751', 'p2752', 'p2753');
      else if (V3 && d.type !== 'colony' && d.W === 13 && d.S === 13 && d.R >= 13) parts.push('p2754', 'p2755', 'p2756');
      else if (V4 && d.type === 'scout' && d.W === 1 && d.S === 1) parts.push(['p2260']);
      else if (V4 && d.type === 'scout' && (d.W > 7 || d.S > 7)) parts.push(['p2262']);
      else if (!V3 && d.type !== 'colony' && d.W === 12 && d.S === 12 && d.R >= 9 && d.R <= 11) parts.push('p2751', 'p2752', 'p2753');
      else if (!V3 && d.type !== 'colony' && d.W === 15 && d.S === 15 && d.R >= 12 && d.R <= 14) parts.push('p2754', 'p2755', 'p2756');
      else parts.push('p' + (2600 + clamp(d.R + d.V - 8, 0, 23)), 'p' + (d.type === 'colony' ? 2750 : V4 && d.type === 'tanker' ? 2758 : 2699 + clamp(d.S - 1, 0, 25)), 'p' + (2850 + clamp(d.W - 1, 0, 29)));
    }
    // (in colour the other side's ships face left: DrawShipPicture with its last flag 1, which DrawOneGroup passes for the right-hand column, copies
    // the picture column by column mirrored; the planet's is not; in black and white never: 4.0.5's shot 116)
    const flip = (COLOUR3 && V3 || !!window.HOMAC2_COLOUR) && gr.ci === 1 && !gr.planet; // (2.0.1's in colour too, @113f9e: the running program, 26 Dec 2026)
    if (flip) { x.save(); x.translate(2 * gx + 120, 0); x.scale(-1, 1); }
    if (Array.isArray(parts[0])) { const im = pic(parts[0][0]); if (im) x.drawImage(im, gx, gy, 120, 40); else { x.fillStyle = '#fff'; x.fillRect(gx, gy, 120, 40); } }
    else parts.forEach((n, i) => { const im = n && pic(n); if (im) x.drawImage(im, gx + 40 * i, gy, 40, 40); else { x.fillStyle = n ? '#fff' : '#000'; x.fillRect(gx + 40 * i, gy, 40, 40); } });
    if (flip) x.restore();
  };
  const groupWords = (gr) => {
    // (3.0.1's DrawOneGroup @e274e, 4.0.5's @6226c: the planet's people are written only when the planet is its side's one group, the viewer is
    // the defender, or the planet has been shot in this battle (DAT_00efdd24); else nothing: 4.0.5's shot 116)
    if (gr.planet) return !V3 || planetSeen || b.planetOwner === ME || cols[gr.ci].length === 1 ? P0.planetWords(pop) : '';
    const u = b.start[gr.units[0]], d = H().getDesign(g, u.o, u.did) || { type: u.t, name: '', W: 1, S: 1 };
    const n = gr.units.filter(i => alive[i]).length;
    return P0.shipWords(d, n, gr.units.length, u.o === ME);
  };
  const drawGroup = (gr, keepPic, noWords) => { // DrawOneGroup @d214e (keepPic: 3.0.1's DrawOneGroup @e274e called with its picture flag 0, as
    // HaveGroupShoot does after a hit: the words and the damage again, the picture and the bursts on it left as they are; noWords: 4.0.5's
    // words flag 0, DrawDreadnoughtsIdle's: the picture, the damage and the stars)
    const gx = colX[gr.ci], gy = 53 * gr.row + 35;
    if (!keepPic) tile(gr, gx, gy);
    if (!noWords) {
    x.fillStyle = '#000'; x.fillRect(gx - 20, gy + 40, 160, 13);
    const t = groupWords(gr);
    x.font = V4 ? GEN9 : V3 ? SYS3 : SYS; const cond = x.measureText(t).width > 120; // (4.0.5 measures in the face it draws with: shot 033's "3 Serpent (3/3) Fighters" is not condensed)
    x.font = V3 ? GEN93 : GEN9; x.letterSpacing = cond ? '-1px' : '0px';
    const w = x.measureText(t).width; text(t, gx + 60 - Math.trunc(w / 2), gy + 50, GEN9, cond);
    }
    if (!gr.planet) { // the shading: the whole cell when gone, else the front ship's damage from the left (a satellite: a third, from 40)
      const n = gr.units.filter(i => alive[i]).length;
      let f = 0, q = -1; for (const i of gr.units) { const h = hurt[i]; if (h && h.n > q && alive[i]) { q = h.n; f = h.f; } }
      const u = b.start[gr.units[0]], sat = u && u.t === 'satellite';
      let l = gx, r = gx + 120;
      if (n > 0) { const dw = Math.trunc(120 * clamp(f, 0, 1)); if (sat) { l = gx + 40; r = Math.min(gx + 80, l + Math.trunc(dw / 3)); } else r = Math.min(gx + 120, gx + dw); }
      if (r > l) { x.fillStyle = grayPat; x.fillRect(l, gy, r - l, 40); }
    }
    drawStars();
  };
  const roundLabel = (n) => { x.fillStyle = '#000'; x.fillRect(194, 240, 101, 16); text(fill('Round %d', n), 194, 256); };
  // the first picture
  x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
  drawStars();
  P0.head.forEach((t, i) => { const u = LOC() ? loc(t) : t; x.font = V3 ? SYS3 : SYS; x.letterSpacing = '0px'; const w = x.measureText(u).width; text(t, 155, i ? 29 : 13, null, LOC() && w > 142); }); // (another language's title, as wide as the room before the face at 300: its letters a pixel closer)
  [0, 1].forEach(ci => { if (owners[ci] != null) face(owners[ci], ci); });
  [0, 1].forEach(ci => {
    if (hidden[ci]) { const L = rs.battleLines || {}; text(L.noInfo || '', 155, 85); text(L.destroyed || '', 155, 100); skip = true; }
    else cols[ci].forEach(gr => drawGroup(gr));
  });
  // a shot
  const wait = (until) => new Promise(res => { const f = () => (stop || skip || performance.now() >= until ? res() : setTimeout(f, Math.min(TICK, until - performance.now()))); f(); });
  // (BattleWait @e4d52 / @64398: at most 30 ticks a call; in 4.0.5 the Dreadnoughts move while it waits)
  const bwait = (until) => wait(Math.min(until, performance.now() + 30 * TICK));
  const cellOf = (ev, shooter) => shooter ? (ev.si >= 0 ? where.get(ev.si) : planetAt[ev.a]) : (ev.p ? planetAt[b.planetOwner] : where.get(ev.ti));
  // Colour (DAT_00efff1e >= 4: the colour skin, Mac 2.0.1's colour window): the bolt's centre line is HSV hue (weapons - 1) x 4000 mod $ffff, full
  // saturation and value; the pair beside it hue + 7500, value $afc8; the outer pair hue + 15000, value $61a8 (DrawLaserBlast @d3e20 through Pack12's
  // HSV2RGB; in the captures, Sue's Sword (3/3) fighters' bolt is yellow-orange over olive and green, Jake's Conan (5/5) lime over green and teal)
  // (3.0.1's DrawLaserBlast is the same size as 2.0.1's, 764 bytes, and its colour bolt the same in the captures: the colour skin's too)
  const COL = (!!window.HOMAC2_COLOUR && V2) || (COLOUR3 && V3);
  const hsv = (h, v) => { h = (h % 65535) / 65535 * 6; const i = Math.floor(h), f = h - i, q = v * (1 - f), t = v * f; const [r, gg, bb] = [[v, t, 0], [q, v, 0], [0, v, t], [0, q, v], [t, 0, v], [v, 0, q]][i % 6]; return 'rgb(' + [r, gg, bb].map(u => Math.round(u * 255)).join(',') + ')'; };
  // (the hue's value is word 2 of the shooting group's record, DrawLaserBlast's first argument at all three of HaveGroupShoot's calls. A ship group's is its design's weapons (CalcOneGroup); the planet's group gets
  // param_7 = *(short *)(battle + 0xac), which DoBattleStage @d0004 sets to the star owner's weapons tech / 100 (player + 0x30: SpendTechMoney's tech array at +0x2c is range, speed, weapons, shields, mini): the owner's weapons level)
  const weaponsOf = (gr) => { if (gr.planet) { const pl = g.players[gr.o]; return (pl && pl.tech && (pl.tech.weapons || pl.tech.W)) || 1; } const u = b.start[gr.units[0]], d = H().getDesign(g, u.o, u.did); return d && d.W ? d.W : 1; };
  async function laser(s, t) { // DrawLaserBlast @d3dea
    let x1 = colX[s.ci], y1 = 53 * s.row + 55, x2 = colX[t.ci], y2 = 53 * t.row + 55;
    if (x2 > x1) { x1 += 121; x2 -= 1; } else { x2 += 121; x1 -= 1; }
    const dx = Math.trunc((x2 - x1) / 5), dy = Math.trunc((y2 - y1) / 5);
    const h0 = ((weaponsOf(s) - 1) * 4000) % 65535, cols3 = COL ? [hsv(h0, 1), hsv(h0 + 7500, 45000 / 65535), hsv(h0 + 15000, 25000 / 65535)] : ['#fff', '#fff', '#fff'];
    const snap = document.createElement('canvas'); snap.width = c.width; snap.height = c.height; snap.getContext('2d').drawImage(c, 0, 0); // (what the bolt is drawn over, put back where it was: the original paints its last step black)
    const back = () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(snap, 0, 0); x.restore(); };
    // (the lines are drawn at the pixel centres of the 2 x canvas, so a step's pixels are whole)
    const seg = (h0_, v0, h1, v1) => { x.lineWidth = 1; for (const [o, ci] of [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2]]) { x.strokeStyle = cols3[ci]; x.beginPath(); x.moveTo(h0_ + 0.25, v0 + o + 0.25); x.lineTo(h1 + 0.25, v1 + o + 0.25); x.stroke(); } };
    let h = x1, v = y1;
    if (V3) { // (3.0.1's DrawLaserBlast @e4730, 4.0.5's @63cd4: each step draws its five lines, then paints the step before it black, the stars and
      // "Round" under it with it (DrawOneGroup's DrawBattleStars puts the stars back); a step waits Stup +0x54 / +0x64 = 1 tick; the last is painted black)
      const line = (h0_, v0, h1, v1) => { const n = Math.max(Math.abs(h1 - h0_), Math.abs(v1 - v0), 1); for (let i = 0; i <= n; i++) x.fillRect(Math.round(h0_ + (h1 - h0_) * i / n), Math.round(v0 + (v1 - v0) * i / n), 1, 1); };
      const five = (h0_, v0, h1, v1, black) => { for (const [o, ci] of [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2]]) { x.fillStyle = black ? '#000' : cols3[ci]; line(h0_, v0 + o, h1, v1 + o); } };
      let ph = null, pv = null;
      for (let i = 0; i < 5 && !stop && !skip; i++) {
        const t0 = performance.now();
        five(h, v, h + dx, v + dy);
        if (ph != null) five(ph, pv, h, v, true);
        ph = h; pv = v; h += dx; v += dy;
        await bwait(t0 + TICK);
      }
      if (ph != null) five(ph, pv, h, v, true);
      return;
    }
    for (let i = 0; i < 5 && !stop && !skip; i++) {
      const t0 = performance.now();
      back(); seg(h, v, h + dx, v + dy);
      h += dx; v += dy;
      await wait(t0 + TICK);
    }
    back();
  }
  async function explosion(t, ev, until) { // DrawExplosion @d40f8
    const l = colX[t.ci], tp = 53 * t.row + 35, dm = ev.dm | 0;
    if (V3 && !VB.full) return; // (3.0.1's DrawExplosion @e4a3e, 4.0.5's @64008: nothing at all unless Fully Animated, Stup +0x48 / +0x58)
    if (ev.snd !== 3003) { const im = pic('s' + (12000 + (dm % 3))); if (im) x.drawImage(im, l + (dm % 103), tp + (dm % 23), 17, 17); return; }
    if (!VB.full) return; // (in colour each oval is HSV hue (59 - s) x 175, full saturation and value: red at the middle to yellow at the rim, as captured)
    const oval = (s, style, lw) => { const r = { l: l + s, r: l + 120 - s, t: tp + Math.trunc(40 * s / 120), b: tp + 40 - Math.trunc(40 * s / 120) }; if (r.r <= r.l || r.b <= r.t) return; x.strokeStyle = style; x.lineWidth = lw || 1; x.beginPath(); x.ellipse((r.l + r.r) / 2, (r.t + r.b) / 2, (r.r - r.l - 1) / 2, (r.b - r.t - 1) / 2, 0, 0, Math.PI * 2); x.stroke(); };
    for (let s = 59; s > 0 && !stop && !skip; s--) { oval(s, COL ? hsv((59 - s) * 175, 1) : whiteGray); if (s % 2 === 0 && performance.now() < until) await wait(performance.now() + TICK); }
    for (let s = 1; s < 60 && !stop && !skip; s++) { oval(s, '#000', 2); if (s % 2 === 0 && performance.now() < until) await wait(performance.now() + TICK); }
  }
  const apply = (ev) => {
    if (ev.p) { if (ev.php != null) pop = ev.php / 1000; }
    else { if (ev.f != null) hurt[ev.ti] = { n: ++seq, f: ev.f }; if (ev.k) alive[ev.ti] = false; }
  };
  const finish = () => {
    if (stop) return;
    for (const r of b.rounds) for (const ev of r) apply(ev); // (skipped: every shot counted)
    pop = fPop;
    done = true; doneAt = performance.now(); a.battleOver();
    [0, 1].forEach(ci => { if (!hidden[ci]) cols[ci].forEach(gr => drawGroup(gr)); });
    // DrawX over a side with nothing left
    [0, 1].forEach(ci => {
      const o = owners[ci]; if (o == null) return;
      const left = b.start.some((u, i) => alive[i] && u.o === o) || (b.planetOwner === o && pop > 0.0005);
      if (!left) { const h = colX[ci]; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(h + 1, 3); x.lineTo(h + 33, 35); x.moveTo(h + 1, 35); x.lineTo(h + 33, 3); x.stroke(); }
    });
    const P = (rs.battlePanel || RS12().battlePanel)(rs.battlePanel ? g : langView(g), b, { alive, hurt, pop, over: true, won }, ME);
    (P.end || []).forEach((t, i) => text(t, 155, i ? 150 : 135));
    const im = pic(won ? 'p3500' : 'p3510'); if (im) x.drawImage(im, 180, 175, 74, 64);
    setBtn(fr ? 'Bien' : loc('OK')); btn.classList.add('done');
  };
  // 3.0.1's HaveGroupShoot @e1cc2 (4.0.5's @618fa the same): the deadline D is now + T (the battle speed) as a group starts to fire. For each shot:
  // T more for a ship or the planet destroyed when Fully Animated and (shooting apart, or the volley's last shot); then, shooting apart, every shot
  // is drawn (the bolt, the shot's own sound, the target's words and damage, DrawExplosion); together, only a shot that empties its target group
  // (sound 3003, T more) and the volley's last (the sound by the volley's damage; T more for a kill); then BattleWait until D (at most 30 ticks);
  // a kill when Fully Animated draws the group whole again; and D is now + T again after a drawn shot (apart: every shot)
  async function volleys3() {
    const T = speed * TICK;
    let D = performance.now() + T, shooter = null; const marks = b.rounds.some(R => R.some(E => E.l)); // (another version's battle doesn't mark a volley's last shot: each shot is one)
    for (let r = 0; r < b.rounds.length && !stop && !skip; r++) {
      roundLabel(r + 1);
      shooter = null;
      const shots = []; for (const E of b.rounds[r]) { for (const p of E.pre || []) shots.push(Object.assign({ a: E.a, t: E.t, q: 1, pre: 1 }, p)); shots.push(E); }
      for (const ev of shots) {
        if (stop || skip) break;
        const s = cellOf(ev, true), t = cellOf(ev, false);
        if (!s || !t || hidden[t.ci] || hidden[s.ci]) { apply(ev); continue; }
        if (s !== shooter) { shooter = s; D = performance.now() + T; }
        if (V4) dreadIdle();
        const kill = ev.p ? ev.snd === 3003 : !!ev.k, last = !!ev.l || !marks;
        apply(ev);
        if (ev.p) planetSeen = true;
        const emptied = ev.p ? ev.php === 0 : !t.units.some(i => alive[i]);
        if (kill && VB.full && (!TOG || last)) D += T;
        const drawn = !TOG || !ev.q;
        if (drawn) {
          const snd = !TOG ? (kill ? 3003 : ev.s1 || ev.snd) : emptied ? 3003 : ev.snd;
          if (TOG && emptied) D += T; else if (TOG && kill) D += T;
          await laser(s, t);
          if (stop || skip) break;
          a.Sound.play(snd);
          drawGroup(t, true);
          await explosion(t, Object.assign({}, ev, { snd }), D);
        }
        await bwait(D);
        if (VB.full && kill && !stop && !skip) drawGroup(t);
        if (!TOG || emptied || last) D = performance.now() + T;
      }
      if (b.popR && b.popR[r] != null) pop = b.popR[r];
    }
    finish();
  }
  // (4.0.5's DrawDreadnoughtsIdle @62170: at most every 10 ticks, the Dreadnoughts' next frame (0-14) and each living group of them drawn again,
  // its picture, damage and the stars, not its words; in black and white the same picture)
  let dfAt = 0;
  function dreadIdle() {
    if (!V4 || stop || skip || done) return;
    const now = performance.now(); if (now < dfAt + 10 * TICK) return;
    dfAt = now; DF = (DF + 1) % 15;
    cols.forEach((L, ci) => { if (!hidden[ci]) L.forEach(gr => { if (gr.planet || !gr.units.some(i => alive[i])) return; const u = b.start[gr.units[0]], d = H().getDesign(g, gr.o, u.did); if ((d ? d.type : u.t) === 'dread') drawGroup(gr, false, true); }); });
  }
  if (V4) { const iv = setInterval(() => { if (stop || skip || done) { clearInterval(iv); return; } dreadIdle(); }, TICK); }
  if (V3) { volleys3(); return; }
  (async () => {
    let deadline = performance.now() + speed * TICK;
    for (let r = 0; r < b.rounds.length && !stop && !skip; r++) {
      roundLabel(r + 1);
      const R = b.rounds[r];
      for (let e = 0; e < R.length && !stop && !skip;) {
        // full animation: every shot; else a group's last shot of its turn (and a colony wiped out), the others counted
        let n = 1;
        if (!VB.full) while (R[e + n] && R[e + n].si === R[e].si && R[e + n].a === R[e].a && !R[e + n - 1].k) n++;
        for (let j = 0; j < n - 1; j++) apply(R[e + j]);
        const ev = R[e + n - 1], s = cellOf(ev, true), t = cellOf(ev, false);
        if (ev.q) apply(ev); // (3.0.1: a ship killed between the drawn shots, counted, not drawn: rules-301 shoot)
        else if (s && t && !hidden[t.ci] && !hidden[s.ci]) {
          await laser(s, t);
          if (stop || skip) break;
          a.Sound.play(k.shotSnd(ev, 3000));
          apply(ev);
          const kill = V3 && ev.snd === 3003;
          drawGroup(t, V3);
          if (kill && VB.full) deadline += speed * TICK; // (HaveGroupShoot: the time again for a ship or the planet destroyed)
          deadline += speed * TICK;
          await explosion(t, ev, deadline);
          await wait(deadline);
          if (kill && VB.full && !stop && !skip) drawGroup(t); // (then the whole group again: the ovals and bursts gone)
          else if (!stop && !skip && !t.planet && !t.units.some(i => alive[i])) drawGroup(t, true); // (a group just wiped out keeps the grey over its whole cell, as Jake's System 7 battle frames show: "4 dead Talon", "8 dead Sun Dog")
        } else apply(ev);
        e += n;
      }
      if (b.popR && b.popR[r] != null) pop = b.popR[r];
    }
    finish();
  })();
}

// (ClickInReportWindow @1304f8: the report clicked is inverted while the button is down and at least 5 ticks, then acted on)
document.addEventListener('click', (ev) => {
  const li = ev.target && ev.target.closest && ev.target.closest('ul.reports li');
  if (!li || li.dataset.inv12 === 'go' || !G() || !own()) return; // (3.0.1's ClickInReportWindow @16049c does the same: InvertRect, 5 ticks, then the action)
  ev.stopImmediatePropagation(); ev.preventDefault();
  li.classList.add('inv12');
  setTimeout(() => { li.classList.remove('inv12'); li.dataset.inv12 = 'go'; li.click(); delete li.dataset.inv12; }, 5000 / 60);
}, true);
// ======================================================================================================================================
// REMAKE-ONLY CONTROLS (docs/mac12-remake-controls/FINDINGS.md, "Remake-only controls"; docs/archive/brief-restyle.md). 1.2 had none of these: they are the
// REMAKE'S OWN, drawn in 1.2's look (black on white, Geneva, the System 6 window, 1.2's bars and halo) and marked so:
//   remake12   every window or control of this section, however it is drawn
//   native12   built here, in 1.2's own manner (a window's own code)
//   css12      a later version's own window (rs.giveWindow, rs.windowWords ...) kept as it is and dressed in 1.2's look by style.css
// Their words are 1.2F's where it has them, then 3.0.1F's, then iOS's, else the remake's (js/ui-text.js, each row marked).
// ======================================================================================================================================
const rwin = (title, body, cls, o) => A().modal(title, body, Object.assign({ cls: 'mid mac12 remake12 native12 ' + (cls || ''), label: title }, o || {}));
// the later rulesets' own windows (not 1.2's) are dressed by style.css: a window that is not one of this skin's own gets the class
// a later version's window may carry a colour picture of its own (5.0.5's Radical Research: a picture beside each program, named in
// rs.radicalHand.words.pic); the skin has 1-bit stand-ins for them (assets/skins/mac12/sprites/fill, docs/mac12-fill), 1.2's order
function standIns(w) {
  if (!G()) return; // (a window before any game: the New Game window)
  const pic = ((H().rules(G()) || {}).radicalHand || {}).words; const name = pic && pic.pic; if (!name) return;
  const pre = (window.HOTHEME && HOTHEME.prefix) || 'dos:', k = pre + 'fill/classic-' + name, im = A().IMG[k];
  if (im) w.querySelectorAll('img.radpic').forEach((i) => { i.src = im.src; });
}
// A colour picture a later version's window shows (the Halls' rank picture, Windows 4.0.5's) is drawn in 1 bit, with the Mac's own dither
// (Atkinson's: an eighth of the error to six neighbours), as tools/skins/fill_art.py does for the stand-ins; done once, when it loads
function ditherImg(im) {
  if (document.documentElement.classList.contains('col20')) return; // (a colour Mac shows it as it is)
  if (im.dataset.dith12) return; im.dataset.dith12 = '1';
  const go = () => {
    try {
      const w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, w, h), g = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) { const a = d.data[4 * i + 3] / 255; g[i] = (0.299 * d.data[4 * i] + 0.587 * d.data[4 * i + 1] + 0.114 * d.data[4 * i + 2]) * a + 255 * (1 - a); }
      const near = [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
      for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
        const i = y * w + xx, old = g[i], nv = old < 128 ? 0 : 255, err = (old - nv) / 8; g[i] = nv;
        for (const [dx, dy] of near) { const X = xx + dx, Y = y + dy; if (X >= 0 && X < w && Y < h) g[Y * w + X] += err; }
      }
      for (let i = 0; i < w * h; i++) { d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = g[i]; d.data[4 * i + 3] = 255; }
      x.putImageData(d, 0, 0); im.src = c.toDataURL('image/png');
    } catch (e) { /* (a picture the page may not read back: left as it is) */ }
  };
  if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
}
// 1.2's own rules are being played: the windows the classic code opens are 1.2's (the explored stars, the battle list ...) and must show as 1.2
// showed them, so style.css's content rules for the remake's windows (.remake12) must not reach them
const own12Rules = () => !!(G() && H().rules(G()).id === (V2 ? 'mac20' : '12'));
// the windows a remake command has just opened (a Ho! menu item) are the remake's own, whatever the ruleset
function tagRemakeWindows() {
  document.querySelectorAll('.scrim .win').forEach((w) => { if (!w.classList.contains('mac12') && !w.classList.contains('remake12') && !/\bbw12/.test(w.className)) { w.classList.add('remake12', 'css12'); standIns(w); } });
}
function dressLaterWindows() {
  const dress = (n) => { if (n.nodeType !== 1 || own12Rules()) return; // (under 1.2's own rules a classic window is 1.2's own, drawn as it was: left alone; the remake's commands tag theirs, tagRemakeWindows)
    for (const w of (n.matches && n.matches('.win') ? [n] : n.querySelectorAll ? n.querySelectorAll('.win') : [])) if (!w.classList.contains('mac12') && !w.classList.contains('remake12') && !/\bbw12/.test(w.className)) { w.classList.add('remake12', 'css12'); standIns(w); } };
  // (the scrim that holds a window is added to the body: watch the page, not the body, which may not exist yet when this loads)
  const pics = (n) => { if (n.nodeType !== 1) return; const l = n.matches && n.matches('.hpic img') ? [n] : n.querySelectorAll ? n.querySelectorAll('.hpic img') : []; for (const i of l) if (i.closest('.css12')) ditherImg(i); };
  // The iOS and Android rulesets' Help screen shows the version's manual in an iframe: a dark page with a colour screenshot. In 1.2's black on white, and its picture
  // in 1 bit (same-origin, so the page can be restyled once it has loaded)
  const MANUAL_CSS = 'html, body { background: #fff !important; color: #000 !important; font: 12px/1.4 Geneva, Verdana, sans-serif !important; } body * { background: transparent !important; color: #000 !important; border-color: #000 !important; text-shadow: none !important; box-shadow: none !important; } h1, h2, h3 { font-family: Chicago, Geneva, sans-serif !important; } a { text-decoration: underline; } img { image-rendering: pixelated; } hr { border-color: #000 !important; }';
  const manuals = (n) => { if (n.nodeType !== 1) return; const l = n.matches && n.matches('iframe.shelp') ? [n] : n.querySelectorAll ? n.querySelectorAll('iframe.shelp') : []; for (const f of l) { if (f.dataset.h12) continue; f.dataset.h12 = '1'; const go = () => { try { const d = f.contentDocument; if (!d || !d.head) return; const st = d.createElement('style'); st.textContent = MANUAL_CSS; d.head.appendChild(st); for (const im of d.images) ditherImg(im); } catch (e) { /* (a page that cannot be read: left as it is) */ } }; f.addEventListener('load', go); } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { dress(n); pics(n); manuals(n); } }).observe(document.documentElement, { childList: true, subtree: true });
}
dressLaterWindows();

// The Players window (the remake's own: 1.2 has no such window): who is in the game, the pacts and the history, in 1.2's manner:
// a bordered list with a heading line, 1.2's check boxes, the history drawn as the Tech Spending window draws, 1 bit, and its buttons.
// The same rules as the classic window's (HO.setPact, HO.score, HO.isAllied ...); a pact still starts when both sides have ticked it.
const HIST12 = [['pop', []], ['inc', [4, 3]], ['tech', [1, 3]]]; // solid, dashed, dotted
// (a press on an alert's words, or beside it, leaves the keyboard on its button: the program's Return works wherever the pointer last clicked (TIMEDOKMODALFILTER), and it was lost to the page. 30 Dec 2026)
document.addEventListener('mousedown', (e) => {
  const b = own() && [...document.querySelectorAll('.scrim')].pop(); if (!b || !b.contains(e.target) || !b.querySelector('[role=alertdialog], .win.alert, .ask12w') || b.querySelector('input, textarea, select')) return;
  if (!e.target.closest('button, a, summary')) e.preventDefault();
}, true);
// (a window drawn anew in place: each part's scroll, and the box the keyboard was on)
const scrollsOf = (w, at) => (w ? { at, L: [w, ...w.querySelectorAll('*')].map((e, i) => [i, e.scrollTop, e.scrollLeft]).filter(x => x[1] || x[2]) } : null);
const scrollsTo = (w, k) => { if (!w) return; const n = [...w.querySelectorAll('[data-pact]')].find(e => e.dataset.pact === k.at); if (n) n.focus({ preventScroll: true }); const E = [w, ...w.querySelectorAll('*')]; k.L.forEach(([i, t, l]) => { if (E[i]) { E[i].scrollTop = t; E[i].scrollLeft = l; } }); };
function playersWindow(keep) { // (keep: how far the list and the window were scrolled, when a ticked pact draws it anew: Crossover 68, 30 Dec 2026)
  const a = A(), el = a.el, g = G(), me = a.me(), ME = a.ME, rs = H().rules(g);
  const pacts = H().feature(g, 'alliances'), buddies = pacts && rs.bestBuddies !== false;
  const dim = () => { const m = ITEMS['Players and alliances…']; return !!(m && m[4] && m[4]()); }; // (a version dims some commands in its first year, rs.menuDimmed: the pact boxes are dimmed then, as the classic window's are)
  const rows = g.players.map(p => ({ p, sc: H().score(g, p) })).sort((x, y) => y.sc - x.sc);
  const list = el('div', { class: 'pl12 lb', role: 'table', 'aria-label': 'Players' });
  const cols = (...c) => el('div', { class: 'prow' + (pacts ? ' pacts' : '') + (buddies ? ' buddies' : '') }, ...c);
  list.append(cols(el('span'), el('span', null, 'Player'), el('span', null, 'Colonies seen'), el('span', null, 'Status'), pacts ? el('span', null, 'Ally') : null, buddies ? el('span', null, 'Best buddy') : null));
  list.firstChild.classList.add('head');
  for (const { p } of rows) {
    const im = a.IMG[p.human ? 'white0_' + (p.female ? 1 : 0) : 'bad' + p.face + '_' + (p.female ? 1 : 0)];
    const seen = p.human ? H().colonies(g, ME).length : g.stars.filter(s => { const k = H().know(g, me, s.id); return k.explored && k.owner === p.id; }).length;
    let status = p.surrendered ? 'Surrendered' : p.alive ? 'In the game' : 'Eliminated';
    if (pacts && p.id !== ME && p.alive) {
      const they = (p.allies || []).includes(ME), we = (me.allies || []).includes(p.id);
      if (H().isBuddy(g, ME, p.id)) status = 'Your best buddy';
      else if (H().isAllied(g, ME, p.id)) status = 'Your ally' + (buddies && (p.buddies || []).includes(ME) ? ' (offers best buddies)' : '');
      else if (they) status = 'Offers to ally';
      else if (we) status = 'You offered to ally';
    }
    const chk = (kind, on) => el('input', { type: 'checkbox', 'data-pact': p.id + kind, checked: on ? 'checked' : false, disabled: dim() ? 'disabled' : false, 'aria-label': (kind === 'ally' ? 'Ally with ' : 'Best buddies with ') + p.name,
      onchange: (e) => { if ((A().turnLock && A().turnLock('alliances'))) { e.target.checked = !e.target.checked; return; } H().setPact(g, ME, p.id, kind, e.target.checked); a.save(); a.renderPanel(); playersWindow(scrollsOf(document.querySelector('.players12w'), p.id + kind)); } });
    const can = p.id !== ME && p.alive;
    list.append(cols(im ? el('img', { src: im.src, alt: '', width: 16, height: 16 }) : el('span'), raw('span', p.human ? p.name + ' (you)' : p.name, { class: 'pname' }), el('span', null, String(seen)), el('span', null, status),
      pacts ? el('span', null, can ? chk('ally', (me.allies || []).includes(p.id)) : '') : null, buddies ? el('span', null, can ? chk('buddy', (me.buddies || []).includes(p.id)) : '') : null));
    if (!p.alive) list.lastChild.classList.add('out');
  }
  const note = pacts ? el('p', { class: 'fine' }, buddies ? 'An alliance or best-buddy pact starts when both sides tick it. Allies don’t fight each other, refuel at each other’s colonies, and win together if every survivor is allied. Best buddies also share what they explore.'
    : 'An alliance starts when both sides tick it. Allies don’t fight each other, refuel at each other’s colonies, and win together if every survivor is allied.') : null;
  // the history: three lines in 1 bit (solid, dashed, dotted), each scaled to its own greatest, in a box with an axis at its foot
  const W = 300, Hh = 84, q = qdCanvas(W, Hh, 'Your history'), x = q.x, h = me.hist || [];
  q.hline(0, W, Hh - 1); q.vline(0, 0, Hh); q.hline(0, W, 0); q.vline(W - 1, 0, Hh);
  HIST12.forEach(([key, dash]) => {
    if (h.length < 2) return;
    const max = Math.max(...h.map(e => e[key]), 1);
    x.setLineDash(dash); x.lineWidth = 1; x.beginPath();
    h.forEach((e, i) => { const px = 6 + Math.round(i / (h.length - 1) * (W - 12)) + .5, py = Hh - 6 - Math.round(e[key] / max * (Hh - 14)) + .5; if (i) x.lineTo(px, py); else x.moveTo(px, py); });
    x.stroke(); x.setLineDash([]);
  });
  const legend = el('p', { class: 'fine' }, 'Solid: total population. Dashed: income. Dotted: tech.');
  const btns = el('div', { class: 'btns' });
  // (rs.surrenderCommand false: iOS and Android have the rule but no command, so no button here either, as the Galaxy menu has none)
  if (H().feature(g, 'surrender') && rs.surrenderCommand !== false) btns.append(btn(me.surrenderTo != null ? 'Take back surrender' : 'Surrender…', () => { a.closeModal(); a.openSurrender(); }, { class: 'quiet' }));
  btns.append(el('span', { class: 'fill' }), btn('OK', () => a.closeModal()));
  const w = rwin('Players', el('div', { class: 'players12' }, list, note, el('p', { class: 'cap' }, 'Your history'), q.c, legend, btns), 'players12w');
  if (keep) scrollsTo(w && w.nodeType ? w : document.querySelector('.players12w'), keep);
  return true;
}

// ---------- the map window's scroll bars (MapWinProc) ----------
// The map window has a vertical and a horizontal scroll bar (CreateMapWin @c2704: two NewControl, procID 16, the standard scroll bar, 16 pixels
// thick, at the window's right edge and foot) and the grow box between them. The bars' value is the galaxy cell at the window's top left, in whole
// cells: GrowMapWin @c29c0 sets each bar's range from the zoom (the setup's +0x26: 6, 9, 12 or 17 pixels to a cell) and the window's size:
// cells in view = pane pixels / zoom (the pane: from x 226 to the bar, from the top to the bar), maximum = the galaxy's size - the cells in view (0
// when the window shows the whole galaxy, and then the bar is inactive), the page = 3/4 of the cells in view (SetCRefCon), the value clamped
// to the new maximum. So the window shows a scrolled part of the galaxy at every zoom, with cell 0 at the pane's top left when the whole galaxy
// fits. InitDelta @c56d4: the arrows scroll 1 cell, a page click the page; ScrollMapWindow @c5746 (a part held repeats, every 6 ticks, ContentClick's
// CONTROLPROC @118cc) sets the value and, when it changed, ScrollMapResponse @c588c scrolls the pane by the difference x zoom pixels (ScrollRect) and
// draws the rest; ThumbMapWindow @c5804: the thumb is dragged as an outline and the map moves when it is let go. Zoom In and Zoom Out (@120900,
// @120980) set the zoom, GrowMapWin, then CenterOnStar(the selected star, 0, force 1); CenterOnStar @c5a0c puts the star in the middle
// (value = its cell - (galaxy size - (max - 1)) / 2) unless it is already inside the pane's margins (40 pixels, 85 at the foot).
// ActivateMapWindow @c3012 / DeactivateMapWindow @c30a4: HiliteControl 0 / 255 on the bars: an inactive bar is drawn empty.
const BAR12 = 16; // a bar's thickness in the program's pixels (the map is drawn at one CSS pixel to one; a cell is the zoom's 6, 9, 12 or 17 of them, which is half the view's scale: the remake's unit is two cells)
const cellsOf = (g) => [Math.round(g.W * 2), Math.round(g.H * 2)];
const MB = { H: 0, V: 0, maxH: 0, maxV: 0, pgH: 0, pgV: 0, s: 0, shown: null, centerSel: false, press: null, ghost: null, drag: null, key: '', wrap: null, v: null, h: null, corner: null };
const barsOn = () => own();
const mapView = () => { const a = A(); return a && a.UI.view; };
const mapSize = () => { const a = A(), m = a && a.map(); return m ? [m.w, m.h] : [0, 0]; };
function barMetrics(s, mapW, mapH, g) {
  const z = s / 2, [cw, ch] = cellsOf(g), visH = Math.max(1, Math.floor(mapW / z + 1e-6)), visV = Math.max(1, Math.floor(mapH / z + 1e-6)); // (the cells in view: pane pixels / zoom)
  MB.maxH = visH < cw ? cw - visH : 0; MB.maxV = visV < ch ? ch - visV : 0;
  MB.pgH = Math.trunc(visH * 3 / 4); MB.pgV = Math.trunc(visV * 3 / 4);
}
const cellOf = (v) => [(0.25 * v.s - v.ox) / (v.s / 2), (0.25 * v.s - v.oy) / (v.s / 2)]; // the cell at the top left (a star's middle is half a cell in)
const putCell = (v, H, V) => { v.ox = (0.5 - H) * (v.s / 2); v.oy = (0.5 - V) * (v.s / 2); };
const clampCell = (H, V) => [Math.max(0, Math.min(MB.maxH, H)), Math.max(0, Math.min(MB.maxV, V))];
// CenterOnStar @c5a0c: the cell that puts the star in the middle
function centerCells(st, g) { const [cw, ch] = cellsOf(g); return clampCell(Math.round(st.x * 2) - Math.trunc((cw - (MB.maxH - 1)) / 2), Math.round(st.y * 2) - Math.trunc((ch - (MB.maxV - 1)) / 2)); }
function syncMapView(v, c) {
  if (!barsOn()) return;
  // (free zoom, a modern convenience (js/skins/classic/ui.js, freeOn): a scale between the levels stays, and so does the view's place
  // in cells, with the bars still kept to their limits; on a level the view settles as the program's does)
  const free = !!c.free && !zooms().includes(v.s);
  if (!free) v.s = snapZoom(v.s);
  barMetrics(v.s, c.mapW, c.mapH, c.G);
  if (FILL.s && v.s === FILL.s) MB.maxH = MB.maxV = 0; // (the window filled: the stars all show, the bars have nothing to scroll)
  if (!MB.maxH && !MB.maxV) { centreStars(v, c); MB.H = 0; MB.V = 0; MB.s = v.s; MB.centerSel = false; return; }
  let [H, V] = cellOf(v);
  if (!free && MB.s && MB.s !== v.s && MB.centerSel && c.sel != null && c.G.stars[c.sel]) [H, V] = centerCells(c.G.stars[c.sel], c.G); // (Zoom In / Zoom Out: CenterOnStar, forced)
  else if (!c.live && !free) { H = Math.round(H); V = Math.round(V); } // (whole cells; while a drag or a throw is on, the map follows it and settles at its end)
  [H, V] = clampCell(H, V);
  putCell(v, H, V);
  MB.H = H; MB.V = V; MB.s = v.s; MB.centerSel = false;
}
// the whole galaxy in view: the stars in the middle of the window, as far from the top as from the foot and from the left as from the right
// (the remake's: the program put cell 0 at the window's top left and left the rest empty)
function centreStars(v, c) { const b = starBox(c.G, v.s); v.ox = (c.mapW - (b.x1 - b.x0)) / 2 - b.x0; v.oy = (c.mapH - (b.y1 - b.y0)) / 2 - b.y0; }
function centerOnStar12(v, sid, c) {
  if (!barsOn()) return false;
  const st = c.G.stars[sid]; if (!st) return false;
  if (!(c.free && !zooms().includes(v.s))) v.s = snapZoom(v.s); barMetrics(v.s, c.mapW, c.mapH, c.G);
  if ((FILL.s && v.s === FILL.s) || (!MB.maxH && !MB.maxV)) { centreStars(v, c); return true; } // (all of it in view: nothing to bring nearer)
  const [H, V] = cellOf(v), z = v.s / 2, px = (st.x * 2 - H) * z - 6, py = (st.y * 2 - V) * z - 7;
  if (px > 40 && px < c.mapW - 40 && py > 40 && py < c.mapH - 85) return true; // (already in view: CenterOnStar leaves the map)
  const [h2, v2] = centerCells(st, c.G); putCell(v, h2, v2); return true;
}
let BAR_TILE = null;
const barTile = () => BAR_TILE || (() => { const t = document.createElement('canvas'); t.width = t.height = 2; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); x.fillStyle = '#000'; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); return (BAR_TILE = t); })();
// one bar, drawn as the standard scroll bar of System 6 in black and white, read pixel by pixel in Jake's System 6 captures of 1.2F
// (captures-system6/, the map window's bars and the panes' narrow ones): a frame; an arrow box at each end, its outline arrow (filled black
// while it is held); between them the light grey (QuickDraw's ltGray: every fourth pixel, two along on the next row) and the thumb, a white
// square with a frame. With nothing to scroll the arrows stay and the track is white, with no thumb (the players' bar in shot010, a level
// that can't move in DITL 6010); an inactive bar (a dialog is up) is an empty frame. t: the bar's thickness, 16 (the map, the dialogs)
// or 12 (the panes' bars: GrowMapWin's 67..79 and 214..226).
const ARROW = {
  16: { out: [[], [], [[7, 7]], [[6, 6], [8, 8]], [[5, 5], [9, 9]], [[4, 4], [10, 10]], [[3, 3], [11, 11]], [[2, 2], [12, 12]], [[1, 4], [10, 13]], [[4, 4], [10, 10]], [[4, 4], [10, 10]], [[4, 4], [10, 10]], [[4, 10]]],
    fill: [[], [], [[7, 7]], [[6, 8]], [[5, 9]], [[4, 10]], [[3, 11]], [[2, 12]], [[1, 13]], [[4, 10]], [[4, 10]], [[4, 10]], [[4, 10]]] },
  12: { out: [[], [[5, 5]], [[4, 4], [6, 6]], [[4, 4], [7, 7]], [[2, 3], [7, 8]], [[1, 1], [9, 9]], [[1, 3], [7, 10]], [[3, 3], [7, 7]], [[3, 3], [7, 7]], [[3, 7]]],
    fill: [[], [[5, 5]], [[4, 6]], [[4, 7]], [[2, 8]], [[1, 9]], [[1, 10]], [[3, 7]], [[3, 7]], [[3, 7]]] },
};
function drawBar(x, ox, oy, vertical, L, t, o) {
  if (C20S7()) { if (t !== 12) return drawBar75(x, ox, oy, vertical, L, o, ...(o.at ? [o.at[0] + ox + 2, o.at[1] + oy] : [])); // (at: the canvas's place in its window, whose corner the track's dots go by: the running program's dialogs)
    if (vertical && o.on !== false) return scrollBar75s({ rect: (h, v, h2, v2, c) => { x.fillStyle = c; x.fillRect(h, v, h2 - h, v2 - v); } }, x, ox, oy, oy + L, o.max > 0 ? o.max : 0, o.value, 2, 0); }
  // (a, p, w, h): a across the bar, p along it
  const R = (a0, p0, w, h, col) => { x.fillStyle = col; if (vertical) x.fillRect(ox + a0, oy + p0, w, h); else x.fillRect(ox + p0, oy + a0, h, w); };
  R(0, 0, t, L, '#000'); R(1, 1, t - 2, L - 2, '#fff');
  if (o.on === false) return;
  const box = t; // an arrow box: the frame, the arrow, the divider (16 rows for the 16-pixel bar, 12 for the narrow one)
  R(1, box - 1, t - 2, 1, '#000'); R(1, L - box, t - 2, 1, '#000');
  const A0 = ARROW[t] || ARROW[16];
  const arrow = (end, inv) => (inv ? A0.fill : A0.out).forEach((segs, i) => { for (const [a0, a1] of segs) R(a0, end ? L - 1 - i : i, a1 - a0 + 1, 1, '#000'); });
  arrow(0, o.press === 'lo'); arrow(1, o.press === 'hi');
  if (!(o.max > 0)) return;
  // the light grey, aligned to the window's pixels
  for (let p0 = box; p0 < L - box; p0++) for (let a0 = 1; a0 < t - 1; a0++) {
    const gx = vertical ? ox + a0 : ox + p0, gy = vertical ? oy + p0 : oy + a0;
    if ((gy & 1) ? (gx & 3) === 2 : (gx & 3) === 0) R(a0, p0, 1, 1, '#000');
  }
  const T = L - 3 * box + 2; // the thumb's travel: from the first divider to the last, less its own size
  if (T >= 0) {
    const tp = box - 1 + Math.round(T * Math.max(0, Math.min(1, o.value / o.max)));
    R(0, tp, t, t, '#000'); R(1, tp + 1, t - 2, t - 2, '#fff');
    if (o.ghost != null) { // the outline that is dragged
      for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) if ((i === 0 || j === 0 || i === t - 1 || j === t - 1) && (i + j) % 2 === 0) R(i, o.ghost + j, 1, 1, '#000');
    }
  }
}
// System 7.5's colour scroll bar (the colour 3.0.1 and 4.0.5 on the System 7.5 screen, html.mac75), copied from Jake's 4.0.5 shot 008 (the map's
// bars): 16 across with its black frame both sides; an arrow box 14 long (a white first row and column, #dddddd, the arrow #9999cc edged
// #333366, a #777777 last row and column), black dividers, the track #dddddd with #777777 dots aligned to the screen as the desktop's
// pattern, the thumb 16 long (#555555 edge, #ccccff and #aaaaaa, a grip of #9999cc then #666699 / #ccccff lines, #333366 far edges).
const AR75 = ['', '', '      E', '     EFE', '    EFFFE', '   EFFFFFE', '  EFFFFFFFE', ' EEEEFFFEEEE', '    EFFFE', '    EFFFE', '    EFFFE', '    EEEEE'];
const C75 = { E: '#333366', F: '#9999cc' };
const AR75I16 = ['', '', '      EE', '     E  E', '    E    E', '   E      E', '  E        E', ' EEEE    EEEE', '    E    E', '    E    E', '    E    E', '    EEEEEE'];
function drawBar75(x, ox, oy, vertical, L, o, ax, ay) {
  const R = (a0, p0, w, h, col) => { x.fillStyle = col; if (vertical) x.fillRect(ox + a0, oy + p0, w, h); else x.fillRect(ox + p0, oy + a0, h, w); };
  const idle = !(o.max > 0); // (nothing to scroll: pale grey, the arrows outlined in grey, no thumb: shot 016's list)
  R(0, 0, 16, L, '#000'); R(1, 1, 14, L - 2, idle ? '#eeeeee' : '#dddddd');
  if (o.on === false) return;
  if (idle) {
    // (its arrows a pixel wider than the active ones, the tip two pixels, and the dividers grey too, as the small bar's: Jake's capture 071, 3.0.1's
    // skills list, 21 Dec 2026)
    const obox = (p0, down) => AR75I16.forEach((row, i) => { for (let j = 0; j < row.length; j++) if (row[j] === 'E') R(1 + j, down ? p0 + 13 - i : p0 + i, 1, 1, '#777777'); });
    obox(1, false); R(1, 15, 14, 1, '#777777'); R(1, L - 16, 14, 1, '#777777'); obox(L - 15, true); return;
  }
  const box = (p0, down, press) => {
    R(1, p0, 14, 14, press ? '#999999' : '#dddddd'); R(1, p0, 13, 1, '#fff'); R(1, p0, 1, 13, '#fff'); R(1, p0 + 13, 14, 1, '#777777'); R(14, p0, 1, 14, '#777777');
    AR75.forEach((row, i) => { for (let j = 0; j < row.length; j++) if (row[j] !== ' ') R(1 + j, down ? p0 + 13 - i : p0 + i, 1, 1, C75[row[j]]); });
  };
  box(1, false, o.press === 'lo'); R(1, 15, 14, 1, '#000'); R(1, L - 16, 14, 1, '#000'); box(L - 15, true, o.press === 'hi');
  if (!(o.max > 0)) return;
  for (let p0 = 16; p0 < L - 16; p0++) for (let a0 = 1; a0 < 15; a0++) {
    const gx = (vertical ? a0 : p0) + (ax || 0), gy = (vertical ? p0 : a0) + (ay || 0);
    if ((gy & 1) ? (gx & 3) === 0 : (gx & 3) === 2) R(a0, p0, 1, 1, '#777777');
  }
  const T = L - 48; // (the thumb, 16 long, between the dividers)
  if (T < 0) return;
  const thumb = (tp, ghost) => {
    if (ghost) { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i === 0 || j === 0 || i === 15 || j === 15) && (i + j) % 2 === 0) R(i, tp + j, 1, 1, '#000'); return; }
    R(1, tp, 14, 16, '#aaaaaa'); R(1, tp, 14, 1, '#555555'); R(1, tp + 1, 13, 1, '#ccccff'); R(1, tp + 1, 1, 14, '#ccccff'); R(14, tp + 1, 1, 15, '#333366'); R(1, tp + 15, 14, 1, '#333366');
    R(5, tp + 3, 6, 1, '#9999cc'); for (let k = 4; k <= 12; k++) R(5, tp + k, 6, 1, k % 2 ? '#666699' : '#ccccff');
  };
  thumb(16 + Math.round(T * Math.max(0, Math.min(1, o.value / o.max))), false);
  if (o.ghost != null) thumb(o.ghost, true);
}
// the map window's grow box (System 7.5, colour: shot 008, 14 x 14 inside the bars' frames)
const GROW75 = ['GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG', 'GGEEEEEEGGGGGG', 'GGEHHHHHEEEEGG', 'GGEHIIIEHHHHGG', 'GGEHIIIEJJJEGG', 'GGEHIIIEJJJEGG', 'GGEHEEEEJJJEGG', 'GGGEHJJJJJJEGG', 'GGGEHJJJJJJEGG', 'GGGEHJJJJJJEGG', 'GGGEHEEEEEEEGG', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG'];
function drawGrow75(x) { const P = { G: '#eeeeee', E: '#333366', H: '#ccccff', I: '#bbbbbb', J: '#aaaaaa' }; x.fillStyle = '#000'; x.fillRect(0, 0, 16, 16); GROW75.forEach((r, i) => { for (let j = 0; j < 14; j++) { x.fillStyle = P[r[j]]; x.fillRect(1 + j, 1 + i, 1, 1); } }); }
const BAR75 = () => COLOUR3 && document.documentElement.classList.contains('mac75');
function paintBar(b, vertical, L, o) {
  const k = Math.max(1, Math.round(window.devicePixelRatio || 1)), cw = vertical ? BAR12 : L, ch = vertical ? L : BAR12, c = b.c;
  if (c.width !== cw * k || c.height !== ch * k) { c.width = cw * k; c.height = ch * k; }
  c.style.width = cw + 'px'; c.style.height = ch + 'px';
  const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.imageSmoothingEnabled = false;
  if (BAR75() && BAR12 === 16) drawBar75(x, 0, 0, vertical, L, o); else drawBar(x, 0, 0, vertical, L, BAR12, o);
}
function ensureBars() {
  if (MB.wrap && MB.wrap.isConnected) return true;
  const a = A(), host = document.getElementById('mapwrap'); if (!a || !host) return false;
  const mk = (vertical) => {
    const c = a.el('canvas', { class: 'cv12' }), bar = a.el('div', { class: 'mapbar12 ' + (vertical ? 'v' : 'h'), role: 'scrollbar', tabindex: 0, 'aria-orientation': vertical ? 'vertical' : 'horizontal', 'aria-controls': 'map', 'aria-label': tr12(vertical ? 'Map vertical scroll bar' : 'Map horizontal scroll bar') }, c);
    return { vertical, c, el: bar, L: 0 };
  };
  MB.v = mk(true); MB.h = mk(false);
  MB.corner = a.el('div', { class: 'mapcorner12', 'aria-hidden': 'true' });
  host.append(MB.v.el, MB.h.el, MB.corner); MB.wrap = host;
  for (const b of [MB.v, MB.h]) wireBar(b);
  return true;
}
const barVals = (b) => (b.vertical ? { value: MB.V, max: MB.maxV, page: MB.pgV } : { value: MB.H, max: MB.maxH, page: MB.pgH });
const barActive = (b) => barVals(b).max > 0 && !document.querySelector('.scrim');
function setCells(H, V) { const a = A(), v = mapView(); if (!v) return; const [h2, v2] = clampCell(H, V); putCell(v, h2, v2); a.draw(); }
function scrollBy12(b, d) { // ScrollMapWindow @c5746: the value moves, and the map only when it changed
  const cur = Math.round(b.vertical ? MB.V : MB.H), nv = Math.max(0, Math.min(barVals(b).max, cur + d));
  if (nv === cur) return false;
  if (b.vertical) setCells(MB.H, nv); else setCells(nv, MB.V);
  return true;
}
// where along the bar a pointer is, in the program's pixels, and the part it is on (FindControl)
function barPos(b, e) { const r = b.c.getBoundingClientRect(), L = b.L; return ((b.vertical ? e.clientY - r.top : e.clientX - r.left) / (b.vertical ? r.height : r.width)) * L; }
function barPart(b, p) {
  const { value, max } = barVals(b), L = b.L;
  if (p < 16) return 'lo'; if (p >= L - 16) return 'hi';
  const T = L - 46, t = 15 + Math.round(T * value / max);
  if (T >= 0 && p >= t && p < t + 16) return 'thumb';
  return p < t ? 'pagelo' : 'pagehi';
}
function wireBar(b) {
  const el = b.el;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); el.focus({ preventScroll: true });
    if (!barActive(b)) return; // (an inactive bar answers no click: FindControl finds no part)
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    const p = barPos(b, e), part = barPart(b, p), { value, max } = barVals(b);
    if (part === 'thumb') { MB.drag = { b, p0: p, t0: 15 + Math.round((b.L - 46) * value / max), id: e.pointerId }; MB.ghost = { b, t: MB.drag.t0 }; updateBars(); return; }
    const st = { b, part, id: e.pointerId, p, timer: 0 };
    MB.press = st;
    const tick = () => { // CONTROLPROC @118cc: the first call at once, then every 6 ticks (100 ms), while the pointer is still in the part
      if (MB.press !== st) return;
      if (barPart(b, st.p) === part) {
        const g = barVals(b), d = part === 'lo' ? -1 : part === 'hi' ? 1 : part === 'pagelo' ? -g.page : g.page; // InitDelta @c56d4
        scrollBy12(b, d);
      }
      updateBars(); st.timer = setTimeout(tick, 100);
    };
    tick();
  });
  el.addEventListener('pointermove', (e) => {
    if (MB.press && MB.press.b === b && MB.press.id === e.pointerId) { MB.press.p = barPos(b, e); updateBars(); }
    else if (MB.drag && MB.drag.b === b && MB.drag.id === e.pointerId) {
      const g = MB.drag, T = b.L - 46; g.t = Math.max(15, Math.min(15 + T, g.t0 + barPos(b, e) - g.p0)); MB.ghost = { b, t: g.t }; updateBars();
    }
  });
  const up = (e) => {
    if (MB.press && MB.press.b === b && MB.press.id === e.pointerId) { clearTimeout(MB.press.timer); MB.press = null; updateBars(); }
    else if (MB.drag && MB.drag.b === b && MB.drag.id === e.pointerId) { // ThumbMapWindow @c5804: the map moves when the thumb is let go, if the value changed
      const g = MB.drag, T = b.L - 46, { max } = barVals(b); MB.drag = null; MB.ghost = null;
      const nv = e.type === 'pointercancel' ? null : Math.round(Math.max(0, Math.min(1, T > 0 ? (g.t - 15) / T : 0)) * max);
      if (nv != null && nv !== Math.round(b.vertical ? MB.V : MB.H)) { if (b.vertical) setCells(MB.H, nv); else setCells(nv, MB.V); } else updateBars();
    }
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // from the keyboard (the remake's): arrows scroll a cell, Page Up and Page Down a page
  el.addEventListener('keydown', (e) => {
    const k = e.key, g = barVals(b); if (!barActive(b)) return;
    const d = { ArrowUp: b.vertical && -1, ArrowLeft: !b.vertical && -1, ArrowDown: b.vertical && 1, ArrowRight: !b.vertical && 1, PageUp: -g.page, PageDown: g.page }[k];
    if (d) { e.preventDefault(); scrollBy12(b, d); }
  });
}
function updateBars() {
  const a = A(); if (!a || !ensureBars()) return;
  const on = barsOn(), g = G();
  document.documentElement.classList.toggle('bars12', on);
  if (on !== MB.shown) { MB.shown = on; if (g) a.UI.fitted = false; a.resize(); return; }
  for (const b of [MB.v, MB.h]) b.el.style.display = MB.corner.style.display = on && g ? '' : 'none';
  if (!on || !g) return;
  const [w, h] = mapSize();
  MB.v.L = Math.max(34, Math.round(h)); MB.h.L = Math.max(34, Math.round(w));
  for (const b of [MB.v, MB.h]) {
    const vals = barVals(b), act = barActive(b), press = MB.press && MB.press.b === b && barPart(b, MB.press.p) === MB.press.part && /^(lo|hi)$/.test(MB.press.part) ? MB.press.part : null;
    const ghost = MB.ghost && MB.ghost.b === b ? MB.ghost.t : null;
    const key = [b.L, vals.value, vals.max, act, press, ghost, window.devicePixelRatio].join();
    b.el.setAttribute('aria-valuemin', '0'); b.el.setAttribute('aria-valuemax', String(vals.max)); b.el.setAttribute('aria-valuenow', String(Math.round(vals.value)));
    b.el.setAttribute('aria-disabled', act ? 'false' : 'true');
    if (b.key !== key) { b.key = key; paintBar(b, b.vertical, b.L, { on: !document.querySelector('.scrim'), value: vals.value, max: vals.max, press, ghost }); }
  }
  MB.v.el.style.height = MB.v.L + 'px'; MB.h.el.style.width = MB.h.L + 'px';
  MB.v.el.dataset.value = String(MB.V); MB.h.el.dataset.value = String(MB.H);
}
// a dialog opening or closing activates or deactivates the map window (DeactivateMapWindow @c30a4 / ActivateMapWindow @c3012)
new MutationObserver(() => { if (MB.wrap) updateBars(); }).observe(document.body, { childList: true });

// ---------- Mac 3.0.1's map (DrawGalaxyMap @152d54, DrawOneColorStarSubProc @1531a4, DrawOneBWStarSubProc @1539b0) ----------
// The map scrolls and zooms as 2.0.1's (ZoomIn, ZoomOut and ThumbMapWindow are the same code; ScrollMapWindow, CenterOnStar and InitDelta differ only
// in what they keep: the same formulas), so 3.0.1 takes this file's zooms (6, 9, 12, 17 pixels a cell), cells and scroll bars. Its own drawing:
//   the map painted black; then, under the stars, each star's blinking points (SetBlinkLocs @f21a0: one at a random cell 1..size - 2 that holds no
//     star, a second for a sparse galaxy; each at its cell plus (the other coordinate mod the cell), white or black at random; the idle loop,
//     DoGratuitousGraphics' second part, flips each at 1 in 100 every 10 ticks);
//   on a Spiral or Cluster map in 2000 (galaxy +0x10: laid out in 2010) PICT 6000 tiled every 128 pixels (50% grey in black and white), a disc 8
//     cells across at the middle, its edge blended in grey steps, "Map will be created in 2010." (1005.27) white, centred 15 above the foot (on a
//     black strip in black and white), and only your home, at the middle;
//   each star by its cell (h, v) and the zoom u: at 17 its 32 x 32 icon at (h - 7, v - 7), at 9 and 12 its 16 x 16 one at (h - 1, v - 1), at 6 a
//     dot (PaintOval of the cell, white; a 50% pattern of white and the star's colour, not read: plain white here); the icon is the star's own
//     (SetPlanetTypesForStar: js/skins/mac3/pictures.js starLook). Before it, the selected star's halo (colour PICT 500, 501 small: the extractor's
//     p502, p503), an ally's (504, 505), both (508, 509), at (h - 19, v - 16) 56 x 51, or 26 x 26 round the small icon; in black and white the
//     selected star's PICT 502 / 503 and for an ally a white oval cap (EraseOval: the icon's width less 2 each side, from u / 3 above its top to
//     u / 6 below it). A colony being abandoned gets the 50% grey ORed over its icon's square grown by u / 2. At 6 the selected dot gets a white
//     frame 2 out. Then, from zoom 9: ICN 3114 (a small ship) at the icon's top right (right - 9, top - 8; at 17 right - 5, top - 10) when one of
//     your fleets other than satellites is there (the star's +0x2a, bit 0x4000: CalcFleetsAtAllStars); the same at its top left when another
//     player has ships there and the star is yours or you have ships there; a white ring (FrameOval of the icon's square) round it when you have
//     satellites there (+0x2a's count); the name in white, centred under the icon, base line 8 below it (condensed at 9).
const BLINK = { key: null, pts: [], timer: null };
function blinkPoints(g) {
  const key = g.id + ':' + g.stars.length;
  if (BLINK.key === key) return BLINK.pts;
  const [cw] = cellsOf(g), taken = new Set(g.stars.map(s0 => Math.round(s0.x * 2) + ',' + Math.round(s0.y * 2))), sparse = g.opts && g.opts.density === 'sparse';
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = () => { for (let n = 0; n < 200; n++) { const h = rnd(1, cw - 2), v = rnd(1, cw - 2); if (!taken.has(h + ',' + v)) return [h, v]; } return [1, 1]; };
  BLINK.pts = g.stars.map(() => [pick(), sparse ? pick() : null].filter(Boolean).map(([h, v]) => ({ h, v, on: rnd(0, 1) === 1 })));
  BLINK.key = key;
  return BLINK.pts;
}
// (3.0.1's alone: 4.0.5 has no such map (no "Map will be created in 2010." in its strings, its PICT 6000 is the Terraform Planet Dialog's picture))
const in2000 = (g) => window.HOMAC_VERSION === '3.0.1' && g.year === 2000 && g.opts && (g.opts.shape === 'spiral' || g.opts.shape === 'cluster');
function mapUnder301(cx, i) {
  const g = i.G, col = COL301(), u = i.view.s / 2;
  if (in2000(g)) {
    const tile = i.IMG['dos:p6000'];
    if (col && tile && tile.width) { for (let y = 0; y < i.mapH; y += 128) for (let x = 0; x < i.mapW; x += 128) cx.drawImage(tile, x, y, 128, 128); }
    else { cx.fillStyle = orPat(cx, GRAY, '#000'); cx.fillRect(0, 0, i.mapW, i.mapH); }
    const mx = Math.trunc(i.mapW / 2), my = Math.trunc(i.mapH / 2), R = 4 * u;
    if (col) { const steps = Math.trunc(2 * R / 4); for (let k = 0; k < steps; k++) { cx.strokeStyle = 'rgba(0,0,0,' + (k / steps) + ')'; cx.beginPath(); cx.ellipse(mx, my, R - k - 0.5, R - k - 0.5, 0, 0, Math.PI * 2); cx.stroke(); } }
    cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(mx, my, R - (col ? Math.trunc(2 * R / 4) : 0), R - (col ? Math.trunc(2 * R / 4) : 0), 0, 0, Math.PI * 2); cx.fill();
    const t0 = STR301(1005)[26] || 'Map will be created in 2010.', t = window.HOUI ? window.HOUI.tr(t0) : t0;
    cx.font = G9; cx.textAlign = 'left'; const w = cx.measureText(t).width, tx = Math.trunc((i.mapW - w) / 2);
    if (!col) { cx.fillStyle = '#000'; cx.fillRect(tx - 2, i.mapH - 24, w, 12); }
    cx.fillStyle = '#fff'; cx.fillText(t, tx, i.mapH - 15);
    return;
  }
  blinkPoints(g).forEach((pts) => pts.forEach((pt) => {
    const x = i.sx(0) + u * pt.h - u / 2 + (pt.v % Math.max(1, Math.round(u))), y = i.sy(0) + u * pt.v - u / 2 + (pt.h % Math.max(1, Math.round(u)));
    if (x < 0 || y < 0 || x > i.mapW || y > i.mapH) return;
    cx.fillStyle = pt.on ? '#fff' : '#000'; cx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }));
  if (!BLINK.timer) BLINK.timer = setInterval(() => { // (the idle loop's flips; the map drawn again when one flipped)
    const g2 = G(); if (!g2 || !window.HOMAC301) return;
    let n = 0; blinkPoints(g2).forEach(pts => pts.forEach(pt => { if (Math.random() < 0.01) { pt.on = !pt.on; n++; } }));
    if (n && !document.querySelector('.scrim')) A().draw();
  }, 1000 / 6);
}
// SetPlanetTypesForStar @a4fbc (4.0.5's the same) writes each star's colour index into the player's record (+10): 0 yours making money; 2 yours
// losing it, its gravity at most 2.56 times your home's either way, else 4; 6 explored, nobody's; 7 another player's, or a battle seen there; 8
// unexplored (a fleet of yours on its way too). SetupMiscStructures @180960 (4.0.5's @1a0cba) sets the table they index, 16-bit RGB; 4.0.5's 5 is
// black where 3.0.1's is 0x500 grey (no star uses 5)
const DOTRGB301 = [[0x1f21, 0xb793, 0x1431], [0xdd6b, 0x08c2, 0x06a2], [0x7ffe, 0, 0], [0x7fff, 0x8000, 0x7fff], [0, 0, 0xd400], [0x500, 0x500, 0x500], [0x46e3, 0, 0xa53e], [0xffff, 0xffff, 0xffff], [0, 0x64af, 0x11b0], [0, 0, 0]];
function dotIdx301(g, ME, s) {
  const p = g.players[ME], k = H().know(g, p, s.id);
  if (s.owner === ME) {
    if (H().planetIncome(g, p, s) >= 0) return 0;
    const r = Math.max(s.g, p.homeG) / Math.max(0.01, Math.min(s.g, p.homeG));
    return r <= 2.56 ? 2 : 4;
  }
  if (!k.explored) return k.battleOnly ? 7 : 8;
  return k.owner >= 0 && k.owner !== ME ? 7 : 6;
}
function drawStar301(cx, i) {
  const a = A(), g = i.G, s = i.s, col = COL301(), ME = i.ME, IMG = i.IMG;
  if (in2000(g)) { if (s.owner !== ME || s.id !== g.players[ME].homeStar) return 'all'; i = Object.assign({}, i, { x: a.map().w / 2, y: a.map().h / 2 }); }
  const u = i.view.s / 2, z = u > 17 ? u / 17 : 1; // (a modern convenience's closer zooms: the largest's layout, bigger)
  const h = i.x - u / 2, v = i.y - u / 2; // the star's cell
  let r; // the icon's square
  if (u >= 17) r = [h - 7 * z, v - 7 * z, h + 25 * z, v + 25 * z]; else if (u < 7) r = [h, v, h + u, v + u]; else r = [h - 1, v - 1, h + 15, v + 15];
  const big = u >= 17, small = u > 6 && u < 17;
  // a star gone supernova (galaxy +0x5c, 4.0.5's +0x72: 10-110 while it turns red, then the year less 10 from the update after it blows) is not
  // drawn once that is 111 or more: in colour a black oval on its square (DrawOneColorStarSubProc @1531a4, @112206), in black and white nothing
  // (DrawOneBWStarSubProc @1539b0); no icon, no name. (rules-301/405 keep 110-200 while red, then the new year: gone from the turn after it blows)
  if (s.nova >= 210 && s.nova < g.year) { if (col) { cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[2] - r[0]) / 2, (r[3] - r[1]) / 2, 0, 0, Math.PI * 2); cx.fill(); } return 'all'; }
  const ally = s.owner >= 0 && s.owner !== ME && H().isAllied(g, ME, s.owner) && H().know(g, g.players[ME], s.id).explored;
  // the halos
  if (big || small) {
    const id = col ? (i.sel && ally ? 508 : i.sel ? 502 : ally ? 504 : 0) : (i.sel ? 502 : 0);
    const pic = id && IMG['dos:p' + (small ? (id === 502 ? 503 : id + 1) : id)];
    if (pic && pic.width) { if (big) cx.drawImage(pic, r[0] - 12 * z, r[1] - 9 * z, 56 * z, 51 * z); else cx.drawImage(pic, r[0] - 5, r[1] - 5, 26, 26); }
    if (!col && ally) { cx.fillStyle = '#fff'; cx.beginPath(); const l = r[0] + 2, rr = r[2] - 2, t = r[1] - Math.trunc(u / 3), b = r[1] + Math.trunc(u / 6); cx.ellipse((l + rr) / 2, (t + b) / 2, (rr - l) / 2, (b - t) / 2, 0, 0, Math.PI * 2); cx.fill(); }
  }
  // the star
  // (at zoom 6 in colour the dot is PaintOval in qd.gray, white over the star's colour from the table above: DrawOneColorStarSubProc's RGBForeColor
  // white, RGBBackColor DOTRGB301[+10]; the 8-bit screen's nearest colour, css8. In black and white, white)
  if (u < 7 && col && u === 6) { const c8 = css8(DOTRGB301[dotIdx301(g, ME, s)]), p = document.createElement('canvas'); p.width = p.height = 2; const q = p.getContext('2d'); q.fillStyle = c8; q.fillRect(0, 0, 2, 2); q.fillStyle = '#fff'; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); cx.fillStyle = cx.createPattern(p, 'repeat'); cx.beginPath(); cx.ellipse((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, u / 2, u / 2, 0, 0, Math.PI * 2); cx.fill(); }
  else if (u < 7) { cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, u / 2, u / 2, 0, 0, Math.PI * 2); cx.fill(); }
  else { const base = i.look && i.look.base, im = base && (small ? IMG[base.replace(/:i(\d+)$/, ':s$1')] : IMG[base]); if (im && im.width) cx.drawImage(im, r[0], r[1], r[2] - r[0], r[3] - r[1]); }
  if (s.owner === ME && s.abandon301) { cx.fillStyle = orPat(cx, GRAY, '#000'); cx.fillRect(r[0] - u / 2, r[1] - u / 2, r[2] - r[0] + u, r[3] - r[1] + u); }
  if (u < 7 && i.sel) { cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.strokeRect(r[0] - 2 + 0.5, r[1] - 2 + 0.5, r[2] - r[0] + 3, r[3] - r[1] + 3); }
  if (u > 6) {
    const here = g.fleets.filter(f => f.star === s.id && f.to == null), mine = here.filter(f => f.owner === ME);
    const sats = mine.filter(f => f.sat).length, others = here.some(f => f.owner !== ME && !f.newThisTurn); // (not one made this year: rs.seesFleet, js/rules-405.js)
    const ship = IMG['dos:s3114'], dy = u < 13 ? 8 : 10, dr = u < 13 ? 9 : 5;
    // (black and white: no picture but a 5 x 5 square painted in qd.gray, at the same two corners: DrawOneBWStarSubProc @1539b0, 4.0.5 @112b46, and the running 3.0.1, 23 Dec 2026)
    const spot = (x0, y0) => { cx.fillStyle = orPat(cx, GRAY, '#fff'); cx.fillRect(Math.round(x0), Math.round(y0), 5, 5); };
    if (!col) { if (mine.some(f => !f.sat)) spot(r[2] - (u < 13 ? 3 : 0), r[1] - (u < 13 ? 2 : 5)); if (others && (s.owner === ME || mine.length)) spot(r[0] - (u < 13 ? 2 : 5), r[1] - (u < 13 ? 2 : 5)); }
    if (col && ship && ship.width && mine.some(f => !f.sat)) cx.drawImage(ship, r[2] - dr * z, r[1] - dy * z, 16, 16);
    if (col && ship && ship.width && others && (s.owner === ME || mine.length)) cx.drawImage(ship, r[0] + dr * z - 16, r[1] - dy * z, 16, 16);
    if (sats) { cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[2] - r[0] - 1) / 2, (r[3] - r[1] - 1) / 2, 0, 0, Math.PI * 2); cx.stroke(); }
    cx.font = G9; cx.textAlign = 'left'; cx.letterSpacing = u === 9 ? '-1px' : '0px';
    const w = cx.measureText(s.name).width; cx.fillStyle = '#fff';
    cx.fillText(s.name, Math.trunc((r[0] + r[2]) / 2) - Math.trunc(w / 2), r[3] + 8 * z); cx.letterSpacing = '0px';
  }
  return 'all';
}
// DrawFleetPaths @15466e (when the Preferences' "Show Fleets Paths" is on, 'Stup' 1000 +0x5c, on by default; prefs301 / prefs405 keep it): for each of your fleets with a destination (+0xe) not marked for scrapping, a line 2 x 2 in the 50% grey pattern from where it
// is (its star, or between the two stars by the turns left, +0x12, of the trip's turns, the distance (+0x10) over the speed rounded up) to the
// destination star's middle: greenColor for colony ships, cyanColor for the others (0000 8000 11B0 and 0241 AB54 EAFF; black on a 1-bit screen,
// where they don't show on the black map).
// ---------- FollowPathDrag (3.0.1 @15118e, 4.0.5 @110dca) ----------
// ClickInGalaxyMap @1501e0 (4.0.5 @110310): a press on a star (PickStar) selects it and calls FollowPathDrag with it, which moves the star's
// selected fleet (the star's +0x2c) while the button is down; with none of yours there, or a satellite, the line is drawn all the same (no fleet:
// DeterminePath finds no way, a grey line with its distance) and letting go does nothing. 4.0.5 also has a ⌘-click on a star: FollowPathDrag
// with the selected star and flag 0, so the selected star's fleet is sent to the star clicked. While the button is down: PickStar under the
// pointer each time round; a new star gets DeterminePath and the line (MapLine); over empty space the line stays on the last star. Near the
// pane's edges (within a cell, the setup's zoom +0x26) the map scrolls while its bar can move: 2 cells at zoom 17, else 3 (4.0.5: 4, else 6).
// Let go: over empty space nothing; on the fleet's own star a press shorter than 16 ticks does nothing (not after a ⌘-click in 4.0.5), a
// longer one clears the orders, sound 4000 (orders or none); at another star with no way there ALRT 3330 the first time (not for a
// satellite), no sound; else a fleet marked for scrapping gets StandardAlert 22 (4.0.5: 18), no orders, sound 4000, and any other its path
// (GiveFleetPath), sound 4001, and then an empty colony ship sent to a star not yours StandardAlert 15 (4.0.5: 11, and only for a one-leg
// path), unless it leaves a colony of yours being abandoned (slot +0xf, 4.0.5 +0x11). (4.0.5's turn-ended branch, GiveTurnEndedWarning, is
// for a network game whose turn has been ended; the remake has none.)
const DRAG301 = () => own() && !!G() && ['301', 'mac405'].includes(H().rules(G()).id);
const DRAG12 = () => !V3 && !V4 && own() && !!G(); // (1.2's and 2.0.1's: the older code, the same but for the edges' step. Mac 1.0's look too since 26 Dec 2026: its program isn't here to read, and 1.2's is the nearest; Crossover 57)
// let go over empty space: nothing changes; on the fleet's own star, pressed 16 ticks or more: its orders cleared, sound 4000 (orders or none); anything else is the page's (classic ui.js onUp)
function drop12(f, tgt, o) {
  const a = A(); if (tgt == null) return true; if (tgt !== f.star) return false;
  if (o.ms < 16000 / 60 || (a.turnLock && a.turnLock('route'))) return true;
  H().cancelMove(G(), f); a.Sound.play(4000); return true;
}
// PickStar @15039c (4.0.5 @1104ba): the first star, in the galaxy's order, whose cell is within one of the pointer's (a 3 x 3 cell square),
// skipping a star gone supernova (+0x5c, 4.0.5 +0x72, 111 or more: not drawn either, drawStar301)
function pick301(px, py) {
  const g = G(), v = mapView(); if (!g || !v) return null;
  const z = v.s / 2, h = Math.floor((px - v.ox + z / 2) / z), w = Math.floor((py - v.oy + z / 2) / z);
  for (const s of g.stars) if (Math.abs(Math.round(s.x * 2) - h) <= 1 && Math.abs(Math.round(s.y * 2) - w) <= 1 && !(s.nova >= 210 && s.nova < g.year)) return s.id;
  return null;
}
function fleetAt301(sid) { // the star's selected fleet: the fleet pane's
  const a = A(), here = a.fleetOrder(G().fleets.filter(x => x.owner === a.ME && x.star === sid && x.to == null));
  return here.find(x => x.id === a.UI.selFleet) || here[0] || null;
}
function starDrag301(sid) {
  const f = fleetAt301(sid); setTimeout(dragOn301);
  return f && !f.sat ? { fleet: f.id, sel: f.id } : { fleet: null, sel: f ? f.id : null };
}
function cmdDrag405(e, sid) {
  if (!V4 || !e.metaKey || sid == null) return null;
  const a = A(), from = a.UI.sel; if (from == null) return null;
  const f = fleetAt301(from); if (!f || f.sat) return null; setTimeout(dragOn301); return { fleet: f.id };
}
// the edges: each time round the loop (the program's loop runs as fast as the machine; the remake's runs once a tick, 60 a second: inferred)
let EDGE301 = null;
function edge301() {
  const a = A(), d = a && a.UI.drag, v = mapView();
  if (!d || !(d.fleet != null || d.from != null) || !(DRAG301() || DRAG12()) || !v) { clearInterval(EDGE301); EDGE301 = null; return; }
  const [w, h] = mapSize(), z = v.s / 2, step = DRAG12() ? 1 : (V4 ? 2 : 1) * (z === 17 ? 2 : 3);
  const dh = d.x < z ? -step : d.x > w - z ? step : 0, dv = d.y < z ? -step : d.y > h - z ? step : 0;
  let moved = false;
  if (dh && MB.h) moved = scrollBy12(MB.h, dh) || moved;
  if (dv && MB.v) moved = scrollBy12(MB.v, dv) || moved;
  if (moved) { const k = DRAG12() && a.starAt ? a.starAt(d.x, d.y) : pick301(d.x, d.y); if (k != null) d.last = k; a.UI.hover = k; a.draw(); }
}
function dragOn301() { if (!EDGE301 && (DRAG301() || DRAG12())) EDGE301 = setInterval(edge301, 1000 / 60); }
function drop301(f, tgt, o) {
  const a = A(), g = G(), RS = H().rules(g), ME = a.ME;
  if (tgt == null) return true;
  if (tgt === f.star && o.ms < 16000 / 60 && !o.cmd) return true;
  if (a.turnLock && a.turnLock('route')) return true; // (FollowPathDrag's GiveTurnEndedWarning)
  if (tgt === f.star) { if (o.ms < 16000 / 60 && !o.cmd) return true; H().cancelMove(g, f); a.Sound.play(4000); return true; }
  const way = H().canReach(g, f, tgt) ? [tgt] : RS.route ? RS.route(g, Object.assign({}, f), tgt) : null;
  if (!way || !way.length) { if (!FUEL301 && !f.sat) { FUEL301 = true; alert301(3330); } return true; }
  if (f.scrap301 && !RS.scrapMarkedMoves) { std301((V4 ? STR405(6180)[17] : STR301(4001)[21]) || 'Sorry, but you have that fleet marked for the scrap heap. It’s not going anywhere!'); H().cancelMove(g, f); a.Sound.play(4000); return true; }
  const from = g.stars[f.star];
  H().orderMove(g, f, tgt); a.Sound.play(4001);
  if (H().fleetDesigns(g, f).some(d => d.type === 'colony') && !(f.colonists > 0) && g.stars[tgt].owner !== ME && (!V4 || way.length === 1) && !(from.owner === ME && from.abandon301))
    std301((V4 ? STR405(6180)[10] : STR301(4001)[14]) || 'There are no colonists aboard that colony ship. To refill it, you must either wait one turn or abandon the colony.');
  return true;
}
function fleetPaths301(cx, i) {
  if (A().Prefs && A().Prefs.fleetPaths === false) return; // (the Preferences' Show Fleets Paths: DrawGalaxyMap and DrawOneStar ask 'Stup' +0x5c, 4.0.5 +0x6c)
  const g = i.G, col = COL301(), u = i.view.s / 2;
  cx.save(); cx.lineWidth = 2; cx.lineCap = 'butt';
  for (const f of g.fleets) {
    if (f.owner !== i.ME || f.scrap301) continue;
    const dest = f.to != null ? f.to : f.dest; if (dest == null) continue;
    const b = g.stars[dest]; let x1, y1;
    if (f.to != null) { const a0 = g.stars[f.from], t = Math.min(1, (f.prog || 0) / (f.dist || 1)); x1 = i.sx(a0.x + (b.x - a0.x) * t); y1 = i.sy(a0.y + (b.y - a0.y) * t); }
    else { x1 = i.sx(g.stars[f.star].x); y1 = i.sy(g.stars[f.star].y); }
    const colony = H().fleetDesigns(g, f).some(d => d.type === 'colony');
    // (4.0.5 draws the pattern in copy mode: its 0 bits the back colour, white, the 1 bits the colour through the 8-bit screen's table: cyanColor
    // shows as (0, 153, 255) beside white, Jake's shot 011, pixel by pixel)
    if (V4 && col) { const t = document.createElement('canvas'); t.width = t.height = 8; const c = t.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8);
      c.fillStyle = css8(colony ? [0x0000, 0x8000, 0x11B0] : [0x0241, 0xAB54, 0xEAFF]); GRAY.forEach((r, v) => { for (let h = 0; h < 8; h++) if (r & (0x80 >> h)) c.fillRect(h, v, 1, 1); });
      cx.strokeStyle = cx.createPattern(t, 'repeat'); }
    else cx.strokeStyle = col ? orPat(cx, GRAY, colony ? '#008011' : '#02abea') : 'rgba(0,0,0,0)';
    cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(i.sx(b.x), i.sy(b.y)); cx.stroke();
  }
  cx.restore();
}
// MapLine @151ac6, drawn by FollowPathDrag while a fleet is dragged to a star: XORed (white on the black map), 2 x 2, solid when the fleet can go
// (else the light grey pattern); an arrowhead at the star (DetermineArrowTips: (8, 14) and (8, -14) turned to the line, 16 long at 30 degrees), and
// one at the fleet's star too for a round trip; the leg's distance (%d) in white on a black box beside its middle (left of it when the line runs
// down to the left or up to the right, 5 pixels off; base line 5 above the middle).
function dragLine301(cx, d) {
  if (!d.star) return true;
  // (a route through your colonies, DeterminePath: MapLine draws each leg with its distance, the arrowhead at the destination)
  if (d.legs && d.legs.length > 2) {
    let r = true;
    for (let i = 1; i < d.legs.length; i++) { const A0 = d.legs[i - 1], B0 = d.legs[i], last = i === d.legs.length - 1; r = dragLine301(cx, { star: true, ok: true, x1: A0.x, y1: A0.y, x2: B0.x, y2: B0.y, dist: B0.dist, round: false, noHead: !last }) && r; }
    return r;
  }
  cx.save(); cx.lineWidth = 2; cx.strokeStyle = d.ok ? '#fff' : orPat(cx, LTGRAY.map(r => r), '#fff');
  cx.beginPath(); cx.moveTo(d.x1, d.y1); cx.lineTo(d.x2, d.y2); cx.stroke();
  const head = (xa, ya, xb, yb) => { const ang = Math.atan2(ya - yb, xa - xb); cx.beginPath(); for (const sgn of [-1, 1]) { cx.moveTo(xb + 16 * Math.cos(ang + sgn * 0.52), yb + 16 * Math.sin(ang + sgn * 0.52)); cx.lineTo(xb, yb); } cx.stroke(); };
  if (d.ok && !d.noHead) head(d.x1, d.y1, d.x2, d.y2);
  if (d.round) head(d.x2, d.y2, d.x1, d.y1);
  if (d.dist != null) {
    const t = String(d.dist); cx.font = G9; cx.textAlign = 'left'; const w = cx.measureText(t).width;
    const mx = Math.trunc((d.x1 + d.x2) / 2), my = Math.trunc((d.y1 + d.y2) / 2), lx = (d.x2 - d.x1) * (d.y2 - d.y1) < 0 ? mx - 5 - w : mx + 5;
    cx.fillStyle = '#000'; cx.fillRect(lx - 2, my - 14, w + 3, 10); cx.fillStyle = '#fff'; cx.fillText(t, lx, my - 5);
  }
  cx.restore();
  return true;
}
// DrawAnnounceBubble @1618cc, from DrawGalaxyMap while reports are unread: the bubble's region (GrowMapWin: the map's bottom left, 3 in, 185 x 79)
// filled with PICT 5030 (colour) or 5530 (black and white: the extractor's p5530 in either skin); the report's icon (GetIconID) 32 x 32 at (18, the
// middle less 24), DrawSpecial over it; the sentence wrapped (MyTextBox) from (58, 8) to the right edge less 10; "more…" (STR# 4000.22) at (18, the
// foot less 5) while more reports follow. EndTurnButtonShowing @151f36: once they are read and the turn is not ended, PICT 5000 / 5500 at (3, 2) on
// the map. (The classic page's bubble and button, dressed: html.mac301, js/skins/mac12/panel.css.)
// (a message longer than the program's bubble holds, from another version's rules or in a language the program never had: the bubble grows by whole lines, its picture's middle row repeated,
// so that the words stay clear of "more…" and nothing is cut. 1 Jan 2027, Crossover 79)
function growBubble(card, im, line) {
  const t = card.querySelector('.mtext'), p = t && t.querySelector('p'), c = card.querySelector('.count'); if (!p || !im) return;
  const k = 79 / (card.getBoundingClientRect().height || 79), b = (e) => e.getBoundingClientRect(), foot = (c && c.textContent) || card.querySelector('.whyb') ? 64 : 75;
  const over = (b(p).bottom - b(card).top) * k - foot; if (over < 2) return;
  const more = Math.ceil(over / line) * line, H2 = 79 + more; card.style.height = H2 + 'px';
  const draw = () => { const W2 = im.naturalWidth, v = document.createElement('canvas'); if (!W2) return; v.width = W2; v.height = H2; const x = v.getContext('2d'); x.drawImage(im, 0, 0, W2, 40, 0, 0, W2, 40); x.drawImage(im, 0, 40, W2, 1, 0, 40, W2, more); x.drawImage(im, 0, 40, W2, 39, 0, 40 + more, W2, 39);
    card.style.backgroundImage = `url("${v.toDataURL()}")`; card.style.backgroundSize = `auto ${H2}px`; };
  if (im.complete) draw(); else im.addEventListener('load', draw, { once: true });
}
// (the look's own game in its own language: every word as the program placed it)
const programs301 = () => /^(301|405|mac405)$/.test(H().rules(G()).id) && (uiLang() === 'en' || (uiLang() === 'fr' && !V4));
function afterMsg301(box, info) {
  const card = box.querySelector('.card:not(.end):not(.waiting)'), a = A();
  box.classList.toggle('et301', !!box.querySelector('.clock'));
  if (!card) return;
  card.classList.add('bub301');
  const bg = a.IMG['dos:p5530']; if (bg && bg.src) card.style.backgroundImage = `url("${bg.src}")`;
  const c = card.querySelector('.count'); if (c) { c.textContent = info.idx + 1 < info.inbox.length ? (STR301(4000)[21] || 'more…') : ''; c.setAttribute('translate', 'no'); card.append(c); }
  const y = card.querySelector('.whyb'); if (y) card.append(y); // (the remake's "Why?", at the bubble's right, level with "more…")
  const m = info.inbox[info.idx], ic = card.querySelector('img.icon');
  const sp = m && ic ? special301(String(m.text || '')) : null;
  if (sp) { const w = a.el('span', { class: 'ric301' }); ic.replaceWith(w); w.append(ic); if (sp === 'cross') w.append(a.el('span', { class: 'x301' })); else { const im = a.IMG[sp]; if (im && im.src) w.append(a.el('img', { class: 'sp301', src: im.src, alt: '' })); } }
  if (!programs301()) growBubble(card, bg, 10);
}
// The reports draw their icon with no mask (LoadDrawBWIcon @12932, called with 0 by DrawAnnounceBubble and DrawMessage; 2.0.1 the same), so the planets
// and the faces keep the black their ICN# data have round them. The colour icons (icl8) have white there: nothing to see on the bubble.
function rawIcon12(im) { if (im && /\/mac(12|2)\/sprites\/i(1[05]\d\d|2[05]\d\d|3000)\.png/.test(im.src || '')) im.style.background = '#000'; return im; }
function bubble12(box) {
  box.classList.toggle('et301', !!box.querySelector('.clock'));
  const card = box.querySelector('.card:not(.end):not(.waiting)'); if (!card || !own()) return;
  card.classList.add('bub12');
  const bg = A().IMG['dos:p5530']; if (bg && bg.src) card.style.backgroundImage = `url("${bg.src}")`;
  // (another version's words for "more", or the remake's count, in this look's own word and only while more follow, as its program: 1 Jan 2027)
  const c = card.querySelector('.count'); if (c) { const u = A().UI; c.textContent = u.msgIdx + 1 < u.inbox.length ? (LOCT() ? loc('more…') : lang() === 'fr' ? 'Suite…' : 'more…') : ''; c.setAttribute('translate', 'no'); card.append(c); }
  const mp = card.querySelector('.mtext p'); // (five lines stand over that word; a longer report's letters go closer, as the program condenses a line)
  if (mp && c && c.textContent) { const z = card.getBoundingClientRect().width / 185 || 1; if (mp.getBoundingClientRect().height > 56 * z) mp.style.letterSpacing = '-1px'; }
  const y = card.querySelector('.whyb'); if (y) card.append(y); // (the remake's "Why?", at the bubble's right, level with "more…")
  rawIcon12(card.querySelector('img'));
}
function menuName12(name) {
  if (name !== 'Edit') return name;
  const sp = document.createElement('span'), set = () => { sp.textContent = window.HOUI && HOUI.t ? HOUI.t('Edit') : 'Edit'; };
  sp.setAttribute('translate', 'no'); set(); if (window.HOUI && HOUI.onChange) HOUI.onChange(set);
  return sp;
}
// the remake's own commands that 1.2 has no menu item for (Import, Export, Account saves, the manual ...) go to the Ho! menu; the game's (the Halls,
// another version's auto play ...) stay for layoutMenus, which puts them in Options when the game's ruleset has them
function menus12(M, ho) {
  ITEMS = {};
  for (const k in M) for (const x of M[k]) if (x[0] !== '-' && typeof x[0] === 'string') ITEMS[x[0]] = x;
  const own = new Set(['New game…', 'Quit to title', 'Build ships at selected colony…', 'Review battle…', 'List all fleets…', 'Scrap ship types…', 'Next fleet',
    'List explored stars…', 'Fix spending', 'Report window…', 'Zoom in', 'Zoom out', ...(V2 || V3 ? ['Compare players…', 'Send a message…', 'Force end turn…', 'Auto play…', 'End turn and switch players'] : []),
    ...(V3 ? ['Players and alliances…', 'Give money or metal…', 'Dip into savings…', 'Preferences…', 'Hall of Fame…', 'Hall of Shame…'] : []),
    ...(V4 ? ['Master Point List…'] : [])]); // (4.0.5's Options has it: not again in the Ho! menu)
  const extra = [];
  // (a command of the game that 1.2's menus have no item for shows when the game's ruleset has it: HOAPI.leftoverGate, Jake, 5 Dec 2026)
  // the game's commands are left in the page's menus, which lays them out (layoutMenus): in Options (leftoverMenu), not the Ho! menu
  const play = (k, x, i) => !!A().leftoverGate && A().leftoverGate(k, x, i) !== x;
  const dropped = (x) => typeof x[0] === 'function' && (V3 ? /scrap|organize|organi|switch players|surrender|armageddon/i : /scrap|organize|organi|switch players/i).test(String(x[0]()));
  for (const k in M) {
    const keep = [];
    M[k].forEach((x, i) => { if (x[0] === '-' || (typeof x[0] === 'string' && own.has(x[0]))) return; if (play(k, x, i)) { if (!dropped(x)) keep.push(x); } else extra.push(x); });
    M[k].length = 0; M[k].push(...keep);
  }
  // (View's sound and music, Help's How to play and the manual stay reachable)
  ho.unshift([V4 ? 'About Spaceward Ho! 4.0…' : V3 ? 'About Spaceward Ho! 3.0…' : V2 ? 'About Spaceward Ho! 2.0…' : 'About Spaceward Ho! 1.2…', aboutBox], ['-']);
  // (the remake's New Game window with all its choices: File's New Game… is the program's Create New Galaxy alone, cgDress)
  if (V2 || V3) ho.splice(2, 0, ['New game options…', () => { NG_FULL = true; A().newGameDialog(); }], ['-']);
  // (each command is the remake's own: a window it opens is tagged at once, which is what keeps 1.2's own windows out of the remake's look;
  // the Ho! menu's own items too: Skin and OS look, Sounds, Language, Temperatures)
  const tagged = (x) => { const f = x[1], y = x.slice(); y[1] = (...a) => { const r = f(...a); tagRemakeWindows(); return r; }; return y; };
  for (let i = 0; i < ho.length; i++) if (ho[i][0] !== '-' && typeof ho[i][1] === 'function') ho[i] = tagged(ho[i]);
  if (extra.length) ho.push(['-'], ...extra.filter(x => !(typeof x[0] === 'function' && (V3 ? /scrap|organize|organi|switch players|surrender|armageddon/i : /scrap|organize|organi|switch players/i).test(String(x[0]())))).map(tagged));
}
// 4.0.5's dialogs where System 7 puts them (every DLOG's position word is 0x300A, alertPositionMainScreen): the window with its 8-pixel frame
// centred across the screen, a fifth of the height left under the menu bar above it, both rounded down; shots 033 (89, 48), 163 (top 56),
// 164 (171, 65). No dimming behind them (the shots). The remake's own windows stay as they are; the classic page's drawings of the program's
// windows (origDialog: Compare Players 6050, the skills list 6100) are placed the same (Jake's System 7 captures 8 and 9).
function place405(win) {
  const m = document.getElementById('main'), d = win && win.querySelector(':scope > .wbody > .dl20, :scope > .dl20, .dl20, .bw12w, .origdlg');
  if (!m || !d || !document.documentElement.classList.contains('mac75')) return;
  const k = MACS.s || 1, r = m.getBoundingClientRect(), W = r.width / k, H = r.height / k + 20, top0 = r.top / k - 20;
  const w = win.offsetWidth, h = win.offsetHeight; // (the frame included: 8 a side)
  const sc = win.closest('.scrim'); if (sc) { sc.style.placeItems = 'start'; sc.style.padding = '0'; sc.style.background = 'none'; }
  win.style.position = 'fixed'; win.style.margin = '0';
  win.style.left = (r.left / k + Math.trunc((W - w) / 2)) + 'px'; win.style.top = (top0 + 20 + Math.trunc((H - 20 - h) / 5)) + 'px';
  // (the skills list, DITL 6100 user item 3 (13, 26)-(363, 252): its List Manager scroll bar, 16 wide inside the frame, as Jake's System 7
  // capture 9 shows it; the classic page's list has none of its own)
  skBar301(d);
}
// (3.0.1's too: its InitSkillsList @1427e6 makes the same list, the rectangle inset a pixel and 15 off its right, cells 16 high, LDEF 1000's
// fields at 2 and 150; Jake's capture 071 shows the bar's line, 21 Dec 2026)
function skBar301(d) {
  const sk = (V2 || V3) && d && d.matches('.origdlg.skills') ? d.querySelector('.skillist') : null;
  if (sk && !d.querySelector('canvas.skbar405')) { const bar = listBar20(sk, [26, 347, 252, 363], 16); bar.classList.add('skbar405'); d.append(bar); }
}
// (every window an added node holds: Config's box arrives with Auto Play's kept behind it, under20)
if (V4) new MutationObserver((ms) => { for (const mu of ms) for (const n of mu.addedNodes) if (n.nodeType === 1) { const q = '.win.dl20w, .win:has(> .wbody > .origdlg)'; for (const w of n.matches(q) ? [n] : n.querySelectorAll(q)) requestAnimationFrame(() => place405(w)); } }).observe(document.body, { childList: true, subtree: true });
// 3.0.1 (js/skins/mac3): only the arrangement and the shared windows, above; the rest of this file is 1.2's and 2.0.1's
if (V3) {
  document.documentElement.classList.add('mac301'); if (V4) document.documentElement.classList.add('mac405');
  // (the battle window's canvas text needs its bitmap faces loaded before its first frame)
  try { if (document.fonts) { document.fonts.load(SYS3); document.fonts.load(GEN93); if (V4) { document.fonts.load("12px 'Mac Geneva 9 Bold'"); document.fonts.load("12px 'Mac Geneva 9'").then(() => { const a = A(); if (a && a.G) a.renderPanel(); }); } } } catch (e) { /* (an old browser draws with the fallbacks) */ }
  window.HOMAC301 = {
    identify: (o) => { if (!G()) return false; identifyMac(o, 50); return true; }, // (over the blank page, under the alerts)
    programAlert: (id, acts) => (G() && id ? loginAlert301(id, acts) : null),
    ...(V4 ? { youWonLayout: (kind, Y, done) => (own() && G() ? youWon405(kind, Y, done) : false), nameStarLayout, confirm: (text, yes, labels) => (own() && isArm(text) ? armAsk405(text, yes, labels) : false) } : {}),
    // (3.0.1: the Armageddon alerts and Name a Star are 4.0.5's (ALRT 3240-3255, DLOG 4050: the same items and sizes, audit dialogs-301.tsv);
    // You Won and You Lost 2.0.1's ALRT 5040 / 5050 and their colour twins (Jake's shots 149-195))
    ...(V3 && !V4 ? { youWonLayout: (kind, Y, done) => { if (!own() || !G()) return false; const id = String((kind === 'won' ? 5040 : 5050) + (COLOUR3 ? 0 : 1)) /* (3.0.1 @161f7c, @161faa: one more on a screen of fewer than 16 colours) */, F = lang() === 'fr' && ALERTS301FEND[id]; alertById20(id, [F ? F[2].find(x => x[0] === 't')[2] : tr12(Y.text)], F ? F[2][0][2] : tr12(Y.ok), done, F).querySelector('button').dataset.ends = 1; return true; } } : {}),
    ...(V3 ? { nameStarLayout,
      quietNext: true, // (turning to the next report plays that report's own sound and nothing else, and the last one goes in silence: GoToNextAnnouncement @161bc8, 4.0.5's @152184)
      // (a taken name: NameAStar @1424b2, 4.0.5's @10244c, shuts its window, says so in the standard alert (4001.18), then starts over with an empty field)
      starTaken: (words, again) => { if (!own() || !G()) return false; std301(words, () => setTimeout(again, 0)); return true; /* (after the Return that shut it: else it would press the new window’s OK too) */ },
      // the page's own alerts (a battle whose record is gone, a turn already ended) are the program's StandardAlert, picture and all; in the game's language; words too long for its text take 3.0.1F's taller one (std301), and only what that can't hold keeps the plain window
      alertBox: (paras) => { if (!G()) return null; const b = std301(paras.join('\n')); if (tooLong301(b)) { b.remove(); return null; } b.setAttribute('translate', 'no'); return b; },
      // (3.0.1's FollowPathDrag, before @151aa0: ALRT 3330 the first time in a session a fleet is dragged out of its reach, the flag DAT_00eff3c8; after that the
      // line with no arrows says it. 301c-alert3330. Mac 4.0.5's FollowPathDrag has the same, its flag DAT_00efd680)
      quietRange: () => !!G() && ['301', 'mac405'].includes(H().rules(G()).id), // (nor is there any sound: ALRT 3330's branch plays none)
      outOfRangeAlert: () => { if (!G() || !['301', 'mac405'].includes(H().rules(G()).id)) return false; if (!FUEL301) { FUEL301 = true; alert301(3330); } return true; },
      confirm: (text, yes, labels) => (own() && isArm(text) ? armAsk405(text, yes, labels) : false) } : {}),
    // (the abandon warning at End Turn, which 2.0.1's and DOS 2.0's rules ask: 3.0.1's program still has the alert, ALRT 5060, item for item 2.0.1's (3.0.1F's words are 1.2F's), though nothing in it asks any more;
    // 4.0.5 has dropped it, so its look takes the same box. Crossover 51, 26 Dec 2026)
    alert: (kind, text, yes, theirs) => kind === 'underfunded' && !theirs && own() && ask12alert(alertTables()[0][5060][2].find(x => x[0] === 't')[2], yes, kind),
    why: () => ({ nofix: V4 }), // ("Why?" on a report and on that alert, js/why.js; 4.0.5's menus have no Fix Spending)
    get ownPanel() { return !!G() && own(); },
    // (the New Game window, for 3.0.1's own rules: its Create New Galaxy dialog over the form)
    newGame(f) { if (V4) createGalaxy405(f); else createGalaxy301(f); },
    // the battle window: DLOG 7010 / 7011 are 2.0.1's and HaveGroupShoot the same code; 3.0.1's own drawing in battleWindow (V3)
    battleWindow: (b, k) => (own() ? battleWindow(b, k) : false),
    // (the program's own battle window with modern conveniences on too: Jake, 18 Nov, the remake's looked wrong in this skin)
    battleWindowAlways: true,
    spaceBox: spaceBox12,
    ownOrganize: true, // (Ships > Organize, the program's own window: the classic page's leftover item not repeated in the Ho! menu)
    // (4.0.5's DoMessageAction for the armageddon and supernova reports: the shake and the supernova graphic before the card)
    beforeCard: (m, again) => ((V4 || V3) && own() && G() ? beforeCard405(m, again) : false), // (3.0.1: DoArmageddonGraphic and DoSupernovaGraphic are 4.0.5's steps; Jake's 3.0.1 shots 154-163)
    // (Compare Players' chart: its words in Geneva 9, as Jake's System 7 capture 8 of 4.0.5 shows them; the bitmap face, 12 CSS pixels to its 9)
    chartFont: G9,
    // (3.0.1 works the battles out during the update without showing them: DoBattleStage passes 0 to DoOneBattle; each is shown as its
    // report is announced, GoToNextAnnouncement @161bc8 -> DoMessageAction @161e44 -> ReviewBattle, with Review Event Battles on (Stup
    // +0x46, default 1). Jake, 18 Nov: "Year XXXX", then the battle as its card comes up. 1.2 and 2.0.1 the same.)
    // (Object.assign copies these onto the theme: functions, so they ask at the time)
    battleBeforeCard: () => own(),
    // the windows 3.0.1 draws with its own routines (docs/status-301.md, "Windows from the menus")
    window(name, ...x) {
      if (!G() || !own()) return false;
      if (name === 'fleets') return fleets301();
      if (name === 'build') return V4 ? build405(x[0]) : build301(x[0]);
      if (name === 'give') return give301();
      if (name === 'chat') return chat301();
      if (name === 'organize' || name === 'group') return organize301(x[0]);
      if (name === 'split' && x[0] && x[0].star != null) return organize301(x[0].star); // (a double tap on a fleet in the list: 3.0.1 splits a fleet in this window)
      if (V4 && name === 'radical') return radical405();
      if (V4 && name === 'hall') return hall405(x[0]);
      if (V3 && name === 'hall') return hall301(x[0]);
      if (V4 && name === 'master') return master405();
      if (V4 && name === 'surrender') return surrender405();
      if (V3 && name === 'surrender') return surrender301();
      if ((V4 || V3) && name === 'dip') return dip405(); // (3.0.1's DLOG 4070 is the same resource, and its window the same: capture 202)
      if (V4 && name === 'autoplay') return autoPlay405();
      if (V3 && name === 'autoplay') return autoPlay301();
      if ((V4 || V3) && name === 'stars') return stars405(); // (3.0.1's DLOG 6040 is the same window: MakeOneListedStar @14073e, the same fields, STR# 4000.3, .4; capture 072)
      return false;
    },
    // the status window (DLOG 7000, the same items as 2.0.1's: "Writing New Game File..." (STR# 4000.1) while the new galaxy is written,
    // then "Pass 1 for Player %d..." and the rest while a turn is worked out; Jake's captures 017-019, 169-174), and the play-alone question
    beforeFirstTurn(go) {
      if (!own()) return false;
      const a = A(), n = G().players.length, txt = STR301(4000)[0] || 'Writing New Game File...', bar = status20(txt, n);
      a.modal('', bar.box, { cls: 'small mac12 dl20w', label: txt });
      let i = 0; const step = () => { if (++i > n) { a.closeModal(); go(); return; } bar.value = i; setTimeout(step, 60); }; setTimeout(step, 60);
      return true;
    },
    turnProgress(g, go) {
      if (!own()) return go();
      if (g.year === 2000 && !g.alone301 && g.players.filter(p => p.human).length < 2 && H().rules(g).id === '301') return playAlone301(g, () => turnProgress(g, go));
      turnProgress(g, go);
    },
    panel(panel, B) { if (G() && own()) panel301(panel, B); requestAnimationFrame(measureMac); },
    // the map: 2.0.1's zooms, cells and scroll bars (the same code), 3.0.1's own drawing (above)
    zoomTo: (s0, f) => (own() ? zoomTo(s0, f) : Math.max(12, Math.min(140, s0 * f))),
    mapInset: () => (barsOn() ? [BAR12 * MACS.s, BAR12 * MACS.s] : [0, 0]),
    mapPixel: macPixel,
    modernPan: () => barsOn(),
    ownChat: () => chatOn75(),
    typesToChat: () => chatOn75() && !chatShut(), // (what is typed goes to the Chat Window: the Shift shortcuts are off meanwhile, and the page says so once)
    onChat: (bottom) => { if (bottom && chatOn75() && chatShut() && CHAT75.n != null && HOCHAT.lines().length > CHAT75.n) chatToggle(false); CHAT75.n = chatRules() ? HOCHAT.lines().length : null; chatWin75(bottom); },
    syncView: syncMapView, afterDraw: updateBars, centerOnStar: centerOnStar12,
    zoomed: (i) => { if (barsOn() && i.menu) MB.centerSel = true; },
    fitView(v, c) { if (!own()) return; const st = c.G.stars[c.sel != null ? c.sel : c.G.players[c.ME].homeStar]; v.s = zooms()[3]; if (st) { barMetrics(v.s, c.mapW, c.mapH, c.G); const [h0, v0] = centerCells(st, c.G); putCell(v, h0, v0); } },
    mapBg: '#000', bgStars: false, transitDots: false,
    routes: false, routesOver: true,
    fleetPaths: (cx, i) => { if (own()) fleetPaths301(cx, i); },
    // (ClickInGalaxyMap @1501e0: in 2000 on a Spiral or Cluster map, before the map is laid out, a click on the map does nothing; PickStar
    // only after it; your home drawn in the middle is not a button either)
    mapClickOff: () => own() && !!G() && in2000(G()),
    afterMsg: (box, info) => { if (own()) afterMsg301(box, info); },
    dragRoute: (cx, d) => { if (!own()) return false; dragOn301(); return dragLine301(cx, d); },
    starAt: (px, py) => (DRAG301() ? pick301(px, py) : undefined),
    dragKeep: () => DRAG301(),
    starDrag: (sid) => (DRAG301() ? starDrag301(sid) : false),
    starFleet: (sid) => { if (!DRAG301()) return null; const f = fleetAt301(sid); return f && !f.sat ? f.id : null; }, // (the fleet a press on the star would drag: a finger's way in, classic ui.js fingerStar)
    cmdDrag: (e, sid) => (DRAG301() ? cmdDrag405(e, sid) : null),
    dropFleet: (f, tgt, o) => (DRAG301() ? drop301(f, tgt, o) : false),
    mapUnder: (cx, i) => { if (own()) mapUnder301(cx, i); },
    drawStar: (cx, i) => (own() ? drawStar301(cx, i) : false),
    // your selected fleet is picked up from its star, as FollowPathDrag does (an unseen handle over the star's icon); no markers are drawn
    marker: () => 'none',
    // the menus (menuLayout301 above); the remake's commands that 3.0.1 has no item for go to the Ho! menu, as in 1.2's and 2.0.1's
    menus: (M, ho) => menus12(M, ho),
    leftoverMenu: 'Options', // (the game's commands the version's menus lack: modern conveniences, or another version's own auto play)
    get menuLayout() { return menuLayout(); },
    menuLayoutNow() { return menuLayout(); },
    menuName: (name) => menuName12(name),
    // (a Mac menu's key equivalent is ⌘ and the key, as the MENU resources and every capture have it; the DOS skin under this one writes "[N]")
    keyName: (k) => '⌘' + k,
    // (3.0.1's and 4.0.5's own rules: no handle, a press on the star itself, starDrag above)
    markerAt(f, i) { if (!own() || !i.mine || DRAG301()) return null; const a = A(), here = a.fleetOrder(a.G.fleets.filter(x => x.owner === a.ME && x.star === i.s.id && x.to == null)), cur = here.find(x => x.id === a.UI.selFleet) || here[0]; if (!cur || f.id !== cur.id) return null; const u = i.view.s / 2, d = u >= 17 ? 32 * Math.max(1, u / 17) : u < 7 ? u + 4 : 16; return { x: i.x - d / 2, y: i.y - d / 2, w: d, hidden: true }; },
  };
  document.addEventListener('keydown', keyEquiv);
  return;
}
window.HOMAC12 = {
  ...(V2 ? { identify: (o) => { if (!G()) return false; identifyMac(o, 50); return true; } } : {}), // (2.0.1's DLOG 4000 is 3.0.1's, item for item)
  alertBox: (paras) => { const b = G() && own12Rules() ? alert20(paras) : null; if (b) b.setAttribute('translate', 'no'); return b; },
  battleWindow,
  spaceBox: spaceBox12,
  quietNext: true, // (turning to the next report plays that report's own sound and nothing else, and the last one goes in silence: GoToNextAnnouncement, 1.2F @131406, 2.0.1 @13135e; Crossover 56)
  ...(window.HOMAC10 ? {} : { chartFont: G9 }), // (Compare Players' chart in Geneva 9, as the running 2.0.1 has it; it was the page's own 9 pixels, small and soft. 26 Dec 2026)
  battleWindowAlways: true,
  // (the Edit menu's French title is 1.2F's "Edition", which the interface would take for its English word "Edition": written as it is)
  menuName: (name) => menuName12(name),
  keyName: (k) => '⌘' + k,
  // (NewGame @100004: the status window "Ecriture nouveau fichier Jeu..." (STR# 4000.1; Mac 2.0.1 "Writing New Game File...") while the
  // galaxy file is written, its bar moving once a player)
  beforeFirstTurn(go) {
    if (!own()) return false;
    const a = A(), el = a.el, n = G().players.length, txt = lang() === 'fr' ? 'Ecriture nouveau fichier Jeu...' : 'Writing New Game File...';
    const bar = status20(txt, n);
    a.modal('', bar.box, { cls: 'small mac12 dl20w', label: txt });
    let i = 0; const step = () => { if (++i > n) { a.closeModal(); go(); return; } bar.value = i; setTimeout(step, 60); }; setTimeout(step, 60);
    return true;
  },
  // Mac 2.0.1's PlayAnnounceSound @130eb0 (the jump table of 1000 + 0 to $39): 2000 for the technology levels (1002-1006), the new year (1010) and 1028, 1032, 1054,
  // 1057; 2001 for 1009, 1055, 1056; 3002 for 1011; none for 1000, 1001, 1033-1035; the system beep for every other report (1.2's table also had 1020, a fleet lost in a
  // wormhole, and 1059 at 2001)
  sysBeep: (g) => V2 && !!g && H().rules(g).id === 'mac20',
  // The report pictures are the DOS skin's choices (1.2's and 2.0.1's icons are the DOS game's), from this skin's own folder: black and white in the
  // black-and-white skins (HOTHEME.base is the DOS skin's; without it the reports showed 5.0.5's colour pictures, m9020 ...). 2.0.1's sounds below.
  messageLook(m, cur, ctx) {
    const B = window.HOTHEME && HOTHEME.base && HOTHEME.base.messageLook, look = B && ctx ? B.call(window.HOTHEME, m, cur, ctx) : null;
    // (1.2's own PlayAnnounceSound @130f08 is DOS 2.0's table, which the DOS skin's messageLook gives, but for 1020, a fleet lost in a wormhole: 2001, the bad news,
    // where 2.0 has the default; and its default is the system beep, not 2.0's click 1000, which this skin's sounds lack, so rs.sysBeep's beep plays: docs/12-findings.md)
    // (the report the bubble opens with plays nothing in 1.2 and 2.0.1: InitAnnouncements @1310dc (2.0.1's the same) only puts the bubble at the year's report, and
    // PlayAnnounceSound's one caller is GoToNextAnnouncement @131406, a click, a key or Auto Play going on; 25 Dec 2026)
    if (!V3 && ctx && ctx.first) return { icon: look ? look.icon : cur.icon, sound: null, silent: true };
    if (!V2) return look && H().report20Kind && H().report20Kind(m.text) === 1020 ? Object.assign({}, look, { sound: 2001 }) : look;
    if (!G() || H().rules(G()).id !== 'mac20') return look;
    const code = (H().report20Kind && H().report20Kind(m.text)) || 9999;
    const snd = [1002, 1003, 1004, 1005, 1006, 1010, 1028, 1032, 1054, 1057].includes(code) ? 2000 : [1009, 1055, 1056].includes(code) ? 2001 : code === 1011 ? 3002 : code === 1031 && look ? look.sound : null; // (1031, an explored star: 6000, 6001 or 6002 by its quality, as 1.2's: it beeped until 25 Dec 2026)
    return { icon: look ? look.icon : cur.icon, sound: snd };
  },
  // (the New Game window, for 2.0.1's own rules: its Create New Galaxy dialog over the form)
  newGame(f, ctx) { if (V2) createGalaxy20(f, ctx); },
  zoomTo: (s, f) => (own() ? zoomTo(s, f) : Math.max(12, Math.min(140, s * f))),
  // the map window's scroll bars and the whole-cell scrolling they give (above); dragging the map with a mouse and the wheel are modern conveniences
  mapInset: () => (barsOn() ? [BAR12 * MACS.s, BAR12 * MACS.s] : [0, 0]),
  mapPixel: macPixel,
  // the page's own fleet markers are not drawn (they boxed the selected fleet's ship in yellow): the selected fleet is picked up from its star by an
  // unseen handle, as FollowPathDrag does (3.0.1's markerAt); the program's one sign for "fleets of yours here" is starSigns', below
  // (getters: under a later version's rules this skin keeps the remake's markers)
  planetPx: (s) => (star12() ? planetPx12(s) : Math.max(18, Math.min(52, s * 0.9))),
  // (PickStar @c612c, 2.0.1 @c61a2: the first star whose cell is within one of the pointer's)
  starAt: (px, py) => (star12() ? pick301(px, py) : undefined),
  // (an ally's star, a later version's rules: the halo's picture round the star as the selection's ring is)
  allyAt({ x, y, view }) { if (!star12()) { const p = Math.max(18, Math.min(52, view.s * 0.9)); return { x: x - p * 0.85, y: y - p * 0.85, w: p * 1.7, h: p * 1.7, small: p < 24 }; } const r = starRect12(x, y, view.s / LY); return r.n === 6 ? null : r.n === 32 ? { x: r.x - Math.round(12 * r.k), y: r.y - Math.round(9 * r.k), w: Math.round(56 * r.k), h: Math.round(51 * r.k), small: false } : { x: r.x - 5, y: r.y - 5, w: 26, h: 26, small: true }; },
  get marker() { return own() ? () => 'none' : undefined; },
  get markerAt() { return own() ? (f, i) => { if (!i.mine) return null; const a = A(), here = a.fleetOrder(a.G.fleets.filter(x => x.owner === a.ME && x.star === i.s.id && x.to == null)), cur = here.find(x => x.id === a.UI.selFleet) || here[0]; if (!cur || f.id !== cur.id) return null; const u = i.view.s / 2, d = u >= 17 ? 32 * Math.max(1, u / 17) : u < 7 ? u + 4 : 16; return { x: i.x - d / 2, y: i.y - d / 2, w: d, hidden: true }; } : undefined; },
  modernPan: () => barsOn(),
  syncView: syncMapView, afterDraw: updateBars, centerOnStar: centerOnStar12,
  zoomed: (i) => { if (barsOn() && i.menu) MB.centerSel = true; },
  fitView(v, c) { if (!own()) return; const st = c.G.stars[c.sel != null ? c.sel : c.G.players[c.ME].homeStar]; v.s = zooms()[3]; if (st) { barMetrics(v.s, c.mapW, c.mapH, c.G); const [H, V] = centerCells(st, c.G); putCell(v, H, V); } },
  mapNames: (s) => (own() ? zoomIdx(s) > 0 : s > 18),
  // (DrawOneBWStarSubProc @c38ce: at the second zoom the names are drawn condensed, TextFace 0x20: a pixel less between letters)
  // (StarLine: the line while a fleet is dragged, and a fleet's orders)
  // (FollowPathDrag @c69d6: PickStar under the pointer, a line only to a star)
  routesOver: true,
  // MapLine @c6f7e is called only from FollowPathDrag @c69d6 (the same code in 1.2F and 2.0.1): a route line shows only while a fleet is dragged, and every capture of one has the pointer at its tip; a line that stays is a modern convenience
  routesDragOnly: true,
  // (ClickInGalaxyMap @c5f5e, 2.0.1 @c5fd4, and FollowPathDrag @c69d6, 2.0.1 @c69ba, 3.0.1's code: a press on any star selects it and starts the line, with the star's chosen fleet or none, then
  // grey with the distance alone; over empty space it stays on the last star; near the pane's edges the map scrolls a cell at a time. 26 Dec 2026; docs/12-findings.md)
  dragKeep: () => DRAG12(),
  starDrag: (sid) => (DRAG12() ? starDrag301(sid) : false),
  starFleet: (sid) => { if (!DRAG12()) return null; const f = fleetAt301(sid); return f && !f.sat ? f.id : null; },
  dropFleet: (f, tgt, o) => (DRAG12() ? drop12(f, tgt, o) : false),
  // (MapLine: one StarLine for every leg of the way DeterminePath found, each with its own distance, and heads at both ends of each when the fleet can come back or the star is yours. Until
  // 26 Dec 2026 a way through your colonies was one straight arrow with the straight distance, as if it could be flown: Jake)
  dragRoute(cx, d) {
    if (!own()) return false; dragOn301(); if (!d.star) return true;
    if (d.legs && d.legs.length > 2) { const back = window.HOAPI.legsBack20(d); for (let i = 1; i < d.legs.length; i++) { const p = d.legs[i - 1], q = d.legs[i]; starLine(cx, { x1: p.x, y1: p.y, x2: q.x, y2: q.y, ok: true, round: back, turns: q.turns, dist: q.dist }); } return true; }
    return starLine(cx, { x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, ok: d.ok, round: d.back, turns: d.turns, dist: d.dist });
  },
  routeLine(cx, d) { if (!own()) return false; return starLine(cx, { x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, ok: true, round: d.round, turns: d.turns, dist: d.dist }); },
  nameStarLayout,
  // (ALRT 5040 / 5041: "Congratulations! You have conquered the galaxy!" with PICT 3030 / 3530 and OK; ALRT 5050 / 5051: "Unfortunately, you have been
  // eliminated from the game…" with PICT 3040 / 3540 and "Oh, well…": the odd ids are the black and white ones, 3530 and 3540 being in the program and 3030 and 3040 in its colour pictures' file; the other way round here until 25 Dec 2026)
  youWonLayout(kind, Y, done) {
    if (!own() || !G() || !own12Rules()) return false;
    // (1.2F: 5040 / 5050 name PICT 3030 / 3040 of its lost colour pictures' file; 5041 / 5051 name 3530 / 3540, which its own file has: Jake's System 6 shot168)
    const bw = window.HOMAC2_COLOUR ? 0 : 1;
    alertById20(String((kind === 'won' ? 5040 : 5050) + bw), [Y.text], Y.ok, done); return true;
  },
  // the map is plain black with white names (MapWinProc; the running 1.2F, 23 Dec 2026; Jake's 2.0.1 captures)
  mapBg: '#000', bgStars: false,
  mapNameStyle(cx, s) { cx.letterSpacing = own() && zoomIdx(s) === 1 ? '-1px' : '0px'; if (own()) cx.fillStyle = '#fff'; },
  // the signs on a star's picture (DrawOneBWStarSubProc @c38ce, DrawOneColorStarSubProc @c33a6; what is there: CalcFleetsAtAllStars @11030a, your own
  // fleets only). Satellites: a white circle one pixel wide on the picture's edge. Any other fleet: in black and white a 5 x 5 square of the grey
  // pattern at the picture's top right corner (outside it at the largest zoom, over it at the two in the middle); in colour the ship, icon 3114, 16 x 16
  get starSigns() {
    return own() ? (cx, i) => {
      const big = i.view.s >= ZOOMS[3], n = big ? 32 : 16, k = i.ps / n, u = Math.max(1, Math.round(k)), r = Math.round(i.x + i.ps / 2), t = Math.round(i.y - i.ps / 2);
      if (i.fleets.some(f => !f.sat)) {
        const im = V2 && window.HOMAC2_COLOUR && A().IMG['dos:i3114'];
        if (im && im.width) cx.drawImage(im, r - Math.round((big ? 5 : 9) * k), t - Math.round((big ? 10 : 8) * k), Math.round(16 * k), Math.round(16 * k));
        else {
          const x0 = big ? r : r - 3 * u, y0 = t - (big ? 5 : 2) * u;
          cx.fillStyle = '#000'; cx.fillRect(x0, y0, 5 * u, 5 * u); cx.fillStyle = '#fff';
          for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2 === 0) cx.fillRect(x0 + a * u, y0 + b * u, u, u);
        }
      }
      if (i.fleets.some(f => f.sat)) { cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.beginPath(); cx.arc(i.x, i.y, i.ps / 2 - 0.5, 0, Math.PI * 2); cx.stroke(); }
    } : undefined;
  },
  drawStar(cx, i) { if (star12()) return drawStar12(cx, i); if (!own() || zoomIdx(i.view.s) > 0) return false; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(i.x, i.y, 2.5, 0, Math.PI * 2); cx.fill(); return 'all'; },
  lettersPickStars: true,
  // (the planet box without the remake's own additions: classic ui planetBox)
  ownPanel: true,
  turnProgress(g, go) { if (!own()) return go(); turnProgress(g, go); },
  // (DoBattleStage @d0004 works the battles out without showing them; with Voir batailles on each is shown as its report comes up, before the star
  // is selected and the bubble drawn: GoToNextAnnouncement @131406 -> DoMessageAction @1315f0 -> ReviewBattle; 2.0.1 @13135e the same; seen in the
  // running 1.2F, 23 Dec 2026)
  battleBeforeCard: () => own(),
  panel(panel, B) { if (own()) panel12(panel, B || {}); requestAnimationFrame(measureMac); },
  // End Turn at the map's top left (as the 3.0.1 skins: html.macfam #msg.et301)
  // (DrawAnnounceBubble, 1.2F @131134, 2.0.1 @13109c: PICT 5530, 185 x 79, at the map's bottom left; the icon 18 in, the sentence wrapped beside it
  // from 58 to the right edge less 10, "Suite…" / "more…" under the sentence, 5 above the foot; seen in the running 1.2F, 23 Dec 2026)
  ...(V3 || window.HOMAC10 ? {} : { why: () => ({ line: own() }) }), // ("Why?" on a report, js/why.js: the program's own panes, English and French, draw the least share)
  afterMsg: (box) => { document.querySelectorAll('.fixclk12').forEach(e => e.remove()); bubble12(box); },
  // the program's own windows, in English and French (another language keeps the remake's)
  confirm: (text, yes, labels) => ask12(text, yes, labels),
  // the abandon warning at End Turn (ALRT 5060, a question with a kind; until 23 Dec 2026 it came in the plain question box, where Return cancelled: in the
  // program Return is "Qu'elles meurent!"); Full Hoedown's jokes there (theirs) keep the plain box
  // (whatever version's rules are played: until 27 Dec 2026 only under the program's own, and 2.0.1's look with DOS 2.0's rules asked in the remake's box: Jake)
  alert: (kind, text, yes, theirs) => kind === 'underfunded' && !theirs && own() && (own12Rules() || ALL5) && ask12alert(V2 || !own12Rules() ? alertTables()[0][5060][2].find(x => x[0] === 't')[2] : text, yes, kind),
  window(name, ...x) {
    if (G() && name === 'players') return playersWindow();
    if (G() && name === 'ranks') return ranksWindow();
    if (G() && name === 'give') return give12();
    if (G() && name === 'forceend' && V2 && H().rules(G()).id === 'mac20') return forceEnd20(x[0], x[1]);
    if (G() && name === 'chat') return V2 && H().rules(G()).cannedChat && H().rules(G()).cannedChat.style === 'steps' ? chat20() : chat12();
    if (G() && name === 'radical') return radical12();
    if (G() && name === 'autoplay') return V2 || A().keepsAuto() || H().rules(G()).autoOpens ? autoPlay20() : autoplay12(); // (a version that keeps it in the game has 2.0's three choices, in the 1.x looks too)
    if (G() && name === 'dip') return dip12();
    if (G() && name === 'surrender') return surrender12();
    if (!G() || !own()) return false;
    if (name === 'types') return V2 ? shipTypes20() : shipTypes();
    if (name === 'fleets') return fleetsStatus();
    if (name === 'stars' && H().rules(G()).exploredList && /^(mac|text)$/.test(H().rules(G()).exploredList.layout)) return stars6040(); // ('text': DOS and Windows 2.0's rules, the same list in rows of text)
    if (name === 'build') return buildShips(x[0]);
    return false;
  },
  menus: (M, ho) => menus12(M, ho),
  allLangs: ALL5, // (its own panes in every language: the version's words for them through js/ui-text.js, js/skins/classic/ui.js PW)
  leftoverMenu: 'Options', // (as 3.0.1's theme above)
  get menuLayout() { return menuLayout(); },
  // (the menus laid out again when the OS look changes ask for this: without it they took the DOS skin's, js/skins/dos/ui.js, with no New and no Edit
  // menu: Jake's 1.2 game in the System 7 look, 17 Nov 2026)
  menuLayoutNow() { return menuLayout(); },
};
// the Mac 1.0 skin (js/skins/mac10): 1.0's own parts in place of 1.2's, drawn with this file's tools (js/skins/mac10/ten.js); the other skins never set it
if (window.HOMAC10 && window.HOMAC10_BUILD) {
  const K = { A, G, H, lang, own, own12Rules, qdCanvas, G9, G9B, SYS12, vbars, dragBars, drawBar, colonyBars, setColonyBars, planetWords, RS12, langView, titleBar12,
    orPat, GRAY, wheel12, zoomIdx, zooms, atZoom, it, run, noGame, selStar, selFleet, mine, lastBattle, createType, organize, battleSpeed12, fixStep, menuLayout12,
    measureMac, MACS, raw, nice, ask12, alertBox, win, btn, buildShips, ranksWindow, menus12, dlog20, fit20, txt20, at20, put20, dbl12, fill, DONE,
    keyEquiv: (e) => keyEquiv(e), get ITEMS() { return ITEMS; } };
  Object.defineProperties(window.HOMAC12, Object.getOwnPropertyDescriptors(window.HOMAC10_BUILD(K)));
}
// key equivalents: ⌘ or Ctrl and the item's key, as the menus show them (a browser keeps some of them, ⌘N, ⌘W, ⌘T, ⌘Q, for itself)
function keyEquiv(e) {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || !A() || !G() || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const L = menuLayout();
  for (const k in L) for (const x of L[k]) {
    if (x === '-' || !x[5] || x[5].toLowerCase() !== e.key.toLowerCase()) continue;
    if (x[4] && x[4]()) return;
    e.preventDefault(); x[1](); return;
  }
}
document.addEventListener('keydown', keyEquiv);
})();
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/mac3/pictures.js' + (window.HO_BUILD || '') + '"><\/script>');
