// A saved game of the original Spaceward Ho! 4.0.5, the Mac's (Windows': "WIN", below) (two files: the game, of type 'SH4¤', and "<galaxy> History", 'SH4h', which the program looks for in its own folder) as the same game in the remake, and
// a game of the remake as the two files 4.0.5 opens. File > Open and Import read them from what holds a Mac's files (js/ho-mac-save.js), Export writes them on a disk image;
// tools/ho2-save.js does both from the command line. docs/game-file-20.md, "Mac 4.0.5", has the files; each field here is the one the decompiled routine named beside it uses.
//
// The game is a mail box (OpenMailboxFile @1437fe), big-endian: a header, a place for each player's packet (their record, fleets and view of the stars, packed by the
// program's own LZW: StuffPlayerPacket @14026c), and the galaxy, plain. The History has up to 200 pieces: each player's Graph History (5) and the battles to review (4).
//
// Nothing the files hold may be lost on the way (as js/ho3-save.js): a game read from them keeps them with it. To write it again the kept files are read again, the game then
// and the game now are both put into records, and every field that is the same in the two keeps the file's own bytes.
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const HO = require('./engine.js'); Object.assign(HO.DATA, require('./data.js')); module.exports = make(HO, require('./ho2-save.js'), require('./ho3-save.js')); }
  else root.HO4SAVE = make(root.HO, root.HO2SAVE, root.HO3SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (HO, HO2, HO3) {
'use strict';
const trunc = Math.trunc, TECHS = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'], TYPES = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio'];
const SHAPES = ['circle', 'random', 'ring', 'spiral', 'grid', 'cluster'], SIZES = ['small', 'medium', 'large', 'xl', 'huge'], IQS = ['dumb', 'average', 'smart', 'diabolical'], SKILLS = ['novice', 'beginner', 'normal', 'advanced', 'expert'];
const FLAGS = ['mining', 'pop', 'terra', 'generals', 'recycle']; // (+0x5c, DoSomethingRadical)
const TYPE = 'SH4\xa4', HISTORY = 'SH4h', CREATOR = 'SH4\xc6';
// the mail box: the header, then the places; a record's end before its budget rows, and the lengths of a row, a type, a fleet, a star seen, a report; the galaxy's header, a star in it
const BOX = 0x1c00, TOP = 0x18ee, ROW = 0x18, SHIP = 0x38, FLEET = 0x1c, VIEW = 0x2e, REPORT = 0x30, LOG = 80, GAL = 0x35c, STARS = GAL + 0x6c, STAR = 0x2e, KIND = 0x6c, REPS = 0x7ce;
const PIECES = 0x96c, GRAPH = 0x414, SEATNAMES = ['Everyone', 'Your Allies', 'Your Buddies'], GROUPS = ['all', 'allies', 'buddies'];
// Windows 95's 4.0.5 writes the same mail box, the Mac's way round (WriteMail's FUN_0042fc16, FUN_0042fba2 turn each number), but for the galaxy's own length at +0x354, which it leaves 0; its History is as a PC has it. WIN: the file
// at hand is one of its
let WIN = false; const RS = () => HO.RULESETS[WIN ? '405' : 'mac405'], { Rec, putS, letters } = HO3._;
const ownWay = (v) => WIN ? v << 24 | (v & 0xff00) << 8 | v >>> 8 & 0xff00 | v >>> 24 : v; // (who is out, +0x164: the one number Windows' program writes without turning it round, FUN_00478882; seen in its own file, 24 Dec 2026)
const within = (win, f) => { WIN = win; letters(win); try { return f(); } finally { WIN = false; letters(false); } };
const ofWindows = (b) => { const h = view(b), go = b.length > BOX && h.getInt16(0) === 0x195 ? h.getInt32(0x178) : 0; return go >= BOX && go + GAL <= b.length && h.getInt32(go + 0x354) === 0; };
// Each program opens the other's galaxy file as it is, but not its History: CreateAndOrOpenHistoryFile (Mac @1408dc, Windows FUN_00484a42) compares the History's first long with the galaxy's number, its own way round,
// and begins an empty one when they differ. So the History tells which program kept the game last, whichever began it. orderOf(the galaxy file, a History) -> 'win', 'mac', or null (another game's)
const orderOf = (b, hist) => { if (!hist || hist.length < PIECES) return null; const id = view(b).getUint32(0x1b6), d = view(hist); return d.getUint32(0) === id ? 'mac' : d.getUint32(0, true) === id ? 'win' : null; };
// the History the other program's way round (the patch's crossHistory: js/ho-mac-save.js cross)
function turnHistory(hist, toWin) {
  const d = view(hist), n = d.getInt16(8, !toWin), L = []; for (let k = 0; k < n; k++) { const o = 12 + 12 * k, [kind, id] = [0, 2].map(q => d.getInt16(o + q, !toWin)), [from, len] = [4, 8].map(q => d.getInt32(o + q, !toWin)); if (from >= 0 && len >= 0 && from + len <= hist.length) L.push([kind, id, turned(kind, hist.slice(from, from + len), toWin)]); }
  let end = PIECES; const out = new Uint8Array(end + L.reduce((a, e) => a + e[2].length, 0)), w = view(out); w.setInt32(0, d.getInt32(0, !toWin), toWin); w.setInt16(8, L.length, toWin); w.setInt16(10, d.getInt16(10, !toWin), toWin);
  L.forEach(([kind, id, u], i) => { const o = 12 + 12 * i; w.setInt16(o, kind, toWin); w.setInt16(o + 2, id, toWin); w.setInt32(o + 4, end, toWin); w.setInt32(o + 8, u.length, toWin); out.set(u, end); end += u.length; }); w.setInt32(4, end, toWin); return out;
}
const roman = new TextDecoder('macintosh'), ansi = new TextDecoder('windows-1252'), view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength), num = (n) => HO.niceNum(n);
const pstr = (b, o, n) => WIN && b[o] >= n ? ansi.decode(b.slice(o, o + n)).split('\0')[0] /* (a string Windows left as it has it: a first letter under "0" or with an accent, a password of 8 letters; FUN_0042fc82) */ : (WIN ? ansi : roman).decode(b.slice(o + 1, o + 1 + Math.min(b[o], n - 1))), typeOf = (t, M, hp) => t === 2 && (M === -1 || hp === 1) ? 'decoy' /* (its Miniaturization, -1, is put to 0 when its cost is worked out; its 1 hit point tells) */ : TYPES[t] || 'scout', kindNo = (d) => d.type === 'decoy' ? 2 : TYPES.indexOf(d.type);
const bad = () => new Error('not a Spaceward Ho! 4.0.5 saved game');
// a History's battle or graph turned from a PC's way round to the Mac's, or back: words, but for the long ones; a ship type's name is a C string there, a Pascal one here; Windows keeps room for all 60 types, the Mac for those there are
const DUEL = 0x20e, LONGS = [0xf8, 0x100, 0x10c, 0x18c];
function turned(kind, u, toWin) {
  if (kind !== 4) { const o = u.slice(), rev = (a, n) => o.subarray(a, a + n).reverse(); if (kind === 5 && u.length === GRAPH) { rev(0, 2); rev(2, 2); for (let a = 0x3ec; a < GRAPH; a += 4) rev(a, 4); } return o; }
  if (u.length < DUEL) return u.slice();
  const o = new Uint8Array(toWin ? DUEL + 60 * SHIP : u.length), rev = (a, n) => o.subarray(a, a + n).reverse(); o.set(u.subarray(0, o.length));
  for (let a = 0; a < DUEL; a += 2) if (LONGS.includes(a)) { rev(a, 4); a += 2; } else rev(a, 2);
  for (let q = DUEL; q + SHIP <= o.length; q += SHIP) {
    for (const a of [0, 2, 4, 6, 8, 10, 28, 30, 32, 38]) rev(q + a, 2); for (const a of [12, 16, 20, 24, 34]) rev(q + a, 4); const t = u.slice(q + 40, q + SHIP), z = t.indexOf(0), n = toWin ? Math.min(t[0] || 0, 15) : z < 0 ? 15 : Math.min(z, 15);
    o.fill(0, q + 40, q + SHIP); if (toWin) o.set(t.subarray(1, 1 + n), q + 40); else { o[q + 40] = n; o.set(t.subarray(0, n), q + 41); }
  }
  if (toWin) return o; const n = view(o).getInt16(2 * 0xca); return n >= 0 && n < 60 ? o.slice(0, DUEL + SHIP * n) : o;
}

// ---------- the packing of a player's packet (Expand @10abc, Compress @1087e): LZW, 9 to 13 bits a code, the high bits first; 256 ends it ----------
function expand(b, n) {
  let w = 9, lim = 511, next = 0x101, A = 0, nb = 0, i = 0; const pre = [], suf = [], out = [];
  const get = () => { while (nb < w) { if (i > b.length + 4) throw bad(); A = A * 256 + (b[i++] || 0); nb += 8; } const v = Math.floor(A / 2 ** (nb - w)); A -= v * 2 ** (nb - w); nb -= w; return v; };
  const str = (c) => { const s = []; while (c > 255) { if (pre[c] == null) throw bad(); s.push(suf[c]); c = pre[c]; } s.push(c); return s; };
  let old = get(), first = old; if (old > 255) throw bad(); out.push(old);
  for (;;) {
    const c = get(); if (c === 256) break; const s = c < next ? str(c) : [first].concat(str(old)); first = s[s.length - 1]; for (let k = s.length - 1; k >= 0; k--) out.push(s[k]);
    if (next <= lim) { pre[next] = old; suf[next] = first; next++; if (next === lim && w < 13) { w++; lim = (1 << w) - 1; } } old = c; if (out.length > n) throw bad();
  }
  return Uint8Array.from(out);
}
function compress(u) {
  const o = [], T = new Map(); let w = 9, lim = 511, next = 0x101, A = 0, nb = 0, s = u[0];
  const put = (c) => { A = A * 2 ** w + c; nb += w; while (nb >= 8) { o.push(Math.floor(A / 2 ** (nb - 8))); A %= 2 ** (nb - 8); nb -= 8; } };
  for (let i = 1; i < u.length; i++) { const c = u[i], k = s * 256 + c, t = T.get(k); if (t !== undefined) { s = t; continue; } if (next <= lim) T.set(k, next++); put(s); s = c; if (next > lim && w < 13) { w++; lim = (1 << w) - 1; } }
  put(s); if (next === lim) w++; put(256); put(0); put(0); put(0); return Uint8Array.from(o);
}

// ---------- what people typed (docs/405-chat.md) ----------
// The mail box keeps the last 20 lines (HandleSendMessageEvent @1431dc, Windows' FUN_00473854): at +6 the next line's number, at +0xa the number in each of 20 places (0: none yet), and from where +0x16c says (0x600) the places, 0x102 bytes each: who
// wrote it (a word: the player, or 100 and more, before the game began, for who joined first and so on) and the text (Pascal's). Seen in files of both programs, 25 Dec 2026. Windows turns a line into Pascal's kind but for one whose first letter has an
// accent, which stays as it has it, ended by a 0 (FUN_0042fc82). An empty line is a space here (js/chat.js). G.chat405: [{ n, seat, text }], by number
const PLACES = 20, PLACE = 0x102;
function chatOut(box, to) {
  const d = view(box), at = d.getInt32(0x16c), L = []; if (at < 0x60 || at + PLACES * PLACE > box.length) return L;
  for (let k = 0; k < PLACES; k++) {
    const n = d.getInt32(0xa + 4 * k), o = at + PLACE * k, t = o + 2, len = box[t]; if (n <= 0) continue; let end = t; while (end < o + PLACE && box[end]) end++;
    const s = d.getInt16(o), whole = WIN && len > 127 && end - t <= len, left = WIN && len > 127 && !whole ? [...box.slice(t + 1 + len, end)] : null, tail = left && String(left) !== String(RS().typedChat.leftOver(len)) ? { tail: left } : null; /* (js/rules-405.js LEFT) */ L.push(Object.assign({ n, seat: s >= 0 && s < 99 ? to(s) : s, text: (WIN ? ansi : roman).decode(whole ? box.slice(t, end) : box.slice(t + 1, t + 1 + Math.min(len, PLACE - 3))) || ' ' }, tail));
  }
  return L.sort((a, b) => a.n - b.n);
}
// the lines the box hasn't, each put where the program would: the first empty place, else the oldest line's
function chatIn(box, L) {
  const d = view(box), at = d.getInt32(0x16c); let next = d.getInt32(6); const first = next; if (at < 0x60 || at + PLACES * PLACE > box.length) return;
  for (const l of L) {
    if (l.n < first) continue; let k = 0; for (let i = 0; i < PLACES; i++) { const n = d.getInt32(0xa + 4 * i); if (!n) { k = i; break; } if (n < d.getInt32(0xa + 4 * k)) k = i; }
    const o = at + PLACE * k, c = [...(l.text === ' ' ? '' : l.text)].slice(0, 240).map(HO3._.code8); box.fill(0, o, o + PLACE); d.setInt16(o, l.seat); box.set(WIN && c[0] > 127 ? c : [c.length, ...c, ...(WIN && c.length > 127 ? l.tail || RS().typedChat.leftOver(c.length) : [])].slice(0, PLACE - 2), o + 2);
    d.setInt32(0xa + 4 * k, next++); d.setInt32(6, next);
  }
}

// ---------- the files in their pieces ----------
// -> { box, gal, tail, slot, P: [{ rec, fleets, view, raw }], last, battles: Map(number -> bytes), graphs: { player: bytes }, order: [[kind, number]], hist: whether the History was there, cut }
function pieces(b, hist) {
  if (b.length < BOX || view(b).getInt16(0) !== 0x195) throw bad(); const h = view(b), nP = h.getInt16(0x1b2), slot = h.getInt32(0x174), at0 = h.getInt32(0x170), go = h.getInt32(0x178);
  if (nP < 1 || nP > 20 || slot < 0x200 || go < BOX || go + GAL > b.length) throw nP === 0 ? Object.assign(new Error('this game has not begun: its players have not all joined'), { empty: true }) : bad();
  const len = GAL + (h.getInt32(go + 0x354) || h.getUint16(0x80) - GAL), /* (Windows' program leaves the first at 0) */ gal = b.slice(go, go + len), nS = view(gal).getInt16(GAL + 10), P = [], cut = []; if (len < STARS || nS < 1 || STARS + STAR * nS > gal.length || gal[0] !== nP) throw bad();
  for (let i = 0; i < nP; i++) {
    const size = h.getUint16(0x86 + 10 * i), at = at0 + slot * i; if (size < 24 || at + size > b.length) { cut.push(`player ${i}`); continue; }
    const q = view(b.subarray(at, at + size)), [r, f, v, packed] = [4, 8, 12, 16].map(o => q.getInt32(o)), raw = b.slice(at, at + size), u = packed ? expand(raw.subarray(20), packed) : raw.slice(20); if (r < TOP || f < 0 || v < VIEW * nS || u.length < r + f + v) throw bad();
    P[i] = { rec: u.slice(0, r), fleets: u.slice(r, r + f), view: u.slice(r + f, r + f + v), raw };
  }
  const F = { win: WIN, raw: new Map(), box: b.slice(0, BOX), gal, tail: b.length, slot, go, nP, nS, P, last: 0, battles: new Map(), graphs: {}, order: [], hist: !!hist, cut };
  if (hist && hist.length >= PIECES) {
    const d = view(hist), pc = F.win, n = d.getInt16(8, pc); F.last = d.getInt16(10, pc); if (n < 0 || n > 200 || d.getInt32(0, pc) !== view(gal).getInt32(GAL + 2)) { F.other = true; F.hist = false; F.last = 0; } // (another game's History)
    else for (let k = 0; k < n; k++) { const o = 12 + 12 * k, kind = d.getInt16(o, pc), id = d.getInt16(o + 2, pc), from = d.getInt32(o + 4, pc), len = d.getInt32(o + 8, pc); if (from < 0 || len < 0 || from + len > hist.length) { cut.push(`${kind}:${id}`); continue; } let u = hist.slice(from, from + len); if (pc) { F.raw.set(kind + ' ' + id, u); u = turned(kind, u, false); } if (kind === 4) F.battles.set(id, u); else if (kind === 5) F.graphs[id] = u; F.order.push([kind, id, u]); }
  }
  return F;
}

