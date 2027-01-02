// Spaceward Ho! web remake — the 4.0.5 Windows 95 skin's main window (docs/status-w95.md)
//
// SPACEHO.EXE's main window as Jake's captures show it (audit/win-4.0.5 in the private repo, shot 010 and on), at the
// program's 640 x 480 screen: a captioned window ("Jake in Milky Way in 2000", the title the classic page already writes),
// the menu bar File / Edit / Options / Ships / Galaxy / Window / Help, then the information column at the left (x 5-253:
// the star pane, the fleet header and list, the money pane, the players beside the budget bars) and the map at the right
// with Windows scroll bars. Loaded by js/skins/w95/ui.js before the classic page; it adds its hooks to window.HOTHEME.
// The screen is made as big as the browser window allows, as the Mac skins do (js/skins/mac12/ui.js setMacScale): S is
// how many times 640 x 480 fits, in half steps from 1.5; below that (a phone) the page keeps its own layout.
(function () {
'use strict';
const T = window.HOTHEME;
const de = document.documentElement;
de.classList.add('w95fam');
// Every word the skin writes goes through the remake's interface languages (js/ui-text.js, js/ui-lang.js: HOAPI.tl), the program's
// English being the key; a filled template is translated first, then filled. (Jake's rule: interface text through js/ui-text.js.)
const TL = (s) => { const a = window.HOAPI; try { return a && a.tl ? a.tl(s) : s; } catch (e) { return s; } };
// ---------- the screen made big ----------
const W95 = { s: 1 };
function w95Scale() { const u = Math.min(window.innerWidth / 640, window.innerHeight / 480); return u >= 1.5 ? Math.floor(u * 2) / 2 : u >= 1 ? 1 : 0; }
function setW95Scale() {
  const s0 = W95.s; W95.s = w95Scale();
  de.style.setProperty('--w95', String(W95.s || 1));
  de.classList.toggle('w95win', W95.s >= 1); // the program's window layout (a phone keeps the page's own)
  de.classList.toggle('w95scale', W95.s > 1);
  const a = window.HOAPI;
  if (s0 !== W95.s && a && a.G) { a.UI.fitted = false; a.resize(); a.renderPanel(); }
  document.querySelectorAll('.w95tool').forEach(w => { if (W95.s < 1) w.hidden = true; });
}
setW95Scale(); window.addEventListener('resize', setW95Scale);
T.w95 = W95;

// ---------- the menus ----------
// As the captures show them (shots 032, 035, 036, 042, 046, 047, 050, 074, 075, 282): the program rewrites some of menu 2's
// words when it runs (Build/Design Ships..., Organize Ships..., Zoom Out Ctrl+-), and the captures win. Items the remake
// hasn't got are left out; the remake's own commands not placed here go at the end of Help (layoutMenus).
// 4.0.5's own Yes / No questions (AfxMessageBox MB_YESNO: shot 034) before New Game, Open Game and Exit while a game is on
const askFirst = (q, go) => { const a = window.HOAPI; if (!a || !a.G || a.G.over || !W95ON() || !a.confirmBox) return go(); a.confirmBox(TL(q), go, null, [TL('Yes'), TL('No')]); };
const clickEndTurn = () => { const b = document.querySelector('#msg .clock') || document.querySelector('#w95clk .clock'); if (b) b.click(); };
const dim = () => true, noGame = () => !(window.HOAPI && HOAPI.G);
const battleHere = () => { const a = window.HOAPI; return !!(a && a.G && a.UI.sel != null && a.lastBattles(a.UI.sel).length); };
// Hide Information (shot 050, Alt+I): the information column goes and the map takes the window
const infoOff = () => de.classList.contains('w95noinfo');
const setInfo = (on) => { de.classList.toggle('w95noinfo', !on); const a = window.HOAPI; if (a && a.G) { a.resize(); a.draw(); } };
// (each item's words a function: the menus follow a change of language)
const lab = (w) => Object.assign(() => TL(w), { en: w }); // (en: the English words, by which the page's commands know the item: layoutMenus)
// Save Game: a copy of the game kept beside the saved games, which Open Game lists, as the Mac looks' Save (Jake, 26 Dec 2026: it opened the remake's export window, which is
// the Ho! menu's), and the account's copy, if there is one, sent now; then the program's box, "Game has been saved successfully" (T.exported)
const saveGame95 = () => { const a = HOAPI; if (!a.G || a.G.online || !a.saveCopy(true)) return; a.save(true); if (T.exported) T.exported(); };
T.menuLayout = {
  File: [[lab('New Game'), () => askFirst('Are you sure you want to start a new game?', () => HOAPI.newGameDialog()), null, null, null, 'N'], [lab('Open Game...'), () => askFirst('Are you sure you want to open a game?', () => HOAPI.openSavedGames()), null, null, null, 'O'], '-',
    [lab('Save Game'), saveGame95, null, null, () => noGame() || !!HOAPI.G.online, 'S'], '-',
    [lab('End Turn'), clickEndTurn, null, null, () => !(window.HOAPI && HOAPI.G), 'T'], '-',
    [lab('Recent File'), () => {}, null, null, dim], '-',
    [lab('Exit'), () => askFirst('Are you sure you want to leave Spaceward Ho?', () => HOAPI.quitToTitle()), null, null, null, 'Ctrl-Q']], // ("Ctrl-Q" with a hyphen: menu 2's own, shot 032)
  // (4.0.5's Edit menu has nothing the remake does: shown dimmed, as in shot 035)
  Edit: [[lab('Undo'), () => {}, null, null, dim, 'Z'], '-', [lab('Cut'), () => {}, null, null, dim, 'X'], [lab('Copy'), () => {}, null, null, dim, 'C'], [lab('Paste'), () => {}, null, null, dim, 'V']],
  Options: [[lab('Auto Play...'), 'Game/Auto play…', null, null, () => noGame() || !!(HOAPI.G && HOAPI.G.over)], '-', [null, 'View/#4'], '-',
    [lab('Master Point List...'), 'Game/Master Point List…'], [lab('Hall of Fame...'), 'Game/Hall of Fame…'], [lab('Hall of Shame...'), 'Game/Hall of Shame…'], '-',
    [lab('Preferences...'), () => (W95ON() ? prefsDialog() : HOAPI.openPrefs()), null, null, noGame]],
  Ships: [[lab('Build/Design Ships...'), 'Ships/Build ships at selected colony…'], '-',
    [lab('List All Fleets'), 'Ships/List all fleets…'], [lab('Organize Ships...'), () => { const a = HOAPI; if (a && a.G && a.UI.sel != null) (W95ON() ? organizeDialog(a.UI.sel) : a.openOrganize(a.UI.sel)); }, null, null, () => noGame() || HOAPI.UI.sel == null], [() => { const f = HOAPI.curFleet && HOAPI.curFleet(); return TL(f && f.scrap301 ? "Don't Scrap Current Fleet" : 'Scrap current fleet'); }, 'Ships/#3'], '-', // (shots 042 / 046)
    // (the last item names the selected star's battle, or reads "No Battles here..." dimmed: shot 042)
    [null, 'Ships/#1']],
  // ("Compare Players....": four dots in the English menu, Jake's captures of 26 Nov, 9.31.58 and 9.40.59)
  Galaxy: [[() => (TL('Compare Players...') === 'Compare Players...' ? 'Compare Players....' : TL('Compare Players...')), 'Galaxy/Compare players…'], [lab('Graph History...'), 'Game/Players and history'], [lab('Statistics...'), () => statsDialog(), null, null, () => noGame() || !(A().me() && A().me().st405)], // (shot 047; dialog 355 from the 405 rules' counters, p.st405: a game begun before them dimmed)
     [lab('List All Explored Stars...'), 'Galaxy/List explored stars…'], '-',
    [lab('Dip Into Savings'), () => { if (!dipDialog()) A().openDip(); }, null, null, () => noGame() || !!(HOAPI.G && HOAPI.G.over), 'D'], [() => (abandonMarked() ? TL("Don't Abandon Planet") : TL('Abandon Planet')), () => abandonPlanet(), null, null, () => !abandonable(), 'A'], '-', // (Dip Into Savings' Ctrl+D: Jake's capture of 26 Nov, 9.31.58)
    [lab('Alliances...'), () => (W95ON() ? allianceDialog() : HOAPI.openPlayers()), null, null, noGame], [lab('Give Money/Metal...'), 'Galaxy/Give money or metal…'], [lab('Surrender To...'), 'Galaxy/#9'], [lab('Send Message...'), 'Galaxy/Send a message…'], '-',
    [lab('Armageddon'), 'Galaxy/#10']],
  // (shot 050: no ticks; Chat Window is dimmed out of a network game; Zoom In dimmed at the closest zoom)
  Window: [[lab('Tech Spending Window'), () => setWin('tech', !winOpen('tech')), null, null, noGame, '1'],
    [lab('Report Window'), () => setWin('report', !winOpen('report')), null, null, noGame, '2'],
    [lab('Chat Window'), () => setWin('chat', !winOpen('chat')), null, null, () => !chatOn95(), '3'], '-',
    [null, 'View/#0'], [null, 'View/#1'], // (by place: T.menus has renamed them; the remake's Fit Galaxy is no 4.0.5 item: in the Ho! menu)
    [() => (infoOff() ? 'Show Information' : 'Hide Information'), () => setInfo(infoOff()), null, null, noGame, 'Alt+I'], '-',
    [lab('Clean Up Windows'), () => cleanUp(), null, null, noGame]],
  Help: [[lab('About Spaceho...'), () => aboutDialog(), null, null, () => !W95ON()], [lab('Help Topics'), () => (W95ON() ? helpTopics() : HOAPI.openHelp && HOAPI.openHelp())]], // (shot 282: those two only)
};
// Abandon Planet (Galaxy menu, Ctrl+A; shots 047, 074, 075: "Don't Abandon Planet" while the selected colony is marked; FUN_00469b1d): a
// toggle on the selected colony of yours (rules-405 evacuate405), given up at End Turn. Turning it on asks first: a joke for a star
// named "Hope" or "Ship" (strings 661-662, rs.evacuateJoke), else "Do you really want to abandon a profitable planet?" when its income
// is 0 or more, "... a planet that will be profitable very soon?" between -$7,500 and 0, nothing below; ABANDON plays (the remake's
// 7002), turning it off WHOA (4000).
const abandonStar = () => { const a = HOAPI; if (!a || !a.G || a.G.over || a.UI.sel == null) return null; const s = a.G.stars[a.UI.sel]; return s && s.owner === a.ME && s.pop > 0 ? s : null; };
const abandonable = () => !!abandonStar();
const abandonMarked = () => { const s = abandonStar(); return !!(s && s.abandon301); };
function abandonPlanet() {
  const a = HOAPI, s = abandonStar(); if (!s) return;
  const on = !s.abandon301, g = a.G, rs = H().rules(g);
  const go = () => { H().evacuate(g, a.ME, s.id); a.Sound.play(on ? 7002 : 4000); a.renderPanel(); a.draw(); a.save(); };
  if (!on) return go();
  const joke = rs.evacuateJoke && rs.evacuateJoke(g, s), inc = s.oInc != null ? s.oInc : H().planetIncome(g, a.me(), s);
  const ask = joke || (inc >= 0 ? 'Do you really want to abandon a profitable planet?' : inc > -7500 ? 'Do you really want to abandon a planet that will be profitable very soon?' : null);
  if (ask) { if (!abandonAsk(joke ? H().say(g, ask) : TL(ask), go)) a.confirmBox(joke ? H().say(g, ask) : TL(ask), go); } else go();
}
// The question in dialog 360 (Jake's capture of 26 Nov, 9.43.40: "Do you really want to abandon a profitable planet?"): the program's picture box,
// the mascot (control 1138, bitmap 3520) at the left, the words (1106) at the right, Cancel and OK; OK abandons.
function abandonAsk(text, go) {
  if (!W95ON()) return false;
  const a = A(), dl = W95DLG(360); if (!dl) return false;
  if (dl.by[1106]) { dl.by[1106].textContent = text; dl.by[1106].classList.add('ml'); }
  const im = a.IMG['w95:b3520']; if (im && im.src && dl.by[1138]) dl.by[1138].style.background = `url("${edgeURL(im)}") left top / 80px 74px no-repeat`;
  dl.by[1].addEventListener('click', () => { a.closeModal(); go(); }); dl.by[2].addEventListener('click', () => a.closeModal());
  showDlg(dl, TL('Abandon Planet'));
  return true;
}
// the key equivalents the captures show, by the remake's item (its English label)
const KEYS = { 'New game…': 'N', 'Saved games…': 'O', 'Quit to title': 'Q', 'Build ships at selected colony…': 'B', 'List all fleets…': 'L',
  'Compare players…': 'Y', 'Players and history': 'H', 'Dip into savings…': 'D', 'Send a message…': 'M' };
T.menus = (menus) => {
  for (const m in menus) for (const it of menus[m]) if (typeof it[0] === 'string' && KEYS[it[0]]) it[5] = KEYS[it[0]];
  // Ships' last item (shot 042): "Review Battle", or "No Battles here..." dimmed when the selected star has had none; Window's zooms
  // dimmed at their ends, Ctrl+I and Ctrl+J (menu 2)
  for (const it of menus.Ships || []) if (it[0] === 'Review battle…') { it[0] = () => TL(battleHere() ? 'Review Battle' : 'No Battles here...'); it[1] = () => { const a = HOAPI, bs = a.lastBattles(a.UI.sel); if (bs.length) a.openBattle(bs[bs.length - 1].id); }; it[4] = () => !battleHere(); it[5] = null; } // (the selected star's own battle: FUN_00425a2f with the star's number; until 26 Dec 2026 the remake's list of battles)
  // (shot 042: no key shown)
  for (const it of menus.View || []) {
    if (it[0] === 'Zoom in') { it[0] = lab('Zoom In'); it[4] = () => noGame() || zoomIdx(HOAPI.UI.view.s) >= zooms().length - 1; it[5] = 'I'; }
    if (it[0] === 'Zoom out') { it[0] = lab('Zoom Out'); it[4] = () => noGame() || zoomIdx(HOAPI.UI.view.s) <= 0; it[5] = 'J'; }
  }
  // Options' "Sound", ticked while on (shot 036), in place of the remake's "Turn sound off / on"
  for (const it of menus.View || []) if (typeof it[0] === 'function') { let t = ''; try { t = it[0](); } catch (e) {} if (/sound/i.test(t)) { it[0] = lab('Sound'); it[3] = () => !!(window.HOAPI && HOAPI.Sound.on); } }
};
T.keyName = (k) => (/^(Alt|Ctrl)/.test(k) ? k : 'Ctrl+' + k);
// The items' access letters (menu 2's "&", docs/405-windows.md), underlined as Windows 95 draws them, dimmed items too (shot 050's Chat Window,
// Zoom In). The items the program renames at run time carry none (shot 042: Build/Design Ships..., Organize Ships..., Scrap current fleet;
// shot 046: Don't Scrap Current Fleet; No Battles here...), nor does the Galaxy menu, whose resource has none (shot 047). Checked on shots
// 032, 036, 042, 046, 047, 050, 282. Only the English words are marked: no 4.0.5 was published in the remake's other languages.
// Alt+letter opens the menu of that underlined first letter; a letter in an open menu chooses its item, as Windows does.
const MENU_ACC = { 'New Game': 0, 'Open Game...': 0, 'Save Game': 0, 'End Turn': 0, 'Exit': 1, 'Undo': 0, 'Cut': 2, 'Copy': 0, 'Paste': 0,
  'Auto Play...': 0, 'Sound': 0, 'Master Point List...': 0, 'Hall of Fame...': 0, 'Hall of Shame...': 2, 'Preferences...': 0, 'List All Fleets': 0,
  'Tech Spending Window': 0, 'Report Window': 0, 'Chat Window': 0, 'Zoom In': 5, 'Zoom Out': 5, 'Hide Information': 0, 'Clean Up Windows': 1,
  'About Spaceho...': 0, 'Help Topics': 0 };
function accMenus() {
  const mark = (dd) => {
    if (!de.classList.contains('w95win')) return;
    dd.querySelectorAll('button[role=menuitem]').forEach(b => {
      if (b.dataset.acc) return; const n = b.firstChild; if (!n || n.nodeType !== 3) return;
      const t = n.nodeValue, i = MENU_ACC[t]; if (i == null || i >= t.length) return;
      b.dataset.acc = t[i].toLowerCase(); const u = document.createElement('u'); u.className = 'macc'; u.textContent = t[i];
      const w = document.createElement('span'); w.setAttribute('translate', 'no'); w.append(t.slice(0, i), u, t.slice(i + 1)); n.replaceWith(w);
    });
  };
  new MutationObserver(() => document.querySelectorAll('#menubar .dropdown.open').forEach(mark)).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', (e) => {
    if (!de.classList.contains('w95win') || e.ctrlKey || e.metaKey || e.shiftKey || e.key.length !== 1 || !/[a-z]/i.test(e.key)) return;
    const k = e.key.toLowerCase(), open = document.querySelector('#menubar .dropdown.open');
    if (open && !e.altKey) { const b = [...open.querySelectorAll('button[role=menuitem]:not(:disabled)')].find(x => x.dataset.acc === k); if (b) { e.preventDefault(); b.click(); } return; }
    if (!e.altKey || document.querySelector('.scrim')) return;
    const m = [...document.querySelectorAll('#menubar .mbtn')].find(x => x.offsetParent && !x.classList.contains('logo') && x.textContent.trim().charAt(0).toLowerCase() === k);
    if (m) { e.preventDefault(); if (open && open.previousElementSibling !== m) open.previousElementSibling.click(); m.click(); }
  });
}
accMenus();
// (the remake's own commands: no longer at the end of Help; the Ho! menu is opened from the window's icon at the caption's left, where
// Windows 95 keeps a window's own menu: Jake 18 Nov. style.css puts the Ho! button over the icon)
T.hoIntoLast = () => false;
T.ownOrganize = true; // (Ships > Organize Ships..., the skin's own window: the classic page's item not repeated)
T.covers = ['Galaxy/Players and alliances…']; // (Galaxy's Alliances... is the page's players window with the Windows look off: not again in the Ho! menu)
T.leftoverMenu = 'Options'; // (the page's game commands 4.0.5's menus lack, with modern conveniences or another version's own auto play: Options, not the Ho! menu)
T.leftoversIntoHo = () => true; // (the remake's commands with no place in 4.0.5's menus: in the Ho! menu too, Help keeps shot 282's two items)
// (the menu's name as one text, so that the page's languages can swap it; its first letter underlined by the CSS, as Windows marks its key)
T.menuName = (name) => TL(name);

// ---------- the panes (unit 2: the star pane, the fleet header and the fleet list) ----------
// Words from SPACEHO.EXE's string table (the numbers below); places measured on Jake's captures (shots 010, 052, 285, 287, 294).
const A = () => window.HOAPI, H = () => window.HO;
const W95ON = () => de.classList.contains('w95win') && !!(A() && A().G);
const cfmt = (f, ...v) => { let i = 0; return f.replace(/%(\d*)\.?(\d*)([sd])/g, (m, w, d, t) => { const x = v[i++]; return t === 'd' && d ? String(Math.abs(x)).padStart(+d, '0') : String(x); }); };
// a temperature from t10, tenths of a degree Fahrenheit as your home feels it: the program's "%d.%1.1d°F", unless the game's ruleset was
// released in °C (the Amiga's in every language, the German DOS, 1.2F...: js/engine.js panelFormat), whose own text it then is (22 Dec 2026)
const tempW95 = (t10) => { const g = A() && A().G, t = g && H().panelTemp ? H().panelTemp(g, t10 / 10) : null;
  return t && /C$/.test(t) ? t : cfmt('%d.%1.1d°F', Math.trunc(t10 / 10), Math.abs(t10 % 10)); };
const span = (cls, text, style) => { const e = document.createElement('span'); if (cls) e.className = cls; e.textContent = text; if (style) e.style.cssText = style; return e; };
// The star pane (FUN_0048eb07, MAPWINPR.CPP), 249 x 85 at (5, 43): the star's name in bold centred at x 42; rows 13 pixels apart from 15,
// the labels (711-715) right-aligned at 44 and the values from 46; "Owner" (1336, no colon) and the owner or "No One" (1360) for a star not
// yours; "You have no information about this planet." (719) at (3, 15) for one never explored. At the right the picture: black from x 118
// (130 when your colony's terraform / mine gauge stands at 118), the turning planet in it (FUN_00492ccb).
function starPane() {
  const a = A(), g = a.G, p = a.me(), sid = a.UI.sel, s = sid != null ? g.stars[sid] : null;
  const box = document.createElement('section'); box.className = 'w95pane w95star';
  if (!s) return box;
  const k = H().know(g, p, sid), yours = s.owner === a.ME;
  box.append(span('nm', s.name));
  const row = (i, label, value) => { box.append(span('lb', label, `top:${15 + 13 * i}px`)); box.append(span('vl', value, `top:${15 + 13 * i}px`)); };
  let gauge = null;
  if (!yours && !(k && k.explored)) box.append(span('noinfo', TL('You have no information about this planet.')));
  else {
    const src = yours ? s : k;
    const t10 = Math.round(10 * (72 + (src.t - p.homeT))), gr = Math.trunc(100 * src.g / Math.max(0.01, p.homeG));
    if (yours) { row(0, TL('Income:'), '$' + H().niceNum(Math.round(H().planetIncome(g, p, s)))); row(1, TL('Pop:'), H().niceNum(H().popNum(g, s.pop))); }
    else { row(0, TL('Owner'), k.owner >= 0 ? g.players[k.owner].name : TL('No One')); row(1, TL('Pop:'), k.owner >= 0 ? TL('Unknown') : TL('Uninhabited')); }
    row(2, TL('Temp:'), tempW95(t10));
    row(3, TL('Gravity:'), cfmt('%d.%2.2dG', Math.trunc(gr / 100), gr % 100));
    row(4, TL('Metal:'), H().niceNum(Math.round(src.metal)));
    if (yours) gauge = gaugeOf(s, p);
  }
  // the picture (none for a star you know nothing of: shot 315's pane is grey across)
  if (!(yours || (k && k.explored))) return box;
  const L = gauge ? 130 : 118, pic = document.createElement('canvas'); pic.className = 'pic';
  const K = Math.max(2, Math.ceil((W95.s || 1) * (window.devicePixelRatio || 1)));
  pic.width = (249 - L) * K; pic.height = 85 * K; pic.style.left = L + 'px'; pic.style.width = (249 - L) + 'px';
  pic.dataset.star = String(s.id); pic.dataset.k = String(K); pic.dataset.left = String(L);
  box.append(pic);
  if (gauge) box.append(gauge);
  // (a click on the pane, but on the gauge, opens Planet Info: FUN_0048b262)
  box.addEventListener('click', (e) => { if (e.target.closest('.gauge')) return; planetInfoDialog(s.id); });
  { PLANET.star = s.id; drawPlanet(pic, false); if (!PLANET.timer) PLANET.timer = setInterval(planetTick, PLANET_MS); }
  return box;
}
// your colony's terraform / mine gauge (FUN_0048f855): bitmap 1410's left 10 x 67 at (118, 0), the grey below it, and the 8 x 6 thumb at
// 1 + 58 x the terraforming share (of 1000). Shown while terraforming or mining is unfinished; drag it to set the share.
function gaugeOf(s, p) {
  // (shown only while there is a split to make: shot 010's new home, only mining left, has none. Finished is a bar at -1 where the ruleset keeps
  // the bars (FUN_0048b262 reads +0x18f0 and +0x18f2), else the remake's own test)
  const rs = H().rules(A().G), b0 = rs.bars ? rs.bars(s) : null;
  const tf = b0 ? b0[0] < 0 : Math.abs(H().seenT(p, s) - 72) <= 0.5, mf = b0 ? b0[1] < 0 : !(s.metal > 0); if (tf || mf) return null;
  const share = () => { if (rs.bars) { const b = rs.bars(s); return b[0] < 0 ? 0 : b[1] < 0 ? 1000 : b[0]; } return tf ? 0 : mf ? 1000 : Math.round(1000 * (s.terra == null ? 0.5 : s.terra)); };
  const g = document.createElement('div'); g.className = 'gauge'; g.setAttribute('role', 'slider'); g.setAttribute('aria-label', TL('Terraform') + ' / ' + TL('Mine')); g.dataset.key = 'split'; g.setAttribute('aria-orientation', 'vertical'); g.setAttribute('aria-valuemin', '0'); g.setAttribute('aria-valuemax', '100'); g.tabIndex = 0;
  const im = A().IMG['w95:b1410']; if (im) { const c = document.createElement('canvas'); c.width = 10; c.height = 67; c.getContext('2d').drawImage(im, 6, 0, 10, 67, 0, 0, 10, 67); g.append(c); } // (picture 1410 from its column 6: FUN_0048ada8)
  // the thumb: picture 1411's 8 x 6 at (width - 9, height - 7) (FUN_0048ada8, this+0x2cc), at 1 + share * 58 / 1000 (FUN_0048f855)
  const th = document.createElement('canvas'); th.width = 8; th.height = 6; th.className = 'gth'; const t1 = A().IMG['w95:b1411'];
  if (t1 && t1.width) th.getContext('2d').drawImage(t1, t1.width - 9, t1.height - 7, 8, 6, 0, 0, 8, 6); g.append(th);
  const put = () => { const v = share(); th.style.top = (1 + Math.trunc(v * 58 / 1000)) + 'px'; const n = Math.round(v / 10); g.setAttribute('aria-valuenow', String(n)); g.setAttribute('aria-valuetext', `${TL('Terraform')} ${n}%, ${TL('Mine')} ${100 - n}%`); };
  put();
  if (!tf && !mf) {
    // FUN_0048b044, while the button is down: terraforming trunc(clamp(y - the gauge's top, 0, 58) x 1000 / 58), mining the rest (until 14 Dec
    // 2026 the remake took 4 off y and rounded). A press below the gauge's 58 rows opens Planet Info, as one elsewhere on the pane (FUN_0048b262).
    const yOf = (e) => { const r = g.getBoundingClientRect(); return Math.trunc((e.clientY - r.top) / (r.height / 85)); };
    const set = (e) => { const v = Math.trunc(Math.max(0, Math.min(58, yOf(e))) * 1000 / 58);
      if (rs.setBars) rs.setBars(s, v, 1000 - v); else s.terra = v / 1000; put(); };
    // (by the keyboard, the remake's own, 26 Dec 2026: 5% a press, right and down as the thumb goes, more terraforming)
    g.addEventListener('keydown', (e) => { const d = { ArrowRight: 50, ArrowDown: 50, ArrowLeft: -50, ArrowUp: -50 }[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); if (A().turnLock && A().turnLock('gauge')) return;
      const v = Math.max(0, Math.min(1000, share() + d)); if (rs.setBars) rs.setBars(s, v, 1000 - v); else s.terra = v / 1000; put(); A().save(); A().renderPanel(); });
    g.addEventListener('pointerdown', (e) => { if (yOf(e) > 58) { planetInfoDialog(s.id); return; } e.preventDefault(); if (A().turnLock && A().turnLock('gauge')) return; set(e); const mv = (ev) => set(ev), up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); A().save(); A().renderPanel(); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  }
  return g;
}
// The turning planet (FUN_00492ccb): a 56 x 56 oval at (156, 10) of the pane. The texture (6100 + star % 6 when the bigger of its gravity
// and your home's is under 1.5 times the smaller, 6110 + % 3 to 2.00, 6120 + % 4 to 2.56, else 6130) wraps round every 167 pixels, a pixel a
// step; for a planet colder than your home the ice caps (6150 at the top, 6151 at the bottom) come in 6 + (difference in tenths / 107, at
// most 22) pixels; the night side, a darkened copy, sweeps across over 224 steps (0x38, 0x70, 0xa8: the 3.0.1 program's phases); every 10th
// step the 14 stars behind it move a pixel left. The step's rate: the program steps the planet, the selection ring and the sky together
// (FUN_00468e55 -> FUN_0040aa02 -> FUN_0048bd31 / FUN_00492ccb) from the application's idle loop (FUN_0047d666), when time() has moved on
// by more than 0.1 second (so each new second) and on every 200th idle pass within one: a rate set by the machine's speed, not a timer.
// PLANET_MS keeps 3.0.1's six a second for all three.
const PLANET = { c: 0, n: 0, star: null, timer: null, stars: Array.from({ length: 14 }, () => ({ h: Math.floor(Math.random() * 116), v: 1 + Math.floor(Math.random() * 81) })) };
const PLANET_MS = 1000 / 6;
function texFor(s, p) {
  const r = Math.trunc(100 * Math.max(s.g, p.homeG) / Math.max(0.01, Math.min(s.g, p.homeG)));
  return r < 150 ? 6100 + s.id % 6 : r < 201 ? 6110 + s.id % 3 : r < 257 ? 6120 + s.id % 4 : 6130;
}
// the ice caps' white is see-through: the program loads each cap twice, a mask (all but white black) ANDed in and a copy with white made
// black ORed over it (FUN_00492c58's loader, FUN_00492ccb's 0x8800c6 / 0xee0086 blits)
const WCLR = new Map();
const whiteURL = (im) => { const c = whiteClear(im); try { return c && c.toDataURL ? c.toDataURL() : im && im.src; } catch (e) { return im && im.src; } };
function whiteClear(im) {
  if (!im || !im.width) return null; if (WCLR.has(im)) return WCLR.get(im);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i] >= 245 && p[i + 1] >= 245 && p[i + 2] >= 245) p[i + 3] = 0; /* (near white too: a colour-managed browser, Firefox on a Mac, hands the bitmap's white back as 254: Jake saw it left white, 23 Nov) */ x.putImageData(d, 0, 0); } catch (e) { return im; }
  WCLR.set(im, c); return c;
}
function drawPlanet(cv, step) {
  const a = A(), g = a.G, p = a.me(), s = g && g.stars[+cv.dataset.star]; if (!s) return;
  const K = +cv.dataset.k, L = +cv.dataset.left, x = cv.getContext('2d'); x.setTransform(K, 0, 0, K, 0, 0); x.imageSmoothingEnabled = false;
  if (step) { PLANET.c = (PLANET.c + 1) % 167; PLANET.n = (PLANET.n + 1) % 224; }
  x.fillStyle = '#000'; x.fillRect(0, 0, 249 - L, 85);
  const SX = 131 - L; // the stars' field starts 118 from the pane's right
  if (step && PLANET.c % 10 === 0) PLANET.stars.forEach(st => { st.h -= 1; if (st.h < 0) { st.h = 115; st.v = 1 + Math.floor(Math.random() * 81); } });
  x.fillStyle = '#fff'; PLANET.stars.forEach(st => x.fillRect(SX + 1 + st.h, st.v, 1, 1));
  const tex = a.IMG['w95:b' + texFor(s, p)]; if (!tex || !tex.width) return;
  const D = 56, off = PLANET.c;
  const strip = document.createElement('canvas'); strip.width = 167; strip.height = D; const sx = strip.getContext('2d'); sx.imageSmoothingEnabled = false;
  sx.drawImage(tex, 0, 0, 167, D, 0, 0, 167, D);
  const d10 = Math.round(10 * (p.homeT - (s.owner === a.ME ? s.t : (H().know(g, p, s.id) || s).t)));
  if (d10 > 0) { const n = Math.min(22, Math.trunc(d10 / 107)) + 6, c1 = whiteClear(a.IMG['w95:b6150']), c2 = whiteClear(a.IMG['w95:b6151']);
    if (c1 && c1.width) sx.drawImage(c1, 0, 0, 167, D, 0, n - 28, 167, D); if (c2 && c2.width) sx.drawImage(c2, 0, 0, 167, D, 0, 28 - n, 167, D); }
  const o = document.createElement('canvas'); o.width = o.height = D; const ox = o.getContext('2d'); ox.imageSmoothingEnabled = false;
  ox.drawImage(strip, off, 0, 167 - off, D, 0, 0, 167 - off, D); if (off) ox.drawImage(strip, 0, 0, off, D, 167 - off, 0, off, D);
  const c = PLANET.n, m = document.createElement('canvas'); m.width = m.height = D; const mx = m.getContext('2d');
  const half = c < 112 ? [0, D / 2] : [D / 2, D], w = c < 56 ? 56 - c : c < 112 ? c - 56 : c < 168 ? 168 - c : c - 168, el = Math.trunc((D - w) / 2);
  mx.fillStyle = '#000'; mx.fillRect(half[0], 0, half[1] - half[0], D);
  mx.globalCompositeOperation = (c < 56 || c >= 168) ? 'destination-out' : 'source-over';
  if (w > 0) { mx.beginPath(); mx.ellipse(el + w / 2, D / 2, w / 2, D / 2, 0, 0, Math.PI * 2); mx.fill(); }
  mx.globalCompositeOperation = 'source-in'; mx.fillStyle = 'rgba(0,0,0,0.5)'; mx.fillRect(0, 0, D, D); // (the dark copy: every channel halved, FUN_004926df)
  ox.drawImage(m, 0, 0);
  const ph = 156 - L, pv = 10;
  x.save(); x.beginPath(); x.ellipse(ph + D / 2, pv + D / 2, D / 2, D / 2, 0, 0, Math.PI * 2); x.clip(); x.drawImage(o, ph, pv); x.restore();
}
function planetTick() {
  const cv = document.querySelector('#panel .w95star canvas.pic');
  if (!cv || !W95ON()) { clearInterval(PLANET.timer); PLANET.timer = null; return; }
  drawPlanet(cv, true);
}
// The fleet header (FUN_0048fe0f), 249 x 23 at (5, 131): row 1 at (3, 1) "Stationed at:" (1339) or "Departing To:" (1340) and at 70 the star,
// or "%s (Dist %d; Time %d)" (1341); on a route "Going to %s (D %d; T %d) via %s" (1342) at 3; "Fleet to be scrapped for metal." (1338) when
// marked. Row 2 at (3, 11) "Fuel: %d/%d" (1343), at 70 "Speed: %d" (1344), at 125 "Full" / "Empty" (1345, 1346) for a colony fleet, else
// "Scrap: %s" (1347: three quarters of its metal). "There are no fleets at this planet." (1337) when there are none.
function fleetLines(g, f) {
  const star = (i) => g.stars[i].name, sp = H().fleetSpeed(g, f), L = [];
  if (f.scrap301) L.push([TL('Fleet to be scrapped for metal.')]);
  else if (f.dest == null) L.push([TL('Stationed at:'), star(f.star)]);
  else {
    const hops = [f.star, f.dest].concat(f.path || []); let dist = 0, time = 0;
    for (let i = 0; i + 1 < hops.length; i++) { const d = H().starDist(g, hops[i], hops[i + 1]); dist += d; time += Math.ceil(d / sp - 1e-9); }
    const end = hops[hops.length - 1];
    if (end === f.dest) L.push([TL('Departing To:'), cfmt(TL('%s (Dist %d; Time %d)'), star(end), Math.round(dist), time)]);
    else L.push([cfmt(TL('Going to %s (D %d; T %d) via %s'), star(end), Math.round(dist), time, star(f.dest))]);
  }
  const ds = H().fleetDesigns(g, f); let third;
  if (ds.some(d => d.type === 'colony')) third = (f.colonists || 0) > 0 ? TL('Full') : TL('Empty');
  else { let m = 0; for (const k in f.ships) { const d = H().getDesign(g, f.owner, +k); if (d) m += f.ships[k] * H().designCost(g, d).metal; } third = cfmt(TL('Scrap: %s'), H().niceNum(Math.trunc(m * 3 / 4))); }
  L.push([cfmt(TL('Fuel: %d/%d'), Math.round(f.fuel || 0), H().fleetMaxRange(g, f)), cfmt(TL('Speed: %d'), sp), third]);
  return L;
}
// The fleet list (an owner-drawn list box), 249 x 66 at (5, 155): white, rows 13 high, the selected fleet in black with white words;
// your fleets at the star, then the others' ("%s's %s", 1365) where you own the star or have a fleet there. Its scroll bar is the list
// box's own (the browser's, in this look).
// A fleet's row as 4.0.5 words it ("one Rudolph (1/1) Scout", "32 Storm (8/8) Fighters": shots 010, 294; "one" is 1364): the design's name and
// weapons / shields. The 405 ruleset has no rs.fleetDesc (docs/status-w95.md, "Needs a shared file"), so the skin words its own rows; a
// ruleset that has one keeps its own words.
function fleetRow(g, f) {
  const ds = H().fleetDesigns(g, f), n = H().fleetCount(f);
  if (H().rules(g).fleetDesc || ds.length !== 1) return H().fleetText(g, f);
  const d = ds[0], T = H().TYPES[d.type]; if (!T) return H().fleetText(g, f);
  return n === 1 ? `one ${d.name} (${d.W}/${d.S}) ${T.name}` : `${n} ${d.name} (${d.W}/${d.S}) ${T.name}s`;
}
// The main window's keys (FUN_0040c1b7, FUN_0040d40e; FUN_00413aaf goes through the list box): Tab and the down arrow the next of your fleets at the planet, Shift+Tab and the
// up arrow the one before, round and round, with a click; Return and Space the next report (FUN_004709ca); the full stop (WM_CHAR 0x2e, not the Delete key) marks
// the fleet for scrap, or takes the mark off, as Ships > Scrap Current Fleet (FUN_00419a52). No letters: none of the program's eight WM_CHAR handlers picks a planet. (With fewer than two fleets Tab is the page's.) Read 25 Dec 2026
document.addEventListener('keydown', (e) => {
  const t = e.target; if (!W95ON() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !['Tab', 'ArrowDown', 'ArrowUp', 'Enter', ' ', '.'].includes(e.key)) return;
  const a = A(), g = a.G; if (a.UI.modal || document.querySelector('.scrim, .dropdown.open, #handover:not([hidden]), #titlescreen:not([hidden])')) return;
  const onCard = !!(t && t.closest && t.closest('#msg .card')); if (t && t !== document.body && !onCard) return; // (a field or a button that has the keyboard keeps it)
  const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.key === 'Enter' || e.key === ' ') { if (onCard) return; const c = document.querySelector('#msg .card:not(.waiting):not(.end)'); if (c) { take(); c.click(); } return; }
  if (e.key === '.') { const f = a.curFleet(); if (f && f.star != null && f.to == null && !g.over) { take(); a.toggleScrapFleet(f); } return; }
  const fs = a.UI.sel != null ? a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === a.UI.sel && f.to == null)) : [];
  if (fs.length < 2) { e.stopImmediatePropagation(); return; }
  const back = e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey), i = Math.max(0, fs.findIndex(f => f.id === a.UI.selFleet));
  take(); a.UI.selFleet = fs[(i + (back ? fs.length - 1 : 1)) % fs.length].id; a.Sound.play(7001); a.renderPanel(); a.draw();
  const L = document.querySelector('.w95flist'), r = L && L.querySelector('.row.sel'); if (r) { const R = r.getBoundingClientRect(), B = L.getBoundingClientRect(); if (R.top < B.top || R.bottom > B.bottom) r.scrollIntoView({ block: 'nearest' }); }
}, true);
function fleetPanes() {
  const a = A(), g = a.G, sid = a.UI.sel, s = sid != null ? g.stars[sid] : null;
  const here = s ? a.fleetOrder(g.fleets.filter(f => f.star === s.id && f.to == null && f.owner === a.ME)) : [];
  const others = s && (s.owner === a.ME || here.length) ? g.fleets.filter(f => f.star === s.id && f.to == null && f.owner !== a.ME && !f.newThisTurn) : [];
  const sel = here.find(f => f.id === a.UI.selFleet) || null;
  const head = document.createElement('section'); head.className = 'w95pane w95fhead';
  if (sel) { const L = fleetLines(g, sel);
    head.append(span('', L[0][0], 'left:3px;top:1px')); if (L[0][1]) head.append(span('', L[0][1], 'left:70px;top:1px'));
    head.append(span('', L[1][0], 'left:3px;top:11px')); head.append(span('', L[1][1], 'left:70px;top:11px')); head.append(span('', L[1][2], 'left:125px;top:11px')); }
  else if (s && !here.length && !others.length) head.append(span('', TL('There are no fleets at this planet.'), 'left:3px;top:1px'));
  const list = document.createElement('section'); list.className = 'w95pane w95flist'; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', 'Fleets');
  const rs = H().rules(g);
  here.forEach(f => { const r = span('row' + (sel && f.id === sel.id ? ' sel' : '') + (f.dest != null ? ' go' : '') + (f.newThisTurn ? ' new' : '') + (f.scrap301 ? ' scrap' : ''), fleetRow(g, f));
    r.setAttribute('role', 'option'); r.addEventListener('click', () => { if (a.UI.selFleet !== f.id) { a.UI.selFleet = f.id; a.renderPanel(); a.draw(); } }); list.append(r); });
  others.forEach(f => { const own = g.players[f.owner]; list.append(span('row other', rs.otherFleetRow ? (rs.otherFleetRow(null, f) || '') : cfmt(TL("%s's %s"), own ? own.name : '?', fleetRow(g, f)))); });
  return [head, list];
}

