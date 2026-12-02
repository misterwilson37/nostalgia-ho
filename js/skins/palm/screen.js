// Spaceward Ho! web remake — the Palm OS skin's main screen (docs/status-palm.md)
//
// The Galaxy form of Spaceward Ho! 5 for Palm OS 1.0.4 (tFRM 1400, docs/palm-windows.md) on its own 160 x 160 screen, as an m515 shows
// it (Jake's CloudpilotEmu captures, audit/palm-5 in the private repo; captures160 are those at the Palm's own pixels): the map at the
// top left, the information strip under it, and down the right the form's push buttons G $ H B F, E, the year written downwards and
// the strip's button I. Loaded by js/skins/palm/ui.js before the classic page; it adds its hooks to window.HOTHEME.
//
// The screen is drawn in Palm pixels and made as big as the browser window allows in whole steps (PS.s, 2 and up); below that (a phone)
// the page keeps its own layout. Everything but the map is drawn into one 160 x 160 picture (chrome), pixel by pixel as Palm OS draws
// it, in Palm OS's own fonts (js/skins/palm/romfonts.js). The map is the page's
// own, drawn at the Palm's pixels (T.mapPixel); the chrome's white corners lie over it.
//
// From the decompile (decompiled/palm-5-1.0.4 in the private repo; routine names are Ghidra's):
//   FUN_00034854  the form's buttons: B Build Ships (tFRM 1800) if the selected star is your colony, else Talt 1300 "You don't own ^1!"
//                 (Talt 1400 with none selected); $ the money form (tFRM 1600); H the Message History (tFRM 2200); F Organize Fleets
//                 (tFRM 2300) if you have ships there, else Talt 1500; the strip's button (0x57f) shows the strip or takes it away.
//   FUN_00035f1c  the strip's button: labelled "I", pushed while the strip shows (its mode, form +0x68, above 10).
//   FUN_0003b230  the strip: white from y 132, 160 x 26; then (mode above 10) the box (0, 135, 143, 24) filled with colour-table entry 21
//                 (#9999CC) with a corner of 3, its frame (0x401: 1 pixel, round) a pixel in at each side; mode 11 or 12 the star
//                 (FUN_0003b4e0), 13 the satellites, 14 the ships (FUN_0003c004).
//   FUN_0003b4e0  the star: its name in bold at (4, 135), cut to fit; your colony's population at (4, 147), its income at (54, 135);
//                 an explored star's temperature at (108, 135), its gravity (tSTL 6003.0, "%lu.%02luG" of its gravity over your
//                 home's) at (108, 147), its metal at (54, 147) or "no metal" (tSTL 1001.18); an unexplored star "No Info" (1001.17) at
//                 (50, 135); a star gone supernova "Gone Supernova!" (1001.16) at (54, 135). No star: "No Planet Selected" (1001.15).
//   FUN_0003c004  the ships at the star: a dot for each fleet, 9 x 9 with a corner of 4, at x 4 + 12 n, y 137 (ten at most), in the
//                 owner's colour (colour-table entry 6 + the player); the selected fleet's dot 7 x 7 inside a round white frame, and
//                 its words at (4, 147) (FUN_0004b30c: its name if it has one, else FUN_0004b70c's "one %s (%ld/%ld) %s",
//                 "%ld %s (%ld/%ld) %ss" of its most costly design, its Weapons and Shields and its kind, and " +%ld" the other ships;
//                 another player's fleet after the owner's name). None: "No Ships" (1001.13), as below.
//   FUN_0003c4ca  a line alone in the strip: bold, centred, at (4, 141) across the strip's width.
//   FUN_0003e41e  the strip's figures: each put down at its cell's top left, cut to the cell.
// The app's colour table (A5-0x16b6, FUN_00014418): e7 00 00 a5 7d 00 65 40 24 7d cf 6f ba 78 8c 66 66 7d da 40 b9 2c d7 00, Palm OS
// palette indices (tools/extract/palm.py palette()).
(function () {
'use strict';
const T = window.HOTHEME;
const de = document.documentElement;
const TL = (s) => { const a = window.HOAPI; try { return a && a.tl ? a.tl(s) : s; } catch (e) { return s; } };
const API = () => window.HOAPI;

// ---------- the Palm's colours ----------
const PAL = (() => { // the Palm OS 8-bit system palette (tools/extract/palm.py)
  const v = [0xFF, 0xCC, 0x99, 0x66, 0x33, 0x00], pal = [];
  for (const half of [v.slice(0, 3), v.slice(3)]) for (const r of v) for (const b of half) for (const g of v) pal.push([r, g, b]);
  for (const x of [0x11, 0x22, 0x44, 0x55, 0x77, 0x88, 0xAA, 0xBB, 0xDD, 0xEE]) pal.push([x, x, x]);
  pal.push([0xC0, 0xC0, 0xC0], [0x80, 0, 0], [0x80, 0, 0x80], [0, 0x80, 0], [0, 0x80, 0x80]);
  while (pal.length < 256) pal.push([0, 0, 0]);
  return pal;
})();
const TABLE = [0xe7, 0x00, 0x00, 0xa5, 0x7d, 0x00, 0x65, 0x40, 0x24, 0x7d, 0xcf, 0x6f, 0xba, 0x78, 0x8c, 0x66, 0x66, 0x7d, 0xda, 0x40, 0xb9, 0x2c, 0xd7, 0x00];
const entry = (i) => PAL[TABLE[i]];
const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
// Palm OS 4's own colour for a pushed button (UIObjectSelectedFill): the captures' (37, 22, 139), the palette's #330099 (index 0x59)
const PUSHED = PAL[0x59];
const STRIP = entry(21);
const playerColour = (id) => entry(6 + Math.max(0, Math.min(17, id)));

// ---------- the screen made big ----------
const PS = { s: 0, W: 160, H: 160, grow: false, form: 'G', mode: 'planet', strip: true, last: { sel: undefined, fleet: undefined } };
function palmScale() {
  const mb = document.getElementById('menubar'), h = mb ? mb.getBoundingClientRect().height : 26;
  const u = Math.min(window.innerWidth, window.innerHeight - h) / 160;
  return u >= 2 ? Math.floor(u) : 0;
}
const ON = () => PS.s >= 2;
// (a modern convenience, as the DOS skin's frame (Jake, 2 Dec 2026): the Palm had one 160 x 160 screen; with the conveniences on, in a
// game, the screen takes the whole window at the same scale, any shape: the buttons stay at its right edge, the strip at its bottom, and
// the map has the rest. DX, DY: how much wider and taller than 160 it is, in Palm pixels)
let DX = 0, DY = 0;
const MW = () => 143 + DX; // the map's and the strip's width
function setScale() {
  const s0 = PS.s, w0 = PS.W, h0 = PS.H; PS.s = palmScale();
  const a = API(), mb = document.getElementById('menubar'), mh = mb ? mb.getBoundingClientRect().height : 26;
  PS.grow = ON() && !!(a && a.G && a.modern && a.modern()) && !!(document.getElementById('titlescreen') || {}).hidden;
  PS.W = PS.grow ? Math.max(160, Math.floor(window.innerWidth / PS.s)) : 160;
  PS.H = PS.grow ? Math.max(160, Math.floor((window.innerHeight - mh) / PS.s)) : 160;
  DX = PS.W - 160; DY = PS.H - 160;
  de.style.setProperty('--pp', String(PS.s || 1));
  de.style.setProperty('--pw', String(PS.W)); de.style.setProperty('--ph', String(PS.H));
  de.style.setProperty('--pdx', String(DX)); de.style.setProperty('--pdy', String(DY));
  de.classList.toggle('palmscr', ON());
  de.classList.toggle('palmgrow', PS.grow);
  if (fb && (fb.width !== PS.W || fb.height !== PS.H)) { fb.width = PS.W; fb.height = PS.H; img = fbCtx.createImageData(PS.W, PS.H); }
  layoutButtons();
  if ((s0 !== PS.s || w0 !== PS.W || h0 !== PS.H) && a && a.G) { if (s0 !== PS.s) a.UI.fitted = false; a.resize(); }
  placeCards();
  paint();
}
// (the setting and the game come and go without a resize: looked at twice a second, as the DOS skin does)
setInterval(() => { const a = API(); const g = ON() && !!(a && a.G && a.modern && a.modern()) && !!(document.getElementById('titlescreen') || {}).hidden; if (g !== PS.grow) setScale(); }, 500);
// The page's report cards (until the Message History form, tFRM 2200, is built): beside the screen where there is room, else under it.
// (Inside the 143 x 132 map a card is squeezed, and on a phone its "click to continue" line lies within a finger of its own buttons.)
function placeCards() {
  const m = document.getElementById('msg'), main = document.getElementById('main');
  if (!m || !main) return;
  if (!ON()) { m.style.position = m.style.left = m.style.top = m.style.bottom = m.style.maxWidth = m.style.width = ''; return; }
  const r = main.getBoundingClientRect(), side = window.innerWidth - r.right - 24;
  m.style.position = 'fixed';
  if (PS.grow) { const mw = document.getElementById('mapwrap').getBoundingClientRect(); m.style.left = (mw.left + 12) + 'px'; m.style.top = 'auto'; m.style.bottom = (window.innerHeight - mw.bottom + 12) + 'px'; m.style.maxWidth = Math.min(560, mw.width - 24) + 'px'; }
  else if (side >= 220) { m.style.left = (r.right + 12) + 'px'; m.style.top = r.top + 'px'; m.style.bottom = 'auto'; m.style.maxWidth = Math.min(420, side) + 'px'; }
  else { m.style.left = Math.max(8, r.left) + 'px'; m.style.top = (r.bottom + 8) + 'px'; m.style.bottom = 'auto'; m.style.maxWidth = Math.max(200, Math.min(r.width, window.innerWidth - 16)) + 'px'; }
}
window.addEventListener('resize', setScale);
T.palmScreen = PS;

// ---------- a 160 x 160 picture, pixel by pixel ----------
let fb = null, fbCtx = null, img = null;
function fbInit() {
  if (fb) return;
  fb = document.createElement('canvas'); fb.id = 'palmchrome'; fb.width = 160; fb.height = 160; fb.setAttribute('aria-hidden', 'true');
  fbCtx = fb.getContext('2d'); img = fbCtx.createImageData(160, 160);
}
const clear = () => { const d = img.data; for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = 0; } };
function px(x, y, c) { if (x < 0 || y < 0 || x >= PS.W || y >= PS.H) return; const i = (y * PS.W + x) * 4, d = img.data; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
function fill(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); }
// Palm OS's rounded rectangles: the corner's pixels as the captures show them (the map's
// corner of 7: 4, 2, 1, 1); `inset(k)` the row k from the top or bottom edge
const ROUND = { 3: [1], 4: [3, 1, 1], 7: [4, 2, 1, 1] }; // (3: the strip's fill, which shows past its frame's corners: capture 012)
const inset = (r, k) => { const t = ROUND[r] || []; return k < t.length ? t[k] : 0; };
function fillRound(x, y, w, h, r, c) {
  for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), n = inset(r, k); fill(x + n, y + j, w - 2 * n, 1, c); }
}
// a 1-pixel frame round the rectangle (outside it), round (0x401: the frame's rows' insets 3, 1, 0) or square
function frame(x, y, w, h, c, round) {
  const X = x - 1, Y = y - 1, W = w + 2, H = h + 2;
  if (!round) { fill(X, Y, W, 1, c); fill(X, Y + H - 1, W, 1, c); fill(X, Y, 1, H, c); fill(X + W - 1, Y, 1, H, c); return; }
  fill(X + 3, Y, W - 6, 1, c); fill(X + 3, Y + H - 1, W - 6, 1, c); fill(X, Y + 3, 1, H - 6, c); fill(X + W - 1, Y + 3, 1, H - 6, c);
  for (const [dx, dy] of [[1, 1], [2, 1], [1, 2]]) { px(X + dx, Y + dy, c); px(X + W - 1 - dx, Y + dy, c); px(X + dx, Y + H - 1 - dy, c); px(X + W - 1 - dx, Y + H - 1 - dy, c); }
}
// a dot: WinDrawRectangle with a corner of 4: on a 9 x 9 its rows 5, 7, then 9 wide; on a 7 x 7 5, then 7 (capture 016)
function dot(x, y, n, c) {
  const t = n >= 9 ? [2, 1] : [1];
  for (let j = 0; j < n; j++) { const k = Math.min(j, n - 1 - j), m = k < t.length ? t[k] : 0; fill(x + m, y + j, n - 2 * m, 1, c); }
}
// ---------- the Palm OS fonts ----------
// Palm OS 4.1's own bitmaps (js/skins/palm/romfonts.js, from the m515's ROM: tools/extract/palmfont.py): stdFont and boldFont, 11
// pixels high, a word put down glyph by glyph as WinDrawChars does (each glyph at the pen plus its offset; the pen moves on by its
// width). Text goes in as Palm OS's character set: Windows-1252.
const CP = { 0x20AC: 0x80, 0x201A: 0x82, 0x192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x2C6: 0x88, 0x2030: 0x89, 0x160: 0x8A,
  0x2039: 0x8B, 0x152: 0x8C, 0x17D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x2DC: 0x98, 0x2122: 0x99, 0x161: 0x9A, 0x203A: 0x9B, 0x153: 0x9C, 0x17E: 0x9E, 0x178: 0x9F };
