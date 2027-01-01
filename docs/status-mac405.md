# Mac 4.0.5: status, screen by screen

**Read this first when working on the Mac 4.0.5 skins (`mac4`, `mac4c`).** As `docs/status-301.md` for 3.0.1: each line is one
screen or part of the original; it is done only when the remake matches Jake's capture (a few pixels off is fine) and the
**Evidence** column says where each part came from. Update the line in the same commit as the work.

Sources (private repo `nostalgia-ho-sources`):
- Captures: `audit/mac-4.0.5/captures/mac405-jake-shotNNN.png` (Jake's games, System 7.5 colour, 640 x 480: won 001-192, lost 193-251;
  armageddon 167-187). Mac OS 9 screens: `audit/mac-4.0.5/captures-os9/`.
- Code: `decompiled/mac-4.0.5/` (the 68k half with MacsBug names; `c/<segment>/<address>-<routine>.c`, `asm/`, `index.tsv`).
  4.0.5 was built with CodeWarrior, 3.0.1 with MPW, so the byte comparison (`audit/mac-3.0.1/routines-301-405.tsv`) says nothing:
  each routine is read.
- Words: `HOLANG.mac405En` (js/lang-data.js: 4.0.5's own STR#, MENU, DITL, DLOG and CNTL, `tools/extract/languages.py --mac405-en`).


**Two measures, not one.** The table below goes screen by screen against Jake's captures: every row is done or close (no row wrong).
The display audit (`docs/display/mac405.json`, begun 30 Nov 2026, finished 2 Dec) has a row for each of the program's 756 routines: 363 shown to draw nothing (the call graph), 289 matched, 2 fixed, 102 not shown, none open. The 363 that were open were decided on 2 Dec by their names and calls: each window's routines tied to the skin function that builds it (`js/skins/mac12/ui.js` for the 4.0.5 windows, `js/skins/mac4/ui.js` for the title and its licence lines, the shared page for the battle replay and the bars), the turn's rules routines to `js/rules-405.js`'s reports, and not shown with the reason: AppleTalk play and the mailbox file, the Chat and Server windows (network only), printing, the licence dialog, the start-up checks, the Mac OS file questions, and the runtime library's unnamed segments (a console window no game routine opens). The one gap it found, the Terraform Planet Dialog (DLOG 4130, "Planet Info For:" with the planet's picture: `DoTerraformDlg`, `DRAWFRACTALPICT`), is built (commit 1c2d05e): a click in the planet pane (not its slider column) or a double-click on a colony's name in the budget pane opens it for the selected star; its fields and strings (STR# 6170), and the picture (PICT 6000-6005 by the planet's temperature over your home's, 6050 in black and white), are read from the code. No one has captured it yet, so it shows the "i" mark (built from the code). Many rows were decided window by window (the window was checked beside its shots), not routine by routine; the audit's own rows say which.

## What is left (inventory, 7 Dec 2026; each item checked against the code that day; keep it current)

Done 1 Jan 2027 (Crossover 82): a wide name in the Build / Design list, condensed as the program does it: `docs/status-301.md`, "What is left".

Done 1 Jan 2027 (Crossover 79): under other versions' rules, the money row that read $0, "Radical" with no bar, long reports: `docs/status-301.md`, "What is left", has them with 3.0.1's.

Done 30 Dec 2026, **the menus as the program's on System 7.5** (3.0.1's too; `js/skins/mac12/panel.css`): 16-pixel rows on white, the greys 136, the keys' column 23 before the edge, the chosen title black for 10 pixels either side of its word (it was 19-pixel rows
on grey, with a blue title). 4.0.5's six in colour beside shots 011-014, 023 and 166: every pixel the same but the mouse pointer, and the commands on in one game and off in the other. Black and white has no grey, so dotted lines and stippled words (`captures-system75-bw/`, shot 06).

Done 30 Dec 2026: a battle's keys, Space in a box of words, and the way finder's stops: `docs/status-301.md`, "What is left", has them with 3.0.1's.

Done 26 Dec 2026: the program's own windows in German, Spanish and Turkish, the Window menu's Tech Spending and Report windows shown and hidden (@83eec, @1a1304), "Let 'em Die" in 3.0.1's alert and "Why?": `docs/status-301.md`, "What is left", has them with 3.0.1's.

Done 27 Dec 2026 (Crossover 61): Give, Surrender To, Send Message, Alliances and the skills list go by the player's number (galaxy +0x318, also the picture: SetCellsToPlayers @10188c, SetAllianceLists @103880; shots 020 to 022), not the order they joined (`numbered405`, `js/rules-405.js`).