// ---------- the panes (unit 3: the money pane, the players, the budget bars) ----------
// FUN_0042e6fc: a figure rounded to millions ("%dM") from 500,000, else to thousands ("%dK") from 500, else whole
const kfmt = (v) => { const a = Math.abs(v), sg = v < 0 ? -1 : 1, M = Math.trunc((a + 500000) / 1000000), K = Math.trunc((a + 500) / 1000); return M ? (sg * M) + 'M' : K ? (sg * K) + 'K' : String(Math.round(v)); };
// The money pane (FUN_00489ebe), 249 x 44 at (5, 224), in MS Sans Serif 8 bold (shot 010, 15 Dec 2026: the bitmap's bold, rows 13 apart from
// 2 below the pane's top; it had been a 12-pixel semibold, off the font's size, and the pane 3 pixels high): "Metal:", "Savings:", "Net Income:" (703, 701, 702) right-aligned
// at 87 on rows one line apart, the figures from 90 (savings in red below zero), and right-aligned at the pane's right "(up %s)" / "(down %s)"
// (706, 707: the metal's change), "(Int: %s)" (the interest, rounded), "(up $%s)" / "(down $%s)" (704, 705: the income's change, rounded).
function moneyPane() {
  const a = A(), g = a.G, p = a.me(), pr = H().projected(g, p), ch = p.chg || {};
  const box = document.createElement('section'); box.className = 'w95pane w95money';
  const row = (i, label, value, right, red) => { box.append(span('lb', label, `top:${13 * i + 1}px`)); const v = span('vl', value, `top:${13 * i + 1}px`); if (red) v.style.color = '#f00'; box.append(v); box.append(span('rt', right, `top:${13 * i + 1}px`)); };
  const cm = Math.round(ch.metal || 0), ci = Math.round(ch.income || 0);
  row(0, TL('Metal:'), H().niceNum(Math.round(p.metal)), cm < 0 ? `(down ${H().niceNum(-cm)})` : `(up ${H().niceNum(cm)})`);
  row(1, TL('Savings:'), '$' + H().niceNum(Math.round(p.savings)), `(Int: ${kfmt(Math.round(pr.interest || 0))})`, p.savings < 0);
  row(2, TL('Net Income:'), '$' + H().niceNum(Math.round(pr.net)), ci < 0 ? `(down $${kfmt(-ci)})` : `(up $${kfmt(ci)})`);
  return box;
}
// The players (the list at the bottom left, 105 x 174 at (5, 271)): rows 24 high, a tick for a player whose turn is done, the small face
// (8405 / 8905 for you, 9000 + face / 9500 + face for the computer players: the 32 x 32 faces' numbers + 7000), the name; a cross over the
// face of one who is out. The order (FUN_00489232, a selection sort each time it draws): the players still in, the one with the larger first
// figure of his record (+0, beside Net Income's +8: gross income, the remake's lastGross) first; then those out, the latest out first. A
// mutual ally's face carries badge 13000, a best buddy's 13001.
function playersPane() {
  const a = A(), g = a.G, IMG = a.IMG;
  const box = document.createElement('section'); box.className = 'w95players'; box.setAttribute('aria-label', 'Players');
  const inP = (q) => q.alive !== false && !q.surrendered, outY = (q) => (q.outYear != null ? q.outYear : g.year);
  const list = g.players.slice();
  for (let i = 0; i < list.length - 1; i++) for (let j = i + 1; j < list.length; j++) {
    const A1 = list[i], B1 = list[j], ai = inP(A1), bi = inP(B1);
    if ((ai && bi && (A1.lastGross || 0) < (B1.lastGross || 0)) || (!ai && bi) || (!ai && !bi && outY(A1) < outY(B1))) { list[i] = B1; list[j] = A1; }
  }
  list.forEach((q) => {
    const r = document.createElement('div'); r.className = 'prow' + (q.alive === false ? ' out' : '');
    const done = !q.human || (g.done || []).includes(q.id);
    r.append(span('tick', done && q.id !== a.ME ? '√' : ''));
    const n = q.human ? (q.female ? 8905 : 8405) : (q.female ? 9500 : 9000) + (q.face || 0) % 20, im = IMG['w95:b' + n];
    const f = document.createElement('i'); f.className = 'face'; if (im && im.src) f.style.backgroundImage = `url("${im.src}")`; r.append(f);
    const lv = q.id === a.ME ? 0 : pactLevel(g, a.ME, q.id), bd = lv && IMG['w95:b' + (lv === 2 ? 13001 : 13000)];
    if (bd && bd.width) { const k = document.createElement('canvas'); k.width = k.height = 16; k.className = 'pact'; k.getContext('2d').drawImage(whiteClear(bd) || bd, 0, 0); f.append(k); }
    r.append(span('pn', q.name));
    // a rival who has sent you "My Stats" (FUN_004320f8 keeps his home's gravity and temperature at +0x77c / +0x7a4; the rules' knows405):
    // FUN_00489232 writes string 724, "%d.%1.1dG %d°", a line under the name: his gravity over your home's to a tenth, and his home's
    // temperature as your home would feel it (FUN_0042f6e3: 72°F + the difference, in °C with Preferences' Celsius), rounded (shot 321)
    if (q.id !== a.ME && a.me() && a.me().knows405 && a.me().knows405[q.id]) {
      const me = a.me(), g100 = Math.trunc(100 * (q.homeG || 1) / Math.max(0.01, me.homeG || 1)) + 5;
      let t10 = 720 + Math.round(10 * ((q.homeT || 0) - (me.homeT || 0))); if (a.Prefs && a.Prefs.celsius) t10 = Math.trunc((t10 * 5 - 1620) / 9);
      r.append(span('ps', cfmt('%d.%1.1dG %d°', Math.trunc(g100 / 100), Math.trunc(g100 / 10) % 10, Math.trunc((t10 + 5) / 10))));
    }
    box.append(r);
  });
  return box;
}
// The budget (FUN_0045aae1): "100%" over the scale, then Savings and Tech, then a rule and your colonies, 14 a row, labels right-aligned
// at 153, the bars from 155: at most 77 long and 7 high, a one-pixel edge, two lighter lines above and two darker below and at the right.
// Savings orange, Tech magenta; a colony's bar mixes the terraforming colour (green) and the mining colour (blue) by its shares; a colony
// with nothing left to terraform or mine shows its income instead ("$%s", red when it loses money); one being abandoned "Abandoning".
// The bars are the classic page's own (dragged as there), laid out here; the selected star's name underlined.
function budgetPane(B) {
  const a = A(), g = a.G, p = a.me();
  const box = document.createElement('section'); box.className = 'w95budget';
  box.append(span('pct', TL('100%')));
  // the scale's ticks under "100%" (FUN_0045aae1): 2 pixels up from the scale's line, at i * 77 / 10 on the linear scale; on the log
  // scale at 10% ... 100% (the place of each measured from shot 010: the program's log table lost in the decompile)
  const tk = document.createElement('div'); tk.className = 'w95ticks'; tk.setAttribute('aria-hidden', 'true');
  let lg = false; try { const sc = A().budgetScale && A().budgetScale(); lg = !!(sc && sc.id === 'log'); } catch (e) {}
  (lg ? [22, 35, 45, 52, 57, 62, 66, 70, 73, 77] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => Math.trunc(i * 77 / 10))).forEach(x => { const t = document.createElement('i'); t.style.left = x + 'px'; tk.append(t); });
  box.append(tk);
  const bb = B && B.budget; if (!bb) return box;
  const rows = [...bb.querySelectorAll('.barrow')], ents = B.ents || [];
  const top = document.createElement('div'), cols = document.createElement('div'); top.className = 'btop'; cols.className = 'bcols';
  rows.forEach((r, i) => {
    const e = ents[i]; if (!e) return;
    r.classList.add('w95bar');
    if (e.key === 'savings') { r.classList.add('sav'); top.prepend(r); return; }
    if (e.key === 'tech') { r.classList.add('tech'); top.append(r); return; }
    const st = g.stars[e.star]; if (!st) return;
    if (a.UI.sel === st.id) r.classList.add('selrow');
    const tf = Math.abs(H().seenT(p, st) - 72) <= 0.5, mf = !(st.metal > 0), inc = Math.round(H().planetIncome(g, p, st));
    const bv = r.querySelector('.bval');
    if (st.abandon || p.abandon === st.id) { r.classList.add('note', 'red'); if (bv) bv.textContent = TL('Abandoning'); }
    else if (tf && mf) { r.classList.add('note'); if (inc < 0) r.classList.add('red'); if (bv) bv.textContent = '$' + H().niceNum(inc); }
    else {
      const t = tf ? 0 : mf ? 1 : (st.terra == null ? 0.5 : st.terra), mix = (c1, c2) => c1.map((v, k) => Math.round(v * t + c2[k] * (1 - t)));
      // heavy gravity (FUN_0045aae1: more than 2.56 times your home's, or under 1 / 2.56) terraforms in red (DAT_005b19bc #dd0807) instead of
      // green; the shades as FUN_00446afe / FUN_004468c0 make them: the lines above at half saturation, below and right at half value
      // (red as 256-colour Windows showed #dd0807: shot 078's Metal line)
      const gr = Math.trunc(100 * Math.max(st.g, p.homeG) / Math.max(0.01, Math.min(st.g, p.homeG))) > 256;
      const hsvSet = (c) => { const [r0, g0, b0] = c.map(v => v / 255), mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0), v = mx, sat = mx ? (mx - mn) / mx : 0;
        let h = 0; if (mx !== mn) { const d = mx - mn; h = mx === r0 ? (g0 - b0) / d + (g0 < b0 ? 6 : 0) : mx === g0 ? (b0 - r0) / d + 2 : (r0 - g0) / d + 4; h /= 6; }
        const back = (hh, ss, vv) => { const i = Math.floor(hh * 6), f = hh * 6 - i, P = vv * (1 - ss), Q = vv * (1 - f * ss), Tt = vv * (1 - (1 - f) * ss); const m = [[vv, Tt, P], [Q, vv, P], [P, vv, Tt], [P, Q, vv], [Tt, P, vv], [vv, P, Q]][i % 6]; return m.map(x => Math.round(x * 255)); };
        return { light: back(h, sat / 2, v), dark: back(h, sat, v / 2) }; };
      const T0 = gr ? (() => { const b = [234, 51, 35], d = hsvSet(b); return { fill: b, edge: b, dark: d.dark, light: d.light }; })() : { fill: [0x52, 0x98, 0x40], edge: [0x38, 0x80, 0x22], dark: [0x22, 0x54, 0x13], light: [0x8c, 0xc4, 0x80] };
      const fill = mix(T0.fill, [0x00, 0x00, 0xc6]), edge = mix(T0.edge, [0x00, 0x00, 0xf5]), dark = mix(T0.dark, [0x00, 0x00, 0x61]), light = mix(T0.light, [0x65, 0x65, 0xc8]);
      const css = (c) => `rgb(${c.join(',')})`;
      r.style.setProperty('--bf', css(fill)); r.style.setProperty('--be', css(edge)); r.style.setProperty('--bd', css(dark)); r.style.setProperty('--bl', css(light));
      if (inc < 0) r.classList.add('red');
    }
    cols.append(r);
  });
  box.append(top, cols);
  return box;
}

// ---------- the floating windows (unit 5: Tech Spending; the Report window and the bubble follow) ----------
// Tool windows over the whole screen, as the captures show them (shots 008, 010, 051): a grey (inactive) caption 18 high with the
// Windows flag, the title in bold and a close box; Clean Up's places along the screen's foot: Tech Spending at (87, 349), the Report
// window at (338, 349). Dragged by the caption; where each is and whether it is open is kept ("ho5.win.w95").
const WIN_KEY = 'ho5.win.w95', WIN_HOME = { tech: [87, 349], report: [338, 349],
  get chat() { const z = W95.s || 1, [w, h] = chatSize95(); return [Math.min(588, Math.round(window.innerWidth / z) - w), Math.min(349, Math.round(window.innerHeight / z) - h)]; } }; // (FUN_0040b1e5: 250 right of the Report window, or at the screen's right edge; its foot kept on the page)
