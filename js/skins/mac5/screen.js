// Spaceward Ho! web remake — the Mac 5.0.5 skin's map window (docs/status-505.md)
//
// 5.0.5's one document window as Jake's captures show it (private repo audit/mac-5.0.5/crops, shots 008-034: Mac OS 9.0.4 at
// 1024 x 768): the Mac OS 9 menu bar (Apple, File, Edit, Ships, Galaxy, Window, Help: MBAR 128 and the menus as the program
// rewrites them), the window zoomed to the screen with a 2-pixel margin, its title "Peter in Milky Way in 2000", and inside it
// PPob 136 "Map Window" (docs/505-windows.md): the information column, 197 wide, at the left (LHoIncomeView 'Hinc', the technology
// bars LHoBarControl 'TBAR', the budget bars 'PBAR' with their scroll bar, a resizer, the players list LHoPlayerListView, the graph
// LHoGraphView) and the map LHoMapView in a scrolling view filling the rest. Loaded by js/skins/mac5/ui.js before the page; it adds
// its hooks to window.HOTHEME.
//
// The window is resizable in 5.0.5 and its panes are bound to its edges (PPob 136's "bound" flags), so here it fills the browser
// window. S is the size of a Mac pixel in CSS pixels: 1 up to a 1024 x 768 screen's worth, then in half steps (a big screen), as the
// other Mac skins make the Mac's screen big (js/skins/mac12/ui.js setMacScale); under 760 x 540 (a phone) the page keeps its own layout.
(function () {
'use strict';
const T = window.HOTHEME;
const de = document.documentElement;
de.classList.add('m5fam');
// (a 'mac5:' row of js/ui-text.js first: a word that must be short for its place here)
const TL = (s) => { const a = window.HOAPI; if (!s) return s; try { if (!a || !a.tl) return s; const k = 'mac5:' + s; return a.tl(window.HOUI && HOUI.has(k) ? k : s); } catch (e) { return s; } };
const A = () => window.HOAPI, H = () => window.HO;
// a length in Mac pixels (the stylesheet's --u: --m5 CSS pixels each)
const U = (n) => `calc(${n} * var(--u))`;
// a player's row in PICT 10000's strip (players.png): his outfit's (0-15); the patch's 17th to 20th, new colours of them, rows 19-22
// (tools/extract/outfits.py), below the white hat (16), the X (17) and the faces (18)
const outRow = (f) => f < 16 ? f : 19 + (f - 16) % 4;
// ---------- the screen made big ----------
const M5 = { s: 1 };
function m5Scale() {
  const w = window.innerWidth, h = window.innerHeight;
  if (w < 760 || h < 540) return 0;
  const u = Math.min(w / 1024, h / 768);
  return u >= 1.5 ? Math.floor(u * 2) / 2 : 1;
}
function setM5Scale() {
  const s0 = M5.s; M5.s = m5Scale();
  de.style.setProperty('--m5', String(M5.s || 1));
  de.classList.toggle('m5win', M5.s >= 1);
  const a = A();
  if (s0 !== M5.s && a && a.G) { a.UI.fitted = false; a.resize(); a.renderPanel(); }
}
setM5Scale(); window.addEventListener('resize', setM5Scale);
// Edit is lit under a dialog only while it has something to do: a field that holds something is being typed in, or Scrap's list, which takes
// Select All (the running 5.0.5's twelve dialogs, 24 Dec 2026: New Game and Scrap lit; Build, Send and the rest, and the questions, not).
function edit505() {
  const f = document.activeElement, t = f && f.closest('.scrim') && (f.tagName === 'TEXTAREA' || (f.tagName === 'INPUT' && /^(text|password|number|search|email)$/.test(f.type))) && f.value;
  de.classList.toggle('m5edit', !!(t || document.querySelector('.scrim .m5scrapwin')));
}
['focusin', 'focusout', 'input'].forEach(e => document.addEventListener(e, () => { if (de.classList.contains('m5modal')) setTimeout(edit505); }));
// Under a modal window the map window is inactive, as Mac OS 9 draws it (shots 015, 019): its title bar plain, the menus the window
// doesn't take greyed (Help stays, and Edit where the dialog has words to type in), the players' pop-ups and Message History's title greyed.
new MutationObserver(() => {
  de.classList.toggle('m5modal', !!document.querySelector('.scrim'));
  edit505();
  // (windows the page opens without asking the skin first: known by their contents, then dressed)
  const w = document.querySelector('.scrim .win'); if (w && M5ON() && !w.classList.contains('m5dlg') && w.querySelector('.wbody > .prefs')) dress('prefs');
  if (w && M5ON() && !w.classList.contains('m5dlg') && w.querySelector('form.autoplay505')) dress('auto');
  if (w && M5ON() && !w.classList.contains('m5battle') && w.querySelector('canvas.bcv')) dressBattle(w);
  if (w && de.classList.contains('m5win') && w.querySelector('form.newgame input[name=galaxy]') && !w.querySelector('form.newgame[data-m5]')) dress('newgame');
  // You Won / You Lost (PPob 150 / 151, shots 144 and 157): a plain dialog box (proc 1, no title bar), 225 x 282: the sentence at (24, 23),
  // 179 wide, PICT 3030 / 3040 at (38, 73), OK at (138, 242)
  if (w && M5ON() && !w.classList.contains('m5end') && w.querySelector('.wbody > .conquered')) w.classList.add('m5dlg', 'm5end');
  if (de.classList.contains('m5win')) document.querySelectorAll('.scrim > .win').forEach(placeAlert);
  if (de.classList.contains('m5win')) requestAnimationFrame(() => document.querySelectorAll('.scrim .m5btn').forEach(btnSnap));
  // (a dialog with a title bar moves by it: every titled WIND of 5.0.5's is a movable kind, proc 5 (movable modal), 0, 4 or 8, the floating
  // windows' 1987 and 1991; the untitled ones, proc 1, don't. Kept where it was put, a dialog's own place: classic ui.js winDrag)
  if (de.classList.contains('m5win') && A() && A().winDrag) document.querySelectorAll('.scrim > .win:not(.notitle)').forEach((w) => { const b = w.querySelector(':scope > .wtitle'); if (!b) return;
    const c = [...w.classList].find(x => /^m5(\w+win|w-\w+|battle|end)$/.test(x)), k = (c && c !== 'm5listwin' ? c : (c || 'dialog') + '.' + (w.getAttribute('aria-label') || '')); A().winDrag(w, b, 'mac5.0.5.' + k); }); // (the list windows, Fleets and Explored Stars, each its own)
}).observe(document.body, { childList: true });
// Where a dialog opens: the WINDs say "alert position on the main screen" (0x300a; most of the others carry no position, and the program
// places them the same way): centred across, a fifth of the space under the menu bar above it (shot 160: the OK / Cancel box's top at 133 of
// 768, the Armageddon device's at 112 in shot 158). The window is placed again whenever its size changes (dressed after it opens).
// Build Ships (WIND 137) and Group Fleets (WIND 140) say "centre on the main screen" instead (0x280a, read from the resource file 8 Dec 2026):
// centred under the menu bar (shot 015: Build's window from 172 to 614, its middle at 393 of the 20-768 below the menu bar).
// A button's words start on a whole pixel, the half cut off (the running 5.0.5's Cancel and OK, 24 Dec 2026).
function btnSnap(b) {
  if (b.dataset.m5snap === b.textContent || !b.firstChild || de.classList.contains('os-macosx')) return; b.dataset.m5snap = b.textContent; b.style.textIndent = '';
  const r = document.createRange(); r.selectNodeContents(b); const w = r.getBoundingClientRect(), at = (w.left - b.getBoundingClientRect().left) / (M5.s || 1), f = at - Math.floor(at + 0.01);
  if (w.width && f > 0.02) b.style.textIndent = `calc(${(-2 * f).toFixed(3)} * var(--u))`;
}
function placeAlert(w) {
  if (w.dataset.m5pos) return; w.dataset.m5pos = '1';
  // (not once it has been moved)
  const go = () => { if (!w.isConnected || !de.classList.contains('m5win') || w.style.position === 'fixed') return; const mb = document.getElementById('menubar'), top = mb ? mb.getBoundingClientRect().bottom : 0;
    const h = w.getBoundingClientRect().height, free = Math.max(0, window.innerHeight - top - h), u = M5.s || 1;
    // (whole pixels of the program's, cut short after one is taken off for the frame's: right for all eleven dialogs and a question in the running 5.0.5, 24 Dec 2026)
    const cut = (room, k) => Math.max(0, Math.floor((Math.round(room / u) - 1) / k)) * u, bw = w.getBoundingClientRect().width;
    w.style.marginTop = Math.round(top + cut(free, w.classList.contains('m5buildwin') || w.classList.contains('m5groupwin') ? 2 : 5)) + 'px';
    if (w.parentElement && window.innerWidth - bw > 26) { w.style.justifySelf = 'start'; w.style.marginLeft = Math.round(cut(window.innerWidth - bw, 2) - (parseFloat(getComputedStyle(w.parentElement).paddingLeft) || 0)) + 'px'; }
    // (a window taller than the room under the menu bar, the remake's own text windows at 4k: it stops at the screen's bottom and its body scrolls)
    if (w.classList.contains('m5tall') || h > window.innerHeight - top - 4) { w.classList.add('m5tall'); w.style.maxHeight = Math.max(100, window.innerHeight - top - 4) + 'px'; } };
  go(); if (window.ResizeObserver) new ResizeObserver(go).observe(w);
}
T.m5 = M5;
const M5ON = () => de.classList.contains('m5win') && !!(A() && A().G);

// ---------- the window's title bar ----------
// (the page writes "Jake in Milky Way in 2000" into #title; the skin moves it into the window's title bar, shot 008)
function caption() {
  if (document.getElementById('m5cap')) return;
  const cap = document.createElement('div'); cap.id = 'm5cap'; cap.setAttribute('aria-hidden', 'false');
  cap.innerHTML = '<i class="m5close"></i><i class="m5boxes"></i>';
  const t = document.getElementById('title'); if (t) cap.insertBefore(t, cap.lastChild);
  const app = document.getElementById('app'); if (app) app.insertBefore(cap, document.getElementById('main'));
  // (the Aqua look, by Jake's captures of 5.0.5 on Tiger, 25 Dec 2026; the mark, for what they don't show, is under that look only, style.css)
  const w = cap; inferred(w, 'mac505-aqua', 'Mac OS X’s look, by captures of 5.0.5 on Mac OS X 10.4: the main window, the menus, New Game, Preferences and Build Ships. The yellow Help Tags and the other windows follow them: no one has captured those yet.');
}
// (T.page: the page has just been written; js/skins/classic/ui.js)
T.page = (doc) => { caption(); startup(doc || document); };
// The start-up dialog (PPob 130 "Spaceward Ho! 5", 304 x 384; shot 001): the animated title picture (304 x 200: the page's own), Name and
// Screen Name (the licence lines: the signed-in account's name, else the last New Game name; Jake's rule), "What would you like to do?",
// New… (the default), Open…, spacewardho.net and Quit. Open… is the page's Continue / saved games; spacewardho.net and Quit are dimmed (the
// 2003 site is gone; a web page can't close itself). The site's own title page stays round it, as Jake allowed (20 Nov).
const prevTitle5 = T.title;
T.title = (frame, IMG, Sound) => { const r = prevTitle5 ? prevTitle5(frame, IMG, Sound) : false; const t = document.querySelector('#titlescreen .m5start #tname'); if (t) t.textContent = 'Spaceward Ho! 5'; return r; };
function startup(doc) {
  const sp = doc.querySelector('#titlescreen .tsplash'), body = sp && sp.querySelector('.wbody'); if (!body || sp.classList.contains('m5start')) return;
  sp.classList.add('m5start');
  const t = sp.querySelector('#tname'); if (t) t.textContent = 'Spaceward Ho! 5';
  let nm = ''; try { nm = localStorage.getItem('ho5.name') || ''; } catch (e) {}
  const row = (label, val, y) => { const l = elx('span', 'm5t m5sys m5sl', TL(label)), v = elx('span', 'm5t m5sys m5sv', val); l.style.top = U(y); v.style.top = U(y); body.append(l, v); };
  row('Name:', nm, 203); row('Screen Name:', nm, 223);
  const q = elx('span', 'm5t m5sys m5sq', TL('What would you like to do?')); body.append(q);
  const n = doc.querySelector('#tnew'), o = doc.querySelector('#tcont');
  const mk = (cls, text) => { const b = elx('button', 'm5btn ' + cls, TL(text)); b.type = 'button'; return b; };
  // (New… is the page's own button, moved in: its handler and the test tools' hold on it stay)
  const nb = n || mk('', 'New…'), ob = mk('m5sopen', 'Open…'), web = mk('m5sweb', 'spacewardho.net'), quit = mk('m5squit', 'Quit');
  nb.textContent = TL('New…'); nb.classList.add('m5btn', 'def', 'm5snew');
  ob.addEventListener('click', () => { const a = A(); if (o && !o.hidden) o.click(); else if (a && a.openSavedGames) a.openSavedGames(); });
  web.disabled = quit.disabled = true; quit.title = 'A web page can’t close itself';
  body.append(nb, ob, web, quit);
}

// ---------- the menus ----------
// MBAR 128: Apple, File, Edit, Ships, Galaxy, Window (MENU 128-136, docs/505-windows.md), and Help (Mac OS 9's own, with the
// program's "Spaceward Ho! Help"), with the words, keys and dimming of shots 008, 011, 014, 023, 024, 031, 033. The program
// rewrites some items as it runs: "Don't Evacuate Planet" for a colony marked (023), Window's "Hide Information" and "Hide Planet
// Info Box" (031). Network play's items (Connect To Server..., Lobby Window, Pre-Start Window) are dimmed, as in a local game.
// The remake's own commands, which 5.0.5 has no menu for, go into the Apple menu after the program's two items (the place a Mac
// keeps a program's own), so nothing is dropped.
const lab = (w) => Object.assign(() => TL(w), { en: w }); // (en: the English words, by which the page's commands know the item: layoutMenus)
const noGame = () => !(A() && A().G), over = () => !!(A() && A().G && A().G.over), dim = () => true;
const clickEndTurn = () => { const b = document.querySelector('#msg .clock') || document.querySelector('#m5clk .clock'); if (b) b.click(); };
const sel = () => { const a = A(); return a && a.G && a.UI.sel != null ? a.G.stars[a.UI.sel] : null; };
const mineSel = () => { const s = sel(); return !!(s && s.owner === A().ME && s.pop > 0); };
// Galaxy > Review Battle (FUN_10060580's caller with the selected star's record, +0x12): the star's battle, or, for a battle you only
// sensed (the big-battle report's -8: a battle record but no replay), STR# 6004 #18 "Sorry, but you have no additional information about
// this battle; all you know is that is was pretty big." (FUN_100ae1c0); dimmed while the star has neither.
const sensedOnly = () => { const a = A(); if (!(a && a.G && a.UI.sel != null) || a.lastBattles(a.UI.sel).length) return false; const k = H().know(a.G, a.me(), a.UI.sel); return !!(k && k.by505); };
const battleHere = () => { const a = A(); return !!(a && a.G && a.UI.sel != null && (a.lastBattles(a.UI.sel).length || sensedOnly())); };
const reviewHere = () => { const a = A(); if (!battleHere()) return; const bs = a.lastBattles(a.UI.sel);
  if (bs.length) { a.openBattle(bs[bs.length - 1].id); return; }
  const t = H().say(a.G, (H().DATA.alerts || [])[17] || ''); if (t) m5box(t, () => {}); };
const fleetSel = () => { const a = A(); const f = a && a.G && a.curFleet && a.curFleet(); return f && f.owner === a.ME ? f : null; };
// Hide Information (Mcmd 5029): the column goes and the map takes the window; Hide Planet Info Box (5038, ⌘I): the box beside the
// selected star (shot 031's words while each is shown)
const infoOff = () => de.classList.contains('m5noinfo');
const setInfo = (on) => { de.classList.toggle('m5noinfo', !on); const a = A(); if (a && a.G) { a.resize(); a.draw(); } };
const boxOff = () => de.classList.contains('m5nobox');
const setBox = (on) => { de.classList.toggle('m5nobox', !on); const a = A(); if (a && a.G) a.draw(); };
// a game opens on the budget's first colony, the newest (FUN_1005c650, asked for star -1; seen in the running 5.0.5 in four games, 24 Dec 2026)
T.openingSel = (G, me) => { const p = G.players[me], rs = H().rules(G), L = rs.slots301 ? rs.slots301(G, p).filter(k => typeof k === 'number') : []; return L.length ? L[0] : G.stars[p.homeStar].owner === me ? p.homeStar : (H().colonies(G, me)[0] || G.stars[p.homeStar]).id; };
const LAYOUT9 = {
  // (the Apple menu: MENU 128; the page's Ho! button stands in its place, its own items after these two)
  File: [[lab('New Local Game…'), 'Game/New game…', null, null, null], [lab('Open Local Game…'), () => A().openSavedGames(), null, null, null, 'O'], [lab('Connect To Server...'), () => {}, null, null, dim], '-',
    [lab('End Turn'), clickEndTurn, null, null, () => noGame() || over(), 'T'], '-',
    [lab('Close'), () => A().quitToTitle(), null, null, noGame, 'W'], '-',
    // (Save writes the game's own file and asks nothing; only Save As… asks where: FUN_1000f514. Here a copy beside the saved games, which Open Local Game… lists, and the account's copy)
    [lab('Save'), () => { const a = A(); if (a.saveCopy()) a.save(true); }, null, null, () => noGame() || !!A().G.online, 'S'], [lab('Save As…'), () => A().exportGame(), null, null, noGame], '-',
    [lab('Quit'), 'Game/Quit to title']],
  Edit: [[lab("Can't Undo"), () => {}, null, null, dim, 'Z'], /* (MENU 130's first item as the menu shows it with nothing to undo: shot 011) */ '-', [lab('Cut'), () => {}, null, null, dim, 'X'], [lab('Copy'), () => {}, null, null, dim, 'C'], [lab('Paste'), () => {}, null, null, dim, 'V'],
    [lab('Clear'), () => {}, null, null, dim], [lab('Select All'), () => {}, null, null, dim, 'A'], '-',
    [lab('Preferences…'), 'Game/Preferences…'], [lab('Rank History…'), 'Game/Rank history…']],
  Ships: [[lab('Build Ships…'), 'Ships/Build ships at selected colony…'], '-',
    [lab('List All Fleets…'), 'Ships/List all fleets…'], [lab('Group Fleets…'), 'Ships/#4'], [lab('Dismantle Fleet'), 'Ships/#3'],
    [lab('Cancel Fleet Trip'), () => cancelTrip(), null, null, () => !tripOf()], '-',
    [lab('Scrap Ship Types…'), 'Ships/Scrap ship types…'], '-',
    [lab('Review Battle…'), () => reviewHere(), null, null, () => noGame() || !battleHere(), 'R']],
  Galaxy: [[lab('List All Explored Stars…'), 'Galaxy/List explored stars…'],
    [() => TL(sel() && sel().abandon301 ? "Don't Evacuate Planet" : 'Evacuate Planet'), () => { const a = A(); if (a.UI.sel != null && a.evacuateClick) a.evacuateClick(a.UI.sel); }, null, null, () => noGame() || over() || !mineSel(), 'E'], '-',
    [lab('Dip Into Savings…'), 'Galaxy/Dip into savings…'], '-',
    [lab('Give Money/Metal To…'), 'Galaxy/Give money or metal…'], [lab('Send Message To…'), 'Galaxy/Send a message…'], [lab('Surrender To…'), 'Galaxy/#9'], '-',
    [lab('Auto Play…'), 'Game/Auto play…'], [lab('Play One Turn For Me'), 'Game/Auto-play this turn'], '-',
    [lab('Armageddon…'), 'Galaxy/#10']],
  Window: [[lab('Message History'), () => T.m5history(), null, () => !!(document.getElementById('m5hist') && !document.getElementById('m5hist').hidden), noGame, '1'], [lab('Graph History'), () => graphWindow(), null, () => !!(document.getElementById('m5graphwin') && !document.getElementById('m5graphwin').hidden), noGame, '2'], '-',
    [() => TL(infoOff() ? 'Show Information' : 'Hide Information'), () => setInfo(infoOff()), null, null, noGame],
    [() => TL(boxOff() ? 'Show Planet Info Box' : 'Hide Planet Info Box'), () => setBox(boxOff()), null, null, noGame, 'I'],
    [lab('Zoom In'), 'View/Zoom in'], [lab('Zoom Out'), 'View/Zoom out'], '-',
    [lab('Lobby Window'), () => {}, null, null, dim, 'Y'], [lab('Pre-Start Window'), () => {}, null, null, dim], [lab('Map Window'), () => {}, null, null, dim], '-',
    [lab('Clean Up Windows'), () => { const w = document.getElementById('m5hist'); if (w) ['left', 'top', 'right', 'bottom', 'width', 'height', 'maxHeight'].forEach(k => { w.style[k] = ''; }); }, null, null, noGame]],
  Help: [[lab('About Balloon Help…'), () => {}, null, null, dim], [lab('Show Balloons'), () => {}, null, null, dim], '-', [lab('Spaceward Ho! Help'), () => A().openHelp(), null, null, null, '?']], /* (⌘? as shot 033; the two Balloon Help items are Mac OS's own, enabled there: dimmed here) */
};
// Under Mac OS X the program menu, "Spaceward Ho!", has About, Rank History, Preferences and Quit; the second menu is Game, its second command "Open…", and Edit
// ends at Select All (5.0.5 running on Tiger: private repo audit/mac-5.0.5/tiger-2026-12-25, pictures 04 to 09, 25 Dec 2026)
const aqua = () => de.classList.contains('os-macosx');
const LAYOUTX = {};
for (const m in LAYOUT9) LAYOUTX[m === 'File' ? 'Game' : m] = m === 'File' ? LAYOUT9.File.slice(0, -2).map((x, i) => (i === 1 ? [lab('Open…'), ...x.slice(1)] : x)) : m === 'Edit' ? LAYOUT9.Edit.slice(0, -3) : m === 'Help' ? LAYOUT9.Help.slice(-1) : LAYOUT9[m]; // (Help: its one item, picture 16: no Balloon Help on Mac OS X)
T.menuLayoutNow = () => (aqua() ? LAYOUTX : LAYOUT9);
T.menuLayout = LAYOUT9;
// (the menu's own word: the page's "Ho!" on OS 9, where the Apple menu stood)
function logoWord() { const l = document.querySelector('#menubar .logo'); if (!l || !de.classList.contains('m5win')) return; const w = aqua() ? 'Spaceward Ho!' : 'Ho!'; if (l.textContent !== w) l.textContent = w; }
document.addEventListener('ho-os', logoWord);
// the keys MENU 129-136 give the items the page already has (the layout's own items carry theirs above)
const KEYS = { 'New game…': 'N', 'Saved games…': 'O', 'Quit to title': 'Q', 'Build ships at selected colony…': 'B',
  'Review battle…': 'R', 'List explored stars…': 'L', 'Auto-play this turn': 'U', 'Zoom in': '=', 'Zoom out': '-' };
const DIMS = { 'Review battle…': () => !battleHere(), 'Zoom in': () => !!(A() && A().G && near(A().UI.view.s) >= CELLS.length - 1), 'Zoom out': () => !!(A() && A().G && near(A().UI.view.s) <= 0) }; // (Zoom In dimmed at the closest cell, 24: shot 031)
let M5MENUS = null, M5AGAIN = false;
T.menus = (menus, ho) => {
  M5AGAIN = !!M5MENUS; M5MENUS = menus; T.menuLayout = T.menuLayoutNow(); setTimeout(logoWord);
  // (the Apple menu, MENU 128: About Spaceward Ho!... and Rank History..., first in the Ho! menu, which stands in its place)
  if (ho && mapOn() !== null) {
    const g = (k) => (menus.Game || []).find(x => x[0] === k) || [k, () => {}], own = (word, k, key) => { const it = g(k).slice(), f = it[2]; it[0] = lab(word); it[2] = () => aqua() && (!f || (typeof f === 'function' ? !!f() : !!(A() && A().G && H().feature(A().G, f)))); it[5] = key; return it; };
    const os = (word, key) => [lab(word), () => {}, aqua, null, dim, key]; // (Mac OS X's own commands: a web page can't do them, so they are dimmed, as the Balloon Help items are)
    ho.unshift([lab('About Spaceward Ho!…'), () => aboutWindow()], own('Rank History…', 'Rank history…'), own('Preferences…', 'Preferences…', ','), ['-'], os('Services', '▸'), ['-'], os('Hide Spaceward Ho!', 'H'), os('Hide Others', '⌥⌘H'), os('Show All'), ['-'],
      own('Quit Spaceward Ho!', 'Quit to title', 'Q'), ['-']);
  }
  if (ho) { const i = ho.findIndex(x => x[0] === 'Help tips'), it = ['Chat line', chatLineTick, chatMayHide, () => A().Prefs.chatLine !== false]; if (i < 0) ho.push(it); else ho.splice(i, 0, it); }
  for (const m in menus) for (const it of menus[m]) {
    if (typeof it[0] !== 'string') continue;
    if (KEYS[it[0]]) it[5] = KEYS[it[0]];
    if (DIMS[it[0]]) it[4] = DIMS[it[0]];
  }
  // Group Fleets ⌘G and Dismantle Fleet ⌘D (MENU 133), by place: their words change with the fleet
  if (menus.Ships && menus.Ships[4]) { menus.Ships[4] = menus.Ships[4].slice(); menus.Ships[4][2] = null; menus.Ships[4][5] = 'G'; }
  if (menus.Ships && menus.Ships[3]) { menus.Ships[3] = menus.Ships[3].slice(); menus.Ships[3][4] = () => !fleetSel(); menus.Ships[3][5] = 'D'; }
};
// The map's contextual menu (FUN_100c1350, from the map's click, FUN_1008c5f0, with the Control key: a right-click here): the menu bar's own
// commands for what is selected, in this order, those that are enabled only, with the menu bar's words: Evacuate Planet (Mcmd 5018), Show /
// Hide Planet Info Box (5038); Group Fleets (5015), Dismantle Fleet (5016), Cancel Fleet Trip (5036) (5037 has no menu item, so no words: not
// shown); Review Battle (5017); Zoom In (5011), Zoom Out (5012); the separators between them (FUN_100c1520), none doubled, none at either end
// (FUN_100c0f30, FUN_100c0e00, FUN_100c0e90). The click itself selects nothing: the commands act on the selection as it is.
function ctxItem(menu, word) {
  const L = (T.menuLayout || {})[menu] || [], tw = TL(word);
  const e = L.find(x => Array.isArray(x) && (typeof x[0] === 'function' ? [tw, TL("Don't Evacuate Planet"), TL('Show Planet Info Box')].includes(x[0]()) : x[0] === tw));
  if (!e) return null;
  let it = e;
  if (typeof e[1] === 'string') { const [m, k] = e[1].split('/'), items = (M5MENUS || {})[m] || []; const i = k[0] === '#' ? +k.slice(1) : items.findIndex(x => x[0] === k); if (!items[i]) return null; it = items[i]; }
  const feat = it[2], ghost = e[4] || it[4];
  if (feat && !(typeof feat === 'function' ? feat() : true)) return null;
  if (ghost && ghost()) return null;
  return { text: typeof e[0] === 'function' ? e[0]() : e[0], fn: it[1] };
}
T.mapContextMenu = (x, y) => {
  if (!mapOn()) return false;
  document.querySelectorAll('.m5ctx').forEach(m => m.remove());
  const want = [['Galaxy', 'Evacuate Planet'], ['Window', 'Hide Planet Info Box'], '-', ['Ships', 'Group Fleets…'], ['Ships', 'Dismantle Fleet'], ['Ships', 'Cancel Fleet Trip'], '-',
    ['Ships', 'Review Battle…'], '-', ['Window', 'Zoom In'], ['Window', 'Zoom Out']];
  let rows = want.map(w => (w === '-' ? '-' : ctxItem(w[0], w[1]))).filter(Boolean);
  rows = rows.filter((r, i) => !(r === '-' && rows[i - 1] === '-'));
  while (rows[0] === '-') rows.shift(); while (rows[rows.length - 1] === '-') rows.pop();
  if (!rows.length) return true;
  const m = elx('div', 'dropdown open m5ctx'); m.setAttribute('role', 'menu');
  const close = () => { m.remove(); document.removeEventListener('pointerdown', out, true); };
  const out = (e) => { if (!m.contains(e.target)) close(); };
  for (const r of rows) {
    if (r === '-') { m.append(document.createElement('hr')); continue; }
    const b = elx('button', '', r.text); b.setAttribute('role', 'menuitem'); b.type = 'button';
    b.addEventListener('click', () => { close(); r.fn(); }); m.append(b);
  }
  document.body.append(m);
  const rc = m.getBoundingClientRect(); m.style.left = Math.min(x, innerWidth - rc.width - 4) + 'px'; m.style.top = Math.min(y, innerHeight - rc.height - 4) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', out, true));
  return true;
};
T.keyName = (k) => (/^[▸⌥]/.test(k) ? k : '⌘' + k);
T.ownOrganize = false;
T.leftoverMenu = 'Galaxy';
// (Rank History, Preferences and Quit are in one menu or another by either look, above; when the look is changed in a game, the Ho! menu has the page's own commands already)
T.covers = () => ['Galaxy/Players and alliances…', 'Game/Rank history…', 'Game/Preferences…', 'Game/Quit to title'].concat(!M5AGAIN ? [] :
  Object.keys(M5MENUS).filter(m => m !== 'Ships' && m !== 'Galaxy').flatMap(m => M5MENUS[m].map((it, i) => (m === 'Game' && (i === 1 || /^(Auto|Rank|Master|Hall|Force)/.test(it[0])) ? null : m + '/#' + i)).filter(Boolean))); // (5.0.5 sets a pact with the pop-up in its players list, above: no menu item; the page's window is not added) // (the page's game commands 5.0.5's menus lack, modern conveniences only: Galaxy, beside its Auto Play, not the Ho! menu)
T.leftoversIntoHo = () => true;
T.menuName = (name) => TL(name);
// Cancel Fleet Trip (Mcmd 5036): the selected fleet of yours, under way to another star, stays where it is
function tripOf() { const f = fleetSel(); return f && f.dest != null && f.dest !== f.star ? f : null; }
function cancelTrip() { const f = tripOf(); if (!f) return; H().cancelMove(A().G, f); const a = A(); a.save(); a.renderPanel(); a.draw(); }

// ---------- the information column ----------
// LHoIncomeView (FUN_10098654): Geneva 9; the backdrop copied from PICT 10000 (520, 337)-(717, 377) (assets/skins/mac5/incbg.png);
// three rows with their baselines at 12, 23 and 34: the label right-aligned at 52 (STR# 0x18 "Metal:", 0x19 "Savings:", 0x1a
// "Income:") and the figure 5 after it, both bold in the view's grey; savings in red (ForeColor 205) below 0; at the right,
// right-aligned 4 from the edge in plain type, the metal's change "(+ %s)" / "(- %s)", the interest "(Int: %s)" and the income's
// change, each from the player's record (+0x60, +0x4c, +0x44).
function incomeView(B) {
  const a = A(), p = a.me(), box = document.createElement('section'); box.className = 'm5inc';
  // the figures in 5.0.5's words, as the page's own box writes them (B.info: rs.interestShort, HO.totalChange): the figure, then
  // its change "(+ 1,043)" or the interest "(Int: $5,503)"
  const part = (key) => {
    const b = B && B.info && B.info.querySelector(`.kv[data-help="${key}"] b`); if (!b) return ['', ''];
    const c = b.querySelector('.chg'), all = b.textContent.trim(), chg = c ? c.textContent.trim() : '';
    let main = (c ? all.slice(0, all.length - chg.length) : all).trim(), extra = chg;
    const m = main.match(/^(.*?)\s*(\(.*\))$/); if (m) { main = m[1]; extra = m[2]; }
    return [main, extra];
  };
  const [mv, mc] = part('metal'), [sv, si] = part('savings'), [iv, ic] = part('income');
  const sav = p.savings || 0;
  const row = (y, label, value, right, red) => {
    const l = document.createElement('span'); l.className = 'lb'; l.style.top = U(y - 9); l.textContent = TL(label);
    const v = document.createElement('span'); v.className = 'vl' + (red ? ' neg' : ''); v.style.top = U(y - 9); v.textContent = value;
    const r = document.createElement('span'); r.className = 'rt'; r.style.top = U(y - 9); r.textContent = right;
    box.append(l, v, r);
  };
  row(12, 'Metal:', mv, mc);
  row(23, 'Savings:', sv, si, sav < 0);
  row(34, 'Income:', iv, ic);
  return box;
}
// LHoBarControl (FUN_1008aff4), PPob 136's two: 'TBAR' (type 1: on the backdrop PICT 10000 (520, 377)-(717, 464), bars at most 133
// long, left space 64) and 'PBAR' (type 2: on white, at most 115, left space 63, its own scroll bar). Rows from y 5, each bar 7 high
// with 7 between; the label right-aligned 2 before the bars, its baseline 7 down; a black line down the bars' left edge; at each
// tenth of the scale a 3-pixel black tick at the top and a light line (pen mode addOver) down to the last row. A bar is painted in
// its colour blended (OpColor 50000) with what is under it, two lines of its light shade above it, two of its dark below and at its
// right. In 'PBAR' a black line separates Savings and Tech from the colonies, and a colony being evacuated shows "Evacuating"
// over its bar, which stays without its light and dark lines (the text at left + 3; seen in the running 5.0.5).
// The colours (FUN_10089750, CONFIRMED 13 Dec 2026): the table _DAT_100ef770 points to (PEF data 0x23788) holds, 6 bytes an entry,
// red +0xc (0xdd6b, 0x08c2, 0x06a2), green +0x12 (0x1f21, 0xb793, 0x1431), blue +0x18 (0, 0, 0xd400), and Savings' two oranges
// +0x66 (0xffff, 0x85a6, 0x12ca) and +0x6c (0xffff, 0x557a, 0x0001). A colony's kind (its record's +0x15, set each turn by
// FUN_10077200): blue when its terraforming is done (+2 is -1); else, when its mining is done (+4 is -1), green, or red when its
// gravity ratio (the remake's hab gR, star +0xe against home +0x66) passes 256; else a mix, (blue x Mine + (green, or red past 256)
// x Terraform) / 1,000, the two shares per mille. Savings: (+0x6c x its share + +0x66 x (1,000 - share)) / 1,000. RGB2HSV gives the
// fill; the light shade halves its saturation, the dark its value; FUN_1008aff4 paints each through HSV2RGB in pen mode blend with
// OpColor 50000, so over the white (65535 - 50000) / 65535 of white shows through. Checked against shot 034 and 143 (Kamino green,
// Rho blue, Proxima red, Savings at a share of 219): the same to 1 level once the screenshots' display profile is taken off (Jake's
// shots carry Apple's display profile, P3; their crops kept its numbers: docs/status-505.md, item 18). Tech's colours (read 15 Dec 2026
// from the machine code, 0x10089778-0x100897b0 and the -1 case): no table entry, an HSV of its own, saturation and value 65535, the hue
// 65535 - 15 x the row's share in 'TBAR' (+0xe4 = 1: each technology's per mille of the research budget) and 65535 - 20 x the share
// in 'PBAR' (the Tech row, per mille of the budget); the share is the control's own (vtable +0x22c, the decompile's garbled
// FUN_100de420(param_1, param_2)). So they redden as the share falls. Checked in the OS 9 run (claude-check/mac505-os9-03-main.png):
// its Tech row is hue 60507, a share of 251, and Savings' orange a share of 659 (with Cassidy's 90, the 1,000); its technology rows,
// over TBAR's blue, a share near 167 (a sixth), Radical's less. Shot 034's magenta Tech is a share near 550.
const BAR_RGB = { red: [0xdd6b, 0x08c2, 0x06a2], green: [0x1f21, 0xb793, 0x1431], blue: [0, 0, 0xd400], sav0: [0xffff, 0x85a6, 0x12ca], sav1: [0xffff, 0x557a, 0x0001] };
function barShades(c16) {
  const [r, g, b] = c16.map(x => x / 65535), mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx, s0 = mx ? (mx - mn) / mx : 0;
  let h = 0;
  if (mx > mn) { const d = mx - mn; h = mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d; h = ((h / 6) % 1 + 1) % 1; }
  const rgb = (hh, ss, vv) => { const i = Math.floor(hh * 6), f = hh * 6 - i, p = vv * (1 - ss), q = vv * (1 - ss * f), t = vv * (1 - ss * (1 - f));
    return [[vv, t, p], [q, vv, p], [p, vv, t], [p, q, vv], [t, p, vv], [vv, p, q]][i % 6]; };
  const w = 50000 / 65535, css = (c) => `rgba(${c.map(x => Math.round(x * 255)).join(',')},${w})`;
  return { bf: css(rgb(h, s0, v)), bl: css(rgb(h, s0 / 2, v)), bd: css(rgb(h, s0, v / 2)) };
}
const setShades = (r, c16) => { const x = barShades(c16); r.style.setProperty('--bf', x.bf); r.style.setProperty('--bl', x.bl); r.style.setProperty('--bd', x.bd); };
// a hue (0-65535, the Mac's SmallFract) at full saturation and value, as 16-bit RGB
const hueRGB = (h16) => { const h = h16 / 65536, i = Math.floor(h * 6), f = h * 6 - i;
  return [[1, f, 0], [1 - f, 1, 0], [0, 1, f], [0, 1 - f, 1], [f, 0, 1], [1, 0, 1 - f]][i % 6].map(x => Math.round(x * 65535)); };
const per1000 = (x) => Math.max(0, Math.min(1000, Math.round((x || 0) * 1000)));
// (the blend, OpColor 50000, is the shades' own opacity: over the white, and over PICT 10000's blue in 'TBAR'.) A hue's light shade halves its saturation, its dark halves its value, as barShades.
function setShadesOver(r, h16) {
  setShades(r, hueRGB(h16));
}
const TECH_NAMES = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini', 'Radical'];
function techBars(B) {
  const box = document.createElement('section'); box.className = 'm5tech m5bars';
  const tb = B && B.tech; if (!tb) return box;
  const p = A().me(), lv = p.tech || {};
  const levels = [lv.range, lv.speed, lv.weapons, lv.shields, lv.mini], ta = p.talloc || {}, tents = (B && B.tents) || [];
  [...tb.querySelectorAll('.barrow')].forEach((r, i) => {
    r.classList.add('m5row'); r.style.top = U(5 + 14 * i);
    const k = tents[i] ? tents[i].key : HO.TECHS[i];
    setShadesOver(r, 65535 - 15 * per1000(ta[k]));
    const l = r.querySelector('.blabel'); if (l) { const n = TECH_NAMES[i] || l.textContent; l.textContent = TL(n); if (i === 5) l.style.paddingRight = U(3); /* (a space after it) */ if (i < 5 && levels[i] != null) { const lv = document.createElement('span'); lv.setAttribute('translate', 'no'); lv.textContent = ' (' + Math.floor(levels[i]) + ')'; l.append(lv); } }
    box.append(r);
  });
  wholeBars(box, 133, 'tech');
  box.append(ticks(133, 64, 87, 'tech')); // (cut by the view's foot)
  return box;
}
// the ten ticks: FUN_1008aff0 draws them at the bar's left + FUN_100896a0(100, 200 ... 1,000), the last pixel whose entry in the
// control's table (+0xf4, built by FUN_100895a0: each pixel i of the bar's width w holds the scale's value at i / w, the last 1,000)
// is not above the value. Matched to the pixel in the OS 9 run (private audit/mac-5.0.5/claude-check/mac505-os9-03-main.png, 9 Dec
// 2026): budget 33, 52, 66 ... 115 from the left, technology 38, 61, 77 ... 133. (They had been read from the classic panel's grid,
// which the budget box no longer found once its rows had moved, so its lines were evenly spaced.)
// a share's length in whole pixels on that same table (FUN_100896a0), for a bar's fill as the panel draws it and as it is dragged
function pixelOf(width, kind) { const sc = H().barScale(A().G, kind), at = (i) => i >= width ? 1000 : sc.toValue(i / width); return (v) => { let i = 1; for (; i <= width; i++) if (v < at(i)) return i - 1; return width; }; }
function wholeBars(box, width, kind) { const px = pixelOf(width, kind); box.querySelectorAll('.barrow .fill').forEach(f => { f._px = (v) => { const n = Math.round(v * 1000); return U(n < 1 ? 0 : px(n)); }; const t = f.closest('.track'); if (t && t._v != null) f.style.width = f._px(t._v); }); }
function ticks(width, left, bottom, kind) {
  const tk = document.createElement('div'); tk.className = 'm5ticks'; tk.setAttribute('aria-hidden', 'true'); tk.style.left = U(left); tk.style.width = U(width); if (bottom) tk.style.height = U(bottom); else tk.style.bottom = '0';
  const g = A().G, gr = H().rules(g).barGrid, n = (gr && gr.n) || 10;
  const pixel = pixelOf(width, kind);
  for (let k = 1; k <= n; k++) { const t = document.createElement('i'); t.style.left = U(pixel(Math.round(1000 * k / n))); tk.append(t); }
  return tk;
}
function budgetBars(B) {
  const a = A(), g = a.G, p = a.me();
  const box = document.createElement('section'); box.className = 'm5budget m5bars';
  const bb = B && B.budget; if (!bb) return box;
  const rows = [...bb.querySelectorAll('.barrow')], ents = B.ents || [];
  const top = [], cols = [];
  rows.forEach((r, i) => {
    const e = ents[i]; if (!e) return;
    r.classList.add('m5row');
    if (e.key === 'savings') {
      r.classList.add('sav'); top.unshift(r);
      const sh = Math.max(0, Math.min(1000, Math.round(((p.budget && p.budget.savings) || 0) * 1000)));
      setShades(r, BAR_RGB.sav1.map((v, k) => Math.trunc((v * sh + BAR_RGB.sav0[k] * (1000 - sh)) / 1000)));
      return;
    }
    if (e.key === 'tech') { r.classList.add('tech'); top.push(r); setShades(r, hueRGB(65535 - 20 * per1000(p.budget && p.budget.tech))); return; }
    const st = g.stars[e.star]; if (!st) return;
    // (a click on the name, left of the bar, selects the planet and brings it to the middle: FUN_1008a7a0's 0x1771, FUN_1008c0e0; seen in the
    // running 5.0.5, 24 Dec 2026)
    r.addEventListener('click', (ev) => { if (ev.clientX >= r.getBoundingClientRect().left + 62 * (M5.s || 1) || (ev.target.closest && ev.target.closest('.track'))) return; const a = A(); if (a.UI.sel !== st.id) { a.UI.sel = st.id; a.UI.selFleet = null; } a.centerOn(st.id); a.renderPanel(); a.draw(); });
    const inc = Math.round(H().planetIncome(g, p, st));
    if (inc < 0) r.classList.add('losing');
    const tf = Math.abs(H().seenT(p, st) - 72) <= 0.5, mf = !(st.metal > 0);
    // the colony's Terraform and Mine shares (per mille, -1 done): the ruleset's record, or for a version without one (1.2, 2.0, the
    // remake's own) done from the planet as seen, the split from its terraform share
    const rs = H().rules(g);
    let T, M;
    if (rs.bars) [T, M] = rs.bars(st);
    else { const t = st.terra == null ? 0.5 : st.terra; T = tf ? -1 : Math.round(1000 * t); M = mf ? -1 : 1000 - (T < 0 ? 0 : T); }
    const gR = rs.hab ? rs.hab(p, st).gR : (() => { const a = Math.max(1, Math.round(p.homeG * 100)), b = Math.max(1, Math.round(st.g * 100)); return Math.trunc(Math.max(a, b) * 100 / Math.min(a, b)); })();
    const base = gR < 257 ? BAR_RGB.green : BAR_RGB.red;
    setShades(r, T === -1 ? BAR_RGB.blue : M === -1 ? base
      : BAR_RGB.blue.map((v, k) => Math.trunc((v * Math.max(0, M) + base[k] * Math.max(0, T)) / 1000)));
    if (st.abandon301 || st.abandon) { r.classList.add('evac'); if (tf && mf) r.classList.add('done'); const tr = r.querySelector('.track'); if (tr) tr.dataset.evac = TL('Evacuating'); }
    // a colony with nothing left to terraform or mine: its income in place of the bar, at left + 3, blue, or red while it loses money
    // (FUN_1008aff4's second pass: the row's text in the row's colour; shot 090: "Kamino $27,414", "Alhafera ($5,697)")
    else if (tf && mf) { r.classList.add('txt'); const tr = r.querySelector('.track'); if (tr) tr.dataset.evac = A().money(inc); }
    cols.push(r);
  });
  // (the colonies in the order of the program's own record, the newest first: seen in the running 5.0.5 in four games, 24 Dec 2026)
  { const rs = H().rules(g), O = rs.slots301 ? rs.slots301(g, p) : null; if (O) { const at = (r) => { const i = O.indexOf(+(ents[rows.indexOf(r)] || {}).star); return i < 0 ? 999 : i; }; cols.sort((x, y) => at(x) - at(y)); } }
  // Savings and Tech stay put above the line; the colonies scroll below it, with Platinum's bar at the right from 2 below the line to
  // the foot (shot 143: the bar's black line at the column's 181, from the line + 2 down, both arrows at the foot, the thumb with its grip)
  const inner = document.createElement('div'); inner.className = 'm5binner';
  inner.append(ticks(115, 63, cols.length ? 41 + 14 * cols.length : 0, 'budget')); // (the axis and the grid stop 7 below the last bar's own 7: FUN_1008aff4)
  top.forEach((r, i) => { r.style.top = U(5 + 14 * i); inner.append(r); });
  const line = document.createElement('i'); line.className = 'm5sep'; line.style.top = U(5 + 14 * 2); inner.append(line);
  const scr = document.createElement('div'); scr.className = 'm5bscr'; scr.style.top = U(5 + 14 * 2 + 1);
  cols.forEach((r, i) => { r.style.top = U(6 + 14 * i); scr.append(r); });
  const pad = document.createElement('i'); pad.className = 'm5bpad'; pad.style.top = U(6 + 14 * cols.length); scr.append(pad);
  const bar = document.createElement('div'); bar.className = 'm5sb v m5bsb off'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>'; bar.style.top = U(5 + 14 * 2 + 1);
  barFor(scr, bar, () => 14 * (M5.s || 1));
  inner.append(scr, bar);
  wholeBars(inner, 115, 'budget');
  box.append(inner);
  return box;
}
// LHoPlayerListView (PPob 136 'plvw', 180 wide, in a scrolling view 197 x 131 bound to the window's foot): one row of 24 a player,
// the face (the hat as the map draws it), the name, and the relation pop-up (Myself, or Enemy / Ally / Best Buddy) at the right;
// a tick before a player whose turn is in (the computers' always, in a local game: shot 008). The pop-up sets the pact as the
// Alliances window does (HO.setPact).
function playersList() {
  const a = A(), g = a.G, me = a.me();
  const box = document.createElement('section'); box.className = 'm5players';
  const list = document.createElement('div'); list.className = 'm5plist';
  const rs = H().rules(g), pacts = !!(rs.alliances !== false && g.opts && g.opts.alliances !== false), buddies = !!(H().isBuddy);
  const START = ['Outpost', 'Barren', 'Backward', 'Normal', 'Advanced', 'Thriving', 'Abundant'], mine = a.me(), has = (q, k, x) => (q[k] || []).includes(x);
  for (const p of (rs.playerOrder || H().RULESETS.original.playerOrder)(g)) {
    const out = !p.alive && !p.surrendered; // (an eliminated player stays in the list, the X over its icon: FUN_100a59f4, player +0x34)
    const row = document.createElement('div'); row.className = 'm5prow' + (out ? ' out' : '');
    // the tick (FUN_100a59f4): every computer; a human once out of the game (+0x34) or done with his turn (his bit of +0x204 clear)
    const done = !p.human || out || p.id !== a.ME && p.turnDone;
    const ck = document.createElement('span'); ck.className = 'ck'; ck.textContent = done ? '√' : '';
    // the icon (FUN_100a59f4): a 20 x 20 cell of PICT 10000's player strip at (422, 14) (assets/skins/mac5/players.png, white transparent,
    // as CopyBits' transparent mode over the list's white): column 0 a man, 1 a woman (+0x28); the row the player's hat (+0x8d), the
    // white hat (row 16) for yourself; an eliminated player's X (422, 371) over it
    const im = document.createElement('span'); im.className = 'face m5pic'; im.setAttribute('aria-hidden', 'true');
    const prow = p.id === a.ME || p.face == null ? 16 : outRow(p.face), pcol = p.female ? 1 : 0;
    im.style.backgroundPosition = `${U(-21 * pcol)} ${U(-21 * prow)}`;
    if (out) { const x = document.createElement('span'); x.className = 'm5picx'; im.append(x); }
    // a human who has ended his turn: his icon under a grey veil (the game's mask +0x204, the remake's turnDone)
    if (p.human && p.id !== a.ME && p.turnDone) im.classList.add('veil');
    // the pact faces (FUN_100a59f4 / FUN_100a5fa4: view +0x104 / +0x114, from the players' Ally and Best Buddy marks, +0x110c / +0x110e):
    // a smile where he has marked you and you have not marked him (an offer), a frown where you have marked him and he has not; players still in only
    const wantsOf = (x, y, k) => { const q = g.players[x]; return !!(q && q[k] && q[k].includes(y)); };
    let face = null;
    if (!out && p.id !== a.ME) for (const k of ['allies', 'buddies']) { const his = wantsOf(p.id, a.ME, k), mine2 = wantsOf(a.ME, p.id, k); if (his && !mine2) face = face || 'smile'; else if (!his && mine2) face = face || 'frown'; }
    const pf = document.createElement('span'); pf.className = 'm5pact' + (face ? ' ' + face : ''); pf.setAttribute('aria-hidden', 'true');
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = p.name;
    const pop = document.createElement('select'); pop.className = 'm5pop'; pop.setAttribute('aria-label', TL('Relation with') + ' ' + p.name);
    // the items (FUN_100a5fa4; seen in the running 5.0.5, 24 Dec 2026): by the pact that holds this turn, "!" where he has asked; the one showing is what you
    // have asked for. Below, in grey: "Start: %s", a computer's "IQ: %d", and your own or a best buddy's home, its gravity and temperature against yours
    const bud = p.id !== a.ME && pacts && buddies && H().isBuddy(g, a.ME, p.id), ally = p.id !== a.ME && pacts && H().isAllied(g, a.ME, p.id);
    const items = p.id === a.ME ? ['Myself'] : bud ? ['Buddies', 'Only Ally'] : ally ? [...(buddies ? [has(p, 'buddies', a.ME) ? 'Buddy!' : 'Buddy?'] : []), 'Allies', 'Declare War'] : [...(pacts ? [has(p, 'allies', a.ME) ? 'Ally!' : 'Ally?'] : []), 'Enemy'];
    const shows = () => (p.id === a.ME ? 'Myself' : has(mine, 'buddies', p.id) && (bud || ally && buddies) ? items[0] : bud ? 'Only Ally' : has(mine, 'allies', p.id) ? (ally ? 'Allies' : pacts ? items[0] : 'Enemy') : items[items.length - 1]);
    for (const t of items) pop.append(new Option(TL(t), t));
    const grey = (t) => { const o = new Option(t, ''); o.disabled = true; pop.append(o); }, line = () => pop.append(document.createElement('hr'));
    const rank = p.startRank || (p.start ? ['outpost', 'barren', 'backward', 'normal', 'advanced', 'thriving', 'abundant'].indexOf(p.start) + 1 : 0);
    if (rank || !p.human) line(); if (rank) grey(TL('Start:') + ' ' + TL(START[rank - 1])); if (!p.human && g.opts && g.opts.iqNum) grey(TL('IQ:') + ' ' + g.opts.iqNum);
    if ((p.id === a.ME || bud) && p.homeG && mine.homeG) { const gr = Math.trunc(Math.round(p.homeG * 100) * 100 / Math.round(mine.homeG * 100)); line(); grey(`${Math.trunc(gr / 100)}.${String(gr % 100).padStart(2, '0')}G, ${a.degF(72 + (p.homeT - mine.homeT))}`); }
    pop.value = shows();
    if (p.id !== a.ME) {
      if (!pacts || over()) pop.disabled = true;
      pop.addEventListener('change', () => {
        const v = pop.value;
        if (a.turnLock && a.turnLock('alliances')) { pop.value = shows(); return; } // (FUN_100a5530: a beep, player byte +4 set)
        // (FUN_100a5530: each item sets or clears one mark; "Allies" takes back a best-buddy mark first, and "Declare War" leaves one standing)
        const set = (k, on) => { const l = (mine[k] || []).filter(x => x !== p.id); if (on) l.push(p.id); mine[k] = l; };
        if (/^Budd/.test(v)) set('buddies', true); else if (v === 'Only Ally') set('buddies', false); else if (v === 'Allies') { if (has(mine, 'buddies', p.id)) set('buddies', false); else set('allies', true); } else if (/^Ally/.test(v)) set('allies', true); else set('allies', false);
        a.save(); a.renderPanel(); a.draw();
      });
    }
    row.append(ck, im, nm, pf, pop);
    list.append(row);
  }
  // its own Platinum bar at the right, the full height (shot 143: grey arrows and no thumb while the players fit)
  const bar = document.createElement('div'); bar.className = 'm5sb v m5bsb off'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>';
  barFor(list, bar);
  box.append(list, bar);
  // (the panel is made again at every change: the list goes back to where it was, 30 Dec 2026; another game's starts at its top)
  const id = [g.rules, g.seed, g.name].join(); if (id !== PLISTG) { PLISTG = id; PLISTY = 0; }
  const y0 = PLISTY; let set = false;
  requestAnimationFrame(() => { set = true; if (y0 && list.isConnected) list.scrollTop = y0; });
  list.addEventListener('scroll', () => { if (set && list.isConnected && list.clientHeight) PLISTY = list.scrollTop; }, { passive: true });
  return box;
}
let PLISTY = 0, PLISTG = null;
// LHoGraphView (FUN_100ba580): the column's ('grvw', 197 x 90 at the window's foot, ten bevel buttons 18 x 18 at (3 + 19 i, 70)) and the
// Graph History window's (PPob 138, 600 x 320, buttons 52 x 52 along its foot). Black axes at the left and the foot with a tick at each
// tenth; fewer than two records: "No Graph Information Available" (STR# 6001.48) at (axis + 10, the middle + 5). The buttons choose the
// line (PICT 9000-9009: the remake's m9000-m9009): Money, Metal, Savings (the window: Ship Money), Ship Power, then Rank, Range, Speed,
// Weapons, Shields and Mini against the other players, one line for each player still in, in the players' colours. In the window the
// years under the foot's ticks. The records are the engine's history (p.hist: inc, hx.met, hx.sav, hx.pw, hx.rk, hx.tr). (The line
// colours and the exact margins: from the shots, not yet read in the routine's second half.)
const GRAPH_HINTS = ['Income', 'Metal', 'Savings', 'Ship Power', 'Rank vs. Other Players', 'Range vs. Other Players', 'Speed vs. Other Players', 'Weapons vs. Other Players', 'Shields vs. Other Players', 'Mini vs. Other Players'];
// LHoGraphView (FUN_100ba580, its maximums FUN_100bb4f0, its constructor FUN_100ba160) draws the player's own history only (the record list
// at player +0x1188, FUN_1007a7a0 adds one a year: the year, income, metal, savings, ship power, then the rank and the five technologies as
// shares of 100 of the players still in: the engine's p.hist, hx.rk and hx.tr, the same rule). The ten bevel buttons toggle (behaviour
// 0x100): each line has its own flag, the column's at prefs +0x1f4.., the window's at +0x1fe.. (FUN_10072490: Income, Savings, Weapons and
// Shields on), so several lines show at once. Colours: the data section's table at TOC -0x6540 (0x29154), 6 bytes a line, read from the
// program. Money, metal, savings and ship power are scaled to a maximum the view keeps, starting at 100,000 / 100,000 / 1,000,000 / 10,000
// and stepped up by as much until it covers every record (FUN_100bb4f0 leaves out the fifth record, as it does); rank to 100; the
// technologies' shares to the height. The years: the first record's to the last's + 10; in the column a span under 1,001 years is made
// 1,000, a longer one the last 990. In the window each line is drawn first in light grey a pixel down and right (the palette's entry 22),
// the lines' maximums are written down the left of the axis in their colours ("$" before money and savings; not rank's), the two years
// under the end ticks, and each player out of the game is shown at the year he went out (his icon with the X, as the players list).
const GRAPH_RGB = ['rgb(0,173,40)', 'rgb(107,107,107)', 'rgb(107,255,107)', 'rgb(140,23,189)', 'rgb(217,217,89)', 'rgb(0,0,235)', 'rgb(255,156,0)', 'rgb(48,48,48)', 'rgb(0,255,255)', 'rgb(255,0,0)'];
const GRAPH_MAX0 = [100000, 100000, 1000000, 10000, 100], GRAPH_STEP = [100000, 100000, 1000000, 10000, 0];
const GRAPH = { on: { col: [0, 2, 7, 8], win: [0, 2, 7, 8] }, max: { col: GRAPH_MAX0.slice(), win: GRAPH_MAX0.slice() } };
try { const v = JSON.parse(localStorage.getItem('ho5.m5graph') || 'null'); if (v && Array.isArray(v.col) && Array.isArray(v.win)) GRAPH.on = v; } catch (e) {}
const graphSave = () => { try { localStorage.setItem('ho5.m5graph', JSON.stringify(GRAPH.on)); } catch (e) {} };
const valueOf = (rec, i) => { if (!rec) return null; const hx = rec.hx || {}; return i < 5 ? [rec.inc, hx.met, hx.sav, hx.pw, hx.rk][i] : (hx.tr ? hx.tr[i - 5] : null); };
const PLAYERS_IMG = new Image(); PLAYERS_IMG.src = 'assets/skins/mac5/players.png';
function drawGraph(cv, W, H, big) {
  const a = A(), g = a.G, x = cv.getContext('2d'), z = (M5.s || 1) * (window.devicePixelRatio || 1), set = big ? 'win' : 'col';
  cv.width = W * z; cv.height = H * z; x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = false;
  // FUN_100ba580: a view 200 or more wide (the window) is inset 80 left, 20 right, 75 below; the column's as its constructor sets it,
  // 0 at the sides and the top and 20 below (its foot at 70). Pen 1 pixel, QuickDraw's lines: Line(n) covers n + 1. The left axis from the
  // top to the foot, the foot axis; the column's a line along its top too. Ticks at each tenth: on the left axis (bottom - i (bottom - top - 1)
  // / 10) 2 long (odd i) or 4 (even), the window's 4 or 6; along the foot (left + i (right - left) / 10) 2 up, the window's 4.
  const L = big ? 81 : 0, T0 = big ? 1 : 0, R = W - (big ? 21 : 0), B = H - (big ? 76 : 20), /* (the window's is a pixel in all round: the running 5.0.5, 24 Dec 2026) */ hh = B - T0 - 1, ww = R - L;
  x.fillStyle = '#000'; const px1 = (X, Y, w, h) => x.fillRect(X, Y, w, h);
  px1(L, B - hh, 1, hh + 1); px1(L, B, ww + 1, 1); if (!big) px1(L, T0, ww + 1, 1);
  for (let i = 1; i <= 10; i++) { px1(L, B - Math.trunc(i * hh / 10), (i % 2 ? 1 : 3) + (big ? 2 : 0) + 1, 1); px1(L + Math.trunc(i * ww / 10), B - 1 - (big ? 3 : 1), 1, (big ? 3 : 1) + 1); }
  const say = (t, X0, Y0, c) => { if (big) { x.fillStyle = '#fff'; x.fillText(t, X0 + 1, Y0 + 1); } x.fillStyle = c; x.fillText(t, X0, Y0); }; // (white a pixel down and right, then the words)
  const me = a.me(), hist = (me.hist || []).filter(r => r && r.hx);
  x.font = '9px "M5 Geneva 9", Geneva, "Lucida Grande", Verdana, sans-serif'; x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
  if (hist.length < 2) { x.fillText(TL('No Graph Information Available'), L + 10, Math.trunc((T0 + B) / 2) + 5); return; }
  let y0 = hist[0].y, y1 = hist[hist.length - 1].y + 10;
  if (!big) { if (y1 - y0 < 1001) y1 = y0 + 1000; else y0 = hist[hist.length - 1].y - 990; }
  const k = Math.trunc(ww * 100 / (y1 - y0)), X = (yr) => L + Math.trunc(k * (yr - y0) / 100);
  for (const yr of [y0, y1]) { const tx = yr === y1 ? R : X(yr); px1(tx, B - 2, 1, 5); if (big) { say(String(yr), tx - Math.trunc(Math.round(x.measureText(String(yr)).width) / 2), B + 12, '#000'); } }
  // the maximums (FUN_100bb4f0: the view keeps them; they only grow)
  const mx = GRAPH.max[set];
  for (let i = 0; i < 5; i++) hist.forEach((r, n) => { if (n === 4) return; const v = valueOf(r, i) || 0; while (GRAPH_STEP[i] > 0 && mx[i] < v) mx[i] += GRAPH_STEP[i]; });
  const on = GRAPH.on[set], inRange = (r) => r.y >= y0 && r.y <= y1;
  // (whole pixels, as QuickDraw's pen: no smoothing)
  const seg = (xa, ya, xb, yb) => { const dx = Math.abs(xb - xa), dy = Math.abs(yb - ya), n = Math.max(dx, dy); for (let q = 0; q <= n; q++) x.fillRect(Math.round(xa + (xb - xa) * q / (n || 1)), Math.round(ya + (yb - ya) * q / (n || 1)), 1, 1); };
  const line = (i, colour, dx) => { x.fillStyle = colour; let last = null;
    for (const r of hist) { if (!inRange(r)) continue; const v = valueOf(r, i); if (v == null) continue;
      const yy = i < 5 ? B - Math.trunc(v * hh / mx[i]) : B - Math.trunc(v * hh / 100);
      const at = [X(r.y) + dx, yy + dx]; if (last) seg(last[0], last[1], at[0], at[1]); last = at; } };
  for (let i = 0; i < 10; i++) {
    if (!on.includes(i)) continue;
    if (big && i < 4) { x.fillStyle = GRAPH_RGB[i]; const t = (i === 0 || i === 2 ? '$' : '') + Number(mx[i]).toLocaleString('en-US'); say(t, L - 5 - Math.round(x.measureText(t).width), T0 + 11 + 12 * i, GRAPH_RGB[i]); }
    if (big) line(i, 'rgb(226,226,226)', 1);
    line(i, GRAPH_RGB[i], 0);
  }
  // the players out of the game, at the year each went out (the window only)
  if (big && PLAYERS_IMG.complete && PLAYERS_IMG.width) {
    const outs = g.players.filter(q => q.outYear505).sort((p1, p2) => p1.outYear505 - p2.outYear505), n = g.players.length;
    outs.forEach((q, j) => { const cx = X(q.outYear505), cy = n === 1 ? B - Math.trunc(hh / 2) : B - hh + j * Math.trunc(hh / Math.max(1, n - 1)) + 7;
      const row = q.id === a.ME || q.face == null ? 16 : outRow(q.face), col = q.female ? 1 : 0;
      x.drawImage(PLAYERS_IMG, col * 21, row * 21, 20, 20, cx - 10, cy - 10, 20, 20); x.drawImage(PLAYERS_IMG, 0, 357, 20, 20, cx - 10, cy - 10, 20, 20); });
  }
}
// Help Tags (read 14 Dec 2026): PPob 136 and 138 give each graph button a help-tag attachment ('hatt', made by FUN_100bfc70) with its
// words, the buttons' only ones; nothing else in 5.0.5 has a tag. The mouse tracker (FUN_100bfa00 / FUN_100bfab4, at each event) sends
// the pane under the mouse 0x3b6 when it comes in, 0x3b7 while it stays (moving or not) and 0x3b8 when it goes (FUN_100bfce0):
// coming in, the tag is due 30 ticks (half a second) on, or at once within 120 ticks (2 seconds) of leaving any tagged pane
// (FUN_100bfd40); staying, it shows once it is due (FUN_100bfe00); going, it goes and the 2 seconds start (FUN_100bfda0, FUN_100bff80).
// Shown only on Mac OS X (Gestalt 'sysv' above 0xfff, FUN_100bfe60: HMDisplayTag, a Carbon Help Tag): here, the Aqua look. The tag
// sits outside the button's top, aligned with its left (tagSide 1, kHMOutsideTopScriptAligned). Its dress (a pale yellow box, Lucida
// Grande) is Mac OS X's as no capture shows it: inferred, like the rest of the Aqua look. A click is left to the tag as the program's
// code leaves it (Mac OS X's own Help Manager may close it on a click; not known).
const TAG = { el: null, at: null, timer: 0, recent: 0 };
function tagHide() { clearTimeout(TAG.timer); if (TAG.el) TAG.el.hidden = true; TAG.at = null; }
function tagShow(b, text) {
  if (!b.isConnected) return;
  if (!TAG.el) { TAG.el = document.createElement('div'); TAG.el.className = 'm5tag'; TAG.el.setAttribute('role', 'tooltip'); document.body.append(TAG.el); }
  TAG.el.textContent = text; TAG.el.hidden = false; TAG.at = b;
  const r = b.getBoundingClientRect(), h = TAG.el.getBoundingClientRect().height;
  TAG.el.style.left = Math.max(0, r.left) + 'px'; TAG.el.style.top = Math.max(0, r.top - h - 2) + 'px';
}
function helpTag(b, text) {
  b.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !de.classList.contains('os-macosx')) return;
    clearTimeout(TAG.timer); TAG.timer = setTimeout(() => tagShow(b, text), Date.now() < TAG.recent ? 0 : 500);
  });
  b.addEventListener('pointerleave', () => { tagHide(); TAG.recent = Date.now() + 2000; });
}
function graphButtons(big, onPick) {
  const bar = document.createElement('div'); bar.className = big ? 'm5gbtnsbig' : 'm5gbtns'; const set = big ? 'win' : 'col';
  GRAPH_HINTS.forEach((h, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'm5bevel' + (GRAPH.on[set].includes(i) ? ' on' : ''); const words = TL(big && i === 0 ? 'Money' : big && i === 2 ? 'Ship Money' : h); b.setAttribute('aria-label', words); helpTag(b, words); b.setAttribute('aria-pressed', String(GRAPH.on[set].includes(i)));
    const im = document.createElement('img'); im.alt = ''; b.append(im);
    // (the column's small buttons: PICT 9900-9909, not the window's 9000-9009. 9900-9908 are 32 x 14 slices of one strip, each masked to its
    // 14 x 14 icon 6 from the left (opcode 0x9b's region; assets/skins/mac5/g99xx.png, the region applied); the button centres the 32 pixels
    // in its inside (16 x 16), so the icon sits at (-1, 2) and its first two columns are cut, as shot 008's last rows show. 9909 is 14 wide: (2, 2).)
    if (big) { im.src = `assets/skins/mac5/b900${i}.png`; /* (PICT 9000-9009 through their own mask regions, opcode 0x9b; 9005 has none: its white square shows, shot 032) */ im.onload = () => { im.style.width = U(im.naturalWidth); im.style.height = U(im.naturalHeight); im.style.left = U(Math.trunc((52 - im.naturalWidth) / 2)); im.style.top = U(Math.trunc((52 - im.naturalHeight) / 2)); }; } else { im.src = `assets/skins/mac5/g990${i}.png`; im.className = 'm5g99'; im.style.left = U(i === 9 ? 1 : -2); }
    b.addEventListener('click', () => { const L = GRAPH.on[set], at = L.indexOf(i); if (at >= 0) L.splice(at, 1); else L.push(i); graphSave(); onPick(); }); bar.append(b); });
  return bar;
}
const toggles = (box, set) => box.querySelectorAll('.m5bevel').forEach((b, i) => { const on = GRAPH.on[set].includes(i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
function graphView() {
  const box = document.createElement('section'); box.className = 'm5graph';
  const cv = document.createElement('canvas'); cv.className = 'm5gcv'; box.append(cv);
  const redraw = () => { drawGraph(cv, 197, 90, false); toggles(box, 'col'); };
  box.append(graphButtons(false, () => { redraw(); }));
  requestAnimationFrame(redraw);
  return box;
}
// Graph History (PPob 138: a floating window 600 x 320; Window > Graph History, ⌘2)
// (whether each floating window is open is kept in the program's preferences, over a quit and into the next game, as its place is: the
// running 5.0.5, 24 Dec 2026. A new copy of it opened with the Message History showing.)
const OPEN5 = { hist: true, graph: false };
try { Object.assign(OPEN5, JSON.parse(localStorage.getItem('ho5.m5open') || 'null') || {}); } catch (e) {}
const keepOpen = (k, v) => { OPEN5[k] = v; try { localStorage.setItem('ho5.m5open', JSON.stringify(OPEN5)); } catch (e) {} };
// (the floating window pressed, or just opened, comes before the other)
const toFront5 = (w) => { for (const id of ['m5hist', 'm5graphwin']) { const o = document.getElementById(id); if (o) o.classList.toggle('m5front', o === w); } };
// the panel drawn anew (a game opened, a turn ended): the window with it, open if it was left open
function graphFollow() {
  const a = A(), w = document.getElementById('m5graphwin'), now = a.G ? [a.G.gameId, a.G.year].join() : null;
  if (!OPEN5.graph || !now) { if (w) w.hidden = true; return; }
  if (!w || w.hidden) graphWindow(); else if (w._at !== now) w.redraw();
  const g = document.getElementById('m5graphwin'); if (g) g._at = now;
}
function graphWindow() {
  const wrap = document.getElementById('main'); if (!wrap) return;
  let w = document.getElementById('m5graphwin');
  if (w && !w.hidden) { w.hidden = true; keepOpen('graph', false); return; }
  keepOpen('graph', true);
  if (!w) {
    w = document.createElement('section'); w.id = 'm5graphwin'; w.dataset.rpClose = '.m5close';
    const bar = document.createElement('div'); bar.className = 'm5wtitle'; bar.innerHTML = '<i class="m5close"></i><span></span><i class="m5zbox"></i><i class="m5wbox"></i>'; bar.querySelector('span').textContent = TL('Graph History');
    bar.querySelector('.m5close').addEventListener('click', () => { w.hidden = true; keepOpen('graph', false); });
    const cv = document.createElement('canvas'); cv.className = 'm5gcvbig';
    w.redraw = () => { drawGraph(cv, 600, 320, true); toggles(w, 'win'); };
    const grow = document.createElement("i"); grow.className = "m5grow"; grow.setAttribute("aria-hidden", "true"); w.append(bar, cv, graphButtons(true, () => { w.redraw(); }), grow);
    wrap.append(w); midTitle(bar); w.addEventListener('pointerdown', () => toFront5(w), true); if (A().winDrag) A().winDrag(w, bar, 'mac5.0.5.graph'); else dragBy(bar, w);
  }
  w.hidden = false; w.redraw(); toFront5(w);
  // (first opened centred on the screen below the menu bar, as shot 032 shows; where it is dragged it stays)
  if (!w.dataset.placed) { w.dataset.placed = '1'; const p = w.offsetParent ? w.offsetParent.getBoundingClientRect() : { left: 0, top: 0 }, mb = document.getElementById('menubar'), top = mb ? mb.getBoundingClientRect().bottom : 0;
    w.style.left = Math.round((innerWidth - w.offsetWidth) / 2 - p.left) + 'px'; w.style.top = Math.round(top + (innerHeight - top - w.offsetHeight) / 2 - p.top) + 'px'; }
}
T.panel = (panel, B) => {
  if (!M5ON()) return;
  const keep = [incomeView(B), techBars(B), budgetBars(B), resizer(), playersList(), graphView()];
  if (B && B.info) B.info.remove();
  if (B && B.budget) B.budget.remove();
  if (B && B.tech) B.tech.remove();
  if (B && B.planet) B.planet.classList.add('m5hidden');
  panel.prepend(...keep);
};
// LHoResizerView 'resz' (197 x 3): the line between the budget bars and the players list; dragging it gives one more room (PBAR at
// least 85, the players at least 60)
function resizer() { const r = document.createElement('div'); r.className = 'm5resz'; r.setAttribute('aria-hidden', 'true'); return r; }

// ---------- the map (unit 4) ----------
// LHoSampleMapView. Its cell (the view's +0xe4) is how many pixels a light year takes: a star at (x10, y10) tenths of a light year has
// its cell-sized rect at x10 * cell / 10 from the map's corner (FUN_10091e30), the map is cell x the galaxy's size (game +0x212) and is
// centred in the view when it is smaller (FUN_100935c0). Zoom In (Mcmd 5011) steps the cell 4, 8, 10, 13, 16, 20, 24 and Zoom Out
// (5012) back (the case blocks at 0x10060dec-0x10060f74); 24 is the preferences' first value (prefs +0x1f0 = 0x18, kept from game to
// game) and the closest (shot 031: Zoom In dimmed). The remake's map unit is 2 light years, so its scale is twice the cell.
// From a cell of 9 every star is a 40 x 40 picture from PICT 10000 centred in its cell, whatever the zoom (FUN_1008f470); under 9 an
// oval the cell's size: cyan for the selected star (ForeColor 273), white for one you know nothing of (30), else its owner's colour.
const CELLS = [4, 8, 10, 13, 16, 20, 24], FIRST = 24;
const cellOf = (sc) => sc / 2;
const near = (sc) => { let b = 0; CELLS.forEach((c, i) => { if (Math.abs(c - cellOf(sc)) < Math.abs(CELLS[b] - cellOf(sc))) b = i; }); return b; };
const mapOn = () => M5ON();
T.mapBg = '#040404'; // (the running 5.0.5's black, 24 Dec 2026)
// the program's whole pixels: a star's place on the map is its tenths of a light year x the cell / 10, cut short (FUN_10091e30)
T.mapSnap = (o, v) => { if (!M5ON()) return o + v; return Math.round(o) + Math.floor(v + 1e-6); }; // (the map's units are Mac pixels already: T.mapPixel)
Object.defineProperty(T, 'bgStars', { configurable: true, get: () => !mapOn() }); // (5.0.5's map is plain black: shots 008, 034)
const prevZoom = T.zoomTo, prevFit = T.fitView, prevClamp = T.clampView;
T.zoomTo = (s0, f) => {
  if (!mapOn()) return prevZoom ? prevZoom(s0, f) : Math.max(12, Math.min(140, s0 * f));
  const i = near(s0) + (f > 1 ? 1 : f < 1 ? -1 : 0);
  return 2 * CELLS[Math.max(0, Math.min(CELLS.length - 1, i))];
};
// the limits of the view's offset: the galaxy's picture (cell x size, from half a cell before the first star's centre) centred when
// smaller than the view, else kept inside it
function limits(v, g, w, h) {
  const cell = cellOf(v.s), W = g.W * v.s, H = g.H * v.s, half = Math.floor(cell / 2), mid = (len, view) => Math.floor((Math.floor(view) - Math.floor(len)) / 2) + half; // (whole pixels, cut short: FUN_100935c0; the view is a pixel narrower than the black shown)
  const x = W < w ? [mid(W, w - 1), mid(W, w - 1)] : [w - 1 - W + half, half];
  const y = H <= h ? [mid(H, h), mid(H, h)] : [h - H + half, half];
  return { x, y };
}
const clampTo = (v, g, w, h) => { const L = limits(v, g, w, h); v.ox = Math.max(L.x[0], Math.min(L.x[1], v.ox)); v.oy = Math.max(L.y[0], Math.min(L.y[1], v.oy)); };
// a star more than `cells` cells from the view's middle, across or down, comes to the middle, within the limits (FUN_1008ed60: 5; from Zoom In
// and Out, a star or fleet chosen in a list, a bar clicked in the budget)
const toMiddle = (v, st, c, cells) => {
  const dx = Math.floor((c.mapW - 1) / 2) - T.mapSnap(v.ox, st.x * v.s), dy = Math.floor(c.mapH / 2) - T.mapSnap(v.oy, st.y * v.s), far = cells * cellOf(v.s);
  if (Math.abs(dx) > far || Math.abs(dy) > far) { v.ox = Math.round(v.ox) + dx; v.oy = Math.round(v.oy) + dy; }
  clampTo(v, c.G, c.mapW, c.mapH);
};
const prevCentre = T.centerOnStar;
T.centerOnStar = (v, sid, c) => { if (!mapOn()) return prevCentre ? prevCentre(v, sid, c) : false; toMiddle(v, c.G.stars[sid], c, 5); return true; };
T.fitView = (v, c) => {
  if (!mapOn()) { if (prevFit) prevFit(v, c); return; }
  v.s = 2 * FIRST;
  const st = c.G.stars[c.sel != null ? c.sel : c.G.players[c.ME].homeStar];
  clampTo(v, c.G, c.mapW, c.mapH); if (st) toMiddle(v, st, c, 0);
};
T.clampView = (v, c) => { if (!mapOn()) { if (prevClamp) prevClamp(v, c); return; } clampTo(v, c.G, c.mapW, c.mapH); };
// Zoom In and Out keep the map scrolled by the same pixels, within its new limits; then the selected star, when it is more than 5 cells from
// the view's middle across or down, comes to the middle (FUN_1008ed60; the case blocks from 0x10060dec; seen in the running 5.0.5 at every
// zoom, 24 Dec 2026). A zoom at the pointer (the wheel, a pinch: the remake's own) keeps its point, within the limits.
T.zoomView = (to, c) => {
  if (!mapOn()) return;
  if (c.menu) {
    const d = (cellOf(to.s) >> 1) - (cellOf(c.from.s) >> 1), st = c.sel != null && c.G.stars[c.sel];
    const fit = (len, view) => len * c.from.s <= view; // (it was centred, scrolled by nothing)
    to.ox = fit(c.G.W, c.mapW) ? cellOf(to.s) >> 1 : c.from.ox + d; to.oy = fit(c.G.H, c.mapH) ? cellOf(to.s) >> 1 : c.from.oy + d;
    clampTo(to, c.G, c.mapW, c.mapH);
    if (st) toMiddle(to, st, c, 5);
  }
  clampTo(to, c.G, c.mapW, c.mapH);
};
// (the map in Mac pixels: one is --m5 CSS pixels)
const prevPixel = T.mapPixel;
T.mapPixel = () => (de.classList.contains('m5win') && M5.s > 1 ? [M5.s, M5.s] : prevPixel ? prevPixel() : null); // (by the layout alone: the canvas is sized before a game is on)
const prevPx = T.planetPx;
T.planetPx = (sc) => (!mapOn() ? (prevPx ? prevPx(sc) : Math.max(18, Math.min(52, sc * 0.9))) : cellOf(sc) >= 9 ? 40 : cellOf(sc));
T.mapNames = (sc) => (mapOn() ? cellOf(sc) > 4 : sc > 18);
// The names (FUN_10090a00): with a cell over 4; not the selected star's at 9 or more while its Planet Info Box shows; none for a star
// gone supernova. Geneva 9, plain, white; the selected star's bold italic. Centred under the star's rect (the dot's; at 9 or more the
// 40 x 40 picture's): x = left + half - (text width / 2) - 3, the words at x + 3 on the line rect bottom + 7; at 9 or more a round rect
// (10) behind them, x to x + width + 6, bottom - 2 to bottom + 9, black blended at OpColor 45000 / 65535 (the code section's constant,
// TOC -0x6724). A colony being evacuated has its name struck through (a line at bottom + 4, width + 2 long, from x + 2).
const NAME_FONT = '9px "M5 Geneva 9", Geneva, "Lucida Grande", Verdana, sans-serif';
// (the canvas text waits for the pixel face: once it has loaded, the map and the panel are drawn again)
if (document.fonts && document.fonts.load) document.fonts.load('9px "M5 Geneva 9"').then(() => { const a = A(); if (a && a.G && mapOn()) { try { a.draw(); a.renderPanel(); } catch (e) {} } }).catch(() => {});
function name505(cx, s, x, y, cell, sel, G, ME) {
  if (cell <= 4 || goneNova(s)) return;
  if (sel && cell >= 9 && !boxOff()) return;
  const half = cell >= 9 ? 20 : cell / 2, bottom = Math.round(y + half);
  cx.save(); cx.font = (sel ? 'bold ' : '') + NAME_FONT; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  const w = Math.round(cx.measureText(s.name).width), x0 = Math.round(x) - Math.trunc(w / 2) - 3;
  if (cell > 8) { cx.fillStyle = 'rgba(0,0,0,' + (45000 / 65535).toFixed(3) + ')'; cx.beginPath(); cx.roundRect(x0, bottom - 2, w + 6, 11, 5); cx.fill(); }
  cx.fillStyle = '#ffffff';
  // (QuickDraw's slant of a small bitmap face: a pixel right from four rows above the line's foot, one left under it. A few pixels inside
  // the letters differ from the running 5.0.5's, 24 Dec 2026)
  if (sel) for (const [top, h, dx] of [[-12, 8, 1], [-4, 4, 0], [0, 6, -1]]) { cx.save(); cx.beginPath(); cx.rect(x0 - 8, bottom + 7 + top, w + 24, h); cx.clip(); cx.fillText(s.name, x0 + 3 + dx, bottom + 7); cx.restore(); }
  else cx.fillText(s.name, x0 + 3, bottom + 7);
  if (s.owner === ME && s.abandon301) cx.fillRect(x0 + 2, bottom + 4, w + 3, 1);
  cx.restore();
}
T.mapName = () => mapOn(); // (in the map 5.0.5's names are drawn after the fleets' paths: T.fleetPaths)
T.selectScale = () => (mapOn() ? 0 : 1); // (the selection is 5.0.5's ring, drawn under the stars)
// (a blank picture as the page's selection, so that it draws neither its own picture nor its yellow glow: the ring is 5.0.5's)
Object.defineProperty(T, 'select', { configurable: true, get: () => { const a = A(); if (!mapOn() || !a || !a.IMG) return undefined; if (!a.IMG.m5none) { const c = document.createElement('canvas'); c.width = c.height = 1; a.IMG.m5none = c; } return 'm5none'; } });
// The far zooms (cell under 9, FUN_1008f470): a dot the size of the star's cell, PaintOval in
// - entry 0 (black: not drawn on the black sky) for a star gone supernova (FUN_1008c180: star +0x14, the nova, past 209);
// - entry 2 (red, 221 / 8 / 6) for one turning red (+0x14 not 0);
// - cyanColor, old-style QuickDraw's (2, 171, 234), for the star selected;
// - white for a star the player has never explored (the record's year, +0, before 2000);
// - else the palette entry the player's record of it holds (+0x28), worked out as the turn's records are (FUN_1007ba90; js/ho5-save.js writes the
//   same byte): your own colony 16 (31 / 183 / 212) with an income of 0 or more, else 3 (31 / 183 / 20), or 2 (red) with a gravity under
//   60% or from 175% of your home's; a planet someone else owns 17 (255 / 133 / 18); an empty one 14 (124 / 115 / 0). The palette: data
//   section 0x23788 (TOC _DAT_100ef770; the unpacked PEF data, base 0x100ee630), 6 bytes an entry. Seen in the running 5.0.5, 24 Dec 2026.
const PAL505 = { 0: '#000000', 2: 'rgb(221,8,6)', 3: 'rgb(31,183,20)', 9: 'rgb(127,128,127)', 14: 'rgb(124,115,0)', 16: 'rgb(31,183,212)', 17: 'rgb(255,133,18)' };
// (QuickDraw's ovals of 8 and 4: the first pixel of each row, from the top)
const OVAL = { 8: [2, 1, 0, 0, 0, 0, 1, 2], 4: [1, 0, 0, 1] };
const prevDrawStar = T.drawStar;
T.drawStar = (cx, i) => {
  if (!mapOn() || cellOf(i.view.s) >= 9) return prevDrawStar ? prevDrawStar(cx, i) : false;
  const p = i.G.players[i.ME], k = H().know(i.G, p, i.s.id), cell = cellOf(i.view.s), nova = i.s.nova || 0;
  cx.fillStyle = goneNova(i.s) ? PAL505[0] : nova ? PAL505[2] : i.sel ? '#02abea' : !(k && k.explored) && i.s.owner !== i.ME ? '#ffffff' : PAL505[window.HO5SAVE.face(i.G, p, i.s, k || {}, 0)];
  if (OVAL[cell]) OVAL[cell].forEach((a, r) => cx.fillRect(Math.round(i.x) - cell / 2 + a, Math.round(i.y) - cell / 2 + r, cell - 2 * a, 1));
  else { cx.beginPath(); cx.ellipse(i.x, i.y, cell / 2, cell / 2, 0, 0, Math.PI * 2); cx.fill(); }
  // (the name: after the fleets' paths, T.fleetPaths)
  return 'all';
};
// The fleets at a star (FUN_10090d00, FUN_10090f40, FUN_10091640, FUN_100914b0, the order FUN_1007c6f0), with a cell over 8 only: your own
// first (your fleet list's order), then each player's you can see, in turn. Satellites in a column at the left of the star, the rest at its
// right, a row each 14 apart from (centre - cell); at any star but the selected one more than 4 show 3 and "..." (three 2 x 2 marks in the
// palette's entry 16 on the fourth row). A fleet is its designs' icons, 11 x 11 every 13 (PICT 10000, assets/skins/mac5/sheet10000.png,
// white transparent): the column the kind (x 802 + 13 x kind), the row the count (more than 1, 10, 30: 13 each); your own from y 1, 60
// lower when it has orders (fleet +0x7a, read as so) or is a colony ship without colonists, 120 lower when its Weapons are 3 below yours;
// others' from y 448. The selected fleet at the selected star has its words beside its icons on a white round rect (10) blended at OpColor
// 30000 (TOC -0x6728): the description (another player's after his name and "'s ", TOC -0x5f88), Geneva 9 in black, italic while new this
// turn (+0x74), struck through when marked to be dismantled (+0x72). Each satellite row (up to 3) has its orbit, PICT 10000's 62 x 40 arc
// at (576, 465 + 42 x row), its back half drawn before the planet and its front half (x + 64) after, at (centre - cell - 8, centre - cell).
const SHEET = new Image(); SHEET.src = 'assets/skins/mac5/sheet10000.png';
SHEET.onload = () => { const a = A(); if (a && a.G && mapOn()) try { a.draw(); } catch (e) {} };
function fleetsHere(a, s) {
  const g = a.G, ME = a.ME;
  const L = g.fleets.filter(f => f.star === s.id && f.to == null && Object.values(f.ships || {}).some(n => n > 0) && (f.owner === ME || (a.seesFleet && a.seesFleet(f))));
  return L.filter(f => f.owner === ME).concat(L.filter(f => f.owner !== ME).sort((p1, p2) => p1.owner - p2.owner));
}
function ringsAt(cx, a, s, x, y, cell, front) {
  if (!SHEET.complete || !SHEET.width) return;
  const n = Math.min(3, fleetsHere(a, s).filter(f => f.sat).length);
  for (let r = 0; r < n; r++) cx.drawImage(SHEET, 576 + (front ? 64 : 0), 465 + 42 * r, 62, 40, Math.round(x) - cell - 8, Math.round(y) - cell, 62, 40);
}
const prevDrawStar2 = T.drawStar;
T.drawStar = (cx, i) => { if (mapOn() && cellOf(i.view.s) > 8) ringsAt(cx, A(), i.s, i.x, i.y, cellOf(i.view.s), false); return prevDrawStar2 ? prevDrawStar2(cx, i) : false; };
// The hats (24 Dec 2026), from PICT 10000 in transparent mode, at the star's 40 x 40 picture. Another player's (FUN_1008fbe0): 50 x 50 from
// (216, 14), 102 right for each eight faces, 51 down a face, 51 right for a woman (+0x28 is 0), 5 left and 11 up; and for a mutual pact its halo, 46 x 17
// from (168, 378), a best buddy's 19 lower, stretched to 50 x 17 at the hat's top. Your own colony's (FUN_1008fe00): 50 x 50 to 48 x 50, 4
// left and 9 up, by the star's rating (FUN_100720d0), not by its income: 16 or more (793, 233), else 52 lower, under 6 another 52, and under
// 2 with no income (the slot's +8 under 1) the torn one; 52 right for a woman; black at OpColor +0x24 over it while it is being evacuated. At 16
// or more a holiday has its own hat, (741, 84 + 51 n) (FUN_10093f80, by the clock's date): Thanksgiving, 22 September, 9 July, 15 November,
// Christmas, Halloween, St Patrick's Day, and Easter and Hanukkah of the years it was given, 2002 to 2005.
function holiday505(d) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), on = (L) => L.some(([a, b, c]) => a === m && b === day && c === y);
  if (m === 11 && day >= 22 && day <= 28 && d.getDay() === 4) return -1;
  if (m === 9 && day === 22) return 6; if (m === 7 && day === 9) return 7; if (m === 11 && day === 15) return 5;
  if (m === 12 && day === 25) return 1; if (m === 10 && day === 31) return 0; if (m === 3 && day === 17) return 3;
  if (on([[3, 31, 2002], [4, 20, 2003], [4, 11, 2004], [3, 27, 2005]])) return 2;
  return on([[11, 30, 2002], [12, 20, 2003], [12, 8, 2004], [12, 26, 2005]]) ? 4 : null;
}
let HATCV = null;
// your own colony's hat, 50 columns drawn in 48 as QuickDraw draws them: columns 11 and 12 averaged into one, and 36 and 37, the picture's white
// ground too (half white over black: the grey specks), and white left out after (the running 5.0.5, 24 Dec 2026, nine holidays' hats and the red one)
const SQZ = {};
function squeezed(x, y) {
  const k = x + ',' + y; if (SQZ[k]) return SQZ[k];
  const c = document.createElement('canvas'); c.width = 48; c.height = 50; const d = c.getContext('2d'); d.imageSmoothingEnabled = false;
  const w = document.createElement('canvas'); w.width = w.height = 50; const e = w.getContext('2d', { willReadFrequently: true }); e.drawImage(SHEET, x, y, 50, 50, 0, 0, 50, 50);
  d.drawImage(w, 0, 0, 11, 50, 0, 0, 11, 50); d.drawImage(w, 13, 0, 23, 50, 12, 0, 23, 50); d.drawImage(w, 38, 0, 12, 50, 36, 0, 12, 50);
  try {
    for (const [from, to] of [[11, 11], [36, 35]]) {
      const a = e.getImageData(from, 0, 2, 50).data, out = d.createImageData(1, 50);
      for (let r = 0; r < 50; r++) {
        const p = r * 8, q = p + 4; if (!a[p + 3] && !a[q + 3]) continue;
        for (let i = 0; i < 3; i++) out.data[r * 4 + i] = ((a[p + 3] ? a[p + i] : 255) + (a[q + 3] ? a[q + i] : 255) + 1) >> 1;
        out.data[r * 4 + 3] = 255;
      }
      d.putImageData(out, to, 0);
    }
  } catch (err) { d.drawImage(w, 11, 0, 1, 50, 11, 0, 1, 50); d.drawImage(w, 36, 0, 1, 50, 35, 0, 1, 50); } // (a page opened from a file may not read a picture back)
  return SQZ[k] = c;
}
// (InsetRect by (cell - 40) / 2, cut short, FUN_1008f470: with the odd cell, 13, the picture is a pixel right of and below its star's middle)
T.picOff = (v) => (mapOn() && cellOf(v.s) >= 9 && Math.round(cellOf(v.s)) % 2 ? 1 : 0);
T.drawHat = (cx, { s, x, y, look, view, G, ME }) => {
  if (!mapOn() || cellOf(view.s) < 9) return false;
  return hat505(cx, s, Math.round(x) - 20 + T.picOff(view), Math.round(y) - 20 + T.picOff(view), look, G, ME);
};
function hat505(cx, s, X, Y, look, G, ME) { // (the planet's 40 x 40 at X, Y: on the map, and in Explored Stars)
  if (!SHEET.complete || !SHEET.width) return false;
  const p = G.players[ME];
  if (s.owner !== ME) {
    const m = /^bad(\d+)_(\d)$/.exec(look.hat || ''); if (!m) return false;
    cx.drawImage(SHEET, 216 + 102 * (m[1] >> 3) + (+m[2] ? 51 : 0), 14 + 51 * (m[1] & 7), 50, 50, X - 5, Y - 11, 50, 50);
    const k = H().know(G, p, s.id), o = k.owner >= 0 ? k.owner : s.owner;
    if (H().feature(G, 'alliances') && o >= 0 && H().isAllied(G, ME, o)) cx.drawImage(SHEET, 168, H().isBuddy(G, ME, o) ? 397 : 378, 46, 17, X - 5, Y - 11, 50, 17);
    return true;
  }
  const Q = (H().rules(G).exploredList || {}).quality, r = Q ? Q(p, s) : /^white(\d)/.exec(look.hat)[1] === '0' ? 16 : 8, inc = s.oInc != null ? s.oInc : H().planetIncome(G, p, s);
  const day = r > 15 ? holiday505(new Date()) : null, row = r > 15 ? 0 : r > 5 ? 1 : r > 1 || inc > 0 ? 2 : 3;
  const from = day != null ? [741, 84 + 51 * day] : [793 + (p.female ? 52 : 0), 233 + 52 * row];
  const pic = squeezed(from[0], from[1]);
  if (!s.abandon301) { cx.drawImage(pic, X - 4, Y - 9); return true; }
  const c = HATCV || (HATCV = document.createElement('canvas')); c.width = 48; c.height = 50; const d = c.getContext('2d'); d.imageSmoothingEnabled = false;
  d.drawImage(pic, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(0,0,0,0.488)'; d.fillRect(0, 0, 48, 50);
  cx.drawImage(c, X - 4, Y - 9); return true;
}
const prevAllyAt = T.allyAt;
T.allyAt = (o) => (mapOn() ? null : prevAllyAt ? prevAllyAt(o) : ((ps) => ({ x: o.x - ps * 0.85, y: o.y - ps * 0.85, w: ps * 1.7, h: ps * 1.7, small: ps < 24 }))(T.planetPx(o.view.s))); // (the hat's, above)
// A star going nova at the near zooms (FUN_1008f470, a cell of 9 or more): while its nova count (star +0x14) runs, a 64 x 64 picture from
// PICT 10000, centred, in transparent mode: (609, 84), then 65 right once the count passes 70 and 65 lower once it passes 90 (the red star
// swelling); gone supernova (FUN_1008c180), a dot of the cell's size in palette entry 0, black. The explosion (FUN_10092f10 starts it, at a
// cell over 15, for the stars whose +0x14 holds the value given; the map's idle routine FUN_10093d00 steps it every 6 ticks): PICT 5000 + the
// frame, 80 x 80, centred, white left out (assets/skins/mac5/nova5000.png), 20 frames, then the stars are marked gone. It is the map view's
// virtual slot 136, called by the report handler FUN_10060580 for 1083 "%s has just gone supernova..." and 1135 "The
// armageddon device has caused half of the stars to supernova!" (read from the machine code), with that report's value, the year the stars
// hold; play goes on meanwhile, as the idle routine's would.
// Gone or not (FUN_1008c180): past 209, and either its explosion has been played on this map (the view's own mark, +0xfc) or its year is a turn old. Until then the star
// is still there, the swollen red one (its count, the year, is over 90): an Armageddon's stars all turn red as the turn comes, and go when the report plays them (Jake, 30 Dec 2026).
const NOVA = { val: 0, f: 0, timer: null, G: null, ME: -1, gone: new Set() }, NOVAIMG = new Image(); NOVAIMG.src = 'assets/skins/mac5/nova5000.png';
function goneNova(s) {
  const a = A(), g = a.G, n = s.nova || 0; if (n <= 209) return false;
  return n <= g.year - ((g.opts && +g.opts.yearsPerTurn) || 10) || (NOVA.G === g && NOVA.ME === a.ME && NOVA.gone.has(s.id + ':' + n));
}
// The dust (FUN_10090800, before everything else on the map, a cell of 9 or more): where a star has blown or a big battle was, for 20 turns (star +0x12, glow505), PICT 10000's 80 x 80
// at (439, 426) through the mask at (704, 509), centred, blended at 3000 / 65535 a turn left; not at a star that is still to blow.
let DUST = null;
function dust505() {
  if (DUST || !SHEET.complete || !SHEET.width) return DUST;
  const c = document.createElement('canvas'); c.width = c.height = 80; const d = c.getContext('2d', { willReadFrequently: true });
  try {
    d.fillStyle = '#fff'; d.fillRect(0, 0, 80, 80); d.drawImage(SHEET, 704, 509, 80, 80, 0, 0, 80, 80); const m = d.getImageData(0, 0, 80, 80).data;
    d.drawImage(SHEET, 439, 426, 80, 80, 0, 0, 80, 80); const p = d.getImageData(0, 0, 80, 80);
    for (let i = 0; i < p.data.length; i += 4) p.data[i + 3] = 255 - Math.round((m[i] + m[i + 1] + m[i + 2]) / 3);
    d.putImageData(p, 0, 0); DUST = c;
  } catch (e) { DUST = document.createElement('canvas'); DUST.width = DUST.height = 1; } // (a page opened from a file may not read a picture back: no dust)
  return DUST;
}
const prevUnderDust = T.mapUnder;
T.mapUnder = (cx, i) => {
  if (prevUnderDust) prevUnderDust(cx, i);
  if (!mapOn() || cellOf(i.view.s) < 9) return;
  for (const s of i.G.stars) {
    if (!(s.glow505 > 0) || ((s.nova || 0) > 209 && !goneNova(s))) continue;
    const pic = dust505(); if (!pic) return;
    const o = T.picOff ? T.picOff(i.view) : 0;
    cx.save(); cx.globalAlpha = Math.min(1, s.glow505 * 3000 / 65535); cx.drawImage(pic, Math.round(i.sx(s.x)) - 40 + o, Math.round(i.sy(s.y)) - 40 + o); cx.restore();
  }
};
const prevDrawStar3 = T.drawStar;
T.drawStar = (cx, i) => {
  const cell = cellOf(i.view.s), n = i.s.nova || 0;
  if (!mapOn() || cell < 9 || !n) return prevDrawStar3 ? prevDrawStar3(cx, i) : false;
  const x = Math.round(i.x), y = Math.round(i.y);
  if (NOVA.val && n === NOVA.val && NOVAIMG.complete && NOVAIMG.width) { cx.drawImage(NOVAIMG, NOVA.f * 80, 0, 80, 80, x - 40, y - 40, 80, 80); return 'all'; }
  if (goneNova(i.s)) return 'all'; // (black on the black sky)
  if (SHEET.complete && SHEET.width) { const sx = n > 70 ? 674 : 609, sy = n > 90 ? 149 : 84; cx.drawImage(SHEET, sx, sy, 64, 64, x - 32, y - 32, 64, 64); }
  return 'all';
};
function novaGo(val) {
  if (NOVA.timer) clearInterval(NOVA.timer);
  if (cellOf(A().UI.view.s) <= 15) return;
  NOVA.val = val; NOVA.f = 0; const G0 = A().G, ME0 = A().ME; if (NOVA.G !== G0 || NOVA.ME !== ME0) { NOVA.G = G0; NOVA.ME = ME0; NOVA.gone.clear(); }
  NOVA.timer = setInterval(() => { NOVA.f++; if (NOVA.f > 19) { clearInterval(NOVA.timer); NOVA.timer = null; NOVA.val = 0; if (A().G === G0) for (const s of G0.stars) if (s.nova === val) NOVA.gone.add(s.id + ':' + val); } try { A().draw(); } catch (e) {} }, 100);
  A().draw();
}
// Space and Return after a bar has been dragged (Jake, 30 Dec 2026): the drag leaves the page's keyboard on the bar, which has no use for either key and only lit up. They take the next
// report instead, and the bar lets the keyboard go; the arrows still move it. (The page's own handler, js/skins/classic/ui.js, leaves a bar its keys: crossover 67)
window.addEventListener('keydown', (e) => {
  const t = e.target; if (!(M5ON()) || (e.key !== ' ' && e.key !== 'Enter') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !t || !t.closest || !t.closest('#panel .track') || document.querySelector('.scrim, .ios-gscrim, .dropdown.open')) return;
  e.preventDefault(); e.stopImmediatePropagation(); t.blur(); const c = document.querySelector('#msg .card[role=button]:not(.end):not(.waiting)'); if (c && !e.repeat) c.click();
}, true);
// Armageddon's shake (FUN_10092fe0, the map view's virtual slot 135, called by the report handler FUN_10060580 for report 1133 "Oh No!
// It's armageddon!": read from the machine code, lwz r12,548 before the call): the map's contents scrolled (ScrollRect) +2,+2, then -2,0,
// then +2,-2, then -2,0, each held 6 ticks, twice; then redrawn.
function shake505() {
  const cv = document.querySelector('#mapwrap canvas'); if (!cv) return;
  const z = M5.s || 1, steps = [[2, 2], [0, 2], [2, 0], [0, 0], [2, 2], [0, 2], [2, 0], [0, 0]];
  steps.forEach(([x, y], k) => setTimeout(() => { cv.style.transform = x || y ? `translate(${x * z}px, ${y * z}px)` : ''; if (k === steps.length - 1) { try { A().draw(); } catch (e) {} } }, k * 100));
}
const prevBeforeCard = T.beforeCard;
T.beforeCard = (m, again) => {
  if (mapOn() && /^Oh No! It.s armageddon!/.test(String(m.text || ''))) shake505();
  if (mapOn() && /has just gone supernova|caused half of the stars to supernova/.test(String(m.text || ''))) { const g = A().G; if (g.stars.some(s => s.nova === g.year)) novaGo(g.year); }
  return prevBeforeCard ? prevBeforeCard(m, again) : false;
};
// (FUN_1008efc0's order: the stars, the paths, the names and then the fleets, over them all: the page's call only measures, into a canvas of
// its own, and T.fleetPaths draws them after the names)
const FLEETQ = { list: [], cx: null };
T.drawFleets = (cx, info) => {
  if (!mapOn()) return null;
  if (!T.fleetPaths) return fleets505(cx, info);
  FLEETQ.list.push(info); if (!FLEETQ.cx) { const c = document.createElement('canvas'); c.width = c.height = 1; FLEETQ.cx = c.getContext('2d'); }
  return fleets505(FLEETQ.cx, info);
};
{ const was = T.satRing; Object.defineProperty(T, 'satRing', { configurable: true, get: () => (mapOn() ? 'transparent' : was) }); } // (no circle round a star with satellites: only the program's rings, ringsAt)
function fleets505(cx, info) {
  const a = A(), g = a.G, cell = cellOf(info.view.s), boxes = [];
  if (cell <= 8) return boxes; // (FUN_10090d00: no fleets at the far zooms)
  const X = Math.round(info.x), Y = Math.round(info.y), me = g.players[info.ME], all = fleetsHere(a, info.s);
  ringsAt(cx, a, info.s, X, Y, cell, true);
  for (const side of [true, false]) {
    let L = all.filter(f => !!f.sat === side), more = false;
    if (!info.sel && L.length > 4) { L = L.slice(0, 3); more = true; }
    L.forEach((f, r) => {
      const mine = f.owner === info.ME, ids = Object.keys(f.ships).filter(k => f.ships[k] > 0), n = ids.length, top = Y - cell + 14 * r - 2;
      const selF = info.sel && f.id === info.selFleet;
      let words = '';
      if (selF) { words = desc505(g, f); if (!mine) words = g.players[f.owner].name + '’s ' + words; }
      // (modern conveniences, Jake's M5 request: your own fleet's fuel, and its colonists, after its words, as the phone versions show them)
      if (selF && mine && !f.sat && g.opts && g.opts.modern) { words += '  ' + TL('Fuel: %d/%d').replace('%d', Math.floor(f.fuel)).replace('%d', H().fleetMaxRange(g, f)); if (f.colonists > 0) words += '  ' + TL('Colonists: %d').replace('%d', f.colonists); }
      cx.save(); cx.font = (f.newThisTurn ? 'italic ' : '') + NAME_FONT; const tw = words ? Math.round(cx.measureText(words).width) : 0;
      const left = side ? X - cell - n * 13 - tw - 4 : X + cell, right = side ? X - cell : X + cell + n * 13 + tw + 4;
      if (selF) { cx.fillStyle = 'rgba(255,255,255,' + (30000 / 65535).toFixed(3) + ')'; cx.beginPath(); cx.roundRect(left, top, right - left, 13, 5); cx.fill(); }
      // the icons (FUN_10091640): from the left edge going right, or (satellites) from the right edge going left
      ids.forEach((k, j) => {
        const d = H().getDesign(g, f.owner, +k), cnt = f.ships[k], T0 = d && H().TYPES[d.type]; if (!T0) return;
        let sy = (cnt > 1 ? 13 : 0) + (cnt > 10 ? 13 : 0) + (cnt > 30 ? 13 : 0);
        if (mine) { sy += 1; if (H().fleetMaxRange(g, f) - f.fuel >= 1 || (d.type === 'colony' && !(f.colonists > 0))) sy += 60; /* (+0x7a, the light years flown since it was last filled, not its orders) */ if ((d.W || 0) + 3 < ((me.tech || {}).weapons || 0)) sy += 120; } else sy += 448;
        const dx = side ? right - 12 - 13 * j : left + 1 + 13 * j;
        if (SHEET.complete && SHEET.width) cx.drawImage(SHEET, 802 + 13 * T0.dot, sy, 11, 11, dx, top + 1, 11, 11);
      });
      if (words) {
        const tx = side ? left + 4 : left + n * 13 - 1 + 4, base = top + 13 - 3;
        cx.fillStyle = '#000'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.fillText(words, tx, base);
        if (f.scrap301) cx.fillRect(tx, base - 3, tw - 1 + 1, 1);
      }
      cx.restore();
      boxes.push({ x: side ? right - n * 13 : left, y: top, w: n * 13, h: 13, f: f.id, star: info.s.id, mine, sat: !!f.sat });
    });
    if (more) { cx.fillStyle = 'rgb(31,183,212)'; const t = Y - cell + 14 * 3, x0 = side ? X - cell - 9 : X + cell + 2; for (let m = 0; m < 3; m++) cx.fillRect(x0 + 3 * m, t, 2, 2); }
  }
  return boxes;
}
// The fleets' paths (FUN_100918e0, drawn after the stars, the ring and the fleets, before the names: FUN_1008efc0): each of your fleets
// with ships, orders (+0x7c legs) and no dismantle mark (+0x72), in PenMode 8 (patCopy) with a 2 x 2 pen, ForeColor cyanColor (2, 171,
// 234) or, when it holds colony ships (FUN_1007ced0 kind 4), greenColor (0, 128, 17). It starts at the fleet's row beside its star: the
// star's centre + (cell + 4, 4 - cell + 14 x row) (FUN_10091ef0: the row among the star's fleets, FUN_1007c920, 3 at most but at the
// selected star; FUN_10091fb0 for a fleet on its way: from the star it left, the row after those its fellows on the same leg take).
// Each leg (FUN_10091c20) is one dash a turn (the turns ceil(distance / speed)), each pulled in 40000 / length ten-thousandths (4 pixels)
// at the ends where dashes meet; only the turns still to fly are drawn (+0x92), the first leg's first (fuel left) / (distance per turn)
// dashes solid and the rest in QuickDraw's gray pattern on black (the fuel left: the range less +0x7a, which a leg adds as it ends, so a
// fleet on its way has the leg's fuel still counted); the later legs all solid. In flight a fleet has no picture of its own (FUN_10090d00
// draws the fleets at a star, +0x76, only): its path is all the map shows of it.
const GRAY505 = {};
function gray505(cx, rgb) { // (gray: rows 0xAA and 0x55; copy mode, so the 0 bits are the back colour, black, BackColor 0x21)
  if (!GRAY505[rgb]) { const t = document.createElement('canvas'); t.width = t.height = 2; const c = t.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 2, 2); c.fillStyle = rgb; c.fillRect(0, 0, 1, 1); c.fillRect(1, 1, 1, 1); GRAY505[rgb] = t; }
  return cx.createPattern(GRAY505[rgb], 'repeat');
}
// (LineTo with a 2 x 2 pen, as QuickDraw draws it: from the top row down, the slope a 16.16 fraction cut short, each row's edge half a row
// on; seen pixel by pixel in the running 5.0.5's map, 24 Dec 2026)
function pen505(cx, h1, v1, h2, v2) {
  if (v2 < v1) [h1, v1, h2, v2] = [h2, v2, h1, v1];
  const dv = v2 - v1; if (!dv) { cx.rect(Math.min(h1, h2), v1, Math.abs(h2 - h1) + 2, 2); return; }
  const m = Math.trunc((h2 - h1) / dv * 65536) / 65536, lo = Math.min(h1, h2), hi = Math.max(h1, h2), X = (t) => Math.max(lo, Math.min(hi, Math.floor(h1 + 0.5 + m * t)));
  for (let k = 0; k <= dv; k++) {
    if (Math.abs(m) <= 1) { cx.rect(X(k + 0.5), v1 + k, 2, 2); continue; }
    const a = k ? X(k - 0.5) : h1, b = k < dv ? X(k + 0.5) : h2, l = m < 0 ? b : a, r = m < 0 ? a : b;
    cx.rect(l + (m < 0 && k < dv ? 1 : 0), v1 + k, Math.max(1, r - l) + (m < 0 && !k ? 0 : 1), 2);
  }
}
function leg505(cx, A0, B0, turns, left, solid, rgb) {
  if (left < 0) left = turns;
  const len = Math.trunc(Math.hypot(B0[0] - A0[0], B0[1] - A0[1])); if (!len) return;
  const g = Math.trunc(40000 / len);
  let drawn = 0;
  for (let j = 0; j < turns; j++) {
    if (j < turns - left) continue;
    cx.fillStyle = solid < 0 || drawn < solid ? rgb : gray505(cx, rgb);
    let w1 = Math.trunc((turns - j) * 10000 / turns), w2 = Math.trunc((turns - j - 1) * 10000 / turns);
    drawn++;
    if (j > 0) w1 -= g;
    if (j < turns - 1) w2 += g;
    const at = (w) => [Math.trunc((A0[0] * w + B0[0] * (10000 - w)) / 10000), Math.trunc((A0[1] * w + B0[1] * (10000 - w)) / 10000)];
    const p = at(w1), q = at(w2);
    cx.beginPath(); pen505(cx, p[0], p[1], q[0], q[1]); cx.fill();
  }
}
function paths505(cx, i) {
  const a = A(), g = i.G, cell = cellOf(i.view.s), sel = a.UI.sel, mine = g.fleets.filter(f => f.owner === i.ME);
  const pt = (s) => [Math.round(i.sx(s.x)), Math.round(i.sy(s.y))];
  const rowAt = (f, s) => { const r = fleetsHere(a, s).filter(x => !x.sat).indexOf(f); return Math.max(0, s.id !== sel && r > 3 ? 3 : r); };
  const turnsOf = (d, v) => Math.max(1, Math.ceil(d / v - 1e-9));
  mine.forEach((f, fi) => {
    if (f.scrap301 || f.sat || !Object.values(f.ships || {}).some(n => n > 0)) return;
    const stops = f.to != null ? [f.to].concat(f.path || []) : f.dest != null ? [f.dest].concat(f.path || []) : null;
    if (!stops) return;
    const v = H().fleetSpeed(g, f) || 1, from = g.stars[f.to != null ? f.from : f.star];
    let row;
    if (f.to == null) row = rowAt(f, from);
    else {
      // (FUN_10091fb0: the rows at the star its fellows on their way out to the same star hold, then its own after the earlier ones of those in flight)
      const busy = []; let ahead = 0;
      mine.forEach((x, xi) => {
        if (xi < fi && x.to != null && x.from === f.from && x.to === f.to) ahead++;
        else if (x.to == null && x.star === f.from && x.dest === f.to && !x.sat) { const r = fleetsHere(a, from).filter(y => !y.sat).indexOf(x); if (r >= 0 && r < 10) busy[r] = true; }
      });
      row = 0; while (ahead > 0 || (row < 10 && busy[row])) { if (row > 9 || !busy[row]) ahead--; row++; }
    }
    const c = pt(from), rgb = H().fleetDesigns(g, f).some(d => d.type === 'colony') ? 'rgb(0,128,17)' : 'rgb(2,171,234)';
    let p0 = [c[0] + cell + 4, c[1] + 4 - cell + 14 * row], prev = from;
    stops.forEach((sid, k) => {
      const to = g.stars[sid], d = H().starDist(g, prev.id, sid), T0 = turnsOf(d, v), p1 = pt(to);
      if (k === 0) {
        const left = f.to != null ? Math.max(0, T0 - Math.round((f.prog || 0) / v)) : -1;
        const fuel = f.to != null ? (f.fuel || 0) + (f.legFuel != null ? 0 : f.dist || d) : (f.fuel || 0);
        leg505(cx, p0, p1, T0, left, Math.trunc(fuel / (d / T0)), rgb);
      } else leg505(cx, p0, p1, T0, T0, T0, rgb);
      p0 = p1; prev = to;
    });
  });
}
// The line while a fleet is dragged (FUN_1008d140, drawn by FUN_1008e0d0): worked out again only when the pointer comes over a star
// (FUN_1008c220), so over empty space the last star's line stays. Each leg as the paths' legs are (FUN_10091c20, a dash a turn), from the
// fleet's row on the first, in PenMode 10 (patXor) with a 2 x 2 pen in white: solid when the fleet can go (+0x3a), else every dash in the
// light gray pattern (rows 0x88, 0x22). An arrowhead at each leg's far end when it can go, and at its near end for a round trip (+0x38):
// (11, 6) and (-11, 6) turned by PtToAngle's angle (FUN_1008e710 / FUN_1008e7a0: h cos - v sin, h sin + v cos, the tables hundredths:
// filled as the program starts, not read; taken as round(100 sin), round(100 cos)). Each leg's distance (NumToString) in Geneva 9, white
// on a black box (left - 2, base - 9, right + 1, base + 1), its base 5 above the leg's middle and its left 5 right of it (or its right 5
// left of it when the leg runs down to the left or up to the right).
const LTGRAY505 = (() => { const t = document.createElement('canvas'); t.width = t.height = 4; const c = t.getContext('2d'); c.fillStyle = '#fff'; [[0, 0], [2, 1], [0, 2], [2, 3]].forEach(([h, v]) => c.fillRect(h, v, 1, 1)); return t; })();
const DRAG505 = { fleet: null, d: null };
function dragLine505(cx, d) {
  const a = A(), g = a.G, f = a.UI.drag && g.fleets.find(x => x.id === a.UI.drag.fleet); if (!f) return true;
  if (DRAG505.fleet !== f.id) { DRAG505.fleet = f.id; DRAG505.d = null; }
  if (d.star) DRAG505.d = d; else d = DRAG505.d;
  if (!d) return true;
  const cell = cellOf(a.UI.view.s), v = H().fleetSpeed(g, f) || 1, from = g.stars[f.star];
  const r = fleetsHere(a, from).filter(x => !x.sat).indexOf(f), row = Math.max(0, from.id !== a.UI.sel && r > 3 ? 3 : r);
  const legs = d.legs && d.legs.length > 1 ? d.legs : [{ x: d.x1, y: d.y1 }, { x: d.x2, y: d.y2, dist: d.dist }];
  const P = legs.map(L => [Math.round(L.x), Math.round(L.y)]);
  P[0] = [P[0][0] + cell + 4, P[0][1] + 4 - cell + 14 * row];
  cx.save(); cx.globalCompositeOperation = 'difference';
  const pat = d.ok ? '#fff' : cx.createPattern(LTGRAY505, 'repeat');
  const head = (at, to) => { // (PtToAngle: 0 straight up, clockwise, whole degrees)
    const deg = ((Math.round(Math.atan2(to[0] - at[0], at[1] - to[1]) * 180 / Math.PI) % 360) + 360) % 360, c = Math.round(100 * Math.cos(deg * Math.PI / 180)), s = Math.round(100 * Math.sin(deg * Math.PI / 180));
    const turn = (h, vv) => [Math.trunc((h * c - vv * s) / 100), Math.trunc((h * s + vv * c) / 100)], b1 = turn(11, 6), b2 = turn(-11, 6);
    cx.fillStyle = '#fff'; cx.beginPath(); pen505(cx, to[0] + b1[0], to[1] + b1[1], to[0], to[1]); cx.fill(); cx.beginPath(); pen505(cx, to[0], to[1], to[0] + b2[0], to[1] + b2[1]); cx.fill(); // (two LineTos, each XORed)
  };
  for (let i = 1; i < P.length; i++) {
    const dist = legs[i].dist != null ? legs[i].dist : 0, T0 = Math.max(1, Math.ceil(dist / v - 1e-9));
    if (d.ok) leg505(cx, P[i - 1], P[i], T0, T0, T0, '#fff');
    else { // (no pattern change per dash: each in the light gray)
      const len = Math.trunc(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); if (!len) continue;
      const gp = Math.trunc(40000 / len), at = (w) => [Math.trunc((P[i - 1][0] * w + P[i][0] * (10000 - w)) / 10000), Math.trunc((P[i - 1][1] * w + P[i][1] * (10000 - w)) / 10000)];
      cx.fillStyle = pat; cx.beginPath();
      for (let j = 0; j < T0; j++) { let w1 = Math.trunc((T0 - j) * 10000 / T0), w2 = Math.trunc((T0 - j - 1) * 10000 / T0); if (j > 0) w1 -= gp; if (j < T0 - 1) w2 += gp; const p = at(w1), q = at(w2); pen505(cx, p[0], p[1], q[0], q[1]); }
      cx.fill();
    }
    if (d.round) head(P[i], P[i - 1]); // (both for each leg, as the loop draws them)
    if (d.ok) head(P[i - 1], P[i]);
  }
  cx.globalCompositeOperation = 'source-over'; cx.font = NAME_FONT; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  for (let i = 1; i < P.length; i++) {
    if (legs[i].dist == null) continue;
    const t = String(legs[i].dist), w = Math.round(cx.measureText(t).width), mx = Math.trunc((P[i][0] + P[i - 1][0]) / 2), my = Math.trunc((P[i][1] + P[i - 1][1]) / 2) - 5;
    const lx = (P[i][0] - P[i - 1][0]) * (P[i][1] - P[i - 1][1]) < 0 ? mx - 5 - w : mx + 5;
    cx.fillStyle = '#000'; cx.fillRect(lx - 2, my - 9, w + 3, 10); cx.fillStyle = '#fff'; cx.fillText(t, lx, my);
  }
  cx.restore();
  return true;
}
T.dragRoute = (cx, d) => (mapOn() ? dragLine505(cx, d) : false);
Object.defineProperty(T, 'routes', { configurable: true, get: () => (mapOn() ? false : undefined) });
Object.defineProperty(T, 'routesOver', { configurable: true, get: () => (mapOn() ? true : undefined) });
Object.defineProperty(T, 'transitDots', { configurable: true, get: () => (mapOn() ? false : undefined) });
T.fleetPaths = (cx, i) => {
  if (!mapOn()) return;
  paths505(cx, i);
  // then the names (FUN_10090a00), over the paths
  const a = A(), cell = cellOf(i.view.s), W = cx.canvas.width, Hh = cx.canvas.height;
  if (cell > 4) for (const s of i.G.stars) { const x = i.sx(s.x), y = i.sy(s.y); if (x < -80 || y < -40 || x > W + 80 || y > Hh + 40) continue; name505(cx, s, x, y, cell, a.UI.sel === s.id, i.G, i.ME); }
  for (const q of FLEETQ.list.splice(0)) fleets505(cx, q);
};
// the selection ring (FUN_1008f300): frame n of the eight 82 x 82 rings at (84 n, 590) in PICT 10000 (assets/skins/mac5/ring.png),
// drawn 23 pixels outside the 40-pixel picture, its near-black with it (the soft glow; transparent mode leaves out white only); n is the view's
// +0x1e8: 7, the brightest, and on Mac OS 9 it stays so. Only on Mac OS X (Gestalt 'sysv' above 0xfff) does the map's idle routine
// (FUN_10093d00) set it every 6 ticks from its count mod 14: 0 to 7, then back 6 to 1 (seen steady in the running 5.0.5, 24 Dec 2026).
const RING_IMG = new Image(); RING_IMG.src = 'assets/skins/mac5/ring.png';
let RING = { complete: false, width: 0 };
RING_IMG.onload = () => {
  const c = document.createElement('canvas'); c.width = RING_IMG.width; c.height = RING_IMG.height; const x = c.getContext('2d'); x.drawImage(RING_IMG, 0, 0);
  c.complete = true; RING = c; const a = A(); if (a && a.G && mapOn()) a.draw();
};
const SEL = { n: 0, timer: null };
const prevUnder = T.mapUnder;
T.mapUnder = (cx, i) => {
  FLEETQ.list.length = 0;
  if (prevUnder) prevUnder(cx, i);
  if (!mapOn()) return;
  const a = A(), sid = a.UI.sel; if (sid == null || cellOf(i.view.s) < 9 || !RING.complete || !RING.width) return;
  const st = i.G.stars[sid], x = Math.round(i.sx(st.x)), y = Math.round(i.sy(st.y));
  cx.save(); cx.imageSmoothingEnabled = false;
  const osx = de.classList.contains('os-macosx'), fr = !osx ? 7 : SEL.n % 14 < 8 ? SEL.n % 14 : 14 - SEL.n % 14; // (FUN_10093d00: the count mod 14, 0-7 then back 6-1)
  cx.drawImage(RING, fr * 82, 0, 82, 82, x - 20 - 23, y - 20 - 23, 82, 82);
  cx.restore();
  if (osx && !SEL.timer) SEL.timer = setInterval(() => { if (!mapOn() || document.hidden || !de.classList.contains('os-macosx')) return; SEL.n = (SEL.n + 1) % 14; A().draw(); }, 100); // (every 6 ticks)
};
// The Planet Info Box (FUN_10092300; Window > Hide Planet Info Box, ⌘I): with a cell over 8, under the selected star's picture, 101 x 75
// (120 x 75 for a colony of yours with its terraform / mine gauge), its backdrop PICT 10000 (109, 246)-(210, 321) or (473, 163)-(593, 238)
// blended through a round rect (12); Geneva 9 in green (the colour table's +0x48: 0x0ccc, 0xb85f, 0x170a, #0db817; shot 008's #54b53a is that in P3): the name bold, centred,
// at 12; then the rows at 25, 35, 45, 55, 65, the labels at 39 left of the centre and the figures at the centre + 1 (STR# 6001):
// a colony of yours "Income:" and "Pop:"; a star known to be someone's "Owner:" and "Pop:"; another explored star "Info:" (the year it
// was seen) and "Owner:" (or "No One"); then "Temp:", "Grav:" (%d.%02dG of your home's) and "Metal:". A star never explored: "No
// Information" alone at 30. The gauge itself (FUN_100933f0) is drawn from the page's bars for now.
function infoBox() {
  const wrap = document.getElementById('mapwrap'); if (!wrap) return null;
  let b = document.getElementById('m5info');
  if (!b) { b = document.createElement('div'); b.id = 'm5info'; b.setAttribute('aria-live', 'polite'); wrap.append(b); }
  return b;
}
const prevAfterDraw = T.afterDraw;
T.afterDraw = () => {
  if (prevAfterDraw) prevAfterDraw();
  const b = infoBox(); if (!b) return;
  const a = A(), g = a && a.G, sid = a && a.UI.sel;
  // (a drag that has reached another star: FUN_1008d140 erases the box, FUN_10092160's rect, and draws it again on release)
  const drag = a && a.UI.drag && a.UI.drag.fleet != null ? a.UI.drag : null;
  if (!drag) { DRAG505.fleet = null; DRAG505.d = null; }
  if (!mapOn() || boxOff() || sid == null || !g || cellOf(a.UI.view.s) < 9 || (drag && drag.moved && DRAG505.fleet === drag.fleet && DRAG505.d)) { b.hidden = true; return; }
  const st = g.stars[sid], p = a.me(), k = H().know(g, p, sid), mine = st.owner === a.ME && st.pop > 0;
  // (FUN_100931e0: the gauge only where neither bar is -1, read from the ruleset's bars where it keeps them)
  const rsG = H().rules(g), bG = mine && rsG.bars ? rsG.bars(st) : null;
  const gauge = mine && (bG ? bG[0] >= 0 && bG[1] >= 0 : !(Math.abs(H().seenT(p, st) - 72) <= 0.5) && st.metal > 0);
  const v = a.UI.view, z = M5.s || 1, x = T.mapSnap(v.ox, st.x * v.s), y = T.mapSnap(v.oy, st.y * v.s);
  const over = fleetsHere(a, st).filter(f => !f.sat).length > 3 ? cellOf(v.s) - 52 - (gauge ? 9 : 0) : 0; // (more than three fleets beside the star: the box goes left, clear of them)
  const w = gauge ? 120 : 101, left = Math.round(x) - (gauge ? 60 : 50) + over, top = Math.round(y + 20 + 1);
  b.hidden = false; b.className = gauge ? 'wide' : '';
  b.style.left = (left * z) + 'px'; b.style.top = (top * z) + 'px'; b.style.width = (w * z) + 'px';
  const rows = [];
  const yr = (seen) => (g.year != null && g.turn != null ? g.year - (g.turn - seen) * ((g.opts && +g.opts.yearsPerTurn) || 10) : '');
  const nm = (o) => (o >= 0 && g.players[o] ? g.players[o].name : TL('No One'));
  const t10 = Math.round(10 * H().seenT(p, mine ? st : (k || st))), gr = Math.trunc(100 * (mine ? st : k).g / Math.max(0.01, p.homeG));
  if (!mine && !(k && k.explored)) { b.innerHTML = ''; b.append(line('nm', st.name), line('none', TL('No Information'))); mid505(b, w); return; }
  if (mine) rows.push([TL('Income:'), a.money(st.oInc != null && rsG.sensedOwner ? st.oInc : Math.round(H().planetIncome(g, p, st)))], [TL('Pop:'), H().niceNum(H().popNum(g, st.pop))]);
  else if (k.owner >= 0 && k.seen === g.turn && k.pop > 0) rows.push([TL('Owner:'), nm(k.owner)], [TL('Pop:'), H().niceNum(H().popNum(g, k.pop))]);
  else rows.push([TL('Info:'), String(yr(k.seen))], [TL('Owner:'), nm(k.owner)]);
  rows.push([TL('Temp:'), (a.degF ? a.degF(t10 / 10) : (t10 / 10).toFixed(1) + '°F')], [TL('Grav:'), Math.trunc(gr / 100) + '.' + String(gr % 100).padStart(2, '0') + 'G'], [TL('Metal:'), H().niceNum(Math.round((mine ? st : k).metal))]);
  b.innerHTML = ''; b.append(line('nm' + (mine && st.abandon301 ? ' gone' : ''), st.name));
  if (mine && st.abandon301) { const nm = b.lastChild, w = document.createElement('span'); w.append(...nm.childNodes); nm.append(w); } // (struck out as wide as the name)
  rows.forEach(([l, val], i) => { const r = line('row', ''); r.style.top = U(25 + 10 * i - 8); r.append(span2('lb', l), span2('vl', val)); b.append(r); });
  if (gauge) { const q = gaugeOf(st); if (over) q.style.marginLeft = U(9); b.append(q); } // (the gauge doesn't take the box's last 9 to the left)
  mid505(b, w);
};
// (the box's centred lines begin on a whole pixel, cut short, as QuickDraw's do)
const MIDCV = document.createElement('canvas').getContext('2d');
function mid505(b, w) {
  b.querySelectorAll('.nm, .none').forEach(e => { MIDCV.font = (e.classList.contains('nm') ? 'bold ' : '') + NAME_FONT; const tw = Math.round(MIDCV.measureText(e.textContent).width); e.style.textAlign = 'left'; e.style.right = 'auto'; e.style.whiteSpace = 'nowrap'; e.style.left = U(Math.floor((w - tw) / 2)); });
}
// ---------- the map's scroll bars ----------
// The scrolling view 'Mscr' (PPob 136) keeps a Mac OS 9 scroll bar, 16 wide, at the map's right and foot: Platinum's proportional thumb
// (lavender, shots 008 and 034: (153, 153, 248) with its lighter left and darker right edge) and both arrows together at the end, as
// Appearance's "smart scrolling" draws them (shot 008: the horizontal bar's arrows at 975 and 990, the vertical's at 700 and 720).
const BAR = 15; // (its black line and 14)
T.mapInset = () => (de.classList.contains('m5win') ? [BAR * (M5.s || 1), (BAR + 1 + (chatShown() ? CHATH : 0)) * (M5.s || 1)] : [0, 0]); // (and a black row above the map, #mapwrap's border)
const SB = { h: null, v: null };
const mapBox = () => { const a = A(), m = a && a.map && a.map(); return m ? [m.w, m.h] : [0, 0]; };
function scrollBar(vertical) {
  const b = document.createElement('div'); b.className = 'm5sb ' + (vertical ? 'v' : 'h'); b.setAttribute('aria-hidden', 'true');
  b.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>';
  const step = (d, page) => { const a = A(), v = a.UI.view, [w, h] = mapBox(); const n = page ? (vertical ? h : w) * 0.9 : v.s;
    if (vertical) v.oy -= d * n; else v.ox -= d * n; T.clampView(v, { G: a.G, mapW: w, mapH: h }); a.draw(); };
  const hold = (el, d) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); step(d); const t = setInterval(() => step(d), 80); const up = () => { clearInterval(t); window.removeEventListener('pointerup', up); }; window.addEventListener('pointerup', up); });
  hold(b.querySelector('.a0'), -1); hold(b.querySelector('.a1'), 1);
  const tr = b.querySelector('.tr'), th = b.querySelector('.th');
  tr.addEventListener('pointerdown', (e) => { if (e.target !== tr) return; e.preventDefault(); const r = th.getBoundingClientRect(); step((vertical ? e.clientY < r.top : e.clientX < r.left) ? -1 : 1, true); });
  th.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation(); const a = A(), v = a.UI.view, [w, h] = mapBox(), L = limits(v, a.G, w, h), R = tr.getBoundingClientRect(), T0 = th.getBoundingClientRect();
    const span0 = (vertical ? R.height - T0.height : R.width - T0.width) || 1, lim = vertical ? L.y : L.x, p0 = vertical ? e.clientY : e.clientX, o0 = vertical ? v.oy : v.ox;
    const mv = (ev) => { const d = ((vertical ? ev.clientY : ev.clientX) - p0) / span0 * (lim[1] - lim[0]); if (vertical) v.oy = o0 - d; else v.ox = o0 - d; T.clampView(v, { G: a.G, mapW: w, mapH: h }); a.draw(); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  return b;
}
// The bar's right end (Mac OS 9's, shot 015): the time as the Date & Time control panel shows it, "3:28 PM", and the application menu
// (the front program's icon and name). Not the game's: the system's, as the captures show it; nothing to click.
function menuRight() {
  const mb = document.getElementById('menubar'); if (!mb) return;
  let r = mb.querySelector('.m5mbr');
  if (!r) { r = document.createElement('div'); r.className = 'm5mbr'; r.setAttribute('aria-hidden', 'true'); r.innerHTML = '<span class="m5tm" translate="no"></span><i class="m5gv"></i><span class="m5ap"><i class="m5ic"></i><span translate="no">Spaceward Ho!</span></span>'; mb.append(r); }
  const d = new Date(), h = d.getHours(), t = (h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'), day = aqua() ? d.toLocaleDateString(de.lang || 'en', { weekday: 'short' }) + ' ' : ''; // ("Thu 10:15 PM" on Mac OS X)
  const tm = r.querySelector('.m5tm'); if (tm.textContent !== day + t) tm.textContent = day + t;
  logoWord();
}
setInterval(() => { if (de.classList.contains('m5win')) menuRight(); }, 10000);
const prevAfterDrawSB = T.afterDraw;
T.afterDraw = () => {
  if (prevAfterDrawSB) prevAfterDrawSB();
  if (mapOn()) menuRight();
  const wrap = document.getElementById('mapwrap'); if (!wrap) return;
  if (!mapOn()) { wrap.querySelectorAll('.m5sb, .m5corner').forEach(x => x.remove()); SB.h = SB.v = null; return; }
  if (!SB.h || !SB.h.isConnected) { SB.h = scrollBar(false); SB.v = scrollBar(true); const c = document.createElement('i'); c.className = 'm5corner'; wrap.append(SB.h, SB.v, c); }
  const a = A(), v = a.UI.view, [w, h] = mapBox(), L = limits(v, a.G, w, h);
  // (the view scrolls in steps of 16: a bar's range is the hidden part in whole steps, and its place the scroll in whole steps, both rounded up; the running 5.0.5's thumbs at four zooms, 24 Dec 2026)
  const put = (bar, lim, o, vis, len) => { const tot = vis + 16 * Math.ceil(Math.max(0, len - vis) / 16 - 1e-6); const th = bar.querySelector('.th'), up = (n) => Math.ceil(n / 16 - 1e-6), f = lim[1] > lim[0] ? up(lim[1] - o) / up(len - vis) : 0;
    bar.classList.toggle('off', !(lim[1] > lim[0])); th.style.setProperty('--f', String(Math.max(0, Math.min(1, f)))); th.style.setProperty('--z', String(Math.max(0.06, Math.min(1, vis / tot)))); };
  put(SB.h, L.x, v.ox, w - 1, a.G.W * v.s); put(SB.v, L.y, v.oy, h, a.G.H * v.s);
};

// ---------- the chat strip ----------
// PPob 136's 'Sdvw' (447 x 58) under a resizer, 59 rows of the map's own, shown when more than one person plays (FUN_100670e0, called with
// the people counted by FUN_10057de0: all players less the computers), whether the game is a network one or was opened from a file: a white
// pane 'chat' that keeps the lines, "Send To:" (the pop-up 'STpp', MENU 201: Everyone, Allies, Best Buddies, a line, then every player by
// number, computers too), and the entry field 'entr' (191 characters); Return sends. Seen in the running 5.0.5 with three people, 24 Dec 2026
// (private repo audit/mac-5.0.5/sheepshaver-24dec/chat-*.png).
// A line goes to everyone's program, which shows it (FUN_10050fd0, "%s (to %s): %s") if it wrote it, is the one named, or it is for everyone,
// for allies and the two have a pact, or for best buddies and they are; the writer reads "You". "Allies" and "Best Buddies" are grey with none,
// your own name and a beaten player's always (FUN_1005c880); a choice that goes grey becomes Everyone. The lines and the choice stay from
// turn to turn; they are not in the saved game.
// Here: the lines, whom they may be written to and the sending are every look's (js/chat.js; the words and sounds, js/rules-original.js typedChat). The pane's
// resizer isn't here (nor are the window's others).
const CHATH = 59, HC = () => window.HOCHAT;
const chatOn = () => { const a = A(); return !!(a && a.G && de.classList.contains('m5win') && HC() && HC().on()); };
T.ownChat = chatOn;
// (people who share one computer may put the strip away, for the map's rows and the Shift shortcuts: "Chat line" in the Ho! menu, a modern convenience; Jake, 25 Dec 2026. Online it always shows)
const chatMayHide = () => { const a = A(); return chatOn() && mapOn() && !a.G.online && !!(a.G.opts && a.G.opts.modern); };
const chatShown = () => chatOn() && !(chatMayHide() && A().Prefs.chatLine === false);
function chatLineTick() { const a = A(); a.Prefs.chatLine = a.Prefs.chatLine === false; a.savePrefs(); chatStrip(); a.renderPanel(); }
// (whatever is typed goes to the strip, so a capital that begins a line runs no command: the Shift shortcuts are off in a game with it, and the page says so once: Jake, 25 Dec 2026)
T.typesToChat = () => chatShown() && de.classList.contains('m5chat');
Object.defineProperty(T, 'chatNoteWords', { configurable: true, get: () => ['Shift shortcuts are off in a game with chat', 'Whatever you type goes to the chat line, capitals too. With the Shift shortcuts on, the T that begins a message would end your turn.', 'Use the menus, or ⌘ or Ctrl + the key.', ...(chatMayHide() ? ['If you share this computer and don’t need the chat, untick Chat line in the Ho! menu: the Shift shortcuts come back.'] : [])] });
function chatShow(bottom) {
  const box = document.getElementById('m5chat'); if (!box) return;
  const pane = box.querySelector('.m5cpane'), L = HC().lines();
  const key = A().ME + '|' + A().Prefs.vocal + '|' + TL('You') + '|' + L.map(l => l.id).join(); if (pane.dataset.key === key) return;
  pane.dataset.key = key;
  pane.replaceChildren(...L.map((l) => { const d = document.createElement('div'); d.textContent = HC().shown(l); return d; }), Object.assign(document.createElement('div'), { className: 'end' }));
  if (bottom !== false) pane.scrollTop = pane.scrollHeight;
}
T.onChat = (bottom) => { if (chatOn()) chatShow(bottom); };
function chatPopup(sel) {
  const items = HC().choices(), to = HC().to(); // (none where a line goes to everyone: 4.0.5's rules)
  const key = JSON.stringify(items); if (sel.dataset.key !== key) {
    sel.dataset.key = key; sel.replaceChildren();
    (items.length ? items : [[-4, TL('Everyone'), true]]).forEach(([v, t, on], i) => { if (i === 3) sel.append(document.createElement('hr')); const o = new Option(t, v); o.disabled = !on; sel.append(o); });
  }
  if (sel.value !== String(to)) sel.value = String(to);
  // (a translation longer than the program's words is written smaller, to fit the 78 pixels before the arrows; a player's name is cut, as there)
  MIDCV.font = 'bold 12px Charcoal, "Charcoal Stand-in", Chicago, "Lucida Grande", Geneva, sans-serif'; const w = to < 0 ? MIDCV.measureText(sel.options[sel.selectedIndex].text).width : 0;
  sel.style.fontSize = w > 78 ? U(Math.max(8, Math.floor(12 * 78 / w))) : '';
}
function chatSend(inp) { const t = inp.value; if (!t) return; inp.value = ''; HC().send(t, (x) => { if (!inp.value) inp.value = x; }); }
let chatWho = null; // (whose turn the field was last drawn in)
function chatStrip() {
  const wrap = document.getElementById('mapwrap'), on = mapOn() && chatShown(); let box = document.getElementById('m5chat');
  if (de.classList.contains('m5chat') !== on) { de.classList.toggle('m5chat', on); setTimeout(() => A().resize()); } // (the map gives up its rows, or has them back)
  if (!on) { if (box) box.remove(); return; }
  const a = A(), who = (a.G.gameId || a.G.seed) + '|' + a.ME; if (chatWho !== who) { chatWho = who; if (box) box.querySelector('.m5cin').value = ''; } // (another person's turn: nothing of the last one's shows)
  if (!box) {
    box = elx('div'); box.id = 'm5chat'; box.setAttribute('role', 'group');
    const pane = elx('div', 'm5cpane'); pane.setAttribute('role', 'log'); pane.setAttribute('translate', 'no'); pane.tabIndex = 0;
    const bar = elx('div', 'm5sb v m5csb off'); bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>';
    const lab = elx('label', 'm5csend'), sel = elx('select', 'm5cto'), well = elx('span', 'm5cwell'), inp = elx('input', 'm5cin');
    lab.htmlFor = sel.id = 'm5cto'; sel.setAttribute('translate', 'no'); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.enterKeyHint = 'send';
    sel.addEventListener('change', () => HC().setTo(sel.value));
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); chatSend(inp); } else if (e.key === 'Escape') inp.blur(); });
    well.append(inp); box.append(pane, bar, lab, sel, well, elx('i', 'm5ccross')); wrap.append(box);
    barFor(pane, bar, () => 12 * (M5.s || 1));
  }
  box.setAttribute('aria-label', TL('Chat')); { const l = box.querySelector('.m5csend'); l.textContent = TL('Send To:'); l.classList.toggle('own', l.textContent === 'Send To:'); } box.querySelector('.m5cin').setAttribute('aria-label', TL('Message'));
  box.querySelector('.m5cin').maxLength = HC().rule().max; chatPopup(box.querySelector('.m5cto')); chatShow(); if (a.chatShiftNote) a.chatShiftNote();
}
const prevAfterDrawChat = T.afterDraw;
T.afterDraw = () => { if (prevAfterDrawChat) prevAfterDrawChat(); chatStrip(); };
// What is typed with the window in front goes to the entry field (FUN_10062950), but Return, Enter and Space while a report waits to be read.
// (Capitals too: the remake's own Shift + a letter is off meanwhile, T.typesToChat above.)
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !e.key || e.key.length !== 1 || !de.classList.contains('m5chat') || document.querySelector('.scrim')) return;
  const a = A(), t = e.target, inp = document.querySelector('#m5chat .m5cin'); if (!inp || t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
  if (e.key === ' ' && (a.UI.msgIdx < a.UI.inbox.length || t && t !== document.body && t.closest && t.closest('button, a, [role=button], [tabindex]'))) return;
  inp.focus(); // (the letter goes to the field that has the keyboard now)
}, true);

