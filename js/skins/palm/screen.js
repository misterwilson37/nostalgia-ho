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
// (a 'palm:' row of js/ui-text.js first: a word that is the Palm's alone, or one that must be short for its screen)
const TL = (s) => { const a = window.HOAPI; if (!s) return s; try { if (!a || !a.tl) return s; const k = 'palm:' + s; return a.tl(window.HOUI && HOUI.has(k) ? k : s); } catch (e) { return s; } };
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
// a field's dotted line, on the screen's even columns, and the insertion point: two columns, the first over the words' last, down to the line
// (the emulator, 24 Dec 2026: Congratulation! and Creation's name, empty and filled)
const FIELD_GREY = [153, 153, 153];
const fieldLine = (x, y, w) => { for (let k = x + (x & 1); k < x + w; k += 2) px(k, y + 10, FIELD_GREY); };
const insertion = (x, y, w, W) => fill(x + Math.min(W - 1, w) - 1, y, 2, 11, BLACK);
// Palm OS 4's own colour for a pushed button (UIObjectSelectedFill): the captures' (37, 22, 139), the palette's #330099 (index 0x59)
const PUSHED = PAL[0x59];
const STRIP = entry(21);
const playerColour = (id) => entry(6 + Math.max(0, Math.min(17, id)));

// ---------- the screen made big ----------
const PS = { s: 0, W: 160, H: 160, grow: false, form: 'G', mode: 'planet', strip: true, last: { sel: undefined, fleet: undefined } };
function palmScale() {
  const mb = document.getElementById('menubar'), h = mb ? mb.getBoundingClientRect().height : 26;
  // (168: the screen's 160 and a gap of 4 Palm pixels on each side, so the bottom gets the same room as the top under the menu bar (Jake,
  // 3 Dec 2026: the setup's buttons sat against the window's bottom while the menus had a border above))
  const u = Math.min(window.innerWidth, window.innerHeight - h) / 168;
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
  // (a white margin of 3 at the window's left and right, the gap the map has from the buttons, where there is room: Jake, 31 Dec 2026)
  const cols = Math.floor(window.innerWidth / PS.s), gap = PS.grow ? Math.max(0, Math.min(3, Math.floor((cols - 160) / 2))) : 0;
  PS.W = PS.grow ? Math.max(160, cols - 2 * gap) : 160; de.style.setProperty('--pgap', String(gap));
  PS.H = PS.grow ? Math.max(160, Math.floor((window.innerHeight - mh) / PS.s)) : 160;
  DX = PS.W - 160; DY = PS.H - 160;
  de.style.setProperty('--pp', String(PS.s || 1));
  // (the screen sits midway in the room under the menu bar, at least 4 Palm pixels from each edge: --ptop, its gap above)
  de.style.setProperty('--ptop', (PS.grow ? 0 : Math.max(4 * PS.s, Math.floor((window.innerHeight - mh - PS.H * PS.s) / 2))) + 'px');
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
T.palmScreen = PS; T.palmPaint = () => paint(); T.palmOpen = (f) => ({ prefs: openPalmPrefs, auto: openPalmAutoPlay, about: () => pdOpen(PDF.about), ranks: () => pdOpen(PDF.ranks), congrats: () => pdOpen(Object.assign({}, PDF.congrats, { rank: 3 })), find: () => findStar(), menu: () => { PM.m = +f[4] || 0; openMenu(f.length > 4); } }[f.slice(0, 4) === 'menu' ? 'menu' : f] || (() => {}))();

// ---------- a 160 x 160 picture, pixel by pixel ----------
let fb = null, fbCtx = null, img = null;
function fbInit() {
  if (fb) return;
  fb = document.createElement('canvas'); fb.id = 'palmchrome'; fb.width = 160; fb.height = 160; fb.setAttribute('aria-hidden', 'true');
  fbCtx = fb.getContext('2d'); img = fbCtx.createImageData(160, 160);
}
const clear = () => { const d = img.data; for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = 0; } };
let CLIPB = Infinity; // (a lower clip, while a list is drawn into its window: the $ bars)
// (on a grown screen a form, an alert or Find is the Palm's own 160 x 160 screen, or the part of it that it covers, set down in the middle of it: BX, while it is being drawn. Jake, 30 Dec 2026)
let BX = null;
function px(x, y, c) { if (x < 0 || y < 0 || x >= (BX ? 160 : PS.W) || y >= (BX ? 160 : PS.H) || y >= CLIPB) return; const i = BX ? ((y + BX.y) * PS.W + x + BX.x) * 4 : (y * PS.W + x) * 4, d = img.data; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
function fill(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); }
// Palm OS's rounded rectangles: the corner's pixels as the captures show them (the map's
// corner of 7: 4, 2, 1, 1); `inset(k)` the row k from the top or bottom edge
const ROUND = { 2: [2, 1], 3: [1], 4: [3, 1, 1], 7: [4, 2, 1, 1] }; // (2: a button's white fill on black, video001's Info and OK) // (3: the strip's fill, which shows past its frame's corners: capture 012)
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
const fontOf = (bold) => window.PALMFONTS[bold === 2 ? 'large' : bold === 3 ? 'largeBold' : bold ? 'bold' : 'std']; // (a form object's font: 0 std, 1 bold, 2 large, 3 large bold)
// Turkish letters the Palm's fonts (Palm OS's Latin set, Windows' 1252) don't have, built from the font's own pieces (the remake's
// own languages only): ı is i without its dot; İ is Ï with i's one dot; ş and Ş take ç's and Ç's cedilla; ğ and Ğ a breve (a u, two
// pixels wider than its foot) where š and Š have their caron, Ğ squeezed a row as the font squeezes Š (the row most like the next one
// dropped). Any other letter missing: its plain letter.
// BEGIN trGlyph
function trGlyph(f, ch, cp) {
  const G = (c) => { const u = c.codePointAt(0); return f.g[u < 256 ? u : cp[u]]; };
  const R = (g) => g.slice(3), mk = (g, rows) => [g[0], g[1], g[2], ...rows];
  const cluster = (r) => { const s = r.findIndex(Boolean); let e = s; while (e < r.length && r[e]) e++; return [s, e]; };
  const place = (v, w, W, dx) => { const x = W >= w ? v << (W - w) : v >> (w - W); return dx >= 0 ? x >> dx : x << -dx; };
  const bits = (v) => { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; };
  const lo = (v, w) => { for (let i = 0; i < w; i++) if ((v >> (w - 1 - i)) & 1) return i; return 0; };
  // the accented letter's mark: its top rows, above the plain letter's top (where the mark runs into the letter, as large Š)
  const markOf = (d, p) => { const dr = R(d), top = R(p).findIndex(Boolean), [s, e] = cluster(dr);
    const rows = []; for (let k = s; k < (e <= top + 1 ? e : top); k++) if (dr[k]) rows.push(k);
    const end = rows.length ? rows[rows.length - 1] + 1 : top, body = dr.findIndex((v, k) => k >= end && v); return { rows, drop: Math.max(0, body - top) }; };
  const breve = (base, rows) => {
    const r = R(base).slice(), W = base[2];
    if (rows.length === 1 && rows[0] > 0) rows = [rows[0] - 1, rows[0]];
    let all = 0; r.forEach(v => { all |= v; }); let l = W, h = -1;
    for (let i = 0; i < W; i++) if ((all >> (W - 1 - i)) & 1) { l = Math.min(l, i); h = Math.max(h, i); }
    const c = (l + h) / 2, at = (i) => (i >= 0 && i < W ? 1 << (W - 1 - i) : 0);
    rows.forEach((k, j) => { r[k] = j === rows.length - 1 ? at(Math.floor(c - 0.5)) | at(Math.floor(c + 0.5)) : at(Math.floor(c - 1.5)) | at(Math.floor(c + 1.5)); });
    return r;
  };
  switch (ch) {
    case 'ı': { const g = G('i'); if (!g) return null; const r = R(g).slice(), [s, e] = cluster(r); for (let k = s; k < e; k++) r[k] = 0; return mk(g, r); }
    case 'İ': { const d = G('Ï'), i = G('i'); if (!d || !i) return null; const r = R(d).slice(), [s, e] = cluster(r), ir = R(i), [is, ie] = cluster(ir);
      const dx = lo(r[r.length - 1] || r.find((v, k) => k >= e && v), d[2]) - lo(ir.find((v, k) => k >= ie && v), i[2]);
      for (let k = s; k < e; k++) r[k] = 0; for (let k = 0; k < ie - is; k++) if (e - (ie - is) + k >= 0) r[e - (ie - is) + k] = place(ir[is + k], i[2], d[2], dx); return mk(d, r); }
    case 'ş': case 'Ş': { const up = ch === 'Ş', b = G(up ? 'S' : 's'), d = G(up ? 'Ç' : 'ç'), p = G(up ? 'C' : 'c'); if (!b || !d || !p) return null;
      const r = R(b).slice(), dx = Math.max(0, Math.floor((b[2] - d[2]) / 2));
      R(d).forEach((v, k) => { const m = v & ~(R(p)[k] || 0); if (m) r[k] |= place(m, d[2], b[2], dx); }); return mk(b, r); }
    case 'ğ': { const b = G('g'), d = G('š'), p = G('s'); if (!b || !d || !p) return null; return mk(b, breve(b, markOf(d, p).rows)); }
    case 'Ğ': { const b = G('G'), d = G('Š'), p = G('S'); if (!b || !d || !p) return null;
      const M = markOf(d, p); let r = R(b).slice();
      // (squeezed as the font squeezes Š: of the two rows most alike, the one with less ink goes)
      for (let n = 0; n < M.drop; n++) { const [s, e] = cluster(r); let best = -1, bv = 99; for (let j = s + 1; j < e - 2; j++) { const v = bits(r[j] ^ r[j + 1]); if (v < bv) { bv = v; best = bits(r[j]) <= bits(r[j + 1]) ? j : j + 1; } } if (best < 0) break; r.splice(best, 1); r.unshift(0); }
      return mk(b, breve(mk(b, r), M.rows)); }
  }
  return null;
}
// END trGlyph
const TRG = new Map();
const glyph = (f, ch) => {
  const u = ch.codePointAt(0), c = u < 256 ? u : CP[u]; if (c != null && f.g[c]) return f.g[c];
  const key = f.height + (f === fontOf(true) ? 'b' : f === fontOf(3) ? 'B' : f === fontOf(2) ? 'L' : 's') + ch;
  if (!TRG.has(key)) { let g = trGlyph(f, ch, CP); if (!g) { const b = ch.normalize('NFD')[0]; g = b !== ch && b.codePointAt(0) < 256 ? f.g[b.codePointAt(0)] || null : null; } TRG.set(key, g); }
  return TRG.get(key) || f.g.m;
};
function width(s, bold) { const f = fontOf(bold); let w = 0; for (const ch of s) w += glyph(f, ch)[1]; return w; }
// (maxW: cut to that width, with the ellipsis as WinDrawTruncChars does; plain: without, as FntCharsInWidth does, FUN_0003e41e's cells)
function text(s, x, y, c, bold, maxW, plain) {
  if (!s) return 0;
  if (maxW != null) s = plain ? cutPlain(s, maxW, bold) : cut(s, maxW, bold);
  if (PS.log) PS.log.push({ s, x, y, w: width(s, bold), h: fontOf(bold).ascent }); // (tools/palm-words-check.js)
  const f = fontOf(bold); let pen = x;
  for (const ch of s) {
    const g = glyph(f, ch), off = g[0], cols = g[2];
    for (let r = 0; r < f.height; r++) { const b = g[3 + r]; if (b) for (let i = 0; i < cols; i++) if ((b >> (cols - 1 - i)) & 1) px(pen + off + i, y + r, c); }
    pen += g[1];
  }
  return pen - x;
}
// WinDrawTruncChars: as many letters as fit, a cut word ending in the ellipsis (chrEllipsis, 0x85)
function cutPlain(s, w, bold) { while (s.length && width(s, bold) > w) s = s.slice(0, -1); return s; }
function cut(s, w, bold) { if (width(s, bold) <= w) return s; while (s.length && width(s + '\u2026', bold) > w) s = s.slice(0, -1); return s + '\u2026'; }

// ---------- the form ----------
// tFRM 1400's push buttons: [id, label, x, y], 12 x 12 each (group 1: G $ H B F; E alone; the strip's 1407)
const BUTTONS = [[1405, 'G', 147, 1], [1403, '$', 147, 14], [1404, 'H', 147, 27], [1402, 'B', 147, 42], [1408, 'F', 147, 55], [1406, 'E', 147, 71], [1407, 'I', 147, 146]];
// (where a button is on a grown screen: the column at the right edge, the strip's button at the bottom)
const at = (id, x, y) => [x + DX, id === 1407 ? y + DY : y];
function pushButton(label, x, y, on, bold = true) {
  frame(x, y, 12, 12, BLACK, false);
  fill(x, y, 12, 12, on ? PUSHED : WHITE);
  const w = width(label, bold);
  text(label, x + Math.ceil((12 - w) / 2), y, // (CtlDrawControl: (12 - width + 1) / 2 in, the captures
    on ? WHITE : BLACK, bold);
}
// the year downwards: bold figures 9 pixels apart from (154, 94) (the captures), from (154, 84) once it has five (FUN_0006854a)
function year(y) { const y0 = y >= 10000 ? 84 : 94; String(y).split('').forEach((ch, i) => text(ch, 154 + DX, y0 + 9 * i, BLACK, true)); }
// Auto Play running (the page's run, its STOP button): E reads "A", pushed, and a tap on it stops the run (FUN_0006876a, FUN_000682ae)
const autoOn = () => !!document.getElementById('autostop');
// the buttons' labels: $ reads "€" with Money in € (FUN_000687e0: prefs +0x2e6), E "A" while Auto Play runs
const btnLabel = (id, l) => (id === 1403 && API() && API().G && window.HO.currency(API().G) === '€' ? '€' : id === 1406 && autoOn() ? 'A' : l);

const fleetsHere = (G, ME, sid, sat) => { const a = API(); const fl = G.fleets.filter(f => f.owner === ME && f.star === sid && f.to == null && !!f.sat === !!sat); return a.fleetOrder ? a.fleetOrder(fl) : fl; };
// (FUN_0004baaa, FUN_0004bc80: the strips and the map list yours, then those of your allies you see, rs.seesFleet, player by player)
const fleetsSeen = (G, ME, sid, sat) => { const a = API(); return fleetsHere(G, ME, sid, sat).concat(G.fleets.filter(f => f.owner !== ME && f.star === sid && f.to == null && !!f.sat === !!sat && a.seesFleet(f)).sort((p, q) => p.owner - q.owner)); };
// (Organize Fleets opens, FUN_00034854: yours there, satellites too (the star's +0x20), and any fleet but satellites, yours or an ally's you see, FUN_0004ba84)
const canGroup = (G, ME, sid) => G.fleets.some(f => f.owner === ME && f.star === sid && f.to == null) && fleetsSeen(G, ME, sid, false).length > 0;
// FUN_0004b30c / FUN_0004b70c: a fleet's words
function fleetWords(G, f) {
  const H = window.HO, ds = [];
  for (const k in f.ships) { const n = f.ships[k]; if (!n) continue; const d = H.getDesign(G, f.owner, +k); if (d) ds.push([d, n]); }
  if (!ds.length) return TL('Empty Fleet');
  // (a fleet's own name, fleet +0, is set only by the player in the Palm game; the remake's fleets carry their first design's name and
  // the remake has no Palm way to name one, so the words are always the design's)
  // (FUN_0004b30c: the pile with the greatest count x attack, type +0x1a, designCost's att; the first on a tie; cut to 39)
  const cost = (d) => { try { const c = H.designCost(G, d); return c.att || 0; } catch (e) { return 0; } };
  let best = ds[0]; for (const e of ds) if (e[1] * cost(e[0]) > best[1] * cost(best[0])) best = e;
  const [d, n] = best, total = ds.reduce((a, e) => a + e[1], 0);
  const kinds = { scout: 0, dread: 1, fighter: 2, tanker: 3, colony: 4, satellite: 5, bio: 6 };
  const SING = ['Scout', 'Dreadnought', 'Fighter', 'Tanker', 'Colony Ship', 'Satellite', 'Biological'];
  const kind = TL(SING[kinds[d.type] != null ? kinds[d.type] : 2]);
  let s = n === 1 ? `${TL('one')} ${d.name} (${d.W}/${d.S}) ${kind}` : `${n} ${d.name} (${d.W}/${d.S}) ${kind}s`;
  if (ds.length > 1) s += ` +${total - n}`;
  return s.slice(0, 39);
}

// the production bar (FUN_0003b3ae): for your colony that can both terraform and mine (colony +2 and +4 not -1), Tbmp 9500 (7 x 22,
// green at the top to blue) at (4, 136) and a 7 x 2 line in entry 17, red, at 136 + trunc(20 x the mining share / 1000); the name and
// the population then at x 14 (FUN_0003b4e0). A pen in (2, 134, 11, 26) drags it (FUN_0003ab0a): the mining share clamp(y - 136, 0,
// 20) x 1000 / 20, terraforming the rest; the page's own split (star.terra).
function prodBar(G, p, s) {
  if (s.owner !== API().ME) return null;
  // (both bars not -1, FUN_0003ab0a's and FUN_0003b3ae's test, read from the ruleset's bars where it keeps them)
  const rs = window.HO.rules(G), b = rs.bars ? rs.bars(s) : null;
  if (b ? b[0] < 0 || b[1] < 0 : s.t === p.homeT || !(s.metal > 0)) return null;
  return { m: b ? b[1] : 1000 - pm(s.terra || 0), sid: s.id };
}
function barDrag(y) { barSet(Math.trunc(Math.max(0, Math.min(20, y - 136)) * 1000 / 20)); }
function barSet(m) {
  const a = API(), b = PS.bar; if (!a || !b) return;
  const s = a.G.stars[b.sid], rs = window.HO.rules(a.G); if (rs.setBars) rs.setBars(s, 1000 - m, m); else s.terra = (1000 - m) / 1000; a.save && a.save(); a.renderPanel(); paint();
}
// (the same bar by the keyboard, the remake's own: a slider over it, a step of the arrows one of its 20 rows)
function barKeys() {
  const at = document.querySelector('.palmstrip'); if (!at) return; let n = at.querySelector('.palmprod');
  if (!n) { n = document.createElement('div'); n.className = 'palmprod'; n.tabIndex = 0; n.setAttribute('role', 'slider'); n.setAttribute('aria-orientation', 'vertical'); n.setAttribute('aria-valuemin', '0'); n.setAttribute('aria-valuemax', '100');
    n.addEventListener('keydown', (e) => { const d = { ArrowDown: 50, ArrowRight: 50, ArrowUp: -50, ArrowLeft: -50 }[e.key]; if (!d || !PS.bar || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); e.stopPropagation(); barSet(Math.max(0, Math.min(1000, PS.bar.m + d))); });
    at.append(n); }
  const on = PS.form === 'G' && PS.strip && PS.mode === 'planet' && !!PS.bar; n.hidden = !on; if (!on) return;
  n.setAttribute('aria-label', TL('Terraform') + ' / ' + TL('Mine')); n.setAttribute('aria-valuenow', String(Math.round(PS.bar.m / 10)));
}
function stripPlanet(G, ME, sid) {
  const a = API(), H = window.HO; PS.bar = null;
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
    PS.bar = mine ? prodBar(G, p, s) : null;
    const nx = PS.bar ? 14 : 4;
    if (mine) {
      const pop = H.popNum(G, s.pop), S = H.rules(G).shortMoney;
      const full = a.fmt(pop); // (in full under another version's rules, unless it would run into the metal: the Claude rules' 1,000,000,000 people)
      text(pop < 1e6 || (!S && width(full) <= 52 - nx) ? full : (S ? S.fn : H.RULESETS.palm.shortMoney.fn)(pop, false), nx, 147 + DY, BLACK, false, 50, true);
      // (colony +6: last turn's income, stored by the turn (FUN_00054d94) as the 5.0.5 turn keeps s.oInc; a colony without one, the
      // projection)
      text(a.panelFig('planetIncome', s.oInc != null ? s.oInc : H.planetIncome(G, p, s), true), 54, 135 + DY, BLACK, false, 50, true);
    }
    text(a.degF(72 + (src.t - p.homeT)), 108, 135 + DY, BLACK, false, 50, true);
    text(H.gravText(G, src.g, p.homeG), 108, 147 + DY, BLACK, false, 50, true);
    text(src.metal >= 1 ? a.panelFig('planetMetal', src.metal, false) : TL('no metal'), 54, 147 + DY, BLACK, false, 50, true);
    nameW = 54 - (mine ? nx + 4 : 0);
  }
  text(s.name, PS.bar ? 14 : 4, 135 + DY, BLACK, true, nameW);
}
function lineAlone(s) { const w = width(s, true); text(s, 4 + Math.max(0, Math.floor((MW() - w) / 2)), 141 + DY, BLACK, true); }
function stripFleets(G, ME, sid, sat) {
  if (sid == null) return lineAlone(TL('No Planet Selected'));
  const UI = API().UI, fl = fleetsSeen(G, ME, sid, sat).slice(0, 10);
  if (!fl.length) return lineAlone(TL(sat ? 'No Satellites' : 'No Ships'));
  fl.forEach((f, n) => {
    const x = 4 + 12 * n, col = playerColour(f.owner), on = f.id === UI.selFleet;
    if (on) {
      frame(x, 137 + DY, 9, 9, WHITE, true);
      dot(x + 1, 138 + DY, 7, col);
    } else dot(x, 137 + DY, 9, col);
    // (0x3bd8a-0x3bdee, 0x3c30e-0x3c374: a fleet marked by Dismantle Current Fleet, fleet +0x72, gets WinInvertLine from corner to
    // corner of its dot's box, both ends inclusive, so the X runs one pixel past the box at the right-hand ends)
    if (f.scrap301) { const bx = on ? x + 1 : x, by = (on ? 138 : 137) + DY, w = on ? 7 : 9; invLine(bx, by, w, 1); invLine(bx + w, by, w, -1); }
    if (on) {
      const words = (f.owner === ME ? '' : G.players[f.owner].name + "'s ") + fleetWords(G, f); // (0x3c4c6)
      text(sat ? words : stripCut(words, MW() - 4), 4, 147 + DY, BLACK, false, MW() - 4, true);
    }
  });
}
// (FUN_0003ba76, 0x3be96-0x3bf48) the ships strip's words: FntCharsInWidth gives the characters that fit (trailing spaces dropped);
// when they do not all fit and there is a "+", the tail from the "+" is kept after the ellipsis (0x18) and the head cut to make room
// (so "...Fighte…+3": the space before the "+" goes); with no "+", the last character that fits becomes the ellipsis
function stripCut(s, w) {
  let L = 0; while (L < s.length && width(s.slice(0, L + 1)) <= w) L++;
  if (L >= s.length) return s;
  while (L > 0 && s[L - 1] === ' ') L--;
  const p = s.indexOf('+');
  if (p < 0) return s.slice(0, Math.max(0, L - 1)) + '\u2026';
  const t = s.length - p;
  return s.slice(0, Math.max(0, L - t - 2)) + '\u2026' + s.slice(p, p + t);
}
function invPx(x, y) {
  if (x < 0 || y < 0 || x >= (BX ? 160 : PS.W) || y >= (BX ? 160 : PS.H)) return;
  const i = BX ? ((y + BX.y) * PS.W + x + BX.x) * 4 : (y * PS.W + x) * 4, d = img.data; px(x, y, invert([d[i], d[i + 1], d[i + 2]]) || BLACK);
}
function invLine(x, y, n, dir) { for (let k = 0; k <= n; k++) invPx(x + dir * k, y + k); }