const WS = (() => { try { return JSON.parse(localStorage.getItem(WIN_KEY)) || {}; } catch (e) { return {}; } })();
const chatSize95 = () => (WS.chat && WS.chat.size) || [260, 145];
const saveWS = () => { try { localStorage.setItem(WIN_KEY, JSON.stringify(WS)); } catch (e) {} };
const winOpen = (k) => !(WS[k] && WS[k].closed);
function toolWin(k, title) {
  let w = document.getElementById('w95' + k);
  if (!w) {
    w = document.createElement('div'); w.id = 'w95' + k; w.className = 'w95tool'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', title);
    w.innerHTML = '<div class="tcap"><i class="flag"></i><span></span><i class="x" role="button" aria-label="Close"></i></div><div class="tbody"></div>';
    w.querySelector('.tcap span').textContent = title;
    w.querySelector('.x').addEventListener('click', () => { setWin(k, false); });
    const cap = w.querySelector('.tcap');
    cap.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('x')) return; e.preventDefault();
      const z = W95.s || 1, x0 = e.clientX, y0 = e.clientY, p0 = (WS[k] && WS[k].at) || WIN_HOME[k];
      const mv = (ev) => { const at = [Math.round(p0[0] + (ev.clientX - x0) / z), Math.round(p0[1] + (ev.clientY - y0) / z)]; WS[k] = Object.assign(WS[k] || {}, { at }); placeWin(w, k); };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); saveWS(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    document.getElementById('app').append(w);
  }
  placeWin(w, k);
  return w;
}
function placeWin(w, k) {
  const at = (WS[k] && WS[k].at) || WIN_HOME[k], z = W95.s || 1;
  const x = Math.max(0, Math.min(at[0], window.innerWidth / z - 40)), y = Math.max(0, Math.min(at[1], window.innerHeight / z - 20));
  w.style.left = x + 'px'; w.style.top = y + 'px'; w.hidden = !(W95ON() && winOpen(k) && (k !== 'chat' || chatOn95()));
}
function setWin(k, on) { WS[k] = Object.assign(WS[k] || {}, { closed: !on }); saveWS(); const w = document.getElementById('w95' + k); if (w) placeWin(w, k); if (on && A()) A().renderPanel(); }
function cleanUp() { for (const k in WIN_HOME) { WS[k] = Object.assign(WS[k] || {}, { at: null }); delete WS[k].at; } saveWS(); for (const k in WIN_HOME) { const w = document.getElementById('w95' + k); if (w) placeWin(w, k); } }
// Tech Spending (dialog 102, drawn by the program): "Current Levels:" and the five levels at the left (the names left, the levels right at
// 69); the six bars standing on an axis at the right, 18 wide, 22 apart, magenta; their names under them in two staggered rows
// ("Range Weapons Mini" / "Speed Shields Radical"). The bars are the classic page's own (T.techBars 'vertical': dragged up and down).
// (only with the program's screen (W95ON): the phone's and the tablet's one-column panel lays the bars down, and a standing bar's fill, which
// grows in height, showed nothing there: real-play's "finger-drag failure at phone-l / pad" in HANDOFF; found and fixed 29 Nov 2026 by the
// Windows 3.1 look's session, checking every skin's bar drags for Jake)
Object.defineProperty(T, 'techBars', { configurable: true, enumerable: true, get: () => (W95ON() ? 'vertical' : undefined) });
function techWindow(B) {
  const a = A(), p = a.me(), w = toolWin('tech', TL('Tech Spending')), body = w.querySelector('.tbody');
  body.innerHTML = '';
  const lv = document.createElement('div'); lv.className = 'lv';
  lv.append(span('cl', TL('Current Levels:')));
  ['range', 'speed', 'weapons', 'shields', 'mini'].forEach((k, i) => { const r = document.createElement('div'); r.className = 'lr'; r.append(span('', TL({ range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shields', mini: 'Mini' }[k])), span('n', String(p.tech[k]))); lv.append(r); });
  const bars = document.createElement('div'); bars.className = 'vb';
  // the upright scale's ticks (shot 008: one pixel left of the axis, 15 23 29 34 38 41 44 46 49 51 pixels above its foot on the log scale,
  // the budget's ticks on a 51-pixel scale; i * 51 / 10 on the linear one)
  const vt = document.createElement('div'); vt.className = 'vt'; vt.setAttribute('aria-hidden', 'true');
  let tlog = true; try { tlog = H().barScale(a.G, 'tech').id === 'log'; } catch (e) {}
  (tlog ? [15, 23, 29, 34, 38, 41, 44, 46, 49, 51] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => Math.trunc(i * 51 / 10))).forEach(y => { const t = document.createElement('i'); t.style.bottom = y + 'px'; vt.append(t); });
  const tb = B && B.tech, rows = tb ? [...tb.querySelectorAll('.barrow')] : [];
  rows.forEach((r, i) => { r.classList.add('w95vbar'); bars.append(r); });
  const names = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini', 'Radical'].slice(0, rows.length);
  const nm = document.createElement('div'); nm.className = 'vn';
  names.forEach((t, i) => nm.append(span(i % 2 ? 'lo' : 'hi', TL(t), `left:${11 + 22 * i}px`)));
  if (pageLang() !== 'en') requestAnimationFrame(() => { for (const e of nm.children) if (e.offsetWidth > 41) e.style.transform = `translateX(-50%) scaleX(${(41 / e.offsetWidth).toFixed(3)})`; }); // (44 pixels from one to the next in its row)
  body.append(lv, bars, vt, nm);
  if (tb) tb.remove();
}

// Report Messages (dialog 351, drawn by the program; shots 008, 087, 090): the kept reports (rs.reportHistory, 80: the past years' then
// this turn's), 32 pixels a row, the picture then the words, on white with the list's scroll bar, scrolled to this year's "Year %d."
// (FUN_004713a9, FUN_004714c7); a click on a row acts on its report (the remake's reportAction: a battle's replay, a star shown).
// Over a row's picture (FUN_0046f8cc's second number, drawn by FUN_0046eaf6): for a message, sent or got, and the alliance reports the
// other player's small face (9000 + face, 9500 a woman; 8402 for Everyone, 9000 for a group) 16 x 16 in the middle; for the two
// eliminations a cross. The message bubble hasn't it (the announce window draws the picture alone).
function reportOver(t) {
  const a = A(), P = a.G.players, q = (x) => P.filter(p => x.startsWith(p.name)).sort((x1, y) => y.name.length - x1.name.length)[0];
  if (/just been eliminated from the game/.test(t)) return 'cross';
  let m, who = null;
  if ((m = /^You told (.*)$/.exec(t) || /^You said "[^"]*" to (.*)$/.exec(t))) { if (m[1].startsWith('Everyone')) return 8402; who = q(m[1]); if (!who) return 9000; }
  else if (/ says ?,? "/.test(t)) who = q(t);
  else if (/\b(ally|allies|alliance|buddy|buddies)\b/.test(t)) who = P.find(p => p.id !== a.ME && t.includes(p.name));
  return who ? (who.id === a.ME ? (who.female ? 8905 : 8405) : (who.female ? 9500 : 9000) + (who.face || 0) % 20) : 0;
}
// A click on a report (thunk_FUN_0046e660, FUN_00470dec with 1): the credits open About, a report of an alliance (1085 to 1096) opens Alliances, and every one plays its sound (FUN_0046fe1b). 25 Dec 2026
function reportClick(m) {
  const a = A(), S = window.HO4SAVE, code = S && /405$/.test(H().rules(a.G).id) ? S.codeOf(a.G, m) : null, look = T.messageLook(m, {}, { G: a.G, ME: a.ME, starLook: a.starLook });
  if (code === 1000 || code === 1002) aboutDialog(); else if (code >= 1085 && code <= 1096) allianceDialog(); else a.reportAction(m);
  if (code != null && look.sound) a.Sound.play(look.sound);
}
function reportWindow() {
  const a = A(), w = toolWin('report', TL('Report Messages')), body = w.querySelector('.tbody'), list = document.createElement('ul');
  list.className = 'rl'; list.setAttribute('role', 'list');
  const old = (H().rules(a.G).reportHistory && a.me().reportLog) || [];
  old.concat(a.me().inbox || []).forEach((m) => {
    const li = document.createElement('li'); const ic = span('ri', ''), ov = reportOver(String(m.text || '')), im = ov > 0 && a.IMG['w95:b' + ov]; ic.append(a.msgIconEl(m));
    if (ov === 'cross') ic.classList.add('gone'); else if (im && im.src) { const f = document.createElement('i'); f.style.backgroundImage = `url("${im.src}")`; ic.append(f); }
    li.append(ic, span('rt', H().say ? H().say(a.G, m.text) : m.text));
    li.addEventListener('click', () => reportClick(m)); list.append(li);
  });
  body.innerHTML = ''; body.append(list);
  const now = list.children[old.length]; if (old.length && now) list.scrollTop = now.offsetTop - list.offsetTop;
}
T.panel = (panel, B) => {
  if (!W95ON()) return;
  if (B && B.planet) B.planet.remove();
  const [head, list] = fleetPanes();
  const low = document.createElement('div'); low.className = 'w95low';
  low.append(playersPane(), budgetPane(B));
  if (B && B.info) B.info.remove();
  if (B && B.budget) B.budget.remove();
  panel.prepend(starPane(), head, list, moneyPane(), low);
  listBar('fleets', list, 16, 13); { const pl = low.querySelector('.w95players'), bc = low.querySelector('.bcols'); if (pl) listBar('players', pl, 12, 24); if (bc) listBar('budget', bc, 12, 13); }
  fitPanes95(panel);
  techWindow(B);
  reportWindow();
  chatWindow(false);
};
// The Chat window (dialog 389, FUN_0046d88e; docs/405-chat.md): 260 x 145, the lines above on grey (control 1200, read only, FUN_0046d7ee keeps its end in view), the field below on
// white (1199: 255 characters, of which 239 are sent), each with its scroll bar, 3 in from the sides (FUN_0046da49). Return sends, a space in an empty field does nothing (FUN_0046d776);
// a line that comes shows the window again (FUN_00484e01). The running program, 25 Dec 2026 (private repo audit/win-4.0.5/chat-2026-12-25). Under 5.0.5's rules "Send To:" has a row of it.
// Its frame can be dragged (the template's sizing border), to 112 x 27 at least (Windows' own); the fields then stand as FUN_0046da49 puts them: 4 from the top and the foot, half the height each less 4 (seen). The size is kept, and
// Clean Up Windows gives it its place back but not its size (FUN_0040b1e5).
function fit95(w) {
  const s = WS.chat && WS.chat.size, q = (c) => w.querySelector(c).style, H = s ? s[1] - 27 : 0, h2 = Math.floor(H / 2), row = w.classList.contains('sendto') ? 20 : 0, px = (n) => Math.max(0, n) + 'px';
  w.style.width = s ? s[0] + 'px' : ''; w.style.height = s ? s[1] + 'px' : ''; w.classList.toggle('sized', !!s);
  const put = (c, top, h) => { q(c).top = s ? top + 'px' : ''; if (h != null) { q(c).height = s ? px(h) : ''; q(c).visibility = s && h < 6 ? 'hidden' : ''; } }; put('.clog', 8, h2 - 8 - row); put('.ctol', h2 - 18); put('.cin', h2 + 8, H - h2 - 8);
  q('.ctol').visibility = s && h2 < 34 ? 'hidden' : ''; if (w._idle) w._idle();
}
function sizer95(w) {
  for (const d of ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se']) {
    const e0 = document.createElement('i'); e0.className = 'szr ' + d; e0.setAttribute('aria-hidden', 'true'); w.append(e0);
    e0.addEventListener('pointerdown', (e) => {
      if (e.button) return; e.preventDefault(); e.stopPropagation(); try { e0.setPointerCapture(e.pointerId); } catch (x) {}
      const z = W95.s || 1, [W, H] = chatSize95(), at = [parseFloat(w.style.left), parseFloat(w.style.top)], x0 = e.clientX, y0 = e.clientY, log = w.querySelector('.clog'); let moved = false;
      const mv = (ev) => {
        const dx = (ev.clientX - x0) / z, dy = (ev.clientY - y0) / z; if (!moved && !dx && !dy) return; moved = true;
        const nw = Math.round(Math.max(112, W + (/e/.test(d) ? dx : /w/.test(d) ? -dx : 0))), nh = Math.round(Math.max(27, H + (/s/.test(d) ? dy : /n/.test(d) ? -dy : 0)));
        WS.chat = Object.assign(WS.chat || {}, { size: [nw, nh], at: [at[0] + (/w/.test(d) ? W - nw : 0), at[1] + (/n/.test(d) ? H - nh : 0)] }); const low = log.scrollHeight - log.scrollTop - log.clientHeight < 13; fit95(w); placeWin(w, 'chat'); if (low) log.scrollTop = log.scrollHeight;
      };
      const up = () => { e0.removeEventListener('pointermove', mv); e0.removeEventListener('pointerup', up); e0.removeEventListener('pointercancel', up); if (moved) saveWS(); };
      e0.addEventListener('pointermove', mv); e0.addEventListener('pointerup', up); e0.addEventListener('pointercancel', up);
    });
  }
}
const CHAT95 = { who: null, n: null };
const chatOn95 = () => !!(W95ON() && A() && A().G && window.HOCHAT && HOCHAT.on());
function chatWindow(bottom) {
  let w = document.getElementById('w95chat'); if (!chatOn95()) { if (w) w.hidden = true; return; }
  const a = A(), g = a.G, HC = window.HOCHAT, fresh = !w; w = toolWin('chat', TL('Chat'));
  const body = w.querySelector('.tbody');
  if (fresh) {
    body.innerHTML = '<div class="clog" role="log" tabindex="0" translate="no"></div><label class="ctol"><span></span><select class="cto" translate="no"></select></label><textarea class="cin" spellcheck="false" autocomplete="off" enterkeyhint="send" translate="no"></textarea>';
    const f0 = body.querySelector('.cin'), s0 = body.querySelector('.cto'); s0.addEventListener('change', () => HC.setTo(s0.value));
    const idle = () => { for (const e of body.querySelectorAll('.clog, .cin')) e.classList.toggle('idle', e.scrollHeight <= e.clientHeight); }; w._idle = idle;
    f0.addEventListener('input', () => { if (/\n/.test(f0.value)) f0.value = f0.value.replace(/\n/g, ' '); idle(); });
    f0.addEventListener('keydown', (e) => {
      e.stopPropagation(); if (e.isComposing) return;
      if (e.key === ' ' && !f0.value) e.preventDefault();
      if (e.key === 'Escape') f0.blur();
      if (e.key !== 'Enter') return;
      e.preventDefault(); const t = f0.value; if (!t && !HC.rule().empty) return;
      f0.value = ''; idle(); HC.send(t, (x) => { if (!f0.value) f0.value = x; idle(); });
    });
  }
  const f = body.querySelector('.cin'), log = body.querySelector('.clog'), sel = body.querySelector('.cto'), items = HC.choices(), L = HC.lines(), who = (g.online ? 'o' + g.online.id : g.gameId || g.seed) + '|' + a.ME;
  if (CHAT95.who !== who) { CHAT95.who = who; f.value = ''; bottom = true; } // (another person's turn: nothing the last one typed shows)
  f.maxLength = HC.field(); f.setAttribute('aria-label', TL('Message')); w.classList.toggle('sendto', items.length > 0); if (fresh) sizer95(w); fit95(w);
  const ik = JSON.stringify([items, TL('Send To:')]);
  if (sel.dataset.key !== ik) { sel.dataset.key = ik; sel.previousSibling.textContent = TL('Send To:'); sel.replaceChildren(...items.map(([v, t, ok]) => { const o = new Option(t, v); o.disabled = !ok; return o; })); }
  if (items.length && sel.value !== String(HC.to())) sel.value = String(HC.to());
  const key = who + '|' + a.Prefs.vocal + '|' + TL('You') + '|' + L.map(l => l.id).join();
  if (log.dataset.key !== key) { log.dataset.key = key; const low = bottom !== false || log.scrollHeight - log.scrollTop - log.clientHeight < 13; log.replaceChildren(...L.map(l => { const d = document.createElement('div'); d.textContent = HC.shown(l) || ' '; return d; })); if (low) log.scrollTop = log.scrollHeight; }
  w._idle();
}
T.ownChat = chatOn95;
T.typesToChat = () => { const w = document.getElementById('w95chat'); return !!w && !w.hidden && w.contains(document.activeElement); }; // (while the Chat window is the active one, its lines clicked as well as its field, Shift + a key runs no command: Jake, 25 Dec 2026)
T.onChat = (bottom) => {
  const n = chatOn95() ? HOCHAT.lines().length : null; if (bottom && n != null && CHAT95.n != null && n > CHAT95.n && !winOpen('chat')) setWin('chat', true); CHAT95.n = n;
  chatWindow(bottom);
};


// ---------- the map (unit 4) ----------
// Zoom In / Zoom Out (FUN_00455f49, FUN_00455fc8, the menu's 0x8020 / 0x8021 through the message map) step the map's cell through 6, 9,
// 12 and 17 pixels, 17 to start, as the Mac's: a cell is two light years (shot 054: Alshain to Wazn, "Dist 7", 111 pixels). The map
// opens centred on your home. Windows scroll bars, 16 pixels, at its right and foot; the stars' names in white under them; End Turn's
// clock at the map's top left (17, 15). With modern conveniences the remake's closer zooms follow the program's.
const LY = 2, ZOOMS = [6, 9, 12, 17].map(z => z * LY), ZOOMS_MODERN = ZOOMS.concat([24, 34, 48].map(z => z * LY));
const zooms = () => { const g = A() && A().G; return g && g.opts && g.opts.modern ? ZOOMS_MODERN : ZOOMS; };
const zoomIdx = (sc) => { const Z = zooms(); let b = 0; Z.forEach((z, i) => { if (Math.abs(Math.log(z / sc)) < Math.abs(Math.log(Z[b] / sc))) b = i; }); return b; };
const BAR = 16, MARGIN = 2; // the scroll bars' width; cells of black round the galaxy
const SB = { h: null, v: null };
function mapBox() { const a = A(), m = a && a.map(); return m ? [m.w, m.h] : [0, 0]; } // (the page's mapW / mapH: program pixels, the scroll bars already left out by T.mapInset)
function limits(v, g, w, h) { // the view's ox, oy between these keep the galaxy (and MARGIN cells round it) in reach
  const m = MARGIN * v.s, gw = g.W * v.s + 2 * m, gh = g.H * v.s + 2 * m;
  const x = gw <= w ? [(w - g.W * v.s) / 2, (w - g.W * v.s) / 2] : [w - g.W * v.s - m, m];
  const y = gh <= h ? [(h - g.H * v.s) / 2, (h - g.H * v.s) / 2] : [h - g.H * v.s - m, m];
  return { x, y };
}
const prevZoom = T.zoomTo, prevFit = T.fitView, prevClamp = T.clampView;
T.zoomTo = (s0, f) => {
  if (!W95ON()) return prevZoom ? prevZoom(s0, f) : Math.max(12, Math.min(140, s0 * f));
  const Z = zooms(), cur = zoomIdx(s0); let i = cur + (f > 1 ? 1 : f < 1 ? -1 : 0); return Z[Math.max(0, Math.min(Z.length - 1, i))];
};
T.fitView = (v, c) => {
  if (!W95ON()) { if (prevFit) prevFit(v, c); return; }
  const st = c.G.stars[c.sel != null ? c.sel : c.G.players[c.ME].homeStar]; v.s = ZOOMS[3];
  const w = c.mapW, h = c.mapH; if (st) { v.ox = w / 2 - st.x * v.s; v.oy = h / 2 - st.y * v.s; }
  const L = limits(v, c.G, w, h); v.ox = Math.max(L.x[0], Math.min(L.x[1], v.ox)); v.oy = Math.max(L.y[0], Math.min(L.y[1], v.oy));
};
T.clampView = (v, c) => {
  if (!W95ON()) { if (prevClamp) prevClamp(v, c); return; }
  const L = limits(v, c.G, c.mapW, c.mapH); v.ox = Math.max(L.x[0], Math.min(L.x[1], v.ox)); v.oy = Math.max(L.y[0], Math.min(L.y[1], v.oy));
};
// (on whenever the window layout is, game or not: the page measures the map before a game starts)
const W95LAY = () => de.classList.contains('w95win');
T.mapInset = () => (W95LAY() ? [BAR * (W95.s || 1), BAR * (W95.s || 1)] : [0, 0]);
T.mapPixel = () => (W95LAY() && W95.s > 1 ? [W95.s, W95.s] : null);
T.mapBg = '#000';
T.mapNames = (sc) => (W95ON() ? zoomIdx(sc) > 0 : sc > 18);
// Fleets at a star (FUN_0048e55e): one picture 10114 (0x2782, a 6-pixel cyan dot in a 16-pixel box) for yours, at the planet's top
// right (its rectangle's right - 9, top - 8 at zooms 9 and 12; right - 5, top - 10 at 17 and closer), and one for other players'
// fleets there at its top left (left + 9 - 16, or left + 5 - 16); none at zoom 6. One a star however many fleets (shots 054, 065-073,
// 287-290), and no frame for the selected fleet. You choose the fleet in the fleet list (the star pane's rows), then drag from the
// star: the dot stands for the selected fleet when it is at that star, else the first there (Jake 19 Nov: it always took the first,
// so only one fleet could be sent from a star). The other fleets at the star get no dot of their own.
function markerAt95(f, { s, x, y, ps, mine, view }) {
  const a = A(), g = a && a.G; if (!g) return null;
  const z = view.s / LY, top = y - ps / 2;
  const here = g.fleets.filter(q => q.star === s.id && q.to == null && (mine ? q.owner === a.ME && !q.sat : q.owner !== a.ME && a.seesFleet(q))); // (another player's satellites count: the mark is for who is there, +0x26)
  const sel = mine && here.find(q => q.id === a.UI.selFleet), pick = sel || here[0];
  if (f !== pick) return null;
  if (z <= 6) return { x: Math.round(x - 4), y: Math.round(y - 3), w: 9, hidden: true };
  const near = z < 13, dy = near ? 8 : 10, dx = near ? 9 : 5;
  const at = mine ? { x: x + ps / 2 - dx, y: top - dy } : { x: x - ps / 2 + dx - 16, y: top - dy };
  return { x: Math.round(at.x), y: Math.round(at.y), w: 16 };
}
Object.defineProperty(T, 'markerAt', { configurable: true, get: () => (W95ON() ? markerAt95 : undefined) });
// (a fleet on its way has no picture in 4.0.5, only its line (FUN_0048e811; shots 065-073): the classic page's transit markers, and their
// yellow box for the selected one, are off while the window layout is; such a fleet is chosen from List All Fleets)
Object.defineProperty(T, 'transitDots', { configurable: true, get: () => (W95ON() ? false : undefined) });
T.mapNameStyle = (cx) => { if (W95ON()) { cx.fillStyle = '#fff'; cx.font = '11px "MS Sans Serif", "Microsoft Sans Serif", Arial, sans-serif'; } };
// the scroll bars: a Windows 95 bar each, its thumb where the view is between the limits; an arrow moves a cell, the track a page,
// the thumb drags the map
function scrollBar(vertical) {
  const b = document.createElement('div'); b.className = 'w95sb ' + (vertical ? 'v' : 'h'); b.setAttribute('aria-hidden', 'true');
  b.innerHTML = '<i class="ar a0"></i><i class="tr"><i class="th"></i></i><i class="ar a1"></i>';
  const step = (d, page) => { const a = A(), v = a.UI.view, [w, h] = mapBox(); const n = page ? (vertical ? h : w) * 0.9 : v.s;
    if (vertical) v.oy -= d * n; else v.ox -= d * n; T.clampView(v, { G: a.G, mapW: w, mapH: h }); a.draw(); };
  b.querySelector('.a0').addEventListener('pointerdown', (e) => { e.preventDefault(); step(-1); });
  b.querySelector('.a1').addEventListener('pointerdown', (e) => { e.preventDefault(); step(1); });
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
// The panel's lists' scroll bars (the fleets 16 pixels wide, the players and the budget 12; shots 010, 041, 288): the program's own bars,
// drawn here rather than left to the browser, whose thumb grows with the view and whose track is dithered. As in every capture: a plain grey
// track, a thumb the size of an arrow button (SetScrollRange's square, not a thumb sized to the view), and, when the list has nothing to
// scroll, the bar still there with grey arrows (a white shadow below and right) and no thumb. An arrow moves a row (held, it repeats), the
// track a page, the thumb drags.
const LBAR = new Map();
function arrowSvg(w, up, on) {
  const tw = w === 16 ? 7 : 5, th = (tw + 1) / 2, x0 = w === 16 ? 4 : 3, y0 = 6, pts = [];
  for (let r = 0; r < th; r++) { const k = up ? r : th - 1 - r; pts.push(`M${x0 + th - 1 - k} ${y0 + r}h${2 * k + 1}v1h-${2 * k + 1}z`); }
  const d = pts.join('');
  const body = on ? `<path d='${d}'/>` : `<path transform='translate(1 1)' fill='%23fff' d='${d}'/><path fill='%23808080' d='${d}'/>`;
  return `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='16'>${body}</svg>")`;
}
// (auto: a dialog list box without LBS_DISABLENOSCROLL, whose bar goes, and the list widens, while nothing scrolls (shot 081); row 0: a
// step is the list's first row's height. A dialog's bar goes with its dialog: key null, kept nowhere.)
function listBar(key, el, w, row, auto) {
  const old = key && LBAR.get(key); if (old) { old.bar.remove(); if (old.ro) old.ro.disconnect(); }
  el.classList.add('w95own'); el.style.paddingRight = w + 'px';
  const bar = document.createElement('div'); bar.className = 'w95lb w' + w; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="ar a0"></i><i class="tr"><i class="th"></i></i><i class="ar a1"></i>';
  const a0 = bar.querySelector('.a0'), a1 = bar.querySelector('.a1'), tr = bar.querySelector('.tr'), th = bar.querySelector('.th');
  const can = () => el.scrollHeight - el.clientHeight > 1; // (one: Safari's rounding of a list in a scaled window)
  const place = () => {
    const host = el.offsetParent; if (!host || !el.isConnected) return;
    if (bar.parentNode !== host) host.append(bar);
    const P = key ? 0 : (parseFloat(getComputedStyle(el).paddingTop) || 0); // (a dialog's list box: inside its edge's inner line, shot 041)
    bar.style.left = (el.offsetLeft + el.clientLeft + el.clientWidth - w - P) + 'px'; bar.style.top = (el.offsetTop + el.clientTop + P) + 'px'; bar.style.height = (el.clientHeight - 2 * P) + 'px';
    const PR = (w + (key ? 0 : 1)) + 'px';
    if (auto) { el.style.paddingRight = ''; const show = can(); el.style.paddingRight = show ? PR : ''; bar.hidden = !show; } else el.style.paddingRight = PR;
    const on = can(); bar.classList.toggle('off', !on);
    a0.style.backgroundImage = arrowSvg(w, true, on); a1.style.backgroundImage = arrowSvg(w, false, on);
    const max = el.scrollHeight - el.clientHeight; th.style.top = Math.round((max > 0 ? el.scrollTop / max : 0) * Math.max(0, tr.clientHeight - 16)) + 'px';
  };
  const step = (d, page) => { if (!can()) return; el.scrollTop += d * (page ? el.clientHeight : (row || (el.firstElementChild && el.firstElementChild.offsetHeight) || 13)); place(); };
  const hold = (btn, d) => btn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!can()) return; step(d);
    let t = setTimeout(function rep() { step(d); t = setTimeout(rep, 50); }, 350);
    const up = () => { clearTimeout(t); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); });
  hold(a0, -1); hold(a1, 1);
  tr.addEventListener('pointerdown', (e) => { if (e.target !== tr || !can()) return; e.preventDefault(); step(e.clientY < th.getBoundingClientRect().top ? -1 : 1, true); });
  th.addEventListener('pointerdown', (e) => {
    if (!can()) return; e.preventDefault(); e.stopPropagation();
    const R = tr.getBoundingClientRect(), T0 = th.getBoundingClientRect(), span = (R.height - T0.height) || 1, p0 = e.clientY, s0 = el.scrollTop, max = el.scrollHeight - el.clientHeight;
    const mv = (ev) => { el.scrollTop = s0 + (ev.clientY - p0) / span * max; place(); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  el.addEventListener('scroll', place, { passive: true });
  const ro = window.ResizeObserver ? new ResizeObserver(place) : null; if (ro) { ro.observe(el); if (el.firstElementChild) ro.observe(el.firstElementChild); }
  if (window.MutationObserver) new MutationObserver(() => place()).observe(el, { childList: true, subtree: true });
  if (key) LBAR.set(key, { bar, ro }); requestAnimationFrame(place); place();
}
const prevAfterDraw = T.afterDraw;
T.afterDraw = () => {
  if (prevAfterDraw) prevAfterDraw();
  const wrap = document.getElementById('mapwrap'); if (!wrap) return;
  if (!W95ON()) { wrap.querySelectorAll('.w95sb, .w95corner').forEach(x => x.remove()); SB.h = SB.v = null; return; }
  if (!SB.h || !SB.h.isConnected) { SB.h = scrollBar(false); SB.v = scrollBar(true); const c = document.createElement('i'); c.className = 'w95corner'; wrap.append(SB.h, SB.v, c); }
  const a = A(), v = a.UI.view, [w, h] = mapBox(), L = limits(v, a.G, w, h);
  const put = (bar, lim, o) => { const th = bar.querySelector('.th'), f = lim[1] > lim[0] ? (lim[1] - o) / (lim[1] - lim[0]) : 0; th.style.setProperty('--f', String(Math.max(0, Math.min(1, f)))); }; // (the thumb a fixed square: style.css)
  put(SB.h, L.x, v.ox); put(SB.v, L.y, v.oy);
};


// The report bubble (shots 010, 051, 293): bitmap 345 at the map's bottom left (3 in, its foot 31 above the map's), the report's picture
// at (12, 13), the words from (50, 6), "more..." (1348) at (50, 61). Click it for the next report, as everywhere in the remake.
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
const prevAfterMsg = T.afterMsg;
T.afterMsg = (box, info) => {
  if (prevAfterMsg) prevAfterMsg(box, info);
  box.classList.toggle('w95bub', !!box.querySelector('.card:not(.end):not(.waiting)'));
  if (!W95ON()) return;
  const card = box.querySelector('.card:not(.end):not(.waiting)'); if (!card) return;
  card.classList.add('bub95');
  const im = A().IMG['w95:b345']; if (im && im.src) card.style.backgroundImage = `url("${im.src}")`;
  const c = card.querySelector('.count'); if (c) c.textContent = info.idx + 1 < info.inbox.length ? TL('more...') : ''; // (only while another follows: the window's paint, REPORTWI.CPP; it stood under the last one too until 1 Jan 2027)
 
  const y = card.querySelector('.whyb'); if (y) { y.textContent = TL('Why?'); card.append(y); } // (the remake's "Why?", js/why.js)
  growBubble(card, im, 13);
};
T.why = () => ({ nofix: true }); // (4.0.5's menus have no Fix Spending)



// A ship's picture with the white that touches its edges made see-through (some extracted bitmaps, the basic scout's 2762 among them, keep
// a white margin the program masks away); cached by the picture.
const SHIPC = new WeakMap();
function edgeClear(im) { // a canvas of the picture with the white touching its edges made see-through (cached)
  if (!im || !im.width) return im;
  if (SHIPC.has(im)) return SHIPC.get(im);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  try {
    const W = c.width, Hh = c.height, D = x.getImageData(0, 0, W, Hh), px = D.data, seen = new Uint8Array(W * Hh), q = [];
    const white = (i) => px[i * 4] > 245 && px[i * 4 + 1] > 245 && px[i * 4 + 2] > 245 && px[i * 4 + 3] > 0;
    for (let xx = 0; xx < W; xx++) q.push(xx, (Hh - 1) * W + xx); for (let yy = 0; yy < Hh; yy++) q.push(yy * W, yy * W + W - 1);
    while (q.length) { const i = q.pop(); if (seen[i] || !white(i)) continue; seen[i] = 1; px[i * 4 + 3] = 0; const xx = i % W, yy = (i / W) | 0;
      if (xx > 0) q.push(i - 1); if (xx < W - 1) q.push(i + 1); if (yy > 0) q.push(i - W); if (yy < Hh - 1) q.push(i + W); }
    x.putImageData(D, 0, 0);
  } catch (e) {}
  SHIPC.set(im, c); return c;
}
const edgeURL = (im) => { const c = edgeClear(im); try { return c && c.toDataURL ? c.toDataURL() : im && im.src; } catch (e) { return im && im.src; } };
function shipPicClean(d, IMG) { return edgeClear(T.shipPic ? T.shipPic(d, IMG) : null); }

// ---------- the dialogs (unit 7): SPACEHO.EXE's templates (js/skins/w95/dialogs.js) drawn at their dialog units ----------
// W95DLG(id): the dialog's controls placed at 1.5 x 1.625 pixels a unit (MS Sans Serif 8): STATIC words, push buttons (the default one
// ringed), list boxes (white, sunken, their own scroll bar), combo boxes (a <select>), edit fields, check boxes, group boxes, horizontal
// scroll bars (an <input type=range>); hidden controls left out. Returns the dialog's element and its controls by id (a STATIC's by its
// words). It opens through the remake's own window (A().modal), so Escape and the remake's window rules hold.
const DU = (x, y) => [x * 1.5, y * 1.625];
// (a STATIC's words in the page's language; the template's own line breaks and double spaces aren't in the table's row)
const TW = (t) => { const w = TL(t); if (w !== t) return w; const f = t.replace(/\s+/g, ' ').trim(), x = TL(f); return x !== f ? x : t; };
// The program was English alone (26 Dec 2026, Crossover 47): in another language a label or a button's words that would run into the next control, or out of the button, are drawn narrower.
const pageLang = () => (window.HOUI && HOUI.lang) || 'en';
// (the left panes' labels too: right-aligned, so what doesn't fit ran out of the window at its left)
function fitPanes95(panel) {
  if (pageLang() === 'en') return;
  const x0 = panel.getBoundingClientRect().left, L = [...panel.querySelectorAll('.w95star > .lb, .w95money > .lb')].map(e => [e, x0 + 2]).concat([...panel.querySelectorAll('.w95budget .blabel')].map(e => [e, e.closest('.w95budget').getBoundingClientRect().left + 1]));
  for (const [e, left] of L) { const g = document.createRange(); g.selectNodeContents(e); const w = g.getBoundingClientRect().width, right = e.getBoundingClientRect().right, k = (right - left) / w; if (!(w > 0) || k >= 1 || k < 0.3) continue;
    const i = document.createElement('span'); i.textContent = e.textContent; i.style.cssText = `position:absolute;right:0;white-space:pre;transform:scaleX(${k.toFixed(3)});transform-origin:right`; if (getComputedStyle(e).position === 'static') continue; const h = document.createElement('span'); h.style.cssText = 'visibility:hidden'; h.textContent = '\u00a0'; e.replaceChildren(h, i); }
}
function fitW95(win) {
  if (pageLang() === 'en') return;
  const squeeze = (e, room) => { // room: in the page's pixels, as the rectangles are
    const g = document.createRange(); g.selectNodeContents(e); const w = g.getBoundingClientRect().width; if (!(room > 8) || w <= room + 0.5 || !e.textContent.trim()) return;
    const k = Math.max(0.5, room / w), i = document.createElement('span'); i.textContent = e.textContent; i.style.cssText = `display:inline-block;white-space:pre;transform:scaleX(${k.toFixed(3)});transform-origin:${e.matches('button') ? 'center' : 'left'}`; if (e.matches('button')) i.style.margin = '0 -200px'; e.replaceChildren(i);
  };
  for (const b of win.querySelectorAll('.w95dlg > button.pb, .origdlg button, button.bw95b')) { if (b.children.length) continue; b.style.whiteSpace = 'nowrap'; if (b.matches('.bw95b')) b.style.padding = '0'; squeeze(b, b.getBoundingClientRect().width * (1 - 8 / Math.max(b.offsetWidth, 9))); }
  for (const e of win.querySelectorAll('.hall-sum .hl')) { e.style.whiteSpace = 'nowrap'; squeeze(e, e.getBoundingClientRect().width); }
  for (const d of win.querySelectorAll('.w95dlg')) {
    const all = [...d.children].filter(x => x.offsetWidth).map(x => [x, x.getBoundingClientRect()]);
    for (const [e, q] of all) {
      if (!e.matches('.st') || e.classList.contains('ml') || e.children.length) continue;
      let right = d.getBoundingClientRect().right - 4; for (const [x, z] of all) if (x !== e && z.left > q.left + 4 && z.left < right && z.top < q.bottom - 2 && z.bottom > q.top + 2 && (x.textContent.trim() || !x.matches('.st'))) right = z.left - 2;
      squeeze(e, right - q.left);
    }
  }
}
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && n.querySelector('.w95dlg, .origdlg, .bw95b, .hall-sum')) requestAnimationFrame(() => fitW95(n)); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
function W95DLG(id) {
  const D = (window.W95DLGS || {})[id]; if (!D) return null;
  // (a dialog unit is a quarter of the font's average width and an eighth of its height: MS Sans Serif 8, 13 pixels, 1.5 x 1.625; Arial 8,
  // 14 pixels, 1.5 x 1.75: Organize Ships' 347, whose client area in shot 044 is 480 x 375 for 320 x 214 units)
  const DU = (x, y) => [x * 1.5, y * (D.font === 'Arial' && D.pt === 8 ? 1.75 : 1.625)];
  const root = document.createElement('div'); root.className = 'w95dlg'; const [W, Hh] = DU(D.w, D.h);
  // (the client's size as Windows rounds it, MulDiv: shot 044's 480 x 375. An odd size takes a pixel more margin on its right or bottom
  // (w95oddw, w95oddh), so that centred on the page the window starts on a whole pixel and its 1-pixel lines are not blurred)
  const RW = Math.round(W), RH = Math.round(Hh); root.style.width = RW + 'px'; root.style.height = RH + 'px';
  if (RW % 2) root.classList.add('w95oddw'); if (RH % 2) root.classList.add('w95oddh');
  // (the template's own font: Organize Ships' 347 is Arial 8, 11 pixels in a 14-pixel cell, its words and buttons in Arial in shot 044)
  if (D.font === 'Arial') root.classList.add('w95arial');
  const by = {};
  for (const [cid, kind, text, x, y, w, h, flags] of D.c) {
    if (/hidden/.test(flags)) continue;
    const [l, t] = DU(x, y).map(Math.round), [ww, hh] = DU(w, h).map(Math.round); let e; // (whole pixels, as Windows' MulDiv rounds each: shot 041's ship list)
    if (kind === 'STATIC') { e = document.createElement('div'); e.className = 'st' + (/\n/.test(text) || h > 10 ? ' ml' : ''); e.textContent = text ? TW(text) : ''; }
    else if (/push/.test(kind)) { e = document.createElement('button'); e.type = 'button'; e.className = 'pb' + (/default/.test(kind) ? ' def' : ''); e.textContent = TL(text.replace(/&/g, '')); }
    else if (kind === 'LISTBOX') { e = document.createElement('div'); e.className = 'lbx'; e.setAttribute('role', 'listbox'); e.tabIndex = 0;
      // (its scroll bar Windows 95's, from the template's style: always, greyed while nothing scrolls, with LBS_DISABLENOSCROLL (Build's
      // ships, shot 041); else only while the list scrolls (shot 081); none without WS_VSCROLL. 17 Dec 2026)
      if (/vscroll/.test(flags)) { const lb = e; listBar(null, lb, 16, 0, !/disablenoscroll/.test(flags)); } else e.style.overflowY = 'hidden'; }
    else if (kind === 'COMBOBOX') { e = document.createElement('select'); e.className = 'cbx'; hh0(e); }
    else if (kind === 'EDIT') { e = document.createElement('input'); e.className = 'ed'; }
    else if (/check box/.test(kind)) { e = document.createElement('label'); e.className = 'ck'; const i = document.createElement('input'); i.type = 'checkbox'; e.append(i, document.createTextNode(TL(text))); }
    else if (/radio/.test(kind)) { e = document.createElement('label'); e.className = 'rb'; const i = document.createElement('input'); i.type = 'radio'; i.name = 'w95r' + id; e.append(i, document.createTextNode(TL(text))); }
    else if (kind === 'group box') { e = document.createElement('fieldset'); e.className = 'gb'; if (text) { const lg = document.createElement('legend'); lg.textContent = text; e.append(lg); } }
    else if (/scroll bar/.test(kind)) { // a Windows scroll bar: the arrows step it by one (the bar itself is the control the callers get)
      const w = document.createElement('div'); w.className = 'sbw'; const r = document.createElement('input'); r.type = 'range'; r.className = 'sb';
      const arrow = (cls, d) => { const b = document.createElement('i'); b.className = 'sba ' + cls; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (r.disabled) return; const v = Math.max(+r.min, Math.min(+r.max, (+r.value) + d)); if (v !== +r.value) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); } }); return b; };
      const la = arrow('l', -1), ra = arrow('r', 1); w.append(la, r, ra); e = w; e.dataset.cid = String(cid);
      // (an arrow greys at its end of the range, and with no range both grey and the thumb goes: shot 041's Range 8/8 and Speed 2/2, the right
      // arrow grey; Weapons, Shields 1/1 and Mini 0/0, both grey and no thumb; Jake, 17 Dec 2026)
      const sync = () => { const lo = +r.min, hi = +r.max, v = +r.value, none = r.disabled || !(hi > lo); w.classList.toggle('none', none);
        la.classList.toggle('off', none || v <= lo); ra.classList.toggle('off', none || v >= hi); };
      for (const k of ['value', 'min', 'max', 'disabled']) { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, k);
        Object.defineProperty(r, k, { configurable: true, get() { return d.get.call(this); }, set(x) { d.set.call(this, x); sync(); } }); }
      r.addEventListener('input', sync); sync();
      e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = ww + 'px'; e.style.height = hh + 'px'; root.append(e); if (cid !== 65535) by[cid] = r; continue; }
    else { e = document.createElement('div'); e.className = 'od'; }
    e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = ww + 'px';
    if (kind !== 'COMBOBOX') e.style.height = hh + 'px';
    e.dataset.cid = String(cid); if (kind === 'group box') root.prepend(e); else root.append(e); // (a group box lies under the controls it frames, wherever the template lists it: 363 lists it after OK)
    if (cid !== 65535) by[cid] = e; else if (text) by[text] = e;
  }
  return { el: root, by, D };
  function hh0(e) { e.style.height = '21px'; } // (a combo box's height is its list's; the field is one line)
}
// The window's edge, from the template's style (dialogs.js s): WS_BORDER a 1-pixel black edge (shots 040, 041, 078, 084); DS_MODALFRAME without
// it, Windows' raised 3-pixel dialog frame (shots 038, 043, 044); neither, no edge (shot 081). (17 Dec 2026)
function dlgCls(dl) { const s = parseInt((dl && dl.D && dl.D.s) || '00800000', 16); return 'w95dlgwin' + (s & 0x800000 ? '' : s & 0x80 ? ' w95mf' : ' w95nf'); }
function showDlg(dl, label) { const w = A().modal('', dl.el, { cls: dlgCls(dl), label }); return w; }
// List of All Fleets (dialog 384, shot 043): "List of All Fleets:", the list (your fleets, one a line: "%s stationed at %s.", "%s leaving %s
// for %s to arrive in %d.", "%s to arrive at %s in %d.", "%s marooned at %s", 1350-1353), Sort By "Ship Power" / "Ship Class" (its
// DLGINIT), Go To Fleet and OK. The selected line in navy; a double click goes to the fleet.
const FLT = { sort: 0 };
function fleetsDialog() {
  const a = A(), g = a.G, rs = H().rules(g), dl = W95DLG(384); if (!dl) return false;
  const lb = dl.by[1175], cb = dl.by[1177];
  ['Ship Power', 'Ship Class'].forEach((t, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = TL(t); cb.append(o); });
  cb.value = String(FLT.sort);
  const power = (f) => { let n = 0; for (const k in f.ships) { const d = H().getDesign(g, f.owner, +k); if (d) n += f.ships[k] * (rs.shipPower ? rs.shipPower(g, d) : 1); } return n; };
  const TYPE_ORDER = ['dread', 'fighter', 'bio', 'satellite', 'tanker', 'colony', 'scout'];
  const klass = (f) => { const ds = H().fleetDesigns(g, f); return Math.min(...ds.map(d => { const i = TYPE_ORDER.indexOf(d.type); return i < 0 ? 99 : i; })); };
  const line = (f) => {
    const t = fleetRow(g, f), star = (i) => g.stars[i].name;
    if (f.to != null) return cfmt(TL('%s to arrive at %s in %d.'), t, star(f.to), H().arrivalYear ? H().arrivalYear(g, Math.ceil((f.dist - f.prog) / H().fleetSpeed(g, f))) : g.year);
    if (f.dest != null) { const d = H().starDist(g, f.star, f.dest), turns = Math.ceil(d / H().fleetSpeed(g, f) - 1e-9); return cfmt(TL('%s leaving %s for %s to arrive in %d.'), t, star(f.star), star(f.dest), g.year + turns * ((rs.yearsPerTurn) || 10)); }
    return cfmt(TL('%s stationed at %s.'), t, star(f.star));
  };
  let sel = null;
  const fill = () => {
    let fs = g.fleets.filter(f => f.owner === a.ME && !f.sat);
    fs = fs.slice().sort((x, y) => FLT.sort ? klass(x) - klass(y) || power(y) - power(x) : power(y) - power(x));
    lb.innerHTML = '';
    fs.forEach((f) => { const r = span('li' + (sel === f.id ? ' sel' : ''), line(f)); r.setAttribute('role', 'option');
      r.addEventListener('click', () => { sel = f.id; fill(); }); r.addEventListener('dblclick', () => go(f)); lb.append(r); });
    if (sel == null && fs[0]) { sel = fs[0].id; fill(); }
  };
  const go = (f) => { a.closeModal(); const st = f.to != null ? f.from : f.star; if (st != null) { a.UI.sel = st; if (f.to == null) a.UI.selFleet = f.id; a.centerOn(st); } a.renderPanel(); a.draw(); };
  cb.addEventListener('change', () => { FLT.sort = +cb.value; fill(); });
  dl.by[1176].addEventListener('click', () => { const f = g.fleets.find(x => x.id === sel); if (f) go(f); });
  dl.by[1].addEventListener('click', () => a.closeModal());
  fill(); showDlg(dl, 'List of All Fleets');
  return true;
}

// Dip Into Savings (dialog 358, FUN_00469757, Ctrl+D): "You currently have $%s in savings. You can take out up to $%s. How much would you
// like?" (STATIC 1135), the amount (EDIT 1136) starting at the most (savings less the borrowing limit, which is negative: a dip can go into
// debt), Cancel, OK: one sum, taken from savings into this turn's money (the 405 rules' dipAmount, at the turn's end, counting a dip already
// asked for; the Mac's DLOG 4070 the same). A ruleset without dipAmount keeps the classic page's window.
function dipDialog() {
  const a = A(), g = a.G, p = a.me(), rs = H().rules(g); if (!rs.dipAmount || !rs.dipLimit) return false;
  const dl = W95DLG(358); if (!dl) return false;
  const pend = Math.max(0, Math.trunc(p.dipAmt || 0)), sav = Math.trunc(p.savings) - pend, max = Math.max(0, rs.dipLimit(g, p) - pend);
  const t = dl.by[1135], f = dl.by[1136];
  if (t) t.textContent = TL('You currently have $%s in savings. You can take out up to $%s. How much would you like?').replace('%s', H().niceNum(sav)).replace('%s', H().niceNum(max)); // (with commas; the field plain digits: shot 080)
  let v = max; f.value = String(max); f.inputMode = 'numeric';
  f.addEventListener('input', () => { const n = parseInt(f.value, 10); v = !(n >= 0) ? 0 : Math.min(n, max); if (f.value !== '' && String(v) !== f.value) f.value = String(v); });
  const ok = () => { a.closeModal(); if (v > 0) { rs.dipAmount(g, p, pend + v); a.save(); a.renderPanel(); } };
  dl.by[1].addEventListener('click', ok); dl.by[2].addEventListener('click', () => a.closeModal());
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
  showDlg(dl, 'Dip Into Savings');
  setTimeout(() => { f.focus(); const n = f.value.length; f.setSelectionRange(n, n); }, 0); // (not selected: shot 080)
  return true;
}

// Statistics (dialog 355, shot 079): "Cumulative Statistics:" and six lines, their numbers in the STATICs 1120-1125 with commas: the player's
// counters kept by the 405 rules (p.st405: population gained, killed, enemy population killed, ships built, destroyed, enemy ships destroyed,
// where the program adds to its own; the Mac's DLOG 6160 shows the same). OK closes.
function statsDialog() {
  const a = A(), st = a.me() && a.me().st405; if (!st) return false;
  const dl = W95DLG(355); if (!dl) return false;
  [st.g, st.k, st.ek, st.b, st.d, st.ed].forEach((v, i) => { const e = dl.by[1120 + i]; if (e) e.textContent = H().niceNum(Math.max(0, Math.round(v || 0))); });
  // (the last label is two STATICs, "Total # of Enemy Ships" and "Destroyed:"; another language's one row goes in the first)
  const T2 = 'Total # of Enemy Ships Destroyed:', t2 = TL(T2);
  if (t2 !== T2) for (const e of dl.el ? dl.el.querySelectorAll('.st') : []) { if (e.textContent === 'Total # of Enemy Ships') e.textContent = t2; else if (e.textContent === TL('Destroyed:')) e.textContent = ''; }
  dl.by[1].addEventListener('click', () => a.closeModal());
  showDlg(dl, 'Statistics');
  return true;
}

// List of All Explored Stars (dialog 356, shot 081): the stars you know (explored or owned; not those gone nova), sorted by name, then by
// Sort By (its DLGINIT: Metal, Quality, Gravity, Owner; Quality at first, the choice kept), the original's swap sort as FUN_004540a8 and the
// classic page's openExploredList: metal and quality down, gravity and owner up, the unexplored last. A row 20 high: the star's small
// picture (its map picture + 7000), the name at 21, the temperature at 121, the gravity at 196, the metal at 271; the selected row black.
// A star seen owned but never explored: string 750 "No Climate Info." in the temperature's place (FUN_0045470f's record, drawn by the
// list box's owner draw FUN_004054be: each text field TextOut at the widths so far, left-aligned, read 16 Dec 2026). Sort By is the
// preferences' +0xc2, kept between sessions (FUN_00405814) and set back to Quality by a new game (rs.exploredList.sortReset): the same
// saved choice as the classic page's ('ho5.exploredSort').
const EXS = { get mode() { try { const v = JSON.parse(localStorage.getItem('ho5.exploredSort')); return v == null || v > 3 ? 1 : v; } catch (e) { return 1; } },
  set mode(v) { try { localStorage.setItem('ho5.exploredSort', JSON.stringify(v)); } catch (e) { /* not kept */ } } };
function starsDialog() {
  const a = A(), g = a.G, p = a.me(), L = H().rules(g).exploredList || {}, dl = W95DLG(356); if (!dl) return false;
  const lb = dl.by[1131], cb = dl.by[1132];
  ['Metal', 'Quality', 'Gravity', 'Owner'].forEach((t, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = TL(t); cb.append(o); });
  cb.value = String(EXS.mode);
  const rec = (st) => st.owner === a.ME ? { explored: true, owner: a.ME, g: st.g, t: st.t, metal: st.metal } : H().know(g, p, st.id);
  const ex = (st) => !!rec(st).explored, ownerOf = (st) => rec(st).owner;
  const q = (st) => ex(st) && L.quality ? L.quality(p, rec(st)) : 0;
  const swapSort = (arr, before) => { for (let i = 0; i < arr.length - 1; i++) for (let j = i + 1; j < arr.length; j++) if (before(arr[j], arr[i])) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  const order = () => {
    const seen = g.stars.filter(st => { const k = rec(st); return (k.explored || k.owner >= 0 || k.battleOnly) && !st.nova; });
    const arr = swapSort(seen, (x, y) => x.name < y.name), m = EXS.mode;
    const val = [(st) => ex(st) ? Math.max(0, rec(st).metal || 0) : -1, (st) => ex(st) ? q(st) : -1, (st) => ex(st) ? Math.round(rec(st).g * 100) : 0x7fff, (st) => ownerOf(st) < 0 ? 0x15 : ownerOf(st)][m];
    return swapSort(arr, m >= 2 ? (x, y) => val(x) < val(y) : (x, y) => val(x) > val(y));
  };
  let sel = null;
  const fill = () => {
    lb.innerHTML = '';
    order().forEach((st) => {
      const r = document.createElement('div'); r.className = 'xr' + (sel === st.id ? ' sel' : ''); r.setAttribute('role', 'option');
      const look = a.starLook(st.id), base = look && look.base, small = base && /^w95:b\d+$/.test(base) ? a.IMG['w95:b' + (+base.slice(5) + 7000)] : null, im = small || (base && a.IMG[base]);
      const ic = document.createElement('i'); ic.className = 'xi'; if (im && im.src) ic.style.backgroundImage = `url("${im.src}")`; r.append(ic);
      r.append(span('xn', st.name));
      if (ex(st)) { const k = rec(st), t10 = Math.round(10 * (72 + (k.t - p.homeT))), gr = Math.trunc(100 * k.g / Math.max(0.01, p.homeG));
        r.append(span('xt', tempW95(t10)), span('xg', cfmt('%d.%2.2dG', Math.trunc(gr / 100), gr % 100)), span('xm', H().niceNum(Math.max(0, Math.round(k.metal || 0))))); } else r.append(span('xt', TL(L.noClimate || 'No Climate Info.')));
      r.addEventListener('click', () => { sel = st.id; fill(); }); r.addEventListener('dblclick', () => go(st.id));
      lb.append(r);
    });
  };
  const go = (sid) => { a.closeModal(); a.UI.sel = sid; a.UI.selFleet = null; a.centerOn(sid); a.renderPanel(); a.draw(); };
  cb.addEventListener('change', () => { EXS.mode = +cb.value; fill(); });
  dl.by[1].addEventListener('click', () => { if (sel != null) go(sel); });
  dl.by[2].addEventListener('click', () => a.closeModal());
  fill(); showDlg(dl, 'List of All Explored Stars');
  return true;
}

// Surrender To (dialog 363, shot 084): "Surrender To:", the group box (control 1148) holding a face for each other player still in, its
// name under it, then "No One"; a click picks one (outlined); OK asks dialog 364 ("Do you really, REALLY want to surrender?", Really /
// Cancel) and surrenders (engine surrender) at the end of the turn. While you are surrendering, the classic page's question takes it back.
function surrenderDialog() {
  const a = A(), g = a.G, p = a.me(); if (p.surrenderTo != null) return false;
  const dl = W95DLG(363); if (!dl) return false;
  const gb = dl.by[1148], grid = document.createElement('div'); grid.className = 'sgrid'; gb.classList.add('sbox'); gb.append(grid);
  let pick = null;
  const cell = (id, name, src) => {
    const c = document.createElement('div'); c.className = 'sc'; c.setAttribute('role', 'option'); c.tabIndex = 0;
    const f = document.createElement('i'); f.className = 'sf'; if (src) f.style.backgroundImage = `url("${src}")`; else f.classList.add('none');
    c.append(f, span('sn', name));
    c.addEventListener('click', () => { pick = id; grid.querySelectorAll('.sc').forEach(x => x.classList.toggle('on', x === c)); });
    grid.append(c);
  };
  const GW = H().rules(g).giveWindow; // (by the players' numbers: FUN_00499ee9, shot 084)
  (GW && GW.order ? GW.order(g) : g.players).filter(q => q.id !== a.ME && q.alive !== false && !q.surrendered).forEach(q => {
    const n = q.human ? (q.female ? 1905 : 1405) : (q.female ? 2500 : 2000) + (q.face || 0) % 20, im = a.IMG['w95:b' + n];
    cell(q.id, q.name, im && im.src);
  });
  const none = a.IMG['w95:b1402']; cell(-1, TL('No One'), none && none.src); // (FUN_00458060: picture 0x57a, the words 0x533's 29)
  dl.by[2].addEventListener('click', () => a.closeModal());
  dl.by[1].addEventListener('click', () => {
    if (pick == null) return;
    const q = W95DLG(364); if (!q) return;
    q.by[1].addEventListener('click', () => { a.closeModal(); H().surrender(g, a.ME, pick); a.save(); a.renderPanel(); });
    q.by[2].addEventListener('click', () => a.closeModal());
    showDlg(q, 'Surrender');
  });
  showDlg(dl, 'Surrender To');
  return true;
}

// Alliances (dialog 361, shot 082): three lists, "I Really Like Them" (control 1141), "I Like Them" (1142), "I Don't Like Them" (1143), each
// player's face in the column of your wish for them, 30 pixels apart with the name under. The columns are the three steps of strings
// 1016-1027: best buddies (and allies), allies, neither ("...no longer wants to be your best buddy. He just wants to be allies."). A click
// on a face moves it one column to the right, round to the first (the program's direction is not read yet). OK sets the pacts (engine
// setPact), Cancel leaves them.
function allianceDialog() {
  const a = A(), g = a.G, me = a.me();
  if (a.menuDim && a.menuDim('alliances')) return;
  if (a.turnLock && a.turnLock('alliances')) return; // (FUN_00469da7's turn-ended warning)
  const dl = W95DLG(361); if (!dl) return;
  const L = [dl.by[1141], dl.by[1142], dl.by[1143]];
  const want = {};
  const GW = H().rules(g).giveWindow, order = GW && GW.order ? GW.order(g) : g.players; // (by the players' numbers: FUN_0045797d, shot 082)
  order.filter(q => q.id !== a.ME && q.alive !== false && !q.surrendered).forEach(q => { want[q.id] = (me.buddies || []).includes(q.id) ? 0 : (me.allies || []).includes(q.id) ? 1 : 2; });
  // each picture is that player's own wish for you (shot 082: 4021 smiling for a best buddy, 4020 for an ally, 4019 frowning for neither);
  // you stand in the first list, smiling, and don't move
  const opinion = (q) => (q.id === a.ME ? 4021 : (q.buddies || []).includes(a.ME) ? 4021 : (q.allies || []).includes(a.ME) ? 4020 : 4019);
  const draw = () => {
    L.forEach(l => { l.innerHTML = ''; l.classList.add('agrid'); });
    order.filter(q => q.id === a.ME || want[q.id] != null).forEach(q => {
      const im = a.IMG['w95:b' + opinion(q)];
      const c = document.createElement('div'); c.className = 'ac'; c.setAttribute('role', 'button'); c.tabIndex = 0; c.title = q.name;
      const f = document.createElement('i'); f.className = 'af'; if (im && im.src) f.style.backgroundImage = `url("${im.src}")`;
      c.append(f, span('an', q.name));
      if (q.id !== a.ME) c.addEventListener('click', () => { want[q.id] = (want[q.id] + 1) % 3; draw(); });
      L[q.id === a.ME ? 0 : want[q.id]].append(c);
    });
  };
  // (the headings as the captures show them, shorter than the template's)
  if (dl.by['I Really Like Them']) dl.by['I Really Like Them'].textContent = TL('I Really Like');
  if (dl.by["I Don't Like Them"]) dl.by["I Don't Like Them"].textContent = TL("I Don't Like");
  dl.by[2].addEventListener('click', () => a.closeModal());
  dl.by[1].addEventListener('click', () => {
    for (const id in want) {
      const w = want[id], q = +id;
      if (w > 0) H().setPact(g, a.ME, q, 'buddy', false);
      H().setPact(g, a.ME, q, 'ally', w <= 1);
      if (w === 0) H().setPact(g, a.ME, q, 'buddy', true);
    }
    a.save(); a.closeModal(); a.renderPanel();
  });
  draw(); showDlg(dl, 'Alliances');
}

// Give Stuff (dialog 362, shot 083): "Give Stuff To:", the white box (group box 1148) with the other players' faces and names, the one
// picked in black; "Give How Much Money?" (field 1145) and "Give How Much Metal?" (1146); Cancel, Give. The ruleset's give rules as the
// classic page's (rs.giveWindow: three gifts a turn, the order, the one remembered; engine give).
function giveDialog() {
  const a = A(), g = a.G, p = a.me(), W = H().rules(g).giveWindow || {};
  if ((p.giftsThisTurn || 0) >= 3) { a.toast(H().say(g, W.limit || H().DATA.alerts[5] || 'Sorry, but you may only give 3 gifts per turn.')); return true; }
  const order = W.order ? W.order(g) : g.players, can = order.filter(q => q.id !== a.ME && q.alive !== false && !q.surrendered);
  const dl = W95DLG(362); if (!dl) return false;
  const last = W.remember ? p[W.remember] : null; let pick = can.some(q => q.id === last) ? last : can.length ? can[0].id : null;
  const gb = dl.by[1148], grid = document.createElement('div'); grid.className = 'sgrid'; gb.classList.add('sbox'); gb.append(grid);
  const cells = [];
  can.forEach(q => {
    const n = q.human ? (q.female ? 1905 : 1405) : (q.female ? 2500 : 2000) + (q.face || 0) % 20, im = a.IMG['w95:b' + n];
    const c = document.createElement('div'); c.className = 'sc gv' + (q.id === pick ? ' on' : ''); c.setAttribute('role', 'option'); c.tabIndex = 0;
    const f = document.createElement('i'); f.className = 'sf'; if (im && im.src) f.style.backgroundImage = `url("${im.src}")`;
    c.append(f, span('sn', q.name)); c.addEventListener('click', () => { pick = q.id; cells.forEach(x => x.classList.toggle('on', x === c)); });
    cells.push(c); grid.append(c);
  });
  if (dl.by['Give Stuff To:']) dl.by['Give Stuff To:'].textContent = TL('Give Stuff'); // (shot 083's words, not the template's)
  const mf = dl.by[1145], xf = dl.by[1146]; mf.value = '0'; xf.value = '0'; mf.inputMode = xf.inputMode = 'numeric';
  dl.by[2].addEventListener('click', () => a.closeModal());
  dl.by[1].addEventListener('click', () => {
    if (pick == null) { a.toast(H().say(g, W.none || H().DATA.alerts[6] || 'Sorry, but there is no one else alive to give or send something to.')); return; }
    const num = (v) => Math.max(0, Math.round(+String(v).replace(/[^0-9]/g, '') || 0));
    const r = H().give(g, a.ME, pick, Math.min(num(mf.value), Math.max(0, p.savings)), Math.min(num(xf.value), Math.max(0, p.metal)));
    if (r === 'limit') { a.toast(H().say(g, W.limit || H().DATA.alerts[5])); return; }
    if (r !== 'ok') return;
    if (W.remember) p[W.remember] = pick;
    a.Sound.play(5000); a.closeModal(); a.renderPanel(); a.save();
  });
  showDlg(dl, 'Give Stuff'); mf.focus(); mf.select();
  return true;
}

// Preferences (dialog 350, shot 040), wired to the remake's settings: Show Event Messages, But Only The Most Important Ones, Review Event
// Battles, Give Helpful Game Play Hints, Battle Speed (Fast 10 to Slow 60, 30 as it came), Fully Animated Battles, Polling Time (1 to 15
// seconds, 8 as it came), Temp. in Celsius. Kept as chosen with nothing in the remake to act on: Groups
// Shoot Together, Show Fleet Paths (all on as they came, shot 040). Your Password: the player's (rs.login). OK applies.
function prefsDialog() {
  const a = A(), P = a.Prefs, O = (a.verOpts && a.verOpts()) || {}, dl = W95DLG(350); if (!dl) { if (a.openPrefs) a.openPrefs(); return; }
  const ck = (id, on) => { const i = dl.by[id] && dl.by[id].querySelector('input'); if (i) i.checked = !!on; return i; };
  const sort = ck(1092, P.sortPlanets !== false), show = ck(1093, P.showMsgs !== false), imp = ck(1094, !!P.important), rev = ck(1095, a.prefReview ? a.prefReview() : !!P.review);
  const hint = ck(1096, !!P.hints), full = ck(1097, P.fullAnim !== false), grp = ck(1098, P.groupsTogether !== false), paths = ck(1100, P.fleetPaths !== false), cel = ck(1101, !!P.celsius);
  const sl = (id, C, k) => { const r = dl.by[id]; const c = C || { min: 1, max: 10, def: 5 }; r.min = c.min; r.max = c.max; r.step = 1; r.value = P[k] != null ? P[k] : c.def; return r; };
  const bs = sl(1103, O.battleSpeed, 'battleSpeed'), po = sl(1104, O.poll, 'poll'), pv = dl.by[1099];
  const showPoll = () => { if (pv) pv.textContent = String(po.value); }; po.addEventListener('input', showPoll); showPoll();
  const sync = () => { imp.disabled = rev.disabled = !show.checked; }; show.addEventListener('change', sync); sync();
  const pw = dl.by[1102], LR = !a.G.online && a.loginRules(); if (pw) { pw.type = 'text'; pw.spellcheck = false; pw.setAttribute('aria-label', 'Your Password'); /* (its letters show: no ES_PASSWORD on 1102) */ pw.autocomplete = 'off'; pw.disabled = !LR; if (LR) { pw.maxLength = LR.prefs ? LR.prefs(a.G) : LR.password; pw.value = a.me().pw || ''; } }
  dl.by[2].addEventListener('click', () => a.closeModal());
  // the remake's own options (Modern conveniences, the tips, temperatures, sounds...): the classic page's window, as the iOS skin's
  // "Remake options…" (the class is the one the test tools know that button by)
  const more = document.createElement('button'); more.type = 'button'; more.className = 'pb ios-bremake'; more.textContent = TL('Remake options…');
  more.setAttribute('style', 'position:absolute;left:12px;top:' + (198 * 1.625) + 'px;width:auto;padding:0 8px;height:23px'); dl.el.append(more);
  more.addEventListener('click', () => { a.closeModal(); a.openPrefs(); });
  dl.by[1].addEventListener('click', () => {
    if (pw && LR && (!LR.keeps || LR.keeps(a.G)) && pw.value !== (a.me().pw || '')) { a.me().pw = pw.value; a.save(); }
    P.sortPlanets = sort.checked; P.showMsgs = show.checked; P.important = imp.checked; P.review = rev.checked; P.hints = hint.checked;
    P.fullAnim = full.checked; P.groupsTogether = grp.checked; P.fleetPaths = paths.checked;
    const bsv = +bs.value, pov = +po.value; P.battleSpeed = O.battleSpeed && bsv === O.battleSpeed.def ? null : bsv; P.poll = O.poll && pov === O.poll.def ? null : pov;
    if (cel.checked !== !!P.celsius) { P.celsius = cel.checked; P.temp = null; }
    a.savePrefs(); a.closeModal(); a.renderPanel(); a.draw();
  });
  showDlg(dl, 'Preferences');
}

// Auto Play Options (dialog 379, shot 292): "Have Computer play for me." / "Just mark me done every turn." / "Mark me done until something
// interesting happens." / "I'll play my own turns, thank you." (the default), "Under auto play, event messages disappear after:" the
// seconds (shot 292: 2) and the bar; Config... (the remake's auto play settings, in place of dialog 380); OK starts it (runAutoPlay).
const AP = { mode: 3, every: 2 };
function autoPlayDialog() {
  const a = A(), dl = W95DLG(379); if (!dl) { a.openAutoPlay(); return; }
  const key = a.G && a.G.opts && a.G.opts.seed; if (AP.game !== key) { AP.game = key; AP.mode = 3; } { const now = a.autoNow(); if (now) AP.mode = { computer: 0, done: 1, until: 2 }[now]; } // (FUN_0047537d: each game opened begins with it off, whatever the file has. The Mac's turns it on by the file, js/skins/mac12/ui.js autoPlay405: p.auto then)
  const R = [1163, 1164, 1165, 1166].map(id => dl.by[id] && dl.by[id].querySelector('input'));
  R.forEach((r, i) => { if (r) { r.name = 'w95ap'; r.checked = i === AP.mode; } });
  // (Config... only for the computer's play: dimmed otherwise, shot 292)
  const cfg = () => { dl.by[1168].disabled = !(R[0] && R[0].checked); }; R.forEach(r => r && r.addEventListener('change', cfg)); cfg();
  const bar = dl.by[1167], out = dl.by[1170]; bar.min = 0; bar.max = 10; bar.step = 1; bar.value = AP.every;
  const show = () => { out.textContent = String(bar.value); }; bar.addEventListener('input', show); show();
  dl.by[1168].addEventListener('click', () => { const under = keepUnder(); a.closeModal(); if (configDialog(() => autoPlayDialog(), under)) return; if (a.openAutoPlaySettings) a.openAutoPlaySettings(() => autoPlayDialog()); });
  dl.by[1].addEventListener('click', () => {
    AP.mode = Math.max(0, R.findIndex(r => r && r.checked)); AP.every = +bar.value;
    a.closeModal(); if (AP.mode === 3 && a.G && !a.G.over) a.setAutoState(1);
    if (AP.mode === 3 || !a.G || a.G.over) return;
    const stop = AP.mode === 2;
    a.runAutoPlay({ turns: Infinity, computer: AP.mode === 0, won: stop, lost: stop, news: stop, every: AP.every, stopButton: !a.keepsAuto() /* (2.0's and 3.0.1's rules keep it in the game) */ });
  });
  showDlg(dl, 'Auto Play Options');
}

// (the page's Auto play… is this dialog with the Windows look: the Options item names the page's command, so the command is laid out here
// and is not left over for the Ho! menu (it had been, under its own name: two Auto Plays))
const prevWindowAP = T.window;
T.window = (name, ...args) => {
  if (name === 'autoplay' && W95ON() && !AP.busy) { AP.busy = true; try { autoPlayDialog(); } finally { AP.busy = false; } return true; }
  return prevWindowAP ? prevWindowAP(name, ...args) : false;
};

// Configure Computer's Auto Play Style (dialog 380, Auto Play's Config...; Jake's capture of 26 Nov, 9.39.19): "Friendly" and "Aggressive" either side
// of scroll bar 1171 (the rules' aggressiveness, rs.autoPlayRange.aggr), "No Defense" and "Dig In" of 1172 (the share of colonies defended, 0 to 100),
// Cancel and OK; OK keeps them (rs.autoPlaySettings), both go back to Auto Play Options. A ruleset without the settings keeps the remake's window.
// (the capture shows Configure over Auto Play, which stays on the screen behind it: the remake has one window at a time, so a still copy of Auto Play
// is kept in its place under Configure)
function keepUnder() { const w = document.querySelector('.w95dlgwin'); if (!w) return null; const r = w.getBoundingClientRect(), c = w.cloneNode(true);
  c.setAttribute('inert', ''); c.setAttribute('aria-hidden', 'true'); c.removeAttribute('role'); Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', margin: '0', pointerEvents: 'none' }); return c; }
function configDialog(back, under) {
  const a = A(), g = a.G, rs = g && H().rules(g); if (!rs || !rs.autoPlaySettings) return false;
  const dl = W95DLG(380); if (!dl) return false;
  const cur = rs.autoPlaySettings(g, a.me()) || { aggr: 0, colDef: 50 }, [lo, hi] = (rs.autoPlayRange || {}).aggr || [0, 10];
  const ag = dl.by[1171], dg = dl.by[1172]; if (!ag || !dg) return false;
  ag.min = lo; ag.max = hi; ag.step = 1; ag.value = cur.aggr; dg.min = 0; dg.max = 100; dg.step = 1; dg.value = cur.colDef;
  ag.setAttribute('aria-label', TL('Friendly') + ' / ' + TL('Aggressive')); dg.setAttribute('aria-label', TL('No Defense') + ' / ' + TL('Dig In'));
  const done = () => { a.closeModal(); if (back) back(); };
  dl.by[1].addEventListener('click', () => { rs.autoPlaySettings(g, a.me(), { aggr: +ag.value, colDef: +dg.value }); a.save(); done(); });
  dl.by[2].addEventListener('click', done);
  const w = showDlg(dl, "Configure Computer's Auto Play Style"); if (under && w && w.parentNode) { w.parentNode.insertBefore(under, w); w.style.position = 'relative'; w.style.zIndex = '1'; }
  return true;
}

// Build / Design Ships (dialog 176, shots 041, 053, 093; BuildDesignShips: FUN_0044d00c sets it up, FUN_00468f83 is its OK). At the left the
// types you have (the owner-drawn list 1016: each type's picture with "Rudolph (1/1) Scout" under it, the one chosen on black); at the top
// the chosen type's picture (1020), its name (1021) and class (1022), "Dev. Cost:", "Pro. Cost:", "Metal Cost:"; then Range, Speed,
// Weapons, Shields and Mini, each "n/max" and its scroll bar (to your technology); a changed design is a new type, its name suggested. At
// the right Savings and Metal with their piles (FUN_00450042: up to 36 coins of bitmap 311, 312 when in debt, in three stacks, one coin
// for each 36th of five times your income, at least $250,000; FUN_00450681: bars of 313, one for each 2,778 metal), Built, In Service,
// "# To Build:" with + and -; Build and Continue, Scap All (the template's spelling: marks the type for scrapping, "Don't Scrap" then),
// Max Out (every bar to its limit), Cancel, OK. Ships are bought at OK or Build and Continue (engine buildShips), not before; Cancel
// buys nothing and makes no type.
function buildDialog(sid) {
  const a = A(), g = a.G, p = a.me(), st = g.stars[sid]; if (!st || st.owner !== a.ME) return false;
  if (H().feature(g, 'buildQueue')) return false; // (the DOS 2.0 queue: the classic window)
  const dl = W95DLG(176); if (!dl) return false;
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => H().canBuildType(g, p, t));
  const K = ['R', 'V', 'W', 'S', 'M'], live = () => p.designs.filter(d => !d.scrapped && types.includes(d.type));
  let spec = null, name = '';
  const same = (d) => d.type === spec.type && d.R === spec.R && d.V === spec.V && d.W === spec.W && d.S === spec.S && d.M === spec.M;
  const pickDesign = (d) => { spec = { type: d.type, R: d.R, V: d.V, W: d.W, S: d.S, M: d.M }; name = d.name; };
  const clampSpec = () => { const L = H().designLimits(g, p, spec.type); for (const k of K) { const lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo); spec[k] = Math.max(lo, Math.min(hi, spec[k] == null ? hi : spec[k])); } if (spec.type === 'satellite') spec.R = 0; };
  const fresh = (type) => { spec = { type }; clampSpec(); const d = live().find(same); name = d ? d.name : H().designName(g, p, type); };
  // (the list runs newest design first. It opens on the design the window last showed when closed with OK or Build and Continue (Mac
  // 4.0.5's BuildDesignShips @f0d8e: the preferences' +0x82, written at OK / Build and Continue, read at the start), else on the newest
  // design (the design count - 1); Windows 4.0.5 the same (FUN_0044ce36 sets the list to it). Kept in this browser, as the program kept
  // it in its preferences file: "ho5.w95.buildType", the design's index in your list. Jake 19 Nov: it had always opened on the first.)
  const L0 = live(); let bt = -1; try { bt = +(localStorage.getItem('ho5.w95.buildType') || -1); } catch (e) {}
  const d0 = p.designs[bt] && L0.includes(p.designs[bt]) ? p.designs[bt] : L0[L0.length - 1];
  if (d0) pickDesign(d0); else fresh(types[0]);
  const keepType = () => { const d = live().find(same); if (d) try { localStorage.setItem('ho5.w95.buildType', String(p.designs.indexOf(d))); } catch (e) {} };
  const lb = dl.by[1016], pic = dl.by[1020], nm = dl.by[1021], cb = dl.by[1022], n = dl.by[1043];
  types.forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = TL(H().TYPES[t].name); cb.append(o); });
  n.value = '0'; n.inputMode = 'numeric';
  const shipCanvas = (d, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const im = shipPicClean(d, a.IMG); if (im) { const sc = Math.min(1, w / im.width, h / im.height); c.getContext('2d').drawImage(im, (w - im.width * sc) / 2, (h - im.height * sc) / 2, im.width * sc, im.height * sc); } return c; };
  const pile = (el, coin, count) => {
    el.innerHTML = ''; const c = document.createElement('canvas'); c.width = 60; c.height = 52; el.append(c); const x = c.getContext('2d'), im0 = a.IMG['w95:b' + coin]; if (!im0 || !im0.width) return;
    // (the program draws these through a mask; the extracted bitmaps have none, so their white is made see-through here)
    const im = document.createElement('canvas'); im.width = im0.width; im.height = im0.height; const ix = im.getContext('2d'); ix.drawImage(im0, 0, 0);
    try { const d = ix.getImageData(0, 0, im.width, im.height); for (let i = 0; i < d.data.length; i += 4) if (d.data[i] > 245 && d.data[i + 1] > 245 && d.data[i + 2] > 245) d.data[i + 3] = 0; ix.putImageData(d, 0, 0); } catch (e) {}
    const nAll = Math.min(36, count), n1 = Math.trunc(nAll / 2), n2 = Math.trunc(nAll / 3), n3 = nAll - n1 - n2, base = 52 - im.height - 9;
    [[n1, 0, 0], [n2, 12, 3], [n3, 23, 6]].forEach(([k, dx, dy]) => { for (let i = 0; i < k; i++) x.drawImage(im, dx, base + dy - 2 * i); });
  };
  const inService = (did) => g.fleets.filter(f => f.owner === a.ME).reduce((t, f) => t + (f.ships[did] || 0), 0);
  const label = (d) => `${d.name} (${d.W}/${d.S}) ${TL(H().TYPES[d.type].name)}`;
  const queued = () => { // (what "# To Build" would cost: the type you have, or the new one with its prototype)
    const want = Math.max(0, Math.trunc(+String(n.value).replace(/[^0-9]/g, '') || 0)); if (!want) return { money: 0, metal: 0 };
    const d = live().find(same) || Object.assign({ built: 0, free: false }, spec), c = H().designCost(g, d);
    const proto = d.built === 0 && !d.free && H().rules(g).paysPrototype(g, p, d) ? c.proto : 0;
    return { money: want * c.money + proto, metal: want * c.metal };
  };
  const draw = () => {
    const ds = live(), cur = ds.find(same) || null;
    lb.innerHTML = ''; lb.classList.add('blist');
    ds.slice().reverse().forEach(d => { const r = document.createElement('div'); r.className = 'br' + (cur && cur.id === d.id ? ' sel' : '') + (d.scrap301 ? ' scrap' : ''); r.setAttribute('role', 'option');
      r.append(shipCanvas(d, 128, 40), span('bl', label(d))); r.addEventListener('click', () => { pickDesign(d); n.value = '0'; draw(); }); lb.append(r); });
    // (FUN_0044de7b: a name wider than its row takes the program's small face, and is centred again)
    requestAnimationFrame(() => { for (const t of lb.querySelectorAll('.br .bl')) if (!t.style.font && t.offsetWidth > t.parentNode.clientWidth + 1) Object.assign(t.style, { font: '10px/13px Arial, sans-serif' }); });
    { const s0 = lb.querySelector(".br.sel"); if (s0 && s0.scrollIntoView) s0.scrollIntoView({ block: "nearest" }); }
    { const sl = lb.querySelector('.br.sel'); if (sl) sl.scrollIntoView({ block: 'nearest' }); }
    pic.innerHTML = ''; const pc = shipCanvas(Object.assign({ name }, spec), 98, 39); pc.style.background = '#000'; pic.append(pc); // (on black: shot 041)
    if (document.activeElement !== nm) nm.value = cur ? cur.name : name; nm.disabled = !!cur;
    cb.value = spec.type;
    const c = H().designCost(g, spec);
    // (Dev. Cost is the prototype's whole price: shot 041, $7,959 for a $1,989 Scout)
    dl.by[1026].textContent = a.money(c.protoTotal != null ? c.protoTotal : (c.proto || 0)); dl.by[1027].textContent = a.money(c.money); dl.by[1028].textContent = a.fmt(c.metal);
    const L = H().designLimits(g, p, spec.type);
    K.forEach((k, i) => { const lo = H().designMin(g, k, spec.type), hi = Math.max(lo, L[k] || lo), bar = dl.by[1034 + i];
      const sat = k === 'R' && spec.type === 'satellite';
      dl.by[1029 + i].textContent = sat ? '0/0' : `${spec[k]}/${hi}`; bar.min = lo; bar.max = hi; bar.value = spec[k]; bar.disabled = sat || hi <= lo; });
    // (Savings and Metal less what "# To Build" will cost, the prototype's price with the first of a type none is built of: Mac 4.0.5's
    // BuildSomeShips / UnbuildSomeShips @f1552 / @f1870 take each ship's price (+0x78 for the first of an unbuilt type, else +0x7c) and
    // metal (+0x80) off the window's money and metal (DAT_00efdc52 / DAT_00efdc4e) as the count changes, and DRAWSHIPMONEYCHIPS redraws
    // the piles; Windows 4.0.5 is the same program)
    const q = queued(), sv = p.savings - q.money, mt = p.metal - q.metal;
    dl.by[1039].textContent = a.fmt(Math.round(sv)); dl.by[1040].textContent = a.fmt(Math.round(mt));
    dl.by[1039].style.color = q.money && sv < 0 ? '#c00' : ''; dl.by[1040].style.color = q.metal && mt < 0 ? '#c00' : '';
    const inc = Math.max(50000, Math.round(H().projected(g, p).income || 0)) * 5;
    pile(dl.by[1047], sv < 0 ? 312 : 311, Math.trunc(Math.abs(sv) / Math.trunc((inc + 35) / 36)) + 1);
    pile(dl.by[1048], 313, Math.trunc(Math.max(0, mt) / 2778) + 1);
    dl.by[1041].textContent = cur ? String(cur.built || 0) : '0'; dl.by[1042].textContent = cur ? String(inService(cur.id)) : '0';
    dl.by[1018].textContent = cur && cur.scrap301 ? "Don't Scrap" : 'Scrap All'; dl.by[1018].disabled = !cur;
  };
  K.forEach((k, i) => dl.by[1034 + i].addEventListener('input', (e) => { spec[k] = +e.target.value; const d = live().find(same); name = d ? d.name : (nm.disabled ? H().designName(g, p, spec.type) : nm.value || H().designName(g, p, spec.type)); draw(); }));
  cb.addEventListener('change', () => { fresh(cb.value); n.value = '0'; draw(); });
  nm.addEventListener('input', () => { name = nm.value.slice(0, 15); });
  dl.by[1045].addEventListener('click', () => { n.value = String(Math.min(999, (+n.value || 0) + 1)); draw(); });
  dl.by[1046].addEventListener('click', () => { n.value = String(Math.max(0, (+n.value || 0) - 1)); draw(); });
  n.addEventListener('input', () => draw());
  dl.by[1017].addEventListener('click', () => { const L = H().designLimits(g, p, spec.type); K.forEach(k => { spec[k] = L[k]; }); clampSpec(); const d = live().find(same); name = d ? d.name : H().designName(g, p, spec.type); draw(); });
  dl.by[1018].addEventListener('click', () => { const d = live().find(same); if (!d) return; const rs = H().rules(g); if (rs.flagScrapDesign) rs.flagScrapDesign(g, p, d, 'command'); a.save(); a.renderPanel(); draw(); });
  const buy = () => {
    const want = Math.max(0, Math.trunc(+String(n.value).replace(/[^0-9]/g, '') || 0)); if (!want) return true;
    let d = live().find(same);
    if (!d) { const lim = H().rules(g).maxDesigns; if (lim && H().liveDesigns(p) >= lim) { a.toast(H().say(g, H().DATA.alerts[15] || 'Your assembly lines are full.')); return false; }
      const sp = Object.assign({}, spec); if (name && name.trim()) sp.name = name.trim(); d = H().findOrCreateDesign(g, p, sp); }
    if (d.scrap301) { a.toast(`${d.name} is marked for scrapping.`); return false; }
    let made = 0; for (let i = 0; i < want; i++) { if (H().buildShips(g, a.ME, sid, d.id, 1)) made++; else break; }
    if (made) a.Sound.play(7006);
    if (made < want) a.toast(made ? `Built ${made} of ${want}: not enough money, metal or people.` : 'Not enough money or metal.');
    n.value = '0'; a.save(); a.renderPanel(); a.draw(); return made === want;
  };
  dl.by[1205].addEventListener('click', () => { buy(); keepType(); draw(); });
  dl.by[1].addEventListener('click', () => { if (buy()) { keepType(); a.closeModal(); } else draw(); });
  dl.by[2].addEventListener('click', () => a.closeModal());
  draw(); showDlg(dl, 'Build/Design Ships');
  return true;
}

