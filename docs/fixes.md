# The unofficial patch: an inventory of each version's slips

Every ruleset plays its version exactly as released, bugs and quirks included. The
unofficial patch is a choice at New Game ("Apply the x.y.z.1 patch: fixes for obvious bugs
(not an official release)", `G.opts.patch`) that fixes a version's *obvious* bugs and
nothing else. Its number is the version's own with ".1" added (`HO.patchVersion`), so
"1.2.1", "2.0.1.1" (DOS and Windows, and Mac), "3.0.1.1", "4.0.5.1" (Windows 95, and Mac), "5.0.5.1", Palm "1.0.4.1" and iOS "1.2.9.1". It is not a release of the original
game; it is the remake's own.

This file goes through every slip and quirk listed for each version in
`docs/research-log.md` ("Settled, worth confirming", and the Open entries that are slips)
and in the findings files, and puts each into one of three groups:

- **Obvious bug (fix it)**: the code plainly doesn't do what it meant: a sign error, an
  overflow, stale or uninitialised memory, reading past a table, a crash or an endless
  loop, a wrong variable passed, an off-by-one, a string-format slip, a check that can
  never succeed, a dead branch clearly meant to run, a blank or garbled message.
- **Quirk or design (leave it)**: plausibly intended, or a balance choice.
- **Unclear (leave it, ask the developers)**: the evidence could go either way.

A fix is the smallest change that does what the code evidently meant: what the same
routine does in the next version when a later version fixed it, or else the plain intent.
Never a redesign. When in doubt, an entry is "unclear".

## How it works in the code

- A ruleset lists its fixes: `rs.fixes = [{ id, title, text }]`, with a title and a
  sentence for the player. A ruleset built with `Object.assign` over another sets its own
  list (2.0's isn't inherited by 1.2, 3.0.1 or 4.0.5).
- The rules ask `E.fixed(G, 'id')` (`js/engine.js`): true only when `G.opts.patch` is on
  and the ruleset lists that id. A saved game without `G.opts.patch` plays the version as
  released.
- The quirk lines in `js/version-notes.js` that a fix covers carry `fix: 'id'`; About this
  version says "fixed in the x.y.z.1 patch" beside them, or, in a game with the patch on,
  that this game has them fixed and that the Patch notes (Ho menu, only then) say how.
- The New Game window shows the check box only for rulesets with fixes, with the list of
  fixes folded away below it; the last choice is kept in localStorage "ho5.patch".
- `node tools/test.js <rules> --patch` plays the test games with the patch on.

Phase 1: the fixes for 1.2, 2.0 and 3.0.1. Phase 2: 4.0.5, 5.0.5 and Palm. Every version's
obvious bugs are now fixed in its patch, except those the remake already plays fixed and
those with nothing in the remake to fix (both noted below, with no fix entry);
their entries are below so the list is complete, but their rulesets list no fixes yet.

## Counts

| Version | Obvious bug | Quirk or design | Unclear |
|---|---|---|---|
| Mac 1.2 | 6 | 8 | 2 |
| 2.0 | 18 (11 + `okFive` + the Amiga skin's three + the DOS skin's Yes/No keys + the German "von einem" + the printed manual's two typos in Help) | 5 | 3 |
| Mac 2.0.1 | 9 | 5 | 2 |
| Amiga 2.0 | 19 (2.0's without `attack16` and `yesNoKeys`, + `battleGroups`, `fleetText40`, `pcYear`, `pcName`; with `amigaSkipBattle`, below 10; `manualTypos` too, its Help being the DOS manual) | 5 | 1 |
| Mac 3.0.1 | 6 | 6 | 3 |
| 4.0.5 | 18 fixed (+ 3 the remake already plays fixed, + 6 with nothing in the remake to fix) | 4 | 6 |
| Mac 4.0.5 | 14 fixed (+ 3 the remake already plays fixed, + 1 with nothing in the remake to fix) | 4 | 6 |
| 5.0.5 | 15 (14 + the help book's dead links in Help) | 7 | 7 |
| Palm | 2 (+ 5.0.5's 6) | 5 (+ 5.0.5's) | 2 (+ 5.0.5's) |
| Android 1.2.8 | 1 (+ iOS 1.2.9's) | iOS 1.2.9's | iOS 1.2.9's |
| Gemini's rules (an AI homage) | 2 ("Claude's patch", 20 Dec 2026) | its own design, kept (below) | |

Palm's code is 5.0.5's recompiled, with the same slips; its own entries are counted, and
5.0.5's apply to it as well. The Mac 2.0.1 and Mac 4.0.5 are other editions of 2.0 and
4.0.5 (their own rulesets, `mac20` and `mac405`): each has its own patch list, the
version's slips that are in its own code, without the other edition's.

---

## Translations (the French, German and Turkish wording)

Jake's rule (October 2026, `docs/roadmap.md`, "The translation rule"): a version plays its
official translation as released, slips and all, and the remake's own translations follow the
originals as closely as possible; every correction of official wording is an optional
language update in the patch, never the default. So the patch carries them, in two fixes:

- **`translations`** (Mac 1.2, DOS 2.0, Mac 2.0.1, Mac 3.0.1, Windows and Mac 4.0.5, 5.0.5, Palm, iOS, Android): "The French,
  German and Turkish wording is put right" (German: `de.patch`, `engine.js` `dePatchText`). The tables are `js/lang-remake.js` `fr.patch`, `tr.patch`
  (English line to corrected line, each with its reason as a comment) and `tr.patchWords` (a
  filling); `js/languages.js` lays them over the language as `rs.lang[code].fix.translations`
  (reports, hints, words) wherever a version shows that line, and `engine.js` `inLanguage`
  puts it on when the patch is on and `rs.fixes` lists the id, as it does iOS's `trLostWord`.
  The interface's corrections are the seventh element of a row in `js/ui-text.js` (`{ lang: corrected }`):
  `HOUI.set`'s patch flag, which the game in progress sets (`HO.fixed(G, 'translations')`). The
  record of what changed and why is `docs/proofread-2026-10.md`, "The patch table", and for French
  "The patch for the official French (chunk 5)". French also has `fr.patchWords`, `fr.patchWindows`
  (3.0.1F's window words) and, over every French line the patch shows, `engine.js` `frPatchText`:
  French typography, accents on capitals, the official texts' spelling slips and the patch's ship
  names (Chasseur, Cuirassé, Ravitailleur), in the game and in the interface. 1.2's own French takes
  it as `rs.ownFix`. Where French money is in euros (iOS, Android, 5.0.5, the Palm: `HO.currency`), the patch
  writes the sign after the figure, "1 234 €" and "12,345 M€" (`engine.js` `euroAfter`), where the default
  keeps iOS's "€1,234". Only in a French or Turkish game.
- **`iosFillings`** (iOS and Android with their own wording; 3.0.1, 4.0.5 on Windows and Mac, 5.0.5
  and the Palm with the shared one, `engine.js` `IOS_FILLINGS_FIX`): "Four French and Turkish reports
  put a word where a number goes". The app filled a translated report's blanks in the English
  sentence's order, though French 36 ("You won a battle…") and Turkish 11, 38 and 84 (colony
  destroyed, survived an attack, the supernova's shock wave) take some in another order; the
  shipped games showed a word where a number goes. Played as released by default, and so in
  every version that carries those exact iOS lines (October 2026, by Jake's rule that a version
  shows the same official wording, slips and all, that it would have inherited): French 36 in
  5.0.5 and the Palm; Turkish 11 in 5.0.5 and the Palm; Turkish 38 in 3.0.1, 5.0.5 and the Palm;
  Turkish 84 in 3.0.1, both 4.0.5s, 5.0.5 and the Palm. The patch fills each blank by its meaning
  (`js/languages.js` `BY_PLACE`, `placesFix`); where the translations patch has its own corrected
  line (Turkish 11, 38, 84 in the proofread), that line goes over it. Lines taken from 3.0.1F or
  1.2F, and the remake's adapted lines (3.0.1's and 4.0.5's Turkish 11 and 38, written for
  their own English), follow their own source and are not touched.

---

## Mac 1.2 (patch 1.2.1)

### Obvious bug (fixed in 1.2.1)

1. **`meteorReport`: the blank meteor report.** `ComputeIncomeAndPopulation` (asm a3034)
   sends report 1059 for a colony wiped out by a meteor shower, but STR# 1000 has only
   59 templates (1000-1058), so `GetReportString @130746` reads past the list and prints
   an empty line. *Fix:* the report 2.0 sends for it (1009), with the meteor shower named:
   "A meteor shower destroyed your colony at S." (`js/rules-dos.js` `income20`, kept by
   `js/rules-12.js` `pass2_12`).
2. **`colonyBars32`: the computer's colony bars overflow.** `ResolveSpending @93378`
   works out each part's money × 1,000 in 32 bits (@9363c, @936a4, @936ec), so a part
   over $2,147,483 wraps and the bar comes out wrong. *Fix:* the same rounded-up per mille
   without the overflow (`js/rules-12.js` `setColonyBars12`).
3. **`endTurnSeen`: the End Turn button is invisible on a Mac Plus.** PICT 5500 and 5501 are version 2 pictures whose image is
   a direct-colour pixel map (opcode 0x9A), which only 32-bit QuickDraw draws; `DrawGalaxyMap @c31d6` draws nothing on a Mac
   Plus or SE, while `ClickInGalaxyMap @c5f5e` still ends the turn on a click in its region (Jake's System 6 game, November 2026).
   The remake hides it in the System 6 look (`endTurnUnseenOn` in `js/skins/mac3/ui.js`). *Fix:* it is shown.
4. **`scrapLimbo`: a fleet scrapped in hyperspace is reported at a stray character.**
   `ScrapFleetsAndTypes @a0e02` sends report 1016 with the fleet's star, −1 in
   hyperspace, and `GetReportString`'s case 1016 (@130838) prints star −1's name: the
   galaxy header's bytes from +0x31, the low byte of the 18th player slot's home star and
   then a 0, so one character (none when that star is star 0). (1.2F's French report has
   no metal; the English one shows it only when the 8th slot's home star's number is the
   player's, @a0f9e.) *Fix:* "at hyperspace", no metal, as 3.0.1 (`js/rules-dos.js`
   `scrapMarked20`, `limboMac20`).
5. **`groups21`: a colony defended by all 20 designs loses without a shot.** `CalcOneGroup` @d1324 cuts a
   side's groups at 20, the colony counting as one; a 21st sets the side's count to −1, so `DoOneBattle`'s rounds
   never start and that side loses every ship, the defender its colony too (with at most 20 designs, only a colony
   defended by ships of all 20 makes 21). *Fix (added 14 Dec 2026, Jake: "an edge case that would break the game"):*
   the colony has a place of its own, so the battle is fought (`js/rules-dos.js` `battle`, `tooMany`, `GROUPS21`).
6. **`womenComputers`: the women's names are never used.** 1.2F carries STR# 2000, twenty women's names for
   the computers, and `DoGameSolidificationStuff @a49d6` names a computer from it when the player's gender is a
   woman's, but `CreateNewPlayer` (@101aee) gives every player gender 0 and nothing else writes the field, so the
   list is never used (`docs/12-findings.md`, "Gender"). *Fix* (Jake, 14 Dec 2026: "Women ain't no joke!"; it had
   been a Full Hoedown idea): each computer is a woman half the time by 2.0's rule (`FUN_1050_1ec9`,
   random(0, 1); `js/rules-dos.js` `FEMALE_COMPUTERS`), one draw of the game's numbers a computer, at the same
   place as 2.0's (`engine.js` `newGame`; `js/rules-12.js` `femaleComputers`). The humans keep New Game's Cowboy
   or Cowgirl hat (Jake, 14 Dec 2026; `fixOptions`): 1.2 never asks, its only window asking a name
   (`DoPasswordDlg`), so the hat is the remake's question.
7. **`starve32`: a big colony in debt loses nearly everybody** (24 Dec 2026). `KillUnsupportedStars @a0960`. The people an underfunded colony can still keep are its people times the money it was
   given, over what it needs; the product is taken in 32 bits, so past 2,147,483,647 it wraps and the colony is left with a few thousand, or none, where it could have kept most.
   Seen in the running 1.2F, 2.0.1, DOS 2.0, Windows 2.0 and Amiga 2.1 (274,000 people left as about 15,700). *Fix:* the product isn't cut (`js/rules-dos.js` `economy20`). 1.0 is left without the fault: there is no program of it to say.

### Quirk or design (left as released)

- Organize Fleets gives every fleet of the design the least fuel used (`OrganizeFleets
  @113896`): a rule that changed in every version (2.0 the average, 3.0.1 the most).
- No command to send the messages 1.2 has text for, and none to give up a colony
  (`DecolonizeStar @a3fd4` is called only by the turn): a cut-down pre-release.
- Ship and planet power noted at every star and never read (`NoteShipPowers @a4254`):
  leftover code with no effect on play.
- Players who are out still play their turn (`EndTurn @a0004`), interest and research
  going on; their fleets still fight and an out computer still moves them.
- Novas: the code is there but the style bit 0x10 is never set (`CheckForSupernova
  @a2640`); 2.0 has no novas at all, so leaving them out was the design.
- Report texts with no sender (a revolt, a volcano, metal found, a lost fleet, a nova,
  stolen tech, a forfeit): features not finished, not a slip.
- A terraforming or mining bar spent with no check that the planet still needs it, with
  the overshoot refunded (`TerraformMineStars @a0a9e`); the "never profitable" and "no
  technology money" warnings every turn.
- `ColonizeAndExplore @a3556` doesn't check that the star is nobody's before founding a
  colony: it can't matter (a loaded fleet left standing after the battles can't be at
  someone else's colony).

### Unclear (left; for the developers)

1. **Organize Fleets reloads colony ships.** A new Colony Ship fleet made by Organize
   Fleets comes loaded (`NewFleet @110004`), so splitting an empty colony fleet away from
   your colonies refills part of it. 2.0 does the same; 3.0.1 unloads such a fleet unless
   every fleet there was loaded. A free refill looks unintended, but `NewFleet` loads every
   new colony fleet on purpose (bought ones too).
2. **Underfunded colonies still grow.** `KillUnsupportedStars @a0960` clears the colony
   slot's "no growth" flag (+0x10) every turn and nothing ever sets it, so the growth
   check that reads it never stops a starving colony; 3.0.1 does stop one (+0xe). A dead
   branch, and Mac 2.0.1's named code now confirms the 2.0 reading, but turning it on
   would change the economy a good deal.

---

## 2.0 (patch 2.0.1.1)

The program's own credits read "Version 2.0.1" (string 672), so its patch is 2.0.1.1
(`rs.patchVersion`), not 2.0.1.

### Obvious bug (fixed in 2.0.1.1)

0. **`okFive`: a battle's result goes after 288 seconds** (Jake, 25 Dec 2026). DOS and Windows count the Mac's 18000 ticks as milliseconds / 16 (`docs/dos20-findings.md`, "A battle's result takes OK by itself"), so five minutes come out as
   4 minutes 48. *Fix:* 300 seconds (`rs.okAfter.patched`). Mac 2.0.1 has its five minutes already.
0. **`autoOpens`: a game saved on Auto Play waits for you** (Jake, 24 Dec 2026: "make that universal"; first made for 3.0.1). The player's state is in the saved game, and the program goes on from it as soon as the game is open (seen in DOS 2.0 and Windows 2.0). *Fix:* the Auto Play window opens first, showing the choice; OK plays on; closed without an answer,
   nothing plays by itself (`resumeAuto` in `js/skins/classic/ui.js`; `node tools/autoplay-ask.js`, every look).
1. **`meteorReport`: the stale name in the meteor report.** `FUN_1040_27ee`
   (@1040:2ab3-2acd) sends report 1009, "%s destroyed your colony at %s.", with nothing
   for the first %s; the formatter (`FUN_10c0_0784` @10c0:09b9) prints the name of
   whatever player number the reused report record held (`FUN_10c0_0e20`), and for a
   number of 20 or more reads past the game header (a General Protection Fault).
   *Fix:* the report names the meteor shower: "A meteor shower destroyed your colony at
   S." (`js/rules-dos.js` `income20`).
2. **`orgFuelCount`: Organize Ships counts at most 11 fleets.** ORGFLEETSDLGPROC
   (@10e8:2a7b-2ae6) divides the fleets' total fuel used by their number counted only up
   to 11, though the window makes up to 12 fleets, so with 12 the average comes out too
   high (an off-by-one). *Fix:* divide by the real number (`organized20`).
3. **`attack16`: the computers' attack rating wraps.** `FUN_10f0_05e9`
   (@10f0:079d-0851) works out W² × WPNRAT × (5W + 20) in 16-bit registers, so from about
   Weapons 4 it wraps round and the computers misjudge their warships. Mac 1.2 and 3.0.1
   work it out in 32 bits, and so does Mac 2.0.1, the same version (`CalcShipCosts`
   @114c9a-114d1a): the wrap is the Windows build's 16-bit ints. *Fix:* 32 bits
   (`attack`, through `designCost`).
4. **`colonyBars32`: the computers' colony bars overflow.** `FUN_1020_35f9` (@1020:38da,
   3930, 3974; kept as a word @38fc, 3952, 3996), as 1.2's. *Fix:* no overflow
   (`setColonyBars20`).
5. **`scrapRange`: the wrong number passed as a Range.** ScrapOldFighters
   (`FUN_1020_4582` @1020:468b) passes the fleet's number in the list where the route
   finder (`FUN_1068_03a9`) wants its Range. No effect on play: the colony is within the
   fuel left. The remake's port (`js/ai-12.js` `scrapOldFighters`) already routes by the
   fleet's own Range, so the fix changes nothing in play; it is listed so the patch covers
   every slip found.
6. **`deBattleLines`: two German battle-window lines swapped.** In the German DOS 2.0's
   string table (`HO.PRS`, table 0) 74 reads "Sie wurden sofort besiegt." and 75 "Keine
   Information erlangt.", where the English 74 is "You have no information." and 75 "You
   were destroyed immediately." A translators' slip, kept as shipped in vanilla play. Only
   in a German game (`rs.lang.de.battleLines`, `js/languages.js`); the remake's battle
   window shows neither line today, so the fix is in the data. *Fix:* each line under
   its own id.
7. **`scrapLimbo`: a fleet scrapped in hyperspace is reported "at" nothing.** A marked
   fleet in hyperspace has star −1 (fleet +0xa), and `FUN_1040_0fca` (@1040:117b-11bb)
   sends report 1016 with it as with any star; the report (`FUN_10c0_0784`, case 0x3f8)
   reads star −1's name 0x21 bytes before star 0's, in the galaxy header: +0x31, the high
   byte of the 18th player slot's home star (+0xe + 2 × 17), always 0, so "at  has been
   scrapped" with an empty name. The metal is the ships' metal times star −1's owner
   being you: the header word at +0x1d, 256 × the 9th slot's home star, which is a
   player's number only when that home is star 0, and then only the first player's.
   Deterministic, so vanilla play prints the same (`limbo20`). *Fix:* "at hyperspace",
   no metal, as 3.0.1 (`js/rules-dos.js` `scrapMarked20`).

8. **`amigaTenths`: the Amiga's °C readings.** The Amiga program (German 2.0 and 2.1, and the
   English 2.1) writes a temperature in °C as "%d.%1.1d%cC" with the arguments C, |C| mod 10
   and 0xb0, where C = trunc((trunc(tenths of °F / 10) − 32) × 5 / 9): in the star panel
   (`FUN_00105278`), the explored-stars list (row function @12393a) and the exploring report
   (`FUN_0010ddf6`, type 31, report 600). The "tenths" digit is the whole degrees' last digit
   again (22 reads "22.2°C", 37 "37.7°C", −3 "−3.3°C"), which the Amiga skin shows by default.
   *Fix:* the real tenths of °C, truncated as the program truncates (`js/skins/amiga/ui.js`
   `amigaC`). Only in the Amiga skin (English, German, French and Spanish; Turkish keeps
   iOS's °F).
9. **`amigaChatNames`: the Amiga English's sent-message reports.** The English 2.1 strings 615 to
   619 ("You send a message saying you like %s") have one blank where the German ones have two
   ("an %s: Sie mögen %s"); the program (`FUN_0010ecd8`, types 46 to 50) passes the recipient
   first and the subject second, so the English prints the recipient where the subject belongs
   ("You send a message saying you like Paul" for a message to Paul about Kansas). Shown so by
   default in the Amiga skin's English. *Fix:* 2.0's sentence, "You sent a message to Paul saying
   you like Kansas." (The German is right and is the same in 2.0 and the Amiga.)
10. **`amigaEndTurnEn`: the Amiga English's End Turn button.** The Amiga game was released only in
   German (2.0, 1994); the English 2.1 (build 2.1ge1.05) came from its author much later, with
   the German pictures: `image16.pff` is the same file on both disks, and the 256-colour
   `image256.pff` is the German disk 2's, which the English install also uses (`docs/amiga-21.md`,
   "The author's own discs"). So an English game shows the German button, "Zug Ende / Amiga+Z"
   (picture d5000), by default in the Amiga skin. *Fix:* an English button, "Do Turn / Amiga+Z", with
   the word the Amiga English's own menu uses for the command (string 842), drawn in the Amiga's
   lettering (`tools/skins/amiga_endturn.py`, `sprites/endturn.png`). German is untouched; French,
   Turkish and Spanish (never released for the Amiga) keep the remake's own buttons.
11. **`yesNoKeys`: the Yes/No boxes' keys in the language.** DOSHO.EXE's Yes/No boxes (`FUN_9000_0000`
   types 0 and 1, window procedures `FUN_b000_36f9` and `FUN_b000_3656`) compare the keys y and n
   whatever the language, the German build's too, whose buttons say Ja and Nein; so a German player's
   J does nothing. Played so by default in the DOS skin (a box its caller marks as the program's Yes/No
   box, `markYesNo` in `js/skins/classic/ui.js`). Asked for by Jake (November 2026) rather than a slip of
   the code. *Fix:* Y and N, and also the first letters of the remake's own Yes and No in the page's
   language (`js/ui-text.js`): O/N French, J/N German, E/H Turkish, S/N Spanish. Only in the DOS skin.
12. **`deFleetCase`: "von Ein" in the German reports** (added 8 Dec 2026, at Jake's ask). The German
   DOSHO.EXE's MakeFleetDescription (`FUN_a000_dab3`) has only "Ein %0.15Fs (%d/%d) %0.15Fs" for one
   ship, so the reports that put the fleet after "von" read "Die Flotte von Ein Spatz (1/1) Späher
   erreicht Hamal." (every report with "Flotte von %s"). *Fix:* after "von", "einem" (the
   dative of every class: Späher, Kampfschiff, Kolonieschiff, Satellit); a report that opens with the
   fleet ("Ein Spatz (1/1) Späher auf Sooltar gebaut.") keeps "Ein". Only in a German game
   (`js/languages.js` `dativeAfterVon`; the blank's place in the sentence from `engine.js` `say0`).

13. **`manualTypos`: the printed manual's two typos in Help** (added 13 Dec 2026, at Jake's ask; a fix to Help's text, not to the rules).
   The printed MS-DOS manual that DOS 2.0's Help opens (`assets/manuals/2.0-dos-printed/`) has two typos, found by checking
   every word against Jake's scans (`tools/manuals/import-2.0-dos/README.md`): "Reed, Write, Create, Erase, Modify" on p. 3
   (the NetWare directory's attributes) and "too fit on the screen" on p. 48. *Fix:* in a game with the patch on, the Help menu
   opens the manual with `?patch=1` (`manualFor` in `js/skins/classic/ui.js`), and the pages' `typos.js` puts "Read" and "to fit"
   in their place, each dotted with the printed word as its title; the links keep the choice. The scanned PDF and a game without
   the patch show the book as printed. Only DOS 2.0 (the edition "DOS and Windows 3.1", its Windows look too); Mac 1.2F's Help opens the Mac 2.0 manual, Mac 2.0.1's the same. The translated pages never had the typos (they read "Read"), so only the English page changes. Other typos may remain:
   the list is what a word-by-word search of the transcription found (no unknown word but "Reed"; no doubled word), not a proof-read.
14. **`groups21`: a colony defended by all 20 designs loses without a shot.** `FUN_1018_14f7` cuts a
   side's groups at 20, the colony counting as one; a 21st sets the side's count to −1, so `DoOneBattle`'s rounds
   never start and that side loses every ship, the defender its colony too (with at most 20 designs, only a colony
   defended by ships of all 20 makes 21). *Fix (added 14 Dec 2026, Jake: "an edge case that would break the game"):*
   the colony has a place of its own, so the battle is fought (`js/rules-dos.js` `battle`, `tooMany`, `GROUPS21`).
15. **`lastName`: the last name of every list never comes up** (added 24 Dec 2026, Jake: "Patch may as well fix the name bug"). DOS and Windows only (`only: 'dos'`: Mac 2.0.1 and the Amiga copy this list without it;
   3.0.1 and 4.0.5 have lists of their own). The programs draw up to one less than there are: no Walter, Anne, Enterprise, Nightmare, Hardy or Berry. *Fix:* `namesFile` (`js/engine.js`) draws from the whole list.
16. **`dosFile`: Windows misreads the end of a DOS file** (added 24 Dec 2026, at Jake's ask). The Windows look only; what it loses is in `docs/dos20-findings.md`. *Fix:* the file is read as DOS wrote it. Opening a DOS file
   (or, since 25 Dec 2026, one a DOS and a Windows PC have both written in) that loses something there asks each time: as the original did, read right, or in DOS's own look (`dosInWindows` in `js/skins/classic/ui.js`, `asWindows` and `dosLoses` in `js/ho2-write.js`); New Game's patch box decides which comes first.
17. **`stuckBars`: a slider that can't move looks live** (added 2 Jan 2027, Jake: "patch it"). The Windows look only (`only: 'dos'`). In Create New Ship Type a level whose least and most are the same (a satellite's Range and Speed) keeps an ordinary scroll bar. A Mac's scroll bar
   with such a range is drawn empty by the System; the Windows program could have switched it off with `EnableWindow`, as it does its OK button. *Fix:* the label, the figures and the bar are greyed as Windows 3.1 draws them, seen by switching the controls off in a copy of the program
   and running it (the private repo's `audit/win-2.0/windows-2027-01-01/greyed-bars.png`). DOS leaves out a satellite's Range row altogether; its other sliders are as the program has them.
18. **`starve32`: a big colony in debt loses nearly everybody** (24 Dec 2026). As 1.2's (the turn's economy). The people an underfunded colony can still keep are its people times the money it was
   given, over what it needs; the product is taken in 32 bits, so past 2,147,483,647 it wraps and the colony is left with a few thousand, or none, where it could have kept most.
   Seen in the running 1.2F, 2.0.1, DOS 2.0, Windows 2.0 and Amiga 2.1 (274,000 people left as about 15,700). *Fix:* the product isn't cut (`js/rules-dos.js` `economy20`). 1.0 is left without the fault: there is no program of it to say.

### Quirk or design (left as released)

- Organize Ships averages the fuel used (1.2 and Mac 2.0.1: the least, 3.0.1: the most): a rule
  of the Windows build.
- Players who are out still play their turn (`FUN_1040_0038` @1040:02de-038b, 04c3-06d5).
- No command to give up a colony (`FUN_1040_38c0`): a colony goes only when left unfunded.
- Report texts with no sender (a nova, a revolt, a volcano, metal found, a lost fleet, a
  wormhole): features of later versions.
- The terraforming, "no ships queued" and "no technology money" warnings every turn.

### Unclear (left; for the developers)

1. **Organize Ships clears every fleet's orders** (@10e8:2e2c-2e6f), even one the window
   left alone. Deliberate code (it clears the next stop, the destination and the route),
   but 1.2 and 3.0.1 keep the orders, and so does Mac 2.0.1, the same version
   (`OrganizeFleets` @1137e6 writes only the count and the fuel): the clearing, and the
   average fuel, are the Windows port's own dialog. Still left as released, since the
   ruleset plays the Windows program.
2. **Organize Ships reloads colony ships** (`FUN_1068_0000` @1068:018c-0194), as 1.2 and
   Mac 2.0.1 (`NewFleet` @110004).
3. **Underfunded colonies still grow** (`FUN_1040_0925`), as 1.2. The reading is no longer
   in doubt: Mac 2.0.1's named code (`KillUnsupportedStars` @a0954 clears the slot's word
   +0x10 every turn, `ComputeIncomeAndPopulation` @a28bc grows a colony only when it is 0,
   and only `ColonizeStar` writes it otherwise, with 0) does the same. Whether it was
   meant is still the developers' question.

---

## Mac 2.0.1 (patch 2.0.1.1)

The Mac edition of 2.0.1 (`mac20`, `js/rules-mac20.js`): 2.0's code, routine for routine,
with its own names. Its list is 2.0's without the Windows build's own slips.

### Obvious bug (fixed in 2.0.1.1)

0. **`autoOpens`: a game saved on Auto Play waits for you** (Jake, 24 Dec 2026: "make that universal"; first made for 3.0.1). As 2.0's (`PollNextTurn` @100eaa; seen in the program). *Fix:* the Auto Play window opens first, showing the choice; OK plays on; closed without an answer,
   nothing plays by itself (`resumeAuto` in `js/skins/classic/ui.js`; `node tools/autoplay-ask.js`, every look).
1. **`meteorReport`** (`GetReportString` @130adc, `AddNewMessage` @130fba): as 2.0's 1;
   for a number outside 0-19 the Mac prints whatever lies outside the game's header
   instead of faulting. *Fix:* "A meteor shower destroyed your colony at S."
2. **`colonyBars32`**: the computers' colony bars overflow (`ResolveSpending`, the
   `Computer` segment being 1.2F's instruction for instruction). *Fix:* as 2.0.
3. **`scrapRange`**: `ScrapOldFighters` passes the fleet's place in the list where
   `DeterminePath` wants its Range (its fourth argument, the Range elsewhere). *Fix:* as
   2.0 (no effect on play).
4. **`deBattleLines`**: as 2.0's 6, in a German game (the same German table).
5. **`scrapLimbo`** (`ScrapFleetsAndTypes @a0f76`, `GetReportString`'s case 1016
   @13082e): as 2.0's 7, but big-endian with 0x22-byte stars: star −1's name, a C string
   from the header's +0x31, is the low byte of the 18th slot's home star and then 0, one
   stray character (the report window is Geneva 9, `CreateReportWin` @130162; the remake
   shows the Mac Roman letter, a box for a code below 32); the metal is shown when the
   8th slot's home star's number (+0x1c) is the player's. *Fix:* as 2.0.
6. **`deFleetCase`**: as 2.0's 12, in a German game (the same German words).
7. **`goToFleet`** (`ListAllFleets` @1121b4, found 13 Dec 2026): List All Fleets' Go To Fleet
   takes the chosen row's number *r* as a fleet's place in your whole fleet list: the hyperspace
   alert (ALRT 3290) tests fleet *r*, satellites included; the star is the *r*-th fleet's that is
   not a satellite, in record order (the list puts stuck fleets last); fleet *r* is made that
   star's fleet (+0x30), which `RecalcFleetsAtNewStar` @c6534 keeps only when the star changes
   and fleet *r* is there, and which stays, wherever fleet *r* is, when the star doesn't change
   (`SelectNewStar` @c64b0 returns). 1.2F goes to the row's fleet. *Fix:* go to the row's fleet,
   as 1.2 does (the dialog still closes before the alert, as 2.0.1's does). Not reproduced: when
   the *r*-th fleet is in hyperspace, the program writes *r* two bytes before the star table;
   what that hits is not known, so the remake only re-centres on the star already chosen.

**Not in its list** (Windows slips; the Mac code is right): `orgFuelCount` (the Mac's
Organize Fleets takes the least fuel used, `OrganizeFleets` @1137e6) and `attack16`
(`CalcShipCosts` @114c9a-114d1a, 32 bits).
8. **`groups21`: a colony defended by all 20 designs loses without a shot.** `CalcOneGroup` @d1324 cuts a
   side's groups at 20, the colony counting as one; a 21st sets the side's count to −1, so `DoOneBattle`'s rounds
   never start and that side loses every ship, the defender its colony too (with at most 20 designs, only a colony
   defended by ships of all 20 makes 21). *Fix (added 14 Dec 2026, Jake: "an edge case that would break the game"):*
   the colony has a place of its own, so the battle is fought (`js/rules-dos.js` `battle`, `tooMany`, `GROUPS21`).
9. **`starve32`: a big colony in debt loses nearly everybody** (24 Dec 2026). `KillUnsupportedStars`, as 1.2's. The people an underfunded colony can still keep are its people times the money it was
   given, over what it needs; the product is taken in 32 bits, so past 2,147,483,647 it wraps and the colony is left with a few thousand, or none, where it could have kept most.
   Seen in the running 1.2F, 2.0.1, DOS 2.0, Windows 2.0 and Amiga 2.1 (274,000 people left as about 15,700). *Fix:* the product isn't cut (`js/rules-dos.js` `economy20`). 1.0 is left without the fault: there is no program of it to say.

### Quirk or design (left as released)

- Organize Ships gives the least fuel used and keeps the orders (as 1.2).
- Players who are out still play their turn; no command to give up a colony; report
  texts with no sender; the warnings every turn: as 2.0.

### Unclear (left; for the developers)

1. Organize Ships reloads colony ships (`NewFleet` @110004), as 2.0's 2.
2. Underfunded colonies still grow (`KillUnsupportedStars` @a0954), as 2.0's 3.

---

## Amiga 2.0 (patch 2.0.1)

The Amiga edition of 2.0 (`amiga`, `js/rules-amiga.js`, built 13 Dec 2026): the Windows program's
engine, routine for routine, with the five differences in `docs/coverage-amiga20.md`. The program
calls itself 2.0, so its patch is 2.0.1 (the engine's own naming; `rs.patchVersion` is not set).
Its list is 2.0's without `attack16` (the Amiga works the rating out in 32 bits) and `yesNoKeys`
(a DOS skin fix), with the Amiga's own counts and one slip of its own.

### Obvious bug (fixed in 2.0.1)

0. **`okFive`: a battle's result goes after 30 seconds** (Jake, 25 Dec 2026), where every other version waits about five minutes: the code has 1500 fiftieths of a second, and five minutes are 15000. That a zero was dropped is our reading, not
   something the program says. *Fix:* 300 seconds.
0. **`autoOpens`: a game saved on Auto Play waits for you** (Jake, 24 Dec 2026: "make that universal"; first made for 3.0.1). As 2.0's. *Fix:* the Auto Play window opens first, showing the choice; OK plays on; closed without an answer,
   nothing plays by itself (`resumeAuto` in `js/skins/classic/ui.js`; `node tools/autoplay-ask.js`, every look).
1. **`meteorReport`**: as 2.0's 1, read in the Amiga 13 Dec 2026 (`ComputeIncomeAndPopulation`
   @11bd96-11bda8, report 9; `FUN_0010dc66` case 9): the same stale word, read as the Mac reads it
   (signed, no 64K wrap; 0 to 19 a player's name, else bytes past the names, where the remake
   names no one; `js/rules-amiga.js` `staleName`). *Fix:* as 2.0.
2. **`orgFuelCount`**: the Aufteilen der Schiffe window (`FUN_001229ea`) has 2 × 4 piles and
   divides the fuel used by the fleets counted up to piles − 1 = 7, so with 8 fleets the
   average comes out too high (Windows: 11 of 12). *Fix:* divide by the real number
   (`organized20`, `rs.orgPiles`).
3. **`colonyBars32`**: `ResolveSpending` @115c22-115cf4, as 2.0's 4. *Fix:* as 2.0.
4. **`scrapRange`**: as 2.0's 5 (the same call in the same routine). *Fix:* as 2.0 (no effect on
   play).
5. **`scrapLimbo`** (`ScrapFleetsAndTypes`): as 2.0's 7, but read big-endian, as the Mac does:
   the name is empty and the metal is shown only when the 8th home slot's star number is yours
   (`js/rules-dos.js` `limboAmiga20`; `docs/amiga-skin.md`, "Rules differences found").
   *Fix:* "at hyperspace", no metal, as 2.0.
6. **`deBattleLines`** and 7. **`deFleetCase`**: the remake's German game texts are DOS 2.0's
   (`js/languages.js`). The Amiga's battle lines are the skin's, from `texte.pff`, without the
   slip; its reports' fleet is its own "Ein %s (%d/%d) %s" (`FUN_00117ac4`, data 0x202740; first
   written here, wrongly, that it has none), so "Die Flotte von Ein …" is the Amiga's own slip
   too. *Fix:* as 2.0.
8. **`amigaTenths`**, 9. **`amigaChatNames`**, 10. **`amigaEndTurnEn`**: 2.0's 8, 9 and 10, the
   Amiga skin's own; and **`amigaSkipBattle`**, the skin's Skip Battle taking the click while a
   shot is drawn (`js/rules-dos.js`, `docs/amiga-skin.md`; in the code's list, first written here
   14 Dec 2026).
11. **`battleGroups`** (`DoOneBattle` @11dc84-11dd10 and @11f446, found 13 Dec 2026): a side
    is split into at most as many groups as the screen has rows (4 on a 256-line screen), but
    the program sets that limit only when it shows a battle, and it starts at 0: until a battle
    has been reviewed, every design fights as one group, and a reviewed battle is fought again
    with the limit it then has, so it can come out differently from the real one. *Fix:* 4
    from the start (`rs.battleGroups`), so the review matches the battle. Unpatched, the remake
    re-fights a reviewed duel with 4 from the duel's own seed, as the Amiga does
    (`reviewBattle`, `refightDuel` in `js/rules-dos.js`, 14 Dec 2026). An Amiga game file's battles
    (23 Dec 2026): the file records how each ended, which the original's review never reads; each
    is fought again with 0 and with 4, and the one that ends as recorded is the battle, so with the
    patch the review shows the real fight (`docs/game-file-20.md`, "The battles and the reports").
12. **`fleetText40`** (`FUN_00117ac4`, 14 Dec 2026): a fleet's words in a report are cut at 40
    letters (German: "… Kolonieschiff"). *Fix:* whole.

**Fixed outside the patch** (Jake, 14 Dec 2026): Name a Star ("Sterntaufe", `FUN_00124c84`)
took the winner's name and kept it nowhere. The remake keeps it, as DOS 2.0 does, and says so
when a star is named and in About this version. With kept names, a slip in `GiveStarsValues`
would show (a draw of 215 is read as string 334, "Create new galaxy", cut to "Create "; the
names file's first name never drawn): at Jake's suggestion every names file starts with
"Create " ("Neue Ga" in German), so the slip shows as it would have and every kept name is
drawn. (A patch fix for it, `starNameFile`, was added on 13 Dec and dropped on 14 Dec: with
that first entry it changes nothing.)

**Not in its list:** `attack16` (`CalcShipCosts` @1183b0-118438 is 32 bits) and `yesNoKeys`
(the DOS skin).
13. **`groups21`: a colony defended by all 20 designs loses without a shot.** `CalcOneGroup` @11e776 cuts a
   side's groups at 20, the colony counting as one; a 21st sets the side's count to −1, so `DoOneBattle`'s rounds
   never start and that side loses every ship, the defender its colony too (with at most 20 designs, only a colony
   defended by ships of all 20 makes 21). *Fix (added 14 Dec 2026, Jake: "an edge case that would break the game"):*
   the colony has a place of its own, so the battle is fought (`js/rules-dos.js` `battle`, `tooMany`, `GROUPS21`).
14. **`starve32`: a big colony in debt loses nearly everybody** (24 Dec 2026). The turn's economy, as 1.2's. The people an underfunded colony can still keep are its people times the money it was
   given, over what it needs; the product is taken in 32 bits, so past 2,147,483,647 it wraps and the colony is left with a few thousand, or none, where it could have kept most.
   Seen in the running 1.2F, 2.0.1, DOS 2.0, Windows 2.0 and Amiga 2.1 (274,000 people left as about 15,700). *Fix:* the product isn't cut (`js/rules-dos.js` `economy20`). 1.0 is left without the fault: there is no program of it to say.

15. **`pcYear`: the 2.1 opens a DOS or Windows game without its year** (24 Dec 2026). The 2.1's PC conversion
   (`FUN_0010afe4`, 1.05) swaps report 10's long at +4, where its own files keep the year (`FUN_0010f364` writes it,
   `FUN_0010fa1c` finds it); DOS and Windows write the year in the word at +2 and leave +4 0. So no year is found: no
   year card, and the Reports window keeps the first two reports alone (the credits in a young game; "updated to the
   year 0." in one old enough). Seen on the English 2.1 with a DOS save made in DOSBox and with DOS's MILKYWAY as the
   remake writes it (private repo `audit/game-files-20/`, 82aa9f78, 9df2a248). *Fix:* the year read from +2
   (`js/gamefile20.js` `pcYear`). The page asks how to open such a game each time (`pcInAmiga21`, `js/skins/classic/ui.js`).
16. **`pcName`: a DOS game nobody has joined can't be entered** (24 Dec 2026). DOS writes a person's name when they join,
   so a game saved before has none, and the 2.1 lets in only a name the game has: "too late to enter your name" (string
   42; DOS's MILKYWAY on the English 2.1, entered as two names). *Fix:* you are let in under your own name (the
   signed-in or New Game name), as the remake's other readers do.

### Quirk or design (left as released)

- The budget bars (`FUN_001124d2`, `GiveBarPercent` @112412, the drag `FUN_0011233a`): a bar's
  change is made up by Savings alone, up to Savings' share, and Savings' own bar trades with
  Technology; Windows spreads the change over every other bar. It works as written, so it is
  the Amiga's rule, not a slip.
- Population growth's third case takes the smaller of the two sums from the same two draws
  (`ComputeIncomeAndPopulation` @11bef0-11bf2e); Windows draws the chosen side again.
- The star names: one draw, then the next unused name (Windows draws again), each cut to seven
  letters ("Gantenb", "Lost Ho").
- Organize Ships averages the fuel and clears the orders; players who are out still play; no
  command to give up a colony: as 2.0.
- The Random galaxy widens its range by 1 after more than 2n failed tries in a row
  (`GiveGalaxyRandomCoords` @10fa0a-10fa1e; `rs.randomWiden`); Windows tries forever.

### Unclear (left; for the developers)

1. Organize Ships reloads colony ships, and underfunded colonies still grow: as 2.0's 2 and 3
   (the same routines, read line by line 13 Dec 2026). (A second item, what writes the names
   file, was settled the same day: nothing does; see "Fixed outside the patch".)

---

## Mac 3.0.1 (patch 3.0.1.1)

### Obvious bug (fixed in 3.0.1.1)

0. **`autoOpens`: a game saved on Auto Play waits for you** (Jake, 24 Dec 2026). The player's state in the file's header (+0x2b8: 3 or 2) sets
   `PollNextTurn` @12112c going as the game opens (seen in the program). *Fix:* the Auto Play window opens first, showing the choice; OK plays on (`resumeAuto` in `js/skins/classic/ui.js`).
0. **`keptSort`: the sorted planet list isn't always kept** (Jake, 23 Dec 2026). `OpenPlayer @1206be` (4.0.5 @e000c, Windows
   FUN_00480291) sorts the list after clearing the "something to save" flag, so a turn without an order is played from the old, unsorted list. *Fix:* the turn uses the
   list as shown (`js/rules-301.js` `turnFrom`). 25 Dec 2026: 3.0.1 only. 4.0.x writes the player at every End Turn (the Mac's @e0920; Windows' FUN_0047f76e
   by FUN_00486c0c, seen in the program with a turn ended by hand and no order given), so it never had this, and its patches don't list it. Choosing Auto Play is no order (3.0.1's ChangeAutoPlay @1217ea).
1. **`skip2010`: the computers skip 2010 on Spiral and Cluster maps.** `DoComputerTurn`
   does nothing while galaxy +0x10 is set (@9002a-9003a); `CreateGalaxy @f0004` sets it for
   those styles so the map is laid out in 2010, and nothing clears it before the
   computers' turn. 4.0.5 has no skip. *Fix:* the computers plan in 2010 (`js/ai-301.js`
   `aiTurn`).
2. **`refuelCheck`: a check that can never succeed.** `RefuelFighters @9508a` looks for a
   colony within a stranded fighter fleet's fuel, but tests the answer through a flag
   cleared just before (@951b4-951c6), so a colony in reach never stops the request for a
   new colony. *Fix:* a fleet with one of your colonies within the fuel it has left asks
   for none (`refuelFighters`, `FindCloseEnoughColony` mode 1 as the routine calls it).
3. **`colonyBars32`: the computers' colony bars overflow.** `ResolveSpending @93abc`, as
   1.2 and 2.0. *Fix:* no overflow (`js/ai-301.js`, the budget).
4. **`scrapRange`: the wrong number passed as a Range.** `ScrapOldShips @94e3e` passes the
   fleet's number in the list as its Range (@94f70); no effect on play. *Fix:* the fleet's
   Range (`scrapOldShips`).
5. **`star0`: a finished colony at star 0 can be dragged** (found October 2026).
   `DoHBarClick @d18a0` refuses the drag of a finished colony's bar by testing the star
   number (≥ 1) instead of the slot kind, as 4.0.5 does (its `star0`); the drawing
   (`DrawHBarControl @d0a7c`) tests ≥ 0, so the colony shows its income but can still be
   dragged. The remake had refused it at every star; it now plays the slip as released.
   *Fix:* locked like any other (`dragShare`, `locked301` in `js/rules-301.js`).
6. **`endTurnFr`: the French End Turn button in colour is English** (found November 2026, from
   the French disc). The French 3.0.1's program has its own black-and-white button, PICT 5500
   "Fin Tour" (1.2F's picture), but its colour file ("Ho! 3.0 CPicts") has the English
   colour End Turn (PICT 5000/5001) untranslated, which a colour Mac shows instead. So a French
   game in the colour skin shows "End Turn" by default. *Fix:* a "Fin Tour" button in the
   colour skin too, drawn in its lettering (`tools/skins/endturn_langs.py`,
   `assets/skins/mac3c/sprites/p5500-fr-patch.png`). The black-and-white skin shows the
   program's own either way.
7. **`frFleetRows`: the French list of other players' ships at a star is empty** (found
   November 2026, from the French disc). `RecalcFleetsAtNewStar @15078c` writes a row for each
   fleet of another player at the star ("Zorg's 3 Scouts ...", `MakeFleetDescription` after the
   owner) from two formats, STR# 4000.43 and .44 in the French program (the English has them
   as literals). The French resource has 42 strings, so `GetIndString` leaves both formats
   empty and every such row is an empty line. By default a French game shows the rows empty.
   *Fix:* the rows read in French: the owner, then the fleet as the battle window words it
   ("Claude : un Eclaireur Eagle (1/1)", `rs.lang.fr.fix.frFleetRows`).
8. **`frTwoHumans`: the French edition takes two people** (a sales limit, lifted as a
   convenience; November 2026, from the French disc). The French 3.0.1 is Upgrade Editions'
   two-human edition: `CreateGalaxy @f02a6` allows the smaller of 2 and 20 minus the computers,
   `CreateNewPlayer @1220e0` refuses a third human with ALRT 3370 ("limitée à 2 Joueurs Humains",
   the 20-player extension to be bought from the publisher) and `ReadGalaxyInfo @12065a` refuses a
   galaxy file with more. The English program has the same box and never shows it. By default a
   French game keeps the limit and its box. *Fix:* a French game takes as many people as the English
   3.0.1 does (20 minus the computers; 12 Dec 2026: the New Game window and saved games now take the
   20, and the online lobby too), `rs.lang.fr.fix.frTwoHumans`.
9. **`starOnce`: with 16 or more computers you name a star every turn after a win** (24 Dec 2026, when won games
   began to go on here as there). `MarkEndGameDone @121a34` marks a player as told in a 16-bit field (galaxy +0xe), and the
   computers' numbers come first, so player number 16 and up is never marked and `CheckEndGame @12085a` gives him the window, the
   star and a new Hall entry at every turn. *Fix:* the mark is kept, so it comes once (`rs.winEveryTurn`, js/rules-301.js).
10. **`prefsPassword`: a new password typed in Preferences is thrown away** (24 Dec 2026, seen in the running program).
   `doPreferencesDialog @1443f6` fills Your Password from the game and cuts what is typed to 8 letters, but its OK keeps every other
   setting and never this one; 4.0.5's (@1045fe) stores it. *Fix:* OK keeps it (`rs.login.keeps`, js/rules-301.js).

### Quirk or design (left as released)

- Organize Ships gives every fleet the most fuel used (`OrganizeFleets @133d14`): a rule.
- Ship power noted and never read (`NoteShipPowers @a6410`): no effect.
- Report texts with no sender (volcanoes, revolts, metal disappearing, the "computer bug",
  STR# 1000.14, .17, .72, .77).
- A computer's skill copied from a human's after its start is set
  (`DoGameSolidificationStuff @a741a`): only the skill shown changes.
- Dip Into Savings works once; buying a ship works the interest out again: rules.
- Fix Spending's overspending is shared between Savings and Technology by whole per
  cents, truncated, so a per mille or two can vanish from the budget; a colony being
  abandoned or finished is cut to 1 per mille (its most, 0, + 1) (`FixNextSpendingBar
  @d2552`): the routine's own arithmetic.

### Unclear (left; for the developers)

1. **Turning Abandon off doesn't give the share back.** `DoGalaxyMenu` calls
   `GiveBarPercent(slot, 0)` both ways (@f40e6), so an un-marked colony keeps a share of 0
   until the player drags it up. It looks like a copy-and-paste slip, but 4.0.5 and 5.0.5
   do exactly the same, the program keeps no record of the old share to give back, and
   the player can raise the bar at once.
2. **An abandoned colony with a colony ship there is colonized again at once.**
   `DecolonizeStar @a5ac0` loads the colony ships at the star, and `ColonizeAndExplore`
   then settles them there in the same turn. An unlucky interaction of two deliberate
   rules; what was meant isn't clear.
3. **Routes use the low byte of the distance table** (`CreateDistArray @130e2`,
   `DeterminePath @130686`). Distances over 255 would wrap; it isn't known whether a
   galaxy ever has them between colonies a route would use.

---

## Windows 95 4.0.5 (patch 4.0.5.1)

### Obvious bug (fixed in 4.0.5.1)

0. **`earlySave`: a network game saved too early hangs for ever** (Jake, 25 Dec 2026). File > Save is let as soon as one's own machine has worked the year out (Mac `MailboxFileNeedsSaving` @14293a), and writes the new galaxy. A machine
   still at the old year then never works it out, the header's year stays behind, and End Turn is refused from then on ("not all of the players have updated"; seen, `docs/game-file-20.md`, "A trap in the original"). *Fix:* opening such a file, the
   remake says so, names who was left behind, and offers to get it going (`savedEarly` in `js/skins/classic/ui.js`; `early` and `unstick` in `js/ho4-save.js`). What the missed turn did for those players isn't in the file: their
   orders are carried out a turn late, and that turn's income is lost. The mended file is the original's own kind.
0. **`chatLol`: the Chat window laughs at "L0L"** (25 Dec 2026), with a zero, where the Mac's laughs at "LOL" and "ROFL" (`FUN_00446312` compares 0x4c, 0x30, 0x4c;
   Mac `ReceiveMessage` @1308ae); and its field takes 255 characters (`FUN_0046d9cd`) where `FUN_00446290` sends the first 239 (seen). *Fix:* both words laugh too, and the field stops at 239 (`docs/405-chat.md`).
0. **`chatLong`: a long chat line has a stray character before it** (25 Dec 2026). Over 127 characters, the line's length is taken for a negative number (`FUN_0042fc82`), and the length itself
   shows as a box or a letter before the text; what lay behind it in memory often follows it (seen). *Fix:* the text alone, as the Mac's (`docs/405-chat.md`).
0. **`crossHistory`: the other system's History isn't read** (24 Dec 2026). Windows' and the Mac's
   4.0.5 open each other's galaxy files, but the History's first long is compared with the galaxy's number
   in the machine's own byte order (`FUN_00484a42`; Mac `CreateAndOrOpenHistoryFile` @1408dc), so the other's
   never matches and an empty one is begun over it. *Fix:* the History is turned round and kept
   (`js/ho-mac-save.js` `cross`; `docs/game-file-20.md`, "The two 4.0.5s open each other's games"). A game from a file
   has no patch box of its own, so the page asks when it is opened; New Game's last choice comes first.
1. **`poorestOut`: the poorest player can be one who is out.** `FUN_00463030` skips a
   player whose Total Money is −1 (3.0.1's mark for an out player, from its Compare
   Players table), but in 4.0.5 an out player's is 0, so it usually counts as the poorest
   and a computer is seldom "far the poorest". *Fix:* players who are out are left out, as
   3.0.1 and 5.0.5 do (`js/ai-405.js` `computeStatus`).
2. **`designs30`: stale design numbers with 30 designs.** With 30 designs `FUN_004639ba`
   stops making new ones, and the classes not yet reached keep last turn's choices, held
   as places in the design list (global `DAT_005b2dc0`, never cleared); a design scrapped
   since moves the others, so the number may now be another design or none. Keeping last
   turn's choice is the evident intent (the global is kept on purpose); the slip is that
   it is a list place. *Fix:* the design itself is kept, none if it is gone
   (`maintainShipTypes`).
3. **`refuelCheck`: RefuelFighters ignores its answer** (`FUN_004644c5`): it looks for a
   colony within the fuel left, passing the class as the mode, and drops the result.
   *Fix:* as 3.0.1.1: a fleet with a colony within the fuel it has left (mode 1, as
   3.0.1's routine calls it) asks for none (`refuelFighters`).
4. **`scrapRange`: ScrapOldShips passes the fleet's number in the list as its Range**
   (`FUN_004641ef`, as 3.0.1). *Fix:* the fleet's Range (`scrapOldShips`). Here the colony
   is looked for in mode 2, which can answer a colony out of the fuel's reach, so the
   Range can matter.
5. **`star0`: a colony at star 0.** `FUN_0045c02c` refuses to drag a finished colony's bar
   by testing the star number (≥ 1) instead of the slot kind, and `FUN_0043b243` counts
   colony slots whose star number is above 0 for the population milestones. *Fix:* both
   treat a colony at star 0 like any other (`dragShare`, `milestones` in
   `js/rules-405.js`).
6. **`scrapTypeRefund`: marking a ship type gives back only one ship** ordered in the
   window (`FUN_0044fd03`). *Fix:* all of them (the skin's build window, which reads
   `rs.scrapTypeRefundOne`, asks for the fix).
7. **`rankName`: "%s: %s" as the rank past 1,000,000 points** (`FUN_00482b89`, string
   334, a format string shown as it stands). *Fix:* the top rank's name, "Ho! Champion"
   (`hall.rank(points, G)`).
8. **`hallYear`: the Hall of Fame's year is `tm_year`** (`FUN_0049883d`, `FUN_00498b6a`):
   two digits only until 1999, so 2026 reads 126. *Fix:* the year's last two digits, as
   1996 showed (`hall.date(seconds, G)`).
9. **`loserColon`: the Hall of Shame's "Loser" lacks its colon** (`FUN_0046d1e8`; every
   other label has one). *Fix:* "Loser:" (`hall.loser(G)`).
10. **`techNames`: a new technology level is reported by the next level's name**
   (`FUN_0046ec5a`: string base + level, the lists starting at level 1): Range 7 is
   "Fusion Pile" instead of "Topping off the Tanks", Mini 20 the credits line. The Mac
   4.0.5 takes the level's own name (`GetReportString` @1507d4, STR# 6270-6274). *Fix:*
   string base + level − 1 (`techName` in `js/rules-405.js`; level 1 is strings 841,
   861, 881, 1892 and 911).
11. **`keptStarNames`: the stars winners named are numbered one place late**
   (`FUN_00442374`: the kept names are entries 0xbf + i, but entries up to 0xbf are the
   program's own names 1-191): the first place reads the 191st own name, "Hope" (string
   298), each kept name moves one place on, and the last one named is never used (with
   one kept name, none is). *Fix:* every kept name in (`keptNames405` in
   `js/rules-405.js`).
12. **`longPassword`: Preferences takes a password nobody can log in with** (24 Dec 2026, seen in the running program).
   Your Password takes 8 letters, Please Identify Yourself 7 (the Mac's takes 7 in both). *Fix:* Preferences takes 7 (`rs.login.prefs`, js/rules-405.js).
13. **`starNameCheck`: Name a Star checks nothing** (26 Dec 2026, read in the EXE). Dialog 378 says 2 to 7 letters and
   string 513 is there for a taken name, but its class (vtable 0057c0a8) has the framework's own OnOK and `FUN_00456047` keeps
   whatever isn't blank. *Fix:* both are checked, as the Mac's `NameAStar` does (`rs.nameAStar.free`).
14. **`battleSmear`: a long line under a ship in a battle leaves its ends behind** (added 2 Jan 2027, Jake: "Patch it"; read in the EXE, no capture has a name that long). `FUN_004251cd` clears 141 pixels under a ship and writes the new line, centred,
   in the small face or, over 140 wide, a pixel smaller: a wider one keeps the ends of the line before. *Fix:* all that the last line covered is wiped (`drawGroup`, `js/skins/w95/screen.js`; the Windows 95 look only, under any version's rules with its patch on).

The Hall of Fame, Hall of Shame and Master Point List are kept across games; the three
hall fixes apply while the game being played has the patch on.

**Already played fixed by the remake** (no fix entry: the patch changes nothing):
- Red stars depend on uninitialised memory (Open 1; `FUN_00436c26`, `FUN_00484788`): the
  remake sets the bit, as 3.0.1.
- A Radical level with an empty hand reads the loop counter (Open 2, `FUN_0043a08c`): the
  remake uses the draw.
- A hand that runs out on a design card loops for ever (Open 3, `FUN_0043a08c`): the
  remake loses the discovery.

**Obvious, with nothing in the remake to fix** (no fix entry): the auto play settings
put the old "colonies defended" into metal for defence (`FUN_00404c4e`; the window isn't
in the remake, though its rule is, `rs.autoPlaySettings`; the Mac 4.0.5's `DoConfigAutoPlayDialog` puts the new value in both, which
confirms the slip), the cheating mark is set for the wrong player (`FUN_004320f8`; the
remake keeps no checksum), three slips with a shared file on a network (25 Dec 2026; the remake has no shared file, so no such boxes: a disk error's alert has no words, string 3000 being missing, `FUN_0043fc80`; a
refused unlock is caught by nobody and ends the program, `FUN_00475b00`; string 5 is asked for where 505 is meant, `FUN_00480cec`), and a best buddy's star record is shared by pointer
(`FUN_0043853c`'s second branch copies the record's pointer, so both players hold one
record until the game is saved, the buddy's own marked "you did not fight in that
battle" too; the Mac 4.0.5's `BestBuddiesExplore` copies the 46 bytes; the remake copies).

### Quirk or design (left as released)

- A colony builds no more ships a turn than it has people (in thousands).
- Computers never keep Tankers.
- The Valdez leak threatens a lawsuit and takes nothing: a joke.
- Ship power noted and never read (`FUN_0043b08a`).

### Unclear (left; for the developers)

1. Surrendering to someone who surrendered to you is ruled out only after the choice is
   made (`FUN_004648d2`, `FUN_00463030`).
2. `FindCloseEnoughColony` mode 4 answers your oldest colony when only a Colony Ship
   could get there (`FUN_0045f92b`).
3. After Armageddon fizzles, everyone hears each device "turned off", then "on" again
   (`FUN_00436988`): 5.0.5 changed it differently (the devices stay on and it tries again).
4. A human's purchase counts against the colony's limit before the money check
   (`FUN_004691c4`); 5.0.5 does the same.
5. The Master Point List's picture for 50,000-499,999 points is bitmap 0x7c, which the
   program hasn't got (`FUN_00482b89`): a missing picture, but which one was meant isn't known.
   The Mac 4.0.5 (`DRAWMASTERICON`) draws the computer-intelligence faces (icons 3030-3033,
   Dumb, Average, Smart, Diabolical) at the same steps, all present; but Windows' 0x7a,
   0x7b and 0x7d are not those four in order (0x7d, the top, is the Mac's Smart face), so
   it still isn't known which picture 0x7c was to be.
6. **A Biological fleet is retired at the Scouts' redesign mark** (moved here from
   "obvious" in phase 2). `FUN_004641ef` reads the retire table at class 6, one past its
   six entries, landing on the Scouts' redesign mark (30). Reading past the table is a
   slip, but which mark was meant isn't known: 4.0.5 has no Biological retire mark, and
   5.0.5's is 0 (retired as soon as it counts as obsolete at all), a different rule. (The
   Range slip in the same routine is fixed: `scrapRange`.) The Mac 4.0.5 has the same
   tables and reads them the same way (`ScrapOldShips`, `SetCompAttrs`).

*Settled since:* "Best buddies' battle news is never shared" (unclear 6 until the Mac
4.0.5 was read). The second branch of `FUN_0043853c` (the Mac's `BestBuddiesExplore`)
tests the buddy's record (a battle this year) and then the player's own (explored and
battle years older): two records, which the Windows decompile reads through accessors
that look alike. It runs, and shares the buddy's battle news (the record, marked so that
Review Battle says "Sorry, but since you did not fight in that battle, you have no
information about it."). The remake now does it (`shareBuddyMaps`).

---

## Mac 4.0.5 (patch 4.0.5.1)

The Mac edition of 4.0.5 (`mac405`, `js/rules-mac405.js`): the Windows program's code
compiled for the Mac, with most of its slips (`docs/405-findings.md`, "Read against the
Mac 4.0.5"). Its list is 4.0.5's without the Windows build's own slips.

### Obvious bug (fixed in 4.0.5.1)

0. **`earlySave`**: a network game saved too early hangs, as 4.0.5's 0 (`EndTurnMenuCall` @0e0920; seen on this side too, in a game of one Mac and two PCs).
0. **`chatField`: the Chat Window's field doesn't follow what is typed** (25 Dec 2026): past its second row it goes on out of sight, up to 240 characters (`KeyInMessageWindow` @130762; seen).
   *Fix:* it follows, as Windows' does (`docs/405-chat.md`).
0. **`autoOpens`: a game saved on Auto Play waits for you** (Jake, 24 Dec 2026). `JoinCurrentGame` @143b32 turns it on from the player's bit in the file and
   `CheckOnAutoplay` @14114a plays on (seen in the program). *Fix:* as 3.0.1's. Windows' 4.0.5 opens every game with it off, so its patch hasn't this.
0. **`crossHistory`**: Windows' History isn't read, as 4.0.5's 0 (`CreateAndOrOpenHistoryFile` @1408dc).
1. **`poorestOut`**, 2. **`designs30`**, 3. **`refuelCheck`**, 4. **`scrapRange`**
   (`ScrapOldShips`), 5. **`star0`**: as 4.0.5's 1-5, the Mac code doing the same
   (405-findings: "the same slips (… the colony at star 0, 30 designs, `refuelCheck`,
   `scrapRange`, `poorestOut`)").
6. **`welcomeVersion`**: the welcome report says "Version 4.0.3" (STR# 6040, never
   updated for 4.0.5); the patch says 4.0.5. (Jake's call: a forgotten string is fixed
   like a bug, though it changes nothing in play.)
7. **`keptStarNames`**: as 4.0.5's 11 (`GiveStarsValues @81a0a`: entries 0xbf + i,
   GetIndString(STR# 6060, 191) "Hope" for the first).

**Not in its list** (Windows slips; the Mac code is right):
- `scrapTypeRefund`: the Mac's Ship Types window gives back every ship of the type
  ordered there (`BuildDesignShips` @f0d8e, case 8, zeroes the window's count);
- `rankName`: the Mac has an eleventh rank, "Ho! Champion" from 1,000,000 points
  (`doMasterListDlg` @10538e, STR# 6280), and no format string;
- `hallYear`: the Mac prints the whole year (`Secs2Date`, "%d/%d/%d");
- `loserColon`: the Mac's Hall of Shame says "Loser:" (DITL 4110);
- `techNames`: the Mac takes the level's own name (`GetReportString` @1507d4).

**Already played fixed by the remake**: as 4.0.5 (red stars, the empty hand, a hand
running out). **Obvious, with nothing in the remake to fix**: the cheating mark
(as 4.0.5). The auto play settings and the best buddy's record are right on the Mac
(`DoConfigAutoPlayDialog` @10440e, `BestBuddiesExplore` @c4636).

### Quirk or design (left as released)

- As 4.0.5's four.

### Unclear (left; for the developers)

- As 4.0.5's six (the Mac has the same code for each, and draws the computer-intelligence
  faces where Windows has no picture, 5). See also `docs/research-log.md`, "The Mac 4.0.5
  edition": Windows' ten ranks look like two strings joined.

---

## Mac 5.0.5 (patch 5.0.5.1)

### Obvious bug (fixed in 5.0.5.1)

1. **`globalWarming`: global warming never happens (a sign slip).** `FUN_100737b0`
   @10073870 compares the interest still owed (below 0) with what Ship Savings may still
   lend (0 or more), so the shortfall always goes on Ship Savings past the borrowing
   limit, and the branch with "Global warming is taking place!" (0x46b) and the fleet
   scrapped for lack of funds (0x46c) never runs. 4.0.5 (`FUN_0043361b`) compares the
   owed amount's negation. *Fix:* 4.0.5's comparison, then 5.0.5's own branch: what may be
   lent pays part, the rest goes on Ship Savings, each colony's temperature moves away
   from yours by rand(k, 2k) tenths, and a random fleet of the fleet list at a star is
   marked to be scrapped (`js/rules-original.js` `interest505`). One reading: in the
   decompile k is worked out from the (negative) owed amount ÷ 500, which would always
   give the floor of 1; the patch takes k = the shortfall ÷ 500 (1 to 1,000), as 4.0.5,
   since the branch was never run and its k is part of the same sign confusion.
2. **`scrapRange`: Tanker and obsolete-ship retirement passes the fleet's number as its
   Range** (`FUN_100870a0`, r8 at 0x10087228). *Fix:* the Range (`js/ai-original.js`
   `scrapOldShips`).
3. **`routeFromDot`: a fleet's orders line starts beside the star, not at its dot (the iOS and
   Android look only, so in 5.0.5 only with the remake's iOS or Android skin; also in the iOS and
   Android rules and the Palm's).** In the iOS app `-[MapLayer calcFleetInitialStarOffset:fleet:current:player:]`
   `0x10000eb5c` gives the line's start as (35, 15 - 14 x row) *map units* from the star (its second
   call from `doFleetRec:fleet:paths:` `0x10000ebc8` adds it to the star's point unscaled), while the
   dots themselves are children of the StarNode, drawn in its own units, which the planets' scale
   (`-[MapLayer setScale:]` `0x10000e590`: target / map scale, 3 on an iPad once zoomed in) multiplies. Whenever the
   planets are not drawn at the map's scale (a 4K window, the zoomed-in map) the line starts away from
   the dot it belongs to (Jake's screenshot: the cyan line ends 80 pixels from its fleet's dot). The unpatched
   game keeps the app's offset (`dotStart` in `js/skins/classic/ui.js`); the patch scales it by the planets'
   on-screen scale (`planetTarget()`) as the dots are.
4. **`hudOverNames`: the star names show through the iOS and Android look's panels (the
   look only).** The star information (`starinfo_tm`, opacity 195), the graphs and the Fleets dialog
   (`fleet-background`, 0xb4) are translucent in the app, so a StarNode's name under one is seen
   through it, and at a large window the names are as big as the panels' own type. The unpatched
   game does as the app does; the patch cuts the names where such a panel is (`starName` in
   `js/skins/ios/ui.js`). With any ruleset other than iOS and Android the names are always cut:
   they have no app original to match.
5. **`planetUnits`: the satellites' rings, the fleets' dots and the round buttons float away from the planet
   (the iOS and Android look only).** The app lays them out in the StarNode's points, which the planets' scale
   (`planetTarget()`, 2 on an iPhone, 3 on an iPad) multiplies, beside a planet that is 40 points across, so about
   120 pixels. The remake draws the planet at `planetPx()`, 52 pixels at most, but kept the app's units, so on
   Jake's screen (November 2026) a ring was about 190 pixels wide round a 52 pixel planet, the dots sat 105 pixels
   from its middle and the round buttons floated a hand's width off (`satOvals`, `drawDotsApp`, `dotStart` in
   `js/skins/classic/ui.js`; the round buttons and the satellite and Fleets boxes' places in `js/skins/ios/ui.js`).
   The unpatched game keeps the app's units; the patch uses the planet's own, `planetPx() / 40` a point
   (`markUnit()`), for their places, and for the rings' and dots' pictures, a dot never smaller than its own 22
   pixels. The buttons' and boxes' *sizes* stay the interface's (Interface size zooms them). With any ruleset
   other than iOS and Android it is always on: they have no app original to match.
6. ~~**`fleetsBoxFits`: the Fleets box beside a star cuts off its last fleet (the iOS and Android look only).**~~ **Taken out 25 Dec 2026: the app doesn't cut it.**
   The running 1.2.9 on Jake's Mac shows "1 Col (2/2)" and "Fuel: 6" whole (one saved game beside the remake's), in a box of the size the remake already gave it
   (about 77 points high for one fleet). The remake's list sat 8 pixels low by a margin of the page's own (`.fleets` in the classic style sheet), which is gone
   in this look, patched or not.
7. **`vectorDots`: the fleets' dots are blocky pictures (the iOS and Android look only).** The app draws a fleet's
   dot as one of 112 pictures of 22 by 22 pixels (`fleet_dots_<set>_<class>_<size>`: yours, not fully fuelled, old,
   others' x 7 classes x 4 fleet sizes), which a large window shows as blocks (Jake, November 2026: "the orbiting
   ships look terrible"). The unpatched game draws the pictures. The patch draws each class as the simple shape it is
   (Scout a diamond with a hollow, Dreadnought a square, Fighter a diamond, Tanker an oval, Colony Ship a circle,
   Satellite a ring, Biological a fish with its head to the left: the fish's direction is the remake's guess), in the
   box of the picture of that size, filled with that picture's own colours row by row as a vertical gradient, so
   the four sets keep their colours. `DOT_GEO` and `dotShape` in `js/skins/ios/ui.js`, made by
   `tools/skins/dot_shapes.py`; `drawDotsApp` in `js/skins/classic/ui.js`. What the shapes leave out is the pictures'
   dithering (the old set's speckle) and the Dreadnought's notched edge. With any ruleset other than iOS and Android
   it is always on. The "..." of more fleets is three squares, as its picture is, drawn crisp.
8. **`colonistFloor`: a Colony Ship lost in battle takes 10 colonists from its fleet whatever is aboard (9 Dec 2026).**
   `FUN_10081810` subtracts 10 for each Colony Ship lost from the fleet's colonists (+0x70, 16 bits) with no floor, and every
   later reader takes the 16 bits unsigned, so a fleet that had just landed its colonists, or had fewer than 10 a ship, holds
   about 65,000 and founds a colony of some 65 million people at its next star (`docs/status-505.md` item 13). *Fix:* the count
   stops at 0, as iOS 1.2.9 does (0x100023158; `colonistsLeft` in `js/rules-original.js`, `colonistsWrap` in `js/engine.js`).
9. **`twentyPlayers`: at most 8 people and 16 players** (a limit, lifted as a convenience at Jake's ask, 12 Dec 2026, as
   `frTwoHumans` and the Palm's `palmHotSeat`). 5.0.5's Num Humans menu offers 1 to 8 (MENU 206) and its game has 16 player slots
   (`FUN_1006c4d0`'s masks) and 16 outfits (PICT 10000's player strip); iOS and Android take one person (`rs.maxHumans`), and
   1.2 to 4.0.5 took 20 players. *Fix:* up to 20 people take turns, and 20 players in all (`maxHumans`, `maxPlayers`); the 17th
   to 20th wear new colours of the game's own outfits (`outfits: 20`; pink, charcoal, cream and sky blue, made by
   `tools/extract/outfits.py` from the red, the orange-with-bandana, the moustached green and the pigtailed olive outfits, the
   rest of each picture untouched; in every skin with 16 outfits: the classic and Cozy sets, 5.0.5's strip, iOS's pictures).
   The 1990s skins have twenty of their own. In `js/rules-original.js`; iOS and Android take it with 5.0.5's list.
10. **`valdez`: the Valdez never leaks (12 Dec 2026, at Jake's ask).** The refuelling (`FUN_10077aa0`) draws 1 in 250 and
   then compares the fleet's own name (+0) with "Valdez" (`FUN_10055760`), but nothing in 5.0.5 names a fleet (`FUN_1007bcb0`
   clears it; no window sets it), so the joke never comes (`docs/status-505.md` item 15); 4.0.5 tested a Tanker design named
   Valdez (`FUN_00437ddd`), and "Valdez" is one of 5.0.5's own Tanker names (STR# 6013.13). *Fix:* a fleet with a Tanker type
   named Valdez (any letter case) leaks at 5.0.5's odds; it costs nothing (`colonizeExplore505` in `js/rules-original.js`).
   iOS (`FUN_10002dca8`, the same test), Android and the Palm take it with 5.0.5's list. Checked over 40 games a version:
   7 leaks (5.0.5) and 14 (iOS) in about 2,350 refuels, none unpatched.
   (The comparison itself is `wholeNames`' below: only the first letter and the length count, so it was never quite "Valdez" it looked for.)
11. **`secondStop`: a Diabolical computer's second stop measured from the wrong star (13 Dec 2026, at Jake's ask).**
   Step 19 of the computers' turn (`FUN_100845f0`), with more than 10 years a turn, gives a warship fleet with one stop
   (step 18's) a second it can reach in the same turn: the reach is min(speed x the turns left after the first leg, the
   Range less the fuel used, +0x7a). But it measures the candidates from the fleet's own star (+0x76), not from the first
   stop, and the fuel term leaves out what the first leg burns, as if the first leg were not flown: step 18's code
   copied over. So a fleet can be sent on a second leg it has neither the fuel nor the time for. *Fix:* the second stop
   is measured from the first stop, with the fuel the first leg leaves (Range − fuel used − the first leg's length)
   (`chainFarther` in `js/ai-original.js`). iOS (`0x100027ad4`, read line by line 13 Dec 2026), Android (`DoubleUpAttackCheck` `0x1cd944`, the same +0x76, read 13 Dec) and the Palm
   (1.0.4 `FUN_00062f2c`, the same +0x76) take it with 5.0.5's list.
13. **`wholeNames`: the names of ship types are compared whole (24 Dec 2026).** Naming a new type skips the names the player
   already uses, but the comparison (`FUN_10055760`; the Palm's `FUN_0002a4b4`) steps to neither string's next letter, so two
   names with the same first letter and the same length are "the same": with a Weasel in the fleet no Fighter is ever Wraith.
   It moves the dice too, as each refused name is another draw. Found by playing 5.0.5's own saves on in both. *Fix:* the whole
   names (`nameKey505`, `rs.nameByFirst`), and List All Fleets and Explored Stars sorted by them (`listKey505`). iOS steps through the letters (`0x10003d40c`): no fault, no fix; Android goes by iOS here, its own comparison not read.
14. **`groupNames`: a message to a group says to whom (24 Dec 2026).** The report of a message you sent looks the name up by the
   player's number (`FUN_1009c240`), but Everyone, Allies and Best Buddies are the numbers after the last player's, so it reads
   past the list and prints nothing: "You told , “Thank You!””. Seen in the running 5.0.5 (SheepShaver) with a game the
   remake wrote. *Fix:* the group's name (`canned505`). Palm, iOS and Android are named as before: theirs weren't seen.
15. **`speedDrift`: the battle speed stays where you set it (24 Dec 2026).** Preferences shows the Battle Review Speed as 30 less
   the number it keeps (+0x218), but OK keeps 31 less the slider (`FUN_10068f24`), so each OK is a step slower, with nothing
   changed. Seen in the running 5.0.5 (SheepShaver): OK four times, the thumb a step further left each time. *Fix:* the slider's
   own number. Palm, iOS and Android have Preferences of their own and don't list it: theirs weren't tried.
16. **`emptyColony`: you are told when you send a Colony Ship off empty (30 Dec 2026, Jake's decision; the same day at first a report at every stop).** DOS and Mac 3.0.1 and 4.0.5 say so
   ("There are no colonists aboard that colony ship...", 3.0.1's STR# 4001.14, 4.0.5's 6180.10); 5.0.5, the Palm, iOS and Android say nothing. *Fix:* the same words in the look's own message box
   when the order is given (`emptyShipNote`, `js/skins/classic/ui.js`), with how to fill the ship and "Send it anyway?" (31 Dec 2026, Jake: Cancel, or the app's cross, and the fleet stays); not when it goes to, or calls at, a colony of yours, nor from one being evacuated. A report at the start of a turn
   (`emptyColony505`) only for a ship that won't fill by itself: its colony can't be supported next turn (worked out on a copy) or is gone. "Why?" (`whyEmpty`, `js/why.js`) as before.
17. **`playerLines`: the second line of the players list stands under the name (30 Dec 2026, Jake's decision).** In the iOS and Android apps "Normal 100 IQ" is set to the right of the name and lower
   (`-[PlayerMenuItem update]`: the middle of its box is W/3 + 64, H/4 - 4; Jake's iPhone capture shows the same). *Fix:* it starts where the name does, right under it. The look's only; other rules in the phones' look have it so too.
18. **`smoothHalo`: an ally's halo is a smooth ring (30 Dec 2026, Jake's decision; for a few hours a modern convenience).** The apps' `halo1` and `halo2` are the Mac's 46 x 17 rings doubled, square dots and all.
   *Fix:* the same ring, size and colours, drawn with a smooth edge, on the map and in the reports (`haloPic`, `js/skins/ios/ui.js`). The look's only; other rules in the phones' look have it so too.
19. **`newestShips`: Build Ships opens at the newest designs (30 Dec 2026, Jake's decision).** `-[ShipClassMenu addShip:index:]` 0x1000b4884 stacks a class's designs from the bottom, the newest on top, keeps the list
   within its box (`fixPosition`) and then sets it back to (0, 0): a column longer than the box shows its foot, the oldest. *Fix:* its top; the order stays. The look's only, as 18. 5.0.5 opens on the design last used, the Palm on the one chosen.
20. **`buddyKeepsAlly`: asking an ally to be best buddies keeps the alliance (31 Dec 2026).** An ally's row in the iOS and Android players list turns, tap by tap, from "Allies" to "Declare War" to "Buddy?".
   `-[PlayerMenuItemToggle toggle]` 0x10009e34c clears your alliance bit (player +0x1114) at the second and only sets the best-buddy bit (+0x1116) at the third, so the alliance ends at End Turn. *Fix:* the third sets both. The look's only.
12. **`manualLinks`: the help book's dead links in Help** (added 14 Dec 2026, Jake's decision 2 in
   `docs/translations-notes/HANDOFF.md`; a fix to Help, not to the rules). The help book in the 5.0.5 application
   (`Spaceward Ho!.app/Contents/Resources/Spaceward Ho Help Book/`, February 2003) points two "See Preferences" links in
   `problems.html` and an invisible one in `computer.html` (beside its working "Preferences" link) at `ho5docs.html#16799`, and
   `index.html`'s stylesheet at `file:///Zippy/Source/TheHo/Spaceward%20Ho%20Help%20Book/ho5docs.css`, a Delta Tao machine's disk.
   `ho5docs.html` was never in the book (its `CVS/Entries` lists all 60 files Delta Tao kept), so all were broken as shipped. The
   remake's pages had repaired the three links outright until 14 Dec 2026; they are the book as shipped again, in all five
   languages. *Fix:* in a game with the patch on, the Help menu opens the book with `?patch=1` (`manualFor` in
   `js/skins/classic/ui.js`), and every page's `links.js` (`assets/manuals/5.0.5/links.js`, shared by the translations) points
   the dead links at `preferences.html` (each keeps its old target as its title), the stylesheet at the book's own
   `ho5docs.css` (which changes nothing to be seen on that page: the sheet's only rules for it are the links' colours, the
   browser's own), and keeps `?patch=1` on the book's links. Not the Palm's or iOS's patch (they do not open this book as their
   own); the Claude and Gemini rules open it but have no patch.

### Quirk or design (left as released)

- Population milestones chained, one of each kind a turn (`FUN_1007a3f0`).
- The "never profitable", "no technology money" and red-star warnings every turn.
- The computers' evacuations set the mark directly (`FUN_10081fe0`).
- Buying a ship lowers this turn's interest (`FUN_1007e4a0`).
- An Abundant start puts the second colony before the home in the budget list.
- "%s is cheating" from a checksum: anti-cheat, not in the remake.
- A computer whose name begins another player's, or is the start of it, is renamed from
  the designers' names (`FUN_1006d0c0` compares over the shorter name's length): a
  human called Edward gets a computer called Ed renamed Peter. It reads as meant (no two
  players alike), done with a prefix compare.

### Unclear (left; for the developers)

1. Budget shares used as they stand, even over 1,000 (`FUN_10073d70`, `FUN_10074f90`,
   `FUN_10077200`).
2. Dipping into savings counts as income and so raises the borrowing limit (`FUN_10077200`).
3. A Tanker's route goes only through stars recorded this year (`FUN_1007d260`).
4. After Armageddon fizzles the devices stay on and it fizzles again every turn
   (`FUN_10076d20` @10076d4c).
5. A failed purchase still uses up a building place (`FUN_1007e4a0`; 4.0.5 the same).
6. **On a Spiral map the computers explore the homes before 2100** (`FUN_10077aa0`
   @10077fc8; Palm `ho.c` the same test). Checked in phase 2 at the user's request; kept as
   unclear because the code looks written on purpose:
   - **Decision (the user): kept as released.** The rule needed code written only for it
     (computers only, before 2100, Spiral only, a bound that relies on Spiral home numbering),
     so it reads as intentional and stays out of the patch.
   - *What it does:* at the end of ColonizeAndExplore, when the player is a computer (the
     slot test against the player count and galaxy +0x54), the style is 2 (Spiral) and
     the year is under 2100 (0x834), it explores stars 0 to (players − 1).
   - *Stars 0 to players − 1 are always the homes on a Spiral:* the Spiral set-up
     (`FUN_1006c8c0`) calls the layout (`FUN_1006d9e0`, which fills the stars from the end
     so the arm tips come last, at the lowest numbers), then writes 0..players − 1 into
     the home table (galaxy +0x218) and shuffles it. The Cluster set-up (`FUN_1006ca18`)
     does exactly the same, so on Cluster maps too stars 0..players − 1 are the homes,
     but the rule tests only Spiral.
   - *No other version has it:* 1.2 and 2.0 give a Smart computer the stars within 9 ly of
     home before 2020; 3.0.1 and 4.0.5 give a Diabolical one the stars within 9 ly in its
     first turn (5.0.5 keeps that too). Those are by intelligence and on every map. 3.0.1
     lays Spiral and Cluster maps out in 2010 (`GiveGalaxyTemporaryCoords @f0df2` puts
     player i at star i until then) and its computers skip 2010 there; nothing in 3.0.1's
     ColonizeAndExplore or 4.0.5's code tests the style or the year 2100 (no 0x834 in
     either). So it isn't a leftover of the 2010 layout.
   - *Why unclear, not obvious:* three deliberate conditions (computers only, before
     2100, Spiral only), and a loop bound (the player count) that is only right because
     the author knew Spiral homes are stars 0..players − 1. It reads as a head start for
     the computers on the map where homes are farthest apart (arm tips), not as an
     accident. That it leaves out Cluster, which has the same home numbering, is the one
     sign of a slip, and it points the other way (to adding Cluster, not removing it).
7. **`FindCloseEnoughColony` mode 4 answers the last colony in the budget list when only a Colony Ship already out
   could get there** (`FUN_100829e0`; iOS `0x10002856c` and the Palm the same; 4.0.5's item 2 above, which answered the
   oldest). Read 13 Dec 2026: when no colony is within reach of the target but a Colony Ship fleet is, the routine
   returns the star of the last slot its first loop read (r29), not -1. That still names one of your colonies, a place a
   Colony Ship can be bought, and the colonize order first sends a Colony Ship already out (`FUN_10085070`), so what
   the answer was meant to be is not clear; left as released (`findClose` in `js/ai-original.js`).

---

## Palm 5 (patch 1.0.4.1)

The Palm program's own version is 1.0.4, so its patch is 1.0.4.1 (`rs.patchVersion`).
5.0.5's entries above apply to it, at the Palm addresses in `docs/coverage-palm.md`.

### Obvious bug (fixed in 1.0.4.1)

- **5.0.5's two, where the Palm code is the same:** `globalWarming` (DeductInterest
  `FUN_00050ed4`, the same test) and `scrapRange` (the computers are 5.0.5's code,
  `js/ai-original.js`). And (9 Dec 2026) `colonistFloor`: `FUN_00022f0c` takes the lost
  Colony Ships' colonists with `sub.w` at 0x00023032, no floor, as 5.0.5. And (12 Dec 2026) `valdez`: `FUN_00055844`
  draws 1 in 250 and compares the fleet's record with the name (`FUN_0002a4b4`), as 5.0.5. And (13 Dec 2026) `secondStop`: `FUN_00062f2c` measures the second stop from +0x76, as 5.0.5. And (24 Dec 2026) `wholeNames`: `FUN_0002a4b4`, the same comparison.
- **`palmPictures`: missing ship pictures.** A ship is drawn from an engine
  (6200 + (R + V − 8) ÷ 5, up to 5), a hull and a nose (6100 + (W − 1) ÷ 5, up to 5), but
  6205 and 6105 aren't in the program, so the fastest engines and strongest noses aren't
  drawn (`FUN_000128e8`). *Fix:* the top pictures there are, 6204 and 6104 (the Palm skin,
  `js/skins/palm/ui.js` `shipPic`).
- **`palmMessages`: a human's messages aren't counted.** The player record has room for
  3 outgoing messages (player +0x124 the count, +0x126 three records of 0x2e bytes, the
  gift count right after at +0x1b0), the computers stop at 3 (`FUN_00066fdc`) and 5.0.5
  greys out Send Message at 3 (`FUN_10061af0` @10061d88), but the Palm's Send Message
  (`FUN_000371d6`) and its Send (`FUN_000754b6`) never look at the count: a 4th message
  is written over the gift count and gifts, and the End Turn (`FUN_000500d4`) copies the
  outbox into a buffer of 0xb8 bytes a player (3 messages and the cheat notice), so more
  spill into the next player's. The remake can't play the overwrite and lets you send as
  many as you like (`rs.chatLimit` 0). *Fix:* three a turn, as 5.0.5
  (`js/rules-palm.js` `chatLimit`).
- **`palmHotSeat`: one person a game** (a limit, lifted as a convenience at Jake's ask, 7 Dec 2026, as 3.0.1F's
  `frTwoHumans`). The Players window's Add (`FUN_0003412a`) takes a human only while the game has no players, so a Palm
  game has one person and up to 8 computers (`palm-findings.md`, "Player slots"). Unpatched the remake keeps it
  (`maxHumans: 1`). *Fix:* up to 8 people take turns on one device, sharing the nine places with the computers
  (`js/rules-palm.js` `palmHotSeat`). **12 Dec 2026, at Jake's ask:** up to 20 people and 20 players, as 5.0.5's
  `twentyPlayers` (which the Palm's list takes the place of); the 10th to the 20th wear new colours of the Palm's nine outfits
  (`tools/extract/outfits.py`: the 10th to 16th the colours of the 16-outfit sets' own, the 17th to 20th the same four new ones).

### Quirk or design (left as released)

- Two Evacuate commands with two sets of jokes (`FUN_0003734e`, `FUN_00040232`).
- The debris of a battle nobody wins is lost (`FUN_00021960`), as 5.0.5.
- An Abundant start's slot order (`FUN_00026304`), as 5.0.5.
- Report 0x475 ("has just taken over for the computer player") never sent.
- "%s is cheating" (`FUN_00058cf6`): anti-cheat.

### Unclear (left; for the developers)

1. The hints are drawn from 4 to 43 (the demo from 4 to 52, past the 51 strings). The
   first three are the first turn's messages (`FUN_00026304` @000266fc, report 500 with
   1-3), so starting at 4 is meant; the demo reads past its list. The remake has no demo.
2. The Spiral head start, as 5.0.5 (above).
3. Moving a pile to "Empty Fleet" in Organize Fleets (`FUN_0004af48`, `FUN_0004adc0`)
   gives the new fleet a full tank (a Biological's empty), where Split
   (`FUN_00079ea8`) and 5.0.5 keep the fuel used; moving one into another fleet keeps
   that fleet's fuel and replaces its colonists. A slip or a convenience; the remake has
   no pile move, so nothing to fix.

---

## iOS 1.2.9 (patch 1.2.9.1)

The iOS program's own version is 1.2.9, so its patch is 1.2.9.1 (`rs.patchVersion`).
Its rule core is 5.0.5's recompiled (`docs/ios-findings.md`), so 5.0.5's entries above
apply to it, at the iOS addresses in `docs/coverage-ios.md`.

### Obvious bug (fixed in 1.2.9.1)

- **5.0.5's two, where the iOS code is the same:** `globalWarming` (the interest,
  `0x10003cb84`, inlined in the turn `0x10002dca8` with the same test) and `scrapRange`
  (the computers' step 7, `0x10002557c` = `FUN_100870a0`, paired with no difference).
  And `valdez` (the same test of the fleet's own name, `0x10002dca8`), and (13 Dec 2026)
  `secondStop` (step 19, `0x100027ad4`, the same measure from the fleet's own star).
  Not 5.0.5's `colonistFloor`: iOS already stops the colonists at 0 after a battle
  (0x100023158), so its rules have the floor unpatched.
- **`iosCharacters`: the Mac's characters read as Latin-1.** The string lists were
  carried over from the Mac resources byte for byte and read on the iPhone as another
  encoding, so MacRoman "™" (0xAA) shows as "ª" and "•" (0xA5) as "¥": the Speed tech
  names "PowerPCª" and "Speedy Gonzalezª" (Speed Tech Strings) and the curse
  "#!$@*$&@¥ª!" (Report Window Templates 50 and 66). A garbled message. *Fix:* "™" and
  "•", as 5.0.5 shows them (`js/rules-ios.js` `msgText`; the skin's own tech-name
  labels are the skin's).
- **`trSpiesReport`: the Turkish spies' report is the credit report.** In `tr.lproj`
  Report Window Templates 124 ("Your spies have stolen some technological secrets from
  %s!") is a second copy of 123, the line-of-credit report. A translators' slip, kept as
  shipped in vanilla play. Only in a Turkish game (iOS and Android). *Fix:* the report in
  Turkish, **the remake's own wording (not in the app)**, in the style of the other
  Turkish reports: "Senin casusların %s den bazı teknolojik sırlar çaldı!"
- **`trLostWord`: "lost" left in English in the Turkish colony-destroyed report.**
  Report Window Templates 11 reads "Sen gemilerinin  %slost%d miktarını kaybettin": the
  English "lost" is glued to the number (the remake's other listed Turkish report that
  took the English template's fillings, 38, has no stray word). Only in a Turkish game.
  *Fix:* **the remake's own wording**: 38's phrase for the same clause, "Sen
  %sgemilerinin %d tanesini kaybettin" (the word is the translation's own "kaybettin").
- **`autoAway`: Auto Play goes on while you're away (Jake, 25 Dec 2026: "match the real apps, but let the patch provide the option of
  continuing play").** `-[AppDelegate applicationWillResignActive:]` (0x100006ef0; Android 1.2.8 0x1dab38) saves the game, puts 0 in the Auto Play
  switch and writes the preferences, so leaving the app for anything stops it. More the port's design than a slip; here by Jake's word.
  Unpatched, the iOS and Android rules stop the run when the page is hidden, in every look (`rs.autoAway`, `js/skins/classic/ui.js`). *Fix:* it isn't stopped.
  A browser slows a hidden page's timers, and a phone may pause the page until you come back. `node tools/autoplay-away.js`.

### Quirk or design (left as released)

- 5.0.5's, as above.
- Evacuate asks for every colony, and Kansas's line now has a Cancel button
  (`tryEvacuatePlanet:` 0x1000941e0): a new design.
- The straight quotes and apostrophes of the reports, and report 135's "." for "…":
  the port's own wording.
- The Allow Debt switch starts at "No" each time Build Ships opens (settled 12 Dec 2026:
  each opening makes a new dialog (+[DialogLayerSprite dialog] 0x1000bc964: alloc, init, initDialog), whose slider is new (SliderArray's init ends with setValue: 0), and only initDialog, layout and determineCapacity touch debtSlider, the last reading it).
- "Hope" and "SparksMcGee" among the star names; a saved game's "Sparks McGee" is
  renamed on loading (`0x10003c2c8`): the name was once too long for a star's 11
  letters.

### Unclear (left; for the developers)

1. 5.0.5's first two above: shares used as they stand, and dipping raising the
   borrowing limit.
2. Money over ten million: the number formatter (`0x10003cd4c`) writes "$12.345M",
   and other numbers that size "12,345K". Settled (October 2026): 5.0.5's `FUN_10055050`
   does the same, so it is 5.0.5's design, played as such in both rulesets (`rs.fmtNum`,
   `rs.fmtMoney`); 1.2 to 4.0.5 write "12,345K" too, the Palm every number in full.

## Android 1.2.8 (patch 1.2.8.1)

Android 1.2.8 is the iOS program recompiled (Apportable), so iOS 1.2.9's entries above
apply to it (`I.fixes`, `js/rules-android.js`), and its patch is 1.2.8.1. Its own:

### Obvious bug (fixed in 1.2.8.1)

- **`battleScale`: battle windows taller than the screen (Jake's A2, 9 Dec 2026).**
  iOS 1.2.9's `-[BattleStageLayer setup:]` draws the battle window at scale 1;
  Android 1.2.8's (0x232630) has no `setScale:`, so the window keeps the scale of the
  game's other windows (1.5 on a Fire tablet) and, with many groups, grows past the
  screen: its title, cross and round line go off it and only Back closes it
  (`docs/issues-505-android.md` A2). *Fix:* iOS 1.2.9's own, scale 1. It is a look,
  so it acts in the android skin (the remake's skins draw the window their own way).
- **`windowsOnTop`: lines through every window (Jake's A1, 9 Dec 2026).**
  On the Fire every window is opaque, but what the program draws as lines comes out on top of it: the
  sidebar's frames, the bars' grid lines, the graph's lines (its fill and legend stay under) and the fleets'
  paths (shots 181405, 181415, 181425, 182211 and every battle window; words and pictures stay hidden). iOS 1.2.9
  draws its windows cleanly (Jake's iOS shots), so it is the port's. Jake, 9 Dec 2026: kept as released, the
  patch fixes it. Unpatched, the android skin with the android rules draws those lines again on a layer above
  any open window (`a1Paint`, `js/skins/ios/ui.js`); *fix:* no layer.

## Gemini's rules (Claude's patch, 20 Dec 2026)

Not an original version: Gemini's AI homage (`js/rules-gemini.js`, `js/ai-gemini.js`, `docs/gemini-rules/`). Its hand-off
listed "endgames can stall in large galaxies" as a known issue; Jake asked for a patch ("funny for Claude to have to save
the day yet again for the poor Gemini", 18 Dec 2026). The ruleset has no version number, so the patch is called Claude's
(`patchVersion: 'Claude'`). With the patch off the game is Gemini's, unchanged: 24 test games played identically before and
after (`docs/gemini-rules/tests/test-gemini.js 24 400`, outputs compared line by line).

### Obvious bug (fixed in Claude's patch)

- **`monsterBudget`: no warships after the first Space Monster.** `manageDesigns` made the first Biological design found the
  computer's only warship for good ("use it as the main fighter"). A monster costs no metal but its money cost grows past a
  fighter's as tech rises (test game 1, turn 400: $1,344,000 a monster against $182,000 a fighter), so the computer never
  afforded one and stopped building warships. *Fix:* the monster is the main warship only while it costs no more than the
  fighter design.
- **`huntFleets`: fighters never attack ships.** A player is out only with no colonies and no colony ships
  (`checkElimination`, `js/engine.js`), but `manageFleets` sent fighters only to enemy colonies and unexplored stars, so a
  beaten player's last colony ships kept them in the game for ever (test game 1, turn 400: the loser's last three colony
  ships sat at the winner's own colonies Moria and Adhara). *Fix:* a star where the player has seen enemy ships (`know().enemyShips`)
  counts as a target too.
- **`bankruptOnce`: a bankruptcy every turn** (27 Dec 2026). `economy` set the debt to 80% of the borrow limit ("to provide a 1-turn cushion against looping", its own comment) and then took 30% of
  every colony's people, and the limit is five times their income, so it fell below the debt and the next turn was bankrupt again. *Fix:* the limit is worked out again after the people have left, and the debt is 80% of that.
  Measured: 30 games, the debt put just past the limit on turn 6. Unpatched: bankrupt every turn until knocked out, 30 of 30. Patched: once in 29, twice in one. `node tools/why-check-ai.js` plays half its Gemini games patched.

Measured with the first two (`test-gemini.js 60 400`): 32 of 60 games end within 400 turns unpatched, 41 of 60 patched. No broken numbers either way.

### Design, kept

- What still stalls: high-tech fighters cost $2-4 million each (every design takes the player's full tech in every field), so
  a winner short of money cannot finish a holdout of one or two colonies (test games 2, 6, 12 and 19, patched). That is
  Gemini's economy, not a slip, so the patch leaves it.