const fontOf = (bold) => window.PALMFONTS[bold ? 'bold' : 'std'];
const glyph = (f, ch) => { const u = ch.codePointAt(0), c = u < 256 ? u : CP[u]; return (c != null && f.g[c]) || f.g.m; };
function width(s, bold) { const f = fontOf(bold); let w = 0; for (const ch of s) w += glyph(f, ch)[1]; return w; }
function text(s, x, y, c, bold, maxW) {
  if (!s) return 0;
  if (maxW != null) s = cut(s, maxW, bold);
  const f = fontOf(bold); let pen = x;
  for (const ch of s) {
    const g = glyph(f, ch), off = g[0], cols = g[2];
    for (let r = 0; r < f.height; r++) { const b = g[3 + r]; if (b) for (let i = 0; i < cols; i++) if ((b >> (cols - 1 - i)) & 1) px(pen + off + i, y + r, c); }
    pen += g[1];
  }
  return pen - x;
}
// WinDrawTruncChars: as many letters as fit, a cut word ending in the ellipsis (chrEllipsis, 0x85)
function cut(s, w, bold) { if (width(s, bold) <= w) return s; while (s.length && width(s + '\u2026', bold) > w) s = s.slice(0, -1); return s + '\u2026'; }

// ---------- the form ----------
// tFRM 1400's push buttons: [id, label, x, y], 12 x 12 each (group 1: G $ H B F; E alone; the strip's 1407)
const BUTTONS = [[1405, 'G', 147, 1], [1403, '$', 147, 14], [1404, 'H', 147, 27], [1402, 'B', 147, 42], [1408, 'F', 147, 55], [1406, 'E', 147, 71], [1407, 'I', 147, 146]];
// (where a button is on a grown screen: the column at the right edge, the strip's button at the bottom)
const at = (id, x, y) => [x + DX, id === 1407 ? y + DY : y];
function pushButton(label, x, y, on) {
  frame(x, y, 12, 12, BLACK, false);
  fill(x, y, 12, 12, on ? PUSHED : WHITE);
  const w = width(label, true);
  text(label, x + Math.ceil((12 - w) / 2), y, // (CtlDrawControl: (12 - width + 1) / 2 in, the captures
    on ? WHITE : BLACK, true);
}
// the year downwards: bold figures 9 pixels apart from (154, 94) (the captures)
function year(y) { String(y).split('').forEach((ch, i) => text(ch, 154 + DX, 94 + 9 * i, BLACK, true)); }