// Organize Ships (dialog 347, shot 044; FLTORGCL.CPP, OrganizeFleets as 3.0.1's: FUN_0042b278). Twelve piles of one ship type at the star,
// each its count and the type's picture, three columns of four on black (FUN_0042b05d); drag a pile onto another to move one ship (Shift:
// the whole pile). Group All (FUN_0042aca6): everything into the first pile. Split All (FUN_0042ad1d): each pile of more than
// one that was there gives half to the next empty pile. Divide All (FUN_0042abad): the total over the twelve, a twelfth each (at least one),
// the last pile the rest. Next Type (FUN_0042b921): applies, then the next type at the star. OK applies (the piles become fleets: engine
// splitFleet / mergeFleets, as the Mac 3.0.1 skin's organize), Cancel leaves them.
function organizeDialog(sid, did0) {
  const a = A(), g = a.G;
  const single = (f) => f.owner === a.ME && f.star === sid && f.to == null && !f.sat && Object.keys(f.ships).length === 1;
  const dids = [...new Set(g.fleets.filter(single).map(f => +Object.keys(f.ships)[0]))];
  if (!dids.length) { a.toast('There are no fleets of yours here to organize.'); return; }
  const cf = a.curFleet && a.curFleet(), did = did0 != null && dids.includes(did0) ? did0 : cf && single(cf) ? +Object.keys(cf.ships)[0] : dids[0];
  const d = H().getDesign(g, a.ME, did), fleets = g.fleets.filter(f => single(f) && +Object.keys(f.ships)[0] === did).slice(0, 12);
  const piles = Array.from({ length: 12 }, (_, i) => fleets[i] ? { f: fleets[i], n: fleets[i].ships[did] } : { f: null, n: 0 });
  const dl = W95DLG(347); if (!dl) return;
  const field = dl.by[1065]; field.className = 'od opile';
  // the piles (FUN_0042b05d): twelve cells of 135 x 40 on a 45-pixel pitch, three columns of four (pile i at column i / 4, row i % 4);
  // the ship picture 15 in, the count over the cell's left, centred, smaller from 100 up. A pile is dragged onto another (FUN_0042bcb1 /
  // FUN_0042b952: an outline follows the pointer): one ship moves, the whole pile with Shift (MK_SHIFT). A click on one pile and then
  // another does the same, for fingers.
  let sel = null, drag = null;
  const at = (ev) => { const r = field.getBoundingClientRect(), z = r.width / field.offsetWidth || 1, x = (ev.clientX - r.left) / z, y = (ev.clientY - r.top) / z;
    const c = Math.floor(x / 135), rw = Math.floor(y / 45), i = c * 4 + rw; return x >= 0 && y >= 0 && c < 3 && rw < 4 ? i : -1; };
  const move = (from, to, all) => { if (from === to || to < 0 || to > 11 || !(piles[from].n > 0)) return; const n = all ? piles[from].n : 1; piles[from].n -= n; piles[to].n += n; };
  const draw = () => {
    field.innerHTML = '';
    piles.forEach((p, i) => {
      const c = document.createElement('div'); c.className = 'pl' + (sel && sel.pile === i ? ' on' : ''); c.style.left = (Math.trunc(i / 4) * 135) + 'px'; c.style.top = ((i % 4) * 45) + 'px';
      if (p.n > 0) { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 40; const im = shipPicClean(d, a.IMG); if (im) { const sc = Math.min(1, 120 / im.width, 40 / im.height); cv.getContext('2d').drawImage(im, 0, (40 - im.height * sc) / 2, im.width * sc, im.height * sc); } c.append(cv, span('pn' + (p.n >= 100 ? ' sm' : ''), H().niceNum ? H().niceNum(p.n) : String(p.n))); }
      field.append(c);
    });
  };
  field.addEventListener('pointerdown', (ev) => {
    const i = at(ev); if (i < 0) return;
    if (sel && sel.pile !== i) { move(sel.pile, i, sel.all); sel = null; draw(); return; }
    if (!(piles[i].n > 0)) { sel = null; draw(); return; }
    ev.preventDefault(); try { field.setPointerCapture(ev.pointerId); } catch (e) {}
    const r = field.getBoundingClientRect(), z = r.width / field.offsetWidth || 1;
    const box = document.createElement('i'); box.className = 'pdrag'; box.style.left = (Math.trunc(i / 4) * 135) + 'px'; box.style.top = ((i % 4) * 45) + 'px'; field.append(box);
    drag = { i, all: ev.shiftKey, x0: ev.clientX, y0: ev.clientY, l: Math.trunc(i / 4) * 135, t: (i % 4) * 45, z, box, moved: false };
  });
  field.addEventListener('pointermove', (ev) => { if (!drag) return; const dx = (ev.clientX - drag.x0) / drag.z, dy = (ev.clientY - drag.y0) / drag.z; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.box.style.left = (drag.l + dx) + 'px'; drag.box.style.top = (drag.t + dy) + 'px'; });
  const end = (ev) => { if (!drag) return; const g0 = drag; drag = null; g0.box.remove();
    if (g0.moved) { move(g0.i, at(ev), g0.all); sel = null; } else sel = sel && sel.pile === g0.i && !g0.all ? null : { pile: g0.i, all: g0.all };
    draw(); };
  field.addEventListener('pointerup', end); field.addEventListener('pointercancel', () => { if (drag) { drag.box.remove(); drag = null; } });
  const total = () => piles.reduce((t, p) => t + p.n, 0);
  dl.by[1066].addEventListener('click', () => { const t = total(); piles.forEach((p, i) => { p.n = i ? 0 : t; }); sel = null; draw(); });
  dl.by[1067].addEventListener('click', () => { const had = piles.map(p => p.n > 0); for (let i = 0; i <= 10; i++) { if (piles[i].n > 1 && had[i]) { let j = i + 1; while (j <= 11 && piles[j].n !== 0) j++; if (j > 11) continue; piles[j].n = Math.trunc(piles[i].n / 2); piles[i].n -= piles[j].n; } } sel = null; draw(); });
  dl.by[1068].addEventListener('click', () => { let t = total(); const per = Math.max(1, Math.trunc(t / 12)); for (let i = 0; i < 11; i++) { piles[i].n = Math.min(per, t); t -= piles[i].n; } piles[11].n = Math.max(0, t); sel = null; draw(); });
  const apply = () => {
    const temps = [];
    for (const p of piles) if (p.f && p.n < p.f.ships[did]) { if (p.n === 0) temps.push(p.f); else { const t = H().splitFleet(g, p.f, { [did]: p.f.ships[did] - p.n }); if (t) temps.push(t); } }
    const take = (need) => { let got = null; while (need > 0 && temps.length) { let t = temps[0]; if (t.ships[did] > need) t = H().splitFleet(g, t, { [did]: need }); else temps.shift(); need -= t.ships[did]; if (got) H().mergeFleets(g, got, t); else got = t; } return got; };
    for (const p of piles) if (p.f && p.n > (p.f.ships[did] || 0)) { const t = take(p.n - p.f.ships[did]); if (t) H().mergeFleets(g, p.f, t); }
    for (const p of piles) if (!p.f && p.n > 0) take(p.n);
    a.save(); a.renderPanel(); a.draw();
  };
  dl.by[1].addEventListener('click', () => { apply(); a.closeModal(); });
  dl.by[2].addEventListener('click', () => a.closeModal());
  dl.by[1069].addEventListener('click', () => { apply(); a.closeModal(); const k = dids.indexOf(did); organizeDialog(sid, dids[(k + 1) % dids.length]); });
  draw(); showDlg(dl, 'Organize Ships');
}