const radFull = () => { const a = API(); if (!a || !a.G) return false; const RH = window.HO.rules(a.G).radicalHand; return !!RH && !window.HO.feature(a.G, 'noRadical') && RH.cards(a.G, a.G.players[a.ME]).length >= 4; };
function paint() { paint0(); busyOver(); barKeys(); }
function paint0() {
  const a = API();
  if (!ON() || !a || !fb) return;
  de.classList.toggle('palmradfull', PS.form === '$' && PS.tab === 'tech' && radFull());
  if (PS.form === 'creation' && CR.f && !CR.away) de.classList.add('palmform', 'palmcreation'); else de.classList.remove('palmcreation'); // (back from a form its menu opened)
  // (the shape picture is laid on after; the bar with its shadow and the pull-down with its margin and shadow are put back over it)
  const full = PS.form === 'creation' ? () => { paintCreation(a); drawMenus(); } : PS.form === 'build' && a.G ? () => paintBuild(a) : PS.form === 'organize' && a.G ? () => paintOrganize(a) : PS.form === 'prefs' ? paintPrefs
    : PS.form === 'autoplay' ? paintAutoPlay : PS.form === 'battle' && a.G && BT.b ? paintBattle : PS.form === 'pd' && PD.on ? pdPaint : null;
  placeInputs();
  if (full) {
    clear(); const b = formBox(); if (b) underForm(a);
    inBox(b, () => { full(); if (b) formEdge(b); if (/^(creation|build|organize|pd)$/.test(PS.form)) drawAlert(); });
    fbCtx.putImageData(img, 0, 0);
    if (PS.form === 'creation' && CR.pic) {
      const X = b ? b.x : 0, Y = b ? b.y : 0; fbCtx.imageSmoothingEnabled = false; fbCtx.drawImage(CR.pic, X + 2, Y + 29);
      if (PM.open) { const g = menuGeom()[PM.m]; fbCtx.putImageData(img, 0, 0, X, Y, 160, 15); fbCtx.putImageData(img, 0, 0, X + g.dx - 1, Y + 14, g.dw + 3, g.dh + 3); }
      if (PS.alert && !PS.alert.tips) { const t = alertGeom().top; fbCtx.putImageData(img, 0, 0, X, Y + t, 160, 160 - t); } // (an alert over Creation: over the galaxy's picture too)
    }
    if (/^(creation|build|organize|pd)$/.test(PS.form)) alertIcon();
    return;
  }
  if (!a.G) return;
  const G = a.G, ME = a.ME, UI = a.UI;
  // the selection's changes pick the strip's mode: a star picked shows the star, a fleet picked (its dot on the map) the ships
  if (UI.selFleet !== PS.last.fleet && UI.selFleet != null) { const f = G.fleets.find(x => x.id === UI.selFleet); PS.mode = f && f.sat ? 'sats' : 'ships'; }
  else if (UI.sel !== PS.last.sel) PS.mode = 'planet';
  PS.last = { sel: UI.sel, fleet: UI.selFleet };
  if (G.palmHistTurn !== G.turn) keepHistory(a);
  clear();
  if (PS.form === '$') { paintMoney(a, G, ME); finishPaint(G); return; }
  const hb = histBox(); de.classList.toggle('palmhistbox', PS.form === 'H' && !!hb);
  if (PS.form === 'H' && hb) { paintGalaxy(G, ME, UI); inBox(hb, () => { paintHistory(a, G, ME); formEdge(hb, 152); }); finishPaint(G); return; }
  if (PS.form === 'H') { paintHistory(a, G, ME); finishPaint(G); return; }
  paintGalaxy(G, ME, UI);
  finishPaint(G);
}
function paintGalaxy(G, ME, UI) {
  // (the map's corners: T.mapUnder, under the stars)
  fill(MW(), 0, 17, PS.H, WHITE);
  // the strip (FUN_0003b230)
  if (PS.strip) {
    fill(0, 132 + DY, MW(), 28, WHITE);
    fillRound(0, 135 + DY, MW(), 24, 3, STRIP);
    frame(1, 135 + DY, MW() - 2, 24, BLACK, true);
    if (PS.mode === 'planet') stripPlanet(G, ME, UI.sel);
    else stripFleets(G, ME, UI.sel, PS.mode === 'sats');
  }
}
// ---------- a form on a grown screen (modern conveniences) ----------
// Its place: the whole 160 x 160 in the middle, with a margin (as much of 4 as there is room for) and the dialogs' own frame round it; a form or an alert that covers only the screen's foot is put in the middle itself.
// (Message History too, its 143 and its scroll bar, over the map: on the handheld it is the whole screen beside the buttons, capture 015, and as wide as a window it was all white. Jake, 30 Dec 2026. In a window too narrow for that it stays whole)
const histBox = () => { if (!PS.grow || MW() < 156) return null; const m = edgeRoom(); return { x: (MW() - 152) >> 1, y: DY >> 1, pad: Math.min(4, ((MW() - 152) >> 1) - 2), head: m, foot: m }; };
// (the same margin above and below, as much of 4 as there is room for with the frame's 2)
const edgeRoom = () => Math.max(0, Math.min(4, (DY >> 1) - 2));
const FULL_FORMS = ['creation', 'build', 'organize', 'prefs', 'autoplay', 'battle', 'pd'];
const midBox = (top) => (PS.grow ? { x: DX >> 1, y: Math.max(-top, ((PS.H - (160 - top)) >> 1) - top) } : null);
function formBox() {
  if (!PS.grow || !FULL_FORMS.includes(PS.form)) return null;
  const pad = Math.max(0, Math.min(4, (DX >> 1) - 2));
  if (PS.form === 'pd' && PD.on && !PD.def.title && !pdF().objects.some(o => o.type === 'title')) { const m = edgeRoom(); return { x: DX >> 1, y: DY >> 1, pad, head: m, foot: m }; } // (no title bar at its top: Armageddon)
  const foot = Math.max(0, Math.min(4, DY - 4)); return { x: DX >> 1, y: (DY - foot) >> 1, pad, foot };
}
const alertBox = () => (!PS.grow || !PS.alert ? null : formBox() || midBox(PS.alert.tips ? 0 : alertGeom().top));
const overBox = () => (FS.on ? midBox(fsTop()) : PD.on && PD.overlay ? midBox(pdF().frame[1] - 2) : formBox()); // (what the form's own taps and fields are measured from)
function inBox(b, f) { const was = BX; BX = b || was; try { f(); } finally { BX = was; } }
function placeInputs() { const b = overBox(); de.style.setProperty('--fox', String(b ? b.x : 0)); de.style.setProperty('--foy', String(b ? b.y : 0)); }
// (the margin and the frame; none round a form that draws its own, Preferences' kind; a title bar right across the form goes on across the margin)
function formEdge(b, w = 160) {
  const d = img.data, at = (x, y) => ((y + b.y) * PS.W + x + b.x) * 4, is = (x, y) => { const i = at(x, y); return d[i] === PUSHED[0] && d[i + 1] === PUSHED[1] && d[i + 2] === PUSHED[2]; };
  if (is(0, 80) && is(w - 1, 80)) return;
  const put = (x, y, c) => { const X = x + b.x, Y = y + b.y; if (X < 0 || Y < 0 || X >= PS.W || Y >= PS.H) return; const i = (Y * PS.W + X) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
  const l = -b.pad, r = w + b.pad, e = 160 + b.foot, t = -(b.head || 0);
  for (let y = t; y < 0; y++) for (let x = l; x < r; x++) put(x, y, WHITE);
  for (let y = 0; y < e; y++) { const c = y < 160 && is(0, y) && is(w - 1, y) ? PUSHED : WHITE; for (let x = l; x < 0; x++) put(x, y, c); for (let x = w; x < r; x++) put(x, y, c); if (y >= 160) for (let x = 0; x < w; x++) put(x, y, WHITE); }
  for (let y = t - 2; y < e + 2; y++) for (let x = l - 2; x < r + 2; x++) if ((y < t || y >= e || x < l || x >= r) && !((x === l - 2 || x === r + 1) && (y === t - 2 || y === e + 1))) put(x, y, PUSHED);
}
// (the screen it was opened from, round it: the map's, $'s or H's, whose buttons wait until the form is put away)
function underForm(a) {
  if (!a.G) return; const f = PS.form, L = PS.log; PS.log = null; PS.form = PS.prevForm === '$' || PS.prevForm === 'H' ? PS.prevForm : 'G';
  try { if (PS.form === '$') paintMoney(a, a.G, a.ME); else if (PS.form === 'H' && !histBox()) paintHistory(a, a.G, a.ME); else paintGalaxy(a.G, a.ME, a.UI); formButtons(a.G); } finally { PS.form = f; PS.log = L; }
}
// the buttons a form has (tFRM 1400: all; tFRM 1600: G $ H E), the year, the menus
const FORM_BUTTONS = { G: [1405, 1403, 1404, 1402, 1408, 1406, 1407], $: [1405, 1403, 1404, 1406], H: [1405, 1403, 1404, 1406], creation: [], build: [], organize: [], prefs: [], autoplay: [], battle: [], pd: [] };
function formButtons(G) {
  for (const [id, l, x0, y0] of BUTTONS) if (FORM_BUTTONS[PS.form].includes(id)) pushButton(btnLabel(id, l), ...at(id, x0, y0), (id === 1406 && autoOn()) || (id === 1405 && PS.form === 'G' && !PS.held) || (id === 1403 && PS.form === '$') || (id === 1404 && PS.form === 'H') || (id === 1407 && PS.strip) || id === PS.held);
  year(G.year);
}
function finishPaint(G) {
  formButtons(G);
  if (FS.on) inBox(overBox(), drawFind); else if (PD.on && PD.overlay) inBox(overBox(), pdPaint);
  inBox(alertBox(), drawAlert);
  drawMenus();
  fbCtx.putImageData(img, 0, 0);
  alertIcon();
  if (PS.form === 'G' && PS.strip && PS.mode === 'planet' && PS.bar && !PM.open) {
    const im = API().IMG['palm:l9500']; if (im && im.width) { fbCtx.imageSmoothingEnabled = false; fbCtx.drawImage(im, 4, 136 + DY); }
    fbCtx.fillStyle = css(entry(17)); fbCtx.fillRect(4, 136 + DY + Math.trunc(20 * PS.bar.m / 1000), 7, 2);
  }
  if (PS.form === 'H' && PS.hPic && !PM.open) {
    // (a form or an alert open over it covers it from its top down: Congratulation! on the Palm, 24 Dec 2026)
    const cut = Math.min(PD.on && PD.overlay ? pdF().frame[1] - 2 : PS.H, PS.alert ? PS.alert.tips ? 0 : alertGeom().top : PS.H);
    fbCtx.save(); fbCtx.beginPath();
    if (PS.grow) { fbCtx.rect(0, 0, PS.W, PS.H); for (const [b, t] of [[PD.on && PD.overlay && overBox(), PD.on && PD.overlay ? pdF().frame[1] - 2 : 0], [alertBox(), PS.alert && !PS.alert.tips ? alertGeom().top : 0]]) if (b) fbCtx.rect(b.x, b.y + t, 160, 160 - t); fbCtx.clip('evenodd'); }
    else { fbCtx.rect(0, 0, PS.W, Math.max(0, cut)); fbCtx.clip(); }
    const hb = histBox(); if (hb) fbCtx.translate(hb.x, hb.y);
    fbCtx.imageSmoothingEnabled = false; fbCtx.drawImage(PS.hPic.im, PS.hPic.x, PS.hPic.y);
    // (0x13434-0x1355c: a technology's new level in ledFont, NFNT 10003, at the place + (2, 18): winMask in entry 0 then winOverlay
    // in entry 4, the same glyphs at the same place, so red figures over the picture)
    const f = window.PALMFONTS.digits;
    if (PS.hPic.lvl != null && f) { fbCtx.fillStyle = css(entry(4)); let pen = 4; for (const ch of String(PS.hPic.lvl)) { const g = glyph(f, ch), cols = g[2]; for (let r = 0; r < f.height; r++) { const bb = g[3 + r]; if (bb) for (let i = 0; i < cols; i++) if ((bb >> (cols - 1 - i)) & 1) fbCtx.fillRect(pen + g[0] + i, 32 + r, 1, 1); } pen += g[1]; } }
    fbCtx.restore();
  }
}


// ---------- the $ form (tFRM 1600, FUN_00047f54, FUN_00048e7a; docs/status-palm.md, unit 3) ----------
// A round frame round the left part; "Metal:" (9,2), "Savings:" (2,16), "Income:" (4,30) and their figures at x 39, 36, 36, their changes
// at x 89; the Planets (37,50,40,12) and Tech (77,50,40,12) push buttons; then the bars: rows 13 apart from y 70, a bar 10 high from x 52
// to 141 with a black line at x 51, the names at x 2; in Planets Savings then Tech, a black rule at y 96, then the colonies (the
// selected one's name in the colour-table's entry 6, underlined); in Tech the six areas. The grey grid at the scale's 100 ... 1,000 per
// mille. A bar's colour (FUN_0004a522): technology palette 5 + 6 x (share / 66); Tech in the budget the same; Savings 0x74 + 6 x
// (share / 166); a colony green x its terraforming share + blue x its mining share (red for green when its gravity is more than 2.56
// times off yours), the nearest palette colour (WinRGBToIndex). A locked bar: its words 11 in, no bar (barLockedPalm). The page's own
// bar controls lie over these, unseen, so a drag keeps the Palm's rules (rs.dragShare, rs.barScale).
PS.tab = 'planets'; PS.mscroll = 0;
// (the colonies that fit under the rule: rows 13 apart from y 99 down to the frame)
const colFit = () => Math.max(1, Math.floor((PS.H - 4 - 99 + 3) / 13));
const nearestPal = (c) => { let best = 0, bd = 1e9; for (let i = 0; i < 231; i++) { const q = PAL[i], d = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (d < bd) { bd = d; best = i; } } return PAL[best]; };
const pm = (f) => Math.max(0, Math.min(1000, Math.round((f || 0) * 1000)));
// The bars' room (FUN_0004884a): the list's 135 wide less the names' 50 and one, so 84 pixels, and a share's place in it (FUN_00049e32's table, FUN_00049db4: the first pixel worth
// more than the share, less one). Jake's captures and CloudPilot have the ten lines at 76, 90, 100, 108, 114, 120, 124, 129, 132 and 136 (it was 90 wide here until 24 Dec 2026)
T.why = () => ({ nofix: true, evac: ['Evacuate Planet', 'Galaxy'], dip: ['Dip Into Savings…', 'Galaxy'] });
const MBW = () => 84 + DX; T.barPoints = () => (ON() ? MBW() : 84); // (a drag goes by the bar's whole pixels, rs.barPixels: 84, more only where the screen is wider)
const barAt = (w) => (share) => { for (let i = 1; i <= w; i++) if (share < (i === w ? 1000 : Math.trunc((Math.exp(77 * i / w / 32.11 + 2.302) - 10) * 10))) return i - 1; return w; };
function moneyRows(a, G, ME) {
  const H = window.HO, p = G.players[ME], rows = [];
  if (PS.tab === 'tech') {
    const names = { range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shields', mini: 'Mini', radical: 'Radical' };
    H.TECHS.filter(k => !(k === 'radical' && H.feature(G, 'noRadical'))).forEach((k, i) => {
      const lvl = k === 'radical' ? ' --' : String(p.tech[k]).padStart(2, '0'); // (" --": its bar under the figures' bars, capture 062; FUN_0004a1a8)
      rows.push({ key: k, y: 70 + 13 * i, label: lvl + '| ' + TL(names[k]), share: p.talloc[k], col: PAL[(5 + 6 * Math.trunc(pm(p.talloc[k]) / 66)) & 0xff], tech: true });
    });
    return rows;
  }
  const b = p.budget;
  rows.push({ key: 'savings', y: 70, label: TL('Savings'), share: b.savings, col: PAL[(0x74 + 6 * Math.trunc(pm(b.savings) / 166)) & 0xff] });
  rows.push({ key: 'tech', y: 83, label: TL('Tech'), share: b.tech, col: PAL[(5 + 6 * Math.trunc(pm(b.tech) / 66)) & 0xff] });
  const RS = H.rules(G), own = H.colonies(G, ME), cl = RS.colSlots ? RS.colSlots(G, p).map(id => own.find(s => s.id === id)).filter(Boolean) : [], cols = cl.concat(own.filter(s => !cl.includes(s))); // (the player's own list: T.colonyList)
  PS.mscroll = Math.max(0, Math.min(PS.mscroll, cols.length - colFit()));
  cols.forEach((s, i) => {
    if (i < PS.mscroll) return;
    const g = s.g, hg = p.homeG, ratio = g < hg ? hg * 100 / g : g * 100 / hg;
    const terraOK = s.t !== p.homeT, metalOK = s.metal > 0;
    let tf = s.terra || 0; if (!terraOK) tf = 0; if (!metalOK) tf = terraOK ? 1 : 0;
    const t = terraOK ? pm(tf) : 0, m = metalOK ? 1000 - pm(tf) : 0;
    const c = ratio < 257 ? [0, Math.trunc(255 * t / 1000), Math.trunc(255 * m / 1000)] : [Math.trunc(255 * t / 1000), 0, Math.trunc(255 * m / 1000)];
    rows.push({ key: s.id, star: s.id, y: 99 + 13 * (i - PS.mscroll), label: s.name, share: b.col[s.id] || 0, col: nearestPal(c) });
  });
  return rows;
}
function paintMoney(a, G, ME) {
  const H = window.HO, p = G.players[ME], pr = H.projected(G, p), rs = H.rules(G), RW = MW();
  fill(0, 0, RW, PS.H, WHITE); fill(RW, 0, 17, PS.H, WHITE);
  frame(1, 1, RW - 2, PS.H - 2, BLACK, true);
  const chg = (w) => { const c = H.totalChange(G, p, w); return c ? H.sumText(G, a.tl(c[0], c[1])) : ''; };
  text(TL('Metal:'), 9, 2, BLACK); text(a.panelFig('metal', p.metal, false), 39, 2, BLACK); text(chg('metal'), 89, 2, BLACK);
  text(TL('Savings:'), 2, 16, BLACK); text(a.panelFig('savings', p.savings, true), 36, 16, p.savings < 0 ? entry(4) : BLACK); // (beside Savings the interest, player +0x4e, set by the interest routine FUN_00050ed4: tSTL 6003.7 "( %s%s)", the currency and the figure,
  // in full under 10,000 either way, else compact; the remake's interest of the turn just processed, p.oInterest)
  { const iv = Math.round(p.oInterest || 0), cur = H.currency(G), S = rs.shortMoney; text('( ' + cur + (Math.abs(iv) < 10000 || !S ? (iv < 0 ? '-' : '') + Math.abs(iv).toLocaleString('en-US') : S.fn(iv, false)) + ')', 89, 16, BLACK); }
  text(TL('Income:'), 4, 30, BLACK); text(a.panelFig('income', pr.income, true), 36, 30, BLACK); text(chg('income'), 89, 30, BLACK);
  // the Planets and Tech push buttons
  // (the one that is on last: the edge between them is its own, 77 or 76; the emulator, 25 Dec 2026)
  for (const [tab, label, x] of [['tech', TL('Tech'), 77], ['planets', TL('Planets'), 37]].sort((q, r) => (q[0] === PS.tab) - (r[0] === PS.tab))) {
    const on = PS.tab === tab; frame(x, 50, 40, 12, BLACK, false); fill(x, 50, 40, 12, on ? PUSHED : WHITE);
    text(label, x + Math.ceil((40 - width(label)) / 2), 50, on ? WHITE : BLACK);
  }
  // the bars
  const rows = moneyRows(a, G, ME), sc = H.barScale(G, PS.tab === 'tech' ? 'tech' : 'budget', PS.tab === 'tech' ? undefined : a.budgetScale().id);
  const bottom = Math.min(PS.H - 5, Math.max(...rows.map(r => r.y + 11)));
  fill(51, 70, 1, PS.H - 5 - 70, BLACK);
  const BW = MBW(), at = sc.id === 'log' ? barAt(BW) : (v) => Math.round(sc.toX(v) * BW);
  if (PS.tab === 'planets') fill(51, 96, BW + 2, 1, BLACK);
  // (FUN_00048e7a draws one row past the page, into the bars' window, which ends at y 155: the row under the last whole one shows cut
  // off, seen on the emulator 16 Dec 2026. A row's words, its name and a locked bar's, in FUN_0004a948's colour: Tech's rows and Savings
  // and Tech black (entry 0), Savings red (entry 4) while dipping; a colony being evacuated grey (entry 3), one whose last turn's income
  // (its row's +6, s.oInc) is below 0 red (entry 4), else blue (entry 6); the selected one underlined in its own colour,
  // and Tech with no planet selected: its row's number is -1, and so is "none" (FUN_00048e7a; the emulator, 25 Dec 2026). Black instead
  // of blue when the screen's depth is 4, which the colour Palm's never is.)
  CLIPB = PS.H - 5; const words = [];
  for (const r of rows) {
    if (r.y >= PS.H - 5) continue;
    const sel = r.star != null ? r.star === a.UI.sel : r.key === 'tech' && PS.tab === 'planets' && a.UI.sel == null, st = r.star != null ? G.stars[r.star] : null;
    const ink = st ? (st.abandon301 ? entry(3) : (st.oInc != null ? st.oInc : H.planetIncome(G, p, st)) < 0 ? entry(4) : entry(6)) : r.key === 'savings' && (p.dip || 0) > 0 ? entry(4) : BLACK;
    text(r.label, 2, r.y, ink, false, 48, true);
    if (sel) fill(2, r.y + 10, Math.min(48, width(r.label)), 1, ink);
    const lock = rs.barLocked && !r.tech ? rs.barLocked(G, p, r.key) : null;
    if (lock) { if (lock.text) words.push([cutPlain(lock.text, BW - 11, false), r.y, ink]); continue; }
    const w = at(pm(r.share));
    fill(52, r.y, w, 10, r.col);
  }
  if (rs.barGrid) for (let k = 1; k <= 10; k++) { const x = 52 + at(100 * k); for (let y = 70; y < bottom; y++) px(x, y, entry(3)); }
  // (the locked bars' words last, over the grid, each on its white cell: WinPaintChars in the paint mode, its last loop; the emulator's
  // grid lines stop round "$25,472")
  for (const [t, y, ink] of words) { fill(52 + 11, y, width(t), fontOf(false).height, WHITE); text(t, 52 + 11, y, ink); }
  CLIPB = Infinity;
  PS.moneyRows = rows;
  // the scroll bar (1612 at 145, 97, 7 x 60), when the colonies don't all fit (drawn as the Message History's, captures 080, 015)
  const n = PS.tab === 'planets' ? H.colonies(G, ME).length : 0, fit = colFit();
  PS.scrollOn = n > fit; scrollHit();
  if (PS.scrollOn) scrollBar(145 + DX, 97, PS.mscroll, n - fit, 60, fit);
}
// A Palm OS scroll bar 7 x 60 at (X, Y), as captures 015 and 080 show 2202: an arrow 1, 3, 5, 7 wide at each end (rows 1-4 and 55-58), the
// track a dotted 3-wide column (rows 6-53), the car solid 3 x 10 with a white row above and below, its top at the track's top plus 38 x
// value / max.
// (cut to a whole pixel, not rounded: the emulator, 25 Dec 2026, the History's 11 of 75 and the $ form's nine colonies)
// (h: another bar's height; page: the car sized to the page, (h - 12) x page / (max + page), as Enemies and Allies' 3101 on 087, 088)
// (the trough's grey is the screen's own pattern, black where x + y is odd: the captures' 46 bars, and the emulator, 24 Dec 2026)
function scrollBar(X, Y, value, max, h = 60, page = 0) {
  for (let k = 0; k < 4; k++) { fill(X + 3 - k, Y + 1 + k, 1 + 2 * k, 1, BLACK); fill(X + 3 - k, Y + h - 2 - k, 1 + 2 * k, 1, BLACK); }
  for (let y = Y + 6; y <= Y + h - 7; y++) { if ((X + 3 + y) % 2) px(X + 3, y, BLACK); else { px(X + 2, y, BLACK); px(X + 4, y, BLACK); } }
  const ch = page ? Math.floor((h - 12) * page / (max + page)) : 10, cy = Y + 6 + Math.floor((h - 12 - ch) * Math.max(0, Math.min(1, max > 0 ? value / max : 0)));
  if (X === 145 + DX || (BX && PS.form === 'H')) PS.car = [cy, cy + ch]; // (the strip's own bar, for its taps)
  fill(X + 2, Math.max(Y + 5, cy - 1), 3, ch + 2, WHITE); fill(X + 2, cy, 3, ch, BLACK);
}
function scrollHit() { const e = document.querySelector('.palmscroll'); if (e) { e.style.display = ON() && ((PS.form === '$' && PS.scrollOn) || PS.form === 'H') ? 'block' : 'none'; const b = PS.form === 'H' && histBox(); e.style.left = `calc(${b ? 145 + b.x : 145 + DX}px * var(--pp))`; e.style.top = b ? `calc(${97 + b.y}px * var(--pp))` : ''; } }
// a tap on a name (FUN_00049496: the list's (2, 70, 135, 85), x under 50; row (y - 70) / 13 plus the scroll, rows 2 on the colonies, 3
// above where they are drawn): the colony picked and centred (Auto-Zoom: 12), the Galaxy form
function moneyTap(x, y) {
  const a = API(); if (!a || !a.G || PS.form !== '$' || PS.tab !== 'planets' || x < 2 || x >= 50 || y < 70 || y >= 155) return;
  const r = Math.floor((y - 70) / 13); if (r < 2) return;
  const s = window.HO.colonies(a.G, a.ME)[r - 2 + PS.mscroll]; if (!s) return;
  setForm('G'); goStar(a, s.id);
}
function moneyScroll(d) { PS.mscroll += d; const a = API(); if (a) a.renderPanel(); paint(); }


// ---------- H, the Message History (tFRM 2200; FUN_0004070c, FUN_00040232, FUN_000412cc, FUN_00040c9e, FUN_0004116c) ----------
// Every message of the game, the newest numbered 1: "Message History" (boldFont, 5, 2) and "N of M" (field 2211 at 102, 2); the
// message's picture at (6, 16); its words in field 2205 (4, 80, 135 x 80), stdFont, 11 to a line; a year's header (message 1012, "Year
// %d:") drawn as "Year" in largeBoldFont at (17, 29) and the year in the large digits (NFNT 10003) at (27, 44), in the colour-table's
// entry 7 (capture 015). The buttons (standard Palm OS buttons, round frames): Go See (90, 26, 50 x 12) for a message with a star (it
// picks the star and shows the map); relabelled Research for message 1126 (the radical researchers), which opens the radical projects;
// Battle Info (90, 42) for messages 1011, 1036-1038, 1151 (a battle); Evacuate / Don't Evacuate (70, 58, 70 x 12) for 1015 and 1029
// about a colony of yours (rs.messageEvacuate). The scroll bar 2202 (145, 97) goes from the oldest at the top to the newest: its up
// arrow an older message, its down arrow a newer one (and the keyboard's up and down arrows). The remake's messages are recognised by
// their English template (js/data.js reports: report n is message 999 + n); another language's are shown without those buttons.
// The history is kept in the game (G.palmHist: each turn's reports in order, as the turn hands them over).
PS.hNum = 1;
const REPORT = (() => { let res = null; return () => { if (res) return res; const L = (window.HO && window.HO.DATA && window.HO.DATA.reports) || []; res = L.map(t => new RegExp('^' + String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%(\d+\.\d+)?[sdl]+/g, '[\\s\\S]*') + '$')); return res; }; })();
const msgNo = (m) => { const L = REPORT(), t = String(m.text || ''); for (let i = 0; i < L.length; i++) if (L[i].test(t)) return 1000 + i; return null; };
// The History's picture (FUN_00013250, the table FUN_000292f8, from the place (2, 14, 64, 64)): Tbmp 9000 + the report's entry at
// (6, 16); none for 1012; 1033-1035 the star's planet by its gravity against home's (FUN_000144b4: 2101 + 0..6, the place wider than 25)
// at (4, 20); 1037 the other side's hat (FUN_00014670: 2818 + the hat, + 9 a woman) at (4, 14), entry 0x19 with no one; 1085 0x27 + the
// technology; 1003-1007 also the new level's figures (PS.hPic.lvl). Reports not in the table: 0x21.
const HPIC = (() => { const t = {}, put = (v, ks) => ks.forEach(k => { t[k] = v; });
  put(-1, [1012]); put(0x1f, [1000]); put(0x20, [1002]); put(5, [1003]); put(6, [1004]); put(7, [1005]); put(8, [1006]); put(9, [1007]); put(0x26, [1009]);
  put(0x0a, [1008, 1086, 1113, 1114, 1115, 1121, 1126]); put(0x0c, [1133, 1134, 1136, 1137]); put(0x14, [1013, 1014, 1079, 1128, 1131, 1132]);
  put(0x0d, [1015, 1029]); put(0x11, [1119]); put(0x0e, [1018, 1020, 1120, 1138]); put(0x0f, [1010, 1021, 1081, 1082, 1083, 1135, 1157, 1158]);
  put(0x10, [1084, 1099]); put(0x13, [1025, 1034, 1087, 1088, 1089, 1090, 1091, 1092, 1093, 1094, 1095, 1096, 1097, 1098]);
  put(0x15, [1017, 1019, 1073, 1080]); put(0x16, [1104, 1105, 1106, 1107, 1147, 1148, 1149]); put(0x17, [1031]); put(0, [1030, 1100, 1102]);
  put(0x30, [1125]); put(0x2f, [1122, 1123]); put(0x2d, [1108]); put(0x2e, [1109]); put(3, [1022, 1023, 1024, 1110, 1111, 1112, 1150, 1152, 1153, 1156]);
  put(0x1a, [1026, 1027]); put(0x24, [1036, 1038]); put(0x2c, [1117]); put(0x19, [1011, 1151]); put(1, [1028, 1071, 1072, 1101, 1103, 1116]);
  put(2, [1127, 1130]); put(0x1e, [1032, 1139, 1154]); put(0x1b, [1016, 1033, 1035, 1118]); put(0x23, [1074, 1077, 1078, 1129]);
  put(0x22, [1076, 1140]); put(0x25, [1075]); put(0x33, [1159]);
  for (let k = 1039; k <= 1070; k++) t[k] = 0x18;
  return t; })();
function reportArgs(n, text) {
  const t = ((window.HO.DATA || {}).reports || [])[n - 1000]; if (t == null) return null;
  const re = new RegExp('^' + String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%(\d+\.\d+)?[sdl]+/g, '([\\s\\S]*?)') + '$');
  const m = re.exec(String(text)); return m ? m.slice(1) : null;
}
function histPic(a, G, m) {
  const n = msgNo(m);
  if (n == null) { const k = m.icon ? +String(m.icon).replace(/\D/g, '') : null; return k ? { n: k, x: 6, y: 16 } : null; }
  const p = G.players[a.ME], H = window.HO;
  if (n >= 1033 && n <= 1035 && m.star != null && p) return { n: 2101 + gravInset(G, p, H.know(G, p, m.star)) - 1, x: 4, y: 20 };
  const v = n in HPIC ? HPIC[n] : 0x21, args = reportArgs(n, m.text) || [];
  if (n === 1037) { // ("...%s lost %d.": the other side, by name)
    const who = args[args.length - 2], o = G.players.findIndex(q => q && q.name === who);
    return o >= 0 ? { n: T.palmBad(G.players[o].face, G.players[o].female, false), x: 4, y: 14 } : { n: 9000 + 0x19, x: 6, y: 16 };
  }
  if (n === 1085) { const i = ['range', 'speed', 'weapons', 'shield', 'miniaturization'].findIndex(w => String(args[0] || '').toLowerCase().startsWith(w)); return { n: 9000 + 0x27 + Math.max(0, i), x: 6, y: 16 }; }
  if (v < 0) return null;
  return { n: 9000 + v, x: 6, y: 16, lvl: n >= 1003 && n <= 1007 && args[0] != null ? String(args[0]).trim() : null };
}
function history(G) { return (G.palmHist || []); }
function keepHistory(a) {
  const G = a.G; if (!G) return; const p = G.players[a.ME];
  if (G.palmHistTurn === G.turn) return;
  // (FUN_000479e8: one record a message in "ho-messages"; with 80 kept, the 10 oldest go before the next is added)
  // (a game opened from the Palm's own file, or begun in another look, brings its past reports in the rules' record: H shows them too, as the Palm does; seen in CloudPilot, 24 Dec 2026)
  const H0 = (G.palmHist || (p.reportLog || []).slice(-80)).map(m => ({ text: m.text, icon: m.icon, star: m.star, battle: m.battle }));
  for (const m of p.inbox || []) { if (H0.length >= 80) H0.splice(0, 10); H0.push({ text: m.text, icon: m.icon, star: m.star, battle: m.battle }); }
  G.palmHist = H0;
  G.palmHistTurn = G.turn;
  PS.hNum = Math.max(1, (p.inbox || []).length); // (this turn's first message: its year's header)
}
function wrapWords(t, w, bold) {
  const out = []; for (const para of String(t).split('\n')) { let line = ''; for (const word of para.split(' ')) { const tryL = line ? line + ' ' + word : word; if (width(tryL, bold) <= w || !line) line = tryL; else { out.push(line); line = word; } } out.push(line); } return out;
}
function button(label, x, y, w, bold) { if (PS.log) PS.log.push({ s: label, x: x + Math.ceil((w - width(label, bold)) / 2), y, w: width(label, bold), h: 9, room: w - 2 }); frame(x, y, w, 12, BLACK, true); text(label, x + Math.ceil((w - width(label, bold)) / 2), y, BLACK, bold); }
function historyButtons(a, G, m) {
  if (!m) return [];
  const n = msgNo(m), out = [], ME = a.ME;
  // FUN_0004070c (button 2207): for message 1126 only with a full hand (FUN_00041a6a: 4 of the 20 radical bits, player +0x1e0), else
  // shown when the message names a star (FUN_000290ea) or its number is one of FUN_000419e2's (one without a star here does nothing)
  const SEE = (k) => (k >= 1000 && k <= 1002) || k === 1011 || (k >= 1036 && k <= 1038) || k === 1075 || k === 1078 || (k >= 1086 && k <= 1099) || k === 1113 || k === 1126 || k === 1159;
  if (n === 1126) { if (((G.players[ME] || {}).deck || []).length >= 4) out.push({ id: 'research', label: TL('Research'), x: 90, y: 26, w: 50 }); }
  else if ((m.star != null && n !== 1012) || SEE(n)) out.push({ id: 'gosee', label: TL('Go See'), x: 90, y: 26, w: 50 });
  if (m.battle != null || [1011, 1036, 1037, 1038, 1151].includes(n)) out.push({ id: 'battle', label: TL('Battle Info'), x: 90, y: 42, w: 50 });
  const ME2 = window.HO.rules(G).messageEvacuate;
  // (the remake's "Why?", js/why.js, a modern convenience: on this turn's reports, whose numbers still stand; its place is Battle Info's, which these never have)
  { const i = PS.hNum, I = (G.players[ME] || {}).inbox || []; if (i <= I.length && a.whyOf && a.whyOf(m)) out.push({ id: 'why', label: TL('Why?'), x: 90, y: 42, w: 50 }); }
  if (ME2 && (n === 1015 || n === 1029) && m.star != null && G.stars[m.star].owner === ME) out.push({ id: 'evac', label: TL(ME2.words[ME2.marked(G, m.star) ? 1 : 0]), x: 70, y: 58, w: 70 });
  return out;
}
function paintHistory(a, G, ME) {
  const RW = BX ? 143 : MW(), SH = BX ? 160 : PS.H, L = history(G), N = L.length;
  PS.hNum = Math.max(1, Math.min(PS.hNum, N || 1));
  const m = N ? L[N - PS.hNum] : null;
  fill(0, 0, RW, SH, WHITE); fill(RW, 0, BX ? 9 : 17, SH, WHITE);
  frame(1, 1, RW - 2, SH - 2, BLACK, true);
  text(TL('Message History'), 5, 2, BLACK, true);
  if (N) text(TL('%d of %d').replace(/%[ds]/, PS.hNum).replace(/%[ds]/, N), 102, 2, BLACK);
  if (m) {
    const yr = /^Year (\d+):?$/.exec(String(m.text).trim()) || (msgNo(m) === 1012 && /(\d+)/.exec(m.text));
    if (yr) {
      const c = entry(7), f = window.PALMFONTS, put = (fnt, str, x, y) => { let pen = x; for (const ch of str) { const g = glyph(fnt, ch), cols = g[2]; for (let r = 0; r < fnt.height; r++) { const b = g[3 + r]; if (b) for (let i = 0; i < cols; i++) if ((b >> (cols - 1 - i)) & 1) px(pen + g[0] + i, y + r, c); } pen += g[1]; } };
      put(f.largeBold, TL('Year'), 17, 29); put(f.digits || f.largeBold, yr[1], 27, 44);
    } else {
      const IMG = a.IMG, pp = histPic(a, G, m), n = pp ? pp.n : null, im = n && (IMG['palm:l' + n] || IMG['palm:b' + n]);
      if (im && im.width) PS.hPic = { im, x: pp.x, y: pp.y, lvl: pp.lvl }; else PS.hPic = null;
      wrapWords(window.HO.say(G, m.text), 135).slice(0, 7).forEach((ln, i) => text(ln, 4, 80 + 11 * i, BLACK));
    }
    if (yr) PS.hPic = null;
    PS.hButtons = historyButtons(a, G, m);
    for (const b of PS.hButtons) button(b.label, b.x, b.y, b.w);
  } else { PS.hPic = null; PS.hButtons = []; }
  scrollBar(BX ? 145 : 145 + DX, 97, N - PS.hNum, Math.max(1, N - 1));
  scrollHit();
}
// Go See on a message with no star (FUN_00040232 on 2207, record +0x14a = -1: FUN_00041604, its flag d3 = 1): the credits (1000-1002,
// 1159) open About (the object FUN_0007a25e, back to the form it came from); 1011 and 1036-1038 Battle Info (FUN_00041a46); 1075 / 1078
// Game Over lost / won (tFRM 3400, FUN_00071d66), 1078 then FUN_00041348, which gives the rank only once a game (+0xa1): Congratulation! after
// Game Over (seen on the Palm, 24 Dec 2026); the alliance news 1087-1098 Enemies and Allies (tFRM 3100, FUN_0007606e). 1086 and 1113
// set the Palm's screen depth (device only). 1099 shows Talt 2300 with tSTL 6004.28, but its record is made with the star (0x567da,
// as 1011 at 0x21ff8), so LIKELY Go See goes to the map first, as here.
function goSeeNoStar(a, G, m) {
  const n = msgNo(m), R = window.HO.rules(G);
  if ((n >= 1000 && n <= 1002) || n === 1159) return pdOpen(PDF.about);
  if (n === 1011 || (n >= 1036 && n <= 1038)) return m.battle != null ? a.openBattle(m.battle) : palmAlert(2300, [window.HO.say(G, window.HO.DATA.alerts[8])]);
  if (n === 1078 && R.youWon && G.rankAfter != null) return a.openWinWindows();
  if ((n === 1075 && R.youLost) || (n === 1078 && R.youWon)) return pdOpen(Object.assign({}, PDF.gameover, { kind: n === 1078 ? 'won' : 'lost', Y: n === 1078 ? R.youWon : R.youLost }));
  if (n >= 1087 && n <= 1098) return pdOpen(PDF.players);
  if (n === 1099) return palmAlert(2300, [window.HO.say(G, window.HO.DATA.alerts[28])]);
}
function historyTap(x, y) {
  const a = API(); if (!a || !a.G) return;
  const L = history(a.G), m = L[L.length - PS.hNum], G = a.G, hb = histBox(), sx = hb ? 145 : 145 + DX;
  if (hb) { x -= hb.x; y -= hb.y; if (x < -hb.pad - 2 || x >= 154 + hb.pad || y < -2 - hb.head || y >= 162 + hb.foot) { setForm('G'); a.renderPanel(); return; } } // (a tap on the map round it puts it away)
  if (x >= sx && x <= sx + 6 && y >= 97 && y <= 156) { PS.hNum += y < 127 ? 1 : -1; paint(); return; }
  // (FUN_00040aee: a tap in (1, 1)-(141, 158) not on a shown button presses 2207, Go See or Research, whether it shows or not)
  const b = (PS.hButtons || []).find(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + 12) || (x >= 1 && x <= 141 && y >= 1 && y <= 158 ? (PS.hButtons || []).find(b => b.id === 'gosee' || b.id === 'research') : null);
  if (!b || !m) return;
  if (b.id === 'gosee') { if (m.star == null) return goSeeNoStar(a, G, m); setForm('G'); goStar(a, m.star); return; }
  if (b.id === 'research') return a.openRadicalHand();
  if (b.id === 'battle') { if (m.battle != null) return a.openBattle(m.battle); return palmAlert(2300, [window.HO.say(a.G, window.HO.DATA.alerts[8])]) || a.openBattleList(); } // (no record: tSTL 6004.8, FUN_00031d5c)
  if (b.id === 'why') { const w = a.whyOf(m); if (w) a.showWhy(w); return; }
  if (b.id === 'evac') { a.evacuateClick(m.star, window.HO.rules(G).messageEvacuate); paint(); }
}


// ---------- Palm OS controls, drawn as Palm OS 4.1 draws them (measured on the captures) ----------
// a popup trigger: the down arrow (rows 8, 6, 4, 2 wide) at (x + 3, y + 4), its words at x + 16 (capture 010)
// (a trigger taller than 12, the Creation's 13-high ones, has both 1 lower: the 11-high font centred, seen on the emulator 22 Dec 2026)
function popupTrigger(o, label) { const [x, y0, , h] = o.frame, y = y0 + Math.max(0, Math.floor(((h || 12) - 11) / 2)); for (let k = 0; k < 4; k++) fill(x + 3 + k, y + 4 + k, 8 - 2 * k, 1, BLACK); text(label, x + (o.tx || 15), y, BLACK, o.font === 1); }
// a feedback slider: Palm OS's own bitmaps from the ROM (Tbmp 13351 the background, 114 x 15, drawn as its left w / 2 and its right
// w / 2 columns: seen on the emulator 22 Dec 2026, Auto Play's 50-wide sliders, the centre tick under the thumb not drawn; Tbmp 13350 the thumb, 9 x 11, 2 down, at (value - min) x (w - 9) / (max - min)) (capture 010)
const SLIDER = {"13350":["000111000","001000100","011000110","101000101","101000101","101000101","101000101","101000101","011000110","001000100","000111000"],"13351":["000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000000111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111000000","000011000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000110000","000010111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111010000","000011000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000110000","000000111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111000000","000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000","000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000","000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000001000000100000010000","000111000000000000000000111000000000000000000111000000000000000000111000000000000000000111000000000000000000111000"]};
function slider(o, value) {
  const [x, y, w] = o.frame, bg = SLIDER['13351'], th = SLIDER['13350'], lw = Math.floor(w / 2), rw = w - lw;
  bg.forEach((row, j) => { for (let i = 0; i < lw; i++) if (row[i] === '1') px(x + i, y + j, BLACK); for (let i = 0; i < rw; i++) if (row[row.length - rw + i] === '1') px(x + lw + i, y + j, BLACK); });
  const tx = x + Math.round((Math.max(o.min, Math.min(o.max, value)) - o.min) * (w - 9) / Math.max(1, o.max - o.min));
  th.forEach((row, j) => { const l = row.indexOf('1'), r = row.lastIndexOf('1'); for (let i = 0; i < 9; i++) { if (row[i] === '1') px(tx + i, y + 2 + j, BLACK); else if (i > l && i < r) px(tx + i, y + 2 + j, WHITE); } });
}
const sliderValue = (o, x) => Math.round(o.min + Math.max(0, Math.min(1, (x - o.frame[0] - 4) / (o.frame[2] - 9))) * (o.max - o.min));
// a popup list open over a trigger: the list's frame (its height the items' 11 each), a 1-pixel frame and a shadow, the chosen item #330099.
// (Seen on the emulator 22 Dec 2026, Surrender's and Send Message's lists: the area from x - 2 to x + w + 2, rows y - 1 to y + h + 2, wiped
// white first; the top row from x to x + w - 1, the left column y to y + h - 1, the right y to y + h - 1, the foot x to x + w, so the top
// corners and the bottom-left are cut; the shadow column x + w + 1 from y + 1 to y + h - 1 and row y + h + 1 from x + 1 to x + w - 1)
function popupList(L, items, chosen) {
  const [x, y, w] = L.frame, h = items.length * 11;
  fill(x - 2, y - 2, w + 5, h + 5, WHITE);
  fill(x, y - 1, w, 1, BLACK); fill(x - 1, y, 1, h, BLACK); fill(x + w, y, 1, h, BLACK); fill(x, y + h, w + 1, 1, BLACK);
  fill(x + w + 1, y + 1, 1, h - 1, BLACK); fill(x + 1, y + h + 1, w - 1, 1, BLACK);
  items.forEach((t, i) => { const on = i === chosen; if (on) fill(x, y + 11 * i, w, 11, PUSHED); text(t, x + 2, y + 11 * i, on ? WHITE : BLACK, false, w - 3, true); });
}
// a form's title (Palm OS 4.1; measured first on capture 010, corrected on the emulator's exact frame of the Creation, 22 Dec 2026): the
// title tab #330099 from 0, its words' width + 5 wide, 13 high, its top row cut at both corners; the words in boldFont, white, at (3, 2);
// a 2-pixel rule under it across the screen
function formTitle(t) { const w = width(t, true) + 5; fill(1, 0, w - 2, 1, PUSHED); fill(0, 1, w, 12, PUSHED); fill(0, 13, 160, 2, PUSHED); text(t, 3, 2, WHITE, true); }

// ---------- Creation (tFRM 1200; FUN_00037a9e, FUN_00037e00, FUN_0003825a, FUN_000384e0) ----------
// Drawn from the form's resource (js/skins/palm/forms.js) over the page's own New Game form, whose fields it reads and writes (the page
// makes the game): Shape (o_shape, the 30 x 30 picture 3201-3207 at 2, 29), Size and Density (o_size, o_density, 0-100), Bad Guys
// (computers, 1-8), IQ (o_iq: the slider + 50, written at 96, 76; FUN_000384e0 caps it at the rank's own limit, which the remake
// doesn't keep yet), the computers' start ("Based on IQ", o_cstart), Years Per Turn (o_years), Home System (start), the name (field 1213)
// and the difficulty (field 1203, the page's own rating). Quit and Create. The lists, the IQ and the Best Buddies box (1219) are as your
// rank allows (rs.rankLimits, RANK 1000: the page's form hides what it doesn't).
const CR = { f: null, open: null, drag: null };
const crField = (n) => CR.f && CR.f.querySelector(`[name="${n}"]`);
const crSet = (n, v) => { const e = crField(n); if (!e) return; e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); paint(); };
const crOpts = (n) => { const e = crField(n); return e && e.options ? [...e.options].filter(o => o.value !== 'any' && !o.hidden && !(n === 'computers' && (+o.value < 1 || +o.value > 8))) : []; };
// the Best Buddies box (1219): shown from rank 22 (the rank's +0x31, FUN_000390fa: rs.rankLimits), the page's "Computers are best
// buddies" (the new-game flags' 0x20)
const crBuddies = () => { const b = crField('buddies'); return b && !b.closest('label').hidden ? b : null; };
const CR_POP = { 1209: ['o_shape', 1208], 1210: ['computers', 1226], 1211: ['o_years', 1220], 1222: ['start', 1223], 1230: ['o_cstart', 1231] };
const CR_SLIDE = { 1233: ['o_iq', 50], 1234: ['o_density', 0], 1235: ['o_size', 0] };
function paintCreation(a) {
  const F = window.PALMFORMS.forms[1200], byId = (id) => F.objects.find(o => o.id === id);
  fill(0, 0, 160, 160, WHITE);
  formTitle(TL('Creation'));
  for (const o of F.objects) {
    if (o.type === 'label') text(TL(o.text), o.frame[0], o.frame[1], BLACK, o.font === 1);
    else if (o.type === 'control' && o.kind === 'popup trigger') { const [n] = CR_POP[o.id] || []; const e = crField(n); const opt = e && e.options && e.options[e.selectedIndex]; popupTrigger({ frame: o.frame, tx: 15 }, opt ? TL(opt.textContent) : ''); }
    else if (o.type === 'control' && o.kind === 'feedback slider') { const [n, off] = CR_SLIDE[o.id]; const e = crField(n); slider(o, e ? +e.value - off : 0); }
    else if (o.type === 'control' && o.kind === 'button') button(TL(o.text), o.frame[0], o.frame[1], o.frame[2], o.font === 1);
    else if (o.id === 1219 && crBuddies()) { checkBox(o.frame[0], o.frame[1], crBuddies().checked); text(TL(o.text), o.frame[0] + 17, o.frame[1], BLACK, o.font === 1); }
  }
  const iq = crField('o_iq'); if (iq) text(String(iq.value), 96, 76, BLACK);
  const rb = CR.f && CR.f.querySelector('.rating b'); if (rb) text(rb.textContent.trim(), 135, 1, BLACK);
  // the name's field: a dotted line under it (the words are the page's input, laid over it)
  fieldLine(0, 147, 70);
  const sh = crField('o_shape'), si = sh ? Math.max(0, sh.selectedIndex) : 0, pic = a.IMG['palm:l' + (3201 + si)] || a.IMG['palm:b' + (3201 + si)];
  CR.pic = pic && pic.width ? pic : null;
  if (CR.open) { const [n, lid] = CR_POP[CR.open], e = crField(n), os = crOpts(n); popupList(byId(lid), os.map(o => TL(o.textContent)), os.findIndex(o => o.value === e.value)); }
}
function creationDown(x, y) {
  const F = window.PALMFORMS.forms[1200], byId = (id) => F.objects.find(o => o.id === id), inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + (r[3] || 0);
  if (CR.open) {
    const [n, lid] = CR_POP[CR.open], L = byId(lid), os = crOpts(n), r = [L.frame[0], L.frame[1], L.frame[2], os.length * 11];
    if (inR(r)) crSet(n, os[Math.floor((y - r[1]) / 11)].value);
    CR.open = null; paint(); return;
  }
  for (const o of F.objects) {
    if (o.type !== 'control' || !inR(o.frame)) continue;
    if (CR_POP[o.id]) { CR.open = o.id; paint(); return; }
    if (CR_SLIDE[o.id]) { CR.drag = o; creationMove(x); return; }
    if (o.id === 1219) { const b = crBuddies(); if (b) { b.checked = !b.checked; b.dispatchEvent(new Event('change', { bubbles: true })); paint(); } return; }
    if (o.id === 1221) { crName(() => { const a = API(); closeCreation(); a.closeModal(); }); return; }
    if (o.id === 1212) { crName(() => { const f = CR.f; closeCreation(); f.requestSubmit(); }); return; }
  }
}
// (FUN_000393d6, from Create 1212 and Quit 1221 alike: FUN_0003825a, FUN_000395a6) a name that is not the stored one, with master
// points (FUN_00017228), asks Talt 2400 with the string at 0x39566, "Changing the player's name will reset your rank. Are you sure?":
// Cancel puts the stored name back in the field and stays; OK, or no points, keeps the first 15 characters, and OK clears the rank.
// The remake asks instead (Jake, 3 Dec 2026: no points are lost without asking), in the alert's look with its own words and buttons:
// Keep (the points go with the new name), Switch (another player: the points stay with the old name, and a name played before gets
// its own back), Reset (as the Palm did) or Cancel (as the Palm's). The page's renamePlayer does the first three.
function crName(go) {
  const a = API(), inp = document.querySelector('#main .palmname'), nm = crField('name'); if (!inp) return go();
  let stored = ''; try { stored = localStorage.getItem('ho5.name') || ''; } catch (e) {}
  const keep = () => { const v = inp.value.slice(0, 15); inp.value = v; if (nm) { nm.value = v; nm.dispatchEvent(new Event('input', { bubbles: true })); } go(); };
  const pr = a && a.profile ? a.profile() : null;
  if (!stored || inp.value === stored || !pr || !(pr.points > 0)) return keep();
  const how = ['keep', 'switch', 'reset'];
  palmAsk(TL('Creation'), TL('The Palm game resets the rank for a new name. Keep the points, switch players (each name keeps its own), or reset?'),
    [TL('Keep'), TL('Switch'), TL('Reset'), TL('Cancel')], (b) => {
      if (!how[b]) { inp.value = stored; if (nm) { nm.value = stored; nm.dispatchEvent(new Event('input', { bubbles: true })); } paint(); return; }
      if (a.renamePlayer) a.renamePlayer(inp.value.slice(0, 15), how[b]);
      keep();
    });
}
function creationMove(x) { const o = CR.drag; if (!o) return; const [n, off] = CR_SLIDE[o.id]; crSet(n, sliderValue(o, x) + off); }
function openCreation(f) {
  CR.f = f; CR.open = null; de.classList.add('palmform', 'palmcreation'); formRole(TL('Creation')); PS.prevForm = PS.form; PS.form = 'creation';
  const main = document.getElementById('main'); let inp = main.querySelector('.palmname');
  if (!inp) { inp = document.createElement('input'); inp.className = 'palmname'; inp.maxLength = 16; inp.setAttribute('aria-label', TL('Name')); main.append(inp); }
  // a blank name as the Palm fills it (FUN @all.c 12230, the preferences' first set-up: the HotSync user name, else the program's "Peter";
  // seen on the emulator 22 Dec 2026): here the signed-in account's name or the one kept from before (palmLicensee), else "Peter"
  const nm = crField('name'); if (nm && !nm.value.trim()) { nm.value = palmLicensee() || 'Peter'; nm.dispatchEvent(new Event('input', { bubbles: true })); }
  inp.value = nm ? nm.value : ''; inp.oninput = () => { if (nm) { nm.value = inp.value; nm.dispatchEvent(new Event('input', { bubbles: true })); } };
  layoutButtons(); paint();
}
// (the page's window gone, whichever way: Create, Escape, a game started by other means: Creation goes with it)
setInterval(() => { if (CR.f && !CR.f.isConnected) closeCreation(); }, 200);
function closeCreation() { CR.f = null; CR.open = null; formRole(null); de.classList.remove('palmform', 'palmcreation'); PS.form = PS.prevForm && PS.prevForm !== 'creation' ? PS.prevForm : 'G'; layoutButtons(); paint(); }