const fleetsHere = (G, ME, sid, sat) => { const a = API(); const fl = G.fleets.filter(f => f.owner === ME && f.star === sid && f.to == null && !!f.sat === !!sat); return a.fleetOrder ? a.fleetOrder(fl) : fl; };
// FUN_0004b30c / FUN_0004b70c: a fleet's words
function fleetWords(G, f) {
  const H = window.HO, ds = [];
  for (const k in f.ships) { const n = f.ships[k]; if (!n) continue; const d = H.getDesign(G, f.owner, +k); if (d) ds.push([d, n]); }
  if (!ds.length) return TL('Empty Fleet');
  // (a fleet's own name, fleet +0, is set only by the player in the Palm game; the remake's fleets carry their first design's name and
  // the remake has no Palm way to name one, so the words are always the design's)
  const cost = (d) => { try { const c = H.designCost(G, d); return c.money || 0; } catch (e) { return 0; } };
  let best = ds[0]; for (const e of ds) if (e[1] * cost(e[0]) > best[1] * cost(best[0])) best = e;
  const [d, n] = best, total = ds.reduce((a, e) => a + e[1], 0);
  const kinds = { scout: 0, dread: 1, fighter: 2, tanker: 3, colony: 4, satellite: 5, bio: 6 };
  const SING = ['Scout', 'Dreadnought', 'Fighter', 'Tanker', 'Colony Ship', 'Satellite', 'Biological'];
  const kind = TL(SING[kinds[d.type] != null ? kinds[d.type] : 2]);
  let s = n === 1 ? `${TL('one')} ${d.name} (${d.W}/${d.S}) ${kind}` : `${n} ${d.name} (${d.W}/${d.S}) ${kind}s`;
  if (ds.length > 1) s += ` +${total - n}`;
  return s;
}

