// Spaceward Ho! web remake — the "Mac 2.0.1" ruleset.
//
// Spaceward Ho! 2.0.1 for the Macintosh (Delta Tao, 1992; 68k, `vers`
// "2.0.1") is Delta Tao's own build of the version the "DOS 2.0" ruleset
// plays (js/rules-dos.js, the Windows 3.1 program WINHO.EXE, itself a 2.0.1
// build). Its resource fork keeps the MacsBug names, and every rule routine
// of the Windows program has its Mac namesake doing the same thing
// (docs/dos-findings.md, "Mac 2.0.1: the same version, with routine names";
// docs/coverage-20.md gives each Windows routine its Mac name). So this
// ruleset is the DOS 2.0 one with what the Mac code does differently
// (docs/dos-findings.md, "Mac 2.0.1 differs"):
//   - Organize Fleets gives every fleet of the design the least fuel used
//     and leaves the orders alone, as 1.2 (OrganizeFleets @1137e6);
//   - the computers' attack rating is worked out in 32 bits, so it never
//     wraps (CalcShipCosts @114c9a-114d1a);
//   - the meteor report's stale name: a player number of 20 or more (or
//     below 0) reads past the game's header without a fault, so a garbage
//     name (GetReportString @130adc), which the remake can't know;
//   - its own unofficial patch list (2.0.1.1), without the Windows build's
//     own slips.
// No difference that touches play:
//   - report records of 0x32 bytes, not 0x31 (AddNewMessage @130fba): the
//     same fields and the same 50-record list, dropping to 40 the same way,
//     so the stale name comes from the same report;
//   - a losing colony's least share in SANE floating point
//     (ComputeMinPercent @c22b2), the same results for any money the game
//     reaches;
// and two of the interface, for a skin (not built here):
//   - the default sound is the system beep (PlaySound @12636, SysBeep): the
//     Mac program has 13 sounds, 2000-7000, and no 1000 (the Windows click);
//   - a Force End Turn command (ForceEndTurn @122382, box 3210) calls
//     MarkAllPlayersDone @101616; Windows forces the turn from the End Turn
//     box instead.
//
// Labels: CONFIRMED (Name @address) = read in the Mac 2.0.1 decompile (its
// MacsBug name and address in the layout of tools/decompile/mac68k.py,
// segment n at n x 0x10000).
(function (root) {
'use strict';
const E = typeof module !== 'undefined' ? require('./engine.js') : root.HO;
const D = E.RULESETS.dos, R12 = E.RULESETS['12'];

// ---------- Organize Fleets (OrganizeFleets @1137e6) ----------
// CONFIRMED: its set-up loop finds the least fuel used (fleet +4, from 100)
// among the fleets of the design at the star; on OK (@113cf4-113dd8) each of
// those fleets, in list order, takes the next pile: its count (+2) and that
// least fuel used (+4) are written and nothing else, so its orders (next
// stop, destination, route) are kept; a fleet left without a pile is removed
// (RemoveFleet), and each extra pile is a new fleet (NewFleet @110004, loaded
// with colonists for Colony Ships) given the same fuel used. This is 1.2's
// OrganizeFleets @113896, instruction for instruction (js/rules-12.js
// organized12, canMerge12).

// ---------- the computers' attack rating (CalcShipCosts @114c9a-114d1a) ----------
// CONFIRMED: max(hp / 50 x W^2, W^2 x WPNRAT(W) x (5W + 20) / 300), the
// second term with LMUL @104b4 and LDIV @104dc, so it never wraps round as
// the Windows build's 16-bit one does: 1.2's (js/rules-12.js att12).

// ---------- the meteor report's stale name (GetReportString @130adc) ----------
// CONFIRMED: case 1009 ("%s destroyed your colony at %s.") reads the record's
// first spare word (+8) with ext.l, so as a signed number w, and prints the
// Pascal string at the game header + 0x16 + 16 x w (@130b00-130b20, the header
// pointer at A5 - 0x1be). The meteor report (ComputeIncomeAndPopulation)
// passes no spare bytes, so w is what the record held before, as in Windows
// (rules-dos addLog20: AddNewMessage @130fba drops 50 records to 40 the same
// way and copies spare bytes only when given). For 0 <= w < 20 it is that
// player's name. Otherwise it reads outside the names: from 20 the rest of
// the 1,562-byte header and then whatever follows it in memory, below 0
// whatever precedes it. A 68k Mac has no memory protection, so 2.0.1 prints
// whatever bytes are there (Windows, with its 16-bit offset, wraps instead
// and faults past the header). Those bytes can't be known, so the remake
// names no one there, as it does for Windows. (The Mac stores a label's
// first two letters high byte first, where Windows stores them low byte
// first; letters make a word of 0x2000 or more either way, so it makes no
// difference which name shows. Where Windows also finds a name, for w of
// 4,096 + i and the like, the Mac finds garbage.)
function staleName(G, w) {
  const s = ((w & 0xffff) ^ 0x8000) - 0x8000;
  if (s >= 0 && s < 20) { const q = G.players[G.order20 ? G.order20.indexOf(s) : s]; return q ? q.name : ''; } // (order20: the program's numbers, in a game from its file)
  return '';
}

// ---------- the unofficial 2.0.1.1 patch (docs/fixes.md, "Mac 2.0.1") ----------
// 2.0's list (rules-dos FIXES20) without the Windows build's own slips: the
// average fuel counted over at most 11 fleets ('orgFuelCount') and the
// attack rating in 16 bits ('attack16') are not in the Mac code, nor the DOS
// program's Yes/No box keys ('yesNoKeys').
const SCRAP_LIMBO_MAC = 'A fleet marked for scrapping while it was in hyperspace was reported “at” the star before the first one, which is part of the galaxy’s header: one stray character (the letter of the 18th home slot’s star number, or none), and no metal unless the 8th home slot’s star number happened to be yours. The patch reports it “at hyperspace” with no metal, as 3.0.1 does.';
const FIXES = D.fixes.filter(f => f.id !== 'orgFuelCount' && f.id !== 'attack16' && f.id !== 'yesNoKeys' && f.id !== 'manualTypos' && f.id !== 'okFive').map(f => f.id === 'scrapLimbo' ? Object.assign({}, f, { text: SCRAP_LIMBO_MAC }) : f.id !== 'meteorReport' ? f
  : Object.assign({}, f, { text: 'A colony wiped out by a meteor shower was reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind, or reading a name out of whatever memory lay past the game’s own data. The patch reports “A meteor shower destroyed your colony at …”.' })).concat([
  // ListAllFleets @1121b4 (13 Dec 2026): the Mac's own slip, the interface's (js/skins/mac12/ui.js, fleetsStatus)
  { id: 'goToFleet', title: 'Go To Fleet goes to the chosen fleet',
    text: 'List All Fleets’ Go To Fleet took the chosen row’s number as the fleet’s place among all your fleets, so a satellite before the fleet, or a stuck fleet (listed last), sent it to another fleet’s star, and it could show a fleet from somewhere else. The patch goes to the chosen fleet, as 1.2 does.' },
]);

// Mac 2.0.1 plays 2.0's turn (js/rules-dos.js), with the differences above
const FLEET201 = D.fleetDesc20At({}); // (MakeFleetDescription @110e28: the name and class whole, Pascal strings; the result cut at 40)
E.registerRules('mac20', Object.assign({}, D, {
  duelSeed: 'mac', // (as 1.2's: rules-dos battle)
  leftNames: true, // (a scrapped type's name counts for the next new one: js/engine.js leaveName)
  computerReports: true, // (every player's list: rules-dos told20)
  okAfter: { secs: 300 }, // CONFIRMED: a battle's result takes OK by itself after 18000 ticks (DoOneBattle @0d07d0, TIMEDOKMODALFILTER @0f0446)
  // "Please Identify Yourself:" (RegisterOrCreatePlayer @101916): asked when a galaxy is made, and when one is opened in the year 2000 or with more than one person.
  // DoPasswordDlg @1019da: both fields begin empty, 15 letters of a name and 8 of a password (one more plays the click and goes); OK without a name is Cancel.
  // CheckPassword @101bb8 compares with EqualString, capitals and accents the same. ALRT 3010 for a wrong password or a computer's name, 3060 for a name not in the game
  login: { ask: (G, people) => G.year < 2001 || people > 1, name: 15, password: 8, fold: true, blank: true, emptyCancels: true, wrong: 'Sorry, but that is not the correct password for “%s”. Please try again.', empty: '',
    unknown: (G) => ({ say: G.year > 2000 ? ['Sorry, but the name you just typed in doesn’t match any of those in this game. And since the game has  progressed past the year 2000, it’s too late to join…', 'Maybe you typed your name in wrong?']
      : ['Nobody in this game has that name. (In the original one more person could join now; here the people are chosen in the New Game window.)'] }) },
  // CONFIRMED (DoVBarClick @c0446): a drag on a colony's or a research bar goes round while the button is down, moved or not
  // (WaitMouseUp), each time a step from where the last left the bars (rs.dragColonyBar, js/rules-dos.js vbarDrag)
  vbarPoll: true,
  fleetDesc: FLEET201.fleetDesc, shipsDesc: FLEET201.shipsDesc,
  // Mac 2.0.1's own words for report 1017 (its STR# 1000.18, as 1.2's English, rules-12): curly quotes, not the DOS's `'
  scrapTypeReport: R12.scrapTypeReport,
  // CONFIRMED (ComparePlayers @1208d4 and its item proc @120b0a, DLOG/DITL 6050, DITL 6100, STR# 1008 and 1020): the Windows 2.0 code on the Mac. The
  // dialog is 486 x 296; the chart item (13, 26) 455 x 225 holds the axes 50 pixels in from its left and 14 from its bottom, with the labels inside; the
  // titles are STR# 1020.5, .18, .19, .20 (".20" is misspelt "elminated"); every row's icon is your own colony's, 1000 + the player's icon number.
  compare: Object.assign({}, D.compare, { seats: true, style: 'mac', units: [1, 1],
    layout: { w: 486, h: 296, title: [13, 2, 454, 19], chart: [13, 26, 455, 225], skills: [243, 264, 87, 20], ok: [364, 264, 82, 20] },
    texts: Object.assign({}, D.compare.texts, { out: 'You were elminated in %d.' }),
    skillsLayout: { w: 377, h: 294, title: [13, 2, 286, 20], list: [13, 26, 350, 226], label: [13, 260, 155, 19], iq: [169, 260, 97, 20], ok: [277, 262, 82, 20] } }), // (DLOG/DITL 6100 "List Player Skills")
  // Mac 2.0.1's Explored Planets list (InitStarsList @120136): five fields in pixel columns (js/rules-12.js, rules-dos.js exploredList)
  exploredList: Object.assign({}, D.exploredList, { layout: 'mac', dlg: { w: 486, h: 296, title: [13, 2, 178, 21], list: [13, 26, 455, 226], go: [260, 264, 82, 20], ok: [364, 264, 82, 20] } }), // (DLOG / DITL 6040)
  // the Ships menu's item (STR# 1010.9-10) and the panel's line (DrawSelectedFleetInfo)
  scrapWords: Object.assign({}, D.scrapWords, { fleet: ['Scrap Current Fleet', 'Don’t Scrap Current Fleet'], marked: 'Fleet to be scrapped for metal.' }),
  // report 1016 for a fleet scrapped in hyperspace: "star -1" read big-endian
  // (ScrapFleetsAndTypes @a0f76, GetReportString @13082e; rules-dos limboMac20)
  limbo: D.limboMac,
  // the bars' ticks (DrawHBarControl @c091e): ten, 2 pixels high, on the heading strip's rule, following the scale; nothing through the bars
  barGrid: { n: 10, tick: 2, line: false, above: true },
  // the battle window's words are the Mac's (rules-dos battlePanel20: no
  // cut names, "…"); the bars are 2.0's (linear budget bars a click above
  // them switches to the log scale, 'Stup' 1000 +0x2a = 0; log Technology bars)
  battlePanel: D.battlePanelMac,
  battleSounds: true, // HaveGroupShoot @d1746 (the same code as 1.2F's): the sound by the hit's strength, 3003 and the ovals for a ship lost
  // doPollingTimeDialog @1227b4: the slider is set to 1 to 30 seconds (SetCtlMax $1e; CNTL 4060 says 15, the code changes it)
  options: Object.assign({}, D.options, { battleSpeed: Object.assign({}, D.options.battleSpeed, { def: 30, shot: 1 }), poll: Object.assign({}, D.options.poll, { max: 30 }) }),
  // CONFIRMED (DrawPlanetRect, DrawFleetRect, DrawSelectedFleetInfo: the literals 'Owner:', 'No One', 'Info Date:', 'Battle Date:', 'Ships Queued:', 'None.', 'There are no fleets at this planet.' and the A5 world's 'Pop:', 'Temp:', 'Gravity:', 'Metal:', 'Income:'): 1.2's English
  planetInfo: { en: R12.planetInfo.en, fr: R12.planetInfo.fr }, // (there was no French 2.0.1: 1.2F's words for the same lines, 26 Dec 2026)
  // CONFIRMED (the program's strings, the A5 world's text list: 'Current Year:', 'Total Money:', 'Total Income:', 'Reserve Metal:', '(up $%s)', '(interest $%s)', 'Income:', 'Pop:', 'Temp:', 'Gravity:', 'Metal:', 'Terra', 'Mine', 'Ship', 'You have no
  // information about this planet.', 'Uninhabited', 'Unknown'; DrawIncomeRect lists the metal first, then the money, the income and the interest: 1.2's, in 2.0.1's English)
  panelInfo: { order: ['metal', 'savings', 'income', 'interest'], words: { en: { savings: 'Total Money:', income: 'Total Income:', interest: 'Interest', metal: 'Reserve Metal:' } } },
  label: 'Mac 2.0.1 (1992)',
  // the New Game window's Version and Edition menus (engine.js editions)
  family: '2.0', edition: { version: '2.0.1', name: 'Mac', platform: 'Mac, System 6 and 7', year: 1992 }, skins: ['mac2c', 'mac2'],
  // the New Game window lists rulesets by year, then version (engine.js ruleOptions)
  version: '2.0.1', platform: 'Mac', year: 1992,
  canMerge: R12.canMerge, organized: R12.organized,
  shipPower: R12.att12,
  staleName,
  // CONFIRMED (NameAStar @121f20, MarkStarNamed @10173c): 1.2's window: 4 to 7
  // letters, Munger in STR# 2005 and 1003 (rules-12 nameAStar), the name
  // added to STR# 2005 for later galaxies and the game marked named
  // and its own words (DITL 4050)
  nameAStar: Object.assign({}, D.nameAStar, { min: 4, match: 'munger', taken: 'Sorry, there’s already a star named  “%s.” Please pick another name.', // DITL 3340
    hint: '(If you’d rather not name a star, click “OK” with the name blank.)' }),
  // CONFIRMED (DoMessageAction @131538 on report 0x41f, "You have just been
  // eliminated from the game."; @131648): Alert(5050), or 5051 on a screen of
  // fewer than 16 colours, ALRT "You lost...": no title, "Unfortunately, you
  // have been eliminated from the game…" over PICT 3040 (3540) and "Oh,
  // well…" (DITL 5050, 5051: the same words)
  bubbleMore: { en: 'more…' }, // CONFIRMED (DrawAnnounceBubble @13109c, the literal at 131356; the running colour program, 26 Dec 2026). DOS's “--more--” came through until 27 Dec 2026
  youLost: { text: 'Unfortunately, you have been eliminated from the game…', ok: 'Oh, well…', title: '', align: 'center', looks: null },
  // CONFIRMED (the win report's alert, ALRT 5040 "YOU WON!", 5041 on fewer
  // than 16 colours; DITL 5040): no title, "Congratulations! You have
  // conquered the galaxy!" beside PICT 3030 (3530) and OK; then Name a Star
  youWon: { text: 'Congratulations! You have conquered the galaxy!', ok: 'OK', title: '', align: 'center', looks: null },
  // CONFIRMED (FixNextSpendingBar @c1b48, ComputeMaxPercent @c2046,
  // ComputeMinPercent @c22b2: 2.0's Fix Spending, rules-dos fixSpending20,
  // with its lines kept in the code, @c1f6e-c1ff8) and the need rounded to
  // single precision by SANE (FP_X2Z_sgl before the multiply)
  fixSpending: Object.assign({}, D.fixSpending, { single: true, lines: ['You have no spending problems.',
    'You were overspending at %s. The problem has been fixed.', 'You were underspending at %s. The problem has been fixed.', 'You’re abandoning %s.'] }),
  // CONFIRMED (ForceEndTurn @122382, box 3210, MarkAllPlayersDone @101616):
  // the File menu's Force End Turn marks every player done, after asking;
  // the skin offers it in a hot-seat game (the remake's several players)
  forceEndTurn: { ask: '%s, %s of the %s players haven’t finished their turn yet.\n\nDo you really want to force an end of turn, or do you want to wait for them to finish?' },
  fixes: FIXES,
  patchVersion: '2.0.1.1',
}));
})(this);
