// A saved game of the original Mac Spaceward Ho! 4.0.5 (a file of type 'SH4§', a "mailbox") as the same game in the remake, and a game of the remake as a file 4.0.5 opens.
// File > Open and Import read one from what holds a Mac's file (js/ho-mac-save.js), Export writes one on a disk image; tools/ho2-save.js does both from the
// command line. docs/game-file-20.md, "Mac 4.0.5", has the file; each field here is the one the decompiled routine named beside it uses.
//
// The file is one data fork, big-endian, nothing ciphered: the mailbox's header (0x3d2 bytes: what each player's Mac has sent, the galaxy's name, the players' names), a place of equal size for each player's
// block (the record, the fleets and the view of the stars, packed together by LZW: Compress @1087e), and the galaxy's block (the game's header, 0x35c bytes, and the galaxy, 0x6c and 0x2e a star).
// The battles to review and the Graph History are in a second file, "<galaxy> History" (type 'SH4h'), which the program keeps in its own folder and does without when it isn't there.
//
// Nothing the file holds may be lost on the way (as js/ho3-save.js): a game read from a file keeps the file with it. To write it again the kept file is read again, the game then and the game now are both put
// into records, and every field that is the same in the two keeps the file's own bytes.
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const HO = require('./engine.js'); Object.assign(HO.DATA, require('./data.js')); module.exports = make(HO, require('./ho2-save.js')); }
  else root.HO4SAVE = make(root.HO, root.HO2SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (HO, HO2) {
'use strict';
const trunc = Math.trunc, TECHS = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'], TYPES = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio'], CLASSES = TYPES.slice(0, 6);
const SHAPES = ['circle', 'random', 'ring', 'spiral', 'grid', 'cluster'], SIZES = ['small', 'medium', 'large', 'xl', 'huge'], IQS = ['dumb', 'average', 'smart', 'diabolical'], SKILLS = ['novice', 'beginner', 'normal', 'advanced', 'expert'];
const FLAGS = ['mining', 'pop', 'terra', 'generals', 'recycle']; // (+0x5c, DoSomethingRadical @d0bba)
const TYPE = 'SH4\xa4', CREATOR = 'SH4\xc6', HISTORY = 'SH4h', HEAD = 0x3d2, BASE = 0x1c00, GAME = 0x35c, SKY = 0x6c, STAR = 0x2e, TOP = 0x18ee, ROW = 0x18, SHIP = 0x38, FLEET = 0x1c, VIEW = 0x2e, LOG = 0x50, REPORT = 0x30, DIR = 0x968;
const RS = () => HO.RULESETS.mac405;
const roman = new TextDecoder('macintosh'), view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength), num = (n) => HO.niceNum(n);
const pstr = (b, o, n) => roman.decode(b.slice(o + 1, o + 1 + Math.min(b[o], n - 1)));

// ---------- the packing (LZW of 9 to 13 bits: Compress @1087e, Expand @10abc) ----------
function expand(b, n) { // -> n bytes, or null
  const out = new Uint8Array(n); let at = 0, o = 0, acc = 0, bits = 0, w = 9, max = 511, next = 0x101; const pre = new Uint16Array(9029), ch = new Uint8Array(9029), st = [];
  const code = () => { while (bits < w) { acc = (acc << 8 | (b[at++] || 0)) & 0x1fffff; bits += 8; } const v = acc >> (bits - w) & (1 << w) - 1; bits -= w; acc &= (1 << bits) - 1; return v; };
  let old = code(), c = old; if (!n) return out; out[o++] = old;
  for (;;) {
    const v = code(); if (v === 0x100 || at > b.length + 8) return o === n ? out : null; st.length = 0; let k = v; if (v >= next) { st.push(c); k = old; }
    while (k > 255) { st.push(ch[k]); k = pre[k]; } st.push(c = k); if (o + st.length > n) return null; while (st.length) out[o++] = st.pop();
    if (next <= max) { pre[next] = old; ch[next++] = c; if (next === max && w < 13) max = (1 << ++w) - 1; } old = v;
  }
}
function compress(b) { // -> the bytes, or null when they come out as long as they were (kept plain then)
  const n = b.length, out = [], T = new Map(); let acc = 0, bits = 0, w = 9, max = 511, next = 0x101, full = false;
  const put = (v) => { acc = acc << w | v; bits += w; while (bits >= 8) { if (out.length >= n) { full = true; return; } out.push(acc >> (bits - 8) & 255); bits -= 8; } acc &= (1 << bits) - 1; };
  let p = b[0]; for (let i = 1; i < n && !full; i++) { const k = p << 8 | b[i], q = T.get(k); if (q !== undefined) { p = q; continue; } if (next <= max) T.set(k, next++); put(p); if (next > max && w < 13) max = (1 << ++w) - 1; p = b[i]; }
  if (!full) put(p); if (next === max) w++; for (const v of [0x100, 0, 0, 0]) if (!full) put(v); return full ? null : new Uint8Array(out);
}

// ---------- the file in its pieces ----------
function is(b) { if (!b || b.length < HEAD) return false; const d = view(b), at = d.getInt32(0x178); return d.getInt16(0) === 0x195 && d.getInt32(0x170) >= HEAD && d.getInt32(0x174) > 0 && at > 0 && at + GAME + SKY <= b.length; }
function pieces(b, hist) { // -> { head, game, sky, P: [{ year, rec, fleets, view }], H: the History file's { id, last, graph: [bytes], battles: Map(number -> bytes) } or null }
  if (!is(b)) throw new Error('not a Mac Spaceward Ho! 4.0.5 saved game');
  const d = view(b), base = d.getInt32(0x170), size = d.getInt32(0x174), at = d.getInt32(0x178), len = d.getUint16(0x80), game = b.slice(at, at + GAME), sky = b.slice(at + GAME, at + len), nP = game[0], P = [];
  if (sky.length < SKY || view(sky).getInt16(10) * STAR + SKY > sky.length || nP > 20) throw new Error('not a Mac Spaceward Ho! 4.0.5 saved game');
  for (let i = 0; i < nP; i++) { // (UnstuffPlayerPacket @1403ac)
    const o = base + size * i, len = d.getUint16(0x86 + 10 * i); if (len < 20 || o + len > b.length) continue; const L = [4, 8, 12, 16].map(k => d.getInt32(o + k)), all = L[0] + L[1] + L[2]; if (L.some(v => v < 0) || all > 1e6) continue;
    const raw = L[3] ? expand(b.subarray(o + 20, o + len), all) : b.slice(o + 20, o + 20 + all); if (!raw || raw.length < all) throw new Error(`the block of player ${i} can’t be unpacked`);
    P[i] = { year: d.getInt16(o + 2), rec: raw.slice(0, L[0]), fleets: raw.slice(L[0], L[0] + L[1]), view: raw.slice(L[0] + L[1]) };
  }
  return { head: b.slice(0, HEAD), game, sky, P, H: hist ? historyOf(hist, d.getInt32(0x1b6)) : null };
}
// the History file (DataControl @9000c, CreateAndOrOpenHistoryFile @1408dc): the galaxy's own number, a directory of up to 200 pieces, the pieces (4 the battles, 5 a player's Graph History)
function historyOf(b, id) {
  if (b.length < 4 + DIR) return null; const d = view(b), n = d.getInt16(8), H = { id: d.getInt32(0), last: d.getInt16(10), graph: [], battles: new Map() }; if (id != null && H.id !== id) return null; // (another galaxy's: the program makes the file anew)
  for (let i = 0; i < Math.min(200, n); i++) { const o = 12 + 12 * i, k = d.getInt16(o), no = d.getInt16(o + 2), at = d.getInt32(o + 4), len = d.getInt32(o + 8); if (at < 0 || len < 0 || at + len > b.length) continue; if (k === 5) H.graph[no] = b.slice(at, at + len); else if (k === 4) H.battles.set(no, b.slice(at, at + len)); }
  return H;
}

// ---------- the reports (STR# 6040, GetReportString @1507d4): the program's record, 48 bytes, and the remake's own words, both ways ----------
// {S2} the star whose number is the word at +2, {P4} a player (long; {P2}, {P8} words), {W8} {L4} plain numbers, {N4} a number as LongToNiceString writes it ({M2}: from a word), {He} two words, 32768s and the
// rest, {T8} words of the program's own (Pascal, cut at 40), {G8} a gravity as a share of your own, {Ca} a temperature by your home's (the word after it), {K2} a level's own name, {J2} a technology's short one.
// The options are js/rules-405.js's own.
const quiet = { quiet: true }, own = (icon, o) => Object.assign({ icon }, o), pact = own('m9024', { quiet: false, sound: 2000 }), chat = (x) => { const q = x.who(4); return { icon: !q || q.human ? 'm9024' : 'bad' + q.face + '_' + (q.female ? 1 : 0), chat: true, star: undefined }; };
const TI = ['m9005', 'm9006', 'm9007', 'm9008', 'm9003'], TW = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'], TJ = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'];
const SAY = ['I want {S2}.', 'You take {S2}.', 'I like {P2}.', 'I hate {P2}.', 'I own {S2}.', 'I need money.', 'I need metal.', 'Let’s attack {S2}.', 'Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I like planets that are {G2} and {C8}.', 'I saw {P2} at {S8}!', 'Look at {S2}.'];
const TOLD = ['You told {P4} that you want {S2}.', 'You told {P4} that you don’t want {S2}.', 'You told {P4} that you like {P2}.', 'You told {P4} that you hate {P2}.', 'You told {P4} that you own {S2}.', 'You told {P4} that you need money.', 'You told {P4} that you need metal.',
  'You told {P4}, “Let’s attack {S2}.”', 'You told {P4}, “Thank You!”', 'You told {P4}, “Sorry!”', 'You said “#!$@*$&@•™!” to {P4}.', 'You told {P4} what gravity and temperature you prefer.', 'You told {P4} you saw {P2} at {S8}.', 'You told {P4} all about {S2}.'];