// ---------- Palm OS alerts (Talt, js/skins/palm/forms.js; FrmCustomAlert) ----------
// As Palm OS 4.1 draws them (captures 054, 199): at the foot of the screen, 49 + 11 x the message's lines high; the title bar #330099
// 14 high (its top corners round) with the title in boldFont, white, centred; a 2-pixel #330099 frame with round bottom corners; the
// icon (the ROM's Tbmp 10004 information, 10005 confirmation, 10006 warning, 10007 error) at (10, top + 21); the message in boldFont
// from (34, top + 21), 11 to a line, ^1 ^2 ^3 filled in; the buttons (round frames, 36 wide or their words' plus 6) from x 7, 6 apart,
// at the foot less 19.
const ALERT_ICON = { information: 10004, confirmation: 10005, warning: 10006, error: 10007 };
// (the icon, a picture drawn over the screen once it is put on the canvas: every form's way of painting)
function alertIcon() { if (PS.alert && PS.alert.iconAt) { const im = API().IMG['palm:os' + ALERT_ICON[PS.alert.type]]; if (im && im.width) { fbCtx.imageSmoothingEnabled = false; const b = alertBox(), [x, y] = PS.alert.iconAt; fbCtx.drawImage(im, x + (b ? b.x : 0), y + (b ? b.y : 0)); } } }
// the remake's own question in the alert's look (its own title, words and buttons, centred; buttons that don't fit on one row go on to
// another, 17 higher); Enter takes the first button, Escape the last
function palmAsk(title, msg, buttons, done, type) {
  if (!ON()) return false;
  if (PS.alert) { (PS.queue = PS.queue || []).push(['ask', title, msg, buttons, done, type]); return true; }
  PS.alert = { title, type: type || 'confirmation', lines: wrapWords(msg, 120, true), buttons, done, center: true };
  de.classList.add('palmalert'); paint(); return true;
}
function palmAlert(id, args, done) {
  const A0 = window.PALMFORMS && window.PALMFORMS.alerts[id]; if (!A0 || !ON()) return false;
  if (PS.alert) { (PS.queue = PS.queue || []).push([id, args, done]); return true; } // (one at a time, as FrmCustomAlert's: the next once this one closes)
  let msg = TL(A0.message); (args || []).forEach((v, i) => { msg = msg.split('^' + (i + 1)).join(v); }); msg = msg.replace(/\^\d/g, '');
  PS.alert = { title: TL(A0.title), type: A0.type, lines: wrapWords(msg, 120, true), buttons: A0.buttons.map(TL), done };
  de.classList.add('palmalert'); paint(); return true;
}
// the page's own questions and notes as the Palm's (CMiscUtilsPalm: FUN_0002c474 / FUN_0002c4e0 Talt 2400, OK / Cancel, the question
// as ^1; FUN_0002c438 / FUN_0002c4b0 Talt 2300, OK). A question with its own button words (the page's) keeps the page's box.
T.spaceBox = () => (ON() && PS.alert ? document.documentElement : null); // (Space answers an alert as Return does: js/skins/classic/ui.js)
const prevConfirm = T.confirm, prevAlertBox = T.alertBox;
T.confirm = (text, yes, labels) => (ON() && !labels ? palmAlert(2400, [text], (b) => { if (b === 0) yes(); }) : prevConfirm ? prevConfirm(text, yes, labels) : false);
T.alert = (kind, text, yes) => (ON() ? palmAlert(2400, [text], (b) => { if (b === 0) yes(); }) : false); // (a question of its own kind: the Evacuate questions, FUN_0002c4e0)
T.notice = (text, then) => (ON() ? palmAlert(2300, [text], () => { if (then) then(); }) : false); // (a note: Kansas, FUN_0002c438)
T.alertBox = (paras, lang) => (ON() && palmAlert(2300, [paras.join(' ')]) ? { remove() {}, isConnected: false } : prevAlertBox ? prevAlertBox(paras, lang) : null);
function alertGeom() {
  const A = PS.alert; let x = 7, row = 0;
  const bs = A.buttons.map(t => { const w = Math.max(36, width(t) + 6); if (x > 7 && x + w > 160 - 7) { x = 7; row++; } const b = { t, x, w, row }; x += w + 6; return b; });
  const h = 49 + 11 * A.lines.length + 17 * row, top = 160 - h;
  for (const b of bs) b.y = 160 - 19 - 17 * (row - b.row);
  // (the remake's own questions, palmAsk: each row centred; the Palm's alerts keep theirs from x 7, as the captures show)
  if (A.center) for (let r = 0; r <= row; r++) { const R = bs.filter(b => b.row === r), w = R[R.length - 1].x + R[R.length - 1].w - R[0].x, d = Math.floor((160 - w) / 2) - R[0].x; for (const b of R) b.x += d; }
  return { h, top, bs, by: 160 - 19 };
}
// a modal form's frame (Palm OS 4.1's, as the alerts and Preferences show it): a title bar with round top corners, a 2-pixel frame
// with round bottom corners, all #330099
function modalFrame(top, W, H) {
 if (PS.log) PS.log = PS.log.filter(t => t.y + t.h <= top || t.y >= top + H || t.x >= W);  // (the rounded corners' outside pixels are white, nothing behind showing through: seen on the emulator 22 Dec 2026)
  for (const [x, y] of [[0, top], [1, top], [0, top + 1], [W - 2, top], [W - 1, top], [W - 1, top + 1], [0, H - 2], [W - 1, H - 2], [0, H - 1], [1, H - 1], [W - 2, H - 1], [W - 1, H - 1]]) px(x, y, WHITE);
  fill(2, top, W - 4, 1, PUSHED); fill(1, top + 1, W - 2, 1, PUSHED); fill(0, top + 2, W, 12, PUSHED);
  fill(2, top + 14, W - 4, H - top - 16, WHITE); fill(0, top + 14, 2, H - top - 16, PUSHED); fill(W - 2, top + 14, 2, H - top - 16, PUSHED);
  fill(0, H - 3, 3, 1, PUSHED); fill(W - 3, H - 3, 3, 1, PUSHED); fill(1, H - 2, W - 2, 1, PUSHED); fill(2, H - 1, W - 4, 1, PUSHED);
}
// a modal form with no title (the splash 1100, Armageddon 3300; both modal in their tFRM attributes): Palm OS's dialog frame alone,
// 2 pixels just outside the form's bounds (#330099, the corners as modalFrame's foot), so a full-screen one's is off the screen
// (seen on the emulator 22 Dec 2026, About 1100 at 2,2: the outer rows run from x to x + w - 1 and from x - 1 to x + w, the corners'
// 3-pixel rows reach 1 pixel into the form. Armageddon 3300, the full screen, has those inner corner pixels white: seen, the reason not
// known, so a form that fills the screen draws none of it)
function bareFrame(x, y, w, h, c) {
  c = c || PUSHED;
  if (x <= 0 && y <= 0 && x + w >= (BX ? 160 : PS.W) && y + h >= (BX ? 160 : PS.H)) return;
  fill(x, y - 2, w, 1, c); fill(x - 1, y - 1, w + 2, 1, c); fill(x - 2, y, 2, h, c); fill(x + w, y, 2, h, c);
  fill(x - 2, y, 3, 1, c); fill(x + w - 1, y, 3, 1, c); fill(x - 2, y + h - 1, 3, 1, c); fill(x + w - 1, y + h - 1, 3, 1, c);
  fill(x - 1, y + h, w + 2, 1, c); fill(x, y + h + 1, w, 1, c);
}
function drawAlert() {
  const A = PS.alert; if (!A) return;
  if (A.tips) return drawTips(A);
  const { top, bs, by } = alertGeom(), W = 160;
  modalFrame(top, W, 160);
  const tw = width(A.title, true); text(A.title, Math.floor((W - tw) / 2), top + 2, WHITE, true);
  A.lines.forEach((ln, i) => text(ln, 34, top + 21 + 11 * i, BLACK, true));
  for (const b of bs) button(b.t, b.x, b.y, b.w);
  A.iconAt = [10, top + 21];
}
// FrmHelp's Tips (Palm OS 4.1's form 10400, read in the m505 ROM, and capture 114, pixel for pixel): the modal frame over the screen,
// "Tips" bold and centred; the form's help string (tSTR: js/skins/palm/forms.js helps) in boldFont from (7, 17), 146 wide, 11 lines of
// 11; Done at (7, 141), 37 wide; the scroll arrows (13 x 8 at (140, 139) and (140, 147), symbol7Font's 1 and 2), grey-dotted when that
// way can't scroll. An arrow scrolls a page less a line (FrmHelpScroll: FldScrollField by the visible lines - 1) and repeats while held
// (a repeating button: once at the press, again 21 ticks later, then each tick; the keyboard's arrows and PageUp / PageDown too). The help ids are each tFRM's own (Build 2000,
// Organize 2002); Enemies and Allies calls FrmHelp(2005) itself (FUN_000778ba; 2004, the demo's words, only in demo mode).
function palmHelp(id) {
  const t = window.PALMFORMS && window.PALMFORMS.helps && window.PALMFORMS.helps[id]; if (!t || !ON()) return false;
  PS.alert = { tips: true, lines: wrapWords(TL(t), 146, true), top: 0, buttons: [TL('Done')] };
  de.classList.add('palmalert'); paint(); return true;
}
const TIPS_ROWS = 11;
function drawTips(A) {
  modalFrame(0, 160, 160);
  const t = TL('Tips'); text(t, Math.ceil((160 - width(t, true)) / 2), 2, WHITE, true);
  A.lines.slice(A.top, A.top + TIPS_ROWS).forEach((ln, i) => text(ln, 7, 17 + 11 * i, BLACK, true));
  button(A.buttons[0], 7, 141, 37);
  const up = A.top > 0, down = A.top + TIPS_ROWS < A.lines.length;
  for (let k = 0; k < 6; k++) for (let i = -k; i <= k; i++) {
    const x = 146 + i, yu = 140 + k, yd = 153 - k;
    if (up || (x + yu) % 2 === 0) px(x, yu, BLACK);
    if (down || (x + yd) % 2 === 0) px(x, yd, BLACK);
  }
}
function tipsTap(A, x, y) {
  const step = TIPS_ROWS - 1, last = Math.max(0, A.lines.length - TIPS_ROWS);
  if (x >= 6 && x <= 44 && y >= 140 && y <= 153) return closeAlert(0);
  if (x >= 140 && x < 153 && y >= 139 && y < 147) { A.top = Math.max(0, A.top - step); paint(); }
  else if (x >= 140 && x < 153 && y >= 147 && y < 155) { A.top = Math.min(last, A.top + step); paint(); }
}
function closeAlert(b) { const A = PS.alert; PS.alert = null; de.classList.remove('palmalert'); paint(); if (A && A.done) A.done(b); const q = PS.queue && PS.queue.shift(); if (q) { if (q[0] === 'ask') palmAsk(...q.slice(1)); else palmAlert(...q); } }
function alertTap(x, y) {
  const A = PS.alert; if (!A) return;
  if (A.tips) return tipsTap(A, x, y);
  const { bs, by } = alertGeom(), b = bs.findIndex(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + 12);
  if (b >= 0) closeAlert(b);
}


// ---------- Build Ships (tFRM 1800; FUN_00041eee, FUN_00042902 ... FUN_00044f6a) ----------
// The form as the resource lays it out, every object 2 lower (the form's own origin is y 2) and as captures 020, 050, 068, 077 show it:
// a modal title bar (#330099 across, the title bold and centred, the help "i" at the right); the list of your ship types (1824: 1, 17,
// 86 x 44, four rows of 11 in a frame; "[Sa] (2/2) Stone": tSTL 1001.41 "[%s] (%ld/%ld) %s", the class's first two letters, Weapons /
// Shields, the name); the class (popup 1821, its list the six classes); five rows "(06) Rng 0" at y 29 + 12 n from x 90 (tSTL 1001.79
// "(%02ld) " your technology's level, the abbreviation bold, 1001.80-84), the value with a popup (1810-1814) where it can change; the
// type's name (field 1823, a dotted line); Allow Debt (1801); C and S (1833, 1839): the cost ("Dev/Pro Cost ($)", "$8,000 : $2,000",
// "Metal:", "Cost" and "Reserves" with the money and metal) or the service ("Build capacity left:", "Built: %s", "In Service: %s",
// 1001.86-88); Max, Cancel, Build; the count with its arrows (1803, 1802). The rules are the page's (the same as its own Build window):
// designLimits, designCost, shipCostNow, findOrCreateDesign, buildShips, borrowLimit (Allow Debt: rs.allowDebt), yardLeft.
const BS = { sid: null, open: null, scroll: 0, view: 'C', n: 1, debt: false, spec: null, name: '', sel: -1 };
const KINDS = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite'];
const KIND_NAME = { scout: 'Scout', dread: 'Dreadnought', fighter: 'Fighter', tanker: 'Tanker', colony: 'Colony Ship', satellite: 'Satellite', bio: 'Biological' };
// a rusty type (FUN_0005249e sets type +0xd): more than 3 below its owner's technology in both Weapons (player +0x6c, type +6) and
// Shields (+0x6e, +8); the map draws its ships in outline, Build's S view says "rusty"
const isRusty = (owner, d) => { const H = window.HO, G = API().G, R = H.rules(G).rusty; return R ? R(G, owner, d) : !!(owner && owner.tech && d && owner.tech.weapons - d.W > 3 && owner.tech.shields - d.S > 3); };
const STATS = [['R', 'range', 'Rng'], ['V', 'speed', 'Spd'], ['W', 'weapons', 'Wpn'], ['S', 'shields', 'Shl'], ['M', 'mini', 'Min']];
const INFO_ICON = ['000111111000', '001110011100', '011110011110', '011111111110', '011100011110', '011110011110', '011110011110', '011110011110', '001100001100', '000111111000'];
function bsDesigns(G, p) { return p.designs.filter(d => !d.scrapped && window.HO.canBuildType(G, p, d.type)); }
function bsLoad(d) { BS.spec = { type: d.type, R: d.R, V: d.V, W: d.W, S: d.S, M: d.M }; BS.name = d.name; }
function bsKind(G, p, t) { const L = window.HO.designLimits(G, p, t); BS.spec = { type: t, R: t === 'satellite' ? 0 : L.R, V: L.V, W: L.W, S: L.S, M: L.M }; const m = bsMatch(p); BS.sel = m ? bsDesigns(G, p).indexOf(m) : -1; BS.name = m ? m.name : bsNewName(G, p); }
// (a new type is given a name at once, as capture 077's "Mercy": the page's own naming, rs.designName / the ships' names list)
const bsNewName = (G, p) => { try { return window.HO.designName(G, p, BS.spec.type); } catch (e) { return ''; } };
function bsMatch(p) { const c = BS.spec; return p.designs.find(d => !d.scrapped && d.type === c.type && d.R === c.R && d.V === c.V && d.W === c.W && d.S === c.S && d.M === c.M); }
// Cancel's and Build's left edge: 123 as the form has it (32 wide), further left for a longer language's words
const bsBtnX = () => Math.max(93, Math.min(123, 155 - 6 - Math.max(width(TL('Cancel'), false), width(TL('Build'), true))));
function bsCosts(a) {
  const H = window.HO, G = a.G, p = G.players[a.ME], d = bsMatch(p), c = H.designCost(G, BS.spec), proto = d && (d.built || d.free) ? 0 : c.proto;
  const first = c.money + proto, floor = BS.debt ? H.borrowLimit(G, p) : 0;
  const cost = (n) => ({ money: n > 0 ? first + (n - 1) * c.money : 0, metal: n * c.metal });
  // (FUN_0004435a: the least of money, metal and the colony's room left, its people less the ships built there this turn, star +10 - +0xe; 0 for a type marked to scrap, +0xc. With Allow Debt the
  // money is the savings and the credit. A new type wants more than its first ship's price, not just as much; read again and beside the emulator, 25 Dec 2026)
  const t = Math.trunc, old = !!(d && (d.built || d.free)), money = t(p.savings) - t(floor), rest = old ? money : money - first > 0 ? money - first : 0;
  let max = Math.max(0, Math.min(c.money < 1 ? 0 : t(rest / c.money) + (!old && rest > 0 ? 1 : 0), c.metal > 0 ? t(p.metal / c.metal) : 9999));
  const st = G.stars[BS.sid], yl = H.yardLeft(G, p, st), left = yl && (yl.left >= 9999 ? Math.max(0, H.popNum(G, st.pop) - yl.built) : yl.left); if (yl) max = Math.min(max, left);
  if (d && d.scrap301) max = 0;
  return { c, first, cost, max, d, money: max ? money : p.savings, left };
}
function paintBuild(a) {
  const H = window.HO, G = a.G, p = G.players[a.ME], s = G.stars[BS.sid], D = bsDesigns(G, p), Y = 2;
  fill(0, 0, 160, 160, WHITE);
  fill(0, 0, 160, 14, PUSHED); const t = TL('Build Ships'); text(t, Math.ceil((160 - width(t, true)) / 2), 2, WHITE, true);
  INFO_ICON.forEach((row, j) => { for (let i = 0; i < 12; i++) if (row[i] === '1') px(147 + i, 2 + j, WHITE); });
  // the list
  frame(1, 15 + Y, 86, 44, BLACK, false);
  D.slice(BS.scroll, BS.scroll + 4).forEach((d, i) => {
    const on = BS.sel === BS.scroll + i, y = 15 + Y + 11 * i;
    if (on) fill(1, y, 86, 11, PUSHED);
    // (the list's draw function, 0x44c90: WinDrawTruncChars in the list's width less 4; the arrows' own patch hides what lies under them: the emulator, 25 Dec 2026)
    const nm = `[${TL(KIND_NAME[d.type]).slice(0, 2)}] (${d.W}/${d.S}) ${d.name}`, col = on ? WHITE : BLACK, arrow = (D.length > BS.scroll + 4 && i === 3) || (BS.scroll > 0 && i === 0);
    text(cut(nm, 82, false), 3, y, col); if (arrow) fill(78, y, 9, 11, on ? PUSHED : WHITE);
    if (d.scrap301) fill(2, y + 5, 83, 1, on ? WHITE : BLACK); // (a type marked to scrap: struck through, the list's draw function at 0x44c90)
  });
  if (D.length > BS.scroll + 4) { const x = 79, y = 15 + Y + 33 + 2; fill(x + 2, y, 3, 3, BLACK); for (let k = 0; k < 4; k++) fill(x + k, y + 3 + k, 7 - 2 * k, 1, BLACK); }
  if (BS.scroll > 0) { const x = 79, y = 15 + Y + 1; for (let k = 0; k < 4; k++) fill(x + 3 - k, y + k, 1 + 2 * k, 1, BLACK); fill(x + 2, y + 4, 3, 4, BLACK); }
  // the class and the five values
  popupTrigger({ frame: [90, 15 + Y], font: 0 }, TL(KIND_NAME[BS.spec.type]));
  const L = H.designLimits(G, p, BS.spec.type);
  STATS.forEach(([k, tk, ab], i) => {
    const y = 27 + Y + 12 * i, lvl = '(' + String(p.tech[tk] || 0).padStart(2, '0') + ') ';
    const w0 = text(lvl, 92, y, BLACK); text(TL(ab), 92 + w0, y, BLACK, true); // (FUN_00043206: x 0x5c)
    const min = H.designMin(G, k, BS.spec.type), max = Math.max(min, L[k] || min), v = BS.spec[k] || 0;
    if (!(k === 'R' && BS.spec.type === 'satellite') && max > min) popupTrigger({ frame: [134, y], font: 0 }, String(v));
    else { const sv = String(v); text(sv, 134 + (sv.length > 1 ? 13 : 18), y, (k === 'R' && BS.spec.type === 'satellite') || BS.spec.type === 'bio' ? entry(3) : BLACK); } // (FUN_00043efa)
  });
  // the name, Allow Debt
  // (the name field 1823: a real input laid over it, 16 characters; FUN_00043754 reads it only at Build, for a new type)
  const ni = bsNameInput(); if (ni.dataset.src !== BS.name) { ni.value = BS.name; ni.dataset.src = BS.name; }
  fieldLine(2, 61 + Y, 70); text(ni.value, 2, 61 + Y, BLACK, false, 70, true); if (document.activeElement === ni) insertion(2, 61 + Y, width(ni.value), 70);
  checkBox(1, 74 + Y, BS.debt);
  { const t = TL('Allow Debt'), b = width(t, true) <= 73; text(t, 18, 74 + Y, BLACK, b, 73); } // (a longer language's in the plain font)
  // C and S, the box
  for (const [l, x, on] of [['C', 94, BS.view === 'C'], ['S', 106, BS.view === 'S']]) pushButton(l, x, 90 + Y, on, false);
  fill(0, 89 + Y, 91, 1, BLACK); fill(90, 89 + Y, 1, 160 - 89 - Y, BLACK); // (FUN_00042902: (0, 89)-(90, 89), (90, 89) down, in the form's window)
  const k = bsCosts(a);
  if (BS.view === 'C') {
    text(TL('Dev/Pro Cost ($)'), 0, 91 + Y, BLACK, true);
    // (FUN_00044722: "dev : pro", the type's stored Dev (type +0xe, the first ship's whole price) in entry 3, grey, once built (type
    // +0x1e over 0): then every ship is charged Pro, FUN at 0x445d8)
    const dc = k.c.money + (k.d && k.d.free ? 0 : k.c.proto), dv = dc ? a.money(dc) : TL('(no cost)'), w1 = 1 + text(dv, 1, 101 + Y, k.d && k.d.built ? entry(3) : BLACK, false, 90, true);
    text(' : ' + a.money(k.c.money), w1, 101 + Y, BLACK, false, 90 - w1, true);
    text(TL('Metal:'), 0, 112 + Y, BLACK, true); text(a.fmt(k.c.metal), 39, 111 + Y, BLACK);
    text(TL('Cost'), 1, 123 + Y, BLACK, true); text(TL('Reserves'), 42, 123 + Y, BLACK, true);
    const c = k.cost(k.max ? BS.n : 0), S = H.rules(G).shortMoney, fig = (v, cur) => (S && (v < 0 || v >= 1e6) ? S.fn(v, cur ? H.currency(G) : false) : cur ? a.money(v) : a.fmt(v)); // (FUN_00044722)
    text(fig(c.money, true), 0, 134 + Y, BLACK, false, 44, true); text(fig(k.money - c.money, true), 44, 134 + Y, BLACK, false, 46, true);
    text(fig(c.metal), 0, 148 + Y, BLACK, false, 44, true); text(fig(p.metal - c.metal), 44, 148 + Y, BLACK, false, 46, true);
  } else {
    const d = k.d;
    const inService = d ? G.fleets.filter(f => f.owner === a.ME).reduce((n, f) => n + (f.ships[d.id] || 0), 0) : 0;
    // (FUN_00044722: at (1, 92), (20, 104), (1, 116), (1, 128) in the form's window; "rusty" bold at (1, 140) for a rusty type)
    text(TL('Build capacity left:'), 1, 92 + Y, BLACK); text(k.left != null ? a.fmt(k.left) : '-', 20, 104 + Y, BLACK);
    text(TL('Built: %s').replace('%s', d ? d.built || 0 : 0), 1, 116 + Y, BLACK); text(TL('In Service: %s').replace('%s', inService), 1, 128 + Y, BLACK);
    if (d && isRusty(p, d)) text(TL('rusty'), 1, 140 + Y, BLACK, true);
  }
  const bx = bsBtnX(); if (bsCanMax(G, p)) button(TL('Max'), 123, 101 + Y, 32); // (FUN_00043c02: in either view while a value can still go up)
  button(TL('Cancel'), bx, 117 + Y, 155 - bx); button(TL('Build'), bx, 133 + Y, 155 - bx, true);
  // the count and its arrows
  BS.n = Math.max(0, Math.min(BS.n, k.max)); // (FUN_000425b6: the count within 0 and the most that can be built, +0x17a)
  for (let k2 = 0; k2 < 6; k2++) { if (BS.n > 0) fill(119 + k2, 154 - k2, 1, 1 + 2 * k2, BLACK); if (BS.n < k.max) fill(156 - k2, 154 - k2, 1, 1 + 2 * k2, BLACK); } // (◀ only above 0, ▶ only below the most: 0x42d90-0x42e0a)
  const ns = String(BS.n); text(ns, 148 - width(ns), 147 + Y, BLACK);
  if (BS.open) { const [lid, items, chosen, , sk] = BS.open, n = items.length, top = sk ? BS.vtop[sk] || 0 : 0, vis = Math.min(14, n);
    popupList({ frame: lid }, items.slice(top, top + vis), chosen - top); if (n > vis) listArrows(lid[0], lid[1], lid[2], vis, top > 0, top + vis < n, 2, 3); }
}
// Max (FUN_00043a7e): the five values to the tops the technology allows for the class (designLimits), then the matching type or a
// new name; the count stays. Shown while some value is below its top (a Satellite's Range not counted; never for a Biological).
function bsCanMax(G, p) { const L = window.HO.designLimits(G, p, BS.spec.type); return BS.spec.type !== 'bio' && STATS.some(([k]) => !(k === 'R' && BS.spec.type === 'satellite') && (BS.spec[k] || 0) < (L[k] || 0)); }
function bsMax(G, p) { const D = bsDesigns(G, p), L = window.HO.designLimits(G, p, BS.spec.type); for (const [k] of STATS) if (!(k === 'R' && BS.spec.type === 'satellite')) BS.spec[k] = Math.max(BS.spec[k] || 0, L[k] || 0); const m = bsMatch(p); BS.sel = m ? D.indexOf(m) : -1; BS.name = m ? m.name : bsNewName(G, p); }
// the count arrows are repeating buttons: held, each repeat steps one more than the last (+0x1a6), within 0 and the most
function bsStep(d) { const a = API(); let reps = 0; const step = () => { const mx = bsCosts(a).max; BS.n = Math.max(0, Math.min(mx, BS.n + d * (1 + reps))); reps++; paint(); if (BS.n <= 0 || BS.n >= mx) { clearInterval(OF.rep); OF.rep = null; } }; clearInterval(OF.rep); step(); OF.rep = setInterval(step, 160); }
function buildDown(x, y) {
  const a = API(), H = window.HO, G = a.G, p = G.players[a.ME], D = bsDesigns(G, p), Y = 2, inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (!BS.open && x >= 146 && y < 14) { palmHelp(window.PALMFORMS.forms[1800].help); return; }
  if (BS.open) { const [lid, items, , pick, sk] = BS.open, n = items.length, vis = Math.min(14, n), top = sk ? BS.vtop[sk] || 0 : 0, r = [lid[0], lid[1], lid[2], vis * 11], row = Math.floor((y - r[1]) / 11);
    // (more than fourteen lines: Palm OS's list arrows, thirteen at a tap)
    if (inR(r) && x >= r[0] + r[2] - 9 && ((row === 0 && top > 0) || (row === vis - 1 && top + vis < n))) { BS.vtop[sk] = Math.max(0, Math.min(n - vis, top + (row ? vis - 1 : 1 - vis))); paint(); return; }
    BS.open = null; if (inR(r)) pick(top + row); paint(); return; }
  if (inR([1, 15 + Y, 86, 44])) {
    if (x >= 78 && y >= 15 + Y + 33 && D.length > BS.scroll + 4) { BS.scroll++; paint(); return; }
    if (x >= 78 && y < 15 + Y + 11 && BS.scroll > 0) { BS.scroll--; paint(); return; }
    const i = BS.scroll + Math.floor((y - 15 - Y) / 11); if (D[i]) { BS.sel = i; bsLoad(D[i]); BS.n = 1; } paint(); return;
  }
  if (inR([90, 15 + Y, 70, 12])) { const ks = KINDS.filter(t => H.canBuildType(G, p, t)); BS.open = [[90, 15 + Y, 68], ks.map(t => TL(KIND_NAME[t])), ks.indexOf(BS.spec.type), (i) => { bsKind(G, p, ks[i]); BS.n = 1; }]; paint(); return; }
  const L = H.designLimits(G, p, BS.spec.type);
  for (let i = 0; i < 5; i++) {
    const [k] = STATS[i], yy = 27 + Y + 12 * i, min = H.designMin(G, k, BS.spec.type), max = Math.max(min, L[k] || min);
    if (inR([134, yy, 24, 12]) && max > min && !(k === 'R' && BS.spec.type === 'satellite')) {
      const vals = []; for (let v = min; v <= max; v++) vals.push(v); // (upwards: the emulator, 25 Dec 2026)
      // (moved up to end at 158 at the lowest; it opens where it was left, from the first line when the form is new, whether the value chosen shows or not: the emulator, 25 Dec 2026)
      const vis = Math.min(14, vals.length); BS.vtop[k] = Math.max(0, Math.min(vals.length - vis, BS.vtop[k] || 0));
      BS.open = [[134, Math.min(yy, 158 - 11 * vis), 24], vals.map(String), vals.indexOf(BS.spec[k]), (j) => { BS.spec[k] = vals[j]; const m = bsMatch(p); BS.sel = m ? D.indexOf(m) : -1; BS.name = m ? m.name : (BS.sel < 0 && BS.name && !D.some(d => d.name === BS.name) ? BS.name : bsNewName(G, p)); BS.n = 1; }, k]; paint(); return;
    }
  }
  if (inR([1, 74 + Y, 74, 12])) { if (!BS.debtFixed) BS.debt = !BS.debt; paint(); return; }
  if (inR([94, 90 + Y, 12, 12])) { BS.view = 'C'; paint(); return; }
  if (inR([106, 90 + Y, 12, 12])) { BS.view = 'S'; paint(); return; }
  if (bsCanMax(G, p) && inR([123, 101 + Y, 32, 12])) { bsMax(G, p); paint(); return; }
  if (BS.n > 0 && inR([116, 147 + Y, 12, 12])) return bsStep(-1);
  if (BS.n < bsCosts(a).max && inR([148, 147 + Y, 12, 12])) return bsStep(1);
  if (inR([bsBtnX(), 117 + Y, 155 - bsBtnX(), 12])) { closeBuild(); return; }
  if (inR([bsBtnX(), 133 + Y, 155 - bsBtnX(), 12])) {
    // FUN_00043754: for a new type, the field's first 16 characters, those below 32 (signed: 0x80-0xFF too) taken out
    // (FUN_0002a556), trailing spaces and tabs trimmed (FUN_0002a5a4); it names the type when it is not empty and not the made-up name
    const typed = String(BS.inp ? BS.inp.value : '').slice(0, 16).replace(/[\u0000-\u001f\u0080-\uffff]/g, '').replace(/[ \t]+$/, '');
    const spec = Object.assign({}, BS.spec); if (!bsMatch(p) && BS.name) spec.name = typed && typed !== BS.name ? typed : BS.name;
    const lim = H.rules(G).maxDesigns;
    // (FUN_00043754: a new type past the assembly lines: Talt 2300 with tSTL 6004.15, the form stays; 10 or more Scouts or Tankers:
    // Talt 2400 with 6004.35 / 6004.36, Cancel builds none; then as many as can be paid, and always back to the Galaxy form)
    if (lim && !bsMatch(p) && H.liveDesigns(p) >= lim) { if (!palmAlert(2300, [H.say(G, H.DATA.alerts[15]).trim()])) a.toast(H.say(G, H.DATA.alerts[15])); return; }
    const k = bsCosts(a), n = Math.min(BS.n, k.max);
    const go = () => { let last = -1;
      if (n >= 1) { const d = H.findOrCreateDesign(G, p, spec); let built = 0;
        last = bsDesigns(G, p).indexOf(d);
        built = H.buildShips(G, a.ME, BS.sid, d.id, n); // (the whole order: FUN_00043754 tries every ship, rules-original buildFailed505)
        if (built && a.Sound) a.Sound.play(7006); }
      closeBuild(); a.renderPanel(); a.draw(); a.save(); if (last >= 0) PS.lastBuilt = [G.gameId, last]; };
    const MS = H.rules(G).manyShips, ask = MS && n >= MS.at && (spec.type === 'scout' ? 35 : spec.type === 'tanker' ? 36 : 0);
    if (ask) { palmAlert(2400, [H.say(G, H.DATA.alerts[ask])], (b) => { if (b === 0) go(); else { closeBuild(); a.renderPanel(); a.draw(); } }); return; }
    go(); return;
  }
}
function openPalmBuild(sid) {
  const a = API(), G = a.G, p = G.players[a.ME], D = bsDesigns(G, p);
  BS.sid = sid; BS.open = null; BS.vtop = {}; BS.scroll = 0; BS.view = 'C'; BS.n = 1; { const R = window.HO.rules(G); BS.debtFixed = !(R.turn505 || R.allowDebt); BS.debt = BS.debtFixed || !!(R.allowDebt || {}).on; } // (5.0.5's, the Palm's and the apps' choice; every other ruleset buys down to the borrowing limit, so there the box stays ticked)
  // (it opens on the type you last built in this game, FUN_00043754's DAT_00efefce, a place in the list, else the first; scrolled only if it is out of view: Palm OS's LstMakeItemVisible)
  const L0 = PS.lastBuilt && PS.lastBuilt[0] === G.gameId && PS.lastBuilt[1] < D.length ? PS.lastBuilt[1] : 0; if (L0 > 3) BS.scroll = Math.min(L0, D.length - 4);
  if (D.length) { BS.sel = L0; bsLoad(D[L0]); } else bsKind(G, p, 'fighter');
  BS.name = BS.name || '';
  de.classList.add('palmform', 'palmbuilding'); PS.prevForm = PS.form; PS.form = 'build'; formRole(TL('Build Ships')); layoutButtons(); paint();
  return true;
}
// (and its way out as a real button over the drawn one, for the keyboard, screen readers and the tests: a tap there is the form's own,
// through the hit layer; the button acts only when the keyboard presses it)
const FORM_CLOSE = { build: ['Cancel', 123, 119, 32, () => closeBuild()], organize: ['Done', 119, 147, 40, () => closeOrganize()], autoplay: ['Cancel', 79, 143, 36, () => closeAutoPlay()], battle: ['OK', 69, 142, 24, () => { if (!BT.over) btFinish(); closeBattle(false); }], prefs: ['Cancel', 79, 143, 36, () => { const C = pfControls(); if (C && C[3214]) C[3214].click(); closePrefs(); }] };
function formRole(name) {
  const h = document.querySelector('.palmformhit'); if (!h) return; h.querySelectorAll('.palmformclose').forEach(e => e.remove());
  if (!name) { h.removeAttribute('role'); h.removeAttribute('aria-label'); delete h.dataset.form; return; }
  h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', name); h.dataset.form = PS.form;
  let c = FS.on ? ['Cancel', 49, fsTop() + 44, 36, () => closeFind()] : FORM_CLOSE[PS.form];
  if (PD.on && PD.def.close) { const F = pdF(), o = F.objects.find(q => q.id === PD.def.close[0]); if (o) c = [o.text, o.frame[0] + F.frame[0], o.frame[1] + F.frame[1], o.frame[2], () => (PD.def.timed ? PD.def.press(o.id) : pdCancel())]; }
  if (!c) return;
  const btn = document.createElement('button'); btn.className = 'palmformclose'; btn.type = 'button'; btn.setAttribute('aria-label', TL(c[0]));
  Object.assign(btn.style, { left: `calc(${c[1]}px * var(--pp))`, top: `calc(${c[2]}px * var(--pp))`, width: `calc(${c[3]}px * var(--pp))`, height: `calc(12px * var(--pp))` });
  if (PD.on && PD.def.timed) btn.dataset[PD.def.timed] = 1; // (its OK is pressed by itself after the ruleset's time: rs.okAfter)
  btn.addEventListener('click', (e) => { if (e.detail === 0) c[4](); }); h.append(btn);
}
function bsNameInput() {
  if (BS.inp) return BS.inp;
  const inp = BS.inp = document.createElement('input'); inp.className = 'palmbsname'; inp.maxLength = 16; inp.setAttribute('aria-label', TL('Name'));
  ['input', 'focus', 'blur'].forEach(t => inp.addEventListener(t, () => paint()));
  inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); inp.blur(); } });
  document.getElementById('main').append(inp); return inp;
}
function closeBuild() { if (BS.inp) BS.inp.blur(); BS.open = null; formRole(null); de.classList.remove('palmform', 'palmbuilding'); PS.form = PS.prevForm && PS.prevForm !== 'build' ? PS.prevForm : 'G'; layoutButtons(); paint(); }


// ---------- Organize Fleets (tFRM 2300; FUN_00077b6e, FUN_00078724, FUN_000790ea, FUN_00079a18, FUN_00079ea8) ----------
// The form from tFRM 2300, objects 2 lower, as captures 019, 055, 071, 072 show it: two fleet popups (your fleets at the star and "Empty
// Fleet"), each with the list of its piles ("1 Col (2/2)": the count, the class's first three letters, Weapons / Shields); the arrow
// between them (▶ when the selected pile is on the left, ◀ on the right) moves the whole selected pile to the other side's fleet or to a
// new one (rs.pileMove, FUN_0004af48); for the selected pile's fleet R, S (its shortest range and slowest speed) and F (its fuel), and the pile's own C (colonists),
// Delayed Arrival and Battle Attitude (Normal, Offensive, Defensive: the pile's stance bits, fleet dstance); for its fleet ETA, Scrap
// (the metal its scrapping would give, the engine's scrapReturn), To and Final; Split and Group All (5.0.5's, as the page's window), Done.
// The popup triggers' labels are 15 to the right, not Creation's 16, as captures 019 and 071 show (why is not traced).
// The "ships" counter (field 2328, label 2345, arrows 2346 ▶ and 2347 ◀; FUN_0007937a, FUN_000782fc, FUN_00078724, FUN_00079204):
// picking a pile sets the count and its most to the pile's ships; the arrows step it 1 + the repeats while held, within 0 and the most;
// the big arrow moves that many (FUN_000790ea). At 0 only ▶ shows (no big arrow, no ◀); at the most ◀ shows, not ▶; between, both.
// No pile, or both popups on the same fleet: none of the four. After a move both lists are deselected and the counter hidden.
// (Typing a count into the field is the Palm's; here the arrows only.)
const OF = { sid: null, L: null, R: 'empty', sel: null, open: null, cnt: 0, max: 0, rep: null, top: { L: 0, R: 0 } };
function ofPick(sel, n) { OF.sel = sel; OF.cnt = OF.max = n; }
// The first pile of a side's fleet picked, and the list put back to its top; false when that side is "Empty Fleet"
function ofFirst(a, side) { const f = ofF(a, OF[side]), p0 = ofPiles(a, f)[0]; if (!p0) return false; OF.top[side] = 0; ofPick({ fid: f.id, did: p0.did, side }, p0.n); return true; }
// After a change (FUN_00078724): each popup keeps its place in the list, not its fleet (+0x386, +0x388; past the end, the left goes to the first, the right to the last, "Empty Fleet"), then the left fleet's first pile is picked, or with
// the left one empty the right's. (The emulator, 25 Dec 2026: after a move the left's first row is picked again; until then the page left nothing picked.)
function ofChange(a, fn) {
  const ids = () => [...ofFleets(a).map(f => f.id), 'empty'], c0 = ids(), at = [c0.indexOf(OF.L), c0.indexOf(OF.R)];
  fn(); const c1 = ids(), to = (i, past) => c1[i < 0 || i >= c1.length ? past : i];
  OF.L = to(at[0], 0); OF.R = to(at[1], c1.length - 1); OF.sel = null; OF.cnt = OF.max = 0; ofFirst(a, 'L') || ofFirst(a, 'R');
  a.renderPanel(); a.draw(); paint();
}
const ABBR3 = (t) => TL(KIND_NAME[t] || 'Fighter').slice(0, 3);
function ofFleets(a) { const G = a.G; const fl = G.fleets.filter(f => f.owner === a.ME && f.star === OF.sid && f.to == null && !f.sat && window.HO.fleetCount(f) > 0); return a.fleetOrder ? a.fleetOrder(fl) : fl; }
function ofPiles(a, f) { if (!f) return []; const out = []; for (const k in f.ships) if (f.ships[k] > 0) { const d = window.HO.getDesign(a.G, f.owner, +k); if (d) out.push({ did: +k, d, n: f.ships[k], text: `${f.ships[k]} ${ABBR3(d.type)} (${d.W}/${d.S})` }); } return out; }
const ofF = (a, id) => (id === 'empty' || id == null ? null : a.G.fleets.find(f => f.id === id && f.star === OF.sid && window.HO.fleetCount(f) > 0) || null);
// (FUN_0004b4fc: a fleet by its pile with the greatest count x attack, type +0x1a, the first on a tie, with "+" when it has more than
// one pile; each popup item cut to 17)
const ofLabel = (a, f) => { if (!f) return TL('Empty Fleet'); const P = ofPiles(a, f); if (!P.length) return ''; const att = (q) => { try { return q.n * (window.HO.designCost(a.G, q.d).att || 0); } catch (e) { return 0; } };
  const top = P.reduce((b, q) => (att(q) > att(b) ? q : b)); return (top.text + (P.length > 1 ? '+' : '')).slice(0, 17); };
