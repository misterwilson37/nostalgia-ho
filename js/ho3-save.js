// A saved game of the original Mac Spaceward Ho! 3.0.1 (a file of type 'SH3¶') as the same game in the remake, and a game of the remake as a file 3.0.1 opens.
// File > Open and Import read one from what holds a Mac's file (js/ho-mac-save.js), Export writes one on a disk image; tools/ho2-save.js does both from the
// command line. docs/game-file-20.md, "Mac 3.0.1", has the file; each field here is the one the decompiled routine named beside it uses.
//
// The file is one data fork, big-endian: a header (0x630 bytes) and the galaxy (0x4e and 0x34 a star), both ciphered; a directory of up to 200 pieces (0x968 bytes);
// the pieces: each player's record (1), fleets (2) and view of the stars (3), ciphered with their number, and the battles to review (4), plain.
//
// Nothing the file holds may be lost on the way (as js/ho2-write.js): a game read from a file keeps the file with it. To write it again the kept file is read again,
// the game then and the game now are both put into records, and every field that is the same in the two keeps the file's own bytes.
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const HO = require('./engine.js'); Object.assign(HO.DATA, require('./data.js')); module.exports = make(HO, require('./ho2-save.js')); }
  else root.HO3SAVE = make(root.HO, root.HO2SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (HO, HO2) {
'use strict';
const trunc = Math.trunc, TECHS = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'], TYPES = ['scout', 'fighter', 'colony', 'satellite'];
const SHAPES = ['circle', 'random', 'ring', 'spiral', 'grid', 'cluster'], SIZES = ['small', 'medium', 'large', 'xl', 'huge'], IQS = ['dumb', 'average', 'smart', 'diabolical'], SKILLS = ['novice', 'beginner', 'normal', 'advanced', 'expert'];
const FLAGS = ['mining', 'pop', 'terra', 'generals']; // (+0x5c, DoSomethingRadical @a5d4e)
const TYPE = 'SH3\xb6', CREATOR = 'SH3\xc6', HEAD = 0x630, DIR = 0x968, STAR = 0x34, TOP = 0x1966, ROW = 0x16, SHIP = 0x38, FLEET = 0x1c, VIEW = 0x2e, LOG = 80, REPORT = 50;
const RS = () => HO.RULESETS['301'];
const roman = new TextDecoder('macintosh'), view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength), num = (n) => HO.niceNum(n);
const pstr = (b, o, n) => roman.decode(b.slice(o + 1, o + 1 + Math.min(b[o], n - 1)));
// (Encrypt @1206f0: the length / 4 - 5 first long words, XOR 0x29bd5e3a less 0x3d2 a player)
function cipher(u, player) { const b = u.slice(), d = view(b), key = (0x29bd5e3a - player * 0x3d2) >>> 0; for (let i = 0, n = (b.length >> 2) - 5; i < n; i++) d.setUint32(4 * i, (d.getUint32(4 * i) ^ key) >>> 0); return b; }

// ---------- the file in its pieces ----------
function pieces(b) { // -> { head, gal, dir: { count, last }, P: [{ rec, fleets, view }], battles: Map(number -> bytes) }
  if (b.length < HEAD + 0x4e) throw new Error('not a Mac Spaceward Ho! 3.0.1 saved game');
  const head = cipher(b.subarray(0, HEAD), 0), h = view(head), size = h.getInt32(0x628), at = h.getInt32(0x62c);
  if (size < 0x4e || at !== HEAD + size || at + DIR > b.length) throw new Error('not a Mac Spaceward Ho! 3.0.1 saved game');
  const gal = cipher(b.subarray(HEAD, at), 0), d = view(b), n = d.getInt16(at + 4), P = [], battles = new Map(), cut = [];
  if (view(gal).getInt16(10) * STAR + 0x4e > size || n < 0 || n > 200) throw new Error('not a Mac Spaceward Ho! 3.0.1 saved game');
  for (let i = 0; i < n; i++) {
    const o = at + 8 + 12 * i, kind = d.getInt16(o), id = d.getInt16(o + 2), from = d.getInt32(o + 4), len = d.getInt32(o + 8); if (from < 0 || len < 0 || from + len > b.length) { cut.push(`${kind}:${id}`); continue; }
    const raw = b.slice(from, from + len); if (kind === 4) battles.set(id, raw); else if (kind >= 1 && kind <= 3 && id >= 0 && id < 20) (P[id] = P[id] || {})[['', 'rec', 'fleets', 'view'][kind]] = cipher(raw, id);
  }
  for (const q of P) if (q) { if (!q.fleets) q.fleets = new Uint8Array(0); if (!q.view) q.view = new Uint8Array(VIEW * view(gal).getInt16(10)); }
  return { head, gal, last: d.getInt16(at + 6), P, battles, cut };
}

// ---------- the reports (STR# 1000, GetReportString @1607e8): the program's record, 50 bytes, and the remake's own words, both ways ----------
// {S2} the star whose number is the word at +2, {P4} a player (long; {P2}, {P8} words), {W8} {L4} plain numbers, {N4} a number as LongToNiceString writes it ({Mc}: from a word), {Ha} two words, 32768s and the
// rest (MakeResultMessages), {T8} words of the program's own (Pascal, cut at 40), {G8} {C8} a gravity ratio and a temperature. The options are js/rules-301.js's own.
const quiet = { quiet: true }, own = (icon, o) => Object.assign({ icon }, o), scrap = own('m9014', quiet), pact = own('m9024', quiet), battleOf = (o) => (x) => ({ battle: x.battle(o) });
const TW = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'], TJ = ['Range', 'Speed', 'Weapons', 'Shields', 'Miniaturization'], TI = ['m9005', 'm9006', 'm9007', 'm9008', 'm9003'];
const SAY = ['I want {S2}.', 'You take {S2}.', 'I like {P2}.', 'I hate {P2}.', 'I own {S2}.', 'I need money.', 'I need metal.', 'Let’s attack {S2}.', 'Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I like planets that are {G2} and {C8}.', 'I saw {P2} at {S8}!', 'Look at {S2}.'];
const TOLD = ['You told {P4} that you want {S2}.', 'You told {P4} that you don’t want {S2}.', 'You told {P4} that you like {P2}.', 'You told {P4} that you hate {P2}.', 'You told {P4} that you own {S2}.', 'You told {P4} that you need money.', 'You told {P4} that you need metal.',
  'You told {P4}, “Let’s attack {S2}.”', 'You told {P4}, “Thank You!”', 'You told {P4}, “Sorry!”', 'You said “#!$@*$&@•™!” to {P4}.', 'You told {P4} what gravity and temperature you prefer.', 'You told {P4} you saw {P2} at {S8}.', 'You told {P4} all about {S2}.'];
const REPORTS = [
  ...TW.map((t, i) => [1002 + i, `Your ${t} Technology has reached level {W2}.`, own(TI[i], { sound: 2000, tech: TECHS[i] })]),
  [1007, 'Your Radical researchers have just made another wild discovery!', own('m9010')], [1008, 'You have abandoned {S2}.', own('m9013')], [1009, '{S2} has gone nova.', own('m9036')],
  [1010, '{P8} destroyed your colony at {S2}. You lost {Wa} of your ships. {P8} lost {Wc}. You lost {He} people.', (x) => own('m9036', { sound: 2001, battle: x.battle(4), won: false })],
  [1011, 'Year {W2}:', own('m9024', quiet)], [1012, 'Your colony at {S2} is not receiving sufficient funds to support itself.', own('m9020', { sound: 3002 })],
  [1014, 'Warning: you are terraforming {S2}, a planet that will never become profitable.', own('m9013')], [1015, 'You have completely terraformed {S2}.', own('m9017')],
  [1017, 'Your fleet of {T8} at {S2} has been scrapped for {N4} metal.', own('m9014', { quiet: true, star: undefined })], [1018, 'Your “{T8}” ship type has been scrapped. {W2} of this type scrapped for {N4} metal.', scrap],
  [1019, 'Your fleet of {T8} disappeared through a wormhole in space and is lost.', own('m9036')], [1020, 'Your {T8} can no longer reach {S2}.', own('m9038')],
  [1021, 'Your fleet of {T8} has arrived at {S2}.', own('m9038', quiet)], [1022, 'Your fleet of {T8} has stopped at {S4} on the way to {S6}.', own('m9038', quiet)], [1023, '{P4}’s fleet of {T8} has arrived at {S2}.', own('m9038')],
  [1024, '{S2} has run out of metal.', own('m9001')], [1025, '{S2} has run out of metal. You should probably abandon it.', own('m9001')], [1026, '{S2} has just become a profitable colony.', own('m9000', { sound: 2000 })],
  [1027, 'It’s a baby boom! The population at {S2} has started growing quickly.', own('m9023')], [1028, '{S2}’s population growth rate has slowed.', own('m9030', quiet)],
  [1029, 'You have explored {S2}. Gravity: {G8}. Temp: {Ca}. Metal: {Mc}.', (x) => { const q = RS().exploreQuality(x.G, x.p, x.star); return { icon: q === 'good' ? 'm9027' : q === 'mediocre' ? 'm9028' : 'm9029', sound: q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, explore: q, temp: x.d.getInt16(10) / 10 }; }],
  [1030, 'You have colonized {S2}.', own('m9031', { sound: 7018 })],
  [1031, 'You won a battle at {S2}. You lost {W8} of your ships. {P4} lost {Wa}.', (x) => own('p3000', { battle: x.battle(12), won: true })], [1032, 'You lost a battle at {S2}. You lost {W8} of your ships. {P4} lost {Wa}.', (x) => own('m9025', { battle: x.battle(12), won: false })],
  [1033, '{S2} survived an enemy attack from {P8}. You lost {Wa} of your ships. {P8} lost {Wc}. You lost {He} people.', (x) => own('p3000', { battle: x.battle(4), won: true })],
  ...SAY.map((t, i) => [1034 + i, `{P4} says, “${t}”`, (x) => { const q = x.who(4); return { icon: !q || q.human ? 'm9024' : 'bad' + q.face + '_' + (q.female ? 1 : 0), chat: true, star: undefined }; }]), ...TOLD.map((t, i) => [1048 + i, t, { quiet: true, star: undefined }]),
  [1062, 'You recovered {N4} metal from the battle at {S2}.', own('m9046', quiet)], [1063, '{N4} metal has fallen onto {S2} from your recent battle.', own('m9046', quiet)], [1064, 'Oh no! {N4} people were killed when a heavy meteor shower hit {S2}.', own('m9021')],
  [1066, 'You have just been eliminated from the game.', own('p3040', { sound: 7020, big: 'p3040' })], [1065, '{P2} has just been eliminated from the game.', own('m9036', { sound: 7020 })],
  [1068, 'Congratulations! You won the game.', own('p3030', { sound: 7021, big: 'p3030' })], [1067, '{P2} has just won the game.', (x) => x.p.alive ? own('p3030', { sound: 7021 }) : own('p3040', { sound: 7020 })],
  [1069, 'You are not spending any money on technology research.', own('m9011', quiet)], [1070, 'The meteor shower destroyed your colony at {S2}.', own('m9036', { sound: 2001 })], [1071, 'Oh, no! All the metal on {S2} has suddenly disappeared.', own('m9001')],
  [1072, 'Uh-oh! {S2} has started growing and is turning bright red in hue!', own('m9036', quiet)], [1073, '{S2} has just gone supernova. The planet has been obliterated.', own('m9036', { sound: 7020 })],
  [1074, 'The shock wave from the supernova threw {W8} metal at {S2}, killing {N4} people.', own('m9036')], ...TJ.map((t, i) => [1075, `Your ${t} technology just jumped to {L4}.`, own(TI[i], { sound: 7007, tech: TECHS[i] }), i]),
  [1076, 'Eeek! A nasty computer bug has broken into your game and started wreaking havoc!', own('m9010', { sound: 7007 })],
  [1077, '{P2} has offered to ally with you.', own('m9024', { quiet: false })], [1078, '{P2} no longer wants to ally with you.', pact], [1079, 'You have offered to ally with {P2}.', pact], [1080, 'You no longer want to ally with {P2}.', pact],
  [1081, 'You have formed an alliance with {P2}.', pact], [1082, 'Your alliance with {P2} is gone.', pact], [1083, 'The amount of energy emanating from {S2} suggests a big battle just took place.', own('m9025', quiet)],
  [1084, '{P2} has just given you ${N4}.', own('m9048')], [1085, '{P2} has just given you {N4} metal.', own('m9046')], [1086, 'You just gave {P2} ${N4}.', own('m9048', quiet)], [1087, 'You just gave {P2} {N4} metal.', own('m9046', quiet)],
  [1090, 'You have just surrendered.', own('p3040', { sound: 7020 })], [1091, 'You have just surrendered to {P2}.', own('p3040', { sound: 7020 })], [1089, '{P4} has just surrendered to {P2}.', own('m9036')], [1088, '{P2} has just surrendered.', own('m9036')],
  [1092, 'Your mining consortium has just been able to extract an additional {W2} metal from every planet you have.', own('m9046', { sound: 7007 })],
  ...['Weird weather patterns have allowed astronomers to explore certain far away stars.', 'Your ship technicians have designed a set of new ships with no development cost.', 'Your scientists have discovered how to turn your monitor from black and white to color!',
    'Your scientists apologize, but they seem to be having “hardware problems.”', 'Your scientists realize you already are running in color, shrug, and go back off to work.', 'Your archaeologists have found ancient scientific documents from a lost civilization. You can now mine more efficiently.',
    'Your sociologists have discovered how to safely increase the maximum population of your planets!', 'Your climatologists have discovered how to terraform planets more efficiently.', 'Your military training program has improved. Your generals are now smarter.'].map((t, i) => [1093 + i, t, own(['m9018', 'm9047', 'm9039', 'm9010', 'm9010', 'm9046', 'm9044', 'm9045', 'm9041'][i], { sound: 7007 })]),
  [1102, 'Your spies have stolen some technological secrets from {P2}!', own('m9040', { sound: 7007 })], [1103, 'Warning! Ship money is being used to support {S2}.', own('m9020', quiet)],
  [1104, 'Warning! After supporting your planets and paying your interest, you have no money to spend!', own('m9020')], [1105, 'Your alliance will win the game next turn if it holds!', own('p3030', { sound: 2000 })],
  [1106, 'Uh-oh! Having to borrow more ship money to pay all your interest!', own('m9020')], [1107, 'You don’t have enough money! You’re neglecting your planets! Global warming is taking place!', own('m9020', { sound: 2001 })],
  [1108, 'Due to a lack of funds, one of your fleets can’t be maintained. It is being scrapped.', own('m9014')], [1109, 'Oh No! It’s armageddon!', own('m9036', { sound: 7020 })],
  [1110, 'Hmm! The armadeddon device was activated, but there wasn’t enough mass in the galaxy to get it to work…', own('m9036')], [1111, 'The armageddon device has caused half of the stars to supernova!', own('m9036')],
  [1112, '{P2}’s armageddon device has just been turned on!', own('m9036')], [1113, 'Whew! {P2}’s armageddon device was just turned off.', own('m9036')], [1114, 'You just received {N4} metal from someone scrapping a fleet over {S2}.', own('m9046')],
];
const TOKEN = /\{([SPWLNMHTGC])([0-9a-e])\}/g, off = (c) => parseInt(c, 16), at = (r, o) => o === 4 && r ? r.getInt32(4) : 0;
const grav = (r) => trunc(r / 100) + '.' + String(r % 100).padStart(2, '0') + 'G', temp = (T) => (T < 0 ? '-' : '') + trunc(Math.abs(T) / 10) + '.' + Math.abs(T) % 10 + '°F';
// one of a player's reports (r: its 50 bytes; X: { G, to (the program's player -> the remake's), battle: number -> the replay's id }) -> [text, options], or null
function reportOf(X, p, r) {
  const d = view(r), G = X.G, code = d.getInt16(0), e = REPORTS.find(e => e[0] === code && (e[3] == null || e[3] === d.getInt16(2))); if (code === 1000 || code === 1001) return RS().welcome[code - 1000]; if (!e) return null;
  const who = (o) => { const n = o === 4 ? d.getInt32(4) : d.getInt16(o); return n === X.nP ? { name: 'Everyone' } : G.players[X.to(n)]; }; let star = null, bad = false;
  const text = e[1].replace(TOKEN, (_, k, c) => {
    const o = off(c), w = d.getInt16(o); if (k === 'W') return String(w); if (k === 'L') return String(d.getInt32(o)); if (k === 'N') return num(d.getInt32(o)); if (k === 'M') return num(w); if (k === 'H') return num(w * 32768 + d.getInt16(o + 2)); if (k === 'T') return pstr(r, o, 42); if (k === 'G') return grav(w); if (k === 'C') return temp(w);
    if (k === 'P') { const q = who(o); if (!q) bad = true; return q ? q.name : ''; }
    const s = G.stars[w]; if (s && !star) star = s; if (!s && code !== 1017) bad = true; return s ? s.name : 'hyperspace';
  }); if (bad) return null;
  const o = typeof e[2] === 'function' ? e[2]({ G, p, star, who, d, battle: (o) => X.battle(o === 4 ? d.getInt32(4) : d.getInt16(o)) }) : e[2], opt = Object.assign({}, star ? { star: star.id } : null, o); for (const k in opt) if (opt[k] === undefined) delete opt[k];
  return [text, opt];
}
const RE = REPORTS.map(e => { const t = []; return { e, t, re: new RegExp('^' + e[1].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(TOKEN, (_, k, c) => { t.push([k, off(c)]); return { S: '(.+?)', P: '(.+?)', W: '(-?\\d+)', L: '(-?\\d+)', N: '(-?[\\d,]+K?)', M: '(-?[\\d,]+K?)', H: '(-?[\\d,]+K?)', T: '(.*?)', G: '(-?\\d+\\.\\d\\dG)', C: '(-?\\d+\\.\\d°F)' }[k]; }) + '$') }; });
const digits = (t) => (+String(t).replace(/[^\d]/g, '') || 0) * (/K$/.test(t) ? 1000 : 1) * (/^-/.test(t) ? -1 : 1);
// a report of the remake's back in the program's 50 bytes, or null (N: the remake's player -> the program's; bid: a replay's id -> its number)
function recordOf(G, p, m, N, bid) {
  const text = String(m.text || ''), r = new Uint8Array(REPORT), d = view(r), W = RS().welcome.findIndex(w => w[0] === text); if (W >= 0) { d.setInt16(0, 1000 + W); return r; }
  for (const { e, t, re } of RE) {
    const x = re.exec(text); if (!x) continue; r.fill(0); d.setInt16(0, e[0]); if (e[3] != null) d.setInt16(2, e[3]); let ok = true;
    t.forEach(([k, o], i) => {
      const v = x[i + 1], n = digits(v);
      if (k === 'S') { const s = m.star != null && G.stars[m.star] && G.stars[m.star].name === v ? G.stars[m.star] : G.stars.find(s => s.name === v); if (s) d.setInt16(o, s.id); else if (v === 'hyperspace') d.setInt16(o, -1); else ok = false; }
      else if (k === 'P') { const q = v === 'Everyone' ? G.players.length : N[(G.players.find(q => q.name === v) || {}).id]; if (q == null) ok = false; else if (o === 4) d.setInt32(4, q); else d.setInt16(o, q); }
      else if (k === 'N' || k === 'L') d.setInt32(o, n); else if (k === 'H') { d.setInt16(o, trunc(n / 32768)); d.setInt16(o + 2, n % 32768); } else if (k === 'T') putS(r, o, 42, v, true); else d.setInt16(o, n);
    }); if (!ok) continue;
    if (m.battle != null && /^10(10|3[123])$/.test(e[0])) { const b = bid(m.battle); if (e[0] === 1031 || e[0] === 1032) d.setInt16(12, b == null ? -1 : b); else d.setInt32(4, b == null ? -1 : b); }
    return r;
  }
  return null;
}
// a report's record with only what the report says: its code and the words its text is made of, and the battle's number (the rest is whatever was in memory: AddReport's callers fill no more)
function said(r) {
  const d = view(r), c = d.getInt16(0), u = new Uint8Array(REPORT), t = RE.find(x => x.e[0] === c && (x.e[3] == null || x.e[3] === d.getInt16(2))), take = (o, n) => u.set(r.subarray(o, o + n), o); take(0, 2); if (!t) return u;
  if (t.e[3] != null) take(2, 2); for (const [k, o] of t.t) if (k === 'T') take(o, Math.min(42, r[o] + 1)); else take(o, 'NLH'.includes(k) || k === 'P' && o === 4 ? 4 : 2);
  if (c === 1010 || c === 1033) take(4, 4); if (c === 1031 || c === 1032) take(12, 2); return u;
}
let table = null, ansi = null; const letters = (win) => { ansi = win ? new TextDecoder('windows-1252') : null; table = null; }; // (Windows 4.0.5's files: js/ho4-save.js)
const code8 = (c) => { if (!table) { table = new Map(); for (let i = 128; i < 256; i++) table.set((ansi || roman).decode(new Uint8Array([i])), i); } const n = c.codePointAt(0); return n < 128 ? n : table.get(c) || 63; };
function putS(b, o, n, t, keep) { const s = [...String(t || '')].slice(0, n - 1); if (!keep) b.fill(0, o, o + n); b[o] = s.length; s.forEach((c, i) => { b[o + 1 + i] = code8(c); }); }

// ---------- a file as a game ----------
// opts.as: whose seat to take (else the first person still in who hasn't ended the turn); opts.name: a name for a person the file leaves without one
function convert(M, opts = {}) {
  const F = pieces(M.sh3), S = view(F.head), X = view(F.gal), warn = [], rs = RS(), nP = F.head[0], nC = F.head[3], year = S.getInt16(4), nS = X.getInt16(10), turn = (year - 2000) / 10;
  if (F.cut.length) warn.push('the file ends before these pieces of it do (the disk was full?): ' + F.cut.join(', '));
  const status = (i) => S.getInt16(0x2b8 + 2 * i), inGame = (i) => status(i) < 4, played = (i) => S.getInt16(0x290 + 2 * i) >= year, seats = [...Array(nP).keys()].filter(i => i >= nC), order = seats.concat([...Array(nC).keys()]), to = (i) => i < 0 || i >= nP ? -1 : order.indexOf(i);
  if (!seats.length && opts.as == null) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  let me = opts.as; if (me == null || !seats.includes(me)) me = [seats.find(i => inGame(i) && !played(i)), seats.find(inGame), seats[0]].find(i => i != null);
  const pname = (i) => pstr(F.head, 0x10 + 16 * i, 16), woman = (i) => S.getInt16(0x214 + 2 * i) === 500, iq = IQS[X.getInt16(0x16) - 1] || 'average', bits = X.getInt16(0x18);
  const persons = seats.map(i => ({ name: pname(i) || opts.name || 'Player', female: woman(i) }));
  const G = HO.newGame({ seed: 1, rules: '301', size: SIZES[X.getInt16(0x14) - 1] || 'medium', shape: 'random', computers: Math.max(nC, persons.length < 2 ? 1 : 0), humans: persons, iq }); G.players.length = nP;
  Object.assign(G.opts, { galaxy: M.name, seed: X.getInt32(6) >>> 0, shape: SHAPES[X.getInt16(0xe) - 1] || 'random', density: X.getInt16(0x12) === 2 ? 'sparse' : 'dense', alliances: !!(bits & 1), novas: !!(bits & 2), luck: true, replays: X.getInt16(0x1a), yearsPerTurn: X.getInt16(0x1e) || 10, computers: nC, humans: persons });
  Object.assign(G, { year, turn, fleets: [], battles: [], nextId: 1, W: X.getInt16(0xc) / 2, H: X.getInt16(0xc) / 2, armageddons: X.getInt16(0x1c), allyWarn: F.head[7] === 1, order20: order }); if (year === 2000 && F.head[6] !== 255) G.alone301 = true; // (the question of the first End Turn, answered)
  // the stars (GiveStarsValues @f246c); the nova's state: 10 to 100 turning red, 110 gone this turn, then the year it went (CheckForSupernova @a33cc)
  G.stars = [...Array(nS).keys()].map(id => {
    const o = 0x4e + STAR * id, x = X.getInt16(o + 10), y = X.getInt16(o + 12), n = X.getInt16(o + 14);
    return { id, name: pstr(F.gal, o + 26, 10), x: x / 2, y: y / 2, g: X.getInt16(o + 2) / 100, t: X.getInt16(o) / 10, metal: X.getInt32(o + 6), owner: to(X.getInt16(o + 4)), pop: 0, terra: 0.5, nova: n === 110 ? year : n > 0 && n < 110 ? n + 100 : n, /* (110 in the turn it blows up; the next turn puts the year there, CheckForSupernova @a33cc) */ debris: 0, everProfit: false, x10: x * 10, y10: y * 10 };
  });
  const mask = (v) => order.map((i, id) => [i, id]).filter(([i]) => v >> i & 1).map(e => e[1]), set = (L) => { const o = {}; for (const id of L) o[id] = true; return o; };
  G.pactPrev = {}; order.forEach((i, id) => { G.pactPrev[id] = mask(S.getInt32(0x23c + 4 * i)).filter(q => q !== id); }); G.pact301 = Object.assign({}, G.pactPrev); G.armMask301 = set(mask(S.getInt32(0x28c))); G.armPrev301 = {};
  if (year > 2000) { G.cmp = {}; G.cmp301 = {}; order.forEach((i, id) => { const v = G.cmp[id] = [...Array(9).keys()].map(k => S.getInt32(0x358 + 4 * (20 * k + i))); G.cmp301[id] = { tech: v.slice(4), out: !inGame(i), money: v[0] }; }); }
  const did = (i, k) => 100 * (i + 1) + k;
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id]; if (!Q || !Q.rec) throw new Error(`the file has no record of player ${i}`);
    const R = Q.rec, P = view(R), w = (o) => P.getInt16(o), l = (o) => P.getInt32(o), human = i >= nC;
    Object.assign(p, { name: human ? persons[id].name : pname(i), female: woman(i), face: F.head[0x2f4 + i], alive: inGame(i), surrendered: false, homeT: w(0x30) / 10, homeG: w(0x32) / 100, homeStar: X.getInt16(0x20 + 2 * i), start: SKILLS[F.head[0x308 + i]] || 'normal', skill: SKILLS[F.head[0x308 + i]] || 'normal',
      tm: l(0), oInc: l(4), lastGross: l(4), net301: l(8), lastNet: l(8), lastIncome: l(8) - l(0x14), savings: l(0x10), oInterest: l(0x14), lastInterest: l(0x14), metal: l(0x1c), oRefund: l(0x20), chg: { metal: l(0x24), money: 0, income: l(0xc) },
      surrenderTo: w(0x5a) < 0 ? null : w(0x5a) === nP ? -1 : to(w(0x5a)), armageddon: w(0x1964) !== 0, allies: mask(l(0x1960)).filter(q => q !== id), flags: {}, designs: [], inbox: [], reportLog: [], hist: [], news: [], auto: false }); delete p.told301;
    if (!p.alive) p.outYear = status(i) >= 2000 ? status(i) : year;
    if (human) p.pw = pstr(F.head, 0x160 + 9 * i, 9); // (the password: rs.login)
    if (human && status(i) === 2) p.autoMark = true; // ("Just mark me done every turn.": PollNextTurn @12112c)
    p.auto = human && status(i) === 3; // (Auto Play, ChangeAutoPlay @1217ea: EndTurn @a0374 has a computer take the turn)
    FLAGS.forEach((k, b) => { if (w(0x5c) >> b & 1) p.flags[k] = true; }); TECHS.forEach((t, k) => { p.tech[t] = w(0x34 + 2 * k); p.tprog[t] = w(0x40 + 2 * k); p.talloc[t] = w(0x4c + 2 * k); });
    for (let k = 0; k < Math.min(20, w(0x60)); k++) { const o = 0x62 + SHIP * k; p.designs.push({ id: did(i, k), type: TYPES[w(o)] || 'scout', R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), built: w(o + 0x1c), name: pstr(R, o + 0x28, 16), free: l(o + 12) === l(o + 16), scrap301: w(o + 0x26) !== 0, scrapped: false }); }
    p.oldNames = []; for (let k = p.designs.length; k < 20; k++) p.oldNames.push(pstr(R, 0x62 + SHIP * k + 0x28, 16)); while (p.oldNames.length && !p.oldNames[p.oldNames.length - 1]) p.oldNames.pop(); // (js/rules-301.js newDesign)
    // the budget's rows: Ships (-2), Tech (-1), the colonies, the newest first (ColonizeStar @a566a)
    p.budget = { tech: 0, savings: 0, col: {} }; p.slots301 = []; p.colOrder = [];
    for (let k = 0; k < w(0x28); k++) {
      const o = TOP + ROW * k, st = w(o + 0x14), share = w(o) / 1000; if (st < 0) { p.slots301.push(st === -2 ? 'sav' : 'tech'); p.budget[st === -2 ? 'savings' : 'tech'] = share; continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; } p.slots301.push(st); p.colOrder.push(st); p.budget.col[st] = share;
      Object.assign(s, { owner: id, oInc: l(o + 6), pop: l(o + 10) / 1000, oStarve: R[o + 14] !== 0, abandon301: R[o + 15] !== 0, done301: R[o + 16] !== 0, oSink: w(o + 0x12), everProfit: l(o + 6) >= 0 }); rs.setBars20(s, w(o + 2), w(o + 4), 0);
    }
    // the fleets, by class and the newest first (NewFleet @130004); the way beyond the next star is worked out at each stop (CheckFleetDestination @a2b8e)
    const Fl = view(Q.fleets);
    for (let k = Math.min(w(0x2c), trunc(Q.fleets.length / FLEET)) - 1; k >= 0; k--) {
      const o = FLEET * k, f = (x) => Fl.getInt16(o + x), d = p.designs[f(4)], b = Q.fleets; if (!d || !(f(0) > 0)) { warn.push(`player ${i}: a fleet of type ${f(4)}`); continue; }
      const next = f(0xe), fin = f(0x14), g = { id: 5000 + 1000 * i + w(0x2c) - 1 - k, owner: id, star: f(10) < 0 ? null : f(10), from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: f(0) }, fuel: d.R - f(2), sat: d.type === 'satellite', scrap301: b[o + 7] !== 0, newThisTurn: b[o + 9] !== 0, name: d.name, delayed: false, dest: null, path: null, arrivedFrom: f(12) };
      if (d.type === 'colony') g.colonists = b[o + 6] ? 10 * f(0) : 0;
      const beyond = () => next === fin || fin < 0 ? null : rs.path301(G, id, next, fin, d.R, d.R) || [fin];
      if (g.star == null) { const leg = f(0x10); Object.assign(g, { from: f(12), to: next, dist: leg, legFuel: leg, prog: Math.max(0, (Math.ceil(leg / Math.max(1, d.V)) - f(0x12)) * d.V), path: beyond(), routeTo: fin >= 0 ? fin : next }); }
      else if (fin >= 0) { g.dest = next >= 0 ? next : null; g.path = next >= 0 ? beyond() : [fin]; g.routeTo = fin; }
      else if (f(0x18) > 0) g.left301 = [g.star, f(0x18)]; // (left from its last route)
      G.fleets.push(g);
    }
    // the messages and gifts waiting for End Turn (SendMessage @140fa2: from, to, two words, the code; DoGiveThingsDlg @143700: from, to, metal, money)
    const box = []; for (let k = 0; k < Math.min(10, w(0x152c)); k++) { const o = 0x152e + 10 * k, i = w(o + 8) - 0x40a, a = w(o + 4), b = w(o + 6); if (i < 0 || i > 13) continue; const who = i === 2 || i === 3 || i === 12; const m = { from: id, to: w(o + 2) === nP ? 'all' : to(w(o + 2)), code: w(o + 8), a: who ? to(a) : a, b }; if (i === 11) { m.g = a; m.t = b; } box.push(m); }
    if (box.length) { p.outbox = box; p.chatThisTurn = box.length; }
    for (let k = 0; k < Math.min(3, w(0x1592)); k++) { const o = 0x1594 + 12 * k; (G.gifts = G.gifts || []).push({ from: id, to: to(w(o + 2)), metal: l(o + 4), money: l(o + 8) }); p.giftsThisTurn = k + 1; }
    // what the player knows of each star (ExploreStar @a549e, MakeResultMessages @e2ea2)
    const V = view(Q.view); p.know = {};
    for (let q = 0; q < nS; q++) {
      const o = VIEW * q, y = V.getInt16(o), seen = y >= 2000, owner = to(V.getInt16(o + 0x22)), by = V.getInt16(o + 14);
      p.know[q] = { explored: seen, owner, pop: owner === id ? G.stars[q].pop : 0, metal: seen ? V.getInt32(o + 6) : 0, g: seen ? V.getInt16(o + 2) / 100 : 0, t: seen ? V.getInt16(o + 4) / 10 : 0, seen: seen ? (y - 2000) / 10 : -1, battle: by >= 2000 && by > y, enemyShips: 0, nova: G.stars[q].nova,
        x301: { by, e16: V.getInt32(o + 0x12), e1a: V.getInt32(o + 0x16), e1e: V.getInt32(o + 0x1a), e22: V.getInt32(o + 0x1e), pop: V.getInt32(o + 0x26) } }; if (!seen && by >= 2000) p.know[q].battleOnly = true;
    }
    // a computer's character, and the one Auto Play uses for a person (SetCompAttrs @f32ec)
    const A = p.ai = { v301: true, iq: human ? 0 : X.getInt16(0x16), ev: [], upfront: w(0x4c2), addl: w(0x4c4), reqInc: l(0x4c6), colDef: w(0x4ca), metalDef: w(0x4cc), tw: {}, attDom: w(0x4da), defDom: w(0x4dc), aggr: w(0x4de), style: w(0x4e0), metalF: w(0x4e2), saveGoal: w(0x4e4), satShield: w(0x4e6), minFleet: w(0x4ec), att: {}, told: {}, prefG: {}, prefT: {}, retire: {}, redesign: {} };
    TECHS.forEach((t, k) => { A.tw[t] = w(0x4ce + 2 * k); }); TYPES.forEach((t, k) => { A.retire[t] = w(0x516 + 2 * k); A.redesign[t] = w(0x51e + 2 * k); });
    order.forEach((j, q) => { A.att[q] = w(0x4ee + 2 * j); if (R[0x526 + j]) A.told[q] = R[0x526 + j]; if (w(0x53a + 2 * j) !== -1) A.prefG[q] = w(0x53a + 2 * j); if (w(0x562 + 2 * j) !== -1) A.prefT[q] = w(0x562 + 2 * j); }); p.iq = human ? p.iq : iq;
    // the Graph History's records (SaveGraphInfo @a6732): 100 of nine bytes, the newest last, each a part of its most; the first is the game's start
    const B = view(R), most = [...Array(9).keys()].map(k => l(0x193c + 4 * k)), val = (r, k) => B.getInt8(0x15b8 + 9 * r + k);
    for (let r = 0; r < 100; r++) {
      const y = year - 10 * (99 - r); if (y < 2000 || (val(r, 0) === -1 && val(r, 1) === -1 && val(r, 2) === -1)) continue; const v = [0, 1, 2, 3].map(k => val(r, k) * trunc(most[k] / 127)), hx = { net: v[0], met: v[1], sav: v[2], pw: v[3], rk: 0, tr: [0, 0, 0, 0, 0] };
      if (y > 2000 && val(r, 4) !== -1) { hx.t301 = [4, 5, 6, 7, 8].map(k => val(r, k) / 6); hx.o301 = most[4] / 6; } const e = { y: y - 10, pop: 0, cols: 0, ships: 0, tech: 0, inc: v[0], hx }; if (y === 2000) p.hist0 = e; else p.hist.push(e);
    }
  });
  G.nextId = 90000; if (order[G.cur = Math.max(0, to(me))] == null) G.cur = 0;
  // a game won (+8 the winners, +0xc the year, CheckForWinner @a731a): this turn, over; earlier, the player has played on, and it isn't told again (js/rules-301.js)
  const won = mask(S.getInt32(8)), wonAt = S.getInt16(0xc), wonNow = won.length > 0 && wonAt <= year && year - Math.max(10, G.opts.yearsPerTurn || 10) < wonAt; if (wonNow) Object.assign(G, { over: true, winners: won, winner: won.find(q => G.players[q].human) ?? won[0], winYear: wonAt }); else if (won.length) { G.wonFile = won; G.winYear = wonAt; }
  // (+0xe: a bit a player number, his You Won window and star done, MarkEndGameDone @121a34; a winner without it gets them yet, CheckEndGame @12085a)
  const told = S.getInt16(0xe), seen = {}, due = won.filter(q => G.players[q].human && !(told & 1 << order[q])); if (told) G.told301 = told & 0xffff;
  won.forEach(q => { if (G.players[q].human && !due.includes(q)) seen[q] = 1; }); if (Object.keys(seen).length) { G.conqueredSeen = seen; G.starNamed = Object.assign({}, seen); } if (won.length && !wonNow && due.length) G.wonHere = true;
  const done = seats.filter(i => inGame(i) && played(i)).map(to); if (done.length && !done.includes(G.cur)) G.done = done;
  const by = battlesOf(G, F, to, warn), X2 = { G, nP, to, battle: (n) => by[n] }, bad = new Set();
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id]; if (!Q || !Q.rec) return; const P = view(Q.rec), n = Math.max(0, Math.min(LOG, P.getInt16(0x58a))), rec = (k) => Q.rec.slice(0x58c + REPORT * k, 0x58c + REPORT * (k + 1)), code = (k) => P.getInt16(0x58c + REPORT * k);
    let now = n; for (let k = 0; k < n; k++) if (code(k) === 1011 && P.getInt16(0x58c + REPORT * k + 2) === year) now = k;
    // (what a computer, or Auto Play, will answer: this turn's, MsgReactDetermineAllies @9537e)
    for (let k = now; k < n; k++) { const e = eventOf(G, rec(k), to); if (e) (e.type ? p.news : p.ai.ev).push(e); }
    if (!p.human) return;
    for (let k = 0; k < n; k++) { const m = reportOf(X2, p, rec(k)); if (!m) { bad.add(code(k)); continue; } HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: k })); if (k < now) p.reportLog.push(p.inbox.pop()); }
    // who is out and who has won, told when the player opens the turn (CheckEndGame @12085a; +0x58 is 1 once they have been)
    if (P.getInt16(0x58) !== 1 && year !== 2000) {
      const tell = (c, a) => { const r = new Uint8Array(REPORT), d = view(r); d.setInt16(0, c); d.setInt16(2, a); const m = reportOf(X2, p, r); if (m) HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: -1 })); };
      for (let k = 0; k < nP; k++) if (status(k) === 5) tell(k === i ? 1066 : 1065, k);
      if (F.head[7] && inGame(i)) tell(1105, 0); if (wonNow) for (const q of won) tell(q === id ? 1068 : 1067, order[q]);
    }
  });
  if (bad.size) warn.push('reports the program has no words for: ' + [...bad].join(', '));
  return { G: HO.load(HO.save(G)), warn };
}
// a report as what js/ai-301.js answers: { code … } among p.ai.ev, { type … } among p.news
function eventOf(G, r, to) {
  const d = view(r), c = d.getInt16(0), w = (o) => d.getInt16(o), l = d.getInt32(4);
  if (c >= 1002 && c <= 1006) return { code: c, level: w(2) }; if (c === 0x3f2) return { code: c, by: to(w(8)) }; if (c === 0x407) return w(10) === 0 ? { code: c, other: to(l) } : null; // (it answers only a win in which the other side lost no ships: psVar1[5])
  if (c >= 0x40a && c <= 0x417) { const who = c === 0x40c || c === 0x40d || c === 0x416; return { type: 'chat', from: to(l), text: '', code: c, subject: who ? to(w(2)) : w(2), star: w(2), g: w(2), t: w(8) }; }
  if (c === 0x439 || c === 0x43a) return { type: c === 0x439 ? 'allied' : 'broken', with: to(w(2)) }; if (c === 0x43c) return { type: 'gift', from: to(w(2)), money: l, metal: 0 }; if (c === 0x43d) return { type: 'gift', from: to(w(2)), money: 0, metal: l };
  return null;
}
function reportFor(e, N) { // (the way back, for a computer's list)
  const r = new Uint8Array(REPORT), d = view(r), put = (c, a, b, x) => { d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, b || 0); if (x != null) d.setInt16(8, x); return r; };
  if (e.type === 'chat') { if (!e.code) return null; const who = e.code === 0x40c || e.code === 0x40d || e.code === 0x416, a = who ? N[e.subject] : e.code === 0x415 ? e.g : e.star != null ? e.star : 0; return a == null ? null : put(e.code, a, N[e.from], e.code === 0x415 ? e.t : 0); }
  if (e.type === 'gift') return e.money ? put(0x43c, N[e.from], e.money) : put(0x43d, N[e.from], e.metal); if (e.type) return put(e.type === 'allied' ? 0x439 : 0x43a, N[e.with]);
  if (e.level != null) return put(e.code, e.level); if (e.code === 0x3f2) return put(e.code, 0, 0, N[e.by]); if (e.code === 0x407) return put(e.code, 0, N[e.other]); return null;
}