// Planet Info (dialog 349, shot 291; FUN_0041e140 fills it, FUN_0041e5b1 draws the picture): a click on the star pane (but on the gauge,
// FUN_0048b262) opens it. The landscape by the planet's warmth against your home's, in tenths of a degree: 1501 and up 1300, 751 up 1301,
// 1 up 1302, -749 up 1303, -1499 up 1304, else 1305 (drawn from 2 pixels in); Gravity, Temperature, Metal and Owner ("you", the owner or
// "No One") under it; at the right Planet Info For:, Info Date: (the year, "Never Explored."), Population:, Battle Date: ("No battles."),
// Ships Built This Turn:, Income:; "unknown" for what you don't know.
function planetInfoDialog(sid) {
  const a = A(), g = a.G, p = a.me(), s = g.stars[sid]; if (!s) return;
  const dl = W95DLG(349); if (!dl) return;
  const yours = s.owner === a.ME, k = yours ? { explored: true, owner: a.ME, g: s.g, t: s.t, metal: s.metal, seen: g.turn } : H().know(g, p, sid);
  const set = (id, t) => { if (dl.by[id]) dl.by[id].textContent = t; };
  ['1082', '1083', '1084', '1085', '1088', '1091'].forEach(id => set(+id, 'unknown'));
  set(1086, s.name); set(1087, 'Never Explored.'); set(1089, 'No battles.'); set(1090, '');
  if (k && k.explored) {
    const t10 = Math.round(10 * (72 + (k.t - p.homeT))), gr = Math.trunc(100 * k.g / Math.max(0.01, p.homeG));
    set(1082, cfmt('%d.%2.2dG', Math.trunc(gr / 100), gr % 100)); set(1083, tempW95(t10)); set(1084, H().niceNum(Math.max(0, Math.round(k.metal || 0))));
    set(1087, String(yours ? g.year : g.year - 10 * Math.max(0, g.turn - (k.seen != null ? k.seen : g.turn))));
    if (k.owner < 0) { set(1085, 'No One'); set(1088, ''); set(1091, ''); }
    else if (k.owner === a.ME) {
      set(1085, 'you'); set(1088, H().niceNum(H().popNum(g, s.pop))); set(1091, '$' + H().niceNum(Math.round(H().planetIncome(g, p, s))));
      set(1090, String((p.spentThisTurn || []).filter(e => e.sid === sid).length));
    } else set(1085, g.players[k.owner] ? g.players[k.owner].name : 'unknown');
    const d10 = Math.round(10 * (k.t - p.homeT)), n = d10 >= 1501 ? 0 : d10 >= 751 ? 1 : d10 >= 1 ? 2 : d10 >= -749 ? 3 : d10 >= -1499 ? 4 : 5;
    const im = a.IMG['w95:b' + (1300 + n)], pc = dl.by[1081];
    if (im && im.src && pc) { pc.style.background = `url("${im.src}") -2px 0 no-repeat`; pc.style.imageRendering = 'pixelated'; }
  }
  const bs = a.lastBattles(sid); if (bs.length) set(1089, String(bs[bs.length - 1].year));
  dl.by[1].addEventListener('click', () => a.closeModal());
  showDlg(dl, 'Planet Info');
}

// About Spaceho (dialog 108, shot 283): the "Version 4" picture in the group box (1007) at the top, the credits (its STATIC at (3, 154)),
// New World Computing's logo (1174 at (152, 155): bitmap 383) and "Licensed to:" (1173 at (4, 226)) in red: the licensee's name, the
// organisation ("Unknown" where there is none, as the program writes it) and "Spaceward Ho! V4.0.5". The licensee as the DOS skin's
// (js/skins/dos/ui.js licensee, Jake's rule): the signed-in account's display name, else the name this browser kept from it, else the
// New Game name; never an e-mail address or a stranger's name.
function licensee95() {
  const ls = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const own = (n, u) => !!n && !/@/.test(n) && n !== 'Guest' && n !== 'Signed in' && (!u || n !== u.email);
  const C = window.HOCLOUD, u = C && C.user; let name = '';
  if (u) { if (!u.anonymous && own(u.name, u)) name = u.name; } else if (!(C && C.known) && own(ls('ho5.cloud.name'))) name = ls('ho5.cloud.name');
  return { name: name || ls('ho5.name'), org: ls('ho5.w31.org') };
}
function aboutDialog() {
  const a = A(), dl = W95DLG(108); if (!dl) { a.openAbout(); return; }
  const gb = dl.by[1007], im = a.IMG['w95:b316'];
  if (gb && im && im.src) { gb.style.background = `#fff url("${im.src}") center / 100% 100% no-repeat`; gb.style.border = '0'; gb.style.imageRendering = 'pixelated'; }
  // the cowboy's animation, as on the splash (FUN_004203d1: the About box's timer runs FUN_0041f840's sequence and sounds over its picture;
  // it had been a still: display audit, 3 Dec 2026)
  if (gb && window.HOTHEME && HOTHEME.title) {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated';
    gb.append(cv);
    if (!HOTHEME.title(cv, a.IMG, a.Sound, () => cv.isConnected)) cv.remove();
  }
  const lg = dl.by[1174], li = a.IMG['w95:b383']; if (lg && li && li.src && !(li.complete && li.naturalWidth)) li.addEventListener('load', () => { if (lg.isConnected) lg.style.backgroundImage = `url("${whiteURL(li)}")`; }, { once: true }); if (lg && li && li.src) { lg.style.background = `url("${whiteURL(li)}") left top / 80px 121px no-repeat`; lg.style.overflow = 'visible'; lg.style.width = '80px'; lg.style.height = '121px'; }
  const L = licensee95(), lic = dl.by[1173];
  if (lic) { lic.innerHTML = ''; lic.classList.add('lic');
    lic.append(span('ll', TL('Licensed to:')), span('lv', [L.name || 'Unknown', L.org || 'Unknown', 'Spaceward Ho! V4.0.5'].join('\n'))); }
  // (no button: a click closes it, shot 283; the credits are cut at the box's foot, not wrapped)
  const cr = dl.el.querySelector('.st.ml'); if (cr) { cr.style.whiteSpace = 'pre'; cr.style.overflow = 'hidden'; }
  dl.el.addEventListener('click', () => a.closeModal()); dl.el.style.cursor = 'default';
  showDlg(dl, 'About Spaceho');
}
const prevWindow = T.window;

// Graph History (dialog 354, shot 078; FUN_0045630d, its icons FUN_0043093f, its graph FUN_00430686 / FUN_004567c8, the record
// FUN_0043b47f). Ten icons (pictures 3110, 3162, 3117, 4011, 4017, 3100-3104; list 646's names), black when chosen, grey c4c4c4
// when not, a white edge right and below, the name at y 34; a click flips one (the choice kept as the preferences' +0xae, none to
// start). Under each a 2-pixel line in its colour (the table at 0x5b1c58); a frame 3 pixels round the row. The graph: white, a 2-pixel
// black frame from 80 in, the axis at a sixth up from the foot, a tick at (74-78, 13); the years every max(100, span / 4) rounded
// to tens, in the text colour last set (the last chosen money line's: shot 078's purple); a line per chosen series, a white one a
// pixel lower first, one point a turn, x = right - 19 - (turns + 1 - turn) * ((width - 80) / 100), y = axis - v * (axis - 13) / max.
// The five money series are bytes against a maximum (100,000 / 50,000 / 100,000 / 10,000 / 1,000,000 to start, raised to the next
// 50,000 above any value, a negative value counting five times), their legends "$%s" "%sM" "$%s" "%sP" "%s" right-aligned at 72,
// a row of 10 each; the techs are the player's standing (6 for each living rival behind, 3 for each level with him, of 6 per
// rival), which is the remake's history's `hx.tr` in hundredths. Income: the record's player +8, the remake's `inc`; Metal `hx.met`;
// Ship Money (+0x10, the savings) `hx.sav`; Population `pop`; Ship Power (FUN_0041adc6) `hx.pw` (engine recordHistory, rs.shipPower): its line
// is empty only for turns recorded before it.
const GRAPH = {
  pics: [3110, 3162, 3117, 4011, 4017, 3100, 3101, 3102, 3103, 3104],
  names: ['Income', 'Metal', 'Ship Money', 'Ship Power', 'Population', 'Range', 'Speed', 'Weapons', 'Shields', 'Mini'],
  ids: [1111, 1084, 1112, 1113, 1088, 1114, 1115, 1116, 1117, 1118],
  colors: ['#91713a', '#de0806', '#4600a6', '#1fb814', '#562c05', '#800000', '#ff6402', '#0000d5', '#404040', '#000000'],
  fmt: ['$%s', '%sM', '$%s', '%sP', '%s'], start: [100000, 50000, 100000, 10000, 1000000],
  get mask() { try { return +localStorage.getItem('ho5.w95.graph') || 0; } catch (e) { return 0; } },
  set mask(v) { try { localStorage.setItem('ho5.w95.graph', String(v)); } catch (e) {} },
};
function graphSeries(g, p) {
  const h = (p.hist || []).filter(e => e && e.y != null); if (!h.length) return null;
  const end = h[h.length - 1].y, first = Math.max(h[0].y, end - 990);
  const rows = h.filter(e => e.y >= first);
  const val = [(e) => (e.hx && e.hx.net != null ? e.hx.net : e.inc), (e) => e.hx && e.hx.met, (e) => e.hx && e.hx.sav, (e) => (e.hx && e.hx.pw != null ? e.hx.pw : null), (e) => e.pop];
  const max = GRAPH.start.slice();
  val.forEach((f, i) => rows.forEach(e => { const v = f(e); if (v == null) return; const m = v < 1 ? v * -5 : v; if (m > max[i]) max[i] = Math.ceil(m / 50000) * 50000; }));
  const pts = [];
  for (let i = 0; i < 10; i++) pts.push(rows.map(e => {
    const b = Math.round((e.y - first) / 10);
    if (i < 5) { const v = val[i](e), q = Math.trunc(max[i] / 127); return [b, v == null || !q ? 0 : Math.max(-128, Math.min(127, Math.trunc(v / q)))]; }
    const t = e.hx && e.hx.tr ? e.hx.tr[i - 5] : null; return [b, t == null ? 0 : t * 127 / 100];
  }));
  return { first, end, n: Math.round((end - first) / 10), max, pts };
}
function graphDialog() {
  const a = A(), g = a.G, dl = W95DLG(354); if (!dl) return false;
  const kfmt = (n) => Math.round(n).toLocaleString('en-US');
  const sr = graphSeries(g, a.me());
  const icons = GRAPH.ids.map((id, i) => {
    const box = dl.by[id]; box.classList.add('gi'); box.setAttribute('role', 'button'); box.tabIndex = 0; box.title = TL(GRAPH.names[i]);
    const im = a.IMG['w95:b' + GRAPH.pics[i]]; const pic = document.createElement('i'); pic.className = 'gp'; if (im && im.src) pic.style.backgroundImage = `url("${im.src}")`;
    box.append(pic, span('gn', TL(GRAPH.names[i])));
    if (pageLang() !== 'en') requestAnimationFrame(() => { const n = box.querySelector('.gn'), W = box.clientWidth; if (!n || !W) return; n.style.whiteSpace = 'nowrap'; const r = document.createRange(); r.selectNodeContents(n); const z = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1, w = r.getBoundingClientRect().width / z; if (w > W - 2) Object.assign(n.style, { width: `${Math.ceil(w)}px`, marginLeft: `${(W - w) / 2}px`, marginRight: `${(W - w) / 2}px`, transform: `scaleX(${((W - 2) / w).toFixed(3)})` }); });
    const flip = () => { GRAPH.mask = GRAPH.mask ^ (1 << i); paint(); };
    box.addEventListener('click', flip); box.addEventListener('keydown', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); flip(); } });
    return box;
  });
  const gc = dl.by[1119], cv = document.createElement('canvas'); cv.className = 'gcv'; dl.el.append(cv);
  const paint = () => {
    const m = GRAPH.mask; icons.forEach((b, i) => { b.classList.toggle('on', !!(m & (1 << i))); b.setAttribute('aria-pressed', m & (1 << i) ? 'true' : 'false'); });
    const dpr = window.devicePixelRatio || 1, cw = parseFloat(dl.el.style.width), ch = parseFloat(dl.el.style.height);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, cw, ch);
    const ox = parseFloat(gc.style.left), oy = parseFloat(gc.style.top), w = parseFloat(gc.style.width), h = parseFloat(gc.style.height);
    const L = ox, T0 = oy, R = ox + w, B = oy + h;
    // the frame round the icons, their lines
    const r0 = icons[0], r9 = icons[9], rx = (e) => parseFloat(e.style.left), ry = (e) => parseFloat(e.style.top);
    x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(Math.round(rx(r0)) - 3 + 0.5, Math.round(ry(r0)) - 3 + 0.5, Math.round(rx(r9) + parseFloat(r9.style.width) - rx(r0)) + 5, Math.round(parseFloat(r0.style.height)) + 5);
    icons.forEach((b, i) => { const l = rx(b), t = ry(b) + parseFloat(b.style.height); x.strokeStyle = GRAPH.colors[i]; x.lineWidth = 2; x.beginPath(); x.moveTo(Math.round(l) + 2, Math.round(t) + 6); x.lineTo(Math.round(l + parseFloat(b.style.width)) - 2, Math.round(t) + 6); x.stroke(); });
    // the graph
    x.fillStyle = '#fff'; x.fillRect(L + 80, T0, w - 80, h); x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(L + 81, T0 + 1, w - 82, h - 2);
    const d0 = Math.round(B - h / 6), cH = d0 - T0 - 13, col = Math.trunc((w - 80) / 100);
    x.beginPath(); x.moveTo(L + 80, d0); x.lineTo(R, d0); x.moveTo(L + 78, T0 + 13); x.lineTo(L + 74, T0 + 13); x.stroke();
    x.font = '11px "MS Sans Serif", "Microsoft Sans Serif", Arial, sans-serif'; x.textBaseline = 'top';
    let ink = '#000';
    if (sr) for (let e = 0; e < 5; e++) if (m & (1 << e)) { ink = GRAPH.colors[e]; x.fillStyle = ink; x.textAlign = 'right'; x.fillText(cfmt(TL(GRAPH.fmt[e]), kfmt(sr.max[e])), L + 72, T0 + e * 10 - 5); }
    if (sr) {
      let step = Math.trunc((sr.end - sr.first) / 4); if (step < 101) step = 100; step -= step % 10;
      x.fillStyle = ink; x.strokeStyle = '#000'; x.lineWidth = 1; x.textAlign = 'center';
      for (let y = sr.first; y <= sr.end; y += step) { const px = R - 20 - (Math.trunc((sr.end - y) / 10) + 1) * col; x.beginPath(); x.moveTo(px + 0.5, d0 - 2); x.lineTo(px + 0.5, d0 + 2); x.stroke(); x.fillText(String(y), px, d0 + 4); }
      for (let i = 0; i < 10; i++) {
        if (!(m & (1 << i))) continue;
        const mx = 127; // (the techs kept in hundredths of 127: their own maximum is the whole span)
        for (const [pen, dy] of [['#fff', 1], [GRAPH.colors[i], 0]]) {
          x.strokeStyle = pen; x.lineWidth = 2; x.beginPath(); let on = false;
          for (const [b, v] of sr.pts[i]) { if (!(v > 0)) continue; const px = R - (sr.n + 1 - b) * col - 19, py = d0 - Math.trunc(v * cH / mx) + dy; if (!on) { x.moveTo(px, py); on = true; } else x.lineTo(px, py); }
          x.stroke();
        }
      }
    }
  };
  dl.by[1].addEventListener('click', () => a.closeModal());
  showDlg(dl, TL('Graph History...').replace(/\.\.\.$/, '')); paint();
  return true;
}