// ---------- End Turn (unit 5) ----------
// LHoEndTurnView (FUN_100a6f64; PPob 136 'Hend', 83 x 83): the glass globe, PICT 10000 (0, 423)-(83, 506), or (85, 423)-(168, 506) while
// pressed, in transparent mode; on it the clock's window, PICT 10000 (158, 147)-(196, 167) at (22, 50), and in it the time the turn has
// taken, minutes:seconds, Geneva 9, right-aligned at 55 on the baseline 63, in green (shot 034's #54c83c, taken out of its P3: #00cb08; that is not the table's +0x12, #1fb714, so which entry is not settled).
// A click inside the oval ends the turn (FUN_100a6dd4: PtInRgn on the oval). It stands at the map's foot left (shots 008, 034: 7 in
// from the map's edge, 4 above the scroll bar). (The timed turn's clock and arc: below.)
const CLK = { last: null, timer: null };
function globe() {
  const wrap = document.getElementById('mapwrap'); if (!wrap) return null;
  let g = document.getElementById('m5clk');
  if (!g) {
    g = document.createElement('div'); g.id = 'm5clk';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'clock m5globe'; b.setAttribute('aria-label', TL('End Turn')); b.setAttribute('aria-keyshortcuts', 'T');
    const wd = document.createElement('span'); wd.className = 'm5wedge'; const t = document.createElement('span'); t.className = 'm5time'; b.append(wd, t);
    // (inside the oval only, as the program's PtInRgn)
    const inOval = (e) => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; return x * x + y * y <= 0.25; };
    b.addEventListener('pointerdown', (e) => { if (inOval(e)) b.classList.add('down'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => b.addEventListener(k, () => b.classList.remove('down')));
    b.addEventListener('click', (e) => { if (e.detail && !inOval(e)) return; const a = A(); if (a && a.G && !a.G.over) a.doEndTurn(); });
    g.append(b); wrap.append(g);
  }
  return g;
}
// The clock and the wedge (FUN_100a6f64): with no time limit on turns (the remake's games), the clock is the game's time played, hours:minutes
// ((+0x98 + +0x9c) ticks / 60 / 60: a reloaded game goes on counting, Jake's shot 039 reads 2:09 in 3190), and the wedge a second hand:
// PaintArc from 12 o'clock clockwise over (seconds % 60) x 6 degrees, in greenColor blended over the globe (PenMode 0x20; the blend's
// weight OpColor 20000 / 65535, the code section's constant at TOC -0x668c; greenColor is old-style QuickDraw's (0, 100, 17), the palette's entry 11).
// With a turn time limit (the game's +100, ticks; the remake's G.opts.timeLimit, rules-original.js TIME_LIMIT_505) the same routine reads the
// player's record instead: the clock is the bank (+0x94, ticks / 60 as minutes:seconds; the remake's p.timeBank), not the time left in all,
// and the wedge the share of the limit this turn has used (+0x98 x 360 / +100; p.timeUsed), PaintArc(360 - that, that): it ends at 12 o'clock
// and grows anticlockwise, the whole oval once the limit is passed and the bank pays. No capture shows it: the globe carries the "i"
// (mac505-timed-clock). The untimed time is kept with the game (G.played505, seconds), counted while the page is shown.
function clockTick() {
  const a = A(), g = document.getElementById('m5clk'); if (!g) return;
  const on = mapOn() && a && a.G && !a.G.over; g.hidden = !on; if (!on) { CLK.last = null; return; }
  const now = Date.now();
  if (CLK.last != null && !document.hidden) a.G.played505 = (a.G.played505 || 0) + Math.min(5, (now - CLK.last) / 1000);
  CLK.last = now;
  const lim = a.G.opts && a.G.opts.timeLimit > 0 && H().rules(a.G).timeLimit, p = a.me(), w = g.querySelector('.m5wedge');
  if (lim && lim.ids.includes(a.G.rules) && p) {
    const L = a.G.opts.timeLimit, sec = Math.floor(Math.max(0, p.timeBank || 0) / 60), arc = Math.trunc(Math.min(L, p.timeUsed || 0) * 360 / L);
    g.querySelector('.m5time').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    if (w) { w.style.setProperty('--from', (360 - arc) + 'deg'); w.style.setProperty('--deg', arc + 'deg'); }
    inferred(g, 'mac505-timed-clock');
    return;
  }
  const t = Math.floor(a.G.played505 || 0), min = Math.floor(t / 60);
  g.querySelector('.m5time').textContent = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');
  if (w) { w.style.setProperty('--from', '0deg'); w.style.setProperty('--deg', ((t % 60) * 6) + 'deg'); }
  const i = g.querySelector('.m5inferred'); if (i) i.remove();
}
const prevAfterDraw2 = T.afterDraw;
T.afterDraw = () => { if (prevAfterDraw2) prevAfterDraw2(); if (!mapOn()) { const g = document.getElementById('m5clk'); if (g) g.hidden = true; return; } globe(); clockTick(); if (!CLK.timer) CLK.timer = setInterval(clockTick, 1000); };
// ---------- the reports (unit 5) ----------
// One report is drawn by FUN_100b9530 wherever it shows: its picture (PICT 9000 + its kind, a player's hat, or a planet) at the left, its
// words in Geneva 9 in the box from 54 to 200 (46 high), and for the new year (report 0x3f4) the year in the big digits of PICT 10000
// ((173 + 26 d, 468), 24 x 29, 24 apart) in place of the words; "more..." (STR# 6001.31) under it while more reports follow.
// The bubble (LHoMessageView, FUN_1009be84; PPob 136 'Hmsg', 221 x 80, 89 right of the globe and 2 below its top): PICT 10000
// (466, 256)-(687, 336) blended through a round rect (12), the current report drawn 12 in and 7 down, in white; a click shows the next.
// The Message History window (PPob 143, a floating window 223 x 408 at (4, 42); Window > Message History, ⌘1, ticked while shown): the
// turn's reports one under another in black (LHoReportView 'rpvw' at (4, 4)), the newest last, with its scroll bar.
const DIGITS = 'assets/skins/mac5/digits.png';
// (the pictures that are DirectBitsRgn: DrawPicture paints them only inside their mask region, so the bubble shows round them, shots 006,
// 090 and 143; tools/extract/repmasks.py cut them from the PICTs' regions)
const REP_MASKED = new Set(['m9000', 'm9001', 'm9002', 'm9003', 'm9004', 'm9006', 'm9007', 'm9008', 'm9009', 'm9027', 'm9028', 'm9029', 'm9030', 'm9031', 'm9032', 'm9049', 'm9051']);
const yearOf = (m) => { const t = String(m.text || ''); const y = m.icon === 'm9024' && m.quiet && t.match(/\b(\d{4})\b/); return y ? y[1] : null; };
function entry(m, more) {
  const a = A(), e = document.createElement('div'); e.className = 'm5rep';
  const y = yearOf(m), ic = a.msgIconEl && !y ? a.msgIconEl(m) : null; // (a year is its digits alone, FUN_100b9530; seen in SheepShaver, 24 Dec 2026)
  if (ic) { ic.classList.add('m5ric'); const face = !/\/m9\d{3}\.png/.test(ic.getAttribute('src') || '');
    // each picture at its own size (FUN_100b9530); a hat in a square of 50, 2 left and 3 up (FUN_1008fbe0)
    if (face) ic.classList.add('m5rface');
    else { const size = () => { if (ic.naturalWidth) { ic.style.width = `calc(${ic.naturalWidth} * var(--u))`; ic.style.height = `calc(${ic.naturalHeight} * var(--u))`; } }; ic.addEventListener('load', size); size(); }
    const k = ic.tagName === 'IMG' && (ic.getAttribute('src') || '').match(/sprites\/(m9\d{3})\.png$/); if (k && REP_MASKED.has(k[1])) ic.src = `assets/skins/mac5/rep/${k[1]}.png`; e.append(ic); }
  if (y) { const d = document.createElement('div'); d.className = 'm5year'; d.setAttribute('aria-label', y);
    for (const ch of y) { const i = document.createElement('i'); i.style.backgroundPosition = `calc(${-24 * +ch} * var(--u)) 0`; d.append(i); } e.append(d); }
  else { const t = document.createElement('div'); t.className = 'm5rtext'; { const w = H().say(a.G, m.text); t.textContent = a.degText ? a.degText(w) : w; if (w !== m.text) t.dataset.said = ''; } e.append(t); }
  // (a technology's new level over its picture: Geneva 16 bold, black and then red a pixel up and left)
  { const n = !y && m.tech && (/^You now have .*\((\d+)\)\.$/.exec(m.text) || /^Your .* Technology has reached level (\d+)\.$/.exec(m.text)); if (n) { const l = document.createElement('div'); l.className = 'm5rlev'; l.setAttribute('aria-label', n[1]); for (const ch of n[1]) { const i = document.createElement('i'); i.style.backgroundPosition = `calc(${-14 * +ch} * var(--u)) 0`; l.append(i); } e.append(l); } }
  if (more) { const mo = document.createElement('div'); mo.className = 'm5more'; mo.textContent = TL('more...'); e.append(mo); }
  return e;
}
function history(inbox) {
  const wrap = document.getElementById('mapwrap'); if (!wrap) return null;
  let w = document.getElementById('m5hist');
  if (!w) {
    w = document.createElement('section'); w.id = 'm5hist'; w.setAttribute('aria-label', TL('Message History')); w.dataset.rpClose = '.m5close'; // (tools/real-play.js closes it, as a person would, when it covers a star it needs)
    const bar = document.createElement('div'); bar.className = 'm5wtitle'; bar.innerHTML = '<i class="m5close"></i><span></span><i class="m5wbox"></i>';
    bar.querySelector('span').textContent = TL('Message History');
    bar.querySelector('.m5close').addEventListener('click', () => { keepOpen('hist', false); w.hidden = true; });
    const list = document.createElement('div'); list.className = 'm5hlist';
    const body = document.createElement('div'); body.className = 'm5hbody';
    const sb = document.createElement('div'); sb.className = 'm5hsb off'; sb.setAttribute('aria-hidden', 'true');
    sb.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ln"></i><i class="ar a0"></i><i class="ln"></i><i class="ar a1"></i><i class="ln"></i><i class="gr"></i>';
    body.append(list, sb); const grow = document.createElement('i'); grow.className = 'm5grow'; grow.setAttribute('aria-hidden', 'true');
    w.append(bar, body, grow); document.getElementById('main').append(w);
    barFor(list, sb); growBy(grow, w, 46); midTitle(bar); w.addEventListener('pointerdown', () => toFront5(w), true);
    if (A().winDrag) A().winDrag(w, bar, 'mac5.0.5.history'); else dragBy(bar, w);
  }
  const list = w.querySelector('.m5hlist'); list.innerHTML = '';
  // (a report clicked, FUN_100b9254: inverted while the button is down, then its action: its battle, its star, the big battle's sentence ...)
  inbox.forEach((m) => { const e = entry(m, false); e.addEventListener('pointerdown', () => e.classList.add('m5inv')); e.addEventListener('pointerleave', () => e.classList.remove('m5inv'));
    e.addEventListener('click', () => { e.classList.remove('m5inv'); const a = A(); if (a.reportAction) a.reportAction(m); }); list.append(e); });
  w.hidden = !(OPEN5.hist && mapOn()); closeUp(w);
  // (a game opened or a turn ended: at the newest, as seen in SheepShaver, 24 Dec 2026; a click on the bubble leaves it where it is)
  const now = [A().G && A().G.gameId, A().G && A().G.year, inbox.length].join(); if (HIST.at !== now) { HIST.at = now; const end = () => { list.scrollTop = list.scrollHeight; }; end(); requestAnimationFrame(end); }
  return w;
}
// (the row is 46 pixels, four lines and a bit, and the English fits; a translation that needs five or six has its lines closed up, so that none is lost)
function closeUp(w) { if (w.hidden) return; for (const t of w.querySelectorAll('.m5rtext[data-said]')) { t.classList.remove('m5t5', 'm5t6'); for (const c of ['m5t5', 'm5t6']) if (t.scrollHeight > t.clientHeight + 1) { t.classList.remove('m5t5'); t.classList.add(c); } } }
// The sounds, from the program (25 Dec 2026). A report's plays as the bubble turns to it (FUN_1009bbc4, FUN_1009cff0), with no click for the one put away; the report the bubble opens with, after a
// turn or in an opened game, is silent (FUN_1009c0d0 only draws it); a report clicked in the Message History plays its own (FUN_100b9254).
T.quietNext = true;
T.soundAfterBox = true; T.wonQuiet = true; // (FUN_100967c0, the You Won box, makes no sound: the report's 7021 is the one)
{ const was = T.messageLook; T.messageLook = (m, l, ctx) => { const t = Object.assign({}, l, (was && was(m, l, ctx)) || {}); if (ctx && ctx.moved === false) t.silent = true; return t; }; }
{ const was = T.reportTap; T.reportTap = (m, id, look) => { if (was) was(m, id, look); const s = look ? look.sound : /^Year \d+:/.test(m.text || '') ? 7001 : m.sound; if (s) A().Sound.play(s); }; }
// The turn's end (FUN_100659ec): 7000 while Auto Play is on, or with two people or more when the turn took over a second (61 ticks); a person alone hears nothing. Auto Play stopped by something
// interesting: 7007. (11111, "New Turn", is in the file and nothing plays it.)
T.turnSound = (kind, o) => (kind === 'stopped' ? 7007 : kind === 'end' && (o.auto || (o.people > 1 && o.late)) ? 7000 : 0);
const HIST = {};
// (its size box: the window grows from its top left, no smaller than WIND 143's min [222, 100] of contents, 8 and 23 of frame round them)
// (Message History's by whole reports, 46 pixels each, cut short: the running 5.0.5, 24 Dec 2026)
function growBy(box, w, row) {
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const r = w.getBoundingClientRect(), p = w.offsetParent ? w.offsetParent.getBoundingClientRect() : { left: 0, top: 0 }, z = M5.s || 1, x0 = e.clientX, y0 = e.clientY; // (no offsetParent: moved, position: fixed)
    if (getComputedStyle(w).position !== 'fixed') { w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.left = (r.left - p.left) + 'px'; w.style.top = (r.top - p.top) + 'px'; } w.style.maxHeight = 'none';
    const mv = (ev) => { w.style.width = Math.max(230 * z, r.width + ev.clientX - x0) + 'px'; let d = ev.clientY - y0; if (row && !de.classList.contains('os-macosx')) { d = Math.floor(d / (row * z)) * row * z; while (r.height + d < 123 * z) d += row * z; } w.style.height = Math.max(123 * z, r.height + d) + 'px'; };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
}
// (a floating window's title is centred on a whole Mac pixel, as QuickDraw puts it, whatever the window's width)
function midTitle(bar) {
  const t = bar.querySelector('span'), upd = () => { const z = M5.s || 1; t.style.left = '0px'; const x = (t.getBoundingClientRect().left - bar.getBoundingClientRect().left) / z; t.style.left = ((Math.ceil(x - .01) - x) * z) + 'px'; };
  if (window.ResizeObserver) new ResizeObserver(upd).observe(bar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
}
// (a floating window moves by its title bar)
function dragBy(bar, w) {
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.m5close')) return; e.preventDefault();
    const r = w.getBoundingClientRect(), p = w.offsetParent.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const mv = (ev) => { w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.left = (ev.clientX - p.left - dx) + 'px'; w.style.top = (ev.clientY - p.top - dy) + 'px'; };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
}
T.m5history = (on) => { keepOpen('hist', on == null ? !OPEN5.hist : !!on); const w = document.getElementById('m5hist'); if (w) { w.hidden = !(OPEN5.hist && mapOn()); if (!w.hidden) { toFront5(w); closeUp(w); } } };
const prevAfterMsg = T.afterMsg;
T.why = () => ({ nofix: true, evac: ['Evacuate Planet', 'Galaxy'], dip: ['Dip Into Savings…', 'Galaxy'] }); // ("Why?" on a report, js/why.js: the page's button, at the bubble's right)
T.afterMsg = (box, info) => {
  if (prevAfterMsg) prevAfterMsg(box, info);
  // (rs.reportHistory: 5.0.5 keeps the past years' reports in it too, AddNewMessage FUN_10071180)
  { const a = A(), me = a && a.me && a.me(); history(((a && a.G && H().rules(a.G).reportHistory && me && me.reportLog) || []).concat(info.inbox || [])); }
  if (!mapOn()) return;
  graphFollow();
  // the bubble: the current report in 5.0.5's drawing, over the page's card (which keeps its click: the next report)
  const card = box.querySelector('.card'); if (!card) return;
  const m = (info.inbox || [])[info.idx]; if (!m) return;
  const e = entry(m, info.idx + 1 < info.inbox.length); e.classList.add('m5bub');
  card.classList.add('m5card'); card.append(e);
};
// ---------- Build Ships (unit 7: PPob 137, LBuildShipsWindow) ----------
// A modal window, 622 x 417, centred (shot 015). At the left the design list (LShipTypesDataBrowser 'stcv', 150 x 405): each design as
// "Name (W/S) Type" over its picture, the chosen one on lavender. In the middle the figures (Dev Cost, Pro Cost, Metal Cost, Built,
// In Service), the name, the Type pop-up (MENU 210) and the five tech sliders (Range ... Mini: minimum at the left, maximum at the right,
// the value above). At the right the ship (LShipTypeView), Your Current Reserves (LHoPiles 'monB' / 'metB'), Number To Build (a field
// with arrows, a slider from 0 to the maximum, "<max>", Allow Debt, the cost in money and metal) and Ship Build Capacity Left.
// The figures are FUN_1009ab50's, worked out when the window opens and after every change (5.0.5 left them to the list's and sliders'
// messages, so a window opened on the design already chosen showed the layout's "$100", "999", "<10>": Jake's issue M1, not kept):
// Dev Cost the first ship's whole price (dimmed once one is built), Pro Cost and Metal Cost each further ship's; the maximum is the
// lower of what the money allows (the savings, with Allow Debt the borrowing limit too; a design never built pays its Dev Cost for the
// first) and what the metal allows, then no more than the colony's capacity left; the cost of n is Dev + (n - 1) Pro (or n Pro), n Metal.
// The window opens on the design chosen last in this game, else the newest (FUN_10099420); with none, on a Scout at the best tech.
// A Platinum list (the Build Ships, Scrap Ship Types and Group Fleets lists: shots 015, 019, 090, jake3 004): the PPob rect holds a 2-pixel
// focus ring (#7575ce outside, #5959b2 in), then the list's dark frame, #eeeeee inside, and at its right a scroll bar 15 wide (a black line,
// then a 14-pixel track) with both arrows together at the foot, 15 each. While the list fits there is no thumb and the arrows are grey on the
// flat track (the shots); while it does not, the thumb and arrows are the map's bars' (shot 008).
function listFrame(list, x, y, w, h) {
  at(list, x + 2, y + 2, w - 4, h - 4); list.classList.add('m5pl');
  const b = document.createElement('div'); b.className = 'm5sb v m5lsb off'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>';
  at(b, x + w - 18, y + 2, 15, h - 5);
  barFor(list, b);
  const cond = () => list.querySelectorAll('.m5brow .nm').forEach(n => { n.classList.remove('cond'); const sr = n.parentElement.classList.contains('m5sr'); if (sr) { n.style.left = '0px'; n.style.right = 'auto'; } if ((sr ? n.offsetWidth : n.scrollWidth) > n.parentElement.clientWidth - (sr ? M5.s || 1 : 0)) n.classList.add('cond');
    if (sr) { const z = M5.s || 1; n.style.left = Math.trunc(((n.parentElement.clientWidth - n.offsetWidth) / z - 1) / 2) * z + 'px'; } });
  new MutationObserver(cond).observe(list, { childList: true }); setTimeout(cond);
  list.after(b); // (placed once the list is in its window: see the callers)
  list.m5bar = b;
  return list;
}
// (a scroll bar's working parts: the arrows step a row, the track a page, the thumb drags; 'off' while the list fits)
function barFor(list, b, rowPx) {
  const tr = b.querySelector('.tr'), th = b.querySelector('.th');
  const rows = () => b.classList.contains('m5hsb') && !de.classList.contains('os-macosx');
  const upd = () => { const H0 = list.scrollHeight, V = list.clientHeight, max = H0 - V; b.classList.toggle('off', max <= 1);
    let z = Math.max(0.06, Math.min(1, V / Math.max(1, H0))); if (b.classList.contains('m5lsb')) { const t = tr.clientHeight / (M5.s || 1); if (t > 0) z = Math.floor(z * t) / t; } // (whole pixels, cut short: Scrap Ship Types in the running 5.0.5)
    // (Message History's bar counts whole reports: its length is the track's, lines and all, times the rows it shows, the cut one too, over one more than there are, cut short;
    // right for four games and three heights in the running 5.0.5, 24 Dec 2026: 56, 42, 42, 40, 88, 22 and 17 pixels)
    if (rows()) { const t = Math.round(tr.clientHeight / (M5.s || 1)), n = list.children.length, L = Math.floor((t + 2) * (Math.floor(V / rowH()) + 1) / (n + 1)); if (t > 0) z = Math.max(8, L - 2) / t; }
    th.style.setProperty('--z', String(z)); th.style.setProperty('--f', String(max > 0 ? list.scrollTop / max : 0)); };
  const rowH = () => { if (rowPx) return rowPx(); const r = list.firstElementChild; return r ? r.getBoundingClientRect().height : 20; };
  const step = (d, page) => { list.scrollTop += d * (page ? rows() ? Math.max(1, Math.floor(list.clientHeight / rowH()) - 1) * rowH() : list.clientHeight : rowH()); upd(); }; // (a page of Message History is its whole rows less one)
  for (const [sel, d] of [['.a0', -1], ['.a1', 1]]) b.querySelector(sel).addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.classList.contains('off')) return; step(d); const t = setInterval(() => step(d), 80); const up = () => { clearInterval(t); window.removeEventListener('pointerup', up); }; window.addEventListener('pointerup', up); });
  tr.addEventListener('pointerdown', (e) => { if (e.target !== tr || b.classList.contains('off')) return; e.preventDefault(); const r = th.getBoundingClientRect(); step(e.clientY < r.top ? -1 : 1, true); });
  th.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const R = tr.getBoundingClientRect(), T0 = th.getBoundingClientRect(), span0 = (R.height - T0.height) || 1, p0 = e.clientY, s0 = list.scrollTop;
    const mv = (ev) => { const y = s0 + (ev.clientY - p0) / span0 * (list.scrollHeight - list.clientHeight); list.scrollTop = rows() ? Math.round(y / rowH()) * rowH() : y; upd(); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  list.addEventListener('scroll', upd);
  if (window.ResizeObserver) new ResizeObserver(upd).observe(list);
  new MutationObserver(upd).observe(list, { childList: true, subtree: true });
  b.update = upd; return b;
}
const BUILD = { game: null, last: null };
const TYPE_ORDER = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio']; // (MENU 210)
const KEYS5 = ['R', 'V', 'W', 'S', 'M'], LAB5 = ['Range:', 'Speed:', 'Weapons:', 'Shields:', 'Mini:'];
const elx = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const at = (e, x, y, w, h) => { e.style.left = U(x); e.style.top = U(y); if (w != null) e.style.width = U(w); if (h != null) e.style.height = U(h); return e; };
const inService = (g, pid, did) => g.fleets.reduce((n, f) => n + (f.owner === pid && f.ships && f.ships[did] ? f.ships[did] : 0), 0);
function pile(kind, have, spend) {
  // LHoPiles (FUN_100bdc74): a unit of max(have, 2,500,000 money or 100,000 metal) / 36; up to 36 pictures in three stacks (half, a
  // third, the rest), each 3 above the last, the next stack 12 (then 11) to the right and 3 lower; the last ones (what the purchase spends)
  // in the dimmed picture, the metal's 10 further right. PICT 4050 / 4051 (money), 4060 / 4061 (metal).
  const c = document.createElement('canvas'); const W = kind ? 100 : 100, H = 72; c.width = W; c.height = H; c.className = 'm5pile';
  const pics = kind ? ['p4060', 'p4061'] : ['p4050', 'p4051'];
  const im = pics.map(n => { const i = new Image(); i.src = 'assets/skins/mac5/' + n + '.png'; return i; });
  const draw = () => {
    const x = c.getContext('2d'); x.clearRect(0, 0, W, H); if (!im[0].complete || !im[1].complete) return;
    const unit = Math.ceil(Math.max(have, kind ? 100000 : 2500000) / 36);
    const n = Math.min(36, Math.trunc(have / unit) + 1), k = spend > 0 ? Math.trunc(spend / unit) + 1 : 0;
    let left = n - k, dim = false, ph = im[0].height, bx = 0, by = H - ph - 6, shift = 0;
    const stacks = [Math.trunc(n / 2), Math.trunc(n / 3), n - Math.trunc(n / 2) - Math.trunc(n / 3)], offs = [[0, 0], [12, 3], [11, 3]];
    stacks.forEach((cnt, si) => { bx += offs[si][0]; by += offs[si][1]; let y = by;
      for (let i = 0; i < cnt; i++) { left--; if (left < 0 && !dim) { dim = true; if (kind) shift = 10; } x.drawImage(dim ? im[1] : im[0], bx + shift, y); y -= 3; } });
  };
  im.forEach(i => { i.onload = draw; }); draw(); c.redraw = draw;
  return c;
}
function buildWindow(sid) {
  const a = A(), g = a.G, p = a.me(), star = g.stars[sid];
  if (!star || star.owner !== a.ME) return false;
  if (BUILD.game !== g.gameId) { BUILD.game = g.gameId; BUILD.last = null; }
  const live = () => p.designs.filter(d => !d.scrapped && H().canBuildType(g, p, d.type));
  const types = TYPE_ORDER.filter(t => H().TYPES[t] && H().canBuildType(g, p, t));
  const st = { spec: null, design: null, name: '', n: 1, debt: false };
  const maxSpec = (type) => { const L = H().designLimits(g, p, type), sp = { type }; KEYS5.forEach(k => { sp[k] = Math.max(H().designMin(g, k, type), L[k] || 0); }); if (type === 'satellite') sp.R = 0; return sp; };
  const pick = (d) => { st.design = d; st.spec = { type: d.type, R: d.R, V: d.V, W: d.W, S: d.S, M: d.M }; st.name = d.name; BUILD.last = d.id; };
  { const ds = live(), last = ds.find(d => d.id === BUILD.last); if (last) pick(last); else if (ds.length) pick(ds[ds.length - 1]); else { st.spec = maxSpec('scout'); } }
  const same = (d, sp) => d.type === sp.type && KEYS5.every(k => (d[k] | 0) === (sp[k] | 0));
  const body = elx('div', 'm5build');
  const list = elx('div', 'm5blist');
  const mid = (cls, text, x, y, w) => at(elx('span', 'm5t ' + cls, text), x, y, w, 14);
  const lb = (t, x, y, w) => body.append(mid('r b', TL(t), x, y, w));
  lb('Dev Cost:', 191, 10, 65); lb('Pro Cost:', 191, 30, 65); lb('Metal Cost:', 191, 50, 65); lb('Built:', 217, 68, 40); lb('In Service:', 192, 87, 65); // (every part to the pixel of the running 5.0.5's window, 24 Dec 2026)
  const devC = mid('b', '', 260, 10, 65), proC = mid('b', '', 260, 30, 65), metC = mid('b', '', 260, 50, 65), numB = mid('b', '', 261, 68, 30), numE = mid('b', '', 261, 87, 30);
  body.append(devC, proC, metC, numB, numE);
  const shipView = at(elx('div', 'm5shipv'), 355, 9, 240, 100);
  const name = at(elx('input', 'm5name'), 166, 110, 180, 24); name.maxLength = 15; name.setAttribute('aria-label', TL('Ship type name'));
  lb('Type:', 161, 143, 32);
  const typeSel = at(elx('select', 'm5pop5'), 198, 141, 115, 16); typeSel.setAttribute('aria-label', TL('Type:'));
  TYPE_ORDER.forEach(t => { if (!H().TYPES[t]) return; const o = new Option(TL(H().TYPES[t].name), t); o.disabled = !types.includes(t); typeSel.append(o); });
  const sliders = KEYS5.map((k, i) => {
    const y = 167 + 41 * i;
    const l = mid('b', '', 0, y, 20), cap = mid('r b', TL(LAB5[i]).replace(/:$/, '') + ':', 215 + (i === 0 ? 1 : i === 4 ? -1 : 0), y, 53);
    const mn = mid('r b', '', 174, y + 18, 20), mx = mid('b', '', 318, y + 18, 20);
    const r = at(elx('input', 'm5slid'), 198, y + 13, 115, 20); r.type = 'range'; r.setAttribute('aria-label', TL(LAB5[i]));
    body.append(cap, l, mn, mx, r);
    return { k, l, mn, mx, r, lx: 270 - (i === 4 ? 2 : i > 0 ? 1 : 0) };
  });
  const res = at(elx('fieldset', 'm5grp'), 355, 113, 240, 94); res.append(elx('legend', '', TL('Your Current Reserves:')));
  // (the panes below at their PPob places less the box's 1-pixel border, to the pixel of the running 5.0.5)
  const nb = at(elx('fieldset', 'm5grp'), 355, 210, 240, 120); nb.append(elx('legend', '', TL('Number To Build:')));
  const n2 = at(elx('input', 'm5n2'), 20, 20 - 1, 50, 24); n2.inputMode = 'numeric'; n2.maxLength = 3; n2.setAttribute('aria-label', TL('Number To Build:'));
  const nsl = at(elx('input', 'm5slid pt'), 93, 24 - 3, 85, 20); nsl.type = 'range'; nsl.min = 0; nsl.setAttribute('aria-label', TL('Number To Build:'));
  const zero = at(elx('span', 'm5t b', '0'), 79, 25, 10, 14), maxn = at(elx('span', 'm5t b', ''), 185, 25, 40, 14);
  const debtL = at(elx('label', 'm5chk'), 97, 51 - 1, 120, 16); const debt = elx('input'); debt.type = 'checkbox'; debtL.append(debt, elx('span', '', TL('Allow Debt')));
  // Allow Debt is 5.0.5's choice (FUN_1009ab50; iOS and the Palm keep it: rs.allowDebt). Every other ruleset buys down to the borrowing
  // limit whatever the window (the engine's buildShips; 3.0.1's BuildAShip), so under those the box stays ticked and dimmed: a 3.0.1
  // game starts with no savings, and Build had offered nothing on its first turn (real-play, 8 Dec 2026)
  { const R = H().rules(g); if (!(R.turn505 || R.allowDebt)) { st.debt = true; debt.checked = true; debt.disabled = true; debtL.classList.add('dim'); } else if (R.allowDebt && R.allowDebt.on) { st.debt = debt.checked = true; } }
  const mon = at(elx('span', 'm5t b', ''), 132, 78, 100, 14), met = at(elx('span', 'm5t b', ''), 132, 98, 100, 14);
  nb.append(n2, nsl, zero, maxn, debtL, at(elx('span', 'm5t r b', TL('Money:')), 86 - 44, 78, 82, 14), mon, at(elx('span', 'm5t b', TL('Cost:')), 20, 88, 38, 14), at(elx('span', 'm5t r b', TL('Metal:')), 86 - 45, 98, 82, 14), met);
  const bcapL = at(elx('span', 'm5t b', TL('Ship Build Capacity Left:')), 356, 336, 141, 15), bcap = at(elx('span', 'm5t b', ''), 501, 336, 92, 14);
  const btn = (t, x, w, def) => { const b = at(elx('button', 'm5btn' + (def ? ' def' : ''), TL(t)), x, 383, w, 20); b.type = 'button'; return b; };
  const maxO = btn('Max Out', 215, 80), cancel = btn('Cancel', 308, 69), bcont = btn('Build & Continue', 390, 130), build = btn('Build', 536, 69, true);
  body.append(list, shipView, name, typeSel, res, nb, bcapL, bcap, maxO, cancel, bcont, build); listFrame(list, 6, 6, 150, 405);
  const money = (n) => a.money(n);
  let maxNow = 0;
  const figures = () => {
    const sp = st.spec, d = live().find(x => same(x, sp)) || null; st.design = d;
    const c = H().designCost(g, sp), dev = c.protoTotal != null ? c.protoTotal : c.money + c.proto, pro = c.money, mtl = c.metal, built = d ? d.built : 0;
    devC.textContent = money(dev); devC.classList.toggle('dim', built > 0); body.querySelector('.m5t.r.b').classList.toggle('dim', built > 0);
    proC.textContent = money(pro); metC.textContent = H().niceNum(mtl); numB.textContent = String(built); numE.textContent = String(d ? inService(g, a.ME, d.id) : 0);
    // the most that can be built (FUN_1009ab50)
    let cash = p.savings - (st.debt ? H().borrowLimit(g, p) : 0), byMoney = 0;
    if (built === 0) { cash -= dev; if (cash >= 0) byMoney = 1; else cash = 0; }
    byMoney += Math.trunc(Math.max(0, cash) / Math.max(1, pro));
    const byMetal = mtl ? Math.trunc(p.metal / mtl) : 9999;
    let mx = Math.max(0, Math.min(byMoney, byMetal));
    // (capacity left: the colony's people, colony +0x0c, less the ships built there this turn, +0x10: js/rules-original.js yardRoom505;
    // the engine's yardLeft counts by trying and stops at 9,999, so past that the figure is worked out from the people)
    const yl = H().yardLeft(g, p, star), cap = yl ? (yl.left >= 9999 ? Math.max(0, Math.round(star.pop * 1000) - yl.built) : yl.left) : 9999; mx = Math.min(mx, cap);
    if (d && d.scrap301) mx = 0;
    maxNow = mx; bcap.textContent = yl ? H().niceNum(cap) : '';
    nsl.max = String(mx); maxn.textContent = String(mx); /* (the "<10>" of the OS 9 pictures is the resource's own placeholder, shown before the window is filled in; Tiger's picture 13 has "46") */ nsl.disabled = n2.disabled = mx < 1;
    if (st.n > mx) st.n = mx; if (st.n < 0) st.n = 0;
    n2.value = String(st.n); nsl.value = String(st.n);
    const cm = st.n > 0 ? (built === 0 ? dev + (st.n - 1) * pro : st.n * pro) : 0, cmt = st.n * mtl;
    mon.textContent = money(cm); met.textContent = H().niceNum(cmt);
    res.querySelectorAll('.m5pile').forEach(x => x.remove());
    res.append(at(pile(0, Math.max(0, p.savings), cm), 25, 13, 100, 72), at(pile(1, Math.max(0, p.metal), cmt), 136, 13, 100, 72)); // (a group box's panes: their PPob places from its frame; the box's own border is 1)
    build.disabled = bcont.disabled = st.n < 1;
    // the picture and the name
    shipView.innerHTML = ''; if (a.shipImgEl) { const im = a.shipImgEl(sp, 48), pc = a.shipPic(sp); im.classList.add('m5ship'); at(im, 120 - Math.trunc(pc.width / 2), 50 - (pc.width === 209 && pc.height === 96 ? 45 : Math.trunc(pc.height / 2)), pc.width); im.style.setProperty('height', U(pc.height), 'important'); shipView.append(im); } // (its own size, about the pane's middle)
    if (document.activeElement !== name) name.value = d ? d.name : st.name || '';
    typeSel.value = sp.type;
    sliders.forEach(({ k, l, mn, mx: mxl, r, lx }) => {
      const L = H().designLimits(g, p, sp.type), lo = H().designMin(g, k, sp.type), hi = Math.max(lo, L[k] || lo);
      const off = k === 'R' && sp.type === 'satellite';
      r.min = String(lo); r.max = String(hi); r.value = String(sp[k] | 0); r.disabled = off || hi <= lo;
      l.textContent = String(sp[k] | 0); l.style.left = U(lx + Math.ceil((20 - 7 * l.textContent.length) / 2)); // (centred in 20 on whole pixels; each figure is 7 wide)
      mn.textContent = String(lo); mxl.textContent = String(hi);
    });
    // the list, the chosen design on lavender
    list.innerHTML = '';
    live().reverse().forEach(dd => { // (from the last design to the first: FUN_100c24f0; the running 5.0.5, 24 Dec 2026)
      const row = elx('button', 'm5brow' + (d && dd.id === d.id ? ' on' : '')); row.type = 'button';
      row.append(elx('span', 'nm', `${dd.name} (${dd.W}/${dd.S}) ${TL(H().TYPES[dd.type].name)}`));
      shipRow(row, dd, false);
      row.addEventListener('click', () => { pick(dd); st.n = Math.min(Math.max(1, st.n), 999); figures(); });
      list.append(row);
    });
  };
  sliders.forEach(({ k, r }) => r.addEventListener('input', () => { st.spec = Object.assign({}, st.spec, { [k]: +r.value }); figures(); }));
  typeSel.addEventListener('change', () => { st.spec = maxSpec(typeSel.value); st.name = ''; figures(); });
  // (the name typed, FUN_100997e0, message 6009 of 'NAME': cut to 15; with its control characters dropped and the spaces and tabs at its
  // ends trimmed (FUN_10055870, FUN_100559b0, FUN_10055ac0) it must not be empty and must differ from the name it would replace; then the
  // field's own words become the name of the chosen ship type, an existing one too (renamed at once), or of the new one)
  name.addEventListener('input', () => {
    const raw = name.value.slice(0, 15), clean = raw.replace(/[\x00-\x1f]/g, '').replace(/^[ \t]+|[ \t]+$/g, '');
    const d = live().find(x => same(x, st.spec));
    if (!clean || clean === (d ? d.name : st.name)) return;
    if (d) { d.name = raw; st.name = raw; a.save(); figures(); } else st.name = raw;
  });
  n2.addEventListener('input', () => { st.n = Math.max(0, Math.min(maxNow, parseInt(n2.value, 10) || 0)); figures(); });
  nsl.addEventListener('input', () => { st.n = +nsl.value; figures(); });
  debt.addEventListener('change', () => { st.debt = debt.checked; figures(); });
  maxO.addEventListener('click', () => { st.spec = maxSpec(st.spec.type); figures(); });
  cancel.addEventListener('click', () => a.closeModal());
  const buy = (stay) => {
    const n = st.n; if (n < 1) return;
    const lim = H().rules(g).maxDesigns, exists = live().find(x => same(x, st.spec));
    if (lim && !exists && H().liveDesigns(p) >= lim) { a.programNote(H().say(g, H().DATA.alerts[15] || 'Your assembly lines are full.')); return; }
    const go = () => {
      const spec = Object.assign({}, st.spec); if (!exists) spec.name = st.name || H().designName(g, p, spec.type);
      const d = exists || H().findOrCreateDesign(g, p, spec);
      const got = H().buildShips(g, a.ME, sid, d.id, n);
      if (got) a.Sound.play(7006); else a.toast(TL('Not enough money or metal.'));
      BUILD.last = d.id; pick(d); a.save(); a.renderPanel(); a.draw();
      if (stay) { st.n = 1; figures(); } else a.closeModal();
    };
    // 10 or more Scouts or Tankers at once: the program asks first (FUN_1005cf40, alerts 36 and 37)
    const MS = H().rules(g).manyShips, txt = st.spec.type === 'scout' ? H().DATA.alerts[35] : st.spec.type === 'tanker' ? H().DATA.alerts[36] : null;
    if (MS && txt && n >= MS.at) a.confirmBox(H().say(g, txt), go); else go();
  };
  build.addEventListener('click', () => buy(false)); bcont.addEventListener('click', () => buy(true));
  a.modal(TL('Build Ships'), body, { cls: 'm5dlg m5buildwin' });
  figures();
  return true;
}
// A row of the design list (LShipTypesDataBrowser): its height half the picture's and 20 more, 32 with "Number In Existence" (FUN_100c2990);
// the picture at half its size, 3 under the row's middle, 6 more with the number (FUN_100c2bc0), odd sizes made even; the name in italics once the
// design is marked to be scrapped. (The Dreadnought's picture is 100 high in the program; the remake's is cut to its 96.)
function shipRow(row, d, scrap) {
  const nm = row.querySelector('.nm'); if (d.scrap301) nm.classList.add('it');
  row.classList.add('m5sr'); const pic = A().shipPic && A().shipPic(d); if (!pic || !pic.width) return;
  // (FUN_100c2bc4: drawn about the middle of a board of even sides, a dreadnought's 100 high, then copied at half size, which on Mac OS 9 averages each 2 x 2: the running 5.0.5, 24 Dec 2026)
  const w = pic.width, h = pic.height, e = (n) => n + (n & 1), W = e(w), H1 = d.type === 'dread' ? Math.max(100, e(h)) : e(h), rh = Math.trunc(H1 / 2) + (scrap ? 32 : 20);
  const big = document.createElement('canvas'), im = document.createElement('canvas'); big.width = W; big.height = H1; im.width = W / 2; im.height = H1 / 2; im.className = 'shippic';
  im.setAttribute('role', 'img'); im.setAttribute('aria-label', TL(H().TYPES[d.type].name));
  const bx = big.getContext('2d'), ix = im.getContext('2d'); const dn = w === 209 && h === 96; bx.drawImage(pic, W / 2 - (dn ? 105 : Math.trunc(w / 2)), H1 / 2 - (dn ? 45 : Math.trunc(h / 2))); // (the plain dreadnought's parts reach 45 up and 51 down)
  try {
    const a = bx.getImageData(0, 0, W, H1).data, o = ix.createImageData(W / 2, H1 / 2);
    for (let y = 0; y < H1 / 2; y++) for (let x = 0; x < W / 2; x++) {
      const k = (y * W / 2 + x) * 4, q = (2 * y * W + 2 * x) * 4, c = [0, 0, 0]; let n = 0;
      for (const v of [q, q + 4, q + 4 * W, q + 4 * W + 4]) if (a[v + 3] > 127) { n++; for (let z = 0; z < 3; z++) c[z] += a[v + z]; }
      if (n) { for (let z = 0; z < 3; z++) o.data[k + z] = Math.round(c[z] / n); o.data[k + 3] = Math.round(255 * n / 4); }
    }
    ix.putImageData(o, 0, 0);
  } catch (x) { ix.imageSmoothingEnabled = true; ix.drawImage(big, 0, 0, W / 2, H1 / 2); } // (a browser that won't read the canvas back)
  row.append(im); row.style.height = U(rh + 1); im.style.setProperty('height', U(H1 / 2), 'important'); im.style.width = U(W / 2);
  im.style.left = U(Math.trunc(SHIP_ROW / 2) - 1 - Math.trunc(W / 4)); im.style.top = U(Math.trunc(rh / 2) - Math.trunc(H1 / 4) + 3 + (scrap ? 6 : 0));
}
const SHIP_ROW = 130;
// (a text field with all its words selected is lit from edge to edge, as TextEdit has it: New Game's name, 24 Dec 2026)
document.addEventListener('selectionchange', () => { const e = document.activeElement; if (!e || e.tagName !== 'INPUT' || !document.documentElement.classList.contains('m5win')) return;
  let all = false; try { all = !!e.value && e.selectionStart === 0 && e.selectionEnd === e.value.length; } catch (x) { return; } e.classList.toggle('m5fall', all); });
