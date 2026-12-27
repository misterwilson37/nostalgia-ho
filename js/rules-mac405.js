// Spaceward Ho! web remake — the "Mac 4.0.5" ruleset.
//
// Spaceward Ho! 4.0.5 for the Macintosh (Delta Tao, 1997; a fat application,
// 68k and PowerPC) plays across platforms with the Windows 95 4.0.5 the "405"
// ruleset plays (js/rules-405.js). Its 68k code was decompiled with its
// MacsBug names (docs/405-findings.md, "Read against the Mac 4.0.5"): it is
// Windows' code compiled for the Mac, routine for routine, with the same
// records, constants and slips, and docs/coverage-405.md gives every Windows
// routine its Mac name. So this ruleset is the 4.0.5 one with what the Mac
// code does differently (docs/405-findings.md, "Mac 4.0.5 differs"):
//   1. battles: the first Tanker group is a target after Colony Ships and
//      before Satellites (PickTarget @61f86);
//   2. a new technology level is reported by its own name (GetReportString
//      @1507d4, STR# 6270-6274), where Windows prints the next level's;
//   3. ship designs are named from STR# 6210-6216, 15 a class, a human's
//      from the Mac's other random numbers (aSynchRand @17111c);
//   4. the auto play settings put the new colonies-defended value into metal
//      for defence (DoConfigAutoPlayDialog @10440e), where Windows puts the
//      old one;
//   5. a best buddy's star record is copied (BestBuddiesExplore @c4636), not
//      shared by pointer as on Windows: the 405 ruleset already copies, so
//      nothing changes here;
//   6. the welcome report reads "Version 4.0.3" (STR# 6040.1, not updated);
//   7. the computers' sexes and names are drawn with aSynchRand, not the
//      game's random numbers (SetUpComputerPlayers @1424c6);
// and, read for this ruleset:
//   8. CreatePlayer @81c9c draws a year for the colour-monitor joke with the
//      game's random numbers (RND(20, 50) x 100, player +0x5e), one draw
//      Windows hasn't got (the joke itself is the skin's business: below);
//   9. the Ship Types window's Scrap box gives back every ship of the design
//      ordered in the window (BuildDesignShips @f0d8e, case 8: the window's
//      count for the design is zeroed), where Windows gives back one;
//  10. the Master Point List has eleven ranks, "Deputy" and "Gunfighter"
//      apart and "Ho! Champion" from 1,000,000 points (doMasterListDlg
//      @10538e, STR# 6280), where Windows has ten and a format string past
//      1,000,000; the Hall of Fame's dates are month/day/year with the whole
//      year (doHallOfFameDlg @105020: Secs2Date, "%d/%d/%d"); the Hall of
//      Shame's summary says "Loser:" (DITL 4110).
//  12. a game is won on a step where (year - 2010) divides by the years per turn
//      (CheckForWinner @d2150), Windows' where (year - 2000) does (winFrom);
//  11. 48 reports have other words on the Mac (STR# 6040): MAC_WORDS, in English
//      (js/ho4-save.js needs the stored text as Windows has it).
// Interface only (not built here; docs/405-findings.md, "Mac-only
// interface"): the New Game window with Luck in Battles, "Automatically end
// turn for unconnected players" and a time limit; the menus; the colour-
// monitor joke (AddEasterEggs @b000c: in that year, on a screen showing fewer
// than 16 colours that could show 256, report 1111).
//
// Labels: CONFIRMED (Name @address) = read in the Mac 4.0.5 decompile (its
// MacsBug name and address in the layout of tools/decompile/cw68k.py, CODE n
// at n x 0x10000), and the strings in its resource fork (tools/extract/rsrc.py).
(function (root) {
'use strict';
const E = typeof module !== 'undefined' ? require('./engine.js') : root.HO;
const W = E.RULESETS['405'];
const { RI } = E;

// ---------- the Mac's other random numbers (aSynchRand @17111c) ----------
// CONFIRMED: aSynchRand(a, b) is a + (r >> 4) mod (b - a + 1), r from a
// generator of its own, apart from the game’s RND @1710d0, so what it draws
// never moves the game's random numbers. The remake keeps it in the game
// (G.rsA), seeded once from the game's state without drawing from it, so a
// game can be played again from its seed.
function aRI(G, a, b) {
  if (G.rsA == null) G.rsA = ((G.rs ^ 0x4d616321) >>> 0) || 1;
  let t = (G.rsA = (G.rsA + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return a + Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * (b - a + 1));
}

// ---------- 7. the computers' sexes and names (SetUpComputerPlayers @1424c6) ----------
// CONFIRMED: after each computer's skill step (RND(1, 100) < 40, the game's
// numbers: rules-405 computerSetup), its sex is aSynchRand(0, 1) x 500 (0 a
// man, 500 a woman). Then, men first and women after, each computer is named
// from the Preferences' list for its sex (STR# 6190 men, 6200 women: the
// same 20 names as Windows' strings 595-634): a place aSynchRand(1, count)
// that no computer before it of that sex has, drawn again when the name is a
// human's (EqualString), cut to 11 letters. (The Preferences' lists also get
// every human's name when a game starts, DoGameSolidificationStuff @d2432,
// so later games may give a computer a past player's name; the remake keeps
// no such list and uses the 20.)
function computerIdentity(G, k, nComp, humans) {
  if (k === 0) {
    const sex = [];
    for (let i = 0; i < nComp; i++) sex.push(aRI(G, 0, 1) === 1);
    const human = new Set((humans || []).map(h => String(h.name || '').toLowerCase()));
    const names = [];
    for (const female of [false, true]) {
      const L = female ? W.femaleNames : W.maleNames, taken = new Set();
      for (let i = 0; i < nComp; i++) {
        if (sex[i] !== female) continue;
        let j, n;
        do {
          do { j = aRI(G, 1, L.length); } while (taken.has(j) && taken.size < L.length);
          n = L[j - 1].slice(0, 11);
        } while (human.has(n.toLowerCase()) && taken.size + 1 < L.length);
        taken.add(j); names[i] = n;
      }
    }
    G._macIds = { sex, names };
  }
  const M = G._macIds, r = { female: M.sex[k], name: M.names[k] };
  if (k === nComp - 1) delete G._macIds;
  return r;
}

// ---------- 2. technology level names (GetReportString @1507d4) ----------
// CONFIRMED: "You now have %s Range Technology (%d)." takes the level's own
// name, GetIndString(STR# 6270 + tech, level): the lists below, read from the
// resource fork (index = level - 1). Windows reads one past.
const TECHNAMES = {
  range: ['1', '2', '3', '4', '5', '6', 'Topping off the Tanks', 'Fusion Pile', 'Magneto-Hydrodynamic Power', 'Allotropic Iron', 'Gravitic Battery', 'Quantum Energy Storage', 'Singularity', 'Plasma Siphon', 'Muon Ladder', 'There and Back', 'Quark Grinder', 'Pulsar Radiant', 'Anti-Matter', 'Star Harness'],
  speed: ['1', 'Solar Sail', 'Ion Rocket', 'Gravitic Slingshot', 'Fusion Dump Drive', 'Relativity Drive', 'Trans-Light', 'Hyperspace', 'Rift Drive', 'Hawking Propulsion System', 'Hyper-Rift Drive', 'PowerPC™', 'Trans-Rift Hyper Drive', 'Hawking Trans-Hyper Drive', 'Time Distortion', 'Quantum Continuum', 'Already There', 'Speedy Gonzalez™', 'Teleportation', 'Yesterday Drive'],
  weapons: ['1', '2', 'Mass Driver Cannon', 'Laser 20', 'Turbolaser', 'Maser', 'Gamma-Ray Laser', 'Spectrum Cannon', 'Energy Ball', 'Nuclear Magnetic Resonance', 'Phase Disruption', 'Focused Quark Beam', 'Hard Pixel', 'Tachyon Cannon', '+5 Rustproof Vorpal', 'Hyperspace Pulse', 'Delta Particle Stream', 'Neutron Compression', 'Nova Cannon', 'Galactic Disruption', 'Advanced Space-Time Annihilation'],
  shields: ['1', '2', 'Armored Hull', 'Mass Repulser', 'Energy Dispersion', 'Deflector', 'Energy Bonded Armor', 'Anti-Energy', 'Quark Shell', 'Delta Wave', 'Energy Injestor', 'Refractor Field', 'Holographic Decoy', 'Stasis Flicker', 'Conversion Field', 'Tao Wave', 'Gluon Armor', 'Hide behind a big rock', '+5 Blessed Plate Mail', 'Displacer Field'],
  mini: ['Integrated Circuit', 'Integrated Chip', 'Large Scale Integration', 'VLSI', 'Wonkavision', 'Ultra-microscopic', 'Nanoscopic', 'Advanced Nanoscopic', 'Really Amazingly Small', 'Yellow Polka Dot Bikini', 'Sub-Atomic', 'Partial Lepton', 'Quark', 'Sub-Quark', 'Micro-Quark', 'Nano-Quark', 'Advanced Nano-Quark', 'Bikini Again (Thought it was funny)', 'Quantum Superstring', 'Sub-Quantum Superstring'],
};
const techName = (k, L) => TECHNAMES[k][L - 1];

// ---------- 3. ship design names (GiveTypeCoolName @73886, STR# 6210-6216) ----------
// CONFIRMED: a class's list is STR# 6210 + class, 15 names each, copied to the
// Preferences (where a name a human types into the design window is added to
// its class's list, AddNewTypeNameToPrefs; the remake keeps no such list). A
// computer's design, and every starting one, takes a place RND(1, 15), the
// game's numbers (rules-405 newDesign, reading these lists); a human's in the
// design window a place in the whole list from aSynchRand; then the next
// name no design of the player's has, round the list. A decoy is a Fighter.
const SHIP_NAMES = {
  scout: ['Needle', 'Explorer', 'Looker', 'Columbus', 'Magellan', 'Intrepid', 'Wanderer', 'Rudolph', 'Eagle', 'Sparrow', 'Ranger', 'Whisper', 'Weasel', 'Enterprise', 'De Gama'],
  dread: ['Big Surprise', 'HelliMoon', 'Mass Murder', 'Watch Out!', 'Terror', 'Godzilla', 'Mammoth', 'Tyrannosaurus', 'Galactus', 'Hercules', 'Monster X', 'Nightmare', 'Brontosaurus', 'Destructor', 'Annihilator'],
  fighter: ['Reliant', 'Demon', 'Hurricane', 'Typhoon', 'Slasher', 'Patton', 'Stingray', 'Blaster', 'Talon', 'Serpent', 'Dragon', 'Tornado', 'Wraith', 'Storm', 'Dagger'],
  tanker: ['Chevron', 'Union 76', 'Shell', 'Exxon', 'Texaco', 'Arco', 'Mobil', 'BP', 'Apollo Oil', 'Diesel', 'Rotten Robbie', 'Full Serve', 'Valdez', 'Premium', 'Unleaded'],
  colony: ['Spreader', 'Mother', 'Expander', 'Nina', 'Pinta', 'Santa Maria', 'Stork', 'Freedom', 'People Mover', 'Discover', 'Taurus', 'Minerva', 'Egg', 'Peaceful', 'Hardy'],
  satellite: ['Defender', 'Stopper', 'Protector', 'Eye', 'Armor', 'Shield', 'Peach', 'Washington', 'Gabriel', 'Sun Dog', 'Mercy', 'Vision', 'Pebble', 'Rock', 'Stone'],
  bio: ['Medusa', 'Slither', 'Snake', 'Gobbler', 'Digester', 'Big Stomach', 'Breakfast', 'Lunch', 'Dinner', 'Midnight Snack', 'Rust Monster', 'Gelatinous Cube', 'Compost Pile', 'Disposal', 'Trash Compactor'],
};
SHIP_NAMES.decoy = SHIP_NAMES.fighter;
const designName = (G, p, type) => W.nameFor405(G, p, type, false, (a, b) => aRI(G, a, b));

// ---------- 6. the welcome report (CreatePlayer, STR# 6040) ----------
// CONFIRMED: reports 1000 and 1002 are STR# 6040.1 and 6040.3, "Spaceward
// Ho! Version 4.0.3 by Peter Commons." (never updated: the program's `vers`
// is 4.0.5) and "Artwork by Howard Vives and Bob Van de walle."
// The patch (fix 'welcomeVersion') says 4.0.5.
// With the help messages preference on (prefs +0x86; CreatePlayer @81c9c),
// as on Windows: hint 1, the two credits, hints 2 and 3 (report 24 with 1, 2,
// 3: STR# 6250 "Help Messages" lines 1-3, read by GetIndString, so from 1).
const hintM = (t) => [t, { icon: 'm9049', hint: true }];
const WELCOME = (G) => {
  const credit = [[`Spaceward Ho! Version ${E.fixed(G, 'welcomeVersion') ? '4.0.5' : '4.0.3'} by Peter Commons.`, { icon: 'm9004', sound: 11111 }],
    ['Artwork by Howard Vives and Bob Van de walle.', { icon: 'm9024' }]];
  if (G.opts.hints === false) return credit;
  return [hintM('Click here to make this message go away. Click on the clock to end your turn.'), ...credit,
    hintM('Click and Drag from one star to another to move fleets.'), hintM('Play with the spending bars. Conquer the galaxy. Enjoy.')];
};
// CONFIRMED (DoOneTurn @c0350-c0382, every step): with the preference on,
// report 24 with aSynchRand(4, 30), the interface's numbers, inclusive: STR#
// 6250 lines 4-30, 27 hints (one more than Windows: "Ships with higher Speed
// Tech shoot first."; 31-40 are the demo's).
const HINTS_MAC = ["Ships with higher Speed Tech shoot first.", "A dot by a planet means you have ships in orbit there.", "Good planets look “prettier” than bad planets when you explore them.", "Range is how far your ships can reach.", "Satellites can't move, but they shoot just as well as any other ship.", "There's a limited amount of metal in the game.", "Miniaturization makes ships cost more money, but less metal.", "Radical Tech can have a variety of effects.", "Be careful with your metal--it can easily run out.", "Click and hold for a second to cancel a fleet's movement.", "Build Satellites to protect vulnerable planets.", "Colonize good planets with Colony ships.", "Scout ships have higher Range, but lower Weapons and Shields.", "If your Weapons are higher than the opponent's Shields, you'll do lots of damage.", "If your Shields are higher than the opponents Weapons, he'll barely hurt you.", "Lots of ships can make up for having low Technology.", "You get money every turn.", "Good planets are close to 1.0 G.", "Good planets are close to 72 degrees.", "Each player has a different idea of what a good planet is.", "If a planet is over 2.5 G or below 0.4 G, it will never make a profit.", "Abandon bad planets after you strip-mine them.", "Terraforming improves a planet's temperature.", "Mining takes metal from a planet and puts it into your reserve.", "Ship savings puts money away for shipbuilding.", "Savings generates extra income.", "If you go into debt, part of your income goes to pay interest."];

// ---------- 8. CreatePlayer's extra draw ----------
// CONFIRMED (CreatePlayer @81c9c, after the head start into each technology): the
// year of the colour-monitor joke, RND(20, 50) x 100, kept at player +0x5e
// for AddEasterEggs @b000c (which is the skin's: the remake keeps the year,
// p.colorJoke, and makes no report).
function setupPlayer(G, p, home, start) {
  W.setupPlayer(G, p, home, start);
  p.colorJoke = RI(G, 20, 50) * 100;
}

// ---------- 4. the auto play settings (DoConfigAutoPlayDialog @10440e) ----------
// CONFIRMED (@10440e on OK): aggressiveness (+0x718) and colonies defended
// (+0x704) as set, and metal for defence (+0x706) the NEW colonies defended.
// (With no set it only gives the values the window opens with; the human's
// auto play record is made if need be, as in js/rules-405.js.)
function autoPlaySettings(G, p, set) {
  const ai = E.aiOf(G).autoplayAI(G, p);
  if (!set) return { aggr: ai.aggr, colDef: ai.colDef };
  ai.aggr = set.aggr; ai.colDef = set.colDef; ai.metalDef = set.colDef;
}

// ---------- 10. the Hall of Fame, Hall of Shame and Master Point List ----------
// CONFIRMED (doMasterListDlg @10538e): the rank is STR# 6280's entry 1-11 by
// points: under 1,000; 2,500; 5,000; 10,000; 25,000; 50,000; 100,000;
// 250,000; 500,000; 1,000,000; and from 1,000,000 "Ho! Champion".
const RANKS = [['Red-neck', 0], ['Bow-legs', 1000], ['Cowpoke', 2500], ['Deputy', 5000], ['Gunfighter', 10000], ['Town Sheriff', 25000],
  ['Federal Marshall', 50000], ['Lone Ranger', 100000], ['QuickDraw™ McGraw', 250000], ['Best in the West', 500000], ['Ho! Champion', 1000000]];
const rank = (pts) => { let r = RANKS[0][0]; for (const [n, at] of RANKS) if (pts >= at) r = n; return r; };
// CONFIRMED (doHallOfFameDlg @105020, doDetailsDlg @1057e4): Secs2Date and
// "%d/%d/%d" of the month, the day and the whole year
const date = (t) => { const d = new Date(t * 1000); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`; };
const hall = Object.assign({}, W.hall, { rank, date, loser: () => 'Loser:' });

// ---------- the unofficial 4.0.5.1 patch (docs/fixes.md, "Mac 4.0.5") ----------
// 4.0.5's list without the Windows build's own slips: the Ship Types
// window's refund, the rank past 1,000,000 points, the Hall of Fame's year,
// the missing colon and the technology names are right on the Mac (above).
const MAC_SLIPS = ['earlySave', 'poorestOut', 'designs30', 'refuelCheck', 'scrapRange', 'star0', 'keptStarNames', 'translations', 'iosFillings'];
const FIXES = W.fixes.filter(f => MAC_SLIPS.includes(f.id)).concat([
    { id: 'crossHistory', title: 'A game from the other system keeps its battles and graphs',
      text: 'The Mac’s 4.0.5 opened a game saved by Windows’ 4.0.5, but not its History file, which has its numbers the other way round, so it began an empty one: the earlier battles couldn’t be reviewed, or a later battle came up in their place, and Graph History started again. The patch reads the History file too.' },
  // (Jake, 20 Nov 2026: RecalcFleetsAtNewStar @110644 takes the star's first fleet, often a satellite; js/skins/mac12/ui.js fleetBox301)
  { id: 'firstShip', title: 'Choosing a star selects a ship, not its satellite',
    text: 'Choosing a star selected the first fleet in its list, often a satellite, which can’t move, so it took another click to get a ship that could. The patch selects a ship first: a Scout, then a Fighter, Dreadnought, Tanker or Colony Ship, the satellite last. A click on a fleet’s row still selects that fleet.' },
  // (Jake, 24 Dec 2026: JoinCurrentGame @143b32, CheckOnAutoplay @14114a; Windows' 4.0.5 opens every game with it off)
  { id: 'autoOpens', title: 'A game saved on Auto Play waits for you',
    text: 'A game saved while Auto Play was on started playing again as soon as you opened it, once its reports had gone by. The patch opens the Auto Play window first, as you left it: OK plays on, or you can choose to play your own turns.' },
  // (KeyInMessageWindow @130762: TEKey with no scrolling; seen in the running 4.0.5, 25 Dec 2026)
  { id: 'chatField', title: 'The Chat Window shows all that you type',
    text: 'The Chat Window’s field has two rows, and what was typed past them went on out of sight below, up to 240 characters. The patch keeps the row you’re typing in view.' },
  { id: 'welcomeVersion', title: 'The welcome report gives the right version',
    text: 'The first report of a game said “Spaceward Ho! Version 4.0.3”: the string was never updated for 4.0.5. The patch says 4.0.5.' },
]);

// ---------- 11. the reports' own words (GetReportString @1507d4, STR# 6040) ----------
// CONFIRMED: Windows and the Mac each have their table (SPACEHO.EXE strings 931-1076, STR# 6040.1-.146: the same reports in the same order), and
// these read differently: curly quotes, one space after a full stop, and each one's slips. The game keeps the report in Windows' words, as js/rules-405.js
// writes it (what the translations and js/ho4-save.js know it by), and shows it in the Mac's (engine.js reword), in English. The technology that
// "just jumped" has the short name of the Technology window's list (DAT_00efd64a, 9 bytes each, STR# 6100.5-.9).
const MAC_WORDS = [
  ['%s destroyed your colony at %s.  You lost %d of your ships. %s lost %d.  You lost %s people.', '%s destroyed your colony at %s. You lost %d of your ships. %s lost %d. You lost %s people.'],
  ['Year %d.', 'Year %d:'],
  ['You are not supporting %s enough.  The people revolted and now belong to %s', 'You are not supporting %s enough. The people have revolted and now belong to %s'],
  ['A volcanic eruption at %s has drastically warmed the temperature to %s.', 'A volcanic eruption at %s has drastically warmed the temperature to %s!'],
  ['Your "%s" ship type has been scrapped. %d of this type scrapped for %s metal.', 'Your “%s” ship type has been scrapped. %d of this type scrapped for %s metal.'],
  ['%s\'s fleet of %s has arrived at %s.', '%s’s fleet of %s has arrived at %s.'],
  ['%s\'s fleet of biologicals has eaten %s people while refueling at %s.', '%s’s fleet of biologicals has eaten %s people while refueling at %s.'],
  ['It\'s a baby boom! The population at %s has started growing quickly.', 'It’s a baby boom! The population at %s has started growing quickly.'],
  ['%s\'s population growth rate has slowed.', '%s’s population growth rate has slowed.'],
  ['%s has explored %s. Gravity: %d.%2.2dG.  Temp: %s.  Metal: %s.', '%s has explored %s. Gravity: %d.%2.2dG. Temp: %s. Metal: %s.'],
  ['You won a battle at %s.  You lost %d of your ships.  %s lost %d.', 'You won a battle at %s. You lost %d of your ships. %s lost %d.'],
  ['You lost a battle at %s.  You lost %d of your ships.  %s lost %d.', 'You lost a battle at %s. You lost %d of your ships. %s lost %d.'],
  ['%s survived an enemy attack from %s.  You lost %d of your ships.  %s lost %d.  You lost %s people.', '%s survived an enemy attack from %s. You lost %d of your ships. %s lost %d. You lost %s people.'],
  ['Wow! You seem to be doing really well!  Congratulations!', 'Wow! You seem to be doing really well! Congratulations!'],
  ['Oh no!  %s people were killed when a heavy meteor shower hit %s.', 'Oh no! %s people were killed when a heavy meteor shower hit %s.'],
  ['Congratulations!  You won the game.  Game difficulty rating was %d.', 'Congratulations! You won the game. Game difficulty rating was %d.'],
  ['Oh, no!  All the metal on %s has suddenly disappeared.', 'Oh, no! All the metal on %s has suddenly disappeared.'],
  ['Uh-oh!  %s has started growing and is turning bright red in hue!', 'Uh-oh! %s has started growing and is turning bright red in hue!'],
  ['%s has just gone supernova.  The planet has been obliterated.', '%s has just gone supernova. The planet has been obliterated.'],
  ['Eeek!  A nasty computer bug has broken into your game and started wreaking havok!', 'Eeek! A nasty computer bug has broken into your game and started wreaking havoc!'],
  ['You alliance with %s is gone.', 'Your alliance with %s is gone.'],
  ['%s no longer wants to be your best buddy.  He just wants to be allies.', '%s no longer wants to be your best buddy. He just wants to be allies.'],
  ['You no longer want to be best buddies with %s.  You just want to be allies.', 'You no longer want to be best buddies with with %s. You just want to be allies.'],
  ['You best buddy relationship with %s is gone.  You\'re only allies now.', 'Your best buddy relationship with %s is gone. You\'re only allies now.'],
  ['%s has just surrendered', '%s has just surrendered.'],
  ['Your ship technicians have designed a set of new ship types with no development cost.', 'Your ship technicians have designed a set of new ships with no development cost.'],
  ['Your ship technicians have designed a decoy ship.  It\'s really weak, but it looks menacing and can help keep your allies in line!', 'Your ship technicians have designed a decoy ship. It\'s really weak, but it looks menacing and can help keep your allies in line!'],
  ['Your mad scientists have created a space monster ship!  It\'s not too powerful, but it doesn\'t cost any metal!', 'Your mad scientists have created a space monster ship! It\'s not too powerful, but it doesn\'t cost any metal!'],
  ['Your scientists apologize, but they seem to be having "hardware problems."', 'Your scientists apologize, but they seem to be having “hardware problems.”'],
  ['Your scientists realize you already are running in color shrug, and go back off to work.', 'Your scientists realize you already are running in color, shrug, and go back off to work.'],
  ['Your archaeologists have found ancient scientific documents from a lost civilization.  you can now mine more efficiently.', 'Your archaeologists have found ancient scientific documents from a lost civilization. You can now mine more efficiently.'],
  ['Your sociologists have discovered how to safely increase the maximum population of your planets.', 'Your sociologists have discovered how to safely increase the maximum population of your planets!'],
  ['Your military training program has improved.  Your generals are now smarter.', 'Your military training program has improved. Your generals are now smarter.'],
  ['You have improved your recycling program.  You can now get more metal from scrapped ships.', 'You have improved your recycling program. You can now get more metal from scrapped ships.'],
  ['You have found a wealth of precious metals and have increased your savings by %s.', 'You have found a wealth of precious metals and have increased your savings by $%s'],
  ['Warning!  Ship money is being used to support %s.', 'Warning! Ship money is being used to support %s.'],
  ['Warning!  After supporting your planets and paying your interest, you have no money to spend!', 'Warning! After supporting your planets and paying your interest, you have no money to spend!'],
  ['Uh-oh!  Having to borrow more ship money to pay all your interest!', 'Uh-oh! Having to borrow more ship money to pay all your interest!'],
  ['You don\'t have enough money!  You\'re neglecting your planets!  Global  warming is taking place.', 'You don’t have enough money! You’re neglecting your planets! Global warming is taking place!'],
  ['Due to a lack of funds, one of your fleets can\'t be maintained.  It is being scrapped.', 'Due to a lack of funds, one of your fleets can’t be maintained. It is being scrapped.'],
  ['Oh No!  It\'s armageddon!', 'Oh No! It’s armageddon!'],
  ['Hmm!  The armageddon device was activated, but there wasn\'t enough mass in the galaxy to get it to work.', 'Hmm! The armadeddon device was activated, but there wasn\'t enough mass in the galaxy to get it to work…'],
  ['The armageddon device has caused half of the stars to supernova', 'The armageddon device has caused half of the stars to supernova!'],
  ['%s\'s armageddon device has just been turned on!', '%s’s armageddon device has just been turned on!'],
  ['Whew!  %s\'s armageddon device was just turned off.', 'Whew! %s’s armageddon device was just turned off.'],
  ['Congratulations, %s!   Your population now exceeds %s!', 'Congratulations, %s! Your population now exceeds %s!'],
  ['Oh no!  The Valdez has sprung a leak!  The ecology on %s is in shambles!  The citizens are suing you for negligence for twice your net worth!', 'Oh no! The Valdez has sprung a leak! The ecology on %s is in shambles! The citizens are suing you for negligence for twice your net worth!'],
  ['Your Miniaturization technology just jumped to %d.', 'Your Mini technology just jumped to %d.'],
].map(([a, b]) => [new RegExp('^' + a.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/%d\\\.%2\\\.2d|%[sd]/g, '(.+?)') + '$'), b.replace(/%d\.%2\.2d|%[sd]/g, '\0')]);
function reword(G, text, lang) {
  if (lang !== 'en' || typeof text !== 'string') return null;
  for (const [re, to] of MAC_WORDS) { const m = re.exec(text); if (m) { let i = 1; return to.replace(/\0/g, () => m[i++]); } }
  return null;
}

// Mac 4.0.5 plays 4.0.5's game (js/rules-405.js), with the differences above
E.registerRules('mac405', Object.assign({}, W, {
  login: Object.assign({}, W.login, { fold: true, prefs: null, wrong: 'Sorry, but that is not the correct password for “%s”. Please try again.', empty: 'Please enter your name and an optional password in the spaces provided.' }), // (CheckPassword @1440d4: EqualString, capitals and accents the same)
  reword,
  boxBeforeReport: true, // GoToNextAnnouncement @152184: DoMessageAction, then the bubble and its sound
  // CONFIRMED (InitStarsList and the preferences' 'Stup' 1000, +0x8e = 2): the Mac keeps the Sort By choice; Windows' new game sets it back
  satellitesLast: true, // (NewFleet @f000c: js/rules-405.js fleetList)
  exploredList: Object.assign({}, W.exploredList, { sortReset: false }),
  // Armageddon's own buttons, [item 1, item 2] of ALRT 3240-3244 and 3250-3255 (the DITLs of 4.0.1's and 4.0.5's resource forks, the same as 3.0.1's, byte for byte; it had
  // been OK and Cancel at the second question too: 25 Dec 2026. Windows 4.0.5 answers both with OK: js/rules-405.js armageddonAsk)
  armageddonButtons: [
    [['OK', 'Cancel'], ['OK', 'Cancel'], ['OK', 'Cancel'], ['OK', 'Cancel'], ['OK', 'Cancel']],
    [['Party Pooper', 'Abort'], ['Not Unsure?', 'Unsure?'], ['Power', 'Cancel'], ['Yeah', 'Abort'], ['Go For It!', 'Maybe Not'], ['That’s It!', 'Never mind']]],
  // CONFIRMED (GiveTurnEndedWarning @171f80 and its callers): the Mac beeps at the first two refusals and shows STR# 6180.25 at
  // the third (StandardAlert), the count starting again; it checks the budget bars (DoHBarClick @514e2), the research window
  // (ClickInTechWin @18025a), the planet's gauge (ClickVSliderControl @110180), a fleet's path (FollowPathDrag @110dca), Organize
  // Fleets and Scrap (DoShipsMenu @83802, items 4 and 5), and Dip Into Savings, Abandon Planet, Alliances, Give, Surrender, Send
  // Message and Armageddon (DoGalaxyMenu @838c0, items 6, 7, 9-12, 14); not End Turn
  turnEnded: { how: 'beep2', text: 'Sorry, but you have already ended your turn. Although you can look at information, no changes can be made until next turn.',
    acts: ['budget', 'tech', 'gauge', 'route', 'organize', 'scrap', 'dip', 'evacuate', 'alliances', 'give', 'surrender', 'message', 'armageddon'] },
  // CONFIRMED (MakeFleetDescription @f0c26: the description cut at 39 characters, @f0d50); another player's fleet at a star
  // (RecalcFleetsAtNewStar @110644): "%.*s’s %.*s" (STR# 6170.36), the owner's name and the description as the others see it (the
  // decoy a Fighter: MakeFleetDescription's flag 0), in a 64-byte Pascal slot (63 characters at most)
  fleetDesc: W.fleetDescAt(39),
  otherFleetRow: (G, f) => { const d = E.fleetDesigns(G, f), P = G.players[f.owner]; if (d.length !== 1) return null; return `${P ? P.name : ''}’s ${W.fleetDescAt(39, false)(G, f, d[0], E.fleetCount(f))}`.slice(0, 63); },
  // CONFIRMED (ComparePlayers @10078c, GetComparisonValue @1009b2, DLOG/DITL 6050 "Compare Players" 478 x 292, STR# 6140.5, .7, .9): the Mac's own
  // window for 4.0.5's Compare Players, laid out as 3.0.1's; the year 2000 says "Sorry, no comparisons in the year 2000." (STR# 6140.5, though the first
  // comparison is in 2010), a player out "You were elminated in %d." (.9, misspelt) with the galaxy's year for state 1, else the year kept
  // (seats: the skills list's rows by the players' numbers, InitSkillsList's galaxy +0x318, which are their pictures' too; js/skins/classic/ui.js openSkills)
  compare: Object.assign({}, W.compare, { units: [1, 1], deflate: null, order: null, seats: true,
    layout: { w: 478, h: 292, title: [13, 2, 454, 19], chart: [13, 26, 455, 225], skills: [290, 260, 87, 20], ok: [400, 260, 58, 20] },
    texts: { none: 'Sorry, no comparisons in the year 2000.', out: 'You were elminated in %d.', ranks: 'Your rankings among the %d remaining players in %d:' },
    skillsLayout: { w: 377, h: 294, title: [13, 2, 286, 20], list: [13, 26, 350, 226], label: [13, 260, 155, 19], iq: [169, 260, 97, 20], ok: [277, 262, 82, 20] } }), // (DITL 6100)
  // CONFIRMED (doPreferencesDialog @1045fe: SetCtlMin 1, SetCtlMax 12 for the Polling Time, in seconds)
  options: Object.assign({}, W.options, { poll: Object.assign({}, W.options.poll, { max: 12 }) }),
  // CONFIRMED (DrawIncomeRect @113340: LongToNiceShortString of the interest, STR# 6070.10 "(Int: $%s)")
  interestRow: (n, cur) => '(Int: ' + cur + E.niceShort(n) + ')',
  // the colour-monitor joke on a black-and-white skin, in p.colorJoke's year (AddEasterEggs @b000c, string 1111; engine.js endTurn)
  colorMonitorBW: { text: 'Your scientists have discovered how to turn your monitor from black and white to color!', icon: 'm9039' },
  // CONFIRMED (DITL 6080 item 15, the option word's bit 8; DrawIconRect
  // @11537c, CheckOnAutoplay @14114a): "Automatically end turn for
  // unconnected players" counts a player whose machine isn't connected as
  // done. Shown in the New Game window as the Mac had it; with no network
  // play nobody is ever unconnected, so it changes nothing (G.opts.autoEnd).
  autoEndBox: 'Automatically end turn for unconnected players',
  // CONFIRMED (MENU 129 "End Turn and Switch Players", DoFileMenu @83602 case
  // 9, ServerEndAroundSwitch @14360a): ends this player's turn if it isn't
  // ended, saves, and opens the game again for the next player on this Mac
  switchPlayers: 'End Turn and Switch Players',
  // the bars' ticks (DrawHBarControl @50a80): ten, 2 pixels high, on the heading strip's rule, following the scale; nothing through the bars
  barGrid: { n: 10, tick: 2, line: false, above: true },
  // CONFIRMED (InitHLogBarAmts @50924, GetHPercBarAmt @50a40, DrawHBarControl
  // @50a80, DoHBarClick @514e2; 'Stup' 1000 "Default Setup" +0x3c = 1, which
  // nothing in the program writes, so no click switches it as in 3.0.1): the
  // budget bars on the log scale; the Technology bars always on it
  // (InitVLogBarAmts @5000c, DoVBarClick @5060c and DrawVBarControl called
  // with 2 by ClickInTechWin @18025a and UpdateTechWin @1800f0). The battle
  // window's words are the Mac's ("…"), DrawOneGroup @6226c
  battlePanel: W.battlePanelMac,
  // CONFIRMED (STR# 6220, 6240, 6170.31/.37/.38, 6040.39-70): the Send
  // Message window (js/rules-405.js canned405) in the Mac's words
  typedChat: E.chat405([['ROFL', 0], ['LOL', 0], [':)', 1], [':-)', 1], [';)', 2], [';-)', 2]], { max: 240 }),
  cannedChat: E.canned405({
    actions: ['I Want', 'You Take', 'I Like', 'I Don’t Like', 'I Own', 'I Need Money', 'I Need Metal', 'Let’s Attack', 'Thank You', 'Sorry', '#!$@*$&@•™!', 'My Stats', 'I Saw', 'Star Stats', 'Text Msg.'],
    prompts: ['Send Message To Who?', 'Saying What?', 'Which Star?', 'When?', 'Who?', 'Where?'],
    groups: [['all', 'Everyone'], ['allies', 'Your Allies', (G) => !!G.opts.alliances], ['buddies', 'Your Buddies', (G) => !!G.opts.alliances && !G.v401]],
    said: ['I want %s.', 'You take %s.', 'I like %p.', 'I hate %p.', 'I own %s.', 'I need money.', 'I need metal.', 'Let’s attack %s.', 'Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I like planets that are %g.', 'I saw %p at %s!', 'Look at %s.']
      .map(t => `%n says, “${t}”`).concat(['', '%n says: %x']),
    told: ['You told %t that you want %s.', 'You told %t that you don’t want %s.', 'You told %t that you like %p.', 'You told %t that you hate %p.', 'You told %t that you own %s.', 'You told %t that you need money.',
      'You told %t that you need metal.', 'You told %t, “Let’s attack %s.”', 'You told %t, “Thank You!”', 'You told %t, “Sorry!”', 'You said “#!$@*$&@•™!” to %t.', 'You told %t what gravity and temperature you prefer.',
      'You told %t you saw %p at %s.', 'You told %t all about %s.', '', 'Your message to %t: %x'],
  }),
  label: 'Mac 4.0.5 (1997)',
  // the New Game window's Version and Edition menus (engine.js editions)
  family: '4.0', edition: { version: '4.0.5', name: 'Mac', platform: 'Mac, System 7 (68k and PowerPC)', year: 1997 }, skins: ['mac4c', 'mac4'],
  // the New Game window lists rulesets by year, then version (engine.js ruleOptions)
  version: '4.0.5', platform: 'Mac', year: 1997,
  // CONFIRMED (PickTarget @61f86-61fee): Colony Ships (class 4), then
  // Tankers (class 3), then Satellites (class 5), then from a random start
  tankerTarget: true,
  techName,
  milesAll: true, // (CheckPlateaux @d1706 adds up every colony; Windows leaves one at star 0 out)
  cost80: true, // (the costs in the 68k's 80-bit numbers: js/rules-405.js cost80)
  shipNames: SHIP_NAMES, designName,
  welcome: WELCOME, hintTexts: HINTS_MAC, winFrom: 2010,
  // CONFIRMED (NameAStar @10244c): 2 to 7 letters (a shorter name is not
  // kept), taken when it is found anywhere in the kept names (the
  // Preferences' STR# 2000) or the star names (STR# 6060), by Munger: a name
  // inside another counts, letter case too; kept at the end of STR# 2000,
  // all of them. The New Game window (doCreateGalaxyDlg @10f5e) takes four in
  // a row from aSynchRand(0, kept - 4) (all when there are four or fewer) and
  // GiveStarsValues @81a0a numbers them one place late as Windows does
  // ("Hope", STR# 6060.191; the patch's 'keptStarNames').
  nameAStar: Object.assign({}, W.nameAStar, { keep: 0, add: null, free: null, pick: 'run', match: 'munger' }),
  // CONFIRMED (DoMessageAction @1523c2 on report 0x432): SimpleOKDialog with
  // DLOG 5050 "You Lose Color" (a screen of 16 colours or more; 5051 "You
  // Lose", PICT 3540, on fewer: the same words), no title, "Unfortunately, you
  // have been eliminated from the game…" over PICT 3040 and "Oh, well…"; then
  // AddToHall (the Hall of Shame), MarkEndGameDone and, with every human out,
  // ExploreEverything
  youLost: { text: 'Unfortunately, you have been eliminated from the game…', ok: 'Oh, well…', title: '', align: 'center' },
  // CONFIRMED (DoMessageAction on the win report; DLOG/DITL 5040 "You Won",
  // 5041 on fewer than 16 colours: PICT 3030 / 3530, the same words): no
  // title, "Congratulations! You have conquered the galaxy!" and OK; then Name
  // a Star
  youWon: { text: 'Congratulations! You have conquered the galaxy!', ok: 'OK', title: '', align: 'center' },
  // CONFIRMED (DoGiveThingsDlg @103a70, DLOG/DITL 6120 as 3.0.1's,
  // InitGTPlayerList @103d94, SetCellsToPlayers @10188c): Windows' window
  // (js/rules-405.js) in the Mac's list, cells of 45 x 45, the last one given
  // to (+100) picked (GetCellForPlayer), STR# 6140.10 at three gifts
  giveWindow: Object.assign({}, W.giveWindow, { cell: 45 }),
  computerIdentity,
  setupPlayer,
  autoOpens: (G, p) => p.auto ? 'computer' : null, // (a saved game's Auto Play goes on as it opens: JoinCurrentGame @143b32)
  // CONFIRMED: neither end switches Auto Play off (only IdleTheHo @1a1548, for "until something interesting happens", and the window write -$260a), but once anybody has won
  // (the header's +0xc) the reports no longer turn by themselves (@1a14bc-1a14c0); the turn still ends by itself when they are read (CheckOnAutoplay @14114a)
  autoEnds: { win: 'waits', lost: 'plays' },
  keepsSort: () => true, // (EndTurnMenuCall @e0920, 4.0.1's the same: every End Turn writes the player, the sorted planet list too; js/rules-301.js openPlayer)
  autoPlaySettings,
  scrapTypeRefundOne: false,
  RANKS, hall,
  fixes: FIXES, battleGone: 'Sorry but the battle information for that battle is no longer available. It isn\'t in your game history file.',
  patchVersion: null, // 4.0.5.1
}));
})(this);