const found = (x) => { const q = RS().exploreQuality(x.G, x.p, x.star); return { icon: q === 'good' ? 'm9027' : q === 'mediocre' ? 'm9028' : 'm9029', sound: q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, explore: q }; };
const REPORTS = [ // [code, words, options, a test of the record when two lines share the code]
  ...TW.map((t, i) => [1003 + i, `You now have {K2} ${t} Technology ({W2}).`, own(TI[i], { sound: 2000, tech: TECHS[i] }), (d) => d.getInt16(2) < 21]), ...TW.map((t, i) => [1003 + i, `Your ${t} Technology has reached level {W2}.`, own(TI[i], { sound: 2000, tech: TECHS[i] }), (d) => d.getInt16(2) > 20]),
  [1008, 'Your Radical researchers have just made another wild discovery!', own('m9010', { sound: 2000 })], [1009, 'You have abandoned {S2}.', own('m9013')], [1010, '{S2} has gone nova.', own('m9036')],
  [1011, '{P8} destroyed your colony at {S2}. You lost {Wa} of your ships. {P8} lost {Wc}. You lost {He} people.', (x) => own('m9036', { sound: 2001, battle: x.battle(4), won: false })],
  [1012, 'Year {W2}:', own('m9024', quiet)], [1013, 'Your colony at {S2} is not receiving sufficient funds to support itself.', own('m9020', { sound: 3002 })],
  [1015, 'Warning: you are terraforming {S2}, a planet that will never become profitable.', own('m9013')], [1016, 'You have completely terraformed {S2}.', own('m9017')],
  [1018, 'Your fleet of {T8} at {S2} has been scrapped for {N4} metal.', own('m9014', { quiet: true, star: undefined })], [1019, 'Your “{T8}” ship type has been scrapped. {W2} of this type scrapped for {N4} metal.', own('m9014', quiet)],
  [1020, 'Your fleet of {T8} disappeared through a wormhole in space and is lost.', own('m9036')], [1021, 'Your {T8} can no longer reach {S2}.', own('m9038')], [1022, 'Your fleet of {T8} has arrived at {S2}.', own('m9038', quiet)],
  [1023, 'Your fleet of {T8} has stopped at {S4} on the way to {S6}.', own('m9038', quiet)], [1024, '{P4}’s fleet of {T8} has arrived at {S2}.', own('m9038')],
  [1025, 'Your fleet of {T8} has eaten {N4} people while refueling at {S2}.', own('m9021')], [1026, '{P8}’s fleet of biologicals has eaten {N4} people while refueling at {S2}.', own('m9021')],
  [1027, '{S2} has run out of metal.', own('m9001')], [1028, '{S2} has run out of metal. You should probably abandon it.', own('m9001')], [1029, '{S2} has just become a profitable colony.', own('m9000', { sound: 2000 })],
  [1030, 'It’s a baby boom! The population at {S2} has started growing quickly.', own('m9023')], [1031, '{S2}’s population growth rate has slowed.', own('m9030', quiet)],
  [1032, 'You have explored {S2}. Gravity: {G8}. Temp: {Ca}. Metal: {He}.', found], [1033, '{P4} has explored {S2}. Gravity: {G8}. Temp: {Ca}. Metal: {He}.', found], [1034, 'You have colonized {S2}.', own('m9031', { sound: 7018 })],
  [1035, 'You won a battle at {S2}. You lost {W8} of your ships. {P4} lost {Wa}.', (x) => own('p3000', { battle: x.battle(12), won: true })], [1036, 'You lost a battle at {S2}. You lost {W8} of your ships. {P4} lost {Wa}.', (x) => own('m9025', { battle: x.battle(12), won: false })],
  [1037, '{S2} survived an enemy attack from {P8}. You lost {Wa} of your ships. {P8} lost {Wc}. You lost {He} people.', (x) => own('p3000', { battle: x.battle(4), won: true })],
  ...SAY.map((t, i) => [1038 + i, `{P4} says, “${t}”`, chat]), [1052, '{P2} is cheating.', own('m9024')], [1053, '{P4} says: {T8}', chat], ...TOLD.map((t, i) => [1054 + i, t, { quiet: true, star: undefined }]), [1069, 'Your message to {P4}: {T8}', { quiet: true, star: undefined }],
  [1068, 'Wow! You seem to be doing really well! Congratulations!', own('m9024')],
  [1070, 'You recovered {N4} metal from the battle at {S2}.', own('m9046', quiet)], [1071, '{N4} metal has fallen onto {S2} from your recent battle.', own('m9046', quiet)], [1072, 'Oh no! {N4} people were killed when a heavy meteor shower hit {S2}.', own('m9021', { sound: 8000 })],
  [1074, 'You have just been eliminated from the game.', own('p3040', { sound: 2001, big: 'p3040' })], [1073, '{P2} has just been eliminated from the game.', own('m9036', { sound: 7020 })],
  [1076, 'Congratulations! You won the game. Game difficulty rating was {L4}.', own('p3030', { sound: 7021, big: 'p3030' })], [1075, '{P2} has just won the game.', (x) => x.p.alive ? own('p3030', { sound: 7021 }) : own('p3040', { sound: 2001 })],
  [1077, 'You are not spending any money on technology research.', own('m9011', quiet)], [1078, 'The meteor shower destroyed your colony at {S2}.', own('m9036', { sound: 8000 })], [1079, 'Oh, no! All the metal on {S2} has suddenly disappeared.', own('m9001')],
  [1080, 'Uh-oh! {S2} has started growing and is turning bright red in hue!', own('m9036', quiet)], [1081, '{S2} has just gone supernova. The planet has been obliterated.', own('m9036', { sound: 7020 })],
  [1082, 'The shock wave from the supernova threw {M8} metal at {S2}, killing {N4} people.', own('m9036', { sound: 8000 })], [1083, 'Your {J2} technology just jumped to {L4}.', (x) => { const i = x.d.getInt16(2); return own(TI[i], { sound: 2000, tech: TECHS[i] }); }],
  [1084, 'Eeek! A nasty computer bug has broken into your game and started wreaking havoc!', own('m9010')],
  [1085, '{P2} has offered to ally with you.', pact], [1086, '{P2} no longer wants to ally with you.', own('m9024', { quiet: false, sound: 5002 })], [1087, 'You have offered to ally with {P2}.', own('m9024', quiet)], [1088, 'You no longer want to ally with {P2}.', own('m9024', quiet)],
  [1089, 'You have formed an alliance with {P2}.', own('m9024', { quiet: false, sound: 5001 })], [1090, 'Your alliance with {P2} is gone.', own('m9024', { quiet: false, sound: 2001 })], [1091, '{P2} has offered to be your best buddy.', pact],
  [1092, '{P2} no longer wants to be your best buddy. He just wants to be allies.', own('m9024', { quiet: false, sound: 5002 })], [1093, 'You have offered to be best buddies with {P2}.', own('m9024', quiet)], [1094, 'You no longer want to be best buddies with with {P2}. You just want to be allies.', own('m9024', quiet)],
  [1095, 'You are now best buddies with {P2}.', own('m9024', { quiet: false, sound: 5001 })], [1096, "Your best buddy relationship with {P2} is gone. You're only allies now.", own('m9024', { quiet: false, sound: 2001 })],
  [1097, 'The amount of energy emanating from {S2} suggests a big battle just took place.', own('m9025', quiet)],
  [1098, '{P2} has just given you ${N4}.', own('m9048')], [1099, '{P2} has just given you {N4} metal.', own('m9046')], [1100, 'You just gave {P2} ${N4}.', own('m9048', quiet)], [1101, 'You just gave {P2} {N4} metal.', own('m9046', quiet)],
  [1104, 'You have just surrendered.', own('p3040', { sound: 2001 })], [1105, 'You have just surrendered to {P2}.', own('p3040', { sound: 2001 })], [1103, '{P4} has just surrendered to {P2}.', own('m9036', { sound: 2000 })], [1102, '{P2} has just surrendered.', own('m9036', { sound: 2000 })],
  [1106, 'Your mining consortium has just been able to extract an additional {M2} metal from every planet you have.', own('m9046', { sound: 2000 })],
  ...[['Weird weather patterns have allowed astronomers to explore certain far away stars.', 'm9018', 2000], ['Your ship technicians have designed a set of new ships with no development cost.', 'm9047', 7001],
    ["Your ship technicians have designed a decoy ship. It's really weak, but it looks menacing and can help keep your allies in line!", 'm9049', 7001], ["Your mad scientists have created a space monster ship! It's not too powerful, but it doesn't cost any metal!", 'm9026', 7001],
    ['Your scientists have discovered how to turn your monitor from black and white to color!', 'm9039'], ['Your scientists apologize, but they seem to be having “hardware problems.”', 'm9010'], ['Your scientists realize you already are running in color, shrug, and go back off to work.', 'm9010'],
    ['Your archaeologists have found ancient scientific documents from a lost civilization. You can now mine more efficiently.', 'm9046', 2000], ['Your sociologists have discovered how to safely increase the maximum population of your planets!', 'm9044', 2000],
    ['Your climatologists have discovered how to terraform planets more efficiently.', 'm9045', 2000], ['Your military training program has improved. Your generals are now smarter.', 'm9041', 2000], ['You have improved your recycling program. You can now get more metal from scrapped ships.', 'm9014', 2000]]
    .map(([t, icon, sound], i) => [1107 + i, t, own(icon, sound ? { sound } : null)]),
  [1119, 'Your spies have stolen some technological secrets from {P2}!', own('m9040', { sound: 2000 })], [1120, 'You have found a wealth of precious metals and have increased your savings by ${N4}', own('m9048', { sound: 2000 })], [1121, 'Your radical researchers are hard at work on another discovery!', own('m9010', quiet)],
  [1122, 'Warning! Ship money is being used to support {S2}.', own('m9020', quiet)], [1123, 'Warning! After supporting your planets and paying your interest, you have no money to spend!', own('m9020', { sound: 5002 })], [1124, 'Your alliance will win the game next turn if it holds!', own('p3030', { sound: 5002 })],
  [1125, 'Uh-oh! Having to borrow more ship money to pay all your interest!', own('m9020')], [1126, 'You don’t have enough money! You’re neglecting your planets! Global warming is taking place!', own('m9020', { sound: 5002 })],
  [1127, 'Due to a lack of funds, one of your fleets can’t be maintained. It is being scrapped.', own('m9014')], [1128, 'Oh No! It’s armageddon!', own('m9036', { sound: 7020 })],
  [1129, "Hmm! The armadeddon device was activated, but there wasn't enough mass in the galaxy to get it to work…", own('m9036')], [1130, 'The armageddon device has caused half of the stars to supernova!', own('m9036', { sound: 7020 })],
  [1131, '{P2}’s armageddon device has just been turned on!', own('m9036', { sound: 7020 })], [1132, 'Whew! {P2}’s armageddon device was just turned off.', own('m9036')], [1133, 'You just received {N4} metal from someone scrapping a fleet or from a battle over {S2}.', own('m9046', { sound: 2000 })],
  [1134, 'Congratulations, {P2}! Your population now exceeds {N4}!', own('m9035', { sound: 7021 })], [1142, '{P2} surrenders to you, giving you ${N4}.', own('m9048')], [1143, '{P2} surrenders to you, giving you {N4} metal.', own('m9046')], [1144, '{P4} surrenders to you, giving you the planet {S2}.', own('m9031')],
  [1145, 'Oh no! The Valdez has sprung a leak! The ecology on {S2} is in shambles! The citizens are suing you for negligence for twice your net worth!', own('m9036')],
];
const TOKEN = /\{([SPWLNMHTGCKJ])([0-9a-e])\}/g, off = (c) => parseInt(c, 16);
const lines = (G) => RS().welcome(G || { opts: {} }), hintOf = (n) => n < 1 ? null : n < 4 ? lines()[[0, 3, 4][n - 1]] : [RS().hintTexts[n - 4], null]; // (report 24: STR# 6250's line, 1 to 3 the first messages')
// one of a player's reports (r: its 48 bytes; X: { G, to (the program's player -> the remake's), battle: number -> the replay's id }) -> [text, options], or null
function reportOf(X, p, r) {
  const d = view(r), G = X.G, code = d.getInt16(0), e = REPORTS.find(e => e[0] === code && (!e[3] || e[3](d)));
  if (code === 1000 || code === 1002) return lines(G)[code === 1000 ? 1 : 2]; if (code === 24) { const h = hintOf(d.getInt16(2)); return h && h[0] ? [h[0], h[1] || { icon: 'm9049', hint: true, quiet: true }] : null; } if (!e) return null;
  const groups = ['Everyone', 'Your Allies', 'Your Buddies'], who = (o) => { const n = o === 4 ? d.getInt32(4) : d.getInt16(o); return n >= X.nP && n < X.nP + 3 ? { name: groups[n - X.nP] } : G.players[X.to(n)]; }; let star = null, bad = false;
  const text = e[1].replace(TOKEN, (_, k, c) => {
    const o = off(c), w = d.getInt16(o); if (k === 'W') return String(w); if (k === 'L') return String(d.getInt32(o)); if (k === 'N') return num(d.getInt32(o)); if (k === 'M') return num(w); if (k === 'H') return num(w * 32768 + d.getInt16(o + 2)); if (k === 'T') return pstr(r, o, REPORT - o);
    if (k === 'G') return HO.gravToken(code === 1049 ? trunc(w * 100 / Math.round(p.homeG * 100)) : w); if (k === 'C') return HO.tempToken(w + 720 - (code === 1049 ? Math.round(p.homeT * 10) : d.getInt16(o + 2)));
    if (k === 'K') return RS().techName(TECHS[code - 1003], w) || ''; if (k === 'J') return TJ[w] || '';
    if (k === 'P') { if (o === 2 && YOU.has(code) && X.to(w) === p.id) return 'you'; const q = who(o); if (!q) bad = true; return q ? q.name : ''; }
    const s = G.stars[w]; if (s && !star) star = s; if (!s && code !== 1018) bad = true; return s ? s.name : 'hyperspace';
  }); if (bad) return null;
  const o = typeof e[2] === 'function' ? e[2]({ G, p, star, who, d, battle: (o) => X.battle(o === 4 ? d.getInt32(4) : d.getInt16(o)) }) : e[2], opt = Object.assign({}, star ? { star: star.id } : null, o); for (const k in opt) if (opt[k] === undefined) delete opt[k];
  return [text, opt];
}
const RE = REPORTS.map(e => { const t = []; return { e, t, re: new RegExp('^' + e[1].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(TOKEN, (_, k, c) => { t.push([k, off(c)]); return { S: '(.+?)', P: '(.+?)', K: '(.+?)', J: '(.+?)', W: '(-?\\d+)', L: '(-?\\d+)', N: '(-?[\\d,]+K?)', M: '(-?[\\d,]+K?)', H: '(-?[\\d,]+K?)', T: '(.*?)', G: '(-?\\d+\\.\\d\\dG)', C: '(-?\\d+\\.\\d°F)' }[k]; }) + '$') }; });
const YOU = new Set([0x410, 0x411, 0x420, 0x421, 0x44f]); // (GetReportString @151256: the reader himself is "you", STR# 6170.19)
const digits = (t) => (+String(t).replace(/[^\d]/g, '') || 0) * (/K$/.test(t) ? 1000 : 1) * (/^-/.test(t) ? -1 : 1);
// a report of the remake's back in the program's 48 bytes, or null (N: the remake's player -> the program's; bid: a replay's id -> its number)
function recordOf(G, p, m, N, bid) {
  const text = String(m.text || ''), r = new Uint8Array(REPORT), d = view(r), W = lines(G), k = W.length > 2 ? W.findIndex(w => w[0] === text) : W.findIndex(w => w[0] === text) + 1;
  if (/^Spaceward Ho! Version 4\.0\.\d by /.test(text) || (k > 0 && W[k][0] === text && !(W[k][1] || {}).hint)) { d.setInt16(0, /^Spaceward/.test(text) ? 1000 : 1002); return r; }
  for (let n = 1; n < 31; n++) { const h = hintOf(n); if (h && h[0] === text) { d.setInt16(0, 24); d.setInt16(2, n); return r; } }
  for (const { e, t, re } of RE) {
    const x = re.exec(text); if (!x) continue; r.fill(0); d.setInt16(0, e[0]); let ok = true;
    t.forEach(([k, o], i) => {
      const v = x[i + 1], n = digits(v);
      if (k === 'S') { const s = m.star != null && G.stars[m.star] && G.stars[m.star].name === v ? G.stars[m.star] : G.stars.find(s => s.name === v); if (s) d.setInt16(o, s.id); else if (v === 'hyperspace') d.setInt16(o, -1); else ok = false; }
      else if (k === 'P') { const g = ['Everyone', 'Your Allies', 'Your Buddies'].indexOf(v), q = o === 2 && v === 'you' && YOU.has(e[0]) ? N[p.id] : g >= 0 ? G.players.length + g : N[(G.players.find(q => q.name === v) || {}).id]; if (q == null) ok = false; else if (o === 4) d.setInt32(4, q); else d.setInt16(o, q); }
      else if (k === 'N' || k === 'L') d.setInt32(o, n); else if (k === 'H') { d.setInt16(o, trunc(n / 32768)); d.setInt16(o + 2, n % 32768); } else if (k === 'T') putS(r, o, REPORT - o, v, true); else if (k === 'K') return; else if (k === 'J') { const j = TJ.indexOf(v); if (j < 0) ok = false; d.setInt16(o, j); }
      else if (k === 'G') d.setInt16(o, e[0] === 1049 ? Math.ceil(n * Math.round(p.homeG * 100) / 100) : n); else if (k === 'C') { const h = Math.round(p.homeT * 10); d.setInt16(o, n - 720 + h); if (e[0] !== 1049) d.setInt16(o + 2, h); } else d.setInt16(o, n);
    }); if (!ok) continue;
    if (m.battle != null && /^10(11|3[567])$/.test(e[0])) { const b = bid(m.battle); if (e[0] === 1035 || e[0] === 1036) d.setInt16(12, b == null ? -1 : b); else d.setInt32(4, b == null ? -1 : b); }
    if (e[0] === 1074) d.setInt16(2, N[p.id]); // ("You have just been eliminated": the player's number, which the words don't show)
    if (e[0] === 1097) d.setInt32(4, -8); // (DetectBigBattles @c49a4: always this number, which nothing shows)
    return r;
  }
  return null;
}
let table = null; const code8 = (c) => { if (!table) { table = new Map(); for (let i = 128; i < 256; i++) table.set(roman.decode(new Uint8Array([i])), i); } const n = c.codePointAt(0); return n < 128 ? n : table.get(c) || 63; };
function putS(b, o, n, t, keep) { const s = [...String(t || '')].slice(0, n - 1); if (!keep) b.fill(0, o, o + n); b[o] = s.length; s.forEach((c, i) => { b[o + 1 + i] = code8(c); }); }