// ---------- Scrap Ship Types (PPob 165, FUN_100601e0) ----------
// A modal window, 359 x 354: at the left the design list (150 x 334), each "Name (W/S) Type", "Number In Existence: n" and its picture;
// the chosen ones on lavender (a click chooses or unchooses: the list takes several); at the right its two lines (Txtr 200, the
// application font at 13) and Cancel / OK. OK marks the chosen types and unmarks the rest (FUN_100601e0: design +0xc), so a marked type
// and its ships go at the next update (FUN_10074580; js/rules-original.js flagScrapDesign). The window opens with the marked ones chosen.
function scrapWindow() {
  const a = A(), g = a.G, p = a.me(); if (!g || g.over) return false;
  const live = p.designs.filter(d => !d.scrapped);
  const chosen = new Set(live.filter(d => d.scrap301).map(d => d.id));
  const body = elx('div', 'm5build m5scrap');
  const list = elx('div', 'm5blist m5slist');
  live.slice().reverse().forEach(d => { // (from the last design to the first: FUN_100c24f0)
    const row = elx('button', 'm5brow'); row.type = 'button'; row.setAttribute('aria-pressed', String(chosen.has(d.id)));
    row.append(elx('span', 'nm', `${d.name} (${d.W}/${d.S}) ${TL(H().TYPES[d.type].name)}`), elx('span', 'nm', TL('Number In Existence:') + ' ' + inService(g, a.ME, d.id)));
    shipRow(row, d, true);
    const paint = () => { row.classList.toggle('on', chosen.has(d.id)); row.setAttribute('aria-pressed', String(chosen.has(d.id))); };
    row.addEventListener('click', () => { if (chosen.has(d.id)) chosen.delete(d.id); else chosen.add(d.id); paint(); });
    paint(); list.append(row);
  });
  const t1 = at(elx('p', 'm5big', TL('Select the ship types you would like to scrap.')), 167, 12, 179, 39);
  const t2 = at(elx('p', 'm5big', TL('If any ships of that type exist, they will be scrapped at their current location during the next turn update.')), 167, 61, 178, 91);
  const cancel = at(elx('button', 'm5btn', TL('Cancel')), 181, 314, 69, 20), ok = at(elx('button', 'm5btn def', TL('OK')), 266, 314, 69, 20);
  cancel.type = ok.type = 'button';
  cancel.addEventListener('click', () => a.closeModal());
  ok.addEventListener('click', () => { const rs = H().rules(g); live.forEach(d => rs.flagScrapDesign(g, p, d, chosen.has(d.id))); a.save(); a.closeModal(); a.renderPanel(); a.draw(); });
  body.append(list, t1, t2, cancel, ok); listFrame(list, 6, 6, 150, 334);
  sizeBox(body, 359, 354, (dw, dh) => { list.style.height = U(330 + dh); list.m5bar.style.height = U(329 + dh); list.dispatchEvent(new Event('scroll')); cancel.style.left = U(181 + dw); ok.style.left = U(266 + dw); cancel.style.top = ok.style.top = U(314 + dh); }); // (the list grows down only, the words stay: the running 5.0.5)
  a.modal(TL('Scrap Ship Types'), body, { cls: 'm5dlg m5scrapwin' });
  return true;
}
// a resizable window's size box, in its bottom right corner (the running 5.0.5, 24 Dec 2026): lay(dw, dh) moves the parts; at least 600 x 300 (the layouts' minimum), which a window that opens
// smaller (Scrap Ship Types, 359 wide) jumps to at the first pull, as the original's does; not kept for the next time
function sizeBox(body, W, H0, lay) {
  const a = A(), sizer = at(elx('i', 'm5sizer'), W - 15, H0 - 14); sizer.setAttribute('aria-hidden', 'true'); body.append(sizer); let dw = 0, dh = 0;
  sizer.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); sizer.setPointerCapture(e.pointerId);
    const w0 = dw, h0 = dh, x0 = e.clientX, y0 = e.clientY, r = sizer.getBoundingClientRect(), win = sizer.closest('.win'), wr = win.getBoundingClientRect();
    if (a.winPlace) a.winPlace(win, [wr.left, wr.top]); // (its top left corner stays)
    const mv = (m) => {
      dw = Math.max(600 - W, Math.min(w0 + Math.round((window.innerWidth - r.right - 4) / M5.s), w0 + Math.round((m.clientX - x0) / M5.s)));
      dh = Math.max(300 - H0, Math.min(h0 + Math.round((window.innerHeight - r.bottom - 4) / M5.s), h0 + Math.round((m.clientY - y0) / M5.s)));
      body.style.width = U(W + dw); body.style.height = U(H0 + dh); at(sizer, W + dw - 15, H0 + dh - 14); lay(dw, dh);
    };
    const up = () => { sizer.removeEventListener('pointermove', mv); sizer.removeEventListener('pointerup', up); sizer.removeEventListener('pointercancel', up); };
    sizer.addEventListener('pointermove', mv); sizer.addEventListener('pointerup', up); sizer.addEventListener('pointercancel', up);
  });
}
// ---------- the list windows (PPob 166 List All Fleets, PPob 145 Explored Stars) ----------
// Both are Mac OS 9 list views (PowerPlant LDataBrowser) in a modal window 640 x 360, PICT 4900 (85 x 214) at the right and OK under it;
// the sorted column's heading dark and its column shaded (shots 017, 022); a click on a heading sorts by it, again the other way.
// List All Fleets (LListFleetsDataBrowser): Description, Fuel ("%d/%d"), People ("n/a" or colonists "%d/%d"), Where, Orders ("Stationed at
// %s", "Departing %s for %s", "On the way to %s", each also "... via %s"); "Double-click a fleet to select it in the map view." under it.
// Explored Stars (LExplStarsDataBrowser): Star (its picture), Name, Quality ("%2.1f", sorted first), Temp, Gravity, Metal, Info Date
// ("Current" while it is this turn's, else the year it was seen). The words are the program's own strings.
// The list views' right edge (shots 013, 017, 022): the scroll bar, 15 wide with its line, under the heading row, grey and thumbless
// while the rows fit, both arrows at the foot (Build's, listFrame); above it, in the heading row, the sort order's triangle (▲ rising,
// ▼ falling: shot 022's Quality). The columns are the Data Browser's, the last one taking what the scroll bar leaves (FUN_100c65b0).
function lvCorner(down) { const k = elx('i', 'm5lvk' + (down ? ' dn' : '')); k.setAttribute('aria-hidden', 'true'); return k; }
function lvBar(list) {
  const b = document.createElement('div'); b.className = 'm5sb v m5lsb m5lvsb off'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = '<i class="tr"><i class="th"></i></i><i class="ar a0"></i><i class="ar a1"></i>';
  return barFor(list, b);
}
// The order (24 Dec 2026: FUN_100bc9e0 and FUN_100c6da0, and the running 5.0.5): every column but the picture sorts, by its number or, for words, by
// the program's own comparison of names (rs.listKey: the first letter, then how long). Each sort keeps the order before it among equals, a falling
// list is the rising one turned over, a column keeps its direction while the window is open (Quality and Metal begin falling), and both windows open as last left.
function listWindow(title, cols, rows, opt) {
  const a = A(), W = opt.W || 640, H0 = 360;
  const body = elx('div', 'm5build m5list'); body.style.width = U(W); body.style.height = U(H0);
  const box = at(elx('div', 'm5lv'), (opt.x || 8) + 2, (opt.y || 8) + 2, (opt.w || 540) - 4, (opt.h || 320) - 4); // (the frame 2 inside the pane, its focus ring in between: shots 017, 022)
  let sortBy = opt.sort || 0, desc = !!opt.desc;
  // (opt.keep: the sort kept in the preferences, as 5.0.5 keeps a Data Browser's property and order, FUN_100bba70 for Explored Stars)
  if (opt.keep) { try { const k = JSON.parse(localStorage.getItem(opt.keep) || 'null'); if (k && cols[k[0]]) { sortBy = k[0]; desc = !!k[1]; } } catch (e) { /* none kept */ } }
  const keep = () => { if (opt.keep) try { localStorage.setItem(opt.keep, JSON.stringify([sortBy, desc])); } catch (e) { /* not kept */ } };
  const head = elx('div', 'm5lvh'), list = elx('div', 'm5lvb'), dirs = cols.map(c => !!c.desc); let order = rows.slice(); dirs[sortBy] = desc;
  const rsL = H().rules(a.G), word = (t) => (rsL.listKey ? rsL.listKey(a.G, String(t)) : [String(t).toLowerCase()]);
  const cmpK = (p, q) => { for (let i = 0; i < p.length; i++) { const v = typeof p[i] === 'number' ? p[i] - q[i] : p[i] < q[i] ? -1 : p[i] > q[i] ? 1 : 0; if (v) return v; } return 0; };
  const draw = () => {
    const was = list.scrollTop; head.innerHTML = ''; list.innerHTML = '';
    cols.forEach((c, i) => { const h = elx('button', 'm5lvc' + (i === sortBy ? ' on' : '') + (c.left ? ' l' : '')); h.append(elx('span', '', TL(c.t))); if (c.left) h.style.setProperty('--lvl', U(8)); h.type = 'button'; h.style.width = U(c.w); /* (a flush-left column's heading flush left too: shot 017's Orders) */ if (!c.nosort) h.addEventListener('click', () => { if (sortBy === i) desc = !desc; else { sortBy = i; desc = dirs[i]; } dirs[i] = desc; keep(); draw(); }); head.append(h); });
    head.append(lvCorner(desc));
    { const l = cols.slice(0, sortBy).reduce((n, c) => n + c.w, 0); list.style.setProperty('--lvon-l', U(l)); list.style.setProperty('--lvon-r', U(l + cols[sortBy].w)); } // (the sorted column's shade runs to the list's foot: shots 017, 022)
    const key = cols[sortBy].key || ((r) => r.cells[sortBy]);
    const K = new Map(order.map(r => { const k = key(r); return [r, typeof k === 'number' ? [k] : word(k)]; })); order = order.slice().sort((x, y) => cmpK(K.get(x), K.get(y)));
    const rs = desc ? order.slice().reverse() : order;
    rs.forEach(r => {
      const row = elx('div', 'm5lvr'); if (r.tall) row.classList.add('tall');
      r.cells.forEach((c, i) => { const td = elx('div', 'm5lvd' + (i === sortBy ? ' on' : '') + (cols[i].left ? ' l' : '')); td.style.width = U(cols[i].w); if (c instanceof Element) td.append(c); else td.append(elx('span', '', String(c))); row.append(td); });
      if (r.go) { row.addEventListener('dblclick', () => { a.closeModal(); r.go(); }); row.addEventListener('click', () => { list.querySelectorAll('.m5lvr.sel').forEach(x => x.classList.remove('sel')); row.classList.add('sel'); }); }
      list.append(row);
    });
    list.scrollTop = was; snap();
  };
  // the words on whole pixels (half the column less half the word, each rounded down: every one the same as the running program's), and those too long for their column squeezed a pixel a letter, as the program's lists have them (shot 017's "one Santa Maria (2/2) Colony Ship")
  const snap = () => { if (!box.isConnected) return; for (const c of box.querySelectorAll('.m5lvc, .m5lvd')) { const t = c.firstElementChild; if (!t || t.tagName !== 'SPAN') continue; const w = Math.round(c.offsetWidth / M5.s);
    if (c.matches('.m5lvd') && !c.matches('.l') && t.offsetWidth / M5.s > w - 4) t.classList.add('cond'); if (c.matches('.l')) continue; c.classList.add('snap'); t.style.marginLeft = U(Math.max(0, Math.floor(w / 2) - Math.floor(Math.round(t.offsetWidth / M5.s) / 2))); } };
  box.append(head, list, lvBar(list)); draw();
  const pic = at(elx('div', 'm5pic4900'), opt.px || 551, opt.py || 8, 85, 214);
  const ok = at(elx('button', 'm5btn def', TL('OK')), opt.okx || 562, 307, 69, 20); ok.type = 'button'; ok.addEventListener('click', () => a.closeModal());
  body.append(box, pic, ok);
  const note = opt.note ? at(elx('p', 'm5big', TL(opt.note)), 13, 333, 484, 22) : null; if (note) body.append(note);
  // the size box (the running 5.0.5, 24 Dec 2026): the list grows, its columns as wide as before; the picture stays by the right edge, OK in the corner; at least 600 x 300 (the layout's); not kept for the next time
  const lay = (dw, dh) => { box.style.width = U((opt.w || 540) - 4 + dw); box.style.height = U((opt.h || 320) - 4 + dh); pic.style.left = U((opt.px || 551) + dw);
    ok.style.left = U((opt.okx || 562) + dw); ok.style.top = U(307 + dh); if (note) note.style.top = U(333 + dh); list.dispatchEvent(new Event('scroll')); };
  sizeBox(body, W, H0, lay);
  a.modal(TL(title), body, { cls: 'm5dlg m5listwin' }); lay(0, 0); snap(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(snap);
  return true;
}
// a fleet as 5.0.5 describes it (shots 017, 020: "one Sparrow (1/1) Scout"; with several designs STR# 6001.35 "Mixed Fleet")
function desc505(g, f) {
  const ids = Object.keys(f.ships || {}).filter(k => f.ships[k] > 0);
  if (ids.length !== 1) return ids.length ? TL('Mixed Fleet') : TL('Empty Fleet');
  const d = H().getDesign(g, f.owner, +ids[0]), n = f.ships[ids[0]], T0 = d && H().TYPES[d.type]; if (!d || !T0) return H().fleetText(g, f);
  return `${n === 1 ? TL('one') : n} ${d.name} (${d.W}/${d.S}) ${TL(n === 1 ? T0.name : T0.plural)}`;
}
function fleetsWindow() {
  const a = A(), g = a.G, me = a.ME; if (!g) return false;
  const nm = (sid) => (sid != null && g.stars[sid] ? g.stars[sid].name : '');
  const rows = g.fleets.filter(f => f.owner === me).map(f => {
    const max = f.sat ? 0 : H().fleetMaxRange(g, f), left = f.sat ? 0 : Math.floor(f.fuel), fuel = `${left}/${max}`; // (a satellite's 0/0: seen in 5.0.5)
    const cap = Object.keys(f.ships || {}).reduce((n, k) => { const d = H().getDesign(g, me, +k); return n + (d && d.type === 'colony' ? 10 * f.ships[k] : 0); }, 0);
    const people = cap ? `${f.colonists || 0}/${cap}` : TL('n/a');
    const last = f.path && f.path.length ? nm(f.path[f.path.length - 1]) : null; // (the last stop, "via" the first: FUN_100c7020)
    // (the program's own templates, filled in the game's language: a.tl(template, ...))
    const T5 = (t, ...v) => (a.tl ? a.tl(t, ...v) : v.reduce((x, y) => x.replace('%s', y), t));
    let where = nm(f.star), orders; // (in flight: STR# 6001.53)
    if (f.to != null) { where = TL('Hyperspace'); orders = last ? T5('On the way to %s via %s', last, nm(f.to)) : T5('On the way to %s', nm(f.to)); }
    else if (f.dest != null) orders = last ? T5('Departing %s for %s via %s', nm(f.star), last, nm(f.dest)) : T5('Departing %s for %s', nm(f.star), nm(f.dest));
    else orders = T5('Stationed at %s', nm(f.star));
    return { cells: [desc505(g, f), fuel, people, where, orders], fuel: left, ppl: f.colonists || 0, go: () => { if (f.star == null) return; /* (one on its way: nothing, FUN_1005ffa0) */ a.UI.selFleet = f.id; a.UI.sel = f.star; a.centerOn(f.star); a.renderPanel(); a.draw(); } };
  });
  return listWindow('List All Fleets', [{ t: 'Description', w: 175 }, { t: 'Fuel', w: 60, key: (r) => r.fuel }, { t: 'People', w: 60, key: (r) => r.ppl }, { t: 'Where', w: 85 }, { t: 'Orders', w: 165, left: true }], rows,
    { note: 'Double-click a fleet to select it in the map view.', keep: 'ho5.m5sort.fleets' });
}
function starsWindow() {
  const a = A(), g = a.G; if (!g || !a.exploredData || !H().rules(g).exploredList) return false; // (a ruleset without 5.0.5's list: the page's own window)
  const X = a.exploredData(), yrs = (g.opts && +g.opts.yearsPerTurn) || 10;
  const rows = X.seen.filter(s => X.rec(s).explored).map(s => { // (only a star with a record from 2000 on, FUN_100bbf50: not one whose owner or battle alone is known)
    const k = X.rec(s), c = X.climate(s), q = X.q(s);
    const lk = a.starLook ? a.starLook(s.id) : null, im = elx('img', 'm5lvpic'); im.alt = ''; const src = lk && (lk.pic || (a.IMG[lk.base]));
    // the cell (FUN_100bc5b0) draws the planet (FUN_10090170) 10 under the row's top and over it the owner's hat, another's (FUN_1008fbe0) or yours
    // (FUN_1008fe00, once seen), as on the map; each pixel where the running 5.0.5 has it (24 Dec 2026)
    const cv = document.createElement('canvas'); cv.width = 60; cv.height = 50; const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    if (src) cx.drawImage(src, 8, 10, 40, 40); if (lk && lk.hat) hat505(cx, s, 8, 10, lk, g, a.ME); im.src = cv.toDataURL();
    const date = k.seen === g.turn || s.owner === a.ME ? TL('Current') : String(g.year - (g.turn - k.seen) * yrs);
    // (Quality: the star's rating (FUN_100720d0) times a constant from the program's data, "%2.1f": shot 022's 10.0 for a home (rating 20)
    // and 9.0 for Kamino (18) make it a half)
    return { tall: true, cells: [im, s.name, (q * 0.5).toFixed(1), c ? c.t : '', c ? c.g : '', c ? c.m : '', date], q, t: s.owner === a.ME ? s.t : k.t || 0, g: s.owner === a.ME ? s.g : k.g || 0, m: s.owner === a.ME ? s.metal : k.metal || 0, seen: s.owner === a.ME ? g.turn : k.seen || 0, go: () => { if (a.UI.sel === s.id) return; a.UI.sel = s.id; a.centerOn(s.id); a.renderPanel(); a.draw(); } };
  });
  const cols = [{ t: 'Star', w: 60, nosort: true }, { t: 'Name', w: 100 }, { t: 'Quality', w: 60, key: (r) => r.q, desc: true }, { t: 'Temp', w: 80, key: (r) => r.t }, { t: 'Gravity', w: 65, key: (r) => r.g }, { t: 'Metal', w: 65, key: (r) => r.m, desc: true }, { t: 'Info Date', w: 75, key: (r) => r.seen }];
  return listWindow('Explored Stars', cols, rows, { x: 13, y: 12, w: 524, h: 334, px: 548, py: 13, okx: 557, sort: 2, desc: true, keep: 'ho5.m5sort.explored' }); // (prefs +0x2c0 / +0x2c4: 0x2712, Quality, and 2, decreasing, at first)
}
// ---------- Group Fleets (PPob 140, LOrganizeFleetsDialog) ----------
// A modal window 587 x 399 (shots 018, 089-092). At the left the fleets at the star (LFleetsDataBrowser, 210 x 383): each fleet's line
// ("25 Dragon (6/6) Fighters", a fleet of several designs "20 Whisper (6/6) Fighters +3") and under it a row for each pile, the design's
// picture with the count on it; a fleet emptied while the window is open stays as "Empty Fleet", and one "Empty Fleet" is at
// the end when the window opens (shot 089). A pile is dragged onto another fleet (or an Empty Fleet, which becomes a new fleet); with Option the program asks how many
// (PPob 155 "How Many?"). Split halves the chosen pile into a new fleet at the end (shot 090: 25 Dragon -> 13 and 12); with one ship it
// sends each other pile of the fleet to a fleet of its own. Group All puts every fleet into the chosen one (or the first). At the right:
// Fleet Information (Range, Current Fuel, Speed, Num. Colonists, Departing To / Final Destination and their Arriving In, Scrap Value:
// 3/4 of the ships' metal, as dismantling gives a human), Ship Information for the chosen pile (Delayed Arrival, Battle Attitude:
// Offensive / Defensive / Normal; dimmed while a fleet line is chosen) and Ship Type Information (its design's figures).
// The rules are the engine's (HO.splitFleet, HO.mergeFleets, HO.canMerge; the pile's stance as the page keeps it, f.dstance).
function groupWindow(sid) {
  const a = A(), g = a.G, p = a.me(); if (!g || sid == null) return false;
  const here = () => g.fleets.filter(f => f.owner === a.ME && f.star === sid && f.to == null && !f.sat && H().fleetCount(f) > 0);
  const W = { order: here().map(f => 'f' + f.id).concat(['e0']), sel: null, ne: 1 };
  const fleetOf = (key) => key && key[0] === 'f' ? g.fleets.find(f => f.id === +key.slice(1) && H().fleetCount(f) > 0) : null;
  const piles = (f) => Object.keys(f.ships || {}).filter(k => f.ships[k] > 0).map(Number);
  // (a fleet's row: its words as FUN_100a8170 writes them, FUN_1007c080 with the report flag, rs.fleetWords; a ruleset without them, the remake's)
  const line = (f) => { const fw = H().fleetWordsText(g, f); if (fw != null) return fw === 'Empty Fleet' ? TL(fw) : fw; const ds = piles(f); if (!ds.length) return TL('Empty Fleet'); const d0 = H().getDesign(g, f.owner, ds[0]), n0 = f.ships[ds[0]], T0 = H().TYPES[d0.type];
    const rest = H().fleetCount(f) - n0; return `${n0} ${d0.name} (${d0.W}/${d0.S}) ${TL(n0 === 1 ? T0.name : T0.plural)}` + (rest ? ' +' + rest : ''); };
  const stance = (f, did) => (f.dstance && f.dstance[did] != null ? f.dstance[did] : (f.delayed ? 1 : 0) | (f.stance === 'defensive' ? 2 : f.stance === 'offensive' ? 4 : 0));
  const body = elx('div', 'm5build m5group'); body.style.width = U(587); body.style.height = U(399);
  const list = elx('div', 'm5blist m5glist');
  const box = (title, x, y, w, h) => { const b = at(elx('fieldset', 'm5grp'), x, y, w, h); b.append(elx('legend', '', TL(title))); body.append(b); return b; };
  const finf = box('Fleet Information', 228, 8, 350, 120), shin = box('Ship Information', 228, 136, 350, 80), shty = box('Ship Type Information', 228, 224, 350, 116); shty.classList.add('pl'); // (its words in Txtr 130, plain)
  const pair = (bx, label, x, y, vx, w) => { bx.append(at(elx('span', bx.classList.contains('pl') ? 'm5t' : 'm5t b', TL(label)), x, y - 1, w || 90, 14)); /* (Txtr 130: plain) */ const v = at(elx('span', 'm5t', ''), vx, y - 1, 70, 14); bx.append(v); return v; };
  const F = { rng: pair(finf, 'Range:', 13, 18, 97), fue: pair(finf, 'Current Fuel:', 169, 18, 276, 101), spd: pair(finf, 'Speed:', 13, 38, 97), col: pair(finf, 'Num. Colonists:', 169, 38, 276, 101),
    dst: pair(finf, 'Departing To:', 12, 58, 97), fds: pair(finf, 'Final Destination:', 169, 58, 276, 101), atm: pair(finf, 'Arriving In:', 12, 78, 97), fsa: pair(finf, 'Arriving In:', 169, 78, 276, 101),
    sval: pair(finf, 'Scrap Value:', 12, 98, 97) };
  const dela = at(elx('label', 'm5chk'), 11, 14 - 1, 159, 18); const delc = elx('input'); delc.type = 'checkbox'; dela.append(delc, elx('span', '', TL('Delayed Arrival'))); shin.append(dela);
  const att = at(elx('fieldset', 'm5grp m5sub pl'), 10, 36 - 1, 328, 35); att.append(elx('legend', '', TL('Battle Attitude'))); shin.append(att);
  const radios = [['Offensive', 4, 11], ['Defensive', 2, 129], ['Normal', 0, 235]].map(([t, bit, x]) => { const l = at(elx('label', 'm5chk'), x + 2 - 1, 5 + 8 - 1, 90, 18); const r = elx('input'); r.type = 'radio'; r.name = 'm5att'; l.append(r, elx('span', '', TL(t))); att.append(l); return { r, bit }; });
  const T = { r: pair(shty, 'Range:', 10, 16, 66, 49), dev: pair(shty, 'Dev Cost:', 154, 16, 225, 65), v: pair(shty, 'Speed:', 9, 36, 66, 49), pro: pair(shty, 'Pro Cost:', 154, 36, 225, 65),
    w: pair(shty, 'Weapons:', 9, 56, 66, 49), met: pair(shty, 'Metal Cost:', 154, 56, 225, 65), sh: pair(shty, 'Shields:', 9, 76, 66, 49), nb: pair(shty, 'Num. Built:', 154, 76, 225, 65),
    m: pair(shty, 'Mini:', 9, 96, 66, 49), ne: pair(shty, '# Existing:', 154, 96, 225, 65) };
  const btn = (t, x, w, def) => { const b = at(elx('button', 'm5btn' + (def ? ' def' : ''), TL(t)), x, 358, w, 20); b.type = 'button'; body.append(b); return b; };
  const split = btn('Split', 239, 80), group = btn('Group All', 332, 80), done = btn('Done', 498, 69, true);
  body.prepend(list); listFrame(list, 8, 8, 210, 383);
  const nm = (id) => (id != null && g.stars[id] ? g.stars[id].name : '');
  // (Arriving In: the year plus 10 a turn, the turns FUN_1007c3a0 stores with the order: +0x92 ceil(the first leg / the speed), +0x94 the
  // sum of each leg's ceil(leg / speed) to the final destination; FUN_100aab90 fills 'Fatm' and 'Ffsa' from them)
  const turnsTo = (f, to) => { const v = Math.max(1, H().fleetSpeed(g, f)), legs = [f.dest].concat(f.path || []); let at = f.star, n = 0;
    for (const s of legs) { n += Math.ceil(H().starDist(g, at, s) / v); at = s; if (s === to) break; } return n; };
  const show = () => {
    const sf = W.sel && fleetOf(W.sel.key), did = W.sel && W.sel.did;
    // ("n/a", STR# 6001.38, FUN_100aab90: every field with no fleet chosen; Range to Colonists and Scrap Value for an empty fleet; the four
    // destination fields for a fleet without orders; as jake3 shot 015 shows)
    Object.values(F).forEach(v => { v.textContent = TL('n/a'); }); Object.values(T).forEach(v => { v.textContent = ''; });
    finf.classList.toggle('dim', !sf); shin.classList.toggle('dim', !(sf && did != null)); shty.classList.toggle('dim', !(sf && did != null));
    if (sf && H().fleetCount(sf) > 0) {
      F.rng.textContent = String(H().fleetMaxRange(g, sf)); F.fue.textContent = String(Math.floor(sf.fuel)); F.spd.textContent = String(H().fleetSpeed(g, sf)); F.col.textContent = String(sf.colonists || 0);
      const fin = sf.path && sf.path.length ? sf.path[sf.path.length - 1] : sf.dest;
      if (sf.dest != null) { F.dst.textContent = nm(sf.dest); F.atm.textContent = String(H().arrivalYear(g, turnsTo(sf, sf.dest))); }
      if (fin != null) { F.fds.textContent = nm(fin); F.fsa.textContent = String(H().arrivalYear(g, turnsTo(sf, fin))); }
      F.sval.textContent = H().niceNum(piles(sf).reduce((m, k) => { const d = H().getDesign(g, sf.owner, k); return m + Math.trunc(sf.ships[k] * H().designCost(g, d).metal * 3 / 4); }, 0));
    }
    const on = !!(sf && did != null); delc.disabled = !on; radios.forEach(x => { x.r.disabled = !on; });
    if (on) {
      const b = stance(sf, did); delc.checked = !!(b & 1); radios.forEach(x => { x.r.checked = x.bit ? !!(b & x.bit) : !(b & 6); });
      const d = H().getDesign(g, sf.owner, did), c = H().designCost(g, d);
      T.r.textContent = String(d.R); T.v.textContent = String(d.V); T.w.textContent = String(d.W); T.sh.textContent = String(d.S); T.m.textContent = String(Math.max(0, d.M));
      T.dev.textContent = a.money(c.protoTotal != null ? c.protoTotal : c.money + c.proto); T.pro.textContent = a.money(c.money); T.met.textContent = H().niceNum(c.metal);
      T.nb.textContent = String(d.built || 0); T.ne.textContent = String(inService(g, a.ME, d.id));
    } else { delc.checked = false; radios.forEach(x => { x.r.checked = x.bit === 0; }); }
  };
  const setBits = (fn) => { const sf = W.sel && fleetOf(W.sel.key); if (!sf || W.sel.did == null) return; const b = fn(stance(sf, W.sel.did)); sf.dstance = Object.assign({}, sf.dstance, { [W.sel.did]: b }); a.save(); show(); };
  delc.addEventListener('change', () => setBits(b => (delc.checked ? b | 1 : b & ~1)));
  radios.forEach(x => x.r.addEventListener('change', () => setBits(b => (b & ~6) | x.bit)));
  // a pile onto a fleet or an Empty Fleet: the engine's split, then its merge
  const move = (fromKey, did, toKey, n) => {
    const f = fleetOf(fromKey); if (!f || !f.ships[did]) return;
    n = Math.max(1, Math.min(f.ships[did], n || f.ships[did]));
    const to = fleetOf(toKey); if (to === f) return;
    if (to && !H().canMerge(g, to, f) && !(piles(f).length === 1 && n === f.ships[did])) { /* (the engine refuses: Biologicals apart) */ }
    const nf = H().splitFleet(g, f, { [did]: n }); if (!nf) return;
    if (to) { if (H().canMerge(g, to, nf)) H().mergeFleets(g, to, nf); }
    else { const i = W.order.indexOf(toKey); W.order[i] = 'f' + nf.id; } // (an Empty Fleet row becomes the new fleet: shots 090-091)
    W.sel = { key: to ? toKey : 'f' + nf.id, did }; a.save(); a.renderPanel(); a.draw(); render();
  };
  const howMany = (max, go) => howMany505(max, go);
  let drag = null;
  const render = () => {
    list.innerHTML = '';
    W.order.forEach(key => {
      const f = fleetOf(key);
      const head = elx('div', 'm5grow m5gh' + (W.sel && W.sel.key === key && W.sel.did == null ? ' on' : ''), f ? line(f) : TL('Empty Fleet')); head.dataset.key = key;
      head.addEventListener('click', () => { if (!f) return; W.sel = { key, did: null }; render(); });
      list.append(head);
      if (f) piles(f).forEach(did => {
        const d = H().getDesign(g, f.owner, did), row = elx('div', 'm5grow m5gp' + (W.sel && W.sel.key === key && W.sel.did === did ? ' on' : '')); row.dataset.key = key;
        if (a.shipImgEl) row.append(a.shipImgEl(d, 30)); row.append(elx('span', 'm5gn', String(f.ships[did])));
        row.addEventListener('pointerdown', (e) => { W.sel = { key, did }; drag = { key, did, alt: e.altKey, shift: e.shiftKey, x: e.clientX, y: e.clientY, moved: false }; render(); });
        list.append(row);
      });
    });
    split.disabled = !(W.sel && W.sel.did != null && fleetOf(W.sel.key));
    show();
  };
  const up = (e) => {
    if (!drag) return; const d0 = drag; drag = null;
    if (Math.abs(e.clientX - d0.x) + Math.abs(e.clientY - d0.y) < 6) return;
    const t = document.elementFromPoint(e.clientX, e.clientY), row = t && t.closest && t.closest('.m5grow'); if (!row || !list.contains(row)) return;
    const toKey = row.dataset.key; if (toKey === d0.key) return;
    const f = fleetOf(d0.key); if (!f) return;
    // (the keys as the drag starts, FUN_100a8480: Option asks How Many?, Option and Shift move one ship, none the whole pile)
    if (d0.alt && d0.shift) move(d0.key, d0.did, toKey, 1); else if (d0.alt) howMany(f.ships[d0.did], (n) => move(d0.key, d0.did, toKey, n)); else move(d0.key, d0.did, toKey, 0);
  };
  window.addEventListener('pointerup', up);
  split.addEventListener('click', () => {
    const f = W.sel && fleetOf(W.sel.key), did = W.sel && W.sel.did; if (!f || did == null) return;
    const n = f.ships[did]; let nf = null;
    if (n > 1) nf = H().splitFleet(g, f, { [did]: n >> 1 });
    else for (const k of piles(f).filter(k => k !== did)) nf = H().splitFleet(g, f, { [k]: f.ships[k] }) || nf, nf && W.order.push('f' + nf.id);
    if (n > 1 && nf) W.order.push('f' + nf.id);
    a.save(); a.renderPanel(); a.draw(); render();
  });
  group.addEventListener('click', () => {
    const fl = here(), pick = W.sel && fleetOf(W.sel.key), tgt = pick || fl[0]; if (!tgt) return;
    for (const f of fl) if (f !== tgt && g.fleets.includes(f) && H().canMerge(g, tgt, f)) H().mergeFleets(g, tgt, f);
    a.save(); a.renderPanel(); a.draw(); render();
  });
  done.addEventListener('click', () => a.closeModal());
  a.modal(TL('Group Fleets'), body, { cls: 'm5dlg m5groupwin', onClose: () => { window.removeEventListener('pointerup', up); a.renderPanel(); a.draw(); a.save(); } });
  render();
  return true;
}
// ---------- About (PPob 162) and Rank History (PPob 163) ----------
// About Spaceward Ho! (the Apple menu's first item; shot 009): PICT 4902 at (11, 6), "Spaceward Ho!" and the version, the copyright,
// two rules, the credits, then Screen Name, Serial Number and Name, Deregister… and OK, the system font (Txtr 128). The licence lines
// carry the player's name (Jake's rule: the signed-in account's display name, else the New Game name; never a stranger's) and no
// serial number of anyone's; Deregister… is dimmed (the remake has no registration).
function aboutWindow() {
  const a = A(), g = a.G, nm = (a.cloudUser && a.cloudUser() && a.cloudUser().displayName) || (g && a.me() && a.me().name) || '';
  const body = elx('div', 'm5build m5about'); body.style.width = U(461); body.style.height = U(264);
  const t = (txt, x, y, w) => at(elx('span', 'm5t m5sys', txt), x, y, w, 18);
  const sep = (y) => at(elx('i', 'm5sepl'), 146, y, 250, 3);
  body.append(at(elx('div', 'm5p4902'), 11, 6, 64, 64), t('Spaceward Ho!', 87, 6, 101), t('5.0.5', 192, 6, 101), t('©1990-2002 Peter Commons and Delta Tao Software, Inc.', 87, 26, 362), sep(50),
    t(TL('Written By Peter Commons'), 87, 58, 360), t(TL('Designed By Joe Williams and Peter Commons'), 87, 78, 360), t(TL('Artwork by Howard Vives and Bob van de Walle'), 87, 98, 360), t(TL('Sounds by Mark Madeley'), 87, 118, 360), sep(142),
    t(TL('Screen Name:'), 87, 150, 119), t(nm, 208, 150, 220), t(TL('Serial Number:'), 87, 170, 119), t('—', 208, 170, 220), t(TL('Name:'), 87, 190, 119), t(nm, 208, 190, 220));
  const der = at(elx('button', 'm5btn', TL('Deregister…')), 87, 224, 100, 20); der.disabled = true;
  const ok = at(elx('button', 'm5btn def', TL('OK')), 374, 224, 69, 20); ok.addEventListener('click', () => a.closeModal());
  der.type = ok.type = 'button'; body.append(der, ok);
  a.modal(TL('About Spaceward Ho!'), body, { cls: 'm5dlg m5aboutwin' });
  return true;
}
// Rank History (the Apple and Edit menus; shot 013): PICT 4900 at (418, 8), Network Master Points (0: no network game), Total Master
// Points, MPs Needed to Advance (the next rank's points less yours), and LMasterPointsDataBrowser's two columns, Rank and Achieved (the
// date in Mac OS's long form). The remake's profile keeps no dates, so the skin notes the day it first sees each rank (this browser's).
function rankWindow() {
  const a = A(); if (!a.profile || !a.rankOf) return false;
  const pr = a.profile(), cur = a.rankOf(pr.points), R = H().DATA.ranks || [];
  let dates = {}; try { dates = JSON.parse(localStorage.getItem('ho5.m5rankdates') || '{}'); } catch (e) {}
  const lang = (window.HOUI && HOUI.lang) || 'en';
  for (let i = 0; i <= cur; i++) if (!dates[i]) dates[i] = Date.now();
  try { localStorage.setItem('ho5.m5rankdates', JSON.stringify(dates)); } catch (e) {}
  const body = elx('div', 'm5build m5rank'); body.style.width = U(512); body.style.height = U(350);
  const t = (txt, x, y, w) => at(elx('span', 'm5t m5sys', txt), x, y, w, 18);
  const next = R[cur + 1] ? R[cur + 1][1] - pr.points : 0;
  body.append(at(elx('div', 'm5pic4900'), 418, 8, 85, 214), t(TL('Network Master Points:'), 8, 12, 172), t('0', 190, 12, 150), t(TL('Total Master Points:'), 8, 32, 171), t(H().niceNum(pr.points), 190, 32, 150),
    t(TL('MPs Needed to Advance:'), 8, 52, 171), t(H().niceNum(Math.max(0, next)), 190, 52, 150));
  const box = at(elx('div', 'm5lv'), 10, 82, 397, 256), head = elx('div', 'm5lvh'), list = elx('div', 'm5lvb'); // (mpdB (8, 80, 401 x 260), the frame 2 inside)
  // (no column shaded as sorted; the headings left, over the cells' words: "Rank" 29 in, "Achieved" 7; the rank's icon 8 in, its name 28: shot 013.
  // The icon: suite 1001 + the rank (FUN_100c61f0 -> FUN_10053c80, GetIconSuite(row - 28999), rows 30000 + the rank), its 'ics8' with the
  // 'ics#' mask: assets/skins/mac5/ranks.png, tools/extract/mac5_ranks.py; shot 013's brown diamond is City Slicker's, 1001)
  [['Rank', 150, 29], ['Achieved', 231, 7]].forEach(([n, w, l]) => { const h = elx('button', 'm5lvc l', TL(n)); h.style.setProperty('--lvl', U(l));
    h.type = 'button'; h.style.width = U(w); head.append(h); });
  for (let i = cur; i >= 0; i--) { const r = elx('div', 'm5lvr'); const c1 = elx('div', 'm5lvd l m5rk'); const ic = elx('i', 'm5dia'); ic.style.backgroundPositionX = U(-16 * i); c1.append(ic, document.createTextNode(TL(R[i][0]))); const c2 = elx('div', 'm5lvd l', new Date(dates[i]).toLocaleDateString(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })); c1.style.width = U(150); c2.style.width = U(231); r.append(c1, c2); list.append(r); }
  head.append(lvCorner(false)); box.append(head, list, lvBar(list));
  const ok = at(elx('button', 'm5btn def', TL('OK')), 429, 316, 69, 20); ok.type = 'button'; ok.addEventListener('click', () => a.closeModal());
  body.append(box, ok);
  // the title: STR# 6001 #19 "%s’s Rank History" filled with the preferences' name (prefs +0x1a0, the name New Game gives the player:
  // FUN_100696c0, shot 013's "Peter’s Rank History"); here the licence name, as About's
  const g = a.G, nm = (a.cloudUser && a.cloudUser() && a.cloudUser().displayName) || (g && a.me() && a.me().name) || (() => { try { return localStorage.getItem('ho5.name') || ''; } catch (e) { return ''; } })();
  a.modal(nm ? TL('%s’s Rank History').replace('%s', nm) : TL('Rank History'), body, { cls: 'm5dlg m5rankwin' });
  return true;
}
// the page's own 5.0.5 windows, dressed as the program's (Dip 157, Surrender 147: PICT 4902 at its left, Send Message 160: "Send", Give 154)
function dress(name) {
  const w = document.querySelector('.scrim .win:not(.m5boxwin)'); if (!w) return; // (not the program's message box, up in its place)
  w.classList.add('m5dlg', 'm5w-' + name);
  if (name === 'surrender' && !w.querySelector('.m5p4902')) { const f = w.querySelector('form'); if (f) f.prepend(elx('div', 'm5p4902')); }
  if (name === 'chat') { const b = w.querySelector('button[type=submit]'); if (b) b.textContent = TL('Send'); }
  // Send Message (PPob 160, shot 027): in the window's 266 x 138, To Whom's pop-up button at (11, 9), Say What's at (10, 42), each 200 x 20
  // with its title (Txtr 132) at its left; Cancel at (92, 95), Send at (178, 95)
  // (a form laid out at its layout's places: the window's contents w x h, each part put at its pane; a standing Platinum slider with n ticks)
  const lay = (f, cls, wd, ht) => { if (!f || f.classList.contains('m5lay')) return null; f.classList.add('m5lay', cls); f.style.position = 'relative'; f.style.left = U(1); /* (the words and controls a pixel right of the panes' places, the pictures and push buttons at them: the running 5.0.5) */ f.style.width = U(wd); f.style.height = U(ht);
    return (e, x, y, ew, eh) => { if (!e) return; at(e, x, y, ew, eh); e.classList.add('m5abs'); }; };
  const stand = (pane, n) => { if (!pane) return; pane.classList.add('m5vsl'); const inp = pane.querySelector('input[type=range]'); if (inp) inp.classList.add('m5slid', 'pt');
    const tk = elx('i', 'm5dtk'); tk.setAttribute('aria-hidden', 'true'); tk.style.setProperty('--n', String(n - 1)); pane.append(tk); };
  if (name === 'chat') {
    const f = w.querySelector('form'), put = lay(f, 'm5chat', 266, 138); if (!put) return;
    const ls = [...f.querySelectorAll(':scope > label')]; put(ls[0], 11, 9, 200, 20); put(ls[1], 10, 42, 200, 20);
    put(f.querySelector(':scope > .btns'), 91, 95, 155, 20);
  }
  // Dip Into Savings (PPob 157, shot 025): in the window's 306 x 181, the question (Txtr 128) at (20, 22, 179 x 70), the slider 'dsli'
  // (222, 22, 20 x 100: 0 to 30, seven ticks), "30%" / "15%" / "0%" (Txtr 130) at (250, 28), (250, 65), (250, 103), "Once started, ..."
  // (Txtr 132) at (20, 94, 182 x 27), Cancel at (129, 140), OK at (215, 140). No figure: the program shows none (the page's is hidden).
  if (name === 'dip') {
    const f = w.querySelector('form.dip505'), put = lay(f, 'm5dip', 306, 181); if (!put) return;
    put(f.querySelector('.dipbox > p'), 20, 22, 179, 70);
    const sl = f.querySelector('.dipslider'); put(sl, 222, 22, 20, 100); stand(sl, 7);
    const mk = [...f.querySelectorAll('.dipmarks span')]; [28, 65, 103].forEach((y, i) => { if (mk[i]) { f.append(mk[i]); put(mk[i], 250, y - 1, 40, 14); } });
    put(f.querySelector(':scope > p.note'), 20, 94, 182, 27);
    put(f.querySelector(':scope > .btns'), 128, 140, 155, 20);
  }
  // Give Money/Metal (PPob 154, shot 026): in the window's 318 x 226, Recipient's pop-up button (43, 7, 200 x 20; title Txtr 132); "Money:"
  // (15, 46), "$" (61, 46) and the amount (71, 46); "Metal:" (171, 46) and its amount (219, 46) (Txtr 130); the sliders 'mons' and 'mets'
  // (26, 67) and (182, 67), 20 x 100 with eleven ticks; each one's most (55, 69) and (210, 69), its "0" (55, 153) and (210, 153); Cancel at
  // (146, 184), Give at (232, 184)
  if (name === 'give') {
    const f = w.querySelector('form.give505'), put = lay(f, 'm5give', 318, 226); if (!put) return;
    put(f.querySelector('.giverow'), 43, 7, 200, 20);
    const cols = [...f.querySelectorAll('.givecol')];
    cols.forEach((c, i) => {
      const am = [...c.querySelectorAll('.giveamt > *')], x0 = i ? 171 : 15;
      am.forEach((e, k) => { f.append(e); if (k === 0) put(e, x0, 45, 40, 14); else if (am.length === 3 && k === 1) put(e, 61, 45, 8, 14); else put(e, i ? 219 : 71, 45, 70, 14); });
      const sl = c.querySelector('.givesl'); put(sl, i ? 182 : 26, 67, 20, 100); stand(sl, 11);
      const ends = [...c.querySelectorAll('.giveends > span')]; ends.forEach((e, k) => { f.append(e); put(e, i ? 210 : 55, k ? 152 : 68, 80, 14); });
    });
    put(f.querySelector(':scope > .btns'), 145, 184, 155, 20);
  }
  // Surrender (PPob 147, shot 028): in the window's 336 x 136, PICT 4902 at (16, 16), the question (Txtr 128) at (86, 16, 238 x 19), the
  // pop-up button 'surr' (86, 47, 150 x 20, no title), Cancel at (160, 95), OK at (248, 95)
  if (name === 'surrender') {
    const f = w.querySelector('form'), put = lay(f, 'm5surr', 336, 136); if (!put) return;
    put(f.querySelector('.m5p4902'), 15, 16, 64, 64); put(f.querySelector(':scope > p'), 86, 15, 238, 19); put(f.querySelector(':scope > select'), 85, 47, 150, 20);
    put(f.querySelector(':scope > .btns'), 159, 95, 157, 20);
  }
  // Auto Play (PPob 159, shot 029): the page's form at the layout's places, in the window's 452 x 365: the Auto Play check box group at
  // (46, 6), the two radio buttons, the two sliders side by side with their ends' words under them (no figures: the program shows none),
  // the line, the "Turn Off When Something Interesting Happens" group, the message speed slider with "Seconds", 0 and 10 under it.
  if (name === 'auto') {
    const f = w.querySelector('form.autoplay505'); if (!f || f.classList.contains('m5auto')) return;
    f.classList.add('m5auto'); f.style.left = U(-1); f.style.width = U(452); f.style.height = U(365);
    const fs = f.querySelector('fieldset'), put = (e, x, y, wd, h, c) => { if (!e) return null; at(e, x, y, wd, h); e.classList.add('m5abs'); if (c) e.classList.add(...c.split(' ')); return e; };
    put(fs, 46, 6, 397, 304); const bx = (x, y, wd, h) => { const e = elx('div', 'm5gbox'); fs.prepend(e); put(e, x, y, wd, h); };
    bx(14, 171, 360, 61); bx(0, 13, 396, 290);
    put(fs.querySelector('legend label'), 8, 2, null, 18, 'm5cap');
    const modes = [...fs.querySelectorAll(':scope > label.chk')], ap = [...fs.querySelectorAll('.apslider')], W9 = (e, x, y, wd, c) => put(e, x, y, wd, 12, 'm5w9' + (c || ''));
    // (the two lines that must fit the layout's places, in this look's own shorter words)
    { const say = (e, en) => { const n = e && [...e.childNodes].filter(q => q.nodeType === 3 ? q.data.trim() : !q.matches('input')).pop(); if (n) n.textContent = (n.nodeType === 3 ? ' ' : '') + TL(en); };
      say(modes[2], 'Turn Off When Something Interesting Happens'); say(fs.querySelector(':scope > p.note'), 'Battles, colonizations, tech level changes, etc.'); }
    put(modes[0], 19, 31, null, 18); put(modes[1], 14, 111, null, 18); put(modes[2], 22, 160, null, 18, 'm5cap');
    ap.forEach((e, k) => { const r = e.querySelector('input'), t = [...e.querySelectorAll('span')], x = 40 + 183 * k; r.classList.add('m5slid', 'pt'); put(r, x, 58, 115, 26); W9(t[0], x - 23, 87, 75); W9(t[1], x + 65, 87, 75); });
    put(fs.querySelector(':scope > hr'), 25, 146, 350, 3); W9(fs.querySelector(':scope > p.note'), 36, 188, 313, ' l m5wn');
    const ct = [...fs.querySelectorAll(':scope > label')].find(l => l.querySelector('input[name=every]'));
    if (ct) { const r = ct.querySelector('input'), o = ct.querySelector('output'), fig = o.querySelector('b'); ct.style.display = 'contents'; r.classList.add('m5slid', 'pt'); put(r, 143, 249, 115, 26); // (the figure and "Seconds" apart, as the layout has them)
      put(ct.querySelector(':scope > span'), 14, 249, 116, 28, 'm5w9 r'); o.style.display = 'contents'; [...o.childNodes].forEach(n => { if (n !== fig) n.remove(); });
      const z = elx('span', null, '0'), t = elx('span', null, '10'), sc = elx('span', null, TL('Seconds')); fs.append(z, t, sc); W9(fig, 278, 254, 20); W9(sc, 302, 254, 75, ' l'); W9(z, 146, 277, 20); W9(t, 238, 277, 20); }
    put(f.querySelector(':scope > .btns'), 276, 323, 155, 22);
  }
  // New Single Player Game (PPob 233, shots 002-004): while the edition is 5.0.5's, its fields at the layout's places in the window's 449 x 406,
  // in its words ("Galaxy Name:", "Home System:", "Bad Guys:", "IQ:", "Shape:", "Size:", "Density:", "Years Per Turn:", "Game Difficulty
  // Rating:"), the four headings with their rules, Cancel and Create; the remake's own choices (your name and hat, the people at this
  // computer, the options, the version, edition and skin) under it. The sample map (LHoSampleMapView, 120 x 120): drawSample.
  if (name === 'newgame') {
    const f = w.querySelector('form.newgame'); if (!f || f.dataset.m5) return; f.dataset.m5 = '1';
    const ttl = w.querySelector('.wtitle span'); if (ttl) ttl.textContent = TL('New Single Player Game');
    const words = { galaxy: 'Galaxy Name:', start: 'Home System:', computers: 'Bad Guys:', o_iq: 'IQ:', o_cstart: 'Home System:', o_shape: 'Shape:', o_size: 'Size:', o_density: 'Density:', o_years: 'Years Per Turn:' };
    for (const k in words) { const c = f.querySelector(`[name="${k}"]`), l = c && c.closest('label'); if (l) { l.dataset.m5 = TL(words[k]); l.classList.add('m5f-' + k); } }
    const bud = f.querySelector('input[name=buddies]'); if (bud) { const l = bud.closest('label'); l.classList.add('m5f-buddies'); l.dataset.m5b = TL('Best Buddies'); }
    const rt = f.querySelector('.rating'); if (rt) { rt.classList.add('m5f-rating'); rt.dataset.m5 = TL('Game Difficulty Rating:'); }
    const deco = elx('div', 'm5ngdeco'); deco.setAttribute('aria-hidden', 'true');
    [['Player Information', 13, 27, 118, 38, 313], ['Computer Players', 13, 73, 112, 84, 319], ['Galaxy', 13, 149, 52, 160, 379], ['Details', 13, 292, 52, 303, 379]].forEach(([t, x, y, lx, ly, lw]) => {
      deco.append(at(elx('span', 'm5t b m5sect', TL(t)), x, y, null, 14), at(elx('i', 'm5sepl'), lx, ly, lw, 3)); });
    [[331, 110], [414, 110], [270, 216], [400, 216], [270, 265], [400, 265]].forEach(([x, y]) => deco.append(at(elx('i', 'm5tick'), x, y, 1, 5))); // (Mac OS X's ticks, picture 02: that look only, style.css)
    deco.append(at(elx('i', 'm5ngmap'), 57, 171, 120, 120));
    [['Small', 256, 221], ['Large', 385, 221], ['Dense', 258, 270], ['Sparse', 381, 270]].forEach(([t, x, y]) => deco.append(at(elx('span', 'm5t b m5end', TL(t)), x, y, 50, 14)));
    // (IQ's ends, Txtr 133 centred: "50" at (310, 114) and the highest IQ, 'mxIQ', at (383, 114); the sliders Platinum's with ticks, shot 002)
    const iq = f.querySelector('input[name=o_iq]');
    if (iq) { const lo = at(elx('span', 'm5t b m5c m5iqlo', iq.min || '50'), 310, 113, 26, 14), hi = at(elx('span', 'm5t b m5c m5iqhi', iq.max || '100'), 383, 113, 31, 14); deco.append(lo, hi);
      const upd = () => { lo.textContent = iq.min || '50'; hi.textContent = iq.max || '100'; }; iq.addEventListener('input', upd); f.addEventListener('change', () => setTimeout(upd)); }
    ['o_iq', 'o_size', 'o_density'].forEach(n => { const c = f.querySelector(`input[name=${n}]`); if (c) c.classList.add('m5slid', 'pt', 'm5tk'); });
    const cancel = at(elx('button', 'm5btn m5ngcancel', TL('Cancel')), 272, 362, 69, 20); cancel.type = 'button'; cancel.addEventListener('click', () => A().closeModal());
    f.prepend(deco, cancel);
    const create = f.querySelector('button.ngcreate'); if (create) create.dataset.m5 = TL('Create');
    const sync = () => { const r = f.querySelector('select[name=rules]'); const on = !r || r.value === 'original'; f.classList.toggle('m5ng', on); w.classList.toggle('m5ngwin', on); };
    const r = f.querySelector('select[name=rules]'); if (r) r.addEventListener('change', () => setTimeout(sync)); f.addEventListener('change', () => setTimeout(sync)); sync();
  }
  // Preferences (PPob 139, shot 012): the program's part in its 429 x 300 at the layout's places; the remake's own options stay under the
  // line, as they are (no 5.0.5 window has them)
  if (name === 'prefs') {
    const pr = w.querySelector('.prefs'); if (!pr || pr.querySelector('.m5prefs')) return; if (pr.querySelectorAll('fieldset.prefs5').length < 2) return; /* (rules without 5.0.5's own Preferences, Claude's: their plain list; laid out as 5.0.5's it threw, 26 Dec 2026) */
    const hr = pr.querySelector('hr.ngline'), box = elx('div', 'm5prefs'); box.style.width = U(429); box.style.height = U(300);
    const kids = [...pr.children]; const upto = hr ? kids.indexOf(hr) : kids.length;
    const part = kids.slice(0, upto); pr.insertBefore(box, pr.firstChild);
    const fs = part.filter(e => e.matches('fieldset')), chks = part.filter(e => e.matches('label.chk'));
    const sp = part.find(e => e.matches('.speedrow')), sx = part.find(e => e.matches('.sexrow')), bt = part.find(e => e.matches('.btns'));
    const put = (e, x, y, wd, h, c) => { if (!e) return; at(e, x, y, wd, h); e.classList.add('m5abs'); if (c) e.classList.add(c); };
    const bx = (x, y, wd, h) => { const e = elx('div', 'm5gbox'); box.append(e); put(e, x, y, wd, h); }, group = (f, x, y) => { box.append(f); f.style.display = 'contents'; const [cap, ...ck] = f.querySelectorAll('label.chk');
      f.querySelector('legend').style.display = 'contents'; put(cap, x + 7, y + 1, null, 16, 'm5cap'); ck.forEach((e, k) => put(e, x + 10, y + 24 + 20 * k, null, 16)); };
    bx(9, 20, 237, 108); bx(9, 199, 237, 40); group(fs[0], 10, 13); group(fs[1], 10, 192);
    [sp, sx].forEach(e => { box.append(e); e.style.display = 'contents'; }); const sl = sp.querySelector('.slider'), r = sl.querySelector('input'), ends = sl.querySelectorAll('span'); sl.style.display = 'contents'; r.classList.add('m5slid', 'pt');
    put(sp.querySelector(':scope > span'), 267, 19, null, 12); put(r, 288, 36, 100, 20); put(ends[0], 282, 61, null, 12); put(ends[1], 375, 61, null, 12);
    put(sx.querySelector('span'), 267, 110, null, 12); put(sx.querySelector('select'), 288, 134, 100, 16); chks.slice(0, 2).forEach((e, k) => { box.append(e); put(e, 20, 143 + 22 * k, null, 16); });
    box.append(bt); put(bt, 254, 260, 155, 20);
    part.forEach(e => { if (!box.contains(e)) box.append(e); });
  }
}
// ---------- the battle window (PPob 141, LReviewBattleDialog; unit 10) ----------
// The page draws 5.0.5's groups already (js/skins/classic/ui.js drawGroup505: FUN_100ac8c0, FUN_100aceb0); the skin gives the window:
// the title "Review Battle at %s in %d" (STR# 6001.13) in the title bar, the plain black field (T.battleBg: no stars, the page's own heading
// unseen), "Round %d" in white (Txtr 207, the application font at 12, centred) at (255, 326), Skip under it at (280, 362); at the end
// (FUN_100ae1c0) the result at the top (Txtr 207 at (75, 8): STR# 6001.54-59, "Congratulations! You won the battle." ...), PICT 9036 (won)
// or 9037 (lost) at (280, 32), and OK in Skip's place. The field is 600 x 400; the window has no close box.
T.battleBg = '#000';
T.battleFont = 'Geneva, "Lucida Grande", Verdana, sans-serif';
let BSKIP = null;
// A group's death (FUN_100af440, the battle stage's eleventh virtual: shots 039-041): PICT 5100-5110 (assets/skins/mac5/burst.png, 200 x 59
// each) one after another, centred on the group, each held Preferences' Battle Replay Speed / 5 ticks (4 by default); the first five
// in transparent mode (their black left out: CopyBits mode 36, back colour black), the last six copied whole, so the explosion fades out
// to black over the group. The battle waits for it. A hit that kills nothing shows no burst (shots 036-038: only the shot's bar).
const BURST = new Image(); BURST.src = 'assets/skins/mac5/burst.png';
let BURSTK = null;
BURST.onload = () => { const c = document.createElement('canvas'); c.width = BURST.width; c.height = BURST.height; const x = c.getContext('2d'); x.drawImage(BURST, 0, 0);
  try { const d = x.getImageData(0, 0, c.width, c.height), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i] === 0 && q[i + 1] === 0 && q[i + 2] === 0) q[i + 3] = 0; x.putImageData(d, 0, 0); BURSTK = c; } catch (e) { BURSTK = BURST; } };