// ---------- the reports (STR# 6040, GetReportString @1507d4): the program's record, 48 bytes, and the remake's own words, both ways ----------
// {S2} the star whose number is the word at +2, {P4} a player (long; {P2}, {P8} words; {Y2} one who is "you" to himself), {W8} {L4} plain numbers, {N4} {M8} a number as LongToNiceString writes
// it (long, word), {Hc} two words, 32768s and the rest (MakeResultMessages), {T8} words of the program's own (Pascal), {G8} {Ca} a gravity ratio, and a star's temperature with the reader's
// home's after it. The remake keeps the reports in Windows 4.0.5's words (js/rules-405.js; the Mac's are put in as they are shown, js/rules-mac405.js MAC_WORDS); the messages have the Mac's.
const quiet = { quiet: true }, own = (icon, o) => Object.assign({ icon }, o), TI = ['m9005', 'm9006', 'm9007', 'm9008', 'm9003'], TL = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'], jump = { sound: 7007 }, rad = { sound: 2000 };
const SAY = ['I want {S2}.', 'You take {S2}.', 'I like {Y2}.', 'I hate {Y2}.', 'I own {S2}.', 'I need money.', 'I need metal.', 'Let’s attack {S2}.', 'Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I like planets that are {G2} and {R8}.', 'I saw {P2} at {S8}!', 'Look at {S2}.'];
const TOLD = ['You told {P4} that you want {S2}.', 'You told {P4} that you don’t want {S2}.', 'You told {P4} that you like {P2}.', 'You told {P4} that you hate {P2}.', 'You told {P4} that you own {S2}.', 'You told {P4} that you need money.', 'You told {P4} that you need metal.',
  'You told {P4}, “Let’s attack {S2}.”', 'You told {P4}, “Thank You!”', 'You told {P4}, “Sorry!”', 'You said “#!$@*$&@•™!” to {P4}.', 'You told {P4} what gravity and temperature you prefer.', 'You told {P4} you saw {P2} at {S8}.', 'You told {P4} all about {S2}.'];
// (Windows': js/rules-405.js canned405)
const SAYW = ['{P4} says, "I want {S2}"', '{P4} says, "You take {S2}"', '{P4} says, "I like {Y2}."', '{P4} says "I hate {Y2}."', '{P4} says, "I own {S2}."', '{P4} says, "I need money."', '{P4} says, "I need metal."', '{P4} says, "Let\'s attack {S2}."', '{P4} says, "Thank you!"',
  '{P4} says, "Sorry!"', '{P4} says , "#!$*@%$&!"', '{P4} says, "I like planets that are {G2} and {R8}."', '{P4} says, "I saw {P2} at {S8}!"', '{P4} says, "Look at {S2}."'];
const TOLDW = ['You told {P4} that you want {S2}.', 'You told {P4} that you don\'t want {S2}.', 'You told {P4} that you like {P2}.', 'You told {P4} that you hate {P2}.', 'You told {P4} that you own {S2}.', 'You told {P4} that you need money.', 'You told {P4} that you need metal.',
  'You told {P4}, "Let\'s attack {S2}."', 'You told {P4}, "Thank You!"', 'You told {P4} "Sorry!"', 'You said "!$@*$&@!" to {P4}.', 'You told {P4} what gravity and temperature you prefer.', 'You told {P4} you saw {P2} at {S8}.', 'You told {P4} all about {S2}.'];
const chatOf = (x) => { const q = x.who(4); return { icon: !q || q.human || q.face == null ? 'm9024' : 'bad' + q.face + '_' + (q.female ? 1 : 0), chat: true, star: undefined }; };
const seen = (x) => { const q = x.star && RS().exploreQuality(x.G, x.p, x.star); return { icon: q === 'good' ? 'm9027' : q === 'mediocre' ? 'm9028' : 'm9029', sound: q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, explore: q }; };
const foe = (x) => (x.who(4) || {}).id, won = (x) => own('p3000', { battle: x.battle(), foe: foe(x), won: true }), lost = (x) => own('m9025', { battle: x.battle(), foe: foe(x), won: false }); // (foe: whose face the report has, whether its battle is still there)
const REPORTS = [
  ...TL.map((t, i) => [1003 + i, `Your ${t} Technology has reached level {W2}.`, own(TI[i], { sound: 2000, tech: TECHS[i] })]),
  [1008, 'Your Radical researchers have just made another wild discovery!', own('m9010', rad)], [1009, 'You have abandoned {S2}.', own('m9013')], [1010, '{S2} has gone nova.', own('m9036')],
  [1011, '{P8} destroyed your colony at {S2}.  You lost {Wa} of your ships. {P8} lost {Wc}.  You lost {He} people.', (x) => own('m9036', { sound: 2001, battle: x.battle(), won: false })],
  [1012, 'Year {W2}.', own('m9024', quiet)], [1013, 'Your colony at {S2} is not receiving sufficient funds to support itself.', own('m9020', { sound: 3002 })],
  [1015, 'Warning: you are terraforming {S2}, a planet that will never become profitable.', own('m9013')], [1016, 'You have completely terraformed {S2}.', own('m9017')],
  [1018, 'Your fleet of {T8} at {S2} has been scrapped for {N4} metal.', own('m9014', { quiet: true, star: undefined })], [1019, 'Your "{T8}" ship type has been scrapped. {W2} of this type scrapped for {N4} metal.', own('m9014', quiet)],
  [1020, 'Your fleet of {T8} disappeared through a wormhole in space and is lost.', own('m9036')], [1021, 'Your {T8} can no longer reach {S2}.', own('m9038')], [1022, 'Your fleet of {T8} has arrived at {S2}.', own('m9038', quiet)],
  [1023, 'Your fleet of {T8} has stopped at {S4} on the way to {S6}.', own('m9038', quiet)], [1024, '{P4}\'s fleet of {T8} has arrived at {S2}.', own('m9038')],
  [1025, 'Your fleet of {T8} has eaten {N4} people while refueling at {S2}.', own('m9021')], [1026, '{P8}\'s fleet of biologicals has eaten {N4} people while refueling at {S2}.', own('m9021')],
  [1028, '{S2} has run out of metal. You should probably abandon it.', own('m9001')], [1027, '{S2} has run out of metal.', own('m9001')], [1029, '{S2} has just become a profitable colony.', own('m9000', { sound: 2000 })],
  [1030, 'It\'s a baby boom! The population at {S2} has started growing quickly.', own('m9023')], [1031, '{S2}\'s population growth rate has slowed.', own('m9030', quiet)],
  [1032, 'You have explored {S2}. Gravity: {G8}. Temp: {Ca}. Metal: {He}.', seen], [1033, '{P4} has explored {S2}. Gravity: {G8}.  Temp: {Ca}.  Metal: {He}.', seen], [1034, 'You have colonized {S2}.', own('m9031', { sound: 7018 })],
  [1035, 'You won a battle at {S2}.  You lost {W8} of your ships.  {P4} lost {Wa}.', won], [1036, 'You lost a battle at {S2}.  You lost {W8} of your ships.  {P4} lost {Wa}.', lost],
  [1037, '{S2} survived an enemy attack from {P8}.  You lost {Wa} of your ships.  {P8} lost {Wc}.  You lost {He} people.', (x) => own('p3000', { battle: x.battle(), won: true })],
  ...[['mac', SAY.map(t => `{P4} says, “${t}”`), TOLD, ''], ['pc', SAYW, TOLDW, '.']].map(([who, S, T, dot]) => [...S.map((t, i) => [1038 + i, t, chatOf, null, who]), [1053, '{P4} says: {T8}' + dot, chatOf, null, who], ...T.map((t, i) => [1054 + i, t, { quiet: true, star: undefined }, null, who]), [1069, 'Your message to {P4}: {T8}' + dot, { quiet: true, star: undefined }, null, who]]).flat(),
  [1070, 'You recovered {N4} metal from the battle at {S2}.', own('m9046', quiet)], [1071, '{N4} metal has fallen onto {S2} from your recent battle.', own('m9046', quiet)], [1072, 'Oh no!  {N4} people were killed when a heavy meteor shower hit {S2}.', own('m9021', { sound: 8000 })],
  [1074, 'You have just been eliminated from the game.', own('p3040', { sound: 2001, big: 'p3040' })], [1073, '{P2} has just been eliminated from the game.', own('m9036', { sound: 7020 })],
  [1076, 'Congratulations!  You won the game.  Game difficulty rating was {L4}.', own('p3030', { sound: 7021, big: 'p3030' })], [1075, '{P2} has just won the game.', (x) => x.p.alive ? own('p3030', { sound: 7021 }) : own('p3040', { sound: 2001 })],
  [1077, 'You are not spending any money on technology research.', own('m9011', quiet)], [1078, 'The meteor shower destroyed your colony at {S2}.', own('m9036', { sound: 8000 })], [1079, 'Oh, no!  All the metal on {S2} has suddenly disappeared.', own('m9001')],
  [1080, 'Uh-oh!  {S2} has started growing and is turning bright red in hue!', own('m9036', quiet)], [1081, '{S2} has just gone supernova.  The planet has been obliterated.', own('m9036', { sound: 7020 })],
  [1082, 'The shock wave from the supernova threw {M8} metal at {S2}, killing {N4} people.', own('m9036', { sound: 8000 })], ...['Range', 'Speed', 'Weapons', 'Shields', 'Miniaturization'].map((t, i) => [1083, `Your ${t} technology just jumped to {L4}.`, own(TI[i], { sound: 2000, tech: TECHS[i] }), i]),
  [1084, 'Eeek!  A nasty computer bug has broken into your game and started wreaking havok!', own('m9010', jump)],
  [1085, '{P2} has offered to ally with you.', own('m9024', { quiet: false, sound: 2000 })], [1086, '{P2} no longer wants to ally with you.', own('m9024', { quiet: false, sound: 5002 })], [1087, 'You have offered to ally with {P2}.', own('m9024', quiet)], [1088, 'You no longer want to ally with {P2}.', own('m9024', quiet)],
  [1089, 'You have formed an alliance with {P2}.', own('m9024', { quiet: false, sound: 5001 })], [1090, 'You alliance with {P2} is gone.', own('m9024', { quiet: false, sound: 2001 })], [1091, '{P2} has offered to be your best buddy.', own('m9024', { quiet: false, sound: 2000 })],
  [1092, '{P2} no longer wants to be your best buddy.  He just wants to be allies.', own('m9024', { quiet: false, sound: 5002 })], [1093, 'You have offered to be best buddies with {P2}.', own('m9024', quiet)], [1094, 'You no longer want to be best buddies with {P2}.  You just want to be allies.', own('m9024', quiet)],
  [1095, 'You are now best buddies with {P2}.', own('m9024', { quiet: false, sound: 5001 })], [1096, 'You best buddy relationship with {P2} is gone.  You\'re only allies now.', own('m9024', { quiet: false, sound: 2001 })],
  [1097, 'The amount of energy emanating from {S2} suggests a big battle just took place.', own('m9025', quiet)],
  [1098, '{P2} has just given you ${N4}.', own('m9048')], [1099, '{P2} has just given you {N4} metal.', own('m9046')], [1100, 'You just gave {P2} ${N4}.', own('m9048', quiet)], [1101, 'You just gave {P2} {N4} metal.', own('m9046', quiet)],
  [1103, '{P4} has just surrendered to {Y2}.', own('m9036', rad)], [1102, '{P2} has just surrendered', own('m9036', rad)], [1104, 'You have just surrendered.', own('p3040', { sound: 2001 })], [1105, 'You have just surrendered to {P2}.', own('p3040', { sound: 2001 })],
  [1106, 'Your mining consortium has just been able to extract an additional {M2} metal from every planet you have.', own('m9046', rad)],
  ...[['Weird weather patterns have allowed astronomers to explore certain far away stars.', 'm9018', 2000], ['Your ship technicians have designed a set of new ship types with no development cost.', 'm9047', 7001], ['Your ship technicians have designed a decoy ship.  It\'s really weak, but it looks menacing and can help keep your allies in line!', 'm9049', 7001],
    ['Your mad scientists have created a space monster ship!  It\'s not too powerful, but it doesn\'t cost any metal!', 'm9026', 7001], ['Your scientists have discovered how to turn your monitor from black and white to color!', 'm9039', 7007], ['Your scientists apologize, but they seem to be having "hardware problems."', 'm9010', 7007],
    ['Your scientists realize you already are running in color shrug, and go back off to work.', 'm9010', 7007], ['Your archaeologists have found ancient scientific documents from a lost civilization.  you can now mine more efficiently.', 'm9046', 2000], ['Your sociologists have discovered how to safely increase the maximum population of your planets.', 'm9044', 2000],
    ['Your climatologists have discovered how to terraform planets more efficiently.', 'm9045', 2000], ['Your military training program has improved.  Your generals are now smarter.', 'm9041', 2000], ['You have improved your recycling program.  You can now get more metal from scrapped ships.', 'm9014', 2000]].map(([t, i, s], k) => [1107 + k, t, own(i, { sound: s })]),
  [1119, 'Your spies have stolen some technological secrets from {P2}!', own('m9040', rad)], [1120, 'You have found a wealth of precious metals and have increased your savings by {N4}.', own('m9048', rad)], [1121, 'Your radical researchers are hard at work on another discovery!', own('m9010', quiet)],
  [1122, 'Warning!  Ship money is being used to support {S2}.', own('m9020', quiet)], [1123, 'Warning!  After supporting your planets and paying your interest, you have no money to spend!', own('m9020', { sound: 5002 })], [1124, 'Your alliance will win the game next turn if it holds!', own('p3030', { sound: 5002 })],
  [1125, 'Uh-oh!  Having to borrow more ship money to pay all your interest!', own('m9020')], [1126, 'You don\'t have enough money!  You\'re neglecting your planets!  Global  warming is taking place.', own('m9020', { sound: 5002 })],
  [1127, 'Due to a lack of funds, one of your fleets can\'t be maintained.  It is being scrapped.', own('m9014')], [1128, 'Oh No!  It\'s armageddon!', own('m9036', { sound: 7020 })],
  [1129, 'Hmm!  The armageddon device was activated, but there wasn\'t enough mass in the galaxy to get it to work.', own('m9036')], [1130, 'The armageddon device has caused half of the stars to supernova', own('m9036', { sound: 7020 })],
  [1132, 'Whew!  {P2}\'s armageddon device was just turned off.', own('m9036')], [1131, '{P2}\'s armageddon device has just been turned on!', own('m9036', { sound: 7020 })], [1133, 'You just received {N4} metal from someone scrapping a fleet or from a battle over {S2}.', own('m9046', rad)],
  [1134, 'Congratulations, {P2}!   Your population now exceeds {N4}!', own('m9035', { sound: 7021 })], [1136, '{P4} has just taken over for the computer player {T8}.', own('m9024')],
  [1142, '{P2} surrenders to you, giving you ${N4}.', own('m9048')], [1143, '{P2} surrenders to you, giving you {N4} metal.', own('m9046')], [1144, '{P4} surrenders to you, giving you the planet {S2}.', own('m9031')],
  [1145, 'Oh no!  The Valdez has sprung a leak!  The ecology on {S2} is in shambles!  The citizens are suing you for negligence for twice your net worth!', own('m9036')],
];
const TOKEN = /\{([SPYWLNMHTGCR])([0-9a-e])\}/g, off = (c) => parseInt(c, 16), t10 = (p) => Math.round(p.homeT * 10), g100 = (p) => Math.max(1, Math.round(p.homeG * 100));
// the first messages (CreatePlayer @81c9c: 1000 and 1002) and the hints (24, with the line's number: three first ones, then rs.hintTexts)
const first = (G) => RS().welcome(Object.assign(Object.create(Object.getPrototypeOf(G)), G, { opts: Object.assign({}, G.opts, { hints: true }) }));
const hintOf = (G, n) => { const W = first(G); return n < 4 ? W[[0, 0, 3, 4][n]] : (RS().hintTexts[n - 4] == null ? null : [RS().hintTexts[n - 4], { icon: RS().hintIcon || 'm9049', quiet: true, hint: true }]); };
const techText = (G, k, L) => `You now have ${HO.techName405(G, TECHS[k], L)} ${TL[k]} Technology (${L}).`;
// one of a player's reports (r: its 48 bytes; X: { G, nP, to (the program's player -> the remake's), battle(player, record) -> the replay's id }) -> [text, options], or null
// Windows turns a report's words for the file but has left 0x3fd ("can no longer reach") out of its list of those that have any (FUN_00486803), so that one's go in as they lie in its memory, a C string, the first 16 letters
// swapped two by two as numbers are. (in: from the file's to the others' kind)
function lost1021(r, inn) {
  const u = r.slice(), swap = () => { for (let o = 8; o < 24; o += 2) [u[o], u[o + 1]] = [u[o + 1], u[o]]; }, b = inn ? (swap(), u.slice(8)) : u.slice(9, 9 + u[8]), n = inn ? (b.indexOf(0) < 0 ? 40 : b.indexOf(0)) : b.length;
  u.fill(0, 8); if (inn) { u[8] = Math.min(39, n); u.set(b.subarray(0, u[8]), 9); } else { u.set(b, 8); swap(); } return u;
}
function reportOf(X, p, r) {
  if (WIN && view(r).getInt16(0) === 1021) r = lost1021(r, true);
  const d = view(r), G = X.G, code = d.getInt16(0), a = d.getInt16(2); if (code === 1000) return first(G)[1]; if (code === 1002) return first(G)[2]; if (code === 24) return hintOf(G, a);
  if (code >= 1003 && code <= 1007 && a > 0 && a < 21) return [techText(G, code - 1003, a), own(TI[code - 1003], { sound: 2000, tech: TECHS[code - 1003] })];
  if (code >= 1137 && code <= 1141) return [techText(G, code - 1137, a), own(TI[code - 1137], { sound: 2000, tech: TECHS[code - 1137] })];
  const e = REPORTS.find(e => e[0] === code && (e[3] == null || e[3] === a) && (!e[4] || (e[4] === 'pc') === WIN)); if (!e) return null;
  const who = (o) => { const n = o === 4 ? d.getInt32(4) : d.getInt16(o); return n >= X.nP && n < X.nP + 3 ? { name: SEATNAMES[n - X.nP] } : G.players[X.to(n)]; }; let star = null, bad = false;
  const text = e[1].replace(TOKEN, (_, k, c) => {
    const o = off(c), w = d.getInt16(o);
    switch (k) {
      case 'W': return String(w); case 'L': return String(d.getInt32(o)); case 'N': return num(d.getInt32(o)); case 'M': return num(w); case 'H': return num(w * 32768 + d.getInt16(o + 2)); case 'T': return pstr(r, o, REPORT - o);
      case 'G': return HO.gravToken(code === 1049 ? trunc(w * 100 / g100(p)) : w); case 'C': return HO.tempToken(w + 720 - d.getInt16(o + 2)); case 'R': return HO.tempToken(w + 720 - t10(p));
      case 'P': case 'Y': { const q = who(o); if (!q) bad = true; return !q ? '' : k === 'Y' && q === p ? 'you' : q.name; }
    }
    const s = G.stars[w]; if (s && !star) star = s; if (!s && code !== 1018) bad = true; return s ? s.name : 'hyperspace';
  }); if (bad) return null;
  const o = typeof e[2] === 'function' ? e[2]({ G, p, star, who, d, battle: () => X.battle(p, d, star) }) : e[2], opt = Object.assign({}, star ? { star: star.id } : null, o); for (const k in opt) if (opt[k] === undefined) delete opt[k];
  return [text, opt];
}
const PAT = { S: '(.+?)', P: '(.+?)', Y: '(.+?)', W: '(-?\\d+)', L: '(-?\\d+)', N: '(-?[\\d,]+K?)', M: '(-?[\\d,]+K?)', H: '(-?[\\d,]+K?)', T: '(.*?)', G: '(-?\\d+\\.\\d\\dG)', C: '(-?\\d+\\.\\d°F)', R: '(-?\\d+\\.\\d°F)' };
const RE = REPORTS.map(e => { const t = []; return { e, t, re: new RegExp('^' + e[1].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(TOKEN, (_, k, c) => { t.push([k, off(c)]); return PAT[k]; }) + '$') }; });
const digits = (t) => (+String(t).replace(/[^\d]/g, '') || 0) * (/K$/.test(t) ? 1000 : 1) * (/^-/.test(t) ? -1 : 1);
// a report of the remake's back in the program's 48 bytes, or null (N: the remake's player -> the program's; bid: a replay's id -> its number in the History, -8 for one that isn't there)
function recordOf(G, p, m, N, bid) {
  const text = String(m.text || ''), r = new Uint8Array(REPORT), d = view(r), nP = G.players.length, code = (c, a) => { d.setInt16(0, c); d.setInt16(2, a || 0); return r; }, W = first(G).findIndex(w => w[0] === text); if (W >= 0) return W === 1 ? code(1000) : W === 2 ? code(1002) : code(24, [1, 0, 0, 2, 3][W]);
  if (/^Spaceward Ho! Version 4\.0\.\d by/.test(text)) return code(1000); const H = RS().hintTexts.indexOf(text); if (H >= 0) return code(24, H + 4); if (m.hint) return undefined;
  let x = /^You now have (.*) (Range|Speed|Weapons|Shield|Miniaturization) Technology \((\d+)\)\.$/.exec(text); if (x) return code(1003 + TL.indexOf(x[2]), +x[3]); // (Windows' Shields 20 has no name)
  for (const { e, t, re } of RE) {
    if (e[4] && (e[4] === 'pc') !== WIN) continue; x = re.exec(text); if (!x) continue; r.fill(0); d.setInt16(0, e[0]); if (e[3] != null) d.setInt16(2, e[3]); let ok = true;
    t.forEach(([k, o], i) => {
      const v = x[i + 1], n = digits(v);
      if (k === 'S') { const s = m.star != null && G.stars[m.star] && G.stars[m.star].name === v ? G.stars[m.star] : G.stars.find(s => s.name === v); if (s) d.setInt16(o, s.id); else if (v === 'hyperspace') d.setInt16(o, -1); else ok = false; }
      else if (k === 'P' || k === 'Y') { const g = SEATNAMES.indexOf(v), q = k === 'Y' && v === 'you' ? N[p.id] : (N[(G.players.find(q => q.name === v) || {}).id] ?? (g >= 0 ? nP + g : null)); if (q == null) ok = false; else if (o === 4) d.setInt32(4, q); else d.setInt16(o, q); }
      else if (k === 'N' || k === 'L') d.setInt32(o, n); else if (k === 'M') d.setInt16(o, n); else if (k === 'H') { d.setInt16(o, trunc(n / 32768)); d.setInt16(o + 2, n % 32768); } else if (k === 'T') putS(r, o, REPORT - o, v, true);
      else if (k === 'C') { d.setInt16(o, n - 720 + t10(p)); d.setInt16(o + 2, t10(p)); } else d.setInt16(o, n);
    }); if (!ok) continue;
    if (e[0] === 1049) { const q = G.players.find(q => N[q.id] === d.getInt32(4)); if (!q) continue; d.setInt16(2, g100(q)); d.setInt16(8, t10(q)); } // (My Stats: the sender's own home, as sent)
    if ([1011, 1035, 1036, 1037].includes(e[0])) { const b = m.battle == null ? -8 : m.battle < 0 ? -1 - m.battle : bid(m.battle) ?? -8; if (byWord(e[0])) d.setInt16(12, b); else d.setInt32(4, b); }
    if (m.own) { const [a, b] = m.own; d.setInt16(2, N[a]); if (b != null) d.setInt16(8, N[b]); }
    if (e[0] === 1074) d.setInt16(2, N[p.id]); // ("You have just been eliminated": the player's number, which the words don't show)
    if (WIN && e[0] === 1021) return lost1021(r);
    if (e[0] === 1097) d.setInt32(4, -8); // (DetectBigBattles @c49a4: always this number, which nothing shows)
    return r;
  }
  return null;
}

