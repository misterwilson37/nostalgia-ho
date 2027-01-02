// Spaceward Ho! web remake — the DOS 2.0 skin (see js/skins.js)
//
// The 1993 DOS version's art, sounds and Windows-3.1-style look on top of
// the classic skin's page: this file only says which of the DOS pictures
// and sounds to use where (window.HOTHEME, read by js/skins/classic/ui.js),
// then loads the classic skin. The pictures and sounds come from the DOS
// game's HOCOLOR.PRS and HO.PRS (tools/extract/dos.py). Where they go is
// read from the Windows 3.1 build of the same game (WINHO.EXE; the
// function names below are from its decompile). Anything the DOS game has
// no picture for (the Original rules' extra ship types, …) is drawn as in
// the classic skin.
//
// The DOS pictures are 256-colour icons: a planet's picture already
// includes its owner's hat or face, so there is no separate hat.
(function () {
'use strict';
const P = 'dos:';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- Stand-ins (window.HOFILL, for this skin and those built on it) ----
// A picture this skin's version hasn't got comes from the nearest later
// version that has it, filtered to look like this one
// (tools/skins/fill_art.py), in the skin's sprites/fill/ as
// <version>-<name> (fill/mac4-p2263 is 4.0.5's p2263). A skin has at most
// one stand-in for each name, so the order of VERSIONS doesn't matter.
const VERSIONS = ['mac12', 'mac2', 'mac2c', 'mac3', 'mac3c', 'mac4', 'mac4c', 'w95', 'classic'];
const fillNames = (name) => VERSIONS.map(v => 'fill/' + v + '-' + name);
// the skin's own picture (P + name), else its stand-in, else null
function fillPic(IMG, name) {
  for (const n of [name].concat(fillNames(name))) if (IMG[P + n]) return P + n;
  return null;
}
// 3.0.1's report pictures (GetIconID @161216: by report template, STR# 1000),
// matched by the text: an icon number, 'own' (your own planet) or null.
// 3161 (the scroll) is for chat. (js/skins/mac3 shows these in 3.0.1.)
const ICONS301 = [
  [/Radical researchers|mining consortium|weather patterns|ship technicians|black and white to colou?r|hardware problems|already are running in colou?r/, 3105],
  [/not receiving sufficient funds|not spending any money on (technology|research)|Ship money is being used|no money to spend|borrow more ship money|enough money! You.re neglecting/, 4013],
  [/never become profitable|computer bug/, 3112],
  [/baby boom/i, 4017],
  [/meteor shower|shock wave from the supernova/, 4015],
  [/gone supernova|armageddon!|armageddon device was activated|half of the stars/i, 3118],
  [/has offered to ally|You have offered to ally/, 3164],
  [/no longer wants? to ally/, 3163],
  [/formed an alliance|alliance with .* is gone/, 3160],
  [/energy emanating/, 3119],
  [/given you \$|You just gave .* \$/, 3110],
  [/given you [\d,]+ metal|You just gave .* metal|archaeologists/, 3162],
  [/has just surrendered/, 4016],
  [/climatologists/, 1001],
  [/generals are now smarter/, 3142],
];
function look301(m, t) {
  for (const [re, n] of ICONS301) if (re.test(t)) return n;
  if (/^You have just surrendered|^You have abandoned|has revolted|people have revolted|sociologists|spies have stolen|alliance will win/.test(t)) return 'own';
  if (m.chat || (m.quiet && /^You (told|said ) ?/.test(t))) return 3161; // (GetIconID @161216: its default, the messages got and sent)
  return null;
}
// 4.0.5's, for reports 3.0.1 has no picture for (js/skins/mac4/ui.js
// messageLook): an icon number or 'own'
const ICONS405 = [
  [/population now exceeds/, 4024], [/suggests a big battle/, 3119], [/has eaten .* people/, 4011],
  [/waiting to refuel|wormhole/, 4011], [/armageddon device is on|activated the armageddon/i, 'own'],
  [/\b(allies|ally|buddies|buddy)\b/i, 3160],
];
function look405(m, t) {
  if (m.hint) return 3170;
  for (const [re, n] of ICONS405) if (re.test(t)) return n;
  if (/money|metal/i.test(t) && /gave|given|offers/.test(t)) return 3110;
  return null;
}
// 2.0's report templates (and 1.2's, line for line: HO.REPORTS20, from
// js/languages.js): a report one of them makes is one the 2.0 skins have
let RE20 = null;
function is20Report(t) {
  if (!RE20) {
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    RE20 = (HO.REPORTS20 || []).map(s => new RegExp('^' + s.split(/(%(?:\.\*|\d*\.?\d*)?[sd]|%%)/).map((x, j) => j % 2 ? (x === '%%' ? '%' : '(.*?)') : esc(x)).join('')));
  }
  return RE20.some(re => re.test(t));
}
// The picture for a report this skin's version never had (a later
// version's rules): the nearest version's that has one, 3.0.1's, then
// 4.0.5's, then 5.0.5's own (cur.icon, classic's choice) as a stand-in;
// null when none has (the skin's own fallback stands).
function laterReportPic(m, t, cur, IMG) {
  if (is20Report(t)) return null;
  for (const n of [look301(m, t), look405(m, t)]) {
    if (n === 'own') return null;
    const k = n && fillPic(IMG, 'i' + n);
    if (k) return k;
  }
  return (cur && /^m9\d\d\d$/.test(cur.icon || '') && fillPic(IMG, cur.icon)) || null;
}
// A whole-ship stand-in (a 120x40 Dreadnought or Biological), twice the
// size, on a canvas h high with the skin's ship background (bg, or none)
function wholeShip(im, h, bg) {
  const c = document.createElement('canvas'); c.width = im.width * 2; c.height = Math.max(h, im.height * 2);
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  x.drawImage(im, 0, (c.height - im.height * 2) / 2, im.width * 2, im.height * 2);
  return c;
}
// a part's background colour (its corner pixel), or null when see-through
function partBg(im) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 1;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, 1, 1, 0, 0, 1, 1);
    const [r, g, b, a] = x.getImageData(0, 0, 1, 1).data;
    return a > 200 ? `rgb(${r},${g},${b})` : null;
  } catch (e) { return null; }
}
const IMGS = () => (window.HOAPI && window.HOAPI.IMG) || {};
window.HOFILL = { names: fillNames, pic: fillPic, look301, look405, is20Report, laterReportPic, wholeShip, partBg };

// ---- The DOS program's stars on the map ----
// Measured in DOSBox on 22 Dec 2026 (the private repo's audit/dos-2.0.1/captures/map-zooms-22dec), every one of these to the pixel. From the top left of the
// star's cell (z pixels a side: 17, 12, 9 or 6): at 17 the 32 x 32 picture 6 up and left, with the ring (DIB 500) 12 left and 9 up of the picture; at 12 and 9 the
// 16 x 16 picture (the program's own small one, i1007's is s1007) on the corner itself, with the small ring (DIB 501) 5 left and up; satellites draw a white
// circle just inside the picture's square, over it; the name is white, centred under the picture, a pixel less a letter at 9. At 6 a star is a white diamond 6 x 6,
// the selected one inside a white square 10 x 10, whoever owns it, with no name, fleet or satellites.
// k: the closer zooms (the remake's) in proportion.
function dosStarBox(x, y, z) {
  const L = Math.round(x - z / 2), T = Math.round(y - z / 2) - 1; // (the program counts its cells from the line above the pane)
  if (z < 7.5) return { dot: true, x: L + 1, y: T + 1, k: 1, w: 6 };
  if (z < 14.5) return { x: L, y: T, k: 1, w: 16 };
  const k = z / 17; return { big: true, x: L - Math.round(6 * k), y: T - Math.round(6 * k), k, w: Math.round(32 * k) };
}
const DDIAMOND = [[2, 0, 2, 1], [1, 1, 1, 1], [4, 1, 1, 1], [0, 2, 1, 2], [5, 2, 1, 2], [1, 4, 1, 1], [4, 4, 1, 1], [2, 5, 2, 1]];
// (the circles' top left quarter, as [x, y, w, h] in the picture's square; the other three mirrored)
const DRING32 = [[13, 0, 3, 1], [10, 1, 3, 1], [8, 2, 2, 1], [7, 3, 1, 1], [5, 4, 2, 1], [4, 5, 1, 2], [3, 7, 1, 1], [2, 8, 1, 2], [1, 10, 1, 3], [0, 13, 1, 3]];
const DRING16 = [[6, 0, 2, 1], [4, 1, 2, 1], [3, 2, 1, 1], [2, 3, 1, 1], [1, 4, 1, 2], [0, 6, 1, 2]];
function dosStar(cx, o) {
  const z = o.view.s / 2, b = dosStarBox(o.x, o.y, z), IMG = o.IMG;
  cx.imageSmoothingEnabled = false; cx.fillStyle = '#fff';
  if (b.dot) {
    if (winOn()) { cx.fillRect(b.x + 1, b.y, 4, 6); cx.fillRect(b.x, b.y + 1, 6, 4); cx.fillStyle = '#808080'; cx.fillRect(b.x + 1, b.y + 1, 4, 4); cx.fillStyle = '#fff'; } // (Windows' Ellipse, rounder and filled grey)
    else DDIAMOND.forEach(r => cx.fillRect(b.x + r[0], b.y + r[1], r[2], r[3]));
    if (o.sel) { cx.fillRect(b.x - 2, b.y - 2, 10, 1); cx.fillRect(b.x - 2, b.y + 7, 10, 1); cx.fillRect(b.x - 2, b.y - 1, 1, 8); cx.fillRect(b.x + 7, b.y - 1, 1, 8); }
    return 'all';
  }
  const ring = o.sel && IMG[P + (b.big ? 'd500' : 'd501')], K = (n) => Math.round(n * b.k);
  if (ring && ring.width) cx.drawImage(ring, b.x - (b.big ? K(12) : 5), b.y - (b.big ? K(9) : 5), K(ring.width), K(ring.height));
  const small = !b.big && String(o.look.base).startsWith(P + 'i') && IMG[P + 's' + String(o.look.base).slice(P.length + 1)], im = small || o.look.pic || IMG[o.look.base];
  if (im && im.width) { if (im.width > b.w * 1.01 && im !== small) cx.imageSmoothingEnabled = true; cx.drawImage(im, b.x, b.y, b.w, b.w); cx.imageSmoothingEnabled = false; }
  if (o.G.fleets.some(f => f.star === o.s.id && f.sat && f.owner === o.ME)) {
    const n = b.big ? 32 : 16, u = b.w / n;
    for (const [x, y, w, h] of b.big ? DRING32 : DRING16) for (const [X, Y] of [[x, y], [n - x - w, y], [x, n - y - h], [n - x - w, n - y - h]]) cx.fillRect(b.x + X * u, b.y + Y * u, w * u, h * u);
  }
  if (winOn()) { // (the names under the picture's middle at every zoom: FUN_1088_0fb5 @148e-1541, and the program's own map at each zoom, 26 Dec 2026)
    if (!(z < 10.5 && window.HOWIN31 && window.HOWIN31.smallText)) { cx.font = '11px ' + WPANE; cx.textAlign = 'left'; cx.fillText(o.s.name, b.x + Math.round(b.w / 2) - Math.trunc(Math.round(cx.measureText(o.s.name).width) / 2), b.y + b.w + 8); }
    else window.HOWIN31.smallText(cx, o.s.name, b.x + 8, b.y + b.w + 5, '#fff', 'center');
    return true;
  }
  cx.font = F9; cx.textAlign = 'left'; cx.letterSpacing = '0px';
  const tx = b.x + Math.round(b.w / 2) - Math.trunc(Math.round(cx.measureText(o.s.name).width) / 2); // (at 9 too it is centred by its full width, so it stands a little left)
  if (z < 10.5) cx.letterSpacing = '-1px'; cx.fillText(o.s.name, tx, b.y + b.w + 7); cx.letterSpacing = '0px';
  return true;
}

// ---- The line while a fleet is dragged ----
// Read from both programs and compared with them running, 26 Dec 2026 (the private repo's audit/dos-2.0.1/drag-line-2026-12-26 and audit/win-2.0/drag-line-2026-12-26): each leg
// of the way is a line with an arrowhead at its end, and one at its start too when the fleet can come back; when it can't get there the line is grey, without heads. Beside its
// middle stands the leg's length, white on black, moved by the angle (LEGLABEL).
// DOS (FUN_2000_9ea3): from the edge of one star to the edge of the other, 1, 2 or 3 pixels thick by the zoom, laid on the map by exclusive or with the colours' numbers, so
// that it shows in other colours over a picture and black where a head crosses the line. Windows (FUN_1080_10ee): a filled shape (FUN_1100_094d) from centre to centre.
// The angle is whole degrees clockwise from straight up (FUN_3000_8049, FUN_1100_0dca), sines and cosines hundredths, cut off, from the DOS program's table (its slips kept).
const LEGT = { 30: 49, 90: 99, 150: 50, 210: -49, 270: -99, 330: -50 }, LEGC = { 60: 50, 120: -49, 180: -99, 240: -50, 300: 49 }, a360 = (a) => ((a % 360) + 360) % 360;
const legSin = (a) => LEGT[a = a360(a)] || Math.trunc(Math.sin(a * Math.PI / 180) * 100);
const legCos = (a) => LEGC[a = a360(a)] || Math.trunc(Math.cos(a * Math.PI / 180) * 100);
function legAngle(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, D = 57.29577; // (both programs' own figure, a hair small: a line at exactly 45 degrees counts as 44)
  if (!dx && !dy) return 0;
  const a = Math.abs(dy) >= Math.abs(dx) ? Math.trunc(Math.atan(-dx / dy) * D) + (dy > 0 ? 180 : 0) : Math.trunc(Math.atan(dy / dx) * D) + (dx < 0 ? 270 : 90);
  return a < 0 ? a + 360 : a;
}
const LEGLABEL = (a) => (a < 0x17 || a > 0x152 ? [5, 5] : a < 0x44 ? [5, 10] : a < 0x71 ? [0, -3] : a < 0x9e ? [2, -3] : a < 0xcb ? [5, 5] : a < 0xf8 ? [5, 10] : a < 0x125 ? [0, -3] : [2, -3]);
// the DOS program's line (FUN_2000_094e): always drawn from its left end, W pixels up and down where it is nearer level and across where it is nearer upright
function dosPen(x1, y1, x2, y2, W, put) {
  if (x2 < x1) [x1, y1, x2, y2] = [x2, y2, x1, y1];
  const w = W >> 1, ax = x2 - x1, ay = Math.abs(y2 - y1), sy = y2 < y1 ? -1 : 1, steep = ay > ax, n = steep ? ay : ax, m = steep ? ax : ay;
  if (!ay && !ax) { for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) put(x1 - w + i, y1 - w + j); return; }
  let x = x1, y = y1, e = 2 * m - n;
  if (!ax) y = Math.min(y1, y2);
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < W; j++) steep ? put(x - w + j, y) : put(x, y - w + j);
    if (steep) y += ax ? sy : 1; else x++;
    if (e < 0) e += 2 * m; else { if (steep) x++; else y += sy; e += 2 * (m - n); }
  }
}
// one leg's pixels, from the stars' centres; r: { on: Set of 'x,y' (DOS: those turned over an odd number of times), mid, a }
function dosLeg(x1, y1, x2, y2, z, ok, back) {
  const on = new Set(), put = (x, y) => { const k = x + ',' + y; if (!on.delete(k)) on.add(k); }, q = (v, r) => Math.trunc(v * r / 100);
  const R = z === 6 ? 5 : z === 17 ? 14 : 9, H = z === 17 ? 14 : z === 12 ? 8 : 5, W = z === 6 ? 1 : z === 17 ? 3 : 2, a0 = legAngle(x1, y1, x2, y2);
  x1 += q(legSin(a0), R); y1 -= q(legCos(a0), R); x2 += q(legSin(a0 + 180), R); y2 -= q(legCos(a0 + 180), R);
  const a = legAngle(x1, y1, x2, y2), head = (x, y, b) => { for (const t of [45, -45]) dosPen(x + q(legSin(b + t), H), y + q(-legCos(b + t), H), x, y, W, put); };
  dosPen(x1, y1, x2, y2, W, put);
  if (back) head(x1, y1, a);
  if (ok) head(x2, y2, a + 180);
  return { on, a: a0, mx: Math.trunc((x1 + x2) / 2), my: Math.trunc((y1 + y2) / 2) };
}
function winLeg(x1, y1, x2, y2, ok, back) {
  const a = legAngle(x1, y1, x2, y2), L = Math.trunc(Math.trunc(Math.hypot(x2 - x1, y2 - y1)) / 2), mx = Math.trunc((x1 + x2) / 2), my = Math.trunc((y1 + y2) / 2);
  let up = ok, dn = back, b = a; if (a === 90 || a === 180) [up, dn] = [dn, up]; if (a === 180 || a === 270) b -= 180;
  const turn = b === 90; if (turn) b = 0;
  const P = [[1, L - 2], [1, 2 - L]];
  if (up) P.push([12, 10 - L], [14, 8 - L], [0, -L], [-14, 8 - L], [-12, 10 - L]);
  P.push([-1, 2 - L], [-1, L - 2]);
  if (dn) P.push([-12, L - 10], [-14, L - 8], [0, L], [14, L - 8], [12, L - 10]);
  const c = legCos(b), s = legSin(b), Q = P.map(([x, y]) => { const p = [Math.trunc((x * c - y * s) / 100), Math.trunc((x * s + y * c) / 100)]; return turn ? [p[1], p[0]] : p; });
  const on = new Set(), ys = Q.map(p => p[1]);
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) { // (the region as Windows fills it, exact in every capture, at all four zooms: an edge nearer upright is at the nearest pixel, a half going right; one nearer level starts at its corner and is then the last pixel its line has in the row; the right edge is left out)
    const X = [];
    Q.forEach((p, i) => { const r = Q[(i + 1) % Q.length], [t, u] = p[1] < r[1] ? [p, r] : [r, p]; if (y >= t[1] && y < u[1]) { const dx = u[0] - t[0], dy = u[1] - t[1], j = y - t[1], v = Math.abs(dx); X.push(t[0] + (v <= dy ? Math.floor((2 * j * dx + dy) / (2 * dy)) : j ? Math.sign(dx) * (Math.ceil((2 * j + 1) * v / (2 * dy)) - 1) : 0)); } });
    X.sort((g, h) => g - h);
    for (let i = 0; i + 1 < X.length; i += 2) for (let x = X[i]; x < X[i + 1]; x++) on.add((mx + x) + ',' + (my + y));
  }
  return { on, a, mx, my };
}
// d: classic ui.js's T.dragRoute. k: one of the program's pixels (the closer zooms, the remake's, in proportion)
function dragLineD(cx, d) {
  if (!d.star) return true;
  const win = winOn(), s = window.HOAPI.UI.view.s / 2, z = s < 7.5 ? 6 : s < 10.5 ? 9 : s < 14.5 ? 12 : 17, k = z === 17 ? s / 17 : 1;
  // (a star's middle: its cell's corner and half the cell, cut off, and one to the right: both programs add it)
  const mid = (x, y) => [Math.round((Math.round(x - s / 2) + Math.trunc(z / 2) * k) / k) + 1, Math.round((Math.round(y - s / 2) + Math.trunc(z / 2) * k) / k)];
  const legs = d.legs && d.legs.length > 1 ? d.legs.slice(1).map((q, i) => ({ a: d.legs[i], b: q, dist: q.dist })) : [{ a: { x: d.x1, y: d.y1 }, b: { x: d.x2, y: d.y2 }, dist: d.dist }];
  const back = d.legs && d.legs.length > 2 ? window.HOAPI.legsBack20(d) : d.back;
  cx.save(); cx.imageSmoothingEnabled = false;
  const box = (x, y, w, h) => { const X = Math.round(x * k), Y = Math.round(y * k); cx.fillRect(X, Y, Math.round((x + w) * k) - X, Math.round((y + h) * k) - Y); };
  for (const l of legs) {
    const p = mid(l.a.x, l.a.y), q = mid(l.b.x, l.b.y), r = win ? winLeg(...p, ...q, d.ok, back) : dosLeg(...p, ...q, z, d.ok, back);
    const pts = [...r.on].map(t => t.split(',').map(Number));
    if (win) { cx.fillStyle = d.ok ? '#fff' : '#808080'; for (const [x, y] of pts) box(x, y, 1, 1); }
    if (l.dist != null) {
      const t = String(l.dist), [ox, oy] = LEGLABEL(r.a), f = win ? '11px ' + WPANE : F9; cx.font = f; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.letterSpacing = '0px';
      const w = 8 * t.length + 4, x = r.mx + ox, y = r.my + oy; // (as wide as the number in the system's 8-pixel letters, and 4: it is measured before the small letters are chosen, then centred)
      cx.fillStyle = '#000'; box(x, y - 11, w, 11); cx.fillStyle = '#fff';
      cx.save(); cx.translate(Math.round(x * k), Math.round(y * k)); cx.scale(k, k); cx.fillText(t, Math.trunc((w - Math.round(cx.measureText(t).width)) / 2), win ? 0 : -1); cx.restore();
    }
    if (!win) dosXor(cx, pts, k, d.ok, box); // (DOS toggles the line over its number)
  }
  cx.restore(); return true;
}
// the exclusive or: each of the program's pixels under the line gets the colour whose number is the old one's with all its bits turned (white) or those the grey 0x888888 differs in from black
let XORPAL = null;
function dosXor(cx, pts, k, white, box) {
  if (!pts.length) return;
  if (!XORPAL) { const m = new Map(); DOSPAL.forEach((q, i) => { const c = q.map(dvga).join(); if (!m.has(c)) m.set(c, i); }); XORPAL = { m, near: (c) => { let b = 0, e0 = 1e9; DOSPAL.forEach((q, i) => { const e = Math.abs(dvga(q[0]) - c[0]) + Math.abs(dvga(q[1]) - c[1]) + Math.abs(dvga(q[2]) - c[2]); if (e < e0) { e0 = e; b = i; } }); return b; } }; }
  const num = (c) => { const t = c.join(); let i = XORPAL.m.get(t); if (i == null) XORPAL.m.set(t, i = XORPAL.near(c)); return i; };
  const v = white ? num([255, 255, 255]) ^ num([0, 0, 0]) : num([138, 138, 138]) ^ num([0, 0, 0]);
  const T = cx.getTransform(), X = pts.map(p => Math.floor((p[0] + 0.5) * k * T.a + T.e)), Y = pts.map(p => Math.floor((p[1] + 0.5) * k * T.d + T.f));
  const W = cx.canvas.width, H = cx.canvas.height, x0 = Math.max(0, Math.min(...X)), y0 = Math.max(0, Math.min(...Y)), w = Math.min(W, Math.max(...X) + 1) - x0, h = Math.min(H, Math.max(...Y) + 1) - y0;
  if (w <= 0 || h <= 0) return; // (all of it outside the map)
  let im = null; try { im = cx.getImageData(x0, y0, w, h).data; } catch (e) { /* (a page opened from the disk may not read its pictures: the plain colour) */ }
  pts.forEach((p, i) => {
    const x = X[i] - x0, y = Y[i] - y0; if (x < 0 || y < 0 || x >= w || y >= h) return;
    const o = (y * w + x) * 4, c = im ? DOSPAL[num([im[o], im[o + 1], im[o + 2]]) ^ v] : white ? [255, 255, 255] : [136, 136, 136];
    cx.fillStyle = `rgb(${c.map(dvga).join(',')})`; box(p[0], p[1], 1, 1);
  });
}
// a press on any star picks it and starts the line from it (FUN_1080_0163, FUN_1080_0931): with a fleet of yours there, the chosen one or the first, that fleet is dragged; else the line only measures
const fleetAtD = (sid) => { const a = window.HOAPI, here = a.fleetOrder(a.G.fleets.filter(q => q.owner === a.ME && q.star === sid && q.to == null && !q.sat)); return here.find(q => q.id === a.UI.selFleet) || here[0] || null; };

window.HOTHEME = {
  dir: 'assets/skins/dos/',
  prefix: P,
  // its sounds: SOUNDS.dos in js/skins.js
  // DOS pictures shown in place of the Mac ones
  images: Object.assign({
    debris: fillNames('debris'), nova18: fillNames('nova18'), // stand-ins (5.0.5's, filtered)
    p3030: 'd5040', p3040: 'd5050', // won, eliminated (alert pictures 5040/5050)
    white0_0: 'i1000', white0_1: 'i1500', // you, in the Players window
  }, faces()),
  // The selected planet gets the green ring, DIB 500 with big icons and
  // 501 with small ones (FUN_1088_0fb5).
  select: P + 'd500', selectSmall: P + 'd501',
  satRing: '#ffffff', satOwn: true, // a planet with your satellites gets a white circle (Windows 2.0's FUN_1088_0fb5, counted from your own fleets in FUN_1068_0288)
  // Fleets (FUN_1068_0288): only your own fleets sitting at a star are
  // marked, all with the same little icon 3114; satellites only get the
  // ring. (The game draws nothing for fleets in flight; this remake keeps
  // the icon on them so they can still be picked out.)
  marker: (f, mine) => (mine && !f.sat ? P + 's3114' : null),
  // The Windows program marks a star with ONE such icon at its top right however many of your fleets are there (Jake's win20-jake-vga16-shot0004: three fleets,
  // one mark; win20-jake2-vga16-shot0014: four, one), its drawing (6 x 6 of the 16 x 16 picture) at the star picture's top right (below). One fleet is dragged from it: the one chosen in the fleet list when it is here, else the first, as in the
  // program (you choose the fleet, then drag from the star). The DOS program marks a star with one icon too (22 Dec 2026: Hobbes with four fleets, one mark),
  // at its own place (dosStarBox below); at the 6-pixel cell it shows none.
  // (both looks: letters pick a star, as both programs' main windows do; winKeys below)
  get lettersPickStars() { return frameOn(); },
  get markerAt() {
    if (!frameOn()) return undefined;
    return (f, o) => {
      const a = window.HOAPI, g = a.G; if (!o.mine || f.sat) return null;
      const here = a.fleetOrder(g.fleets.filter(q => q.owner === a.ME && q.star === o.s.id && q.to == null && !q.sat)), sel = here.find(q => q.id === a.UI.selFleet), rep = sel || here[0];
      if (!rep || rep.id !== f.id) return null;
      { const b = dosStarBox(o.x, o.y, o.view.s / 2); return b.dot ? { x: b.x, y: b.y, w: 6, hidden: true } : { x: b.x + (b.big ? Math.round(27 * b.k) : 7), y: b.y - (b.big ? Math.round(10 * b.k) : 8), w: Math.round(16 * b.k) }; } // (at 6 the fleet is still picked up from its star: the remake's)
    };
  },
  // Both programs' stars, their selection, rings and names, drawn on their own pixels (dosStar; Windows' FUN_1088_0fb5 puts them where the DOS program does, read and compared with it
  // running 26 Dec 2026: until then the Windows look scaled the pictures to 24 pixels a cell of 17, which left the ring hidden behind them)
  get drawStar() { return frameOn() ? dosStar : undefined; },
  get ownRings() { return frameOn(); },
  endTurnPic: P + 'd5000', // English; the other languages' own: German is the German DOS 2.0's (d5000-de), the rest drawn in its lettering (tools/skins/endturn_langs.py)
  endTurnPics: { de: P + 'd5000-de', fr: P + 'd5000-fr', tr: P + 'd5000-tr', es: P + 'd5000-es' },
  // pressed (FUN_2000_9b03: on the press the program draws picture 5001, 5501 in German, and holds the mouse until it is let go); the drawn languages have none
  endTurnPicDown: P + 'd5001', endTurnPicsDown: { de: P + 'd5001-de' },
  // the program's End Turn button stays on the map while the report bubble is up (Jake's image0012, 0015, 0182): the classic page leaves its button
  // out while a report card shows, so the skin puts the same button at its place then (as the Windows 95 skin's extraClock)
  afterMsg(box) {
    // (this look's own word while more reports follow, and nothing at the last, as its program, for the other versions' words and the remake's count: 1 Jan 2027)
    const cn = box && frameOn() && box.querySelector('.card .count'); if (cn) { const u = window.HOAPI.UI; cn.textContent = u.msgIdx + 1 < u.inbox.length ? tx('--more--') : ''; cn.setAttribute('translate', 'no'); }
    if (box && frameOn() && winOn()) { const p = box.querySelector('.card .mtext p'), W = window.HOWIN31; if (p && W && W.frame) W.frame.fitWords(p, 121, 74); } // (74 high, five lines: FUN_10c0_0f08)
    if (!box || !frameOn() || winOn()) return;
    const want = box.querySelector('.card:not(.end):not(.waiting)') && !box.querySelector('.clock'); if (!want) return;
    const a = window.HOAPI, L = (window.HOUI && HOUI.lang) || 'en', up = a.IMG[(this.endTurnPics || {})[L] || this.endTurnPic], dn = a.IMG[(this.endTurnPicsDown || {})[L] || this.endTurnPicDown]; if (!up || !up.src) return;
    const btn = a.el('button', { class: 'clock pic dd-extraclock', 'aria-label': 'End turn', onclick: (e) => { e.stopPropagation(); a.doEndTurn(); } }), im = a.el('img', { src: up.src, alt: '' }); btn.append(im);
    if (dn && dn.src && L === 'en' || (dn && L === 'de')) { btn.addEventListener('pointerdown', () => { im.src = dn.src; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, () => { im.src = up.src; })); }
    box.prepend(btn);
  },
  battlePlanet: P + 'i1004', // the planet in a battle: the DOS game's own plain planet (as the Mac skins built on this one)
  // stand-ins: an ally's halo over the planet (3.0.1's), the rank pictures
  allyPic: (IMG, small) => { const n = small ? 'p507' : 'p506', k = fillNames(n).map(x => P + x).find(x => IMG[x]); return k ? IMG[k] : null; }, // (always a stand-in: a skin's own is made see-through round the halo)
  explore: (i) => fillNames('rank' + String(i + 1).padStart(2, '0')),
  cascadeReports: true, // a later version's reports get the nearest later picture (laterReportPic)
  endTurnKey: 'Ctrl+T', // as the button says
  // Planets (FUN_1040_31c3). "Gravity OK" = the planet's gravity is within
  // 2.56 times your home's either way. Temperature plays no part.
  //   yours: 1000 making money, 1001 losing money, 1002 bad gravity (a
  //     mine), 1003 bad gravity and mined out; +500 if you're a woman
  //   explored, nobody's: 1004 gravity OK, 1005 bad gravity, 1006 bad
  //     gravity and mined out
  //   1007 unexplored, 1008 one of your fleets is on its way, 1009 a
  //     battle was seen there; someone else's: 2000+face (+500 a woman)
  // There is no nova picture: a nova showed as the plain empty planet. With
  // a stand-in (3.0.1's star turning red or gone nova, i1020) it shows that.
  starLook(look, { G, p, s, k, IMG }) {
    const b = look.base;
    const L = (n) => ({ base: P + 'i' + n, scale: 1.45 }); // the icons have room round the planet
    const nova = /^nova/.test(b) && fillPic(IMG || IMGS(), 'i1020');
    if (nova) return { base: nova, scale: 1.45 };
    // a star known only from a battle, or not at all: whoever is known to hold it shows (their hat), and the battle's picture is for one nobody is known to hold
    // (SetPlanetTypesForStar, 1.2F @a3806, 2.0.1 @a2f92; FUN_1040_31c3 @332a-3484; seen in DOS 2.0 and Windows 2.0, 26 Dec 2026)
    const foe = !look.hat && k && !k.explored && k.owner >= 0 && k.owner !== p.id && G.players[k.owner];
    if (foe) return L((foe.female ? 2500 : 2000) + (foe.face % 20));
    if (b === 'unknown') return L(1007);
    if (b === 'soon') return L(1008);
    if (b === 'battle') return L(1009);
    if (look.hat && look.hat.startsWith('bad')) {
      const [n, f] = look.hat.slice(3).split('_');
      return L((f === '1' ? 2500 : 2000) + (+n % 20));
    }
    const src = look.hat ? s : k;
    if (!src || (!look.hat && !k.explored)) return L(1007);
    const r = Math.max(src.g, p.homeG) / Math.max(0.01, Math.min(src.g, p.homeG));
    const gOK = Math.round(r * 100) <= 256;
    if (look.hat) { // yours
      const n = HO.planetIncome(G, p, s) >= 0 ? 0 : gOK ? 1 : s.metal >= 100 ? 2 : 3;
      return L((p.female ? 1500 : 1000) + n);
    }
    return L(gOK ? 1004 : src.metal >= 100 ? 1005 : 1006);
  },
  // Report sounds by the report's kind (FUN_b000_80e1, Windows FUN_10c0_0c50: the same jump table, read 3 Dec 2026): nothing for 1000, 1001
  // and the battles 1033-1035; 2000 for the tech levels 1002-1006, the new year 1010, a profitable colony 1028, a new colony 1032, another
  // player eliminated 1054 and winning 1057; 2001 for a destroyed colony 1009, being eliminated 1055 and another's win 1056; 3002 for an
  // underfunded colony 1011; for an explored star 1031 by its score (below); every other kind -1, which the sound routine (3748:03e4) turns
  // into 1000, the click. The kind is the report's 2.0 template (HO.report20Kind); a report in no 2.0 words keeps the sound chosen below.
  // (the DOS program, recorded 20 Dec 2026 in DOSBox-X: --more-- plays only the next report's own sound and the click that closes the
  // bubble none, so no "next message" click; and a turn ends in silence, Ctrl+T in four turns there and six in DOSBox 0.74. The 7000 at the
  // end of a turn is the Windows program's (FUN_1050_1216, docs/dos-findings.md, "Sounds"), kept in the Windows look.)
  // (Windows: FUN_10c0_116b, the step to the next report, calls the report's own sound and nothing else, and none as the last goes. The page's click came with it until 26 Dec 2026: Crossover 56)
  quietNext: true,
  quietTurnEnd: () => /\bos-dos\b/.test(document.documentElement.className),
  // (a click on the map away from every star: the DOS program plays 1000, the click, and the star stays selected; a star's click is silent.
  // Recorded 20 Dec 2026 in DOSBox-X, with the report bubble up and without; which routine plays it was not found: docs/dos20-findings.md item 3)
  emptyMapClick: () => { if (!/\bos-dos\b/.test(document.documentElement.className)) return false; const a = window.HOAPI; if (a && a.Sound) a.Sound.play(1000); return true; },
  // (a click on a dimmed menu item: the menu toolkit's FUN_2000_39db, when the item is not enabled (+0x1a), calls FUN_1000_ba60, the PC speaker
  // at the timer's divisor 0x2E9C, 100 Hz, for one timer tick, 55 ms; no check of Options > Sound. Recorded 20 Dec 2026 in DOSBox-X on Force
  // Turn Update and Save Game. The keys skip a dimmed item, so only the mouse reaches it)
  ghostPress: () => { if (/\bos-dos\b/.test(document.documentElement.className)) pcSpeakerBeep(); },
  messageLook(m, cur, ctx) {
    const r = (this && this.messageLook0 ? this : window.HOTHEME.base).messageLook0(m, cur, ctx), k = window.HO.report20Kind && HO.report20Kind(m.text);
    // the picture by the report's kind (WINHO.EXE FUN_10c0_0b3b; Mac 1.2F GetIconID @130db0, 2.0.1's the same; 1020 is 1.2's own): the calendar, the
    // caution sign, the recycled metal, the ships, a mined-out planet. An explored star, the face of another player and your own planet are messageLook0's
    const pic = k == null || !r ? null : k === 1010 ? 3111 : [1011, 1013, 1018, 1021, 1022, 1058].includes(k) ? 3112 : [1016, 1017, 1051, 1052].includes(k) ? 3113
      : [1019, 1020, 1023, 1024, 1025].includes(k) ? 3114 : k === 1027 ? 1006 : null;
    if (pic) r.icon = P + 'i' + pic;
    // (the report the bubble opens with plays nothing: the DOS program recorded 20 Dec 2026 in DOSBox-X, on opening a game and after a turn; the
    // private repo's emulators/dosbox/sound-test/README.md. The Windows program the same, read 25 Dec 2026: FUN_10c0_0eca only puts the bubble at the
    // year's report, and the sounds' FUN_10c0_0c50 is called only by FUN_10c0_116b, which goes on to the next.)
    if (r && ctx && ctx.first && /\bos-(dos|win31)\b/.test(document.documentElement.className)) return Object.assign({}, r, { sound: null, silent: true });
    if (!r || k == null || k === 1031) return r;
    const snd = [1000, 1001, 1033, 1034, 1035].includes(k) ? null : [1002, 1003, 1004, 1005, 1006, 1010, 1028, 1032, 1054, 1057].includes(k) ? 2000
      : [1009, 1055, 1056].includes(k) ? 2001 : k === 1011 ? 3002 : 1000;
    return Object.assign({}, r, { sound: snd });
  },
  // Report pictures and sounds (FUN_10c0_0b3b, FUN_10c0_0c50), matched
  // here by the report's text.
  messageLook0(m, cur, { G, ME, starLook }) {
    const t = String(m.text || ''), me = G.players[ME];
    const own = 'i' + (me.female ? 1500 : 1000);
    const tech = ['Range', 'Speed', 'Weapon', 'Shield', 'Miniaturization'].findIndex(n => new RegExp('Your ' + n + 's? Technology').test(t));
    const R = (icon, sound) => ({ icon: icon && (P + icon), sound });
    if (/^Spaceward Ho! (Version [\d.]+ )?(by|par)\b/.test(t)) return R('i3115', null); // 1.2 says "Version 1.2 by" (French "par")
    // (DOS 2.0's second report is "Click here…"; 1.2's is its artwork credit, report 1001, ICON 3116 in 1.2's GetIconID @130db0: Jake's shot010)
    if (/^Click here|^Artwork by Howard Vives|^Graphismes de Howard Vives/.test(t)) return R('i3116', null);
    if (tech >= 0) return R('i' + (3100 + tech), 2000);
    if (/^Year \d+|updated to the year/.test(t)) return R('i3111', 2000);
    // 1.2's blank meteor report (the 1009 report with no player's name):
    // your own planet, with the report's own sound
    if (!t.trim()) return { icon: P + own, sound: m.sound != null ? m.sound : null };
    // a colony's own battle reports show your planet: 1009 "… destroyed your
    // colony at …" (sound 2001) and 1035 "… successfully defended itself
    // against an enemy attack from …" (no sound); only the fleets' reports,
    // 1033 and 1034 (won, lost), show the other side's face
    if (/ destroyed your colony at /.test(t)) return R(own, 2001);
    if (/ successfully defended itself against an enemy attack from /.test(t)) return R(own, null);
    if (m.battle) { // the other side's face, no sound (the replay has its own)
      const b = G.battles.find(x => x.id === m.battle), o = b && b.sides.find(x => x !== ME && G.players[x]);
      const q = o != null && G.players[o];
      return { icon: q && !q.human ? 'bad' + q.face + '_' + (q.female ? 1 : 0) : P + own, sound: null };
    }
    // chat: the report's own picture; a later version's (5.0.5's m9024)
    // becomes 3.0.1's scroll where there's a stand-in
    if (m.chat) { const k = /^m9\d\d\d$/.test(cur.icon || '') && fillPic(IMGS(), 'i3161'); return { icon: k || cur.icon, sound: 1000 }; }
    if (/run out of metal\. You should/.test(t)) return R('i1006', 1000);
    if (/not receiving sufficient funds|isn.t getting enough money|not spending enough/.test(t)) return R('i3112', 3002);
    if (/money|spending|no metal available|research|funds/i.test(t)) return R('i3112', 1000);
    if (/scrapped|metal has fallen|recovered .* metal/.test(t)) return R('i3113', 1000);
    if (/^Built |has arrived|has stopped at|can no longer reach/.test(t)) return R('i3114', 1000);
    if (/^You have explored/.test(t) && m.star != null) {
      const sound = m.explore === 'good' ? 6000 : m.explore === 'mediocre' ? 6002 : 6001;
      return { icon: starLook(m.star).base, sound };
    }
    if (/just become a profitable|You have colonized|has just been eliminated|You won!/.test(t) && !/You have just been eliminated/.test(t)) return R(own, 2000);
    if (/destroyed your colony|You have just been eliminated|has just won the game/.test(t)) return R(own, 2001);
    const later = window.HOTHEME.cascadeReports && laterReportPic(m, t, cur, IMGS());
    if (later) return { icon: later, sound: 1000 };
    return Object.assign(R(own, 1000), { fallback: true }); // (no picture of its own)
  },
  // Ship pictures (FUN_10f0_0066): three parts side by side, flying right:
  // engine (range + speed), hull (shields; colony ships carry the passenger
  // pod) and nose (weapons). A satellite is one picture that grows spikes
  // with weapons. Two hidden special ships: W = S = 12 with Range 9-11, and
  // W = S = 15 with Range 12-14.
  shipPic(d, IMG) {
    const big = (n) => IMG[P + 'd' + (12100 + n)];
    const fill = (n) => { const k = fillNames('p' + n).map(x => P + x).find(x => IMG[x]); return k ? IMG[k] : null; }; // (stand-ins only: these are 4.0.5's numbers, and 2.0.1's p2758 is a globe)
    // stand-ins: Dreadnoughts and Biologicals whole (4.0.5's), the Tanker's body
    if (d.type === 'dread' || d.type === 'bio') { const im = fill(d.type === 'dread' ? 2263 : 2261); return im && im.width ? wholeShip(im, 76, null) : null; }
    let parts, body = null;
    if (d.type === 'tanker') {
      body = fill(2758);
      if (!body || !body.width) return null;
      parts = [big(clamp(d.R + d.V - 8, 0, 23)), body, big(250 + clamp(d.W - 1, 0, 29))];
    } else if (d.type === 'satellite') parts = [big(301 + clamp(d.W - 1, 0, 25))];
    else if (d.type === 'scout' || d.type === 'fighter' || d.type === 'decoy' || d.type === 'colony') { // a Decoy looks like a Fighter
      if (d.type !== 'colony' && d.W === 12 && d.S === 12 && d.R > 8 && d.R < 12) parts = [big(151), big(152), big(153)];
      else if (d.type !== 'colony' && d.W === 15 && d.S === 15 && d.R > 11 && d.R < 15) parts = [big(154), big(155), big(156)];
      else parts = [big(clamp(d.R + d.V - 8, 0, 23)), d.type === 'colony' ? big(150) : big(99 + clamp(d.S - 1, 0, 25)), big(250 + clamp(d.W - 1, 0, 29))];
    } else return null;
    if (parts.some(im => !im || !im.width)) return null;
    const c = document.createElement('canvas'); c.width = parts.length * 81; c.height = 76;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    parts.forEach((im, i) => im === body ? x.drawImage(im, i * 81 + 0.5, -2, 80, 80) : x.drawImage(im, i * 81, 0)); // (a 40x40 body twice the size)
    return c;
  },
  // The menu bar of the DOS program (File, Options, Ships, Galaxy, Window; the Windows program adds Help): the items and their order as the running
  // program shows them (screenshots v20dos-orig-menus.png in the audit; Windows' MENU 1 in docs/win20-findings.md). A command the remake has under
  // another name is laid out here under the original's; what a browser has no use for (Save Game, Revert: the remake saves every change; the polling
  // of a network game; I'll Update Turns) shows dimmed as in the original when nothing is to save. The remake's own commands (Preferences, Account saves,
  // Export, Import, Review battle, Next fleet ...) follow at the end of the last menu, as every layout does (docs/remake-controls.md).
  // The original writes "..." and its key equivalents as "[Ctrl+S]" (T.keyName).
  get menuLayout() { return menuLayoutDos(); },
  menuLayoutNow() { return menuLayoutDos(); },
  gameInfo(win) { return gameInfo(win); },
  licensee() { return licensee(); },
  // (the Windows program's Status window "Writing New Game File..." while a new galaxy is written: js/skins/dos/win31/dialogs.js statusNew)
  beforeFirstTurn(go) { const g = window.HOAPI.G; return !!(winOn() && g && window.HOWIN31 && window.HOWIN31.statusNew && window.HO.rules(g).id === 'dos' && window.HOWIN31.statusNew(g, go)); },
  turnProgress(g, go) {
    if (frameOn() && playAloneWin(g, () => this.turnProgress(g, go))) return; // (both programs ask: the DOS one captured, v20dos-orig-alert-playalone.png)
    if (winOn() && window.HOWIN31 && window.HOWIN31.status) window.HOWIN31.status(g, go); else go();
  }, // (the Windows program's Status window while the turn is worked out: template 33) // (the licence lines' name and organisation: licensee below)
  fleetList() { return fleetList(); },
  // the words of a ship type and of a number of ships, as the panes and the DOS look's windows write them (for the Windows look's dialogs, js/skins/dos/win31/dialogs.js):
  // caption "Patton (2/2) Fighter"; ships "one Patton (2/2) Fighter", "2 Patton (2/2) Fighters" (the program's fleet rows and its queue cells, captured)
  shipWords: { caption: (d) => caption(d), ships: (d, n) => { const g = window.HOAPI.G, r12 = RS12(); return wl() === 'de' ? deRow(d, n) : r12 ? flIn(r12.shipsDesc(enView(g), d, n)) : `${n} ${d.name}`; }, className: (d) => className(d) },
  panel(panel, B) { panelDos(panel, B); },
  mapPixel() { return frameOn() ? [U, U] : null; },
  battleWindow(b, k) { battleDos(b, k); },
  battleWindowAlways: true, // (with modern conveniences on too: the remake's plain window came up in its place until 26 Dec 2026, Crossover 58)
  mapInset() { return winOn() ? [17 * U, 17 * U] : frameOn() ? [8 * U, 14 * U] : [0, 0] ; }, // (the Windows program's scroll bars are 17 pixels)
  modernPan() { return frameOn(); },
  planetPx(s) { return frameOn() ? Math.round(s * 12 / 17) : Math.max(18, Math.min(52, s * 0.9)); }, // (measured: a star's ball is about 24 pixels at the zoom of 17 and 15 at 12)
  zoomTo(s, f) { return frameOn() ? dzoomTo(s, f) : Math.max(12, Math.min(140, s * f)); },
  syncView(v, c) { dSync(v, c); },
  centerOnStar(v, sid, c) { return dCenterOn(v, sid, c); },
  fitView(v, c) { dMapFit(v, c); },
  afterDraw() { dBars(); },
  mapBg: /\bos-(dos|win31)\b/.test(document.documentElement.className) ? '#000' : undefined, // (the program's map is plain black, in DOS and in Windows)
  bgStars: /\bos-(dos|win31)\b/.test(document.documentElement.className) ? false : undefined,
  mapFont(n) { return winOn() ? '11px ' + WPANE : frameOn() ? "12px 'DOS Geneva 9'" : null; },
  // The Windows program's star names (FUN_1088_0fb5): white, centred under the star by DrawText; at the 9-pixel cell in its small font (handle 0x5b39: Small Fonts
  // 6 point, js/skins/dos/win31/smallfont.js, drawn on whole pixels), at 12 and 17 in MS Sans Serif (mapFont above)
  mapNameStyle(cx) { if (winOn()) cx.fillStyle = '#fff'; },
  mapName(cx, o) {
    if (!winOn() || !window.HOWIN31 || !window.HOWIN31.smallText || !atZoomD(1)) return false;
    window.HOWIN31.smallText(cx, o.s.name, o.x, o.y + o.ps / 2 + 7, '#fff', 'center'); return true; // (4 higher than the other zooms' names: shot 4 of Jake's 28 Nov set)
  },
  identify(o) { return frameOn() ? identifyDos(o) : false; },
  alertBox(paras) { return frameOn() ? alertDos(paras.map(tx), [{ label: 'OK', def: true }]) : null; },
  youWonLayout(kind, Y, done) { return frameOn() ? youWonDos(kind, Y, done) : false; },
  // (a route shows only while a fleet is dragged: FUN_1080_10ee draws it from the drag alone, the map's own drawing has no line in it, and no capture of a late game shows one; a line kept
  // is one of the modern conveniences, as in the Mac skins. 23 Dec 2026)
  routesDragOnly: true,
  dragRoute(cx, d) { return frameOn() ? dragLineD(cx, d) : false; },
  // (the modern convenience's lines, for orders given and fleets under way: the program's own line, white with its distance, over the stars, not the page's smooth yellow and blue ones. Jake, 2 Jan 2027)
  routeLine(cx, d) { return frameOn() ? dragLineD(cx, { star: true, ok: true, x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, dist: d.dist, back: d.round, legs: null }) : false; },
  get routesOver() { return frameOn(); },
  // each move of the pointer within a cell of the pane's edge scrolls the map a cell that way, while its bar can move (FUN_1080_09e5 @0a07-0b05; seen in the DOS program, 26 Dec 2026: a still pointer scrolls nothing)
  dragMove(d) {
    if (!frameOn()) return; const a = window.HOAPI, v = a.UI.view, m = a.map(), z = v.s / 2; let [H, V] = dCellOf(v); H = Math.round(H); V = Math.round(V);
    const [h2, v2] = dClamp(H - (d.x < z ? 1 : d.x > m.w - z ? -1 : 0), V - (d.y < z ? 1 : d.y > m.h - z ? -1 : 0));
    if (h2 !== H || v2 !== V) dPut(v, h2, v2);
  },
  dragKeep: () => frameOn(), // (over no star the line stays on the last one: FUN_1080_09e5)
  starDrag(sid) { if (!frameOn()) return false; const f = fleetAtD(sid), a = window.HOAPI; return { fleet: f ? f.id : null, sel: f ? f.id : a.UI.sel === sid ? a.UI.selFleet : null }; },
  // let go over empty space: nothing changes; on the fleet's own star, pressed 16 ticks or more: its orders cleared, sound 4000 (FUN_1080_0ba7 @0bea, @0d44-0d94); anything else is the page's
  dropFleet(f, tgt, o) {
    if (!frameOn() || (tgt != null && tgt !== f.star)) return false;
    const a = window.HOAPI; if (tgt == null || o.ms < 16000 / 60 || (a.turnLock && a.turnLock('route'))) return true;
    HO.cancelMove(a.G, f); a.Sound.play(4000); return true;
  },
  starFleet(sid) { const f = frameOn() ? fleetAtD(sid) : null; return f ? f.id : null; }, // (a finger's way in: classic ui.js fingerStar)
  nameStarLayout(f, o) { return winOn() && window.HOWIN31 && window.HOWIN31.nameStar ? window.HOWIN31.nameStar(f, o) : frameOn() ? nameStarDos(f, o) : false; },
  closingGame(go) { return frameOn() ? closingGameDos(go) : false; },
  // (a question whose caller asks for the program's Yes/No box: labels ['Yes', 'No'], the remake's own words before they are put in the page's language, or labels.yesNo)
  confirm(text, yes, labels) {
    if (!frameOn()) return false;
    const yn = !!labels && (!!labels.yesNo || (labels[0] === 'Yes' && labels[1] === 'No')), go = { label: labels ? tx(labels[0]) : 'OK', def: true, fn: yes }, no = { label: labels ? tx(labels[1]) : 'Cancel' };
    // (DOS: a question puts Cancel first and the action after it, as in its captured questions (revert, abandon); its Yes/No box keeps Yes, No)
    return !!alertDos([typeof text === 'string' ? text : (text.textContent || '')], yn || winOn() ? [go, no] : [no, go], { yesNo: yn });
  },
  alert(kind, text, yes, own) {
    if (!frameOn()) return false;
    const W5060 = own ? [String(text)] : [tx('Warning! You are not spending enough money to support some of your colonies.  Do you really want to abandon them?')]; // (own: Full Hoedown's Let 'em Die joke in its place)
    // (End Turn with colonies left short: the program's box 5060, its words and its buttons Cancel and Let 'em Die, captured (Jake's image0056, 0087; DOSBox 6 Dec 2026,
    // v20dos-orig-alert-abandon.png: the D underlined, the label "Let 'em ~Die" in the program; the English only, as no other build's label is known)
    if (kind === 'underfunded' && !winOn()) return whyOn(own, yes, alertDos(W5060, [{ label: tx('Cancel') }, { label: tx('Let ’em Die'), hot: tx('Let ’em Die') === 'Let ’em Die' ? 8 : -1, fn: yes }]));
    // (the Windows program's the same box, its words and Cancel, Let 'em Die with a straight quote: Jake's win20-jake-vga16-shot0025.png, 0029)
    if (kind === 'underfunded') return whyOn(own, yes, alertDos(W5060, [{ label: tx('Cancel') }, { label: tx('Let ’em Die').replace(/’/g, "'"), def: true, fn: yes }]));
    return !!alertDos([typeof text === 'string' ? text : (text.textContent || '')], winOn() ? [{ label: 'OK', def: true, fn: yes }, { label: 'Cancel' }] : [{ label: 'Cancel' }, { label: 'OK', fn: yes }]); // (DOS: Cancel first, as in its captured questions)
  },
  get why() { return frameOn() ? () => ({ line: true, anytime: true }) : null; }, // ("Why?" on a report, js/why.js: both programs' budget panes draw the least share, and Fix Spending can always be chosen)
  plainAlert(text) { return frameOn() && !winOn() ? !!alertDos([text], [{ label: 'OK', def: true }], { plain: true }) : false; }, // (the box without the mascot: MsgBox)
  allLangs: true, // (its own panes in every language: js/skins/classic/ui.js PW)
  window(name) { if (name === 'fixspending' && window.HOAPI.G) { fixStepDos(); return true; } // (Fix Spending in the report bubble: fixStepDos below)
    if (name === 'saved' && winOn() && window.HOWIN31 && window.HOWIN31.show('fileOpen', arguments[1])) return true; // (the Windows program's File Open window, template 12)
    if (winOn() && window.HOAPI.G && window.HOWIN31 && W31WIN[name] && window.HOWIN31.show(W31WIN[name], arguments[1])) return true; // (the Windows program's own windows: js/skins/dos/win31/dialogs.js)
    if (!frameOn() || !window.HOAPI.G) return false; if (name === 'autoplay') return autoPlayDos(); if (name === 'fleets') return fleetsDos(); if (name === 'types') return shipTypesDos(arguments[1]); if (name === 'build') return buildDos(arguments[1]); if (name === 'stars') return starsDos(); if (name === 'compare') return compareDos(); if (name === 'reports') return winPane('w31rep') || reportsDos(); if (name === 'group') return organizeDos(arguments[1]); if (name === 'chat') return chatDos(); return false; },
  newGame(f) { createGalaxyDos(f); },
  keyName(k) { return winOn() ? ((WINKEY[k]) || k) : '[' + k + ']'; }, // (the Windows menus write the key plain, "Ctrl+S", as captured, win20-jake-vga16-shot0007.png)
  // (the page's game commands with no place in the program's menus, modern conveniences only: in Options, never Help; the Ships menu's own
  // "Build Ships at <star>…" and "Review Battle at <star>…" are the page's Build ships and Review battle: layoutMenus)
  leftoverMenu: 'Options',
  covers: ['Ships/Build ships at selected colony…', 'Ships/Review battle…'],
  hoIntoLast() { return winOn() && frameOn(); }, // (the Windows program has no Ho! item: the remake's own commands go to the end of Help) // (the Windows look: the Windows program's keys, WINKEY)
  menus(menus) { const k = (m, l, key) => { const f = (menus[m] || []).find(i => i[0] === l); if (f) f[5] = key; }; k('Ships', 'List all fleets…', 'Ctrl+L'); k('Galaxy', 'Report window…', 'Alt+2'); },
  // the DOS title screen: the two halves of its credits picture
  title(frame, IMG, Sound) {
    const top = IMG[P + 'd998'], bot = IMG[P + 'd999'];
    if (!top || !bot) return false;
    frame.width = 383; frame.height = 236;
    const x = frame.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 383, 113);
    x.fillStyle = '#fff'; x.fillRect(0, 113, 383, 123); // the lower half is drawn on white
    x.drawImage(top, 0, 0); x.drawImage(bot, 0, 113);
    Sound.play(2000);
    startupDos();
    return true;
  },
  lookOptions(where) { return w31Colours(where); },
  page(doc) {
    const c = doc.querySelector('#titlescreen .credit');
    if (c) c.textContent = 'With the art and sounds of Spaceward Ho! 2.0 for DOS (New World Computing, 1993). DOS programming by Ed Murphy.';
    const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho! 2.0';
    frameSetup(doc.documentElement);
  },
};

// ---- the Windows 3.1 look's display: 16 colours (VGA, the default: what Windows 3.1 shipped with) or 256 colours (docs/win20-findings.md; the colours are
// CSS variables in js/os/win31.css and js/skins/dos/win31/dialog.js, switched by html.w31-256). Kept in the browser as the Amiga skin keeps its pixels
// (localStorage "ho5.dos.colors"), offered with the Skin and OS look pickers (T.lookOptions: the title screen while the look is Windows 3.1, Skin and OS look…)
// and in Preferences; it takes effect at once.
const W31KEY = 'ho5.dos.colors';
const w31Mode = () => { try { return localStorage.getItem(W31KEY) === '256' ? '256' : '16'; } catch (e) { return '16'; } };
function setW31Mode(m) {
  try { if (m === '256') localStorage.setItem(W31KEY, '256'); else localStorage.removeItem(W31KEY); } catch (e) { /* not kept */ }
  document.documentElement.classList.toggle('w31-256', m === '256');
  for (const s of document.querySelectorAll('select.w31-colsel')) s.value = m;
  const a = window.HOAPI; if (a && a.G && winOn()) a.renderPanel(); // (the panes' bars take the display's colours)
}
document.documentElement.classList.toggle('w31-256', w31Mode() === '256');
function w31Colours(where) {
  const a = window.HOAPI, el = a ? a.el : null; if (!el) return null;
  const s = el('select', { class: 'w31-colsel', name: where === 'newgame' ? null : 'w31colors', 'aria-label': 'Windows 3.1 colours' },
    el('option', { value: '16' }, '16 colours (VGA)'), el('option', { value: '256' }, '256 colours'));
  s.value = w31Mode();
  s.addEventListener('change', (e) => { e.stopPropagation(); setW31Mode(s.value); });
  const row = el('label', { class: where === 'prefs' ? 'w31-colrow' : 'tskin w31-colrow' }, el('span', null, 'Windows 3.1 colours'), ' ', s);
  // (on the title screen only while the look is Windows 3.1; in Skin and OS look… and Preferences always, as the look may be chosen there)
  if (where === 'title' || where === 'newgame') {
    const sync = () => { row.hidden = !document.documentElement.classList.contains('os-win31'); };
    sync(); new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  return row;
}

// ---- the menu bar (see menuLayout in HOTHEME) ----
function menuLayoutDos() {
  const A = () => window.HOAPI, G = () => A() && A().G, H = () => window.HO;
  const noGame = () => !G(), off = () => true;
  const orgGhost = () => { const f = noGame() ? null : A().curFleet && A().curFleet(); return !f || f.star == null || f.to != null || Object.keys(f.ships).length !== 1; };
  const it = (label, fn, o) => { o = o || {}; return [label, fn, o.shown || null, o.checked || null, o.ghost || null, o.key || null]; };
  const rs = () => (G() ? H().rules(G()) : {});
  const star = () => (G() && A().UI.sel != null ? G().stars[A().UI.sel] : null);
  const mine = () => !!star() && star().owner === A().ME;
  const win = (window.HOSKINS && HOSKINS.os) || '';
  const M = {
    File: [
      it('About Ho!…', () => (frameOn() ? aboutDos() : A().openAbout())), '-',
      ['New Game…', 'Game/New game…'],
      it('Open Game…', () => A().openSavedGames()),
      it('Save Game', () => {}, { ghost: off, key: 'Ctrl+S' }),
      it('Revert To Saved', () => {}, { ghost: off }),
      it('Close', () => A().quitToTitle(), { ghost: noGame, key: 'Ctrl+W' }), '-',
      it('End Turn', () => { const b = document.querySelector('#msg .clock'); if (b) b.click(); else if (G()) A().doEndTurn(); }, { ghost: noGame, key: 'Ctrl+T' }),
      it('End Turn & Switch Players', () => A().switchPlayers(), { ghost: () => noGame() || !rs().switchPlayers || !A().hotSeat(), key: '\\' }), '-', // (always listed, dimmed out of a hot-seat game, "[\\]": v20dos-orig-menu-f.png)
      it('Exit', () => A().quitToTitle())],
    Options: [
      // (which items the program greys, and when: its menu set-up FUN_b000_2998, positions 0x16-0x2a, the Windows program's FUN_1090_0388 the same by ids 0x12d-0x1f7,
      // read 16 Dec 2026. Force Turn Update only for the game's first human (the header's +6 word, the number of computers, is the first human's slot) in a game of
      // more than one human; I'll Update Turns while the player is in the game (+0x282's state under 4), ticked: the program sets its flag in a one-human game,
      // and the remake's machine always works out the turns; Set Polling Time in any game; Send Message from 2001)
      it('Force Turn Update', () => A().forceEndTurn(), { ghost: () => noGame() || !rs().forceEndTurn || !A().hotSeat() || (G().players.find(p => p.human) || {}).id !== A().ME }),
      ['Auto Play…', 'Game/Auto play…'],
      it('I’ll Update Turns', () => {}, { ghost: () => noGame() || !A().me().alive, checked: () => !noGame() }), '-', // (a click flips the program's flag, which hands the turns to another machine: the remake has none, so the tick stays)
      it('Set Polling Time…', () => (frameOn() ? pollSpeedDos() : A().openPrefs()), { ghost: noGame }), // (its window: the DOS program's PollSpeedDlgBox below; the Windows program's template 26, js/skins/dos/win31/hook.js)
      it('Set Battle Speed…', () => (frameOn() ? battleSpeedDos() : A().openPrefs()), { ghost: noGame }), '-',
      it('Show Event Messages', () => { const P = A().Prefs; P.showMsgs = P.showMsgs === false; A().savePrefs(); }, { ghost: noGame, checked: () => A().Prefs.showMsgs !== false }),
      it('Review Announced Battles', () => { A().Prefs.review = !A().prefReview(); A().savePrefs(); }, { ghost: noGame, checked: () => A().prefReview() }),
      it('Give Overspending Warnings', () => { const g = G(); g.opts.overspendWarnings = g.opts.overspendWarnings === false; A().save(); }, { ghost: noGame, checked: () => !!G() && G().opts.overspendWarnings !== false }),
      it('Sound', () => { A().Sound.on = !A().Sound.on; A().savePrefs(); }, { checked: () => A().Sound.on })],
    Ships: [
      // (its own item: it borrowed the classic Scrap ship types…, which is shown since 12 Dec 2026 (918985f3) only where the rules have that window, and so had gone)
      it('List Ship Types…', () => A().openScrapTypes(), { ghost: noGame }),
      it('Create New Ship Type…', () => (frameOn() ? newTypeDos() : A().openBuild(star().id)), { ghost: () => noGame() || (!frameOn() && !mine()), key: 'Ctrl+K' }), '-',
      ['List All Fleets…', 'Ships/List all fleets…'], // (its key [Ctrl+L] is put on the classic item in T.menus)
      // (the line changes with the selection, FUN_b000_2998: "~Organize Ships..." (358), dimmed "No ships to organize..." (359) when there is nothing to organize)
      it(() => (orgGhost() ? A().tl('No ships to organize…') : A().tl('Organize Ships…')), () => { const f = A().curFleet && A().curFleet(); if (f && f.star != null) ((winOn() && window.HOWIN31 && window.HOWIN31.show('group', f.star)) || organizeDos(f.star)); }, { ghost: orgGhost, key: 'Ctrl+O' }),
      it(() => (mine() ? A().tl('Build Ships at %s…', star().name) : A().tl('Can’t Build Ships Here…')), () => { if (mine()) A().openBuild(star().id); }, { ghost: () => noGame() || !mine(), key: 'Ctrl+B' }),
      ['Scrap Current Fleet', 'Ships/#3'], '-',
      // (captured: "Review Battle at <star>…" [Ctrl+R] shows the selected star's last battle; "No Battles here…" is dimmed)
      it(() => { const bs = !noGame() && star() ? A().lastBattles(star().id) : []; return bs.length ? A().tl('Review Battle at %s…', star().name) : A().tl('No Battles here…'); }, () => { const bs = star() ? A().lastBattles(star().id) : []; if (bs.length) A().openBattle(bs[0].id); }, { ghost: () => noGame() || !star() || !A().lastBattles(star().id).length, key: 'Ctrl+R' })],
    Galaxy: [
      it('Compare Players…', () => A().openCompare(), { shown: () => !!G() && !!rs().compare, key: 'Ctrl+Y' }), ['List All Explored Stars…', 'Galaxy/List explored stars…'], ['Send Message…', 'Galaxy/Send a message…', null, null, () => noGame() || G().year < 2001], '-', // (the classic command, greyed as the program greys it: before 2001)
      it('Zoom In', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1.3); }, { ghost: () => noGame() || atZoomD(dzs().length - 1), key: '+' }), it('Zoom Out', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1 / 1.3); }, { ghost: () => noGame() || atZoomD(0), key: '-' }), '-',
      it('Fix Spending', () => A().openFixSpending(), { shown: () => !!G() && !!rs().fixSpending, ghost: noGame, key: 'Ctrl+F' })],
    Window: [it('Tech Spending', () => {}, { checked: () => true, key: 'Alt+1' }), ['Reports…', 'Galaxy/Report window…'], // ("Reports...": v20dos-orig-menu-w.png)
      it('Game Info…', () => ((winOn() && window.HOWIN31 && window.HOWIN31.show('gameInfo')) || gameInfoDos()), { ghost: noGame, shown: () => !!G() && !!G().opts.modern })] // (a modern convenience: not in either program's Window menu; the remake's own place for the Player Entry window's Info..., gameInfo) // (the program's Window menu: Tech Spending, checked while its window shows; the remake's panel always shows it)
  };
  if (win === 'win31' && frameOn()) {
    // The Windows program's menus as captured (Jake's game, win20-jake-vga16-shot0007 to 0011, 0054, 0059; MENU 1 in WINHO.EXE): the words, the order, the separators.
    // Page Setup and Print Map: the program's Print Map says "Unable to create printer device context" when there is no printer (shot0067); the remake prints nothing, so
    // it says that (T.printAlert); Page Setup is dimmed (its box was not captured).
    const endTurn = M.File.find(i => i[0] === 'End Turn'), exit = M.File.find(i => i[0] === 'Exit');
    M.File = [['New…', 'Game/New game…'], it('Open…', () => A().openSavedGames()), it('Save…', () => A().save(true), { ghost: noGame, key: 'Ctrl+S' }), it('Revert to Saved…', () => {}, { ghost: off }),
      it('Close…', () => A().quitToTitle(), { ghost: noGame, key: 'Ctrl+W' }), '-', endTurn,
      it('End Turn & Switch Players', () => A().switchPlayers(), { ghost: () => noGame() || !rs().switchPlayers || !A().hotSeat(), key: 'Ctrl+/' }), '-',
      it('Page Setup…', () => printMapAlert(), { ghost: noGame }), it('Print Map…', () => printMapAlert(), { ghost: noGame, key: 'Ctrl+P' }), '-', exit];
    // Save... and I'll Update Turns are enabled in the program (shots 7 and 8, I'll Update Turns ticked: the machine works out its own turns). Save... saves the game
    // now (the remake also saves after every move); I'll Update Turns stays ticked (there is no other machine to wait for). Revert to Saved... stays dimmed: the
    // remake keeps no older copy of the game to go back to.
    M.Window = [it('Tech Spending Window', () => winPane('w31tech'), { key: 'Alt+1' }), ['Report Window', 'Galaxy/Report window…'], '-', it('Clean Up Windows', () => { const s = star(); if (s) { A().centerOn(s.id); A().draw(); } }), M.Window[2]]; // (Clean Up puts the windows back in their places, which here they never leave, and the map on the selected star; one put away stays away: the running program, 1 Jan 2027)
    M.Help = [it('Help on Ho!', () => A().openWinHelp(), { key: 'F1' })]; // (F1 shown and taken, as captured: shot 54; dosKeys)
  } else if (win === 'win31') M.Help = [['How to play', 'Help/How to play']];
  return M;
}

// The program reds the hot letter of every enabled menu item, as of the menus (the pool's "~Scrap Current Fleet" marks it; read off the captured menus
// v20dos-orig-menu-*.png and v20dos-orig-alert-force.png; a ghosted item shows none). The German program's strings carry no "~", so only the English words are marked.
const MENU_HOT = { 'About Ho!…': 0, 'New Game…': 0, 'Open Game…': 0, 'Close': 0, 'End Turn': 0, 'Exit': 1,
  'Force Turn Update': 0, 'Auto Play…': 0, 'I’ll Update Turns': 0, 'Set Polling Time…': 4, 'Set Battle Speed…': 4, 'Show Event Messages': 5, 'Review Announced Battles': 0, 'Give Overspending Warnings': 0, 'Sound': 0,
  'List Ship Types…': 0, 'Create New Ship Type…': 7, 'List All Fleets…': 9, 'Organize Ships…': 0, 'Scrap Current Fleet': 0,
  'Compare Players…': 0, 'List All Explored Stars…': 0, 'Send Message…': 5, 'Zoom In': 5, 'Zoom Out': 5, 'Fix Spending': 0, 'Reports…': 0, 'Tech Spending': 0 };
// The Windows program's (MENU 1, the private repo's extracted/win-2.0/resources/menus.txt): its hot letters underlined, where they differ from the DOS program's
// (the Ships menu's List Ship Types, Organize, Build Ships at, Scrap Current Fleet and No Battles here carry no underline in the running program, captured
// win20-orig-vga16-shipsmenu.png: it sets them from its strings, 354-361, which have no "&"; menus.txt's "&L", "&O", "&B", "&S", "He&re" never show)
const WIN_HOT = Object.assign({}, MENU_HOT, { 'Give Overspending Warnings': 5, 'End Turn & Switch Players': 'End Turn & Switch Players'.indexOf('Switch') + 1, 'List Ship Types…': -1, 'Organize Ships…': -1, 'Scrap Current Fleet': -1, 'No Battles Here…': -1, 'Review Battle at': -1, 'Save Game': 0, 'Revert To Saved': 0,
  'New…': 0, 'Open…': 0, 'Save…': 0, 'Revert to Saved…': 0, 'Close…': 0, 'Page Setup…': 7, 'Print Map…': 0, 'Tech Spending Window': 0, 'Report Window': 0, 'Clean Up Windows': 0, 'Help on Ho!': 0 });
// The Windows program's End Turn in 2000 (WINHO.EXE 1050:0fcd-10b2, read in the disassembly: Ghidra's C of FUN_1050_0d02 lost it): when the year-2000 turn is
// done and the header's +0xc is still -1, unless the galaxy has 20 players, one human is asked ALERT 3230 (kind 1, "&Wait", "&Continue": "%s, do you want to play
// alone, or wait for more humans to join?\n\n(Computer Opponents: %s)", Jake's win20-jake-vga16-shot0005.png); Continue (201) sets +0xc to 0 and the turn is
// worked out, Wait leaves the turn undone, so End Turn asks again. (Two humans or more are asked ALERT 3070 instead: the remake's hot seat has its own hand-over.)
// The same as Mac 3.0.1's ALRT 3230 (js/skins/mac12/ui.js playAlone301). Asked in the DOS ruleset only (the question is 2.0's); the answer is kept with the game.
function playAloneWin(g, go) {
  const a = window.HOAPI; if (!g || g.year !== 2000 || g.alone20 || g.players.length >= 20 || window.HO.rules(g).id !== 'dos') return false;
  if (g.players.filter(p => p.human).length >= 2 || (a.me && !a.me())) return false;
  const me = a.me(), comps = g.players.filter(p => !p.human).length;
  return !!alertDos([`${me.name}, do you want to play alone, or wait for more humans to join?`, `(Computer Opponents: ${comps})`],
    [{ label: 'Wait', cells: 9, hot: 0 }, { label: 'Continue', cells: 9, hot: 0, def: true, fn: () => { g.alone20 = true; go(); } }]); // (the DOS program's labels "  ~Wait  " and "~Continue": 80 wide, W and C underlined, captured)
}
// Print Map without a printer: the program's alert (captured, win20-jake-vga16-shot0067.png), the remake prints nothing
function printMapAlert() { if (!(window.HOWIN31 && window.HOWIN31.printAlert && window.HOWIN31.printAlert())) window.HOAPI.toast('There is no printer available'); } // (Page Setup... too: Jake's 28 Nov set)
function hotMenus() {
  // (the Windows program's items end in three full stops, "Save...": menus.txt and every captured menu, win20-jake-vga16-shot0007-0011; MS Sans Serif and the
  // System font have no "…", which they drew as a block)
  const dots = (b) => { if (!winOn() && !frameOn()) return; // (both programs write three dots: the DOS menus too, v20dos-orig-menu-f.png)
  const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (n.nodeValue.includes('…')) n.nodeValue = n.nodeValue.replace(/…/g, '...'); else if (winOn() && n.nodeValue.includes('’')) n.nodeValue = n.nodeValue.replace(/’/g, "'"); }; // (its own words have the straight mark: "I'll Update Turns")
  const mark = (dd) => { dd.querySelectorAll('button[role=menuitem]').forEach(b => { mark1(b); dots(b); });
    // (the program's own words are "&Tech Spending Window  ", with two spaces before the tab: the Window menu's keys stand 8 further out for it)
    if (winOn()) { const k = [...dd.querySelectorAll('.mkey')].find(x => x.textContent === 'Alt+1'), n = k && k.previousSibling; if (n && !k.dataset.wide) { k.dataset.wide = '1'; const w = document.createElement('span'); w.style.paddingRight = 'calc(8 * var(--du))'; n.before(w); w.append(n); } } };
  const mark1 = (b) => {
    if (b.dataset.hot || (b.disabled && !winOn()) || !frameOn()) return;
    const n = b.firstChild; if (!n || n.nodeType !== 3) return;
    const t = n.nodeValue, W = winOn(); let i = (W ? WIN_HOT : MENU_HOT)[t];
    if (i == null && /^Build Ships at /.test(t) && !W) i = 0;
    if (i == null && /^Review Battle at /.test(t) && !W) i = 0;
    if (i == null || i < 0 || i >= t.length) return;
    b.dataset.hot = '1'; const sp = document.createElement('span'); sp.className = 'mhot'; sp.textContent = t[i];
    const w = document.createElement('span'); w.setAttribute('translate', 'no'); w.append(t.slice(0, i), sp, t.slice(i + 1)); n.replaceWith(w);
  };
  // The DOS program's highlight (seen 21 Dec 2026 in DOSBox-X): a menu opens with its first item highlighted, dimmed or not; the pointer alone
  // moves nothing; with the button held the highlight follows it over every item, a dimmed one too (black words on the green); let go on an
  // item it is chosen, on a dimmed one it beeps (ghostPress) and the menu stays with the highlight there. The arrow keys skip dimmed items.
  const dosLook = () => /\bos-dos\b/.test(document.documentElement.className);
  const hlSet = (dd, b) => { dd.querySelectorAll('.dhl').forEach(x => x.classList.remove('dhl')); if (b) b.classList.add('dhl'); };
  const hl = (dd) => {
    if (!dosLook()) return;
    if (!dd.querySelector('.dhl')) hlSet(dd, dd.querySelector('button[role=menuitem]'));
    if (dd.dataset.dhl) return; dd.dataset.dhl = '1';
    let down = null;
    const at = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && dd.contains(t) ? t.closest('button[role=menuitem]') : null; };
    dd.addEventListener('pointerdown', (e) => { if (!dosLook()) return; down = at(e); if (down) hlSet(dd, down); });
    dd.addEventListener('pointermove', (e) => { if (!dosLook() || !(e.buttons & 1)) return; const b = at(e); if (b) hlSet(dd, b); });
    let stay = false; // (let go on a dimmed item: the menu stays, so that click does not reach the page's close-every-menu)
    dd.addEventListener('pointerup', (e) => { if (!dosLook()) return; const b = at(e); stay = !!(b && b.disabled); if (b && down && b !== down && !b.disabled) b.click(); down = null; });
    dd.addEventListener('click', (e) => { if (stay && dosLook()) { e.stopPropagation(); stay = false; } });
  };
  document.addEventListener('keydown', (e) => {
    const dd = document.querySelector('#menubar .dropdown.open'); if (!dd || !dosLook() || !/^(ArrowDown|ArrowUp|Enter)$/.test(e.key)) return;
    const bs = [...dd.querySelectorAll('button[role=menuitem]')], cur = dd.querySelector('.dhl'); e.preventDefault();
    if (e.key === 'Enter') { if (cur && !cur.disabled) cur.click(); return; }
    const on = bs.filter(b => !b.disabled || b === cur), i = on.indexOf(cur), d = e.key === 'ArrowDown' ? 1 : -1;
    let j = i; do { j = (j + d + on.length) % on.length; } while (on[j].disabled && j !== i);
    hlSet(dd, on[j]);
  });
  new MutationObserver(() => document.querySelectorAll('.dropdown.open').forEach(dd => { mark(dd); hl(dd); })).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
}
// The key equivalents the menus show ("[Ctrl+K]"): the keys the browser lets a page have. Ctrl+W, Ctrl+T and Ctrl+N belong to the browser (kept difference); the first letter T
// of the classic skin ends the turn.
// The Windows program's own keys where they differ from the DOS program's (WINHO.EXE's MENU 1, extracted/win-2.0/resources/menus.txt in the private repo; captured
// for Compare Players): shown and taken with the Windows look, the DOS ones with the DOS look. (Its Alt+2 for the Report Window and Ctrl+/ for End Turn & Switch
// Players are on the classic skin's items the layout borrows, which carry no key here: not shown.)
const WINKEY = { 'Ctrl+Y': 'Ctrl+M', '+': 'Ctrl+=', '-': 'Ctrl+-' }, WINKEY_DOS = { 'Ctrl+M': 'Ctrl+Y', 'Ctrl+=': '+', 'Ctrl+-': '-' };
function dosKeys() {
  // The Windows look's menu bar: Alt+letter opens the menu whose underlined first letter it is, and a letter chosen in an open menu presses the item with that underlined letter
  // F1: Help on Ho! (the Windows program's Help menu, shot 54), the remake's How to play; not while a window of the remake's is open
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F1' || !frameOn() || !winOn() || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.scrim')) return;
    e.preventDefault(); window.HOAPI.openWinHelp();
  });
  document.addEventListener('keydown', (e) => {
    if (!frameOn() || !winOn() || e.ctrlKey || e.metaKey || e.shiftKey || e.key.length !== 1 || !/[a-z]/i.test(e.key)) return;
    const k = e.key.toLowerCase(), open = document.querySelector('#menubar .dropdown.open');
    if (open && !e.altKey) { const b = [...open.querySelectorAll('button[role=menuitem]:not(:disabled)')].find(x => { const h = x.querySelector('.mhot'); return h && h.textContent.toLowerCase() === k; }); if (b) { e.preventDefault(); b.click(); } return; }
    if (!e.altKey || document.querySelector('.scrim')) return;
    const m = [...document.querySelectorAll('#menubar .mbtn:not(.logo)')].find(x => x.textContent.trim().charAt(0).toLowerCase() === k); if (m) { e.preventDefault(); m.click(); }
  });
  // (Escape closes an open menu, as in both programs; found by real-play: a menu left open by Escape covered the map)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !frameOn()) return;
    const open = document.querySelectorAll('#menubar .dropdown.open'); if (!open.length) return;
    open.forEach(d => { d.classList.remove('open'); if (d.previousElementSibling) d.previousElementSibling.setAttribute('aria-expanded', 'false'); }); e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    const a = window.HOAPI; if (!frameOn() || !a || !a.G || document.querySelector('.scrim') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    let k = null;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.length === 1) k = 'Ctrl+' + e.key.toUpperCase();
    else if (e.altKey && !e.ctrlKey && /^[12]$/.test(e.key)) k = 'Alt+' + e.key;
    else if (!e.ctrlKey && !e.altKey && !e.metaKey && (e.key === '+' || e.key === '-' || e.key === '=')) k = e.key === '=' ? '+' : e.key;
    if (!k) return;
    if (winOn()) { if (WINKEY_DOS[k]) k = WINKEY_DOS[k]; else if (WINKEY[k]) return; } // (the Windows look takes the Windows program's keys, not the DOS ones)
    if (k === 'Alt+2') { e.preventDefault(); a.openReports(); return; } // (Reports..., Report Window: borrowed from the page's menus, so no function in the layout; the key did nothing until 1 Jan 2027)
    const M = window.HOTHEME.menuLayoutNow ? window.HOTHEME.menuLayoutNow() : menuLayoutDos(); // (with the Windows look's own windows, win31/hook.js: until 2 Jan 2027 Ctrl+K opened the DOS window there)
    for (const m in M) for (const it of M[m]) if (it[5] === k) { if (typeof it[1] !== 'function' || (it[2] && !it[2]()) || (it[4] && it[4]())) return; e.preventDefault(); it[1](); return; }
  });
}
// The Windows program's main window keys (WNDPROC 10e0:02fd, its WM_CHAR at 10e0:0435; read 3 Dec 2026): a letter picks a star by the first letters
// of its name (FUN_1080_0364: what was typed with no pause of a second (60 of GetTickCount / 16), six letters at most and the click past them, matched
// without case, the selected star first and then from the first star; no match, nothing); Tab the next of your fleets at the star (FUN_1080_0831).
// So plain T picks a star there; Ctrl+T ends the turn (lettersPickStars). Enter steps the report bubble (the remake's card takes Enter). The DOS
// program does the same, tried in DOSBox on 6 Dec 2026 (its code not found): R picked Remus, "reg" typed quickly Regulus, "ro" Romula; T and then U
// a second later Ursula (with 0.8 seconds between, Turin: the pause is between 0.8 and 1 second); X, which no star starts with, nothing; Tab the next
// of the star's fleets, around to the first again; Ctrl+T ends the turn; Return steps the report bubble and with none does nothing. Not seen in DOS:
// the six-letter cap and its beep (no two of its stars share six letters, and its sound did not reach DOSBox's capture), kept from the Windows program.
const typedW = { s: '', t: 0 };
function winKeys() {
  document.addEventListener('keydown', (e) => {
    const a = window.HOAPI, g = a && a.G;
    if (!frameOn() || !g || a.UI.modal || document.querySelector('.scrim') || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || (e.shiftKey && a.shiftItem && a.shiftItem(e))) return; // (Shift + a command's key runs the command)
    if (document.querySelector('#menubar .dropdown.open')) return;
    if (e.key === 'Tab') {
      if (tabPage(e)) { if (e.target === document.body) e.stopImmediatePropagation(); return; } // (the page's own from a bar or button the keyboard is on, with Shift, and where there is no other fleet)
      const s = a.UI.sel != null && g.stars[a.UI.sel]; if (!s) return;
      const fs = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === s.id && f.to == null)); e.stopImmediatePropagation(); if (!fs.length || (fs.length === 1 && fs[0].id === a.UI.selFleet)) return;
      e.preventDefault();
      const i = fs.findIndex(f => f.id === a.UI.selFleet); a.UI.selFleet = fs[(i + 1) % fs.length].id; a.renderPanel(); a.draw(); return;
    }
    if (!/^[A-Za-z]$/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const now = Date.now(); if (now - typedW.t > 960) typedW.s = '';
    if (typedW.s.length >= 6) { if (a.Sound) a.Sound.play(1000); return; }
    typedW.s += e.key.toLowerCase(); typedW.t = now;
    const hit = (x) => x && x.name.toLowerCase().startsWith(typedW.s), cur = a.UI.sel != null ? g.stars[a.UI.sel] : null;
    const st = hit(cur) ? cur : g.stars.find(hit);
    if (st && st !== cur) { a.UI.sel = st.id; a.UI.selFleet = null; a.renderPanel(); a.draw(); }
  }, true);
}
winKeys();
// F10, the program's boss key (FUN_9000_7450, which its event loop FUN_2000_fd17 calls on the key code 0x10c4, at any time, over any window): the screen goes to
// text mode and shows a DOS prompt, "C:\>" in grey at its top left, until a key is pressed, then the program sets its graphics mode again and redraws its screen
// (captured over the licence window: v20dos-orig-bosskey.png). Here a black page with the prompt in the VGA text mode's own 9 x 16 font (IBM VGA 9x16, int10h.org, CC BY-SA 4.0); a key or a click brings the page back.
function bossKey() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F10' || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !frameOn() || document.querySelector('.dd-boss')) return;
    e.preventDefault(); e.stopPropagation();
    const s = document.createElement('div'); s.className = 'dd-boss'; s.tabIndex = -1; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'C:\\>'); s.textContent = 'C:\\>';
    const was = document.activeElement, back = (ev) => { ev.preventDefault(); ev.stopPropagation(); s.remove(); document.removeEventListener('keydown', back, true); if (was && was.isConnected && was.focus) was.focus(); };
    setTimeout(() => document.addEventListener('keydown', back, true), 0); s.addEventListener('pointerdown', back);
    document.body.append(s); s.focus();
  }, true);
}
// A caption that is wider than its cell is drawn with the letters a pixel closer together (captured: a ship type named "wagon train 123" in the Ship Types list, whose words
// ("wagon train 123 (6/6) Fighter", 138 pixels) are squeezed into the 128-pixel cell, and Build's "Freedom (2/2) Colony Ship", 122 pixels in a 120-pixel cell, squeezed
// to 97, the capture's own width: measured 16 Dec 2026; the Mac 1.2 program does the same at 120 pixels), and what still does not fit is cut at the cell. The Name
// on the right is cut at its rectangle (captured: "wagon train" of "wagon train 123").
function condenseCaps() {
  const sel = '.dd-type .cap, .dd-qcell .cap';
  const fit = (c) => { c.classList.remove('cond'); if (c.scrollWidth > c.clientWidth + 0.5) c.classList.add('cond'); };
  const all = (n) => (n.matches && n.matches(sel) ? [n] : []).concat([...(n.querySelectorAll ? n.querySelectorAll(sel) : [])]);
  new MutationObserver((ms) => { if (!frameOn()) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) all(n).forEach(fit); }).observe(document.body, { subtree: true, childList: true });
}
// The Windows look in 16 colours (its VGA driver: Jake's Windows 3.1 battles, audit/win-2.0/captures/image0028-0060): each colour the nearest of the 16 as
// they show there; a bolt's outer lines take its inner side lines' colour (Weapons 2: red, olive, olive; Weapons 6: yellow, green, green). In 256 colours,
// and in the DOS look, the colours as they are.
const WIN16 = [[0, 0, 0], [0, 0, 170], [0, 0, 255], [0, 170, 85], [0, 255, 0], [0, 255, 255], [85, 170, 170], [134, 138, 142], [170, 0, 85], [170, 85, 170], [170, 170, 85], [194, 198, 202], [255, 0, 0], [255, 0, 255], [255, 255, 0], [255, 255, 255]];
function win16(cols, bolt) {
  if (!winOn() || document.documentElement.classList.contains('w31-256')) return cols;
  const rgb = (c) => { const m = /^#(..)(..)(..)$/.exec(c); if (m) return [1, 2, 3].map(i => parseInt(m[i], 16)); const n = String(c).match(/\d+/g).map(Number); return n.slice(0, 3); };
  const near = (c) => { const v = rgb(c); let b = WIN16[0], d = 1e9; for (const p of WIN16) { const e = (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2; if (e < d) { d = e; b = p; } } return `rgb(${b.join(',')})`; };
  const out = cols.map(near); if (bolt) out[2] = out[1]; return out;
}
// The Windows program's cross over a beaten side's face (FUN_1018_2590: two lines with a 2-pixel pen of 128, 0, 0, the face's rectangle grown by one): 34 x 34, its
// pixels as Jake's win20-jake-vga16-shot0049.png has them (the same pen pattern as the players pane's, frame.js .rx), the colour through the 16 colours (170, 0, 85 there)
function crossW(x, h, v) {
  const N = 34; x.fillStyle = win16(['#800000'])[0];
  for (let y = 0; y < N; y++) { const a = Math.max(0, y - 2), b = Math.min(N - 1, y + 1); x.fillRect(h + a, v + y, b - a + 1, 1); x.fillRect(h + N - 1 - b, v + y, b - a + 1, 1); }
}
// The pictures in 16 colours (the Windows look's "16 colours (VGA)" choice): Windows 3.1's VGA driver shows a 256-colour bitmap by putting each colour on the
// nearest of the 16 colours the VGA's DAC holds (the EGA palette: the dark ones at 42 of 63, the bright ones 63 with 21 in the other channels, the greys 21
// and 42), compared in the DAC's own 6-bit units (the 8-bit value >> 2), the first of Windows' order on a tie. Worked out from Jake's captures: every one of the
// 438 colours of the won, lost, About and Startup pictures (win20-jake-vga16-shot0037, 0050, 0057, 0001; 196,186 pixels) as captured, no dithering. Shown in
// Windows' own values for those 16 (navy 0, 0, 128 ...), as the rest of this look's frame. Done to every picture of the page's table (HOAPI.IMG) in place, and
// undone for 256 colours and the DOS look.
const VGA_WIN = [[0, 0, 0], [128, 0, 0], [0, 128, 0], [128, 128, 0], [0, 0, 128], [128, 0, 128], [0, 128, 128], [192, 192, 192], [128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [0, 0, 255], [255, 0, 255], [0, 255, 255], [255, 255, 255]];
const VGA_DAC = [[0, 0, 0], [42, 0, 0], [0, 42, 0], [42, 42, 0], [0, 0, 42], [42, 0, 42], [0, 42, 42], [42, 42, 42], [21, 21, 21], [63, 21, 21], [21, 63, 21], [63, 63, 21], [21, 21, 63], [63, 21, 63], [21, 63, 63], [63, 63, 63]];
const VGA_SEEN = [[0, 0, 0], [170, 0, 85], [0, 170, 85], [170, 170, 85], [0, 0, 170], [170, 85, 170], [85, 170, 170], [194, 198, 202], [134, 138, 142], [255, 0, 0], [0, 255, 0], [255, 255, 0], [0, 0, 255], [255, 0, 255], [0, 255, 255], [255, 255, 255]]; // (VGA_WIN's 16 as the captures have them: WIN16)
const VGA_MEMO = new Map();
function vga16(r, g, b) {
  const key = (r << 16) | (g << 8) | b; let i = VGA_MEMO.get(key);
  if (i == null) { const v = [r >> 2, g >> 2, b >> 2]; let e0 = 1e9; i = 0; VGA_DAC.forEach((d, k) => { const e = (v[0] - d[0]) ** 2 + (v[1] - d[1]) ** 2 + (v[2] - d[2]) ** 2; if (e < e0) { e0 = e; i = k; } }); VGA_MEMO.set(key, i); }
  return VGA_WIN[i];
}
// The pictures in 256 colours: Windows keeps 20 of the 256 for itself, and eight of those are the program's own too, so 12 of its 256 find no room (its greys but the
// cube's, and the two darkest blues) and show as the nearest colour that did: Windows' own greys and cream, the cube's greys, the darkest red. Worked out from how Windows
// fills the screen's palette, and as captured in every one the map has (26 Dec 2026, the running program with the S3 driver).
const WIN256 = new Map([[0x000010, 0], [0x000020, 0x000030], [0x101010, 0x100000], [0x202020, 0x303030], [0x454545, 0x303030], [0x555555, 0x656565], [0x757575, 0x828282], [0x8a8a8a, 0x828282], [0xaaaaaa, 0xa2a2a6], [0xbababa, 0xc3c3c3], [0xdfdfdf, 0xcfcfcf], [0xefefef, 0xfffbf3]]);
const win256 = (r, g, b) => { const c = (r << 16) | (g << 8) | b, t = WIN256.get(c); return t == null ? [r, g, b] : [t >> 16, (t >> 8) & 255, t & 255]; };
const pics16 = { on: false, pending: 0 };
function pictures16() {
  const a = window.HOAPI, de = document.documentElement; if (!a || !a.IMG) return;
  const on = winOn() ? de.classList.contains('w31-256') ? '256' : '16' : ''; // (which colours the pictures are to be in; none: as they are, the DOS look)
  let changed = false;
  // (the new picture takes the old one's place in the table when it has loaded: given to the old one, a draw meanwhile found nothing there, and the map came up without its planets for a moment)
  const swap = (key, im, src, was) => { const n = new Image(), end = () => { im._swap = false; if (--pics16.pending === 0) { if (pictures16()) return; redraw16(); } }; im._swap = true; pics16.pending++; if (was) { n._src256 = was; n._cols = on; }
    n.onload = () => { if (a.IMG[key] === im) a.IMG[key] = n; end(); }; n.onerror = end; n.src = src; changed = true; };
  for (const [key, im] of Object.entries(a.IMG)) {
    const small = /^dos:d12[6-9]\d\d$/.test(key); // (a small ship part's own black is clear: HOWIN31.shipPic)
    if (!im || !im.src || typeof im.src !== 'string' || im._swap) continue;
    if (on && im._src256 && im._cols !== on) swap(key, im, im._src256); // (from 16 to 256 colours or back: first as they are, then again)
    else if (on && !im._src256) {
      if (!im.complete || !im.naturalWidth) continue; // (looked at again when it has loaded)
      try {
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (let k = 0; k < p.length; k += 4) { if (!p[k + 3]) continue; if (small && on === '16' && !(p[k] | p[k + 1] | p[k + 2])) { p[k + 3] = 0; continue; } if (key === 'dos:s3114' && p[k] === 255 && p[k + 1] === 255 && p[k + 2] === 255) { p[k + 3] = 0; continue; } // (the fleet's mark: its white pixel doesn't show on the Windows program's map, seen at every zoom in both kinds of colour)
          const q = (on === '16' ? vga16 : win256)(p[k], p[k + 1], p[k + 2]); p[k] = q[0]; p[k + 1] = q[1]; p[k + 2] = q[2]; }
        x.putImageData(d, 0, 0); swap(key, im, c.toDataURL(), im.src);
      } catch (e) { /* (a picture the page may not read stays as it is) */ }
    } else if (!on && im._src256) swap(key, im, im._src256);
  }
  pics16.on = on;
  return changed;
}
function redraw16() { const a = window.HOAPI; if (a && a.G && a.renderPanel) { a.renderPanel(); a.draw(); } }
new MutationObserver(() => pictures16()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
setInterval(pictures16, 1000); // (pictures that load later: a new skin's, a ruleset's)
// The bolt's three colours in the DOS program, by the shooting group's Weapons: Mac 2.0.1's DrawLaserBlast @d3e20 (the middle line at hue (W - 1) x 4000 of
// 65536, full value; the lines beside it further round and darker, values 45000 and 25000), with both side pairs 7500 round (the Mac's outer pair is
// 15000), each put on the nearest colour of the program's palette, the sum of the three channels' differences: the 6 x 6 x 6 cube, the ramps of pure red, green
// and blue and the greys. Measured in DOSBox on 22 Dec 2026 with a saved game's Weapons edited: 30 levels from 1 to 33, every line of every one as here
// (the private repo's audit/dos-2.0.1/captures/bolts-22dec).
// The program's one palette, colour 0 to 255, as its pictures hold it (all 396 of HOCOLOR.PRS the same); the screen shows each channel's top six bits (dvga).
const DOSPAL = ('0000000000110000220000331100000000440000550011002200000000660000770000883300000000991111110000aa0000bb0022003300334400000000cc0000dd5500000000ee3300660000ff0033006600003300992222220033337700006600333300cc0044008800000033666600663300ff333300990000003399660099005500333333990033aa00000033cc6600cc333366bb00009900660033ff6600ff006600663300cc0000333399990099006633663333cc0033dd00003333cc4444449900cc007700006666663366ee0000cc00663333ff9900ff336600993300ff0000006699663399cc00990088003366339933330066ccff00336633cccc00cc555555336666993366ff00660066ff6633ffcc00ff009900666600cc3300336699993399ff0099009933666633cc33333366cc9933ccff00cc00aa00009966666666cc33663366ff9933ffff00ff339900996600ff3300009999666699cc339900bb003399339966330099ccff33336666cccc33cc339966996666ff3366' +
  '0099ff6666ff777777cc33ff00cc00669900cc6600339999996699ff339900cc33669933cc66333399cc9966ccff33cc00dd0000cc66669966cc66663399ff9966ffff33ff33cc00888888999900ff660000cc99669999cc669900ee0033cc3399993300ccccff66336699cccc66cc33cc66999966ff666600ccff6699ffcc66ff00ff0066cc00cc990033cc99999999ff669900ff3366cc33cc993333cccc9999ccff66cc00ff6666cc66cc996633ccff9999ffff66ff33ff0099cc00ff990000ff9966cc99cc9999aaaaaa33ff3399cc3300ffccff993366cccccc99cc33ff6699cc66ff996600ffff66ccffcc99ff66ff00cccc0033ff9999cc99ff999966ff33bbbbbbcccc3333ffcc99ccccff99cc66ff66cccc6633ffff99ccffff99ff99ff00ffcc0066ff99cccc9999ff33ffcc3366ffcccccccc99ff66ffcc6666ffffccccffccff0099ff99ffcc99ccff3399ffccffccccddddddccff6699ffffffccffffff00ccff99ffff33ccffcceeeeeeffff66ccffffffff99ffffccffffff').match(/../g).map(h => parseInt(h, 16)).reduce((r, v, i) => { if (i % 3) r[r.length - 1].push(v); else r.push([v]); return r; }, []);
const dvga = (v) => ((v >> 2) << 2) | (v >> 6);
// a picture with every colour number turned over, 255 - n, as the program shows a pressed cell of the Build window's queue (measured on all of a Slasher's
// picture, 22 Dec 2026); a colour of the page's own (a later version's part) is turned over by its channels
let PALTURN = null;
function turnedOver(c) {
  if (!PALTURN) { const k = (q) => (dvga(q[0]) << 16) | (dvga(q[1]) << 8) | dvga(q[2]); PALTURN = new Map(DOSPAL.map((q, i) => [k(q), DOSPAL[255 - i].map(dvga)])); }
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
  const im = x.getImageData(0, 0, o.width, o.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const t = PALTURN.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) || [255 - d[i], 255 - d[i + 1], 255 - d[i + 2]]; d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; }
  x.putImageData(im, 0, 0); return o;
}
// A colour on the nearest of the program's palette: the DOS program by the sum of the channels' differences, Windows (256 colours) by their squares; in 16
// colours, win16. Measured on 22 Dec 2026: DOS on the bolts, every height of a bar and three classes of colony; Windows on the names' green and red and a bar.
function palNear(c) {
  const w = winOn(); if (w && !document.documentElement.classList.contains('w31-256')) { const o = vga16(c[0], c[1], c[2]); return `rgb(${VGA_SEEN[VGA_WIN.indexOf(o)].join(',')})`; } // (as Jake's captures show the 16)
  let best = null, d0 = 1e9; for (const p of DOSPAL) { let d = 0; for (let k = 0; k < 3; k++) { const e = p[k] - c[k]; d += w ? e * e : Math.abs(e); } if (d < d0) { d0 = d; best = p; } }
  return '#' + best.map(k => dvga(k).toString(16).padStart(2, '0')).join('');
}
// The colour of an upright bar (a colony's three, the technologies') is its height's, 0 to 50 pixels: hue 0xA98D + 0x1BA a pixel, as in the Mac program (DrawVBarControl
// @c0164), but on the PC programs' own wheel (FUN_1100_0ea8: red to yellow, green to cyan, blue to magenta) and with the hue's number for the brightness too
// (FUN_1010_0077 @1010:0254 leaves it in BX, where the brightness goes). DOS: all 50 heights as measured.
function vbarColour(h) {
  const v = (Math.max(0, Math.min(50, h)) * 0x1ba + 0xa98d) & 0xffff, c = v < 0x5555 ? [0xffff, 3 * v, 0] : v < 0xaaab ? [0, 0xffff, 3 * (v - 0x5555)] : [3 * (v - 0xaaaa), 0, 0xffff];
  return palNear(c.map(x => ((x * v) >>> 0) / 0x1000000 | 0));
}
// The budget rows' colours by the colony's class (the slot's +0x12; the table FUN_1118_0583 fills): 0 paying, 1 losing, 2 losing and never to pay; Savings and Tech black
const SLOTRGB = [[31, 183, 20], [221, 8, 6], [127, 0, 0]];
function boltColours(W) {
  const line = (off, v) => {
    const h = ((((W - 1) * 4000 + off) % 65536) + 65536) % 65536 * 3 / 65536, i = Math.floor(h), c = [0, 0, 0]; c[i] = v; c[(i + 1) % 3] = (h - i) * v; // (red to green to blue and round)
    let best = null, d0 = 1e9; for (const p of DOSPAL) { const d = Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]); if (d < d0) { d0 = d; best = p; } }
    return '#' + best.map(k => dvga(k).toString(16).padStart(2, '0')).join('');
  };
  return [line(0, 255), line(7500, 45000 / 257), line(7500, 25000 / 257)];
}
// The keys and taps of the battle window, c anything in it (DOS and Windows; the Macs' own: js/skins/mac12/ui.js battleWindow) (Jake, 30 Dec 2026). o.over(): the result is shown; o.press(): its button, Skip then OK; o.keys: the keys ('Enter', 'Escape', ' ')
// that skip the shooting in the original. With modern conveniences Space, Return, or a tap or click anywhere skips to the result and then closes it, and Escape skips too. Without them only the
// original's keys do anything while it is fought; a finished battle's keys are left to the page. Nothing counts in the half second after the result comes, so a press meant to skip doesn't take it
// away unread, and a held key counts once.
function battleKeys(c, o) {
  const modern = () => window.HOAPI.modern();
  let at = 0, was = false;
  const over = () => { const v = !!o.over(); if (v && !was) { was = true; at = performance.now(); } return v; }, soon = () => performance.now() - at < 500;
  const mine = () => c.isConnected && !document.querySelector('.dropdown.open') && [...document.querySelectorAll('.scrim')].pop() === c.closest('.scrim');
  const tick = setInterval(() => { if (!c.isConnected) { clearInterval(tick); window.removeEventListener('keydown', key, true); window.removeEventListener('keyup', up, true); window.removeEventListener('click', tap, true); } else over(); }, 50);
  const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const NAME = { Enter: 1, Escape: 1, ' ': 1 };
  function key(e) {
    if (!NAME[e.key] || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing || !mine()) return;
    const v = over(), m = modern();
    if (v && !m) { if (e.repeat) eat(e); return; }
    eat(e); if (e.repeat || (v && soon())) return;
    if (m || (o.keys || []).includes(e.key)) o.press();
  }
  function up(e) { if (e.key === ' ' && mine() && (modern() || !over())) eat(e); } // (a button's own Space comes as the key is let go)
  function tap(e) {
    if (!mine() || !c.closest('.scrim').contains(e.target) || (e.target.closest && e.target.closest('button, input, a'))) return;
    const v = over(); if (!modern()) { if (!v) eat(e); return; } // (a click beside the window is nothing to the program: the page's would shut a battle still being fought)
    eat(e); if (!(v && soon())) o.press();
  }
  window.addEventListener('keydown', key, true); window.addEventListener('keyup', up, true); window.addEventListener('click', tap, true);
}
// ======== Review Battle: the program's battle window (Windows template 7, "Skip"; measured on the summary of a battle reviewed in DOSBox) ========
// 456 x 364 with the program's frame (the interior black with 35 white stars): the two sides' faces (a red-brown cross over a side with nothing left), the viewer's group
// pictures with a line of words under each (the Geneva 9, a lost group dimmed in a stipple), the title and the result in Geneva 9 Bold, the picture of the winner
// (d3500) or the loser (d3510), "Round n" and the button, which says Skip while the shots are fired and OK after. Measured on seven battles fought in DOSBox (23 Nov 2026,
// the private repo's audit/dos-2.0.1/captures/battles): rows 53 apart, the bolts' colours by Weapons (BOLT), a kill's ovals (explosion), your name in an announced
// battle (k.live) but not in Review Battle's summary. The hits (17 x 17 pictures) and the Windows look's shots are still the Mac 1.2 window's (js/skins/mac12).
function battleDos(b, k) {
  const a = window.HOAPI, g = a.G, H = window.HO, rs = H.rules(g), el = a.el, ME = a.ME, IMG = a.IMG;
  const pic = (n) => { const im = IMG['dos:' + n]; return im && im.complete && im.naturalWidth ? im : null; };
  const VB = k.verBattle(), speed = VB.ticks || Math.max(1, Math.round(30 * VB.f)), TICK = 1000 / 60, S = 2;
  const alive = b.start.map(() => true), hurt = []; let seq = 0, pop = b.pop0;
  const st = () => ({ alive, hurt, pop, over: false, won: false });
  const P0 = rs.battlePanel(g, b, st(), ME);
  const leftSide = P0.leftSide, rightSide = b.sides.find(o => o !== leftSide);
  const fAlive = b.start.map(() => true); let fPop = b.pop0;
  for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) fAlive[ev.ti] = false;
  if (b.popR && b.popR.length) fPop = b.popR[b.popR.length - 1];
  const viewer = b.sides.includes(ME) ? ME : b.sides[0], foe = (o) => o !== viewer && !H.isAllied(g, o, viewer);
  const liveF = (pred) => b.start.some((u, i) => fAlive[i] && pred(u.o));
  const won = (liveF(o => !foe(o)) || (b.planetOwner >= 0 && !foe(b.planetOwner) && fPop > 0.0005)) && !liveF(foe) && !(b.planetOwner >= 0 && foe(b.planetOwner) && fPop > 0.0005);
  let sides;
  if (b.grp) sides = b.grp.map(L => L.map(x => (x === -1 ? { planet: true, units: [] } : { units: x }))); else sides = [[], []], P0.cols.forEach((c, ci) => c.forEach(r => sides[ci].push({ planet: r.planet, units: r.units })));
  const ownerOf = (L) => { const s = L.find(x => !x.planet && x.units.length); return s ? b.start[s.units[0]].o : b.planetOwner; };
  if (b.grp && ownerOf(sides[0]) !== leftSide && ownerOf(sides[1]) === leftSide) sides.reverse();
  const cols = sides.map((L, ci) => L.slice().sort((p, q) => (q.planet ? 1 : 0) - (p.planet ? 1 : 0)).map((x, row) => Object.assign(x, { o: x.planet ? b.planetOwner : b.start[x.units[0]] ? b.start[x.units[0]].o : -1, ci, row })));
  const owners = [leftSide, rightSide], where = new Map(), planetAt = {};
  cols.forEach(L => L.forEach(x => { x.units.forEach(i => where.set(i, x)); if (x.planet) planetAt[x.o] = x; }));
  const hidden = [0, 1].map(ci => !won && b.rounds.length === 1 && owners[ci] !== ME && !(owners[ci] != null && H.isAllied(g, owners[ci], ME)));
  // geometry (the canvas is the window's inside, 446 x 354, 5 in from its frame)
  const win0 = winOn() && window.HOWIN31 && window.HOWIN31.has && window.HOWIN31.has(7); // (the Windows window's pictures sit 3 to 5 further left: measured against the capture)
  let Hh = 354; const W = 446, FACE = win0 ? [[25, 21], [300, 21]] : [[28, 21], [303, 21]], SHIP = win0 ? [[25, 54], [300, 54]] : [[28, 54], [303, 54]], CAPC = win0 ? [85, 360] : [88, 363], PIT = 53;
  // (the Windows look: template 7 of WINHO.EXE, a 446 x 358 client with the navy modal frame, the program's own place, 32, 19 on the 640 x 480 screen, and its Skip / OK button
  // (def, 198, 316, 48 x 28): captured, win20-orig-vga16-battle-{skip,mid,done}.png; the picture is the same canvas as the DOS look's)
  const win = win0;
  const c = el('canvas', { class: win ? 'w31c w31pic' : 'dd-pic', 'aria-label': 'Summary of battle', role: 'img' }); const dpr = window.devicePixelRatio || 1;
  let stop = false, skip = false, done = false, btn, d, S1 = U;
  const onBtn = () => { if (done) a.closeModal(); else skip = true; };
  if (win) {
    const dlg = window.HOWIN31.open(7, { label: 'Summary of battle', client: [446, 358], at: [32, 19], text: { 2: 'Skip' }, on: { 2: onBtn }, close: () => a.closeModal(),
      // (Escape is the dialog's Cancel, id 2, as the button: BATTLEDLGPROC's WM_COMMAND 2 sets the skip flag (0x34e8) while the shots are fired; the close box's SC_CLOSE sends the same)
      onKey: (e) => { if (e.key !== 'Escape') return false; e.stopPropagation(); onBtn(); return true; } }); // (its frame at 32, 19: the template's x, y from the screen's corner, not the main window's: captured, shots 13-60)
    d = dlg.el; btn = dlg.get('2'); S1 = parseFloat(getComputedStyle(d).getPropertyValue('--wu')) || U;
    Object.assign(c.style, { background: '#000', position: 'absolute', left: '0', top: '0', width: 'calc(446 * var(--wu))', height: 'calc(358 * var(--wu))' }); Hh = 358;
    d.querySelector('.w31client').prepend(c);
  }
  c.width = Math.round(W * S1 * dpr * 1); c.height = Math.round(Hh * S1 * dpr);
  if (!win) dAt(c, 5, 5, W, Hh);
  const x = c.getContext('2d'); x.setTransform(S1 * dpr, 0, 0, S1 * dpr, 0, win ? -9 * S1 * dpr : 0); x.imageSmoothingEnabled = false; x.textBaseline = 'alphabetic'; // (the Windows window's contents sit 9 higher: measured against the capture)
  // (the button 56 x 28 with the default's two-pixel black frame, which the black window hides: the capture's grey bevel is 52 x 24 at 370, 466 of the screen, the
  // window at 170, 157, and the frame's four corner pixels, which every button of the program leaves out, show white there; measured 16 Dec 2026,
  // v20dos-orig-battle-summary.png; it was a pixel smaller all round)
  const skipW = window.HOUI && a.G.opts && a.G.opts.lang === 'de' ? 'Ende' : 'Skip'; // (the German DOS 2.0's own word: BattleBox in its DOSHO.EXE)
  if (win && skipW !== 'Skip') { const sp = btn.querySelector('span'); if (sp) sp.textContent = skipW; }
  if (!win) { btn = dButton(skipW, 200, 308, 56, 28, onBtn, { hot: -1, def: true }); d = dDialog(456, 364, null, [c, btn], 'Summary of battle'); d.classList.add('dd-black'); } // (placed as every window, by placeDos: 88 from the screen's left, 4 left of its middle)
  // (DOS: Return and Escape skip the shooting, Space doesn't: tried in DOSBox, 30 Dec 2026. Windows: its messages go through IsDialogMessage while it is fought (FUN_1018_08cc), so Return presses the default
  // button, Skip, Escape its Cancel, the same button, and Space the button that has the keyboard: read, not tried)
  battleKeys(c, { over: () => done, press: onBtn, keys: win ? ['Enter', 'Escape', ' '] : ['Enter', 'Escape'] });
  const prevClose = () => { stop = true; };
  const mo = new MutationObserver(() => { if (!d.isConnected) { stop = true; mo.disconnect(); } }); mo.observe(document.body, { childList: true });
  const pat = (col) => { const p = document.createElement('canvas'); p.width = p.height = 2; const q = p.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); return x.createPattern(p, 'repeat'); };
  const grayPat = pat('#000'), whiteGray = pat('#fff');
  const text = (t, h, v, bold, center) => { if (win && !bold && window.HOWIN31 && window.HOWIN31.smallText) { window.HOWIN31.smallText(x, t, h, v, '#fff', center ? 'center' : 'left'); return; } // (the groups' words in Windows' Small Fonts 6 point: Jake's shot 13, 171 of 173 pixels; js/skins/dos/win31/smallfont.js)
    x.font = win ? (bold ? "13px 'Win31 System', 'MS Sans Serif', 'Microsoft Sans Serif', Arial, sans-serif" : F9) : bold ? C12 : F9; /* (the Windows look's group words too in the small pixel face: Jake's Windows battles, audit/win-2.0/captures/image0030-0060) */ x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(t, center ? Math.floor(h - x.measureText(t).width / 2) : h, v); }; // (whole pixels, as the program's (120 - width) >> 1)
    // (the title, the names, the result and "Round n" in Chicago 12, the groups' words in Geneva 9: Jake's battle captures, image0033-0174)
  let seed = (b.id | 0) * 7919 + 13; const rnd = (lo, hi) => { seed = (seed * 16807) % 2147483647; return lo + (seed % (hi - lo + 1)); };
  // 35 stars, of two pixels in DOS, one in Windows, 10-435 by 45-290 of the window (FUN_1018_3e23, DOS 9000:6fe4; drawn by 3e5c), in DOS 3 right and 9 down of our canvas's corner: every star of
  // three reviews in DOSBox stands where the battle's own seed puts it (b.sky, a battle of an original's saved game; the remake's own battles have no such seed: any will do)
  const stars = (b.sky || Array.from({ length: 35 }, () => [rnd(10, 435), rnd(45, 290)])).map(([h, v]) => [h + (win ? 0 : 3), v + 9]);
  const drawStars = () => { x.fillStyle = '#fff'; for (const [h, v] of stars) x.fillRect(h, v, win ? 1 : 2, 1); for (const [h, v] of win ? [[198, 325], [245, 325], [198, 352], [245, 352]] : [[195, 303], [250, 303], [195, 330], [250, 330]]) x.fillRect(h, v, 1, 1); }; // (and the white behind the button's cut corners, above)
  const face = (o, ci) => {
    const p = g.players[o]; if (!p) return;
    const id = o === ME ? (p.female ? 1500 : 1000) : (p.female ? 2500 : 2000) + ((p.face || 0) % 20), im = pic('i' + id);
    if (im) x.drawImage(im, FACE[ci][0], FACE[ci][1], 32, 32);
    if (o !== ME || k.live) text(p.name || '', FACE[ci][0] + (win ? 35 : 36), FACE[ci][1] + (win ? 29 : 28), true); // (DOS: 2 left and 1 up of the Windows look's place, in Chicago 12: image0033) // (a battle announced in the turn's reports names your side too: captured, battles/v20dos-orig-battle01..06; Review Battle's summary does not, v20dos-orig-battle-summary)
  };
  // (a colony among ships, not yours, keeps its people to itself until it has been shot at: FUN_9000_4f72, WINHO FUN_1018_205f, as Mac 3.0.1's; seen in DOSBox, 23 Dec 2026)
  let planetSeen = false;
  const groupWords = (gr) => { if (gr.planet) return planetSeen || b.planetOwner === ME || cols[gr.ci].length === 1 ? P0.planetWords(pop) : ''; const u = b.start[gr.units[0]], dd = H.getDesign(g, u.o, u.did) || { type: u.t, name: '', W: 1, S: 1 }; return P0.shipWords(dd, gr.units.filter(i => alive[i]).length, gr.units.length, u.o === ME); };
  const drawGroup = (gr) => {
    let [sx0, sy0] = SHIP[gr.ci]; const gy = sy0 + PIT * gr.row;
    x.fillStyle = '#000'; x.fillRect(sx0 - 20, gy, 160, PIT);
    let im = null, w = 120;
    // (the small set, 40 x 40 a part, 120 x 40 a ship, at 25 or 300, 45 + 53 a row of the window; the right side's drawn mirrored, FUN_9000_70f1; the planet (d12757)
    // and a satellite (d12901-12926) in the middle cell, the planet never mirrored. Until 23 Dec 2026 the ships were the large set shrunk to 35 and never mirrored;
    // now no pixel differs from a review in DOSBox)
    const one = groupOne(gr), flip = gr.ci === 1 && !gr.planet;
    const put = (p, h0, w0) => { if (flip) { x.save(); x.translate(2 * h0 + w0, 0); x.scale(-1, 1); } x.drawImage(p, h0, gy, w0, 40); if (flip) x.restore(); };
    if (one) { sx0 += 40; w = 40; put(one, sx0, 40); }
    else if (!gr.planet) { const u = b.start[gr.units[0]], dd = H.getDesign(g, u.o, u.did) || { type: u.t, R: 1, V: 1, W: 1, S: 1 }; im = window.HOWIN31 && window.HOWIN31.shipPic ? window.HOWIN31.shipPic(dd, true, true) : a.shipPic(dd, u.o); if (im) put(im, sx0, 120); }
    const n = gr.units.filter(i => alive[i]).length;
    if (!gr.planet) {
      let f = 0, q = -1; for (const i of gr.units) { const hh = hurt[i]; if (hh && hh.n > q && alive[i]) { q = hh.n; f = hh.f; } }
      let l = sx0, r = sx0 + w; if (n > 0) r = Math.min(sx0 + w, sx0 + Math.trunc(w * Math.max(0, Math.min(1, f))));
      if (r > l) { x.fillStyle = grayPat; const od = win ? 0 : (l + gy + 1) & 1; x.save(); x.translate(od, 0); x.fillRect(l - od, gy, r - l, 40); x.restore(); } // (DOS: the first pixel of the group's rectangle stays, the next goes, whatever its place)
    }
    // (FUN_9000_4f72, as the Mac's DrawOneGroup: the words measured before Geneva 9 is set, so in the window's Chicago 12, and over 120 drawn in
    // the condensed face (font 15 for 6, FUN_3000_ad40): a pixel less a letter. Every caption of Jake's seven DOSBox battles is so, to the pixel:
    // "one Weasel (3/3) Scout" 106 plain, 84 drawn; read and measured 16 Dec 2026)
    const words = groupWords(gr);
    if (!win) { x.font = C12; x.letterSpacing = x.measureText(words).width > 120 ? '-1px' : '0px'; }
    // (the Windows program, FUN_1018_205f: Small Fonts when the words are over 120 in the window's System font, else the Arial of its panes, cut off at the 120)
    if (win && g.opts && g.opts.lang && g.opts.lang !== 'en' && (x.font = '9px ' + WPANE, x.measureText(words).width > 118)) { x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(words, CAPC[gr.ci], gy + 50, 118); x.textAlign = 'left'; } // (another language's words, past the program's 120: narrowed, not cut)
    else if (win) { x.save(); x.beginPath(); x.rect(sx0 - (one ? 40 : 0), gy + 40, 120, 14); x.clip(); x.font = "13px 'Win31 System', Arial"; if (x.measureText(words).width > 120) text(words, CAPC[gr.ci], gy + 49, false, true);
      else { x.font = '11px ' + WPANE; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(words, Math.floor(CAPC[gr.ci] - Math.round(x.measureText(words).width) / 2), gy + 52); } x.restore(); }
    else text(words, CAPC[gr.ci], gy + 51, false, true); if (!win) x.letterSpacing = '0px'; drawStars();
  };
  const paintHead = () => { x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh); drawStars(); text(P0.head[0], win ? 219 : 220, win ? 35 : 34, true, true); text(P0.head[1], win ? 219 : 220, win ? 51 : 50, true, true); [0, 1].forEach(ci => { if (owners[ci] != null) face(owners[ci], ci); }); };
  const roundLabel = (n) => { x.fillStyle = '#000'; x.fillRect(190, 263, 80, 21); text(tx('Round %d').replace('%d', n), win ? 194 : 198, win ? 278 : 277, true); }; // (DOS: 3 higher, image0033)
  paintHead();
  [0, 1].forEach(ci => { if (hidden[ci]) { const L = rs.battleLines || {}; text(L.noInfo || '', win ? 155 : 159, win ? 117 : 116, true); text(L.destroyed || '', win ? 155 : 159, win ? 133 : 132, true); /* (Windows: TextOut at 155, 95 and 155, 95 + 16 of the client, cell tops, FUN_1018_1f67 at 1018:1fd0-2024: the System font's baselines 13 lower, and this canvas draws 9 higher) */ /* (DOS: at 164, 112 and 128 of the window, the glyphs' tops: Jake's image0058, 0063, 0170) */ skip = true; } else cols[ci].forEach(drawGroup); });
  const wait = (until) => new Promise(res => { const f = () => (stop || skip || performance.now() >= until ? res() : setTimeout(f, Math.min(TICK, until - performance.now()))); f(); });
  const cellOf = (ev, shooter) => shooter ? (ev.si >= 0 ? where.get(ev.si) : planetAt[ev.a]) : (ev.p ? planetAt[b.planetOwner] : where.get(ev.ti));
  const pxLine = (h0, v0, h1, v1, col) => { x.fillStyle = col; let dx = Math.abs(h1 - h0), dy = -Math.abs(v1 - v0), sx = h0 < h1 ? 1 : -1, sy = v0 < v1 ? 1 : -1, e = dx + dy;
    for (;;) { x.fillRect(h0, v0, 1, 1); if (h0 === h1 && v0 === v1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; h0 += sx; } if (e2 <= dx) { e += dx; v0 += sy; } } };
  async function laser(s, t) {
    let x1 = SHIP[s.ci][0], y1 = SHIP[s.ci][1] + PIT * s.row + 20, x2 = SHIP[t.ci][0], y2 = SHIP[t.ci][1] + PIT * t.row + 20;
    if (x2 > x1) { x1 += 121; x2 -= 1; } else { x2 += 121; x1 -= 1; }
    const dx = Math.trunc((x2 - x1) / 5), dy = Math.trunc((y2 - y1) / 5);
    const cols = win16(boltColours(shooterW(s)), true);
    const seg = (h0, v0, h1, v1, col) => { for (const o of [0, 1, -1, 2, -2]) pxLine(h0, v0 + o, h1, v1 + o, col || cols[Math.abs(o)]); }; // (whole pixels, as QuickDraw's LineTo: an anti-aliased line left a trail when drawn over in black)
    let h = x1, v = y1, ph = -1, pv = -1;
    for (let i = 0; i < 5 && !stop && !skip; i++) { const t0 = performance.now(); seg(h, v, h + dx, v + dy); if (ph !== -1) seg(ph, pv, h, v, '#000'); ph = h; pv = v; h += dx; v += dy; await wait(t0 + TICK); }
    seg(ph, pv, h, v, '#000');
  }
  async function explosion(t, ev) {
    const dm = ev.dm | 0, im = pic('s' + (12000 + (dm % 3)));
    if (ev.snd !== 3003) { if (im) x.drawImage(im, SHIP[t.ci][0] + (dm % 103), SHIP[t.ci][1] + PIT * t.row + (dm % 23), 17, 17); return; }
    // a kill (sound 3003): Mac 2.0.1's colour DrawExplosion @d412e, which the DOS program draws too (captured: battles/v20dos-orig-battle01-00203,
    // -battle02-00566, -battle05-01374): over the group's picture rectangle, 59 framed ovals from the middle out, the s-th inset s across and s / 3
    // down (40 s / 120), its hue (59 - s) x 175 from red; the DOS palette gives three bands, measured: s 45 and up red, 20 to 44 (255, 48, 0), 1 to
    // 19 (255, 101, 0). Then the same ovals in black from the outside in, and the group is drawn again. Two ovals a tick, as the program's BattleWait.
    const [sx0, sy0] = SHIP[t.ci], gy = sy0 + PIT * t.row, L = sx0, T0 = gy, R = L + 120, B = T0 + 40;
    // an oval's row spans (its rectangle l..r x tp..bt, ends excluded, as QuickDraw's); a ring is the s-th oval less the (s + 1)-th, so whole pixels
    // and nothing left over when the same rings are drawn in black
    const spans = (s) => { const l = L + s, r = R - s, tp = T0 + Math.trunc(s / 3), bt = B - Math.trunc(s / 3), m = new Map(); if (r - l < 1 || bt - tp < 1) return m;
      const cx = (l + r) / 2, cy = (tp + bt) / 2, rx = (r - l) / 2, ry = (bt - tp) / 2;
      for (let v = tp; v < bt; v++) { const dy = (v + 0.5 - cy) / ry, k = 1 - dy * dy; if (k <= 0) continue; const hw = rx * Math.sqrt(k); m.set(v, [Math.round(cx - hw), Math.round(cx + hw)]); } return m; };
    const oval = (s, col) => { const A0 = spans(s), A1 = spans(s + 1); x.fillStyle = col;
      for (const [v, [h0, h1]] of A0) { const inner = A1.get(v); if (!inner) { x.fillRect(h0, v, h1 - h0, 1); continue; } if (inner[0] > h0) x.fillRect(h0, v, inner[0] - h0, 1); if (h1 > inner[1]) x.fillRect(inner[1], v, h1 - inner[1], 1); } };
    let t1 = performance.now();
    const OV = win16(['#ff0000', '#ff3000', '#ff6500']); for (let s = 59; s >= 1 && !stop && !skip; s--) { oval(s, s >= 45 ? OV[0] : s >= 20 ? OV[1] : OV[2]); if (s % 2 === 0) { t1 += TICK; await wait(t1); } }
    for (let s = 1; s <= 59 && !stop && !skip; s++) { oval(s, '#000'); if (s % 2 === 0) { t1 += TICK; await wait(t1); } }
    drawGroup(t);
  }
  // the shooting group's Weapons: its design's, or for a planet its owner's (as the shot's colour, DrawLaserBlast @d3e20's hue (W - 1) x 4000)
  function shooterW(s) { if (s.planet) { const p = g.players[s.o]; return Math.max(1, Math.trunc(p && p.tech ? p.tech.weapons || 1 : 1)); } const u = b.start[s.units[0]], dd = u && H.getDesign(g, u.o, u.did); return Math.max(1, Math.trunc(dd && dd.W || 1)); }
  function groupOne(gr) { if (gr.planet) return pic('d12757'); const u = b.start[gr.units[0]], dd = u && H.getDesign(g, u.o, u.did); return dd && dd.type === 'satellite' ? pic('d' + (12900 + Math.max(1, Math.min(26, dd.W | 0)))) : null; }
  const apply = (ev) => { if (ev.p) { planetSeen = true; if (ev.php != null) pop = ev.php / 1000; } else { if (ev.f != null) hurt[ev.ti] = { n: ++seq, f: ev.f }; if (ev.k) alive[ev.ti] = false; } };
  const finish = () => {
    if (stop) return;
    for (const r of b.rounds) for (const ev of r) apply(ev);
    pop = fPop; done = true; window.HOAPI.battleOver(); paintHead(); roundLabel(Math.max(1, b.rounds.length));
    [0, 1].forEach(ci => { if (!hidden[ci]) cols[ci].forEach(drawGroup); });
    [0, 1].forEach(ci => { const o = owners[ci]; if (o == null) return; const left = b.start.some((u, i) => alive[i] && u.o === o) || (b.planetOwner === o && pop > 0.0005);
      if (!left) { const [h, v] = FACE[ci]; if (winOn()) crossW(x, h - 1, v - 1); else { x.fillStyle = '#8a0000'; for (let k = 0; k < 32; k++) { const q = k - (k > 7) - (k > 23); x.fillRect(h + q, v + k, 3, 1); x.fillRect(h + 29 - q, v + k, 3, 1); } } /* (its two lines, pixel by pixel, from a review in DOSBox, 23 Dec 2026) */ } });
    const P = rs.battlePanel(g, b, { alive, hurt, pop, over: true, won }, ME);
    // (centred at 224: Jake's won and lost captures put both lines' middles at 396 of the 800-pixel screen, the window's left at 170, 6.5 right of the
    // title's; measured 16 Dec 2026, it was 217.5)
    (P.end || []).forEach((t, i) => text(t, win ? 223 : 224, (i ? 172 : 156) + (win ? 1 : 0), true, true));
    const im = pic(won ? 'd3500' : 'd3510'); if (im) x.drawImage(im, win ? 180 : 183, 184, 74, 74);
    if (btn.relabel) btn.relabel('OK'); else btn.querySelector('span').textContent = tx('OK'); // (the Windows dialog's own button has no relabel: from 16 to 23 Dec 2026 every battle there ended in an error)
  };
  (async () => {
    let deadline = performance.now() + speed * TICK;
    for (let r = 0; r < b.rounds.length && !stop && !skip; r++) {
      roundLabel(r + 1); const R = b.rounds[r];
      for (let e = 0; e < R.length && !stop && !skip;) {
        let n = 1; if (!VB.full) while (R[e + n] && R[e + n].si === R[e].si && R[e + n].a === R[e].a && !R[e + n - 1].k) n++;
        for (let j = 0; j < n - 1; j++) apply(R[e + j]);
        const ev = R[e + n - 1], s = cellOf(ev, true), t = cellOf(ev, false);
        if (s && t && !hidden[t.ci] && !hidden[s.ci]) { await laser(s, t); if (stop || skip) break; a.Sound.play(k.shotSnd(ev, 3000)); apply(ev); drawGroup(t); deadline += speed * TICK; await explosion(t, ev); await wait(deadline); } else apply(ev);
        e += n;
      }
      if (b.popR && b.popR[r] != null) pop = b.popR[r];
    }
    finish();
  })();
}
// ======== The map's scroll bars and zoom (measured on the running program: v20dos-orig-*.png and DOSBox clicks) ========
// The program's map is a window onto a galaxy of cells: the zoom's cell is 6, 9, 12 or 17 pixels (Zoom In at 17 is dimmed, measured: stars 410.7 apart at 17 and
// 290.5 at 12, ratio 0.707 = 12/17); the galaxy of the captured game was 27 cells a side (it scrolled 4 cells across and 2 down at 17, in a 392 x 434 pane); the remake's galaxies have their own sizes,
// so a side is 2 x its size cells, with room after the last star; an arrow scrolls one cell (17 pixels, measured), the thumb is a fixed 7 x 13 box and stays where it last stood when nothing scrolls (22 Dec 2026).
// A page is three quarters of the cells in view, cut to whole cells (measured in DOSBox, 22 Dec 2026: 18 of 25 down, 17 of 23 across); a held arrow or page and the
// thumb's drag: dWire. Not measured and taken from the Mac 1.2 program's rules (the same lineage; js/skins/mac12): CenterOnStar centres the selected star on a zoom (unless it is already inside the pane's margins), the opening view is Zoom In on your home star.
const DZ = [6, 9, 12, 17].map(z => z * 2);
// With modern conveniences, three closer zooms beyond the program's largest (the remake's, as the Mac skins'); the plain game keeps the four.
const DZM = DZ.concat([24, 34, 48].map(z => z * 2));
const dzs = () => { const a = window.HOAPI, g = a && a.G; return g && g.opts && g.opts.modern ? DZM : DZ; };
const dzIdx = (s) => { const Z = dzs(); let b = 0; Z.forEach((z, i) => { if (Math.abs(Math.log(z / s)) < Math.abs(Math.log(Z[b] / s))) b = i; }); return b; };
function dzoomTo(s, f) { const Z = dzs(), cur = dzIdx(s); let i = dzIdx(s * f); if (i === cur && Math.abs(Math.log(f)) >= 0.13) i = cur + (f > 1 ? 1 : -1); return Z[Math.max(0, Math.min(Z.length - 1, i))]; }
const DB = { H: 0, V: 0, maxH: 0, maxV: 0, pgH: 0, pgV: 0, s: 0, wrap: null, v: null, h: null, press: null, drag: null, shown: false };
const GEO = new WeakMap();
function dgeo(g) {
  let r = GEO.get(g); if (r && r.n === g.stars.length) return r;
  const xs = g.stars.map(s => s.x), ys = g.stars.map(s => s.y);
  // (the cell of a star is 2 x its place, so a star 1 in from the edge is 2 cells in, clear of the End Turn button; room is kept after the last star for its fleets' dots)
  const mg = Math.min(0, Math.floor((Math.min(...xs, ...ys) - 1) * 2) / 2); // (a ruleset that places stars nearer than 1 to the edge gets room at the top and left)
  r = { n: g.stars.length, mg, cw: Math.max(Math.round(g.W * 2), Math.floor(2 * (Math.max(...xs) - mg)) + 3), ch: Math.max(Math.round(g.H * 2), Math.floor(2 * (Math.max(...ys) - mg)) + 3) };
  GEO.set(g, r); return r;
}
const dcells = (g) => { const r = dgeo(g); return [r.cw, r.ch]; };
let DMG = 1; // (the origin of the galaxy being shown)
function dMetrics(s, mapW, mapH, g) {
  DMG = dgeo(g).mg;
  const z = s / 2, [cw, ch] = dcells(g), visH = Math.max(1, Math.floor(mapW / z + 1e-6)), visV = Math.max(1, Math.floor(mapH / z + 1e-6));
  DB.maxH = visH < cw ? cw - visH : 0; DB.maxV = visV < ch ? ch - visV : 0; DB.pgH = Math.trunc(visH * 3 / 4); DB.pgV = Math.trunc(visV * 3 / 4);
}
const dCellOf = (v) => [(-(2 * DMG - 0.5) * (v.s / 2) - v.ox) / (v.s / 2), (-(2 * DMG - 0.5) * (v.s / 2) - v.oy) / (v.s / 2)];
const dPut = (v, H, V) => { v.ox = (-(2 * DMG - 0.5) - H) * (v.s / 2); v.oy = (-(2 * DMG - 0.5) - V) * (v.s / 2); };
const dClamp = (H, V) => [Math.max(0, Math.min(DB.maxH, H)), Math.max(0, Math.min(DB.maxV, V))];
function dCenter(st, g) { const [cw, ch] = dcells(g); return dClamp(Math.round((st.x - DMG) * 2) - Math.trunc((cw - (DB.maxH - 1)) / 2), Math.round((st.y - DMG) * 2) - Math.trunc((ch - (DB.maxV - 1)) / 2)); }
function dSync(v, c) {
  if (!frameOn()) return;
  const free = !!c.free && !dzs().includes(v.s); // (free zoom, a modern convenience: a scale between the levels stays, as does the view's place)
  if (!free) v.s = dzs()[dzIdx(v.s)]; dMetrics(v.s, c.mapW, c.mapH, c.G);
  let [H, V] = dCellOf(v);
  if (!free && !(c.free && DB.free) && DB.s && DB.s !== v.s && c.sel != null && c.G.stars[c.sel]) [H, V] = dCenter(c.G.stars[c.sel], c.G); // (Zoom In / Zoom Out: the selected star is centred)
  else if (!c.live && !free) { H = Math.round(H); V = Math.round(V); }
  [H, V] = dClamp(H, V); dPut(v, H, V); DB.H = H; DB.V = V; DB.s = v.s; DB.free = free; // (a free zoom that reaches a level doesn't then jump to the selected star)
}
function dCenterOn(v, sid, c) {
  if (!frameOn()) return false; const st = c.G.stars[sid]; if (!st) return false;
  if (!(c.free && !dzs().includes(v.s))) v.s = dzs()[dzIdx(v.s)]; dMetrics(v.s, c.mapW, c.mapH, c.G);
  const [H, V] = dCellOf(v), z = v.s / 2, px = (((st.x - DMG) * 2) - H + 0.5) * z, py = (((st.y - DMG) * 2) - V + 0.5) * z;
  if (px > 40 && px < c.mapW - 40 && py > 40 && py < c.mapH - 85) return true;
  const [h2, v2] = dCenter(st, c.G); dPut(v, h2, v2); return true;
}
const atZoomD = (k) => { const a = window.HOAPI; return !!a && !!a.UI.view && dzIdx(a.UI.view.s) === k; };
// the bar's pixels (program pixels; the vertical bar is 7 x 433 at 393 right and 1 down of the map's corner, the horizontal 391 x 13 at 1 right and 435 down)
function dBox(q, x, y, w, h) {
  q.rect(x, y, x + w, y + h, '#aaa'); q.rect(x, y, x + w - 1, y + 1, '#fff'); q.rect(x, y + 1, x + 1, y + h - 1, '#fff');
  q.rect(x + w - 1, y, x + w, y + h, '#555'); q.rect(x, y + h - 1, x + w, y + h, '#555');
}
const dGlyph = (q, x, y, rows) => rows.forEach(([r, c0, c1]) => q.rect(x + c0, y + r, x + c1 + 1, y + r + 1, '#000'));
// Where the DOS bar's thumb stands (measured in DOSBox, 22 Dec 2026; the private repo's audit/dos-2.0.1/captures/map-zooms-22dec): along the vertical bar the
// whole part of its share, along the horizontal one the nearest text column (8 pixels); when nothing scrolls it stays where it last stood, at the start until
// then; and while it is dragged it is on the text cell under the pointer (o.at; 14 rows down, 8 pixels across).
function dThumbAt(b, o) {
  const T = b.L - 2 * b.e - b.th;
  if (o.at != null) { const c = b.vertical ? 14 : 8; return b.t = b.e + Math.max(0, Math.min(T, Math.floor((o.at - b.e) / c) * c)); }
  if (o.max > 0) { const t = (b.vertical ? T + 1 : T) * o.value / o.max; b.t = b.e + Math.max(0, Math.min(T, b.vertical ? Math.trunc(t) : Math.round(t / 8) * 8)); }
  return Math.min(b.t == null ? b.e : b.t, b.e + T);
}
function dPaintBar(b, o) {
  const q = b.q, L = b.L, v = b.vertical;
  if (b.win) { wBar(q, 0, 0, L, v, o.max > 0 ? o.value / o.max : null, o.press); return; }
  q.rect(0, 0, v ? 7 : L, v ? L : 13, '#000');
  if (v) {
    q.rect(0, 14, 6, L - 14, '#aaa');
    dBox(q, 0, 0, 7, 14); dGlyph(q, 0, 0, [[3, 2, 3], [4, 1, 4], [5, 1, 4], [6, 2, 3], [7, 2, 3], [8, 2, 3], [9, 2, 3], [10, 2, 3]]);
    dBox(q, 0, L - 14, 7, 14); dGlyph(q, 0, L - 14, [[3, 2, 3], [4, 2, 3], [5, 2, 3], [6, 2, 3], [7, 1, 4], [8, 1, 4], [9, 2, 3], [10, 2, 3]]);
    const t = dThumbAt(b, o); dBox(q, 0, t, 7, 13); dGlyph(q, 0, t, [2, 3, 4, 5, 6, 7, 8, 9].map(r => [r, 2, 3]));
  } else {
    q.rect(8, 0, L - 8, 12, '#aaa');
    dBox(q, 0, 0, 8, 13); dGlyph(q, 0, 0, [[2, 4, 4], [3, 3, 4], [4, 2, 4], [5, 1, 4], [6, 1, 4], [7, 2, 4], [8, 3, 4], [9, 4, 4]]);
    dBox(q, L - 8, 0, 8, 13); dGlyph(q, L - 8, 0, [[2, 3, 3], [3, 3, 4], [4, 3, 5], [5, 3, 6], [6, 3, 6], [7, 3, 5], [8, 3, 4], [9, 3, 3]]);
    const t = dThumbAt(b, o); dBox(q, t, 0, 7, 13);
  }
  if (o.press) { // (a held arrow: its box pressed in)
    const r = o.press === 'lo' ? (v ? [0, 0, 7, 14] : [0, 0, 8, 13]) : (v ? [0, L - 14, 7, 14] : [L - 8, 0, 8, 13]);
    q.x.globalCompositeOperation = 'difference'; q.rect(r[0] + 1, r[1] + 1, r[0] + r[2] - 1, r[1] + r[3] - 1, '#fff'); q.x.globalCompositeOperation = 'source-over';
  }
}
// The Windows program's scroll bars (Windows 3.1's, measured on win20-orig-vga16-main.png): 17 pixels across with their black edges, a 15 x 15 box at each end
// and a 15 x 15 thumb (white top and left, two rows of shade at the bottom and right), each with its black line, the track the button face; the thumb at
// 17 + (L - 49) * value / max. The arrows, as rows of [row, first, last] in the box:
const WARROW = { u: [[4, 7, 7], [5, 6, 8], [6, 5, 9], [7, 4, 10], [8, 6, 8], [9, 6, 8], [10, 6, 8]], d: [[4, 6, 8], [5, 6, 8], [6, 6, 8], [7, 4, 10], [8, 5, 9], [9, 6, 8], [10, 7, 7]],
  l: [[4, 7, 7], [5, 6, 7], [6, 5, 10], [7, 4, 10], [8, 5, 10], [9, 6, 7], [10, 7, 7]], r: [[4, 7, 7], [5, 7, 8], [6, 4, 9], [7, 4, 10], [8, 4, 9], [9, 7, 8], [10, 7, 7]] };
function wBox(q, x, y, glyph) {
  q.rect(x, y, x + 15, y + 15, '#c0c0c0'); q.rect(x, y, x + 14, y + 1, '#fff'); q.rect(x, y + 1, x + 1, y + 14, '#fff');
  q.rect(x + 13, y + 1, x + 15, y + 15, '#808080'); q.rect(x + 1, y + 13, x + 15, y + 15, '#808080'); q.rect(x, y + 14, x + 1, y + 15, '#808080'); q.rect(x + 14, y, x + 15, y + 1, '#808080');
  if (glyph) dGlyph(q, x, y, glyph);
}
function wBar(q, x, y, L, vertical, frac, press) {
  const r = (a, b, c, d, col) => (vertical ? q.rect(x + a, y + b, x + c, y + d, col) : q.rect(x + b, y + a, x + d, y + c, col));
  r(0, 0, 17, L, '#000'); r(1, 17, 16, L - 17, '#c0c0c0');
  const box = (o, g) => { if (vertical) wBox(q, x + 1, y + o, g); else wBox(q, x + o, y + 1, g); };
  box(1, vertical ? WARROW.u : WARROW.l); box(L - 16, vertical ? WARROW.d : WARROW.r);
  if (frac != null) { const t = 17 + Math.round((L - 49) * Math.max(0, Math.min(1, frac))); r(1, t - 1, 16, t, '#000'); box(t); r(1, t + 15, 16, t + 16, '#000'); }
  if (press) { const o = press === 'lo' ? 1 : L - 16; q.x.globalCompositeOperation = 'difference'; if (vertical) q.rect(x + 1, y + o, x + 16, y + o + 15, '#fff'); else q.rect(x + o, y + 1, x + o + 15, y + 16, '#fff'); q.x.globalCompositeOperation = 'source-over'; }
}
const dVals = (b) => (b.vertical ? { value: DB.V, max: DB.maxV, page: DB.pgV } : { value: DB.H, max: DB.maxH, page: DB.pgH });
const dActive = (b) => dVals(b).max > 0 && !document.querySelector('.scrim');
function dSetCells(H, V) { const a = window.HOAPI, v = a.UI.view; if (!v) return; const [h2, v2] = dClamp(H, V); dPut(v, h2, v2); a.draw(); }
function dScrollBy(b, d) { const cur = Math.round(b.vertical ? DB.V : DB.H), nv = Math.max(0, Math.min(dVals(b).max, cur + d)); if (nv === cur) return false; if (b.vertical) dSetCells(DB.H, nv); else dSetCells(nv, DB.V); return true; }
function dPart(b, p) {
  const { value, max } = dVals(b), L = b.L, e = b.e, th = b.th;
  if (p < e) return 'lo'; if (p >= L - e) return 'hi';
  const T = L - 2 * e - th, t = b.win ? e + Math.round(T * value / max) : dThumbAt(b, { value, max });
  if (T >= 0 && p >= t && p < t + th) return 'thumb';
  return p < t ? 'pagelo' : 'pagehi';
}
function dWire(b) {
  const el = b.el, pos = (e) => { const r = b.q.c.getBoundingClientRect(); return ((b.vertical ? e.clientY - r.top : e.clientX - r.left) / (b.vertical ? r.height : r.width)) * b.L; };
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); el.focus({ preventScroll: true }); if (!dActive(b)) return;
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    const p = pos(e), part = dPart(b, p), { value, max } = dVals(b), e0 = b.e, th = b.th;
    if (part === 'thumb' && !b.win) { DB.drag = { b, p, id: e.pointerId }; dBars(); return; }
    if (part === 'thumb') { DB.drag = { b, p0: p, t0: e0 + (b.L - 2 * e0 - th) * value / max, id: e.pointerId }; return; }
    const st = { b, part, id: e.pointerId, p, timer: 0 }; DB.press = st;
    const tick = () => { if (DB.press !== st) return; if (dPart(b, st.p) === part) { const g = dVals(b); dScrollBy(b, part === 'lo' ? -1 : part === 'hi' ? 1 : part === 'pagelo' ? -g.page : g.page); } dBars(); st.timer = setTimeout(tick, b.win || st.again ? (b.win ? 100 : 55) : 350); st.again = true; }; // (the DOS program: the first step at once, the next after about a third of a second, then one a timer tick, 55 ms)
    tick();
  });
  el.addEventListener('pointermove', (e) => {
    if (DB.press && DB.press.b === b && DB.press.id === e.pointerId) { DB.press.p = pos(e); dBars(); }
    else if (DB.drag && DB.drag.b === b && DB.drag.id === e.pointerId && !b.win) { DB.drag.p = pos(e); dBars(); } // (the DOS program's thumb: the map waits until it is let go)
    else if (DB.drag && DB.drag.b === b && DB.drag.id === e.pointerId) { // (the thumb: the map follows it a cell at a time)
      const g = DB.drag, e0 = b.e, T = b.L - 2 * e0 - b.th, t = Math.max(e0, Math.min(e0 + T, g.t0 + pos(e) - g.p0)), max = dVals(b).max;
      const nv = Math.round(T > 0 ? (t - e0) / T * max : 0); if (nv !== Math.round(b.vertical ? DB.V : DB.H)) { if (b.vertical) dSetCells(DB.H, nv); else dSetCells(nv, DB.V); }
    }
  });
  const up = (e) => { if (DB.press && DB.press.b === b && DB.press.id === e.pointerId) { clearTimeout(DB.press.timer); DB.press = null; dBars(); } else if (DB.drag && DB.drag.b === b && DB.drag.id === e.pointerId) {
    const g = DB.drag; DB.drag = null;
    if (!b.win && e.type === 'pointerup') { // (let go: the pointer's own share of the track, measured at 22 places)
      const max = dVals(b).max, T = b.L - 2 * b.e - b.th + (b.vertical ? 1 : 0), nv = Math.max(0, Math.min(max, Math.floor((g.p - b.e) * max / T)));
      if (nv !== Math.round(b.vertical ? DB.V : DB.H)) { if (b.vertical) dSetCells(DB.H, nv); else dSetCells(nv, DB.V); }
    }
    dBars(); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', (e) => { // (from the keyboard, the remake's: arrows a cell, Page Up and Down a page)
    const g = dVals(b); if (!dActive(b)) return;
    const d = { ArrowUp: b.vertical && -1, ArrowLeft: !b.vertical && -1, ArrowDown: b.vertical && 1, ArrowRight: !b.vertical && 1, PageUp: -g.page, PageDown: g.page }[e.key];
    if (d) { e.preventDefault(); dScrollBy(b, d); }
  });
}
function dEnsureBars() {
  const win = winOn();
  // (with the modern convenience's bigger frame the bars run the map window's length: 433 and 391 on the program's 640 x 476)
  // (the Windows look's 293 and 375 on its 640 x 480: the screen's height - 187 and width - 265)
  const lv = win ? (DOSGROW.on ? DOSGROW.h - 187 : 293) : DOSGROW.on ? DOSGROW.h - 43 : 433, lh = win ? (DOSGROW.on ? DOSGROW.w - 265 : 375) : DOSGROW.on ? DOSGROW.w - 249 : 391;
  if (DB.wrap && DB.wrap.isConnected && DB.win === win && DB.lv === lv && DB.lh === lh) return true;
  if (DB.v) { DB.v.el.remove(); DB.h.el.remove(); }
  const a = window.HOAPI, host = document.getElementById('mapwrap'); if (!a || !host) return false;
  // (the Windows program's: Windows' bars, 17 across, the vertical 293 long, the horizontal 375 (measured); the arrow boxes and the thumb 17 and 15 along: wBar)
  const mk = (vertical) => {
    const L = vertical ? lv : lh, T = win ? 17 : vertical ? 7 : 13, q = dq(vertical ? T : L, vertical ? L : T, vertical ? 'Vertical scroll bar' : 'Horizontal scroll bar'), el = a.el('div', { class: 'dosbar ' + (vertical ? 'v' : 'h'), role: 'scrollbar', tabindex: 0, 'aria-orientation': vertical ? 'vertical' : 'horizontal', 'aria-controls': 'map', 'aria-label': vertical ? 'Map, up and down' : 'Map, left and right' }, q.c);
    q.c.removeAttribute('role'); q.c.setAttribute('aria-hidden', 'true'); return { vertical, q, el, L, key: '', win, e: win ? 17 : vertical ? 14 : 8, th: win ? 15 : vertical ? 13 : 7 };
  };
  DB.v = mk(true); DB.h = mk(false); host.append(DB.v.el, DB.h.el); DB.wrap = host; DB.win = win; DB.lv = lv; DB.lh = lh; [DB.v, DB.h].forEach(dWire); return true;
}
function dBars() {
  const a = window.HOAPI; if (!a || !frameOn() || !a.G || !dEnsureBars()) { if (DB.v) { DB.v.el.style.display = DB.h.el.style.display = 'none'; } return; }
  const g = a.G; DB.v.el.style.display = DB.h.el.style.display = '';
  for (const b of [DB.v, DB.h]) {
    const vals = dVals(b), act = dActive(b), press = DB.press && DB.press.b === b && /^(lo|hi)$/.test(DB.press.part) && dPart(b, DB.press.p) === DB.press.part ? DB.press.part : null;
    const at = !b.win && DB.drag && DB.drag.b === b ? DB.drag.p : null;
    const key = [vals.value, vals.max, press, at, U, window.devicePixelRatio].join();
    b.el.setAttribute('aria-valuemin', '0'); b.el.setAttribute('aria-valuemax', String(vals.max)); b.el.setAttribute('aria-valuenow', String(Math.round(vals.value))); b.el.setAttribute('aria-disabled', vals.max > 0 ? 'false' : 'true');
    if (b.key !== key) { b.key = key; dPaintBar(b, { value: vals.value, max: vals.max, press, at }); }
  }
}
function dMapFit(v, c) { if (!frameOn()) return; const st = c.G.stars[c.sel != null ? c.sel : c.G.players[c.ME].homeStar]; v.s = DZ[3]; if (st) { dMetrics(v.s, c.mapW, c.mapH, c.G); const [H, V] = dCenter(st, c.G); dPut(v, H, V); } }
// ======== The original's screen: a 640 x 476 frame in a unit u (docs/dos20-findings.md, "Rebuilding the dos skin") ========
// Measured on the running program (DOSBox, screenshots v20dos-orig-*.png): the window is 640 x 476, a 15-row teal title bar, a 13-row grey menu bar,
// then the left column 240 wide (planet 74, fleets 79, totals 43, players and budget bars 169, Tech Spending 83 rows) and the map. Every length below is in
// the program's pixels; the page's unit u (CSS pixels per program pixel, --u) fits the frame to the window. The map is drawn in those pixels
// (T.mapPixel, as the Amiga skin does). Under the "DOS" OS look (html.os-dos) and, as the Windows program lays it out, under "Windows 3.1"
// (html.os-win31: the 640 x 480 screen with WINHO.EXE's main window, its Tech Spending and Reports windows; winOn below and js/skins/dos/win31/frame.css).
let U = 1;
const winOn = () => document.documentElement.classList.contains('os-win31');
const frameOn = () => document.documentElement.classList.contains('os-dos') || winOn();
// (the frame's scale in the steps that keep the bitmap faces sharp, Jake 16 Dec 2026: every pixel of the original a whole number of the screen's own
// pixels, so the steps are 1 / devicePixelRatio: whole steps on an ordinary screen, halves on a Retina one, thirds on a phone of density 3. A window
// up to 5% short of a step takes it, the centred frame losing at most 2.5% at each edge; at least one screen pixel to the original's)
// On a phone (a touch screen whose short side is under 600 points), the frame fills the screen instead, at whatever scale fits, its pictures a
// little soft (Jake 16 Dec 2026, having seen both at 390 x 844: "Blurred is okay. You can allow it for phones."); a sharp third there was 213 points wide
const PHONE = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) && Math.min(screen.width, screen.height) < 600;
const duStep = (k) => { if (PHONE()) return k; const d = window.devicePixelRatio || 1; return Math.max(1, Math.floor(k * d / 0.95 + 1e-9)) / d; };
function setUnit() {
  const de = document.documentElement, u0 = Math.min(window.innerWidth / 640, window.innerHeight / (winOn() ? 480 : 476));
  U = duStep(u0);
  de.style.setProperty('--u', String(U));
  // (a modern convenience, Jake 22 Nov 2026: DOS had one 640 x 476 screen and no way to make it bigger; with the conveniences on, in a
  // game, the frame takes the whole window at the same scale, the left column the program's 240 and the map window all the rest)
  // (and the Windows 3.1 look's too, Jake 28 Nov 2026: the program's windows laid out for a screen that size, js/skins/dos/win31/frame.js "a bigger screen")
  const a = window.HOAPI, grow = frameOn() && !!(a && a.G && a.modern && a.modern()) && !!(document.getElementById('titlescreen') || {}).hidden, h0 = winOn() ? 480 : 476;
  de.classList.toggle('dosgrow', grow);
  DOSGROW.w = grow ? Math.max(640, Math.floor(window.innerWidth / U)) : 640; DOSGROW.h = grow ? Math.max(h0, Math.floor(window.innerHeight / U)) : h0;
  if (grow) { de.style.setProperty('--dw', String(DOSGROW.w)); de.style.setProperty('--dh', String(DOSGROW.h)); }
  DOSGROW.on = grow;
}
const DOSGROW = { on: false, w: 640, h: 476 };
// (the setting and the game come and go without a resize: looked at twice a second, and the map fitted again when the frame changes)
setInterval(() => { setUnit(); const k = growKey(); if (k !== GROWN) { GROWN = k; const a = window.HOAPI; if (a && a.G && a.resize) { a.resize(); a.renderPanel(); a.draw(); } window.dispatchEvent(new Event('hoframe')); } }, 500);
const growKey = () => [DOSGROW.on, DOSGROW.w, DOSGROW.h].join();
let GROWN = growKey(); // (the size the panel was last drawn for: compared with that, since the frame's own watchers may have set the size already)
const F9 = "12px 'DOS Geneva 9'", F9B = "12px 'DOS Geneva 9 Bold'", C12 = "15px 'DOS Chicago 12'";
// the Windows program's panels are in MS Sans Serif 8 (measured: capitals 8 pixels, lines 14 apart) and the planet's name in the bold System font
// (capitals 10); neither font is in the repo, so the look's MS Sans Serif / Arial at those sizes (docs/win20-findings.md)
const WSANS = "'MS Sans Serif', 'Microsoft Sans Serif', Arial, sans-serif", WPANE = "'Win31 Arial 11', " + WSANS, WFONT = { [F9]: '11px ' + WPANE, [F9B]: 'bold 11px ' + WPANE, /* (the program's own words are in Arial, 11 pixels: tools/extract/win31-arial.py) */ [C12]: "13px 'Win31 System', " + WSANS };
const wf = (f) => (winOn() && WFONT[f]) || f, WK = 1; // (the real MS Sans Serif bitmap, from Windows 3.1's disks: js/os/win31.css, needs no narrowing)
let fontsReady = false;
function loadFonts() {
  if (fontsReady || !document.fonts) return;
  Promise.all(["12px 'DOS Geneva 9'", "12px 'DOS Geneva 9 Bold'", "15px 'DOS Chicago 12'"].flatMap(f => [document.fonts.load(f), document.fonts.load(f, '€')])).then(() => {
    fontsReady = true; const a = window.HOAPI; if (a && a.G && frameOn()) a.renderPanel();
  }, () => {});
}
// a box drawn in the program's pixels (w x h of them), as wide as w units
function dq(w, h, label) {
  const a = window.HOAPI, dpr = window.devicePixelRatio || 1;
  const c = a.el('canvas', { class: 'dq', width: Math.round(w * U * dpr), height: Math.round(h * U * dpr), role: 'img', 'aria-label': label || '' });
  c.style.width = `calc(${w} * var(--du))`; c.style.height = `calc(${h} * var(--du))`; // (--du, in px: --u alone has no unit, the size was dropped and a 2x screen drew the canvas at twice its size)
  const x = c.getContext('2d'); x.setTransform(U * dpr, 0, 0, U * dpr, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.textBaseline = 'alphabetic'; x.imageSmoothingEnabled = false;
  const api = {
    c, x, w, h,
    // y: the baseline; o.right / o.center: the text ends / is centred at that x
    text(t, px, y, font, o) {
      if (t.includes && t.includes('€')) t = t.replace(/\u00a0/g, ' '); // (this font's no-break space is a missing letter's width)
      o = o || {}; c.dataset.t = (c.dataset.t ? c.dataset.t + '\n' : '') + t;
      x.font = wf(font || F9); x.fillStyle = o.color || '#000'; x.textAlign = o.right != null ? 'right' : o.center != null ? 'center' : 'left';
      const ax = o.right != null ? o.right : o.center != null ? o.center : px;
      // (Arial, standing in for the Windows program's MS Sans Serif, is about a tenth wider: narrowed to its widths)
      if ('letterSpacing' in x) x.letterSpacing = (o.sp || 0) + 'px'; // (the DOS queue's lines: every letter a pixel closer)
      const room = o.fit || (other() && (o.max || (o.right != null ? o.right : 0))), w0 = room ? x.measureText(t).width : 0;
      if (room && w0 > room) { /* (a word of a language the program never had, too long for its place: narrowed) */ const k = room / w0; x.save(); x.textAlign = 'left'; x.translate(o.right != null ? o.right - room : o.center != null ? o.center - room / 2 : px, 0); x.scale(k, 1); x.fillText(t, 0, y); x.restore(); }
      else if (winOn()) { x.save(); x.translate(ax, 0); x.scale(WK, 1); x.fillText(t, 0, y); x.restore(); }
      // (centred on a whole pixel: an odd width put the bitmap face on a half pixel and blurred it, the planet's name, Jake 20 Nov)
      else if (o.center != null) { x.textAlign = 'left'; x.fillText(t, Math.floor(ax - Math.round(x.measureText(t).width) / 2), y); } else x.fillText(t, ax, y);
    },
    small(t, px, y) { c.dataset.t = (c.dataset.t ? c.dataset.t + '\n' : '') + t; window.HOWIN31.smallText(x, t, px, y, '#000', 'left'); }, // (Windows' Small Fonts: the queue's lines, the budget's heading)
    width(t, font) { x.font = wf(font || F9); return x.measureText(t).width * (winOn() ? WK : 1); },
    hline(x0, x1, y) { x.fillStyle = '#000'; x.fillRect(x0, y, x1 - x0, 1); },
    vline(x0, y0, y1) { x.fillStyle = '#000'; x.fillRect(x0, y0, 1, y1 - y0); },
    rect(l, t, r, b, col) { x.fillStyle = col; x.fillRect(l, t, r - l, b - t); },
    at(ev) { const r = c.getBoundingClientRect(); return { h: (ev.clientX - r.left) * w / r.width, v: (ev.clientY - r.top) * h / r.height }; },
  };
  return api;
}

// DOS's italics: Geneva 9 with each row pushed right by half its height over the baseline, the letters 3 apart, a picked colony's line under each letter by itself, drawn with the
// letter's slant (measured on two names in the running program, dos20-orig-italic-names.png; the name ends 2 further right than an upright one)
function italicDos(lab, under) {
  const t = lab.textContent, m = document.createElement('canvas'); m.width = 24; m.height = 16; const x = m.getContext('2d', { willReadFrequently: true }); x.font = F9;
  const adv = [...t].map((ch) => Math.round(x.measureText(ch).width)), W0 = adv.reduce((q, v) => q + v + 3, 0) + 6, dpr = window.devicePixelRatio || 1;
  const c = document.createElement('canvas'); c.width = Math.round(W0 * U * dpr); c.height = Math.round(14 * U * dpr); c.style.cssText = `position: absolute; right: calc(-4 * var(--du)); top: 0; width: calc(${W0} * var(--du)); height: calc(14 * var(--du))`;
  const y = c.getContext('2d'), k = c.width / W0, dot = (h, v) => { const a = Math.round(h * k), b = Math.round(v * k); y.fillRect(a, b, Math.round((h + 1) * k) - a, Math.round((v + 1) * k) - b); };
  let h = 2; [...t].forEach((ch, i) => {
    x.clearRect(0, 0, 24, 16); x.fillText(ch, 2, 10); const d = x.getImageData(0, 0, 24, 16).data;
    for (let v = 0; v < 16; v++) for (let q = 0; q < 24; q++) if (d[(v * 24 + q) * 4 + 3] > 127) dot(h + q - 2 + Math.floor((9 - v) / 2), v);
    if (under) for (let q = 0; q < adv[i]; q++) dot(h + q - 1, 11);
    h += adv[i] + 3;
  });
  const s = document.createElement('span'); s.textContent = t; s.style.visibility = 'hidden'; lab.style.position = 'relative'; lab.style.overflow = 'visible'; lab.style.textDecorationColor = 'transparent'; lab.textContent = ''; lab.append(s, c);
}

// the panels' words in the two languages the program has: English, and the German build's own (HO.PRS strings 385-409, 666, 667; the data pool: "Besitz:", "Info Datum: %u",
// "Auftragsliste:", "Keine Flotten auf diesem Planeten.", "Stationiert auf: %Fs", "Tank: %d/%d" ...); another language gets the English panel
const DOSW = {
  en: { income: 'Income:', pop: 'Pop:', temp: 'Temp:', grav: 'Gravity:', metal: 'Metal:', terra: 'Terra', mine: 'Mine', ship: 'Ship', noOne: 'No One', empty: 'Uninhabited', unknown: 'Unknown', owner: 'Owner:', info: 'Info Date:', battle: 'Battle Date:', queued: 'Ships Queued:', none: 'None.',
    noInfo: 'You have no information about this planet.', noFleets: 'There are no fleets at this planet.', totals: ['Reserve Metal:', 'Total Money:', 'Total Income:'], head: 'Tech  Spending', levels: 'Current Levels:',
    tech: ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'], lin: 'Linear', log: 'Log', techBar: 'Tech', sav: 'Savings' },
  de: { income: 'Profit:', pop: 'Bev.:', temp: 'Temp.:', grav: 'Gravit.:', metal: 'Metall:', terra: 'Terra', mine: 'Met.', ship: 'Schf.', noOne: 'Niemand', empty: 'Unbewohnt', unknown: 'Unbekannt', owner: 'Besitz:', info: 'Info Datum:', battle: 'Kampf Datum:', queued: 'Auftragsliste:', none: 'Keine.',
    noInfo: 'Sie haben keine Info über diesen Planeten.', noFleets: 'Keine Flotten auf diesem Planeten.', totals: ['Metall übrig:', 'Geld total:', 'Profit total:'], head: 'Tech Ausgaben', levels: 'Akt. Stufen:',
    tech: ['Weite', 'Tempo', 'Waffen', 'Schilder', 'Mini'], lin: 'Linear', log: 'Log', techBar: 'Tech', sav: 'Sparen' } };
const wl = () => { const a = window.HOAPI; return a && a.G && a.G.opts && a.G.opts.lang === 'de' ? 'de' : 'en'; };
// (French, Turkish and Spanish: the English words through js/ui-text.js, which has 1.2F's French; they saw the English until 26 Dec 2026)
const lng = () => { const a = window.HOAPI; return (a && a.G && a.G.opts && a.G.opts.lang) || 'en'; };
const WDX = {};
const WD = () => { const l = lng(); if (l === 'en' || l === 'de') return DOSW[l]; const a = window.HOAPI, k = l + (window.HO.fixed(a.G, 'translations') ? '+' : ''); return WDX[k] || (WDX[k] = Object.fromEntries(Object.entries(DOSW.en).map(([n, t]) => [n, n === 'mine' && l === 'fr' ? 'Mine' /* (1.2F's bar; the button of the later versions is "Extraire") */ : Array.isArray(t) ? t.map(x => a.tl(x)) : a.tl(t)]))); };
const other = () => { const l = lng(); return l !== 'en' && l !== 'de'; };
// a fleet's line (the English the rules write) in one of those languages
const flIn = (t) => (other() && window.HO.fleetIn && window.HO.fleetIn(lng(), t, window.HO.fixed(window.HOAPI.G, 'translations'))) || t;
// the fleet lines the program builds (English, from the ruleset's own text) in the German build's formats
const DE_FLEET = [[/^Stationed at: (.*)$/, 'Stationiert auf: $1'], [/^Departing to: (.*?) \(Dist (\d+); Time (\d+)\)$/, 'Zielort: $1 (Entf. $2; Dauer $3)'], [/^Going to (.*?) \(D (\d+); T (\d+)\) via (.*)$/, 'Unterwegs nach $1 (E $2; D $3) via $4'],
  [/^Fuel: (.*)$/, 'Tank: $1'], [/^Speed: (.*)$/, 'Tempo: $1'], [/^Full$/, 'Voll'], [/^Empty$/, 'Leer'], [/^Scrap: (.*)$/, 'Schrott: $1'], [/^Fleet to be scrapped for metal\.$/, 'Flotte zum Verschrotten.']];
// the German build's fleet row (data pool: "Ein %Fs (%d/%d) %Fs", "%d %Fs (%d/%d) %Fs") with its class names (strings 368-371)
// the remake's windows that the Windows look shows as the Windows program's dialogs (T.window's name: the dialog's in js/skins/dos/win31/dialogs.js)
const W31WIN = { chat: 'sendMsg', autoplay: 'autoPlay', build: 'build', types: 'types', group: 'group', fleets: 'fleets', stars: 'stars', compare: 'compare' };
const DE_CLASS = { scout: 'Späher', fighter: 'Kampfschiff', colony: 'Kolonieschiff', satellite: 'Satellit' };
const deRow = (d, n) => `${n === 1 ? 'Ein' : n} ${d.name} (${d.W}/${d.S}) ${DE_CLASS[d.type] || d.type}`;
const fl = (t) => { if (other()) { const x = window.HOAPI.tl(t); return x.indexOf('{') >= 0 ? window.HO.trSuffixes(x) : x; } if (wl() !== 'de') return t; for (const [re, to] of DE_FLEET) if (re.test(t)) return t.replace(re, to); return t; };
const RS12 = () => (window.HO.RULESETS || {})['12'] || null;
const enView = (g) => Object.assign(Object.create(g), { opts: Object.assign({}, g.opts, { lang: 'en' }) });
const PWORDS = () => { const w = WD(); return { income: w.income, pop: w.pop, temp: w.temp, grav: w.grav, metal: w.metal, terra: w.terra, mine: w.mine, prod: w.ship, owner: w.owner, infoDate: w.info, queued: w.queued, none: w.none, noInfo: w.noInfo, noFleets: w.noFleets }; };
const kvText = (box, key) => { const r = box && box.querySelector(`.kv[data-help="${key}"]`); if (!r) return null; const b = r.querySelector('b'); return { label: r.querySelector('span').textContent, value: b ? Array.from(b.childNodes).filter(n => !(n.classList && n.classList.contains('chg'))).map(n => n.textContent).join('').trim() : '', chg: (r.querySelector('.chg') || {}).textContent || '' }; };
// DrawVBarControl: the bars of a colony (kind 1) and of the technologies (kind 2): a rule up the left with ticks, each bar 18 wide with 9 before it
function vbars(q, x0, y0, vals, kind, names, toPix, geo) {
  const BW = (geo && geo.b) || 18, GP = (geo && geo.g) || 9, d5 = y0 + 50; q.vline(x0, y0, d5 + 1);
  // (the Windows program's ticks are one pixel in 16 colours and two in 256, its names 12 below the bars and the technologies' second row 14 lower: measured)
  const w = winOn(), tk = w16() ? 1 : 2, LY = w ? 12 : kind === 2 ? 10 : 11, LZ = w ? 14 : 8;
  if (kind === 2) for (let v = 100; v <= 1000; v += 100) q.hline(x0 - tk, x0, d5 - toPix(v)); else for (let i = 1; i <= 10; i++) q.hline(x0 - tk, x0, d5 - Math.trunc(50 * i / 10));
  let d4 = x0;
  vals.forEach((v, i) => {
    q.hline(d4, d4 + GP + BW, d5 + 1); d4 += GP;
    const hpx = v <= 0 ? 0 : kind === 2 ? toPix(v) : Math.trunc(50 * v / 1000);
    q.rect(d4, d5 - hpx, d4 + BW, d5, vbarColour(hpx));
    q.text(names[i], d4 + Math[w ? 'floor' : 'trunc']((BW - q.width(names[i])) / 2), d5 + LY + (kind === 2 ? LZ * (i % 2) : 0), null, other() && q.width(names[i]) > (GP + BW) * (kind === 2 ? 2 : 1) - 3 ? { center: d4 + BW / 2, max: (GP + BW) * (kind === 2 ? 2 : 1) - 3 } : undefined);
    d4 += BW;
  });
  q.hline(d4, d4 + GP + 1, d5 + 1);
}
// The bars without a mouse (the remake's own, as keys12 in js/skins/mac12/ui.js; nothing to see but the ring round the one that has the keyboard; 25 Dec 2026, Crossover 37): a slider over
// each bar in L ({ x, y, w, h, vert, frac, label }, null: a finished part, none), which a screen reader speaks. An arrow presses the bar a twentieth of its length further on and lets go
// there, so the pane's own click code moves it by the version's rule, and the bar keeps the keyboard. page(d): Page Up and Down, where more bars than show.
function keys12(c, id, W, H1, L, page) {
  const a = window.HOAPI, wrap = a.el('div', { class: 'kw12' }, c);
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
function vbarHit(x0, y0, n, pt, geo) { const BW = (geo && geo.b) || 18, GP = (geo && geo.g) || 9, i = Math.floor((pt.h - x0 - GP) / (GP + BW)), off = (pt.h - x0 - GP) - (GP + BW) * i; return i >= 0 && i < n && off >= 0 && off < BW && pt.v >= y0 - 2 && pt.v <= y0 + 52 ? i : -1; }
function spread(vals, i, nv) {
  const out = vals.slice(); out[i] = Math.max(0, Math.min(1000, Math.round(nv)));
  const others = vals.map((v, j) => (j !== i && v >= 0 ? j : -1)).filter(j => j >= 0), tot = others.reduce((a, j) => a + vals[j], 0), rest = 1000 - out[i];
  others.forEach(j => { out[j] = tot > 0 ? Math.round(rest * vals[j] / tot) : Math.round(rest / others.length); });
  if (!others.length) out[i] = 1000;
  return out;
}
function dragBars(q, x0, y0, getVals, kind, set, fromPix, geo, o) {
  q.c.style.touchAction = 'none';
  q.c.addEventListener('pointerdown', (ev) => {
    // (FUN_1010_04a7, read 3 Dec 2026: the column is (x - (x0 + 4)) / 27 held to the first and last bar, so a press beside the bars takes the
    // nearest; a bar that cannot be set (-1) plays the click, 1000 (FUN_1100_03c9 with -1). TECHWNDDLGPROC's WM_LBUTTONDOWN plays the click for
    // a press left of x0 or above y0 (o.outsideClick). A later version's sixth bar (geo) keeps its own hit test.)
    const pt = q.at(ev), n = getVals().length, click = () => { const a = window.HOAPI; if (a.Sound) a.Sound.play(1000); };
    if (!geo && (pt.h < x0 || pt.v < y0)) { if (o && o.outsideClick) { ev.preventDefault(); click(); } return; }
    const i = geo ? vbarHit(x0, y0, n, pt, geo) : Math.max(0, Math.min(n - 1, Math.floor((pt.h - x0 - 4) / 27))); if (i < 0) return;
    ev.preventDefault(); if (getVals()[i] < 0) { click(); return; }
    // (each move from the bars as the last left them, as FUN_1010_060a does: o.step, the ruleset's own sharing (rs.dragColonyBar), else spread;
    // until 14 Dec 2026 every move started again from the bars as the drag began)
    const move = (e) => { const pt = q.at(e), dv = y0 + 50 - Math.floor(pt.v), v = kind === 2 ? fromPix(Math.max(0, Math.min(50, dv))) : Math.max(0, Math.min(1000, Math.trunc(dv * 1000 / 50)));
      set(o && o.step ? o.step(i, v) : spread(getVals(), i, v), false); };
    const up = (e) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); move(e); set(null, true); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(ev);
  });
}
function colonyBars(s, p) {
  const rs0 = window.HO.rules(window.HOAPI.G); if (rs0.colonyBars3) return rs0.colonyBars3(window.HOAPI.G, p, s); // (the ruleset's own bars, -1 finished: 1.0 to 2.0)
  const H = window.HO, tf = Math.abs(H.seenT(p, s) - 72) <= 0.5, mf = !(s.metal > 0), ship = s.ship || 0, rest = 1 - ship, t = s.terra || 0;
  return [tf ? -1 : Math.round(1000 * rest * (mf ? 1 : t)), mf ? -1 : Math.round(1000 * rest * (tf ? 1 : 1 - t)), Math.round(1000 * ship)];
}
function setColonyBars(s, v) { const terra = Math.max(0, v[0]), mine = Math.max(0, v[1]); s.ship = Math.max(0, v[2]) / 1000; if (terra + mine > 0) s.terra = terra / (terra + mine); }
// (the Windows program in 16 colours shows them as the VGA screen has them: blue 0, 0, 170, ships and the technologies 170, 85, 170; in 256 colours the game's own: measured)
const w16 = () => winOn() && !document.documentElement.classList.contains('w31-256');
// DrawPlanetRect: 240 x 74. The Windows program's: 240 x 89, its lines 14 apart (measured on win20-orig-vga16-main.png: baselines 28, 42 ... 84, the labels
// ending at 38, the double rule at 86 and 88); the bars where the DOS program has them
const PGEO = { dos: { h: 74, cx: 49, lr: 40, y: [27, 37, 47, 57, 67], oy: 26, py: 36, ix: 120, by: 36, rule: [71, 73], q: [26, 37, 10], ny: 13, qk: -1 }, win: { h: 89, cx: 47, lr: 40, y: [28, 42, 56, 70, 84], by: 42, rule: [86, 88], q: [27, 39, 14], ny: 14, qk: 0, oy: 28, py: 42, ix: 0 } };
// a line of ships, as the fleet list and the queue both print it: "2 Slasher (6/6) Fighters"
const shipRow = (g, rs, d, n) => { const r12 = RS12(); return wl() === 'de' ? deRow(d, n) : rs.shipsText ? flIn(rs.shipsText(g, d, n)) : r12 ? flIn(r12.shipsText(enView(g), d, n)) : n + ' ' + d.name; };
function planetBoxDos(old) {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), s = a.UI.sel != null ? g.stars[a.UI.sel] : null, W = PWORDS(), G = PGEO[winOn() ? 'win' : 'dos'];
  const q = dq(240, G.h, s ? s.name : ''); let kb = null;
  if (s) {
    if (winOn()) q.text(s.name, Math.floor((96 - Math.round(q.width(s.name, C12))) / 2), G.ny, C12); // (centred in the pane's first 96 pixels: FUN_1088_1b3f)
    else q.text(s.name, 0, G.ny, C12, { center: G.cx });
    // (another's planet, the ruleset having no rows of its own for it: who has it, the year it was seen, its people, as DrawPlanetRect prints them)
    const k0 = H.know(g, p, s.id), own0 = s.owner === a.ME, D = WD(), alt = own0 || !k0.explored ? {} : { owner: k0.owner >= 0 ? g.players[k0.owner].name : D.noOne, infodate: String(2000 + Math.max(0, k0.seen) * 10), population: k0.owner >= 0 ? D.unknown : D.empty };
    // (the last battle's year at a planet that isn't yours, whatever else is known of it: Windows 1088:21e7, DOS all.c 41330)
    const bs0 = own0 || !a.lastBattles ? [] : a.lastBattles(s.id), bt = own0 ? 0 : Math.max((k0.x12 && k0.x12.by) || 0, bs0.length ? bs0[bs0.length - 1].year : 0);
    const R = (k) => kvText(old, k) || (alt[k] != null ? { value: alt[k] } : null), L = (t, y) => q.text(t, 0, y, F9, { right: G.lr });
    if (bt && G.ix) q.text(WD().battle + ' ' + bt, G.ix, G.by); else if (bt) { q.text(WD().battle, 100, G.by); q.text(String(bt), 160, G.by); }
    if (s.owner !== a.ME && R('temp') == null) q.text(W.noInfo || '', 3, G.y[0], F9);
    else {
      const own = s.owner === a.ME;
      if (own) { const r = R('planetIncome'); if (r) { L(W.income || 'Income:', G.y[0]); q.text(r.value, 45, G.y[0]); } }
      else {
        const o = R('owner'), d = R('infodate');
        if (o) { L((W.owner || 'Owner:'), G.oy); q.text(o.value, 45, G.oy); }
        if (d && G.ix) q.text((W.infoDate || 'Info Date:') + ' ' + d.value, G.ix, G.y[0]); else if (d) { q.text((W.infoDate || 'Info Date:'), 100, G.y[0]); q.text(d.value, 160, G.y[0]); }
      }
      const other20 = !/^(10|12|mac20|dos|amiga|amiga21)$/.test(a.G.rules); // (another version's millions narrowed to the room before the bars, which cut them: 1 Jan 2027)
      [['population', G.y[1], W.pop || 'Pop:'], ['temp', G.y[2], W.temp || 'Temp:'], ['gravity', G.y[3], W.grav || 'Gravity:'], ['planetMetal', G.y[4], W.metal || 'Metal:']].forEach(([k, y, lab]) => { const r = R(k); if (r) { L(lab, y); q.text(r.value, 45, k === 'population' && !own ? G.py : y, null, other20 ? { fit: 44 } : undefined); } });
      if (own) {
        const vals = colonyBars(s, p), names = [W.terra || 'Terra', W.mine || 'Mine', W.prod || 'Ship'];
        if (vals[0] >= 0 || vals[1] >= 0) {
          const draw = () => { q.rect(90, 0, 238, G.rule[0] - 1, '#fff'); vbars(q, 100, 2, colonyBars(s, p), 1, names, null); };
          kb = vals.map((v, i) => v < 0 ? null : { x: 109 + 27 * i, y: 2, w: 18, h: 50, vert: true, frac: Math.trunc(50 * v / 1000) / 50, label: names[i] });
          const rsC = H.rules(g); draw(); dragBars(q, 100, 2, () => colonyBars(s, p), 1, (v, end) => { if (v) { if (!rsC.dragColonyBar) setColonyBars(s, v); draw(); } if (end) { a.save(); a.renderPanel(); } }, null, null, { step: rsC.dragColonyBar ? (i, v) => rsC.dragColonyBar(g, p, s, i, v) : null });
        } else {
          q.text(W.queued || 'Ships Queued:', 100, G.q[0]);
          const rs = H.rules(g), lines = (s.queue || []).map(it => { const d = H.getDesign(g, a.ME, it.did); return d ? shipRow(g, rs, d, it.n) : null; }).filter(Boolean).slice(0, 3);
          if (!lines.length) q.text(W.none || 'None.', 103, G.q[1]);
          lines.forEach((t, i) => winOn() ? q.small(t, 103, G.q[1] + G.q[2] * i) : q.text(t, 103, G.q[1] + G.q[2] * i, F9, { sp: G.qk }));
        }
      }
    }
  }
  q.hline(0, 240, G.rule[0]); q.hline(0, 240, G.rule[1]); if (winOn()) q.vline(239, 0, G.rule[0]);
  if (s && s.owner === a.ME) q.c.addEventListener('dblclick', () => a.openBuild(s.id));
  return kb ? keys12(q.c, 'colony', 240, G.h, kb) : q.c;
}
// DrawFleetRect: 240 x 79. The Windows program's: 240 x 90, the list of four rows 14 apart from 28 (the chosen one 15 high), Windows' scroll bar at 223,
// the double rule at 87 and 89 (measured)
let FLEET_TOP = 0;
const FGEO = { dos: { h: 79, y1: 10, y2: 22, top: 25, row: 12, hi: 12, base: 10, ny: 35, sel: 232, x3: 128, bar: 232, rule: [78] }, win: { h: 90, y1: 11, y2: 25, ny: 40, x3: 128, top: 28, row: 14, hi: 15, base: 12, sel: 223, bar: 223, rule: [87, 89] } };
function fleetBoxDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, rs = H.rules(g), s = a.UI.sel != null ? g.stars[a.UI.sel] : null, W = PWORDS(), r12 = RS12(), G = FGEO[winOn() ? 'win' : 'dos'];
  const q = dq(240, G.h, 'Fleets');
  // (order: two captured games list the scouts first and the colony ship last, and pick the first; only that is known of the program's order, so colony ships are put after the rest, otherwise as the game has them)
  const isCol = (f) => H.fleetDesigns(g, f).some(d => d.type === 'colony');
  const list0 = s ? a.fleetOrder(g.fleets.filter(f => f.star === s.id && f.to == null && f.owner === a.ME)) : [];
  const here = list0.filter(f => !isCol(f)).concat(list0.filter(isCol));
  let sel = here.find(f => f.id === a.UI.selFleet);
  if (!sel && here.length) { sel = here[0]; a.UI.selFleet = sel.id; } // (the program has the first fleet of the star picked)
  FLEET_TOP = Math.max(0, Math.min(FLEET_TOP, here.length - 4));
  if (sel && r12) {
    const L = (rs.fleetInfo || r12.fleetInfo)(enView(g), sel), first = L[0] || '', m = /^(.*?:) (.*)$/.exec(first);
    if (m && !sel.scrap301 && !/ via /.test(first)) { const m2 = /^(.*?:) (.*)$/.exec(fl(first)) || m, lb = m2[1], h2 = 3 + Math.round(q.width(lb + ' ')); q.text(lb, 3, G.y1); q.text(m2[2], h2, G.y1, null, { max: 236 - h2 }); } else q.text(fl(first), 3, G.y1); // (both programs write the label, a space and the name as one: FUN_1088_26be; v20dos-orig-turn1, -turn2, -fleets)
    const F3 = L.slice(1, 4).map(x => (x ? fl(x) : '')), wd = F3.map(x => Math.ceil(q.width(x))), a2 = other() ? Math.max(70, 3 + wd[0] + 6) : 70, a3 = other() ? Math.max(G.x3, a2 + wd[1] + 6) : G.x3; // (French, Turkish, Spanish: moved on by a longer word before)
    if (L[1]) q.text(F3[0], 3, G.y2); if (L[2]) q.text(F3[1], a2, G.y2); if (L[3]) q.text(F3[2], a3, G.y2, null, { max: 238 - a3 });
  }
  if (!here.length) q.text(W.noFleets || 'There are no fleets at this planet.', 3, G.ny);
  here.slice(FLEET_TOP, FLEET_TOP + 4).forEach((f, i) => {
    const top = G.top + G.row * i, ds = H.fleetDesigns(g, f), d = ds[0], n = H.fleetCount ? H.fleetCount(f) : Object.values(f.ships).reduce((x, y) => x + y, 0);
    const t = wl() === 'de' && d ? deRow(d, n) : rs.shipsText ? (d ? flIn(rs.shipsText(g, d, n)) : '') : ds.length === 1 && r12 ? flIn(r12.shipsText(enView(g), d, n)) : H.fleetLabel(g, f);
    const sl = f.id === a.UI.selFleet;
    if (sl) q.rect(0, top, G.sel, top + G.hi, '#000');
    q.text(t, 3, top + G.base, f.dest != null ? F9B : F9, { color: sl ? '#fff' : '#000' });
  });
  if (winOn()) { q.rect(G.sel, G.top, 240, G.top + 4 * G.row, '#fff'); q.hline(0, 223, G.top); wBar(q, G.bar, G.top, 4 * G.row + 3, true, here.length > 4 ? FLEET_TOP / (here.length - 4) : 0); q.hline(0, 240, G.rule[0]); q.hline(0, 240, G.rule[1]); q.vline(239, 0, G.rule[1]); }
  else {
  // (the list's top line and the program's own bar, 56 high from the line, its last row over the totals' first: 14-row arrow boxes, a fixed 13-row thumb, always there;
  // pixel for pixel as DOSBox shows it, 22 Dec 2026)
  q.hline(0, 240, 24); q.vline(232, 24, 79); q.rect(233, 25, 239, 79, '#aaa'); q.vline(239, 25, 79);
  const box = (y, h) => { q.rect(233, y, 240, y + h, '#555'); q.rect(233, y, 239, y + h - 1, '#fff'); q.rect(234, y + 1, 239, y + h - 1, '#aaa'); }, ink = (x0, y0, w, h) => q.rect(x0, y0, x0 + w, y0 + h, '#000');
  box(25, 14); ink(235, 28, 2, 8); ink(234, 29, 4, 2); box(66, 14); ink(235, 69, 2, 8); ink(234, 73, 4, 2);
  box(39 + (here.length > 4 ? Math.round(14 * FLEET_TOP / (here.length - 4)) : 0), 13);
  q.hline(0, 233, 78);
  }
  q.c.addEventListener('click', (ev) => { const pt = q.at(ev); if (pt.v < G.top || pt.v > G.top + 4 * G.row) return;
    if (pt.h >= G.bar) { if (here.length > 4) { FLEET_TOP += pt.v < G.top + 2 * G.row ? -1 : 1; a.renderPanel(); } return; }
    const f = here[FLEET_TOP + Math.floor((pt.v - G.top) / G.row)]; if (f) { a.UI.selFleet = f.id; a.renderPanel(); a.draw(); } });
  if (a.wheelList) a.wheelList(q.c, (n) => { FLEET_TOP += n; a.renderPanel(); }, () => here.length > 4); // (the wheel: a modern convenience, the classic page's whole rows)
  return q.c;
}
// the totals: 240 x 43
// (the Windows program's: 240 x 46, baselines 11, 25, 39, the names ending at 89, the rule at 45: measured)
function totalsBoxDos(info) {
  const w = winOn(), q = dq(240, w ? 46 : 43, 'Totals'), P = (RS12() || {}).panelInfo || { order: ['metal', 'savings', 'income'], words: { en: { metal: 'Reserve Metal:', savings: 'Total Money:', income: 'Total Income:' } } };
  const keyOf = { metal: 'metal', savings: 'savings', income: 'income' };
  P.order.filter(k => k !== 'interest').forEach((k, i) => {
    const row = info && Array.from(info.querySelectorAll('.kv')).find(r => (r.getAttribute('data-help') || '') .toLowerCase().includes(keyOf[k]));
    const t = row ? kvText(info, row.getAttribute('data-help')) : null; if (!t) return;
    const y = w ? 11 + 14 * i : 12 + 12 * i;
    q.text(WD().totals[['metal', 'savings', 'income'].indexOf(k)], 0, y, F9B, { right: w ? 90 : 91 }); q.text(t.value, w ? 94 : 95, y, F9B); if (t.chg) q.text(t.chg, 0, y, F9, { right: 236 });
  });
  q.hline(0, 240, w ? 45 : 42); if (w) q.vline(239, 0, 45); else { q.vline(232, 0, 1); q.rect(233, 0, 240, 1, '#555'); } // (DOS: the last row of the fleet list's bar)
  return q.c;
}
const TECHK = ['range', 'speed', 'weapons', 'shields', 'mini'], TECHN = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'];
function techBoxDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me();
  const rad = !H.feature(g, 'noRadical') && H.TECHS.includes('radical');
  const keys = rad ? TECHK.concat('radical') : TECHK, names = rad ? WD().tech.concat('Radical') : WD().tech;
  // (the Windows program's is its own window, Tech Spending: a client 226 x 99, no heading, the levels' lines 14 apart, the bars from 5: measured)
  const w = winOn(), TW = w ? 226 : 240, TH = w ? 99 : 83, y0 = w ? 5 : 12;
  const q = dq(TW, TH, 'Tech Spending'), sc = H.barScale(g, 'tech');
  const toPix = (v) => Math.trunc(50 * sc.toX(v)), fromPix = (px) => sc.toValue(px / 50);
  const vals = () => { const t = keys.reduce((s, k) => s + (p.talloc[k] || 0), 0) || 1; return keys.map(k => Math.round(1000 * (p.talloc[k] || 0) / t)); };
  const draw = () => {
    q.rect(0, 0, TW, TH, '#fff');
    if (!w) q.text(WD().head, 80, 10, F9B);
    q.text(WD().levels, 3, w ? 16 : 22);
    TECHK.forEach((k, i) => { const y = w ? 30 + 14 * i : 33 + 11 * i; if (!w) q.rect(0, y - 10, 76, y + 1, '#fff'); /* (each row's own white over the last one's tails) */ q.text(WD().tech[i], 5, y); q.text(String(p.tech[k]), 54, y); });
    vbars(q, 80, y0, vals(), 2, names, toPix, rad ? { b: 14, g: 8 } : null);
  };
  draw();
  dragBars(q, 80, y0, vals, 2, (v, end) => { if (v) draw(); if (end) { a.save(); a.renderPanel(); } }, fromPix, rad ? { b: 14, g: 8 } : null, { outsideClick: true, step: (i, v) => { a.dragTech(p, keys[i], v); return vals(); } }); // (FUN_1010_060a: rs.dragTech)
  return keys12(q.c, 'tech', TW, TH, vals().map((v, i) => ({ x: 80 + (rad ? 8 + 22 * i : 9 + 27 * i), y: y0, w: rad ? 14 : 18, h: 50, vert: true, frac: (v <= 0 ? 0 : toPix(v)) / 50, label: names[i] })));
}
function rosterDos() {
  const a = window.HOAPI, g = a.G, box = a.el('div', { class: 'dosroster' });
  // (one number, dealt when the game starts, is a player's row and face: header +0x2d2, FUN_1040_4028 and FUN_1088_2a6b; in the year 2000 your own row only. Seen in a
  // DOS game of 23 Dec 2026: Nancy, Ed, Tester, Larry. Another version's game may have repeated faces: then the players' own order)
  for (const p of g.players.filter(x => x.id === a.ME || g.turn > 0).sort((x, y) => (x.face || 0) - (y.face || 0) || x.id - y.id)) {
    // (the program's own 16 x 16 pictures, a woman's 500 further on: seen for you and a woman, pixel for pixel, 22 Dec 2026)
    const im = a.IMG['dos:s' + (p.id === a.ME ? (p.female ? 1500 : 1000) : (p.female ? 2500 : 2000) + (p.face || 0) % 20)] || a.IMG[p.id === a.ME ? 'white0_0' : 'bad' + (p.face || 0) + '_0'], done = !p.human || (g.done || []).includes(p.id);
    const row = a.el('div', { class: 'rrow' + (p.alive ? '' : ' out') }, im ? a.el('img', { src: im.src, alt: '', width: 16, height: 16 }) : a.el('span'), a.el('span', { class: 'rname', translate: 'no' }, p.name));
    // (the Windows program ticks an eliminated player too, and crosses out the face: FUN_1088_2a6b, Jake's win20-jake-vga16-shot0039.png; the DOS look dims the row)
    if (g.turn > 0 && (p.alive || winOn()) && done) row.prepend(a.el('span', { class: 'rdone', translate: 'no' }, '\u2713'));
    if (!p.alive && winOn()) row.append(a.el('span', { class: 'rx', 'aria-hidden': 'true' }));
    box.append(row);
  }
  return box;
}

// a vertical scroll bar of the program's window library: 8 wide, an arrow box at each end, a thumb (the program draws one beside the players and one beside the budget bars)
function vScroll(target, l, t, h, row = 14) { // (row: a line of the list, in the program's pixels)
  const a = window.HOAPI, bar = a.el('div', { class: 'dd-vs', 'aria-hidden': 'true' }), up = a.el('span', { class: 'a u' }), dn = a.el('span', { class: 'a d' }), th = a.el('span', { class: 'th' });
  bar.append(up, th, dn); bar.style.left = du(l); bar.style.top = du(t); bar.style.height = du(h);
  // (the Windows program's: Windows' bar, 17 across, 16-pixel arrows with their black lines and a thumb of a fixed 15 + 1: wBar's, as boxes; js/skins/dos/win31/frame.css)
  const w = winOn(), A = w ? 16 : 14, trk = h - 2 * A, upd = () => { // (DOS: 14-row arrow boxes and a fixed 13-row thumb, v20dos-orig-turn2)
    const tot = target.scrollHeight, vis = target.clientHeight, max = Math.max(0, tot - vis), k = vis ? tot / vis : 1, th0 = w ? 16 : 13;
    th.style.height = du(th0); th.style.top = du(A + (max ? Math.round(target.scrollTop / max * (trk - th0)) : 0));
  };
  const step = (d) => { target.scrollTop += d; upd(); }, line = () => row * (bar.getBoundingClientRect().height / h || 1); // (a row at the screen's scale: until 2 Jan 2027 14 of the page's own pixels, half a row at twice the size)
  up.addEventListener('pointerdown', (e) => { e.preventDefault(); step(-line()); }); dn.addEventListener('pointerdown', (e) => { e.preventDefault(); step(line()); });
  bar.addEventListener('pointerdown', (e) => { if (e.target !== bar) return; const r = bar.getBoundingClientRect(); step((e.clientY - r.top) / r.height * h < th.offsetTop / (r.height / h) ? -target.clientHeight : target.clientHeight); });
  th.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const y0 = e.clientY, s0 = target.scrollTop, r = bar.getBoundingClientRect(), k = r.height / h;
    const mv = (ev) => { const max = Math.max(1, target.scrollHeight - target.clientHeight), span = Math.max(1, trk - th.offsetHeight / k); target.scrollTop = s0 + (ev.clientY - y0) / k / span * max; upd(); };
    const upf = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upf); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', upf);
  });
  target.addEventListener('scroll', upd); if (window.HOAPI && HOAPI.wheelList) HOAPI.wheelList(target, (n) => step(line() * n), () => target.scrollHeight > target.clientHeight); // (the wheel: a modern convenience, a 14-pixel line a row)
  setTimeout(upd, 0); return bar;
}
// Build Ships and List Ship Types open with their list's bar as the picked control: a black line 2 x 8 in the thumb, gone after the first press (v20dos-orig-build.png and
// -shiptypes.png, build-window-22dec's four captures; no other window's has it)
function pickedBar(dlg, vs) {
  const off = () => vs.classList.remove('picked'); vs.classList.add('picked'); dlg.addEventListener('pointerdown', off, { once: true }); dlg.addEventListener('keydown', off, { once: true });
  if (document.activeElement && dlg.contains(document.activeElement)) document.activeElement.blur(); dlg.tabIndex = -1; dlg.style.outline = 'none'; dlg.focus({ preventScroll: true }); return vs;
}
// (a finger on the budget's first bar, Savings, near its left end while it is empty: the browser's touch targeting gave the press to the scale strip
// above it, a tap target (it flips the bars' scale), so dragging Savings did nothing on a phone and a tap could flip the scale instead; found by
// tools/real-play.js at the phone's landscape size, 29 Nov 2026. The press, and the click after it, go back to the bar under the finger)
{
  const under = (e) => { if (!e.isTrusted || !e.target || !e.target.closest || !e.target.closest('.dosbudget .scaleflip')) return null; const h = document.elementFromPoint(e.clientX, e.clientY), t = h && h.closest && h.closest('.dosbudget .track'); return t || null; };
  let moved = 0;
  document.addEventListener('pointerdown', (e) => {
    const t = under(e); if (!t) return;
    e.stopImmediatePropagation(); e.preventDefault(); moved = Date.now();
    t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: e.button, buttons: e.buttons, width: e.width, height: e.height, pressure: e.pressure }));
  }, true);
  document.addEventListener('click', (e) => { if (moved && Date.now() - moved < 2000 && e.target && e.target.closest && e.target.closest('.dosbudget .scaleflip')) { e.stopImmediatePropagation(); e.preventDefault(); moved = 0; } }, true);
}
// A budget share's bar in pixels, DOS 2.0's (FUN_9000_0cd5, the 77-pixel bar): nothing under 1 per mille; linear, ceil(77v / 1,000);
// on the log scale (the setup's +0x2a) FUN_9000_0cae, the first pixel whose entry passes the share, less one (the entries here are the
// remake's log table, engine BAR_SCALES.log). The ticks over the rule are at the same pixels for 100, 200 ... 1,000 per mille, the
// linear ones at trunc(77k / 10)
function barPx20(v, sc) {
  if (!(v >= 1)) return 0;
  if (sc && sc.id === 'log') { for (let x = 1; x <= 77; x++) if (v < sc.toValue(x / 77)) return x - 1; return 77; }
  return Math.min(77, Math.ceil(Math.round(v * 77) / 1000));
}
let ROSTERTOP = 0; // (how far the players' list is scrolled, kept while the panel is drawn again)
function panelDos(panel, B) {
  if (!frameOn() || !window.HOAPI || !window.HOAPI.G) return;
  const a = window.HOAPI, w = winOn(); loadFonts();
  const roster = rosterDos(), low = a.el('div', { class: 'doslow' }, roster);
  // the players and budget pane: 85 high in the Windows program's window, 169 in DOS; in a taller window it runs to the bottom, its bars and its rule with it (seen in the
  // running Windows 2.0, maximized, 2 Jan 2027; DOS's own screen has one size, so there it is the modern convenience's). Both lists show whole rows only.
  const lowH = (w ? 85 : 169) + (DOSGROW.on ? DOSGROW.h - (w ? 480 : 476) : 0), rem = w ? (lowH - 18) % 14 : (lowH - 169 + 2) % 14;
  low.style.height = du(lowH); low.style.setProperty('--rem', rem);
  roster.style.height = du(18 * Math.floor((lowH - 2) / 18)); roster.style.overflow = 'hidden';
  setTimeout(() => { roster.scrollTop = ROSTERTOP; roster.addEventListener('scroll', () => { ROSTERTOP = roster.scrollTop; }); }, 0);
  if (B.budget) {
    const bx = B.budget, h = bx.querySelector('h3'), sc = a.budgetScale();
    if (h) {
      if (w) { // (Windows: the Small Fonts words, a rule with ticks above it: win20-orig-vga16-main.png and the running program in 256 colours)
        h.textContent = ''; h.classList.add('dosstrip'); const q = dq(132, 18, '0% ' + (sc.id === 'log' ? WD().log : WD().lin) + ' 100%');
        q.small('0%', 54, 11); q.small(sc.id === 'log' ? WD().log : WD().lin, 78, 11); q.small('100%', 113, 11); q.hline(53, 132, 15); q.vline(53, 16, 18);
        for (let k = 1; k <= 10; k++) q.vline(54 + (sc.id === 'log' ? barPx20(k * 100, sc) : Math.trunc(77 * k / 10)), w16() ? 14 : 13, 15);
        h.append(q.c);
      } else {
      h.textContent = ''; h.classList.add('dosstrip'); ['0%', sc.id === 'log' ? WD().log : WD().lin, '100%'].forEach(t => h.append(a.el('span', { translate: 'no' }, t)));
      // the ten ticks over the rule, at x0 + 77k / 10 (linear) or at the log table's pixel for 100k per mille (FUN_9000_0cd5)
      // (the middle word centred between the other two, on a whole pixel: the program's text is at whole pixels)
      requestAnimationFrame(() => { const m = h.children[1]; if (!m || !m.isConnected) return; m.style.transform = ''; const x = m.getBoundingClientRect().left; if (!winOn()) { const l = h.getBoundingClientRect(), k = l.width / 77, o = (x - l.left) / k; m.style.transform = `translateX(${(Math.floor(o + 0.01) - o) * k}px)`; } else if (x !== Math.floor(x)) m.style.transform = `translateX(${Math.floor(x) - x}px)`; });
      h.style.setProperty('--ticks', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `linear-gradient(#000, #000) calc(${sc.id === 'log' ? barPx20(k * 100, sc) : Math.trunc(77 * k / 10)} * var(--du)) 0 / calc(1 * var(--du)) 100% no-repeat`).join(', '));
      }
    }
    const rows = bx.querySelectorAll('.barrow');
    (B.ents || []).forEach((e, i) => {
      const r = rows[i], lab = r && r.querySelector('.blabel'), fill = r && r.querySelector('.fill');
      // (a bar's length in whole pixels, as both programs draw it, FUN_9000_0cd5, FUN_1010_0a5b; four shares measured in Windows, 23 Dec 2026)
      if (fill) { fill._px = (f, s) => `calc(${barPx20(f * 1000, s)} * var(--du))`; if (e.get) fill.style.width = fill._px(e.get(), sc); }
      if (!lab) return;
      if (e.key === 'tech') { lab.textContent = WD().techBar; lab.setAttribute('translate', 'no'); } else if (e.key === 'savings') { lab.textContent = WD().sav; lab.setAttribute('translate', 'no'); }
      // (a name or word wider than its place, another version's or language's: narrowed, its end at the bars. 1 Jan 2027)
      requestAnimationFrame(() => { const W0 = lab.clientWidth, W1 = lab.scrollWidth; if (!lab.isConnected || W1 <= W0 + 1) { const R0 = document.createRange(); R0.selectNodeContents(lab); const k = lab.getBoundingClientRect().width / (lab.offsetWidth || 1) || 1, w = R0.getBoundingClientRect().width / k; if (!lab.isConnected || w <= W0 + .5) return; fitLab(lab, W0, w); } else fitLab(lab, W0, W1); });
      if (e.star != null) { lab.style.textDecoration = a.UI.sel === e.star ? 'underline' : ''; lab.style.cursor = 'pointer'; lab.onclick = (ev) => { ev.stopPropagation(); a.UI.sel = e.star; a.centerOn(e.star); a.renderPanel(); a.draw(); }; }
    });
    // (the rows in the slots' order, player +0xec0: a new colony's in front of Savings, Tech and the home star; each bar, and in Windows its name, in its class's
    // colour; a losing colony's least share is an upright line, 2 above its bar to 2 below: FUN_1010_0a7a, seen in both programs on 22 Dec 2026)
    const p = a.me(), H = window.HO, rs = H.rules(a.G), slots = p.slots20 || p.slots301 || null;
    (B.ents || []).forEach((e, i) => {
      if (rows[i] && e.star == null) { const f = rows[i].querySelector('.fill'); if (f) f.style.background = '#000'; }
      const r = rows[i], s = e.star != null ? a.G.stars[e.star] : null; if (!r || !s) return;
      const inc = s.oInc != null ? s.oInc : H.planetIncome(a.G, p, s), cl = inc >= 0 ? 0 : s.cls20 === 2 ? 2 : 1, col = palNear(SLOTRGB[cl]), fill = r.querySelector('.fill'), lab = r.querySelector('.blabel'), tr = r.querySelector('.track');
      if (fill) fill.style.background = col; if (lab && w) lab.style.color = w16() && cl === 1 ? 'rgb(255,0,0)' : col; // (a colony never to pay keeps its dark one: win20-orig-vga16-italic-names.png; in 16 colours a losing colony's name is the bright red, its bar the dark: 32 rows of Jake's captures)
      // (under its least share a colony's name is in italics: FUN_1010_0a7a's CREATEFONT with italic set; DOS's fonts 3 and 5 at 9000:138a. Both seen running, 23 Dec 2026)
      if (lab && inc < 0 && rs.minShare && e.get && Math.round(e.get() * 1000) < rs.minShare(a.G, p, s.id)) { if (w) lab.style.fontStyle = 'italic'; else italicDos(lab, a.UI.sel === e.star); }
      if (tr && inc < 0 && rs.minShare) { const mn = rs.minShare(a.G, p, s.id), x = p.savings > 0 && -inc < p.savings ? Math.min(78, barPx20(mn, sc)) : 78; tr.append(a.el('i', { class: 'dosmin', 'aria-hidden': 'true', style: `left: calc(${x} * var(--du))` })); }
    });
    // (by the rows' display order: moving the row itself put it out of step with the classic page's redraw while
    // dragging, which writes the values back by the rows' places, so dragging Savings drew Tech until let go: Jake, 28 Nov)
    { const rr = Array.from(bx.querySelectorAll('.barrow')), ti = (B.ents || []).findIndex(e => e.key === 'tech'), si = (B.ents || []).findIndex(e => e.key === 'savings');
      rr.forEach((r, k) => { r.style.order = String(2 * k + 2); });
      if (slots) (B.ents || []).forEach((e, k) => { const at = slots.indexOf(e.key === 'savings' ? 'sav' : e.key === 'tech' ? 'tech' : e.star); if (rr[k]) rr[k].style.order = String(at < 0 ? -1 : at); });
      else if (ti >= 0 && si >= 0 && rr[ti] && rr[si] && ti < si) rr[si].style.order = String(2 * ti + 1); }
    bx.classList.add('dosbudget'); bx.style.setProperty('--rem', rem); low.append(bx); setTimeout(() => { const r = bx.querySelector('.barrow:has(.blabel[style*=underline])'); if (r && r.offsetTop + r.offsetHeight > bx.clientHeight) bx.scrollTop = Math.floor((r.offsetTop - bx.querySelector('h3').offsetHeight) / r.offsetHeight - 2) * r.offsetHeight; }, 0);
  }
  // (the Windows program's players and budget pane, 240 x 85: the roster 75 wide, its bar at 75, the budget's at 223: measured)
  low.append(vScroll(roster, w ? 75 : 80, 0, lowH, 18));
  if (B.budget) low.append(vScroll(B.budget, w ? 223 : 232, w ? 18 : 14, lowH - (w ? 18 : 14)));
  panel.innerHTML = '';
  panel.append(planetBoxDos(B.planet), fleetBoxDos(), totalsBoxDos(B.info), low);
  if (w && window.HOWIN31 && window.HOWIN31.frame) window.HOWIN31.frame.panes(techBoxDos(), reportRows()); else panel.append(techBoxDos());
}
// the rows of the Windows program's Reports window (its picture, 32 x 32, and the words), the remake's reports of the turn as the DOS Reports window lists them
function reportRows() {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), rs = H.rules(g);
  const old = rs.reportHistory ? (p.reportLog || []) : [], ms = old.concat(p.inbox || []);
  return ms.map((m, i) => { const t = a.el('span', { class: 'cap', translate: 'no' }); t.append(a.degText(H.say(g, m.text))); const row = a.el('div', { class: 'w31rep', 'data-now': i === old.length ? '1' : null, tabindex: 0, role: 'option' }, a.msgIconEl(m), t); return { el: row, go: () => repClickDos(row, m) }; }); // (a click: REPORTWNDDLGPROC's, the same as DOS's, below)
}

// A finger on one of your fleets drags it, as a mouse does (the program has no other way to send a fleet; the classic skin's touch gestures only pan, and the
// iOS ones send a fleet from a Move button). Everything else a finger does stays the classic gestures (pan, pinch, taps). The finger's events are handed to the
// map as a mouse's, with the same pointer id.
// the Mac skins (this file's, on the classic page): their programs send a fleet by dragging it, a finger as well
const macLook = () => !!(window.HOSKINS && /^mac\d/.test(HOSKINS.current || ''));
function touchFleets() {
  if (window._dosTouch) return; window._dosTouch = true; // (on the document, so it does not matter when the map is made)
  const cv = document, isMap = (e) => e.target && e.target.id === 'map';
  let id = null;
  const mouse = (type, e) => new PointerEvent(type, { pointerId: e.pointerId, pointerType: 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true });
  cv.addEventListener('pointerdown', (e) => {
    const a = window.HOAPI; if (!isMap(e) || !(frameOn() || macLook()) || e.pointerType !== 'touch' || !e.isTrusted || !a || !a.G || a.G.over) return;
    const mp = !frameOn() && window.HOTHEME && HOTHEME.mapPixel && HOTHEME.mapPixel(), k = frameOn() ? U : mp ? mp[0] : 1, px = e.offsetX / k, py = e.offsetY / k, // (the map's pixel in CSS pixels: the frame's unit, the Mac skins' scale (T.mapPixel), else 1)
    d = (a.UI.dots || []).slice().reverse().find(k => k.mine && !k.sat && !k.transit && px >= k.x - 6 && px <= k.x + k.w + 6 && py >= k.y - 6 && py <= k.y + k.h + 6);
    if (!d) return;
    id = e.pointerId; e.stopImmediatePropagation(); e.preventDefault(); e.target.dispatchEvent(mouse('pointerdown', e));
  }, true);
  for (const t of ['pointermove', 'pointerup', 'pointercancel']) cv.addEventListener(t, (e) => {
    if (id == null || e.pointerId !== id || e.pointerType !== 'touch' || !e.isTrusted || !isMap(e)) return;
    e.stopImmediatePropagation(); e.preventDefault(); e.target.dispatchEvent(mouse(t === 'pointercancel' ? 'pointerup' : t, e));
    if (t !== 'pointermove') id = null;
  }, true);
}
touchFleets(); // (at once: the Mac skins, which do not call frameSetup, need it too; the handler asks which look is on)
function frameSetup(de) {
  const sync = () => {
    const was = de.classList.contains('dosframe'); de.classList.toggle('dosframe', frameOn()); setUnit();
    const ts = document.getElementById('titlescreen'); if (was !== frameOn() && ts && !ts.hidden && window.HOAPI && window.HOAPI.IMG) startupDos(); // (the look changed on the title page: the Startup window comes or goes)
  };
  sync(); window.addEventListener('load', touchFleets); touchFleets(); window.addEventListener('resize', () => { const at = () => [U, DOSGROW.on, DOSGROW.w, DOSGROW.h].join(), u0 = at(); setUnit(); if (u0 !== at() && window.HOAPI && window.HOAPI.G && frameOn()) { window.HOAPI.renderPanel(); window.dispatchEvent(new Event('hoframe')); } });
  new MutationObserver(sync).observe(de, { attributes: true, attributeFilter: ['class'] });
  loadFonts(); hotMenus(); dosKeys(); bossKey(); condenseCaps();
}

// ======== Fix Spending in the report bubble (WINHO.EXE: the main window's WM_CHAR Enter (10e0:0467) steps the reports (10c0:116b), then, while the step's
// colony index 0x208e is in range, FUN_1010_1ce7: the next colony's bars put right and its line; the bubble (10c0:0eca) shows that line, "--more--" while
// colonies are left; a click on the bubble does the same (1080:0000)). The DOS program is the same code. One step at a time, as the Mac 1.2 skin's fixStep
// (js/skins/mac12/ui.js); the picture is the report picture 3110, as Mac 2.0.1's FixNextSpendingBar draws (the Windows program's id was not read). ========
const FIXD = { cur: null };
function fixStepDos() {
  const a = window.HOAPI, g = a.G, H = window.HO, FS = H.rules(g).fixSpending; if (!FS) return;
  const r = FS.next(g, a.me(), FIXD.cur == null ? -1 : FIXD.cur);
  FIXD.cur = r.cur; a.renderPanel(); a.save();
  const box = document.querySelector('#msg');
  if (r.text == null || !box) { FIXD.cur = null; a.renderMsg(); return; }
  const im = a.IMG['dos:i3110'], slots = 2 + H.colonies(g, a.ME).length, more = FIXD.cur < slots - 1, el = a.el;
  const L = (g.opts && g.opts.lang) || 'en', word = (H.rules(g).bubbleMore || {})[L] || tx((H.rules(g).bubbleMore || {}).en || '');
  box.innerHTML = '';
  const card = el('div', { class: 'card', tabindex: 0, role: 'button', onclick: fixStepDos, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fixStepDos(); } } },
    im ? el('img', { src: im.src, alt: '', class: 'micon' }) : el('span'),
    el('div', { class: 'mtext' }, el('p', null, r.text.indexOf('{') >= 0 ? H.trSuffixes(r.text) : r.text), more ? el('div', { class: 'count' }, word) : null));
  box.append(card); card.focus({ preventScroll: true });
}
// ======== The original's own windows (docs/dos20-findings.md; geometry measured on the running program, v20dos-orig-*.png) ========
// A dialog is a box with a five-pixel frame (black, light grey, dark grey twice, black), white inside, its text in the screen font (the VGA 8x14), the hot
// letter of a control red, a button grey with a black edge. Every rectangle below is in the program's pixels from the dialog's outer corner, in the unit --u.
const du = (n) => `calc(${n} * var(--du))`;
function dAt(e, l, t, w, h) { e.style.position = 'absolute'; e.style.left = du(l); e.style.top = du(t); if (w != null) e.style.width = du(w); if (h != null) e.style.height = du(h); return e; }
function dText(txt, l, t, o) {
  const a = window.HOAPI, e = a.el('span', { class: 'dd-t' + (o && o.cls ? ' ' + o.cls : ''), translate: 'no' });
  const w = String(txt), hot = o && o.hot != null ? o.hot : -1;
  if (hot >= 0) { e.append(w.slice(0, hot)); const h = a.el('span', { class: 'hot' }, w[hot]); e.append(h, w.slice(hot + 1)); } else e.textContent = w;
  dAt(e, l, t, o && o.w, 14); if (o && o.w) e.style.overflow = 'hidden'; if (o && o.color) e.style.color = o.color; return e;
}
// (the buttons' words in the page's language, the hot letter its first; the two spaces round some words are the templates'. They were English in every language until 26 Dec 2026)
// (a group's title on its frame's top line; another language's, wider than the frame: narrowed to it. 30 Dec 2026)
function gTitle(en, l, t, w) {
  const txt = tx(en), e = window.HOAPI.el('span', { class: 'dd-gtitle', translate: 'no' }, txt), k = 8 * txt.length; // (the DOS font: 8 a letter)
  if (txt !== en && k > w) { e.style.transformOrigin = 'left'; e.style.transform = `scaleX(${(w / k).toFixed(3)})`; }
  return dAt(e, l, t, null, 14);
}
function fitLab(lab, room, w) { lab.style.width = 'max-content'; lab.style.justifySelf = 'end'; lab.style.overflow = 'visible'; lab.style.transformOrigin = 'right'; lab.style.transform = `scaleX(${Math.min(1, (room - 1) / w).toFixed(3)})`; }
function dButton(en, l, t, w, h, fn, o) {
  const txt = tx(en); if (txt !== en && o && o.hot > 0) o = Object.assign({}, o, { hot: 0 });
  const a = window.HOAPI, b = a.el('button', { type: 'button', class: 'dd-btn' + (o && o.def ? ' def' : ''), onclick: fn });
  const hot = o && o.hot != null ? o.hot : -1, sp = a.el('span', { translate: 'no' });
  if (hot >= 0) { sp.append(txt.slice(0, hot), a.el('span', { class: 'hotu' }, txt[hot]), txt.slice(hot + 1)); } else sp.textContent = txt;
  b.append(sp);
  // (the program puts the label floor((button - label) / 2) + 1 in from the button's edge, on a whole pixel: "Go To Star" 20 in from 104 (65 wide), "Show Skills" 20 in
  // from 112 (74), "Go To Fleet" and every "OK" 29 in from 72 (16): v20dos-orig-compare.png, -stars, -fleets, -about, -autoplay, -battlespeed, -shiptypes, measured
  // 15 Dec 2026; until then the half was rounded up, a pixel left of the program's wherever the two widths' difference is even. The Startup window's three are a pixel
  // further left, floor((button - label) / 2) (o.lead 0: "Open Game" 15 in from 96 (66), "New Game" 12 from 88 (63), v20dos-orig-startup.png); why they differ
  // the captures don't say, and the code that draws them has not been read)
  const place = () => { if (!b.isConnected) return; sp.style.display = ''; sp.style.transform = ''; const r = b.getBoundingClientRect(), s = sp.getBoundingClientRect(), u = r.width / w; if (!(u > 0)) return; // (measured without the last narrowing: a second go took it for a fit, 30 Dec 2026)
    if (txt !== en && s.width > r.width - 10 * u) { sp.style.display = 'inline-block'; sp.style.whiteSpace = 'nowrap'; sp.style.margin = '0'; const w0 = sp.getBoundingClientRect().width, k = Math.min(1, (r.width - 10 * u) / w0); sp.style.position = 'relative'; sp.style.left = '0'; sp.style.transformOrigin = 'left'; sp.style.left = (r.left + 5 * u - sp.getBoundingClientRect().left) + 'px'; sp.style.transform = `scaleX(${k})`; return; } // (a longer word of another language: narrowed to its button)
    const n = Math.round((r.width - s.width) / u), x = Math.round(r.left + (Math.floor(n / 2) + (o && o.lead != null ? o.lead : 1)) * u), d = x - (s.left - (parseFloat(sp.style.left) || 0));
    sp.style.position = 'relative'; sp.style.left = d + 'px'; };
  b.dataset.en = en; b.relabel = (t) => { sp.textContent = tx(t); b.dataset.en = t; place(); }; // (a label that changes, the battle's Skip to OK, is put in again by the same rule)
  requestAnimationFrame(place); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(place));
  return dAt(b, l, t, w, h);
}
// a scroll-bar slider (the control the program calls a scroll bar: an arrow at each end, a small thumb): min..max, value; the arrows step by one, a click on the track by a tenth
function dSlider(l, t, w, h, min, max, val, onChange, label) {
  const a = window.HOAPI, box = a.el('div', { class: 'dd-slider', role: 'slider', tabindex: 0, 'aria-label': label || '', 'aria-valuemin': min, 'aria-valuemax': max });
  const lb = a.el('span', { class: 'arr l' }), rb = a.el('span', { class: 'arr r' }), th = a.el('span', { class: 'thumb' });
  box.append(lb, th, rb); dAt(box, l, t, w, h);
  let v = val;
  const run = w - 1 - 2 * 8 - 7; // (the thumb's travel: inside the black at the left, between the two 8-wide arrow boxes, less its own 7: v20dos-orig-autoplay.png)
  const place = () => { box.setAttribute('aria-valuenow', v); th.style.left = du(8 + (max > min ? Math.round((v - min) / (max - min) * run) : 0)); }; // (a slider whose least and most are one shows its thumb at the left: v20dos-orig-newtype.png's Weapons, Shields and Mini)
  const set = (nv) => { v = Math.max(min, Math.min(max, Math.round(nv))); place(); onChange(v); };
  const frac = (ev) => { const r = box.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * w; return (x - 1 - 8 - 3) / run; };
  box.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); const x = (ev.clientX - box.getBoundingClientRect().left) / box.getBoundingClientRect().width * w;
    if (x < 9) { set(v - 1); return; } if (x >= w - 8) { set(v + 1); return; }
    box.setPointerCapture(ev.pointerId); const mv = (e) => set(min + Math.max(0, Math.min(1, frac(e))) * (max - min)); mv(ev);
    const up = () => { box.removeEventListener('pointermove', mv); box.removeEventListener('pointerup', up); }; box.addEventListener('pointermove', mv); box.addEventListener('pointerup', up);
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(v - 1); } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(v + 1); } });
  place(); return box;
}
function dDialog(w, h, title, kids, label) {
  const a = window.HOAPI, d = a.el('div', { class: 'dd', role: 'dialog', 'aria-label': label || title || '' });
  d.style.width = du(w); d.style.height = du(h);
  if (title) d.append(dAt(a.el('div', { class: 'dd-title', translate: 'no' }, title), 5, 5, w - 10, 20)); // (19 grey rows and a black line under them: v20dos-orig-about.png; the teal Reports bar sets its own)
  kids.forEach(k => k && d.append(k));
  // (another language's words, too long for their place before the next thing in their row or the window's edge: narrowed to it; again when a pane is drawn anew)
  if (window.HOUI && window.HOUI.lang && window.HOUI.lang !== 'en') {
    let on = false; const fit = () => { on = false; if (!d.isConnected) return; const D = d.getBoundingClientRect(), k = D.width / w, ch = [...d.children].filter(e => e.offsetWidth && !e.classList.contains('dd-title')), box = ch.map(e => e.getBoundingClientRect());
      ch.forEach((e, i) => { if (!e.classList.contains('dd-t') || e.dataset.fit === e.textContent || e.style.whiteSpace === 'normal') return; e.dataset.fit = e.textContent; e.style.transform = ''; const q = e.getBoundingClientRect(), W = Math.max(q.width, e.scrollWidth * (q.width / (e.offsetWidth || 1)));
        let R = D.right - 6 * k; box.forEach((o, j) => { if (j !== i && (ch[j].textContent !== '' || !ch[j].classList.contains('dd-t')) && o.left > q.left + 4 * k && o.top < q.bottom - 2 * k && o.bottom > q.top + 2 * k) R = Math.min(R, o.left - 4 * k); });
        if (W > R - q.left) { e.style.whiteSpace = 'pre'; e.style.overflow = 'visible'; e.style.transformOrigin = 'left'; e.style.transform = `scaleX(${((R - q.left) / W).toFixed(3)})`; } }); };
    const ask = () => { if (!on) { on = true; requestAnimationFrame(fit); } }; new MutationObserver(ask).observe(d, { childList: true, subtree: true, characterData: true }); ask();
  }
  const bs = [...d.querySelectorAll('.dd-btn')], cb = bs.find(b => /^cancel$/i.test((b.dataset.en || b.textContent).trim())); if (cb && !d.querySelector('[data-esc-close]')) cb.setAttribute('data-esc-close', '1'); // (a window of the program closes by its Cancel)
  const win = a.modal('', d, { cls: 'dosw', label: label || title || 'Spaceward Ho!' });
  // --du is the DOS frame's scale (html.dosframe, js/skins/dos/style.css). Outside that frame (the Mac 3.0.1 skins use this window from their Ships menu)
  // nothing defines it, every size computed to 0 and the window was an invisible 0 x 0 box under a scrim that nothing could close: the window's own scale,
  // in the frame's steps, as large as the screen lets it be
  if (win && !document.documentElement.classList.contains('dosframe')) {
    const k = Math.max(0.5, Math.min(2, (window.innerWidth - 16) / w, (window.innerHeight - 16) / h)); win.style.setProperty('--du', duStep(k) + 'px'); // (the frame's own steps, setUnit: the bitmap faces stay sharp)
  }
  placeDos(win, w, h);
  if (title) centreTitle(d.querySelector('.dd-title:not(.teal)'), w);
  return d;
}
// The title's words on whole pixels, where the program puts them (a page's centring put "About Spaceward Ho!" half a pixel off and smeared the bitmap face):
// measured on both captured title bars, the ink's left edge is floor((w - 10 - ink) / 2) + 1 from the bar's (About: 128 of 382, ink 128 wide; Startup:
// 86 of 310, ink 139); the face's advance runs one pixel past the last letter's ink
function centreTitle(tt, w) {
  if (!tt || !tt.isConnected) return;
  const sp = window.HOAPI.el('span', {}, tt.textContent); tt.textContent = ''; tt.append(sp);
  const k = tt.getBoundingClientRect().width / (w - 10), tw = k > 0 ? Math.round(sp.getBoundingClientRect().width / k) : 0;
  if (tw > 0) { tt.style.textAlign = 'left'; tt.style.paddingLeft = du(Math.floor((w - 10 - (tw - 1)) / 2) + 1); }
}
// Where the program puts a window (its templates say x, y = -1: centred): on its 80 x 34-cell screen in whole cells, 8 * floor((80 - columns) / 2) from the left and
// 14 * floor((34 - rows) / 2) from the top (measured on every captured window: Ship Types, 62 x 25 cells, at 72, 56; Battle Speed, 35 x 13, at 176, 140; Auto Play,
// 47 x 19, at 128, 98; List of All Fleets, 68 x 23, at 48, 70; the fuel alert, 44 x 15, at 144, 126 ...). The page centres a window on the 640 x 476 frame; this moves
// it by the difference (Ship Types 7 pixels up).
function placeDos(win, w, h) {
  if (!win) return;
  const cols = Math.round(w / 8), rows = Math.round(h / 14), dx = 8 * Math.floor((80 - cols) / 2) - (640 - w) / 2, dy = 14 * Math.floor((34 - rows) / 2) - (476 - h) / 2;
  win.style.transform = `translate(${du(dx)}, ${du(dy)})`;
}
const tx = (t) => (window.HOAPI && window.HOAPI.tl ? window.HOAPI.tl(t) : t);
// Options, Set Battle Speed: 280 x 182 (DITL of Windows template 8; "Fully Animated Battles" is the DOS program's own check box)
function battleSpeedDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, P = a.Prefs, O = (g && H.rules(g).options || {}).battleSpeed || { min: 4, max: 60, def: 16 };
  let v = P.battleSpeed != null && P.battleSpeed >= O.min && P.battleSpeed <= O.max ? P.battleSpeed : O.def, full = P.fullAnim !== false;
  const cb = dText((full ? '[x] ' : '[ ] ') + tx('Fully Animated Battles'), 16, 98, { hot: 4 }); cb.style.cursor = 'pointer'; cb.setAttribute('role', 'checkbox'); cb.tabIndex = 0;
  const flip = () => { full = !full; cb.textContent = ''; const t = (full ? '[x] ' : '[ ] ') + 'Fully Animated Battles'; cb.append(t.slice(0, 4), a.el('span', { class: 'hot' }, 'F'), t.slice(5)); cb.setAttribute('aria-checked', String(full)); };
  cb.setAttribute('aria-checked', String(full)); cb.addEventListener('click', flip); cb.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
  flip(); flip();
  dDialog(280, 182, null, [dText(tx('Battle Speed:'), 16, 42), dText(tx('Fast'), 16, 70), dSlider(64, 70, 144, 14, O.min, O.max, v, (n) => { v = n; }, 'Battle Speed'), dText(tx('Slow'), 208, 70), cb,
    dButton('OK', 176, 126, 72, 28, () => { P.battleSpeed = v; P.fullAnim = full; a.savePrefs(); a.closeModal(); }, { hot: 0, def: true })], 'Battle Speed');
  return true;
}
// Options, Set Polling Time: 288 x 224 (PollSpeedDlgBox, 36 x 16 cells): "Polling Time:", Fast, the slider (1 to 30 seconds, the preference / 60: the dialog's
// procedure, message 5), Slow, the seconds and "Seconds", the sentence in the template's four lines, OK. OK keeps the time (Prefs.poll, as the Windows look's):
// nothing in the remake polls
function pollSpeedDos() {
  const a = window.HOAPI, P = a.Prefs; let v = P.poll != null ? Math.max(1, Math.min(30, P.poll)) : 8;
  const num = dText(String(v), 96, 84);
  const EN = 'A fast polling time will let you know about turn updates more quickly but may slow down the computer.', t = tx(EN); // (the template's own four lines in English; another language's words wrapped in its 28 cells)
  const wrap = t === EN ? ['A fast polling time will', 'let you know about turn', 'updates more quickly but', 'may slow down the computer.'] : t.split(' ').reduce((L, w) => { const l = L[L.length - 1]; if (l && (l + ' ' + w).length <= 28) L[L.length - 1] = l + ' ' + w; else L.push(w); return L; }, []);
  const lines = wrap.map((l, i) => dText(l, 32, 112 + 14 * i));
  dDialog(288, 224, null, [dText(tx('Polling Time:'), 32, 42), dText(tx('Fast'), 24, 70), dSlider(64, 70, 144, 14, 1, 30, v, (n) => { v = n; num.textContent = String(n); }, 'Polling Time'), dText(tx('Slow'), 224, 70),
    num, dText(tx('Seconds'), 120, 84), ...lines,
    dButton('OK', 192, 182, 72, 28, () => { P.poll = v; a.savePrefs(); a.closeModal(); }, { hot: 0, def: true })], 'Polling Time');
  return true;
}
// Options, Auto Play: 376 x 266
function autoPlayDos() {
  const a = window.HOAPI, P = a.Prefs; let secs = P.autoSecs != null ? P.autoSecs : 2, mode = 3 - a.autoState(); /* (kept in the game: js/skins/classic/ui.js setAutoState) */
  const words = ['Have computer play for me.', 'Just mark me done every turn.', 'I’ll play my own turns, thank you.'], hots = [0, 0, 0], tops = [71, 85, 99], rows = []; // (every line a pixel below its cell, as the templates' words: v20dos-orig-autoplay.png)
  // (the program's ASCII apostrophe in "I'll": the DOS face has no ’, and a stand-in glyph's width put the rest of the line off the pixel grid)
  const draw = () => rows.forEach((r, i) => { r.textContent = ''; const t = (mode === i ? '(•) ' : '( ) ') + tx(words[i]).replace(/’/g, "'"); r.append(t.slice(0, 4), a.el('span', { class: 'hot' }, t[4]), t.slice(5)); r.setAttribute('aria-checked', String(mode === i)); });
  words.forEach((w, i) => { const r = dText('', 32, tops[i], i === 0 ? { color: '#6565ff' } : null); r.setAttribute('role', 'radio'); r.tabIndex = 0; r.style.cursor = 'pointer'; r.addEventListener('click', () => { mode = i; draw(); }); r.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); mode = i; draw(); } }); rows.push(r); });
  draw();
  const num = dText(String(secs), 32, 169);
  dDialog(376, 266, null, [dText(tx('Auto Play:'), 24, 43), ...rows, dText(tx('Under auto play, event messages'), 32, 127), dText(tx('should disappear after:'), 32, 141), num, dText(tx('Seconds'), 64, 169),
    dSlider(128, 168, 144, 14, 0, 15, secs, (n) => { secs = n; num.textContent = String(n); }, 'Seconds'),
    dButton('OK', 248, 210, 72, 28, () => { P.autoSecs = secs; a.savePrefs(); a.closeModal(); if (mode === 2) a.setAutoState(1); else a.runAutoPlay({ turns: Infinity, computer: mode === 0, won: false, lost: false, news: false, every: secs }); }, { hot: 0 })], 'Auto Play'); // (OK drawn with the plain one-pixel edge, not the default's two: v20dos-orig-autoplay.png)
  return true;
}
// File, About Ho!: 392 x 364: a title bar, the credits picture, the licence lines, OK
function aboutDos() {
  const a = window.HOAPI, IMG = a.IMG, top = IMG['dos:d998'], bot = IMG['dos:d999'];
  // (as captured, v20dos-orig-about.png: the pictures from 8, 28 and 8, 139 in the window, clipped to its white inside, 376 x 235 from 8, 29: their first row and the
  // last columns hidden, 3 white pixels between them and the frame on each side)
  const c = a.el('canvas', { class: 'dd-pic', width: 376, height: 235, role: 'img', 'aria-label': 'Spaceward Ho! 2.0: credits' });
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 376, 111); x.fillStyle = '#fff'; x.fillRect(0, 111, 376, 124); if (top) x.drawImage(top, 0, -1); if (bot) x.drawImage(bot, 0, 111);
  dAt(c, 8, 29, 376, 235);
  const L = licensee();
  dDialog(392, 364, 'About Spaceward Ho!', [c, dText(tx('Licensed to:'), 8, 267), dText(L.name, 112, 267), dText(L.org, 112, 281), dText(tx('Spaceward Ho! Version 2.0'), 112, 295), dButton('OK', 152, 322, 72, 28, () => a.closeModal(), { hot: 0, def: true })], 'About Spaceward Ho!');
  return true;
}

// the list windows (List of All Fleets: 544 x 322, List of All Explored Stars: 528 x 322): the title line, a list box (double rule) from (19, 47), rows of 14, the picked row
// black with white text, two buttons at the foot
function dListBox(w, h, x, y) {
  const a = window.HOAPI, box = a.el('div', { class: 'dd-list', role: 'listbox', tabindex: 0 });
  dAt(box, x == null ? 19 : x, y == null ? 47 : y, w, h); return box;
}
// The list box of List of All Fleets and List of All Explored Stars, in the program's text cells (8 x 14): 14 rows of `cols` letters inside the double line. When
// there are more rows than fit, its scroll bar takes the place of the frame's right side, and when a row is longer than the box, a second one takes the bottom's:
// arrows of the program's own font, a checkered track of single pixels and a 5 x 6 black square for the thumb. Measured in DOSBox on 22 Dec 2026 with a saved
// game's fleets edited (the private repo's audit/dos-2.0.1/captures/fleets-long-22dec): with n places to scroll to and a track of m cells, the thumb at place i > 0
// is on cell floor(m (i + 1) / n) - 1 (every place of both bars); an arrow goes one row or letter and leaves the picked row picked; the track goes a boxful; the
// thumb follows the pointer by cells and the list moves when it is let go; Left and Right go a letter, and one past the longest row's end.
// (taken from the map's bars, not measured here: how fast a held arrow repeats)
function dTextList(o) {
  const a = window.HOAPI, box = dAt(a.el('div', { class: 'dd-list dd-tlist', role: 'listbox', tabindex: 0, 'aria-label': o.label }), 18, 47, o.cols * 8 + 13, 213), sc = dAt(a.el('div', { class: 'dd-tsc' }), 4, 8, o.cols * 8, 196);
  const RH = 14, ROWS = 14, items = o.items, longest = items.reduce((n, r) => Math.max(n, o.line(r).length), 0);
  const V = { v: true, m: ROWS - 2, n: items.length - ROWS + 1, last: items.length - ROWS, page: ROWS }, H = { v: false, m: o.cols - 2, n: longest - o.cols + 1, last: longest - o.cols + 1, page: o.cols };
  V.get = () => Math.round(sc.scrollTop / rowPx()); V.set = (k) => { sc.scrollTop = k * rowPx(); }; let off = 0; H.get = () => off; H.set = (k) => { off = k; els.forEach((e, i) => { e.textContent = o.line(items[i]).slice(off); }); };
  const rowPx = () => (els.length ? els[0].offsetHeight : RH);
  let cur = 0;
  const pick = (i, see) => { cur = i; els.forEach((e, k) => { e.classList.toggle('sel', k === i); e.setAttribute('aria-selected', String(k === i)); }); o.pick(items[i]);
    if (see) { const t = V.get(); if (i < t) V.set(i); else if (i >= t + ROWS) V.set(i - ROWS + 1); } };
  const els = items.map((r, i) => a.el('div', { class: 'dd-row', role: 'option', translate: 'no', 'aria-label': o.line(r), onclick: dblc(r, () => pick(i), () => { pick(i); o.go(); }) }, o.line(r)));
  els.forEach(e => sc.append(e)); box.append(sc);
  const bars = [V, H].filter(b => b.n > 1).map(b => {
    const len = b.v ? ROWS * RH : o.cols * 8, u = b.v ? RH : 8, q = b.v ? dq(8, len, '') : dq(len, 14, ''); q.c.removeAttribute('role'); q.c.setAttribute('aria-hidden', 'true'); dAt(q.c, b.v ? o.cols * 8 + 4 : 4, b.v ? 8 : 8 + 196); q.c.classList.add('dd-tbar');
    let drag = null, held = null;
    const cellOf = (i) => (i <= 0 ? 0 : Math.max(0, Math.min(b.m - 1, Math.floor(b.m * (i + 1) / b.n) - 1)));
    const paint = () => {
      const c = drag != null ? drag : cellOf(b.get()); q.rect(0, 0, q.w, q.h, '#fff');
      const G = b.v ? [[2, 3, 4], [3, 2, 5], [4, 1, 6], [5, 3, 4], [6, 3, 4], [7, 3, 4], [8, 3, 4], [9, 3, 4], [10, 3, 4]] : [[4, 2, 3], [5, 1, 2], [6, 0, 6], [7, 1, 2], [8, 2, 3]];
      const G2 = b.v ? [[2, 3, 4], [3, 3, 4], [4, 3, 4], [5, 3, 4], [6, 3, 4], [7, 3, 4], [8, 1, 6], [9, 2, 5], [10, 3, 4]] : [[4, 3, 4], [5, 4, 5], [6, 0, 6], [7, 4, 5], [8, 3, 4]];
      dGlyph(q, 0, 0, G); dGlyph(q, b.v ? 0 : len - 8, b.v ? len - RH : 0, G2);
      for (let k = 0; k < b.m; k++) { const x0 = b.v ? 0 : 8 * (k + 1), y0 = b.v ? RH * (k + 1) : 0; if (k === c) { q.rect(x0 + 1, y0 + 4, x0 + 6, y0 + 10, '#000'); continue; }
        for (let y = 0; y < 14; y++) for (let x = (y + 1) % 2; x < 8; x += 2) q.rect(x0 + x, y0 + y, x0 + x + 1, y0 + y + 1, '#000'); }
    };
    b.paint = paint; const to = (i) => { b.set(Math.max(0, Math.min(b.last, i))); paint(); };
    const cell = (e) => { const r = q.c.getBoundingClientRect(); return Math.floor((b.v ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width) * len / u) - 1; };
    q.c.style.touchAction = 'none';
    q.c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); e.stopPropagation(); try { q.c.setPointerCapture(e.pointerId); } catch (x) {}
      const c = cell(e), t = cellOf(b.get()); if (c === t) { drag = c; paint(); return; }
      const d = c < 0 ? -1 : c >= b.m ? 1 : c < t ? -b.page : b.page; to(b.get() + d);
      if (Math.abs(d) === 1) { let w = 350; const again = () => { held = setTimeout(() => { to(b.get() + d); w = 55; again(); }, w); }; again(); } });
    q.c.addEventListener('pointermove', (e) => { if (drag != null) { drag = Math.max(0, Math.min(b.m - 1, cell(e))); paint(); } });
    const up = (e) => { clearTimeout(held); if (drag != null) { const c = drag; drag = null; if (e.type === 'pointerup' && c !== cellOf(b.get())) to(Math.floor((c + 1) * b.n / b.m)); else paint(); } };
    q.c.addEventListener('pointerup', up); q.c.addEventListener('pointercancel', up);
    b.to = to; box.append(q.c); return b;
  });
  sc.addEventListener('scroll', () => { if (V.paint) V.paint(); });
  if (a.wheelList) a.wheelList(sc, (n) => { if (V.to) V.to(V.get() + n); }, () => V.n > 1); // (the wheel: a modern convenience)
  box.keys = (e) => {
    const n = items.length; if (!n) return; const k = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: n - 1, PageDown: cur + ROWS - 1, PageUp: cur - ROWS + 1 }[e.key];
    if (k != null) { e.preventDefault(); pick(Math.max(0, Math.min(n - 1, k)), true); if (V.paint) V.paint(); }
    else if (H.to && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); H.to(off + (e.key === 'ArrowLeft' ? -1 : 1)); }
  };
  if (items.length) pick(0);
  requestAnimationFrame(() => bars.forEach(b => b.paint())); return box;
}
// the rows of List of All Fleets (DOS and Windows: the program's sentences, the German build's in German), and the hyperspace alert: fleetList().line(f), .stuck(f), .hyper
function fleetList() {
  const a = window.HOAPI, H = window.HO, g = a.G, W = Object.assign({ at: '%s stationed at %s.', leave: '%s leaving %s for %s to arrive in %d.', fly: '%s to arrive at %s in %d.', stuck: '%s marooned at %s.',
    hyper: 'Sorry, but that fleet is currently in hyperspace and can’t be contacted until it arrives at its next location.' }, wl() === 'de' ? { at: '%s stationiert auf %s.', leave: '%s fliegt von %s nach %s. Ankunft: %d.', fly: '%s fliegt nach %s. Ankunft: %d.', stuck: '%s hängt auf %s fest.' } : other() ? Object.fromEntries(Object.entries({ at: '%s stationed at %s.', leave: '%s leaving %s for %s to arrive in %d.', fly: '%s to arrive at %s in %d.', stuck: '%s marooned at %s.', hyper: 'Sorry, but that fleet is currently in hyperspace and can’t be contacted until it arrives at its next location.' }).map(([k, t]) => [k, a.tl(t)])) : {});
  const fill = (t, ...v) => { let i = 0; return t.replace(/%[sd]/g, () => String(v[i++])); };
  const stuck = (f) => f.star != null && g.stars[f.star].owner !== a.ME && !g.stars.some(s => s.id !== f.star && H.starDist(g, f.star, s.id) <= f.fuel + 1e-9);
  const turns = (f) => Math.ceil((f.dist - (f.prog || 0)) / H.fleetSpeed(g, f) - 1e-9);
  const line = (f) => {
    // (a fleet of one type: the program's "one Weasel (1/1) Scout", captured in both programs, v20dos-orig-fleets.png, win20-orig-vga16-fleets.png; the German build's row in German)
    const d = f.ships ? (() => { const ds = H.fleetDesigns(g, f); return ds.length === 1 ? window.HOTHEME.shipWords.ships(ds[0], H.fleetCount ? H.fleetCount(f) : 1) : H.fleetText(g, f); })() : H.fleetText(g, f), st = (i) => g.stars[i].name;
    if (stuck(f)) return fill(W.stuck, d, st(f.star));
    if (f.to != null) return fill(W.fly, d, st(f.to), H.arrivalYear(g, turns(f)));
    if (f.dest != null) return fill(W.leave, d, st(f.star), st(f.dest), H.arrivalYear(g, Math.ceil(H.starDist(g, f.star, f.dest) / H.fleetSpeed(g, f) - 1e-9)));
    return fill(W.at, d, st(f.star));
  };
  return { line, stuck, hyper: W.hyper };
}
function fleetsDos() {
  const a = window.HOAPI, g = a.G, F = fleetList(), W = { hyper: F.hyper }, stuck = F.stuck, line = F.line;
  const fs = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && !f.sat)), order = fs.filter(f => !stuck(f)).concat(fs.filter(stuck));
  let cur = order[0] || null;
  function go() {
    if (!cur) return;
    if (cur.to != null) { a.alertOver([W.hyper], 'en'); return; }
    a.UI.selFleet = cur.id; a.UI.sel = cur.star; a.closeModal(); a.centerOn(cur.star); a.renderPanel(); a.draw();
  }
  const box = dTextList({ label: 'List of All Fleets', cols: 62, items: order, line, pick: (f) => { cur = f; }, go });
  const dlg = dDialog(544, 322, null, [dText(tx('List of All Fleets:'), 16, 26), box, tplButton('Go To Fleet', 13, 19, 13, go, { hot: 0 }), tplButton('OK', 40, 19, 8, () => a.closeModal(), { hot: 0 })], 'List of All Fleets');
  dlg.addEventListener('keydown', box.keys);
  return true;
}
// Galaxy, List All Explored Stars: ListStarsBox (66 x 23 cells, 528 x 322; read in DOSHO.EXE's templates 15 Dec 2026): "~List of All Explored Stars:" at cell 2, 0,
// the list (item 100) at cell 1, 2, 62 x 16 cells, " ~Go To Star " (101) at cell 14, 19 and OK at 41, 19; the rows the ruleset's fixed-pitch lines (exploredText, its DOS
// columns), the first picked on opening (v20dos-orig-stars.png). Until 15 Dec 2026 this was the classic window restyled (another place, another face, no hot letters).
function starsDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, L = H.rules(g).exploredList;
  if (!L || !/^(mac|text)$/.test(L.layout) /* (1.2's and 2.0.1's rules give the same list) */ || !L.cols || !a.exploredText) return false;
  const rows = a.exploredText(L.cols.dos); let cur = rows[0] || null;
  const go = () => { if (!cur) return; a.closeModal(); a.UI.sel = cur.id; a.centerOn(cur.id); a.renderPanel(); a.draw(); };
  const box = dTextList({ label: 'List of All Explored Stars', cols: 60, items: rows, line: (r) => r.line, pick: (r) => { cur = r; }, go });
  const dlg = dDialog(528, 322, null, [dText(tx('List of All Explored Stars:'), 24, 15, { hot: 0 }), box, tplButton(tx('Go To Star'), 14, 19, 12, go, { hot: 0 }), tplButton('OK', 41, 19, 8, () => a.closeModal(), { hot: 0 })], 'List of All Explored Stars');
  dlg.addEventListener('keydown', box.keys);
  return true;
}

// New Game, the program's Create New Galaxy window (536 x 280; the remake's own choices stay in the form behind "More…")
function createGalaxyDos(f) {
  if (!frameOn()) return;
  if (winOn() && window.HOWIN31 && window.HOWIN31.newGame && window.HOWIN31.newGame(f)) return; // (the Windows program's New Game sequence: js/skins/dos/win31/dialogs.js)
  const a = window.HOAPI, el = a.el, win = f.closest('.win'); if (!win) return;
  const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  const LISTS = [
    { sel: 'd_density', box: [19, 35, 122, 71], label: 'Galaxy Density', xs: [24, 80], y: 42, icons: [3050, 3051], names: ['Dense', 'Sparse'] },
    { sel: 'd_shape', box: [227, 35, 290, 71], label: 'Galaxy Style', xs: [232, 288, 344, 400, 456], y: 42, icons: [3020, 3021, 3022, 3023, 3024], names: ['Circle', 'Random', 'Ring', 'Spiral', 'Grid'] },
    { sel: 'd_iq', box: [19, 133, 186, 71], label: 'Computer Intelligence', xs: [24, 80, 144], y: 140, icons: [3030, 3031, 3032], names: ['Dumb', 'Average', 'Smart'] },
    { sel: 'd_size', box: [227, 133, 290, 71], label: 'Galaxy Size', xs: [232, 288, 344, 400, 456], y: 140, icons: [3040, 3041, 3042, 3043, 3044], names: ['Small', 'Medium', 'Large', 'Extra Large', 'Humongous'] }];
  const kids = [], rest = [...f.childNodes];
  LISTS.forEach((L) => {
    const sel = field(L.sel); if (!sel) return;
    const dflt = { d_density: ['dense', 'dense'], d_shape: ['ring', 'random'], d_iq: ['average', 'dumb'], d_size: ['medium', 'small'] }[L.sel]; // (the form's untouched choice becomes the program's own: Dense, Random, Dumb, Small)
    if (dflt && sel.value === dflt[0] && [...sel.options].some(o => o.value === dflt[1])) sel.value = dflt[1];
    const vals = [...sel.options].map(o => o.value), frame = dAt(el('div', { class: 'dd-gbox' }), L.box[0], L.box[1], L.box[2], L.box[3]);
    kids.push(frame, gTitle(L.label, L.box[0] + 5, L.box[1] - 6, L.box[2] - 8));
    const cells = L.icons.map((n, i) => {
      const im = a.IMG['dos:i' + n], c = dAt(el('div', { class: 'dd-cell', role: 'option', tabindex: 0 }), L.xs[i], L.y, 56, 56);
      if (im) c.append(dAt(el('img', { src: im.src, alt: '', style: 'image-rendering:pixelated' }), 12, 7, 32, 32));
      c.append(dAt(el('span', { class: 'dd-cn', translate: 'no' }, tx(L.names[i])), 0, 43, 56, 14));
      const pick = () => { sel.value = vals[i]; fire(sel); paint(); };
      c.addEventListener('click', pick); c.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(); } });
      kids.push(c); return c;
    });
    const paint = () => cells.forEach((c, i) => { c.classList.toggle('sel', sel.value === vals[i]); c.setAttribute('aria-selected', String(sel.value === vals[i])); });
    paint(); sel.addEventListener('change', paint);
  });
  const sk = field('d_skill'); if (sk && sk.value === 'normal') sk.value = 'novice'; // (the program's New Player Registration opens on Novice)
  const gal = field('galaxy'); if (gal && gal.value === 'Milky Way') gal.value = 'MilkyWay'; // (the program's default galaxy file is MilkyWay.Ho!, its window title "<player> in MilkyWay in 2000")
  const comp = field('computers');
  if (comp && comp.value === '4') comp.value = '1'; // (the program opens with one computer player)
  const num = dText(comp ? comp.value : '', 24, 239);
  kids.push(dAt(el('div', { class: 'dd-gbox' }), 19, 231, 218, 29), gTitle('Number of Computer Players', 24, 225, 210), num,
    dSlider(48, 238, 176, 14, 0, 19, comp && /^\d+$/.test(comp.value) ? +comp.value : 4, (n) => { if (comp) { comp.value = String(n); fire(comp); } num.textContent = String(n); }, 'Number of Computer Players'),
    tplButton('Cancel', 33, 15, 8, () => a.closeModal(), { hot: 0 }), tplButton('Create', 49, 15, 8, () => playerEntryDos(), { hot: 1, def: true })); // (CreateGalaxyBox's items, read in DOSHO.EXE's templates 15 Dec 2026)
  // (each name centred on a whole pixel in its 56-pixel cell: text-align centre put an odd leftover on a half pixel, v20dos-orig-n2.png)
  requestAnimationFrame(() => kids.forEach(k => { const c = k.querySelector && k.querySelector('.dd-cn'); if (!c || !c.isConnected) return; const q = c.getBoundingClientRect().width / 56, r = document.createRange(); r.selectNodeContents(c); const tw = r.getBoundingClientRect().width / (q || 1); if (!(tw > 0) || tw > 56) return; c.style.textAlign = 'left'; c.style.paddingLeft = du(Math.floor((56 - tw) / 2)); }));
  let opened = false;
  // (the remake's own choices, version, edition, language, skin, look: behind a link under the program's screen, not on its window)
  const more = el('button', { type: 'button', class: 'dd-more', onclick: () => { opened = !opened; dress(); } }, tx('Remake options…'));
  const box = el('div', { class: 'dd', role: 'group', 'aria-label': 'Create New Galaxy' }); box.style.width = du(536); box.style.height = du(280);
  box.append(dAt(el('div', { class: 'dd-title', translate: 'no' }, tx('Create New Galaxy')), 5, 5, 526, 20), ...kids); // (19 grey rows and the line, as About's: v20dos-orig-n2.png)
  requestAnimationFrame(() => centreTitle(box.querySelector('.dd-title'), 536));
  // the program's screen behind it (v20dos-orig-n2.png, measured: the 640 x 476 screen, its teal title bar and grey menu bar, the left column
  // white, the map black with its scroll bars; the window at (48, 99) on it): nothing in the panes yet, as before a game exists
  const stage = stageDos(); stage.append(dAt(box, 48, 98, 536, 280));
  const holder = el('div', { class: 'cg-dos' }, stage, el('div', { class: 'dd-morerow' }, more)); f.prepend(holder);
  // (all of the form shows once asked for: until 26 Dec 2026 its version, skin and buttons stayed hidden even then)
  const rs = field('rules'), dress = () => { const on = !rs || rs.value === 'dos', mb = f.querySelector('.ngmore'); holder.style.display = on ? '' : 'none'; if (mb && opened) mb.open = true; stage.style.display = on && opened ? 'none' : ''; more.textContent = opened ? tx('Back to Create New Galaxy') : tx('Remake options…'); more.parentNode.style.position = opened ? 'static' : ''; more.style.fontSize = opened ? '13px' : ''; box.style.display = on ? '' : 'none'; win.classList.toggle('dosw', on && !opened); for (const n of rest) if (n.style) n.style.display = on && !opened ? 'none' : ''; };
  if (rs) rs.addEventListener('change', dress); dress();
  // Create goes on to the program's Player Entry, then New Player Registration (FUN_a000_b60f / FUN_b000_53a0 and FUN_a000_ba93 / FUN_b000_44f0; captured,
  // v20dos-orig-playerentry, -playerentry-name, -registration): each a window of the program on the same screen, placed by its rule (placeDos's cells).
  // Player Entry, 38 x 13 cells (304 x 182) at 168, 140: "Please Identify Yourself:", Player Name and Player Password with their fields (216 x 14), Cancel,
  // OK (dimmed until a name is typed), Info... (dimmed in a new game). New Player Registration, 48 x 15 (384 x 210) at 128, 126: "Your Name:" and the name,
  // "Password:" and the password, the picture d3520, Skill Level (Novice ... Expert, opening on Novice) and Sex (Male, Female) in their boxes, Cancel, Join.
  // Join starts the game with those choices (the form's name, d_skill and female). The password goes with the player (rs.login). The words sit
  // a row lower than dText's other windows put them (measured: every line 1 pixel high at 28 / 56 / 70 ...).
  const swap = (w, h, l, t, title, kids, label) => {
    const nb = el('div', { class: 'dd', role: 'group', 'aria-label': label }); nb.style.width = du(w); nb.style.height = du(h);
    nb.append(dAt(el('div', { class: 'dd-title', translate: 'no' }, title), 5, 5, w - 10, 20), ...kids); requestAnimationFrame(() => centreTitle(nb.querySelector('.dd-title'), w));
    const cur = stage.querySelector(':scope > .dd'); if (cur) cur.replaceWith(dAt(nb, l, t, w, h)); else stage.append(dAt(nb, l, t, w, h)); return nb;
  };
  // a new name for a player with points: Keep / Switch / Reset in the program's alert (js/skins/classic/ui.js renameChoice; Windows look: its alert's three buttons, Escape cancels)
  const askNewName = (nm, go) => a.renameChoice ? a.renameChoice(nm, (words, labels, pick) => alertDos([words], (winOn() ? labels.slice(0, 3) : labels).map((l, i) => ({ label: l, fn: i < 3 ? () => pick(i) : undefined })), {}), go) : go();
  function playerEntryDos() {
    const E = entryDos(15, 8, '', '', () => a.closeModal(), (n, pw) => askNewName(n.trim(), () => registrationDos(n.trim(), pw)), null); // (Info... is dimmed in a new game)
    swap(304, 182, 168, 140, 'Spaceward Ho! Player Entry', E.kids, 'Spaceward Ho! Player Entry');
    setTimeout(() => E.name.focus(), 0);
  }
  function registrationDos(name, pw) {
    const sk = field('d_skill'), fem = field('female'), skills = ['novice', 'beginner', 'normal', 'advanced', 'expert'], SK = ['Novice', 'Beginner', 'Normal', 'Advanced', 'Expert'], SKH = [0, 0, 2, 0, 0];
    let skill = sk && skills.includes(sk.value) ? sk.value : 'novice', female = !!fem && fem.value === '1';
    const radio = (label, hot, l, t, on, pick) => { const r = dText('', l, t); r.setAttribute('role', 'radio'); r.tabIndex = 0; r.style.cursor = 'pointer';
      const draw = () => { r.textContent = ''; const w = (on() ? '(\u2022) ' : '( ) ') + label; r.append(w.slice(0, 4 + hot), a.el('span', { class: 'hot' }, w[4 + hot]), w.slice(5 + hot)); r.setAttribute('aria-checked', String(on())); };
      r.addEventListener('click', () => { pick(); all.forEach(f2 => f2()); }); r.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(); all.forEach(f2 => f2()); } });
      all.push(draw); return r; };
    const all = [];
    const rows = skills.map((k, i) => radio(SK[i], SKH[i], 128, 71 + 14 * i, () => skill === k, () => { skill = k; }));
    const sexes = [radio('Male', 0, 264, 71, () => !female, () => { female = false; }), radio('Female', 0, 264, 85, () => female, () => { female = true; })];
    all.forEach(f2 => f2());
    const img = a.IMG['dos:d3520'], pic = img ? dAt(el('img', { src: img.src, alt: '', style: 'image-rendering:pixelated' }), 19, 68, 74, 74) : null;
    const join = () => { if (sk) { sk.value = skill; fire(sk); } if (fem) { fem.value = female ? '1' : '0'; fire(fem); } const nm = field('name'); if (nm) { nm.value = name; fire(nm); } a.joinPassword(pw); f.requestSubmit(); };
    swap(384, 210, 128, 126, 'Spaceward Ho! New Player Registration', [dText(tx('Your Name:') + name, 16, 29), dText(tx('Password:') + pw, 224, 29), pic,
      dAt(el('div', { class: 'dd-gbox' }), 123, 63, 106, 85), gTitle('Skill Level', 128, 57, 98), ...rows,
      dAt(el('div', { class: 'dd-gbox' }), 259, 63, 90, 43), gTitle('Sex', 264, 57, 82), ...sexes,
      dButton('Cancel', 80, 168, 72, 28, () => a.closeModal(), { hot: 0 }), dButton('Join', 232, 168, 72, 28, join, { hot: 0, def: true })], 'Spaceward Ho! New Player Registration');
  }
}

// ---- Ships: List Ship Types (496 x 350), Create New Ship Type (512 x 280), Build Ships / the shipbuilding queue (496 x 336) ----
function dField(l, t, w, h, val, max, onInput, label) {
  const a = window.HOAPI, i = a.el('input', { type: 'text', class: 'dd-field', maxlength: max, value: val || '', 'aria-label': label || '', spellcheck: 'false', autocomplete: 'off' });
  i.addEventListener('input', () => onInput(i.value)); blockCaret(i); return dAt(i, l, t, w, h);
}
// The program's cursor in a field: a block one character cell wide (8 x 14) in (101, 48, 48), on the cell after the last letter typed, while the field has the
// focus (v20dos-orig-rename.png, empty: at the field's left edge; v20dos-orig-playerentry-name.png: after "Jake"); drawn as the field's background, the browser's
// thin caret hidden
function blockCaret(i) {
  const put = () => { const k = i.selectionStart == null ? i.value.length : i.selectionStart; i.style.backgroundPosition = `calc(${8 * k} * var(--du) - ${i.scrollLeft}px) 0`; };
  i.classList.add('dd-caret'); ['input', 'keyup', 'keydown', 'click', 'select', 'focus', 'scroll'].forEach(ev => i.addEventListener(ev, () => requestAnimationFrame(put))); put();
}
const className = (d) => (wl() === 'de' ? DE_CLASS[d.type] : window.HOAPI.tl(window.HO.TYPES[d.type].name)) || d.type;
const caption = (d) => `${d.name} (${d.W}/${d.S}) ${className(d)}`;
const nf = (n) => (window.HO.rules(window.HOAPI.G).fmtNum || window.HO.niceNum)(Math.round(n));
// The small ship picture of the program's lists (the parts 12600 on, 40 x 40 each, 120 x 40: FUN_10f0_0066's small cells, js/skins/dos/win31/dialogs.js shipPic), at its own size
function smallPic(d, dark) {
  const W = window.HOWIN31, c = W && W.shipPic ? W.shipPic(d, true, dark) : null; if (!c) return shipPicEl(d, 40);
  c.setAttribute('aria-hidden', 'true'); c.style.cssText = `display: block; margin: 0 auto; width: ${du(120)}; height: ${du(40)}; image-rendering: pixelated;`; return c;
}
function shipPicEl(d, h) { const e = window.HOAPI.shipImgEl(d, h); e.style.width = 'auto'; e.style.height = du(h); /* (in the frame's units: until 22 Dec 2026 page pixels, half size at twice the scale) */ e.style.imageRendering = 'pixelated'; return e; }
// Rename (Ship Types' Rename): NameTypeBox (34 x 11 cells, 272 x 154; read in DOSHO.EXE's templates 15 Dec 2026) over List Ship Types, which stays under it
// (v20dos-orig-rename.png: the window at 112, 98 in Ship Types'): the words at cell 2, 1 in 26 cells, the field (100) at cell 2, 5, 26 cells, empty, at most 15
// letters; Name It (101), Cancel and OK at cells 1, 7, 12, 7 and 22, 7; OK can't be pressed while the field is empty (the capture; the Windows program's
// RENAMETYPEDLGPROC does the same, js/skins/dos/win31/dialogs.js). Until 15 Dec 2026 a window of its own, 320 x 150, that closed Ship Types and opened on the old name.
function renameDos(d, under, done) {
  const a = window.HOAPI; let v = '';
  const box = a.el('div', { class: 'dd dd-over', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Rename' });
  box.style.width = du(272); box.style.height = du(154); dAt(box, 112, 98);
  const close = () => { box.remove(); const r = under.querySelector('.dd-btn'); if (r) r.focus(); };
  const ok = tplButton('OK', 22, 7, 8, () => { const n = v.trim(); if (!n) return; d.name = n.slice(0, 15); a.save(); a.renderPanel(); close(); done(); }, { hot: 0 });
  const okOn = () => { const on = !!v.trim(); ok.disabled = !on; ok.classList.toggle('off', !on); };
  const f = dField(24, 84, 208, 14, '', 15, (x) => { v = x; okOn(); }, 'New Ship Name');
  const words = dText(tx('Type your new ship name or click on “Name It” for a suggestion:').replace(/[“”]/g, '"'), 24, 29, { w: 208 });
  words.style.height = du(42); words.style.whiteSpace = 'normal'; words.style.overflow = 'visible';
  box.append(words, f, tplButton(tx('Name It'), 1, 7, 9, () => { v = window.HO.designName(a.G, a.me(), d.type); f.value = v; okOn(); f.focus(); }, { hot: 0 }), tplButton(tx('Cancel'), 12, 7, 8, close, { hot: 0 }), ok);
  okOn(); under.append(box); f.focus();
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } else if (e.key === 'Enter' && !ok.disabled) { e.stopPropagation(); e.preventDefault(); ok.click(); } }, true);
}
function shipTypesDos(selId) {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), rs = H.rules(g);
  const ds = p.designs.filter(d => !d.scrapped).reverse(); if (!ds.length) return false;
  let cur = ds.find(d => d.id === selId) || ds[0];
  const box = dListBox(138, 225, 15, 28), kids = [dText(tx('Ship Types:'), 24, 15), box], pane = [];
  box.style.borderWidth = du(1); box.style.boxShadow = 'none'; // (one black line round the four rows and the scroll bar, which shares its right edge: v20dos-orig-shiptypes.png)
  const shipCount = (did) => g.fleets.filter(f => f.owner === a.ME).reduce((n, f) => n + (f.ships[did] || 0), 0);
  const draw = () => {
    box.textContent = ''; box.style.padding = '0';
    // (the four cells 610-613 are 128 x 56 from cell 1, 1, the first over the frame's top line; the picture at the cell's left edge, the caption centred in the cell)
    ds.forEach((d, i) => { const it = a.el('div', { class: 'dd-type' + (d === cur ? ' sel' : ''), role: 'option', 'aria-selected': String(d === cur), onclick: () => { cur = d; draw(); } }, smallPic(d, d === cur), a.el('span', { class: 'cap', translate: 'no' }, caption(d)));
      it.style.width = du(128); it.style.paddingTop = '0'; if (!i) it.style.marginTop = du(-1); it.firstChild.style.margin = '0'; it.lastChild.style.marginTop = du(1); box.append(it); });
    requestAnimationFrame(() => box.querySelectorAll('.dd-type .cap').forEach(c => { c.style.textAlign = 'left'; const k = c.getBoundingClientRect().width / 128, r = document.createRange(); r.selectNodeContents(c); const tw = r.getBoundingClientRect().width / (k || 1); c.style.paddingLeft = du(Math.max(0, Math.floor((128 - tw) / 2))); }));
    pane.splice(0).forEach(n => n.remove());
    const c = H.designCost(g, cur), T = (t, l, y, w) => { const e = dText(String(t), l, y, w ? { w } : undefined); pane.push(e); dlg.append(e); return e; };
    const pic = shipPicEl(cur, 76); dAt(pic, 232, 28); pane.push(pic); dlg.append(pic); // (at item 700's corner, cell 28, 1: v20dos-orig-shiptypes.png)
    // (ShipTypesBox, read in DOSHO.EXE's templates 15 Dec 2026: every word at its cell's 8 + 8x, 15 + 14y, as the templates' words are drawn (v20dos-orig-shiptypes.png);
    // the levels' numbers in their own 3-cell items at cells 37 and 55, the counts at 14, "Scrap This Type" a check box whose words begin with a space)
    T(tx('Name:'), 232, 113); T(cur.name, 376, 113, 93); T(tx('Class:'), 232, 127); T(className(cur), 376, 127, 93);
    T(tx('Development Cost:'), 232, 141); T('$' + nf(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0)), 376, 141); T(tx('Production Cost:'), 232, 155); T('$' + nf(c.money), 376, 155); T(tx('Metal Cost:'), 232, 169); T(nf(c.metal), 376, 169);
    T(tx('Range') + ':', 232, 197); T(String(cur.R), 304, 197); T(tx('Speed') + ':', 232, 211); T(String(cur.V), 304, 211); T(tx('Weapons') + ':', 232, 225); T(String(cur.W), 304, 225); T(tx('Shields') + ':', 376, 197); T(String(cur.S), 448, 197); T(tx('Mini') + ':', 376, 211); T(String(cur.M), 448, 211);
    T(tx('# Built:'), 24, 267); T(nf(cur.built || 0), 120, 267); T(tx('# Existing:'), 24, 281); T(nf(shipCount(cur.id)), 120, 281);
    const on = !!cur.scrap301, ck = dText((on ? '[x]  ' : '[ ]  ') + tx('Scrap This Type'), 24, 309, { hot: 5 }); ck.style.cursor = 'pointer'; ck.setAttribute('role', 'checkbox'); ck.setAttribute('aria-checked', String(on)); ck.tabIndex = 0;
    ck.textContent = ''; ck.append(on ? '[x]  ' : '[ ]  ', a.el('span', { class: 'hot', translate: 'no' }, tx('Scrap This Type')[0]), tx('Scrap This Type').slice(1));
    const flip = () => { if (rs.flagScrapDesign) { rs.flagScrapDesign(g, p, cur, 'command'); a.save(); draw(); } else { const n = shipCount(cur.id); a.confirmBox(`Scrap this ship type and all ${n} existing ship${n === 1 ? '' : 's'} of it?`, () => { H.scrapDesign(g, a.ME, cur.id); a.closeModal(); a.renderPanel(); a.draw(); }); } };
    ck.addEventListener('click', flip); ck.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }); pane.push(ck); dlg.append(ck);
  };
  kids.push(dButton('Rename', 264, 280, 72, 28, () => renameDos(cur, dlg, draw), { hot: 0 }), dButton('OK', 368, 280, 72, 28, () => a.closeModal(), { hot: 0 }));
  const dlg = dDialog(496, 350, null, kids, 'List Ship Types'); if (box.parentNode === dlg) dlg.append(pickedBar(dlg, vScroll(box, 144, 28, 225)));
  draw(); return true;
}
function newTypeDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), rs = H.rules(g);
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => H.canBuildType(g, p, t));
  const st = { type: types[0], name: '' }; const sl = {};
  const KEYS = ['R', 'V', 'W', 'S', 'M'], LAB = ['Range:', 'Speed:', 'Weapons:', 'Shields:', 'Mini:'];
  const dyn = []; let dlg, ok, nameF;
  const limits = () => { const L = H.designLimits(g, p, st.type); for (const k of KEYS) { const lo = H.designMin(g, k, st.type); if (st[k] == null || st._t !== st.type) st[k] = L[k]; st[k] = Math.max(lo, Math.min(Math.max(lo, L[k] || lo), st[k])); } st._t = st.type; return L; };
  const draw = () => {
    dyn.splice(0).forEach(n => n.remove()); const L = limits(), add = (e) => { dyn.push(e); dlg.append(e); return e; };
    const spec = { type: st.type, R: st.type === 'satellite' ? 0 : st.R, V: st.V, W: st.W, S: st.S, M: st.M };
    add(dAt(shipPicEl(spec, 76), 248, 14));
    KEYS.forEach((k, i) => {
      const min = H.designMin(g, k, st.type), max = Math.max(min, L[k] || min), y = 99 + 28 * i; if (k === 'R' && st.type === 'satellite') return;
      add(dText(tx(LAB[i].slice(0, -1)) + ':', 16, y)); add(dText(`${st[k]} / ${max}`, 88, y));
      add(dSlider(136, y - 1, 104, 14, min, max, st[k], (n) => { st[k] = n; draw(); }, LAB[i].slice(0, -1)));
    });
    const c = H.designCost(g, spec);
    add(dText(tx('Dev. Cost:'), 272, 183)); add(dText('$' + nf(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0)), 376, 183)); add(dText(tx('Prod. Cost:'), 272, 197)); add(dText('$' + nf(c.money), 376, 197)); add(dText(tx('Metal Cost:'), 272, 211)); add(dText(nf(c.metal), 384, 211));
    ok.disabled = !st.name.trim(); ok.classList.toggle('off', ok.disabled);
  };
  const cls = dAt(a.el('div', { class: 'dd-list dd-cls', role: 'listbox', 'aria-label': 'Class' }), 355, 105, 106, 71);
  const paintCls = () => { cls.textContent = ''; types.slice(0, 4).forEach((t, i) => { const r = a.el('div', { class: 'dd-row' + (st.type === t ? ' sel' : ''), role: 'option', onclick: () => { st.type = t; paintCls(); draw(); } }, a.el('span', { style: 'position: relative; top: ' + du(1) }, H.TYPES[t].name)); cls.append(r); }); };
  nameF = dField(16, 56, 160, 14, '', 15, (v) => { st.name = v; ok.disabled = !v.trim(); ok.classList.toggle('off', ok.disabled); }, 'Name of Ship Type');
  ok = tplButton('OK', 48, 16, 8, () => {
    const lim = rs.maxDesigns, spec = { type: st.type, R: st.type === 'satellite' ? 0 : st.R, V: st.V, W: st.W, S: st.S, M: st.M, name: st.name.trim() };
    if (lim && H.liveDesigns(p) >= lim) { a.alertOver([H.say(g, H.DATA.alerts[15] || 'Your assembly lines are full.')], 'en'); return; }
    H.findOrCreateDesign(g, p, spec); a.save(); a.closeModal(); a.renderPanel();
  }, { hot: 0 });
  dlg = dDialog(512, 280, null, [dText(tx('Name of Ship Type:'), 16, 43, { hot: 13 }), nameF, dText(tx('Class:'), 296, 113, { hot: 1 }), cls,
    tplButton('Name It For Me', 7, 16, 16, () => { st.name = H.designName(g, p, st.type); nameF.value = st.name; ok.disabled = false; ok.classList.remove('off'); }, { hot: 0 }), tplButton('Cancel', 33, 16, 8, () => a.closeModal(), { hot: 0 }), ok], 'Create New Ship Type');
  paintCls(); draw(); return true;
}
// A double click counted by the window itself, for lists that redraw on the first click: the second click lands on a new row, and Firefox and
// Safari send no dblclick for it (Chrome does). Two clicks within 500 ms on the same item are a double click (as js/skins/mac12/ui.js dbl12).
let DBLC = null;
function dblc(key, one, two) {
  return () => { const t = Date.now(), hit = !!DBLC && DBLC.k === key && t - DBLC.t < 500; DBLC = hit ? null : { k: key, t }; if (hit) two(); else one(); };
}
// BuildShipsBox (62 x 24 cells, 496 x 336; read in DOSHO.EXE's templates): the measures below from v20dos-orig-build.png (15 Dec 2026): the words a pixel lower
// than their cells, the top box 248 x 84, the queue's cells 120 x 56 from y 154 in one black line each, the types' list in one black line (311-440 by 42-266, its
// scroll bar the right side), Cancel and OK at cells 37, 20 and 47, 20.
// How it works, measured in DOSBox on 22 Dec 2026 (the private repo's audit/dos-2.0.1/captures/build-window-22dec): nothing is dragged. A press on a type turns its
// cell black, and letting the button go, wherever the pointer is, puts one ship of it in the queue (its own place, else the next empty one; with three other
// kinds queued, nothing). A press on a queue cell turns it over (turnedOver) and one ship of it goes, the rest moving up when it empties. No cell stays black;
// the last one pressed keeps a thin line inside its edge. The top box is always the first kind queued: its big picture, whole over the part built and with every
// second pixel white over the rest; the cost and "n% Done" stand under it. (As the Windows program's Build Ships, js/skins/dos/win31/dialogs.js, but for the
// single press on a type.) Until then the remake's window needed a double click to take a ship away and showed the picked kind in the top box.
function buildDos(sid) {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), s = g.stars[sid], rs = H.rules(g);
  if (!H.feature(g, 'buildQueue') || s.owner !== a.ME) return false;
  const slots = rs.queueSlots || 3, words = window.HOTHEME.shipWords, W = window.HOWIN31;
  const q = (s.queue || []).map(x => ({ did: x.did, n: x.n }));
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => H.canBuildType(g, p, t));
  const designs = () => p.designs.filter(d => !d.scrapped && types.includes(d.type)).reverse();
  const top = dAt(a.el('canvas', { class: 'dd-pic', width: 248, height: 84, role: 'img', 'aria-label': '' }), 48, 42, 248, 84), cost = dText('', 64, 127), done = dText('', 208, 127);
  const cells = [0, 1, 2].map(i => dAt(a.el('div', { class: 'dd-qcell', role: 'button', tabindex: 0 }), 152, 154 + 56 * i, 120, 56));
  const lst = dAt(a.el('div', { class: 'dd-list dd-types', role: 'listbox', 'aria-label': 'Available Types' }), 311, 42, 130, 225);
  const dsg = (id) => p.designs.find(d => d.id === id);
  // a caption on a whole pixel in the middle of its 120-pixel cell
  const mid = (c) => { c.style.textAlign = 'left'; c.style.paddingLeft = '0'; const k = c.getBoundingClientRect().width / 120, r = document.createRange(); r.selectNodeContents(c); const tw = r.getBoundingClientRect().width / (k || 1); c.style.paddingLeft = du(Math.max(0, Math.floor((120 - tw) / 2))); };
  const add = (d) => { const e = q.find(x => x.did === d.id); if (e) e.n++; else if (q.length < slots) q.push({ did: d.id, n: 1 }); else { a.Sound.play(1000); return; } draw(); }; // (a fourth kind, or a press on an empty cell: the click, FUN_b000_bbad's and bcb5's calls of the sound routine with -1)
  const take = (i) => { if (!q[i]) { a.Sound.play(1000); return; } if (--q[i].n <= 0) q.splice(i, 1); draw(); };
  // the press: black while the button is down, done when it is let go (a finger that scrolls the list instead does nothing: pointercancel)
  let mark = null;
  const press = (c, act, look) => {
    const set = (on) => { c.classList.toggle('press', on); if (look) look(on); };
    c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; try { c.setPointerCapture(e.pointerId); } catch (x) {} if (mark) mark.classList.remove('mark'); mark = c; c.classList.add('mark'); set(true); c.dataset.down = '1'; });
    c.addEventListener('pointerup', () => { if (!c.dataset.down) return; delete c.dataset.down; set(false); act(); });
    c.addEventListener('pointercancel', () => { delete c.dataset.down; set(false); });
    c.addEventListener('click', (e) => { if (e.detail === 0) act(); }); // (a click with no press: a screen reader's)
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  };
  const draw = () => {
    cells.forEach((c, i) => { c.textContent = ''; const it = q[i], d = it && dsg(it.did); c.setAttribute('aria-label', d ? words.ships(d, it.n) : tx('In The Queue:') + ' ' + (i + 1)); if (!d) return;
      const cap = a.el('span', { class: 'cap', translate: 'no' }, words.ships(d, it.n)); c.append(dAt(smallPic(d), -1, -1), dAt(cap, -1, 40, 120, 14)); // (from the cell's corner, its line included)
       requestAnimationFrame(() => mid(cap)); });
    const it = q[0], d = it && dsg(it.did), x = top.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#000'; x.fillRect(0, 0, 248, 84); x.fillStyle = '#fff'; x.fillRect(1, 1, 246, 82); cost.textContent = done.textContent = ''; top.setAttribute('aria-label', d ? caption(d) : ''); if (!d) return;
    const same = (s.queue || [])[0] && s.queue[0].did === d.id, pr = same && rs.yardProgress ? rs.yardProgress(g, p, s) : null, pct = pr ? pr.pct : 0, big = W && W.shipPic ? W.shipPic(d, false) : null;
    if (big) x.drawImage(big, 1, 1);
    const gw = Math.floor(246 * (100 - pct) / 100); for (let y = 1; y < 83; y++) for (let k = 247 - gw; k < 247; k++) if ((k + y) % 2 === 0) x.fillRect(k, y, 1, 1);
    // (the cost line, FUN_b000_be04 / b9f6: "$cost (D)" while no ship of the type has been built (its development cost is due), "$cost (P)" after; seen on the
    // running Windows program, whose BLDSHIP writes the same: a new Fighter type "$4,000 (D)", the starting Scout "$1,960 (P)", win20-orig-vga16-build-{dev,prod}.png)
    cost.textContent = '$' + nf(H.shipCostNow(g, p, d).money) + (d.built === 0 && !d.free ? ' (D)' : ' (P)'); done.textContent = pct + '% Done';
  };
  cells.forEach((c, i) => { press(c, () => take(i), (on) => { const pic = c.querySelector('canvas'); if (!pic || !q[i]) { return; } if (on) { const t = turnedOver(pic); t.className = 'turned'; t.style.cssText = pic.style.cssText; c.append(t); } else c.querySelectorAll('.turned').forEach(n => n.remove()); });
    c.addEventListener('keydown', (e) => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); take(i); } }); });
  const fill = () => { lst.textContent = ''; designs().forEach(d => { const it = a.el('div', { class: 'dd-type', role: 'option', tabindex: 0, 'aria-label': caption(d) }, smallPic(d), a.el('span', { class: 'cap', translate: 'no' }, caption(d))); press(it, () => add(d), (on) => { const o = it.querySelector('canvas'), n = smallPic(d, on); n.style.margin = '0'; if (o) o.replaceWith(n); });
    it.style.width = du(120); it.style.paddingTop = '0'; if (!lst.firstChild) it.style.marginTop = du(-1); it.firstChild.style.margin = '0'; it.lastChild.style.marginTop = du(1); lst.append(it); });
    // (the types' cells 210-213, 120 x 56: the program's small picture at the cell's left, the caption centred on a whole pixel, as Ship Types' list: v20dos-orig-build.png)
    requestAnimationFrame(() => lst.querySelectorAll('.dd-type .cap').forEach(mid)); };
  const commit = () => { const cur = () => (s.queue || []).slice();
    // take away what is no longer wanted (last first), then add what was
    for (let i = cur().length - 1; i >= 0; i--) { const w = q.find(x => x.did === cur()[i].did); let have = cur()[i].n, want = w ? w.n : 0; while (have-- > want) H.unqueueShip(g, a.ME, sid, i); }
    for (const w of q) { const have = ((s.queue || []).find(x => x.did === w.did) || { n: 0 }).n; if (w.n > have) H.queueShips(g, a.ME, sid, w.did, w.n - have); }
    a.save(); a.renderPanel(); a.draw(); };
  const dlg = dDialog(496, 336, null, [dText(tx('Shipbuilding queue at %s').replace('%s', s.name), 16, 15), top, cost, done, dText(tx('In The Queue:'), 48, 155, { hot: 7 }), ...cells, dText(tx('Available Types'), 312, 29), lst,
    tplButton('Cancel', 37, 20, 8, () => a.closeModal(), { hot: 0 }), tplButton('OK', 47, 20, 8, () => { commit(); a.closeModal(); }, { hot: 0 })], 'Shipbuilding queue');
  cost.setAttribute('translate', 'no'); done.setAttribute('translate', 'no');
  dlg.append(pickedBar(dlg, vScroll(lst, 432, 42, 225))); fill(); draw(); return true;
}

// Galaxy, Compare Players: 536 x 308. Before 2010 it is the sentence, a dimmed Show Skills and OK; the chart of later years is the classic window (kept difference)
function compareDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, C = H.rules(g).compare; if (!C) return false;
  const info = H.compareInfo(g, a.ME), me = a.me();
  const title = info.kind === 'none' ? a.tl(C.texts.none) : info.kind === 'won' ? a.tl(C.texts.won, info.year) : info.kind === 'out' ? a.tl(C.texts.out, info.year) : a.tl(C.texts.ranks, info.n, info.year);
  const kids = [dText(title, 24, 15)]; // (CompPlayersBox, 67 x 22 cells: the words at cell 2, 0, a pixel lower as every template's; Show Skills at 14, 18, 13 wide, OK at 42, 18: v20dos-orig-compare.png)
  if (info.kind === 'ranks') {
    // the chart of Compare Players (536 x 308; measured: the axes at x 80 and y 238, Best 16 under the top (42), Worst 16 above the axis, nine columns 43 apart, each word ceil(width / 2) left of its tick: v20dos-orig-compare2.png, 15 Dec 2026)
    const cv = a.el('canvas', { class: 'dd-pic', 'aria-label': title, role: 'img' }); const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(536 * U * dpr); cv.height = Math.round(308 * U * dpr); dAt(cv, 0, 0, 536, 308); cv.style.pointerEvents = 'none';
    const x = cv.getContext('2d'); x.setTransform(U * dpr, 0, 0, U * dpr, 0, 0); x.imageSmoothingEnabled = false; x.strokeStyle = x.fillStyle = '#000'; x.font = "12px 'DOS Geneva 9'"; x.lineWidth = 1;
    const words = a.compareWords && a.compareWords(), word = (i) => (words ? words[i] : a.tl(a.CMP_EN[i]));
    const x0 = 80, top = 42, y0 = 238, right = 512, n = info.n, unit = n >= 2 ? Math.trunc((y0 - top - 32) / (n - 1)) : Math.trunc((y0 - top) / 2) - 16, step = 43; // (the ticks at 123 + 43 k, k 0-8, and the icons 16 left of them: v20dos-orig-compare2.png, measured 15 Dec 2026; was (right - x0) / 10, 43.2)
    const ln = (p1, q1, p2, q2) => x.fillRect(Math.min(p1, p2), Math.min(q1, q2), Math.abs(p2 - p1) + 1, Math.abs(q2 - q1) + 1); // (whole pixels, filled: a stroked tick came out grey off the unit scale)
    ln(x0, top, x0, y0); ln(x0, y0, right, y0);
    const side = (y, t) => { ln(x0 - 1, y, x0 + 1, y); x.textAlign = 'right'; x.fillText(t, x0 - 3, y + 4); /* (the words' ink ends 5 left of the axis: v20dos-orig-compare2.png) */ };
    side(top + 16, word(9)); side(Math.trunc((top + y0) / 2), word(10)); side(y0 - 16, word(11));
    x.textAlign = 'left';
    for (let k = 1; k < 10; k++) { const xx = Math.round(x0 + step * k); ln(xx, y0 - 1, xx, y0 + 1); x.fillText(word(k - 1), xx - Math.ceil(x.measureText(word(k - 1)).width / 2), y0 + 12); }
    const im = a.IMG['white0_' + (me.female ? 1 : 0)] || a.IMG['dos:i' + (me.female ? 1500 : 1000)];
    for (let k = 0; k < 9; k++) { const ix = Math.round(x0 + step * (k + 1)) - 16, iy = top + Math.trunc(unit * info.scores[k] / 10); if (im && im.width) x.drawImage(im, ix, iy, 32, 32); }
    kids.push(cv);
  }
  const sk = tplButton(tx('Show Skills'), 14, 18, 13, () => skillsDos(dlg), { hot: 0, def: info.kind === 'ranks' });
  kids.push(sk, tplButton('OK', 42, 18, 8, () => a.closeModal(), { hot: 0, def: info.kind !== 'ranks' }));
  const dlg = dDialog(536, 308, null, kids, 'Compare Players');
  if (info.kind === 'none') { sk.disabled = true; sk.classList.add('off'); }
  return true;
}
// Show Skills: a second window over the chart (432 x 308 at 56 right of the chart's left edge; the chart stays under it), the list of players with their skill, the Computer Intelligence, OK
function skillsDos(under) {
  const a = window.HOAPI, H = window.HO, g = a.G, L = window.HOLANG, lang = (g.opts && g.opts.lang) || H.ownLanguage(H.ownRules(g));
  const SKK = ['novice', 'beginner', 'normal', 'advanced', 'expert'], IQK = ['dumb', 'average', 'smart', 'diabolical'], SK = ['Novice', 'Beginner', 'Normal', 'Advanced', 'Expert'], IQ = ['Dumb', 'Average', 'Smart', 'Diabolical'];
  const off = L && lang === 'de' && L.dosDe && L.dosDe.s ? { sk: [96, 97, 98, 99, 100].map(i => L.dosDe.s[i]), iq: [16, 17, 18].map(i => L.dosDe.s[i]) } : null;
  const skillName = (k) => { const i = SKK.indexOf(k) < 0 ? 2 : SKK.indexOf(k); return off && off.sk && off.sk[i] ? off.sk[i] : tx(SK[i]); };
  const iqi = Math.max(0, IQK.indexOf((g.opts && g.opts.iq) || 'average')), iq = off && off.iq && off.iq[iqi] ? off.iq[iqi] : tx(IQ[iqi]);
  const d = a.el('div', { class: 'dd dd-over', role: 'dialog', 'aria-label': tx('List of all players and their skill levels:') });
  d.style.width = du(432); d.style.height = du(308); dAt(d, 56, 0);
  const box = dListBox(397, 213, 18, 33); let cur = 0;
  // (in the name's order, and a computer reads Novice: its skill field is never set, the player's choice at registration being the only one written;
  // Jake's image0083, "Bert Novice", "Jake Novice" with Dumb computers, as the Windows program shows it, js/skins/dos/win31/dialogs.js)
  const order = g.players.slice().sort((p2, q2) => String(p2.name).localeCompare(String(q2.name), undefined, { sensitivity: 'base' }));
  const show = () => { box.textContent = ''; order.forEach((q, i) => box.append(a.el('div', { class: 'dd-row dd-skill' + (i === cur ? ' sel' : ''), role: 'option', 'aria-selected': String(i === cur), translate: 'no', onclick: () => { cur = i; show(); } },
    a.el('span', { class: 'n' }, q.name), a.el('span', { class: 'k' }, skillName(q.human ? q.skill : 'novice'))))); };
  show();
  const ok = dButton('OK', 328, 266, 72, 28, () => d.remove(), { hot: 0 }); // (the words 2 right and 1 lower, OK 72 x 28: v20dos-orig-skills-dumb.png, measured 6 Dec 2026)
  d.append(dText(tx('List of all players and their skill levels:'), 24, 15, { hot: lang === 'en' || !lang ? 0 : -1 }), box, dText(tx('Computer Intelligence:') + ' ' + iq, 24, 267), ok);
  under.append(d); ok.focus();
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); d.remove(); } }, true);
  return d;
}
// The program's alert box, measured on seven captured alerts (the fuel alert; Jake's 24 Nov captures: abandon, revert, a fleet in hyperspace, a star's name taken,
// ten messages: the private repo's audit/dos-2.0.1/captures, image0056, 0084, 0159, 0165, 0190). Its size follows its words, in screen cells (8 x 14): the text wraps at 40
// characters and the box is 6 cells wider than its longest line (or as wide as its buttons need), as many rows as its lines and 8 more (with the mascot) or 6 (without).
// It is placed by the program's rule for every window (placeDos). With the mascot (PicMsgBox): the text from cell 2 (pixel 23) and 13 down, the mascot (d3520) 6 below
// the text at 22, the buttons 23 below the picture's top. Without it (MsgBox; "Sorry, you can only send ten messages per turn."): a grey box, the text from cell (1, 1),
// the buttons a row under it. The buttons are all as wide as the widest (a one-word label is padded with a space each side: " OK " 8 cells at least, " Cancel " 9,
// "Let 'em Die" 12; 8 x cells + 8 pixels) and spaced evenly between cell 11 (1 without the mascot) and 4 cells from the right edge, a cell's spare left over.
// "Why?" in the End Turn question's box (the remake's own, a modern convenience: js/why.js), over its rightmost button; when its window closes the keyboard comes back to it, not to a button that answers
function whyOn(own, yes, back) {
  const a = window.HOAPI, y = back && !own && a.whyAsk ? a.whyAsk(tx('Let ’em Die'), tx('Cancel')) : null, d = y && back.querySelector('[role=alertdialog]'); if (!d) return !!back;
  const bs = [...d.querySelectorAll('button')].filter(b => b.offsetWidth && b.textContent.trim()), D = d.getBoundingClientRect(), R = bs.map(b => b.getBoundingClientRect()).sort((p, q) => q.right - p.right)[0]; if (!R) return true;
  const pc = (v, n) => (100 * v / n).toFixed(2) + '%', b = a.el('button', { type: 'button', class: 'whyb whydos', style: `right:${pc(D.right - R.right, D.width)};bottom:${pc(D.bottom - R.top, D.height)}`, onclick: () => a.showWhy(y, () => { if (back.isConnected) b.focus(); }) }, 'Why?');
  d.append(b); back.addEventListener('keydown', (e) => { if (e.key === '?') { e.preventDefault(); e.stopPropagation(); b.click(); } });
  return true;
}
// (a press on an alert's words leaves the keyboard on its button, as in the programs: it was lost to the page, and Return with it. 30 Dec 2026)
document.addEventListener('mousedown', (e) => {
  const b = frameOn() && [...document.querySelectorAll('.scrim')].pop(); if (!b || !b.contains(e.target) || !b.querySelector('.dd-alert, .win.alert, [role=alertdialog]') || b.querySelector('input, textarea, select')) return;
  if (!e.target.closest('button, a, summary')) e.preventDefault();
}, true);
function alertDos(paras, btns, o) {
  if (winOn() && window.HOWIN31 && window.HOWIN31.alert) { const w = window.HOWIN31.alert(paras, btns, o); if (w) return w; } // (the Windows program's alert box, template 4: js/skins/dos/win31/dialogs.js)
  const a = window.HOAPI, plain = !!(o && o.plain), wrap = (t) => { const out = []; String(t).split('\n').forEach(par => { let line = ''; par.split(' ').forEach(w => { if (line && (line + ' ' + w).length > 40) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }); out.push(line); }); return out; };
  const dosq = (t) => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"'); // (the DOS character set has no curly quotes: the program's straight ones, captured)
  const lines = []; paras.forEach((t, i) => { if (i) lines.push(''); wrap(dosq(t)).forEach(l => lines.push(l)); }); btns.forEach(b => { b.label = dosq(b.label); });
  const n = btns.length, bw = Math.max(8, ...btns.map(b => { if (b.cells) return b.cells; const L = String(b.label).length; return (/\s/.test(b.label) ? L : L + 2) + 1; })); // (cells: the length of the program's own label, "~" and spaces counted: "  ~Wait  ", "~Continue", 9)
  const L0 = plain ? 1 : 11, need = L0 + n * bw + 2 * (n + 1) + 1 + 4, cols = Math.max(Math.max(0, ...lines.map(l => l.length)) + 6, need), rows = lines.length + (plain ? 6 : 8);
  const w = 8 * cols, h = 14 * rows, pic = 13 + 14 * lines.length + 6, by = plain ? 28 + 14 * lines.length + 14 : pic + 23;
  const d = a.el('div', { class: 'dd dd-alert' + (plain ? ' plain' : ''), role: 'alertdialog', 'aria-modal': 'true', 'aria-label': paras[0] });
  d.style.width = du(w); d.style.height = du(h);
  const done = () => back.remove();
  lines.forEach((l, i) => l && d.append(plain ? dText(l, 16, 29 + 14 * i) : dText(l, 24, 15 + 14 * i))); // (a pixel lower and, beside the mascot, a pixel right of where the fuel alert's first measure put them: all seven captures)
  const im = a.IMG['dos:d3520']; if (im && !plain) { const c = a.el('canvas', { class: 'dd-pic', 'aria-hidden': 'true' }); c.width = 74; c.height = 74; c.getContext('2d').drawImage(im, 0, 0); dAt(c, 23, pic, 74, 74); c.style.imageRendering = 'pixelated'; d.append(c); }
  const R = cols - 4, gap = Math.floor((R - L0 - n * bw) / (n + 1));
  // (the thick border: on the first button, the one the program gives the focus: Cancel in its questions, a lone OK (images 0165, 0190, the fuel alert; the
  // hyperspace alert, opened over the fleet list, left the focus there, image 0159))
  btns.forEach((b, i) => d.append(dButton(b.label, 8 + 8 * (L0 + gap * (i + 1) + bw * i), by, 8 * bw + 8, 28, () => { done(); if (b.fn) b.fn(); }, { hot: b.hot != null ? b.hot : /^Revert$/.test(b.label) ? 0 : -1, def: i === 0 }))); // (an underlined letter only where the program's label has one: Revert, Let 'em Die (D), Wait, Continue; " OK " and " Cancel " none)
  const cb = [...d.querySelectorAll('.dd-btn')].find(x => /cancel/i.test(x.dataset.en || x.textContent)) || [...d.querySelectorAll('.dd-btn')].pop(); if (cb) cb.setAttribute('data-esc-close', '1');
  const bs = d.querySelectorAll('.dd-btn');
  const yi = btns.findIndex(b => b.fn), ni = btns.findIndex(b => !b.fn);
  if (btns.length >= 2 && a.markYesNo && yi >= 0 && ni >= 0) a.markYesNo(d, bs[yi], bs[ni], !!(o && o.yesNo));
  const pos = a.el('div', { class: 'dd-alertpos' }, d); pos.style.transform = `translate(${du(8 * Math.floor((80 - cols) / 2) - (640 - w) / 2)}, ${du(14 * Math.floor((34 - rows) / 2) - (476 - h) / 2)})`; // (placeDos's rule)
  const back = a.el('div', { class: 'scrim dd-alertscrim', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(); } } }, pos);
  document.body.append(back); const f = d.querySelector('.dd-btn.def') || d.querySelector('.dd-btn'); if (f) f.focus();
  return back;
}
// ======== Windows read from the program's own dialog templates ========
// DOSHO.EXE keeps its 32 windows as templates in a far data segment (40df:xxxx in the unpacked image, 0x430 bytes apart, from RegisterDlgBox to PatchDlgBox): a name,
// the window's size in screen cells (8 x 14 pixels), then each item as x, y, height and width in cells, its control class (9 a button, 11 a line of words, 18 a picture
// the window's procedure paints, 4 an edit field ...), its words and its id. An item at cell (x, y) sits at (8 + 8x, 14 + 14y) of the window: Battle Speed (35 x 13
// cells, 280 x 182) and Auto Play (47 x 19) were measured so; a button is 8w + 8 by 28 from its cell's corner (Battle Speed's OK: 21, 8, 8 wide -> 176, 126, 72 x 28; it had been
// measured a pixel inside, before the button's cut corners were drawn).
const cell = (x, y) => [8 + 8 * x, 14 + 14 * y];
function tplButton(txt, x, y, w, fn, o) { const [l, t] = cell(x, y); return dButton(txt, l, t, 8 * w + 8, 28, fn, o); } // (the button fills its cells from their corner, 8 w + 8 by 28 with its cut corners: Battle Speed's OK and You Won's, measured on v20dos-orig-battlespeed and Jake's image0160)
function tplText(lines, x, y) { const [l, t] = cell(x, y); return lines.map((ln, i) => dText(ln, l, t + 1 + 14 * i)); } // (a row lower than dText's cell: You Won, You Lost (Jake's image0160, 0179), as Player Entry and the alerts)
function tplPic(name, x, y, w, h) {
  const a = window.HOAPI, im = a.IMG['dos:' + name], [l, t] = cell(x, y); if (!im) return null;
  const c = a.el('canvas', { class: 'dd-pic', 'aria-hidden': 'true' }); c.width = im.width; c.height = im.height; { const x2 = c.getContext('2d'); x2.fillStyle = '#000'; x2.fillRect(0, 0, c.width, c.height); x2.drawImage(im, 0, 0); } /* (opaque, on black: the extracted sprites keep black as see-through, and the window's white showed through: Jake's image0160, 0161, 0179) */ // (painted at its own size, not fitted to the item: FUN_2000_2ac4)
  return w == null ? dAt(c, l, t, im.width, im.height) : dAt(c, l + Math.floor((8 * w - im.width) / 2), t + Math.floor((14 * h - im.height) / 2), im.width, im.height); // (centred in the item's cells: You Won's 149 x 151 in 19 x 11 cells, Name a Star's 74 x 74 in 10 x 5: Jake's image0160, 0161, 0179)
}
// You Won and You Lost: YouWonDlgBox (21 x 20 cells, 168 x 280) and YouLostDlgBox (21 x 21, 168 x 294), opened by the turn's news (FUN_b000_88b3, alerts 5040 and 5050
// through FUN_3000_8395) with the window procedure FUN_9000_76c0, which loads picture 5040 or 5050 and paints it in item 999 (cell 0, 0, 19 x 11); the words, item 100, at
// cell 1, 11 (three lines, four for the lost one, left aligned as every line of words: FUN_b000_f240), and "   ~OK   " at cell 5, 15 (16), 8 wide. No title bar.
function youWonDos(kind, Y, done) {
  if (winOn() && window.HOWIN31 && window.HOWIN31.youWon && window.HOWIN31.youWon(kind, Y, done)) return true; // (the Windows program's box, template 3: js/skins/dos/win31/dialogs.js)
  const a = window.HOAPI, won = kind === 'won', h = won ? 20 : 21, lines = String(Y.text).split('\n');
  const d = a.el('div', { class: 'dd', role: 'dialog', 'aria-label': lines.join(' ') });
  d.style.width = du(168); d.style.height = du(14 * h);
  const ok = tplButton(Y.ok || 'OK', 5, won ? 15 : 16, 8, () => a.closeModal(), { hot: 0, def: true });
  [tplPic(won ? 'd5040' : 'd5050', 0, 0, 19, 11), ...tplText(lines, 1, 11), ok].forEach(k => k && d.append(k));
  placeDos(a.modal('', d, { cls: 'dosw', sticky: true, label: lines.join(' '), onClose: done }), 168, 14 * h);
  ok.focus(); return true;
}
// Closing Game: CloseGameDlgBox (22 x 8 cells, 176 x 112, no title bar), shown by FUN_a000_a3e4 (File, Close; Exit) while it writes the game file (FUN_3000_3fc0)
// and closed when that is done; its one item, "Closing Game..." (the German build's "Schließe Spiel..."), a line of words at cell 4, 2. The remake saves in a moment,
// so the box stays about a second (no button: nothing to press) and then the title page comes, for Close, Exit and the quit question alike.
function closingGameDos(go) {
  const a = window.HOAPI;
  if (winOn() && window.HOWIN31 && window.HOWIN31.notify && window.HOWIN31.notify(tx('Closing Game...'), go)) return true; // (the Windows program's notice, template 23)
  const de = wl() === 'de', d = dDialog(176, 112, null, tplText([de ? 'Schließe Spiel...' : tx('Closing Game...')], de ? 1 : 4, 2), 'Closing Game...'); // (the German build's template: its words at cell 1, 2)
  d.setAttribute('aria-busy', 'true'); d.setAttribute('aria-live', 'polite');
  setTimeout(() => { if (d.isConnected) a.closeModal(); go(); }, 1000);
  return true;
}
// The licensee, for every "Licensed to:" (About and Startup in both looks, the Windows program's licence window, template 14; Jake, November 2026: the
// licensee is the signed-in player): the signed-in account's display name (HOCLOUD.user when it is not anonymous and has a name of its own: never the
// e-mail address js/cloud.js describe() falls back to), else, while the account is not back yet this visit, the name this browser kept from it
// ("ho5.cloud.name", unless it is an e-mail address), else the name last typed at New Game ("ho5.name"). The organisation is the one typed in the
// licence window ("ho5.w31.org"; the program keeps both in THE_HO!.PRF). Read when a window opens; nothing waits for the account or is sent anywhere.
function licensee() { return window.HOAPI.licensee(); } // (js/skins/classic/ui.js, 27 Dec 2026: the Macs' About uses it too)
// The licence window: LicenseeBox (53 x 16 cells, 424 x 224; read in DOSHO.EXE's templates 15 Dec 2026), title "Spaceward Ho! License" (v20dos-orig-license.png,
// at the program's start, before Startup): "Please Personalize Your Copy of Spaceward Ho! 2.0" at cell 1, 1; "N~ame:" and its field (100) at cells 1, 3 and 14, 3 (30
// cells); "~Organization:" and its field (101) at 1, 5 and 14, 5; "Have you sent in your / Warranty Registration/Survey?" at 1, 8 in 29 cells; ~Yes, ~No, No, but I
// ~will (200-202, radio buttons) at 32, 8-10; Cancel and OK at 11, 12 and 32, 12, OK unpressable while the name is empty (captured: empty name, No, OK dimmed). When it
// opens and what it keeps are the Windows program's (LICENSEEDLGPROC, read there: js/skins/dos/win31/dialogs.js W.licenceFirst): no licensee kept, or the warranty
// answer kept is No; the DOS program has the same strings and keeps the same THE_HO!.PRF, but its own routine has not been read. THE REMAKE'S, as the Windows look:
// OK keeps the name as the name last typed ("ho5.name"), the organisation and the answer in this browser only, then Startup; Cancel leaves the title page as Startup's.
function licenceFirstDos(next, cancel) {
  const a = window.HOAPI, ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const L = licensee(), kept = ls('ho5.w31.warranty');
  if (L.name && kept !== '1') return false;
  let ans = !L.name ? 1 : kept != null && /^[012]$/.test(kept) ? +kept : 0, name = L.name, org = L.org;
  const ok = tplButton('OK', 32, 12, 8, () => {
    const n = name.trim(); if (!n) return;
    const go = () => { put('ho5.name', n); put('ho5.w31.org', org.trim()); put('ho5.w31.warranty', String(ans)); a.closeModal(); if (next) next(); };
    if (a.renameChoice) a.renameChoice(n, (words, labels, pick) => alertDos([words], labels.slice(0, 3).map((l, i) => ({ label: l, def: i === 0, fn: () => pick(i) }))), go); else go();
  }, { hot: 0 });
  const okOn = () => { const on = !!name.trim(); ok.disabled = !on; ok.classList.toggle('off', !on); };
  const nf = dField(120, 56, 240, 14, name, 80, (v) => { name = v; okOn(); }, tx('Name:')), of = dField(120, 84, 240, 14, org, 80, (v) => { org = v; }, tx('Organization:'));
  const words = ['Yes', 'No', 'No, but I will'], hots = [0, 0, 10], rows = [];
  const draw = () => rows.forEach((r, i) => { const w = tx(words[i]), h = i === 2 && w !== words[2] ? -1 : hots[i]; r.textContent = ''; r.append(mode(i));
    if (h >= 0) r.append(w.slice(0, h), a.el('span', { class: 'hot' }, w[h]), w.slice(h + 1)); else r.append(w); r.setAttribute('aria-checked', String(ans === i)); });
  const mode = (i) => (ans === i ? '(\u2022) ' : '( ) ');
  words.forEach((w, i) => { const r = dText('', 264, 127 + 14 * i); r.setAttribute('role', 'radio'); r.tabIndex = 0; r.style.cursor = 'pointer';
    r.addEventListener('click', () => { ans = i; draw(); }); r.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ans = i; draw(); } }); rows.push(r); });
  draw();
  const q = dText(tx('Have you sent in your Warranty Registration/Survey?'), 16, 127, { w: 232 }); q.style.height = du(28); q.style.whiteSpace = 'normal'; q.style.overflow = 'visible';
  const nameW = tx('Name:'), hn = nameW === 'Name:' ? 1 : 0;
  const d = dDialog(424, 224, tx('Spaceward Ho! License'), [dText(tx('Please Personalize Your Copy of Spaceward Ho! 2.0:').replace(/\s*:\s*$/, ''), 16, 29),
    dText(nameW, 16, 57, { hot: hn }), nf, dText(tx('Organization:'), 16, 85, { hot: 0 }), of, q, ...rows,
    tplButton(tx('Cancel'), 11, 12, 8, () => { a.closeModal(); if (cancel) cancel(); }, { hot: 0 }), ok], 'Spaceward Ho! License');
  okOn(); nf.focus(); nf.select();
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !ok.disabled && !e.target.closest('[role=radio]')) { e.preventDefault(); ok.click(); } });
  return true;
}
// The Startup window: StartupDlgBox (40 x 29 cells, 320 x 406, title "Spaceward Ho! Startup"), made by FUN_b000_4130 when the program starts (captured,
// v20dos-orig-startup.png, measured): item 999, the picture 1002 (304 x 200), painted by the window procedure; "Licensed to:" at
// cell 0, 15 (the picture is painted from 8, 19, on black, and shows below the title bar from row 29: its rows 10 to 199, measured by the "2.0"); item 100 at cell 13, 15, three lines (the licensee's name, the organisation, "Spaceward Ho! Version 2.0"); "(C) 1993 New World Computing, Inc." at
// cell 2, 19; the buttons " ~Open Game " (101, the default), " ~New Game " (102) and " ~Cancel " (2) on row 21 (cells 2, 15 and 27; 11, 10 and 8 wide); item 500
// (cell 0, 24, 38 x 3) the New World Computing logo 9999 (268 x 48) centred in it. The German build's template (read in its DOSHO.EXE): the title "Spaceward Ho!",
// "Lizenz:" (7 cells) and item 100 at cell 8, 15, " ~Spiel öffnen ", " ~Neues Spiel ", "~Abbruch " in the same cells; shown when the page is in German. A word longer
// than its button (the German "Spiel öffnen", the remake's translations) is drawn narrower to fit.
// THE REMAKE'S OWN: it is shown FRAMED on the title page beside the remake's credits and options (as the iOS skin shows the app's title scene), at a size that
// fits; its buttons go through the remake's own commands: Open Game the Saved Games list, New Game the New Game window, Cancel closes it (the program's Cancel
// leaves the empty screen; the title page stays here). The licensee: licensee() above. Only in the DOS look.
function startupDos() {
  const a = window.HOAPI, ts = document.getElementById('titlescreen'); if (!a || !ts) return;
  const old = ts.querySelector('.dd-startframe'); if (old) old.remove();
  ts.classList.remove('dd-wel', 'dd-wide');
  if (!frameOn()) return;
  // (the Windows look: the Windows program's Startup window, template 32, js/skins/dos/win31/dialogs.js HOWIN31.startup, in the same frame)
  if (winOn() && window.HOWIN31 && window.HOWIN31.startup && window.HOWIN31.templates) {
    // (the program's licence window first, when no licensee is kept or the warranty answer was No: template 14, HOWIN31.licenceFirst; Startup after its OK)
    if (window.HOWIN31.licenceFirst && !startupDos.lic && window.HOWIN31.licenceFirst(() => { startupDos.lic = true; startupDos(); })) return;
    const close = () => { fr.remove(); ts.classList.remove('dd-wel', 'dd-wide'); };
    const dlg = window.HOWIN31.startup({ close, wu: 1 }); if (!dlg) return;
    dlg.el.setAttribute('role', 'dialog'); dlg.el.setAttribute('aria-label', tx('Spaceward Ho! Startup'));
    const fr = a.el('div', { class: 'dd-startframe w31-startframe' }, a.el('div', { class: 'dd-startscr' }, dlg.el));
    const fit = () => {
      if (!fr.isConnected) return;
      const vw = window.innerWidth, vh = window.innerHeight, wide = vw >= 640 && vw > vh * 1.05, bz = vw < 900 ? 8 : 14, side = vw < 900 ? 24 + 24 : 96, OW = 314, OH = 407;
      const k0 = wide ? Math.min((vw - side - 420 - 2 * bz) / OW, (vh - 32 - 2 * bz) / OH) : Math.min((vw - 24 - 2 * bz) / OW, (vh * 0.8 - 2 * bz) / OH);
      const k = Math.max(0.4, Math.min(k0, 2)), kk = duStep(k); // (the frame's steps, setUnit: the original drew this window on the same screen as the game)
      ts.classList.toggle('dd-wide', wide); dlg.el.style.setProperty('--wu', kk + 'px'); fr.style.padding = bz + 'px';
    };
    ts.classList.add('dd-wel'); ts.prepend(fr); fit();
    if (!ts._ddFit) { ts._ddFit = true; window.addEventListener('resize', () => { const f = ts.querySelector('.dd-startframe'); if (f && f._fit) f._fit(); }); }
    fr._fit = fit;
    return;
  }
  // (the program's licence window first, when no licensee is kept or the warranty answer was No: licenceFirstDos above; Startup after its OK, the title page after its Cancel)
  if (!startupDos.lic && licenceFirstDos(() => { startupDos.lic = true; startupDos(); }, () => {})) return;
  const de = !!(window.HOUI && window.HOUI.lang === 'de'), W = de ? { title: 'Spaceward Ho!', lic: 'Lizenz:', at: 8, open: 'Spiel öffnen', neu: 'Neues Spiel', cancel: 'Abbruch' }
    : { title: tx('Spaceward Ho! Startup'), lic: tx('Licensed to:'), at: 13, open: tx('Open Game'), neu: tx('New Game'), cancel: tx('Cancel') };
  const d = a.el('div', { class: 'dd dd-startup', role: 'dialog', 'aria-label': W.title });
  d.style.width = du(320); d.style.height = du(406);
  d.append(dAt(a.el('div', { class: 'dd-title', translate: 'no' }, W.title), 5, 5, 310, 20)); // (19 grey rows and the line: v20dos-orig-startup.png)
  const pic = (name, l, t, label, top, bg, rows) => { const im = a.IMG[P + name]; if (!im || !im.width) return null; const c = a.el('canvas', { class: 'dd-pic', role: label ? 'img' : null, 'aria-label': label || null, 'aria-hidden': label ? null : 'true' }); const y0 = top || 0; c.width = im.width; c.height = rows || im.height - y0; const x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, -y0); return dAt(c, l, t, c.width, c.height); };
  const L = licensee();
  const [lx, ly] = cell(W.at, 15);
  // (a word wider than its place, in program pixels, is drawn narrower: measured once laid out, again when the window is fitted)
  const narrow = [], fitB = (e, px) => { const sp = e.matches('.dd-btn') ? e.querySelector('span') : e; narrow.push([sp, px]); return e; };
  const doNarrow = () => { const k = d.getBoundingClientRect().width / 320; if (!k) return; const tb = d.querySelector('.dd-title'); if (tb && !tb.firstElementChild) centreTitle(tb, 320); for (const [sp, px] of narrow) { sp.style.display = 'inline-block'; sp.style.transform = ''; sp.style.transformOrigin = sp.parentNode.matches('.dd-btn') ? '50% 50%' : '0 50%'; sp.style.margin = ''; const w = sp.getBoundingClientRect().width; if (w > px * k) { sp.style.transform = `scaleX(${(px * k / w).toFixed(3)})`; if (sp.parentNode.matches('.dd-btn')) sp.style.margin = `0 ${(-(w - px * k) / 2).toFixed(2)}px`; } } };
  const close = () => { fr.remove(); ts.classList.remove('dd-wel', 'dd-wide'); };
  const lic = tplText([W.lic], 0, 15)[0]; fitB(lic, 8 * W.at - 4);
  [pic('d1002', 8, 29, 'Spaceward Ho! 2.0', 10, '#000'), lic, dText(L.name, lx, ly + 1, { w: 304 - lx + 8 }), dText(L.org, lx, ly + 15, { w: 304 - lx + 8 }), dText(tx('Spaceward Ho! Version 2.0'), lx, ly + 29), // (item 100's lines a pixel below the label's: captured, the name's ink level with "Licensed to:", the version's 28 below)
    ...tplText(['(C) 1993 New World Computing, Inc.'], 2, 19),
    fitB(tplButton(W.open, 2, 21, 11, () => a.openSavedGames(), { hot: 0, def: true, lead: 0 }), 8 * 11 - 8),
    fitB(tplButton(W.neu, 15, 21, 10, () => { const b = document.getElementById('tnew'); if (b) b.click(); }, { hot: 0, lead: 0 }), 8 * 10 - 8),
    fitB(tplButton(W.cancel, 27, 21, 8, close, { hot: 0, lead: 0 }), 8 * 8 - 8),
    // (the logo in picture 1002's colours, the screen's one palette, and cut at the foot of item 500's cells, row 392, its last three rows: as captured, tools/extract/dos.py d9999-1002)
    pic(a.IMG[P + 'd9999-1002'] ? 'd9999-1002' : 'd9999', 8 + (304 - 268) / 2, 350 + Math.round((42 - 48) / 2), 'New World Computing, Inc.', 0, null, 45)].forEach(e => e && d.append(e));
  // (the window's own keys while it has the keyboard: Return the default button, the red letters their buttons, Escape its Cancel)
  d.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const bs = [...d.querySelectorAll('.dd-btn')], k = e.key.toLowerCase(), hit = e.key === 'Escape' ? bs[2] : e.key === 'Enter' && !bs.includes(document.activeElement) ? bs[0] : bs.find(b => b.textContent.trim()[0].toLowerCase() === k);
    if (hit) { e.preventDefault(); hit.click(); }
  });
  const inner = a.el('div', { class: 'dd-startscr' }, d), fr = a.el('div', { class: 'dd-startframe' }, inner);
  const fit = () => {
    if (!fr.isConnected) return;
    const vw = window.innerWidth, vh = window.innerHeight, wide = vw >= 640 && vw > vh * 1.05, bz = vw < 900 ? 8 : 14, side = vw < 900 ? 24 + 24 : 96;
    const k0 = wide ? Math.min((vw - side - 420 - 2 * bz) / 320, (vh - 32 - 2 * bz) / 406) : Math.min((vw - 24 - 2 * bz) / 320, (vh * 0.8 - 2 * bz) / 406);
    const k = Math.max(0.4, Math.min(k0, 2)), kk = duStep(k); // (the frame's steps, setUnit: the original drew this window on the same screen as the game)
    ts.classList.toggle('dd-wide', wide); fr.style.setProperty('--du', kk + 'px'); fr.style.padding = bz + 'px';
    doNarrow(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(doNarrow);
  };
  ts.classList.add('dd-wel'); ts.prepend(fr); fit();
  if (!ts._ddFit) { ts._ddFit = true; window.addEventListener('resize', () => { const f = ts.querySelector('.dd-startframe'); if (f && f._fit) f._fit(); }); }
  fr._fit = fit;
}
// Name a Star: NameStarBox (49 x 16 cells, 392 x 224), the window procedure FUN_a000_fa92: its words (cell 1, 1, six lines: the sentence, the rule and the hint, a blank
// line between), picture 3500 painted in item 999 (cell 1, 8, 10 x 5), "New Star Name:" at cell 12, 9, the edit field (item 100, cell 27, 9, 8 wide, at most 7 letters:
// message 0x4c with 7 on opening) and OK at cell 25, 11; no Cancel (OK with the field blank names no star, as its hint says). A taken name brings the program's alert
// 3340 ("Sorry, there's already a star named ...") through FUN_3000_8395; here the alert box with those words.
function nameStarDos(f, o) {
  const a = window.HOAPI, NS = o.NS, wrap = (t, n) => { const out = []; let line = ''; String(t).split(' ').forEach(w => { if (line && (line + ' ' + w).length > n) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }); out.push(line); return out; };
  const decline = f.querySelector('button[type=button]');
  f.addEventListener('submit', (e) => { if (!o.inp.value.trim() && decline) { e.preventDefault(); e.stopImmediatePropagation(); decline.click(); } }, true);
  new MutationObserver(() => { const t = o.err.textContent; if (t) { o.err.textContent = ''; alertDos([t], [{ label: 'OK', def: true, fn: () => o.inp.focus() }]); } }).observe(o.err, { childList: true, characterData: true, subtree: true });
  // (the words fill the item's 45 columns; the template breaks the hint after "click", as a 40-column wrap does)
  const lines = [...wrap(NS.text, 45), '', ...(NS.rule ? [...wrap(NS.rule, 45), ''] : []), ...(NS.hint ? wrap(NS.hint, 40) : [])];
  f.innerHTML = ''; f.className = 'dd'; f.style.width = du(392); f.style.height = du(224);
  o.inp.className = 'dd-field'; blockCaret(o.inp); o.inp.setAttribute('spellcheck', 'false'); const [fl, ft] = cell(27, 9); dAt(o.inp, fl, ft, 64, 14);
  o.err.style.display = 'none';
  const ok = tplButton(NS.ok || 'OK', 25, 11, 8, null, { hot: 0, def: true }); ok.type = 'submit';
  [...tplText(lines, 1, 1), tplPic('d3500', 1, 8, 10, 5), ...tplText([NS.label || 'New Star Name:'], 12, 9), o.inp, o.err, ok].forEach(k => k && f.append(k));
  setTimeout(() => { placeDos(f.closest('.win'), 392, 224); o.inp.focus(); }, 0);
  return 'dosw';
}
// The PC speaker's beep (FUN_1000_ba60): a square wave at 1193182 / 0x2E9C Hz for one tick of the timer (65536 / 1193182 s)
let pcCtx = null;
function pcSpeakerBeep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    pcCtx = pcCtx || new C(); if (pcCtx.state === 'suspended') pcCtx.resume();
    const t = pcCtx.currentTime, o = pcCtx.createOscillator(), g = pcCtx.createGain();
    o.type = 'square'; o.frequency.value = 1193182 / 0x2E9C; g.gain.value = 0.15;
    o.connect(g); g.connect(pcCtx.destination); o.start(t); o.stop(t + 65536 / 1193182);
  } catch (e) {}
}
// A click on a row of the Reports window (FUN_b000_7742, then FUN_b000_78d9; read 3 Dec 2026): the row is inverted and held so at least 5 timer
// ticks (about 0.27 s), put back, and the report's star selected (FUN_b000_87fb, FUN_2000_8f73); a win's or a loss's report then opens its box
// (FUN_b000_88b3, which also opens a battle's replay for 1009 and 1033 to 1035, and About for the two credits, 1000 and 1001: read from the bytes 25 Dec 2026,
// Ghidra had failed on it; the Windows program's FUN_10c0_12de the same). The window stays up. The Windows program's Reports window
// does the same (REPORTWNDDLGPROC 10c0:0042, its WM_LBUTTONDOWN at 10c0:04e9 and WM_LBUTTONUP at 10c0:05d4: InvertRect, 5 ticks, FUN_10c0_1222's
// star selected, FUN_10c0_12de; a click below the rows the click sound).
function repClickDos(row, m) {
  const a = window.HOAPI; if (row.classList.contains('dd-inv')) return;
  row.classList.add('dd-inv');
  // (the new year's report, kind 1010, plays -1, the click, in both programs: FUN_b000_88b3 and FUN_10c0_12de with their second argument 1)
  setTimeout(() => { row.classList.remove('dd-inv'); if (!a.G) return; const w = window.HO.rules(a.G).welcome;
    if (Array.isArray(w) && w.some(x => x[0] === m.text)) { if (frameOn()) aboutDos(); else a.openAbout(); return; }
    if (window.HO.report20Kind && HO.report20Kind(m.text) === 1010 && a.Sound) a.Sound.play(1000);
    a.reportAction(m); }, 275);
}
// Window, Reports: the program's report window (ReportBox, its template: 41 x 9 cells, 328 x 126; read 6 Dec 2026 and as captured, v20dos-orig-reports.png): the teal
// title bar over the frame's top, 8 in from each side and 14 high, the reports below it to the scroll bar (each its picture and its sentence, 32 high), the scroll
// bar the template's one item (class 20 at cell 38, 0, 7 high: 8 x 98 at 312, 14)
const winPane = (id) => winOn() && !!window.HOWIN31 && !!window.HOWIN31.frame && window.HOWIN31.frame.toggle(id); // (the Windows look's own two windows: put away or brought back)
function reportsDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, p = a.me(), rs = H.rules(g);
  const old = rs.reportHistory ? (p.reportLog || []) : [], ms = old.concat(p.inbox || []);
  const box = dListBox(307, 107, 5, 14); box.classList.add('dd-reports'); box.style.padding = '0';
  if (!ms.length) box.append(a.el('div', { class: 'dd-rep' }, a.el('span', { class: 'cap' }, tx('No reports this turn.'))));
  ms.forEach((m, i) => { const t = a.el('span', { class: 'cap', translate: 'no' }); t.append(a.degText(H.say(g, m.text)));
    const row = a.el('div', { class: 'dd-rep', 'data-now': i === old.length ? '1' : null, tabindex: 0, role: 'option', onclick: () => repClickDos(row, m),
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); repClickDos(row, m); } } }, a.msgIconEl(m), t);
    box.append(row); });
  box.addEventListener('click', (e) => { if (e.target === box && a.Sound) a.Sound.play(1000); }); // (below the last row: FUN_b000_7742's -1, the click)
  const d = dDialog(328, 126, 'Reports', [box], 'Reports'); let vs = vScroll(box, 312, 14, 98); d.append(vs);
  // (the program's Reports window has a teal title bar like the main window's, and at its left the control-menu box of three bars: its System Menu, sysMenuDos)
  const tb = d.querySelector('.dd-title');
  if (tb) {
    tb.classList.add('teal'); dAt(tb, 8, 0, 312, 14); tb.style.lineHeight = du(16); tb.style.overflow = 'hidden'; // (the words' ink 2 to 12 down, as captured)
    sysMenuDos(d, tb, { minW: 160, minH: 70, resize: (w, h) => { box.style.width = du(w - 21); box.style.height = du(h - 19); vs.remove(); vs = vScroll(box, w - 16, 14, h - 28); d.append(vs); tb.style.width = du(w - 16); } });
  }
  const now = box.querySelector('[data-now]'); if (now) box.scrollTop = now.offsetTop - box.offsetTop;
  return true;
}
// The System Menu of a window with a control-menu box (the Reports window; FUN_b000_ea30, its window procedure, sets the menu "System Menu" at 49c5:1362 when the
// window is made: "~Move" (ID_SYSMOVE, 0x46), "~Size" (ID_SYSSIZE, 0x47), a rule, "~Close" (ID_SYSCLOSE, 0x48)). A click on the box opens it (FUN_1000_db96: a press on
// the title row's third column sends the window the key Alt+Space, which opens it; Alt+Space opens it from the keyboard too). The commands (FUN_3000_054d):
// - Move: the pointer goes to the window's top left corner and the window follows it; Size: the same with its bottom right corner. A press on the title bar starts
//   a Move and a press on the bottom right cell a Size as well (FUN_3000_0a6a). The tracking (FUN_3000_03f3) goes by whole screen cells (8 x 14 pixels): the
//   arrow keys move the corner a cell, Return ends it, Escape gives it up (FUN_3000_154f: no position is put back, so the window has not moved while it is
//   tracked: an outline is moved and the window goes there at the end); the corner stays on the 80 x 34-cell screen;
// - Close closes the window (message 8).
// Mouse and touch the same: after Move or Size the outline follows the pointer (or the finger, from where it touches) and the release puts the window there.
// THE REMAKE'S OWN: the menu's look is the menu bar's drop-down (the program's menus: grey, red letters, the green bar), and the smallest size (20 x 5 cells).
function sysMenuDos(d, tb, o) {
  const a = window.HOAPI, win = d.closest('.win'); if (!win) return;
  const sz = { w: o.w || 328, h: o.h || 126 }; sz.x = 8 * Math.floor((80 - Math.round(sz.w / 8)) / 2); sz.y = 14 * Math.floor((34 - Math.round(sz.h / 14)) / 2);
  const put = () => { win.style.transform = `translate(${du(sz.x - (640 - sz.w) / 2)}, ${du(sz.y - (476 - sz.h) / 2)})`; };
  const sb = a.el('button', { type: 'button', class: 'dd-sysbox', 'aria-label': 'System Menu', 'aria-haspopup': 'menu' }); dAt(sb, 5, 0, 13, 14); tb.append(sb); // (its three bars 7 long at 16 to 22 across the window and 3, 6, 9 down: captured)
  let menu = null, track = null;
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; sb.setAttribute('aria-expanded', 'false'); } };
  const openMenu = () => {
    if (menu) { closeMenu(); return; }
    const items = [['Move', 0, () => startTrack('move')], ['Size', 0, () => startTrack('size')], '-', ['Close', 0, () => a.closeModal()]];
    menu = a.el('div', { class: 'dd-sysmenu', role: 'menu', 'aria-label': 'System Menu' });
    items.forEach(it => {
      if (it === '-') { menu.append(a.el('div', { class: 'dd-sysrule', role: 'separator' })); return; }
      const w = tx(it[0]), b = a.el('button', { type: 'button', role: 'menuitem', translate: 'no', onclick: (e) => { e.stopPropagation(); closeMenu(); it[2](); } }, a.el('span', { class: 'mhot' }, w[0]), w.slice(1));
      menu.append(b);
    });
    menu.addEventListener('keydown', (e) => {
      const bs = [...menu.querySelectorAll('button')], i = bs.indexOf(document.activeElement), k = e.key.toLowerCase();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(); sb.focus(); }
      else if (k.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) { const b = bs.find(x => x.textContent.trim()[0].toLowerCase() === k); if (b) { e.preventDefault(); b.click(); } }
    });
    dAt(menu, 13, 14); d.append(menu); // (just under the title bar) sb.setAttribute('aria-expanded', 'true');
    const f = menu.querySelector('button'); if (f) f.focus();
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (menu && !menu.contains(e.target) && e.target !== sb) closeMenu(); if (!menu) document.removeEventListener('pointerdown', off, true); }, true), 0);
  };
  sb.addEventListener('click', (e) => { e.stopPropagation(); openMenu(); });
  // the tracking: an outline in the program's cells, the window put where it ends
  function startTrack(kind, ev) {
    if (track) return;
    const k = () => d.getBoundingClientRect().width / sz.w; // (CSS pixels per program pixel)
    const ol = a.el('div', { class: 'dd-track', 'aria-hidden': 'true' }), t = { kind, x: sz.x, y: sz.y, w: sz.w, h: sz.h, anchor: null, base: null };
    const draw = () => { dAt(ol, t.x - sz.x, t.y - sz.y, t.w, t.h); };
    const cellX = (v) => Math.round(v / 8) * 8, cellY = (v) => Math.round(v / 14) * 14;
    const clamp = () => {
      if (kind === 'move') { t.x = Math.max(0, Math.min(632, t.x)); t.y = Math.max(0, Math.min(462, t.y)); }
      else { t.w = Math.max(o.minW, Math.min(640 - t.x, t.w)); t.h = Math.max(o.minH, Math.min(476 - t.y, t.h)); }
    };
    const at = (cx, cy) => {
      if (!t.anchor) { t.anchor = [cx, cy]; t.base = [t.x, t.y, t.w, t.h]; return; }
      const dx = cellX((cx - t.anchor[0]) / k()), dy = cellY((cy - t.anchor[1]) / k());
      if (kind === 'move') { t.x = t.base[0] + dx; t.y = t.base[1] + dy; } else { t.w = t.base[2] + dx; t.h = t.base[3] + dy; }
      clamp(); draw();
    };
    const end = (ok) => {
      track = null; ol.remove(); layer.remove(); document.removeEventListener('keydown', key, true);
      // (the click that ends it is the window's, not the map's under it)
      const eat = (e) => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', eat, true); setTimeout(() => window.removeEventListener('click', eat, true), 0);
      if (!ok) return;
      if (kind === 'size' && (t.w !== sz.w || t.h !== sz.h)) { sz.w = t.w; sz.h = t.h; d.style.width = du(sz.w); d.style.height = du(sz.h); o.resize(sz.w, sz.h); }
      sz.x = t.x; sz.y = t.y; put();
    };
    const key = (e) => {
      const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
      if (step) { e.preventDefault(); e.stopPropagation(); if (kind === 'move') { t.x += step[0]; t.y += step[1]; } else { t.w += step[0]; t.h += step[1]; } t.anchor = null; clamp(); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); end(true); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); }
    };
    // (a layer over the page takes the pointer while the window is tracked: a mouse moves the outline as it moves and a click puts the window there; a finger drags it)
    const layer = a.el('div', { class: 'dd-tracklayer', 'aria-hidden': 'true' });
    layer.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!t.anchor || e.pointerType !== 'mouse') { t.anchor = null; at(e.clientX, e.clientY); } try { layer.setPointerCapture(e.pointerId); } catch (x) {} t.down = true; });
    layer.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || t.down) at(e.clientX, e.clientY); });
    layer.addEventListener('pointerup', (e) => { if (t.down || e.pointerType === 'mouse') { at(e.clientX, e.clientY); end(true); } });
    track = t; draw(); d.append(ol); document.body.append(layer); document.addEventListener('keydown', key, true);
    if (ev) { t.anchor = null; at(ev.clientX, ev.clientY); t.down = true; try { layer.setPointerCapture(ev.pointerId); } catch (x) {} }
  }
  // a press on the title bar moves the window, on the bottom right cell sizes it (FUN_3000_0a6a)
  tb.addEventListener('pointerdown', (e) => { if (e.button || e.target === sb) return; e.preventDefault(); startTrack('move', e); });
  tb.addEventListener('click', () => {}); // (a listener the browser counts, so a finger near the title bar is taken as the title bar's and not moved onto the list below)
  const grip = a.el('div', { class: 'dd-grip', 'aria-hidden': 'true' }); d.append(grip);
  const placeGrip = () => dAt(grip, sz.w - 8, sz.h - 14, 8, 14); placeGrip();
  const r0 = o.resize; o.resize = (w, h) => { r0(w, h); placeGrip(); };
  grip.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); startTrack('size', e); }); grip.addEventListener('click', () => {});
  d.addEventListener('keydown', (e) => { if (e.altKey && (e.key === ' ' || e.code === 'Space')) { e.preventDefault(); openMenu(); } });
  put();
}

// the program's screen before a game is in it: the title and menu bars, the left column white, the map black with its scroll bars
function stageDos() {
  const el = window.HOAPI.el, stage = el('div', { class: 'dd-stage', 'aria-hidden': 'false' });
  const bar = (cls, l, t, w, h, txt) => { const e = dAt(el('div', { class: cls, 'aria-hidden': 'true' }), l, t, w, h); if (txt) e.append(txt); return e; };
  const menus = el('span', null); ['File', 'Options', 'Ships', 'Galaxy', 'Window'].forEach((m) => { const w = tx(m); menus.append(el('b', null, w.charAt(0)), w.slice(1), '  '); });
  stage.append(bar('dd-st-title', 0, 0, 640, 15, tx('Spaceward Ho!')), bar('dd-st-menu', 0, 15, 640, 13, menus), bar('dd-st-left', 0, 28, 240, 448), bar('dd-st-map', 240, 28, 400, 448),
    bar('dd-st-vbar', 624, 28, 16, 432), bar('dd-st-hbar', 240, 460, 400, 16));
  return stage;
}
// "Please Identify Yourself:" whenever the program asks who is playing (T.identify: askWho, js/skins/classic/ui.js; o: { name, nameMax, pwMax, ok(name, password) -> true
// closes, cancel() }): Player Entry over the empty screen (tried in DOS 2.0 and Windows 2.0, 24 Dec 2026). Both fields empty, OK dim until a name is typed, the letters of the
// password showing; after an alert both are empty again. Info... shows the Game Info window, and its OK puts the name chosen there in Player Name: DOS has the first person chosen
// as it opens, Windows nobody. (Info... answers its click only: Alt+I does nothing in either.)
function identifyDos(o) {
  const a = window.HOAPI, el = a.el, W = window.HOWIN31, win31 = winOn() && W && W.templates;
  const back = el('div', { class: 'scrim loginbox', onkeydown: (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (info) info(); else no(); } } });
  back.style.background = '#000';
  let info = null; const no = () => { back.remove(); o.cancel(); };
  if (win31) {
    const box = el('div', { class: 'win w31dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Spaceward Ho! Player Entry' }), over = el('div', { class: 'scrim' }); over.style.background = 'transparent';
    const empty = () => { for (const k of ['100', '101']) dlg.get(k).value = ''; dlg.get('1').disabled = true; dlg.get('100').focus(); };
    const dlg = W.build(25, { title: 'Spaceward Ho! Player Entry', label: 'Spaceward Ho! Player Entry', close: no,
      text: { '#5': 'Please Identify Yourself:', '#6': 'Player Password:', '#7': 'Player Name:', 100: '', 101: '', 2: 'Cancel', 1: 'OK', 102: 'Info...' },
      on: { 100: (v, d) => { d.get('1').disabled = !String(v).trim(); }, 2: no, 1: (_, d) => { if (o.ok(d.value(100), d.value(101))) back.remove(); else a.afterAlert(back, empty); }, 102: () => {
        const at = back.getBoundingClientRect(), r = dlg.el.getBoundingClientRect(), wu = parseFloat(dlg.el.style.getPropertyValue('--wu')) || 1;
        info = () => { const n = g.el.querySelector('[data-w31="101"] [aria-selected="true"]'); info = null; over.remove(); if (n) { dlg.get('100').value = n.textContent; dlg.get('1').disabled = false; } dlg.get('100').focus(); };
        const g = W.gameInfoBox(() => info && info()), iw = el('div', { class: 'win w31dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'GameInfo' }, g.el); over.textContent = ''; over.append(iw); back.append(over);
        over.style.display = 'block'; iw.style.position = 'absolute'; iw.style.margin = '0'; iw.style.left = (r.left - at.left + 36 * wu) + 'px'; iw.style.top = (r.top - at.top + 32 * wu) + 'px'; W.centre(g.el); g.focus(); // (36, 32 from it: captured)
      } } });
    box.append(dlg.el); back.append(box); document.body.append(back); dlg.get('100').value = o.name; dlg.get('1').disabled = !o.name; dlg.get('100').maxLength = o.nameMax; dlg.get('101').maxLength = o.pwMax; W.centre(dlg.el); setTimeout(() => dlg.get('100').focus(), 0);
    return true;
  }
  const stage = stageDos(), hold = el('div', { class: 'win dosw', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Spaceward Ho! Player Entry' }, stage); back.append(hold); document.body.append(back);
  const put = (w, h, l, t, title, kids) => { const d = el('div', { class: 'dd', role: 'group', 'aria-label': title }); d.style.width = du(w); d.style.height = du(h); d.append(dAt(el('div', { class: 'dd-title', translate: 'no' }, title), 5, 5, w - 10, 20), ...kids);
    const cur = stage.querySelector(':scope > .dd'); if (cur) cur.remove(); stage.append(dAt(d, l, t, w, h)); requestAnimationFrame(() => centreTitle(d.querySelector('.dd-title'), w)); };
  const entry = (name, pw) => { const E = entryDos(o.nameMax, o.pwMax, name, pw, no, (n, p) => { if (o.ok(n, p)) back.remove(); else a.afterAlert(back, () => entry('', ''), stage.querySelector(':scope > .dd')); }, (n, p) => {
    const I = infoKids(); info = () => { info = null; entry(I.chosen() || n, p); };
    put(408, 336, 112, 70, tx('Game Info'), [...I.kids, tplButton('OK', 11, 18, 5, () => info && info(), { hot: 0 })]); I.box.focus(); });
    put(304, 182, 168, 140, 'Spaceward Ho! Player Entry', E.kids); setTimeout(() => E.name.focus(), 0); };
  entry(o.name, '');
  return true;
}
// Player Entry's items (its places: playerEntryDos)
function entryDos(nameMax, pwMax, name, pw, cancel, go, info) {
  const ok = dButton('OK', 112, 140, 72, 28, () => { if (name.trim()) go(name, pw); }, { hot: 0 }), inf = dButton('Info...', 200, 140, 72, 28, () => info && info(name, pw), { hot: 0 }); // (plain, as the program's: no default edge, v20dos-orig-playerentry and -playerentry-name)
  ok.disabled = !name.trim(); inf.disabled = !info;
  const nf = dField(40, 70, 216, 14, name, nameMax, (v) => { name = v; ok.disabled = !v.trim(); }, 'Player Name'), pf = dField(40, 112, 216, 14, pw, pwMax, (v) => { pw = v; }, 'Player Password');
  [nf, pf].forEach(i => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!ok.disabled) ok.click(); } }));
  return { name: nf, kids: [dText(tx('Please Identify Yourself:'), 40, 29), dText(tx('Player Name:'), 40, 57, { hot: tx('Player Name:') === 'Player Name:' ? 7 : 0 }), nf, dText(tx('Player Password:'), 40, 99, { hot: tx('Player Password:') === 'Player Password:' ? 7 : 0 }), pf, dButton('Cancel', 24, 140, 72, 28, cancel, { hot: 0 }), ok, inf] };
}
// The Game Info window (DOS GameInfoDlgBox, FUN_b000_562b; Windows template 13 GAMEINFO, GAMEINFODLGPROC 1108:1dda), opened in both programs by the Player Entry
// window's Info... button. Both build the sentence the same way (read in the code): the galaxy's size, density and style (string ids 0x415, 0x40b, 0x40d plus the
// game's own), "%d %s" of the computer players' count and intelligence (0x412 plus), or "no", then " computer player" and "s" unless there is one, "human" and "s"
// unless there is one; DOS writes it "This game contains a\n%s, %s, %s\ngalaxy with %d %s and\n%s.\n\nThe current year is %d.", Windows "This is a %s, %s, %s galaxy
// with %d %s and %s.\n\nThe current year is %d." (the static wraps it). Then the human players' names in a list. THE REMAKE'S OWN: the remake has no Player Entry
// window, so Game Info opens from the Window menu (its last item); a double click on a name, which in the programs fills in Player Entry's name, does nothing.
const SIZEW = { small: 'Small', medium: 'Medium', large: 'Large', xl: 'Extra Large', huge: 'Humongous' }, DENSW = { dense: 'Dense', sparse: 'Sparse', normal: 'Dense' },
  SHAPEW = { circle: 'Circle', random: 'Random', ring: 'Ring', spiral: 'Spiral', grid: 'Grid' }, IQW = { dumb: 'Dumb', average: 'Average', smart: 'Smart' };
function gameInfo(win) {
  const a = window.HOAPI, g = a.G, o = g.opts || {}, hum = g.players.filter(p => p.human), comp = g.players.filter(p => !p.human), nc = comp.length, nh = hum.length;
  const iq = IQW[o.iq] || IQW[(comp[0] || {}).iq] || 'Average';
  const cw = nc === 0 ? tx('no computer players') : a.tl(nc === 1 ? '%d %s computer player' : '%d %s computer players', nc, tx(iq));
  const hw = tx(nh === 1 ? 'human' : 'humans');
  const t = a.tl(win ? 'This is a %s, %s, %s galaxy with %d %s and %s.\n\nThe current year is %d.' : 'This game contains a\n%s, %s, %s\ngalaxy with %d %s and\n%s.\n\nThe current year is %d.',
    tx(SIZEW[o.size] || 'Medium'), tx(DENSW[o.density] || 'Dense'), tx(SHAPEW[o.shape] || 'Random'), nh, hw, cw, g.year);
  return { text: t, names: hum.map(p => p.name) };
}
// DOS: GameInfoDlgBox, 51 x 24 cells (408 x 336): the picture 3520 at cell 1, 1 (painted at its corner), the words at 1, 10, "Human Players:" at 28, 1, the list at 29, 3
// (18 x 15 cells), OK at 11, 18 (the template's cells; the mascot on white at 51, 40 and the plain OK as the program shows them, 24 Dec 2026)
function infoKids() {
  const a = window.HOAPI, I = gameInfo(false), im = a.IMG['dos:d3520'], [lx, ly] = cell(29, 3), box = dListBox(8 * 18, 14 * 15, lx, ly); box.setAttribute('aria-label', tx('Human Players:'));
  let at = 0; const rows = I.names.map((n, i) => a.el('div', { class: 'dd-row', role: 'option', translate: 'no', onclick: () => pick(i) }, n)), pick = (i) => { at = Math.max(0, Math.min(rows.length - 1, i)); rows.forEach((r, k) => { r.classList.toggle('sel', k === at); r.setAttribute('aria-selected', String(k === at)); }); };
  box.append(...rows); pick(0); box.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(at + d); } }); // (the first is chosen as it opens: seen, 24 Dec 2026)
  return { box, chosen: () => I.names[at], kids: [...(im ? [dAt(a.el('img', { src: im.src, alt: '', style: 'image-rendering:pixelated' }), 51, 40, 74, 74)] : []), ...tplText(I.text.split('\n'), 1, 10), ...tplText([tx('Human Players:')], 28, 1), box] };
}
function gameInfoDos() {
  const a = window.HOAPI; if (!a.G) return false;
  dDialog(408, 336, tx('Game Info'), [...infoKids().kids, tplButton('OK', 11, 18, 5, () => a.closeModal(), { hot: 0 })], tx('Game Info'));
  return true;
}

// Ships, Organize Ships: the program's Organize Fleets window (OrgFleetsBox, 57 x 23 cells, 456 x 322; FUN_b000_d170, read 6 Dec 2026, as WINHO.EXE's ORGFLEETSDLGPROC):
// twelve places for piles (a count each, the words at 0x8674), 4 a column 45 apart, the columns 136 apart (Windows: 135), each 136 x 40 from the picture item's
// corner (25, 71), its count right-aligned to 16 and the design's picture at 16 (FUN_b000_cfa1). At the opening the star's fleets of the chosen fleet's design fill
// places 0-10 in order, and any more all go into place 11 (case 5). A press on a place with ships picks it up; the release on another place (an empty one too) moves
// one ship there, or the whole pile with Shift (key flag 4); a press on an empty place or outside them plays the click, a release outside them does nothing
// (case 0x2e). Group All (b000:d584) puts all in place 0; Divide All (d5b9) gives places 0-10 each max(1, total / 12) while ships are left and place 11 the rest;
// OK (d644) gives the fleets the places' counts in order, ends the emptied ones and makes new fleets for the rest. Captured with two piles
// (v20dos-orig-organize.png); five piles, the fifth atop the second column, captured 6 Dec 2026 (v20dos-orig-organize-5piles.png). THE REMAKE'S: a tap on a pile and a tap on
// another place does what the drag does (touch); the picked pile's dotted outline (the program draws the picture with its selected flag, FUN_1000_3f25, not read).
function organizeDos(sid) {
  const a = window.HOAPI, H = window.HO, g = a.G, f0 = (a.curFleet && a.curFleet()) || g.fleets.find(f => f.owner === a.ME && f.star === sid && f.to == null && !f.sat);
  if (!f0 || f0.star !== sid || Object.keys(f0.ships).length !== 1) return false;
  const did = +Object.keys(f0.ships)[0], d = H.getDesign(g, a.ME, did);
  const fleets = a.fleetOrder(g.fleets.filter(f => f.owner === a.ME && f.star === sid && f.to == null && Object.keys(f.ships).length === 1 && +Object.keys(f.ships)[0] === did));
  // (piles 0-11 are the places; a fleet past the eleventh is a pile of its own with n 0, its ships counted in place 11, so OK can take them from it)
  const piles = Array.from({ length: 12 }, () => ({ f: null, n: 0 })); let sel = null, dlg = null;
  fleets.forEach((f, k) => { if (k < 11) piles[k] = { f, n: f.ships[did] }; else { if (!piles[11].f) piles[11].f = f; else piles.push({ f, n: 0 }); piles[11].n += f.ships[did]; } });
  const frame = a.el('div', { class: 'dd-orgframe', 'aria-hidden': 'true' }); dAt(frame, 19, 63, 418, 197);
  const area = a.el('div', { class: 'dd-piles', role: 'listbox', 'aria-label': 'Piles', tabindex: 0 }); dAt(area, 25, 71, 408, 182);
  const at = (e) => { const r = area.getBoundingClientRect(), k = r.width / 408, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; if (x < 0 || y < 0) return -1; const c = Math.floor(x / 136), w = Math.floor(y / 45), i = c * 4 + w; return w < 4 && i < 12 ? i : -1; };
  const click = () => { if (a.Sound) a.Sound.play(1000); };
  function show() {
    area.textContent = '';
    piles.slice(0, 12).forEach((p, i) => { if (!p.n) return;
      const pl = a.el('div', { class: 'dd-pile' + (sel && sel.pile === i ? ' sel' : ''), role: 'option', translate: 'no' }); dAt(pl, 136 * Math.floor(i / 4), 45 * (i % 4), 136, 40);
      const n = a.el('span', { class: 'n' }, String(p.n)); dAt(n, 1, 13, 16, 14); /* (Chicago 12, its ink ending 13 in and 23 down, as captured) */ const pic = smallPic(d); dAt(pic, 16, 0, 120, 40); /* (the small cells, as in the program: until 1 Jan 2027 the big picture made small, 4 wider, into the next number) */
      pl.append(n, pic); area.append(pl); });
  }
  let down = null;
  area.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = at(e); down = i; if (sel && sel.pile !== i) return; if (i >= 0 && piles[i].n) { sel = { pile: i, all: e.shiftKey }; show(); } else if (!sel) click(); });
  area.addEventListener('pointerup', (e) => { const i = at(e), dn = down; down = null; if (!sel) return; if (i === sel.pile && dn === i) return; const from = piles[sel.pile], n = sel.all ? from.n : 1; if (i >= 0 && i !== sel.pile) { from.n -= n; piles[i].n += n; } sel = null; show(); });
  const apply = () => {
    const temps = [];
    for (const p of piles) if (p.f && p.n < p.f.ships[did]) { if (p.n === 0) temps.push(p.f); else { const t = H.splitFleet(g, p.f, { [did]: p.f.ships[did] - p.n }); if (t) temps.push(t); } }
    const take = (need) => { let got = null; while (need > 0 && temps.length) { let t = temps[0]; if (t.ships[did] > need) t = H.splitFleet(g, t, { [did]: need }); else temps.shift(); need -= t.ships[did]; if (got) H.mergeFleets(g, got, t); else got = t; } return got; };
    for (const p of piles) if (p.f && p.n > (p.f.ships[did] || 0)) { const t = take(p.n - p.f.ships[did]); if (t) H.mergeFleets(g, p.f, t); }
    for (const p of piles) if (!p.f && p.n > 0) take(p.n);
    a.closeModal(); a.save(); a.renderPanel(); a.draw();
  };
  const total = () => piles.reduce((x, p) => x + p.n, 0);
  const grp = () => { const t = total(); piles.forEach((p, i) => { p.n = i ? 0 : t; }); sel = null; show(); };
  const dvd = () => { let t = total(); const per = Math.max(1, Math.trunc(t / 12)); piles.forEach(p => { p.n = 0; }); for (let k = 0; k < 11; k++) { piles[k].n = Math.min(per, t); t -= piles[k].n; } piles[11].n = Math.max(0, t); sel = null; show(); };
  dlg = dDialog(456, 322, null, [dText(tx('To Organize Fleets:'), 24, 14), dText('♦ ' + tx('Click and drag fleets into desired number of piles'), 24, 28), dText('♦ ' + tx('Shift-Click selects an entire pile'), 24, 42), frame, area,
    dButton('Group All', 33, 281, 94, 25, grp, { hot: 0 }), dButton('Divide All', 145, 281, 102, 25, dvd, { hot: 0 }), dButton('Cancel', 272, 281, 71, 25, () => a.closeModal(), { hot: 0 }), dButton('OK', 361, 281, 70, 25, apply, { hot: 0 })], 'Organize Fleets');
  show(); return true;
}

// Galaxy, Send Message: 417 x 337 (the program's four-step window: who, saying what, about what, which one; the left list holds what is chosen, the right the choices)
// SendMsgBox (52 x 24 cells, 416 x 336; read in DOSHO.EXE's templates 15 Dec 2026): the two lists (cls 8, items at cells 8, 1 and 17, 1, 8 and 32 cells by 18)
// framed as the menus and the Class list are (a black line 3 in, 7 down and 6 up inside the item, its sides 2 wide), their cells (cls 21) 6 x 4 cells each from
// cell 9, 2 and 18, 2, 48 x 56, in a black line with its corner pixels cut (v20dos-orig-sendmsg.png)
function dCells(l, t, w, h, cols) {
  const a = window.HOAPI, box = a.el('div', { class: 'dd-list dd-cls dd-cells', role: 'listbox' }); box.style.padding = '0'; dAt(box, l + 3, t + 7, w - 6, h - 13);
  return { el: box, set(cells) {
    box.textContent = '';
    cells.forEach((c, i) => { const d = dAt(a.el('div', { class: 'dd-cell2' + (c.icon ? ' has' : '') + (c.off ? ' off' : ''), role: 'option', tabindex: c.off ? -1 : 0 }), 3 + (i % cols) * 48, 6 + Math.floor(i / cols) * 56, 48, 56);
      const im = c.icon && a.IMG[c.icon]; if (im) d.append(dAt(a.el('img', { src: im.src, alt: '' }), 7, 6, 32, 32));
      d.append(dAt(a.el('span', { class: 'cap', translate: 'no' }, c.name || ''), 0, c.icon ? 44 : 40, 46, c.icon ? 12 : 14)); if (c.pick) { d.addEventListener('click', c.pick); d.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.pick(); } }); } box.append(d); });
    // (each name centred on a whole pixel, as Build's captions: text-align centre put an odd leftover on a half pixel and greyed the face)
    requestAnimationFrame(() => box.querySelectorAll('.cap').forEach(c => { if (c.scrollHeight > c.clientHeight + 6 && !c.parentNode.classList.contains('has')) { dAt(c, 0, 26, 46, 28); c.style.textAlign = 'center'; return; } const k = c.getBoundingClientRect().width / 46, r = document.createRange(); r.selectNodeContents(c); const tw = r.getBoundingClientRect().width / (k || 1); if (!(tw > 0) || tw > 46) return; c.style.textAlign = 'left'; c.style.paddingLeft = du(Math.floor((46 - tw) / 2)); }));
  } };
}
function chatDos() {
  const a = window.HOAPI, H = window.HO, g = a.G, ME = a.ME, C = H.rules(g).cannedChat; if (!C) return false;
  const tos = C.to(g, ME), ok = tos.filter(o => !o[2]);
  if (!ok.length) { a.toast(H.say(g, H.DATA.alerts[6] || 'There is no one else to send something to.')); return true; }
  const PR = ['Send Message To Who?', 'Saying What?', 'About What?', 'Which One?'];
  const hat = (q) => 'dos:i' + (q.id === ME ? (q.female ? 1500 : 1000) : (q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const pl = (id) => g.players[+id];
  let step = 0; const ch = [null, null, null, null];
  const prompt = dText(tx(PR[0]), 152, 15);
  const left = dCells(72, 28, 64, 252, 1), right = dCells(144, 28, 256, 252, 5);
  const send = tplButton('Send', 35, 20, 8, () => {
    const r = H.sendCanned(g, ME, C.make(g, ME, isNaN(+ch[0].id) ? ch[0].id : +ch[0].id, ch[1].i, [ch[2].i, isNaN(+ch[3].id) ? ch[3].id : +ch[3].id]));
    if (r === 'limit') { a.chatLimitToast(); return; } if (r !== 'ok') return; a.Sound.play(5000); a.closeModal(); a.save();
  }, { hot: 0 });
  const choices = () => {
    if (step === 0) return tos.map(o => ({ id: String(o[0]), name: o[1], icon: pl(o[0]) ? hat(pl(o[0])) : null, off: !!o[2] }));
    if (step === 1) return C.actions.map((x, i) => ({ id: i, i, name: x.label, icon: 'dos:i' + (3000 + i) }));
    if (step === 2) return C.actions[ch[1].i].parts[0][2].map((o, i) => ({ id: i, i, name: o[0], icon: 'dos:i' + (3010 + i), kind: o[1] }));
    // (a star's cell holds the star's picture as the map shows it, the star record's picture word, and its name: a000:ecba for I Own, a000:ee3c for a planet,
    // the same routines as WINHO.EXE's 1070:0fe1 and 113a; I Own's stars in the colony slots' order (js/rules-dos.js colOrder), the others the chosen star then the nearest)
    const kind = ch[2].kind, look = (id) => { const b = ((a.starLook && a.starLook(+id)) || {}).base; return typeof b === 'string' && /^dos:i\d+$/.test(b) ? b : null; };
    const rows = kind === 'owned' ? owned().slice(0, 20).map(s => [s.id, s.name]) : C.list(g, ME, kind, a.UI.sel);
    return rows.map(o => ({ id: String(o[0]), name: o[1], icon: kind === 'players' ? (pl(o[0]) ? hat(pl(o[0])) : null) : look(o[0]), off: !!o[2] }));
  };
  const owned = () => { const p = a.me(), o = (p.colOrder || []).map(id => g.stars[id]).filter(s => s && s.owner === ME); return o.concat(H.colonies(g, ME).filter(s => !o.includes(s))); };
  // The program's bug, kept (as in the Windows look): with more than 20 colonies I Own (a000:ecba) looks past the 20th for the selected star and writes that one
  // cell past the choices' end (0x75c4 + 20 x 24), which is the chosen list's first cell (0x77a4): the "To" cell shows the star. Only the drawing: the message still goes to the player chosen.
  const spill = () => { if (step !== 3 || !ch[2] || ch[2].kind !== 'owned' || !ch[0]) return; const o = owned(); if (o.length <= 20) return;
    const s = o.slice(20).find(x => x.id === a.UI.sel); if (!s) return; const lk = ((a.starLook && a.starLook(s.id)) || {}).base;
    ch[0] = Object.assign({}, ch[0], { name: s.name, icon: typeof lk === 'string' && /^dos:i\d+$/.test(lk) ? lk : null }); };
  const refresh = () => {
    spill();
    prompt.textContent = tx(PR[Math.min(step, 3)]);
    left.set(ch.map((c, i) => c ? { name: c.name, icon: c.icon, pick: () => { for (let k = i; k < 4; k++) ch[k] = null; step = i; refresh(); } } : { name: '' }));
    right.set(step > 3 ? [] : choices().map(c => Object.assign(c, { pick: c.off ? null : () => { ch[step] = { id: c.id, i: c.i, name: c.name, icon: c.icon, kind: c.kind }; step = ch[1] && ch[1].i === 2 && step === 1 ? 2 : step + 1; refresh(); } })));
    send.disabled = !(step > 3); send.classList.toggle('off', send.disabled);
  };
  dDialog(416, 336, null, [dText(tx('Send Message:'), 8, 15), prompt, dText(tx('To:'), 48, 43), dText(tx('Content:'), 8, 99), left.el, right.el, tplButton('Cancel', 22, 20, 8, () => a.closeModal(), { hot: 0 }), send], 'Send Message');
  refresh(); return true;
}
// enemy faces: the Mac skin's 16 hats become the DOS game's planet faces
function faces() {
  const o = {};
  for (let n = 0; n < 20; n++) { o['bad' + n + '_0'] = 'i' + (2000 + n); o['bad' + n + '_1'] = 'i' + (2500 + n); }
  return o;
}
// a skin built on this one (js/skins/amiga, mac3) changes what it needs; its
// hooks can call this skin's own as HOTHEME.base
window.HOTHEME = Object.assign({ base: window.HOTHEME }, window.HOTHEME, window.HOTHEME_OVER || {});
// (Object.assign turns the theme's getters into their values at load: the ones that follow the look as it changes, markerAt, is put back as a getter)
for (const k of ['markerAt', 'lettersPickStars']) { const d = Object.getOwnPropertyDescriptor(window.HOTHEME.base, k); if (d && d.get && !(window.HOTHEME_OVER && k in window.HOTHEME_OVER)) Object.defineProperty(window.HOTHEME, k, d); } // (not menuLayout: js/skins/dos/win31/hook.js patches the one object it gives)
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/dos/win31/hook.js' + (window.HO_BUILD || '') + '"><\/script>'); // the win31 look's own dialogs (js/skins/dos/win31/hook.js)
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/classic/ui.js' + (window.HO_BUILD || '') + '"><\/script>');
})();