// ---------- a file as a game ----------
// opts.as: whose seat to take (else the first person still in who hasn't ended the turn); opts.name: a name for a person the file leaves without one
function convert(M, opts = {}) {
  const F = pieces(M.sh4, M.hist), D = view(F.head), S = view(F.game), X = view(F.sky), warn = [], rs = RS(), nP = F.game[0], year = S.getInt16(4), nS = X.getInt16(10), turn = (year - 2000) / 10;
  if (M.hist && !F.H) warn.push('the History file beside it is another galaxy’s'); if (!nP) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  const status = (i) => S.getInt16(0x2dc + 2 * i), inGame = (i) => status(i) === 0, comp = (i) => F.game[0x340 + i] !== 0, played = (i) => D.getInt16(0x88 + 10 * i) > year, all = [...Array(nP).keys()], seats = all.filter(i => !comp(i)), order = seats.concat(all.filter(comp)), to = (i) => i < 0 || i >= nP ? -1 : order.indexOf(i), nC = nP - seats.length;
  if (!seats.length) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  let me = opts.as; if (me == null || !seats.includes(me)) me = [seats.find(i => inGame(i) && !played(i)), seats.find(inGame), seats[0]].find(i => i != null);
  const pname = (i) => pstr(F.game, 0x10 + 24 * i, 12), woman = (i) => S.getInt16(0x24 + 24 * i) === 500, skill = (i) => SKILLS[S.getInt16(0x26 + 24 * i)] || 'normal', iq = IQS[X.getInt16(0x14) - 1] || 'average', bits = X.getInt16(0x16);
  const persons = seats.map(i => ({ name: pname(i) || opts.name || 'Player', female: woman(i) })), galaxy = pstr(F.sky, 0x4c, 32);
  const G = HO.newGame({ seed: 1, rules: 'mac405', size: SIZES[X.getInt16(0x12) - 1] || 'medium', shape: 'random', computers: Math.max(nC, persons.length < 2 ? 1 : 0), humans: persons, iq }); G.players.length = nP;
  Object.assign(G.opts, { galaxy, seed: X.getInt32(2) >>> 0, shape: SHAPES[X.getInt16(0xe) - 1] || 'random', density: X.getInt16(0x10) === 2 ? 'sparse' : 'dense', alliances: !!(bits & 1), novas: !!(bits & 2), luck: !!(bits & 4), autoEnd: !!(bits & 8), yearsPerTurn: X.getInt16(0x18) || 10, computers: nC, humans: persons });
  Object.assign(G, { year, turn, fleets: [], battles: [], nextId: 1, W: X.getInt16(0xc) / 2, H: X.getInt16(0xc) / 2, armageddons: X.getInt16(0x22), allyWarn: F.game[3] === 1, order20: order, rnd405: X.getInt32(6) });
  // the stars (GiveStarsValues @81a0a); the nova's state: 10 to 100 turning red, 110 gone this turn, then the year it went (as 3.0.1's)
  G.stars = [...Array(nS).keys()].map(id => {
    const o = SKY + STAR * id, x = X.getInt16(o + 0xc), y = X.getInt16(o + 0xe), n = X.getInt16(o + 6);
    return { id, name: pstr(F.sky, o + 0x1a, 8), x: x / 2, y: y / 2, g: X.getInt16(o + 2) / 100, t: X.getInt16(o) / 10, metal: X.getInt32(o + 8), owner: to(X.getInt8(o + 4)), pop: 0, terra: 0.5, nova: n === 110 ? year : n > 0 && n < 110 ? n + 100 : n, debris: 0, everProfit: false, x10: x * 10, y10: y * 10 };
  });
  const mask = (v) => order.map((i, id) => [i, id]).filter(([i]) => v >> i & 1).map(e => e[1]), set = (L) => { const o = {}; for (const id of L) o[id] = true; return o; };
  G.pactCur405 = {}; G.pact405 = {}; order.forEach((i, id) => { const L = (o) => mask(S.getInt32(o + 4 * i)).filter(q => q !== id); G.pactCur405[id] = { allies: L(0x238), buddies: L(0x288) }; G.pact405[id] = { allies: L(0x238), buddies: L(0x288) }; }); G.armMask301 = set(mask(S.getInt32(0x2d8)));
  const did = (i, k) => 100 * (i + 1) + k, away = [];
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id]; if (!Q) throw new Error(`the file has no record of player ${i}`);
    const R = Q.rec, P = view(R), w = (o) => P.getInt16(o), l = (o) => P.getInt32(o), human = !comp(i);
    Object.assign(p, { name: human ? persons[id].name : pname(i), female: woman(i), face: F.game[0x318 + i], alive: inGame(i), surrendered: false, out405: status(i), homeT: w(0x30) / 10, homeG: w(0x32) / 100, homeStar: X.getInt16(0x24 + 2 * i), start: skill(i), skill: skill(i),
      tm: l(0), oInc: l(4), lastGross: l(4), net301: l(8), lastNet: l(8), lastIncome: l(8) - l(0x14), savings: l(0x10), oInterest: l(0x14), lastInterest: l(0x14), lim405: l(0x18), metal: l(0x1c), oRefund: l(0x20), chg: { metal: l(0x24), money: 0, income: l(0xc) },
      surrenderTo: w(0x5a) < 0 ? null : w(0x5a) === nP ? -1 : to(w(0x5a)), armageddon: w(0x18ca) !== 0, allies: mask(l(0x18c2)).filter(q => q !== id), buddies: mask(l(0x18c6)).filter(q => q !== id), hand405: l(0x18ce), popMiles: w(0x18cc), colorJoke: w(0x5e), flags: {}, designs: [], inbox: [], reportLog: [], hist: [], news: [], auto: false });
    if (!p.alive) p.outYear = status(i) >= 2000 ? status(i) : year; p.auto = human && (D.getInt32(0x60) >> i & 1) === 1; // (Auto Play, CheckOnAutoplay @14114a)
    p.st405 = {}; ['g', 'k', 'ek', 'b', 'd', 'ed'].forEach((k, j) => { p.st405[k] = l(0x18d6 + 4 * j); }); if (w(0x64) >= 0) p.giveTo = to(w(0x64)); else delete p.giveTo;
    FLAGS.forEach((k, b) => { if (w(0x5c) >> b & 1) p.flags[k] = true; }); TECHS.forEach((t, k) => { p.tech[t] = w(0x34 + 2 * k); p.tprog[t] = w(0x40 + 2 * k); p.talloc[t] = w(0x4c + 2 * k); });
    for (let k = 0; k < Math.min(30, w(0x6a)); k++) { const o = 0x6c + SHIP * k; p.designs.push({ id: did(i, k), type: l(o + 0x22) === 1 ? 'decoy' : TYPES[w(o)] || 'scout', R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: l(o + 0x22) === 1 ? -1 : w(o + 10), built: w(o + 0x1c), name: pstr(R, o + 0x28, 16), free: l(o + 12) === l(o + 16), scrap301: w(o + 0x26) !== 0, scrapped: false }); }
    p.oldNames = []; for (let k = p.designs.length; k < 30; k++) p.oldNames.push(pstr(R, 0x6c + SHIP * k + 0x28, 16)); while (p.oldNames.length && !p.oldNames[p.oldNames.length - 1]) p.oldNames.pop(); // (js/rules-405.js newDesign)
    p.hasDecoy = p.designs.some(d => d.type === 'decoy'); p.hasBio = p.designs.some(d => d.type === 'bio');
    // the budget's rows: Ships (-2), Tech (-1), the colonies, the newest first (ColonizeStar @d2aa0)
    p.budget = { tech: 0, savings: 0, col: {} }; p.slots301 = []; p.colOrder = []; p.spentThisTurn = [];
    for (let k = 0; k < w(0x28); k++) {
      const o = TOP + ROW * k, st = w(o + 0x16), share = w(o) / 1000; if (st < 0) { p.slots301.push(st === -2 ? 'sav' : 'tech'); p.budget[st === -2 ? 'savings' : 'tech'] = share; continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; } p.slots301.push(st); p.colOrder.push(st); p.budget.col[st] = share;
      Object.assign(s, { owner: id, oInc: l(o + 6), pop: l(o + 10) / 1000, oStarve: R[o + 16] !== 0, abandon301: R[o + 17] !== 0, done301: R[o + 18] !== 0, oSink: w(o + 0x14), everProfit: l(o + 6) >= 0 }); rs.setBars(s, w(o + 2), w(o + 4)); away.push([p, st, w(o + 14)]);
    }
    // the fleets, by class and the newest first (NewFleet @f000c); the way beyond the next star is worked out at each stop
    const Fl = view(Q.fleets), n = Math.min(w(0x2c), trunc(Q.fleets.length / FLEET));
    const sat = (k) => { const d = p.designs[Fl.getInt16(FLEET * k + 4)]; return !!d && d.type === 'satellite'; }, bio0 = [...Array(n).keys()].find(k => (p.designs[Fl.getInt16(FLEET * k + 4)] || {}).type === 'bio'), made = [...Array(n).keys()].filter(k => !sat(k)).reverse(), sats = [...Array(n).keys()].filter(sat);
    const list = sats.filter(k => !(k > bio0)).concat(made, sats.filter(k => k > bio0)); // (as they were made: a new satellite goes to the end of the list, any other fleet in front of its class: js/rules-405.js fleetList)
    for (const [nth, k] of list.entries()) {
      const o = FLEET * k, f = (x) => Fl.getInt16(o + x), d = p.designs[f(4)], b = Q.fleets; if (!d || !(f(0) > 0)) { warn.push(`player ${i}: a fleet of type ${f(4)}`); continue; }
      const next = f(0xe), fin = f(0x14), g = { id: 5000 + 1000 * i + nth, owner: id, star: f(10) < 0 ? null : f(10), from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: f(0) }, fuel: d.R - f(2), sat: d.type === 'satellite', scrap301: b[o + 7] !== 0, newThisTurn: b[o + 9] !== 0, name: d.name, delayed: false, dest: null, path: null, arrivedFrom: f(12) };
      if (d.type === 'colony') g.colonists = b[o + 6] ? 10 * f(0) : 0;
      if (g.star == null) { const leg = f(0x10); Object.assign(g, { from: f(12), to: next, dist: leg, legFuel: leg, prog: Math.max(0, (Math.ceil(leg / Math.max(1, d.V)) - f(0x12)) * d.V), path: next === fin || fin < 0 ? null : 0, routeTo: fin >= 0 ? fin : next }); }
      else if (fin >= 0) { g.dest = next >= 0 ? next : null; g.path = next < 0 ? [fin] : next === fin ? null : 0; g.routeTo = fin; }
      G.fleets.push(g);
    }
    // the messages and gifts waiting for End Turn (SendMessage @100e88: from, to, two words or the text, the code; DoGiveThingsDlg @103a70: from, to, metal, money)
    const box = []; for (let k = 0; k < Math.min(10, w(0x16ce)); k++) {
      const o = 0x16d0 + 0x2e * k, c = w(o + 0x2c), i = c - 0x40e, a = w(o + 4), b = w(o + 6), t = w(o + 2); if (i < 0 || (i > 13 && i !== 15)) continue; const who = i === 2 || i === 3 || i === 12, m = { from: id, to: t === nP ? 'all' : t === nP + 1 ? 'allies' : t === nP + 2 ? 'buddies' : to(t), code: c };
      if (i === 15) m.text = pstr(R, o + 4, 40); else { const both = (b > 0 && i === 3) || (a === t && b === t && (i === 9 || i === 10)); m.a = who || both ? to(a) : a; m.b = both ? to(b) : b; if (i === 11) { m.g = a; m.t = b; } } box.push(m);
    }
    if (box.length) { p.outbox = box; p.chatThisTurn = box.length; }
    for (let k = 0; k < Math.min(3, w(0x189c)); k++) { const o = 0x189e + 12 * k; (G.gifts = G.gifts || []).push({ from: id, to: to(w(o + 2)), metal: l(o + 4), money: l(o + 8) }); p.giftsThisTurn = k + 1; }
    // what the player knows of each star (ExploreStar @c5558, MakeResultMessages @6287e)
    const V = view(Q.view); p.know = {};
    for (let q = 0; q < nS; q++) {
      const o = VIEW * q, y = V.getInt16(o), seen = y >= 2000, owner = to(V.getInt16(o + 0x22)), by = V.getInt16(o + 14), no = V.getInt16(o + 0x24);
      p.know[q] = { explored: seen, owner, pop: owner === id ? G.stars[q].pop : 0, metal: seen ? V.getInt32(o + 6) : 0, g: seen ? V.getInt16(o + 2) / 100 : 0, t: seen ? V.getInt16(o + 4) / 10 : 0, seen: seen ? Math.max(0, (y - 2000) / 10 - 1) : -1, battle: by >= 2000 && by > y, enemyShips: 0, nova: G.stars[q].nova,
        x301: { by, e16: V.getInt32(o + 0x12), e1a: V.getInt32(o + 0x16), e1e: V.getInt32(o + 0x1a), e22: V.getInt32(o + 0x1e), pop: V.getInt32(o + 0x26) } }; if (!seen && by >= 2000) p.know[q].battleOnly = true; if (no < 0) p.know[q].x301.no = no; /* (-11: a best buddy's battle, BestBuddiesExplore @c4636) */
    }
    // a computer's character, and the one Auto Play uses for a person (SetCompAttrs @7000c)
    const A = p.ai = { v405: true, iq: w(0x6fe), ev: [], upfront: w(0x6fc), reqInc: l(0x700), colDef: w(0x704), metalDef: w(0x706), tw: {}, attDom: w(0x714), defDom: w(0x716), aggr: w(0x718), style: w(0x71a), metalF: w(0x71c), saveGoal: w(0x71e), satShield: w(0x720), minFleet: w(0x726), att: {}, told: {}, prefG: {}, prefT: {}, retire: {}, redesign: {} };
    TECHS.forEach((t, k) => { A.tw[t] = w(0x708 + 2 * k); }); CLASSES.forEach((t, k) => { A.retire[t] = w(0x750 + 2 * k); A.redesign[t] = w(0x75c + 2 * k); });
    order.forEach((j, q) => { A.att[q] = w(0x728 + 2 * j); if (R[0x768 + j]) A.told[q] = R[0x768 + j]; if (w(0x77c + 2 * j) !== -1) A.prefG[q] = w(0x77c + 2 * j); if (w(0x7a4 + 2 * j) !== -1) A.prefT[q] = w(0x7a4 + 2 * j); }); if (!human) p.iq = IQS[w(0x6fe) - 1] || iq; else for (const q in A.prefG) (p.knows405 = p.knows405 || {})[q] = 1;
    // the Graph History's records (SaveGraphInfo @d1852): from the first year, ten bytes a year, each a part of its scale; the first of them the game's start
    const B = F.H && F.H.graph[i]; if (B && B.length >= 0x414) {
      const b = view(B), y0 = b.getInt16(0), y1 = Math.min(b.getInt16(2), year, y0 + 990), most = [...Array(10).keys()].map(k => b.getInt32(0x3ec + 4 * k));
      for (let y = y0, r = 0; y0 >= 2000 && y <= y1; y += 10, r++) { const val = (k) => b.getInt8(4 + 10 * r + k), v = [0, 1, 2, 3, 4].map(k => val(k) === -128 ? null : val(k) * trunc(most[k] / 127)); if (v[0] == null) continue; const hx = { net: v[0], met: v[1], sav: v[2], pw: v[3], rk: 0, tr: [0, 0, 0, 0, 0] };
        if (y > 2000) { hx.t301 = [5, 6, 7, 8, 9].map(k => val(k) / 6); hx.o301 = most[5] / 6; } const e = { y: y - 10, pop: v[4] / 1000, cols: 0, ships: 0, tech: 0, inc: v[0], hx }; if (y === 2000) p.hist0 = e; else p.hist.push(e); }
    }
  });
  // (a fleet's way, once every colony is there: DeterminePath goes by the best buddies' too)
  for (const g of G.fleets) if (g.path === 0) { const d = HO.fleetDesigns(G, g)[0], next = g.to != null ? g.to : g.dest; g.path = rs.path405(G, g.owner, next, g.routeTo, d.R, d.R) || [g.routeTo]; }
  // (the ships built this turn at each colony, +0xe of its row: which, the new fleets there say; none of them can be taken back)
  for (const [p, sid, n] of away) for (let k = 0; k < n; k++) { p.spentThisTurn.push({ did: -1, sid, money: 0, metal: 0 }); p.ai.built = (p.ai.built || 0) + 1; } // (p.ai.built: the file's interest, +0x14, already counts them)
  G.nextId = 90000; if (order[G.cur = Math.max(0, to(me))] == null) G.cur = 0;
  // a game won (+0xc the winners, +6 the year, CheckForWinner @d0e6e): this turn, over; earlier, the player has played on, and it isn't told again
  const won = mask(S.getInt32(0xc)), wonNow = won.length > 0 && S.getInt16(6) === year; if (wonNow) Object.assign(G, { over: true, winners: won, winner: won.find(q => G.players[q].human) ?? won[0], winYear: year }); else if (won.length) { G.wonFile = won; G.winYear = S.getInt16(6); }
  const done = seats.filter(i => inGame(i) && played(i)).map(to); if (done.length && !done.includes(G.cur)) G.done = done;
  const by = F.H ? battlesOf(G, F, to, warn) : {}, X2 = { G, nP, to, battle: (n) => by[n] }, bad = new Set();
  order.forEach((i, id) => {
    const Q = F.P[i], p = G.players[id], P = view(Q.rec), n = Math.max(0, Math.min(LOG, P.getInt16(0x7cc))), rec = (k) => Q.rec.slice(0x7ce + REPORT * k, 0x7ce + REPORT * (k + 1)), code = (k) => P.getInt16(0x7ce + REPORT * k);
    let now = n; for (let k = 0; k < n; k++) if (code(k) === 1012 && P.getInt16(0x7ce + REPORT * k + 2) === year) now = k;
    // (what a computer, or Auto Play, will answer: this turn's, MsgReactDetermineAllies @727ae)
    for (let k = now; k < n; k++) { const e = eventOf(rec(k), to); if (e) (e.type ? p.news : p.ai.ev).push(e); }
    if (!p.human) return;
    for (let k = 0; k < n; k++) { const m = reportOf(X2, p, rec(k)); if (!m) { bad.add(code(k)); continue; } HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: k })); if (k < now) p.reportLog.push(p.inbox.pop()); }
    // who is out and who has won, told when the player opens the turn (CheckEndGame @e0280; +0x58 is 1 once they have been)
    if (P.getInt16(0x58) !== 1 && year !== 2000) {
      const tell = (c, a, b) => { const r = new Uint8Array(REPORT), d = view(r); d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, b || 0); const m = reportOf(X2, p, r); if (m) HO.msg(G, id, m[0], Object.assign({}, m[1], { r20: -1 })); }, per = G.opts.yearsPerTurn;
      for (let k = 0; k < nP; k++) if (status(k) === 1 || (status(k) < year && year - per < status(k))) tell(k === i ? 1074 : 1073, k);
      if (F.game[3] && inGame(i)) tell(1124, 0); if (won.length && S.getInt16(6) <= year && year - per < S.getInt16(6)) for (const q of won) tell(q === id ? 1076 : 1075, order[q], q === id ? rs.hall.entry(G, p, true).difficulty : 0);
    }
  });
  if (bad.size) warn.push('reports the program has no words for: ' + [...bad].join(', '));
  return { G: HO.load(HO.save(G)), warn };
}
// a report as what js/ai-405.js answers: { code … } among p.ai.ev, { type … } among p.news
function eventOf(r, to) {
  const d = view(r), c = d.getInt16(0), w = (o) => d.getInt16(o), l = d.getInt32(4);
  if (c >= 0x3eb && c <= 0x3ef) return { code: c, level: w(2) }; if (c === 0x3f3) return { code: c, by: to(w(8)) }; if (c === 0x40b) return { code: c, other: to(l), otherLost: w(10) };
  if (c >= 0x40e && c <= 0x41b) { const i = c - 0x40e, who = i === 2 || i === 3 || i === 12; return { type: 'chat', from: to(l), text: '', code: c, subject: who || (w(8) > 0 && (i === 9 || i === 10)) ? to(w(2)) : w(2), star: w(2), b: w(8) <= 0 ? undefined : i === 3 || i === 9 || i === 10 ? to(w(8)) : w(8), g: w(2), t: w(8) }; }
  if (c === 0x441 || c === 0x442 || c === 0x447) return { type: { 0x441: 'allied', 0x442: 'broken', 0x447: 'buddies' }[c], with: to(w(2)) }; if (c === 0x44a) return { type: 'gift', from: to(w(2)), money: l, metal: 0 }; if (c === 0x44b) return { type: 'gift', from: to(w(2)), money: 0, metal: l };
  return null;
}
function reportFor(e, N) { // (the way back, for a computer's list)
  const r = new Uint8Array(REPORT), d = view(r), put = (c, a, b, x, y) => { d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, b || 0); if (x != null) d.setInt16(8, x); if (y != null) d.setInt16(10, y); return r; };
  if (e.type === 'chat') { const i = e.code - 0x40e; if (!(i >= 0 && i < 14)) return null; const who = i === 2 || i === 3 || i === 12, both = e.b != null && e.b === e.subject && (i === 3 || i === 9 || i === 10), a = who || both ? N[e.subject] : i === 11 ? e.g : e.star != null ? e.star : 0; return a == null ? null : put(e.code, a, N[e.from], i === 11 ? e.t : both ? N[e.b] : e.b || 0); }
  if (e.type === 'gift') return e.money ? put(0x44a, N[e.from], e.money) : put(0x44b, N[e.from], e.metal); if (e.type) return put({ allied: 0x441, broken: 0x442, buddies: 0x447 }[e.type], N[e.with]);
  if (e.level != null) return put(e.code, e.level); if (e.code === 0x3f3) return put(e.code, 0, 0, N[e.by]); if (e.code === 0x40b) return put(e.code, 0, N[e.other], 0, e.otherLost); return null;
}