const STANCES = [['Offensive', 4], ['Defensive', 2], ['Normal', 0]]; // (list 2329's order; the emulator, 25 Dec 2026)
function ofBits(f, did) { return f.dstance && f.dstance[did] != null ? f.dstance[did] : (f.delayed ? 1 : 0) | (f.stance === 'defensive' ? 2 : f.stance === 'offensive' ? 4 : 0); }
function paintOrganize(a) {
  const H = window.HO, G = a.G, Y = 2, fl = ofFleets(a);
  if (OF.L !== 'empty' && !ofF(a, OF.L)) OF.L = fl[0] ? fl[0].id : 'empty';
  if (OF.R !== 'empty' && !ofF(a, OF.R)) OF.R = 'empty';
  const FL = ofF(a, OF.L), FR = ofF(a, OF.R);
  if (OF.sel && !(ofF(a, OF.sel.fid) && ofF(a, OF.sel.fid).ships[OF.sel.did] > 0)) OF.sel = null;
  if (!OF.sel) ofFirst(a, 'L') || ofFirst(a, 'R');
  fill(0, 0, 160, 160, WHITE);
  fill(0, 0, 160, 14, PUSHED); const t = TL('Organize Fleets'); text(t, Math.floor((160 - width(t, true)) / 2), 2, WHITE, true);
  INFO_ICON.forEach((row, j) => { for (let i = 0; i < 12; i++) if (row[i] === '1') px(147 + i, 2 + j, WHITE); });
  popupTrigger({ frame: [0, 14 + Y], tx: 15 }, ofLabel(a, FL)); popupTrigger({ frame: [92, 14 + Y], tx: 15 }, ofLabel(a, FR));
  for (const [side, x, f] of [['L', 1, FL], ['R', 89, FR]]) {
    frame(x, 29 + Y, 70, 33, BLACK, false);
    // (lists 2304 / 2305: LstSetHeight 3, no draw function of the program's own (0x78d70-0x78da6), so more piles scroll with Palm OS's
    // list arrows, as Scrap Ship Types' (096); a tap on one scrolls the visible rows less one, 2 (Palm OS 4.1's LstHandleEvent:
    // PrvHandleScrollingIndicators, LstScrollList(visible - 1), on the pen's lift, no repeat))
    const P = ofPiles(a, f), top = OF.top[side] = Math.max(0, Math.min(OF.top[side] || 0, P.length - 3));
    listArrows(x, 29 + Y, 70, 3, top > 0, top + 3 < P.length, 2, 3);
    P.slice(top, top + 3).forEach((pl, i) => { const on = OF.sel && OF.sel.side === side && f && OF.sel.fid === f.id && OF.sel.did === pl.did; if (on) fill(x, 29 + Y + 11 * i, 70, 11, PUSHED); text(pl.text, x + 2, 29 + Y + 11 * i, on ? WHITE : BLACK, false, (i === 0 && top > 0) || (i === 2 && top + 3 < P.length) ? 59 : 67, true); });
  }
  const sf = OF.sel && ofF(a, OF.sel.fid), sp = sf && ofPiles(a, sf).find(q => q.did === OF.sel.did);
  if (!sp) checkBox(147, 81 + Y, false);
  const same = OF.L !== 'empty' && OF.L === OF.R, arrows = sp && !same && OF.max > 0;
  if (arrows && OF.cnt > 0) { const ax = 74 + 3, ay = 33 + Y; for (let k = 0; k < 6; k++) { if (OF.sel.side === 'L') fill(ax + k, ay + k, 1, 11 - 2 * k, BLACK); else fill(ax + 5 - k, ay + k, 1, 11 - 2 * k, BLACK); } }
  text(TL('ships'), 1, 67 + Y, BLACK, true);
  if (sp) {
    const ns = String(OF.cnt); text(ns, 61 - width(ns), 66 + Y, BLACK);
    if (arrows && OF.cnt > 0) for (let k = 0; k < 6; k++) fill(32 + k, 66 + Y + 5 - k, 1, 1 + 2 * k, BLACK); // ◀ 2347
    if (arrows && OF.cnt < OF.max) for (let k = 0; k < 6; k++) fill(64 + k, 66 + Y + k, 1, 11 - 2 * k, BLACK); // ▶ 2346
  }
  text('R:', 2, 81 + Y, BLACK, true); text('S:', 4, 92 + Y, BLACK, true); text('F:', 30, 81 + Y, BLACK, true); text('C:', 29, 92 + Y, BLACK, true);
  text(TL('Delayed Arrival'), 67, 81 + Y, BLACK, true); text(TL('Battle Attitude'), 77, 93 + Y, BLACK, true);
  if (sp) {
    // (the fleet's own: R its range, S its speed, the least of its types', FUN_0004b236, FUN_0004b17e; the emulator, 25 Dec 2026. They had been the pile's)
    text(String(H.fleetMaxRange(G, sf)), 14, 81 + Y, BLACK); text(String(H.fleetSpeed(G, sf)), 14, 92 + Y, BLACK);
    text(String(Math.round(sf.fuel || 0)), 40, 81 + Y, BLACK); text(String(sf.colonists || 0), 40, 92 + Y, BLACK);
    const bits = ofBits(sf, sp.did);
    checkBox(147, 81 + Y, !!(bits & 1));
    popupTrigger({ frame: [100, 105 + Y], tx: 15 }, TL((STANCES.find(st => st[1] === (bits & 6)) || STANCES[2])[0]));
  }
  if (!sf) { // (both sides "Empty Fleet": zeros, Normal and n/a, FUN_00079204, FUN_00079676; the emulator, 25 Dec 2026)
    for (const [x, y] of [[14, 81], [14, 92], [40, 81], [40, 92], [4, 130], [30, 130]]) text('0', x, y + Y, BLACK);
    popupTrigger({ frame: [100, 105 + Y], tx: 15 }, TL('Normal')); for (const y of [118, 130]) text(TL('n/a'), 95, y + Y, BLACK, false, 64, true);
  }
  text(TL('ETA'), 4, 118 + Y, BLACK, true); text(TL('Scrap'), 30, 118 + Y, BLACK, true); text(TL('To:'), 76, 118 + Y, BLACK, true); text(TL('Final:'), 66, 130 + Y, BLACK, true);
  if (sf) {
    const dest = sf.dest != null ? sf.dest : null, last = sf.path && sf.path.length ? sf.path[sf.path.length - 1] : dest;
    const eta = dest != null ? H.arrivalYear(G, Math.ceil(H.starDist(G, sf.star, dest) / H.fleetSpeed(G, sf))) : 0;
    let metal = 0; const rate = H.rules(G).scrapReturn(G, G.players[sf.owner]); for (const k in sf.ships) { const d = H.getDesign(G, sf.owner, +k); if (d) metal += H.designCost(G, d).metal * sf.ships[k] * rate; }
    text(String(eta), 4, 130 + Y, BLACK); { const S = H.rules(G).shortMoney, m = Math.trunc(metal); text(m >= 10000 && S ? S.fn(m, false) : a.fmt(m), 30, 130 + Y, BLACK, false, 34, true); } // (from 10,000 the short form, "28.07 K": FUN_00079676)
    text(dest != null ? G.stars[dest].name : TL('n/a'), 95, 118 + Y, BLACK, false, 64, true); text(last != null ? G.stars[last].name : TL('n/a'), 95, 130 + Y, BLACK, false, 64, true);
  }
  button(TL('Split'), 1, 145 + Y, 40); button(TL('Group All'), 45, 145 + Y, 40); button(TL('Done'), 119, 145 + Y, 40, true);
  if (OF.open) { const [fr, items, chosen] = OF.open; popupList({ frame: fr }, items, chosen); }
}
function organizeDown(x, y) {
  const a = API(), H = window.HO, G = a.G, Y = 2, inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (!OF.open && x >= 146 && y < 14) { palmHelp(window.PALMFORMS.forms[2300].help); return; }
  if (OF.open) { const [fr, items, , pick] = OF.open, r = [fr[0], fr[1], fr[2], items.length * 11]; OF.open = null; if (inR(r)) pick(Math.floor((y - r[1]) / 11)); paint(); return; }
  const fl = ofFleets(a), choices = [...fl.map(f => f.id), 'empty'], labels = choices.map(id => ofLabel(a, ofF(a, id)));
  if (inR([0, 14 + Y, 70, 12])) { OF.open = [[1, 15 + Y, 68], labels, choices.indexOf(OF.L), (i) => { if (OF.L === choices[i]) return; OF.L = choices[i]; OF.sel = null; ofFirst(a, 'L') || ofFirst(a, 'R'); }]; paint(); return; }
  if (inR([92, 14 + Y, 66, 12])) { OF.open = [[90, 15 + Y, 68], labels, choices.indexOf(OF.R), (i) => { if (OF.R === choices[i]) return; OF.R = choices[i]; OF.sel = null; ofFirst(a, 'R') || ofFirst(a, 'L'); }]; paint(); return; }
  for (const [side, x0, id] of [['L', 1, OF.L], ['R', 89, OF.R]]) {
    if (!inR([x0, 29 + Y, 70, 33])) continue;
    const f = ofF(a, id), P = ofPiles(a, f), top = OF.top[side] || 0, row = Math.floor((y - 29 - Y) / 11);
    if (x >= x0 + 61 && row === 0 && top > 0) { OF.top[side] = Math.max(0, top - 2); paint(); return; }
    if (x >= x0 + 61 && row === 2 && top + 3 < P.length) { OF.top[side] = Math.min(P.length - 3, top + 2); paint(); return; }
    const pl = P[top + row];
    if (pl) ofPick({ fid: f.id, did: pl.did, side }, pl.n); paint(); return;
  }
  const sf = OF.sel && ofF(a, OF.sel.fid);
  const arrows = sf && !(OF.L !== 'empty' && OF.L === OF.R) && OF.max > 0;
  if (arrows && OF.cnt > 0 && inR([74, 33 + Y, 12, 12])) {
    const to = ofF(a, OF.sel.side === 'L' ? OF.R : OF.L), did = OF.sel.did, n = OF.cnt;
    ofChange(a, () => H.rules(G).pileMove(G, sf, did, to, n)); return;
  }
  for (const [r, d] of [[[29, 66 + Y, 12, 12], -1], [[61, 66 + Y, 12, 12], 1]]) {
    if (!arrows || !inR(r) || (d < 0 ? OF.cnt <= 0 : OF.cnt >= OF.max)) continue;
    let reps = 0; const step = () => { OF.cnt = Math.max(0, Math.min(OF.max, OF.cnt + d * (1 + reps))); reps++; paint(); if (OF.cnt <= 0 || OF.cnt >= OF.max) { clearInterval(OF.rep); OF.rep = null; } };
    clearInterval(OF.rep); step(); OF.rep = setInterval(step, 160); return; // (a repeating button: held, it steps 1 + the repeats)
  }
  if (sf && inR([147, 81 + Y, 19, 12])) { const b = ofBits(sf, OF.sel.did) ^ 1; (sf.dstance = sf.dstance || {})[OF.sel.did] = b; paint(); return; }
  if (sf && inR([100, 105 + Y, 47, 12])) { const bits = ofBits(sf, OF.sel.did); OF.open = [[100, 105 + Y, 58], STANCES.map(st => TL(st[0])), STANCES.findIndex(st => st[1] === (bits & 6)), (i) => { (sf.dstance = sf.dstance || {})[OF.sel.did] = (ofBits(sf, OF.sel.did) & 1) | STANCES[i][1]; }]; paint(); return; }
  if (inR([1, 145 + Y, 40, 12]) && sf) { // Split (FUN_00079ea8): a fleet of one type gives half its ships (rounded down) to a new fleet; one of several, each type but the first a fleet of its own
    const kinds = Object.keys(sf.ships).filter(k => sf.ships[k] > 0);
    ofChange(a, () => { if (kinds.length === 1) { const n = sf.ships[kinds[0]] >> 1; if (n > 0) H.splitFleet(G, sf, { [kinds[0]]: n }); } else for (const k of kinds.slice(1)) H.splitFleet(G, sf, { [k]: sf.ships[k] }); }); return;
  }
  if (inR([45, 145 + Y, 40, 12])) { // Group All (FUN_00079a18)
    const allBio = (f) => { const ds = H.fleetDesigns(G, f); return ds.length > 0 && ds.every(d => d.type === 'bio'); };
    ofChange(a, () => { for (const bio of [false, true]) { const same = fl.filter(f => allBio(f) === bio), tgt = sf && allBio(sf) === bio ? sf : same[0];
      for (const f of same) if (f !== tgt && G.fleets.includes(f) && G.fleets.includes(tgt) && H.canMerge(G, tgt, f)) H.mergeFleets(G, tgt, f); } }); return;
  }
  if (inR([119, 145 + Y, 40, 12])) { closeOrganize(); return; }
}
function openPalmOrganize(sid) {
  const a = API(); OF.sid = sid; OF.open = null; OF.top = { L: 0, R: 0 }; OF.sel = null; OF.cnt = OF.max = 0; const fl = ofFleets(a); OF.L = fl[0] ? fl[0].id : 'empty'; OF.R = 'empty';
  de.classList.add('palmform'); PS.prevForm = PS.form; PS.form = 'organize'; formRole(TL('Organize Fleets')); layoutButtons(); paint(); return true;
}
function closeOrganize() { OF.open = null; formRole(null); de.classList.remove('palmform'); PS.form = PS.prevForm && !['organize', 'build'].includes(PS.prevForm) ? PS.prevForm : 'G'; const a = API(); if (a) { a.save(); a.renderPanel(); a.draw(); } layoutButtons(); paint(); }


// ---------- Preferences (tFRM 3200) ----------
// The form from tFRM 3200 (its frame (2, 2, 156, 156): objects 2 right and 2 lower), measured on capture 092: the modal frame and title
// (as the alerts'), Player Sex and its popup (3205, list 3206: Female, Male), the check boxes in their words, Sound, Cancel and OK. The
// capture doesn't show Disable Auto-Off (3212) or the field 3213: not drawn (why they are hidden is not traced). What each one does is
// the page's Palm Preferences (rs.prefsWindow 'palm'), which this form opens unseen and works: its controls are set and its Cancel or
// OK pressed. The page window's "Remake options" (modern conveniences and the rest, not the Palm's) are a card beside or under the screen.
// Palm OS 4.1's check box, from capture 092 (from the control's x + 2, y + 1): off, and on with its check mark
const CHECK_BOX = { off: ['0000000000', '1111111100', '1000000100', '1000000100', '1000000100', '1000000100', '1000000100', '1000000100', '1111111100', '0000000000'],
  on: ['0000000011', '1111110111', '1000001110', '1011011100', '1011111000', '1001110100', '1000100100', '1000000100', '1111111100', '0000000000'] };
function checkBox(x, y, on) { CHECK_BOX[on ? 'on' : 'off'].forEach((row, j) => { for (let i = 0; i < 10; i++) if (row[i] === '1') px(x + 2 + i, y + 1 + j, BLACK); }); }
const PF = { root: null, open: false, card: null };
const PF_HIDDEN = [3212, 3213];
function pfControls() {
  const r = PF.root; if (!r) return null;
  const chk = [...r.querySelectorAll(':scope > label.chk input')], btns = r.querySelector(':scope > .btns');
  return { sex: r.querySelector('.sexrow select'), 3203: chk[0], 3204: chk[1], 3208: chk[2], 3209: chk[3], 3210: chk[4], 3211: chk[5], 3212: chk[6],
    3202: btns && btns.querySelector('input'), 3214: btns && btns.querySelectorAll('button')[0], 3201: btns && btns.querySelectorAll('button')[1] };
}
function paintPrefs() {
  const F = window.PALMFORMS.forms[3200], C = pfControls(); if (!C) return;
  fill(0, 0, 160, 160, WHITE);
  modalFrame(0, 160, 160);
  const t = TL(F.objects[0].text); text(t, Math.ceil((160 - width(t, true)) / 2), 2, WHITE, true);
  for (const o of F.objects) {
    if (PF_HIDDEN.includes(o.id) || !o.frame) continue;
    const x = o.frame[0] + 2, y = o.frame[1] + 2;
    if (o.type === 'label') text(TL(o.text), x, y, BLACK, o.font === 1);
    else if (o.kind === 'check box') { checkBox(x, y, !!(C[o.id] && C[o.id].checked)); text(TL(o.text), x + 17, y, BLACK, o.font === 1); }
    else if (o.kind === 'button') button(TL(o.text), x, y, o.frame[2], o.font === 1);
    else if (o.kind === 'popup trigger') { const e = C.sex, opt = e && e.options[e.selectedIndex]; popupTrigger({ frame: [x, y], tx: 15 }, opt ? TL(opt.textContent) : ''); }
  }
  if (PF.open) { const e = C.sex; popupList({ frame: [65, 17, 68] }, [...e.options].map(o => TL(o.textContent)), e.selectedIndex); }
}
function prefsDown(x, y) {
  const F = window.PALMFORMS.forms[3200], C = pfControls(); if (!C) return closePrefs();
  const inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (PF.open) { const e = C.sex; PF.open = false; if (inR([65, 17, 68, e.options.length * 11])) { e.selectedIndex = Math.floor((y - 17) / 11); e.dispatchEvent(new Event('change', { bubbles: true })); } paint(); return; }
  for (const o of F.objects) {
    if (PF_HIDDEN.includes(o.id) || o.type !== 'control') continue;
    const r = [o.frame[0] + 2, o.frame[1] + 2, o.frame[2], o.frame[3]]; if (o.kind === 'popup trigger') r[2] = 68;
    if (!inR(r)) continue;
    if (o.kind === 'check box' && C[o.id]) { C[o.id].checked = !C[o.id].checked; C[o.id].dispatchEvent(new Event('change', { bubbles: true })); paint(); return; }
    if (o.kind === 'popup trigger') { PF.open = true; paint(); return; }
    if (o.kind === 'button' && C[o.id]) { C[o.id].click(); closePrefs(); return; }
  }
}
function placeRemakeCard() {
  const c = PF.card, m = document.getElementById('main'); if (!c || !m) return;
  let r = m.getBoundingClientRect(); const W = innerWidth, H = innerHeight, b = formBox();
  if (b) { const l = r.left + b.x * PS.s, t = r.top + b.y * PS.s, w = 160 * PS.s; r = { left: l, top: t, right: l + w, bottom: t + w, width: w }; } // (a grown screen: beside the form in its middle)
  c.style.left = c.style.top = c.style.right = c.style.bottom = c.style.width = '';
  if (W - r.right >= (b ? 190 : 250)) Object.assign(c.style, { left: `${r.right + 12}px`, top: `${r.top}px`, width: `${Math.min(340, W - r.right - 24)}px` });
  else if (H - r.bottom >= 120) Object.assign(c.style, { left: `${Math.max(8, r.left)}px`, top: `${r.bottom + 8}px`, width: `${Math.min(W - 16, Math.max(r.width, 280))}px` });
  else { Object.assign(c.style, { left: '8px', right: '8px', bottom: '8px' }); c.open = false; }
}
function openPalmPrefs() {
  const a = API(); a.openPrefs(); const root = document.querySelector('.prefs-palm');
  if (!root) return; // (another version's Preferences: the page's own window)
  PF.root = root; PF.open = false;
  const fs = root.querySelector(':scope > fieldset.opts');
  if (fs) { const card = document.createElement('details'); card.className = 'palmremake'; card.open = true; const sm = document.createElement('summary'); sm.textContent = (fs.querySelector('legend') || {}).textContent || 'Remake options'; card.append(sm, fs); document.body.append(card); PF.card = card; placeRemakeCard(); }
  de.classList.add('palmform'); PS.prevForm = PS.form; PS.form = 'prefs'; formRole(TL('Preferences')); layoutButtons(); paint(); if (PF.card) { PF.card.open = true; placeRemakeCard(); }
}
function closePrefs() {
  if (PS.form !== 'prefs') return;
  if (PF.card) { PF.card.remove(); PF.card = null; }
  if (PF.root && PF.root.isConnected) { const a = API(); a.closeModal(); }
  PF.root = null; PF.open = false; formRole(null); de.classList.remove('palmform');
  PS.form = PS.prevForm && !['organize', 'build', 'prefs'].includes(PS.prevForm) ? PS.prevForm : 'G'; const a = API(); if (a && a.G) { a.renderPanel(); a.draw(); } layoutButtons(); paint();
}
setInterval(() => { if (PS.form === 'prefs' && PF.root && !PF.root.isConnected) closePrefs(); }, 200);
addEventListener('resize', () => { if (PF.card) placeRemakeCard(); });


// ---------- Auto Play (tFRM 1700; FUN_000713be, FUN_000718c2) ----------
// The form from tFRM 1700 (frame (2, 2): objects 2 right and 2 lower), measured on captures 103 and 104: with Auto Play off only its
// check box and Cancel, OK; on, the two push buttons (a 12 x 12 square, filled when chosen) "Have Computer Play For Me" over its two
// sliders ("Friendly" at the left of the first, "Dig in" at the right of the second: aggressiveness and colonies defended, 0-100,
// rs.autoPlayRange) and "Just End My Turns"; the check box "Turn Off When Something Interesting Happens: battles, colonizations, tech
// level changes, etc." in four lines. What they do is the page's 5.0.5 Auto Play window (rs.autoPlayWindow '505'), opened unseen and
// worked by the form. Its "Click through messages every" slider has nothing on the Palm's form and keeps its value; the field 1714
// isn't on the captures and isn't drawn.
const AP = { root: null, drag: null };
const AP_ON_ONLY = [1703, 1704, 1705, 1706, 1707, 1708, 1709, 1710, 1711, 1712];
function apControls() {
  const r = AP.root; if (!r) return null; const q = (sel) => r.querySelector(sel);
  return { 1702: q('input[name=on]'), 1703: q('input[name=mode][value=computer]'), 1704: q('input[name=mode][value=end]'), 1705: q('input[name=stop]'),
    1709: q('input[name=aggr]'), 1710: q('input[name=dig]'), 1713: q('button.quiet'), 1701: q('button[type=submit]') };
}
const apSlider = (o, inp) => ({ frame: [o.frame[0] + 2, o.frame[1] + 2, o.frame[2]], min: +inp.min, max: +inp.max });
function paintAutoPlay() {
  const F = window.PALMFORMS.forms[1700], C = apControls(); if (!C) return;
  fill(0, 0, 160, 160, WHITE); modalFrame(0, 160, 160);
  const t = TL(F.objects[0].text); text(t, Math.ceil((160 - width(t, true)) / 2), 2, WHITE, true);
  const on = !!(C[1702] && C[1702].checked);
  for (const o of F.objects) {
    if (!o.frame || o.type === 'title' || o.id === 1714 || (!on && AP_ON_ONLY.includes(o.id))) continue;
    const x = o.frame[0] + 2, y = o.frame[1] + 2;
    if (o.type === 'label') TL(o.text).split('\r').forEach((ln, i) => text(ln.trim(), x, y + 11 * i, BLACK, o.font === 1));
    else if (o.kind === 'check box') { checkBox(x, y, !!(C[o.id] && C[o.id].checked)); if (o.text) text(TL(o.text), x + 17, y, BLACK, o.font === 1); }
    else if (o.kind === 'push button') { if (C[o.id] && C[o.id].checked) fill(x - 1, y - 1, 14, 14, BLACK); else frame(x, y, 12, 12, BLACK, false); }
    else if (o.kind === 'slider' && C[o.id]) slider(apSlider(o, C[o.id]), +C[o.id].value);
    else if (o.kind === 'button') button(TL(o.text), x, y, o.frame[2], o.font === 1);
  }
}
function autoPlayDown(x, y) {
  const F = window.PALMFORMS.forms[1700], C = apControls(); if (!C) return closeAutoPlay();
  const on = !!(C[1702] && C[1702].checked), inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  const poke = (e, ev) => e.dispatchEvent(new Event(ev, { bubbles: true }));
  for (const o of F.objects) {
    if (o.type !== 'control' || (!on && AP_ON_ONLY.includes(o.id)) || !C[o.id]) continue;
    const r = [o.frame[0] + 2, o.frame[1] + 2, o.frame[2], o.frame[3]];
    if (o.id === 1705) r[2] = 130; if (o.kind === 'push button') r[2] = 140; // (the words beside a box or button take the tap too)
    if (!inR(r)) continue;
    const e = C[o.id];
    if (o.kind === 'check box') { e.checked = !e.checked; poke(e, 'change'); paint(); return; }
    if (o.kind === 'push button') { e.checked = true; poke(e, 'change'); paint(); return; }
    if (o.kind === 'slider') { if (e.disabled) return; AP.drag = o.id; autoPlayMove(x); return; }
    if (o.kind === 'button') { e.click(); closeAutoPlay(); return; }
  }
}
function autoPlayMove(x) {
  const C = apControls(), o = AP.drag && window.PALMFORMS.forms[1700].objects.find(q => q.id === AP.drag); if (!C || !o) return;
  const e = C[o.id]; e.value = String(sliderValue(apSlider(o, e), x)); e.dispatchEvent(new Event('input', { bubbles: true })); paint();
}
function openPalmAutoPlay() {
  const a = API(); a.openAutoPlay(); const root = document.querySelector('form.autoplay505');
  if (!root) return; // (another version's Auto Play: the page's own window)
  AP.root = root; AP.drag = null;
  de.classList.add('palmform'); PS.prevForm = PS.form; PS.form = 'autoplay'; formRole(TL('Auto Play')); layoutButtons(); paint();
}
function closeAutoPlay() {
  if (PS.form !== 'autoplay') return;
  if (AP.root && AP.root.isConnected) API().closeModal();
  AP.root = null; AP.drag = null; formRole(null); de.classList.remove('palmform');
  PS.form = PS.prevForm && !['organize', 'build', 'prefs', 'autoplay'].includes(PS.prevForm) ? PS.prevForm : 'G'; const a = API(); if (a && a.G) { a.renderPanel(); a.draw(); } layoutButtons(); paint();
}
setInterval(() => { if (PS.form === 'autoplay' && AP.root && !AP.root.isConnected) closeAutoPlay(); }, 200);


// ---------- the battle screen (tFRM 2100; FUN_00030768, FUN_00030a80, FUN_000310a6) ----------
// A sprite's pixels copied into the framebuffer (so later drawing can cover them): the low-density Tbmp ('palm:l' + id)
const SPR = new Map();
function sprite(n) {
  if (SPR.has(n)) return SPR.get(n);
  const a = API(), im = a && a.IMG && (a.IMG['palm:l' + n] || a.IMG['palm:b' + n]); if (!im || !im.width) return null; // (b: the only one when it has no double-density twin)
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const s = { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }; SPR.set(n, s); return s;
}
// Your colony's hat (FUN_000145ac from FUN_00013580): 2901, + 4 a woman (player +0x26 clear), + a step by the star's rating (FUN_00033ece /
// FUN_00033f00, the page's starRating, 0-20): above 15 none, 6-15 one, 2-5 two, 0-1 three, two when the colony's +6 (the player's +0x20c
// table, 0x18 a colony) is above 0. +6 is the colony's income as the turn's end left it (FUN_00054d94: what it earns less its upkeep,
// added to the player's totals; read 16 Dec 2026), the engine's s.oInc (-7501 for a colony not yet through a turn)
function palmHat(G, p, s) {
  const H = window.HO, R = H.rules(G), Q = (R.exploredList || {}).quality || R.starRating, r = Q ? Q(p, s) : 0; // (the Palm's own rules have no exploredList: the rating itself)
  const k = r > 15 ? 0 : r > 5 ? 1 : r > 1 ? 2 : (s.oInc != null ? s.oInc : H.planetIncome(G, p, s)) > 0 ? 2 : 3;
  return 2901 + k + (p.female ? 4 : 0);
}
function blit(n, x0, y0, clip) {
  const s = typeof n === 'number' ? sprite(n) : n; if (!s) return 0;
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const k = (j * s.w + i) * 4; if (s.d[k + 3] < 128) continue;
    const x = x0 + i, y = y0 + j; if (clip && (x < clip[0] || y < clip[1] || x >= clip[0] + clip[2] || y >= clip[1] + clip[3])) continue;
    px(x, y, [s.d[k], s.d[k + 1], s.d[k + 2]]);
  }
  return s.w;
}
// Measured on video001 (Jake's battle, mapped to the Palm's pixels) and read in the code:
// - the form: a modal frame, the title "%s in %ld" (FUN_00031910: the star, the year); the groups, shots and explosions in a 156 x 144
//   offscreen window shown at the form's (0, 12) (FUN_0003de56, FUN_0003e018), black with white words (FUN_0003069c)
// - the groups (FUN_00020cc8, FUN_000210ee): the viewer's side at x 1, the other at x 90, one under another 35 apart; 4 rows show
//   (FUN_00030768), the arrows 2103 / 2104 scroll a row once it is over, out of the result (FUN_00031cca, FUN_0003057a)
// - a group (FUN_00030a80): a 65 x 26 picture (FUN_000310a6 on black), the right column's mirrored, then Tbmp 3500's hatch over the
//   rightmost damage % of it (the lead ship's damage; all of it when the group is dead); under it (y + 25) the words, centred in 77
//   (the right column's 12 to the left); with the names (mode 0) the owner's "+name" / "-name" centred in 65 and the hat at (20, 1):
//   yours 2901, another's 2918 + hat (+9 a woman) (FUN_00014670)
// - a round (FUN_000319b2, FUN_00031a6c): "Round %ld" (tSTL 6003.14) in a white box framed #330066 (2 pixels, corner 3) centred on
//   the form's (77, 66); 80 ticks for the first, 25 for the others; the words after it
// - a shot (FUN_000314ec), only a group's last one or one that kills: a red (#FF0000) line from x 66 to 90 (or 90 to 66) between the
//   two groups' y + 13, drawn as a moving quarter in 4 steps of 5 ticks (back the other way after two when both are on one side);
//   a kill: Tbmp 5000, 5001, 5002 over the target, 8 ticks each (FUN_0003137a); each group's turn waits 10 ticks, a shot 60, a kill
//   60 more (FUN_0002144e)
// - the end (FUN_00030306, FUN_00031728): the box with the picture (9036 won, 9037 lost) and the words (tSTL 6001.54-59: you or your
//   best buddy, won, lost, lost in the first round), Info (2102) and OK (2109); Info goes result -> words -> names -> result
//   (FUN_0003043c); OK goes back (FUN_000303a8). A tap while it plays skips to the end (FUN_00031c8c).
const BT = { b: null, mode: 0, alive: null, hurt: null, seq: 0, pop: 0, over: false, gen: 0, scroll: 0, skip: false, box: null, shot: null, boom: null, root: null };
const BT_NAVY = [0x33, 0x00, 0x66], RED = [255, 0, 0];
const btGroups = () => { const a = API(), G = a.G, b = BT.b; return window.HO.rules(G).battlePanel(G, b, { alive: BT.alive, hurt: BT.hurt, pop: BT.pop, over: BT.over, won: false }, a.ME).cols; };
function btWhere() { const m = new Map(); btGroups().forEach((col, ci) => col.forEach((g, k) => { const at = { x: ci ? 90 : 1, y: 35 * k, ci }; if (g.planet) m.set(-1, at); for (const i of g.units || []) m.set(i, at); })); return m; }
// the ship's picture at the Palm's own density, [picture, x, y] in the group's box: the special pictures (FUN_00030e04), else hull, engine and nose (FUN_000310a6)
function btShipParts(d, fix) {
  const W = d.W || 0, S = d.S || 0, R = d.R || 0, V = d.V || 0, M = d.M || 0, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), tr = Math.trunc;
  let one = null;
  if (d.type === 'bio') one = W < 7 ? 6000 : W >= 13 && W <= 15 ? 6001 : 6002;
  else if (d.type === 'scout' && W === 1) one = 6014;
  else if (d.type === 'dread') one = W > 30 ? 6006 : W === 8 && R >= 11 && R <= 13 && M > 1 ? 6005 : 6004;
  else if (d.type === 'fighter' && W < 9 && V > 5) one = 6007;
  else if (d.type === 'fighter' && W === 12 && S < 11) one = 6008;
  else if (d.type === 'satellite') one = W === 5 && S >= 4 && S <= 6 ? 6010 : W === 15 && S >= 14 && S <= 16 ? 6011 : W < 9 && S >= 10 && S <= 14 ? 6012 : S < 5 && W >= 16 && W <= 20 ? 6013 : 6400 + cl(tr((W - 1) / 6), 0, 4);
  if (one != null) return [[one, d.type === 'satellite' ? 22 : one === 6000 ? 3 : one === 6014 ? 8 : 0, d.type === 'satellite' ? 2 : d.type === 'bio' ? 3 : d.type === 'fighter' ? 4 : 0]];
  const top = fix ? 4 : 5;
  const big = d.type === 'colony' || d.type === 'tanker', x = big ? 0 : 3;
  return [[d.type === 'colony' ? 6003 : d.type === 'tanker' ? 6015 : 6300 + cl(tr((S - 1) / 6), 0, 4), big ? 20 : 23, big ? 0 : 3], [6200 + cl(tr((R + V - 8) / 5), 0, top), x, 3], [6100 + cl(tr((W - 1) / 5), 0, top), big ? 45 : 43, 3]];
}
function btDamage(g) {
  if (!g.n) return 1; let f = 0, q = -1;
  for (const i of g.units || []) { const h = BT.hurt[i]; if (h && h.n > q && BT.alive[i] !== false) { q = h.n; f = h.f; } }
  return Math.max(0, Math.min(1, f));
}
// a group's 65 x 26 picture, as FUN_00030a80 builds it
function btPic(g, ci) {
  const a = API(), G = a.G, W = 65, H = 26, d = new Uint8ClampedArray(W * H * 4);
  for (let k = 3; k < d.length; k += 4) d[k] = 255;
  const put = (n, x0, y0) => { const sp = sprite(n); if (!sp) return; for (let j = 0; j < sp.h; j++) for (let i = 0; i < sp.w; i++) { const k = (j * sp.w + i) * 4, x = x0 + i, y = y0 + j; if (sp.d[k + 3] < 128 || x >= W || y >= H) continue; const o = (y * W + x) * 4; d[o] = sp.d[k]; d[o + 1] = sp.d[k + 1]; d[o + 2] = sp.d[k + 2]; } };
  if (g.planet) put(6009, 17, 0);
  else { const ds = window.HO.getDesign(G, g.o, g.did) || { type: 'fighter', W: 1, S: 1, R: 1, V: 1 }; for (const [n, x, y] of btShipParts(ds, !!window.HO.fixed(G, 'palmPictures'))) put(n, x, y); }
  // (a planet (FUN_00030768): 0% passed with the people as the count, so FUN_00030a80 hatches all of it once they are 0, else none)
  const pct = g.planet ? (BT.pop <= 0.0005 ? 100 : 0) : Math.trunc(btDamage(g) * 100), hs = sprite(3500);
  if (pct > 0 && hs) { const x0 = W - Math.trunc(W * pct / 100); for (let j = 0; j < H; j++) for (let i = x0; i < W; i++) { const k = (j * hs.w + i) * 4; if (hs.d[k + 3] < 128) continue; const o = (j * W + i) * 4; d[o] = hs.d[k]; d[o + 1] = hs.d[k + 1]; d[o + 2] = hs.d[k + 2]; } }
  if (ci) for (let j = 0; j < H; j++) for (let i = 0; i < W >> 1; i++) for (let c = 0; c < 4; c++) { const p1 = (j * W + i) * 4 + c, p2 = (j * W + W - 1 - i) * 4 + c, t = d[p1]; d[p1] = d[p2]; d[p2] = t; }
  return { w: W, h: H, d };
}
// (FUN_0003e41e: as many letters as fit, no ellipsis, centred only when all of them do)
const btWords = (t, x, y, w) => { let s = t; while (s && width(s) > w) s = s.slice(0, -1); text(s, s === t ? x + ((w - width(s)) >> 1) : x, y, WHITE, false, 160, true); };
function paintBattle() {
  const a = API(), G = a.G, b = BT.b, OX = 2, OY = 14, clip = [2, 14, 156, 144];
  fill(0, 0, 160, 160, WHITE); modalFrame(0, 160, 160);
  const t = `${G.stars[b.star].name} ${TL('in')} ${b.year}`; text(t, Math.ceil((160 - width(t, true)) / 2), 2, WHITE, true);
  fill(2, 14, 156, 144, BLACK);
  btGroups().forEach((col, ci) => col.forEach((g, k) => {
    const x = (ci ? 90 : 1) + OX, y = 35 * (k - BT.scroll) + OY; if (y < OY || y - OY >= 140) return;
    if (btHid(g.o)) { if (BT.boom && BT.boom.at && BT.boom.at.ci === ci && BT.boom.at.y === 35 * k) blit(BT.boom.n, x, y, clip); return; }
    if (BT.mode !== 0) btWords(a.tl(g.text), ci ? x - 12 : x, y + 25, 77);
    else if (g.o != null) { const lk = /^[+-]/.exec(g.owner || ''), nm = (lk ? lk[0] : '') + ((G.players[g.o] || {}).name || ''); // (the name, not the page's "You": video001's "+Peter")
      btWords(nm, x, y + 25, 65); }
    blit(btPic(g, ci), x, y, clip);
    if (BT.boom && BT.boom.at && BT.boom.at.ci === ci && BT.boom.at.y === 35 * k) blit(BT.boom.n, x, y, clip);
    if (BT.mode === 0 && g.o != null) { const pl = G.players[g.o] || {}; blit(g.o === a.ME ? 2901 : T.palmBad(pl.face, pl.female, true), x + 20, y + 1, clip); }
  }));
  if (BT.shot) for (const [x1, y1, x2, y2] of BT.shot) btLine(x1 + OX, y1 + OY, x2 + OX, y2 + OY, RED);
  if (BT.box) btBox(BT.box);
  if (BT.over && BT.mode === 2 && BT.result) btBox(BT.result);
  // (FUN_00031cca: the arrows 2103 / 2104, Tbmp 1171 / 1173 at the form's (73, 18) / (73, 33), shown once the battle is over, +0x46,
  // with 4 rows or more, in views 0 and 1; 1170 / 1172, their pressed looks, are not drawn: a tap here scrolls at once)
  if (BT.over && BT.mode !== 2 && Math.max(...btGroups().map(c => c.length)) >= 4) { blit(1171, 75, 20, [0, 0, 160, 160]); blit(1173, 75, 35, [0, 0, 160, 160]); for (const y of [20, 35]) frame(75, y, 11, 11, BLACK, true); } // (a button's black frame, over the words)
  if (BT.over) for (const [w, y] of [['Info', 126], ['OK', 142]]) { fillRound(69, y, 24, 12, 2, WHITE); frame(69, y, 24, 12, BLACK, true); const tw = width(TL(w), true); text(TL(w), 69 + Math.ceil((24 - tw) / 2), y, BLACK, true); }
}
function btLine(x1, y1, x2, y2, c) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) px(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), c); }
// FUN_00031a6c: the words wrapped at 130, centred on the form's (77, 66), a white box with a 2-pixel frame, room above for a picture
function btBoxOf(words, extra, pic) {
  const lines = wrapWords(words, 130), tw = lines.length > 1 ? 130 : width(lines[0] || ''), w = tw + 8, h = lines.length * 11 + 8 + extra;
  return { lines, x: 77 - (tw >> 1) - 4 + 2, y: 66 - ((11 + extra) >> 1) - 4 + 2, w, h, extra, pic };
}
function btBox(B) {
  fillRound(B.x - 2, B.y - 2, B.w + 4, B.h + 4, 2, BT_NAVY); fill(B.x + 1, B.y, B.w - 2, B.h, WHITE); fill(B.x, B.y + 1, B.w, B.h - 2, WHITE);
  if (B.pic) blit(B.pic, B.x + ((B.w - 40) >> 1), B.y + 2);
  B.lines.forEach((ln, i) => text(ln, B.x + 4, B.y + 4 + B.extra + 11 * i, BT_NAVY, false, 160, true));
}
// (a tick is 10 ms: Palm OS 4.1's SysTicksPerSecond is 100, its timer 100 Hz)
const btWait = (ticks, f) => { const g = BT.gen; setTimeout(() => { if (g === BT.gen && PS.form === 'battle') f(); }, BT.skip ? 0 : ticks * 10); };
function btResult() {
  const a = API(), b = BT.b, ME = a.ME, won = btLeft(b, btViewer());
  const me = b.sides.includes(ME), quick = b.rounds.length <= 1;
  const words = won ? (me ? 'Congratulations! You won the battle.' : 'Cool! Your best buddy won this battle.')
    : quick ? (me ? 'You have no information about the battle; your fleet was destroyed too quickly.' : 'Your buddy was destroyed too fast and has no information about this battle.')
    : (me ? 'Unfortunately, you lost the battle.' : 'Darn. Your best buddy lost this battle.');
  return btBoxOf(a.tl(words), 40, won ? 9036 : 9037);
}
const btF = (ev) => (ev.f != null ? ev.f : ev.hf); // (the damage after the shot: hf is 5.0.5's rules' and the Palm's own)
function btFinish() {
  const b = BT.b; BT.gen++; BT.box = null; BT.shot = null; BT.boom = null;
  for (const r of b.rounds) for (const ev of r) { if (btF(ev) != null && !ev.p) BT.hurt[ev.ti] = { n: ++BT.seq, f: btF(ev) }; if (ev.k && !ev.p) BT.alive[ev.ti] = false; }
  if (b.popR && b.popR.length) BT.pop = b.popR[b.popR.length - 1];
  BT.over = true; BT.at = performance.now(); if (API().battleOver) API().battleOver(); BT.mode = 2; BT.result = btResult(); paint();
}
function btRound(r) {
  const b = BT.b; if (r >= b.rounds.length) return btFinish();
  if (BT.skip) return btFinish();
  BT.box = btBoxOf(API().tl('Round %s', r + 1).replace('%s', r + 1), 0); paint();
  btWait(r ? 25 : 80, () => { BT.box = null; BT.mode = 1; paint(); btEvent(r, 0); });
}
function btEvent(r, e) {
  const b = BT.b, round = b.rounds[r];
  if (e >= round.length) { if (b.popR) BT.pop = b.popR[r]; return btRound(r + 1); }
  if (BT.skip) return btFinish();
  const ev = round[e], W = btWhere(), from = W.get(ev.si != null && ev.si >= 0 ? ev.si : -1), to = ev.p ? W.get(-1) : W.get(ev.ti);
  // (FUN_0002144e: a shot is shown after the group's last one or when the target group is gone, the event that carries `sn`; other rulesets' events have none)
  const snRec = b.rounds.some(r => r.some(v => v.sn != null));
  const next = round[e + 1], last = snRec ? ev.sn != null : !next || W.get(next.si) !== from || ev.k, boomed = snRec ? ev.sn === 5 : ev.k && !ev.p;
  const apply = () => { if (ev.p) { if (ev.php != null) BT.pop = ev.php / 1000; } else { if (btF(ev) != null) BT.hurt[ev.ti] = { n: ++BT.seq, f: btF(ev) }; if (ev.k) BT.alive[ev.ti] = false; } };
  if (!last || !from || !to) { apply(); return btEvent(r, e + 1); }
  btWait(10, () => {
    // FUN_000314ec: each end from the group's y less the scroll: above the window (80, 0), below it (80, 140), else (66 or 90, y + 13);
    // both ends above, or both below: no line; both groups on one side: the x step turns back after the second segment
    const end = (g, x) => { const rel = g.y - 35 * BT.scroll; return rel < 0 ? [80, 0, -1] : rel >= 140 ? [80, 140, 1] : [x, rel + 13, 0]; };
    const same = from.ci === to.ci, A = end(from, from.ci === 0 ? 66 : 90), B = end(to, same ? (from.ci === 0 ? 66 : 90) : to.ci === 0 ? 66 : 90);
    if (same) B[0] = from.ci === 0 ? 90 : 66;
    if (A[2] && A[2] === B[2]) { apply(); return btWait(50, () => btEvent(r, e + 1)); }
    const [x1, y1] = A, [x2, y2] = B;
    const pts = [0, 1, 2, 3, 4].map(j => { const q = same && j > 2 ? 4 - j : j; return [Math.round(x1 + (x2 - x1) * q / 4), Math.round(y1 + (y2 - y1) * j / 4)]; });
    let j = BT.unseen ? 4 : 0;
    const step = () => {
      if (j >= 4) { BT.shot = null; if (boomed) { paint(); return boom(0); } apply(); paint(); return btWait(50, () => btEvent(r, e + 1)); }
      BT.shot = [[...pts[j], ...pts[j + 1]]]; paint(); j++; btWait(5, step);
    };
    const boom = (k) => { if (k > 2) { BT.boom = null; apply(); paint(); return btWait(36, () => btEvent(r, e + 1)); } BT.boom = { n: 5000 + k, at: to }; paint(); btWait(8, () => boom(k + 1)); };
    step();
  });
}
// (wiped out in the first round, the form's +0x44: neither the others' groups, FUN_00030768, nor a shot, FUN_000314ec, are drawn; the explosions are, FUN_0003137a.
// The record's bit is the viewer's own: an ally left alone is not a win, FUN_00031728)
const btViewer = () => { const a = API(), b = BT.b; return b.sides.includes(a.ME) ? a.ME : b.sides.find(o => window.HO.isAllied(a.G, o, a.ME)) ?? b.sides[0]; };
function btLeft(b, o) { const al = b.start.map(() => true); for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) al[ev.ti] = false; return b.start.some((u, i) => al[i] && u.o === o) || (b.planetOwner === o && (b.popR && b.popR.length ? b.popR[b.popR.length - 1] : b.pop0) > 0.0005); }
const btHid = (o) => { const v = btViewer(); return BT.unseen && o !== v && !window.HO.isAllied(API().G, o, v); };
function openPalmBattle(b) {
  const a = API(); BT.b = b; BT.gen++; BT.mode = 0; BT.over = false; BT.skip = false; BT.scroll = 0; BT.box = null; BT.shot = null; BT.boom = null; BT.result = null;
  BT.alive = b.start.map(() => true); BT.hurt = []; BT.seq = 0; BT.pop = b.pop0; BT.unseen = b.rounds.length === 1 && !btLeft(b, btViewer());
  // the page's own window, unseen: the turn's reports wait for it to close
  BT.root = a.el('div', null); a.modal(`${a.G.stars[b.star].name} ${TL('in')} ${b.year}`, BT.root, { label: 'Summary of battle', onClose: () => { if (a.bview) a.bview(b).stop = true; if (PS.form === 'battle') closeBattle(true); } });
  de.classList.add('palmform'); PS.prevForm = PS.form; PS.form = 'battle'; formRole(TL('Battle')); layoutButtons(); paint();
  btRound(0);
  return true;
}
function closeBattle(fromModal) {
  BT.gen++; formRole(null); de.classList.remove('palmform');
  PS.form = PS.prevForm && !['organize', 'build', 'prefs', 'autoplay', 'battle'].includes(PS.prevForm) ? PS.prevForm : 'H';
  if (!fromModal) API().closeModal(); layoutButtons(); paint();
}
function battleDown(x, y) {
  if (!BT.over) { BT.skip = true; BT.gen++; btFinish(); return; }
  const inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (inR([69, 126, 24, 12])) { BT.mode = BT.mode === 2 ? 1 : BT.mode === 1 ? 0 : 2; paint(); return; }
  if (inR([69, 142, 24, 12])) { closeBattle(false); return; }
  const rows = Math.max(...btGroups().map(c => c.length));
  if (BT.mode !== 2 && rows >= 4 && inR([75, 20, 11, 11])) { BT.scroll = Math.max(0, BT.scroll - 1); paint(); }
  if (BT.mode !== 2 && rows >= 4 && inR([75, 35, 11, 11])) { BT.scroll = Math.min(Math.max(0, rows - 3), BT.scroll + 1); paint(); return; }
  if (btEasy() && !(BT.mode !== 2 && rows >= 4 && inR([73, 18, 15, 30]))) closeEasy();
}
// (modern conveniences: Space, Return or a tap anywhere closes the result too; not in the half second after the end comes)
const btEasy = () => { const G = API().G; return !!(G && G.opts && G.opts.modern); };
function closeEasy() { if (performance.now() - (BT.at || 0) > 500) closeBattle(false); }
// (Escape while it plays skips to the result, as a tap does; the page's own Escape closed the window with it)
document.addEventListener('keydown', (e) => {
  if (ON() && PS.form === 'battle' && !PS.alert && !BT.over && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) battleDown(0, 0); return; }
  if (!ON() || PS.form !== 'battle' || PS.alert || !btEasy() || (e.key !== ' ' && e.key !== 'Enter') || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (!BT.over) battleDown(0, 0); else closeEasy();
}, true);
// (the form's keys, 0x3db30: page up / page down, chr 0x0b / 0x0c, scroll a row as the arrows do, FUN_0003057a, in any view)
document.addEventListener('keydown', (e) => {
  if (!ON() || PS.form !== 'battle' || !BT.over || PS.alert || (e.key !== 'PageUp' && e.key !== 'PageDown')) return;
  e.preventDefault(); const rows = Math.max(...btGroups().map(c => c.length));
  BT.scroll = e.key === 'PageUp' ? Math.max(0, BT.scroll - 1) : Math.max(0, Math.min(rows - 3, BT.scroll + 1)); paint();
});