// Send Message (dialog 365, shot 085; FUN_0049a4b0's class: Erase FUN_0049a77d, Send FUN_0049a7cb, the steps FUN_0049b001 /
// FUN_0049a8e1, clicks FUN_0049b64a). The message is built a step at a time, the remake's own steps (rules.cannedChat, 'steps'):
// To Whom? (the other players still in, their faces, then Everyone (picture 1402) and, with alliances, Your Allies and Your Buddies
// (2021)), Saying What? (pictures 10000-10014), then what the line needs (Which Star? / Who? / Where?: stars as the map draws them,
// players' faces). The heading (1156) is list 771's line for the step, written as the program writes it ("Send MessageTo Whom?",
// shot 085). The choices sit in the big box (control 1148), 60-pixel cells five a row, the picture at (14, 2), the name centred
// under it at 30, the cell black with white words while pressed; what is chosen stacks in the narrow box (1154): a click there goes
// back to that step. Text Msg. shows MessageText (25 letters, a beep beyond). Send sends and starts again; Erase starts again;
// Done closes. Erase is dimmed until a step is taken, Send until the message is whole.
function sendDialog() {
  const a = A(), g = a.G, C = H().rules(g).cannedChat; if (!C || C.style !== 'steps') return false;
  const dl = W95DLG(365); if (!dl) return false;
  const big = dl.by[1148], col = dl.by[1154], head = dl.by[1156], txt = dl.by[1158], txtL = dl.by[1157];
  [big, col].forEach(b => { b.classList.add('sgrid'); b.textContent = ''; });
  const facePic = (o) => { const p = g.players[o]; if (!p) return 1402; return o === a.ME ? (p.female ? 1905 : 1405) : (p.female ? 2500 : 2000) + ((p.face || 0) % 20); };
  const starPic = (sid) => { try { const l = a.starLook(sid); const im = l && (l.pic || a.IMG[l.base]); return im && im.src ? im.src : null; } catch (e) { return null; } };
  const picSrc = (n) => { const im = a.IMG['w95:b' + n]; return im && im.src ? im.src : null; };
  let to = null, act = null, parts = [];
  const steps = () => { const ps = act != null ? C.actions[act].parts : []; return 2 + ps.length; };
  const stepNow = () => (to == null ? 0 : act == null ? 1 : 2 + parts.length);
  const done = () => to != null && act != null && parts.length >= C.actions[act].parts.filter(q => q[1] !== 'text').length;
  const isText = () => act != null && C.actions[act].parts.some(q => q[1] === 'text');
  const items = (k) => {
    if (k === 0) return C.to(g, a.ME).filter(o => !o[2]).map(([v, l]) => ({ v, l: typeof v === 'number' ? l : TL(l), src: typeof v === 'number' ? picSrc(facePic(v)) : picSrc(v === 'all' ? 1402 : 2021) }));
    if (k === 1) return C.actions.map((x, i) => ({ v: i, l: TL(x.label), src: picSrc(10000 + i) }));
    const pt = C.actions[act].parts[k - 2]; if (!pt || pt[1] === 'text') return [];
    return C.list(g, a.ME, pt[1], a.UI.sel).filter(o => !o[2]).map(([v, l]) => ({ v, l, src: pt[1] === 'players' ? picSrc(facePic(v)) : starPic(v) }));
  };
  const cell = (it, onPick) => {
    const c = document.createElement('div'); c.className = 'scell'; c.setAttribute('role', 'button'); c.tabIndex = 0; c.title = it.l;
    const i = document.createElement('i'); i.className = 'sp'; if (it.src) i.style.backgroundImage = `url("${it.src}")`;
    c.append(i, span('sl', it.l));
    c.addEventListener('pointerdown', () => c.classList.add('down'));
    ['pointerleave', 'pointercancel'].forEach(t => c.addEventListener(t, () => c.classList.remove('down')));
    c.addEventListener('click', () => { c.classList.remove('down'); onPick(); });
    c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onPick(); } });
    return c;
  };
  const chosen = () => { const out = []; if (to != null) out.push(items(0).find(x => x.v === to)); if (act != null) out.push(items(1)[act]); parts.forEach((v, j) => { const it = items(2 + j).find(x => x.v === v); out.push(it || { v, l: String(v) }); }); return out.filter(Boolean); };
  const back = (k) => { if (k <= 0) { to = null; act = null; parts = []; } else if (k === 1) { act = null; parts = []; } else parts = parts.slice(0, k - 2); draw(); };
  const draw = () => {
    const k = stepNow(), whole = done();
    big.textContent = ''; col.textContent = '';
    if (!whole) items(k).slice(0, 20).forEach(it => big.append(cell(it, () => { if (k === 0) to = it.v; else if (k === 1) act = it.v; else parts.push(it.v); draw(); })));
    chosen().forEach((it, j) => col.append(cell(it, () => back(j))));
    const P = k === 0 ? C.prompts[0] : k === 1 ? C.prompts[1] : !whole && act != null ? C.actions[act].parts[k - 2][0] : '';
    head.textContent = pageLang() !== 'en' && P === 'Send Message\nTo Whom?' ? TL('Send Message To Whom?') : TL(P).replace(/\n/g, '');
    const t = whole && isText(); txt.style.visibility = t ? 'visible' : 'hidden'; txtL.classList.toggle('dim', !t);
    dl.by[1151].disabled = k === 0; dl.by[1150].disabled = !whole;
    if (t) txt.focus();
  };
  txt.maxLength = 80; txt.addEventListener('input', () => { if (txt.value.length > 25) { txt.value = txt.value.slice(0, 25); try { a.beep(); } catch (e) {} } });
  dl.by[1151].addEventListener('click', () => back(0));
  dl.by[1150].addEventListener('click', () => {
    if (!done()) return;
    const v = parts.slice(); if (isText()) v.text = txt.value;
    const r = H().sendCanned(g, a.ME, C.make(g, a.ME, to, act, v));
    if (r === 'limit') { w95Note(TL('Sorry, you can only send ten messages per turn.')); return; }
    if (r === 'ok') { try { a.Sound.play(5000); } catch (e) {} a.save(); }
    txt.value = ''; back(0);
  });
  dl.by[1].addEventListener('click', () => a.closeModal());
  showDlg(dl, TL('Send Message')); draw();
  return true;
}
const w95Note = (t) => { const a = A(); if (a.toast) a.toast(t); else window.alert(t); };