Done 26 Dec 2026 (Jake's recording of 3.0.1): a spending bar, and the planet's slider, stood still while dragged and moved only when let go: each step replaced the pane's first box, by then off the page (since 32feb9d0 at the latest, 17 Dec). Now drawn at every step, as DoHBarClick's loop does. `tools/bar-live-check.js` holds it.

Done 26 Dec 2026: Radical Research was still the remake's window; now the program's (DLOG 6170, DoRadicalChoiceDlg @1529e2, its icon and struck-out words @152d7a and @152cb8). Matches Jake's captures 009 and 010 to the pixel (this file said there was no capture: wrong, Jake put it right the same day); they showed the Mac has no full stop after a program's name, as Windows has, and the line through it one pixel longer. A fleet dragged past its fuel makes no sound (the remake's beep is gone), and by touch it has the program's alert as the mouse has. `tools/own-windows-check.js` holds them, modern conveniences on.

Every row below is done or close, and every window and alert 4.0.5 shows has been checked against a capture (Jake's System 7 set and
Claude's Mac OS 9 ones in SheepShaver); docs/missing-screenshots.md lists no whole screen for 4.0.5, only two smaller parts never seen in a
capture: ~~the title bars and the pressed End Turn clock in black and white~~ (17 Dec 2026: captured on Mac OS 9 in SheepShaver, black and
white; `audit/mac-4.0.5/captures-os9-bw/` in the private repo. The clock, its pressed state and the windoids' title bars now match; the
map window's title bar is the System's (WDEF 1001 only calls WDEF 0), so Mac OS 9's doesn't stand for System 7.5's, ~~which stays uncaptured
in black and white~~: captured 18 Dec 2026 under System 7.5.3 in Basilisk II, `audit/mac-4.0.5/captures-system75-bw/`; the title bar,
active, already matched pixel for pixel; fixed then: its shadow (black at the frame's top-right and bottom-left corners, which colour
leaves white), the inactive title in black and the frame black, and the map no longer drawing over the divider's second column and the
title bar's black row, which stay black in shots 008 and 3.0.1's 012; the menu bar's balloon and application icon in black and white
match too). What is still open:

- ~~**The picture beside "You told ..."**~~ done 24 Dec 2026, the small picture of a message to Everyone too, from the running program (docs/405-findings.md, "Found with the saved games").
- ~~Its saved games read and written~~ (24 Dec 2026: `js/ho4-save.js`, docs/game-file-20.md, "Mac 4.0.5"); Windows' games opened too, as the program did or with their History (the same day, "The two 4.0.5s open each other's games").
- ~~The Auto Play window doesn't show that a saved game has it on~~ done 24 Dec 2026: JoinCurrentGame @143b32 turns "Have computer play for me" on by the player's bit in the file (`tools/autoplay-check.js`). Unpatched, a game saved on Auto Play now plays on by itself as it opens, once its reports have gone by, and the saved game keeps it on until the Auto Play window turns it off; the patch (`autoOpens`) opens the Auto Play window first and waits for OK (Jake's word). Watched in 4.0.5 (Basilisk II, the plain program: the private repo's `audit/mac-4.0.5/autoplay-2026-12-24/`). Under Auto Play the radical cards and a battle's result take OK by themselves after the same seconds (@1529e2, @6094e; Windows' FUN_00471587, FUN_00422339): before, they stopped it. And the sorted planet list is kept at every End Turn (EndTurnMenuCall @e0920), not only after an order as in 3.0.1 (`rs.keepsSort`): from the code, 4.0.1's too; none of the kept turns has the case.
- ~~Compare Players and Show Skills had the wrong frame in black and white~~ done. in the plain double-lined box now, as Auto Play: DLOG 6050 and 6100 are procID 1 in the program's resources (as in 3.0.1's). They had a thin line and a shadow. (25 Dec 2026)
- ~~Many reports played the wrong sound, and the one the bubble opens with should be silent~~ done: by the program's table now (PlayAnnounceSound @151b6c, InitAnnouncements @151efa). A click in the Report Window plays the report's sound, the credits open About, an alliance's report opens Alliances, and the space below the last beeps (@150498, @1523c2). From the code, checked in Chromium by `tools/sounds-check-34.js` (every report, by its number); not heard in the running program. (25 Dec 2026) **26 Dec 2026 (Jake):** turning to the next report played the remake's own click before the report's sound, two clicks where that sound is the click; the program plays the report's alone, and nothing as the last one goes (GoToNextAnnouncement @152184; 3.0.1's @161bc8). Fixed, and `tools/sounds-check-34.js` now turns the reports by click and by space bar.
- ~~The program's own keys did nothing on the map~~ done. 25 Dec 2026: typing a planet's name picks it (KeyPlanet: seven letters, a new start after two seconds), Tab and the arrows go through your fleets there (TabThroughFleets), Return and Space turn the reports (KeyTheHo). Read in the code, not tried in the running program; the remake had only 2.0.1's, and none here. The remake's own: the spending bars can be reached and moved from the keyboard. `tools/keys-check.js`.
- ~~Auto Play stopped at a win~~ done 25 Dec 2026: it stays on, and once anybody has won the reports wait to be read (IdleTheHo @1a14bc-1a14c0); it stays on after a loss too (`rs.autoEnds`, `docs/autoplay-versions.md`, `tools/autoplay-end.js`). From the code; not seen in the running program.
- ~~A network game saved too early hangs, and the remake opened it without a word~~ done 25 Dec 2026: it says what happened, and the patch gets it going (`earlySave`, `docs/fixes.md`).
- ~~A battle's result and the end's windows wait for ever with Auto Play off~~ done 25 Dec 2026: they take OK by themselves after five minutes, as the radical cards did already (18000 ticks: DoOneBattle @6094e, DoRadicalChoiceDlg @1529e2, SimpleOKDialog @17209e, by TIMEDOKMODALFILTER @a05fa; `rs.okAfter`, `node tools/ok-after-check.js`). From the code, not waited for in the program.
- ~~4.0.5's own windows and its main window's panes were in English in a French game~~ done 25 Dec 2026. There was no French 4.0.5: the words are 3.0.1F's where the English is the same or says the same of the same thing
  (« Placements: » for the savings, « Contrôle: » for the owner), else **the remake's own**, in its manner, and the places are ours to fit (`WORDS405F`, `LINES405F`). The menu bar's clock goes where the menus reach it, as System 7.5's own does: seen in the running 7.5.3 with 4.0.5's menus renamed
  (`audit/mac-4.0.5/menu-clock-2026-12-25/` in the private repo: there while the last name ends 7 pixels before it, gone at 3). And the colour look's menu names were 5 pixels too far apart, in every language: fixed, 15 as in shot 008; the French ones now fit with the clock. `node tools/french-windows-check.js`.
- ~~You Won and You Lost in 3.0.1's box (227 x 249)~~ done 25 Dec 2026: 4.0.5's own (SimpleOKDialog's DLOG 5040 and 5050, 226 x 262; shot 163), written before but put aside by 3.0.1's; in black and white with their picture, which was missing. And the one-button
  alerts in the game's language, none in the page's plain window (`docs/status-301.md`, the same day; `node tools/alert-box-check.js`).
- ~~The planet in its hat beside the words of a StandardAlert~~ done 24 Dec 2026 (StandardAlert @171fc4, DLOG 6140 and 6141: 240 x 200, PICT 3020 or 3520; 3.0.1's @13030 the same), beside the private repo's `audit/saves-there-and-back/4.0.5-across-mac-gone.png` by eye, not pixel by pixel. Words too long for the box still come in the plain window.

**Shared with 3.0.1** (the skin draws them with the same code; docs/status-301.md, "What is left"): the Preferences' choices all work
(Show Fleets Paths and Automatically Sort Planet List 7 Dec; 4.0.5's SortPlayerStars @171e7e is the same code, OpenPlayer @e000c reads
+0x6e, DrawFleetPaths +0x6c; the 4.0.5 skin draws no Sort button, so only the End Turn sort applies there; the battle's three, below);
the panes' scroll bars and colours (checked against shot 008's numbers before), the drag bar that resizes the panes (ClickInDragBar
@110a10: 3.0.1's code with 'Stup' +0x80; done 7 Dec, `dragBar301`), the fleet drag (FollowPathDrag @110dca: 3.0.1's, with its scroll steps
4 and 6, StandardAlert 11 and 18 from STR# 6180, the empty colony ship's alert only for a one-leg path, and a ⌘-click on a star sending the
selected star's fleet there, ClickInGalaxyMap @110310; done 7 Dec, docs/status-301.md item 15; its turn-ended warning is a network
game's, not built) and the size-30 ship pictures on white in Organize Fleets (DrawShipPicture
@f40b4 has 3.0.1's hilite swap; DrawOneOrgFleet @f3f6c). The items that were 3.0.1's routines were read again in
4.0.5's code (7 Dec): the map at zoom 6 (DrawOneColorStarSubProc @112206: the same 50% white over the colour table, DAT_00efd912, whose
index 5 is black where 3.0.1's is a near-black grey), novas (@112206 paints a black oval once the counter at star +0x72 is over 110; its
exception, the counter above the year less the years a turn with the icon 1403, never holds after the update that sets it to the year
less 10, so a star is gone from the turn after it blows, as in 3.0.1), the Report Window's scroll (ScrollReportToCurrentDate @1528ec,
from OpenPlayer at every new turn: FindDateMessageNumber @152974 finds report 1012 "Year %d." of the year, or at year 2000 with the help
messages on, the top), and the End Turn clock (EndTurnButtonShowing @111944: End Turn sets the player's year, DAT_00efd994, to the year
plus 1, so the clock shows exactly while the turn is open; no hot-seat case, no wait for the reports, as the remake has it). 4.0.5's
DrawAnnounceBubble @151f90 has only the reports' branch: no Fix Spending line in the bubble.

**The battle routines, read again in 4.0.5's code (7 Dec):** HaveGroupShoot @618fa (its decompile failed: read in the assembly) is
3.0.1's but for a second loop (each ship's shots, as rules-405 has them) and its 'Stup' fields 0x10 later (+0x58 Fully Animated, +0x5a
Groups Shoot Together, +0x60 the battle speed, +0x64 a bolt's step; 'Stup' 1000's defaults 1, 1, 10, 1, as 3.0.1's); BattleWait @64398
has the same 30-tick cap. So the window's timing, Preferences, bolt, planet's people and mirroring are 3.0.1's (status-301 item 8).
4.0.5's own, now drawn: **DrawShipPicture @f40b4**'s whole 120 x 40 pictures, the Dreadnought 2263, the Biological 2261, the basic Scout
2260 and a Scout with weapons or shields over 7, 2262 (also added to the mac4 skin's `shipPic`, which lacked it), the tanker's middle
2758, its hidden designs at 10/10 and 13/13 (the battle window had 3.0.1's pictures for all of them); and **DrawDreadnoughtsIdle @62170**:
while the battle waits, at most every 10 ticks, the Dreadnoughts' next frame (12263-12277 in colour; 2263 again in black and white) and
each living group of them drawn again, picture, damage and stars. rules-405's `shoot` keeps every shot as rules-301's does (the digest
without the shot lists unchanged; with them 405 is now fcf9aeda1f703037, mac405 b9621f7c1d15f8e8).

**4.0.5's own:**
1. ~~The Help menu's icon~~ (done 7 Dec: "The screen's frame").
2. ~~The budget bars' lengths~~ (done 7 Dec): DrawHBarControl @50a80 read; DrawBudgetRect @115252 passes it 100, so a linear bar is
   (1000 + share x 77 - 1) / 1000 pixels and a log bar GetHPercBarAmt @50a40 (the first pixel from 1 worth more than the share, less
   one; the table from InitHLogBarAmts @50924, 3.0.1's formula). Shot 008 is in Log. The remake's opening shares (Ships 650, Tech 250)
   give 64 and 40 pixels, and the Ships and Tech bars now match shot 008 with no pixel different; the "shorter" Ships bar was not
   seen again. Two slips fixed on the way: the remake's lookup stopped at a pixel worth the share itself (one short when they are
   equal, and the 100% tick at 76 for 77; 1.2's and 3.0.1's GetHPercBarAmt are the same code, so all three are fixed), and "100%"
   ended 5 pixels right of the code's left + 123 (now on shot 008's pixels).
3. ~~Graph History's colours~~ (done 7 Dec): DRAWGHBARGRAPH @102f46 and DRAWGRAPHBARS @102c40 take each series' colour from the
   table SetupMiscStructures @1a0cba fills (-$272a(a5), R G B): Income 9090 7171 3a3a, Metal dddd 0808 0606, Ship Money 4646 0000
   a5a5, Ship Power 1f1f b7b7 1414, Population 5656 2c2c 0505, Range 7ffe 0 0, Speed ffff 6464 0202, Weapons 0 0 d4d4, Shields
   4040 4040 4040, Mini never set (black). Through the 8-bit screen (css8) the first three are shot 018's #996633, #dd0000 and
   #330099 exactly; the others are now #00bb00, #663300, #770000, #ff6600, #0000dd, #444444 and black (they were the Windows
   table's). Also built from the same code: in black and white, no grey ground, frame or shadow, the legends black and each line
   black in black, dkGray, gray or ltGray by series mod 4 (no capture of it: inferred from the code).

**Jake's answers (7 Dec):** all three settled. The New Game window round Create New Galaxy: what is not the original's goes under
modern conveniences, so File > New Game… is the dialog alone and the remake's window moved to the Ho! menu ("New game options…"). The
gap after the digit 1: not the original's, and already gone (fontlsb.py, 20 Nov): the menu bar's clock "Fri 1:35:55 PM" now matches
s7-67 pixel for pixel. Save: "why not allow people to save on the fly?": File > Save Game keeps a copy (Modern conveniences below).

**From Mac 3.0.1's comparison (23 Dec 2026):** played beside the remake from the same saves (`docs/status-301.md`, "Found by playing the same saves in both"), 3.0.1 showed faults its 4.0.5 rules
shared. Fixed here from 4.0.5's own code (Windows and Mac): alliances count from a player's own next pass 1 (FUN_004320f8, FUN_0042210e, FUN_0043bd5f); surrender in the first pass; exploring in the
second; battles in the galaxy's order; a joining ship doesn't refuel; the computers' messages through the outbox. Its black-and-white map marks a fleet at a star with the same 5 x 5 grey square (`DrawOneBWStarSubProc` @112b46; from the code). ~~Open: 4.0.5 itself hasn't been compared~~ (compared 24 Dec 2026, next section). **Open:** whether Graph History's
seven-figure scale and black-and-white icons need what 3.0.1's did.

## Found by playing the same saves in both (24 Dec 2026)

4.0.5 and the remake played the same 373 turns from the same saved games (`docs/game-file-20.md`, "Comparing 4.0.5's games exactly"). Each fault below was settled from 4.0.5's code and is fixed; the last run has no
difference left. Those marked W are Windows 4.0.5's too (`js/rules-405.js`), from its own code or the Mac's twin routine.
- W, found when the sessions' work was joined: **2.0's own settings reached 4.0.5** through the rules it inherits (`fleetsNewestFirst`, `scrapWhole`, `budgetSlots`, `moveSlot`, added to `dos` for the 1.2 comparison); switched off in `js/rules-405.js`, as 3.0.1's were.
- W: **Each computer plans at the start of its own first pass** (`DoOneTurn` @c0142), when those before it have already paid their interest and colonies: from 2500 on the richest and the poorest it reacts to could be others.
- W: **A person's sixteenth ship type:** past 15, unused types older than the newest of their class are scrapped, oldest first (the preference is on in both programs; `ScrapFleetsAndTypes` @c1920).
- W: **Battles** each draw a seed and are fought from it, so either program can review the other's.
- W: **A name left behind** by a scrapped type still counts as taken for the next one (`GiveTypeCoolName`).
- W: **When the last person is out**, everybody's home is shown with the map (`ExploreEverything` @8464a), and the turn's change in income and metal is worked out before the end takes it all.
- W: **"I like you."**: a message about the reader says "you" (STR# 6170.19); My Stats gives gravity and temperature against the reader's own home (`GetReportString` @1507d4).
- W: **The Graph History's technologies** are the player's standing among those still in, as 3.0.1's (`SaveGraphInfo` @d1852).
- **The Mac alone:** costs in 80-bit numbers (a dollar or a metal now and then); the population milestones count a colony at the first star (`CheckPlateaux` @d1706; Windows leaves it out); some reports' own words.
- **The Mac alone: Peter's and Howard's planets.** The colour program does show PICTs 3115 and 3116 for a rich colony of a man of that name (the depth test @d0344, which the decompiled C leaves out; seen on the running program's
  screen and in its files). The colour skin now always shows them; Full Hoedown adds them in black and white.
- **New ships joined a fleet that was on its way** (found by Windows 4.0.5's turns, 24 Dec 2026; both 4.0.5s). A fleet waiting at a star with a route was joined by a ship of its design bought there, and the two flew on together. The programs join only a
  fleet without a route (fleet +0x12 on the Mac, +0x16 in Windows; `BuildAFleet` @722c8, `BuildAShip` @f2ac6, `FUN_00462105`, `FUN_004691c4`). 3.0.1's rule had it right.
- W: **A computer's short messages carry a player's number** that no words show: its own twice with "I need money" and "I need metal", the receiver's with "Thank you!", "Sorry!" and "#!$*@%$&!" (`FUN_00463030`, `FUN_004648d2`; the Mac's `ComputeStatus`,
  `MsgReactDetermineAllies`). The remake wrote 0. Only the saved game holds it.
- W, found by Mac 4.0.1's turns (24 Dec 2026), the code the same in all three: **a computer that decides to surrender does it that same turn** (`DoOneTurn` @c0142 plays it, then calls `SurrenderIfDesired`); the remake had it wait for the next. The other
  computers' own reports now say so too, and the surrendering player's change in income is 0.
- W, the same: **"... has just been eliminated"** comes when the turn opens, after all the turn's own reports (`CheckEndGame` @e0276), not among them. And with nobody left in, a dead star on the shown map carries the year too (`ExploreEverything`).

**Later on 24 Dec 2026, from the computers' reports** (not compared before; `docs/game-file-20.md`, "4.0.5's and 4.0.1's computers' reports"): a computer gets every report a person does, and the file keeps them; the alliances' reports and the armageddon switches' come in the order dealt at the start (+0x318), Mac and Windows; Windows' "can no longer reach" is read and written as its file has it. All fixed.

## How the skin is built

`js/skins/mac4/ui.js` sets `window.HOMAC4V` and loads `js/skins/mac12/ui.js`, which runs as version 4.0.5: the 3.0.1 path (`V3`) with
`V4` for each of 4.0.5's own routines. **The reason:** 4.0.5's `ResetWindows` @8477a is 3.0.1's @f4b9a line for line, with a third
floating window (Chat) placed in the middle; so the information column, the map window and the windows along the foot are 3.0.1's
arrangement. `mac4/ui.js` keeps what is 4.0.5's own: pictures, planets (`starLook`), report pictures and sounds (`messageLook`), ship
parts (`shipPic`), the title and the End Turn picture (`window.HOMAC4`, applied last by `js/skins/mac3/pictures.js`).
The earlier skin (the classic page with three floating windows over it) is gone (19 Nov).

**The rule:** a part still drawn by the 3.0.1 path is `3.0.1` below until 4.0.5's routine has been read and the capture compared.

## Status key

`wrong`: the remake shows something else. `3.0.1`: the 3.0.1 skin's part, not yet checked against 4.0.5. `close`: matches but for
listed details. `done`: matches.

## The main screen

**20 Nov: Jake's first look found the screen far from his shots, though the panes had been marked done one by one.** The whole screen, as it
first loads, had never been put beside shot 008. It now is, at 640 x 480 and at 1280 x 960 (x2): `tools`-less, a Playwright screenshot of
`?skin=mac4c&rules=mac405&skill=novice` halved and set beside the shot (the scripts are in the session's scratchpad; the method is what
counts: the whole screen, then each part zoomed x3 beside the same part of the shot). Every row below says which shot it was checked
against. "close" lists what is still off.

| Part | 4.0.5 routine | Status | Evidence / what is left |
|---|---|---|---|
| The screen's frame | `ResetWindows` @8477a, System 7.5's window definition | close | `html.mac75` (js/skins/mac12/panel.css, `frame75` in ui.js), measured in shot 008: menu bar 20 rows; desktop pattern (one black dot in four, the next row offset by two); map window frame (1, 21)-(638, 370) with its shadow; its 17-row title bar (stripes, close box, zoom box, the title in Chicago 12 centred: "Jake in Milky Way in 2000"); the column x 2-226, two black columns, the map 229-637 x 40-369; Tech Spending's windoid (1, 371)-(227, 478) and the Report Window's (387, 371)-(638, 478), 9-row title bars with close boxes. Wider or taller than 640 x 480 goes to the map window. The menu bar (21 Nov): white with its black line, as System 7.5's (it was the remake's grey); at its right the Date & Time clock ("Sun 7:25:45 PM", Chicago 12 in (102, 51, 204), ending at 569, this computer's time) and, in colour 4.0.5, the application's icon at 611 (icl8 200 shrunk to 16, outlined). The Help menu's balloon (7 Dec): 15 x 15 at (579, 2), the pixels of s7-67 (3.0.1's shot 012 at 580): System 7.5.5's icon -16490,
whose ics8 is those pixels exactly; in black and white its ics# -16490, the dotted balloon (read from Jake's System 7.5.5 Color disk;
~~no black-and-white capture~~: matched pixel for pixel under System 7.5.3 in black and white, 18 Dec 2026). The application's icon (7 Dec): System 7.5 makes 4.0.5's from the program's own icl8 200 (not the Color Picts file's) by
taking the highest palette index of each 2 x 2 block (tools/extract/shrink_icon.py: all 256 pixels as s7-67; the earlier shrink was 99
off); 3.0.1's is its ics8 200, exact too; both at (608, 1-2). In black and white (mac3, mac4) the 1-bit members: 3.0.1's ics# 200, 4.0.5's
ICN# 200 made small by the same rule (on one bit: black where any of the four is black; the rule is the highest index, not an OR of
the indices, which is 91 pixels off s7-67). The clock a row lower (its ink from row 6, as both shots). The menu bar's
right end now matches s7-67 but for the screen's rounded corner. Jake: the Ho! menu in the Apple menu's place is fine. The same frame serves 3.0.1 (checked against its shot 012). |
| End Turn clock | `DrawTimeClock` @115af2, `EndTurnButtonShowing` @111944, `GrowMapWin` | done | PICT 5500 at the map's (1, 1), always shown while the turn is open (reports read or not), the turn's time ("%d:%02d", hours and minutes) in green (0, 187, 0) Geneva 9, a 2-pixel orange (255, 153, 0) seconds hand 23 long from (28, 30); a click ends the turn; PICT 5501 pressed. Shots 008 ("0:00"), 031 ("0:02"). The time left-aligned at (20, 43) (the code's MoveTo; shot 008), not centred (fixed 17 Dec 2026). Pressed (FollowButtonClick @171d38): PICT 5501 alone, no time or hand; PICT 5500 alone while the pointer is off it (fixed 17 Dec 2026). Black and white (captured 17 Dec 2026 on Mac OS 9): white time, the hand a 2 x 2 pen from (29, 29) in a 50% grey pattern, black on white; straight hands match pixel for pixel; ~~slanting ones within a few pixels~~ all 60 seconds now match pixel for pixel (18 Dec 2026: every second captured on Mac OS 9, the 2 x 2 pen's stepping worked out and drawn by `hand405` in `js/skins/mac12/ui.js`; the colour hand's footprint matches shots 008 and 031 too). Not settled: why six angles (96, 174, 276, 318, 330, 354) round their ties the other way and two (204, 210) step differently near the hub; those are copied from the captures, not derived. |
| Report bubble | `DrawAnnounceBubble` @151f90 | done | the region at the map's bottom left (3 in, 185 x 79), the icon at (12, 12), the sentence from (50, 6) to the right less 8 in Geneva 9 (the bitmap's 12 CSS pixels: it was drawn at 9 and came out shrunk), 10-pixel lines, "more…" at (50, foot - 5). Shot 008, x3 crop: within a pixel. |
| Scroll bars | System 7.5 (colour) | done | the map's (16 wide) and the Report Window's, and the panes' 12-wide ones, copied from shot 008's pixels: arrow boxes, dotted track aligned to the screen, thumb with its grip, the grow box; the panes' bars pale with outline arrows when there is nothing to scroll. The pale bar's outlined arrow is its own shape (10 wide, a 2-pixel tip), and the colony list's bar starts on the pane's rule: that bar now matches shot 008 in every pixel (21 Nov). |
| Money pane | `DrawIncomeRect` @113340 | done | as before (shot 012). |
| Fleet pane | `DrawSelectedFleetInfo` @114c12, `DrawOneFleet` @1148d6, `RecalcFleetsAtNewStar` @110644 | close | as before; its scroll bar now System 7.5's (shot 008: 216-227 x 129-170). A colony fleet's "Full" / "Empty" in the third place (STR# 6070.19-20) beside Jake's System 7 capture 4 ("Empty" at his own colony Acamar), the others' "Scrap: %s" beside shot 008: both match (21 Nov). |
| Planet pane | `DrawPlanetRect` @113ab0 | close | as before. The star field scattered from the start, as 4.0.5 deals it (SetupMiscStructures: each star's h 0-127, v 1-64; shot 008), 21 Nov. |
| Players and budget pane | `DrawIconRect` @11537c, `DrawBudgetRect` @115252, `DrawHBarControl` @50a80 | close | shot 008, x2 crop: players 22 rows apart from the start of the game (all seven in 2000), icon (10, row + 7), your icon PICT/ics 1406 (4.0.5 numbers its small icons as its planets: 1000 is a planet), name (29, row + 19) with its shadow, the check mark's own pixels, the bar 78-90; the budget from 90, grey #cccccc: "100%" alone at the right with the ticks (no Sort, "0%" or scale's name), Ships and Tech, then a rule and the colonies with their own scroll bar below it. The bars' lengths are DrawHBarControl's (own item 2, done 7 Dec): Ships and Tech match shot 008 pixel for pixel, "100%" too. |
| Report Window | `UpdateReportWin` @15039c, `DrawMessage` @150616 | done | 32-row reports, icon at the row's left, the sentence from 35 in Geneva 9 on 10-pixel lines, the scroll bar and grow box; the version and artwork reports' icons ICON 3115 / 3116 (they showed the home planet). The wrap is right: shot 008's "Bob Van / walle." has "de" at the end of its first line hidden under macOS's screenshot thumbnail (21 Nov); the box is DrawMessage's, the row less 35 on the left, and the lines match pixel for pixel. |
| Desktop between the windows | | done | System 7.5's pattern (above). |
| Map: stars, names, fleets, routes | `DrawGalaxyMap`, `DrawOneColorStarSubProc`, `DrawFleetPaths` @113920 | close | beside shots 008 and 011 (x 3): the planets, their names in Geneva 9, the home star's burst and fleet dot, a destination's 1401 ("a fleet on its way") match. The paths (DrawFleetPaths: 2 x 2, the 50% pattern from the fleet to its destination, greenColor for colony ships, cyanColor else) are drawn in copy mode in 4.0.5, the pattern's other pixels white: (0, 153, 255) beside white in shot 011, pixel by pixel (3.0.1's stay over black). |
| Tech Spending window | `UpdateTechWin` | done | beside shot 008 at x 3 (21 Nov): the words, levels, ticks, the six bars with their light and dark edges and the names, pixel for pixel. |
| Menu bar | MBAR 128, `SetMenuItems` | close | `menuLayout405`: 4.0.5's MENU 129-134 (words, order, keys: Compare ⌘Y, Graph ⌘H; Begin Game, Save Game, Chat Window and Statistics dimmed: network play, the remake's own saving, no engine counters yet; since 25 Dec 2026 Chat Window works where more than one person plays, `docs/405-chat.md`).  |
| New game's start | the program's defaults | done | Novice by default in both 4.0.5 skins' New Game (Mac shots 006, 191: the Join window opens on Novice; Windows: playerSkill 0): $100,000, 20,000 metal, two Scouts and a Colony Ship, as shot 008. |
| Create New Galaxy | doCreateGalaxyDlg @10f5e, DLOG / DITL 6080 (437 x 305), CNTL 6050 / 6060 / 6080, MENU 6050 / 6060 | close | `createGalaxy405` (21 Nov), beside shots 002, 003, 188: the four lists of 45-pixel cells (4.0.5's icl8 pictures; the chosen cell black, its icon not inverted, the words in Geneva 9), the computers on a System 7.5 scroll bar (0 to 19) with the number, Alliances, Luck in Battles, "Automatically end turn…", the Turn Time Limit and Years Per Turn pop-ups, "Base Difficulty Rating:" (the rules' rating, which matches shot 002's 49 for Dumb and 3 computers), Cancel, Create. Sparse (3051) re-extracted whole (its ICN# mask had cut it to the dots; tools/extract/mac4.py). File > New Game… shows it alone (7 Dec, `cgDress`): the program's dialog frame placed by `place405`, frame and items on shot 002's pixels; the remake's window with its choices is the Ho! menu's "New game options…". |
| Please Identify Yourself, Join | DLOG / DITL 4000, 4010 (DoNewPlayerDlg @144696) | close | `identify405`, `join405` (21 Nov), beside shots 005, 006, 190, 191: Create opens them in the program's order; the name (all of it selected), the password field (~~inert~~ kept and asked for since 24 Dec 2026, `rs.login`), then Your Name, Skill Level (Novice chosen), Sex, PICT 3020, Cancel, Join; Join starts the game with that skill and sex. Then the waiting window (`wait405`, 21 Nov, measured from shots 007 and 192: PICT 3020, the game, player, humans and computers in Geneva 9, the galaxy's four icons, "I'm Playing Alone" which starts the game; its routine not read). Not built: the Save dialog (004, 189: the remake has no game files). |
| Armageddon and supernovas on the map | DoMessageAction @1523c2, DoArmageddonGraphic @116e68, DoSupernovaGraphic @1168b8 | done | `beforeCard405` (21 Nov), beside shots 176-186: before a report's bubble is drawn (the page's new `T.beforeCard`), 1128 "Oh No! It's armageddon!" shakes the map (ScrollRect (2, 2), (0, -2), (-2, 2), (0, -2), 6 ticks each, twice, the strip black); 1130 "…caused half of the stars to supernova" (the stars gone this step, rules `novaNow301`) and 1012 "%s has just gone supernova." (its star) centre the map on the first and, in colour at the top zoom (17), play icl8 728-741 (32 x 32, 6 ticks each), flash the screen white and back (DoFadeAndBack: white at once, then the gamma's foot 194, 134, 74, 14, none, 2 ticks apart), and PICT 750-758 (64 x 64: the sparkles, then the dark red remains of shots 180-183); at a lower zoom or in black and white, ovals growing a pixel a tick to 3 x the zoom, red with the green a 16-bit word that wraps. Drawn on a canvas over the map, clipped round the End Turn clock and the bubble as the program's. The selection moves off a star that has gone as SelectNewStar does (your first colony left, else the first star). |
| Title (start-up window) | DLOG / DITL 1200 | close | the splash, its rule, the buttons 74 x 18 at 12, 115 and 210, Open Game the default (shot 001). The remake has no Quit: Import a Game… there, How to play under the window. The licence lines: "Licensed to:" and the signed-in player's name in red (the remake's account), with a small Sign out; blank when no one is signed in (Jake, 20 Nov). 27 Dec 2026: the cowboy moves as the Mac's own routine has it (`OPENNEWQUITMODALFILTER` @a0932; it had been the Windows program's order: a turn of the gun too few, and he rested on other frames). |
| About | DoAppleMenu @82f9e, DLOG 1100 / 1101 | **done** 27 Dec 2026: beside shot 026, all but 3 pixels the same, the plate's letters every one; the cowboy moves (`WaitForInputAndAnimate` @83136, the start-up window's own order), "Move 'em out!" in colour, any key or a click shuts it. Until then it was 3.0.1's window with 4.0.5's credits stretched over it. The name is DOS 2.0's licensee, the number made once and kept on the device; "4.0.3" is the program's own string |