// A game that went on from 5.0.5's rules (or the Palm's, iOS's or Android's; js/switch-rules.js): what was said before is in 5.0.5's words, whose list is 4.0.5's with some more (STR# 6020, js/data.js). The words of the same report in
// 4.0.5's, or null: 4.0.5 has no report of a revolt, a volcano, a fleet scrapped in hyperspace, one waiting for fuel or short of tankers, a ring program or a battle several players fought together. (js/ho5-save.js said405 is the way back)
const FIVE = ['original', 'palm', 'ios', 'android'], ONLY5 = [1001, 1014, 1017, 1019, 1022, 1033, 1034, 1050, 1053, 1069, 1078, 1121, 1122, 1123, 1140], RE5 = {}; // (1033, 1034, 1050: below; 1078: a win, with the master points 4.0.5 hasn't)
const to405 = (c) => c > 1150 || ONLY5.includes(c) ? null : c < 1020 ? c : c < 1077 ? c - 1 : c < 1124 ? c - 2 : c - 5; // (1077, an ally's win: 4.0.5 says the same of everybody's)
const words5 = (id) => RE5[id] || (RE5[id] = [...Array(152).keys()].map(i => i + 1000).filter(c => to405(c) != null && HO.report(c - 999)).map(c => {
  const as = HO.RULESETS[id], T = HO.report(c - 999, ...Array(7).fill('7\u0001')), t = as.msgText ? as.msgText({ rules: id, opts: { rules: id } }, T) : T; // (a number starts with a figure: the Palm leaves the $ out before one)
  return { c, n: t.replace(/7\u0001/g, '').length, re: new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/7\u0001/g, '(.*?)') + '$', 's') };
}).sort((a, b) => b.n - a.n)); // (the longest first: "Your ally ... has just won the game." has the words of "... has just won the game." too)
function said505(G, p, m) {
  const text = String(m.text || ''), side = WIN ? 'pc' : 'mac'; let x;
  if ((x = /^(.*) has explored (.*)\. (Gravity: \S+\.) (Temp: \S+\.) (Metal: .*)$/s.exec(text))) return `${x[1]} has explored ${x[2]}. ${x[3]}  ${x[4]}  ${x[5]}`;
  if ((x = /^(.*) says, [“"]I like planets that are (\S+) and (\S+)\.[”"]$/s.exec(text))) return (WIN ? SAYW : SAY.map(t => `{P4} says, “${t}”`))[11].replace('{P4}', () => x[1]).replace('{G2}', x[2]).replace('{R8}', x[3]);
  for (const id of new Set((G.rulesWere || []).map(w => w[1]))) if (FIVE.includes(id)) for (const { c, re } of words5(id)) {
    if (!(x = re.exec(text))) continue; if (c === 1000 || c === 1002) return first(G)[c === 1000 ? 1 : 2][0]; let v = x.slice(1);
    const us = { 1011: [2], 1036: [0, 2], 1037: [0, 2], 1038: [2] }[c]; if (us) { if (us.some(i => v[i])) return null; v = v.filter((_, i) => !us.includes(i)); } // ("and your allies")
    for (const e of REPORTS) {
      if (e[0] !== to405(c) || (e[4] && e[4] !== side)) continue; let i = 0;
      const t = e[1].replace(TOKEN, (_, k) => { const w = v[i++] ?? ''; if (k === 'P' && !w && c >= 1055 && c <= 1070) return (m.own && SEATNAMES[m.own[0]]) || ''; // (5.0.5 leaves a group's name out)
        return k === 'P' ? (c >= 1055 && c <= 1070 && { Allies: SEATNAMES[1], 'Best Buddies': SEATNAMES[2] }[w]) || w : k === 'Y' && w === 'You' ? 'you' : 'NMHLW'.includes(k) ? w.replace(/^\$/, '').replace(/^(-?\d+)\.(\d{3})M$/, '$1$2K') : w; });
      if (i === v.length) return t;
    }
  }
  return null;
}
const recordFrom = (G, p, m, N, bid) => { const r = recordOf(G, p, m, N, bid); if (r !== null || !(G.rulesWere || []).some(w => FIVE.includes(w[1]))) return r; const t = said505(G, p, m); return t == null || t === m.text ? null : recordOf(G, p, Object.assign({}, m, { text: t, own: null }), N, bid); };