// the battle records (DoBattleStage @e0004): attacker, holder, their ships by type (40 counts each at +8 and +0x58), the colony's people, Weapons and Shields (+0xa8, +0xac, +0xae), the seed (+0xb0), each side's luck
// (+0xb4), the star, the year, how it ended, and the types (from +0x16c, the attacker's +0x118 of them first, of +0x11a). Each is fought here again from its seed (js/rules-301.js fight301) and must end as the record says
function battlesOf(G, F, to, warn) {
  const by = {}, nth = {}; let odd = 0;
  for (const [no, b] of [...F.battles].sort((a, b) => a[0] - b[0])) {
    const d = view(b), w = (o) => d.getInt16(o), l = (o) => d.getInt32(o), nA = b.length > 0x16c ? w(0x118) : -1, n = nA < 0 ? 0 : w(0x11a), A = to(w(0)), D = to(w(2)), star = w(0xb8), year = w(0xba);
    if (nA < 0 || n < nA || n > 40 || b.length < 0x16c + SHIP * n || A < 0 || D < 0 || !G.stars[star]) { warn.push(`battle ${no}: its record is not one the program writes`); continue; }
    const ships = [[], []], left = [[], []];
    for (let i = 0; i < n; i++) {
      const k = i < nA ? 0 : 1, o = 0x16c + SHIP * i, L = G.players[k ? D : A].designs, f = { type: TYPES[w(o)] || 'scout', R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), name: pstr(b, o + 0x28, 16) };
      let e = L.find(x => Object.keys(f).every(q => x[q] === f[q])); if (!e) L.push(e = Object.assign({ id: G.nextId++, built: w(o + 0x1c), free: false, scrapped: true }, f)); // (scrapped since)
      ships[k].push([e.id, w((k ? 0x58 : 8) + 2 * i)]); left[k].push(w(0xc2 + 2 * i));
    }
    const duel = nth[star + ' ' + year] = (nth[star + ' ' + year] ?? -1) + 1, php = l(0xa8), R = { id: G.nextId++, n20: no, star, year, duel, sides: [A, D], planetOwner: php > 0 ? D : -1, re: { seed: d.getUint32(0xb0), A, D, ships, lk: [w(0xb4), w(0xb6)], php, pW: w(0xac), pS: w(0xae) } };
    const r = RS().refight301(G, R), win = w(0xc0); G.battles.push(r); by[no] = r.id;
    if (r.re.rounds !== w(0x116) || r.re.win !== (win < 0 ? -1 : to(win)) || r.re.debris !== l(0xbc) || String(r.re.left) !== String(left) || r.re.pop1 !== l(0x112)) { odd++; warn.push(`battle ${no} (${G.stars[star].name}, ${year}): fought again it ends otherwise than the file says`); }
  }
  G.battles.sort((a, b) => a.year - b.year || a.id - b.id); return by;
}