function stripPlanet(G, ME, sid) {
  const a = API(), H = window.HO;
  if (sid == null) return lineAlone(TL('No Planet Selected'));
  const p = G.players[ME], s = G.stars[sid], k = H.know(G, p, sid), mine = s.owner === ME;
  let nameW;
  if ((s.nova || 0) >= 211) { // (the star's counter, star +0x14, 211 and up: gone supernova; js/rules-original.js keeps the year there)
    text(TL('Gone Supernova!'), 54, 135 + DY, BLACK);
    nameW = 54 - 8;
  } else if (!mine && !k.explored) {
    text(TL('No Info'), 50, 135 + DY, BLACK);
    nameW = 50 - 4;
  } else {
    const src = mine ? s : k;
    if (mine) {
      const pop = H.popNum(G, s.pop), S = H.rules(G).shortMoney;
      text(pop < 1e6 || !S ? a.fmt(pop) : S.fn(pop, false), 4, 147 + DY, BLACK, false, 50);
      text(a.panelFig('planetIncome', H.planetIncome(G, p, s), true), 54, 135 + DY, BLACK, false, 50);
    }
    text(a.degF(72 + (src.t - p.homeT)), 108, 135 + DY, BLACK, false, 50);
    text(H.gravText(G, src.g, p.homeG), 108, 147 + DY, BLACK, false, 50);
    text(src.metal >= 1 ? a.panelFig('planetMetal', src.metal, false) : TL('no metal'), 54, 147 + DY, BLACK, false, 50);
    nameW = 54 - (mine ? 8 : 0);
  }
  text(s.name, 4, 135 + DY, BLACK, true, nameW);
}
function lineAlone(s) { const w = width(s, true); text(s, 4 + Math.max(0, Math.floor((MW() - w) / 2)), 141 + DY, BLACK, true); }
function stripFleets(G, ME, sid, sat) {
  if (sid == null) return lineAlone(TL('No Planet Selected'));
  const UI = API().UI, fl = fleetsHere(G, ME, sid, sat).slice(0, 10);
  if (!fl.length) return lineAlone(TL(sat ? 'No Satellites' : 'No Ships'));
  fl.forEach((f, n) => {
    const x = 4 + 12 * n, col = playerColour(f.owner);
    if (f.id === UI.selFleet) {
      frame(x, 137 + DY, 9, 9, WHITE, true);
      dot(x + 1, 138 + DY, 7, col);
      text(fleetWords(G, f), 4, 147 + DY, BLACK, false, MW() - 4);
    } else dot(x, 137 + DY, 9, col);
  });
}

