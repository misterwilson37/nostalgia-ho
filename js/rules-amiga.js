// Spaceward Ho! web remake — the "Amiga 2.0" ruleset.
//
// Spaceward Ho! 2.0 for the Amiga (SOFTGOLD, built 7 June 1994, German; the
// English 2.1 of 1995 has the same engine, docs/amiga-21.md) is a port of the
// version the "DOS 2.0" ruleset plays (js/rules-dos.js, the Windows 3.1
// program): its engine follows the Windows program's segments routine for
// routine (docs/coverage-amiga20.md). So this ruleset is the DOS 2.0 one with
// what the Amiga's code does differently (docs/coverage-amiga20.md, "What the
// Amiga does differently", 13 Dec 2026):
//   - the budget bars: a bar's change is made up by Savings alone, and
//     Savings' own by Technology (rules-dos tradeAmiga);
//   - population growth's third case: the smaller of the two sums, from the
//     same two draws (rules-dos income20, rs.growthOnce);
//   - the computers' attack rating in 32 bits, so it never wraps (68k ints
//     are 32 bits: CalcShipCosts @1183b0-118438);
//   - Organize Ships (Aufteilen der Schiffe, FUN_001229ea) has 2 x 4 piles,
//     so the average fuel counts at most 7 fleets (rs.orgPiles);
//   - the star names: the Amiga's own 215, cut to 7 letters, drawn once and
//     then the next unused one (GiveStarsValues @1105d0).
//   - a fleet scrapped in hyperspace: the report's name and metal read from
//     the galaxy header big-endian, as the Mac does, from one byte earlier
//     (rules-dos limboAmiga20; docs/amiga-skin.md, "Rules differences found").
//   - the meteor report's stale name read as the Mac reads it (signed, no
//     wrap: staleName, below);
//   - a Random galaxy's range widens after 2n failed tries for a star
//     (rs.randomWiden, GiveGalaxyRandomCoords @10fa0a);
//   - a battle's group limit: 0 (a group a design) until a battle is shown,
//     then the screen's 4 (rs.battleGroups, DoOneBattle @11dcea).
// Everything else, the bugs included, is the Windows program's: the colony
// bars' overflow, the stale meteor name itself. (Read line by line against
// Windows, 13 Dec 2026: docs/coverage-amiga20.md.)
//
// Labels: CONFIRMED (address) = read in the German Amiga 2.0's decompile (the
// private repo's decompiled/amiga-2.0-de, code at 0x100000).
(function (root) {
'use strict';
const E = typeof module !== 'undefined' ? require('./engine.js') : root.HO;
const D = E.RULESETS.dos;

// ---------- star names (GiveStarsValues @1105d0) ----------
// CONFIRMED: the list is texte.pff's strings 119-333 (215 names; 0xd7 + the
// names file's count, @1105d8) followed by the names file ('SNM', 15 bytes a
// name); each star draws RND(0, n - 1) (@1106d8) and, while that name is
// taken, the next one (back to 0 at the end); a number below 216 (0xd8) is
// string number + 119, so 215 is string 334 ("Neue Galaxis erstellen", in
// the English 2.1 "Create new galaxy"); from 216 the file's name number - 215,
// so its first name is never drawn. The name is copied 8 bytes and its 8th
// set to 0 (@110708-110714): 7 letters at most. (Windows, FUN_1030_1049, has
// its own 190 and draws again while a name is taken.) The own list here is
// the English 2.1's (assets/skins/amiga/strings-en.json), the German 2.0's in
// lang.de (js/languages.js), the same places: 8 of the 215 differ.
// CONFIRMED (13 Dec 2026): nothing writes the names file. It is read from
// the preferences file (THE_HO!.PRF, string 61: FUN_001261d0 loads 'SNM' id
// 0 into the handle at data+0x51c2, its count = size / 15) and written back
// as it was (FUN_00126308); nothing else touches the handle but
// GiveStarsValues. The shipped THE_HO!.PRF holds no SNM. Name a Star
// ("Sterntaufe", window 203892; FUN_00124c84, opened by the won report,
// FUN_0010e7f6 type 0x39) takes the name and, at 4 letters or more, upper-cases
// it and compares it with the 215 (strings 119-333), and keeps it nowhere. So
// the list is always the 215, and "Create " is never drawn. The remake's
// Name a Star names a star all the same (Jake, 14 Dec 2026: a bug fixed for
// the rest of the game, not a patch fix; the window says so, nameAStar.
// fixedNote): the kept names join the list as the names file would. And so
// that the slip above is honoured and loses no one's name (Jake, 14 Dec
// 2026), every galaxy's names file starts with an entry of its own, "Create "
// ("Neue Ga"): the slip shows it in its place and every kept name after it
// is drawn, so there is nothing left for a patch to fix.
const STARS_EN = [
  'Urmel', 'Eimer', 'Mitropa', 'Trüffel', 'Fussel', 'Bebbo V', 'Gantenb', 'Suff', 'Bier', 'Wams', 'Tunix', 'Lost Ho', 'Dope',
  'Hasch', 'Rat', 'Wanne', 'Obstler', 'Bebbo I', 'Tassa', 'Wassa', 'Massa', 'Terra', 'Mars', 'Fanta', 'Koala', 'Sol', 'Sirius',
  'Canopus', 'Vega', 'Rigel', 'Capella', 'Procyon', 'Mira', 'Altair', 'Antares', 'Spika', 'Pollux', 'Castor', 'Deneb', 'Regulus',
  'Polaris', 'Algol', 'Proxima', 'Alban', 'Thurban', 'Mizar', 'Alcor', 'Dubi', 'Merak', 'Phad', 'Megrez', 'Alioth', 'Alkaid',
  'Mintaka', 'Alnitak', 'Atlas', 'Remus', 'Alcyon', 'Elektra', 'Maia', 'Merope', 'Taygeta', 'Sterope', 'Hadar', 'Quark',
  'Mimosa', 'Adhara', 'Shaula', 'Nath', 'Almak', 'Alshain', 'Tarazed', 'Hamal', 'Izar', 'Shedir', 'Menkar', 'Diphda', 'Etamin',
  'Acamar', 'Alhena', 'Alphard', 'Arneb', 'Nihal', 'Saiph', 'Markab', 'Kansas', 'Enif', 'Nunki', 'Kokab', 'Ain', 'Ancha',
  'Arkab', 'Atik', 'Atria', 'Kongal', 'Azha', 'Baham', 'Beid', 'Botein', 'Kafka', 'Coxa', 'Kursa', 'Dabih', 'Furud', 'Gedi',
  'Gienah', 'Heka', 'Keid', 'Maaz', 'Matar', 'Mirfak', 'Murzim', 'Delta', 'Hogla', 'Okda', 'Phact', 'Propus', 'Rana', 'Risha',
  'Sabik', 'Petro', 'Syrma', 'Tarf', 'Wasat', 'Wazn', 'Yed', 'Yildun', 'Zaniah', 'Zaurak', 'Zosma', 'Ylum', 'Arrakis', 'Akunt',
  'Kulma', 'Alderan', 'Fundat', 'Trantor', 'Barsoom', 'Rover', 'Flaff', 'Heino', 'Gorbi', 'Korgu', 'Kaarst', 'Bogla', 'Omm',
  'Binar', 'Nemesis', 'Harkon', 'Talos', 'Aries', 'Taurus', 'Gemini', 'Krebs', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Pisces',
  'Canis', 'Ursa', 'Beta', 'Zeta', 'Upsilon', 'Rho', 'Cepheus', 'Calvin', 'Wobble', 'Puh', 'Tigger', 'Bambi', 'Dumbo', 'Klotho',
  'Barg', 'Torino', 'Denali', 'Woz', 'Sauron', 'Smaug', 'Thune', 'Thorin', 'Gollum', 'Fazaron', 'Trellor', 'Regor', 'Basil',
  'Nepu', 'Styx', 'Lentor', 'Sooltar', 'Romula', 'Vulkan', 'Paradox', 'Kettle', 'Redox', 'Sith', 'Yavin', 'Quatro', 'Remulak',
  'Kathun', 'Thanos', 'Plumma', 'Darven', 'Gotham', 'Klah', 'Zaphod', 'Turin', 'Vives', 'Timmer', 'Argot', 'Grompf', 'Sirgil',
  'Ender', 'Aleph', 'Quale'
];
const STARS_DE = [
  'Homo', 'Eimer', 'Mitropa', 'Trüffel', 'Urmel', 'Bebbo V', 'Gantenb', 'Suff', 'Bier', 'Wams', 'Tunix', 'Lost Ho', 'Dope',
  'Haschis', 'Ratte', 'Wanne', 'Obstler', 'Bebbo I', 'Tassa', 'Wassa', 'Massa', 'Terra', 'Mars', 'Fanta', 'Koala', 'Sol',
  'Sirius', 'Canopus', 'Vega', 'Rigel', 'Capella', 'Procyon', 'Mira', 'Altair', 'Antares', 'Spika', 'Pollux', 'Castor', 'Deneb',
  'Regulus', 'Polaris', 'Algol', 'Proxima', 'Alban', 'Thurban', 'Mizar', 'Alcor', 'Dubi', 'Merak', 'Phad', 'Megrez', 'Alioth',
  'Alkaid', 'Mintaka', 'Alnitak', 'Atlas', 'Remus', 'Alcyon', 'Elektra', 'Maia', 'Merope', 'Taygeta', 'Sterope', 'Hadar',
  'Quark', 'Mimosa', 'Adhara', 'Shaula', 'Nath', 'Almak', 'Alshain', 'Tarazed', 'Hamal', 'Izar', 'Shedir', 'Menkar', 'Diphda',
  'Etamin', 'Acamar', 'Alhena', 'Alphard', 'Arneb', 'Nihal', 'Saiph', 'Markab', 'Kansas', 'Enif', 'Nunki', 'Kokab', 'Ain',
  'Ancha', 'Arkab', 'Atik', 'Atria', 'Kongal', 'Azha', 'Baham', 'Beid', 'Botein', 'Kaff', 'Coxa', 'Kursa', 'Dabih', 'Furud',
  'Gedi', 'Gienah', 'Heka', 'Keid', 'Maaz', 'Matar', 'Mirfak', 'Murzim', 'Delta', 'Hogla', 'Okda', 'Phact', 'Propus', 'Rana',
  'Risha', 'Sabik', 'Petro', 'Syrma', 'Tarf', 'Wasat', 'Wazn', 'Yed', 'Yildun', 'Zaniah', 'Zaurak', 'Zosma', 'Ylum', 'Arrakis',
  'Akunt', 'Kulma', 'Alderan', 'Fundat', 'Trantor', 'Barsoom', 'Rover', 'Flaff', 'Heino', 'Gorbi', 'Korgu', 'Kaarst', 'Bogla',
  'Omm', 'Binar', 'Nemesis', 'Harkon', 'Talos', 'Aries', 'Taurus', 'Gemini', 'Krebs', 'Leo', 'Virgo', 'Libra', 'Scorpio',
  'Pisces', 'Canis', 'Ursa', 'Beta', 'Zeta', 'Upsilon', 'Rho', 'Cepheus', 'Calvin', 'Wobbel', 'Puh', 'Tigger', 'Bambi', 'Dumbo',
  'Klotho', 'Barg', 'Torino', 'Denali', 'Woz', 'Sauron', 'Smaug', 'Thune', 'Thorin', 'Gollum', 'Fazaron', 'Trellor', 'Regor',
  'Basil', 'Nepu', 'Styx', 'Lentor', 'Sooltar', 'Romula', 'Vulkan', 'Paradox', 'Kessel', 'Redox', 'Sith', 'Yavin', 'Quatro',
  'Remulak', 'Kathun', 'Thanos', 'Plumma', 'Darven', 'Gotham', 'Klah', 'Zaphod', 'Turin', 'Vives', 'Timmer', 'Argot', 'Grompf',
  'Sirgil', 'Ender', 'Wobbler', 'Quale'
];
const NO_NAME = { en: 'Create ', de: 'Neue Ga' }; // string 334, cut to 7
function pickStarNames(G, base, pool, n) {
  const NN = NO_NAME[G.opts && G.opts.lang === 'de' ? 'de' : 'en'];
  pool = [NN].concat(pool); // (the names file's own first entry: see above)
  const N = base.length + pool.length, used = new Array(N).fill(false), out = [];
  for (let i = 0; i < Math.min(n, N); i++) {
    let r = E.RI(G, 0, N - 1);
    while (used[r]) if (++r >= N) r = 0;
    used[r] = true;
    if (r < base.length) out.push(base[r]);
    else if (r === base.length) out.push(NN); // (string 334, the slip: the file's first entry, which is "Create " too)
    else out.push(pool[r - base.length]);
  }
  return out.map(x => x.slice(0, 7));
}

// ---------- the meteor report's stale name (FUN_0010dc66 case 9) ----------
// CONFIRMED (13 Dec 2026): the meteor report (ComputeIncomeAndPopulation
// @11bd96-11bda8: report 9, no player, no spare bytes) is "%s destroyed your colony
// at %s." with the name at the game header + 0x16 + 16 x the record's first
// spare word (+8), read signed (FUN_0010dc66 case 9). The report list is
// Windows' and the Mac's (FUN_0010e2d8: 50 records drop to 40, spare bytes
// copied only when given; a new player's list holds the two credits in
// cleared memory, count 2), so the word is a stale one (rules-dos addLog20).
// The Amiga reads it as the Mac does (js/rules-mac20.js staleName): signed,
// big-endian, no 64K wrap; for 0..19 that player's name, else bytes outside
// the names that can't be known, and the remake names no one.
function staleName(G, w) {
  const s = ((w & 0xffff) ^ 0x8000) - 0x8000;
  if (s >= 0 && s < 20) { const q = G.players[s]; return q ? q.name : ''; }
  return '';
}

// ---------- a fleet in the reports (FUN_00117ac4) ----------
// CONFIRMED (14 Dec 2026): "%s (%d/%d) %s", "Ein %s (%d/%d) %s", "%d %s (%d/%d)
// %s" (data 0x202732-0x202752: the design's name and the class whole, the
// class from 15-byte slots), and the result cut at 40 (@117b2c: byte 40 set to
// 0). DOS cuts the name at 15 and the class at 11 as well (rules-dos FLEET20).
// The rules write it in English (cut here in an English game); a German game's
// say.fleet (js/languages.js) cuts its own words. The patch (fix 'fleetText40')
// writes it whole.
// CONFIRMED (24 Dec 2026): in English the 2.1's own words, "One %s (%d/%d) %s" (string 838) and the class word from strings 81-84
// singular for any number ("3 Pod (3/3) Fighter", "Colonyship"), as js/gamefile20.js fleetTextA writes them into a file; a German
// game's text is the English rules' label, which say.fleet reads (js/languages.js, the Amiga's block: singular too)
const DESC_A = D.describe20({}, Infinity);
const CLASS_A = { scout: 'Scout', fighter: 'Fighter', colony: 'Colonyship', satellite: 'Satellite' };
const shipsDescA = (G, d, n) => {
  const lang = G && G.opts && G.opts.lang, en = !lang || lang === 'en', cls = CLASS_A[d.type], ws = `(${d.W}/${d.S})`;
  const t = en && cls ? (n < 1 ? `${d.name} ${ws} ${cls}` : n === 1 ? `One ${d.name} ${ws} ${cls}` : `${n} ${d.name} ${ws} ${cls}`) : DESC_A(d, n, true);
  return en && !E.fixed(G, 'fleetText40') ? t.slice(0, 40) : t;
};

// ---------- the unofficial patch (docs/fixes.md, "Amiga 2.0") ----------
// 2.0's list (rules-dos) without 'attack16' (the Amiga's rating is worked
// out in 32 bits) and the DOS program's Yes/No keys ('yesNoKeys'), with
// Organize Ships' 7, the Amiga's hyperspace report and the battle groups' limit
// ---------- the Amiga's own names (13-14 Dec 2026, read in the 154) ----------
// CONFIRMED (DoGameSolidificationStuff @11cdde: RND(0, 20 + the names file's count - 1), strings 382 + n or 412 + n under 20):
// the computers' names are the Amiga's own, the same 20 men and 20 women in the German 2.0 and the English 2.1 (texte.pff)
const MEN_A = ['Anton', 'Bebbo', 'Caesar', 'Dieter', 'Edgar', 'Fritz', 'Georg', 'Heinrich', 'Ingmar', 'Jupp', 'Alex', 'Rüdiger', 'Thorsten', 'Thorben', 'Thomas', 'Frank', 'Jörg', 'Guido', 'André', 'Chris'];
const WOMEN_A = ['Anne', 'Britta', 'Caroline', 'Dörte', 'Erika', 'Francesca', 'Grid', 'Hedda', 'Inge', 'Josefine', 'Andrea', 'Daniela', 'Lydia', 'Annette', 'Susanne', 'Laura', 'Natalie', 'Petra', 'Kristin', 'Jennifer'];
// CONFIRMED (GiveTypeCoolName @116724, its tables DAT_002026b4 = strings 441, 461, 490, 511 and DAT_002026bc = 14, 23, 15,
// 18): a new design is named from its class's group, the first 14, 23, 15 or 18 names, then the names file (FUN_00121e2e);
// each group is longer (20, 29, 21, 23: DAT_00202fcc), and the whole group is what a name added to the file is checked
// against. The English (2.1) and the German (2.0) groups, place for place; the English colony group has "Kon Tiki" and
// "Minnow" twice, as the program has. (In a German game the remake names a design from the English list and puts it in
// German place for place, by the first match, so the second "Kon Tiki" shows as the first's German, "Degenerat".)
const SHIPS_ALL_EN = {
  scout: ['Scanner', 'Scout', 'Snoop', 'Voyager', 'Pioneer', 'Viking', 'Nadel', 'Explorer', 'Seer', 'Columbus', 'Magellan', 'Intrepid', 'Wanderer', 'Greyhound', 'Eagle', 'Sparrow', 'Trapper', 'Harbinger', 'Weasel', 'Enterprise'],
  fighter: ['Attacker', 'Flash', 'Crash', 'Wolfen', 'Egalizer', 'Booster', 'Killer', 'Destroyer', 'Demon', 'Hurrican', 'Typhoon', 'Fire', 'Stingray', 'Sting', 'Hell', 'Conan', 'Snake', 'Dragon', 'Tornado', 'Bebbo-Ex', 'Storm', 'Crescendo', 'Sword', 'Lance', 'Ripper', 'Drone', 'Reliant', 'Panther', 'Nightmare'],
  colony: ['Seed of Evil', 'Mothers Finest', 'Freedom', 'Kon Tiki', 'Egg', 'Peaceful', 'Hardy', 'Minnow', 'Big Mama', 'Nina', 'Pinta', 'Santa Maria', 'Stork', 'Root', 'Kon Tiki', 'Minnow', 'Taurus', 'Minerva', 'Mayflower', 'Black Breath', 'Fertilizer'],
  satellite: ['Defender', 'Sentinel', 'Stopper', 'Protector', 'Eye', 'Beholder', 'Shield', 'Peach', 'Armor', 'Tank', 'Washington', 'Tron', 'Caltrop', 'Mercy', 'Gabriel', 'Apple', 'Stone', 'Vision', 'Pebble', 'Berry', 'Rock', 'Sun Dog', 'Ankh'],
};
const SHIPS_ALL_DE = {
  scout: ['Ausguck', 'Betrachter', 'Contempi', 'Direktor', 'Erforscher', 'Finder', 'Nadel', 'Forscher', 'Seher', 'Kolumbus', 'Magellan', 'Intrepid', 'Wanderer', 'Windhund', 'Adler', 'Spatz', 'Trapper', 'Tip', 'Wiesel', 'Enterprise'],
  fighter: ['Attacker', 'Blitz', 'Crash', 'Drücker', 'Egalizer', 'Fön', 'Killer', 'Zerstörer', 'Dämon', 'Hurrikan', 'Typhoon', 'Feuer', 'Patton', 'Sting', 'Hölle', 'Conan', 'Schlange', 'Drache', 'Tornado', 'Mörder', 'Sturm', 'Dolch', 'Schwert', 'Lanze', 'Stecher', 'Drohne', 'Reliant', 'Panther', 'Alptraum'],
  colony: ['Aussaat', 'Befruchter', 'Caritas', 'Degenerat', 'Eisprung', 'Freiheit', 'Brut', 'Mutter', 'Siedler', 'Nina', 'Pinta', 'Santa Maria', 'Storch', 'Wurzel', 'Kon Tiki', 'Minna', 'Taurus', 'Minerva', 'Ei', 'Frieden', 'Arche'],
  satellite: ['Abwehr', 'Beistand', 'Chrom', 'Defender', 'Eckstein', 'Frank&Frei', 'Stopper', 'Beschützer', 'Auge', 'Panzer', 'Schild', 'Tron', 'Kaltro', 'Washington', 'Gabriel', 'Schutz', 'Gnade', 'Vision', 'Apfel', 'Kiesel', 'Felsen', 'Stein', 'Beere'],
};
const DRAWN = { scout: 14, fighter: 23, colony: 15, satellite: 18 };
const drawn = (all) => Object.fromEntries(Object.keys(DRAWN).map(k => [k, all[k].slice(0, DRAWN[k])]));
const SHIPS_EN = drawn(SHIPS_ALL_EN), SHIPS_DE = drawn(SHIPS_ALL_DE);
// CONFIRMED (DoGameSolidificationStuff @11cdde, the human players' names; FUN_00121e2e, a new design's name, from the New
// Design window FUN_00121cda): a name joins the names file unless it is, letter case aside (FUN_001037be: a-z only), the
// same as one of the program's names (the 20 men or women, the class's whole group) or one already in the file; the file
// has no limit (each add reallocates it). Windows (Munger: a name inside another counts) stops at 255. (The remake's file
// is the version's, shared by its English and German games, so both groups count.)
const upA = (s) => String(s).replace(/[a-z]/g, (c) => c.toUpperCase());
const NAMES_FILE_A = {
  max: Infinity,
  listed: (name, list) => list.some(n => upA(n) === upA(name)),
  own: (kind, type) => (kind === 'ships' ? SHIPS_ALL_EN[type].concat(SHIPS_ALL_DE[type]) : kind === 'women' ? WOMEN_A : MEN_A),
};

// CONFIRMED (FixNextSpendingBar FUN_00112656, started by FUN_00112960; ComputeMaxPercent FUN_00112974; read 14 Dec 2026
// against Windows' FUN_1010_1ce7, FUN_1010_1f6b and Mac 2.0.1's): Fix Spending as 2.0's (rules-dos fixSpending20), but
// - the need is rounded to single precision before it is turned into a share (@112abc-112aec: the long to a float, the
//   float to a double, x 1000, + the pool, - 1, / the pool, truncated), as the Mac does and Windows doesn't;
// - each line is a requester with one button (FUN_001080ca kind 2: FUN_00107f28 with picture 238, the cowboy, and string 2,
//   "Ok, ok" / "Ok"), and the routine goes on to the next problem when it is closed: one command fixes every slot, where
//   Windows takes one step a click on the message bubble (rs.fixSpending.all; the skin's alert, js/skins/amiga/ui.js);
// - its own lines, strings 341-344 (the English 2.1's; the German 2.0's in js/languages.js), "\\" a new line.
const FIX_LINES_A = ['You have no spending problems!', 'You have had spending problems with %s \nThis problem has been fixed',
  'You spend to little on  %s \nThis problem has been fixed', 'Leaving %s.'];
const FIX_LINES_A_DE = ['Ihre Ausgaben sind in Ordnung!', 'Sie gaben auf %s zu viel aus.\nDieses Problem ist nun behoben!',
  'Sie gaben auf %s zu wenig aus.\nDieses Problem ist nun behoben!', 'Sie verlassen %s.'];

const FIX_TEXT = {
  okFive: 'With Auto Play off, a battle’s result takes OK by itself: after five minutes in every other version, but after 30 seconds on the Amiga, whose count is 1500 where five minutes on its clock would be 15000. The patch waits five minutes.',
  meteorReport: 'A colony wiped out by a meteor shower was reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind, or reading a name out of whatever memory lay past the game’s own data. The patch reports “A meteor shower destroyed your colony at …”.',
  orgFuelCount: 'Organize Ships gives every fleet of the design the average fuel used, but counted at most 7 fleets (the window’s eight piles less one), so with 8 or more the average came out too high. The patch divides by the real number of fleets.',
  scrapLimbo: 'A fleet marked for scrapping while it was in hyperspace was reported “at” the star before the first one, which is part of the galaxy’s header: an empty name, and no metal unless the 8th home slot’s star number happened to be yours. The patch reports it “at hyperspace” with no metal, as 3.0.1 does.',
};
const FIXES = D.fixes.filter(f => f.id !== 'attack16' && f.id !== 'yesNoKeys').map(f => FIX_TEXT[f.id] ? Object.assign({}, f, { text: FIX_TEXT[f.id] }) : f)
  .concat([{ id: 'battleGroups', title: 'Battles are fought in groups from the first one',
    text: 'The program limited a battle’s groups by the screen’s height (4 on a 256-line screen), but set that limit only when a battle was shown, so until a battle was reviewed every design fought as one group, and a reviewed battle could be fought differently from the real one. The patch uses the screen’s 4 from the start.' },
    // (the page asks how to open a PC's file in the 2.1's look and reads it so: pcInAmiga21, js/skins/classic/ui.js; js/gamefile20.js pcYear, name)
    { id: 'pcYear', title: 'The 2.1 finds the year in a DOS game',
    text: 'The Amiga’s 2.1 opens a game saved by DOS or Windows 2.0, but looks for the year in the place its own files keep it, which the PC versions leave empty. So it opens the game with no year card, and its Reports window shows only the file’s first two reports, which read “updated to the year 0.” in a game old enough. The patch reads the year where the PC versions wrote it. (The remake asks how to open such a game each time.)' },
    { id: 'pcName', title: 'A DOS game nobody has joined can be entered',
    text: 'The DOS version writes a player’s name only when they join, so a game saved before then has nobody named in it, and the Amiga’s 2.1 let nobody in: “too late to enter your name”. The patch lets you in under your own name.' },
    { id: 'fleetText40', title: 'Fleets in the reports are named in full',
    text: 'The program cut the words for a fleet in a report at 40 letters, so a fleet of a design with a long name lost the end of its class, or more. The patch writes them whole.' }]);

// ---------- the Amiga's own wording of the reports (texte.pff, both official languages) ----------
// Jake, 22 Dec 2026: the Amiga game was German (2.0) until its author put out his own English (2.1); every other
// language is the remake's. So both are the version's own words, in every skin (until then only the Amiga skin
// reworded the reports; the ruleset wrote DOS 2.0's). Moved here from js/skins/amiga/ui.js unchanged.
// German: the reports the Amiga's German words differently from the German DOS 2.0 the ruleset has (texte.pff
// 582, 592, 594, 624 against HO.PRS 685, 695, 697, 727; 569 is the credit, 600 the exploring report, above; the
// revolt 581, the volcano 584 and the nova 577 never come up in 2.0), as the Amiga has them
const AM_DE_REPORTS = [
  [/^Achtung: Sie terraformen (.+), ein Planet, der niemals Profit abwerfen wird\.$/, (m) => `Achtung: Sie terraformen ${m[1]}, einen Planeten, der niemals Profit abwerfen wird.`], // 582
  [/^Ihre Flotte von (.+) kann (.+) nicht mehr erreichen\.$/, (m) => `Ihr ${m[1]} kann ${m[2]} nicht mehr erreichen.`], // 592
  [/^Die Flotte von (.+) macht halt auf (.+) auf dem Weg nach (.+)\.$/, (m) => `Die Flotte von ${m[1]} wurde bei ${m[2]} auf dem Weg nach ${m[3]} aufgehalten.`], // 594
  [/^Sie wurden aus dem Spiel gelöscht\.$/, () => 'Sie werden aus dem Spiel gelöscht.'], // 624
];
function amigaDeReport(t) {
  for (const [re, f] of AM_DE_REPORTS) { const m = re.exec(t); if (m) return f(m); }
  return null;
}
// In English, the reports the Amiga 2.1 words differently from the DOS English the ruleset writes (texte.pff
// 571-627, docs/amiga-21.md "The Amiga English in the remake"), as the Amiga has them, flaws and all: "RangeTech",
// "Level", "metall", the backticks, the full stops it leaves out, and the five "You send a message saying you like
// %s" lines (615-619), whose one %s the program fills with the RECIPIENT's name (FUN_0010ecd8, types 46-50: its
// first argument is the player the message went to, the second, which the German format takes, the subject; the
// patch's fix 'amigaChatNames' shows 2.0's sentence with both). A text no line matches stays the ruleset's. The
// exploring report's °C is the engine's (panelFormat).
const AM_TECH = { Range: 'Range', Speed: 'Speed', Weapons: 'Weapon', Shield: 'Shield', Miniaturization: 'Mini' };
const AM_EN_REPORTS = [
  [/^Your (Range|Speed|Weapons|Shield|Miniaturization) Technology has reached level (\d+)\.$/, (G, m) => `Your ${AM_TECH[m[1]]}Tech has reached Level ${m[2]}.`], // 571-575
  [/^You have abandoned (.+)\.$/, (G, m) => `You abandon ${m[1]}.`], // 576
  [/^(.+) has gone nova\.(?: All inhabitants were killed\.)?$/, (G, m) => `${m[1]} has become Nova. All colonists were vaporized.`], // 577
  [/^(?!A meteor shower )(.+) destroyed your colony at (.+)\.$/, (G, m) => `${m[1]} has destroyed your colony at ${m[2]}.`], // 578
  [/^It\u2019s a baby boom! The population at (.+) has started growing quickly\.$/, (G, m) => `It\`s a baby boom! the population at ${m[1]} has started growing quickly.`], // 598
  [/^(.+)\u2019s population growth rate has slowed\.$/, (G, m) => `${m[1]}\`s population growth rate has slowed.`], // 599
  // 605-614: "he" and "she", the planet's (605-606, 610-611) and the player's (607-608, 612-613), "owns" (609, 614);
  // the Amiga's full stop is missing from 608 and all of the she lines
  [/^(.+) sends a message saying (he|she) (likes|doesn\u2019t like|owns) (.+)\.$/, (G, m) => {
    const star = G && G.stars.some(x => x.name === m[4]);
    return `${m[1]} sends a message saying ${m[2]} ${m[3].replace('\u2019', '`')} ${m[4]}${m[2] === 'he' && (m[3] !== 'doesn\u2019t like' || star) ? '.' : ''}`;
  }],
  [/^(.+) metal has fallen onto (.+) from your recent battle\.$/, (G, m) => `${m[1]} metall has fallen onto ${m[2]} from your recent battle.`], // 621
  [/^Oh no! (.+) people were killed when a heavy meteor shower hit (.+)\.$/, (G, m) => `Oh no! ${m[1]} people were crunched when a heavy meteor shower hits ${m[2]}.`], // 622
  [/^You are not spending any money on technology research\.$/, () => 'You are not spending any money on technology research!'], // 627
  // 615-619: the recipient where the subject belongs (see above); the patch leaves the ruleset's sentence
  [/^You sent a message to (.+?) saying you (like|don\u2019t like|own) (.+)\.$/, (G, m) => (E.fixed(G, 'amigaChatNames') ? null : `You send a message saying you ${m[2].replace('\u2019', '`')} ${m[1]}`)],
];
function amigaEnReport(G, t) {
  for (const [re, f] of AM_EN_REPORTS) { const m = re.exec(t); if (m) return f(G, m); }
  return null;
}
// CONFIRMED (24 Dec 2026): the program's strings join some words with a no-break space (0xa0, texte.pff), and the reports' wrap
// (FUN_0010f49e in the 2.0, FUN_0011056a in the 2.1: a word ends only at a plain space) keeps them on one line: the German 2.0's
// "Sie befinden sich nun im / Jahre 2010." breaks before "Jahre" for it. The German 2.0's: 571-575 "Stufe\xa0%d", 578 "auf\xa0%s",
// 579 "Jahre\xa0%ld", 602-603 "verliert\xa0%d"; the English 2.1's: 578 "at\xa0%s", 579 "updated\xa0to", 602 (won only) "lost\xa0%ld"
const NBSP = '\u00a0';
const AM_NBSP = {
  de: [/^(Ihre \S+tech erreicht Stufe) (-?\d+\.)$/, /^(.+ besiegt Ihre Kolonie auf) (.+\.)$/, /^(Sie befinden sich nun im Jahre) (\d+\.)$/,
    /^(Sie (?:gewinnen|verlieren) einen Kampf bei .+\. Sie verlieren \d+ Schiffe\. .+ verliert) (\d[\d.]*\.)$/],
  en: [/^(.+ has destroyed your colony at) (.+\.)$/, /^(The game has been updated) (to the year \d+\.)$/,
    /^(You won a battle at .+\. You lost \d+ of your ships\. .+ lost) (\d[\d,]*\.)$/],
};
function nbspA(t, lang) {
  for (const re of AM_NBSP[lang] || []) { const m = re.exec(t); if (m) return m[1] + NBSP + m[2]; }
  return t;
}
function reword(G, t, lang) {
  if (typeof t !== 'string') return null;
  const r = lang === 'en' ? amigaEnReport(G, t) : lang === 'de' ? amigaDeReport(t) : null;
  if (lang !== 'en' && lang !== 'de') return r;
  const n = nbspA(r != null ? r : t, lang);
  return n !== (r != null ? r : t) ? n : r;
}

// ---------- who is out, and who has won (rules-dos checkElimination) ----------
// CONFIRMED (25 Dec 2026): both Amiga programs mark a player dying (state 5), then out, and name the winner as DOS does (the 2.0's
// FUN_0011ca36, FUN_0011cd7a), but the turn sends nobody a report of either. The person is told on entering the year: FUN_00108b9e
// (the 2.0; the 2.1's the same) calls FUN_00108c98 (the 2.1's FUN_00108f3c, instruction for instruction), which, once a year (the
// player's +0x40, cleared by the turn), adds to that person's own reports 0x37 "You have just been eliminated from the game." or 0x36
// "%s has just been eliminated ..." for each player at state 5, and 0x39 "Congratulations! You have just won the game." or 0x38 for a
// winner named this year, after every report of the turn; showing 0x37 or 0x39 opens its requester (the 2.0's FUN_0010e7f6 @10e82c,
// @10e832). Seen on the emulator (the 2.0, 25 Dec 2026): AUTO-2080 with Auto Play off, Zug Ende once, the battle at Flaff, the reports,
// then "Glückwunsch! Sie haben das Spiel gewonnen." and Sterntaufe in 2090, and the file of 2090 without the line
// (audit/amiga-2.0/windows-25dec/na-*.png). So the remake holds the four lines back in the turn and adds them after its last reports,
// for both versions (enter20: js/gamefile20.js leaves them out of the file, as the turn does, and adds them on opening one).
// (Until 25 Dec 2026 the remake held them back in German only, then in the 2.0 only; both were wrong: the 2.1's "sending" them was
// this same routine, and the 2.0's win "at the next Zug Ende" was Auto Play's own.)
const END_LINES = /^(You have just been eliminated from the game\.|.+ has just been eliminated from the game\.|Congratulations! You have just won the game\.|.+ has just won the game\.)$/;
function checkEliminationA(G) {
  const boxes = G.players.filter(p => p.human).map(p => p.inbox || (p.inbox = [])), held = [];
  for (const b of boxes) b.push = function (m) { if (m && END_LINES.test(m.text)) { held.push([this, m]); return this.length; } return Array.prototype.push.apply(this, arguments); };
  try { D.checkElimination(G); } finally { for (const b of boxes) delete b.push; }
  for (const [b, m] of held) { m.enter20 = true; b.push(m); }
}

// FUN_00124a18: strcmp on signed bytes, the difference cut to a byte (so "ü", 252, is -4 and goes before the plain letters)
function starsByNameAm(G) {
  const sb = (c) => { const b = c & 0xff; return b > 127 ? b - 256 : b; };
  const cmp = (x, y) => { const A = x.name || '', B = y.name || ''; for (let i = 0; ; i++) { const ca = i < A.length ? sb(A.charCodeAt(i)) : 0, cb = i < B.length ? sb(B.charCodeAt(i)) : 0;
    if (ca !== cb || !ca) { const d = (ca - cb) & 0xff; return (d > 127 ? d - 256 : d) || x.id - y.id; } } };
  return G.stars.slice().sort(cmp);
}
const AMIGA20 = Object.assign({}, D, {
  checkElimination: checkEliminationA,
  computerReports: true, // (every player's list: rules-dos told20)
  leftNames: true, // (a scrapped type's name counts for the next new one, js/engine.js leaveName: FUN_0011aa10 closes the list up over it and leaves the last record behind; the computer's FUN_00116724 names a new type after the count has gone up, and so looks there too: the German 2.0, 25 Dec 2026)
  okAfter: { secs: 30, patched: 300 }, // CONFIRMED: a battle's result takes OK by itself after 1500 fiftieths of a second (2.0 @11e558, 2.1 @11f7ee; the clock 10ea04 is DateStamp's, in fiftieths)
  // each duel fought from a seed with the Amiga's generator (rules-dos duelSeed 'amiga': DoOneBattle seeds RND from the record's +0xae,
  // the clock, @11db2e, @11dca6), so the review is the same fight and js/gamefile20.js can write the battle's record
  duelSeed: 'amiga',
  label: 'Amiga 2.0 (1994)',
  family: '2.0', edition: { version: '2.0', name: 'Amiga', platform: 'Amiga', year: 1994 }, skins: ['amiga'],
  version: '2.0', platform: 'Amiga', year: 1994,
  starNames: STARS_EN, pickStarNames, starNamesDe: STARS_DE,
  maleNames: MEN_A, femaleNames: WOMEN_A, shipNames: SHIPS_EN, shipNamesDe: SHIPS_DE, namesFile: NAMES_FILE_A,
  fixSpending: Object.assign({}, D.fixSpending, { lines: FIX_LINES_A, single: true, all: true }), fixLinesDe: FIX_LINES_A_DE,
  shipsDesc: shipsDescA, fleetDesc: (G, f, d, n) => shipsDescA(G, d, n),
  // Name a Star (FUN_00124c84, above): the program kept nothing; the remake
  // keeps the name, as the DOS ruleset does, and says why (fixedNote)
  nameAStar: Object.assign({}, D.nameAStar, { fixedNote: '“%s” will be among the stars of your next galaxies. (The Amiga game forgot every name it was given; the remake keeps them.)' }),
  // the bars (rules-dos tradeAmiga: FUN_001124d2, GiveBarPercent @112412, the drag FUN_0011233a)
  dragShare: D.amigaBars.drag, giveShare: D.amigaBars.give,
  growthOnce: true,                       // ComputeIncomeAndPopulation @11bef0-11bf2e
  // CONFIRMED (24 Dec 2026): the income's logarithm cut to a whole number (ComputeIncomeAndPopulation, the 2.0 @11bf54-11bf80: ln(isqrt)
  // made an int by 0x129b3a before "at least 1"; the English 2.1 @11d0ec-11d110 the same). With dice pinned, DEMARS's turns agree with it
  // in every field (docs/game-file-20.md, "Comparing games exactly"); without it the remake paid $7,548 too much in one turn (rules-dos wholeLn)
  wholeLn: true,
  attack32: true,                         // CalcShipCosts @1183b0-118438 (the same WPNRAT, data+0xc7c)
  orgPiles: 8,                            // FUN_001229ea: 2 x 4 piles (data+0x75e6, 0x75e8)
  staleName,                              // FUN_0010dc66 case 9 (above)
  randomWiden: true,                      // GiveGalaxyRandomCoords @10fa0a-10fa1e (rules-dos makeGalaxy)
  limbo: D.limboAmiga,                    // FUN_0011aa10, report FUN_0010dc66
  // CONFIRMED (DoOneBattle @11dc84-11dd10, CalculateGroups @11e5e2): a
  // battle's group limit (data+0x6de4) is 0 when the program starts and is
  // set only when a battle is shown: 3 under 256 lines, 4 to 399, 5 from 400
  // (the skin's 640 x 256 screen: 4). The turn's battles are never shown
  // (DoBattleStage calls DoOneBattle with 0, @11db76); reviewing one
  // (FUN_0011f3e8, its call @11f446) fights it again, shown, from the
  // record: RND seeded from the record's +0xae (@11dca6) and the ships it
  // started with. So until a battle is reviewed in a session every design is
  // one group (rules-dos battle: N = the side's ships), then 4 at most; with
  // the patch 4 from the start. (Windows and the Mac: 5.) The review is
  // fought with 4, so where the turn's duel had 0 it can come out otherwise
  // (14 Dec 2026, at Jake's ask: built, rules-dos refightDuel; the review
  // shows the duel fought again, the game keeps the real one). With the patch
  // the two are the same.
  battleGroups: (G) => (E.fixed(G, 'battleGroups') || G._amigaShown ? 4 : 0),
  battleShown: (G) => { if (!G._amigaShown) Object.defineProperty(G, '_amigaShown', { value: true, enumerable: false, writable: true, configurable: true }); },
  battleRefight: true,
  reviewBattle: (G, b) => {
    if (!b || !b.re || E.fixed(G, 'battleGroups') || b.re.lim === 4) return b; // (fought with 4: the review is the same duel)
    if (!b._re) Object.defineProperty(b, '_re', { value: D.refightDuel(G, b, 4) || b, enumerable: false, configurable: true });
    return b._re;
  },
  reword,                                 // the Amiga's own report words, above
  // CONFIRMED (22 Dec 2026): Battle Speed is the prefs' +0x4c (16 when the
  // prefs are made, @100d26-100d28; Animated Battle +0x46 = 1), shown on a
  // slider of 1 to 50 (table 202ffc: kind 6, 50, min 1) and spent as
  // dos.library Delay(that many 50ths of a second) after each shot (@11edc4,
  // data+0x7254, copied from +0x4c, the battle's loop; skipped once Skip Battle
  // is pressed); the emulator and Jake's ks204 shot 049 both show 16. The bolt
  // before it is five strokes, each followed by Delay(+0x50), 1 when the prefs
  // are made (@120302-12030a): the Amiga look's battle window (26 Dec 2026).
  // Send Message's stars (FUN_00124aa0, Crossover 62, read 26 Dec 2026): every
  // star of the galaxy, sorted by name (FUN_00124a60, the library's sort with
  // FUN_00124a18: the names as signed bytes, the difference cut to a byte, as
  // its star list compares them), five to a row under a scroll bar
  // (FUN_00124708 case 3, LAB_00124364: each with its picture as you know it).
  // Not the 20 nearest the selected star, DOS's and Windows'; "I own" is still
  // your colonies (LAB_0012444e).
  cannedChat: Object.assign({}, D.cannedChat, { list: (G, pid, kind, sel) => (kind === 'nearby' ? starsByNameAm(G).map(s => [s.id, s.name]) : E.cannedList(G, pid, kind, sel)) }),
  options: Object.assign({}, D.options, { battleSpeed: Object.assign({}, D.options.battleSpeed, { min: 1, max: 50, def: 16, shot: null }) }),
  fixes: FIXES,
  patchVersion: null,                     // 2.0.1, as engine.js names a version's patch
});
E.registerRules('amiga', AMIGA20);
// ---------- the 2.1 (English, 1995; the build 1.05, its German text the same program) ----------
// Its own ruleset since 25 Dec 2026, so that what differs is the version's in every language. A game plays the same: the end of the
// game is told the same way (checkEliminationA, above). What differs is in its file (js/gamefile20.js, V21): report 10's year at +4 as
// well, a player it puts out left at 4 (FUN_0011dbe8). A computer's wait (+0x322, random(300, 3000) where the 2.0 has 1000) holds no
// turn (docs/amiga-21.md). Every other rule is the 2.0's (the rule routines compared, docs/amiga-21.md).
E.registerRules('amiga21', Object.assign({}, AMIGA20, {
  autoStates: (D.autoStates || []).concat('amiga21'), // (Auto Play's states kept as the 2.0 keeps them: js/switch-rules.js)
  label: 'Amiga 2.1 (1995)',
  family: '2.0', edition: { version: '2.1', name: 'Amiga', platform: 'Amiga', year: 1995 }, skins: ['amiga21'],
  version: '2.1', platform: 'Amiga', year: 1995,
}));
})(this);