## Jake's 20 Nov look (after it "plays beautifully")

- **Black band under the players list on a 16:10 screen:** GrowMapWin runs the players' and budget's rects to the window's foot; the
  pane now does. **Desktop between Tech Spending and the Report Window:** kept: ResetWindows puts them at the screen's two sides, fixed
  sizes (Chat between, network games only), so a wide screen shows more desktop, as the original.
- **A satellite selected first:** the patch's `firstShip` (3.0.1, 4.0.5 Mac): a ship that can move first.
- **Import a Game… hung off the window:** "Import…".
- **New Game:** opens on the skin's own rules (SKIN_RULES, every skin). Since 7 Dec File > New Game… is the program's Create New Galaxy
  alone (2.0.1, 3.0.1, 4.0.5 Mac); the remake's New Game window, with the version, edition, language, names, hat, players taking turns,
  skill, the patch and the rest, opens from the Ho! menu's "New game options…".
- **Save (7 Dec, Jake: "why not allow people to save on the fly?"):** File > Save Game (Save in 3.0.1, Save… in 1.2 and 2.0.1) keeps a
  copy of the game as it stands beside the saved games (`saveCopy`); Open Game… lists the copies, opens one, or downloads it as a file.
  The game in play still saves itself at every change; Revert To Saved stays dimmed.