// ---------- Palm forms drawn from their tFRM, working the page's own window (PD) ----------
// The menus' other forms (7f in docs/status-palm.md): each is tFRM n drawn as Palm OS draws its objects (labels, fields, buttons, popup
// triggers, sliders, push buttons, check boxes, lists, bitmaps), over the page's own window for that command, opened unseen. A form's
// binding (PDF below) names which of the page window's controls each object works (a select for a popup trigger, a range for a
// slider, a button for a button) and draws what the program draws in code. A form at the screen's foot (its frame lower than 2 and
// shorter than the screen) is drawn over the form under it, as Find A Star.
const PD = { on: false, def: null, root: null, pop: null, drag: null, overlay: false, st: {} };
const pdF = () => window.PALMFORMS.forms[PD.def.form];
const pdQ = (sel) => (PD.root ? PD.root.querySelector(sel) : null);
const pdQA = (sel) => (PD.root ? [...PD.root.querySelectorAll(sel)] : []);
function pdHidden(o) { const D = PD.def; if (D.hide && D.hide(o.id, o)) return true; if (D.show && D.show(o.id, o)) return false; return !!o.hidden; }
function pdItemsOf(e) { return e && e.options ? [...e.options].filter(o => !o.disabled && o.textContent !== '-').map(o => ({ t: o.textContent, v: o.value })) : []; }
// the small blue i (docs/missing-screenshots.md, "Screens marked i"): a Palm form built from its code with no capture yet gets the
// page's mark (markInferred) at its title bar's right, over the screen (a binding's inferred id)
function palmInferred(id, top) {
  let h = document.querySelector('.palminf');
  if (!id || !ON()) { if (h) h.remove(); return; }
  if (h && h.dataset.id === id && h.dataset.top === String(top)) return;
  if (h) h.remove();
  h = document.createElement('div'); h.className = 'palminf'; h.dataset.id = id; h.dataset.top = String(top);
  h.style.cssText = `position:absolute;left:0;top:calc(${top}px * var(--pp));width:calc(160px * var(--pp));height:calc(14px * var(--pp));z-index:13;pointer-events:none`;
  document.getElementById('main').append(h);
  const m = API().markInferred(h, id); if (m) Object.assign(m.style, { pointerEvents: 'auto', top: '50%', transform: 'translateY(-50%)', right: 'calc(4px * var(--pp))', width: 'calc(10px * var(--pp))', height: 'calc(10px * var(--pp))', fontSize: 'calc(7.5px * var(--pp))', lineHeight: 'calc(10px * var(--pp))' }); // (sized in the screen's pixels)
}
function pdPaint() {
  const D = PD.def, F = pdF(), ox = F.frame[0], oy = F.frame[1], top = oy - 2;
  palmInferred(D.inferred, top);
  if (!PD.overlay) fill(0, 0, 160, 160, WHITE);
  const titled = D.title || F.objects.some(o => o.type === 'title');
  if (titled) { modalFrame(top, 160, 160); const t = D.title ? D.title() : TL((F.objects.find(o => o.type === 'title') || {}).text || ''); text(t, Math.ceil((160 - width(t, true)) / 2), top + 2, WHITE, true); }
  else bareFrame(ox, oy, F.frame[2], F.frame[3]);
  for (const o of F.objects) {
    if (!o.frame || o.type === 'title' || pdHidden(o)) continue;
    const x = o.frame[0] + ox, y = o.frame[1] + oy, own = D.draw && D.draw(o, x, y); if (own) continue;
    const e = D.ctl && D.ctl(o.id);
    if (o.type === 'label') { const tx = D.text ? D.text(o.id) : null; const lh = fontOf(o.font).height; String(tx != null ? tx : TL(o.text)).split('\r').forEach((ln, i) => text(TL(ln), x, y + lh * i, BLACK, o.font, 160 - x, true)); }
    else if (o.type === 'field' && D.input && D.input.id === o.id) { const v = PD.inp ? PD.inp.value : ''; text(v, x, y, BLACK, false, o.frame[2], true);
      fieldLine(x, y, o.frame[2]); if (PD.inp && document.activeElement === PD.inp) insertion(x, y, width(v), o.frame[2]); }
    else if (o.type === 'field') { const tx = D.text ? D.text(o.id) : null; if (tx != null) { const lines = String(tx).split('\n').flatMap(l => wrapWords(l, o.frame[2])); lines.slice(0, Math.max(1, Math.floor(o.frame[3] / 11))).forEach((ln, i) => { const ft = D.fieldFont ? D.fieldFont(o.id) : 0; text(ln, D.fieldRight === o.id ? x + Math.max(0, o.frame[2] - width(ln, ft)) : x, y + 11 * i, BLACK, ft, o.frame[2], true); }); } }
    else if (o.kind === 'button') { if (o.bitmaps) { blit(o.bitmaps[0], x, y); } else button(TL(D.label ? D.label(o.id) || o.text : o.text), x, y, o.frame[2], o.font === 1); }
    else if (o.kind === 'popup trigger') { const lab = D.trig ? D.trig(o.id) : null; const sel = e && e.options && e.options[e.selectedIndex]; popupTrigger({ frame: [x, y], tx: 15 }, lab != null ? lab : sel ? TL(sel.textContent) : TL(o.text)); }
    else if (o.kind === 'slider' || o.kind === 'feedback slider') { if (e) slider({ frame: [x, y, o.frame[2]], min: +e.min, max: Math.max(+e.min + 1, +e.max) }, +e.value); else slider({ frame: [x, y, o.frame[2]], min: 0, max: 1 }, 0); }
    else if (o.kind === 'check box') { checkBox(x, y, !!(e && e.checked)); if (o.text) text(TL(o.text), x + 17, y, BLACK, o.font === 1); }
    else if (o.kind === 'push button') { const on = D.push ? D.push(o.id) : !!(e && e.checked); if (o.bitmaps) { blit(o.bitmaps[on ? 1 : 0], x, y); frame(x, y, o.frame[2], o.frame[3], BLACK, false); } /* (framed as a text one: captures 026, 168) */ else { frame(x, y, o.frame[2], o.frame[3], BLACK, false); if (on) fill(x, y, o.frame[2], o.frame[3], BLACK); const tw = width(TL(o.text)); text(TL(o.text), x + Math.ceil((o.frame[2] - tw) / 2), y, on ? WHITE : BLACK); } }
    else if (o.type === 'list' && o.frame[3] > 0 && !F.objects.some(q => q.type === 'popup' && q.list === o.id)) { /* (a popup trigger's list shows only when tapped) */ const L = D.list ? D.list(o.id) : null; frame(x, y, o.frame[2], o.frame[3], BLACK, false); if (L) L.items.slice(L.top || 0, (L.top || 0) + Math.floor(o.frame[3] / 11)).forEach((it, i) => { const on = (L.top || 0) + i === L.sel; if (on) fill(x, y + 11 * i, o.frame[2], 11, BLACK); text(it, x + 1, y + 11 * i, on ? WHITE : BLACK, false, o.frame[2] - 2, true); }); }
    else if (o.type === 'bitmap') { if (D.bitmap && D.bitmap(o)) blit(o.bitmap, x, y); }
  }
  if (D.paint) D.paint(ox, oy);
  if (PD.pop) popupList({ frame: PD.pop.fr }, PD.pop.items.map(i => i.t), PD.pop.chosen);
}
function pdPick(e, v) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new Event('input', { bubbles: true })); }
function pdDown(x, y) {
  const D = PD.def, F = pdF(), ox = F.frame[0], oy = F.frame[1], inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (PD.pop) { const P = PD.pop; PD.pop = null; if (inR([P.fr[0], P.fr[1], P.fr[2], P.items.length * 11])) P.pick(P.items[Math.floor((y - P.fr[1]) / 11)]); pdAfter(); return; }
  if (D.down && D.down(x, y, ox, oy)) return pdAfter();
  for (const o of F.objects) {
    if (!o.frame || pdHidden(o) || (o.type !== 'control' && o.type !== 'list')) continue;
    const r = [o.frame[0] + ox, o.frame[1] + oy, o.frame[2], o.frame[3]]; if (o.kind === 'popup trigger') r[2] = Math.max(r[2], 70);
    if (!inR(r)) continue;
    const e = D.ctl && D.ctl(o.id);
    if (o.kind === 'popup trigger') {
      const lo = F.objects.find(q => q.type === 'popup' && q.control === o.id), L = lo && F.objects.find(q => q.type === 'list' && q.id === lo.list);
      const items = D.items ? D.items(o.id) : pdItemsOf(e); if (!items.length) return;
      const cur = D.trig ? D.trig(o.id) : e && e.options[e.selectedIndex] ? e.options[e.selectedIndex].textContent : null;
      const fr = [(L ? L.frame[0] : o.frame[0]) + ox, (L ? L.frame[1] : o.frame[1]) + oy, Math.max(L ? L.frame[2] : 50, ...items.map(i => width(TL(i.t)) + 4))];
      fr[1] = Math.min(fr[1], 158 - items.length * 11); fr[0] = Math.min(fr[0], 157 - fr[2]);
      PD.pop = { fr, items: items.map(i => ({ ...i, t: TL(i.t) })), chosen: Math.max(0, items.findIndex(i => i.t === cur)), pick: (it) => (it.pick ? it.pick() : e && pdPick(e, it.v)) };
      return pdAfter();
    }
    if (o.kind === 'slider' || o.kind === 'feedback slider') { if (e && !e.disabled) { PD.drag = { o, e, x0: o.frame[0] + ox }; pdMove(x); } return; }
    if (o.kind === 'button') { if (D.press) D.press(o.id); else if (e) e.click(); return pdAfter(); }
    if (o.kind === 'check box' || o.kind === 'push button') { if (D.toggle) D.toggle(o.id); else if (e) { e.checked = o.kind === 'push button' ? true : !e.checked; e.dispatchEvent(new Event('change', { bubbles: true })); } return pdAfter(); }
    if (o.type === 'list' && D.listTap) { D.listTap(o.id, Math.floor((y - r[1]) / 11)); return pdAfter(); }
  }
}
function pdMove(x) {
  const d = PD.drag; if (!d) return; const o = d.o, e = d.e, min = +e.min, max = +e.max;
  const v = Math.round(min + Math.max(0, Math.min(1, (x - d.x0 - 4) / (o.frame[2] - 9))) * (max - min));
  e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); paint();
}
function pdAfter() { if (PD.on && PD.root && !PD.root.isConnected) pdClose(); else paint(); }
// open: the binding's open() opens the page's window (or does nothing and returns false: the page's own way, an alert or a toast)
function pdOpen(D) {
  if (PD.on) pdClose();
  const a = API(), before = [...document.querySelectorAll('.scrim .win')].pop();
  const r = D.open(a); if (r === false) return false;
  const win = r === 'own' ? null : [...document.querySelectorAll('.scrim .win')].pop(); // ('own': the form draws from the page's data, no window)
  if (r !== 'own' && (!win || win === before)) return false; // (nothing opened: the page said why, a toast or an alert)
  PD.def = D; PD.root = win; PD.on = true; PD.pop = null; PD.drag = null; PD.st = {};
  const F = pdF(); PD.overlay = F.frame[1] > 2 && F.frame[3] < 140;
  if (D.init) D.init();
  if (D.input) { // (an editable field: a real input laid over it, its words drawn in the Palm's font)
    if (!PD.inp) { const inp = PD.inp = document.createElement('input'); inp.className = 'palmpdinput'; ['input', 'focus', 'blur'].forEach(t => inp.addEventListener(t, () => paint()));
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); if (PD.def.enter) PD.def.enter(); pdAfter(); } else if (e.key === 'Escape') { e.preventDefault(); pdCancel(); } });
      document.getElementById('main').append(inp); }
    const o = F.objects.find(q => q.id === D.input.id), st = PD.inp.style;
    PD.inp.value = ''; PD.inp.maxLength = o.maxChars || 80; PD.inp.setAttribute('aria-label', TL(D.input.label || ''));
    st.left = `calc(${o.frame[0] + F.frame[0]}px * var(--pp))`; st.top = `calc(${o.frame[1] + F.frame[1]}px * var(--pp))`; st.width = `calc(${o.frame[2]}px * var(--pp))`;
    de.classList.add('palmpdtyping'); setTimeout(() => { if (PD.on && PD.inp) { PD.inp.focus(); paint(); } }, 30);
  }
  de.classList.add('palmform'); if (!PD.overlay) { PS.prevForm = PS.form; PS.form = 'pd'; }
  formRole(D.title ? D.title() : TL((F.objects.find(o => o.type === 'title') || {}).text || D.name || '')); layoutButtons(); paint(); // (D.name: a form with no title's name for screen readers)
  return true;
}
function pdClose() {
  if (!PD.on) return; const wasOverlay = PD.overlay; PD.on = false; PD.pop = null; PD.drag = null; palmInferred(null);
  if (PD.root && PD.root.isConnected) API().closeModal();
  PD.root = null; formRole(null); de.classList.remove('palmform', 'palmpdtyping'); if (PD.inp) PD.inp.blur(); const after = PD.def && PD.def.after; if (after) { PD.def.after = null; setTimeout(after, 0); }
  if (!wasOverlay) PS.form = PS.prevForm && !['organize', 'build', 'prefs', 'autoplay', 'battle', 'pd'].includes(PS.prevForm) ? PS.prevForm : 'G';
  const a = API(); if (a && a.G) { a.renderPanel(); a.draw(); } layoutButtons(); paint();
}
function pdCancel() { const D = PD.def; const b = D && D.cancel && D.cancel(); if (b && b.click) b.click(); else if (typeof b === 'function') b(); if (PD.on && PD.root && PD.root.isConnected) API().closeModal(); pdClose(); }
setInterval(() => { if (PD.on && PD.root && !PD.root.isConnected) pdClose(); }, 200);
{ let was = false; setInterval(() => { const on = ON() && autoOn(); if (on !== was) { was = on; if (!on && BUSY.auto) { BUSY.t = null; BUSY.auto = false; } paint(); } }, 250); } // (E's "A" comes and goes with the run)
const pdBtn = (i) => pdQA('.btns button')[i]; // (the page window's buttons, in order: Cancel then OK, as the Palm's)
// the bindings
// Rank History (tFRM 2800; captures 091, 207, 210): from the page's record of wins (profile, rankOf). The rank's date: the day the
// wins' points first reached it; the first rank's, the day this skin first ran (the Palm keeps the day each rank came).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const palmDate = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? `${+m[3]} ${TL(MONTHS[+m[2] - 1])} ${m[1]}` : ''; };
function palmSince() { let d = null; try { d = localStorage.getItem('ho5.palm.since'); if (!d) { d = new Date().toISOString().slice(0, 10); localStorage.setItem('ho5.palm.since', d); } } catch (e) { d = new Date().toISOString().slice(0, 10); } return d; }
function rankRows(a) {
  const pr = a.profile(), R = window.HO.DATA.ranks || [], cur = a.rankOf(pr.points), first = (pr.games[0] || {}).date, since = palmSince();
  const rows = [[since < (first || since) ? since : first || since, R[0][0]]]; let sum = 0, k = 1;
  for (const g of pr.games) { sum += g.points || 0; while (k <= cur && k < R.length && sum >= R[k][1]) rows.push([g.date, R[k++][0]]); }
  while (k <= cur && k < R.length) rows.push([since, R[k++][0]]);
  return rows;
}
// a Palm OS list's scroll arrows (as Build's list: 8 in from its right, in its first and last rows)
function listArrows(x, y, w, rows, up, down, dy = 1, stem = 4) {
  const ax = x + w - 8;
  if (down) { const yy = y + 11 * (rows - 1) + dy; fill(ax + 2, yy, 3, stem, BLACK); for (let k = 0; k < 4; k++) fill(ax + k, yy + stem + k, 7 - 2 * k, 1, BLACK); }
  if (up) { const yy = y + 1; for (let k = 0; k < 4; k++) fill(ax + 3 - k, yy + k, 1 + 2 * k, 1, BLACK); fill(ax + 2, yy + 4, 3, stem, BLACK); }
}
// Scrap Ship Types (tFRM 2400; capture 096; FUN at 0x73cdc-0x74054): one row a type you have, "{%3ld} [%s] (%ld/%ld) %s" (tSTL
// 1001.69's inline copy: the ships of it in service, the class's first two letters, Weapons / Shields, the name); a type marked to
// scrap is drawn bold, nothing else; a tap marks or unmarks it (type +0x0c: the page's flagScrapDesign); OK.
function scrapRows(a) {
  const G = a.G, p = G.players[a.ME], n = {}; for (const f of G.fleets) if (f.owner === a.ME) for (const k in f.ships) n[k] = (n[k] || 0) + f.ships[k];
  return p.designs.filter(d => !d.scrapped).map(d => ({ d, t: `{${String(n[d.id] || 0).padStart(3, ' ')}} [${TL(KIND_NAME[d.type] || 'Fighter').slice(0, 2)}] (${d.W}/${d.S}) ${d.name}` }));
}
// Radical Research (tFRM 3000; captures 026, 168; 0x75dba-0x75ff0): the first four projects of the hand (player +0x1e0, bit order:
// the page's cards by number) in the slots 3001/3006 (y 16), 3002/3007 (42), 3004/3009 (68), 3003/3008 (94): the graphic push
// button (8010, 8011 picked) and the program's name (tSTL 6260); "Don't Cancel Any Programs" (3005) picked at the start; OK cancels the
// program picked (the page's rs.radicalHand.discard). Opened only with a full hand (FUN_00041aa4), as the page's window.
const RAD_SLOTS = [[3001, 3006], [3002, 3007], [3004, 3009], [3003, 3008]];
const radCards = () => { const a = API(), RH = window.HO.rules(a.G).radicalHand; return RH.cards(a.G, a.G.players[a.ME]).slice().sort((x, y) => x.id - y.id).slice(0, 4); };
// Congratulation! (tFRM 2900, its frame from y 22; 0x75a9c-0x75c40): the new rank's name (2906), "You have earned the ability to %s."
// (tSTL 6003.19 with the rank's words, 2907, only when it has some), the star's name (2901, 11 characters, focused). Cool! with a name:
// one already kept gives the alert (tSTL 6004.9) and the form stays; else it is kept for future galaxies (the page's keepStar). Nevermind
// closes. It opens once a won Game Over closes (T.window 'rank'). The page's Name a Star
// window after it (its then) is this form's own field, so it isn't opened.
function congratsCool() {
  const H = PD.def.helpers, n = (PD.inp ? PD.inp.value : '').trim();
  if (n && H.taken(n)) return palmAlert(2300, [window.HO.say(API().G, window.HO.DATA.alerts[9])]) || palmAlertMsg(TL(H.NS.taken).replace('%s', n)); // (FUN_00075c40: Talt 2300, tSTL 6004.9)
  if (n) H.keep(n); pdClose();
}
// Enemies and Allies (tFRM 3100; captures 087-090; 0x7606e-0x778ba): a block of 37 a player, 3 to a page (the scroll bar 3101), the
// living by income, then the dead, the last out first. Each (window y = 25 + 37 k, so 27 + 37 k here): the 25 x 25 picture at x 10 (you
// 2901, 2905 a woman; another 2918 + hat, + 9 a woman; Tbmp 3300 over a dead one); the name bold at 40 (11 characters at most, cut to
// 52, or 32 beside a smile or frown, with an ellipsis); the popup at 92 (its items by the pact below, its label the picked one); the
// second line at 12 (39 for a computer), 20 down (10 for best buddies): "Start: %s" (the start level: the code's own names), then
// "IQ: %ld" for a computer or, for you and best buddies, their home's gravity and temperature against yours, 8 after it (on the next
// line at 39 when past 80). Tbmp 3301 (a smile: they offer and you haven't) or 3302 (a frown: you offer and they haven't) at (72, y - 2).
// A pick sets or clears your ally / best-buddy wish (the page's setPact), no alert.
const EA_START = ['Outpost', 'Barren', 'Backwards', 'Normal', 'Advanced', 'Thriving', 'Abundant'];
const EA_KEY = ['outpost', 'barren', 'backward', 'normal', 'advanced', 'thriving', 'abundant'];
function eaRows(a) {
  return (window.HO.rules(a.G).playerOrder || window.HO.RULESETS.palm.playerOrder)(a.G); // (FUN_00076f96)
}
function eaState(a, p) {
  const G = a.G, H = window.HO, me = G.players[a.ME], wA = (x, y) => (x.allies || []).includes(y.id), wB = (x, y) => (x.buddies || []).includes(y.id);
  const t = (s) => TL(s);
  if (p.id === a.ME) return { items: [[t('Myself')]], sel: 0, kind: 'me' };
  if (H.isBuddy(G, a.ME, p.id)) return { items: [[t('Buddies'), 'buddy', true], [t('Only Ally'), 'buddy', false]], sel: wB(me, p) ? 0 : 1, kind: 'buddies' };
  if (H.isAllied(G, a.ME, p.id)) { const they = wB(p, me); return { items: [[t(they ? 'Buddy!' : 'Buddy?'), 'buddy', true], [t('Allies'), wB(me, p) ? 'buddy' : 'ally', wB(me, p) ? false : true], [t('Go to War'), 'ally', false]], sel: wB(me, p) ? 0 : wA(me, p) ? 1 : 2, kind: 'allies' }; }
  const they = wA(p, me); return { items: [[t(they ? 'Ally!' : 'Ally?'), 'ally', true], [t('Enemy'), 'ally', false]], sel: wA(me, p) ? 0 : 1, kind: 'none' };
}
const eaCut = (s, w) => { s = String(s).slice(0, 11); if (width(s, true) <= w) return s; while (s.length > 1 && width(s + '\u2026', true) > w) s = s.slice(0, -1); return s + '\u2026'; };
function eaPaint() {
  const a = API(), G = a.G, H = window.HO, me = G.players[a.ME], R = eaRows(a), top = PD.st.top = Math.max(0, Math.min(PD.st.top || 0, R.length - 3));
  INFO_ICON.forEach((row, j) => { for (let i = 0; i < 12; i++) if (row[i] === '1') px(145 + i, 2 + j, WHITE); }); // (a modal form's: 1 left of Organize's, 087)
  R.slice(top, top + 3).forEach((p, k) => {
    const y = 27 + 37 * k, mine = p.id === a.ME, dead = !(p.alive && !p.surrendered), st = eaState(a, p), wA = (x, q) => (x.allies || []).includes(q.id), wB = (x, q) => (x.buddies || []).includes(q.id);
    blit(mine ? (p.female ? 2905 : 2901) : T.palmBad(p.face, p.female, true), 10, y);
    if (dead) blit(3300, mine ? 10 : 13, mine ? y - 3 : y);
    const smile = !mine && ((wA(p, me) && !wA(me, p)) || (wB(p, me) && !wB(me, p))), frown = !mine && !smile && ((wA(me, p) && !wA(p, me)) || (wB(me, p) && !wB(p, me)));
    if (smile || frown) blit(smile ? 3301 : 3302, 72, (mine && dead ? y - 5 : y - 2));
    text(eaCut(p.name, smile || frown ? 32 : 52), 40, y, BLACK, true);
    popupTrigger({ frame: [92, y], tx: 15 }, st.items[st.sel][0]);
    const comp = !p.human, x0 = comp ? 39 : 12, y2 = y + (st.kind === 'buddies' ? 10 : 20);
    const sk = EA_KEY.indexOf(p.start), sw = sk >= 0 ? `${TL('Start:')} ${TL(EA_START[sk])}` : '';
    if (sw) text(sw, x0, y2, BLACK);
    let x = x0 + (sw ? width(sw) + 8 : 0), yy = y2;
    if (comp) text(`${TL('IQ:')} ${(G.opts && G.opts.iqNum) || 100}`, x, yy, BLACK);
    else if (mine || st.kind === 'buddies') {
      const gr = Math.round(p.homeG * 100 / me.homeG), w = `${Math.floor(gr / 100)}.${String(gr % 100).padStart(2, '0')}G, ${a.degF(72 + (p.homeT - me.homeT))}`;
      if (x > 80) { x = 39; yy += 11; } text(w, x, yy, BLACK);
    }
  });
  scrollBar(149, 19, top, Math.max(0, R.length - 3), 118, 3);
}
// List All (tFRM 3600; captures 094 fleets, 098 stars; 0x72006-0x7340e): 40 a row, 3 to a page (scroll bar 3602), "Sort By:" and the
// mode's popup (3607 fleets: Name, Fuel, People, Orders; 3604 stars: Name, Quality, Temp, Gravity, Date, Metal). The sort's cell bold.
// Fleets (all yours; a tap does nothing): the fleet's name (FUN_0004b30c: the type with the most ships x cost, LIKELY cost, "%ld %s
// (%ld/%ld) %ss" or "one %s (%ld/%ld) %s", " +%ld" the rest, 39 characters at most; "Empty Fleet"); "Fuel: %ld/%ld" (left / most) and
// "People: %ld/%ld" (colonists / 10 a Colony Ship; "n/a" with none) at 58 (69 sorting by Fuel); the orders ("Orbitting %s", "Leaving
// %s for %s [via %s]", "OTW to %s [via %s]": the last stop, via the next). Stars (explored, from 2000): the planet (2201-2207 by its
// gravity over your home's) and the owner's hat; the name, "Qual: %2ld.%1ld" (the rating out of 20, halved: LIKELY), "Grv:", "Tmp:",
// "Met:", "Yr: %ld" or "Yr: Current"; the right column 11 further sorting by Grv or Met. A tap picks the star there (row (y - 18) / 48,
// the program's own sum) and centres it, and the form closes. Name sorts A-Z without case, the others most first.
const LA = { fleetKey: 0, starKey: 1 }; // (the sort, kept while the page is open, as the program's globals)
const LA_FLEET = ['Name', 'Fuel', 'People', 'Orders'], LA_STAR = ['Name', 'Quality', 'Temp', 'Gravity', 'Date', 'Metal'];
const laKindPlural = (d) => TL(KIND_NAME[d.type] || 'Fighter') + 's';
function laFleetName(a, f) {
  const H = window.HO, G = a.G, ps = Object.keys(f.ships).filter(k => f.ships[k] > 0).map(k => ({ d: H.getDesign(G, f.owner, +k), n: f.ships[k] })).filter(q => q.d);
  if (f.name && f.custom) return f.name;
  if (!ps.length) return TL('Empty Fleet');
  // (FUN_0004b30c: the pile with the most count x attack, type +0x1a (FUN_0004ce40: designCost's att); the first on a tie)
  const top = ps.reduce((b, q) => (q.n * H.designCost(G, q.d).att > b.n * H.designCost(G, b.d).att ? q : b)), rest = ps.reduce((t, q) => t + q.n, 0) - top.n;
  const t = top.n === 1 ? `${TL('one')} ${top.d.name} (${top.d.W}/${top.d.S}) ${TL(KIND_NAME[top.d.type] || 'Fighter')}` : `${top.n} ${top.d.name} (${top.d.W}/${top.d.S}) ${laKindPlural(top.d)}`;
  return (t + (rest ? ` +${rest}` : '')).slice(0, 39);
}
function laOrders(a, f) {
  const G = a.G, nm = (i) => G.stars[i].name;
  if (f.to != null) { const legs = [f.to, ...(f.path || [])]; return legs.length > 1 ? `${TL('OTW to')} ${nm(legs[legs.length - 1])} ${TL('via')} ${nm(legs[0])}` : `${TL('OTW to')} ${nm(legs[0])}`; }
  if (f.dest == null) return `${TL('Orbitting')} ${nm(f.star)}`;
  const legs = [f.dest, ...(f.path || [])];
  return legs.length > 1 ? `${TL('Leaving')} ${nm(f.star)} ${TL('for')} ${nm(legs[legs.length - 1])} ${TL('via')} ${nm(legs[0])}` : `${TL('Leaving')} ${nm(f.star)} ${TL('for')} ${nm(legs[0])}`;
}
function laFleets(a) {
  const H = window.HO, G = a.G, cap = (f) => { let n = 0; for (const k in f.ships) { const d = H.getDesign(G, f.owner, +k); if (d && d.type === 'colony') n += f.ships[k] * 10; } return n; };
  const R = G.fleets.filter(f => f.owner === a.ME).map(f => ({ f, name: laFleetName(a, f), fuel: Math.trunc(f.fuel || 0), max: H.fleetMaxRange(G, f), cap: cap(f), ppl: f.colonists || 0, ord: laOrders(a, f) }));
  const k = LA.fleetKey, cmp = [(x, y) => (x.f.custom ? x.name : '').toLowerCase().localeCompare((y.f.custom ? y.name : '').toLowerCase()), (x, y) => y.fuel - x.fuel, (x, y) => y.cap - x.cap, (x, y) => x.ord.toLowerCase().localeCompare(y.ord.toLowerCase())][k];
  return R.sort(cmp);
}
function laStars(a) {
  const H = window.HO, G = a.G, p = G.players[a.ME], yp = H.rules(G).yearsPerTurn || 10;
  const R = G.stars.map(s => { const k = s.owner === a.ME ? { explored: true, owner: a.ME, g: s.g, t: s.t, metal: s.metal, seen: G.turn } : H.know(G, p, s.id); return { s, k }; })
    .filter(o => o.k.explored).map(o => ({ ...o, yr: G.year - (G.turn - o.k.seen) * yp, q: (H.rules(G).starRating || (() => 0))(p, o.k) }));
  const k = LA.starKey, cmp = [(x, y) => x.s.name.toLowerCase().localeCompare(y.s.name.toLowerCase()), (x, y) => y.q - x.q, (x, y) => y.k.t - x.k.t, (x, y) => y.k.g - x.k.g, (x, y) => y.yr - x.yr, (x, y) => y.k.metal - x.k.metal][k];
  return R.sort(cmp);
}
function laPaint() {
  const a = API(), G = a.G, H = window.HO, p = G.players[a.ME], stars = PD.def.mode === 'stars', R = stars ? laStars(a) : laFleets(a), top = PD.st.top = Math.max(0, Math.min(PD.st.top || 0, R.length - 3));
  const cell = (t, x, y, w, on) => text(t, x, y, BLACK, on, w); // (cut with the ellipsis, 0x18: FUN at 0x73104)
  R.slice(top, top + 3).forEach((r, i) => {
    if (!stars) { const y = 14 + 40 * i, k = LA.fleetKey, px2 = k === 1 ? 71 : 60;
      cell(r.name, 6, y + 2, 142, k === 0); cell(`${TL('Fuel:')} ${r.fuel}/${r.max}`, 6, y + 13, k === 1 ? 76 : 65, k === 1);
      cell(r.cap ? `${TL('People:')} ${r.ppl}/${r.cap}` : `${TL('People:')} ${TL('n/a')}`, px2, y + 13, k === 1 ? 110 : 99, k === 2); cell(r.ord, 6, y + 24, 142, k === 3); return; }
    const y = 24 + 40 * i, k = LA.starKey, wide = k === 3 || k === 5, rx = wide ? 91 : 80, gr = Math.round(r.k.g * 100 / p.homeG);
    const pic = gr > 250 ? 2201 : gr > 200 ? 2202 : gr > 125 ? 2203 : gr > 75 ? 2204 : gr > 50 ? 2205 : gr >= 40 ? 2206 : 2207;
    blit(pic, 4, y + 8);
    const o = r.k.owner; if (o === a.ME) blit(palmHat(G, p, r.s), 4, y + 6); else if (o >= 0 && G.players[o]) blit(T.palmBad(G.players[o].face, G.players[o].female, true), 3, y + 6); // (FUN_0001360c: yours through FUN_00013580, another's at the box's (x - 1, y - 2))
    cell(r.s.name, 30, y + 2, 50, k === 0); cell(`${TL('Qual:')} ${String(Math.floor(r.q / 2)).padStart(2, ' ')}.${(r.q % 2) * 5}`, rx, y + 2, 68, k === 1);
    cell(`${TL('Grv:')} ${H.gravText(G, r.k.g, p.homeG)}`, 30, y + 13, wide ? 72 : 61, k === 3); cell(`${TL('Tmp:')} ${a.degF(72 + (r.k.t - p.homeT))}`, rx, y + 13, 68, k === 2);
    cell(`${TL('Met:')} ${a.fmt(Math.max(0, r.k.metal || 0))}`, 30, y + 24, wide ? 72 : 61, k === 5); cell(`${TL('Yr:')} ${r.yr >= G.year ? TL('Current') : r.yr}`, rx, y + 24, 68, k === 4);
  });
  scrollBar(148, 17, top, Math.max(0, R.length - 3), 120, 3);
}
function laDown(x, y) {
  const a = API(), stars = PD.def.mode === 'stars', R = stars ? laStars(a) : laFleets(a);
  if (x >= 146 && x < 157 && y >= 17 && y < 137) { PD.st.top = Math.max(0, Math.min(R.length - 3, (PD.st.top || 0) + (y < 77 ? -1 : 1))); return true; }
  if (stars && x >= 2 && x < 142 && y >= 24 && y < 142) { const r = R[Math.floor((y - 18) / 48) + (PD.st.top || 0)]; if (r) { pdClose(); goStar(a, r.s.id); } return true; }
  return false;
}
const PDF = {
  list: { form: 3600, open: () => 'own', init: () => { PD.st.top = 0; }, paint: () => laPaint(), down: (x, y) => laDown(x, y),
    hide: (id) => (PD.def.mode === 'stars' ? id === 3607 || id === 3606 : id === 3604 || id === 3605),
    trig: (id) => TL(id === 3607 ? LA_FLEET[LA.fleetKey] : LA_STAR[LA.starKey]),
    items: (id) => (id === 3607 ? LA_FLEET : LA_STAR).map((t, i) => ({ t, pick: () => { if (id === 3607) LA.fleetKey = i; else LA.starKey = i; PD.st.top = 0; } })),
    press: (id) => { if (id === 3601) pdClose(); }, cancel: () => () => {}, close: [3601] },
  players: { form: 3100, open: () => 'own', init: () => { PD.st.top = 0; }, hide: (id) => id >= 3150 && id <= 3168, paint: () => eaPaint(),
    down: (x, y) => {
      const a = API(), R = eaRows(a);
      if (x >= 150 && y <= 12) { palmHelp(2005); return true; } // (FUN_000778ba: FrmHelp(2005) for a tap at x 150 or more, y 12 or less)
      if (x >= 147 && x < 158 && y >= 19 && y < 137) { PD.st.top = Math.max(0, Math.min(R.length - 3, (PD.st.top || 0) + (y < 78 ? -1 : 1))); return true; }
      for (let k = 0; k < 3; k++) { const p = R[(PD.st.top || 0) + k], yy = 27 + 37 * k; if (!p || x < 92 || x >= 145 || y < yy || y >= yy + 12) continue;
        const st = eaState(a, p); if (st.kind === 'me') return true;
        PD.pop = { fr: [92, yy, Math.max(50, ...st.items.map(i => width(i[0]) + 4))], items: st.items.map(i => ({ t: i[0], pick: () => { window.HO.setPact(a.G, a.ME, p.id, i[1], i[2]); a.save(); } })), chosen: st.sel, pick: (it) => it.pick() };
        return true; }
      return false; },
    press: (id) => { if (id === 3102) pdClose(); }, cancel: () => () => {}, close: [3102] },
  congrats: { form: 2900, open: () => 'own', fieldFont: (id) => (id === 2906 ? 1 : 0), fieldRight: 2906, /* (the tFLD's own font and alignment, +0x26 and +0xb) */ input: { id: 2901, label: 'Star name' }, enter: () => congratsCool(),
    text: (id) => { const R = window.HO.DATA.ranks[PD.def.rank] || []; return id === 2906 ? TL(R[0] || '') : id === 2907 ? (R[2] ? TL('You have earned the ability to %s.').replace('%s', TL(R[2])) : '') : null; },
    press: (id) => { if (id === 2902) congratsCool(); else if (id === 2908) pdClose(); }, cancel: () => () => {}, close: [2908] },
  radical: { form: 3000, open: () => 'own', init: () => { PD.st.pick = 3005; },
    push: (id) => PD.st.pick === id, toggle: (id) => { PD.st.pick = id; }, // (Palm OS's push button: silent, FUN_00075ff0)
    text: (id) => { const k = RAD_SLOTS.findIndex(sl => sl[1] === id); if (k < 0) return null; const c = radCards()[k]; return c ? window.HO.say(API().G, c.text) : ''; },
    press: (id) => { if (id !== 3010) return; const a = API(), RH = window.HO.rules(a.G).radicalHand, k = RAD_SLOTS.findIndex(sl => sl[0] === PD.st.pick), c = k >= 0 && radCards()[k];
      if (c) { RH.discard(a.G, a.G.players[a.ME], c.id); a.save(); } pdClose(); },
    cancel: () => () => {}, close: [3010], timed: 'timed' },
  types: { form: 2400, open: () => 'own', init: () => { PD.st.top = 0; },
    draw: (o, x, y) => { if (o.id !== 2401) return false; const R = scrapRows(API()), V = 7, top = PD.st.top = Math.max(0, Math.min(PD.st.top, R.length - V));
      frame(x, y, o.frame[2], o.frame[3], BLACK, false);
      R.slice(top, top + V).forEach((r, i) => text(r.t, x + 1, y + 11 * i, BLACK, !!r.d.scrap301, o.frame[2] - (i === V - 1 && top + V < R.length ? 11 : 2), true));
      listArrows(x, y, o.frame[2], V, top > 0, top + V < R.length, 2, 3); return true; }, // (the ▼ 2 down in its row, its stem 3: capture 096)
    down: (x, y, ox, oy) => { const L = pdF().objects.find(q => q.id === 2401), lx = L.frame[0] + ox, ly = L.frame[1] + oy, R = scrapRows(API()), V = 7;
      if (x < lx || x >= lx + L.frame[2] || y < ly || y >= ly + L.frame[3]) return false;
      const row = Math.floor((y - ly) / 11);
      if (x >= lx + L.frame[2] - 9 && row === 0 && PD.st.top > 0) { PD.st.top = Math.max(0, PD.st.top - V + 1); return true; }
      if (x >= lx + L.frame[2] - 9 && row === V - 1 && PD.st.top + V < R.length) { PD.st.top = Math.min(R.length - V, PD.st.top + V - 1); return true; }
      const r = R[PD.st.top + row]; if (r) { const a = API(); window.HO.rules(a.G).flagScrapDesign(a.G, a.G.players[a.ME], r.d, 'command'); a.save(); } return true; },
    press: (id) => { if (id === 2403) pdClose(); }, cancel: () => () => {}, close: [2403] },
  // Game Over (tFRM 3400; captures 180, 209): the page's You Won / You Lost words (rs.youWon, rs.youLost) in field 3404, the picture
  // 9403 (won) or 9404 (lost) at (2, 42), OK (T.youWonLayout)
  gameover: { form: 3400, open: () => 'own', text: (id) => (id === 3404 ? TL(PD.def.Y.text) : null),
    bitmap: (o) => o.bitmap === (PD.def.kind === 'won' ? 9403 : 9404), press: (id) => { if (id === 3403) pdClose(); }, cancel: () => () => {}, close: [3403], timed: 'ends' },
  ranks: { form: 2800, open: () => 'own', init: () => { PD.st.top = 0; },
    text: (id) => { const a = API(), pr = a.profile(), R = window.HO.DATA.ranks || [], cur = a.rankOf(pr.points);
      return id === 2807 ? TL(R[cur][0]) : id === 2805 ? a.fmt(pr.points) : id === 2806 ? (R[cur + 1] ? a.fmt(R[cur + 1][1] - pr.points) : '') : id === 2811 ? '' : null; },
    fieldFont: (id) => (id === 2807 ? 1 : 0),
    draw: (o, x, y) => { if (o.id !== 2801) return false; frame(x, y, o.frame[2], o.frame[3], BLACK, false);
      rankRows(API()).slice(PD.st.top, PD.st.top + Math.floor(o.frame[3] / 11)).forEach(([d, n], i) => { text(palmDate(d), x + 2, y + 11 * i, BLACK); text(TL(n), x + 77, y + 11 * i, BLACK, false, o.frame[2] - 78, true); });
      return true; },
    press: (id) => { if (id === 2802) pdClose(); }, cancel: () => () => {}, close: [2802] },
  // Dip Into Savings (tFRM 2000; capture 099): the slider (0-30%) is the page's 5.0.5 window's (rs.dipMax), Cancel, OK
  dip: { form: 2000, open: (a) => a.classic('dip', a.openDip), ctl: (id) => (id === 2001 ? pdQ('input[name=dip]') : id === 2008 ? pdBtn(0) : id === 2007 ? pdBtn(1) : null), cancel: () => pdBtn(0), close: [2008] },
  // Surrender (tFRM 2700, at the foot): "Who would you like to surrender to?", the popup (the page's list: the players, "No One"), OK, Cancel
  // (FUN_00075042 / FUN_000750be: Cancel only closes; OK from no one to someone asks Talt 2400 with tSTL 6004.1, Cancel keeping it; from
  // someone to No One tells Talt 2300 with 6004.2; to someone else, stored)
  // CONFIRMED (22 Dec 2026; FUN_00074e1a, FUN_000750be, the turn @31792-31861; seen on the emulator): the Palm's own list, not 5.0.5's:
  // the other players still in (+0x36 = 0), then "No one" (0xfe: the player count, a surrender to no one, report 0x452), then, while
  // you are surrendering (+0x8c not -1), "Don't Surrender" (0xff: -1, taken back). Picked at first: "No one" when you are not
  // surrendering (the last), else item +0x8c - 1 (the target's number less one, as the program has it). OK: from -1 to anything else
  // asks Talt 2400 (Cancel keeps it); from something to -1 tells Talt 2300; else stored. (5.0.5's "No One" is "not surrendering".)
  surrender: { form: 2700, open: (a) => a.classic('surrender', a.openSurrender), ctl: (id) => (id === 2702 ? pdQ('select[name=to]') : null),
    init: () => { const a = API(), G = a.G, sel = pdQ('select[name=to]'); if (!sel || !G) return; const n = G.players.length, cur = palmSurr(G, a.ME);
      const opts = G.players.filter(q => q.id !== a.ME && q.alive && !q.surrendered).map(q => [String(q.id), q.name]).concat([[String(n), TL('No one')]]).concat(cur !== -1 ? [['-1', TL('Don\u2019t Surrender')]] : []);
      sel.innerHTML = ''; for (const [v, t] of opts) sel.append(new Option(t, v));
      sel.selectedIndex = Math.max(0, Math.min(opts.length - 1, (cur === -1 ? opts.length : cur) - 1)); },
    press: (id) => { if (id === 2705) return pdClose(); if (id !== 2704) return; const a = API(), G = a.G, H = window.HO, sel = pdQ('select[name=to]'), n = G.players.length;
      const cur = palmSurr(G, a.ME), to = sel ? +sel.value : -1;
      const set = (v) => { H.surrender(G, a.ME, v === -1 ? null : v === n ? -1 : v); a.save(); a.renderPanel(); };
      if (to === cur) return pdClose();
      if (cur === -1) palmAlert(2400, [H.say(G, H.DATA.alerts[1])], (b) => { if (b === 0) set(to); pdClose(); });
      else if (to === -1) { set(to); palmAlert(2300, [H.say(G, H.DATA.alerts[2])], () => pdClose()); }
      else { set(to); pdClose(); } },
    cancel: () => () => {}, close: [2705] },
  // Armageddon (tFRM 3300; FUN_00071acc, FUN_00071bc0, FUN_00071cd6): the words (tSTL 1001.78) in field 3303, the picture 9401 (on) or
  // 9402 (off) at (1, 50), swapped at once by On / Off (push buttons 3304 / 3305, group 7); OK: turning it on asks Talt 2400 with tSTL
  // 6004.3 (Cancel keeps it off), turning it off tells Talt 2300 with 6004.4; then the Galaxy. Cancel changes nothing.
  armageddon: { form: 3300, name: 'Armageddon', open: () => 'own', init: () => { const a = API(); PD.st.on = !!a.G.players[a.ME].armageddon; },
    text: (id) => (id === 3303 ? TL('Here is your armageddon device. If you turn it on, a cataclysm of unprecedented proportions will lay waste to half the galaxy...') : null),
    bitmap: (o) => o.bitmap === (PD.st.on ? 9401 : 9402), push: (id) => (id === 3304 ? PD.st.on : !PD.st.on), toggle: (id) => { PD.st.on = id === 3304; },
    press: (id) => { if (id === 3309) return pdClose(); if (id !== 3302) return; const a = API(), G = a.G, H = window.HO, was = !!G.players[a.ME].armageddon, set = (v) => { H.setArmageddon(G, a.ME, v); a.save(); a.renderPanel(); };
      if (PD.st.on && !was) palmAlert(2400, [H.say(G, H.DATA.alerts[3])], (b) => { if (b === 0) set(true); pdClose(); });
      else if (!PD.st.on && was) { set(false); palmAlert(2300, [H.say(G, H.DATA.alerts[4])], () => pdClose()); }
      else pdClose(); },
    cancel: () => () => {}, close: [3309] },
    // (modern conveniences: a tick box over the © lines, the splash no longer shown at the start, SP; Jake, 31 Dec 2026)
  // About / the splash (tFRM 1100; FUN_0007a482, FUN_0007a7b2, FUN_0007a8ae): Tbmp 1007 at (4, 0); the version (tver 1000, "1.0.4")
  // bold at (5, 100); "© 2003 Delta Tao" and "© 2003 Mobilefreon"; OK once the saved game is loaded (at once here), back to the form
  // it came from. Field 1103, as a registered copy shows it (seen on the emulator 22 Dec 2026, registered with the user name blank: the
  // words on its first line, the name wrapping below): "This copy is registered to %s", the name the licensee (palmLicensee: the
  // signed-in account's display name, else the New Game name, as the DOS and Windows 95 skins'). Not shown: Register and the demo's
  // two lines (demo only); the start-up's " Loading saved game…" line (tSTL 1001.74: the remake loads at once).
  about: { form: 1100, name: 'About Spaceward Ho!', open: () => 'own', hide: (id) => id === 1104,
    bitmap: (o) => o.bitmap === 1007, text: (id) => (id === 1102 ? '' : id === 1103 ? (spLines() ? '' : TL('This copy is registered to %s').replace('%s', palmLicensee())) : null),
    paint: (ox, oy) => { text('1.0.4', ox + 5, oy + 100, BLACK, true); if (spModern()) { const L = spLines(); if (L) { text(L[0], ox + 48, oy + 100, BLACK, false, 107, true); text(L[1], ox + 5, oy + 111, BLACK, false, 149, true); } checkBox(ox + 2, oy + 122, spOff()); text(TL('Don’t show at the start'), ox + 19, oy + 122, BLACK, false, 135, true); } },
    down: (x, y, ox, oy) => { if (!spModern() || x < ox + 2 || y < oy + 122 || y >= oy + 134) return false; try { if (spOff()) localStorage.removeItem('ho5.palm.nosplash'); else localStorage.setItem('ho5.palm.nosplash', '1'); } catch (e) {} return true; },
    press: (id) => { if (id === 1105) pdClose(); }, cancel: () => () => {}, close: [1105] },
  // Send Message (tFRM 2600, at the foot): To Whom, Say What ("Thank You", "Sorry", "%$*^&%!!"), Cancel, OK (rs.cannedChat)
  chat: { form: 2600, open: (a) => a.classic('chat', a.openChat), ctl: (id) => (id === 2602 ? pdQ('select[name=to]') : id === 2604 ? pdQ('select[name=say]') : id === 2608 ? pdBtn(0) : id === 2607 ? pdBtn(1) : null), cancel: () => pdBtn(0), close: [2608] },
  // Give Money/Metal (tFRM 2500; captures 100, 101): Recipient, the two sliders (rs.giveWindow 'palm': 1000 steps), each one's
  // amount beside its name and its ends under it (0 and what you have), Cancel, Give
  give: { form: 2500, open: (a) => a.classic('give', a.openGive), ctl: (id) => { const r = pdQA('input[type=range]'); return id === 2502 ? pdQ('select[name=to]') : id === 2512 ? r[0] : id === 2513 ? r[1] : id === 2511 ? pdBtn(0) : id === 2510 ? pdBtn(1) : null; },
    text: (id) => { const o = pdQA('output'), ends = pdQA('.giveends span'); return id === 2508 ? (ends[0] || {}).textContent : id === 2509 ? (ends[2] || {}).textContent : null; },
    paint: (ox, oy) => { const o = pdQA('output'), ends = pdQA('.giveends span');
      text((o[0] || {}).textContent || '', 52, 45 + oy, BLACK); text((o[1] || {}).textContent || '', 52, 95 + oy, BLACK);
      for (const [k, y] of [[1, 78], [3, 128]]) { const t = (ends[k] || {}).textContent || ''; text(t, 125 + ox - width(t, true), y + oy, BLACK, true); } },
    cancel: () => pdBtn(0), close: [2511] },
};

