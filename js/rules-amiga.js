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
// Everything else, the bugs included, is the Windows program's: the colony
// bars' overflow, the stale meteor name (not read in the Amiga: the DOS
// ruleset's is kept).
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
// Not traced: what writes the names file. The remake's kept names (Name a
// Star, rs.nameAStar.use 'pool', as the DOS ruleset) stand for it.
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
  const N = base.length + pool.length, used = new Array(N).fill(false), out = [], fixed = E.fixed(G, 'starNameFile');
  for (let i = 0; i < Math.min(n, N); i++) {
    let r = E.RI(G, 0, N - 1);
    while (used[r]) if (++r >= N) r = 0;
    used[r] = true;
    // the patch (fix 'starNameFile'): the names file's names as they are, the first one too
    if (fixed) out.push(r < base.length ? base[r] : pool[r - base.length]);
    else if (r < base.length) out.push(base[r]);
    else if (r === base.length) out.push(NO_NAME[G.opts && G.opts.lang === 'de' ? 'de' : 'en']);
    else out.push(pool[r - base.length]);
  }
  return out.map(x => x.slice(0, 7));
}

// ---------- the unofficial patch (docs/fixes.md, "Amiga 2.0") ----------
// 2.0's list (rules-dos) without 'attack16' (the Amiga's rating is worked
// out in 32 bits) and the DOS program's Yes/No keys ('yesNoKeys'), with
// Organize Ships' 7, the Amiga's hyperspace report and the names file's slip
const FIX_TEXT = {
  orgFuelCount: 'Organize Ships gives every fleet of the design the average fuel used, but counted at most 7 fleets (the window’s eight piles less one), so with 8 or more the average came out too high. The patch divides by the real number of fleets.',
  scrapLimbo: 'A fleet marked for scrapping while it was in hyperspace was reported “at” the star before the first one, which is part of the galaxy’s header: an empty name, and no metal unless the 8th home slot’s star number happened to be yours. The patch reports it “at hyperspace” with no metal, as 3.0.1 does.',
};
const FIXES = D.fixes.filter(f => f.id !== 'attack16' && f.id !== 'yesNoKeys').map(f => FIX_TEXT[f.id] ? Object.assign({}, f, { text: FIX_TEXT[f.id] }) : f)
  .concat([{ id: 'starNameFile', title: 'Star names from earlier games are drawn as they are',
    text: 'When names kept from earlier games joined the star names, the program counted them one place off: one number gave a star the first seven letters of the next text in its list, “Create ” (in German “Neue Ga”), and the first kept name was never drawn. The patch draws every kept name and no stray text.' }]);

E.registerRules('amiga', Object.assign({}, D, {
  label: 'Amiga 2.0 (1994)',
  family: '2.0', edition: { version: '2.0', name: 'Amiga', platform: 'Amiga', year: 1994 }, skins: ['amiga'],
  version: '2.0', platform: 'Amiga', year: 1994,
  starNames: STARS_EN, pickStarNames, starNamesDe: STARS_DE,
  // the bars (rules-dos tradeAmiga: FUN_001124d2, GiveBarPercent @112412, the drag FUN_0011233a)
  dragShare: D.amigaBars.drag, giveShare: D.amigaBars.give,
  growthOnce: true,                       // ComputeIncomeAndPopulation @11bef0-11bf2e
  attack32: true,                         // CalcShipCosts @1183b0-118438 (the same WPNRAT, data+0xc7c)
  orgPiles: 8,                            // FUN_001229ea: 2 x 4 piles (data+0x75e6, 0x75e8)
  limbo: D.limboAmiga,                    // FUN_0011aa10, report FUN_0010dc66
  fixes: FIXES,
  patchVersion: null,                     // 2.0.1, as engine.js names a version's patch
}));
})(this);