// Help Topics (shot 284): Windows Help's own window over HOHELP.HLP, "Help Topics: HoHelp". Contents: "Click a book, and then click Open.
// Or click another tab, such as Index." over the books of HOHELP.CNT (a closed book opens to its topics, an open one closes; a topic opens
// its page), Open / Print... / Cancel. Index: every topic, A to Z, narrowed as you type its first letters. Find: the topics whose words
// hold all you type. The pages are the remake's copy of HOHELP.HLP (assets/manuals/4.0.5, tools/extract/hlp.py) in the game's
// language; the list is read from that copy's own contents page, so it follows its language. Print... is dimmed.
const HELPT = { cache: {}, text: {} };
function helpBase() { const M = window.HOMANUALS || {}, e = M['405'] || {}, lang = (window.HOUI && HOUI.lang) || 'en', u = (e[lang] || e.en || ['assets/manuals/4.0.5/index.html'])[0]; return u.replace(/index\.html$/, ''); }
async function helpBooks(base) {
  if (HELPT.cache[base]) return HELPT.cache[base];
  const html = await (await fetch(base + 'index.html')).text(), d = new DOMParser().parseFromString(html, 'text/html');
  // the books are the first list's (HOHELP.CNT's 13, shot 284); the help copy's "Other topics" (pop-ups the .CNT doesn't list) are found
  // through Index and Find only (they had shown as five more books: Jake, 23 Nov)
  const lists = [...d.querySelectorAll('ul.contents')], link = (x) => ({ t: x.textContent.trim(), u: base + x.getAttribute('href') });
  const books = lists.length ? [...lists[0].querySelectorAll(':scope > li')].map(li => ({ t: (li.querySelector(':scope > b') || li).textContent.trim(), topics: [...li.querySelectorAll('a')].map(link) })) : [];
  books.extra = lists.slice(1).flatMap(l => [...l.querySelectorAll('a')].map(link));
  return (HELPT.cache[base] = books);
}
// a help page's own words: its <main> without the copy's Contents link and footer
function helpMain(d) { const m = (d.querySelector('main') || d.body).cloneNode(true); m.querySelectorAll('nav, footer, script').forEach(e => e.remove()); return m; }
// The page itself (Jake's capture of 26 Nov, 9.32.17): Windows Help's own window, "HoHelp", 472 x 442, its menu (File, Edit, Bookmark, Options,
// Help: the remake's are inert), the buttons Help Topics, Back, Print, << and >> (the browse sequence: the books' pages in order; a page no
// book lists, as the capture's, has neither), and the page on grey: its title in bold, then its words. A link goes to its page in the
// same window; Back returns.
function helpViewer(u0, books) {
  const a = A(), seq = (books || []).flatMap(b => b.topics).map(t => t.u), hist = [];
  const box = document.createElement('div'); box.className = 'w95msg w95hv';
  box.innerHTML = '<div class="mcap"><span>HoHelp</span><i class="mn"></i><i class="mx"></i><i class="x"></i></div><div class="hvmenu"></div><div class="hvbar"></div><div class="hvpage" tabindex="0"></div>';
  box.querySelector('.mcap span').textContent = TL('HoHelp');
  ['File', 'Edit', 'Bookmark', 'Options', 'Help'].forEach(t => { const m = document.createElement('span'); accText(m, t); box.querySelector('.hvmenu').append(m); });
  const page = box.querySelector('.hvpage'), bar = box.querySelector('.hvbar');
  const bt = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pb'; accText(b, t); b.addEventListener('click', fn); bar.append(b); return b; };
  let cur = null;
  const show = async (u, back) => {
    if (cur && !back) hist.push(cur); cur = u;
    let d; try { d = new DOMParser().parseFromString(await (await fetch(u)).text(), 'text/html'); } catch (e) { page.textContent = TL('The help could not be read.'); return; }
    const m = helpMain(d), here = new URL(u, location.href);
    m.querySelectorAll('[src]').forEach(e => e.setAttribute('src', new URL(e.getAttribute('src'), here).href));
    m.querySelectorAll('a[href]').forEach(l => { const to = new URL(l.getAttribute('href'), here); l.addEventListener('click', (ev) => { if (to.origin === location.origin && /\.html$/.test(to.pathname)) { ev.preventDefault(); show(to.href); } }); });
    page.innerHTML = ''; page.append(...m.childNodes); page.scrollTop = 0;
    const i = seq.indexOf(new URL(u, location.href).href) >= 0 ? seq.indexOf(new URL(u, location.href).href) : seq.indexOf(u);
    bk.disabled = !hist.length; pv.disabled = i <= 0; nx.disabled = i < 0 || i >= seq.length - 1;
  };
  bt('Help Topics', () => { a.closeModal(); helpTopics(); });
  const bk = bt('Back', () => { if (hist.length) show(hist.pop(), true); });
  bt('Print', () => { const w = window.open('', '_blank'); if (w) { w.document.write('<!doctype html><meta charset="utf-8"><title>HoHelp</title>' + page.innerHTML); w.document.close(); w.print(); } });
  const step = (k) => { const i = seq.indexOf(cur); if (i >= 0 && seq[i + k]) show(seq[i + k]); };
  const pv = bt('<<', () => step(-1)), nx = bt('>>', () => step(1));
  box.querySelector('.x').addEventListener('click', () => a.closeModal());
  a.modal('', box, { cls: 'w95msgwin w95hvwin', label: 'HoHelp' });
  show(u0); page.focus();
  return true;
}
function helpTopics() {
  // (Jake's captures of 26 Nov, 9.32.05-9.32.12: the window keeps one size, 440 x 442, on every tab. Contents: the lead line and the books.
  // Index: "1 Type the first few letters of the word you're looking for.", a box, "2 Click the index entry you want, and then click Display.",
  // the entries A to Z as plain words (typing moves to the first that starts so; nothing is hidden). Find: "1 Type the word(s) you want to
  // find" over a box, "2 Select some matching words to narrow your search" over the words (all picked, in navy), "3 Click a topic, then click
  // Display" over the topics with a check box each, "N Topics Found" and "All words, Begin, Auto, Pause" under them, and Clear, Options...,
  // Find Similar... (dimmed), Find Now (dimmed) and Rebuild... down the right. Index and Find say Display, Contents Open.)
  const a = A(), base = helpBase();
  const box = document.createElement('div'); box.className = 'w95msg w95help';
  box.innerHTML = '<div class="mcap"><span></span><i class="q">?</i><i class="x"></i></div><div class="htabs" role="tablist"></div><div class="hpane"></div><div class="hbtns"></div>';
  box.querySelector('.mcap span').textContent = TL('Help Topics: HoHelp');
  const tabs = box.querySelector('.htabs'), pane = box.querySelector('.hpane');
  const mk = (t, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pb' + (cls ? ' ' + cls : ''); b.textContent = TL(t); if (fn) b.addEventListener('click', fn); return b; };
  const put = (e, x, y, w, h) => { Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px' }); if (w) e.style.width = w + 'px'; if (h) e.style.height = h + 'px'; pane.append(e); return e; };
  const lab = (t, x, y) => { const p = document.createElement('div'); p.className = 'hlab'; p.textContent = t; return put(p, x, y); };
  const lst = (cls, x, y, w, h) => { const l = document.createElement('div'); l.className = 'hlist ' + cls; l.setAttribute('role', 'listbox'); l.tabIndex = 0; l.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); openSel(); } }); return put(l, x, y, w, h); };
  let tab = 'contents', open = {}, sel = null, books = [], q = '', wordPick = null;
  const go = (u) => { a.closeModal(); helpViewer(u, books); };
  const openSel = () => { if (!sel) return; if (sel.book != null) { open[sel.book] = !open[sel.book]; draw(); } else go(sel.u); };
  const row = (list, cls, text, data, depth) => { const r = document.createElement('div'); r.className = 'hrow ' + cls + (sel && sel.key === data.key ? ' sel' : ''); r.style.paddingLeft = (2 + 18 * depth) + 'px'; r.setAttribute('role', 'option');
    const i = document.createElement('i'); i.className = 'hic'; r.append(i, span('ht', text));
    r.addEventListener('click', () => { sel = data; draw(); }); r.addEventListener('dblclick', () => { sel = data; openSel(); }); list.append(r); return r; };
  const all = () => { const seen = new Set(); return books.flatMap(b => b.topics).concat(books.extra || []).filter(t => !seen.has(t.t) && seen.add(t.t)).sort((x, y) => x.t.localeCompare(y.t)); };
  const box1 = (y, w, x) => { const f = document.createElement('input'); f.type = 'text'; f.value = q; f.addEventListener('input', () => { q = f.value; sel = null; wordPick = null; draw(true); }); return put(f, x || 18, y, w); };
  const draw = (keepFocus) => {
    const had = keepFocus && pane.querySelector('input'), pos = had ? had.selectionStart : 0;
    [...tabs.children].forEach(c => c.classList.toggle('on', c.dataset.t === tab));
    pane.innerHTML = '';
    if (tab === 'contents') {
      lab(TL('Click a book, and then click Open. Or click another tab, such as Index.'), 18, 24);
      const L = lst('', 20, 51, 374, 273);
      books.forEach((b, i) => { row(L, open[i] ? 'bk open' : 'bk', b.t, { key: 'b' + i, book: i }, 0); if (open[i]) b.topics.forEach((t, j) => row(L, 'pg', t.t, { key: 'p' + i + '.' + j, u: t.u }, 1)); });
    } else if (tab === 'index') {
      lab('1  ' + TL('Type the first few letters of the word you\'re looking for.'), 18, 24); const f = box1(45, 358, 30);
      lab('2  ' + TL('Click the index entry you want, and then click Display.'), 18, 74);
      const L = lst('plain', 30, 92, 358, 224), ts = all(), lq = q.toLowerCase().trim();
      const hit = lq ? ts.findIndex(t => t.t.toLowerCase().startsWith(lq)) : -1;
      if (hit >= 0 && (!sel || sel.auto)) sel = { key: 'i' + hit, u: ts[hit].u, auto: true };
      ts.forEach((t, k) => { const r = row(L, 'pg', t.t, { key: 'i' + k, u: t.u }, 0); if (sel && sel.key === 'i' + k) setTimeout(() => r.scrollIntoView({ block: 'nearest' }), 0); });
      if (had) { f.focus(); f.setSelectionRange(pos, pos); }
    } else {
      lab('1  ' + TL('Type the word(s) you want to find'), 18, 18); const f = box1(37, 290);
      lab('2  ' + TL('Select some matching words to narrow your search'), 18, 67);
      const ws = q.toLowerCase().split(/\s+/).filter(Boolean), last = ws[ws.length - 1] || '';
      const words = [...new Set(Object.values(HELPT.words || {}).flat())].filter(w => !last || w.toLowerCase().startsWith(last)).sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase()) || (x < y ? 1 : -1));
      const W = lst('words', 18, 83, 290, 90);
      words.slice(0, 400).forEach(w => { const r = document.createElement('div'); r.className = 'hrow wd' + (wordPick == null || wordPick === w ? ' on' : ''); r.textContent = w; r.addEventListener('click', () => { wordPick = wordPick === w ? null : w; sel = null; draw(); }); W.append(r); });
      lab('3  ' + TL('Click a topic, then click Display'), 18, 188);
      const has = (t, w) => (' ' + (HELPT.text[t.u] || '') + ' ' + t.t.toLowerCase()).includes(w);
      let ts = all();
      if (wordPick) ts = ts.filter(t => has(t, wordPick.toLowerCase())); else if (ws.length) ts = ts.filter(t => ws.every(w => has(t, w)));
      if (!sel && ts.length) sel = { key: 'f0', u: ts[0].u };
      const L = lst('checks', 18, 204, 390, 92);
      ts.forEach((t, k) => row(L, 'pg', t.t, { key: 'f' + k, u: t.u }, 0));
      const st = (t, x, w) => { const d = document.createElement('div'); d.className = 'hstat'; d.textContent = t; put(d, x, 310, w, 19); };
      st(cfmt(TL('%d Topics Found'), ts.length), 18, 187); st(TL('All words, Begin, Auto, Pause'), 216, 191);
      [['Clear', 34, () => { q = ''; wordPick = null; sel = null; draw(); }], ['Options...', 64], ['Find Similar...', 93, null, true], ['Find Now', 123, null, true], ['Rebuild...', 152]]
        .forEach(([t, y, fn, dim]) => { const b = mk(t, fn); b.disabled = !!dim; accText(b, t); put(b, 318, y, 82, 23); });
      if (had) { f.focus(); f.setSelectionRange(pos, pos); }
    }
    const ob = box.querySelector('.hbtns .op'); if (ob) accText(ob, tab !== 'contents' ? 'Display' : sel && sel.book != null && open[sel.book] ? 'Close' : sel && sel.book == null ? 'Display' : 'Open');
  };
  ['Contents', 'Index', 'Find'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'htab'; b.dataset.t = t.toLowerCase(); b.textContent = TL(t); b.setAttribute('role', 'tab');
    b.addEventListener('click', async () => { tab = t.toLowerCase(); sel = null; q = ''; wordPick = null; if (tab === 'find') await helpText(); draw(); const f = pane.querySelector('input'); if (f) f.focus(); }); tabs.append(b); });
  const helpText = async () => { await Promise.all(all().filter(t => HELPT.text[t.u] == null).map(async t => { try { const h = await (await fetch(t.u)).text(); const tx = helpMain(new DOMParser().parseFromString(h, 'text/html')).textContent; (HELPT.raw = HELPT.raw || {})[t.u] = tx; HELPT.text[t.u] = tx.toLowerCase(); } catch (e) { HELPT.text[t.u] = ''; } }));
    HELPT.words = HELPT.words || {}; all().forEach(t => { if (!HELPT.words[t.u]) HELPT.words[t.u] = [...new Set(((HELPT.raw || {})[t.u] || HELPT.text[t.u] || '').match(/[A-Za-zÀ-ÿ]+(?:'[A-Za-zÀ-ÿ]+)*/g) || [])].filter(w => w.length > 0); }); };
  const pr = mk('Print...'); pr.disabled = true; accText(pr, 'Print...'); // (shot 284: Open's O and Print's P underlined, Cancel and the tabs not)
  box.querySelector('.hbtns').append(mk('Open', openSel, 'op def'), pr, mk('Cancel', () => a.closeModal()));
  box.querySelector('.x').addEventListener('click', () => a.closeModal());
  a.modal('', box, { cls: 'w95msgwin w95helpwin', label: 'Help Topics' });
  helpBooks(base).then(b => { books = b; if (!sel && books.length) sel = { key: 'b0', book: 0 }; draw(); }) /* (the first book chosen as it opens: shot 284) */.catch(() => { pane.textContent = TL('The help could not be read.'); });
  draw();
  return true;
}

// Show Skills (dialog 353, FUN_00456202; shot 077): a list box, each player's name and, at a tab stop of 70 units (105 pixels), their skill, in the players' own
// order; under it the computers' intelligence (1110), its label wrapped by the template's width so that only "Computer" shows.
function skillsDialog() {
  const a = A(), dl = W95DLG(353); if (!dl || !a.skillList) return false;
  dl.by[1108].classList.add('sk95l'); const L = dl.by[1108], { rows, iq } = a.skillList(), en = ((a.G.opts || {}).lang || 'en') === 'en';
  rows.forEach(([n, k]) => { const r = document.createElement('div'); r.className = 'sk95'; r.setAttribute('role', 'option'); r.append(span('', n), span('', k)); L.append(r); });
  dl.by[1110].textContent = iq;
  const lb = dl.by['Computer Intelligence:']; if (lb && en) lb.textContent = 'Computer';
  dl.by[1].addEventListener('click', () => a.closeModal());
  showDlg(dl, 'List of all players and their skill levels:');
  return true;
}

T.window = (name, ...args) => {
  if (W95ON()) { if (name === 'fleets') return fleetsDialog(); if (name === 'stars') return starsDialog(); if (name === 'surrender' && surrenderDialog()) return true; if (name === 'give') return giveDialog(); if (name === 'players') return graphDialog(); if (name === 'skills') return skillsDialog(); if (name === 'chat' && sendDialog()) return true; if (name === 'build' && buildDialog(args[0])) return true; }
  return prevWindow ? prevWindow(name, ...args) : false;
};


// Radical Research (dialog 348, FUN_00471587 / FUN_0047a6f8; Jake's captures of 26 Nov, 9.44.36-9.44.51): "You can cancel one research program:"
// in bold (1080), the four programs one a row, each its picture (1070-1073: bitmap 3105) and its words (1076-1079); a click picks the one to
// cancel, which shows bitmap 4023 and its words struck through the whole line (another click picks another, or the same one again un-picks it); OK
// cancels it (rs.radicalHand.discard), or nothing when none is picked.
function radicalDialog() {
  const a = A(), g = a.G, RH = g && H().rules(g).radicalHand; if (!RH || g.over) return false;
  const cards = RH.cards(g, a.me()); if (!cards.length) return false;
  const dl = W95DLG(348); if (!dl) return false;
  // (the program sets its words in a larger face than the template's 8 points: the capture's lines are a sixth wider, 10 points, 13 px)
  [1080, 1076, 1077, 1078, 1079].forEach(id => { if (dl.by[id]) { dl.by[id].style.fontSize = '13px'; dl.by[id].style.lineHeight = '16px'; dl.by[id].style.whiteSpace = 'nowrap'; } });
  if (dl.by[1080]) dl.by[1080].style.fontWeight = 'bold';
  let pick = -1;
  const pic = (n) => { const im = a.IMG['w95:b' + n]; return im && im.src ? `url("${im.src}") left top / 32px 32px no-repeat` : ''; };
  const rows = [0, 1, 2, 3].map(i => ({ p: dl.by[1070 + i], t: dl.by[1076 + i], c: cards[i] }));
  const paint = () => rows.forEach((r, i) => { if (!r.p || !r.t) return; r.p.style.background = r.c ? pic(i === pick ? 4023 : 3105) : ''; r.p.style.width = r.p.style.height = '32px';
    r.t.textContent = r.c ? H().say(g, r.c.text) : ''; r.t.classList.toggle('w95cut', i === pick); });
  rows.forEach((r, i) => { if (!r.c) return; [r.p, r.t].forEach(e => { if (!e) return; e.style.cursor = 'pointer'; e.setAttribute('role', 'button'); e.addEventListener('click', () => { pick = pick === i ? -1 : i; paint(); }); }); });
  paint(); dl.by[1].dataset.timed = 1;
  dl.by[1].addEventListener('click', () => { if (pick >= 0 && cards[pick]) { RH.discard(g, a.me(), cards[pick].id); a.save(); } a.closeModal(); });
  showDlg(dl, TL('You can cancel one research program:'));
  return true;
}
const prevWindowR = T.window;
// ('group': a double tap on a fleet in the list, which opened the remake's window: 26 Dec 2026)
T.window = (name, ...args) => ((name === 'group' && W95ON() && (organizeDialog(args[0]), true)) || (name === 'radical' && W95ON() && radicalDialog()) || (prevWindowR ? prevWindowR(name, ...args) : false));

// ---------- start-up (unit 9): the splash as dialog 315 (shot 001) ----------
// 231 x 251 units: the picture (control 1051, 231 x 149 at the top: the "Version 4" animation, js/skins/w95/ui.js title), the credits
// (its STATIC at (4, 154)), New World Computing's logo (control 1174 at (159, 152): bitmap 383), and Open Game, New Game and Quit along
// the foot (Quit, the default, can't close a web page: dimmed). The remake's own title-screen choices stay outside it.
const CREDITS = 'Written by Peter Commons\nArt by Howard Vives and Bob Van de Walle\nSounds by Mark Madeley and Guy Vardaman\nWindows programming by Paul Toth\nCopyright 1991-1996 by Delta Tao Software, Inc.\n760 Harvard Avenue Sunnyvale, CA 94087';
function splash315(doc) {
  const sp = doc.querySelector('#titlescreen .tsplash'), body = sp && sp.querySelector('.wbody'); if (!body || sp.classList.contains('w95splash')) return;
  sp.classList.add('w95splash');
  const cred = doc.createElement('div'); cred.className = 'w95cred'; cred.textContent = TL(CREDITS);
  const logo = doc.createElement('i'); logo.className = 'w95logo';
  const row = doc.createElement('div'); row.className = 'w95btns';
  const o = doc.querySelector('#tcont'), n = doc.querySelector('#tnew');
  const q = doc.createElement('button'); q.type = 'button'; q.className = 'w95quit'; q.textContent = TL('Quit'); q.disabled = true; q.title = 'A web page can’t close itself';
  if (o) { o.textContent = TL('Open Game'); row.append(o); } if (n) { n.textContent = TL('New Game'); row.append(n); } row.append(q);
  body.append(cred, logo, row);
}
const prevTitle = T.title;
T.title = (frame, IMG, Sound, alive) => {
  const r = prevTitle ? prevTitle(frame, IMG, Sound, alive) : false;
  const lg = document.querySelector('#titlescreen .w95logo'), im = IMG && IMG['w95:b383'];
  const setLogo = () => { if (lg && im && im.src) lg.style.backgroundImage = `url("${whiteURL(im)}")`; }; setLogo();
  if (im && !(im.complete && im.naturalWidth)) im.addEventListener('load', setLogo, { once: true }); // (made before the picture had loaded, its white stayed) // (all its white see-through: shot 001's globe shows the grey)
  return r;
};


// ---------- battles (unit 10): DoOneBattle's window (FUN_00422339 with its "show" flag; the dialog FUN_00418b96 makes, template 346) ----------
// As shots 094-281 show it and the code draws it, the Mac 3.0.1 window's layout (the same program, ported: js/skins/mac12/ui.js battleWindow
// is this one's model): a black field 499 x 302; in white Arial semibold (FUN_00488fc9) "Summary of battle" / "at %s in %d:" (the 0x439 list,
// items 2 and 3) at (155, 1) and the line under; each side's face (yours 1405 / 1905, a computer's 2000 / 2500 + face) at (25, 2) for you and
// (300, 2) for the other, the name at (x + 67, 22); the groups (CalcOneGroup's) in a column under each, 53 apart, the ship's picture
// (T.shipPic) and the group's words under it; "Round %d" (item 4) at (194, 256); the bolts and bursts in colour; at the end the won / lost
// words and picture (3000 / 3010) in the middle. Skip, then Done, under the field. (The mood picture beside each face, 3141 + a mood the
// record doesn't keep, is left out.)
// BAT_SMALL: the program's small face (FUN_00488e22: Arial, 10 pixels high, width 4, which is what Windows gives Arial at that height anyway:
// in shots 094-099 the words under the ships are 3 to 5 in the hundred wider than a browser's 10-pixel Arial, not narrower)
const BAT_FONT = '600 14px Arial, sans-serif', BAT_SMALL = '10px Arial, sans-serif';
function battleWindow95(b, k) {
  const a = A(), g = a.G, rs = H().rules(g), IMG = a.IMG, ME = a.ME;
  const W = 499, Hh = 302, S = 2, TICK = 1000 / 60;
  const pic = (n) => { const im = IMG['w95:b' + n]; return im && im.complete && im.naturalWidth ? im : null; };
  const VB = k.verBattle(), speed = VB.ticks || Math.max(1, Math.round(10 * VB.f));
  const alive = b.start.map(() => true), hurt = []; let seq = 0, pop = b.pop0;
  const P0 = rs.battlePanel(g, b, { alive, hurt, pop, over: false, won: false }, ME);
  const leftSide = P0.leftSide, rightSide = b.sides.find(o => o !== leftSide);
  const fAlive = b.start.map(() => true); let fPop = b.pop0;
  for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) fAlive[ev.ti] = false;
  if (b.popR && b.popR.length) fPop = b.popR[b.popR.length - 1];
  const viewer = b.sides.includes(ME) ? ME : b.sides[0];
  const foe = (o) => o !== viewer && !H().isAllied(g, o, viewer);
  const liveF = (pred) => b.start.some((u, i) => fAlive[i] && pred(u.o));
  const won = (liveF(o => !foe(o)) || (b.planetOwner >= 0 && !foe(b.planetOwner) && fPop > 0.0005)) && !liveF(foe) && !(b.planetOwner >= 0 && foe(b.planetOwner) && fPop > 0.0005);
  let sides;
  if (b.grp) sides = b.grp.map(L => L.map(x => (x === -1 ? { planet: true, units: [] } : { units: x })));
  else { sides = [[], []]; P0.cols.forEach((c, ci) => c.forEach(r => sides[ci].push({ planet: r.planet, units: r.units }))); }
  const ownerOf = (L) => { const q = L.find(x => !x.planet && x.units.length); return q ? b.start[q.units[0]].o : b.planetOwner; };
  if (b.grp && ownerOf(sides[0]) !== leftSide && ownerOf(sides[1]) === leftSide) sides.reverse();
  const cols = sides.map((L, ci) => L.slice().sort((p, q) => (q.planet ? 1 : 0) - (p.planet ? 1 : 0)).map((x, row) => Object.assign(x, { o: x.planet ? b.planetOwner : b.start[x.units[0]] ? b.start[x.units[0]].o : -1, ci, row })));
  const colX = [25, 300], owners = [leftSide, rightSide];
  const where = new Map(), planetAt = {};
  cols.forEach(L => L.forEach(x => { x.units.forEach(i => where.set(i, x)); if (x.planet) planetAt[x.o] = x; }));
  // a viewer who lost a battle of one round sees nothing of the other side: "You have no information." / "You were destroyed immediately."
  // at (145, 85) and (145, 100) (FUN_00424ce5, items 10 and 11)
  const hidden = [0, 1].map(ci => !won && b.rounds.length === 1 && owners[ci] !== ME && !(owners[ci] != null && H().isAllied(g, owners[ci], ME)));
  const c = document.createElement('canvas'); c.className = 'bw95'; c.width = W * S; c.height = Hh * S; c.setAttribute('aria-label', 'Summary of battle');
  const x = c.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); x.imageSmoothingEnabled = false;
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bw95b'; btn.textContent = TL('Skip');
  const box = document.createElement('div'); box.className = 'bw95w'; box.append(c, btn);
  let stop = false, skip = false, done = false, planetSeen = false; // (planetSeen: DAT_005abd68, the planet has been shot)
  btn.addEventListener('click', () => { if (done) a.closeModal(); else skip = true; });
  a.modal('', box, { cls: 'w95dlgwin bw95m', label: 'Summary of battle', sticky: true, onClose: () => { stop = true; } });
  // Return presses Skip and then Done (FUN_004286e4), Escape does nothing. The remake's own, modern
  // conveniences: Space, Return or a tap anywhere on the battle skips to the result and then closes it (not in the half second after the result comes, so that a press meant to skip doesn't take it
  // away unread; a key held down counts once), and Escape skips to it too. Crossover 65 and 66, 30 Dec 2026: Escape had shut the window before the result was seen, conveniences or not
  let doneAt = 0; const press = () => { if (!done) skip = true; else if (performance.now() - doneAt > 500) a.closeModal(); };
  const keys = (e) => {
    if (!box.isConnected) { for (const n of ['keydown', 'keyup']) window.removeEventListener(n, keys, true); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || [...document.querySelectorAll('.scrim')].pop() !== box.closest('.scrim')) return;
    const easy = a.modern(), ok = e.key === 'Enter' || e.key === ' '; if (ok ? !(easy || false) || e.shiftKey : e.key !== 'Escape' || done) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.repeat && easy) press();
  };
  for (const n of ['keydown', 'keyup']) window.addEventListener(n, keys, true);
  box.closest('.scrim').addEventListener('click', (e) => { if (a.modern() && !e.target.closest('button')) press(); });
  const text = (t, h, v, font) => { x.font = font || BAT_FONT; x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(t, h, v); };
  let seed = (b.id | 0) * 7919 + 13;
  const rnd = (lo, hi) => { seed = (seed * 16807) % 2147483647; return lo + (seed % (hi - lo + 1)); };
  const stars = Array.from({ length: 35 }, () => [rnd(10, W - 10), rnd(35, Hh - 12)]);
  const drawStars = () => { x.fillStyle = '#fff'; for (const [h, v] of stars) x.fillRect(h, v, 1, 1); };
  const face = (o, ci) => {
    const p = g.players[o]; if (!p) return;
    const id = o === ME ? (p.female ? 1905 : 1405) : (p.female ? 2500 : 2000) + ((p.face || 0) % 20);
    const im = pic(id); if (im) x.drawImage(im, colX[ci], 2, 32, 32);
    // the side's luck (FUN_00422339: picture 3141 + the record's +0x104 / +0x106, beside the face, 32 to the right, none at 0; the
    // record keeps rand(-1, 1) with Luck in Battles on, FUN_00421430). The 405 rules keep it as b.lk, in the record's sides order
    // (js/rules-405.js duel; it had read b.luck, which these rules never write: display audit, 3 Dec 2026).
    const L = b.lk || b.luck, lk = L ? L[b.sides ? b.sides.indexOf(o) : ci] | 0 : 0;
    if (lk) { const mp = pic(3141 + lk); if (mp) x.drawImage(mp, colX[ci] + 32, 2); }
    // (either name over seven letters: both in the program's small face, FUN_00422339 with FUN_00488e22, their tops at 22)
    if (!owners.some(q => q != null && g.players[q] && (g.players[q].name || '').length > 7)) { text(p.name || '', colX[ci] + 67, 20); return; }
    x.save(); x.translate(colX[ci] + 67, 31); x.font = BAT_SMALL; x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(p.name || '', 0, 0); x.restore();
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const GY = (row) => 53 * row + 38;
  const tile = (gr, gx, gy) => {
    let im = null;
    if (gr.planet) im = pic(1003);
    else { const u = b.start[gr.units[0]], d = H().getDesign(g, gr.o, u.did) || { type: u.t, R: 1, V: 1, W: 1, S: 1 }; im = shipPicClean(d, IMG); }
    x.fillStyle = '#000'; x.fillRect(gx, gy, 120, 40); // (a group's box is 120 x 40: FUN_004251cd)
    if (im) { const w = im.width, h = im.height, sc = Math.min(1, 120 / w, 40 / h), dx = gx + (120 - w * sc) / 2, dy = gy + (40 - h * sc) / 2;
      // (the right-hand side's ships face left, towards the other side: shots 094-099)
      if (gr.ci === 1 && !gr.planet) { x.save(); x.translate(dx + w * sc, dy); x.scale(-1, 1); x.drawImage(im, 0, 0, w * sc, h * sc); x.restore(); } else x.drawImage(im, dx, dy, w * sc, h * sc); }
  };
  const groupWords = (gr) => {
    // (FUN_004251cd: the planet's people only when it is its side's one group, the defender is looking, or it has been shot in this battle)
    if (gr.planet) return planetSeen || b.planetOwner === ME || cols[gr.ci].length === 1 ? P0.planetWords(pop) : '';
    const u = b.start[gr.units[0]], d = H().getDesign(g, u.o, u.did) || { type: u.t, name: '', W: 1, S: 1 };
    return P0.shipWords(d, gr.units.filter(i => alive[i]).length, gr.units.length, u.o === ME);
  };
  const grayPat = (() => { const p = document.createElement('canvas'); p.width = 2; p.height = 2; const q = p.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); return x.createPattern(p, 'repeat'); })();
  // (keepPic: FUN_004251cd with its picture flag 0, as FUN_00424088 calls it after a hit: the words and damage again, the picture and the
  // bursts on it left as they are, so they build up; flag 1, the whole group, only after a kill's flare and at the start and end)
  const wipeAll = H().fixed(g, 'battleSmear') || (!!(g.opts && g.opts.patch) && rs.id !== '405'); // (under another version's rules, whenever its patch is on)
  const drawGroup = (gr, keepPic) => {
    const gx = colX[gr.ci], gy = GY(gr.row);
    if (!keepPic) tile(gr, gx, gy);
    // (centred on the box, under it; words over 140 wide are drawn a pixel smaller, and only 141 are cleared, so the ends of longer ones stay
    // from one count to the next: FUN_004251cd. 1.04: Windows' letters beside the browser's, shots 094-099)
    x.fillStyle = '#000'; if (wipeAll && gr.wide95 > 141) x.fillRect(gx + 59 - Math.trunc(gr.wide95 / 2), gy + 40, gr.wide95 + 3, 13); else x.fillRect(gx - 10, gy + 40, 141, 13); // (the patch's battleSmear: all that the last line covered)
    const t = groupWords(gr); x.font = BAT_SMALL; const fn = x.measureText(t).width * 1.04 > 140 ? '9px Arial, sans-serif' : BAT_SMALL; x.font = fn; const w = x.measureText(t).width; gr.wide95 = Math.ceil(w);
    text(t, gx + 60 - Math.trunc(w / 2), gy + 41, fn);
    if (!gr.planet) {
      const n = gr.units.filter(i => alive[i]).length;
      let f = 0, q = -1; for (const i of gr.units) { const h = hurt[i]; if (h && h.n > q && alive[i]) { q = h.n; f = h.f; } }
      let l = gx, r = gx + 120;
      const u = b.start[gr.units[0]], sat = ((H().getDesign(g, u.o, u.did) || {}).type || u.t) === 'satellite', dm = Math.trunc(120 * clamp(f, 0, 1));
      if (n > 0) { if (sat) { l = gx + 40; r = Math.min(gx + 80, l + Math.trunc(dm / 3)); } else r = Math.min(gx + 120, gx + dm); } // (a satellite is a third as wide, from 40)
      if (r > l) { x.fillStyle = grayPat; x.fillRect(l, gy, r - l, 40); }
    }
    drawStars();
  };
  const roundLabel = (n) => { x.fillStyle = '#000'; x.fillRect(190, 254, 110, 18); text(cfmt(TL('Round %d'), n), 194, 256); };
  x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
  drawStars();
  P0.head.forEach((t, i) => text(t, 155, i ? 18 : 1));
  [0, 1].forEach(ci => { if (owners[ci] != null) face(owners[ci], ci); });
  [0, 1].forEach(ci => {
    if (hidden[ci]) { const L = rs.battleLines || {}; text(L.noInfo || TL('You have no information.'), 145, 85); text(L.destroyed || TL('You were destroyed immediately.'), 145, 100); skip = true; }
    else cols[ci].forEach(gr => drawGroup(gr));
  });
  if (skip) roundLabel(b.rounds.length); // ("Round 1" under the picture all the same: Jake's capture of 26 Nov, 9.43.31)
  const wait = (until) => new Promise(res => { const f = () => (stop || skip || performance.now() >= until ? res() : setTimeout(f, Math.min(TICK, until - performance.now()))); f(); });
  const cellOf = (ev, shooter) => shooter ? (ev.si >= 0 ? where.get(ev.si) : planetAt[ev.a]) : (ev.p ? planetAt[b.planetOwner] : where.get(ev.ti));
  const hsv = (h, v) => { h = (h % 65535) / 65535 * 6; const i = Math.floor(h), f = h - i, q = v * (1 - f), t = v * f; const [r, gg, bb] = [[v, t, 0], [q, v, 0], [0, v, t], [0, q, v], [t, 0, v], [v, 0, q]][i % 6]; return 'rgb(' + [r, gg, bb].map(u => Math.round(u * 255)).join(',') + ')'; };
  const weaponsOf = (gr) => { if (gr.planet) { const pl = g.players[gr.o]; return (pl && pl.tech && pl.tech.weapons) || 1; } const u = b.start[gr.units[0]], d = H().getDesign(g, u.o, u.did); return d && d.W ? d.W : 1; };
  async function laser(sg, tg) {
    let x1 = colX[sg.ci], y1 = GY(sg.row) + 20, x2 = colX[tg.ci], y2 = GY(tg.row) + 20;
    if (x2 > x1) { x1 += 129; x2 -= 1; } else { x2 += 129; x1 -= 1; }
    const dx = Math.trunc((x2 - x1) / 5), dy = Math.trunc((y2 - y1) / 5);
    const h0 = ((weaponsOf(sg) - 1) * 4000) % 65535, cols3 = [hsv(h0, 1), hsv(h0 + 7500, 45000 / 65535), hsv(h0 + 15000, 25000 / 65535)];
    const snap = document.createElement('canvas'); snap.width = c.width; snap.height = c.height; snap.getContext('2d').drawImage(c, 0, 0);
    const back = () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(snap, 0, 0); x.restore(); };
    const seg = (h0_, v0, h1, v1) => { x.lineWidth = 1; for (const [o, ci] of [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2]]) { x.strokeStyle = cols3[ci]; x.beginPath(); x.moveTo(h0_ + 0.25, v0 + o + 0.25); x.lineTo(h1 + 0.25, v1 + o + 0.25); x.stroke(); } };
    let h = x1, v = y1;
    for (let i = 0; i < 5 && !stop && !skip; i++) { const t0 = performance.now(); back(); seg(h, v, h + dx, v + dy); h += dx; v += dy; await wait(t0 + TICK); }
    back();
  }
  // a hit and a kill as FUN_00428118: a hit stamps picture 12000 + n % 3 (17 x 17) at (n % 103, n % 23) in the target's box; a kill (sound
  // 3003, with Fully Animated Battles) fills 59 ovals from the middle out (inset i across, i * 40 / 120 down, i from 59 to 1), each the
  // colour of hue (59 - i) * 175 of 65535 at full saturation and value (red to yellow), a tick every second one, then fills them black
  // from the largest in.
  async function explosion(tg, ev, until) {
    const l = colX[tg.ci], tp = GY(tg.row), dm = ev.dm | 0, W0 = 120, H0 = 40;
    if (!VB.full) return; // (FUN_00428118: nothing at all unless Fully Animated, preferences +0x88)
    if (ev.snd !== 3003) { const im = pic(12000 + (dm % 3)); if (im) x.drawImage(im, l + (dm % 103), tp + (dm % 23), 17, 17); return; }
    const oval = (i, style) => { const a = l + i, b2 = l + W0 - i, t = tp + Math.trunc(i * 40 / 120), bt = tp + H0 - Math.trunc(i * 40 / 120); if (b2 <= a || bt <= t) return;
      x.fillStyle = style; x.beginPath(); x.ellipse((a + b2) / 2, (t + bt) / 2, (b2 - a) / 2, (bt - t) / 2, 0, 0, Math.PI * 2); x.fill(); };
    for (let i = 59; i > 0 && !stop && !skip; i--) { oval(i, hsv((59 - i) * 175, 1)); if (i % 2 === 0 && performance.now() < until) await wait(performance.now() + TICK); }
    for (let i = 1; i < 60 && !stop && !skip; i++) { oval(i, '#000'); if (i % 2 === 0 && performance.now() < until) await wait(performance.now() + TICK); }
  }
  const apply = (ev) => { if (ev.p) { if (ev.php != null) pop = ev.php / 1000; } else { if (ev.f != null) hurt[ev.ti] = { n: ++seq, f: ev.f }; if (ev.k) alive[ev.ti] = false; } };
  const finish = () => {
    if (stop) return;
    for (const r of b.rounds) for (const ev of r) apply(ev);
    pop = fPop; done = true; doneAt = performance.now(); A().battleOver();
    [0, 1].forEach(ci => { if (!hidden[ci]) cols[ci].forEach(gr => drawGroup(gr)); });
    [0, 1].forEach(ci => {
      const o = owners[ci]; if (o == null) return;
      const left = b.start.some((u, i) => alive[i] && u.o === o) || (b.planetOwner === o && pop > 0.0005);
      if (!left) { const h = colX[ci]; x.strokeStyle = '#f00'; x.lineWidth = 2; x.beginPath(); x.moveTo(h + 1, 3); x.lineTo(h + 33, 35); x.moveTo(h + 1, 35); x.lineTo(h + 33, 3); x.stroke(); }
    });
    const P = rs.battlePanel(g, b, { alive, hurt, pop, over: true, won }, ME);
    (P.end || []).forEach((t, i) => text(t, 155, i ? 147 : 130));
    const im = pic(won ? 3000 : 3010); if (im) x.drawImage(im, 185, 164, 74, 74);
    btn.textContent = TL('Done');
  };
  // FUN_00424088, the Mac's HaveGroupShoot (volleys3 in js/skins/mac12/ui.js is the same, there from the Mac's code). The time D is now + T (preferences +0x90, "shipShootDelay",
  // 10 sixtieths unless Set Battle Speed changed it) as a group starts to fire. For each shot: T more for a ship or the planet destroyed when Fully
  // Animated (+0x88) and (shooting apart, or the volley's last shot); shooting apart (Groups Shoot Together, +0x8a, off) every shot is drawn,
  // together only one that empties its target's group (sound 3003, T more) and the volley's last (T more for a kill); then the wait until D,
  // a kill when Fully Animated draws the group whole again, and D is now + T again after a drawn shot
  (async () => {
    const T = speed * TICK, TOG = a.Prefs.groupsTogether !== false, marks = b.rounds.some(R => R.some(E => E.l)); // (another version's battle doesn't mark a volley's last shot: each shot is one)
    let D = performance.now() + T, shooter;
    for (let r = 0; r < b.rounds.length && !stop && !skip; r++) {
      roundLabel(r + 1); shooter = null;
      const shots = []; for (const E of b.rounds[r]) { for (const p of E.pre || []) shots.push(Object.assign({ a: E.a, t: E.t, q: 1, pre: 1 }, p)); shots.push(E); }
      for (const ev of shots) {
        if (stop || skip) break;
        const sg = cellOf(ev, true), tg = cellOf(ev, false);
        if (!sg || !tg || hidden[tg.ci] || hidden[sg.ci]) { apply(ev); continue; }
        if (sg !== shooter) { shooter = sg; D = performance.now() + T; }
        const kill = ev.p ? ev.snd === 3003 : !!ev.k, last = !!ev.l || !marks;
        apply(ev);
        if (ev.p) planetSeen = true;
        const emptied = ev.p ? ev.php === 0 : !tg.units.some(i => alive[i]);
        if (kill && VB.full && (!TOG || last)) D += T;
        if (!TOG || !ev.q) {
          const snd = !TOG ? (kill ? 3003 : ev.s1 || ev.snd) : emptied ? 3003 : ev.snd;
          if (TOG && (emptied || kill)) D += T;
          await laser(sg, tg); if (stop || skip) break;
          a.Sound.play(k.shotSnd(Object.assign({}, ev, { snd }), 3000)); drawGroup(tg, true);
          await explosion(tg, Object.assign({}, ev, { snd }), D);
        }
        await wait(D);
        if (VB.full && kill && !stop && !skip) drawGroup(tg);
        if (!TOG || emptied || last) D = performance.now() + T;
      }
      if (b.popR && b.popR[r] != null) pop = b.popR[r];
    }
    finish();
  })();
}
// (a getter: the classic page uses any T.battleWindow it finds, so it exists only while the window layout is on and the ruleset has the words)
// (the program's own window with modern conveniences on too, as the Mac looks have it: with them on, the remake's plain battle window came up, Jake, 26 Dec 2026)
T.battleWindowAlways = true;
Object.defineProperty(T, 'battleWindow', { configurable: true, get: () => (W95ON() && H().rules(A().G).battlePanel ? battleWindow95 : undefined) });


// ---------- end of the game (unit 11) ----------
// You won / you lost (dialog 377, shots 295, 323): the words (control 1161) at (25, 9), the picture (1160: 3000 won, 3010 lost) at (31, 34),
// OK at the foot. The words are the ruleset's (rs.youWon / rs.youLost).
const prevWonLayout = T.youWonLayout;
T.youWonLayout = (kind, Y, done) => {
  if (!W95ON()) return prevWonLayout ? prevWonLayout(kind, Y, done) : false;
  const a = A(), dl = W95DLG(377); if (!dl) return false;
  dl.by[1161].textContent = Y.text || dl.by[1161].textContent; dl.by[1161].classList.add('ml');
  const im = a.IMG['w95:b' + (kind === 'lost' ? 3010 : 3000)], pc = dl.by[1160];
  if (im && im.src) { pc.style.background = `#000 url("${im.src}") center / contain no-repeat`; pc.style.imageRendering = 'pixelated'; } // (on black: shots 295, 323)
  dl.by[1].dataset.ends = 1; dl.by[1].addEventListener('click', () => a.closeModal());
  a.modal('', dl.el, { cls: dlgCls(dl), sticky: true, label: kind === 'lost' ? 'You lost' : 'You won', onClose: done });
  return true;
};
// Name a Star (dialog 378, shot 297): the words at (6, 6), the won picture (control 1159) at (9, 61), "New Star Name:" at (88, 71), the
// field at (86, 84), OK at (111, 116); no Cancel: OK with the name blank names none (as the dialog says). The remake's own form and field.
const prevNameStar = T.nameStarLayout;
T.nameStarLayout = (f, o) => {
  if (!W95ON()) return prevNameStar ? prevNameStar(f, o) : false;
  const a = A(), dl = W95DLG(378); if (!dl) return false;
  const decline = f.querySelector('button[type=button]');
  f.addEventListener('submit', (e) => { if (!o.inp.value.trim() && decline) { e.preventDefault(); e.stopImmediatePropagation(); decline.click(); } }, true);
  const NS = o.NS, words = [NS.text, NS.rule, NS.hint].filter(Boolean).join('\n\n');
  const st = dl.el.querySelector('.st.ml'); if (st && words && (NS.rule || NS.hint)) st.textContent = words; // (else the dialog's own three paragraphs)
  const im = a.IMG['w95:b3000'], pc = dl.by[1159]; if (im && im.src) pc.style.background = `#000 url("${im.src}") center / contain no-repeat`;
  const ed = dl.by[1162]; o.inp.className = 'ed'; o.inp.setAttribute('style', ed.getAttribute('style')); ed.replaceWith(o.inp);
  o.err.setAttribute('style', 'position:absolute;left:129px;top:160px;width:140px;margin:0;font-size:10px');
  const ok = dl.by[1]; const sub = document.createElement('button'); sub.type = 'submit'; sub.className = ok.className; sub.setAttribute('style', ok.getAttribute('style')); sub.textContent = TL('OK'); ok.replaceWith(sub);
  f.innerHTML = ''; f.append(dl.el); dl.el.append(o.err);
  return dlgCls(dl);
};


// (a taken name, asked about by the patch and by other versions' rules: the program's message box, then the window again, empty)
// A fleet dragged further than its fuel goes: string 541 in the message box, once a run of the program (FUN_00413ba3's flag DAT_0059d2c4, FUN_0042f48f(0x29): 500 + 41),
// with no sound; after that the drag just gives no order (26 Dec 2026; it had been the remake's own note)
let fuelSaid = false;
const fuel405 = () => { const g = A().G; return !!(W95ON() && g && H().rules(g).id === '405'); };
T.quietRange = fuel405;
T.outOfRangeAlert = () => { if (!fuel405()) return false;
  if (!fuelSaid) { fuelSaid = true;
    const L = ['Sorry, but that fleet doesn’t have enough fuel to reach the selected destination.', 'You can tell this because there are no arrows on either end of the dragged line.'], t = L.map(TL);
    T.confirm(t[0] === L[0] ? t.join('\n').replace('’', "'") : t.join('\n'), () => {}, [TL('OK')]); } // (the program's apostrophe is the plain one)
  return true; };
T.starTaken = (words, again) => W95ON() && T.confirm(words, () => {}, [TL('OK')], () => setTimeout(again, 0));

// The remake's plain questions (T.confirm): the armageddon device's (4.0.5's two lists, rs.armageddonAsk) as dialog 376 (shots 086, 298, 299:
// the words (control 1106) at (7, 3), the picture (1138: bitmap 3520) at (7, 46), Cancel at (83, 79), OK at (151, 79); shot 299's question
// has Abort and Party Pooper); every other one as the program's message box (shots 033, 034, 311): the caption "V4.0.5", the warning
// sign, the words, the buttons centred.
// The front window, if it is a box of words and buttons (nothing to fill in, pick or drag; not a battle): when the keyboard isn't on one of its buttons the box takes it, and Return presses the
// default, or OK where none is ringed, as Windows' own dialogs do. With modern conveniences Space does as Return (js/skins/classic/ui.js, T.spaceBox; Crossover 70, 30 Dec 2026)
function boxKeys95() {
  const w = W95ON() && [...document.querySelectorAll('.scrim')].pop(), box = w && w.querySelector('.win'); if (!box || w.querySelector('input, select, textarea, canvas, .hlist, [role=listbox], [role=option], [role=slider], [role=radio], [role=checkbox]')) return null;
  const bs = [...w.querySelectorAll('button')].filter(b => !b.disabled && !b.matches('.close, .whyb') && b.getClientRects().length), def = bs.find(b => b.matches('[data-ok], [data-ends]')) || w.querySelector('.w95msg .mbtns button') || (bs.length === 1 ? bs[0] : null); if (!def) return null;
  if (!w.contains(document.activeElement)) {
    if (!box._keys95) { box._keys95 = true; box.tabIndex = -1; box.style.outline = 'none'; box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === box && !e.repeat) { e.preventDefault(); e.stopPropagation(); def.click(); } }); }
    box.focus({ preventScroll: true });
  }
  return box;
}
T.spaceBox = boxKeys95;
const CAPTURED_BUTTONS = { 'Are you sure you want to start a new game?': ['Yes', 'No'], 'Are you sure you want to open a game?': ['Yes', 'No'], 'Are you sure you want to leave Spaceward Ho?': ['Yes', 'No'], "Are you just doing this because you think you'll win but it's really late and so you want to go to bed?": ['Party Pooper', 'Abort'] };
const prevConfirm = T.confirm;
T.confirm = (text, yes, labels, onClose) => { // (onClose: run however the box is shut)
  if (!W95ON() || (text && text.nodeType)) return prevConfirm ? prevConfirm(text, yes, labels) : false;
  const a = A(), t = String(text), AA = H().rules(a.G).armageddonAsk || [];
  const norm = (u) => String(u).replace(/\s+/g, ' ').trim();
  const arm = AA.some(L => L.some(q => norm(H().say(a.G, q)) === norm(t)));
  const L2 = labels || CAPTURED_BUTTONS[norm(t)] || null;
  if (arm) {
    const dl = W95DLG(376); if (!dl) return false;
    dl.by[1106].textContent = t; dl.by[1106].classList.add('ml');
    const im = a.IMG['w95:b3520']; if (im && im.src) dl.by[1138].style.background = `url("${edgeURL(im)}") left top / 80px 74px no-repeat`;
    dl.by[1].textContent = L2 ? L2[0] : 'OK'; dl.by[2].textContent = L2 ? L2[1] : 'Cancel';
    dl.by[1].addEventListener('click', () => { a.closeModal(); yes(); }); dl.by[2].addEventListener('click', () => a.closeModal());
    dl.by[1].dataset.ok = 1; showDlg(dl, 'Armageddon'); setTimeout(() => { const f = document.activeElement; if (f && dl.el.contains(f)) f.blur(); boxKeys95(); }, 0); return true; // (no button ringed: OK is a plain push button in template 376, shots 086, 298)
  }
  const box = document.createElement('div'); box.className = 'w95msg';
  box.innerHTML = '<div class="mcap"><span>V4.0.5</span><i class="x"></i></div><div class="mbody"><i class="warn"></i><p></p></div><div class="mbtns"></div>';
  box.querySelector('p').textContent = t;
  const mk = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); return b; };
  const ok = mk(L2 ? L2[0] : 'OK', () => { a.closeModal(); yes(); }), no = mk(L2 ? L2[1] : 'Cancel', () => a.closeModal());
  box.querySelector('.mbtns').append(...(L2 && L2.length === 1 ? [ok] : [ok, no])); // (one button: the "saved" box, OK alone)
  box.querySelector('.x').addEventListener('click', () => a.closeModal());
  const w = a.modal('', box, { cls: 'w95msgwin', label: 'V4.0.5', ...(onClose ? { onClose } : {}) }); if (a.markYesNo) try { a.markYesNo(w, ok, no); } catch (e) {}
  ok.focus(); return true;
};
// The abandon warning at End Turn, which only older versions' rules ask (Windows 4.0.5 has no such question of its own): their words, in the program's message box. (Crossover 51, 26 Dec 2026)
T.alert = (kind, text, yes, theirs) => {
  if (kind !== 'underfunded' || !W95ON()) return false;
  const ok = T.confirm(theirs ? text : TL('Warning! You are not spending enough money to support some of your colonies. Do you really want to abandon them?'), yes, [TL('Let ’em Die'), TL('Cancel')]);
  // (the remake's "Why?", a modern convenience: js/why.js; the question comes back after it)
  const a = A(), y = ok && !theirs && a.whyAsk ? a.whyAsk(TL('Let ’em Die'), TL('Cancel')) : null, row = y && document.querySelector('.win.w95msgwin .mbtns');
  if (row) { const b = document.createElement('button'); b.type = 'button'; b.className = 'whyb'; b.textContent = TL('Why?'); b.addEventListener('click', () => a.showWhy(y, () => a.confirmBox(text, yes, kind))); row.append(b); }
  return ok;
};

// Save Game: 4.0.5 writes the file and says so in its message box (Jake's capture of 26 Nov, 9.44.15: "V4.0.5", the warning sign,
// "Game has been saved successfully", OK). The remake's keeps a copy and shows the box
// (saveGame95); the Ho! menu's export shows it too.
T.exported = () => W95ON() && T.confirm(TL('Game has been saved successfully'), () => {}, [TL('OK')]);

// a button's words with its first letter underlined, as Windows draws an access letter (English only: the words of other languages are the remake's)
function accText(b, en) {
  const t = TL(en); b.textContent = '';
  if (t !== en) { b.textContent = t; return; }
  const u = document.createElement('u'); u.textContent = t[0]; b.append(u, t.slice(1)); b.dataset.acc = t[0].toLowerCase();
}
// ---------- Processing Year (shots 286, 314): dialog 392 while the turn is worked out (T.turnProgress) ----------
// FUN_00431ce4 (ENDTURN.CPP) opens dialog 392 (thunk_FUN_0044c5ba: modeless, CenterWindow over the frame, no caption) when the frame is
// shown, then calls FUN_004320f8 once for each ten years of the turn (years per turn in tens). Each call adds 10 to the year, puts
// "Processing Year %d..." with the new year in the STATIC 1201 (the template's "Doing Pass 1 for Player 1..." is never shown) and sets
// the bar (control 1202) to (1000 / Y) * k + (1000 / Y) / 10 percent for the k-th call of Y years (integer arithmetic: 10 for a 10-year
// turn, as in both shots: 21 of 213 pixels). The bar (FUN_0044c42b) is a white rectangle and a red one (RGB 255, 0, 0) from its left to
// left + value * width / 100, both with the black pen. The window closes when the last ten years are done. The remake works the turn
// out at once, so each ten years stays 80 ms (as the Mac 4.0.5 skin's status window, js/skins/mac12/ui.js turnProgress), then the turn
// goes on.
const prevTurnProgress = T.turnProgress;
T.turnProgress = (g, go) => {
  if (!W95ON()) return prevTurnProgress ? prevTurnProgress(g, go) : go();
  const a = A(), dl = W95DLG(392); if (!dl) return go();
  const Y = Math.max(10, Math.round(((g.opts && +g.opts.yearsPerTurn) || 10) / 10) * 10), per = Math.trunc(1000 / Y), steps = Y / 10;
  const t = dl.by[1201], bar = dl.by[1202]; bar.className = 'w95prog'; bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
  const fill = document.createElement('i'); bar.append(fill);
  let k = 0;
  const show = () => {
    const v = per * k + Math.trunc(per * 10 / 100), w = bar.offsetWidth || 213;
    t.textContent = cfmt(TL('Processing Year %d...'), g.year + 10 * (k + 1));
    const fx = Math.min(w, Math.trunc(v * w / 100)); fill.style.width = fx + 'px'; fill.style.display = fx > 0 ? '' : 'none'; bar.setAttribute('aria-valuenow', String(v));
  };
  a.modal('', dl.el, { cls: 'w95dlgwin w95busy', sticky: true, label: TL('Processing Year %d...').replace('%d', String(g.year + 10)) });
  dl.el.setAttribute('aria-busy', 'true'); show();
  const step = () => {
    if (!dl.el.isConnected) return go();
    if (++k >= steps) { a.closeModal(); go(); return; }
    show(); setTimeout(step, 80);
  };
  setTimeout(step, 80);
};