// ---------- the buttons ----------
// (FUN_000489f2, at every open of $: with one of your colonies selected, the list is scrolled to put it on the last whole row, or as far as
// the list goes; with any other star, or none, the list stays where it was. Seen on the emulator, 16 Dec 2026: six colonies, four rows,
// the 4th selected opens at the top, the 5th one row down, the 6th two.)
function moneyOpenScroll() { const a = API(); if (!a || !a.G || !a.UI) return; const i = window.HO.colonies(a.G, a.ME).findIndex(s => s.id === a.UI.sel); if (i >= 0) PS.mscroll = Math.max(0, i - (colFit() - 1)); }
function setForm(f) { if (f === '$' && PS.form !== '$') { PS.tab = 'planets'; de.classList.remove('palmtech'); moneyOpenScroll(); } /* (FUN_00047e04: Planets pushed at every open) */ PS.form = f; de.classList.toggle('palmmoney', f === '$'); de.classList.toggle('palmhist', f === 'H'); layoutButtons(); paint(); }
function tapButton(id) {
  const a = API(); if (!a || !a.G) return;
  const G = a.G, UI = a.UI, sid = UI.sel;
  // (the alerts' words are the Talts'; their Palm OS look, a titled alert form, is still the page's alert)
  // (FUN_00034854: the push button is let go, FrmSetControlValue 0 and the form redrawn, only once the alert returns: capture 054)
  const alert = (aid, msg, arg) => { PS.held = id; if (palmAlert(aid, arg != null ? [arg] : [], () => { PS.held = null; paint(); })) return true; PS.held = null; return a.alertOver([msg]); };
  if ((id === 1402 || id === 1408) && outAlert(a)) return; // (FUN_00034854: Talt 1200 once you are out)
  if (id === 1402) { // B
    if (sid == null) return alert(1400, TL('You have not selected a planet.'));
    if (G.stars[sid].owner !== a.ME) return alert(1300, TL("You don't own ^1!").replace('^1', G.stars[sid].name), G.stars[sid].name);
    return a.openBuild(sid);
  }
  if (id === 1408) { // F
    if (sid == null) return alert(1400, TL('You have not selected a planet.'));
    if (!canGroup(G, a.ME, sid)) return alert(1500, TL("You don't have any fleets at ^1!").replace('^1', G.stars[sid].name), G.stars[sid].name);
    return a.openOrganize(sid);
  }
  // ($ and H: the money form, tFRM 1600, and the Message History, tFRM 2200, are the next to be built. Until then $ shows the page's own
  // panel (the budget and technology bars, the money) in the screen's left part, G the map again, and H opens the page's own messages)
  if (id === 1403 || id === 1405 || id === 1404) { setForm(id === 1403 ? '$' : id === 1404 ? 'H' : 'G'); a.renderPanel(); paint(); return; }
  if (id === 1611 || id === 1610) { PS.tab = id === 1610 ? 'tech' : 'planets'; de.classList.toggle('palmtech', PS.tab === 'tech'); a.renderPanel(); paint(); return; }
  if (id === 1406 && autoOn()) { document.getElementById('autostop').click(); paint(); return; }
  if (id === 1406) return a.doEndTurn && a.doEndTurn();
  if (id === 1407) { PS.strip = !PS.strip; de.classList.toggle('palmnostrip', !PS.strip); a.resize(); paint(); }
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
  for (const [id, l] of [[1611, 'Planets'], [1610, 'Tech']]) {
    const b = document.createElement('button'); b.className = 'palmbtn palmtab'; b.dataset.id = id; b.setAttribute('aria-label', l);
    b.addEventListener('click', () => { const a = API(); (a && a.guard ? a.guard(tapButton) : tapButton)(id); });
    main.append(b);
  }
  const ah = document.createElement('div'); ah.className = 'palmalerthit';
  const ahXY = (e) => { const r = main.getBoundingClientRect(), b = alertBox(); return [Math.floor((e.clientX - r.left) / PS.s) - (b ? b.x : 0), Math.floor((e.clientY - r.top) / PS.s) - (b ? b.y : 0)]; };
  const onTipsArrow = (x, y) => x >= 140 && x < 153 && y >= 139 && y < 155;
  // the Tips arrows are repeating buttons (CtlHandleEvent): a scroll at the press, the next 21 ticks later, then one a tick (100 a second)
  let rep = null; const stopRep = () => { if (rep) clearTimeout(rep); rep = null; };
  ah.addEventListener('pointerdown', (e) => { const A = PS.alert, [x, y] = ahXY(e); if (!A || !A.tips || !onTipsArrow(x, y)) return; stopRep(); tipsTap(A, x, y); const go = () => { if (PS.alert !== A) return stopRep(); tipsTap(A, x, y); rep = setTimeout(go, 10); }; rep = setTimeout(go, 210); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) ah.addEventListener(ev, stopRep);
  ah.addEventListener('click', (e) => { const [x, y] = ahXY(e); if (PS.alert && PS.alert.tips && onTipsArrow(x, y)) return; alertTap(x, y); });
  main.append(ah);
  // (Enter: the first button; Escape: the last, as Palm OS's own default for a confirmation)
  // (FUN_0004a37c: on $, page up / page down scroll the colony list a page, clamped)
  document.addEventListener('keydown', (e) => { if (!ON() || PS.alert || PD.on || PS.form !== '$' || PS.tab !== 'planets' || !/^(PageUp|PageDown)$/.test(e.key)) return;
    e.preventDefault(); e.stopPropagation(); moneyScroll(e.key === 'PageUp' ? -colFit() : colFit()); }, true);
  // (FUN_00042890: Build Ships' page up / page down move the type list's selection a row; the keyboard's PageUp / PageDown)
  document.addEventListener('keydown', (e) => { if (!ON() || PS.alert || PS.form !== 'build' || BS.open || !/^(PageUp|PageDown)$/.test(e.key) || document.activeElement === BS.inp) return;
    const a = API(), G = a.G, p = G.players[a.ME], D = bsDesigns(G, p); if (!D.length) return; e.preventDefault(); e.stopPropagation();
    const i = Math.max(0, Math.min(D.length - 1, (BS.sel < 0 ? 0 : BS.sel + (e.key === 'PageUp' ? -1 : 1)))); BS.sel = i; bsLoad(D[i]); BS.scroll = Math.max(Math.min(BS.scroll, i), i - 3); paint(); }, true);
  document.addEventListener('keydown', (e) => { if (!PS.alert) return; if (PS.alert.tips && /^(ArrowUp|ArrowDown|PageUp|PageDown)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); tipsTap(PS.alert, 146, /Up$/.test(e.key) ? 140 : 150); return; } if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAlert(e.key === 'Escape' ? PS.alert.buttons.length - 1 : 0); } }, true);
  const fh = document.createElement('div'); fh.className = 'palmformhit';
  const fat = (e) => { const r = main.getBoundingClientRect(), b = overBox(); return [Math.floor((e.clientX - r.left) / PS.s) - (b ? b.x : 0), Math.floor((e.clientY - r.top) / PS.s) - (b ? b.y : 0)]; };
  fh.addEventListener('pointerdown', (e) => { if (FS.on) { e.preventDefault(); findDown(...fat(e)); } else if (PD.on) { e.preventDefault(); fh.setPointerCapture(e.pointerId); pdDown(...fat(e)); } else if (PS.form === 'creation') { fh.setPointerCapture(e.pointerId); creationDown(...fat(e)); } else if (PS.form === 'build') buildDown(...fat(e)); else if (PS.form === 'organize') organizeDown(...fat(e)); else if (PS.form === 'prefs') prefsDown(...fat(e)); else if (PS.form === 'battle') battleDown(...fat(e)); else if (PS.form === 'autoplay') { fh.setPointerCapture(e.pointerId); autoPlayDown(...fat(e)); } });
  fh.addEventListener('pointermove', (e) => { if (PS.form === 'creation' && CR.drag) creationMove(fat(e)[0]); else if (PS.form === 'autoplay' && AP.drag) autoPlayMove(fat(e)[0]); else if (PD.on && PD.drag) pdMove(fat(e)[0]); });
  fh.addEventListener('pointerup', () => { CR.drag = null; AP.drag = null; clearInterval(OF.rep); OF.rep = null; if (PD.drag) { PD.drag = null; pdAfter(); } });
  main.append(fh);
  // (a Palm form is a dialog: its name for screen readers and the tests; Escape cancels it, as its Cancel or Quit)
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || PS.alert || PM.open) return; if (FS.on) { e.preventDefault(); closeFind(); } else if (PD.on) { e.preventDefault(); if (PD.pop) { PD.pop = null; paint(); } else pdCancel(); } else if (PS.form === 'build') { e.preventDefault(); closeBuild(); } else if (PS.form === 'organize') { e.preventDefault(); closeOrganize(); } else if (PS.form === 'prefs') { e.preventDefault(); const C = pfControls(); if (C && C[3214]) C[3214].click(); closePrefs(); } else if (PS.form === 'autoplay') { e.preventDefault(); closeAutoPlay(); } else if (PS.form === 'battle') { e.preventDefault(); if (!BT.over) battleDown(0, 0); else closeBattle(false); } else if (PS.form === 'creation' && CR.f) { e.preventDefault(); const a = API(); closeCreation(); a.closeModal(); } });
  // (the remake's own, 25 Dec 2026: the handheld has no keyboard) Return in a form: its field's own Return, else its one button, else its OK, else the one that isn't the form's `default` (which is what Palm OS presses to put a form away: Cancel)
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !ON() || !PD.on || PS.alert || PM.open || FS.on || e.target === PD.inp) return;
    e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (PD.pop) { const P = PD.pop; PD.pop = null; if (P.items[P.chosen]) P.pick(P.items[P.chosen]); return pdAfter(); }
    const D = PD.def; if (D.enter) { D.enter(); return pdAfter(); }
    const B = pdF().objects.filter(o => o.type === 'control' && o.kind === 'button' && o.frame && !pdHidden(o)), o = B.length === 1 ? B[0] : B.find(o => /^ok$/i.test(String(o.text || '').trim())) || B.find(o => o.id !== pdF().default); if (!o) return;
    if (D.press) D.press(o.id); else { const c = D.ctl && D.ctl(o.id); if (c) c.click(); } pdAfter(); }, true);
  // On $ there is no map, so Tab with nothing holding the keyboard goes to the first bar, not to the next fleet, and Tab from the Tech button on to the bars under it
  document.addEventListener('keydown', (e) => { if (e.key !== 'Tab' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || !ON() || PS.form !== '$' || PS.alert || PD.on || PM.open || FS.on || (API() && API().UI.modal)) return;
    const tabs = [...document.querySelectorAll('.palmtab')], n = [...document.querySelectorAll('#panel .palmbars [role=slider]')].filter(x => x.tabIndex >= 0 && x.getClientRects().length).sort((p, q) => p.getBoundingClientRect().top - q.getBoundingClientRect().top)[0]; if (!n || (e.target !== document.body && e.target !== tabs[tabs.length - 1])) return;
    e.preventDefault(); e.stopPropagation(); n.focus({ preventScroll: true }); }, true);
  const mh = document.createElement('div'); mh.className = 'palmmoneyhit';
  mh.addEventListener('click', (e) => { const r = main.getBoundingClientRect(); moneyTap(Math.floor((e.clientX - r.left) / PS.s), Math.floor((e.clientY - r.top) / PS.s)); });
  main.append(mh);
  // (FUN_00049496: on Tech, the pen on the Radical row, 5, with all four programs held, player +0x1e0, opens Radical Research,
  // FUN_00075dba, in place of the drag)
  const rh = document.createElement('div'); rh.className = 'palmradhit'; rh.setAttribute('role', 'button'); rh.setAttribute('aria-label', TL('Radical Research'));
  rh.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (radFull()) pdOpen(PDF.radical); });
  main.append(rh);
  const hh = document.createElement('div'); hh.className = 'palmhisthit';
  hh.addEventListener('click', (e) => { const r = main.getBoundingClientRect(); historyTap(Math.floor((e.clientX - r.left) / PS.s), Math.floor((e.clientY - r.top) / PS.s)); });
  main.append(hh);
  // (modern conveniences: Space and Return take the next message, as they take the next report in the other looks, and after the newest go back to the map; Jake, 30 Dec 2026. The handheld's own are its up and down buttons, the
  // arrows below)
  main.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.palmbtn'); if (b && e.detail > 0) b.blur(); }); // (a button clicked lets the page's keyboard go: E kept it, and Space or Return then ended another turn. One reached by Tab keeps it)
  document.addEventListener('keydown', (e) => {
    const a = API(); if ((e.key !== ' ' && e.key !== 'Enter') || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !ON() || PS.form !== 'H' || !(a && a.G && a.modern()) || PM.open || PS.alert || PD.on || FS.on || a.UI.modal || document.querySelector('.scrim, #handover:not([hidden]), #titlescreen:not([hidden])')) return;
    const t = document.activeElement; if (t && t.matches('input, select, textarea, button, a')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || BUSY.t) return;
    if (PS.hNum > 1) { PS.hNum--; paint(); } else { setForm('G'); a.renderPanel(); }
  }, true);
  // (Escape goes back to the map from $ and Message History, once nothing lies over them; modern conveniences, Jake, 31 Dec 2026)
  document.addEventListener('keydown', (e) => {
    const a = API(); if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !ON() || (PS.form !== '$' && PS.form !== 'H') || !(a && a.G && a.modern()) || PM.open || PS.alert || PD.on || FS.on || a.UI.modal || document.querySelector('.scrim, .dropdown.open, #handover:not([hidden]), #titlescreen:not([hidden])')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); toGalaxy();
  }, true);
  document.addEventListener('keydown', (e) => { if (!ON() || PS.form !== 'H' || PM.open || (API() && API().UI.modal)) return; if (e.key === 'ArrowUp' || e.key === 'PageUp') { PS.hNum++; paint(); e.preventDefault(); } else if (e.key === 'ArrowDown' || e.key === 'PageDown') { PS.hNum--; paint(); e.preventDefault(); } });
  const sc = document.createElement('div'); sc.className = 'palmscroll';
  // (as Palm OS's: an arrow steps one and goes on while it is held, about every 100 ms in the $ form and 300 in the History, which takes it longer to draw; the trough beside the car moves a
  // page, the $ form's rows or one report. Timed on the emulator, 25 Dec 2026)
  { let t = null; const stop = () => { clearTimeout(t); t = null; };
    const by = (d) => { if (PS.form === 'H') { PS.hNum -= d; paint(); } else moneyScroll(d); };
    sc.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); stop(); const r = sc.getBoundingClientRect(), y = (e.clientY - r.top) / PS.s, H1 = PS.form === 'H';
      if (y >= 6 && y < 54) { const C = PS.car; if (C && y + 97 >= C[0] && y + 97 < C[1]) return; by((C ? y + 97 < C[0] : y < 30) ? (H1 ? -1 : -colFit()) : H1 ? 1 : colFit()); return; }
      const d = y < 30 ? -1 : 1; by(d); const on = () => { if (!ON() || (PS.form !== 'H' && PS.form !== '$')) return stop(); by(d); t = setTimeout(on, H1 ? 300 : 100); }; t = setTimeout(on, H1 ? 300 : 140); });
    for (const n of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(n, stop); }
  main.append(sc);
// The mouse wheel and a trackpad (modern conveniences: Jake, 31 Dec 2026; the handheld had neither): a row at a time, as the arrows' own way, of whatever
  // lies on top: the Tips, a form's list (Build's types or its open list of numbers, Organize's two by the pointer's side, Scrap, List All, Enemies and
  // Allies, Rank History), a battle's rows once it is over, Message History (down is newer, as its bar) and the $ screen's colonies. The choice in a list stays.
  const wheelBy = (e) => {
    const a = API(), to = (v, n, last) => Math.max(0, Math.min(Math.max(0, last), (v || 0) + n));
    if (PS.alert) { const A = PS.alert; return A.tips ? (n) => { A.top = to(A.top, n, A.lines.length - TIPS_ROWS); } : null; }
    if (PM.open || FS.on) return null;
    if (PD.on) { if (PD.pop) return null; const R = { types: () => scrapRows(a).length - 7, list: () => (PD.def.mode === 'stars' ? laStars(a) : laFleets(a)).length - 3, players: () => eaRows(a).length - 3,
      ranks: () => rankRows(a).length - Math.floor(pdF().objects.find(o => o.id === 2801).frame[3] / 11) }, k = Object.keys(R).find(q => PDF[q].form === PD.def.form); return k ? (n) => { PD.st.top = to(PD.st.top, n, R[k]()); } : null; }
    if (PS.form === 'build') { if (BS.open) { const [, items, , , sk] = BS.open; return sk ? (n) => { BS.vtop[sk] = to(BS.vtop[sk], n, items.length - 14); } : null; }
      return (n) => { BS.scroll = to(BS.scroll, n, bsDesigns(a.G, a.G.players[a.ME]).length - 4); }; }
    if (PS.form === 'organize') { if (OF.open) return null; const s = fat(e)[0] < 80 ? 'L' : 'R'; return (n) => { OF.top[s] = to(OF.top[s], n, ofPiles(a, ofF(a, OF[s])).length - 3); }; }
    if (PS.form === 'battle') return BT.over && BT.mode !== 2 ? (n) => { BT.scroll = to(BT.scroll, n, Math.max(...btGroups().map(c => c.length)) - 3); } : null;
    if (PS.form === 'H') return (n) => { PS.hNum -= n; };
    if (PS.form === '$' && PS.scrollOn) return (n) => moneyScroll(n);
    return null;
  };
  main.addEventListener('wheel', (e) => {
    const a = API(); if (!ON() || e.ctrlKey || !(a && a.G && a.modern()) || a.UI.modal && !PD.on && PS.form !== 'battle' && PS.form !== 'build' && PS.form !== 'organize') return;
    const by = wheelBy(e); if (!by) return; e.preventDefault(); e.stopPropagation(); const n = a.wheelRows(e, main); if (n) { by(n); paint(); }
  }, { passive: false, capture: true });
  // the strip: a tap on a fleet's dot picks it
  const hit = document.createElement('div'); hit.className = 'palmstrip';
  hit.addEventListener('click', (e) => {
    const a = API(); if (!a || !a.G || !PS.strip || PS.mode === 'planet') return;
    const r = hit.getBoundingClientRect(), x = (e.clientX - r.left) / PS.s, y = (e.clientY - r.top) / PS.s + 135;
    const fl = fleetsSeen(a.G, a.ME, a.UI.sel, PS.mode === 'sats').slice(0, 10);
    const n = Math.floor((x - 4) / 12);
    if (y >= 136 && y <= 147 && n >= 0 && n < fl.length && x - 4 - 12 * n < 10) { a.UI.selFleet = fl[n].id; PS.last.fleet = fl[n].id; a.renderPanel(); a.draw(); }
  });
  const sy = (e) => { const r = hit.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / PS.s), Math.floor((e.clientY - r.top) / PS.s) + 135]; };
  hit.addEventListener('pointerdown', (e) => { if (!PS.strip || PS.mode !== 'planet' || !PS.bar) return; const [x, y] = sy(e); if (x >= 2 && x < 13) { hit.setPointerCapture(e.pointerId); PS.barDrag = true; barDrag(y); } });
  hit.addEventListener('pointermove', (e) => { if (PS.barDrag) barDrag(sy(e)[1]); });
  hit.addEventListener('pointerup', () => { PS.barDrag = false; });
  main.append(hit);
  layoutButtons();
}
function layoutButtons() {
  for (const b of document.querySelectorAll('.palmbtn')) {
    if (+b.dataset.id === 1611 || +b.dataset.id === 1610) { const x = +b.dataset.id === 1611 ? 37 : 77; b.style.cssText = `left:calc(${x - 1}px * var(--pp));top:calc(49px * var(--pp));width:calc(42px * var(--pp));height:calc(14px * var(--pp));display:${PS.form === '$' ? 'block' : 'none'}`; continue; }
    const d = BUTTONS.find(e => e[0] === +b.dataset.id), [x, y] = at(d[0], d[2], d[3]);
    if (!FORM_BUTTONS[PS.form].includes(d[0])) { b.style.cssText = 'display:none'; continue; }
    b.style.cssText = `left:calc(${x - 1}px * var(--pp));top:calc(${y - 1}px * var(--pp));width:calc(14px * var(--pp));height:calc(14px * var(--pp))`;
  }
}