function paint() {
  const a = API();
  if (!ON() || !a || !a.G || !fb) return;
  const G = a.G, ME = a.ME, UI = a.UI;
  // the selection's changes pick the strip's mode: a star picked shows the star, a fleet picked (its dot on the map) the ships
  if (UI.selFleet !== PS.last.fleet && UI.selFleet != null) { const f = G.fleets.find(x => x.id === UI.selFleet); PS.mode = f && f.sat ? 'sats' : 'ships'; }
  else if (UI.sel !== PS.last.sel) PS.mode = 'planet';
  PS.last = { sel: UI.sel, fleet: UI.selFleet };
  clear();
  // the map's corners (its erase, a corner of 7, white round it)
  for (let k = 0; k < 4; k++) { const n = inset(7, k); fill(0, k, n, 1, WHITE); fill(MW() - n, k, n, 1, WHITE); }
  fill(MW(), 0, 17, PS.H, WHITE);
  // the strip (FUN_0003b230)
  fill(0, 132 + DY, MW(), 28, WHITE);
  if (PS.strip) {
    fillRound(0, 135 + DY, MW(), 24, 3, STRIP);
    frame(1, 135 + DY, MW() - 2, 24, BLACK, true);
    if (PS.mode === 'planet') stripPlanet(G, ME, UI.sel);
    else stripFleets(G, ME, UI.sel, PS.mode === 'sats');
  }
  for (const [id, l, x0, y0] of BUTTONS) pushButton(l, ...at(id, x0, y0), (id === 1405 && PS.form === 'G') || (id === 1403 && PS.form === '$') || (id === 1407 && PS.strip));
  year(G.year);
  fbCtx.putImageData(img, 0, 0);
}