## Pixel alignment against shot 008 (20 Nov, late)
Every pane now sits on the shot's own pixels: each 20-row strip of the left panel matches best with no shift. What still differs is the
game itself (another galaxy, other players). Fixed on the way:
- The title bar canvas used border-box sizing, so its black bottom row squeezed 17 drawn rows into 16, and every pane below sat a row off.
  The first pane also had its own top line under the title bar's.
- The pane canvases (226 drawn) were squeezed into 225, which dropped a column partway across every glyph ("Stationed at:"). They now show
  at their own size and are clipped by the divider at 227, as the program's are. Tech Spending: 228 drawn, 225 shown, clipped the same way.
- The money pane is 33 rows: the players' and budget pane starts under its rule (the same in 3.0.1, shot 012).
- The players' pane is 0..77 with its scroll bar 77..89, and the budget runs from 89. The colonies' bar is at 214, the fleets' at 214, the
  white column at 224. The track dots line up with the screen's (x offset 2).
- Tech Spending's window grey is #cccccc (3.0.1's stays #bbbbbb).
- The bars' colours are the 8-bit screen's: the Color Manager's inverse table (4 bits a component) into the standard 256-colour clut, so
  (255,128,231) shows as (255,153,255) and (255,178,131) as (255,204,153). Both 3.0.1's and 4.0.5's shots show this.