// ---------- the map's stars (FUN_0003ad58, FUN_000128e8, FUN_000137ac) ----------
// Each star in a box (FUN_0003ad58): at zoom 6 and 12 a 20 x 20 box, at 3 a 7 x 7 square. Here the box is centred on the page's own star
// position (the Palm's is its position less (20 - zoom) / 2, centred 6 on at zoom 12: the same picture, and the page's clicks stay
// right). In the box (FUN_000128e8): the selected star's ring (3101) at -11, -10, first; the planet (FUN_000144b4; 2201-2207 in a box
// under 26) or 3000 / 2706 / 2708 at the box; a star going nova 2712-2714 32 x 32 at -6 (-5 under 71), -5; another player's hat
// (2918 + hat, +9 for the other sex) at -2, -4, then the halo (3400 / 3401) at 0, -4 for an ally; your hat (2901-2908) at 0, -2; above
// zoom 8 the name, white, in boldFont for the selected star (cut to nine letters and the ellipsis) else stdFont, centred, 25 below the
// box's top. At zoom 3: a 7 x 7 dot (corner 4), grey #555555 unexplored, white explored, the owner's colour for a colony with, by
// inverting (the Palm's inversion is the palette index XOR 0xFF), a cross on yours and a line across on another's; the selected one
// in a round frame 11 x 11 #66FF99 (capture 109).
// The fleets (FUN_000137ac, above zoom 4): your fleets at the star, one marker under another 8 apart (four at most but at the selected
// star, then "..." three dots at the box's right, 9 below it), from the box's right less an inset for the planet's size (FUN_000137ac:
// 1 to 7 by its gravity over your home's) plus zoom / 2, 2 above the box; satellites (three at most) from its left plus the inset less
// zoom / 2, 1 above. A marker (FUN_00013e00): an icon a design in the fleet, 9 apart (FUN_00014156: scout, dreadnought, fighter,
// tanker, colony ship, satellite, biological, FUN_00014a5c ... FUN_00015aee, pixel lists read from the 68k code), in the owner's colour,
// pointing right for yours; outline only for a rusty design (its Weapons 3 or more below its owner's); no centre pixel for a fleet
// that has flown since it was last refuelled (+0x7a, 0x13ee8; read as "under orders" until 25 Dec 2026) or an empty colony ship. The selected fleet of yours in a round white frame. (Others' fleets: not drawn yet.)
const ICONS = {"scout":{"L11":"3,2;4,1;4,2;4,3;5,0;5,1;5,2;5,3;5,4","L10":"3,2;4,1;4,2;4,3;5,0;5,1;5,3;5,4","L01":"3,2;4,1;4,3;5,0;5,2;5,4","L00":"3,2;4,1;4,3;5,0;5,4","R11":"2,0;2,1;2,2;2,3;2,4;3,1;3,2;3,3;4,2","R10":"2,0;2,1;2,3;2,4;3,1;3,2;3,3;4,2","R01":"2,0;2,2;2,4;3,1;3,3;4,2","R00":"2,0;2,4;3,1;3,3;4,2"},"dread":{"L11":"1,2;2,1;2,2;2,3;3,0;3,1;3,2;3,3;3,4;4,0;4,1;4,2;4,3;4,4;5,0;5,1;5,2;5,3;5,4","L10":"1,2;2,1;2,2;2,3;3,0;3,1;3,2;3,3;3,4;4,0;4,1;4,3;4,4;5,0;5,1;5,3;5,4","L01":"1,2;2,1;2,3;3,0;3,4;4,0;4,2;4,4;5,0;5,2;5,4","L00":"1,2;2,1;2,3;3,0;3,4;4,0;4,4;5,0;5,4","R11":"2,0;2,1;2,2;2,3;2,4;3,0;3,1;3,2;3,3;3,4;4,0;4,1;4,2;4,3;4,4;5,1;5,2;5,3;6,2","R10":"2,0;2,1;2,3;2,4;3,0;3,1;3,3;3,4;4,0;4,1;4,2;4,3;4,4;5,1;5,2;5,3;6,2","R01":"2,0;2,2;2,4;3,0;3,2;3,4;4,0;4,4;5,1;5,3;6,2","R00":"2,0;2,4;3,0;3,4;4,0;4,4;5,1;5,3;6,2"},"fighter":{"L11":"2,2;3,1;3,2;3,3;4,0;4,1;4,2;4,3;4,4;5,0;5,1;5,2;5,3;5,4","L10":"2,2;3,1;3,2;3,3;4,0;4,1;4,2;4,3;4,4;5,0;5,1;5,3;5,4","L01":"2,2;3,1;3,3;4,0;4,2;4,4;5,0;5,2;5,4","L00":"2,2;3,1;3,3;4,0;4,4;5,0;5,4","R11":"2,0;2,1;2,2;2,3;2,4;3,0;3,1;3,2;3,3;3,4;4,1;4,2;4,3;5,2","R10":"2,0;2,1;2,3;2,4;3,0;3,1;3,2;3,3;3,4;4,1;4,2;4,3;5,2","R01":"2,0;2,2;2,4;3,0;3,2;3,4;4,1;4,3;5,2","R00":"2,0;2,4;3,0;3,4;4,1;4,3;5,2"},"tanker":{"L11":"0,2;1,1;1,2;1,3;2,1;2,2;2,3;3,2;4,2;5,1;5,2;5,3;6,1;6,2;6,3","L10":"0,2;1,1;1,2;1,3;2,1;2,2;2,3;3,2;4,2;5,1;5,3;6,1;6,3","L01":"0,2;1,1;1,3;2,1;2,3;5,1;5,2;5,3;6,1;6,2;6,3","L00":"0,2;1,1;1,3;2,1;2,3;5,1;5,3;6,1;6,3","R11":"0,1;0,2;0,3;1,1;1,2;1,3;2,2;3,2;4,1;4,2;4,3;5,1;5,2;5,3;6,2","R10":"0,1;0,3;1,1;1,3;2,2;3,2;4,1;4,2;4,3;5,1;5,2;5,3;6,2","R01":"0,1;0,2;0,3;1,1;1,2;1,3;4,1;4,3;5,1;5,3;6,2","R00":"0,1;0,3;1,1;1,3;4,1;4,3;5,1;5,3;6,2"},"colony":{"L11":"0,2;1,1;1,2;1,3;2,1;2,2;2,3;3,1;3,2;3,3;4,2;5,1;5,2;5,3;6,1;6,2;6,3;7,1;7,2;7,3","L10":"0,2;1,1;1,2;1,3;2,1;2,2;2,3;3,1;3,2;3,3;4,2;5,1;5,2;5,3;6,1;6,3;7,1;7,3","L01":"0,2;1,1;1,3;2,1;2,3;3,1;3,3;5,1;5,3;6,1;6,2;6,3;7,1;7,2;7,3","L00":"0,2;1,1;1,3;2,1;2,3;3,1;3,3;5,1;5,3;6,1;6,3;7,1;7,3","R11":"0,1;0,2;0,3;1,1;1,2;1,3;2,1;2,2;2,3;3,2;4,1;4,2;4,3;5,1;5,2;5,3;6,1;6,2;6,3;7,2","R10":"0,1;0,3;1,1;1,3;2,1;2,2;2,3;3,2;4,1;4,2;4,3;5,1;5,2;5,3;6,1;6,2;6,3;7,2","R01":"0,1;0,2;0,3;1,1;1,2;1,3;2,1;2,3;4,1;4,3;5,1;5,3;6,1;6,3;7,2","R00":"0,1;0,3;1,1;1,3;2,1;2,3;4,1;4,3;5,1;5,3;6,1;6,3;7,2"},"satellite":{"L11":"-3,2;-3,3;-2,2;-2,3;-1,0;-1,1;-1,2;-1,3;-1,4;0,1;0,2;1,1;1,2","L10":"-3,2;-3,3;-2,2;-2,3;-1,0;-1,1;-1,2;-1,3;-1,4;0,1;0,2;1,1;1,2","L01":"-3,2;-3,3;-2,2;-2,3;-1,0;-1,1;-1,3;-1,4;0,1;0,2;1,1;1,2","L00":"-3,2;-3,3;-2,2;-2,3;-1,0;-1,1;-1,3;-1,4;0,1;0,2;1,1;1,2","R11":"-3,2;-2,2;-1,0;-1,1;-1,2;-1,3;-1,4;0,2;1,2","R10":"-3,2;-2,2;-1,0;-1,1;-1,2;-1,3;-1,4;0,2;1,2","R01":"-3,2;-2,2;-1,0;-1,1;-1,3;-1,4;0,2;1,2","R00":"-3,2;-2,2;-1,0;-1,1;-1,3;-1,4;0,2;1,2"},"bio":{"L11":"1,1;2,0;2,1;2,2;3,1;4,1;5,0;5,1;5,2","L10":"1,1;2,0;2,1;2,2;3,1;4,1;5,0;5,2","L01":"1,1;2,0;2,2;5,0;5,1;5,2","L00":"1,1;2,0;2,2;5,0;5,2","R11":"1,0;1,1;1,2;2,1;3,1;4,0;4,1;4,2;5,1","R10":"1,0;1,2;2,1;3,1;4,0;4,1;4,2;5,1","R01":"1,0;1,1;1,2;4,0;4,2;5,1","R00":"1,0;1,2;4,0;4,2;5,1"}};
const KIND = { scout: 'scout', dread: 'dread', fighter: 'fighter', tanker: 'tanker', colony: 'colony', satellite: 'satellite', bio: 'bio' };
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const RING = entry(16); // (#00FF99: FUN_000128e8, 0x12a1c; the emulator, 25 Dec 2026)
const zoomOf = (v) => Math.round(v.s / 2); // (the Palm's zoom: 3, 6, 12)
// The Palm's star point (FUN_0003ad58) is the origin plus trunc(tenths x zoom / 10), and the middle of the star's picture is half the zoom past it (3 at zoom 3): the page's view keeps the
// middle, so its origin is that much more than the Palm's. mapPt: the page's star position made the Palm's whole number (25 Dec 2026, beside the emulator)
const midOf = (z) => (z < 5 ? 3 : Math.trunc(z / 2));
const palmAt = (q, z) => Math.trunc(Math.round(q * 20) * z / 10);
const mapPt = (px, q, v) => { const z = zoomOf(v); return v.s === 2 * z ? Math.round(px - q * v.s) + palmAt(q, z) : Math.round(px); };
function cxPx(cx, x, y, c) { cx.fillStyle = css(c); cx.fillRect(x, y, 1, 1); }
function cxText(cx, str, x, y, c, bold) {
  const f = fontOf(bold); let pen = x; cx.fillStyle = css(c);
  for (const ch of str) { const g = glyph(f, ch), off = g[0], cols = g[2];
    for (let r = 0; r < f.height; r++) { const b = g[3 + r]; if (b) for (let i = 0; i < cols; i++) if ((b >> (cols - 1 - i)) & 1) cx.fillRect(pen + off + i, y + r, 1, 1); }
    pen += g[1]; }
}
function cxImg(cx, IMG, n, x, y) { const im = IMG['palm:l' + n] || IMG['palm:b' + n]; if (im && im.width) cx.drawImage(im, x, y); }
const invert = (c) => c === PAL[0x24] ? [0x77, 0x77, 0x77] : PAL[ // (0x24, #99FFFF: the emulator's is #777777, not 0xDB's #555555; why isn't known)
  (PAL.findIndex(q => q[0] === c[0] && q[1] === c[1] && q[2] === c[2]) ^ 0xFF) & 0xFF];
function gravInset(G, p, k) { // FUN_000137ac
  const r = k && k.explored && k.g != null ? Math.trunc(Math.round(k.g * 100) * 100 / Math.max(1, Math.round(p.homeG * 100))) : 0;
  return r < 40 ? 7 : r < 51 ? 6 : r < 76 ? 5 : r < 126 ? 4 : r < 201 ? 3 : r < 251 ? 2 : 1;
}
// a star the Palm leaves out at the map's edge (FUN_0003ad58's test, in tenths): more than half the zoom and 10 past the left or the top (at zoom 3, the zoom), or past the right or the foot
function offEdge(o) {
  const z = zoomOf(o.view); if (o.view.s !== 2 * z) return false;
  const m = midOf(z), back = z > 4 ? Math.trunc(z / 2) + 10 : z, X = Math.round(o.s.x * 20), Y = Math.round(o.s.y * 20);
  const l = Math.trunc(-10 * (Math.round(o.view.ox) - m) / z), t = Math.trunc(-10 * (Math.round(o.view.oy) - m) / z);
  return !(X > l - back && X < l + Math.trunc(MW() * 10 / z) && Y > t - back && Y < t + Math.trunc(((PS.strip ? 136 : 160) + DY) * 10 / z));
}
function drawStarPalm(cx, o) {
  const x = mapPt(o.x, o.s.x, o.view), y = mapPt(o.y, o.s.y, o.view);
  const { s, look, sel, IMG, view, G, ME } = o; if (offEdge(o)) return 'all';
  const z = zoomOf(view), p = G.players[ME], H = window.HO, k = H.know(G, p, s.id);
  cx.imageSmoothingEnabled = false;
  const mine = s.owner === ME, other = !mine && k.explored && k.owner >= 0 && k.owner !== ME;
  if (z < 5) {
    const other = !mine && k.owner >= 0 && k.owner !== ME; // (known to be someone's, explored or not: view +0x29; the emulator, 25 Dec 2026)
    const X = Math.round(x) - 3, Y = Math.round(y) - 3;
    if (sel) { cx.save(); cx.translate(0, 0); const fr = (dx, dy) => cxPx(cx, X + dx, Y + dy, RING); for (let i = 2; i <= 6; i++) { fr(i - 1, -2); fr(i - 1, 8); fr(-2, i - 1); fr(8, i - 1); } for (const [dx, dy] of [[-1, -1], [7, -1], [-1, 7], [7, 7]]) fr(dx, dy); fr(0, -1); fr(-1, 0); fr(6, -1); fr(7, 0); fr(-1, 6); fr(0, 7); fr(7, 6); fr(6, 7); cx.restore(); }
    // (FUN_000128e8: unexplored entry 3, #666666; explored white; an owner entry 6 + p; a nova under way (star +0x14 1-209) entry 17
    // with an inverted X; gone (210 and up) the box black: nothing shows)
    const nova = s.nova || 0; if (nova >= 210) return 'all';
    const col = nova > 0 ? entry(17) : mine ? playerColour(ME) : other ? playerColour(k.owner) : k.explored ? WHITE : entry(3);
    const ins = [2, 1, 0, 0, 0, 1, 2];
    for (let j = 0; j < 7; j++) { cx.fillStyle = css(col); cx.fillRect(X + ins[j], Y + j, 7 - 2 * ins[j], 1); }
    const inv = invert(col);
    if (nova > 0) { for (let i = 1; i <= 5; i++) if (i !== 3) { // (the middle, inverted by both lines, is itself again)
      cxPx(cx, X + i, Y + i, inv); cxPx(cx, X + i, Y + 6 - i, inv); } }
    else if (mine) { for (let j = 1; j <= 5; j++) if (j !== 3) cxPx(cx, X + 3, Y + j, inv); for (let i = 1; i <= 5; i++) if (i !== 3) cxPx(cx, X + i, Y + 3, inv); }
    else if (other) for (let i = 1; i <= 5; i++) cxPx(cx, X + i, Y + 3, inv);
    return 'all';
  }
  const bx = Math.round(x) - 10, by = Math.round(y) - 10;
  if (sel) cxImg(cx, IMG, 3101, bx - 11, by - 10);
  const nova = s.nova || 0;
  const m = /^palm:[bl](\d+)$/.exec(look.base || '');
  // (a star on its way to a supernova, by its own counter whether you know the star or not: 2712, 2713 from 71, 2714 from 91, and nothing
  // else; gone, 210 and up: a black disc (16, 16, 16 on the emulator) and no name; 25 Dec 2026)
  if (nova >= 210) { const ins = [6, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 6]; cx.fillStyle = 'rgb(16,16,16)'; for (let j = 0; j < 20; j++) cx.fillRect(bx + ins[j], by + j, 20 - 2 * ins[j], 1); return 'all'; }
  if (nova > 0) cxImg(cx, IMG, nova > 90 ? 2714 : nova > 70 ? 2713 : 2712, bx - (nova < 71 ? 5 : 6), by - 5);
  else if (m) cxImg(cx, IMG, +m[1], bx, by);
  const hm = nova > 0 ? null : /(white|bad)(\d+)_(\d)/.exec(look.hat || '');
  if (hm && hm[1] === 'bad') {
    cxImg(cx, IMG, T.palmBad(+hm[2], +hm[3], true), bx - 2, by - 4);
    if (H.feature(G, 'alliances') && H.isAllied(G, ME, s.owner)) cxImg(cx, IMG, H.isBuddy(G, ME, s.owner) ? 3401 : 3400, bx, by - 4);
  } else if (hm) cxImg(cx, IMG, palmHat(G, G.players[s.owner], s), bx, by - 2);
  if (z > 8) {
    let name = s.name; if (sel && name.length > 9) name = name.slice(0, 9) + '…';
    const w = width(name, sel), nv = nova > 0, nx = bx + (nv ? 16 - (nova < 71 ? 5 : 6) : 10) - Math.floor(w / 2); // (an exploding star's box is 32 x 32: its name 7 lower)
    cxText(cx, name, nx, by + (nv ? 32 : 25), WHITE, sel);
    // (your colony to be evacuated (colony +0x11): a line in entry 4, red, from 2 before the name to 2 past it, 6 below its top: through
    // the letters; not on a star gone supernova)
    const EV = H.rules(G).evacuateToggle;
    if (mine && nova < 210 && EV && EV.marked && EV.marked(G, s.id)) { cx.fillStyle = css(entry(4)); cx.fillRect(nx - 2, by + 31, w + 5, 1); }
  }
  return 'all';
}
function drawFleetsPalm(cx, o) {
  const { s, here, ME, sel, selFleet, view } = o, z = zoomOf(view), x = mapPt(o.x, s.x, view), y = mapPt(o.y, s.y, view), a = API(), G = a.G, H = window.HO;
  if (z < 5 || offEdge(o)) return [];
  const p = G.players[ME], k = H.know(G, p, s.id), inset = gravInset(G, p, k), nv = s.nova > 0 && s.nova < 210, bx = Math.round(x) - 10 - (nv ? (s.nova < 71 ? 5 : 6) : 0), by = Math.round(y) - 10 - (nv ? 5 : 0), bw = nv ? 32 : 20; // (an exploding star's box, moved and 32 wide, is the fleets' too)
  const mineF = here.filter(f => f.owner === ME), ordered = (a.fleetOrder ? a.fleetOrder(mineF) : mineF).concat(here.filter(f => f.owner !== ME).sort((p, q) => p.owner - q.owner));
  const ships = ordered.filter(f => !f.sat), sats = ordered.filter(f => f.sat), boxes = [];
  const marker = (f, X, Y, satRow) => {
    const own = f.owner === ME, col = playerColour(f.owner), owner = G.players[f.owner];
    const ds = []; for (const kk in f.ships) if (f.ships[kk] > 0) { const d = H.getDesign(G, f.owner, +kk); if (d) ds.push(d); }
    const noDot = !f.sat && f.fuel != null && f.fuel < H.fleetMaxRange(G, f) - 1e-9, step = satRow ? -6 : 9;
    ds.forEach((d, j) => {
      const rusty = isRusty(owner, d), emptyCol = d.type === 'colony' && !f.colonists;
      const key = (own ? 'R' : 'L') + (rusty ? 0 : 1) + (noDot || emptyCol ? 0 : 1);
      const pts = (ICONS[KIND[d.type] || 'fighter'] || ICONS.fighter)[key];
      cx.fillStyle = css(col); for (const q of pts.split(';')) { const [dx, dy] = q.split(',').map(Number); cx.fillRect(X + j * step + dx, Y + dy, 1, 1); }
    });
    const n = Math.max(1, ds.length);
    if (own && f.id === selFleet) { // (FUN_00013e00, 0x13fa6-0x1407a: the round frame from the markers' box, ships (x - 1, y - 1, n x 8 + 2,
      // 8), satellites (x - 4, y - 1, n x 8 + 1, 9))
      const fx = satRow ? X - 4 : X - 1, fy = Y - 1, fw = satRow ? n * 8 + 1 : n * 8 + 2, fh = satRow ? 9 : 8;
      cx.fillStyle = css(WHITE);
      cx.fillRect(fx + 2, fy - 1, fw - 4, 1); cx.fillRect(fx + 2, fy + fh, fw - 4, 1); cx.fillRect(fx - 1, fy + 2, 1, fh - 4); cx.fillRect(fx + fw, fy + 2, 1, fh - 4);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) { cx.fillRect(fx + dx, fy + dy, 1, 1); cx.fillRect(fx + fw - 1 - dx, fy + dy, 1, 1); cx.fillRect(fx + dx, fy + fh - 1 - dy, 1, 1); cx.fillRect(fx + fw - 1 - dx, fy + fh - 1 - dy, 1, 1); }
    }
    boxes.push(satRow ? { x: X - 4 - 9 * (n - 1), y: Y, w: 9 * n, h: 7, f: f.id, star: s.id, mine: own, sat: true } : { x: X - 1, y: Y, w: 9 * n, h: 7, f: f.id, star: s.id, mine: own, sat: false });
  };
  const maxShips = sel ? ships.length : 4;
  ships.slice(0, maxShips).forEach((f, i) => marker(f, bx + bw - inset + Math.trunc(z * 2 / 4), by - 2 + 8 * i, false));
  if (ships.length > maxShips) { cx.fillStyle = css(WHITE); for (let i = 0; i < 3; i++) cx.fillRect(bx + bw + 6 + 2 * i, by + bw + 9, 1, 1); }
  sats.slice(0, 3).forEach((f, i) => marker(f, bx + inset - Math.trunc(z * 2 / 4), by - 1 + 8 * i, true));
  return boxes;
}


// ---------- the menus (MBAR 1000; Jake, 2 Dec 2026: the page's top bar is the Palm's Menu button) ----------
// The Galaxy form's menu bar, MBAR 1000 (docs/status-palm.md), with "About Spaceward Ho!…" first in Game, as the program adds it (captures
// 093, 105, 106, 135, 186, 198). On the Palm it drops down inside the screen's top when the silkscreen's Menu button is tapped; here the
// page's top bar holds that button ("Menu", beside Ho!), and with a mouse the screen's top edge opens it too. The same layout is the
// page's own menu bar where the screen is not shown (a phone below 2x). The remake's other commands stay in the Ho! menu. Keys: the
// Palm's command letters (the Graffiti command stroke and a letter) as Ctrl or Cmd and the letter.
// Drawing (Palm OS 4.1's menus, measured on the captures): the bar 0..158 x 0..13 with its shadow, the titles in boldFont from x 9, each 7
// past the last, a pushed title #330099 from 4 before it to 2 past it; a menu's items in boldFont 11 high from y 14, 4 in, the command
// stroke (boldFont 0x16) and letter 20 in from the right border; a separator 5 high, dotted on its middle row; the menu its longest item
// plus 35 wide (the About item not counted: the program adds it after the menu is made), at the title's pushed box less 2, moved left to
// keep within the screen; the chosen item #330099 with white words.
const tl = (w) => () => TL(w);
const cmd = (fn) => () => { const a = API(); if (a && a.G) fn(a, a.G, a.UI); };
// (FUN_00036c0e: before B, F and the game's commands, once you are out, player +0x36: Talt 1200 and nothing more)
const outAlert = (a) => { const p = a.G.players[a.ME]; return !!(p && !p.alive) && (palmAlert(1200) || true); };
// (Give, FUN_000370ac: with three gifts given, player +0x1b0, Talt 2300 with tSTL 6004.5; then Give, Send and Surrender, FUN_00036b88:
// with no other player in, +0x36, Talt 2300 with 6004.6 and nothing opens)
const sayAlert = (G, k) => { palmAlert(2300, [window.HO.say(G, window.HO.DATA.alerts[k])]); return false; };
const anyoneAlive = (a, G) => G.players.some((q, i) => i !== a.ME && q && q.alive) || sayAlert(G, 6);
const gcmd = (fn) => cmd((a, G, UI) => { if (!outAlert(a)) fn(a, G, UI); });
// (Dismantle Current Fleet 1305, Cancel Fleet Trip 1306: Talt 1400 with no star, 2000 with no fleet, 1306's 1900 with no orders)
function fleetCmd(a, G, UI, orders) { if (UI.sel == null) return palmAlert(1400), null; const f = a.curFleet(); if (!f) return palmAlert(2000), null;
  if (orders && !(f.dest != null || (f.path && f.path.length))) return palmAlert(1900), null; return f; }
// (Review Battle, FUN_00036fb2 / FUN_00031d5c: Talt 1400 with no star; else the selected star's last battle replayed; with none of
// yours there, an ally's: tSTL 6004.16, else 6004.8, both Talt 2300)
function reviewBattle(a, G, UI) {
  if (UI.sel == null) return palmAlert(1400);
  const at = G.battles.filter(b => b.star === UI.sel), mine = at.filter(b => b.sides.includes(a.ME)).pop(), p = G.players[a.ME];
  if (mine) return a.openBattle(mine.id);
  const ally = at.some(b => b.sides.some(o => window.HO.isAllied ? window.HO.isAllied(G, a.ME, o) : (p.allies || []).includes(o)));
  palmAlert(2300, [window.HO.say(G, window.HO.DATA.alerts[ally ? 16 : 8])]);
}
const palmAlertMsg = (msg) => { const a = API(); a.alertOver([msg]); };
function buildShips(a, G, UI) { const sid = UI.sel; if (sid == null) return palmAlert(1400) || palmAlertMsg(TL('You have not selected a planet.')); if (G.stars[sid].owner !== a.ME) return palmAlert(1300, [G.stars[sid].name]) || palmAlertMsg(TL("You don't own ^1!").replace('^1', G.stars[sid].name)); a.openBuild(sid); }
function groupFleets(a, G, UI) { const sid = UI.sel; if (sid == null) return palmAlert(1400) || palmAlertMsg(TL('You have not selected a planet.')); if (!canGroup(G, a.ME, sid)) return palmAlert(1500, [G.stars[sid].name]) || palmAlertMsg(TL("You don't have any fleets at ^1!").replace('^1', G.stars[sid].name)); a.openOrganize(sid); }
// (FUN_00035cca: Zoom In / Out goes 3 -> 6 -> 12 or back one whole zoom at a time, each drawn offscreen and copied to the screen,
// 0x35d26-0x35d94, then the form redrawn; here a frame each. Each step is the map object's SetZoom, its method table's +0x10 (the table at
// 0xe7ee84, which FUN_0003a25e writes: +0xc FUN_00034834 the zoom, +0x10 FUN_0003ac80, +0x14 FUN_0003ad58 the drawing; read 16 Dec 2026):
// with c the middle of the view's rectangle (its width +0x22 and height +0x24, halved, whole numbers), the origin becomes
// c - trunc((c - origin) / old zoom) x new zoom, so the point at the middle stays, to the whole number, and the last step leaves the
// view where the chain does. Here the view's rectangle is the remake's map (a.map()); the Palm's is 160 high, 136 (not 132) with the I
// panel up: the emulator, 25 Dec 2026.)
let zoomAnim = 0;
function zoomStep(dir) {
  const a = API(); if (!a || !a.G) return; const m = a.map(), v = a.UI.view, px = m.w / 2, py = m.h / 2;
  if (zoomAnim) { cancelAnimationFrame(zoomAnim); zoomAnim = 0; }
  const z0 = zoomOf(v), z1 = dir > 0 ? (z0 === 3 ? 6 : z0 === 6 ? 12 : z0) : (z0 === 6 ? 3 : z0 === 12 ? 6 : z0);
  if (z1 === z0) return a.zoomAt(px, py, dir > 0 ? 2 : 0.5);
  const cx = Math.trunc(m.w / 2), cy = Math.trunc((m.h + (PS.strip ? 4 : 0)) / 2), d = dir > 0 ? 1 : -1;
  const v0 = { s: v.s, ox: v.ox, oy: v.oy }, at = { ox: Math.round(v.ox) - midOf(z0), oy: Math.round(v.oy) - midOf(z0) }; // (the Palm's own origin)
  let z = z0;
  const setZoom = (zn) => { at.ox = cx - Math.trunc((cx - at.ox) / z) * zn; at.oy = cy - Math.trunc((cy - at.oy) / z) * zn; z = zn; };
  const tick = () => {
    setZoom(z + d); zoomAnim = 0;
    if (z === z1) { // (the page's own zoom, for what it tells the skin; then the view where SetZoom's chain leaves it)
      Object.assign(v, v0); a.zoomAt(px, py, dir > 0 ? 2 : 0.5);
      if (v.s === 2 * z1) { v.ox = at.ox + midOf(z1); v.oy = at.oy + midOf(z1); a.draw(); }
      return;
    }
    v.s = 2 * z; v.ox = at.ox + midOf(z); v.oy = at.oy + midOf(z); a.draw(); zoomAnim = requestAnimationFrame(tick);
  };
  zoomAnim = requestAnimationFrame(tick);
}
// a star picked from another form (Go See FUN_00040232, Find A Star FUN_000705ca, List All FUN_0007278a, the $ form's colony
// FUN_00049496): selected and centred at the view's zoom, or at 12 (the closest, with the names) when Enable Auto-Zoom (3211, prefs
// +0x36d) is on
function goStar(a, sid) {
  const UI = a.UI; UI.sel = sid; UI.selFleet = null;
  if (ON() && a.Prefs && a.Prefs.autoZoom) UI.view.s = 24;
  centerOnStar(a, a.G, UI); a.renderPanel(); a.draw();
}
// Where the map may be moved to (FUN_0003d354, the map object's +0x20: Center On Star, Find, the pen's drags): with W the galaxy's side (+0x1e0, the page's G.W x 2) times the zoom, each of the
// origin's two between 0 and the map's width - W, whichever is the greater (down as well as across it is the width: the original's own). Seen on the emulator, 25 Dec 2026: at zoom 3 Center On Star
// hardly moves a small galaxy.
function palmClamp(v, G) {
  const z = zoomOf(v), m = midOf(z), W = Math.round(G.W * 2) * z, cl = (o, len) => { const e = len - W; return Math.max(Math.min(0, e), Math.min(Math.max(0, e), o)); };
  v.ox = cl(v.ox - m, 143 + DX) + m; v.oy = cl(v.oy - m, 143 + DY) + m;
}
// the map's corners (its erase, a corner of 7, white round it; the lower ones when the I panel is off), under the stars: a star or a name in a corner shows whole (the emulator, 25 Dec 2026)
const prevMapUnder = T.mapUnder;
T.mapUnder = (cx, o) => {
  if (!ON()) return prevMapUnder && prevMapUnder(cx, o);
  cx.fillStyle = '#fff';
  for (let k = 0; k < 4; k++) { const n = inset(7, k); for (const y of PS.strip ? [k] : [k, PS.H - 1 - k]) { cx.fillRect(0, y, n, 1); cx.fillRect(MW() - n, y, n, 1); } }
};
const prevClampView = T.clampView;
T.clampView = (v, c) => {
  if (ON() && v.s === 2 * zoomOf(v)) return palmClamp(v, c.G);
  if (prevClampView) return prevClampView(v, c);
  const ax = (o, len, view) => len <= view ? Math.min(Math.max(o, 0), view - len) : Math.min(0, Math.max(o, view - len)); // (the page's own, clampView in js/skins/classic/ui.js: the screen not shown)
  v.ox = ax(v.ox - 30, c.G.W * v.s + 60, c.mapW) + 30; v.oy = ax(v.oy - 30, c.G.H * v.s + 60, c.mapH) + 30;
};
function centerOnStar(a, G, UI) { if (UI.sel == null) return palmAlert(1400) || palmAlertMsg(TL('You have not selected a planet.')); const s = G.stars[UI.sel], v = UI.view, m = a.map(), z = zoomOf(v); if (ON() && v.s === 2 * z) { v.ox = 70 + midOf(z) - palmAt(s.x, z); v.oy = 79 + midOf(z) - palmAt(s.y, z); palmClamp(v, a.G); } else { v.ox = m.w / 2 - s.x * v.s; v.oy = m.h / 2 - s.y * v.s; } a.draw(); } // (FUN_0003d3f2: the star's point at (70, 79), the I panel up or not)
// Find A Star (tFRM 3800; captures 154, 155): a modal form at the screen's foot over the map (its frame (2, 100, 156, 58): the alerts'
// frame from y 98), "Find:" bold, the field (12 characters) with Palm OS's dotted underline (fieldLine), OK (bold) and Cancel. OK: findGo (FUN_00070516, FUN_000705ca), then
// goStar (Auto-Zoom). The field is a real input laid over it
// (its words drawn in the Palm's font, the insertion point a line after them). Not drawn: the Graffiti shift indicator (capture 154).
const FS = { on: false, inp: null };
function fsTop() { return 98; }
function drawFind() {
  if (!FS.on) return;
  const top = fsTop(), oy = top + 2, F = window.PALMFORMS.forms[3800];
  modalFrame(top, 160, 160);
  const t = TL(F.objects[0].text); text(t, Math.ceil((160 - width(t, true)) / 2), top + 2, WHITE, true);
  for (const o of F.objects) {
    if (!o.frame || o.type === 'title') continue;
    const x = o.frame[0] + 2, y = o.frame[1] + oy;
    if (o.type === 'label') text(TL(o.text), x, y, BLACK, o.font === 1);
    else if (o.kind === 'button') button(TL(o.text), x, y, o.frame[2], o.font === 1);
    else if (o.type === 'field') {
      fieldLine(x, y, o.frame[2]);
      const v = FS.inp ? FS.inp.value : ''; text(v, x, y, BLACK, false, o.frame[2], true);
      if (FS.inp && document.activeElement === FS.inp) insertion(x, y, width(v), o.frame[2]);
    }
  }
}
function findGo() {
  // FUN_00070516 / FUN_000705ca: both lowercased, StrStr: the first star in the list whose name has the words anywhere; none: the
  // form closes (with sndError there)
  const a = API(), G = a.G, UI = a.UI, t = FS.inp ? FS.inp.value.toLowerCase() : ''; closeFind(); toGalaxy();
  if (!t || !G) return;
  const st = G.stars.find(x => x.name.toLowerCase().includes(t)); if (!st) return;
  goStar(a, st.id);
}
function findDown(x, y) {
  const top = fsTop(), oy = top + 2, inR = (r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
  if (inR([9, 42 + oy, 36, 12])) return findGo();
  if (inR([49, 42 + oy, 36, 12])) return closeFind();
  if (FS.inp) FS.inp.focus(); paint();
}
function findStar() {
  const main = document.getElementById('main');
  if (!FS.inp) {
    const inp = FS.inp = document.createElement('input'); inp.className = 'palmfind'; inp.maxLength = 12; inp.setAttribute('aria-label', TL('Find:'));
    inp.addEventListener('input', () => paint()); inp.addEventListener('focus', () => paint()); inp.addEventListener('blur', () => paint());
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); findGo(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFind(); } });
    main.append(inp);
  }
  FS.inp.value = ''; FS.on = true; FS.inp.style.top = `calc(${fsTop() + 22}px * var(--pp))`;
  de.classList.add('palmform', 'palmfinding'); formRole(TL('Find A Star')); paint();
  setTimeout(() => { FS.inp.focus(); paint(); }, 30);
}
function closeFind() {
  if (!FS.on) return; FS.on = false; if (FS.inp) FS.inp.blur();
  formRole(null); de.classList.remove('palmform', 'palmfinding'); paint();
}
function showShipInfo(a, G, UI) { if (!PS.strip) return; PS.mode = UI.selFleet != null && (G.fleets.find(f => f.id === UI.selFleet) || {}).sat ? 'sats' : 'ships'; paint(); }
const dismantleLabel = () => { const a = API(), f = a && a.G && a.curFleet && a.curFleet(); return TL(f && f.scrap301 ? 'Don’t Dismantle Current Fleet' : 'Dismantle Current Fleet'); };
const evacuateLabel = () => { const a = API(), sid = a && a.G ? a.UI.sel : null; return sid != null && a.evacuateLabel ? TL(a.evacuateLabel(sid, 'Evacuate Planet')) : TL('Evacuate Planet'); };
// [label, action, feature, checked, ghosted, key]
T.menuLayout = {
  Game: [[tl('About Spaceward Ho!…'), () => pdOpen(PDF.about)], '-',
    [tl('New Game…'), () => { const a = API(); if (a.G && !a.G.over) { if (!palmAlert(2100, [], (b) => { if (b === 0) a.newGameDialog(); })) a.confirmBox(TL('Starting a new game will replace the current game. Are you sure?'), () => a.newGameDialog()); } else a.newGameDialog(); }, null, null, null, 'N'], '-',
    [tl('End Turn'), cmd((a) => a.doEndTurn()), null, null, null, 'T'], '-',
    [tl('Enemies and Allies…'), cmd((a) => a.openPlayers())], [tl('Rank History…'), () => pdOpen(PDF.ranks)], [tl('Preferences…'), cmd(() => openPalmPrefs())]],
  Ships: [[tl('Build Ships…'), gcmd(buildShips), null, null, null, 'B'], [tl('List All Fleets…'), cmd((a) => a.openFleetList())], [tl('Show Ship Info'), cmd(showShipInfo), null, null, null, 'S'], '-',
    [tl('Group Fleets…'), gcmd(groupFleets), null, null, null, 'G'], [dismantleLabel, gcmd((a, G, UI) => { const f = fleetCmd(a, G, UI, false); if (f) a.toggleScrapFleet(f); }), null, null, null, 'D'],
    [tl('Cancel Fleet Trip'), gcmd((a, G, UI) => { const f = fleetCmd(a, G, UI, true); if (f) { window.HO.cancelMove(G, f); a.draw(); a.renderPanel(); a.save(); } })], '-',
    [tl('Scrap Ship Types…'), gcmd((a) => a.openScrapTypes())], '-', [tl('Review Battle…'), gcmd(reviewBattle), null, null, null, 'R']],
  Galaxy: [[tl('List All Explored Stars…'), cmd((a) => a.openStarList()), null, null, null, 'L'],
    // (FUN_0003734e: Talt 1400 with no star, 1300 on another's; the questions Talt 2400, T.alert)
    [evacuateLabel, gcmd((a, G, UI) => { if (UI.sel == null) return palmAlert(1400); const st = G.stars[UI.sel]; if (st.owner !== a.ME) return palmAlert(1300, [st.name]); if (a.evacuateHere(st)) a.evacuateClick(UI.sel); }), null, null, null, 'E'], '-',
    [tl('Dip Into Savings…'), gcmd((a) => a.openDip())], '-',
    [tl('Give Money/Metal To…'), gcmd((a, G) => (G.players[a.ME].giftsThisTurn || 0) >= 3 ? sayAlert(G, 5) : anyoneAlive(a, G) && a.openGive())],
    [tl('Send Msg To…'), gcmd((a, G) => anyoneAlive(a, G) && a.openChat())], [tl('Surrender To…'), gcmd((a, G) => anyoneAlive(a, G) && a.openSurrender())], '-',
    [tl('AutoPlay…'), gcmd(() => openPalmAutoPlay()), null, null, null, 'A'], [tl('Play One Turn For Me'), gcmd((a) => a.playOneTurn()), null, null, null, 'U'], '-',
    [tl('Armageddon…'), gcmd(() => pdOpen(PDF.armageddon))]],
  Map: [[tl('Zoom In'), () => zoomStep(1), null, null, null, '+'], [tl('Zoom Out'), () => zoomStep(-1), null, null, null, '-'], '-',
    [tl('Center On Star'), cmd(centerOnStar), null, null, null, 'C'], '-', [tl('Find A Star…'), cmd(() => findStar()), null, null, null, 'F']],
};
// (the page's commands the Palm's own menus above already give, under the Palm's words: not again in the Ho! menu, layoutMenus)
T.covers = ['Game/New game…', 'Game/Auto-play this turn', 'Game/Auto play…', 'Game/Preferences…', 'Game/Rank history…',
  'Ships/Build ships at selected colony…', 'Ships/Review battle…', 'Ships/List all fleets…', 'Ships/#3', 'Ships/#4', 'Ships/Scrap ship types…',
  'Galaxy/Players and alliances…', 'Galaxy/List explored stars…', 'Galaxy/Give money or metal…', 'Galaxy/Send a message…', 'Galaxy/Dip into savings…',
  'Galaxy/#9', 'Galaxy/#10', 'View/Zoom in', 'View/Zoom out'];