// ---------- a game as a file ----------
// A record as its fields (offset -> [w word | l long | b byte | u the bytes, value]), so that what is the same in two can keep the file's own bytes.
class Rec {
  constructor() { this.f = new Map(); }
  w(o, v) { this.f.set(o, ['w', Math.max(-32768, Math.min(65535, Math.round(v) || 0))]); return this; }
  l(o, v) { this.f.set(o, ['l', Math.max(-2147483648, Math.min(4294967295, Math.round(v) || 0))]); return this; }
  b(o, v) { this.f.set(o, ['b', (Math.round(v) || 0) & 255]); return this; }
  // whole: a password of Windows' Preferences, which may fill the field
  s(o, n, t, whole) { if (ansi) { const c = [...String(t || '')].slice(0, whole ? n : n - 1).map(code8); if (c.length && !(c[0] >= 48 && c[0] < 128 && c.length < n)) return this.u(o, Uint8Array.from(c.length < n ? c.concat(0) : c)); } // (Windows 4.0.5 puts the length first only for these, FUN_0042fc82; the others stay as it has them, ended by a 0)
    const u = new Uint8Array(n); putS(u, 0, n, t); return this.u(o, u.subarray(0, u[0] + 1)); } // (Pascal's: what follows it in the file is the program's leavings)
  u(o, u) { this.f.set(o, ['u', u]); return this; }
  into(b, was) { const d = view(b); for (const [o, [k, v]] of this.f) { const q = was && was.f.get(o); if (q && String(q[1]) === String(v) && !this.now) continue; if (k === 'w') d.setInt16(o, v); else if (k === 'l') d.setInt32(o, v); else if (k === 'b') b[o] = v; else b.set(v, o); } return b; }
}
const SEATS = [...Array(20).keys()];
// the game's records. kept: { F the kept file's pieces, year } (what a record adds to depends on it: a report, the Graph History, the battles)
function build(G, kept) {
  const rs = RS(), P = G.players, nP = P.length, people = P.filter(p => p.human), S = new Rec(), X = new Rec(), warn = [], year = G.year, fresh = !kept, on = !kept || year > kept.year;
  const order = G.order20 && G.order20.length === nP ? G.order20 : (() => { const o = []; let k = 0; for (const p of P) if (!p.human) o[p.id] = k++; for (const p of P) if (p.human) o[p.id] = k++; return o; })(), N = {}, seat = []; P.forEach(p => { N[p.id] = order[p.id]; seat[order[p.id]] = p; });
  const out = (p) => !p.alive || p.surrendered, bitsOf = (L) => (L || []).reduce((a, id) => a | (N[id] == null ? 0 : 1 << N[id]), 0), nC = nP - people.length, n = (id) => id == null || id < 0 || N[id] == null ? -1 : N[id];
  // ----- the header
  S.b(0, nP).b(1, 20 - nC).b(2, people.length).b(3, nC).w(4, year).b(7, G.allyWarn ? 1 : 0);
  const won = G.wonFile || (G.over && (G.winners || (G.winner >= 0 ? [G.winner] : [])).length ? G.winners || [G.winner] : []); S.l(8, bitsOf(won)).w(0xc, !won.length ? -1 : G.winYear || year); if (year > 2000 || G.alone301) S.b(6, 0); else if (fresh) S.b(6, 255); // (+6: -1 from CreateGalaxy @f0004 until "play alone, or wait for more humans" is answered Continue, EndTurnMenuCall @120da4)
  const seen = (p) => G.conqueredSeen === true || !!(G.conqueredSeen && G.conqueredSeen[p.id]); S.w(0xe, people.reduce((a, p) => a | (won.includes(p.id) && seen(p) && N[p.id] < 16 ? 1 << N[p.id] : 0), G.told301 | 0));
  let arm = 0; for (const p of P) if (G.armMask301 && G.armMask301[p.id]) arm |= 1 << N[p.id]; S.l(0x28c, arm);
  for (const i of SEATS) {
    const p = seat[i]; if (!p) { if (fresh) S.w(0x290 + 2 * i, 1990).w(0x2b8 + 2 * i, 1).b(0x2f4 + i, i).b(0x31c + i, 255); continue; }
    S.s(0x10 + 16 * i, 16, p.name).w(0x214 + 2 * i, p.female ? 500 : 0).l(0x23c + 4 * i, out(p) ? 0 : bitsOf((G.pactPrev || {})[p.id]) | 1 << i).w(0x290 + 2 * i, p.human && (G.done || []).includes(p.id) ? year : year - 10).w(0x2b8 + 2 * i, !out(p) ? (p.human && p.auto ? 3 : p.human && p.autoMark ? 2 : on ? 1 : 0) /* (Auto Play: 3 played by the computer, 2 only marked done) */ : (p.outYear || year) === year ? 5 : p.outYear).b(0x2f4 + i, p.face || 0).b(0x308 + i, Math.max(0, SKILLS.indexOf(p.skill || p.start)));
    if (p.human) S.s(0x160 + 9 * i, 9, p.pw || ''); else if (fresh) S.b(0x160 + 9 * i, 0);
    if (fresh) S.b(0x2e0 + i, 0).b(0x31c + i, p.human ? 255 : nC).w(0x330 + 2 * i, p.human ? 900 : 300 + (Math.imul(G.opts.seed | 0, i + 7) >>> 0) % 1501); // (+0x330: how long a computer seems to think, drawn again each turn)
    const v = (G.cmp || {})[p.id]; for (let k = 0; k < 9; k++) S.l(0x358 + 4 * (20 * k + i), v ? v[k] : 0);
  }
  // ----- the galaxy
  const o = G.opts, ly = (v) => trunc((v ?? 0) / 10), nS = G.stars.length, size = Math.round(G.W * 2); // (a star's places are kept in tenths of a light-year: x10)
  X.l(6, o.seed | 0).w(10, nS).w(0xc, size).w(0xe, SHAPES.indexOf(o.shape) + 1).w(0x12, o.density === 'sparse' ? 2 : 1).w(0x14, SIZES.indexOf(o.size) + 1).w(0x16, IQS.indexOf((P.find(p => !p.human) || {}).iq || o.iq || 'average') + 1).w(0x18, (o.alliances === false ? 0 : 1) + (o.novas === false ? 0 : 2)).w(0x1a, o.replays || 0).w(0x1c, G.armageddons || 0).w(0x1e, 10);
  if (fresh) X.w(0, 0x300).l(2, Math.imul((o.seed | 0) ^ 0x1735, 0x41c64e6d) >> 1).w(0x10, 0).w(0x48, 192).w(0x4a, 20).w(0x4c, 20); for (const i of SEATS) if (seat[i] || fresh) X.w(0x20 + 2 * i, seat[i] ? seat[i].homeStar : i);
  const spots = new Set(G.stars.map(s => ly(s.x10) + ',' + ly(s.y10))); let z = (o.seed | 0) ^ 0x3039; const rnd = (n) => { z = (Math.imul(z, 0x41c64e6d) + 0x3039) | 0; return ((z >>> 16) & 0x7fff) % n; };
  const spot = () => { for (let i = 0; ; i++) { const x = 1 + rnd(size - 2), y = 1 + rnd(size - 2); if (i > 99 || !spots.has(x + ',' + y)) return [x, y]; } }, designOf = (p, id) => p.designs.find(d => d.id === +id);
  const kinds = P.map(p => p.designs.filter(d => !d.scrapped || G.fleets.some(f => f.owner === p.id && f.ships[d.id] > 0)).slice(0, 20));
  const power = G.stars.map(s => { // (NoteShipPowers @a6410: who is strongest seen last, their scouts and fighters, all they have and the colony)
    let r = [-1, 0, 0]; for (const p of seat) { let a = 0, all = 0; for (const f of G.fleets) if (f.owner === p.id && f.star === s.id && f.to == null) for (const k in f.ships) { const d = designOf(p, k), v = d ? f.ships[k] * rs.att301(G, d) : 0; all += v; if (d && (d.type === 'scout' || d.type === 'fighter')) a += v; }
      if (s.owner === p.id) all += trunc(trunc((rs.popU(s) + 49) / 50) * (p.tech.weapons + 1) ** 2 / 75); if (all > 0) r = [N[p.id], a, all]; } return r; });
  const stars = G.stars.map(s => {
    const r = new Rec().w(0, Math.round(s.t * 10)).w(2, Math.round(s.g * 100)).w(4, n(s.owner)).l(6, s.metal).w(10, ly(s.x10)).w(12, ly(s.y10)).w(14, s.nova === year ? 110 : s.nova > 0 && s.nova < 1000 ? Math.max(0, s.nova - 100) : s.nova || 0).w(16, power[s.id][0]).l(18, power[s.id][1]).l(22, power[s.id][2]).s(26, 10, s.name);
    if (fresh) { const a = spot(), b = o.density === 'sparse' ? spot() : [-1, -1]; r.w(0x24, 0).w(0x26, 0).w(0x28, rnd(2)).w(0x2a, a[0]).w(0x2c, a[1]).w(0x2e, -1).w(0x30, b[0]).w(0x32, b[1]); } return r;
  });
  // ----- the battles to review: the file's own keep their numbers, the others go on from the last
  let last = kept ? kept.F.last : 0; const num = new Map(), battles = new Map(); if (kept) for (const [k, b] of kept.F.battles) battles.set(k, b);
  for (const R of (G.battles || []).slice().sort((a, b) => a.id - b.id)) {
    if (R.n20 != null) { num.set(R.id, R.n20); continue; } if (!R.re || R.re.seed == null || R.re.rounds == null || R.year <= year - 200) continue;
    const X = R.re, all = X.ships[0].length + X.ships[1].length, b = new Uint8Array(0x16c + SHIP * all), r = new Rec(), sum = (L) => L.reduce((a, e) => a + e[1], 0), id = last++; let i = 0;
    r.w(0, n(X.A)).w(2, n(X.D)).w(4, sum(X.ships[0])).w(6, sum(X.ships[1])).l(0xa8, X.php).w(0xac, X.pW).w(0xae, X.pS).l(0xb0, X.seed).w(0xb4, X.lk[0]).w(0xb6, X.lk[1]).w(0xb8, R.star).w(0xba, R.year).l(0xbc, X.debris).w(0xc0, n(X.win)).l(0x112, X.pop1).w(0x116, X.rounds).w(0x118, X.ships[0].length).w(0x11a, all);
    X.ships.forEach((L, k) => L.forEach(([did, c], j) => { const p = P[k ? X.D : X.A], d = designOf(p, did); r.w((k ? 0x58 : 8) + 2 * i, c).w(0xc2 + 2 * i, X.left[k][j]).w(0x11c + 2 * i, kinds[p.id].indexOf(d)); if (d) kindRec(G, p, d).into(b.subarray(0x16c + SHIP * i)); i++; }));
    battles.set(id, r.into(b)); num.set(R.id, id);
  }
  for (const k of [...battles.keys()].sort((a, b) => a - b)) if (k < last + 3 * nP - 150 || 3 * nP + battles.size > 190) battles.delete(k); // (ExpungeOldBattlePieces @1211c8)
  const fought = {}; for (const R of G.battles || []) if (num.has(R.id)) for (const q of R.sides) { const k = q + ' ' + R.star; if (!fought[k] || fought[k].id < R.id) fought[k] = R; }
  // ----- each player's three pieces
  const players = seat.map((p, i) => {
    const T = new Rec(), c = p.chg || {}, ks = kinds[p.id], A = character(G, p), mine = new Set(G.stars.filter(s => s.owner === p.id).map(s => s.id)), gone = out(p), w = (o, v) => T.w(o, v), l = (o, v) => T.l(o, v);
    l(0, p.tm).l(4, p.oInc != null ? p.oInc : p.lastGross).l(8, p.net301).l(0xc, c.income).l(0x10, p.savings).l(0x14, p.oInterest).l(0x18, -5 * (p.oInc || 0)).l(0x1c, p.metal).l(0x20, p.oRefund).l(0x24, c.metal).w(0x30, Math.round(p.homeT * 10)).w(0x32, Math.round(p.homeG * 100));
    const tot = TECHS.reduce((a, t) => a + (p.talloc[t] || 0), 0); // (the page keeps the shares as parts of one)
    TECHS.forEach((t, k) => { w(0x34 + 2 * k, p.tech[t]); w(0x40 + 2 * k, p.tprog[t]); w(0x4c + 2 * k, tot > 0 && tot <= 2 ? p.talloc[t] * 1000 / tot : p.talloc[t]); });
    w(0x58, on && year !== 2000 ? 1 : 0) /* (told already who is out: the reports are in the file) */.w(0x5a, p.surrenderTo == null ? -1 : p.surrenderTo < 0 ? nP : n(p.surrenderTo)).w(0x5c, FLAGS.reduce((a, k, b) => a | ((p.flags || {})[k] ? 1 << b : 0), 0)).w(0x60, ks.length).l(0x1960, gone ? 0 : bitsOf(p.allies) | 1 << i).w(0x1964, p.armageddon || p.surrendered && p.outYear != null && p.outYear < year ? 1 : 0); if (fresh) w(0x5e, 0);
    w(0x4c2, A.upfront).w(0x4c4, A.addl).l(0x4c6, A.reqInc).w(0x4ca, A.colDef).w(0x4cc, A.metalDef).w(0x4da, A.attDom).w(0x4dc, A.defDom).w(0x4de, A.aggr).w(0x4e0, A.style).w(0x4e2, A.metalF).w(0x4e4, A.saveGoal).w(0x4e6, A.satShield).w(0x4ec, A.minFleet); if (fresh) w(0x4e8, 0).w(0x4ea, 500);
    TECHS.forEach((t, k) => w(0x4ce + 2 * k, A.tw[t])); TYPES.forEach((t, k) => w(0x516 + 2 * k, A.retire[t]).w(0x51e + 2 * k, A.redesign[t]));
    for (const j of SEATS) { const q = seat[j]; if (!q && !fresh) continue; const g = q && q.id; w(0x4ee + 2 * j, q && A.att[g] != null ? A.att[g] : 300).b(0x526 + j, q && A.told[g] ? +A.told[g] || 1 : 0).w(0x53a + 2 * j, q && A.prefG[g] != null ? A.prefG[g] : -1).w(0x562 + 2 * j, q && A.prefT[g] != null ? A.prefT[g] : -1); }
    // the messages and gifts of this turn
    const box = (p.outbox || []).slice(0, 10); w(0x152c, box.length); box.forEach((m, k) => { const o = 0x152e + 10 * k, c = m.code - 0x40a, who = c === 2 || c === 3 || c === 12; w(o, i).w(o + 2, m.to === 'all' ? nP : n(m.to)).w(o + 4, c === 11 ? m.g : who ? n(m.a) : m.a || 0).w(o + 6, c === 11 ? m.t : m.b || 0).w(o + 8, m.code); });
    const gifts = (G.gifts || []).filter(g => g.from === p.id).slice(0, 3); w(0x1592, gifts.length); gifts.forEach((g, k) => { const o = 0x1594 + 12 * k; w(o, i).w(o + 2, n(g.to)).l(o + 4, g.metal).l(o + 8, g.money); });
    // the budget's rows
    if (HO.rules(G).noteOrders) HO.rules(G).noteOrders(G, p); // (the list as 3.0.1 would have saved it)
    const rows = ((p.open301 && p.open301.slots) || p.slots301 || ['sav', 'tech'].concat(p.colOrder || [])).filter(k => typeof k !== 'number' || mine.has(k)).map(k => {
      const r = new Rec(); if (typeof k !== 'number') { r.w(0, 1000 * (p.budget[k === 'sav' ? 'savings' : 'tech'] || 0)).l(6, k === 'sav' ? -100000 : -50000).b(0x11, k === 'sav' ? 15 : 6).w(0x14, k === 'sav' ? -2 : -1); return { key: k, r }; }
      const s = G.stars[k], [t, m] = rs.bars20(s); return { key: k, r: r.w(0, 1000 * (p.budget.col[k] || 0)).w(2, t).w(4, m).l(6, s.oInc).l(10, rs.popU(s)).b(14, s.oStarve ? 1 : 0).b(15, s.abandon301 ? 1 : 0).b(16, s.done301 ? 1 : 0).b(0x11, t < 0 ? 4 : m < 0 ? (gR(p, s.g) > 256 ? 1 : 0) : 14).w(0x12, s.oSink).w(0x14, k) };
    });
    // the fleets: by class, the newest first, one type each
    const fleets = []; for (const f of G.fleets) if (f.owner === p.id) for (const k in f.ships) { const d = designOf(p, k), t = ks.indexOf(d); if (d && t >= 0 && f.ships[k] > 0) fleets.push({ f, d, t, key: f.id + ' ' + k }); }
    fleets.sort((a, b) => TYPES.indexOf(a.d.type) - TYPES.indexOf(b.d.type) || b.f.id - a.f.id);
    for (const e of fleets) {
      const { f, d, t } = e, fly = f.to != null, fin = fly ? (f.routeTo != null ? f.routeTo : f.path && f.path.length ? f.path[f.path.length - 1] : f.to) : f.routeTo != null && (f.path || f.dest != null) ? f.routeTo : f.dest != null ? f.dest : -1, next = fly ? f.to : f.dest != null ? f.dest : fin >= 0 && f.path && f.path.length ? f.path[0] : fin, V = Math.max(1, d.V);
      const legs = fin < 0 ? [] : [next].concat(f.path || []).filter((q, j, L) => q != null && L.indexOf(q) === j), far = (a, b) => HO.starDist(G, a, b); let at = fly ? f.from : f.star, dist = 0, turns = 0, leg = 0, left = 0;
      legs.forEach((q, j) => { const D = j === 0 && fly ? f.dist : far(at, q), T = j === 0 && fly ? Math.ceil(Math.max(0, D - (f.prog || 0)) / V) : Math.ceil(D / V); if (j === 0) { leg = D; left = T; } dist += D; turns += T; at = q; });
      e.r = new Rec().w(0, f.ships[d.id]).w(2, Math.max(0, d.R - f.fuel)).w(4, t).b(6, d.type === 'colony' && f.colonists > 0 ? 1 : 0).b(7, f.scrap301 ? 1 : 0).b(8, 0).b(9, f.newThisTurn ? 1 : 0).w(10, fly ? -1 : f.star).w(12, fly ? f.from : f.star).w(14, next).w(16, leg).w(18, left).w(20, fin).w(22, dist).w(24, fin < 0 && f.left301 && f.left301[0] === f.star ? f.left301[1] : turns).w(26, -1);
    }
    w(0x28, rows.length).w(0x2c, fleets.length);
    // what the player knows of each star (SetPlanetTypesForStar @a4c0e: the class and the picture)
    const V = G.stars.map(s => {
      const k = (p.know || {})[s.id] || {}, x = k.x301 || {}, own = s.owner === p.id && !gone, seen = own || k.seen >= 0 && k.explored, R = fought[p.id + ' ' + s.id], y = !own && s.nova > 1000 ? -1 : !seen ? 0 : year === 2000 ? 2000 : own && !(k.seen >= 0) ? year : Math.min(year, 2000 + 10 * k.seen), by = x.by || 0, ow = own ? p.id : k.owner != null ? k.owner : -1;
      const its = own && !(k.explored && k.g != null), g = its ? s.g : k.g, T = its ? s.t : k.t, metal = its ? s.metal : k.metal || 0, /* (their own star too by their record of it) */ [cls, icon] = look(G, p, s, { seen, own, ow, g, metal, by }), r = new Rec();
      r.w(0, y); if (seen || fresh) r.w(2, seen ? Math.round(g * 100) : 0).w(4, seen ? Math.round(T * 10) : 0).l(6, seen ? metal : 0); // (unseen: whatever was there)
      r.w(10, cls).w(12, icon).w(14, by).l(18, x.e16 || 0).l(22, x.e1a || 0).l(26, x.e1e || 0).l(30, x.e22 || 0).w(34, n(ow)).w(36, R ? num.get(R.id) : 0).l(38, x.pop || 0); if (R || fresh) r.w(16, R && R.re ? n(R.re.win) : -1); /* (who won there stays known when the battle's record is gone) */ if (fresh) r.w(42, 0).w(44, -1); return r;
    });
    return { p, T, types: ks.map(d => ({ key: d.id, r: kindRec(G, p, d) })), old: p.oldNames, rows, fleets, V, log: (raw) => reports(p, raw), graph: (raw) => graph(G, p, raw, kept ? kept.year : null) };
  });
  // the reports: the file's own, then the new ones; at eighty the oldest ten go (AddReport @160d46). A computer's the same (rs.tellComputer)
  function reports(p, raw) {
    const L = raw ? raw.slice() : [], add = (r) => { if (L.length >= LOG) L.splice(0, 10); L.push(r); }, lost = new Set();
    if (p.human) for (const m of (p.reportLog || []).concat(p.inbox || [])) { if (kept && (m.r20 >= 0 || m.r20 === -1 && kept.year === year)) continue; const r = recordOf(G, p, m, N, (b) => num.get(b)); if (r) add(r); else lost.add(m.text); }
    else if (on && !p.told301) { const r = new Uint8Array(REPORT); view(r).setInt16(0, 1011); view(r).setInt16(2, year); add(r); for (const e of ((p.ai || {}).ev || []).concat(p.news || [])) { const r = reportFor(e, N); if (r) add(r); } } // (a game the remake kept before 24 Dec 2026, its turn played without them: the ones it will answer)
    else for (const [text, star, battle] of p.told301 || []) { const r = recordOf(G, p, { text, star, battle }, N, (b) => num.get(b)); if (r) add(r); else lost.add(text); }
    if (lost.size) warn.push(`${p.name}: reports 3.0.1 has no words for: ${[...lost].slice(0, 5).join(' | ')}`); return L;
  }
  return { S, X, stars, players, battles, last, nP, nS, warn, name: o.galaxy || 'Galaxy' };
}
// a ship type (56 bytes): what it costs and can take is worked out as the program does (GetTypeCost, js/rules-301.js designCost)
function kindRec(G, p, d) {
  const c = HO.designCost(G, d); let n = 0; for (const f of G.fleets) if (f.owner === p.id) n += f.ships[d.id] || 0;
  return new Rec().w(0, TYPES.indexOf(d.type)).w(2, d.R).w(4, d.V).w(6, d.W).w(8, d.S).w(10, d.M).l(12, d.free ? c.money : c.protoTotal).l(16, c.money).l(20, c.metal).l(24, c.att).w(28, d.built).w(30, n).w(32, -1).l(34, c.hp).w(38, d.scrap301 ? 1 : 0).s(40, 16, d.name);
}
// a computer's character, or for a person the one Auto Play would use, drawn on a copy: the game's own dice aren't thrown
function character(G, p) { if (p.ai && p.ai.v301) return p.ai; const g = Object.create(G); g.rs = (G.opts.seed ^ (p.id + 1) * 7919) >>> 0; return HO.aiOf(G).make(g, p, 'average'); }
const gR = (p, g) => { const a = Math.round(p.homeG * 100), b = Math.max(1, Math.round(g * 100)); return b < a ? trunc(a * 100 / b) : trunc(b * 100 / a); }; // (ComputeGravRatio)
const bound = (f) => f.path && f.path.length ? f.path[f.path.length - 1] : f.to != null ? f.to : f.dest != null ? f.dest : null; // (the last stop, fleet +0x14: SetPlanetTypesForStar @a4fbc)
function look(G, p, s, { seen, own, ow, g, metal, by }) {
  const r = seen ? gR(p, g) : 0, w = p.female ? 500 : 0; let c, i;
  if (own) { const pays = (s.oInc || 0) >= 0 || s.oInc == null; c = pays ? 0 : r <= 256 ? 2 : 4; i = pays ? 1000 : r <= 200 ? 0x3e9 : r <= 256 ? (metal < 100 ? 0x3f5 : 0x3f4) : metal < 100 ? 0x3eb : 0x3ea; i += w; }
  else if (ow != null && ow >= 0) { const q = G.players[ow]; c = 7; i = 2000 + (q.female ? 500 : 0) + (q.face || 0); }
  else if (seen) { c = 6; i = r <= 200 ? 0x3ec : r <= 256 ? (metal < 100 ? 0x3f3 : 0x3f2) : metal < 100 ? 0x3ee : 0x3ed; }
  else if (by) { c = 7; i = 0x3f1; } else { c = 8; i = G.fleets.some(f => f.owner === p.id && bound(f) === s.id) ? 0x3f0 : 0x3ef; }
  return [c, s.nova ? 0x3fc : i];
}
// the Graph History's 100 records and its scales (SaveGraphInfo @a6732), from +0x15b8: the file's own go down a place a turn, each new one is added as the program does
function graph(G, p, raw, from) {
  const u = new Uint8Array(0x1960 - 0x15b8).fill(255), d = view(u), nP = G.players.length, most = (k) => d.getInt32(0x384 + 4 * k), at = (r, k) => 9 * r + k; if (raw) u.set(raw); else { [100000, 50000, 100000, 10000].forEach((v, k) => d.setInt32(0x384 + 4 * k, v)); for (let k = 4; k < 9; k++) d.setInt32(0x384 + 4 * k, (nP - 1) * 6); }
  const scale = (k, m) => { const old = most(k); d.setInt32(0x384 + 4 * k, m); for (let r = 0; r < 100; r++) if (d.getInt8(at(r, k)) !== -1) d.setInt8(at(r, k), trunc(k < 4 ? d.getInt8(at(r, k)) * old / m : d.getInt8(at(r, k)) * m / old)); }; // (money: the old records shrink; the standings, 6 a rival, keep their share)
  for (const e of (p.hist0 ? [p.hist0] : []).concat(p.hist || [])) {
    if (from != null && e.y + 10 <= from) continue; const x = e.hx || {}; u.copyWithin(0, 9, 900); const row = 891;
    [x.net != null ? x.net : e.inc, x.met, x.sav, x.pw].forEach((v, k) => { if (v == null) { d.setInt8(row + k, -1); return; } d.setInt8(row + k, -1); if (v > most(k)) scale(k, trunc((v + 49999) / 50000) * 50000); d.setInt8(row + k, trunc(v / Math.max(1, trunc(most(k) / 127)))); });
    for (let k = 4; k < 9; k++) { d.setInt8(row + k, -1); const left = x.o301 != null ? x.o301 : -1; if (left >= 0 && most(k) > 0 && most(k) !== 6 * left) scale(k, 6 * left); if (!x.t301) { if (!p.alive) d.setInt8(row + k, 0); continue; } d.setInt8(row + k, 6 * x.t301[k - 4]); }
  }
  return u;
}
// the records as the file. B: the kept game's own records, F: the kept file's pieces: what is the same in the two keeps F's bytes
function bytesOf(A, B, F, kept) {
  const from = (raw, n) => { const b = new Uint8Array(n); if (raw) b.set(raw.subarray(0, n)); return b; }, head = A.S.into(from(F && F.head, HEAD), B && B.S), gal = A.X.into(from(F && F.gal, 0x4e + STAR * A.nS), B && B.X), out = [];
  A.stars.forEach((r, i) => r.into(gal.subarray(0x4e + STAR * i, 0x4e + STAR * (i + 1)), B && B.stars[i])); const was = (L, k) => L ? L.findIndex(e => e.key === k) : -1;
  // rows laid out afresh: each keeps the bytes of its own old row
  const rows = (L, W, raw, at, size, to, dst) => L.forEach((e, i) => { const k = raw ? was(W, e.key) : -1, b = dst.subarray(to + size * i, to + size * (i + 1)); b.fill(0); if (k >= 0) b.set(raw.subarray(at + size * k, at + size * (k + 1))); e.r.into(b, k >= 0 ? W[k].r : null); });
  const recs = A.players.map((q, i) => {
    const Q = F && F.P[i], b = B && B.players[i], R = Q && Q.rec, d = R && view(R), had = d ? d.getInt16(0x2a) : 0, places = (n, had, first, more) => { let k = had || first; while (k < n) k += more; return k; }, np = places(q.rows.length, had, 4, 3), rec = new Uint8Array(TOP + ROW * np); if (R) rec.set(R.subarray(0, TOP));
    q.T.into(rec, b && b.T); rows(q.types, b && b.types, R, 0x62, SHIP, 0x62, rec);
    (q.old || []).slice(0, 20 - q.types.length).forEach((n, k) => { const o = 0x62 + SHIP * (q.types.length + k) + 0x28; if (pstr(rec, o, 16) !== n) putS(rec, o, 16, n); }); // (the names left behind the list)
    if (R) rec.set(R.subarray(TOP, TOP + ROW * Math.min(np, had)), TOP); rows(q.rows, b && b.rows, R, TOP, ROW, TOP, rec);
    const D = view(rec), n = d ? d.getInt16(0x58a) : 0, log = q.log(R ? [...Array(n).keys()].map(k => R.slice(0x58c + REPORT * k, 0x58c + REPORT * (k + 1))) : null); D.setInt16(0x58a, log.length); log.forEach((r, k) => rec.set(r, 0x58c + REPORT * k)); rec.set(q.graph(R && R.subarray(0x15b8, 0x1960)), 0x15b8);
    const fp = places(q.fleets.length, d ? d.getInt16(0x2e) : 0, 5, 10), fleets = new Uint8Array(FLEET * fp); D.setInt16(0x2a, np); D.setInt16(0x2e, fp); if (Q) fleets.set(Q.fleets.subarray(0, fleets.length)); rows(q.fleets, b && b.fleets, Q && Q.fleets, 0, FLEET, 0, fleets);
    const vw = new Uint8Array(VIEW * A.nS); if (Q) vw.set(Q.view.subarray(0, vw.length)); q.V.forEach((r, k) => r.into(vw.subarray(VIEW * k, VIEW * (k + 1)), b && b.V[k])); return [rec, fleets, vw];
  });
  view(head).setInt32(0x628, gal.length); view(head).setInt32(0x62c, HEAD + gal.length); recs.forEach((L, i) => L.forEach((u, k) => out.push([k + 1, i, cipher(u, i)]))); for (const [k, u] of A.battles) out.push([4, k, u]);
  const dir = HEAD + gal.length; let end = dir + DIR; const file = new Uint8Array(end + out.reduce((a, e) => a + e[2].length, 0)), d = view(file); file.set(cipher(head, 0)); file.set(cipher(gal, 0), HEAD); d.setInt16(dir + 4, out.length); d.setInt16(dir + 6, A.last);
  out.forEach(([k, id, u], i) => { const o = dir + 8 + 12 * i; d.setInt16(o, k); d.setInt16(o + 2, id); d.setInt32(o + 4, end); d.setInt32(o + 8, u.length); file.set(u, end); end += u.length; }); d.setInt32(dir, end); return file;
}
// the file for the game: { data, warn, same: the kept file, nothing done since }. K: the kept file's { sh3, G: the game as it was read }
function compose(G, K) {
  if (!K) { const A = build(G, null); return { data: bytesOf(A, null, null), warn: A.warn }; }
  const F = pieces(K.sh3), k = { F, year: K.G.year }, A = build(G, k), B = build(K.G, k), a = bytesOf(A, B, F, k), b = bytesOf(B, B, F, k); if (a.length === b.length && a.every((v, i) => v === b[i])) return { data: K.sh3, warn: A.warn, same: true };
  return { data: a, warn: A.warn };
}
HO2.sh3 = convert; // (js/ho2-save.js convert hands it what js/ho-mac-save.js finds)
// ---------- a report's number from its words, and its sound (for the looks: js/skins/mac3/pictures.js, js/skins/mac12/ui.js) ----------
const codeOf = (text) => { const t = String(text || ''), W = RS().welcome.findIndex(w => w[0] === t); if (W >= 0) return 1000 + W; const x = RE.find(x => x.re.test(t)); return x ? x.e[0] : null; };
// PlayAnnounceSound @16156e, its jump table at @161596 (1000 to 1114): undefined: the default, 7001; null: none; 'explore': 6000, 6001 or 6002 by DetermineStarQuality
const byNumber = (o) => { const m = new Map(); for (const [s, l] of o) for (const c of l) m.set(c, s); return m; };
const SOUND = byNumber([[null, [1000, 1001, 1031, 1032, 1033]], [2000, [1002, 1003, 1004, 1005, 1006, 1007, 1026, 1030, 1065, 1068, 1075, 1077, 1079, 1081, 1084, 1085, 1088, 1089, 1098, 1099, 1100, 1101, 1102, 1105, 1113, 1114]],
  [2001, [1010, 1019, 1066, 1067, 1076, 1078, 1080, 1082, 1090, 1091, 1104, 1106, 1107, 1108, 1111]], [3002, [1012]], ['explore', [1029]], [5002, [1042, 1056]], [5003, [1043, 1057]], [5001, [1044, 1058]], [3003, [1064, 1070, 1074]], [8000, [1109, 1112]]]);
const soundOf = (code) => (SOUND.has(code) ? SOUND.get(code) : 7001);
return { convert, compose, pieces, cipher, codeOf, soundOf, byNumber, TYPE, CREATOR, _: { build, bytesOf, recordOf, reportOf, Rec, putS, code8, letters, said } };
});