- 3.0.1 found on the way: its fleet list asked for "9px Geneva" (tiny), so it now uses the bitmap Geneva 9 as the shot does. A moving
  fleet's bold is the bold face, no longer the browser's synthetic bold over it. Its scroll bars are System 7.5's colour bars, as shot 012
  shows.

## Windows added 20 Nov (late), from the DITLs and the code (most since checked against captures: the System 7 set, 21 Nov, and SheepShaver, 6 Dec)
| Window | Source | Notes |
|---|---|---|
| Hall of Fame / Hall of Shame | DLOG 4080 / 4090, doHallOfFameDlg, InitHOFList | 3 columns of 100, rows 15; Details dimmed with no games; "All editions…" opens the remake's every-edition / online window (a modern convenience) |
| Summary of Game Victory / Loss | DLOG 4100 / 4110, doDetailsDlg | PICT 3500 / 3510; the "Galaxy Style:" row shows size, density and style, as the original |
| Master Point List | DLOG 6180, doMasterListDlg, DRAWMASTERICON | 3 columns of 136; points as plain digits; the picked player's cicn 3030-3033 by points |
| Surrender | DLOG 6130, DoSurrenderToDlg, ALRT 3380 / 3390 | the Give window's cells and a last "No One" cell (ICON 1402); Really / Cancel |
| Auto Play Options, Config… | DLOG 4020 / 4021, doAutoPlayDialog, DoConfigAutoPlayDialog | four modes ("until something interesting happens": a battle or a message stops it); the seconds 0-15; Config's two scroll bars (CNTL 4021/4022, 130 wide) on rules autoPlaySettings. **Captured 6 Dec 2026** in SheepShaver on Mac OS 9 (`captures-os9/mac405-os9-autoplay.png`, `-autoplay-config.png`): the layout as built; Config's controls were sliders, now the skin's scroll bars, its "i" out. Config opens over Auto Play, which stays on screen behind it, 14 lower (place405's rule for the shorter box): kept behind since 6 Dec (`under20`) |
| Planet Info (Terraform Planet Dialog) | DLOG 4130, DoTerraformDlg | **Captured 6 Dec 2026** (`captures-os9/mac405-os9-planet-info.png`, your home in 2000: the fractal picture, the words): matches as built, within a pixel; its "i" out |
| Abandon Planet's questions | ALRT 3410 / 3420, 3020 / 3030; DoGalaxyMenu case 7 | **Captured 6 Dec 2026** in SheepShaver, colour (`captures-os9/mac405-os9-abandon-*.png`): "Do you really want to abandon a profitable planet?" on the home colony; the Hope joke (3020) on a new colony at a star named Hope (this galaxy had two). Turning the mark off asks nothing; while marked the menu reads "Don't Abandon Planet", the colony's bar "Abandoning" and its star is dimmed on the map. The code and the eight ALRT / DITL resources are 3.0.1's, byte for byte, so the skin uses 3.0.1's `abandon301` / `alert301` (the picture the black-and-white PICT 3020, in colour too); the fuel alert 3330 comes once a session, as 3.0.1's |
| Fuel alert | ALRT 3330; FollowPathDrag (its once-per-session flag) | **Captured 6 Dec 2026** (`captures-os9/mac405-os9-alert3330-colour.png`, `-fuel-second-colour.png`): dragging a path beyond the fleet's fuel asks once a session; the second drag asks nothing. The black-and-white PICT 3020. The skin's `outOfRangeAlert` (3.0.1's `alert301(3330)`, the same ALRT) |
| The standard alert | DLOG 6140 / 6141 | **Captured 6 Dec 2026** (`-stdalert-6141-colour.png`, Go To Fleet on a fleet in hyperspace): on a colour screen the COLOUR picture, unlike the ALRTs. `std301` now draws the colour picture (it had been made black and white earlier the same day, a mistake); the remake's box beside it: the text's line breaks, picture and OK within 2-3 pixels |
| Three gifts a turn | ALRT 5010, STR# 1020.21 | **Captured 6 Dec 2026** (`-alert5010-colour.png`): the black-and-white picture; the remake's `alert5010` matches (the picture and OK within a pixel of each other) |
| Surrender's questions | ALRT 3390 / 3380 | **Captured 6 Dec 2026** (`-surrender-to-colour.png`, `-alert3390-colour.png`, `-alert3380-colour.png`, `-surrender-cancel-colour.png`): the question over Surrender To; Cancel closes both windows, as the skin does |
| Hall of Shame and its summary | DLOG 4090, 4110 | **Captured 6 Dec 2026** with a game in it (`-hall-shame-colour.png`, `-hall-shame-details-colour.png`): the remake's Summary of Game Loss beside it: the labels, values, PICT 3510 and OK within 2-3 pixels |
| Organize Fleets | DLOG 6060, OrganizeFleets | 3.0.1's window at 4.0.5's size and places, with Split All (each pile that held more than one gives half to the next empty pile) |
| Dip Into Savings | DLOG 4070, DipIntoSavings | an amount, not a share (rules-405 dipAmount; the program takes it at once, the remake at the turn's end, counting a dip already asked for) |
| Battle window | DoOneBattle @6094e (DLOG 7011's 445 x 300) | close: beside shot 033 the frame (89, 48)-(549, 363), the sides at 5 and 300, the faces (you: ICON 1406), the luck icons (3140 cat, 3142 horseshoe), the captions measured in Geneva 9, Round and Skip all line up; no dimming behind it |
| Where the dialogs go | every DLOG's position word 0x300A | close: centred across, a fifth of the free height above (frame included), no dimming; checked on shots 033, 163, 164 |
| You won / You lost | DLOG 5041 / 5051 (5040 / 5050 b&w) | close: beside shot 163 (frame at (200, 57)), PICT 3530 / 3540 |
| Name a Star | NameAStar @10244c, DLOG 4050 | close: beside shot 164; the field starts empty ("Winner!" was typed); 26 Dec 2026: a taken name shuts the window, says so in the standard alert (4001.18) and asks again with an empty field (@10244c); its words fit in German, Turkish and Spanish; 27 Dec 2026: every pixel as shot 164's but the typed name |
| Armageddon question | ALRT 3240-3244 | close: beside shot 167 (frame, text rows, the black-and-white PICT 3020, buttons); the second question's (3250-3255) own buttons, "Party Pooper" and "Abort" and the rest, each in its place, since 25 Dec 2026 (it had said OK and Cancel: `rs.armageddonButtons`) |
| List All Explored Stars | ListExploredStars @10000c, InitStarsList @1001a2, MakeOneListedStar @1005d0; DLOG / DITL 6040 (424 x 303), CNTL / MENU 6040 | close: `stars405`, beside Jake's System 7 capture (index 6): the list frame at (13, 26)-(375, 248) to the pixel, 20-pixel rows, the star's small icon (the map's picture number: the red ones in the capture are the mined-out planets), the name at 35, temperature 135, gravity 210 ("0.24G"), metal 285 with commas, "No Climate Info." for a star seen owned but never explored; Sort By (Metal, Quality, Gravity, Owner; kept in the preferences as the program's +0x8e), Go To Star, OK. It was missing from the Galaxy menu (the item sat inside a comment): back in MENU 133's place. The temperature in it and in the planet pane follows "Temp. in Celsius" (21 Nov: `temp405`, CreateTempString / CalcDisplayTemp: 720 + d tenths °F, or (396 + d) x 5 / 9 °C, so 72°F is 22.0°C as the program shows it) |

## Jake's System 7 captures of 20 Nov, window by window (21 Nov)

Each window opened in the remake (Playwright, 1280 x 960 halved) and put beside its capture, then the parts zoomed x 2. The captures' INDEX.md
labels from 12 on were a few places off (from thumbnails): corrected in the private repo (You won is 70, Name a Star 71, the filled Master Points
73, Hall of Fame 74, the Victory summary 75). Found and fixed:
- **Buttons, every 4.0.5 (and 3.0.1) dialog:** System 7's white round rects with a black line, not the remake's raised grey 7.5 buttons (both
  versions' captures: 4.0.5 System 7 set, shot 015; 3.0.1 shot 015). Pressed: black. Dimmed: grey (Hall's Details, Auto Play's Config…).
  The pop-up menus a white box with its shadow and the triangle. panel.css, `html.mac75 .dl20` and `.origdlg`.
- **Edit fields** (Dip, Name a Star): the item's rectangle with the Dialog Manager's frame 3 pixels out; Dip's amount opens selected, black to
  the field's right edge (capture 4).
- **Auto Play:** Config… dimmed unless "Have computer play for me." is chosen (doAutoPlayDialog: HiliteControl 0 for item 3, else 255);
  the seconds on a System 7.5 scroll bar (`sbar405`, shared with Preferences).
- **Compare Players and the skills list:** placed as the other dialogs (place405 now takes the classic page's origDialog windows), no
  dimming; the chart's words in Geneva 9 (they were 9 CSS pixels of Chicago: a theme `chartFont`); the skills list's rows 16 high, the
  skill at 150 (InitSkillsList). Its scroll bar: done (`skbar405`). Its order is the galaxy's +0x318 table (a random order dealt once a game,
  DoGameSolidificationStuff). ~~The remake deals one the first time the list is shown and keeps it with the game (`G.deal318`)~~: **27 Dec 2026:** the
  table is the number of the player's picture, which the game deals already; the list goes by that.
- Checked the same: Master Points, Hall of Fame / Shame (empty), Preferences, Surrender, Organize, List All Fleets, You won (5041), Name a
  Star (4050), the eliminated and won bubbles. The Hall's "All editions…" stays (Jake, 21 Nov: always), opening on this game's edition each time. (Surrender's names, once "a size smaller": the same size as the Mac OS 9 capture, 7 Dec.) the battle frames (12-66) compared (21 Nov): the frame, sides, Round line, the won ending and OK match; a group just wiped out now keeps its grey over the whole cell (the redraw after a kill ran only with the kill sound 3003, and the explosion put the picture back). The filled Master Points (73), Hall of Fame (74) and Summary of Game Victory (75) match (21 Nov); the Hall now opens with its first game picked, as 74 shows.
- **Shot 204's players list without Jake: answered.** DrawIconRect @11537c sorts the players before drawing: those still in by Total
  Money (the player record's +0, last turn's income) from the most down, then those out from the latest out (+0x2dc). Jake, losing, is
  below seven richer rivals, scrolled out of sight; shot 200 (2000) has him fifth already (every Total Money starts with rand(1, 100)
  added). The remake drew 3.0.1's order (by face); 4.0.5 now sorts as the program (`order405`). In shot 200 four computers have more Total
  Money than a Novice Jake, so they started as Novice too: the rules' computer start (COMPUTER_START, FUN_004768cc) makes them Novice only
  with Diabolical computers, so that lost game was most likely a Diabolical one (not confirmed from the shots).

## Seen in the lost game's shots, not built yet (20 Nov)

- **The turn's progress windows:** done (20 Nov): DLOG 7000's "Processing Year 2010..." for each ten years, then "Seeing What
  Happened..." (PerformEndTurn @c000c, DoOneTurn; shots 194-201), the same checker bar as before. Seen on the way: the bitmap fonts draw
  the digit 1 with a gap after it ("201 0", "$1 00,000"); the shots don't. (Gone: fontlsb.py the same day; checked 7 Dec against s7-67.)
- **The players list's second line: done (20 Nov, late)**, beside shot 204: known once best buddies (rules-405 `p.knows405`) or all of them
  when you are out or the game is over. Report 0x419 (My Stats) now counts too (21 Nov): a human told a sender's home, by a computer's reply (ai-405 say) or another human's message (the canned `stats` hook), has that player's second line shown (DoOneTurn @c0142, +0x77c / +0x7a4). Shot 204's list starting with Willy: the
  program's order by Total Money (above, "Jake's System 7 captures").
- (the original note) **The players list's second line** (shot 204): read in `DrawIconRect` @11537c: for a rival whose home you know (the header's +0x77c,
  -1 until then, set by `SetCompAttrs`), the name 4 higher and under it "%d.%d, %d°": their home's gravity relative to yours (x 100 / your
  +0x32, rounded to tenths) and its temperature (`CalcDisplayTemp`, F or C). Known when you become best buddies (`ConformPlayerAlliances`
  @c2ce4), when they tell you (report 0x419, `DoOneTurn`), or all at once (`ExploreEverything` @8464a). Needs a rules record of which
  rivals' homes each player knows (the w95 list's "rivals' home stats"): built since (p.knows405, above).

## Windows, battles, start-up, end of the game

| Window | 4.0.5 routine | Status | Evidence / what is left |
|---|---|---|---|
| Build / Design Ships | `BuildDesignShips` @f0d8e, DLOG / DITL 6000 (500 x 318, its 45 items read from the resource fork) | close | `build405` (js/skins/mac12/ui.js), beside shot 015: the types list on white (the one shown on black), its scroll bar, the picture, name, class, costs, the five System 7.5 scroll bars, Savings and Metal (no dollar sign) with their coins and bars (PICT 4050 / 4052 / 4060: DRAWSHIPMONEYCHIPS, DRAWMETALCHIPS), Built, In Service, # To Build with + and -, Build & Continue, Scrap All, Max Out, Cancel, OK; bought at OK or Build & Continue (as the Windows 4.0.5's, the same program). Its place: centred, as 4.0.5's (ShowCentered, read in DoAlliancesDlg). |

| List of All Fleets | DLOG / DITL 6030 (486 x 296, the same items as 3.0.1's) | done | 3.0.1's window (`fleets301`), beside shot 016: now with the list's own scroll bar (`listBar20`: System 7.5's, inactive pale grey with outlined arrows when the list fits, as the shot). Its place matches shot 016 (21 Nov). |

| Compare Players | (3.0.1's window) | done | beside shot 017 (a 2020 game): the same layout and place (21 Nov). |
| Give Stuff | DLOG 6120 | close | beside shot 021: the same. |
| Send Message | DLOG 6070 | close | beside shot 022; Everyone, Your Allies, Your Buddies now 4.0.5's ICON 1402 and 4018 (pixel matches). |
| Alliances | `DoAlliancesDlg` @10349a, `SetAllianceLists` @103880, DLOG / DITL 6110 (472 x 302) | close | `alliances405`, beside shot 020: three lists (I Really Like Them: best buddy and ally; I Like Them: ally; I Don't Like Them), each with its scroll bar, three cells across; each player's icon their opinion of you (ICON 4021 best buddy, 4020 ally, 4019 neither); a click moves a player one column round (not liked, liked, really liked); yourself: a beep. The wrap matches (21 Nov); the first item's lines now 16 pixels apart, as the shot's. Its place matches shot 020 (21 Nov). |
| Graph History | `GraphHistory` @102922, DLOG / DITL 6055 (6056 black and white) | close | `graph405`, beside shot 018: the legends in their colours (Income #996633, Metal #dd0000, Ship Money #330099, sampled), the grey plot in its black frame, the axis and years, a line a series; the ten icons (black behind the chosen), their names condensed, their colour lines; the first three chosen to start. Ship Power drawn from 21 Nov: the history now keeps it (engine recordHistory `hx.pw` with rs.shipPower; FUN_0041adc6: each type's attack times its count; digests unchanged). The other series' colours are the program's own table (own item 3, done 7 Dec); black and white built from the code, not captured. |
| Statistics | `DoStatisticsDlg` @52080, DLOG / DITL 6160 (359 x 236) | close | `stats405`, beside shot 019 (Population Gained = the game's population, Ships Built 3 in both). The counters are new in the 4.0.5 rules (js/rules-405.js `p.st405`, where 4.0.5 adds to its +0x18d6..+0x18ea: CreatePlayer, ComputeIncomeAndPopulation, ColonizeStar, MakeResultMessages, ZeroFleetsAtStar, ResolveVictorFleetsAtStar, ReactToSupernova, the meteors, BuildAShip, BuildAFleet, ScrapCurrentFleet). A game begun before them: dimmed. Digests 405 d9ff9858e51b92af, mac405 9fc3fa9801f815ff (the counters' field only: the same games, end turn, battles, captures, winner). |

| Preferences | DLOG / DITL 6150 (482 x 297) | close | `prefs405`, from the DITL (captured since: Jake's System 7 set, 21 Nov, "Checks" below): After Every Turn Update (Sort Planet List, Show Event Messages, Only The Most Important Ones, Review Event Battles, Hints), On The Star Map (Fleet Paths, Celsius), Your Password (dimmed), Battle Speed and Polling Time with their System 7.5 scroll bars, Fully Animated, Groups Shoot Together; wired as the Windows 4.0.5's dialog 350; "Remake options…" for the remake's own window. |

All the windows from the menus, New Game and start-up, battles, won, armageddon and lost have been put beside the captures (20-21 Nov): the rows above.
won (163-165), armageddon (167-187: the question and the map effects done 21 Nov), lost (247-251). The 3.0.1 skin's versions show meanwhile.

## Found on the way (other versions)

- **Mac 3.0.1 (20 Nov):** the same System 7.5 screen (its shot 012 has the same frame, title bar, desktop and windoids; 3.0.1's End Turn
  button at the map's (3, 2)); the remake had none of it.
- **Opening zoom (Jake, 20 Nov):** every version opens at its program's own zoom and zooms in only when that leaves dead space. The Mac
  skins do (17 pixels a cell, `fillZoom`; 4.0.5's planets in shot 008 are the remake's size at 17, by eye). The 5.0.5 family doesn't yet:
  a try that fitted the stars was taken back (it didn't start from 5.0.5's own zoom): docs/archive/brief-opening-zoom.md. human-play's copy of the
  old fit formula (`mapPos`) now reads the skin's own view (HOVIEW).
- **4.0.5 rules in French, Turkish, German and Spanish (20 Nov):** the fleet descriptions of the 19 Nov change ("one Intrépide (1/1) Scout")
  stayed English; they now go through the same translation as 3.0.1's (js/languages.js `fleetSay`, with 4.0.5's Dreadnought, Tanker,
  Biological and Decoy). Found by ui-lang-audit.
- **The first view at 4k (20 Nov):** the map was fitted before the System 7.5 frame resized it and not again, so a home star near the foot
  could open under the windows there; `frame75` refits once when the frame comes or goes.
- **real-play:** with a Novice start the home star has three fleets and the first is selected (RecalcFleetsAtNewStar); the test now
  selects the fleet it built, as a person clicking its row (the pane is a canvas).

- **Mac 3.0.1:** `RecalcFleetsAtNewStar` (@15078c) selects the star's first fleet when the selected one isn't there; the 3.0.1 skin
  selected none. Fixed on the shared path (19 Nov).
- **4.0.5 rules (Windows and Mac):** fleets were "one Scout" everywhere; both programs name them by design. Fixed (`fleetDescAt`,
  `docs/status-w95.md` "Needs a shared file").
- **Windows 95 4.0.5 money pane:** checked, right (its Net Income equals the rules' net each turn).
- **Mac 3.0.1 path, older (on live `main` 2789149 too):** at 4k, a galaxy whose home star is near the bottom opens with the home
  star under the bottom row (the view's scroll limit stops about 6 cells short; e.g. 3840x2160, a 20 x 20 galaxy, home at y 17.5:
  oy -229.5 where about -331 is needed). Real-play's select-colony then fails at 4k now and then (mac3c and mac4c). Not fixed yet:
  `fitView` / `barMetrics` in js/skins/mac12/ui.js.

## Checks (20 Nov, on that day's work branch, after main's 25 commits merged in: 925cc53, a pre-squash commit)

- Digests unchanged: 405 5781574657a4a191, mac405 a3844690ba4003fa, 301 4f210f392b431993, 12 358270fb4e476d44, original 46825bb0d0aaed7d.
- human-play 301, 405, mac405, original ok. notes-check ok.
- ui-lang-audit: the four known w95 findings; one false alarm, Spanish "$1,989 · 663 de metal" in the Build window (the audit reads
  "663 de" as the number of "%s · %s metal" and translates again).
- real-play, Mac skins (mac4c, mac4, mac3c, mac3 x mac405, 301 x desktop, phone-l, pad, 4k): 32 of 32 pass after the 4k refit (two
  earlier failures at 4k were the opening view; one pad run threw in the test's End Turn step once and passed again).
- real-play, the 5.0.5 family (classic with every ruleset, palm; desktop and phone-l): desktop all pass; **phone-l fails send-fleet in every
  run** (the finger drag leaves no destination). Long-standing: the same on 925cc53 without tonight's fit change and on 2789149 with its
  own real-play.js (classic 405 checked): the handoff's known finger-drag failure, which reaches every skin on the classic code at phone-l,
  not only w95 and palm. Not fixed.

## Checks (19 Nov)

- Real-play: mac4c/mac405 desktop, phone-l, pad pass; mac4c with 301 and 405 at pad, desktop, 4k pass; mac4/mac405 desktop pass,
  phone-l failed once at select-colony (a tap that selected nothing) and passed on the second run; mac4c/mac405 4k failed at
  select-colony (the opening-view bug above). mac3c (the shared path's fleet change) passes with 301 and mac405 at phone-l, pad,
  desktop and 4k, but once with 405 at pad (the colony under the report bubble's icon: placement). w95 at pad: the known finger-drag
  failure (the handoff's list).
- 405 / mac405 digests: moved only by the arrivals' stored labels (above); 301, dos and the others untouched (no engine change).
- human-play 405, mac405, 301 ok; notes-check ok; ui-lang-audit mac4, mac4c: 10 of 10 ok.

- **The map window inactive under a dialog (21 Nov):** System 7.5 draws a window behind a modal dialog inactive: the title bar white with no
  stripes or boxes, its words grey (136, 136, 136), the frame's lines (85, 85, 85) (Jake's shots 016-022 with a dialog open). The remake
  now does (`inact75`, drawTb75), back to active when the dialog closes.
- **Preferences against Jake's System 7 capture (21 Nov):** the 405 rules now start where the program does (doPreferencesDialog: Battle Speed
  4 to 60 ticks, 10 to start; Polling Time 1 to 12 seconds, 1 to start; Windows the same but its polling range), so both sliders' thumbs sit
  where the capture's do; the seconds from the item's left; System 7's check boxes (a thin box, a thin X) in every 3.0.1 / 4.0.5 dialog.