// ---------- Create New Galaxy (unit 9): the remake's New Game form dressed as dialog 111 (shot 002) while the 405 ruleset is chosen ----------
// The program draws the four choices itself (not in the template): boxes of 48-pixel cells, each its picture over its name, the chosen one
// black: Galaxy Density (Dense 114, Sparse 115) at (18, 58), Galaxy Style (Circle 116, Random 117, Ring 118, Spiral 119, Grid 120, Cluster
// 121) at (179, 58), Computer Intelligence (Dumb 122, Average 123, Smart 125, Diabolical 127) at (18, 138), Galaxy Size (Small 129 ...
// Humongous 133) at (228, 138) (measured on shot 002; the pictures matched on it). From the template: the computer players' bar (1012), the
// check boxes Alliances (1015), Luck in Battles (1203) and Automatically end turn for unconnected players (1204), Turn Time Limit (1013) and
// Years Per Turn (1014), Cancel and Create. They set the form's own fields (w_density, w_shape, w_iq, w_size, computers, alliances, luck,
// autoend, timelimit, w_years); the remake's other choices (name, the version, skin, language...) stay under "More…".
const CNG = [
  { f: 'w_density', at: [18, 58], label: 'Galaxy Density:', pics: { dense: 114, sparse: 115 } },
  { f: 'w_shape', at: [179, 58], label: 'Galaxy Style:', pics: { circle: 116, random: 117, ring: 118, spiral: 119, grid: 120, cluster: 121 } },
  { f: 'w_iq', at: [18, 138], label: 'Computer Intelligence:', pics: { dumb: 122, average: 123, smart: 125, diabolical: 127 } },
  { f: 'w_size', at: [228, 138], label: 'Galaxy Size:', pics: { small: 129, medium: 130, large: 131, xl: 132, huge: 133 } }];
function createGalaxy95(f) {
  const a = A(), win = f.closest('.win'); if (!win || f.querySelector('.w95cng')) return;
  const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  const dl = W95DLG(111); if (!dl) return;
  dl.el.classList.add('w95cng');
  const title = span('cngt', TL('Create New Galaxy')); dl.el.append(title);
  const IMG = () => (window.HOAPI && HOAPI.IMG) || {};
  const boxes = CNG.map((B) => {
    const sel = field(B.f); if (!sel) return null;
    // (shot 002: the titles in 15-pixel Arial, their tops 43 down)
    const lab = span('cngl', TL(B.label), `left:${B.at[0]}px;top:${B.at[1] - 18}px`); dl.el.append(lab);
    const box = document.createElement('div'); box.className = 'cngb'; box.style.left = B.at[0] + 'px'; box.style.top = B.at[1] + 'px';
    const draw = () => { box.innerHTML = ''; [...sel.options].forEach(o => { if (!(o.value in B.pics)) return; const c = document.createElement('div'); c.className = 'cc' + (sel.value === o.value ? ' on' : ''); c.setAttribute('role', 'option');
      const im = IMG()['w95:b' + B.pics[o.value]], i = document.createElement('i'); if (im && im.src) i.style.backgroundImage = `url("${im.src}")`; c.append(i, span('', TL(o.textContent)));
      c.addEventListener('click', () => { sel.value = o.value; fire(sel); draw(); }); box.append(c); }); };
    draw(); dl.el.append(box); return draw;
  });
  // the computer players (0 to 19) and the rest
  const comp = field('computers'), bar = dl.by[1012], num = span('cngn', '', 'left:229px;top:200px');
  dl.el.append(span('cngl', TL('Number of Computer Players:'), 'left:18px;top:200px'), num);
  if (comp && bar) { bar.min = 0; bar.max = 19; bar.value = /^\d+$/.test(comp.value) ? comp.value : 4; const sh = () => { num.textContent = String(bar.value); }; sh();
    bar.addEventListener('input', () => { comp.value = String(bar.value); fire(comp); sh(); }); }
  const ck = (id, name, text) => { const l = dl.by[id], fi = field(name); if (!l) return; l.querySelector('input').remove(); if (!fi) { l.style.display = 'none'; return; } const c = fi.cloneNode(); c.checked = fi.checked; c.removeAttribute('name');
    c.addEventListener('change', () => { fi.checked = c.checked; fire(fi); }); l.prepend(c); l.append(document.createTextNode(' ' + TL(text))); l.style.width = 'auto'; };
  ck(1015, 'alliances', 'Alliances'); ck(1203, 'luck', 'Luck in Battles'); ck(1204, 'autoend', 'Automatically end turn for unconnected players');
  // a combo box of the template showing a field of the classic form, kept in step with it (the form fills some lists only on a refresh)
  const mirror = (id, name, label, lx, dy) => { const c = dl.by[id], fi = field(name); if (!c || !fi) { if (c) c.style.display = 'none'; return; }
    const lab = span('cngl', TL(label), `left:${lx}px;top:${parseFloat(c.style.top) + (dy || 0)}px`); dl.el.append(lab);
    const sync = () => { const row = fi.closest('label'), on = fi.options.length > 0 && !(row && row.hidden);
      c.innerHTML = ''; [...fi.options].forEach(o => { const n = document.createElement('option'); n.value = o.value; n.textContent = TL(o.textContent); c.append(n); }); c.value = fi.value;
      c.style.display = on ? '' : 'none'; lab.style.display = on ? '' : 'none'; };
    c.addEventListener('change', () => { fi.value = c.value; fire(fi); });
    try { const mo = new MutationObserver(sync); mo.observe(fi, { childList: true }); if (fi.closest('label')) mo.observe(fi.closest('label'), { attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
    sync(); };
  mirror(1013, 'timelimit', 'Turn Time Limit:', 223, 0); mirror(1014, 'w_years', 'Years Per Turn:', 226, -2); // (shot 002's places)
  // Base Difficulty Rating (shot 002: "Base Difficulty Rating:  52" at the foot, beside Cancel): the classic form's own rating, kept in step
  { const rb = f.querySelector('.rating b'), top = parseFloat(dl.by[2].style.top) - 1, lab = span('cngl cngrate', TL('Base Difficulty Rating:'), `left:17px;top:${top}px`), val = span('cngl cngrate', '', `left:178px;top:${top}px`);
    const put = () => { const v = rb ? rb.textContent.trim() : ''; val.textContent = v; lab.style.display = val.style.display = v ? '' : 'none'; };
    dl.el.append(lab, val); put(); if (rb) try { new MutationObserver(put).observe(rb, { childList: true, characterData: true, subtree: true }); } catch (e) {} }
  setTimeout(() => { try { f.dispatchEvent(new Event('change')); } catch (e) {} }, 0);
  dl.by[2].addEventListener('click', () => a.closeModal());
  dl.by[1].addEventListener('click', () => identify95(f));
  let opened = false;
  const more = document.createElement('button'); more.type = 'button'; more.className = 'pb cngmore'; more.textContent = TL('More…'); more.title = TL('More… (the remake’s own)'); dl.el.append(more);
  const holder = document.createElement('div'); holder.className = 'w95cngh'; holder.append(dl.el);
  const rest = [...f.childNodes]; f.prepend(holder);
  const rs = field('rules');
  const dress = () => { const on = !rs || rs.value === '405'; holder.style.display = on ? '' : 'none'; win.classList.toggle('w95cngw', on); win.classList.toggle('w95cngo', opened); // (opened: the plain window's width, the program's in the middle)
   
    const mb = f.querySelector('.ngmore'); if (mb && opened) mb.open = true; for (const n of rest) if (n.style) n.style.display = on && !opened ? 'none' : ''; boxes.forEach(d => d && d()); };
  more.addEventListener('click', () => { opened = !opened; dress(); });
  if (rs) rs.addEventListener('change', dress); dress();
}
// After Create (shots 002-006): Please Identify Yourself, then the server's Waiting For Other Players, whose I'm Playing Alone starts the
// game. Each stands above Create New Galaxy (the form stays, to be sent at the end) in a layer of its own; Escape or Cancel closes only it.
function layer95(inner, label, cls, esc) {
  const back = document.createElement('div'); back.className = 'scrim w95layer';
  const win = document.createElement('div'); win.className = 'win notitle ' + (cls || 'w95dlgwin'); win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true'); win.setAttribute('aria-label', label);
  const body = document.createElement('div'); body.className = 'wbody'; body.append(inner); win.append(body); back.append(win); document.body.append(back);
  const L = { el: win, close: () => back.remove() };
  back.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (esc) esc(); else L.close(); } });
  return L;
}
// the program's message box with any number of buttons (the last is Cancel): pick(i) for the one pressed; Escape and the box's close do nothing
function ask95(words, labels, pick) {
  const a = A(), box = document.createElement('div'); box.className = 'w95msg';
  box.innerHTML = '<div class="mcap"><span>V4.0.5</span><i class="x"></i></div><div class="mbody"><i class="warn"></i><p></p></div><div class="mbtns"></div>';
  box.querySelector('p').textContent = words;
  const bs = labels.map((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { a.closeModal(); if (i < labels.length - 1) pick(i); }); return b; });
  box.querySelector('.mbtns').append(...bs); box.querySelector('.x').addEventListener('click', () => a.closeModal());
  a.modal('', box, { cls: 'w95msgwin', label: 'V4.0.5' }); bs[0].focus();
}
// Please Identify Yourself (dialog 317; FUN_0044b7ee, its picture FUN_0044b72b: icon 3520 in control 1159; shots 004, 005): "Player Name:"
// with the New Game window's name, all of it selected; "Player Password:" ; Cancel, OK.
// The same whenever the program asks who is playing (T.identify: askWho, js/skins/classic/ui.js; o: { name, nameMax, pwMax, ok, cancel }).
function identifyDlg(o) {
  const a = A(), dl = W95DLG(317); if (!dl) return null;
  const name = dl.by[1052], pw = dl.by[1053];
  name.type = 'text'; name.maxLength = o.nameMax; name.value = o.name; name.setAttribute('aria-label', TL('Player Name:'));
  pw.type = 'text'; pw.spellcheck = false; pw.maxLength = o.pwMax; // (the letters show, as in the program: seen 24 Dec 2026)
  pw.autocomplete = 'off'; pw.setAttribute('aria-label', TL('Player Password:'));
  const im = a.IMG['w95:b3520'], pic = dl.by[1159]; if (pic && im && im.src) pic.style.background = `url("${edgeURL(im)}") center / contain no-repeat`;
  const ok = () => { if (o.ok(name.value, pw.value, () => L.close())) L.close(); else pw.value = ''; }, no = () => { L.close(); o.cancel(); };
  dl.by[1].addEventListener('click', ok); dl.by[2].addEventListener('click', no);
  for (const i of [name, pw]) i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
  const L = layer95(dl.el, TL('Please Identify Yourself:'), dlgCls(dl), no);
  setTimeout(() => { name.focus(); name.select(); }, 0);
  return L;
}
// the login's own alerts (T.programAlert; seen in the running program, 24 Dec 2026): the message box for no name, dialog 390 for a name nobody has, else a
// line of the program's in dialog 360, with its picture and OK alone (FUN_004183b9, FUN_0041c248 hides Cancel)
T.programAlert = (id, acts, r) => {
  if (!W95ON() || !r) return null;
  if (r.empty) {
    const box = document.createElement('div'); box.className = 'w95msg'; box.innerHTML = '<div class="mcap"><span>V4.0.5</span><i class="x"></i></div><div class="mbody"><i class="stop"></i><p></p></div><div class="mbtns"><button type="button">OK</button></div>';
    box.querySelector('p').textContent = TL(r.say[0]); const L = layer95(box, 'V4.0.5', 'w95msgwin'); box.querySelector('.x').addEventListener('click', L.close); const b = box.querySelector('button'); b.addEventListener('click', L.close); b.focus(); return L.el;
  }
  const dl = W95DLG(r.ask ? 390 : 360); if (!dl) return null; const words = r.ask ? [...dl.el.querySelectorAll('*')].find(n => !n.children.length && /already started/.test(n.textContent)) : dl.by[1106], L = layer95(dl.el, TL(r.ask || r.say[0]), dlgCls(dl) + (r.ask ? ' w95own390' : ''));
  if (words) { words.textContent = TL(r.ask || r.say[0]); words.classList.add('ml'); }
  if (!r.ask) { dl.by[2].remove(); const im = A().IMG['w95:b3520']; if (im && im.src && dl.by[1138]) dl.by[1138].style.background = `url("${edgeURL(im)}") left top / 80px 74px no-repeat`; }
  else { dl.by[2].textContent = TL(r.no); dl.by[2].addEventListener('click', L.close); }
  dl.by[1].addEventListener('click', () => { L.close(); if (r.ask && acts && acts[1]) acts[1](); }); dl.by[1].focus(); return L.el;
};
T.identify = (o) => (de.classList.contains('w95win') ? !!identifyDlg(o) : false);
function identify95(f) {
  const a = A(), nm = f.querySelector('[name="name"]'), R = a.loginRules('405');
  const proceed = (v, close) => { if (nm && v !== nm.value) { nm.value = v; nm.dispatchEvent(new Event('change', { bubbles: true })); } close(); wait95(f); };
  // (a new name for a player with points: Keep / Switch / Reset, as the Palm's Creation asks; the program's message box, js/skins/classic/ui.js renameChoice)
  const L = identifyDlg({ name: nm ? nm.value : '', nameMax: 31, pwMax: R.password, cancel() {},
    ok(name, pw, close) {
      const v = name.trim(); if (!v) { T.programAlert(null, null, { say: [R.empty], empty: true }); return false; }
      a.joinPassword(pw); const go = () => proceed(v, close);
      if (a.renameChoice) a.renameChoice(v, (words, labels, pick) => ask95(words, labels, pick), go); else go();
      return false;
    } });
  if (!L) f.requestSubmit();
}
// Waiting For Other Players (SERVRWIN.CPP: FUN_0041d237 makes it, 340 x 180 with a caption and no close box; FUN_0041d434 paints it; shots
// 006, 313): the client white (FUN_0041c839); icon 3520 at (10, 20, 74, 84); in 14-pixel Arial from (92, 10), a line each: "Current Game:
// %s", "Current Player: %s", "The game is waiting to start. Humans: %d", "Computer Players: %d" (strings 1204, 1205, 1208, 1211); the
// galaxy's style, size, density and intelligence, each its picture over its name in a 64-wide box from (74, 70), 52 apart (FUN_0041c9b6);
// "I'm Playing Alone" (string 1203) at (140, 125), which starts the game. The font: Arial, a 14-pixel cell (FUN_0041c8dd).
function wait95(f) {
  const a = A(), v = (n) => { const e = f.querySelector(`[name="${n}"]`); return e ? e.value : ''; };
  const opt = (n) => { const e = f.querySelector(`[name="${n}"]`); return e && e.selectedOptions && e.selectedOptions[0] ? e.selectedOptions[0].textContent : ''; };
  const box = document.createElement('div'); box.className = 'w95msg w95wait';
  box.innerHTML = '<div class="mcap"><span></span></div><div class="wcl"></div>';
  box.querySelector('.mcap span').textContent = TL('Waiting For Other Players');
  const cl = box.querySelector('.wcl'), put = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w) e.style.width = w + 'px'; if (h) e.style.height = h + 'px'; cl.append(e); return e; };
  const im = a.IMG['w95:b3520']; if (im && im.src) { const c = document.createElement('i'); c.className = 'wpic'; c.style.backgroundImage = `url("${edgeURL(im)}")`; put(c, 10, 20, 64, 64); }
  const humans = +v('humans') || 1, comps = v('computers') === 'any' ? '?' : v('computers');
  [cfmt(TL('Current Game: %s'), v('galaxy')), cfmt(TL('Current Player: %s'), v('name')), cfmt(TL('The game is waiting to start. Humans: %d'), humans), cfmt(TL('Computer Players: %d'), comps)]
    .forEach((t, i) => put(span('wl', t), 92, 10 + 14 * i)); // (one tmHeight, 14, apart)
  const NAME = { xl: 'Extra Large', huge: 'Humongous' };
  ['w_shape', 'w_size', 'w_density', 'w_iq'].forEach((n, i) => {
    const B = CNG.find(c => c.f === n), val = v(n), pi = B && a.IMG['w95:b' + B.pics[val]];
    const cell = document.createElement('div'); cell.className = 'wgx';
    const p = document.createElement('i'); if (pi && pi.src) p.style.backgroundImage = `url("${pi.src}")`; cell.append(p, span('wn', TL(NAME[val] || opt(n))));
    put(cell, 74 + 52 * i, 70, 64, 49);
  });
  const go = document.createElement('button'); go.type = 'button'; go.className = 'pb wgo'; go.textContent = TL('I\'m Playing Alone'); put(go, 140, 125, 132, 24); // (shot 006: 132 x 24; its bottom tmHeight + 135)
  go.addEventListener('click', () => { L.close(); f.requestSubmit(); });
  const L = layer95(box, TL('Waiting For Other Players'), 'w95msgwin w95waitwin');
  setTimeout(() => go.focus(), 0);
}
const prevNewGame = T.newGame;
T.newGame = (f, ctx) => { if (prevNewGame) prevNewGame(f, ctx); if (de.classList.contains('w95win')) createGalaxy95(f); };


// The fleets' orders (FUN_0048e811): for each of your fleets with a next stop, a line 2 wide from where it is (a fleet on its way: part way
// along, by its progress) to that stop: green (0x00FF00) for a colony fleet, cyan (0xFFFF00 in Windows' BGR) for any other; no arrow. The
// classic page's own arrows are off meanwhile (T.routes).
Object.defineProperty(T, 'routes', { configurable: true, get: () => (W95ON() ? false : undefined) });
T.fleetPaths = (cx, c) => {
  if (!W95ON()) return;
  for (const f of c.G.fleets) {
    if (f.owner !== c.ME || f.sat) continue;
    let x1, y1, to;
    if (f.to != null) { const a = c.G.stars[f.from], b = c.G.stars[f.to], t = Math.max(0, Math.min(1, f.dist ? f.prog / f.dist : 0)); x1 = c.sx(a.x + (b.x - a.x) * t); y1 = c.sy(a.y + (b.y - a.y) * t); to = b; }
    else if (f.dest != null && f.star != null) { const a = c.G.stars[f.star]; x1 = c.sx(a.x); y1 = c.sy(a.y); to = c.G.stars[f.dest]; }
    else continue;
    const colony = H().fleetDesigns(c.G, f).some(d => d.type === 'colony');
    cx.save(); cx.strokeStyle = colony ? '#00ff00' : '#00ffff'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(c.sx(to.x), c.sy(to.y)); cx.stroke();
    cx.restore();
  }
};
// The drag line (FUN_004148a7, MAPCLICK.CPP): XOR-ed in white (R2_XORPEN), solid to a star in reach, dotted to one beyond it; an arrow
// head at the end it can reach; the distance (shot 048: "7") beside the middle, 5 to the side the line leans away from and 5 up.
T.dragRoute = (cx, o) => {
  if (!W95ON()) return false;
  cx.save(); cx.globalCompositeOperation = 'difference'; cx.strokeStyle = '#fff'; cx.lineWidth = 1;
  const head = (xa, ya, xb, yb) => { const ang = Math.atan2(yb - ya, xb - xa), L = 8; cx.beginPath();
    cx.moveTo(xb - L * Math.cos(ang - 0.45), yb - L * Math.sin(ang - 0.45)); cx.lineTo(xb, yb); cx.lineTo(xb - L * Math.cos(ang + 0.45), yb - L * Math.sin(ang + 0.45)); cx.stroke(); };
  // (a route through your colonies, rs.route: FUN_004148a7 draws it leg by leg, from each stop to the next, each leg with its distance
  // beside its middle and its arrowheads (the end's when reachable, +0x1a; the start's too for a round trip, +0x18))
  if (o.legs && o.legs.length > 2) {
    const L = o.legs;
    cx.beginPath(); cx.moveTo(L[0].x, L[0].y); for (let i = 1; i < L.length; i++) cx.lineTo(L[i].x, L[i].y); cx.stroke();
    for (let i = 1; i < L.length; i++) { if (o.ok) head(L[i - 1].x, L[i - 1].y, L[i].x, L[i].y); if (o.round) head(L[i].x, L[i].y, L[i - 1].x, L[i - 1].y); }
    cx.globalCompositeOperation = 'source-over'; cx.font = '11px "MS Sans Serif", "Microsoft Sans Serif", Arial, sans-serif'; cx.fillStyle = '#fff'; cx.textBaseline = 'top';
    for (let i = 1; i < L.length; i++) { const t = String(L[i].dist), mx = (L[i - 1].x + L[i].x) / 2, my = (L[i - 1].y + L[i].y) / 2, w = cx.measureText(t).width;
      cx.fillText(t, (L[i].y - L[i - 1].y) * (L[i].x - L[i - 1].x) < 0 ? mx - 5 - w : mx + 5, my - 5 - 11); }
    cx.restore(); return true;
  } else {
    if (!o.ok) cx.setLineDash([1, 2]);
    cx.beginPath(); cx.moveTo(o.x1, o.y1); cx.lineTo(o.x2, o.y2); cx.stroke(); cx.setLineDash([]);
  }
  if (o.ok) head(o.x1, o.y1, o.x2, o.y2);
  if (o.round) head(o.x2, o.y2, o.x1, o.y1); // (and at the start when it can come back)
  cx.globalCompositeOperation = 'source-over';
  if (o.dist != null) {
    const t = String(o.dist); cx.font = '11px "MS Sans Serif", "Microsoft Sans Serif", Arial, sans-serif'; cx.fillStyle = '#fff'; cx.textBaseline = 'top';
    const mx = (o.x1 + o.x2) / 2, my = (o.y1 + o.y2) / 2, w = cx.measureText(t).width;
    cx.fillText(t, (o.y2 - o.y1) * (o.x2 - o.x1) < 0 ? mx - 5 - w : mx + 5, my - 5 - 11);
  }
  cx.restore(); return true;
};


// End Turn's clock (FUN_004903ea): with no time limit, its window shows the time you have played this game, "%1.1ld:%2.2ld" (hours,
// minutes: shot 010 "0:00", 054 "0:32"), and its orange hand turns with the seconds, 6 degrees a second, from the clock's middle. The
// remake keeps the time per game and player in this browser ("ho5.w95.clock.<game>.<player>"), counting while the page is shown and the
// game goes on. (With a time limit the classic page's countdown stays.)
const CLK = { t: 0, key: '', timer: null };
const clockKey = () => { const a = A(); return a && a.G ? 'ho5.w95.clock.' + (a.G.gameId || 'g') + '.' + a.ME : ''; };
function clockPaint() {
  const btn = document.querySelector('#msg .clock') || document.querySelector('#w95clk .clock'); if (!btn || !W95ON()) return;
  const yr = btn.querySelector('.clockyear'); const a = A(); if (!yr || (a.G && a.G.opts && a.G.opts.timeLimit > 0)) return;
  const k = clockKey(); if (k !== CLK.key) { CLK.key = k; try { CLK.t = +localStorage.getItem(k) || 0; } catch (e) { CLK.t = 0; } }
  const m = Math.floor(CLK.t / 60); yr.textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); yr.classList.add('w95time');
  let h = btn.querySelector('.w95hand'); if (!h) { h = document.createElement('i'); h.className = 'w95hand'; btn.append(h); }
  h.style.transform = `rotate(${(CLK.t % 60) * 6 - 90}deg)`;
}
function clockTick() {
  const a = A(); if (!W95ON() || !a.G || a.G.over || document.visibilityState !== 'visible') return;
  const k = clockKey(); if (k !== CLK.key) { CLK.key = k; try { CLK.t = +localStorage.getItem(k) || 0; } catch (e) { CLK.t = 0; } }
  CLK.t++; if (CLK.t % 10 === 0) try { localStorage.setItem(k, String(CLK.t)); } catch (e) {}
  clockPaint();
}
if (!CLK.timer) CLK.timer = setInterval(clockTick, 1000);
const prevAfterMsg2 = T.afterMsg;
// 4.0.5 shows the clock and the report bubble together (shots 008, 010): while a report is up the remake's message box holds only the
// bubble, so the skin puts a clock of its own at the clock's place (#w95clk, the same pictures and End Turn).
function extraClock(box) {
  const wrap = document.getElementById('mapwrap'); let host = document.getElementById('w95clk');
  const want = W95ON() && box && box.querySelector('.card:not(.end):not(.waiting)') && !box.querySelector('.clock');
  if (!want) { if (host) host.remove(); return; }
  if (host && host.isConnected) return;
  const a = A(), up = a.IMG['w95:b367'], down = a.IMG['w95:b368']; if (!wrap || !up || !up.src) return;
  host = document.createElement('div'); host.id = 'w95clk';
  const btn = document.createElement('button'); btn.className = 'clock pic'; btn.setAttribute('aria-label', 'End turn');
  const im = document.createElement('img'); im.src = up.src; im.alt = ''; btn.append(im);
  if (down && down.src) { btn.addEventListener('pointerdown', () => { im.src = down.src; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, () => { im.src = up.src; })); }
  const Y = T.endTurnYear, Hh = up.height || 61, yr = document.createElement('span'); yr.className = 'clockyear'; yr.setAttribute('aria-hidden', 'true');
  yr.style.cssText = `left:${Y[0] / Y[4] * 100}%;top:${Y[1] / Hh * 100}%;width:${Y[2] / Y[4] * 100}%;height:${Y[3] / Hh * 100}%`; btn.append(yr);
  btn.addEventListener('click', () => { try { a.doEndTurn(); } catch (e) {} });
  host.append(btn); wrap.append(host);
}
T.afterMsg = (box, info) => { if (prevAfterMsg2) prevAfterMsg2(box, info); extraClock(box); clockPaint(); };


// ---------- the selection ring and the pact halos (FUN_00493baa) ----------
// Planets are the original's star rectangles (FUN_0048c169): 32 pixels at zoom 17, 16 at 9 and 12, the zoom itself at 6 (the
// pictures are drawn 1.3 times planetPx, starLook's scale). Under each star (T.mapUnder, as the original copies the sprite into the
// star's buffer first) picture 175: the selected star gets the green ring, one of five frames, the next one each tick of the frame
// idle step (PLANET_MS, see the turning planet); its owner in a mutual pact adds a halo over it, yellow for allies (players
// +0x238 both ways), cyan for best buddies (+0x288 both ways). Another player's star in a mutual pact gets the halo alone. Big
// frames 56 x 51 at (star - 12, star - 9), source x 15 + 58 * frame, rows 0 / 52 / 104, halos (159 | 244, 156); small 26 x 26 at
// (star - 5, star - 5), 15 + 29 * frame, rows 156 / 183 / 210, halos (217, 156 | 183). Nothing at zoom 6. The opaque black of the
// sprite covers the sky's points, as there. (The star's owner as the program reads it, +0x2a: a mutual ally's stars are no secret.)
const zoomOf = (v) => Math.round(v.s / 2);
const prevPlanetPx = T.planetPx;
T.planetPx = (sc) => { if (!W95ON()) return prevPlanetPx ? prevPlanetPx(sc) : Math.max(18, Math.min(52, sc * 0.9)); const z = Math.round(sc / 2); return (z >= 17 ? 32 : z >= 7 ? 16 : z) / 1.3; };
T.selectScale = () => (W95ON() ? 0 : 1); // (the classic picture drawn at nothing: the ring is drawn below)
const SEL = { f: 0 }, SKY = { off: [], seed: (g) => { const t = String(g.gameId || '') + g.W + 'x' + g.H; let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; } };
Object.defineProperty(T, 'bgStars', { configurable: true, get: () => !W95ON() }); // (not the classic page's blue points)
const pactLevel = (g, me, o) => {
  if (o == null || o < 0 || o === me) return 0;
  const p = g.players[me], q = g.players[o]; if (!p || !q) return 0;
  const both = (k) => (p[k] || []).includes(o) && (q[k] || []).includes(me);
  return both('buddies') ? 2 : both('allies') || both('buddies') ? 1 : 0;
};
const prevMapUnder = T.mapUnder;
T.mapUnder = (cx, i) => {
  if (prevMapUnder) prevMapUnder(cx, i);
  if (!W95ON()) return;
  const a = A(), sheet = a.IMG['w95:b175'], z = zoomOf(i.view);
  // the sky (FUN_0048bd31): every star keeps a white point somewhere in the galaxy (its +0x2a / +0x2c cell), dark while its flag is
  // set, the flag flipping with a 2% chance each tick; the second point's colour (7 or 9, near black) doesn't show. The remake puts the
  // points by the galaxy's seed and the star's number, so they keep their places as the map scrolls.
  cx.fillStyle = '#fff';
  i.G.stars.forEach((st, n) => {
    let h = (SKY.seed(i.G) ^ Math.imul(n + 1, 2654435761)) >>> 0; const r = () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return h / 4294967296; };
    if (SKY.off[n]) return;
    const x = Math.floor(i.sx(r() * i.G.W)), y = Math.floor(i.sy(r() * i.G.H));
    if (x >= 0 && y >= 0 && x < i.mapW && y < i.mapH) cx.fillRect(x, y, 1, 1);
  });
  if (!sheet || !sheet.width || z < 7) return;
  const big = z >= 17;
  for (const st of i.G.stars) {
    const x = i.sx(st.x), y = i.sy(st.y);
    if (x < -40 || y < -40 || x > i.mapW + 40 || y > i.mapH + 40) continue;
    const lv = pactLevel(i.G, i.ME, st.owner), sel = a.UI.sel === st.id;
    let sxy = null;
    if (sel) sxy = big ? [15 + 58 * SEL.f, [0, 52, 104][lv]] : [15 + 29 * SEL.f, [156, 183, 210][lv]];
    else if (lv) sxy = big ? [lv === 2 ? 244 : 159, 156] : [217, lv === 2 ? 183 : 156];
    if (!sxy) continue;
    const w = big ? 56 : 26, h = big ? 51 : 26, l = big ? x - 16 - 12 : x - 8 - 5, t = big ? y - 16 - 9 : y - 8 - 5;
    cx.drawImage(sheet, sxy[0], sxy[1], w, h, Math.round(l), Math.round(t), w, h);
  }
};
setInterval(() => { // one idle step (FUN_0048bd31): the sky's points flip (2% each), the selection ring's next frame
  const a = A(); if (!W95ON() || document.visibilityState !== 'visible' || a.UI.drag) return;
  let ch = false; a.G.stars.forEach((st, n) => { if (Math.random() < 0.02) { SKY.off[n] = !SKY.off[n]; ch = true; } });
  if (a.UI.sel != null && zoomOf(a.UI.view) >= 7) { SEL.f = (SEL.f + 1) % 5; ch = true; }
  if (ch) a.draw();
}, PLANET_MS);

// ---------- the caption bar ----------
// The window's own: the program's icon, the title (#title, written by the classic page), and the minimise, maximise and
// close boxes (drawn only: the remake has no window to shrink).
const page0 = T.page;
T.page = (doc) => {
  if (page0) page0(doc);
  splash315(doc);
  const bar = doc.getElementById('menubar'), title = doc.getElementById('title');
  if (!bar || !title || doc.getElementById('w95cap')) return;
  const cap = doc.createElement('div'); cap.id = 'w95cap'; cap.setAttribute('aria-hidden', 'true');
  cap.innerHTML = '<span class="w95icon"></span><span class="w95boxes"><i class="mn"></i><i class="mx"></i><i class="cl"></i></span>';
  bar.parentNode.insertBefore(cap, bar);
  cap.insertBefore(title, cap.lastChild);
};
})();