// ---------- the files as a game ----------
// M: { name, sh4: the game's bytes, history: its History's (or none) }. opts.as: whose seat to take (else the first person still in who hasn't ended the turn); opts.name: a name for a person the file leaves without one
let convert = function (M, opts = {}) {
  const F = pieces(M.sh4, M.history), g8 = F.gal, S = view(g8), B = view(F.box), warn = [], rs = RS(), nP = F.nP, nS = F.nS, year = S.getInt16(4), turn = (year - 2000) / 10, X = (o) => S.getInt16(GAL + o);
  if (F.cut.length) warn.push('the file ends before these pieces of it do (the disk was full?): ' + F.cut.join(', '));
  if (F.other) warn.push('the History file is another game’s: left out'); else if (!F.hist && year > 2000) warn.push('without its History file beside it: no battles to review and no Graph History before now');
  const status = (i) => S.getInt16(0x2dc + 2 * i), inGame = (i) => status(i) === 0, played = (i) => B.getInt16(0x84 + 10 * i) > year, all = [...Array(nP).keys()], seats = all.filter(i => !g8[0x340 + i]), comps = all.filter(i => g8[0x340 + i]), order = seats.concat(comps), to = (i) => i < 0 || i >= nP ? -1 : order.indexOf(i);
  if (!seats.length && opts.as == null) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  let me = opts.as; if (me == null || !seats.includes(me)) me = [seats.find(i => inGame(i) && !played(i)), seats.find(inGame), seats[0]].find(i => i != null);
  const pname = (i) => pstr(g8, 0x10 + 24 * i, 12), woman = (i) => [500, WIN ? 256 : 500].includes(S.getInt16(0x24 + 24 * i)), skill = (i) => SKILLS[S.getInt16(0x26 + 24 * i)] || 'normal', iq = IQS[X(0x14) - 1] || 'average', bits = X(0x16), per = Math.max(10, X(0x18));
  const persons = seats.map(i => ({ name: pname(i) || opts.name || 'Player', female: woman(i) }));
  const G = HO.newGame({ seed: 1, rules: WIN ? '405' : 'mac405', size: SIZES[X(0x12) - 1] || 'medium', shape: 'random', computers: Math.max(comps.length, persons.length < 2 ? 1 : 0), humans: persons, iq }); G.players.length = nP;
  Object.assign(G.opts, { galaxy: M.name, seed: S.getInt32(GAL + 6) >>> 0, shape: SHAPES[X(0xe) - 1] || 'random', density: X(0x10) === 2 ? 'sparse' : 'dense', alliances: !!(bits & 1), novas: !!(bits & 2), luck: !!(bits & 4), autoEnd: !!(bits & 8), replays: X(0x20), yearsPerTurn: per, computers: comps.length, humans: persons });
  if (X(0x1a) > 0) G.opts.timeLimit = X(0x1a); else delete G.opts.timeLimit;
  Object.assign(G, { year, turn, fleets: [], battles: [], nextId: 1, W: X(0xc) / 2, H: X(0xc) / 2, armageddons: X(0x22), allyWarn: g8[3] === 1, order20: order }); delete G.gifts;
  // the stars (GiveStarsValues @81a0a); the nova's state: 10 to 100 turning red, 110 gone this turn, then the year it went
  G.stars = [...Array(nS).keys()].map(id => {
    const o = STARS + STAR * id, w = (x) => S.getInt16(o + x), x = w(0xc), y = w(0xe), n = w(6), ow = S.getInt8(o + 4);
    return { id, name: pstr(g8, o + 0x1a, 8), x: x / 2, y: y / 2, g: w(2) / 100, t: w(0) / 10, metal: S.getInt32(o + 8), owner: to(ow), pop: 0, terra: 0.5, nova: n === 110 ? year : n > 0 && n < 110 ? n + 100 : n, debris: 0, everProfit: false, x10: x * 10, y10: y * 10 };
  });
  const mask = (v) => order.map((i, id) => [i, id]).filter(([i]) => v >> i & 1).map(e => e[1]), set = (L) => { const o = {}; for (const id of L) o[id] = true; return o; };
  const pacts = () => { const o = {}; order.forEach((i, id) => { o[id] = { allies: mask(S.getInt32(0x238 + 4 * i)).filter(q => q !== id), buddies: mask(S.getInt32(0x288 + 4 * i)).filter(q => q !== id) }; }); return o; };
  G.pactCur405 = pacts(); if (rs.pacts405) G.pact405 = pacts(); G.armMask301 = set(mask(S.getInt32(0x2d8))); G.armPrev301 = {};
  const did = (i, k) => 100 * (i + 1) + k;
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id]; if (!Q) throw Object.assign(new Error('this game has not begun: its players have not all joined'), { empty: true }); // (somebody still at the box that names them: the program gives them their record as it next opens the game)
    const R = Q.rec, P = view(R), w = (o) => P.getInt16(o), l = (o) => P.getInt32(o), human = seats.includes(i);
    if (human) p.pw = pstr(F.box, 0x1de + 24 * i + 12, 8); // (the password: rs.login)
    Object.assign(p, { name: human ? persons[id].name : pname(i), female: woman(i), face: g8[0x318 + i], alive: inGame(i), surrendered: false, out405: status(i), homeT: w(0x30) / 10, homeG: w(0x32) / 100, homeStar: X(0x24 + 2 * i), start: skill(i), skill: skill(i),
      tm: l(0), oInc: l(4), lastGross: l(4), net301: l(8), lastNet: l(8), lastIncome: l(8) - l(0x14), savings: l(0x10), oInterest: l(0x14), lastInterest: l(0x14), lim405: l(0x18), metal: l(0x1c), oRefund: l(0x20), chg: { metal: l(0x24), money: 0, income: l(0xc) },
      surrenderTo: w(0x5a) < 0 ? null : w(0x5a) >= nP ? -1 : to(w(0x5a)), armageddon: w(0x18ca) !== 0, allies: mask(l(0x18c2)).filter(q => q !== id), buddies: mask(l(0x18c6)).filter(q => q !== id), flags: {}, designs: [], inbox: [], reportLog: [], hist: [], news: [], spentThisTurn: [], auto: human && (!WIN || !!opts.auto) && (B.getInt32(0x60) >> i & 1) === 1, // (Auto Play, CheckOnAutoplay @14114a: the Mac's JoinCurrentGame @143b32 turns it on by the player's bit; Windows' FUN_0047537d doesn't, and FUN_00476f1e takes the bit away. opts.auto: tools/save-compare-405.js, whose people were on it)

      colorJoke: w(0x5e), timeBank405: l(0x60), popMiles: w(0x18cc), hand405: l(0x18ce), st405: { g: l(0x18d6), k: l(0x18da), ek: l(0x18de), b: l(0x18e2), d: l(0x18e6), ed: l(0x18ea) } });
    delete p.told301; // (the new game's own first messages)
    if (!p.alive) p.outYear = status(i) >= 2000 ? status(i) : year; else delete p.outYear;
    FLAGS.forEach((k, b) => { if (w(0x5c) >> b & 1) p.flags[k] = true; }); TECHS.forEach((t, k) => { p.tech[t] = w(0x34 + 2 * k); p.tprog[t] = w(0x40 + 2 * k); p.talloc[t] = w(0x4c + 2 * k); });
    for (let k = 0; k < Math.min(30, w(0x6a)); k++) { const o = KIND + SHIP * k, d = { id: did(i, k), type: typeOf(w(o), w(o + 10), l(o + 0x22)), R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), built: w(o + 0x1c), name: pstr(R, o + 0x28, 16), free: l(o + 12) === l(o + 16), scrap301: w(o + 0x26) !== 0, scrapped: false }; p.designs.push(d); if (d.type === 'decoy') { p.hasDecoy = true; d.M = -1; } if (d.type === 'bio') p.hasBio = true; }
    p.oldNames = []; for (let k = p.designs.length; k < 30; k++) p.oldNames.push(pstr(R, KIND + SHIP * k + 0x28, 16)); while (p.oldNames.length && !p.oldNames[p.oldNames.length - 1]) p.oldNames.pop(); // (js/rules-405.js newDesign)
    if (w(0x64) >= 0) p.giveTo = to(w(0x64)); else delete p.giveTo;
    // the budget's rows: Ships (-2), Tech (-1), the colonies, the newest first (ColonizeStar)
    p.budget = { tech: 0, savings: 0, col: {} }; p.slots301 = []; p.colOrder = []; const built = [];
    for (let k = 0; k < w(0x28); k++) {
      const o = TOP + ROW * k, st = w(o + 0x16), share = w(o) / 1000; if (st < 0) { p.slots301.push(st === -2 ? 'sav' : 'tech'); p.budget[st === -2 ? 'savings' : 'tech'] = share; continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; } p.slots301.push(st); p.colOrder.push(st); p.budget.col[st] = share; if (w(o + 0xe) > 0) built.push([st, w(o + 0xe)]);
      Object.assign(s, { owner: id, oInc: l(o + 6), pop: l(o + 10) / 1000, oStarve: R[o + 0x10] !== 0, abandon301: R[o + 0x11] !== 0, done301: R[o + 0x12] !== 0, oSink: w(o + 0x14), everProfit: l(o + 6) >= 0 }); rs.setBars(s, w(o + 2), w(o + 4));
    }
    // the fleets, by class and the newest first (NewFleet @f000c); the way beyond the next star is worked out at each stop (CheckFleetDestination)
    const Fl = view(Q.fleets), fresh = {};
    for (let k = Math.min(w(0x2c), trunc(Q.fleets.length / FLEET)) - 1; k >= 0; k--) {
      const o = FLEET * k, f = (x) => Fl.getInt16(o + x), d = p.designs[f(4)], b = Q.fleets; if (!d || !(f(0) > 0)) { warn.push(`player ${i}: a fleet of type ${f(4)}`); continue; }
      const next = f(0xe), fin = f(0x14), g = { id: 5000 + 1000 * i + w(0x2c) - 1 - k, owner: id, star: f(10) < 0 ? null : f(10), from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: f(0) }, fuel: d.R - f(2), sat: d.type === 'satellite', scrap301: b[o + 7] !== 0, newThisTurn: b[o + 9] !== 0, name: d.name, delayed: false, dest: null, path: null, arrivedFrom: f(12) };
      if (d.type === 'colony') g.colonists = b[o + 6] ? 10 * f(0) : 0; if (g.newThisTurn && g.star != null) (fresh[g.star] = fresh[g.star] || []).push([d, f(0)]);
      const beyond = () => next === fin || fin < 0 ? null : rs.path301(G, id, next, fin, d.R, d.R) || [fin];
      if (g.star == null) { const leg = f(0x10); Object.assign(g, { from: f(12), to: next, dist: leg, legFuel: leg, prog: Math.max(0, (Math.ceil(leg / Math.max(1, d.V)) - f(0x12)) * d.V), path: beyond(), routeTo: fin >= 0 ? fin : next }); }
      else if (fin >= 0) { g.dest = next >= 0 ? next : null; g.path = next >= 0 ? beyond() : [fin]; g.routeTo = fin; }
      else if (f(0x18) > 0) g.left301 = [g.star, f(0x18)]; // (left from its last route)
      G.fleets.push(g); (p.fleetOrder = p.fleetOrder || []).unshift(g.id);
    }
    // the ships built this turn (a row's count, BuildAShip @f2ac6): what each cost, so that they can be taken back
    // (p.ai.built: the file's interest, +0x14, already counts them. js/rules-405.js)
    for (const [sid, n] of built) { let k = 0; for (const [d, c] of fresh[sid] || []) for (let j = 0; j < c && k < n; j++, k++) { const o = KIND + SHIP * p.designs.indexOf(d); p.spentThisTurn.push({ did: d.id, sid, money: l(o + (d.built <= c && j === 0 ? 12 : 16)), metal: l(o + 20) }); } while (k++ < n) p.spentThisTurn.push({ did: null, sid, money: 0, metal: 0 }); }
    // the messages and gifts waiting for End Turn (SendMessage: from, to, the words, the code; DoGiveThingsDlg: from, to, metal, money)
    const box = [], group = (n) => n >= nP ? GROUPS[n - nP] : to(n);
    for (let k = 0; k < Math.min(10, w(0x16ce)); k++) { const o = 0x16d0 + VIEW * k, c = w(o + 0x2c), n = c - 0x40e, a = w(o + 4), b = w(o + 6), who = n === 2 || n === 3 || n === 12, both = n === 3 && a === b && w(o + 2) >= nP; /* ("I hate ...": twice the same number to everybody, 0 after it to one player) */ if (n < 0 || n > 15 || n === 14) continue; const m = { from: id, to: group(w(o + 2)), code: c, a: who || both ? to(a) : a, b: both ? to(b) : b }; if (n === 3 && !both) delete m.b; if (OWN.includes(c)) { m.a = ownWords(c, a, b, i, w(o + 2)) ? to(a) : undefined; m.b = c === 0x416 ? undefined : m.a; } if (n === 11) { m.g = a; m.t = b; } if (n === 15) { m.text = pstr(R, o + 4, 0x28); delete m.a; delete m.b; } box.push(m); }
    if (box.length) { p.outbox = box; p.chatThisTurn = box.length; }
    for (let k = 0; k < Math.min(3, w(0x189c)); k++) { const o = 0x189e + 12 * k; (G.gifts = G.gifts || []).push({ from: id, to: to(w(o + 2)), metal: l(o + 4), money: l(o + 8) }); p.giftsThisTurn = k + 1; }
    // what the player knows of each star (ExploreStar, MakeResultMessages)
    const V = view(Q.view); p.know = {};
    for (let q = 0; q < nS; q++) {
      const o = VIEW * q, y = V.getInt16(o), been = y >= 2000, owner = to(V.getInt16(o + 0x22)), by = V.getInt16(o + 14), no = V.getInt16(o + 0x24);
      p.know[q] = { ...(been && G.stars[q].nova > 1000 ? { all405: true } : {}), explored: been, owner, pop: owner === id ? G.stars[q].pop : 0, metal: been ? V.getInt32(o + 6) : 0, g: been ? V.getInt16(o + 2) / 100 : 0, t: been ? V.getInt16(o + 4) / 10 : 0, seen: been ? (y - 2000) / 10 : -1, battle: by >= 2000 && by > y, enemyShips: 0, nova: G.stars[q].nova,
        x301: { by, e16: V.getInt32(o + 0x12), e1a: V.getInt32(o + 0x16), e1e: V.getInt32(o + 0x1a), e22: V.getInt32(o + 0x1e), pop: V.getInt32(o + 0x26) } }; if (no < 0) p.know[q].x301.no = no; if (!been && by >= 2000) p.know[q].battleOnly = true;
    }
    // a computer's character, and the one Auto Play uses for a person (SetCompAttrs)
    const A = p.ai = { v405: true, iq: human ? 0 : w(0x6fe), ev: [], upfront: w(0x6fc), reqInc: l(0x700), colDef: w(0x704), metalDef: w(0x706), tw: {}, attDom: w(0x714), defDom: w(0x716), aggr: w(0x718), style: w(0x71a), metalF: w(0x71c), saveGoal: w(0x71e), satShield: w(0x720), minFleet: w(0x726), att: {}, told: {}, prefG: {}, prefT: {}, retire: {}, redesign: {} }; if (p.spentThisTurn.length) A.built = p.spentThisTurn.length;
    TECHS.forEach((t, k) => { A.tw[t] = w(0x708 + 2 * k); }); TYPES.slice(0, 6).forEach((t, k) => { A.retire[t] = w(0x750 + 2 * k); A.redesign[t] = w(0x75c + 2 * k); }); if (!human) p.iq = IQS[w(0x6fe) - 1] || iq; p.knows405 = {};
    order.forEach((j, q) => { A.att[q] = w(0x728 + 2 * j); if (R[0x768 + j]) A.told[q] = R[0x768 + j]; if (w(0x77c + 2 * j) !== -1) { A.prefG[q] = w(0x77c + 2 * j); if (human) p.knows405[q] = 1; } if (w(0x7a4 + 2 * j) !== -1) A.prefT[q] = w(0x7a4 + 2 * j); });
    // the Graph History's records (SaveGraphInfo @d1852): a hundred of ten bytes from the year at +0, each a part of its most
    const H = F.graphs[i]; if (H && H.length >= GRAPH) { const D = view(H), from = D.getInt16(0), end = D.getInt16(2), most = [...Array(10).keys()].map(k => D.getInt32(0x3ec + 4 * k)); if (from) for (let y = from, r = 0; y <= Math.min(end, year) && r < 100; y += 10, r++) { const v = [...Array(10).keys()].map(k => { const c = D.getInt8(4 + 10 * r + k); return c === -128 ? null : c; }); if (v[0] == null && v[1] == null) continue; const q = v.slice(0, 5).map((c, k) => c == null ? null : c * trunc(most[k] / 127)); p.hist.push({ y: y - 10, pop: Math.round((q[4] || 0) / 1000), cols: 0, ships: 0, tech: 0, inc: q[0] || 0, hx: { net: q[0], met: q[1], sav: q[2], pw: q[3], people: q[4], rk: 0, tr: v.slice(5).map((c, k) => c == null || !most[5 + k] ? 0 : Math.round(c * 1e4 / most[5 + k]) / 100), o: most[5] / 6 } }); } }
  });
  G.nextId = 90000; if (order[G.cur = Math.max(0, to(me))] == null) G.cur = 0;
  // a game won (+0xc the winners, +6 the year, CheckForWinner @d2022): this turn, over; earlier, the player has played on, and it isn't told again (js/rules-405.js)
  const won = mask(S.getInt32(0xc)), wonAt = S.getInt16(6), wonNow = won.length > 0 && wonAt <= year && year - per < wonAt; if (wonNow) Object.assign(G, { over: true, winners: won, winner: won.find(q => G.players[q].human) ?? won[0], winYear: wonAt }); else if (won.length) { G.wonFile = won; G.winYear = wonAt; }
  const done = seats.filter(i => inGame(i) && played(i)).map(to); if (done.length && !done.includes(G.cur)) G.done = done;
  G.no405 = F.last; const by = battlesOf(G, F, to, warn), unknown = new Set();
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id], P = view(Q.rec), n = Math.max(0, Math.min(LOG, P.getInt16(0x7cc))), rec = (k) => Q.rec.slice(REPS + REPORT * k, REPS + REPORT * (k + 1)), code = (k) => P.getInt16(REPS + REPORT * k);
    // (where this turn's reports begin)
    let now = n; for (let k = 0; k < n; k++) if (code(k) === 1012 && P.getInt16(REPS + REPORT * k + 2) > year - per && now === n) now = k;
    const X2 = { G, nP, to, battle: (p, d) => battleFor(by, d) };
    // (what a computer, or Auto Play, will answer: this turn's, MsgReactDetermineAllies)
    for (let k = now; k < n; k++) { const e = eventOf(rec(k), to, i); if (e) (e.type ? p.news : p.ai.ev).push(e); }
    if (!p.human) return;
    for (let k = 0; k < n; k++) { const m = reportOf(X2, p, rec(k)); if (!m) { unknown.add(code(k)); continue; } HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: k })); if (k < now) p.reportLog.push(p.inbox.pop()); }
    // who is out and who has won, told when the player opens the turn (CheckEndGame @e0280; +0x58 is 1 once they have been)
    if (P.getInt16(0x58) !== 1 && year !== 2000) {
      const tell = (c, a, b) => { const r = new Uint8Array(REPORT), d = view(r); d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, b || 0); const m = reportOf(X2, p, r); if (m) HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: -1 })); };
      for (let k = 0; k < nP; k++) if (status(k) === 1 || (status(k) < year && year - per < status(k))) tell(k === i ? 1074 : 1073, k);
      if (g8[3] && inGame(i)) tell(1124, 0); if (wonNow) for (const q of won) tell(q === id ? 1076 : 1075, order[q], q === id ? rs.hallEntry(G, p, true).difficulty : 0);
    }
  });
  if (unknown.size) warn.push('reports the program has no words for: ' + [...unknown].join(', '));
  { const L = chatOut(F.box, to); if (L.length) G.chat405 = L; }
  return { G: HO.load(HO.save(G)), warn };
}
// a report as what js/ai-405.js answers: { code … } among p.ai.ev, { type … } among p.news
const WHO = [0x410, 0x411, 0x41a]; // (whose first word is a player)
// "I need money", "I need metal" (0x413, 0x414): a computer puts its own number in both words; "Thank you!" (0x416) the receiver's in the first; "Sorry!" and "#!$*@%$&!" (0x417, 0x418) the receiver's in both (FUN_00463030,
// FUN_004648d2; the Mac's ComputeStatus, MsgReactDetermineAllies). A person's have none. No words show it. In the game: a player's id, or none
const OWN = [0x413, 0x414, 0x416, 0x417, 0x418], ownOf = (c, from, to) => c < 0x415 ? from : to, ownWords = (c, a, b, from, to) => OWN.includes(c) && a === ownOf(c, from, to) && b === (c === 0x416 ? 0 : a);
function eventOf(r, to, me) {
  const d = view(r), c = d.getInt16(0), w = (o) => d.getInt16(o), l = d.getInt32(4);
  if (c >= 1003 && c <= 1007) return { code: c, level: w(2) }; if (c === 0x3f3) return { code: c, by: to(w(8)) }; if (c === 0x40b) return { code: c, other: to(l), otherLost: w(10) }; if (c === 0x44e) return { code: c, from: to(w(2)) }; if (c === 0x44f) return { code: c, to: to(w(2)), from: to(l) };
  if (c === 0x41d) return { type: 'chat', from: to(l), text: pstr(r, 8, 0x28), code: c }; if (c >= 0x40e && c <= 0x41b) { if (OWN.includes(c)) { const x = ownWords(c, w(2), w(8), l, me) ? to(w(2)) : undefined; return { type: 'chat', from: to(l), text: '', code: c, subject: x, star: x, b: c === 0x416 ? undefined : x }; } return { type: 'chat', from: to(l), text: '', code: c, subject: WHO.includes(c) ? to(w(2)) : w(2), star: w(2), b: w(8) <= 0 ? undefined : c === 0x411 ? to(w(8)) : w(8), g: w(2), t: w(8) }; }
  if (c === 0x441 || c === 0x442 || c === 0x447) return { type: c === 0x441 ? 'allied' : c === 0x442 ? 'broken' : 'buddies', with: to(w(2)) }; if (c === 0x44a) return { type: 'gift', from: to(w(2)), money: l, metal: 0 }; if (c === 0x44b) return { type: 'gift', from: to(w(2)), money: 0, metal: l };
  return null;
}
function reportsFor(e, N) { // (the way back, for a computer's list)
  const L = [], put = (c, a, b, x, y) => { const r = new Uint8Array(REPORT), d = view(r); d.setInt16(0, c); d.setInt16(2, a || 0); d.setInt32(4, b || 0); if (x != null) d.setInt16(8, x); if (y != null) d.setInt16(10, y); L.push(r); return r; };
  if (e.type === 'chat') { if (e.code === 0x41d) putS(put(e.code, 0, N[e.from]), 8, 0x28, e.text, true); else if (OWN.includes(e.code)) { const x = e.subject == null ? 0 : N[e.subject]; put(e.code, x, N[e.from], e.code === 0x416 ? 0 : x); } else if (e.code) { const my = e.code === 0x419, both = e.b != null && e.b === e.subject && e.code === 0x411; put(e.code, WHO.includes(e.code) || both ? N[e.subject] : my ? e.g : e.star, N[e.from], my ? e.t : both ? N[e.b] : e.b || 0); } return L; }
  if (e.type === 'gift') { if (e.money) put(0x44a, N[e.from], e.money); if (e.metal) put(0x44b, N[e.from], e.metal); return L; } if (e.type) { put(e.type === 'allied' ? 0x441 : e.type === 'broken' ? 0x442 : 0x447, N[e.with]); return L; }
  if (e.level != null) put(e.code, e.level); else if (e.code === 0x3f3) put(e.code, 0, 0, N[e.by]); else if (e.code === 0x40b) put(e.code, 0, N[e.other], 0, e.otherLost); else if (e.code === 0x44e) put(e.code, N[e.from]); else if (e.code === 0x44f) put(e.code, N[e.to], N[e.from]); return L;
}