// ---------- the buttons ----------
function tapButton(id) {
  const a = API(); if (!a || !a.G) return;
  const G = a.G, UI = a.UI, sid = UI.sel;
  // (the alerts' words are the Talts'; their Palm OS look, a titled alert form, is still the page's alert)
  const alert = (title, msg) => a.alertOver([msg]);
  if (id === 1402) { // B
    if (sid == null) return alert('No Planet Selected', TL('You have not selected a planet.'));
    if (G.stars[sid].owner !== a.ME) return alert('Not Your Planet', TL("You don't own ^1!").replace('^1', G.stars[sid].name));
    return a.openBuild(sid);
  }
  if (id === 1408) { // F
    if (sid == null) return alert('No Planet Selected', TL('You have not selected a planet.'));
    if (!fleetsHere(G, a.ME, sid, false).length) return alert('No Fleets at Planet', TL("You don't have any fleets at ^1!").replace('^1', G.stars[sid].name));
    return a.openOrganize(sid);
  }
  // ($ and H: the money form, tFRM 1600, and the Message History, tFRM 2200, are the next to be built. Until then $ shows the page's own
  // panel (the budget and technology bars, the money) in the screen's left part, G the map again, and H opens the page's own messages)
  if (id === 1403 || id === 1405) { PS.form = id === 1403 ? '$' : 'G'; de.classList.toggle('palmmoney', PS.form === '$'); a.renderPanel(); paint(); return; }
  if (id === 1404) return a.showMessages && a.showMessages();
  if (id === 1406) return a.doEndTurn && a.doEndTurn();
  if (id === 1407) { PS.strip = !PS.strip; paint(); }
}
function buildScreen() {
  fbInit();
  const main = document.getElementById('main'); if (!main || main.querySelector('#palmchrome')) return;
  main.append(fb);
  for (const [id, l, x, y] of BUTTONS) {
    const b = document.createElement('button');
    b.className = 'palmbtn'; b.dataset.id = id; b.setAttribute('aria-label', { G: 'Galaxy', $: 'Money', H: 'Message History', B: 'Build Ships', F: 'Organize Fleets', E: 'End Turn', I: 'Information strip' }[l]);
    b.addEventListener('click', () => { const a = API(); (a && a.guard ? a.guard(tapButton) : tapButton)(id); });
    main.append(b);
  }
  // the strip: a tap on a fleet's dot picks it
  const hit = document.createElement('div'); hit.className = 'palmstrip';
  hit.addEventListener('click', (e) => {
    const a = API(); if (!a || !a.G || !PS.strip || PS.mode === 'planet') return;
    const r = hit.getBoundingClientRect(), x = (e.clientX - r.left) / PS.s, y = (e.clientY - r.top) / PS.s + 135;
    const fl = fleetsHere(a.G, a.ME, a.UI.sel, PS.mode === 'sats').slice(0, 10);
    const n = Math.floor((x - 4) / 12);
    if (y >= 136 && y <= 147 && n >= 0 && n < fl.length && x - 4 - 12 * n < 10) { a.UI.selFleet = fl[n].id; PS.last.fleet = fl[n].id; a.renderPanel(); a.draw(); }
  });
  main.append(hit);
  layoutButtons();
}
function layoutButtons() {
  for (const b of document.querySelectorAll('.palmbtn')) {
    const d = BUTTONS.find(e => e[0] === +b.dataset.id), [x, y] = at(d[0], d[2], d[3]);
    b.style.cssText = `left:calc(${x - 1}px * var(--pp));top:calc(${y - 1}px * var(--pp));width:calc(14px * var(--pp));height:calc(14px * var(--pp))`;
  }
}