T.leftoversIntoHo = () => true;
// Another version's own commands, which the Palm's menus haven't got, stand at the foot of its menus (until 1 Jan 2027 at the foot of the Ho! menu, which is for the remake's own things: Jake, 5 Dec 2026 and
// 1 Jan 2027). Each where there is room for it on the handheld's 160 lines. Under the Palm's own rules its menus stay as they were.
const XTRA = { Game: [], Ships: [], Galaxy: [], Map: [] }, XTRA_AT = { 'Next fleet': 'Ships', 'Fix spending': 'Galaxy', 'Compare players…': 'Game', 'Report window…': 'Game', 'Master Point List…': 'Game', 'Hall of Fame…': 'Game', 'Hall of Shame…': 'Game' };
const palmRules = () => { const a = API(); return !a || !a.G || a.G.rules === 'palm'; };
T.leftoverItem = (m, it) => {
  const at = typeof it[0] === 'string' && XTRA_AT[it[0]]; if (!at) return it;
  const L = XTRA[at], i = L.findIndex(x => x[3] === it[0]), mine = [() => TL(it[0]), () => it[1](), it[2], it[0]]; if (i < 0) L.push(mine); else L[i] = mine;
  const c = it.slice(); c[2] = () => palmRules() && (!it[2] || it[2]()); return c;
};
const withXtra = (name, items) => { if (palmRules()) return items; const L = XTRA[name].filter(x => !x[2] || x[2]()).map(x => [x[0], x[1]]); return L.length ? items.concat(['-'], L) : items; };
T.keyName = (k) => '/' + k; // (the Graffiti command stroke, then the letter)
// Creation's own menu bar, MBAR 1300 (tFRM 1200's menu; FUN_00039980): one menu, Game, with About Spaceward Ho!… (FUN_000399f6: About,
// a separator, Rank History… (FUN_00039a66) and Preferences… (FUN_00039ad0); its bounds MBAR 1300's own (6, 14, 122, 38). (Seen on the
// emulator 22 Dec 2026, pixel for pixel.) Preferences is the page's window: Creation's, parked unseen while it is up, comes back after.
const CREATION_MENU = { Game: [[tl('About Spaceward Ho!…'), () => pdOpen(PDF.about)], '-', [tl('Rank History…'), () => pdOpen(PDF.ranks)], [tl('Preferences…'), () => creationPrefs()]] };
function creationPrefs() {
  const a = API(), UI = a.UI, back = UI.modal, onClose = UI.onClose; if (!back) return;
  back.style.display = 'none'; UI.modal = null; UI.onClose = null; CR.away = true; openPalmPrefs();
  if (PS.form !== 'prefs') de.classList.remove('palmform', 'palmcreation'); // (no game yet: the page's own Preferences, seen as it is)
  const t = setInterval(() => { if (UI.modal || PS.form === 'prefs') return; clearInterval(t); CR.away = false; if (!back.isConnected) return; back.style.display = ''; UI.modal = back; UI.onClose = onClose; if (CR.f) { PS.form = 'creation'; paint(); } }, 100);
}
const MENUS = () => { const L = PS.form === 'creation' ? CREATION_MENU : T.menuLayout; return Object.keys(L).map(name => ({ name, items: L === T.menuLayout ? withXtra(name, L[name]) : L[name] })); };
// (the MBAR's items end in three full stops, "...", not the font's "…": seen on the emulator 22 Dec 2026)
const itemText = (it) => String(typeof it[0] === 'function' ? it[0]() : it[0]).replace(/\u2026/g, '...');
const HOUI_LANG = () => (window.HOUI && window.HOUI.lang) || 'en';
function menuGeom() {
  const SW = PS.form === 'creation' ? 160 : PS.W, ms = MENUS(), all = ms.reduce((n, m) => n + width(TL(m.name), true), 0), gap = Math.max(3, Math.min(7, Math.floor((SW - 13 - all) / Math.max(1, ms.length - 1)))); let x = 9; // (7 apart, as the program's; closer where a language's names wouldn't fit)
  return ms.map((m) => {
    const t = TL(m.name), w = width(t, true), g = { name: m.name, text: t, x, w, items: m.items };
    x += w + gap;
    const keyed = m.items.some(it => it !== '-' && it[5]);
    const counted = m.items.filter(it => it !== '-' && !(m.name === 'Game' && it === m.items[0]));
    const maxW = Math.max(...counted.map(it => width(itemText(it), true)), ...m.items.filter(it => it !== '-').map(it => width(itemText(it), true) - 30));
    const outer = Math.min(158, maxW + (keyed ? 35 : 18));
    g.dx = Math.max(0, Math.min(g.x - 4 - 2, SW - 1 - outer)); g.dw = outer;
    // CONFIRMED (22 Dec 2026): each pull-down's bounds are the MBAR's (MBAR 1000, the Galaxy form's, and 1300, Creation's: x, y 14,
    // width, height; MENU_BOUNDS); the frame is drawn outside them (drawMenus), the items' words from x + 3. A language whose words
    // are wider than the English bounds widens them (the remake's reckoning above).
    const B0 = (PS.form === 'creation' ? MENU_BOUNDS_1300 : MENU_BOUNDS_1000)[m.name];
    if (B0) { const w = Math.min(SW - 2 - B0[0], m.items.length > (T.menuLayout[m.name] || []).length ? Math.max(B0[1], outer - 2) /* (with another version's commands at its foot) */ : m.items.every(it => it === '-' || itemText(it) === itemText(it).replace(/\u2026/g, '...')) || HOUI_LANG() === 'en' ? B0[1] : Math.max(B0[1], outer - 2)); g.dx = B0[0] - 1; g.dw = w + 2; }
    let y = 14; g.rows = m.items.map(it => { const r = { it, y, h: it === '-' ? 5 : 11 }; y += r.h; return r; }); g.dh = y - 14;
    return g;
  });
}
// the pull-downs' bounds, [x, width] (y 14; the height is the items'), from the program's MBAR resources (1000: Game, Ships, Galaxy,
// Map; 1300: Creation's Game)
const MENU_BOUNDS_1000 = { Game: [6, 122], Ships: [4, 154], Galaxy: [7, 151], Map: [50, 108] }, MENU_BOUNDS_1300 = { Game: [6, 122] };
const PM = { open: false, m: 0, hi: -1 };
function drawMenus() {
  if (!PM.open) return;
  const gs = menuGeom(), g = gs[PM.m];
  if (PS.log) PS.log = PS.log.filter(t => t.y > 14 && (t.y > 14 + g.dh || t.x + t.w < g.dx || t.x > g.dx + g.dw));
  // the bar
  const RW = BX ? 160 : PS.W; // (a grown screen: the bar as wide as it; Creation's as wide as the form)
  // (the bar's rounded corners and its shadow's ends are white, the map not showing through: seen on the emulator 22 Dec 2026)
  fill(0, 0, RW, 14, WHITE); fill(0, 14, 2, 1, WHITE); fill(RW - 2, 14, 2, 1, WHITE); // (and row 14's ends: the emulator)
  fill(1, 1, RW - 3, 12, WHITE); fill(1, 0, RW - 3, 1, BLACK); fill(1, 13, RW - 2, 1, BLACK); fill(0, 1, 1, 12, BLACK); fill(RW - 2, 1, 1, 12, BLACK); fill(RW - 1, 2, 1, 11, BLACK);
  fill(2, 14, RW - 4, 1, BLACK); // (the bar's shadow under it: hidden by the map on the main screen, seen over the Creation's title rule)
  gs.forEach((t, i) => { if (i === PM.m) fill(t.x - 4, 1, t.w + 7, 12, PUSHED); text(t.text, t.x, 1, i === PM.m ? WHITE : BLACK, true); });
  // the menu
  const L = g.dx, R = g.dx + g.dw - 1, B = 14 + g.dh;
  // CONFIRMED (seen on the emulator 22 Dec 2026, Palm OS 4.1): a white margin of 1 round it all from row 15; the
  // frame: left at x - 1 (rows 14 to B - 1), right at x + w (14 to B), the foot at B from x to x + w (its left corner white);
  // the shadow: x + w + 1, rows 15 to B - 1, and row B + 1 from x + 1 to x + w - 1
  fill(L - 1, 15, R - L + 4, g.dh + 3, WHITE);
  fill(L + 1, 14, R - L - 1, g.dh, WHITE); fill(L, 14, 1, g.dh, BLACK); fill(R, 14, 1, g.dh + 1, BLACK); fill(L + 1, B, R - L, 1, BLACK); fill(R + 1, 15, 1, g.dh - 1, BLACK); fill(L + 2, B + 1, R - L - 2, 1, BLACK);
  // the shortcuts' column: R - 12 - the menu's widest shortcut letter, each "✓" + letter from there (seen on the emulator 22 Dec 2026:
  // Galaxy, L E A U, at 139; Ships, B S G D R, at 138; Map, + - C F, at 140)
  const kw = Math.max(0, ...g.rows.filter(r => r.it !== '-' && r.it[5]).map(r => width(r.it[5], true)));
  g.rows.forEach((r, i) => {
    if (r.it === '-') { for (let x = L + 1 + ((L + 1) & 1); x < R; x += 2) px(x, r.y + 2, BLACK); return; } // (the dots on even x: the emulator, 22 Dec 2026)
    const on = i === PM.hi, c = on ? WHITE : BLACK;
    if (on) fill(L + 1, r.y, R - L - 1, 11, PUSHED);
    text(itemText(r.it), L + 4, r.y, c, true, r.it[5] ? R - 18 - kw - L : R - L - 6); // (short of its shortcut: only another language's words are cut)
    if (r.it[5]) text('\u0016' + r.it[5], R - 12 - kw, r.y, c, true);
  });
}
function menuHit(x, y) {
  const gs = menuGeom(), g = gs[PM.m];
  if (y >= 0 && y <= 13) { const t = gs.findIndex(t => x >= t.x - 4 && x <= t.x + t.w + 2); return { title: t }; }
  if (x > g.dx && x < g.dx + g.dw - 1 && y >= 14 && y < 14 + g.dh) { const i = g.rows.findIndex(r => y >= r.y && y < r.y + r.h); return { item: i >= 0 && g.rows[i].it !== '-' ? i : -1 }; }
  return null;
}
// (FUN_00068422: the $ and History forms have no menu bar: the silkscreen's Menu goes to the Galaxy form, FrmGotoForm 1400, and posts
// the key again, so the Galaxy's menu opens there; Find's OK, 3802, goes to the Galaxy form too)
function toGalaxy() { if (PS.form !== '$' && PS.form !== 'H') return; setForm('G'); const a = API(); if (a && a.G) a.renderPanel(); }
function openMenu(on) { if (on) toGalaxy(); PM.open = on; PM.hi = -1; de.classList.toggle('palmmenuopen', on); paint(); }
function runItem(g, i) { const it = g.rows[i].it; openMenu(false); const a = API(); (a && a.guard ? a.guard(it[1]) : it[1])(); }
function buildMenuParts() {
  const bar = document.getElementById('menubar'); if (!bar || bar.querySelector('.palmmenu')) return;
  const b = document.createElement('button'); b.className = 'mbtn palmmenu'; b.textContent = TL('Menu'); b.setAttribute('aria-label', TL('Menu') + ': Game, Ships, Galaxy, Map');
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!ON()) return; openMenu(!PM.open); });
  const logo = bar.querySelector('.menu') || bar.firstChild; if (logo && logo.nextSibling) bar.insertBefore(b, logo.nextSibling); else bar.append(b);
  const main = document.getElementById('main'), hit = document.createElement('div'); hit.className = 'palmmenuhit';
  const at = (e) => { const r = main.getBoundingClientRect(), b = PS.form === 'creation' ? formBox() : null; return [Math.floor((e.clientX - r.left) / PS.s) - (b ? b.x : 0), Math.floor((e.clientY - r.top) / PS.s) - (b ? b.y : 0)]; };
  hit.addEventListener('pointermove', (e) => { const h = menuHit(...at(e)); if (!h) return; if (h.title != null && h.title >= 0 && h.title !== PM.m) { PM.m = h.title; PM.hi = -1; paint(); } else if (h.item != null && h.item !== PM.hi) { PM.hi = h.item; paint(); } });
  hit.addEventListener('click', (e) => { const h = menuHit(...at(e)); if (!h) return openMenu(false); if (h.title != null) { if (h.title >= 0) { PM.m = h.title; PM.hi = -1; paint(); } return; } if (h.item >= 0) runItem(menuGeom()[PM.m], h.item); });
  main.append(hit);
  // (a mouse at the screen's top edge opens the menu, as the Amiga's does)
  let edge = null;
  main.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || PM.open || !ON()) return; const [, y] = at(e); if (y <= 1) { if (!edge) edge = setTimeout(() => { edge = null; if (!PM.open) openMenu(true); }, 300); } else if (edge) { clearTimeout(edge); edge = null; } });
  document.addEventListener('keydown', (e) => {
    if (!ON()) return;
    if (PM.open && e.key === 'Escape') { openMenu(false); e.preventDefault(); return; }
    if (PM.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { PM.m = (PM.m + (e.key === 'ArrowRight' ? 1 : MENUS().length - 1)) % MENUS().length; PM.hi = -1; paint(); e.preventDefault(); return; }
    if (PM.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const g = menuGeom()[PM.m], n = g.rows.length; let i = PM.hi; for (let k = 0; k < n; k++) { i = (i + (e.key === 'ArrowDown' ? 1 : n - 1) + n) % n; if (g.rows[i].it !== '-') break; } PM.hi = i; paint(); e.preventDefault(); return; }
    if (PM.open && e.key === 'Enter' && PM.hi >= 0) { runItem(menuGeom()[PM.m], PM.hi); e.preventDefault(); return; }
    if (e.altKey || e.repeat || (e.shiftKey && API() && !API().Prefs.shiftKeys) || !(e.shiftKey ? !e.ctrlKey && !e.metaKey : e.ctrlKey !== e.metaKey) || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; // (Shift too, as in every skin: 9 Dec 2026)
    const a = API(); if (!a || !a.G || a.UI.modal) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : null; if (!k) return;
    for (const g of menuGeom()) { const i = g.rows.findIndex(r => r.it !== '-' && r.it[5] === (k === '=' ? '+' : k)); if (i >= 0) { e.preventDefault(); runItem(g, i); return; } }
  });
}

// ---------- the hooks ----------
// the page's windows a Palm form takes the place of on the Palm screen (Build Ships)
const prevWindow = T.window;
// the battle screen: the Palm's own, with modern conveniences too (the page's battle window has no room on this screen)
const prevBattleWindow = T.battleWindow;
const palmBattleWindow = (b, k) => openPalmBattle(b, k);
Object.defineProperty(T, 'battleWindow', { configurable: true, get: () => (ON() && API() && API().G ? palmBattleWindow : prevBattleWindow) });
Object.defineProperty(T, 'battleWindowAlways', { configurable: true, get: () => ON() });
T.window = (name, ...args) => (name === 'armageddon' && ON() && API() && API().G && !PD.on ? pdOpen(PDF.armageddon) : ['dip', 'give', 'chat', 'surrender'].includes(name) && ON() && API() && API().G && !PD.on ? (pdOpen(PDF[name]), true) /* (the page's own call ran inside: shown, or its toast) */ : (name === 'fleets' || name === 'stars') && ON() && API() && API().G ? pdOpen(Object.assign({}, PDF.list, { mode: name })) : name === 'players' && ON() && API() && API().G && window.HO.feature(API().G, 'alliances') ? pdOpen(PDF.players) : name === 'rank' && ON() && API() && API().G && args[2] && args[2].NS && args[2].NS.when === 'rank' ? pdOpen(Object.assign({}, PDF.congrats, { rank: args[0], helpers: args[2] })) : name === 'radical' && ON() && API() && API().G ? pdOpen(PDF.radical) : name === 'types' && ON() && API() && API().G && window.HO.rules(API().G).flagScrapDesign ? pdOpen(PDF.types) : name === 'build' && ON() && API() && API().G ? openPalmBuild(args[0]) : name === 'group' && ON() && API() && API().G && window.HO.rules(API().G).pileMove ? openPalmOrganize(args[0]) : prevWindow ? prevWindow(name, ...args) : false);
const prevYouWon = T.youWonLayout;
T.youWonLayout = (kind, Y, done) => (ON() && API() && API().G ? pdOpen(Object.assign({}, PDF.gameover, { kind, Y, after: done })) : prevYouWon ? prevYouWon(kind, Y, done) : false);
// the New Game window: on the Palm screen, Creation over it (the page's window unseen behind)
// (FUN_00034d08: a second tap on the same star within 100 ticks opens Build Ships only on your own colony, after Talt 1200's check;
// a star not yours does nothing, no battle replay)
const prevStarDbl = T.starDbl;
T.starDbl = (sid) => { if (!ON()) return prevStarDbl ? prevStarDbl(sid) : false; const a = API(); if (a && a.G && a.G.stars[sid].owner === a.ME && !a.G.over && !outAlert(a)) a.openBuild(sid); return true; };
const prevNewGame = T.newGame;
T.newGame = (f, ctx) => { if (prevNewGame) prevNewGame(f, ctx); if (ON() && !palmSplash(() => { if (f.isConnected && ON()) openCreation(f); })) openCreation(f); };
// the start-up (FUN_0007a8ae): the splash, once a page load; its OK goes to the loaded game's Galaxy, or with no saved game to Creation
let splashDone = false;
// (the splash put away: kept in the browser, and only while the conveniences are on, the game's or, with none open, the New Game window's own tick)
const spOff = () => { try { return localStorage.getItem('ho5.palm.nosplash') === '1'; } catch (e) { return false; } };
const spModern = () => { const a = API(); if (a && a.G) return !!(a.modern && a.modern()); try { return localStorage.getItem('ho5.modern') === '1'; } catch (e) { return false; } };
const spLines = () => { const w = TL('This copy is registered to %s').replace('%s', palmLicensee()), L = wrapWords(w, 107); return spModern() && L.length > 2 ? [L[0], L.slice(1).join(' ')] : null; }; // (its third line is the box's: then the second runs the form's whole width)
function palmSplash(then) { if (splashDone || !ON() || PD.on) return false; splashDone = true; if (spOff() && spModern()) return false; return pdOpen(Object.assign({}, PDF.about, { after: then || null })); }
T.colonyList = true; // (the $ screen lists the colonies in the player's own list, FUN_00048e7a: Acamar before Akworld in a game where they are stars 25 and 2; seen in CloudPilot, 24 Dec 2026)
const prevLoaded = T.gameLoaded;
T.gameLoaded = (resumed) => { if (prevLoaded) prevLoaded(resumed); if (!resumed) palmSplash(); };
// The page's bar controls, unseen, over the $ form's drawn bars (so a drag is the page's, with the Palm's rules)
const prevPanel = T.panel;
T.panel = (panel, B) => {
  if (prevPanel) prevPanel(panel, B);
  if (!ON() || PS.form !== '$') return;
  const a = API(); if (!a || !a.G) return;
  B.budget.classList.add('palmbars', 'palmbudget'); B.tech.classList.add('palmbars', 'palmtechbars');
  const rows = moneyRows(a, a.G, a.ME), BW = MBW();
  const place = (box, ents) => [...box.querySelectorAll('.barrow')].forEach((row, i) => {
    const r = rows.find(q => ents[i] && q.key === ents[i].key);
    if (!r || r.y + 10 > PS.H - 4) { row.style.display = 'none'; return; }
    row.style.cssText = `position:absolute;left:0;top:calc(${r.y}px * var(--pp));width:calc(${52 + BW}px * var(--pp));height:calc(10px * var(--pp));margin:0;padding:0`;
    const t = row.querySelector('.track'); if (t) t.style.cssText = `position:absolute;left:calc(52px * var(--pp));top:0;width:calc(${BW}px * var(--pp));height:calc(10px * var(--pp));margin:0`;
  });
  if (PS.tab === 'tech') place(B.tech, B.tents); else place(B.budget, B.ents);
  // (Tab goes by the page's order: the rows put in the order they are seen, Savings before Tech)
  const box = PS.tab === 'tech' ? B.tech : B.budget, top = (r) => (r.style.display === 'none' ? 1e6 : parseFloat((/top:\s*calc\((-?[\d.]+)px/.exec(r.style.cssText) || [])[1])), R = [...box.querySelectorAll('.barrow')], O = R.slice().sort((p, q) => top(p) - top(q));
  if (O.some((r, i) => r !== R[i])) O.forEach(r => r.parentNode.append(r));
  if (!panel._palmPaint) { panel._palmPaint = true; ['pointermove', 'pointerup', 'pointerdown'].forEach(t => panel.addEventListener(t, () => requestAnimationFrame(paint))); }
  requestAnimationFrame(paint);
};

const prevPage = T.page;
T.page = (doc) => { if (prevPage) prevPage(doc); buildScreen(); buildMenuParts(); setScale(); };
T.drawStar = (cx, o) => (ON() ? drawStarPalm(cx, o) : false);
T.drawFleets = (cx, o) => (ON() ? drawFleetsPalm(cx, o) : null);
// Your fleets' orders (FUN_0003c51c; the line FUN_0003cc4c, the label FUN_0003cad2): drawn after the stars (T.routesOver), your own fleets only, nothing for others' and no picture for a fleet between
// stars. A leg is one 1-pixel dash a turn (n = ceil(distance / the slowest's speed)), each dash's inner ends pulled in 4 pixels (an
// 8-pixel gap between dashes, none at the stars), from the star's point (its box's centre; at zoom 3 one past the dot's). The first
// leg shows only the dashes still to fly (+0x92, the turns left; -1, a fleet that can't reach its next stop, draws the whole leg), and of
// those the first trunc(fuel / (distance / n)) in the route's colour and the rest in black (0xE7); the fuel is the range less +0x7a, the
// distance flown since the last refuel, which grows only on arrival, so in flight it is the fuel at the leg's start (f.fuel; under
// rules that take the leg at departure, plus the leg); later legs all of them. White (entry 5), the selected fleet's in entry 15
// (#00FF99), each of its legs with its distance bold, white on black (a box (x - 2, y - 2, w + 4, 15), corner 5) off the leg's middle.
function palmLine(cx, x1, y1, x2, y2, c) { // (Palm OS's: whole numbers, one step at a time)
  if (Math.abs(y2 - y1) > Math.abs(x2 - x1) ? y1 > y2 : x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1]; // (from the left, a steep one from the top)
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), sx = x2 < x1 ? -1 : 1, sy = y2 < y1 ? -1 : 1, steep = dy > dx, n = steep ? dy : dx, m = steep ? dx : dy;
  cx.fillStyle = css(c); let x = x1, y = y1, e = 2 * m - n;
  for (let i = 0; i <= n; i++) { cx.fillRect(x, y, 1, 1); if (e >= 0) { if (steep) x += sx; else y += sy; e -= 2 * n; } if (steep) y += sy; else x += sx; e += 2 * m; }
}
function palmRoutes(cx, o) {
  const a = API(), G = o.G, H = window.HO, z = zoomOf(o.view), UI = a.UI, pt = (sid) => { const st = G.stars[sid]; return [mapPt(o.sx(st.x), st.x, o.view) + (z < 5 ? 1 : 0), mapPt(o.sy(st.y), st.y, o.view) + (z < 5 ? 1 : 0)]; };
  for (const f of G.fleets) {
    if (f.owner !== o.ME) continue;
    const first = f.to != null ? [f.from, f.to] : f.dest != null ? [f.star, f.dest] : null; if (!first) continue;
    const legs = [first]; let at = first[1]; for (const sid of f.path || []) { legs.push([at, sid]); at = sid; }
    const sel = f.id === UI.selFleet, col = sel ? entry(15) : entry(5), sp = H.fleetSpeed(G, f) || 1;
    legs.forEach(([u, v], li) => {
      const dist = H.starDist(G, u, v), n = Math.max(1, Math.ceil(dist / sp - 1e-9)), [x1, y1] = pt(u), [x2, y2] = pt(v), L = Math.trunc(Math.hypot(x2 - x1, y2 - y1)) || 1, gap = Math.trunc(40000 / L);
      let from = 0, k = n;
      if (li === 0) { if (f.to != null) from = n - Math.max(0, Math.ceil((dist - (f.prog || 0)) / sp - 1e-9)); k = from + Math.trunc(((f.fuel || 0) + (f.to != null && f.legFuel == null ? (f.dist || dist) : 0)) / (dist / n) + 1e-9); }
      for (let i = from; i < n; i++) {
        // (its own sums, in ten-thousandths of the leg)
        const s0 = Math.trunc(10000 * (n - i) / n) - (i > 0 ? gap : 0), s1 = Math.trunc(10000 * (n - i - 1) / n) + (i < n - 1 ? gap : 0), at = (p, q, s) => Math.trunc((q * (10000 - s) + p * s) / 10000);
        palmLine(cx, at(x1, x2, s0), at(y1, y2, s0), at(x1, x2, s1), at(y1, y2, s1), i < k ? col : BLACK);
      }
      if (sel) routeLabel(cx, { // (each leg's number right after its line: the next leg's line crosses it)
        d: String(Math.round(dist)), mx: Math.trunc((x1 + x2) / 2), my: Math.trunc((y1 + y2) / 2), dx: x2 - x1, dy: y2 - y1 });
    });
  }
}
function routeLabel(cx, l) {
  const w = width(l.d, true); let tx = Math.trunc(l.dx * l.dy >= 0 ? l.mx + 5 : l.mx - 5 - w), ty = Math.trunc(l.my - 5); // (FUN_0003cad2, 0x3cb7c-0x3cb92)
  // (kept inside the map's edges, 143 and 135 on the handheld; on a grown screen they are where the grown map's are, and a leg whose middle is off the map has no
  // number, where the handheld's sat at the edge as the map moved: Jake, 31 Dec 2026)
  if (PS.grow && (l.mx < 0 || l.mx >= MW() || l.my < 0 || l.my >= 135 + DY)) return;
  if (tx > 143 + DX) tx = 138 + DX; if (ty >= 135 + DY) ty = 134 + DY;
  cx.fillStyle = css(BLACK); for (let j = 0; j < 15; j++) { const n = j < 2 ? 2 - j : j > 12 ? j - 12 : 0; cx.fillRect(tx - 2 + n, ty - 2 + j, w + 4 - 2 * n, 1); }
  cxText(cx, l.d, tx, ty, WHITE, true);
}
// The route while a fleet is dragged (FUN_0003cffa, from FUN_00034d08): each leg of the planned path a 1-pixel line star to star, in
// entry 5 (white) or, when the path's +0x3a is 0, entry 4 (red), each leg's distance labelled as the orders' are (FUN_0003cad2). +0x3a
// is the route finder's (FUN_0004c22c, read 16 Dec 2026): 0 in the record it builds, 1 when the stars are nearer than 3, the hop is in
// range or a route through stars was found; else the direct leg with 0: the out-of-reach case. With no star under the pen, or the pen
// back on the fleet's star, the drag loop (FUN_00034d08's, 0x3478c on) redraws the map and clears both path records: no line at all.
// The ends' clamps inside the map are not drawn (the canvas's own edge clips).
const prevDragRoute = T.dragRoute;
T.dragRoute = (cx, d) => {
  if (!ON()) return prevDragRoute ? prevDragRoute(cx, d) : false;
  if (!d.star) return true;
  const col = d.ok ? entry(5) : entry(4);
  const pts = d.legs && d.legs.length > 1 ? d.legs : [{ x: d.x1, y: d.y1 }, { x: d.x2, y: d.y2, dist: d.dist }];
  for (let i = 1; i < pts.length; i++) palmLine(cx, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, col);
  if (d.star) for (let i = 1; i < pts.length; i++) if (pts[i].dist != null) routeLabel(cx, { d: String(pts[i].dist), mx: Math.trunc((pts[i - 1].x + pts[i].x) / 2), my: Math.trunc((pts[i - 1].y + pts[i].y) / 2), dx: pts[i].x - pts[i - 1].x, dy: pts[i].y - pts[i - 1].y });
  return true;
};
const prevFleetPaths = T.fleetPaths, prevRoutes = T.routes, prevTransit = T.transitDots;
T.fleetPaths = (cx, o) => (ON() ? palmRoutes(cx, o) : prevFleetPaths && prevFleetPaths(cx, o));
Object.defineProperty(T, 'routes', { configurable: true, get: () => (ON() ? false : prevRoutes) });
const prevOver = T.routesOver;
Object.defineProperty(T, 'routesOver', { configurable: true, get: () => (ON() ? true : prevOver) });
Object.defineProperty(T, 'transitDots', { configurable: true, get: () => (ON() ? false : prevTransit) });
// (an ally's halo: drawn by drawStarPalm on the Palm screen; elsewhere where the page puts it)
T.allyAt = ({ x, y, view }) => { if (ON()) return null; const ps = Math.max(18, Math.min(52, view.s * 0.9)); return { x: x - ps * 0.85, y: y - ps * 0.85, w: ps * 1.7, h: ps * 1.7, small: ps < 24 }; };
T.mapPixel = () => (ON() ? [PS.s, PS.s] : null);
T.mapBg = '#000';
T.bgStars = false;
T.mapFont = (n) => (ON() ? '11px "Palm OS"' : null);
T.mapSmooth = () => (ON() ? false : null);
// The map's zoom (FUN_00035cca, Map > Zoom In / Zoom Out, MBAR 1000's 10100 and 10101): 3, 6 or 12, a star at the map's origin plus its
// position (star +0x1c, +0x1e: tenths of a light year) x zoom / 10 (FUN_0003a2ac). The remake's unit is 2 light years (js/rules-original.js
// LY_PER_UNIT), so a unit is 2 x zoom Palm pixels: 6, 12 or 24. At 3 the stars are squares, from 5 pictures, from 9 with names
// (FUN_000128e8). The first view: zoom 12 (the captures' names) on your home (FUN_000696ba: your home's box at (66, 75), T.fitView).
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
  // (FUN_000696ba, FUN_0003d3f2: zoom 12, the origin 70 - trunc(x10 x 12 / 10), 79 - ...: your home's box at (66, 75), its centre (76, 85),
  // as capture 012's Hadar; the clamp, FUN_0003d354, never bites there)
  v.s = 24; v.ox = 76 - palmAt(home.x, 12); v.oy = 85 - palmAt(home.y, 12);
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
// a new turn: its reports go into the history; with Jump To History on (the Preferences' 3205), the Message History opens at the year
// The turn's busy box (FUN_0002d7c4: centred in the form, erased in entry 1, Palm OS's dialog frame 0x302 and the words in boldFont,
// both entry 20): " Processing Turn…" (tSTL 1001.8 and 0x18, FUN_0002d6ec) at each End Turn, " Calculating Turn…" (1001.7,
// FUN_0002d758) while the computer plays your turn (Auto Play); End Turn holds it until 2 seconds from its start (0x2d39e-0x2d3b6,
// TimGetTicks against 2 x SysTicksPerSecond), then FUN_0002d68a, then the form is redrawn. (The Palm holds " Calculating Turn…" 2
// seconds too, 0x2d250; the page's Auto Play runs its turns back to back, so here that box stays up while the run goes on.)
const BUSY = { t: null, at: 0 };
// (for those 2 seconds the program is in its loop and answers nothing, FUN_0002d286: a second tap on E must not end another turn before this one's reports are shown.
// What Palm OS does with a tap that waited isn't in the program, and wasn't tried. While Auto Play runs, E's "A" still stops it.)
for (const t of ['pointerdown', 'mousedown', 'touchstart', 'click', 'dblclick']) document.addEventListener(t, (e) => {
  if (!BUSY.t || BUSY.auto || !ON() || !e.target.closest || !e.target.closest('#main, #msg') || e.target.closest('.scrim')) return;
  e.stopImmediatePropagation(); if (t !== 'touchstart') e.preventDefault();
}, { capture: true, passive: t === 'touchstart' });
function busyOver() {
  de.classList.toggle('palmbusy', !!BUSY.t && ON());
  if (!BUSY.t || !ON() || !fb) return;
  const s = BUSY.t, tw = width(s, true), x = Math.trunc((PS.W - tw) / 2) - 4, y = Math.trunc((PS.H - 11) / 2) - 4, w = tw + 8, h = 11 + 8;
  fill(x, y, w, h, entry(1)); bareFrame(x, y, w, h, entry(20)); text(s, x + 4, y + 4, entry(20), true);
  fbCtx.putImageData(img, 0, 0);
}
// the licensee (Jake's rule, as js/skins/w95/screen.js licensee95): the signed-in account's display name, else the name this browser
// kept from it, else the New Game name; never an e-mail address
function palmLicensee() {
  const ls = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const own = (n, u) => !!n && !/@/.test(n) && n !== 'Guest' && n !== 'Signed in' && (!u || n !== u.email);
  const C = window.HOCLOUD, u = C && C.user; let name = '';
  if (u) { if (!u.anonymous && own(u.name, u)) name = u.name; } else if (!(C && C.known) && own(ls('ho5.cloud.name'))) name = ls('ho5.cloud.name');
  return name || ls('ho5.name');
}
// a player's surrender as the Palm keeps it (+0x8c): -1 none, the player count for no one, else the player's number
const palmSurr = (G, pid) => { const t = G.players[pid].surrenderTo; return t == null ? -1 : t === -1 ? G.players.length : t; };
// Play One Turn For Me (FUN_0002d14a, the menu's 0x4ba; js/skins/classic/ui.js playOneTurn): " Calculating Turn…" for 2 seconds while
// the computer plans, the turn not ended; asked again in the same turn, Talt 2300 "The computer has already calculated your move for
// this turn." (the program's string; both seen on the emulator 22 Dec 2026)
T.calculating = () => { if (!ON()) return; const at = Date.now(); BUSY.t = TL(' Calculating Turn\u2026'); BUSY.at = at; BUSY.auto = false; busyOver(); setTimeout(() => { if (BUSY.at === at) { BUSY.t = null; paint(); } }, 2000); };
T.onePlanned = () => palmAlert(2300, [TL('The computer has already calculated your move for this turn.')]);
const prevBusy = T.busy;
T.busy = (on) => {
  if (ON()) {
    // (" Calculating Turn…" only while the computer plays your turn, FUN_0002d14a's test of +0x20e: "Just End My Turns" shows
    // " Processing Turn…" alone; seen on the emulator 22 Dec 2026)
    if (on) { const a = API(), mine = a && a.G && a.G.players[a.ME]; BUSY.t = TL(autoOn() && mine && mine.auto ? ' Calculating Turn\u2026' : ' Processing Turn\u2026'); BUSY.at = Date.now(); BUSY.auto = autoOn(); busyOver(); }
    else if (BUSY.auto) interesting(); // (the box stays while the run goes on: cleared when E's "A" goes)
    else { const at = BUSY.at; setTimeout(() => { if (BUSY.t && BUSY.at === at) { BUSY.t = null; paint(); } }, 2600); } // (a turn that failed: no afterTurn)
  }
  if (prevBusy) prevBusy(on);
};
// FUN_0002d68a: after a turn in which one of your reports was 1075 (you were eliminated), 1076 (someone won), 1077 (your ally won),
// 1078 (you won), 1106 / 1107 (you surrendered) or 1129 (your alliance wins next turn) (document +4, set at 0x4776e): Auto Play off,
// and with Jump To History off Talt 2600, OK or Show (button 1: the Message History)
function interesting() {
  const a = API(); if (!a || !a.G) return;
  const p = a.G.players[a.ME], hit = (p && p.inbox || []).some(m => [1075, 1076, 1077, 1078, 1106, 1107, 1129].includes(msgNo(m)));
  if (!hit) return;
  const stop = document.getElementById('autostop'); if (stop) stop.click();
  if (a.Prefs && a.Prefs.jumpHistory === false) palmAlert(2600, [], (b) => { if (b === 1) { setForm('H'); a.renderPanel(); } });
}
const prevAfterTurn = T.afterTurn;
T.afterTurn = (go) => {
  const a = API();
  if (!(ON() && a && a.G)) return prevAfterTurn ? prevAfterTurn(go) : go();
  const rest = Math.max(0, 2000 - (Date.now() - BUSY.at));
  setTimeout(() => {
    BUSY.t = null; keepHistory(a);
    if (!a.Prefs || a.Prefs.jumpHistory !== false) setForm('H');
    interesting(); paint();
    return prevAfterTurn ? prevAfterTurn(go) : go();
  }, BUSY.t ? rest : 0);
};
const prevAfterDraw = T.afterDraw;
T.afterDraw = () => { if (prevAfterDraw) prevAfterDraw(); paint(); };
})();