// the battle records (DoBattleStage @60602), in words: attacker, holder, their ships by type (60 counts each from 4 and 0x40), the colony's people (long at 0xf8), Weapons and Shields (0x7e, 0x7f), the seed (long at 0x100), each
// side's luck (0x82, 0x83), the star, the year, how it ended, and the types (from 0x20e, the attacker's [0xc9] of them first, of [0xca]). Each is fought here again from its seed (js/rules-405.js fight405) and must end as the record says
function battlesOf(G, F, to, warn) {
  const by = [], nth = {};
  for (const [no, b] of [...F.battles].sort((a, b) => a[0] - b[0])) {
    const d = view(b), w = (k) => d.getInt16(2 * k), l = (o) => d.getInt32(o), nA = b.length > 0x20e ? w(0xc9) : -1, n = nA < 0 ? 0 : w(0xca), A = to(w(0)), D = to(w(1)), star = w(0x84), year = w(0x85);
    if (nA < 0 || n < nA || n > 60 || b.length < 0x20e + SHIP * n || A < 0 || D < 0 || !G.stars[star]) { warn.push(`battle ${no}: its record is not one the program writes`); continue; }
    const ships = [[], []], left = [[], []];
    for (let i = 0; i < n; i++) {
      const k = i < nA ? 0 : 1, o = 0x20e + SHIP * i, x = (q) => d.getInt16(o + q), L = G.players[k ? D : A].designs, f = { type: typeOf(x(0), x(10), d.getInt32(o + 0x22)), R: x(2), V: x(4), W: x(6), S: x(8), M: x(10), name: pstr(b, o + 0x28, 16) }; if (f.type === 'decoy') f.M = -1;
      let e = L.find(y => Object.keys(f).every(q => y[q] === f[q])); if (!e) L.push(e = Object.assign({ id: G.nextId++, built: x(0x1c), free: false, scrapped: true }, f)); // (scrapped since)
      ships[k].push([e.id, w((k ? 0x40 : 4) + i)]); left[k].push(w(0x8a + i));
    }
    const duel = nth[star + ' ' + year] = (nth[star + ' ' + year] ?? -1) + 1, php = l(0xf8), R = { id: G.nextId++, n20: no, star, year, duel, sides: [A, D], planetOwner: php > 0 ? D : -1, re: { seed: d.getUint32(0x100), A, D, ships, lk: [w(0x82), w(0x83)], php, pW: w(0x7e), pS: w(0x7f) } };
    const r = RS().refight405(G, R), win = w(0x88); G.battles.push(r); by.push({ no, id: r.id, star, year, A, D });
    if (r.re.rounds !== w(0xc8) || r.re.win !== (win < 0 ? -1 : to(win)) || r.re.debris !== l(0x10c) || String(r.re.left) !== String(left) || r.re.pop1 !== l(0x18c)) warn.push(`battle ${no} (${G.stars[star].name}, ${year}): fought again it ends otherwise than the file says`);
  }
  G.battles.sort((a, b) => a.year - b.year || a.id - b.id); return by;
}
// the battle a report tells of: its number in the History (ReviewBattle @6273e, FUN_00425a2f), the word at 12 of 1035 and 1036, the long at 4 of 1011 and 1037
const byWord = (c) => c === 1035 || c === 1036, battleFor = (by, d) => { const no = byWord(d.getInt16(0)) ? d.getInt16(12) : d.getInt32(4), b = by.find(b => b.no === no); return b ? b.id : no >= 0 ? -1 - no : undefined; };
// (ReviewBattle @6273e goes by the number alone. One the History hasn't is kept as -1 - its number: "It isn't in your game history file." And when a new History was begun its numbers start again at 0, so an old
// report may then find a new battle: js/rules-405.js battleNumbered)