// ---------- the hooks ----------
const prevPage = T.page;
T.page = (doc) => { if (prevPage) prevPage(doc); buildScreen(); setScale(); };
T.mapPixel = () => (ON() ? [PS.s, PS.s] : null);
T.mapBg = '#000';
T.bgStars = false;
T.mapFont = (n) => (ON() ? '11px "Palm OS"' : null);
T.mapSmooth = () => (ON() ? false : null);
// The map's zoom (FUN_00035cca, Map > Zoom In / Zoom Out, MBAR 1000's 10100 and 10101): 3, 6 or 12, a star at the map's origin plus its
// position (star +0x1c, +0x1e: tenths of a light year) x zoom / 10 (FUN_0003a2ac). The remake's unit is 2 light years (js/rules-original.js
// LY_PER_UNIT), so a unit is 2 x zoom Palm pixels: 6, 12 or 24. At 3 the stars are squares, from 5 pictures, from 9 with names
// (FUN_000128e8). The first view: zoom 12 (the captures' names) on your home (the captures; the origin's first value is not traced yet).
const ZOOMS = [6, 12, 24];
const prevZoomTo = T.zoomTo, prevFitView = T.fitView, prevPlanetPx = T.planetPx;
T.zoomTo = (s0, f) => {
  if (!ON()) return prevZoomTo ? prevZoomTo(s0, f) : Math.max(12, Math.min(140, s0 * f));
  let i = ZOOMS.findIndex(z => Math.abs(z - s0) < 0.01); if (i < 0) i = 2;
  return f > 1.2 ? ZOOMS[Math.min(2, i + 1)] : f < 1 / 1.2 ? ZOOMS[Math.max(0, i - 1)] : ZOOMS[i];
};
T.fitView = (v, c) => {
  if (!ON()) return prevFitView && prevFitView(v, c);
  const home = c.G.stars[c.G.players[c.ME].homeStar];
  v.s = 24; v.ox = c.mapW / 2 - home.x * v.s; v.oy = c.mapH / 2 - home.y * v.s;
};
// the 160 x 160 screen's own pictures: the low-density ones (tools/extract/palm.py, 'l' + the number) where the game has them (a planet
// in a box under 26 pixels: 2201-2207 for 2101-2107, FUN_000144b4)
T.planetPx = (sc) => (ON() ? 22 : prevPlanetPx ? prevPlanetPx(sc) : Math.max(18, Math.min(52, sc * 0.9)));
const prevStarLook = T.starLook;
T.starLook = (look, ctx) => {
  const r = prevStarLook ? prevStarLook(look, ctx) : look;
  if (!ON() || !r || !r.base) return r;
  const m = /^palm:b(\d+)$/.exec(r.base); if (!m) return r;
  const n = +m[1], lo = n >= 2101 && n <= 2107 ? n + 100 : n;
  return Object.assign({}, r, { base: 'palm:l' + lo });
};
const prevAfterDraw = T.afterDraw;
T.afterDraw = () => { if (prevAfterDraw) prevAfterDraw(); paint(); };
})();