// the battle records (DoBattleStage @6000c): attacker, holder, their ships by type (60 counts each at +8 and +0x80), the colony's people, Weapons and Shields (+0xf8, +0xfc, +0xfe), the seed (+0x100), each side's luck
// (+0x104), the star, the year, how it ended, and the types (from +0x20e, the attacker's +0x192 of them first, of +0x194). Each is fought here again from its seed (js/rules-405.js fight405) and must end as the record says
function battlesOf(G, F, to, warn) {
  const by = {}, nth = {}, odd = [];
  for (const [no, b] of [...F.H.battles].sort((a, b) => a[0] - b[0])) {
    const d = view(b), w = (o) => d.getInt16(o), l = (o) => d.getInt32(o), nA = b.length > 0x20e ? w(0x192) : -1, n = nA < 0 ? 0 : w(0x194), A = to(w(0)), D = to(w(2)), star = w(0x108), year = w(0x10a);
    if (nA < 0 || n < nA || n > 60 || b.length < 0x20e + SHIP * n || A < 0 || D < 0 || !G.stars[star]) { warn.push(`battle ${no}: its record is not one the program writes`); continue; }
    const ships = [[], []], left = [[], []];
    for (let i = 0; i < n; i++) {
      const k = i < nA ? 0 : 1, o = 0x20e + SHIP * i, L = G.players[k ? D : A].designs, f = { type: l(o + 0x22) === 1 ? 'decoy' : TYPES[w(o)] || 'scout', R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: l(o + 0x22) === 1 ? -1 : w(o + 10), name: pstr(b, o + 0x28, 16) };
      let e = L.find(x => Object.keys(f).every(q => x[q] === f[q])); if (!e) L.push(e = Object.assign({ id: G.nextId++, built: w(o + 0x1c), free: false, scrapped: true }, f)); // (scrapped since)
      ships[k].push([e.id, w((k ? 0x80 : 8) + 2 * i)]); left[k].push(w(0x114 + 2 * i));
    }
    const duel = nth[star + ' ' + year] = (nth[star + ' ' + year] ?? -1) + 1, php = l(0xf8), R = { id: G.nextId++, n20: no, star, year, duel, sides: [A, D], planetOwner: php > 0 ? D : -1, re: { seed: d.getInt32(0x100), A, D, ships, lk: [w(0x104), w(0x106)], php, pW: w(0xfc), pS: w(0xfe) } };
    const r = RS().refight405(G, R), win = w(0x110); G.battles.push(r); by[no] = r.id;
    if (r.re.rounds !== w(0x190) || r.re.win !== (win < 0 ? -1 : to(win)) || r.re.debris !== l(0x10c) || String(r.re.left) !== String(left) || r.re.pop1 !== l(0x18c)) odd.push(`battle ${no} (${G.stars[star].name}, ${year}): fought again it ends otherwise than the file says`);
  }
  if (odd.length) { warn.push(...odd.slice(0, 5)); if (odd.length > 5) warn.push(`… and ${odd.length - 5} more battles`); } G.battles.sort((a, b) => a.year - b.year || a.id - b.id); return by;
}