// ---------- a game as the files ----------
const SEATS = [...Array(20).keys()], bound = (f) => f.path && f.path.length ? f.path[f.path.length - 1] : f.to != null ? f.to : f.dest != null ? f.dest : null; // (the last stop, fleet +0x14)
// the game's records. kept: { F the kept files' pieces, year } (what a record adds to depends on it: a report, the Graph History, the battles)
function build(G, kept) {
  const rs = RS(), P = G.players, nP = P.length, people = P.filter(p => p.human), S = new Rec(), B = new Rec(), warn = [], year = G.year, fresh = !kept, on = !kept || year > kept.year, o = G.opts;
  const order = G.order20 && G.order20.length === nP ? G.order20 : (() => { const o = []; let k = 0; for (const p of P) if (!p.human) o[p.id] = k++; for (const p of P) if (p.human) o[p.id] = k++; return o; })(), N = {}, seat = []; P.forEach(p => { N[p.id] = order[p.id]; seat[order[p.id]] = p; });
  const out = (p) => !p.alive || p.surrendered, bitsOf = (L) => (L || []).reduce((a, id) => a | (N[id] == null ? 0 : 1 << N[id]), 0), nC = nP - people.length, n = (id) => id == null || id < 0 || N[id] == null ? -1 : N[id], nS = G.stars.length, name = o.galaxy || 'Galaxy', per = Math.max(10, o.yearsPerTurn || 10);
  // ----- the galaxy's header
  const over = G.over && (G.winners || (G.winner >= 0 ? [G.winner] : [])).length, won = G.wonFile || (over ? G.winners || [G.winner] : []), cur = G.pact405 || G.pactCur405 || {};
  S.b(0, nP).b(1, people.length).b(2, nC).b(3, G.allyWarn ? 1 : 0).w(4, year).w(6, !won.length ? -1 : G.winYear || year).l(0xc, bitsOf(won)).l(0x354, WIN ? 0 : 0x6c + STAR * nS); if (fresh) S.l(8, 0).l(0x358, 4);
  let arm = 0; for (const p of P) if (G.armMask301 && G.armMask301[p.id]) arm |= 1 << N[p.id]; S.l(0x2d8, arm);
  const ends = (o, i, p) => { S.s(o, 12, p.name); B.s(0x1de + 24 * i, 12, p.name); if (fresh) S.b(o + 12, 0); };
  for (const i of SEATS) {
    const p = seat[i], a = 0x10 + 24 * i; if (!p) { if (fresh) { if (i < nP + 3) S.s(a, 13, SEATNAMES[i - nP]); S.l(0x238 + 4 * i, 1 << i).l(0x288 + 4 * i, 1 << i).b(0x318 + i, i).b(0x32c + i, 255); } continue; }
    const k = Math.max(0, SKILLS.indexOf(p.skill || p.start)), c = cur[p.id] || {}; ends(a, i, p); if (p.human) { B.s(0x1de + 24 * i + 12, 8, p.pw || '', true); S.s(a + 12, 8, p.pw || '', true); } /* (kept twice: the login reads the first, Preferences shows the second and at OK writes it over the first; a game of 4.0.5's own, 24 Dec 2026) */ const sex = !p.female ? 0 : WIN && p.human && (p.pw || '').length > 7 ? 256 /* (the 0 after the eighth letter falls on it, as seen) */ : 500; S.w(a + 0x14, sex).w(a + 0x16, k); B.w(0x1de + 24 * i + 0x14, sex).w(0x1de + 24 * i + 0x16, k).b(0x3be + i, p.human ? 0 : 1);
    S.l(0x238 + 4 * i, p.out405 ? 0 : bitsOf(c.allies) | 1 << i).l(0x288 + 4 * i, bitsOf(c.buddies) | 1 << i).w(0x2dc + 2 * i, !out(p) ? 0 : p.out405 || p.outYear || 1).b(0x318 + i, p.face || 0).b(0x340 + i, p.human ? 0 : 1); if (fresh) S.b(0x304 + i, p.human ? 1 : 0).b(0x32c + i, p.human ? 255 : nC);
    B.w(0x84 + 10 * i, p.human && !out(p) && (G.done || []).includes(p.id) ? year + 1 : year).w(0x88 + 10 * i, 0).l(0x8a + 10 * i, 0);
  }
  if (fresh) for (let i = nP; i < nP + 3 && i >= 20; i++) S.s(0x10 + 24 * i, 13, SEATNAMES[i - nP]); // (twenty players: the three names follow)
  // ----- the galaxy (CreateGalaxy @8000c)
  const X = (k) => GAL + k, ly = (v) => trunc((v ?? 0) / 10), size = Math.round(G.W * 2), iqNo = IQS.indexOf(o.iq || 'average') + 1, iqOf = (p) => IQS.indexOf(p.iq || o.iq) + 1 || iqNo, bits = (o.alliances === false ? 0 : 1) + (o.novas === false ? 0 : 2) + (o.luck ? 4 : 0) + (o.autoEnd ? 8 : 0), dens = o.density === 'sparse' ? 2 : 1, shape = SHAPES.indexOf(o.shape) + 1, big = SIZES.indexOf(o.size) + 1;
  S.l(X(6), on && !fresh ? Math.imul((G.rs | 0) ^ year, 0x10dcd) + 0x10dcd | 0 : o.seed | 0).w(X(10), nS).w(X(0xc), size).w(X(0xe), shape).w(X(0x10), dens).w(X(0x12), big).w(X(0x14), iqNo).w(X(0x16), bits).w(X(0x18), per).w(X(0x1a), o.timeLimit > 0 ? o.timeLimit : 0).w(X(0x20), o.replays || 0).w(X(0x22), G.armageddons || 0).s(X(0x4c), 0x20, name);
  const spots = new Set(G.stars.map(s => ly(s.x10) + ',' + ly(s.y10))); let z = (o.seed | 0) ^ 0x3039; const rnd = (n) => { z = (Math.imul(z, 0x41c64e6d) + 0x3039) | 0; return ((z >>> 16) & 0x7fff) % n; };
  const spot = () => { for (let i = 0; ; i++) { const x = 1 + rnd(size - 2), y = 1 + rnd(size - 2); if (i > 99 || !spots.has(x + ',' + y)) return [x, y]; } }, designOf = (p, id) => p.designs.find(d => d.id === +id), ID = Math.imul((o.seed | 0) ^ 0x1735, 0x41c64e6d) >>> 1 || 1;
  if (fresh) S.w(X(0), 0x404).l(X(2), ID).l(X(0x1c), 0); const homes = new Set(P.map(p => p.homeStar)); let spare = 0; for (const i of SEATS) { if (seat[i]) S.w(X(0x24 + 2 * i), seat[i].homeStar); else if (fresh) { while (homes.has(spare) && spare < nS) spare++; S.w(X(0x24 + 2 * i), spare < nS ? spare++ : -1); } }
  const kinds = P.map(p => p.designs.filter(d => !d.scrapped || G.fleets.some(f => f.owner === p.id && f.ships[d.id] > 0)).slice(0, 30));
  const power = G.stars.map(s => { // (NoteShipPowers @d15ac: who is strongest seen last; their Scouts, Dreadnoughts and Fighters, then all they have and the colony), and who has ships there (ColonizeAndExplore)
    let r = [-1, 0, 0], here = 0; for (const p of seat) { let a = 0, all = 0; for (const f of G.fleets) if (f.owner === p.id && f.star === s.id && f.to == null) { here |= 1 << N[p.id]; for (const k in f.ships) { const d = designOf(p, k), v = d ? f.ships[k] * rs.shipPower(G, d) : 0; all += v; if (d && kindNo(d) < 3) a += v; } }
      if (s.owner === p.id) all += trunc(trunc((rs.popU(s) + 49) / 50) * (p.tech.weapons + 1) ** 2 / 75); if (all > 0) r = [N[p.id], a, all]; } return r.concat(here); });
  const stars = G.stars.map(s => {
    const r = new Rec().w(0, Math.round(s.t * 10)).w(2, Math.round(s.g * 100)).b(4, n(s.owner)).w(6, s.nova === year ? 110 : s.nova > 0 && s.nova < 1000 ? Math.max(0, s.nova - 100) : s.nova || 0).l(8, s.metal).w(0xc, ly(s.x10)).w(0xe, ly(s.y10)).s(0x1a, 8, s.name).l(0x22, power[s.id][3]);
    if (on && year > 2000) r.w(0x10, power[s.id][0]).l(0x12, power[s.id][1]).l(0x16, power[s.id][2]); else if (fresh) r.w(0x10, 0);
    if (fresh) { const a = spot(), b = dens === 2 ? spot() : [-1, -1]; r.b(5, rnd(224)).w(0x26, a[0]).w(0x28, a[1]).w(0x2a, b[0]).w(0x2c, b[1]); } return r;
  });
  // ----- the mail box's header (CreateMailboxFile @1429f8; +0x5a the turn all have begun and +0x5c that it is under way, CheckIfWaitingToJoin @141db6: a game whose +0x5a is behind waits for ever)
  B.l(0x60, bitsOf(people.filter(p => p.auto).map(p => p.id))).l(0x164, year === 2000 ? 0 : ownWay(bitsOf(P.filter(out).map(p => p.id)))).w(0x5a, year).w(0x5c, 1).w(0x7e, year).w(0x17c, shape).w(0x17e, dens).w(0x180, big).w(0x182, iqNo).w(0x184, bits).w(0x186, per).w(0x188, o.timeLimit > 0 ? o.timeLimit : 0).w(0x18e, nC).w(0x1b2, nP).w(0x1b4, people.length).s(0x1be, 0x20, name);
  let told = 0; for (const p of P) if (p.told405) told |= 1 << N[p.id]; if (fresh) B.w(0, 0x195).w(2, 2).w(4, 1).l(6, 1).l(0x168, 0x400).l(0x16c, 0x600).l(0x170, BOX).l(0x1b6, ID).l(0x1ba, ID).l(0x160, told);
  // ----- the battles to review: the files' own keep their numbers, the others go on from the last
  let last = kept ? kept.F.last : 0; const num = new Map(), battles = [], full = 200 - nP; if (kept) for (const [k] of kept.F.battles) battles.push([k, null]);
  for (const R of (G.oldDuels || []).concat(G.battles || []).sort((a, b) => a.id - b.id)) {
    if (kept && R.n20 != null) { num.set(R.id, R.n20); continue; } if (!R.re || R.re.seed == null || R.re.rounds == null) continue;
    const X = R.re, all = X.ships[0].length + X.ships[1].length; if (all > 60) continue; const b = new Uint8Array(0x20e + SHIP * all), r = new Rec(), w = (k, v) => r.w(2 * k, v), sum = (L) => L.reduce((a, e) => a + e[1], 0), id = last++; let i = 0;
    w(0, n(X.A)); w(1, n(X.D)); w(2, sum(X.ships[0])); w(3, sum(X.ships[1])); r.l(0xf8, X.php); w(0x7e, X.pW); w(0x7f, X.pS); r.l(0x100, X.seed); w(0x82, X.lk[0]); w(0x83, X.lk[1]); w(0x84, R.star); w(0x85, R.year); r.l(0x10c, X.debris); w(0x88, n(X.win)); r.l(0x18c, X.pop1); w(0xc8, X.rounds); w(0xc9, X.ships[0].length); w(0xca, all);
    X.ships.forEach((L, k) => L.forEach(([did, c], j) => { const p = P[k ? X.D : X.A], d = designOf(p, did); w((k ? 0x40 : 4) + i, c); w(0x8a + i, X.left[k][j]); w(0xcb + i, kinds[p.id].indexOf(d)); if (d) kindRec(G, p, d).into(b.subarray(0x20e + SHIP * i)); i++; }));
    battles.push([id, r.into(b)]); num.set(R.id, id); if (last > 30000) last = 0;
    if (battles.length > full) { const e = last - (150 - 3 * nP); for (let k = 0; k < battles.length;) if (battles[k][0] < e && battles[k][0] >= e - 200) battles.splice(k, 1); else k++; } // (ExpungeOldBattlePieces @9075a, when the 200 places are full)
  }
  const fought = {}; for (const R of (G.oldDuels || []).concat(G.battles || [])) if (num.has(R.id)) for (const q of R.sides) { const k = q + ' ' + R.star; if (!fought[k] || fought[k].year < R.year || fought[k].year === R.year && fought[k].id < R.id) fought[k] = R; }
  // ----- each player's record, fleets and view
  const players = seat.map((p, i) => {
    const T = new Rec(), c = p.chg || {}, ks = kinds[p.id], A = character(G, p), mine = new Set(G.stars.filter(s => s.owner === p.id).map(s => s.id)), gone = out(p), w = (o, v) => T.w(o, v), l = (o, v) => T.l(o, v);
    l(0, p.tm).l(4, p.oInc != null ? p.oInc : p.lastGross).l(8, p.net301).l(0xc, c.income).l(0x10, p.savings).l(0x14, p.oInterest).l(0x18, p.lim405 != null ? p.lim405 : trunc((p.oInc || 0) / 2) * -10).l(0x1c, p.metal).l(0x20, p.oRefund).l(0x24, c.metal).w(0x30, t10(p)).w(0x32, Math.round(p.homeG * 100));
    const tot = TECHS.reduce((a, t) => a + (p.talloc[t] || 0), 0); // (the page keeps the shares as parts of one)
    TECHS.forEach((t, k) => { w(0x34 + 2 * k, p.tech[t]); w(0x40 + 2 * k, p.tprog[t]); w(0x4c + 2 * k, tot > 0 && tot <= 2 ? Math.round(p.talloc[t] * 1000 / tot) : p.talloc[t]); });
    w(0x64, n(p.giveTo));
    w(0x58, on && year !== 2000 ? 1 : 0) /* (told already who is out: the reports are in the file) */.w(0x5a, p.surrenderTo == null ? -1 : p.surrenderTo < 0 ? nP : n(p.surrenderTo)).w(0x5c, FLAGS.reduce((a, k, b) => a | ((p.flags || {})[k] ? 1 << b : 0), 0)).w(0x5e, p.colorJoke).l(0x60, p.timeBank405).w(0x6a, ks.length); if (fresh) w(0x66, p.human ? 1 : 0);
    l(0x18c2, p.out405 ? 0 : bitsOf(p.allies) | 1 << i).l(0x18c6, bitsOf(p.buddies) | 1 << i).w(0x18ca, p.armageddon ? 1 : 0).w(0x18cc, p.popMiles).l(0x18ce, p.hand405); const st = p.st405 || {}; ['g', 'k', 'ek', 'b', 'd', 'ed'].forEach((k, j) => l(0x18d6 + 4 * j, st[k]));
    w(0x6fc, A.upfront).l(0x700, A.reqInc).w(0x704, A.colDef).w(0x706, A.metalDef).w(0x714, A.attDom).w(0x716, A.defDom).w(0x718, A.aggr).w(0x71a, A.style).w(0x71c, A.metalF).w(0x71e, A.saveGoal).w(0x720, A.satShield).w(0x726, A.minFleet); if (fresh) w(0x6fe, p.human ? [4, 3, 3, 2, 1][Math.max(0, SKILLS.indexOf(p.skill || p.start))] : A.iq > 0 ? A.iq : iqOf(p)).w(0x722, 0).w(0x724, 500);
    TECHS.forEach((t, k) => w(0x708 + 2 * k, A.tw[t])); TYPES.slice(0, 6).forEach((t, k) => w(0x750 + 2 * k, A.retire[t]).w(0x75c + 2 * k, A.redesign[t]));
    for (const j of SEATS) { const q = seat[j]; if (!q && !fresh) continue; const g = q && q.id, home = q && p.human && (p.knows405 || {})[g]; w(0x728 + 2 * j, q && A.att[g] != null ? A.att[g] : 300).b(0x768 + j, q && A.told[g] ? +A.told[g] || 1 : 0).w(0x77c + 2 * j, home ? g100(q) : q && !p.human && A.prefG[g] != null ? A.prefG[g] : -1).w(0x7a4 + 2 * j, home ? t10(q) : q && !p.human && A.prefT[g] != null ? A.prefT[g] : -1); }
    // the messages and gifts of this turn
    const box = (p.outbox || []).slice(0, 10), aim = (t) => GROUPS.includes(t) ? nP + GROUPS.indexOf(t) : n(t); w(0x16ce, box.length); box.forEach((m, k) => { const o = 0x16d0 + VIEW * k, c = m.code - 0x40e, who = c === 2 || c === 3 || c === 12; w(o, i).w(o + 2, aim(m.to)).w(o + 0x2c, m.code); if (c === 15) T.s(o + 4, 0x28, m.text); else { const own = OWN.includes(m.code) && m.a != null, both = m.b != null && m.a === m.b && c === 3 && m.b >= 0; w(o + 4, c === 11 ? m.g : who || both || own ? n(m.a) : m.a || 0).w(o + 6, c === 11 ? m.t : own ? (m.b == null ? 0 : n(m.b)) : both ? n(m.b) : m.b || 0); } });
    const gifts = (G.gifts || []).filter(g => g.from === p.id).slice(0, 3); w(0x189c, gifts.length); gifts.forEach((g, k) => { const o = 0x189e + 12 * k; w(o, i).w(o + 2, n(g.to)).l(o + 4, g.metal).l(o + 8, g.money); });
    // the budget's rows
    if (rs.noteOrders) rs.noteOrders(G, p); // (the list as 4.0.5 would have saved it)
    const rows = ((p.open301 && p.open301.slots) || p.slots301 || ['sav', 'tech'].concat(p.colOrder || [])).filter(k => typeof k !== 'number' || mine.has(k)).map(k => {
      const r = new Rec(); if (typeof k !== 'number') { r.w(0, 1000 * (p.budget[k === 'sav' ? 'savings' : 'tech'] || 0)).l(6, k === 'sav' ? -100000 : -50000).b(0x13, k === 'sav' ? 15 : 6).w(0x16, k === 'sav' ? -2 : -1); return { key: k, r }; }
      const s = G.stars[k], [t, m] = rs.bars(s); return { key: k, r: r.w(0, 1000 * (p.budget.col[k] || 0)).w(2, t).w(4, m).l(6, s.oInc).l(10, rs.popU(s)).w(0xe, rs.builtAt(G, p, k)).b(0x10, s.oStarve ? 1 : 0).b(0x11, s.abandon301 ? 1 : 0).b(0x12, s.done301 ? 1 : 0).b(0x13, t < 0 ? 4 : m < 0 ? (ratio(p, s.g) > 256 ? 1 : 0) : 14).w(0x14, s.oSink).w(0x16, k) };
    });
    // the fleets: by class, the newest first, one type each
    const fleets = []; for (const f of G.fleets) if (f.owner === p.id) for (const k in f.ships) { const d = designOf(p, k), t = ks.indexOf(d); if (d && t >= 0 && f.ships[k] > 0) fleets.push({ f, d, t, key: f.id + ' ' + k }); }
    // the list's order (rs.fleetList: NewFleet @f000c, FUN_00415db0)
    { const at = new Map(rs.fleetList(G, p).map((f, i) => [f.id, i])); fleets.sort((a, b) => at.get(a.f.id) - at.get(b.f.id)); }
    for (const e of fleets) {
      const { f, d, t } = e, fly = f.to != null, fin = fly ? (f.routeTo != null ? f.routeTo : f.path && f.path.length ? f.path[f.path.length - 1] : f.to) : f.routeTo != null && (f.path || f.dest != null) ? f.routeTo : f.dest != null ? f.dest : -1, next = fly ? f.to : f.dest != null ? f.dest : fin >= 0 && f.path && f.path.length ? f.path[0] : fin, V = Math.max(1, d.V);
      const legs = fin < 0 ? [] : [next].concat(f.path || []).filter((q, j, L) => q != null && L.indexOf(q) === j), far = (a, b) => HO.starDist(G, a, b); let at = fly ? f.from : f.star, dist = 0, turns = 0, leg = 0, left = 0;
      legs.forEach((q, j) => { const D = j === 0 && fly ? f.dist : far(at, q), T = j === 0 && fly ? Math.ceil(Math.max(0, D - (f.prog || 0)) / V) : Math.ceil(D / V); if (j === 0) { leg = D; left = T; } dist += D; turns += T; at = q; });
      e.r = new Rec().w(0, f.ships[d.id]).w(2, Math.max(0, d.R - f.fuel)).w(4, t).b(6, d.type === 'colony' && f.colonists > 0 ? 1 : 0).b(7, f.scrap301 ? 1 : 0).b(8, 0).b(9, f.newThisTurn ? 1 : 0).w(10, fly ? -1 : f.star).w(12, fly ? f.from : f.star).w(14, next).w(16, leg).w(18, left).w(20, fin).w(22, dist).w(24, fin < 0 && f.left301 && f.left301[0] === f.star ? f.left301[1] : turns).w(26, -1);
    }
    w(0x28, rows.length).w(0x2c, fleets.length);
    // what the player knows of each star (SetPlanetTypesForStar @d020a: the class and the picture)
    const V = G.stars.map(s => {
      const k = (p.know || {})[s.id] || {}, x = k.x301 || {}, own = s.owner === p.id && !gone, been = own || k.seen >= 0 && k.explored, R = fought[p.id + ' ' + s.id], y = !own && s.nova > 1000 && !k.all405 ? -1 : !been ? 0 : year === 2000 ? 2000 : own && !(k.seen >= 0) ? year : Math.min(year, 2000 + 10 * k.seen), by = x.by || 0, ow = own ? p.id : k.owner != null ? k.owner : -1;
      const its = own && !(k.explored && k.g != null), g = its ? s.g : k.g, t = its ? s.t : k.t, metal = its ? s.metal : k.metal || 0, /* (their own star too by their record of it: somebody who joined as the game began has the home they asked for there, not the star they got, until a turn is played) */ [cls, icon] = look(G, p, s, { been, own, ow, g, t, metal, by }), r = new Rec();
      r.w(0, y); if (been || fresh) r.w(2, been ? Math.round(g * 100) : 0).w(4, been ? Math.round(t * 10) : 0).l(6, been ? metal : 0); // (unseen: whatever was there)
      r.w(14, by).l(18, x.e16 || 0).l(22, x.e1a || 0).l(26, x.e1e || 0).l(30, x.e22 || 0).w(34, n(ow)).w(36, R && R.year >= by ? num.get(R.id) : x.no || (by ? -8 : 0)).l(38, x.pop || 0); if (R || fresh) r.w(16, R && R.re ? n(R.re.win) : -1); /* (who won there stays known when the battle's record is gone) */ if (fresh) r.w(42, 0).w(44, -1);
      r.pic = new Rec().w(10, cls).w(12, icon); r.pic.now = on; /* (the program draws them all again each turn) */ return r;
    });
    return { p, T, types: ks.map(d => ({ key: d.id, r: kindRec(G, p, d) })), old: p.oldNames, rows, fleets, V, log: (raw) => reports(p, raw), graph: (raw) => graph(G, p, raw, kept ? kept.year : null) };
  });
  // the reports: the file's own, then the new ones; at eighty the oldest ten go (AddNewMessage @151e56). A computer's the same (rs.tellComputer)
  function reports(p, raw) {
    const L = raw ? raw.slice() : [], add = (r) => { if (L.length >= LOG) L.splice(0, 10); L.push(r); }, lost = new Set();
    if (p.human) for (const m of (p.reportLog || []).concat(p.inbox || [])) { if (kept && (m.r20 >= 0 || m.r20 === -1 && kept.year === year)) continue; const r = recordFrom(G, p, m, N, (id) => num.get(id)); if (r) add(r.slice()); else if (r === null) lost.add(m.text); }
    else if (on && !p.told301) { const r = new Uint8Array(REPORT); view(r).setInt16(0, 1012); view(r).setInt16(2, year); add(r); for (const e of ((p.ai || {}).ev || []).concat(p.news || [])) for (const r of reportsFor(e, N)) add(r); } // (a game the remake kept before 24 Dec 2026, its turn played without them: the ones it will answer)
    else for (const [text, star, battle, own] of p.told301 || []) { const r = recordFrom(G, p, { text, star, battle, own }, N, (id) => num.get(id)); if (r) add(r.slice()); else if (r === null) lost.add(text); }
    if (lost.size) warn.push(`${p.name}: reports 4.0.5 has no words for: ${[...lost].slice(0, 5).join(' | ')}`); return L;
  }
  const chat = (G.chat405 || []).map(l => ({ n: l.n, tail: l.tail, seat: l.seat >= 0 && l.seat < 99 ? N[l.seat] ?? 99 : l.seat, text: String(l.text) }));
  return { S, B, stars, players, battles, last, nP, nS, warn, name, big, year, chat };
}
// a ship type (56 bytes): what it costs and can take is worked out as the program does (js/rules-405.js designCost)
function kindRec(G, p, d) {
  const c = HO.designCost(G, d); let n = 0; for (const f of G.fleets) if (f.owner === p.id) n += f.ships[d.id] || 0;
  return new Rec().w(0, kindNo(d)).w(2, d.R).w(4, d.V).w(6, d.W).w(8, d.S).w(10, Math.max(0, d.M)).l(12, d.free ? c.money : c.protoTotal).l(16, c.money).l(20, c.metal).l(24, c.att).w(28, d.built).w(30, n).w(32, -1).l(34, c.hp).w(38, d.scrap301 ? 1 : 0).s(40, 16, d.name);
}
// a computer's character, or for a person the one Auto Play would use, drawn on a copy: the game's own dice aren't thrown
function character(G, p) { if (p.ai && p.ai.v405) return p.ai; const g = Object.create(G); g.rs = (G.opts.seed ^ (p.id + 1) * 7919) >>> 0; return HO.aiOf(G).autoplayAI(g, Object.create(p)); }
const ratio = (p, g) => { const a = g100(p), b = Math.max(1, Math.round(g * 100)); return b < a ? trunc(a * 100 / b) : trunc(b * 100 / a); }; // (ComputeGravRatio)
const plain = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // (EqualString with neither letter's case nor accents told apart)
function look(G, p, s, { been, own, ow, g, t, metal, by }) { // (4.0.5's pictures go by the gravity itself, light to heavy, then hot or cold for the middle ones, no metal for the others)
  const h = t10(G.players[G.cur] && G.players[G.cur].human ? G.players[G.cur] : p) /* (by the home of the player at the screen, whoever's list this is) */, r = been ? trunc(Math.round(g * 100) * 100 / g100(p)) : 0, D = 1000 + [0x27, 0x3c, 0x55, 0x78, 0xaf, 0x101].filter(x => r >= x).length, mid = D >= 1002 && D <= 1004, cold = h - Math.round((t || 0) * 10) >= 1000, hot = Math.round((t || 0) * 10) - h >= 1000, w = p.female ? 500 : 0; let c, i;
  if (own) { if ((s.oInc || 0) >= 0) { c = 0; i = ((s.oInc || 0) < 30000 ? 1406 : 1405) + w;
    { const now = new Date(), who = WIN ? { Peter: 'peter', Howard: 'howard' }[p.name] : plain(p.name); if (now.getMonth() === 11 && now.getDate() === 25) i = 1404; else if (s.oInc >= 30000 && (who === 'peter' || who === 'howard')) i += (who === 'peter' ? 3115 : 3116) - 1405; } } // (Windows, FUN_00438f47: the name spelled exactly so)
  else { c = mid ? 2 : 4; i = D + 50 + (mid ? cold ? 50 : hot ? 100 : 0 : metal < 250 ? 100 : 0); } }
  else if (ow != null && ow >= 0) { const q = G.players[ow]; c = 7; i = 2000 + (q.female ? 500 : 0) + (q.face || 0); }
  else if (been) { c = 6; i = D + (mid ? cold ? 200 : hot ? 250 : 0 : metal < 250 ? 100 : 0); }
  else if (by) { c = 7; i = WIN ? 2020 : 1402; } else { c = 8; i = G.fleets.some(f => f.owner === p.id && !f.scrap301 && bound(f) === s.id) ? 1401 : 1400; }
  return [c, s.nova ? 1403 : i];
}
// a player's Graph History (SaveGraphInfo @d1852): the file's own, then each new year added as the program does
function graph(G, p, raw, from) {
  const u = new Uint8Array(GRAPH), d = view(u), nP = G.players.length, most = (k) => d.getInt32(0x3ec + 4 * k), at = (r, k) => 4 + 10 * r + k; if (raw && raw.length === GRAPH) u.set(raw);
  for (const e of p.hist || []) {
    const y = e.y + 10, x = e.hx || {}; if (from != null && y <= from) continue; if (!d.getInt16(0)) { d.setInt16(0, y); [100000, 50000, 100000, 10000, 1000000].forEach((v, k) => d.setInt32(0x3ec + 4 * k, v)); for (let k = 5; k < 10; k++) d.setInt32(0x3ec + 4 * k, 6 * (nP - 1)); }
    let row = trunc((y - d.getInt16(0)) / 10); if (row > 99) { const n = row - 99; u.copyWithin(4, 4 + 10 * n, 4 + 1000); d.setInt16(0, y - 990); row = 99; } for (let r = trunc((d.getInt16(2) - d.getInt16(0)) / 10) + 1; d.getInt16(2) && r < row; r++) u.fill(0x80, at(r, 0), at(r, 10)); d.setInt16(2, y);
    [x.net != null ? x.net : e.inc, x.met, x.sav, x.pw, x.people != null ? x.people : 1000 * (e.pop || 0)].forEach((v, k) => {
      v = trunc(v || 0); const m = v < 1 ? v * -5 : v, old = most(k); if (m > old) { const M = trunc((m + 49999) / 50000) * 50000; d.setInt32(0x3ec + 4 * k, M); for (let r = 0; r < row; r++) if (d.getInt8(at(r, k)) !== -128 && M) d.setInt8(at(r, k), trunc(d.getInt8(at(r, k)) * old / M)); }
      const q = trunc(most(k) / 127); if (q) d.setInt8(at(row, k), trunc(v / q));
    });
    const o = x.o != null ? x.o : most(5) / 6; if (o > 0 && o * 6 !== most(5)) for (let k = 5; k < 10; k++) { const old = most(k); d.setInt32(0x3ec + 4 * k, 6 * o); if (old) for (let r = 0; r < row; r++) { const c = d.getInt8(at(r, k)); if (c === -128) break; d.setInt8(at(r, k), trunc(c * 6 * o / old)); } }
    for (let k = 0; k < 5; k++) d.setInt8(at(row, 5 + k), Math.round(((x.tr || [])[k] || 0) * most(5 + k) / 100 / 3) * 3);
  }
  return u;
}
// the record's sum (CalcCheatCheckSum @d225c, +0x18d2): four longs, six words, and each row's income and people
function checksum(rec) { const d = view(rec); let a = d.getInt32(0x1c) + d.getInt32(0x10) + d.getInt32(4) + d.getInt32(0); for (const o of [0x34, 0x36, 0x38, 0x3a, 0x3c, 0x5c]) a += d.getInt16(o); for (let k = 0; k < d.getInt16(0x28); k++) a += d.getInt32(TOP + ROW * k + 6) + d.getInt32(TOP + ROW * k + 10); return a | 0; }
// the records as the two files. B: the kept game's own records, F: the kept files' pieces: what is the same in the two keeps F's bytes
function bytesOf(A, B, F) {
  const from = (raw, n) => { const b = new Uint8Array(n); if (raw) b.set(raw.subarray(0, n)); return b; }, gal = A.S.into(from(F && F.gal, STARS + STAR * A.nS), B && B.S), box = A.B.into(from(F && F.box, BOX), B && B.B), h = view(box);
  chatIn(box, A.chat); A.stars.forEach((r, i) => r.into(gal.subarray(STARS + STAR * i, STARS + STAR * (i + 1)), B && B.stars[i])); const was = (L, k) => L ? L.findIndex(e => e.key === k) : -1;
  // rows laid out afresh: each keeps the bytes of its own old row
  const rows = (L, W, raw, at, size, to, dst) => L.forEach((e, i) => { const k = raw ? was(W, e.key) : -1, b = dst.subarray(to + size * i, to + size * (i + 1)); b.fill(0); if (k >= 0) b.set(raw.subarray(at + size * k, at + size * (k + 1))); e.r.into(b, k >= 0 ? W[k].r : null); });
  const packets = A.players.map((q, i) => {
    const Q = F && F.P[i], b = B && B.players[i], R = Q && Q.rec, d = R && view(R), had = d ? d.getInt16(0x2a) : 0, places = (n, had, first, more) => { let k = had || first; while (k < n) k += more; return k; }, np = places(q.rows.length, had, 4, 3), rec = new Uint8Array(TOP + ROW * np); if (R) rec.set(R.subarray(0, TOP));
    q.T.into(rec, b && b.T); rows(q.types, b && b.types, R, KIND, SHIP, KIND, rec);
    (q.old || []).slice(0, 30 - q.types.length).forEach((n, k) => { const o = KIND + SHIP * (q.types.length + k) + 0x28; if (pstr(rec, o, 16) !== n) putS(rec, o, 16, n); }); /* (the names left behind the list count as taken: js/rules-405.js newDesign) */ if (R) rec.set(R.subarray(TOP, TOP + ROW * Math.min(np, had)), TOP); rows(q.rows, b && b.rows, R, TOP, ROW, TOP, rec);
    const D = view(rec), n = d ? d.getInt16(0x7cc) : 0, log = q.log(R ? [...Array(n).keys()].map(k => R.slice(REPS + REPORT * k, REPS + REPORT * (k + 1))) : null); D.setInt16(0x7cc, log.length); log.forEach((r, k) => rec.set(r, REPS + REPORT * k));
    const fp = places(q.fleets.length, d ? d.getInt16(0x2e) : 0, 5, 10), fleets = new Uint8Array(FLEET * fp); D.setInt16(0x2a, np); D.setInt16(0x2e, fp); if (Q) fleets.set(Q.fleets.subarray(0, fleets.length)); rows(q.fleets, b && b.fleets, Q && Q.fleets, 0, FLEET, 0, fleets);
    const vw = new Uint8Array(VIEW * A.nS); if (Q) vw.set(Q.view.subarray(0, vw.length)); q.V.forEach((r, k) => { const u = vw.subarray(VIEW * k, VIEW * (k + 1)); r.into(u, b && b.V[k]); r.pic.into(u, b && b.V[k].pic); });
    D.setInt32(0x18d2, checksum(rec)); const u = new Uint8Array(rec.length + fleets.length + vw.length); u.set(rec); u.set(fleets, rec.length); u.set(vw, rec.length + fleets.length);
    let z = compress(u); const plain = z.length >= u.length; if (plain) z = u; const k = new Uint8Array(20 + z.length), e = view(k); e.setInt16(0, i); e.setInt16(2, Q && !B ? 0 : A.year); e.setInt32(4, rec.length); e.setInt32(8, fleets.length); e.setInt32(12, vw.length); e.setInt32(16, plain ? 0 : u.length); k.set(z, 20); return k;
  });
  // the places: as large as the galaxy's size could need (CreateMailboxFile: 190 stars for a Humongous one, else 23 a size and 9), or a packet does
  let slot = F ? F.slot : WIN ? 0x61aa /* (Windows': 190 colonies, fleets and stars, unpacked) */ : ((((A.big === 5 ? 190 : A.big * 23 + 9) - 4) * 0x2f + 0x194e >> 9) + 1) * 0x200; for (const k of packets) while (k.length > slot) slot += 0x200;
  const go = BOX + slot * A.nP, moved = F && go !== F.go, size = F && !moved ? Math.max(F.tail, go + gal.length) : go + (Math.floor((gal.length + 0x1ff) / 0x200)) * 0x200, data = new Uint8Array(size); h.setInt32(0x174, slot); h.setInt32(0x178, go); h.setInt16(0x80, gal.length);
  if (F && F.whole && !moved) data.set(F.whole.subarray(0, Math.min(size, F.whole.length))); packets.forEach((k, i) => { h.setUint16(0x86 + 10 * i, k.length); data.set(k, BOX + slot * i); }); data.set(box); data.set(gal, go);
  // the History: the pieces in the order they stood, each player's graph with its new years, then the new battles
  const now = new Map(A.battles), L = []; for (const [kind, id, u] of F ? F.order : []) { if (kind === 4) { if (now.has(id)) L.push([4, id, u]); now.delete(id); } else if (kind === 5 && A.players[id]) L.push([5, id, A.players[id].graph(u)]); else L.push([kind, id, u]); }
  if (A.year > 2000) A.players.forEach((q, i) => { if (!L.some(e => e[0] === 5 && e[1] === i)) L.push([5, i, q.graph(null)]); }); for (const [id, u] of now) if (u) L.push([4, id, u]); // (a new game's has none yet)
  if (WIN) for (const e of L) e[2] = e[0] !== 5 && F && F.raw.get(e[0] + ' ' + e[1]) || turned(e[0], e[2], true); // (a battle there already keeps its own bytes)
  let end = PIECES; const hist = new Uint8Array(end + L.reduce((a, e) => a + e[2].length, 0)), d = view(hist); d.setInt32(0, view(gal).getInt32(GAL + 2), WIN); d.setInt16(8, L.length, WIN); d.setInt16(10, A.last, WIN);
  L.forEach(([k, id, u], i) => { const o = 12 + 12 * i; d.setInt16(o, k, WIN); d.setInt16(o + 2, id, WIN); d.setInt32(o + 4, end, WIN); d.setInt32(o + 8, u.length, WIN); hist.set(u, end); end += u.length; }); d.setInt32(4, end, WIN); return { data, hist };
}
// the files for the game: { data, history, warn, same: the kept files, nothing done since }. K: the kept files' { sh4, history, G: the game as it was read }
let compose = function (G, K) {
  if (!K) { const A = build(G, null), z = bytesOf(A, null, null); return { data: z.data, history: z.hist, warn: A.warn }; }
  const F = pieces(K.sh4, K.history), k = { F, year: K.G.year }, A = build(G, k), B = build(K.G, k), a = bytesOf(A, B, F), b = bytesOf(B, B, F), eq = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]); F.whole = K.sh4;
  if (eq(a.data, b.data) && eq(a.hist, b.hist)) return { data: K.sh4, history: K.history || null, warn: A.warn, same: true }; const z = bytesOf(A, B, F); return { data: z.data, history: z.hist, warn: A.warn };
}
// ---------- Mac 4.0.1's files ----------
// The same mail box with another number (0x191), which each program asks for (OpenMailboxFile, 4.0.1 @143490): the header has a word less before +0x66, no long at +0x164 (who is out) and no 20 bytes at +0x3be; the galaxy has 4 bytes
// less before the names, a name less (Your Buddies) and no 20 bytes at +0x340 (who is a computer: in 4.0.1 the first ones are, as many as its third byte says; CreateGalaxy @8000c of each). And 4.0.5 put a line among
// the reports' words (STR# 6040, 2: the demo's), so its numbers from 1002 on are 4.0.1's and one. Here such a file is turned into 4.0.5's kind and back: [4.0.1's place, 4.0.5's, how long]
const HEAD = [[0, 0, 0x66], [0x66, 0x68, 0xfc], [0x162, 0x168, 0x256]], GALAXY = [[0, 0, 8], [8, 0xc, 4], [0xc, 0x10, 0x210], [0x21c, 0x238, 0x108]], MORE = 0x30, is401 = (b) => b.length > BOX && view(b).getInt16(0) === 0x191;
// (4.0.1's sum of a record, @d231c: no Range, no Miniaturization and no budget rows in it. A record whose sum is another is "cheating" to the program, which says so to everybody)
const sum401 = (rec) => { const d = view(rec); return [0, 4, 0x10, 0x1c].reduce((a, o) => a + d.getInt32(o), 0) + [0x36, 0x38, 0x3a, 0x5c].reduce((a, o) => a + d.getInt16(o), 0) | 0; };
// a player's packet with its reports' and its messages' numbers moved by one, and its sum as the other program works it out
function renumbered(raw, by) {
  const q = view(raw), n = q.getInt32(16), u = n ? expand(raw.subarray(20), n) : raw.slice(20), d = view(u), move = (o) => { const c = d.getInt16(o); if (c > (by > 0 ? 1000 : 1001)) d.setInt16(o, c + by); };
  if (u.length < TOP) throw bad(); for (let k = 0; k < Math.min(LOG, d.getInt16(0x7cc)); k++) move(REPS + REPORT * k); for (let k = 0; k < Math.min(10, d.getInt16(0x16ce)); k++) move(0x16d0 + VIEW * k + 0x2c);
  { const s = d.getInt32(0x18d2); if (s && s === (by > 0 ? sum401 : checksum)(u)) d.setInt32(0x18d2, (by > 0 ? checksum : sum401)(u)); }
  const z = compress(u), plain = z.length >= u.length, out = new Uint8Array(20 + (plain ? u : z).length); out.set(raw.subarray(0, 20)); out.set(plain ? u : z, 20); view(out).setInt32(16, plain ? 0 : u.length); return out;
}
// b as the other's file. up: from 4.0.1's to 4.0.5's. was: how long the file was that this one takes the place of
function moved401(b, up, was) {
  const h = view(b), at = (o) => { const m = HEAD.find(m => o >= m[0] && o < m[0] + m[2]); return up ? o : o + m[1] - m[0]; }, put = (L, s, d) => { for (const [x, y, n] of L) d.set(s.subarray(up ? x : y, (up ? x : y) + n), up ? y : x); };
  const nP = h.getInt16(at(0x1ac)), from = h.getInt32(at(0x16a)), slot0 = h.getInt32(at(0x16e)), go0 = h.getInt32(at(0x172)); if (nP < 1 || nP > 20 || slot0 < 0x200 || go0 < BOX || go0 + GAL > b.length) throw nP === 0 || go0 === 0x7fff ? Object.assign(new Error('this game has not begun: its players have not all joined'), { empty: true }) : bad();
  const packs = [...Array(nP).keys()].map(i => { const n = h.getUint16(at(0x84 + 10 * i)), o = from + slot0 * i; return n < 24 || o + n > b.length ? null : renumbered(b.subarray(o, o + n), up ? 1 : -1); });
  let slot = slot0; for (const k of packs) while (k && k.length > slot) slot += 0x200;
  const go = from + slot * nP, size0 = h.getUint16(at(0x7e)), size = size0 + (up ? MORE : -MORE), g = b.subarray(go0, go0 + size0), gal = new Uint8Array(size); put(GALAXY, g, gal); gal.set(g.subarray(up ? 0x324 : 0x354), up ? 0x354 : 0x324);
  const box = new Uint8Array(BOX), d = view(box), w = (o) => up ? HEAD.reduce((a, m) => o >= m[0] && o < m[0] + m[2] ? o + m[1] - m[0] : a, o) : o; put(HEAD, b, box); box.set(b.subarray(0x400, BOX), 0x400); d.setInt16(0, up ? 0x195 : 0x191);
  if (up) for (let i = 0; i < nP; i++) { gal[0x340 + i] = box[0x3be + i] = i < gal[2] ? 1 : 0; if (view(gal).getInt16(4) > 2000 && view(gal).getInt16(0x2dc + 2 * i)) d.setInt32(0x164, d.getInt32(0x164) | 1 << i); }
  const out = new Uint8Array(up ? Math.max(go + size, b.length + MORE + slot * nP - slot0 * nP) : Math.max(was || 0, go + (Math.floor((size + 0x1ff) / 0x200)) * 0x200)); d.setInt32(w(0x16e), slot); d.setInt32(w(0x172), go); d.setInt16(w(0x7e), size);
  packs.forEach((k, i) => { if (k) { d.setUint16(w(0x84 + 10 * i), k.length); out.set(k, from + slot * i); } }); out.set(box); out.set(gal, go); return out;
}
// ---------- a game saved too early (the patch's earlySave; Jake, 25 Dec 2026) ----------
// On a network every machine works the new year out itself. File > Save is let as soon as one's own has (MailboxFileNeedsSaving @14293a), and it writes the new galaxy; a machine still at the old year then never works it out (CheckUpdateTurn @141b2c),
// so the header's year (+0x5a) stays behind (CheckAllInNewYear @1433e0) and End Turn refuses for ever (EndTurnMenuCall @0e0920, ALRT 3260). Seen: the private repo's audit/win-4.0.5/network-mac-2026-12-25, stuck/stuck-2280.
// Such a file: several people, the galaxy's year past the header's, and somebody still in whose record (its year, +0x84 + 10i) is from before the galaxy's. -> { year, was, late: [their numbers], names } or null
const early = (b) => {
  if (b.length < BOX) return null; const v4 = is401(b); let u = b, F; try { if (v4) u = moved401(b, true); F = pieces(u); } catch (e) { return null; }
  const B = view(F.box), S = view(F.gal), year = S.getInt16(4), was = B.getInt16(0x5a), seats = [...Array(F.nP).keys()].filter(i => !F.gal[0x340 + i] && S.getInt16(0x2dc + 2 * i) === 0);
  const late = seats.filter(i => F.P[i] && B.getInt16(0x84 + 10 * i) < year); if (seats.length < 2 || was >= year || !late.length) return null;
  return { year, was, late, names: late.map(i => pstr(F.gal, 0x10 + 24 * i, 12)), F, u, v4 };
};
// The file with everybody in the galaxy's year. What the missed turn did to those left behind isn't in it, so their records stand as they gave them in, orders and all, and the orders are carried out a turn late. Only what the galaxy
// contradicts goes: a colony that isn't theirs any more (its share to savings) and ships at a star that has blown up; a star theirs by the galaxy alone (settled in the missed turn, its ship still on the way by their record) is nobody's again.
function unstick(b) {
  const E = early(b); if (!E) return b; const { F, year, late } = E, out = Uint8Array.from(E.u), h = view(out), gal = F.gal, G4 = view(gal), at = (st) => STARS + STAR * st, at0 = h.getInt32(0x170);
  for (const i of late) {
    const Q = F.P[i], R = Q.rec, P = view(R), fl = Q.fleets, mine = new Set(), row = (k) => R.subarray(TOP + ROW * k, TOP + ROW * (k + 1)); let n = P.getInt16(0x28), given = 0;
    for (let k = 0; k < n; k++) { const st = P.getInt16(TOP + ROW * k + 0x16); if (st < 0) continue; if (st < F.nS && G4.getInt8(at(st) + 4) === i) { mine.add(st); continue; } given += P.getInt16(TOP + ROW * k); R.copyWithin(TOP + ROW * k, TOP + ROW * (k + 1), TOP + ROW * n); row(--n).fill(0); k--; }
    for (let k = 0; given && k < n; k++) if (P.getInt16(TOP + ROW * k + 0x16) === -2) P.setInt16(TOP + ROW * k, P.getInt16(TOP + ROW * k) + given); P.setInt16(0x28, n);
    for (let st = 0; st < F.nS; st++) if (G4.getInt8(at(st) + 4) === i && !mine.has(st)) G4.setInt8(at(st) + 4, -1);
    let m = P.getInt16(0x2c); const f = view(fl); for (let k = 0; k < m; k++) { const st = f.getInt16(FLEET * k + 10); if (st < 0 || st >= F.nS || G4.getInt16(at(st) + 6) < 110) continue; fl.copyWithin(FLEET * k, FLEET * (k + 1), FLEET * m); fl.fill(0, FLEET * (m - 1), FLEET * m); m--; k--; } P.setInt16(0x2c, m);
    P.setInt32(0x18d2, checksum(R)); const u = new Uint8Array(R.length + fl.length + Q.view.length); u.set(R); u.set(fl, R.length); u.set(Q.view, R.length + fl.length);
    let z = compress(u); const plain = z.length >= u.length; if (plain) z = u; if (20 + z.length > F.slot) throw bad(); const k = out.subarray(at0 + F.slot * i, at0 + F.slot * (i + 1)), e = view(k); e.setInt16(2, year); e.setInt32(16, plain ? 0 : u.length); k.set(z, 20); h.setUint16(0x86 + 10 * i, 20 + z.length);
  }
  out.set(gal, F.go); for (let i = 0; i < F.nP; i++) { if (late.includes(i)) h.setInt16(0x84 + 10 * i, year); h.setInt16(0x88 + 10 * i, 0); h.setInt32(0x8a + 10 * i, 0); } h.setInt16(0x5a, year); h.setInt16(0x5c, 1);
  return E.v4 ? moved401(out, false, b.length) : out;
}
// (G.v401: played by 4.0.1's rules, which are 4.0.5's but for a Dreadnought's route, the win of computers alone and the messages' Your Buddies: js/ai-405.js, js/rules-405.js)
const as401 = (z) => { z.G.v401 = true; return z; };
const read = convert, wrote = compose; convert = (M, opts) => is401(M.sh4) ? as401(convert(Object.assign({}, M, { sh4: moved401(M.sh4, true), rules: 'mac405' }), opts)) : within(M.rules ? M.rules === '405' : orderOf(M.sh4, M.history) ? orderOf(M.sh4, M.history) === 'win' : ofWindows(M.sh4), () => read(M, opts)); compose = (G, K) => {
  if (!K || !is401(K.sh4)) return within(G.rules === '405', () => wrote(G, K));
  const z = within(false, () => wrote(G, Object.assign({}, K, { sh4: moved401(K.sh4, true) }))); return Object.assign(z, { data: z.same ? K.sh4 : moved401(z.data, false, K.sh4.length) }); // (a game that came from 4.0.1 goes back to it)
};
HO2.sh4 = convert; // (js/ho2-save.js convert hands it what js/ho-mac-save.js finds)
// ---------- a report's number from its words, and its sound (for the looks: js/skins/mac4/ui.js, js/skins/w95/ui.js) ----------
const codeOf = (G, m) => {
  const t = String(m.text || ''), W = first(G).findIndex(w => w[0] === t); if (W === 1 || /^Spaceward Ho! Version 4\.0\.\d by/.test(t)) return 1000; if (W === 2) return 1002; if (W >= 0 || m.hint) return 24;
  const x = /^You now have .* (Range|Speed|Weapons|Shield|Miniaturization) Technology \(\d+\)\.$/.exec(t); if (x) return 1003 + TL.indexOf(x[1]);
  const e = RE.find(e => e.re.test(t)); return e ? e.e[0] : null;
};
// PlayAnnounceSound @151b6c, its jump table at @151b94 (1003 to 1145), and Windows' FUN_0046fe1b, the same table by the sounds' names (js/skins/w95/ui.js): as js/ho3-save.js's
const SOUND = HO3.byNumber([[2000, [1003, 1004, 1005, 1006, 1007, 1008, 1029, 1083, 1102, 1103, 1114, 1115, 1116, 1117, 1118, 1119, 1120, 1124, 1133]], [2001, [1011, 1074, 1075, 1090, 1096, 1104, 1105, 1130]], [3002, [1013]],
  [7020, [1020, 1084, 1086, 1088, 1092, 1094, 1123, 1125, 1126, 1127, 1135]], [7013, [1025, 1026]], ['explore', [1032, 1033]], [7018, [1034]], [null, [1035, 1036, 1037]], [5002, [1046, 1062]], [5003, [1047, 1063]], [5001, [1048, 1064, 1145]],
  [7016, [1052, 1068]], [3003, [1072, 1078, 1082]], [7021, [1073, 1076]], [7017, [1089, 1095]], [7015, [1098, 1099, 1100, 1101, 1142, 1143, 1144]], [8000, [1128, 1131]], [7014, [1132]], [7019, [1134]]]);
const soundOf = (code) => (SOUND.has(code) ? SOUND.get(code) : 7001);
return { convert, compose, codeOf, soundOf, early, unstick, pieces, is401, moved401, ofWindows, orderOf, turnHistory, turned, expand, compress, checksum, TYPE, HISTORY, CREATOR, _: { build, bytesOf, recordOf, reportOf, eventOf } };
});