// The flight (FUN_100aec20): the bar moves in five steps of a fifth of the way, each a segment from where it was to where it is, five pixels
// thick (the lines at y - 2 .. y + 2 in three shades: barColours), the segment before erased; each step waits until TickCount +
// Preferences' Battle Replay Speed / 10 (20 by default: 2 ticks, 1/30 s); then it is erased (no burst: that is a death's, T.battleKill above).
// The bar's three colours (FUN_100aec20's HSV2RGB): the shooter group's Weapons W (group +0xc; hue (W - 1) x 4000 of 65,536, full saturation):
// the centre line at that hue at full value, the lines a pixel off at hue + 7,500 and value 45,000, the outer ones at hue + 15,000 and value
// 25,000 (shot 035, a Weapons-1 Scout's bar: centre (216, 56, 33), the next lines (161, 105, 35), the outer (72, 87, 22): red, orange, olive as
// the code gives them). A planet's: the level its shot has (rec.pw).
const hsv = (h, v) => { const H6 = ((h % 65536) + 65536) % 65536 / 65536 * 6, i = Math.floor(H6), f = H6 - i, V = v / 65535 * 255, q = V * (1 - f), t = V * f;
  const [r, g, b] = [[V, t, 0], [q, V, 0], [0, V, t], [0, q, V], [t, 0, V], [V, 0, q]][i % 6]; return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`; };
const barColours = (W) => { const h = ((Math.max(1, W | 0) - 1) * 4000) % 65535; return [hsv(h, 65535), hsv(h + 7500, 45000), hsv(h + 15000, 25000)]; };
const barSeg = (x, x1, y1, x2, y2, C) => { x.save(); x.lineCap = 'butt';
  x.strokeStyle = C[2]; x.lineWidth = 5; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  x.strokeStyle = C[1]; x.lineWidth = 3; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  x.strokeStyle = C[0]; x.lineWidth = 1; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  x.restore(); };
const shooterW = (b, si) => { const a = A(), g = a.G; if (si == null || si < 0) return b && b.pw != null ? b.pw : 2; // (a planet: its shot's level, rec.pw)
  const u = b && b.start && b.start[si]; const d = u && H().getDesign(g, u.o, u.did); return d ? d.W : 2; };
// A shot between two groups of one column (FUN_100aec20's first branch: the two ends at one x, which happens when two sides in the right-hand
// column, neither yours, fight each other): an arc, not a bar, in the rect 50 either side of that x from one end's y to the other's,
// starting at 0 degrees (QuickDraw's: the top, clockwise) when the shooter is above, 180 when below, and stepping 36 a step, five steps,
// its sign set so that the arc bulges toward the field's middle: the seventh argument is the shooter group's side (+0x26, read from the
// machine code: lbz r9,0x26(r30) before the call). Its lines: the rect in the full-value colour, the rects 2 in and 2 out in the darkest
// (the two middle rects are both the rect itself, a slip in the original, so the middle colour is drawn over).
function arcSeg(x, sh, k, C) {
  const cx = Math.round(sh.x1), top = Math.min(sh.y1, sh.y2), bot = Math.max(sh.y1, sh.y2), cy = (top + bot) / 2, rx = 50, ry = (bot - top) / 2;
  const start = sh.y1 < sh.y2 ? 0 : 180, right = cx < 305; // (the left column's groups: side 0)
  const d = (right ? (start === 0 ? 36 : -36) : (start === 0 ? -36 : 36));
  const a0 = start + d * k, a1 = a0 + d, rad = (q) => (q - 90) * Math.PI / 180;
  x.save(); x.lineWidth = 1;
  for (const [inset, col] of [[2, C[2]], [-2, C[2]], [0, C[0]]]) {
    if (rx - inset <= 0 || ry - inset <= 0) continue;
    x.strokeStyle = col; x.beginPath(); x.ellipse(cx, cy, rx - inset, ry - inset, 0, rad(Math.min(a0, a1)), rad(Math.max(a0, a1))); x.stroke();
  }
  x.restore();
}
let FLY = false;
// (the pauses: 5.0.5 has none between rounds, FUN_100ae9c0 only writes "Round %d", nor between shots: FUN_1007fe30's waits are WAIT(5),
// an absolute tick long past, and after a death the battle's deadline plus the replay speed, which the burst's own 11 frames have passed)
T.battleGaps = () => (M5ON() ? { round: 0, shot: 0 } : null);
T.battleFlight = (x, shots, draw, then, VB) => {
  if (!M5ON() || !shots.length) return false;
  const tick = 1000 / 60 * 2 * ((VB && VB.f) || 1);
  let k = 0;
  const frame = () => {
    FLY = true; draw([]); FLY = false;
    if (k >= 5) { then(); return; }
    for (const sh of shots) {
      const C = barColours(shooterW(BSKIP && BSKIP.b, sh.si));
      if (Math.round(sh.x1) === Math.round(sh.x2) && sh.y1 !== sh.y2) { arcSeg(x, sh, k, C); continue; }
      const fx = (sh.x2 - sh.x1) / 5, fy = (sh.y2 - sh.y1) / 5; barSeg(x, sh.x1 + fx * k, sh.y1 + fy * k, sh.x1 + fx * (k + 1), sh.y1 + fy * (k + 1), C);
    }
    k++; setTimeout(frame, tick);
  };
  frame();
  return true;
};
T.battleShot = () => M5ON(); // (no burst for a hit: the bar's flight is all of it)
T.battleKill = (x, t, i) => {
  if (!M5ON() || !BURST.complete || !BURST.width || !i || !i.then) return false;
  const tick = 1000 / 60 * 4 * ((i.VB && i.VB.f) || 1);
  let k = 0;
  const frame = () => {
    if (i.live && !i.live()) return;
    if (k > 10) { i.then(); return; }
    x.drawImage(k < 5 && BURSTK ? BURSTK : BURST, k * 200, 0, 200, 59, Math.round(t.x) - 100, Math.round(t.y) - 29, 200, 59);
    k++; setTimeout(frame, tick);
  };
  frame();
  return 'wait';
};
T.battleSkip = (skip, isOver, b) => { BSKIP = { skip, isOver, b }; };
// Its keys (LDialogBox's, FUN_1004fbf0; the window listens while the battle plays, FUN_100af710): Return and Enter press OK, Escape and Command-period
// press Skip, and a button that is hidden or dimmed takes no key (FUN_10015470): so Return does nothing until the battle is over. Space does nothing.
// (Escape once it is over: nothing in the program; here it closes the window, as it does every window of the page.)
window.addEventListener('keydown', (e) => {
  const top = [...document.querySelectorAll('.scrim')].pop(), w = top && top.querySelector('.m5battle'); if (!w || !BSKIP || e.isComposing || e.altKey) return;
  const cmd = e.metaKey || e.ctrlKey, over = BSKIP.isOver(), t = e.target;
  if (BEASY() && !cmd && !e.shiftKey && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) battleEasy(); return; }
  const ok = e.key === 'Enter' && !cmd, stop = e.key === 'Escape' && !cmd || e.key === '.' && cmd; if (!ok && !stop) return;
  if (ok && t && t.closest && t.closest('.scrim button, .scrim a, .scrim summary')) return; // (a button the keyboard is on keeps its own)
  if (stop && over && e.key === 'Escape' && !e.repeat) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && (ok ? over : !over)) BSKIP.skip();
}, true);
// (modern conveniences, Jake, 30 Dec 2026: Space, Return or a tap anywhere on the battle skips to the result, and then closes it; not in the half
// second after the end comes, so that a press meant to skip doesn't take the result away unread)
const BEASY = () => { const a = A(); return !!(a.G && a.G.opts && a.G.opts.modern); };
const battleEasy = () => { if (!BSKIP) return; if (!BSKIP.isOver()) BSKIP.skip(); else if (performance.now() - (BSKIP.at || 0) > 500) BSKIP.skip(); };
// What a side wiped out in the first round is shown (FUN_1007eed0's flag at +0x1e; FUN_100ac8c0, FUN_100aea60, FUN_100af440): its own groups and their
// explosions, its allies' too; no other group, no shot. viewer: the panel's (the left column's side).
const survived = (b, o) => { const al = b.start.map(() => true); for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) al[ev.ti] = false;
  return b.start.some((u, i) => al[i] && u.o === o) || (b.planetOwner === o && (b.popR && b.popR.length ? b.popR[b.popR.length - 1] : b.pop0) > 0.0005); };
T.battleUnseen = (b, viewer) => M5ON() && b.rounds.length === 1 && !survived(b, viewer);
function dressBattle(w) {
  const cv = w.querySelector('canvas.bcv'), st = w.querySelector('.wbody p.sub'); if (!cv || !st || w.classList.contains('m5battle')) return;
  w.classList.add('m5dlg', 'm5battle');
  const a = A(), g = a.G, ttl = w.querySelector('.wtitle span'), m = ttl && ttl.textContent.match(/^(?:Battle at )?(.+?), (\d+)/);
  if (ttl && m) ttl.textContent = a.tl ? a.tl('Review Battle at %s in %d', m[1], m[2]) : `Review Battle at ${m[1]} in ${m[2]}`;
  const btn = elx('button', 'm5btn m5bskip', TL('Skip')); btn.type = 'button'; w.querySelector('.wbody').append(btn);
  const pic = elx('img', 'm5bres'); pic.alt = ''; pic.hidden = true; w.querySelector('.wbody').append(pic);
  btn.addEventListener('click', () => { if (BSKIP) BSKIP.skip(); });
  w.querySelector('.wbody').addEventListener('click', (e) => { if (BEASY() && !e.target.closest('button')) battleEasy(); });
  const sync = () => {
    const over = BSKIP && BSKIP.isOver(), t = st.textContent || '';
    w.classList.toggle('over', !!over); btn.textContent = TL(over ? 'OK' : 'Skip');
    if (over && !w.dataset.done) {
      BSKIP.at = performance.now();
      w.dataset.done = '1';
      // who won (as the page works it out): the viewer's side, or the viewer's best buddy's, still standing and no foe left
      const b = BSKIP && BSKIP.b; let won = /Congratulations|won|Cool/i.test(t), info = true, buddy = false;
      if (b) {
        const me = a.ME, v = b.sides.includes(me) ? me : b.sides.find(o => H().isAllied(g, o, me)) ?? b.sides[0];
        won = survived(b, v); // (the record's mask of who is left, FUN_100ae1c0: the viewer's own bit; an ally left alone is not a win)
        buddy = !b.sides.includes(me); info = !(b.rounds.length === 1 && !won);
      }
      // STR# 6001.54-59: "Congratulations! You won the battle." / "Unfortunately, you lost the battle." / "You have no information about the
      // battle; your fleet was destroyed too quickly." and the best buddy's three
      const S5 = buddy ? ['Cool! Your best buddy won this battle.', 'Darn. Your best buddy lost this battle.', 'Your buddy was destroyed too fast and has no information about this battle.']
        : ['Congratulations! You won the battle.', 'Unfortunately, you lost the battle.', 'You have no information about the battle; your fleet was destroyed too quickly.'];
      st.textContent = TL(!info ? S5[2] : won ? S5[0] : S5[1]);
      pic.src = 'assets/sprites/m' + (won ? 9036 : 9037) + '.png'; pic.hidden = false;
    }
  };
  new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true }); sync();
}
// ---------- the program's two message boxes (PPob 1002 "OK Cancel Message Dialog", 1003 "OK Message Dialog"; shot 160) ----------
// FUN_10096550 asks a question of STR# 6004 in 1002 (403 x 156, no title: PICT 4902 at (16, 16), the words at (88, 16), Cancel (233, 121),
// OK (317, 121)); FUN_100966c0 says one in 1003 (411 x 158: the words at (94, 16), OK (324, 116)). Each opens over the window that asked
// (shot 160: the armageddon device stays behind it, its buttons dimmed), and the remake closes that window with the box, as the page's
// own question box did on opening. Return: OK, Escape: Cancel.
function m5box(text, ok, cancel, labels, keep) { // (keep: the window under it stays, FUN_1005e2b0's star with a name taken)
  const a = A(), two = !!cancel, W = two ? 403 : 411, Hh = two ? 156 : 158;
  const body = elx('div', 'm5build m5box'); body.style.width = U(W); body.style.height = U(Hh);
  const msg = at(elx('div', 'm5t m5boxtxt'), two ? 89 : 95, 16, 300, 72); if (text && text.nodeType) msg.append(text); else msg.textContent = text;
  body.append(at(elx('div', 'm5p4902'), 16, 16, 64, 64), msg);
  const win = elx('div', 'win m5dlg m5boxwin notitle'); win.setAttribute('role', 'alertdialog'); win.setAttribute('aria-modal', 'true');
  const wb = elx('div', 'wbody'); wb.append(body); win.append(elx('div', 'wtitle'), wb);
  const back = elx('div', 'scrim m5boxscrim'); back.append(win);
  const below = a.UI.modal && a.UI.modal.querySelector('.win'); if (below) below.classList.add('m5behind');
  const done = (f) => { window.removeEventListener('keydown', key, true); back.remove(); if (keep) { if (below) below.classList.remove('m5behind'); } else a.closeModal(); if (f) f(); };
  const okB = at(elx('button', 'm5btn def', labels ? labels[0] : TL('OK')), two ? 317 : 324, two ? 121 : 116, 69, 20); okB.type = 'button';
  okB.addEventListener('click', () => done(ok)); body.append(okB);
  if (two) { const no = at(elx('button', 'm5btn', labels ? labels[1] : TL('Cancel')), 233, 121, 69, 20); no.type = 'button'; no.addEventListener('click', () => done(cancel === true ? null : cancel)); body.append(no); a.markYesNo(win, okB, no); }
  const key = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); okB.click(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); done(cancel === true ? null : cancel || ok); } };
  window.addEventListener('keydown', key, true);
  win.tabIndex = -1; document.body.append(back); win.focus(); // (Return answers OK: the default button's ring says so)
  return win;
}
T.confirm = (text, yes, labels) => { if (!M5ON()) return false; m5box(text, yes, true, labels); return true; };

// (Space answers these as Return does, a modern convenience: js/skins/classic/ui.js, T.spaceBox; not a box with a field, How Many?)
T.spaceBox = () => { if (!M5ON()) return null; const w = [...document.querySelectorAll('.scrim .win')].pop(); return w && w.matches('.m5boxwin, .m5hopewin') && !w.querySelector('input') ? w : null; };

// Evacuate Planet's questions (FUN_10060eb0's block in FUN_10060fac): a profitable colony, alert 0x12 in the OK / Cancel box (1002); Kansas,
// alert 0x26 in the OK box (1003), then evacuated; Hope, PPob 158 "Abandon Hope": a window titled "Misery, Sadness, Despair..." (277 x 124),
// its words (10, 10, 247 x 49, the system font), Cancel (100, 82), OK (188, 81, the default); OK evacuates.
T.notice = (text, then, keep) => { if (!M5ON()) return false; m5box(text, then, false, null, keep); return true; };
const prevAlert5 = T.alert;
T.alert = (kind, text, yes) => {
  if (!M5ON() || (kind !== 'evacuate' && kind !== 'hope')) return prevAlert5 ? prevAlert5(kind, text, yes) : false;
  const a = A();
  if (kind === 'evacuate') { m5box(text, yes, true); return true; }
  const body = elx('div', 'm5build m5hope'); body.style.width = U(277); body.style.height = U(124);
  const no = at(elx('button', 'm5btn', TL('Cancel')), 100, 82, 69, 20), ok = at(elx('button', 'm5btn def', TL('OK')), 188, 81, 69, 20); no.type = ok.type = 'button';
  no.addEventListener('click', () => a.closeModal()); ok.addEventListener('click', () => { a.closeModal(); yes(); });
  body.append(at(elx('div', 'm5boxtxt', text), 10, 10, 247, 49), no, ok);
  const w = a.modal(TL('Misery, Sadness, Despair...'), body, { cls: 'm5dlg m5hopewin', sticky: true }); // (matched to the running original, SheepShaver 22 Dec 2026)
  a.markYesNo(w, ok, no); w.tabIndex = -1; w.focus(); // (Return answers OK, the default)
  w.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ok.click(); } });
  return true;
};

// ---------- How Many? (PPob 155; FUN_100a8780, Group Fleets' drop with Option; jake3 shots 012-013) ----------
// 300 x 163, titled "How Many?", over Group Fleets: "How many ships would you like to move?" (14, 13); the field 'nums' (125, 41, 50 x 24,
// 5 characters) and the slider 'move' (100, 70, 100 x 20, 0 to the pile's count, two ticks), "0" (99, 94) and the count 'maxs' (174, 94)
// under its ends (Txtr 133, Geneva 9 bold centred); Cancel (123, 124), OK (209, 124, the default). Both start at 1; typing sets the slider
// (message 1234), the slider sets the field. OK moves the slider's number (0: none); Cancel none.
function howMany505(max, go) {
  const a = A();
  const body = elx('div', 'm5build m5hm'); body.style.width = U(300); body.style.height = U(163);
  const fld = at(document.createElement('input'), 125, 41, 50, 24); fld.className = 'm5field m5hmnum'; fld.maxLength = 5; fld.inputMode = 'numeric'; fld.value = '1'; fld.setAttribute('aria-label', TL('How many ships would you like to move?'));
  const sl = at(document.createElement('input'), 100, 70, 100, 20); sl.type = 'range'; sl.min = 0; sl.max = max; sl.step = 1; sl.value = 1; sl.className = 'm5slid pt m5hmsl'; sl.setAttribute('aria-label', TL('How many ships would you like to move?'));
  const lab = (t, x) => at(elx('span', 'm5hmlab', t), x, 94, 30, 14);
  const no = at(elx('button', 'm5btn', TL('Cancel')), 123, 124, 69, 20), ok = at(elx('button', 'm5btn def', TL('OK')), 209, 124, 69, 20); no.type = ok.type = 'button';
  fld.addEventListener('input', () => { const v = parseInt(fld.value, 10); sl.value = isNaN(v) ? 0 : Math.max(0, Math.min(max, v)); });
  sl.addEventListener('input', () => { fld.value = String(sl.value); });
  body.append(at(elx('span', 'm5boxtxt', TL('How many ships would you like to move?')), 14, 13, 266, 17), fld, sl, lab('0', 99), lab(String(max), 174), no, ok);
  const win = elx('div', 'win m5dlg m5boxwin m5hmwin'); win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true');
  const ttl = elx('div', 'wtitle'); ttl.append(elx('span', null, TL('How Many?'))); const wb = elx('div', 'wbody'); wb.append(body); win.append(ttl, wb);
  const back = elx('div', 'scrim m5boxscrim'); back.append(win);
  const done = (n) => { window.removeEventListener('keydown', key, true); back.remove(); if (n > 0) go(n); };
  no.addEventListener('click', () => done(0)); ok.addEventListener('click', () => done(+sl.value | 0));
  const key = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); ok.click(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); no.click(); } };
  window.addEventListener('keydown', key, true);
  document.body.append(back); fld.focus(); fld.select();
}

// ---------- Armageddon (PPob 152; shots 158-160) ----------
// Galaxy > Armageddon… opens the device: its words (10, 10), PICT 9401 (off, shot 158) or 9400 (on: the eyes lit, shot 159) at (24, 89),
// a two-step switch 'advc' at (143, 115) with "On" and "Off" beside it, Cancel and OK. Its loop (the function that runs PPob 0x98): OK
// with the switch moved to on asks STR# 6004 #4 (FUN_10096550(4), shot 160), and Cancel there leaves it off; moved to off, it is off and
// FUN_100966c0(5) says "Whew! It's good to see that that clearer heads have prevailed!". The window closes after either.
function armWindow() {
  const a = A(), g = a.G, p = a.me(); if (!g || g.over) return false;
  let on = !!p.armageddon;
  const body = elx('div', 'm5build m5arm'); body.style.width = U(307); body.style.height = U(260);
  const txt = at(elx('p', 'm5big b', TL('Here is your armageddon device. If all living human players turn their devices on, a cataclysm of unprecedented proportions will lay waste to half the galaxy…')), 10, 10, 288, 69);
  const pic = at(elx('div', 'm5armpic'), 24, 89, 110, 110);
  const sw = at(elx('input', 'm5armsw'), 143, 115, 24, 60); sw.type = 'range'; sw.min = 0; sw.max = 1; sw.step = 1; sw.setAttribute('aria-label', TL('Armageddon'));
  const lon = at(elx('span', 'm5t b', '– ' + TL('On')), 171, 121, 40, 14), loff = at(elx('span', 'm5t b', '– ' + TL('Off')), 171, 156, 40, 14);
  const cancel = at(elx('button', 'm5btn', TL('Cancel')), 132, 220, 69, 20), ok = at(elx('button', 'm5btn def', TL('OK')), 220, 220, 69, 20); cancel.type = ok.type = 'button';
  const paint = () => { sw.value = on ? '1' : '0'; pic.style.backgroundImage = `url("assets/skins/mac5/p${on ? 9400 : 9401}.png")`; };
  sw.addEventListener('input', () => { on = sw.value === '1'; paint(); });
  cancel.addEventListener('click', () => a.closeModal());
  ok.addEventListener('click', () => {
    if (on === !!p.armageddon) return a.closeModal();
    const al = H().DATA.alerts || [];
    if (!on) { H().setArmageddon(g, a.ME, false); a.save(); m5box(H().say(g, al[4] || 'Whew!'), null); return; }
    m5box(H().say(g, al[3] || 'Are you sure you want to destroy half the galaxy?'), () => { H().setArmageddon(g, a.ME, true); a.save(); }, true);
  });
  body.append(txt, pic, sw, lon, loff, cancel, ok); paint();
  a.modal(TL('Armageddon'), body, { cls: 'm5dlg m5armwin' });
  return true;
}
// ---------- Radical Research (PPob 153; shot 055) ----------
// FUN_1005f280: the four programs of the hand (player +0x1118, a mask: listed by number, lowest first, so the remake's hand is sorted here;
// the Palm and iOS, which share its cards, are not read for this), each a bevel button 52 x 52 at (31, 43 + 60.x n) with PICT 9010, its
// name at (126, 62 + 59 n); "Don’t Cancel Any Programs" at (24, 298), picked on opening; a line at (73, 288); OK (344, 333). A click on a
// button picks it (radio group 10) and plays sound 7001; the button picked shows PICT 9011 (shot 055: the first). OK cancels the program
// picked; nothing else is said.
function radWindow() {
  const a = A(), g = a.G, RH = g && H().rules(g).radicalHand; if (!RH || !RH.words) return false;
  const cards = RH.cards(g, a.me()).slice().sort((x, y) => x.id - y.id).slice(0, 4); if (cards.length < 4) return false;
  let pick = -1;
  const body = elx('div', 'm5build m5rad'); body.style.width = U(428); body.style.height = U(369);
  body.append(at(elx('span', 'm5boxtxt', TL('You may cancel one research program:')), 11, 10, 278, 18), at(elx('div', 'm5sepl'), 73, 288, 300, 3));
  const Y = [8, 69, 129, 190], btns = [];
  const keep = elx('label', 'm5chk m5radkeep'); const kr = document.createElement('input'); kr.type = 'radio'; kr.name = 'm5rad'; kr.checked = true;
  keep.append(kr, document.createTextNode(TL('Don’t Cancel Any Programs'))); at(keep, 24, 298, 392, 18);
  const paint = () => { btns.forEach((b, i) => { b.classList.toggle('on', i === pick); b.firstChild.src = 'assets/sprites/m' + (i === pick ? 9011 : 9010) + '.png'; b.setAttribute('aria-pressed', String(i === pick)); }); kr.checked = pick < 0; };
  cards.forEach((c, i) => {
    const b = at(elx('button', 'm5rbev'), 31, 35 + Y[i], 52, 52); b.type = 'button'; const im = document.createElement('img'); im.alt = ''; b.append(im);
    const name = H().say(g, c.text); b.setAttribute('aria-label', name);
    b.addEventListener('click', () => { pick = i; a.Sound.play(7001); paint(); });
    btns.push(b); body.append(b, at(elx('span', 'm5radname', name), 126, 62 + [0, 59, 118, 177][i], 276, 20));
  });
  kr.addEventListener('change', () => { if (kr.checked) { pick = -1; a.Sound.play(7001); paint(); } });
  const ok = at(elx('button', 'm5btn def', TL('OK')), 344, 333, 69, 20); ok.type = 'button'; ok.dataset.timed = 1; // (it is pressed by itself after ten minutes: rs.okAfter)
  ok.addEventListener('click', () => { a.closeModal(); if (pick >= 0) { RH.discard(g, a.me(), cards[pick].id); a.save(); } });
  body.append(keep, ok); paint();
  const w = a.modal(TL('Radical Research'), body, { cls: 'm5dlg m5radwin', label: 'Radical Research' });
  // (its default button and its cancel button are both OK, 900: Return and Escape answer OK as the window stands)
  w.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ok.click(); } });
  return true;
}
// ---------- Congratulations! / Name a Star (PPob 156; no capture: Jake's wins so far brought no new rank) ----------
// FUN_1005e2b0: after You Won, when the win brings a new rank. 546 x 459, titled "Congratulations!": the rank's picture (LQuickTimeImage,
// 400 x 300, the program's NN.jpg) at (75, 12); "Congratulations! You have achieved the rank of:" (8, 328) and the rank (337, 328), Txtr 200;
// "You may name a star for use in future games:" (8, 358) and the field 'NAME' (337, 356, 160 x 23, 11 letters, Txtr 206); pane 3
// (8, 388): "You have earned the ability to %s." (STR# 6003.20) or "You have already earned all abilities."; Never Mind (343, 420) and
// Cool! (459, 420, the default). Cool! with a name keeps it unless a star already has it (alert 10, the OK box, and the window stays);
// blank, or Never Mind, names none.
// A window built from the code alone (no capture yet): a small mark at its title bar's right, its words on hover (Jake, 2 Dec 2026: until
// the screen is reached in a real game on the original). Not the program's: the remake's own note.
function inferred(w, id, note) {
  const t = w && (w.querySelector('.wtitle') || w); if (!t || t.querySelector('.m5inferred')) return;
  const i = elx('span', 'm5inferred', 'i'); i.dataset.inferred = id || ''; // (the master list: docs/missing-screenshots.md)
  i.title = TL(note || 'Built from the original program’s code: no one has captured this screen from a real game yet.');
  i.setAttribute('role', 'note'); i.setAttribute('aria-label', i.title); i.tabIndex = 0; t.append(i);
}
function rankWindow505(i, then, X) {
  const a = A(), R = (H().DATA.ranks || [])[i]; if (!R || !X || !X.NS) return false;
  const NS = X.NS, body = elx('div', 'm5build m5rank'); body.style.width = U(546); body.style.height = U(459);
  const pic = at(document.createElement('img'), 75, 12, 400, 300); pic.alt = ''; if (X.jpg) pic.src = X.jpg;
  const inp = at(document.createElement('input'), 337, 356, 160, 23); inp.className = 'm5field'; inp.maxLength = NS.max || 11; inp.autocomplete = 'off'; inp.setAttribute('aria-label', TL('You may name a star for use in future games:'));
  const ability = R[2] ? TL('You have earned the ability to %s.').replace('%s', TL(R[2])) : TL(NS.allEarned || 'You have already earned all abilities.');
  const never = at(elx('button', 'm5btn', TL(NS.cancel || 'Never Mind')), 343, 420, 95, 20), cool = at(elx('button', 'm5btn def', TL(NS.ok || 'Cool!')), 459, 420, 69, 20); never.type = cool.type = 'button';
  const done = () => { a.closeModal(); if (then) then(); };
  never.addEventListener('click', done);
  cool.addEventListener('click', () => {
    const n = inp.value.trim().slice(0, NS.max || 11);
    if (n && X.taken(n)) { m5box(H().say(a.G, (NS.taken || '').replace('%s', n)), () => inp.focus(), false, null, true); return; } // (its loop goes on: the window stays)
    if (n) X.keep(n);
    done();
  });
  body.append(pic, at(elx('span', 'm5radname', TL('Congratulations! You have achieved the rank of:')), 8, 328, 323, 18), at(elx('span', 'm5radname', TL(R[0])), 337, 328, 191, 18),
    at(elx('span', 'm5radname', TL(NS.text || 'You may name a star for use in future games:')), 8, 358, 320, 18), inp, at(elx('span', 'm5radname', ability), 8, 388, 521, 18), never, cool);
  a.Sound.play(7021);
  const w = a.modal(TL(NS.title || 'Congratulations!'), body, { cls: 'm5dlg m5rankwin', sticky: true }); inferred(w, 'mac505-name-a-star');
  w.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cool.click(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); never.click(); } });
  inp.focus();
  return true;
}
// ---------- New Game's sample map (LHoSampleMapView 'HMAP', 120 x 120 at (57, 171) in PPob 233; jake2 shots 001, 002, 024-032) ----------
// A map view of its own (the class is LHoMapView's) showing the galaxy the window's settings make, made again on each change (the same
// settings twice give two galaxies: jake2 shots 001 and 002): at a cell of 1, a light year a pixel, so each star is FUN_1008f470's
// 1 x 1 oval, white (no player, so no record: every star unexplored), the galaxy centred (FUN_100935c0) and cut at the box (a large
// spiral, shot 028). The remake makes the galaxy with the rules' own makeGalaxy and a seed of its own (the game Create makes is drawn
// afresh, as the program's is).
const NG = { ctx: null, form: null };
function drawSample() {
  const f = NG.form, box = f && f.querySelector('.m5ngmap'); if (!box || !NG.ctx || !NG.ctx.options) return;
  let o; try { o = NG.ctx.options().o; } catch (e) { return; }
  const R = H().RULESETS[o.rules || 'original'] || H().RULESETS.original; if (!R || !R.makeGalaxy) return;
  const Gs = { v: 1, rules: 'original', rs: (Math.random() * 0x7fffffff) >>> 0, year: 2000, turn: 0, opts: {}, stars: [], players: [], fleets: [] };
  let g; try { g = R.makeGalaxy(Gs, o, (o.computers | 0) + 1); } catch (e) { return; }
  let cv = box.querySelector('canvas'); if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 120; cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated;display:block'; box.append(cv); }
  const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 120, 120);
  const P = g.pts.map(q => [q.x10 != null ? q.x10 / 10 : q.x, q.y10 != null ? q.y10 / 10 : q.y]);
  const xs = P.map(q => q[0]), ys = P.map(q => q[1]), cx0 = (Math.min(...xs) + Math.max(...xs)) / 2, cy0 = (Math.min(...ys) + Math.max(...ys)) / 2;
  x.fillStyle = '#ffffff';
  for (const [px, py] of P) x.fillRect(Math.round(60 + px - cx0), Math.round(60 + py - cy0), 1, 1);
}
const prevNewGame = T.newGame;
T.newGame = (f, ctx) => {
  if (prevNewGame) prevNewGame(f, ctx);
  NG.ctx = ctx; NG.form = f;
  const go = () => { if (de.classList.contains('m5win')) drawSample(); };
  f.addEventListener('input', go); f.addEventListener('change', go);
  setTimeout(go, 0); setTimeout(go, 200); // (after the window is dressed and its box made)
};
const prevWindow = T.window;
T.window = (name, ...args) => { if (mapOn() && ['dip', 'surrender', 'chat', 'give', 'prefs'].includes(name)) setTimeout(() => dress(name)); if (mapOn() && name === 'ranks' && rankWindow()) return true; if (mapOn() && name === 'armageddon' && armWindow()) return true; if (mapOn() && name === 'radical' && radWindow()) return true; if (mapOn() && name === 'rank' && rankWindow505(...args)) return true; if (mapOn() && name === 'build' && buildWindow(args[0])) return true; if (mapOn() && name === 'types' && H().rules(A().G).flagScrapDesign && scrapWindow()) return true; if (mapOn() && name === 'fleets' && fleetsWindow()) return true; if (mapOn() && name === 'group' && groupWindow(args[0])) return true; if (mapOn() && name === 'stars' && starsWindow()) return true; return prevWindow ? prevWindow(name, ...args) : false; };
const line = (cls, text) => { const e = document.createElement('div'); e.className = cls; e.textContent = text; return e; };
const span2 = (cls, text) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; return e; };
// the terraform / mine gauge (FUN_100933f0, its rect FUN_100932e0): PICT 10000 (101, 16)-(111, 77) copied as is (assets/skins/mac5/gauge.png:
// the tree above, the pick below) at the star's centre - 51 across and the picture's foot + 8 down (the box's (9, 7)), and the 10 x 4 marker
// (101, 78) (gaugemark.png) at 10 + 37 x the colony's share (per mille, its record's +4) / 1000 down (shot 008: Kamino's half way)
// FUN_100933f0 draws the marker from the record's +4, the Mining share: at the top (the tree) a colony only terraforms (until 14 Dec 2026 the
// remake drew it from the Terraforming share, the gauge upside down).
// The drag (FUN_1008c5f4): a press in the gauge's rect (FUN_100932e0: 10 x 37, its top 10 below the picture's) grown 6 each way and its foot
// 10 lower takes the gauge; while the button is down Mining (+4) is trunc((v - the rect's top) x 1,000 / 47), held to 0-1,000, Terraforming
// (+2) 1,000 less that, and the gauge and the budget are drawn again. Not built: the beep instead when a flag of the game's (FUN_100de420()
// + 4) is set, which has not been read.
const gaugeMine = (st) => { const rs = H().rules(A().G); if (rs.bars) { const bb = rs.bars(st); return bb[1] < 0 ? 0 : bb[0] < 0 ? 1000 : bb[1]; } return 1000 - Math.round(1000 * (st.terra == null ? 0.5 : st.terra)); };
function gaugeOf(st) {
  const g = document.createElement('div'); g.className = 'gauge';
  const m = document.createElement('i'); m.className = 'gmark'; g.append(m);
  const place = () => { m.style.top = U(10 + Math.trunc(gaugeMine(st) * 37 / 1000)); };
  place();
  const hit = document.createElement('b'); hit.className = 'ghit'; hit.setAttribute('role', 'slider'); hit.setAttribute('aria-label', TL('Terraform') + ' / ' + TL('Mine')); g.append(hit);
  // (by the keyboard, the remake's own: a step of the arrows 5% of the split)
  const said = () => hit.setAttribute('aria-valuenow', String(Math.round(gaugeMine(st) / 10)));
  hit.setAttribute('aria-orientation', 'vertical'); hit.setAttribute('aria-valuemin', '0'); hit.setAttribute('aria-valuemax', '100'); said(); if (A() && st.owner === A().ME) hit.tabIndex = 0;
  hit.addEventListener('keydown', (e) => {
    const a = A(), d = { ArrowDown: 50, ArrowRight: 50, ArrowUp: -50, ArrowLeft: -50 }[e.key]; if (!d || !a || st.owner !== a.ME || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation(); if (a.turnLock && a.turnLock('gauge')) return;
    const rs = H().rules(a.G), v = Math.max(0, Math.min(1000, gaugeMine(st) + d)); if (rs.setBars) rs.setBars(st, 1000 - v, v); else st.terra = (1000 - v) / 1000;
    a.save(); a.renderPanel(); const n = document.querySelector('#m5info .ghit'), mk = document.querySelector('#m5info .gmark'); // (the box is not always made afresh)
    if (mk) mk.style.top = U(10 + Math.trunc(gaugeMine(st) * 37 / 1000)); if (n) { n.setAttribute('aria-valuenow', String(Math.round(gaugeMine(st) / 10))); n.focus({ preventScroll: true }); }
  });
  // (the window follows the pointer: drawing the budget again draws the star box afresh, this gauge with it; the gauge's place as pressed)
  hit.addEventListener('pointerdown', (e) => {
    const a = A(); if (!a || st.owner !== a.ME) return;
    e.preventDefault(); e.stopPropagation();
    if (a.turnLock && a.turnLock('gauge')) return; // (FUN_1008c5f4 @1008c614: a beep once the turn is ended)
    const r = g.getBoundingClientRect(), k = r.height / 61;
    const set = (ev) => {
      const rs = H().rules(a.G), y = Math.floor((ev.clientY - r.top) / k), v = Math.max(0, Math.min(1000, Math.trunc((y - 10) * 1000 / 47)));
      if (rs.setBars) rs.setBars(st, 1000 - v, v); else st.terra = (1000 - v) / 1000;
      a.renderPanel(); const mk = document.querySelector('#m5info .gmark'); if (mk) mk.style.top = U(10 + Math.trunc(gaugeMine(st) * 37 / 1000)); said();
    };
    // (the drag's own loop takes the button's release, TrackMouseLocation: the click that follows is not the map's)
    const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    const up = (ev) => { window.removeEventListener('pointermove', set); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); ev.stopPropagation(); a.save();
      window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 0); };
    window.addEventListener('pointermove', set); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); set(e);
  });
  return g;
}
})();