// ---------- a game as a file ----------
// A record as its fields (offset -> [w word | l long | b byte | u the bytes, value]), so that what is the same in two can keep the file's own bytes.
class Rec {
  constructor() { this.f = new Map(); }
  w(o, v) { this.f.set(o, ['w', Math.max(-32768, Math.min(65535, Math.round(v) || 0))]); return this; }
  l(o, v) { this.f.set(o, ['l', Math.max(-2147483648, Math.min(4294967295, Math.round(v) || 0))]); return this; }
  b(o, v) { this.f.set(o, ['b', (Math.round(v) || 0) & 255]); return this; }
  s(o, n, t) { const u = new Uint8Array(n); putS(u, 0, n, t); return this.u(o, u.subarray(0, u[0] + 1)); } // (Pascal's: what follows it in the file is the program's leavings)
  u(o, u) { this.f.set(o, ['u', u]); return this; }
  into(b, was) { const d = view(b); for (const [o, [k, v]] of this.f) { const q = was && was.f.get(o); if (q && String(q[1]) === String(v) && !this.now) continue; if (k === 'w') d.setInt16(o, v); else if (k === 'l') d.setInt32(o, v); else if (k === 'b') b[o] = v; else b.set(v, o); } return b; }
}
const SEATS = [...Array(20).keys()], bound = (f) => f.path && f.path.length ? f.path[f.path.length - 1] : f.to != null ? f.to : f.dest != null ? f.dest : null; // (the last stop, fleet +0x14)
// the game's records. kept: { F the kept file's pieces, year } (what a record adds to depends on it: a report, the Graph History, the battles)
function build(G, kept) {
  const rs = RS(), P = G.players, nP = P.length, people = P.filter(p => p.human), H = new Rec(), S = new Rec(), X = new Rec(), warn = [], year = G.year, fresh = !kept, on = !kept || year > kept.year, o = G.opts;
  const order = G.order20 && G.order20.length === nP ? G.order20 : (() => { const o = []; let k = 0; for (const p of P) if (!p.human) o[p.id] = k++; for (const p of P) if (p.human) o[p.id] = k++; return o; })(), N = {}, seat = []; P.forEach(p => { N[p.id] = order[p.id]; seat[order[p.id]] = p; });
  const out = (p) => !!p.out405 || !p.alive, bitsOf = (L) => (L || []).reduce((a, id) => a | (N[id] == null ? 0 : 1 << N[id]), 0), nC = nP - people.length, n = (id) => id == null || id < 0 || N[id] == null ? -1 : N[id], galaxy = String(o.galaxy || 'Milky Way').slice(0, 31), done = (p) => p.human && (G.done || []).includes(p.id), id0 = o.seed | 0;
  // ----- the mailbox's header (HandleNewGameEvent @142b70)
  H.w(0x5a, year).w(0x7e, year).l(0x60, bitsOf(people.filter(p => p.auto).map(p => p.id))).l(0x164, year === 2000 ? 0 : bitsOf(P.filter(out).map(p => p.id))); if (on) H.w(0x5c, 1);
  if (fresh) {
    H.w(0, 0x195).w(2, 2).w(4, 1).w(8, 1).l(0x168, 0x400).l(0x16c, 0x600).l(0x170, BASE).w(0x17c, SHAPES.indexOf(o.shape) + 1).w(0x17e, o.density === 'sparse' ? 2 : 1).w(0x180, SIZES.indexOf(o.size) + 1).w(0x182, IQS.indexOf(o.iq || 'average') + 1).w(0x184, optionBits(o)).w(0x186, o.yearsPerTurn || 10).w(0x18e, nC).w(0x190, 0).w(0x1b2, nP).w(0x1b4, people.length).l(0x1b6, id0).l(0x1ba, id0).s(0x1be, 32, galaxy);
    for (const [i, p] of seat.entries()) H.s(0x1de + 24 * i, 12, p.name).w(0x1f2 + 24 * i, p.female ? 500 : 0).w(0x1f4 + 24 * i, Math.max(0, SKILLS.indexOf(p.skill || p.start))).b(0x3be + i, p.human ? 0 : 1);
  }
  for (const [i, p] of seat.entries()) if (p.human) H.w(0x88 + 10 * i, done(p) ? year + (o.yearsPerTurn || 10) : fresh && year === 2000 ? 0 : year);
  // ----- the game's header
  const won = G.wonFile || (G.over && (G.winners || (G.winner >= 0 ? [G.winner] : [])).length ? G.winners || [G.winner] : []); S.b(0, nP).b(1, people.length).b(2, nC).b(3, G.allyWarn ? 1 : 0).w(4, year).w(6, !won.length ? -1 : G.winYear || year).l(0xc, bitsOf(won));
  let arm = 0; for (const p of P) if (G.armMask301 && G.armMask301[p.id]) arm |= 1 << N[p.id]; S.l(0x2d8, arm);
  if (fresh) { ['Everyone', 'Your Allies', 'Your Buddies'].forEach((t, k) => S.s(0x10 + 24 * (nP + k), 24, t)); S.l(8, 0).l(0x354, SKY + STAR * G.stars.length).l(0x358, 4); }
  for (const i of SEATS) {
    const p = seat[i]; if (!p) { if (fresh) S.l(0x238 + 4 * i, 1 << i).l(0x288 + 4 * i, 1 << i).b(0x318 + i, i).b(0x32c + i, 255); continue; }
    const g = (G.pact405 || {})[p.id] || p; S.s(0x10 + 24 * i, 12, p.name).w(0x24 + 24 * i, p.female ? 500 : 0).w(0x26 + 24 * i, Math.max(0, SKILLS.indexOf(p.skill || p.start))).l(0x238 + 4 * i, out(p) ? 0 : bitsOf(g.allies) | 1 << i).l(0x288 + 4 * i, bitsOf(g.buddies) | 1 << i).w(0x2dc + 2 * i, !out(p) ? 0 : p.out405 || p.outYear || 1).b(0x318 + i, p.face || 0);
    if (fresh) S.b(0x304 + i, 0).b(0x32c + i, p.human ? 255 : N[people[(i) % people.length].id]).b(0x340 + i, p.human ? 0 : 1);
  }
  // ----- the galaxy
  const ly = (v) => trunc((v ?? 0) / 10), nS = G.stars.length, size = Math.round(G.W * 2); // (a star's places are kept in tenths of a light-year: x10)
  X.w(10, nS).w(0xc, size).w(0xe, SHAPES.indexOf(o.shape) + 1).w(0x10, o.density === 'sparse' ? 2 : 1).w(0x12, SIZES.indexOf(o.size) + 1).w(0x14, IQS.indexOf(o.iq || 'average') + 1).w(0x16, optionBits(o)).w(0x18, o.yearsPerTurn || 10).w(0x22, G.armageddons || 0);
  if (on) X.l(6, fresh ? id0 : Math.imul((G.rs | 0) ^ year, 0x10dcd) + 0x10dcd | 0); if (fresh) X.w(0, 0x404).l(2, id0).s(0x4c, 32, galaxy); for (const i of SEATS) if (seat[i] || fresh) X.w(0x24 + 2 * i, seat[i] ? seat[i].homeStar : i);
  const spots = new Set(G.stars.map(s => ly(s.x10) + ',' + ly(s.y10))); let z = id0 ^ 0x3039; const rnd = (n) => { z = (Math.imul(z, 0x41c64e6d) + 0x3039) | 0; return ((z >>> 16) & 0x7fff) % n; };
  const spot = () => { for (let i = 0; ; i++) { const x = 1 + rnd(size - 2), y = 1 + rnd(size - 2); if (i > 99 || !spots.has(x + ',' + y)) return [x, y]; } }, designOf = (p, id) => p.designs.find(d => d.id === +id);
  const kinds = P.map(p => p.designs.filter(d => !d.scrapped || G.fleets.some(f => f.owner === p.id && f.ships[d.id] > 0)).slice(0, 30));
  const power = G.stars.map(s => { // (NoteShipPowers @d15ac: who is strongest seen last, their Scouts, Dreadnoughts and Fighters, all they have and the colony)
    let r = [-1, 0, 0]; for (const p of seat) { let a = 0, all = 0; for (const f of G.fleets) if (f.owner === p.id && f.star === s.id && f.to == null) for (const k in f.ships) { const d = designOf(p, k), v = d ? f.ships[k] * rs.shipPower(G, d) : 0; all += v; if (d && ['scout', 'dread', 'fighter', 'decoy'].includes(d.type)) a += v; }
      if (s.owner === p.id) all += trunc(trunc((rs.popU(s) + 49) / 50) * (p.tech.weapons + 1) ** 2 / 75); if (all > 0) r = [N[p.id], a, all]; } return r; });
  const stars = G.stars.map(s => {
    const r = new Rec().w(0, Math.round(s.t * 10)).w(2, Math.round(s.g * 100)).b(4, n(s.owner)).w(6, s.nova === year ? 110 : s.nova > 0 && s.nova < 1000 ? Math.max(0, s.nova - 100) : s.nova || 0).l(8, s.metal).w(12, ly(s.x10)).w(14, ly(s.y10)).s(0x1a, 8, s.name);
    if (on && year > 2000) r.w(16, power[s.id][0]).l(18, power[s.id][1]).l(22, power[s.id][2]); if (fresh) { const a = spot(), b = o.density === 'sparse' ? spot() : [-1, -1]; r.b(5, rnd(0xe0)).w(0x26, a[1]).w(0x28, a[0]).w(0x2a, b[1]).w(0x2c, b[0]); if (year === 2000) r.w(16, 0); } return r;
  });
  // ----- the battles to review: the file's own keep their numbers, the others go on from the last
  const K = kept && kept.F.H; let last = K ? K.last : 0; const num = new Map(), battles = new Map(); if (K) for (const [k, b] of K.battles) battles.set(k, b);
  for (const R of (G.battles || []).slice().sort((a, b) => a.id - b.id)) {
    if (R.n20 != null) { num.set(R.id, R.n20); continue; } if (!R.re || R.re.seed == null || R.re.rounds == null) continue;
    const X = R.re, all = X.ships[0].length + X.ships[1].length, b = new Uint8Array(0x20e + SHIP * all), r = new Rec(), sum = (L) => L.reduce((a, e) => a + e[1], 0), id = last++; let i = 0;
    r.w(0, n(X.A)).w(2, n(X.D)).w(4, sum(X.ships[0])).w(6, sum(X.ships[1])).l(0xf8, X.php).w(0xfc, X.pW).w(0xfe, X.pS).l(0x100, X.seed | 0).w(0x104, X.lk[0]).w(0x106, X.lk[1]).w(0x108, R.star).w(0x10a, R.year).l(0x10c, X.debris).w(0x110, n(X.win)).l(0x18c, X.pop1).w(0x190, X.rounds).w(0x192, X.ships[0].length).w(0x194, all);
    X.ships.forEach((L, k) => L.forEach(([did, c], j) => { const p = P[k ? X.D : X.A], d = designOf(p, did); r.w((k ? 0x80 : 8) + 2 * i, c).w(0x114 + 2 * i, X.left[k][j]).w(0x196 + 2 * i, kinds[p.id].indexOf(d)); if (d) kindRec(G, p, d).into(b.subarray(0x20e + SHIP * i)); i++; }));
    battles.set(id, r.into(b)); num.set(R.id, id);
  }
  for (const k of [...battles.keys()].sort((a, b) => a - b)) if (nP + battles.size > 190) battles.delete(k); // (ExpungeOldBattlePieces @9075a, at 200 pieces)
  const fought = {}; for (const R of G.battles || []) if (num.has(R.id)) for (const q of R.sides) { const k = q + ' ' + R.star; if (!fought[k] || fought[k].id < R.id) fought[k] = R; }
  // ----- each player's three pieces
  const players = seat.map((p, i) => {
    const T = new Rec(), c = p.chg || {}, ks = kinds[p.id], A = character(G, p), mine = new Set(G.stars.filter(s => s.owner === p.id).map(s => s.id)), gone = out(p), w = (o, v) => T.w(o, v), l = (o, v) => T.l(o, v);
    l(0, p.tm).l(4, p.oInc != null ? p.oInc : p.lastGross).l(8, p.net301).l(0xc, c.income).l(0x10, p.savings).l(0x14, p.oInterest).l(0x18, p.lim405 != null ? p.lim405 : trunc((p.oInc || 0) / 2) * -10).l(0x1c, p.metal).l(0x20, p.oRefund).l(0x24, c.metal).w(0x30, Math.round(p.homeT * 10)).w(0x32, Math.round(p.homeG * 100));
    const tot = TECHS.reduce((a, t) => a + (p.talloc[t] || 0), 0); // (the page keeps the shares as parts of one)
    TECHS.forEach((t, k) => { w(0x34 + 2 * k, p.tech[t]); w(0x40 + 2 * k, p.tprog[t]); w(0x4c + 2 * k, tot > 0 && tot <= 2 ? p.talloc[t] * 1000 / tot : p.talloc[t]); });
    if (on) w(0x58, fresh && year === 2000 ? 0 : 1); w(0x5a, p.surrenderTo == null ? -1 : p.surrenderTo < 0 ? nP : n(p.surrenderTo)).w(0x5c, FLAGS.reduce((a, k, b) => a | ((p.flags || {})[k] ? 1 << b : 0), 0)).w(0x5e, p.colorJoke || 4000).w(0x64, n(p.giveTo)).w(0x6a, ks.length);
    l(0x18c2, gone ? 0 : bitsOf(p.allies) | 1 << i).l(0x18c6, bitsOf(p.buddies) | 1 << i).w(0x18ca, p.armageddon || p.surrendered ? 1 : 0).w(0x18cc, p.popMiles || 0).l(0x18ce, p.hand405 || 0); ['g', 'k', 'ek', 'b', 'd', 'ed'].forEach((k, j) => l(0x18d6 + 4 * j, (p.st405 || {})[k] || 0)); if (fresh) w(0x66, 1);
    w(0x6fc, A.upfront).w(0x6fe, A.iq).l(0x700, A.reqInc).w(0x704, A.colDef).w(0x706, A.metalDef).w(0x714, A.attDom).w(0x716, A.defDom).w(0x718, A.aggr).w(0x71a, A.style).w(0x71c, A.metalF).w(0x71e, A.saveGoal).w(0x720, A.satShield).w(0x726, A.minFleet); if (fresh) w(0x722, 0).w(0x724, 500);
    TECHS.forEach((t, k) => w(0x708 + 2 * k, A.tw[t])); CLASSES.forEach((t, k) => w(0x750 + 2 * k, A.retire[t]).w(0x75c + 2 * k, A.redesign[t]));
    for (const j of SEATS) { const q = seat[j]; if (!q && !fresh) continue; const g = q && q.id; w(0x728 + 2 * j, q && A.att[g] != null ? A.att[g] : 300).b(0x768 + j, q && A.told[g] ? +A.told[g] || 1 : 0).w(0x77c + 2 * j, q && A.prefG[g] != null ? A.prefG[g] : q && (p.knows405 || {})[g] ? Math.round(q.homeG * 100) : -1).w(0x7a4 + 2 * j, q && A.prefT[g] != null ? A.prefT[g] : q && (p.knows405 || {})[g] ? Math.round(q.homeT * 10) : -1); }
    // the messages and gifts of this turn
    const box = (p.outbox || []).slice(0, 10); w(0x16ce, box.length); box.forEach((m, k) => {
      const o = 0x16d0 + 0x2e * k, c = m.code - 0x40e, who = c === 2 || c === 3 || c === 12, g = ['all', 'allies', 'buddies'].indexOf(m.to); w(o, i).w(o + 2, g >= 0 ? nP + g : n(m.to)).w(o + 0x2c, m.code);
      if (c === 15) T.s(o + 4, 40, m.text); else { const both = m.b != null && m.a === m.b && (c === 9 || c === 10 || (c === 3 && m.b >= 0)); w(o + 4, c === 11 ? m.g : who || both ? n(m.a) : m.a || 0).w(o + 6, c === 11 ? m.t : both ? n(m.b) : m.b || 0); } });
    const gifts = (G.gifts || []).filter(g => g.from === p.id).slice(0, 3); w(0x189c, gifts.length); gifts.forEach((g, k) => { const o = 0x189e + 12 * k; w(o, i).w(o + 2, n(g.to)).l(o + 4, g.metal).l(o + 8, g.money); });
    // the budget's rows
    if (rs.noteOrders) rs.noteOrders(G, p); // (the list as 4.0.5 would have saved it)
    const rows = ((p.open301 && p.open301.slots) || p.slots301 || ['sav', 'tech'].concat(p.colOrder || [])).filter(k => typeof k !== 'number' || mine.has(k)).map(k => {
      const r = new Rec(); if (typeof k !== 'number') { r.w(0, 1000 * (p.budget[k === 'sav' ? 'savings' : 'tech'] || 0)).l(6, k === 'sav' ? -100000 : -50000).b(0x13, k === 'sav' ? 15 : 6).w(0x16, k === 'sav' ? -2 : -1); return { key: k, r }; }
      const s = G.stars[k], [t, m] = rs.bars(s); return { key: k, r: r.w(0, 1000 * (p.budget.col[k] || 0)).w(2, t).w(4, m).l(6, s.oInc).l(10, rs.popU(s)).w(14, (p.spentThisTurn || []).filter(e => e.sid === k).length).b(16, s.oStarve ? 1 : 0).b(17, s.abandon301 ? 1 : 0).b(18, s.done301 ? 1 : 0).b(0x13, t < 0 ? 4 : m < 0 ? (gR(p, s.g) > 256 ? 1 : 0) : 14).w(0x14, s.oSink).w(0x16, k) };
    });
    // (what CalcCheatCheckSum @c0b3e adds up, so that End Turn finds nothing changed)
    let sum = [p.tm, p.oInc != null ? p.oInc : p.lastGross, p.savings, p.metal].reduce((a, v) => a + (Math.round(v) || 0) | 0, 0); for (const t of TECHS.slice(0, 5)) sum = sum + (p.tech[t] || 0) | 0; sum = sum + T.f.get(0x5c)[1] | 0; for (const e of rows) sum = sum + e.r.f.get(6)[1] + (e.r.f.get(10) || [0, 0])[1] | 0; l(0x18d2, sum);
    // the fleets: by class, the newest first, one type each
    const fleets = []; for (const f of G.fleets) if (f.owner === p.id) for (const k in f.ships) { const d = designOf(p, k), t = ks.indexOf(d); if (d && t >= 0 && f.ships[k] > 0) fleets.push({ f, d, t, key: f.id + ' ' + k }); }
    const at = new Map(rs.fleetList(G, p).map((f, i) => [f, i])); fleets.sort((a, b) => at.get(a.f) - at.get(b.f) || clsOf(a.d) - clsOf(b.d));
    for (const e of fleets) {
      const { f, d, t } = e, fly = f.to != null, fin = fly ? (f.routeTo != null ? f.routeTo : f.path && f.path.length ? f.path[f.path.length - 1] : f.to) : f.routeTo != null && (f.path || f.dest != null) ? f.routeTo : f.dest != null ? f.dest : -1, next = fly ? f.to : f.dest != null ? f.dest : fin >= 0 && f.path && f.path.length ? f.path[0] : fin, V = Math.max(1, d.V);
      const legs = fin < 0 ? [] : [next].concat(f.path || []).filter((q, j, L) => q != null && L.indexOf(q) === j), far = (a, b) => HO.starDist(G, a, b); let at = fly ? f.from : f.star, dist = 0, turns = 0, leg = 0, left = 0;
      legs.forEach((q, j) => { const D = j === 0 && fly ? f.dist : far(at, q), T = j === 0 && fly ? Math.ceil(Math.max(0, D - (f.prog || 0)) / V) : Math.ceil(D / V); if (j === 0) { leg = D; left = T; } dist += D; turns += T; at = q; });
      e.r = new Rec().w(0, f.ships[d.id]).w(2, Math.max(0, d.R - f.fuel)).w(4, t).b(6, d.type === 'colony' && f.colonists > 0 ? 1 : 0).b(7, f.scrap301 ? 1 : 0).b(8, 0).b(9, f.newThisTurn ? 1 : 0).w(10, fly ? -1 : f.star).w(12, fly ? f.from : f.star).w(14, next).w(16, leg).w(18, left).w(20, fin).w(22, dist).w(24, turns).w(26, -1);
    }
    w(0x28, rows.length).w(0x2c, fleets.length);
    // what the player knows of each star (SetPlanetTypesForStar @d020a: the class and the picture)
    const V = G.stars.map(s => {
      const k = (p.know || {})[s.id] || {}, x = k.x301 || {}, own = s.owner === p.id && !gone, seen = own || k.seen >= 0 && k.explored, R = fought[p.id + ' ' + s.id], y = !own && s.nova > 1000 ? -1 : !seen ? 0 : year === 2000 ? 2000 : own && !(k.seen >= 0) ? year : Math.min(year, 2010 + 10 * k.seen), by = x.by || 0, ow = own ? p.id : k.owner != null ? k.owner : -1;
      const g = own ? s.g : k.g, T = own ? s.t : k.t, metal = own ? s.metal : k.metal || 0, [cls, icon] = look(G, p, s, { seen, own, ow, g, T, metal, by }), r = new Rec();
      r.w(0, y); if (seen || fresh) r.w(2, seen ? Math.round(g * 100) : 0).w(4, seen ? Math.round(T * 10) : 0).l(6, seen ? metal : 0); // (unseen: whatever was there)
      r.w(14, by).l(18, x.e16 || 0).l(22, x.e1a || 0).l(26, x.e1e || 0).l(30, x.e22 || 0).w(34, n(ow)).w(36, x.no < 0 ? x.no : R ? num.get(R.id) : 0).l(38, x.pop || 0); if (R || fresh) r.w(16, R && R.re ? n(R.re.win) : -1); /* (who won there stays known when the battle's record is gone) */ if (fresh) r.w(42, 0).w(44, -1); r.pic = new Rec().w(10, cls).w(12, icon); r.pic.now = on; /* (the program draws them all again each turn) */ return r;
    });
    return { p, T, types: ks.map(d => ({ key: d.id, r: kindRec(G, p, d) })), rows, fleets, V, log: (raw) => reports(p, raw), graph: (raw) => graph(G, p, raw, kept ? kept.year : null) };
  });
  // the reports: the file's own, then the new ones; at eighty the oldest ten go (AddNewMessage @151e56). A computer's: the ones it will answer (MsgReactDetermineAllies @727ae)
  function reports(p, raw) {
    const L = raw ? raw.slice() : [], add = (r) => { if (L.length >= LOG) L.splice(0, 10); L.push(r); }, lost = new Set();
    if (p.human) for (const m of (p.reportLog || []).concat(p.inbox || [])) { if (m.r20 != null) continue; const r = recordOf(G, p, m, N, (b) => num.get(b)); if (r) add(r); else lost.add(m.text); }
    else if (on) { const r = new Uint8Array(REPORT); view(r).setInt16(0, 1012); view(r).setInt16(2, year); add(r); for (const e of ((p.ai || {}).ev || []).concat(p.news || [])) { const r = reportFor(e, N); if (r) add(r); } }
    if (lost.size) warn.push(`${p.name}: reports 4.0.5 has no words for: ${[...lost].slice(0, 5).join(' | ')}`); return L;
  }
  return { H, S, X, stars, players, battles, last, nP, nS, warn, id: kept ? view(kept.F.sky).getInt32(2) : id0, name: galaxy, years: o.yearsPerTurn || 10, done: seat.map(done) };
}
const optionBits = (o) => (o.alliances === false ? 0 : 1) + (o.novas === false ? 0 : 2) + (o.luck === false ? 0 : 4) + (o.autoEnd ? 8 : 0);
const clsOf = (d) => d.type === 'decoy' ? 2 : TYPES.indexOf(d.type);
// a ship type (56 bytes): what it costs and can take is worked out as the program does (CalcShipCosts, js/rules-405.js designCost)
function kindRec(G, p, d) {
  const c = HO.designCost(G, d); let n = 0; for (const f of G.fleets) if (f.owner === p.id) n += f.ships[d.id] || 0;
  return new Rec().w(0, clsOf(d)) /* (a decoy's Miniaturization, -1, is put to 0 when its cost is worked out; its 1 hit point tells) */.w(2, d.R).w(4, d.V).w(6, d.W).w(8, d.S).w(10, Math.max(0, d.M)).l(12, d.free ? c.money : c.protoTotal).l(16, c.money).l(20, c.metal).l(24, c.att).w(28, d.built).w(30, n).w(32, d.free ? p.homeStar : -1).l(34, c.hp).w(38, d.scrap301 ? 1 : 0).s(40, 16, d.name);
}
// a computer's character, or for a person the one Auto Play would use, drawn on a copy: the game's own dice aren't thrown
function character(G, p) { if (p.ai && p.ai.v405) return p.ai; const g = Object.create(G), q = Object.assign({}, p); g.rs = (G.opts.seed ^ (p.id + 1) * 7919) >>> 0; delete q.ai; return HO.aiOf(G).autoplayAI(g, q); }
const gR = (p, g) => { const a = Math.round(p.homeG * 100), b = Math.max(1, Math.round(g * 100)); return b < a ? trunc(a * 100 / b) : trunc(b * 100 / a); }; // (ComputeGravRatio)
const plain = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // (EqualString with neither letter's case nor accents told apart)
function look(G, p, s, { seen, own, ow, g, T, metal, by }) {
  const r = trunc(Math.round((seen ? g : s.g) * 100) * 100 / Math.max(1, Math.round(p.homeG * 100))), pic = r < 39 ? 1000 : r < 60 ? 1001 : r < 85 ? 1002 : r < 120 ? 1003 : r < 175 ? 1004 : r < 257 ? 1005 : 1006, far = pic < 1002 || pic > 1004, h = Math.round((G.players[G.cur] && G.players[G.cur].human ? G.players[G.cur] : p).homeT * 10), t = Math.round((T || 0) * 10); let c, i;
  if (own && (s.oInc || 0) < 0) { i = pic + 50; if (far) { c = 4; if (metal < 250) i += 100; } else { c = 2; if (h - t >= 1000) i += 50; else if (t - h >= 1000) i += 100; } }
  else if (own) { c = 0; const now = new Date(); i = now.getMonth() === 11 && now.getDate() === 25 ? 0x57c : (s.oInc < 30000 ? 0x57e : 0x57d) + (p.female ? 500 : 0); const who = plain(p.name); if (i !== 0x57c && s.oInc >= 30000 && (who === 'peter' || who === 'howard')) i += (who === 'peter' ? 0xc2b : 0xc2c) - 0x57d; }
  else if (ow != null && ow >= 0) { const q = G.players[ow]; c = 7; i = 2000 + (q.female ? 500 : 0) + (q.face || 0); }
  else if (seen) { c = 6; i = pic; /* (h: by the home of the player at the screen, whoever's list this is) */ if (far) { if (metal < 250) i += 100; } else if (h - t >= 1000) i += 200; else if (t - h >= 1000) i += 250; }
  else if (by) { c = 7; i = 0x57a; } else { c = 8; i = G.fleets.some(f => f.owner === p.id && !f.scrap301 && bound(f) === s.id) ? 0x579 : 0x578; }
  return [c, s.nova ? 0x57b : i];
}
// the Graph History (SaveGraphInfo @d1852): the file's own stay, each new year's record is added as the program does
function graph(G, p, raw, from) {
  const u = new Uint8Array(0x414), d = view(u), nP = G.players.length, most = (k) => d.getInt32(0x3ec + 4 * k), at = (r, k) => 4 + 10 * r + k, L = (p.hist0 ? [p.hist0] : []).concat(p.hist || []).filter(e => from == null || e.y + 10 > from);
  if (raw) u.set(raw.subarray(0, u.length)); else { if (!L.length) return null; d.setInt16(0, L[0].y + 10); d.setInt16(2, L[0].y); u.fill(0x80, 4, 0x3ec); [100000, 50000, 100000, 10000, 1000000].forEach((v, k) => d.setInt32(0x3ec + 4 * k, v)); for (let k = 5; k < 10; k++) d.setInt32(0x3ec + 4 * k, L[0].y + 10 === 2000 ? nP * 10 : (nP - 1) * 6); }
  const scale = (k, m, up) => { const old = most(k); d.setInt32(0x3ec + 4 * k, m); for (let r = 0; r < 100; r++) if (d.getInt8(at(r, k)) !== -128) d.setInt8(at(r, k), trunc(up ? d.getInt8(at(r, k)) * m / old : d.getInt8(at(r, k)) * old / m)); }; // (the amounts: the old records shrink; the standings, 6 a rival, keep their share)
  for (const e of L) {
    const y = e.y + 10, x = e.hx || {}; let r = (y - d.getInt16(0)) / 10; if (r > 99) { const go = r - 99; u.copyWithin(4, 4 + 10 * go, 0x3ec); u.fill(0x80, 0x3ec - 10 * go, 0x3ec); d.setInt16(0, y - 990); r = 99; } if (r < 0) continue; d.setInt16(2, y);
    [x.net != null ? x.net : e.inc, x.met, x.sav, x.pw, Math.round((e.pop || 0) * 1000)].forEach((v, k) => { if (v == null) return; const m = v < 1 ? v * -5 : v; if (m > most(k)) scale(k, Math.ceil(m / 50000) * 50000); const q = trunc(most(k) / 127); d.setInt8(at(r, k), q ? trunc(v / q) << 24 >> 24 : 0); });
    for (let k = 5; k < 10; k++) { const o = x.o301; if (y === 2000 || !x.t301) { d.setInt8(at(r, k), p.alive ? nP * 10 - 3 * (nP - 1) : 0); continue; } if (o > 0 && most(k) !== 6 * o) scale(k, 6 * o, true); d.setInt8(at(r, k), 6 * x.t301[k - 5]); }
  }
  return u;
}
// the records as the file and its History. B: the kept game's own records, F: the kept file's pieces, raw: its bytes: what is the same in the two keeps F's bytes
function bytesOf(A, B, F, raw) {
  const from = (raw, n) => { const b = new Uint8Array(n); if (raw) b.set(raw.subarray(0, n)); return b; }, head = A.H.into(from(F && F.head, HEAD), B && B.H), sky = A.X.into(from(F && F.sky, SKY + STAR * A.nS), B && B.X), game = A.S.into(from(F && F.game, GAME), B && B.S), H = view(head);
  A.stars.forEach((r, i) => r.into(sky.subarray(SKY + STAR * i, SKY + STAR * (i + 1)), B && B.stars[i])); const was = (L, k) => L ? L.findIndex(e => e.key === k) : -1;
  // rows laid out afresh: each keeps the bytes of its own old row
  const rows = (L, W, raw, at, size, to, dst) => L.forEach((e, i) => { const k = raw ? was(W, e.key) : -1, b = dst.subarray(to + size * i, to + size * (i + 1)); b.fill(0); if (k >= 0) b.set(raw.subarray(at + size * k, at + size * (k + 1))); e.r.into(b, k >= 0 ? W[k].r : null); });
  const blocks = A.players.map((q, i) => {
    const Q = F && F.P[i], b = B && B.players[i], R = Q && Q.rec, d = R && view(R), had = d ? d.getInt16(0x2a) : 0, places = (n, had, first, more) => { let k = had || first; while (k < n) k += more; return k; }, np = places(q.rows.length, had, 4, 3), rec = new Uint8Array(TOP + ROW * np); if (R) rec.set(R.subarray(0, TOP));
    q.T.into(rec, b && b.T); rows(q.types, b && b.types, R, 0x6c, SHIP, 0x6c, rec); if (R) rec.set(R.subarray(TOP, TOP + ROW * Math.min(np, had)), TOP); rows(q.rows, b && b.rows, R, TOP, ROW, TOP, rec);
    const D = view(rec), n = d ? d.getInt16(0x7cc) : 0, log = q.log(R ? [...Array(n).keys()].map(k => R.slice(0x7ce + REPORT * k, 0x7ce + REPORT * (k + 1))) : null); D.setInt16(0x7cc, log.length); log.forEach((r, k) => rec.set(r, 0x7ce + REPORT * k));
    const fp = places(q.fleets.length, d ? d.getInt16(0x2e) : 0, 5, 10), fleets = new Uint8Array(FLEET * fp); D.setInt16(0x2a, np); D.setInt16(0x2e, fp); if (Q) fleets.set(Q.fleets.subarray(0, fleets.length)); rows(q.fleets, b && b.fleets, Q && Q.fleets, 0, FLEET, 0, fleets);
    const vw = new Uint8Array(VIEW * A.nS); if (Q) vw.set(Q.view.subarray(0, vw.length)); q.V.forEach((r, k) => { const u = vw.subarray(VIEW * k, VIEW * (k + 1)); r.into(u, b && b.V[k]); r.pic.into(u, b && b.V[k].pic); });
    // (StuffPlayerPacket @14026c)
    const all = new Uint8Array(rec.length + fleets.length + vw.length); all.set(rec, 0); all.set(fleets, rec.length); all.set(vw, rec.length + fleets.length); const z = compress(all), body = z || all, o = new Uint8Array(20 + body.length), h = view(o), year = Q && Q.year > A.H.f.get(0x5a)[1] ? Q.year : A.H.f.get(0x5a)[1]; h.setInt16(0, i); h.setInt16(2, year); h.setInt32(4, rec.length); h.setInt32(8, fleets.length); h.setInt32(12, vw.length); h.setInt32(16, z ? all.length : 0); o.set(body, 20); return o;
  });
  // (the size of a player's place: HandleNewGameEvent @142b70, by the most stars the size can have)
  const code = view(sky).getInt16(0x12), room = Math.max((((code === 5 ? 0xbe : code * 0x17 + 9) - 4) * 0x2f + 0x194e >>> 9) + 1 << 9, F ? H.getInt32(0x174) : 0, ...blocks.map(b => b.length + 511 & ~511)), base = H.getInt32(0x170), at = base + room * A.nP, len = GAME + sky.length;
  H.setInt32(0x174, room); H.setInt32(0x178, at); H.setUint16(0x80, len); const same = raw && F && view(F.head).getInt32(0x174) === room && raw.length >= at + len, file = same ? raw.slice() : new Uint8Array(base + room * (A.nP + 2));
  blocks.forEach((b, i) => { H.setInt16(0x84 + 10 * i, view(b).getInt16(2)); H.setUint16(0x86 + 10 * i, b.length); file.set(b, base + room * i); }); file.set(head, 0); file.set(game, at); file.set(sky, at + GAME);
  // the History file: the graphs, then the battles
  const list = [], old = F && F.H; A.players.forEach((q, i) => { const g = q.graph(old && old.graph[i]); if (g) list.push([5, i, g]); }); for (const [k, u] of [...A.battles].sort((a, b) => a[0] - b[0])) list.push([4, k, u]);
  let end = 4 + DIR; const hist = new Uint8Array(end + list.reduce((a, e) => a + e[2].length, 0)), h = view(hist); h.setInt32(0, A.id); h.setInt16(8, list.length); h.setInt16(10, A.last); list.forEach(([k, id, u], i) => { const o = 12 + 12 * i; h.setInt16(o, k); h.setInt16(o + 2, id); h.setInt32(o + 4, end); h.setInt32(o + 8, u.length); hist.set(u, end); end += u.length; }); h.setInt32(4, end);
  return { data: file, hist: list.length ? hist : null };
}
// the files for the game: { data, hist (the History file's bytes, or null), warn, same: the kept file, nothing done since }. K: the kept file's { sh4, hist, G: the game as it was read }
function compose(G, K) {
  if (!K) { const A = build(G, null); return Object.assign(bytesOf(A, null, null, null), { warn: A.warn }); }
  const F = pieces(K.sh4, K.hist), k = { F, year: K.G.year }, A = build(G, k), B = build(K.G, k), a = bytesOf(A, B, F, K.sh4), b = bytesOf(B, B, F, K.sh4), eq = (x, y) => x === y || (x && y && x.length === y.length && x.every((v, i) => v === y[i])); if (eq(a.data, b.data) && eq(a.hist, b.hist)) return { data: K.sh4, hist: K.hist || null, warn: A.warn, same: true };
  return Object.assign(a, { warn: A.warn });
}
HO2.sh4 = convert; // (js/ho2-save.js convert hands it what js/ho-mac-save.js finds)
return { convert, compose, pieces, is, TYPE, CREATOR, HISTORY, _: { build, bytesOf, recordOf, reportOf, Rec, expand, compress, historyOf, eventOf } };
});
