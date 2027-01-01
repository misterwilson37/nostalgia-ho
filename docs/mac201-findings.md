# Mac 2.0.1: the display audit (November 2026; finished 3 Dec)

**What is left (inventory, 7 Dec 2026; checked against the code that day; keep it current, and `docs/STATUS.md`'s line with it).**
The display audit is finished (`node tools/display-audit.js mac201`: 564 routines, 0 gaps; the "7 gaps" further down were closed
since). The End Turn button in French, German, Turkish and Spanish is done (the Mac's lettering, `p5500-de/fr/tr/es`; found built and checked 9 Dec 2026: this line had said open). ~~Not shown by choice: Identify and
Join (4000, 4010: a game file shared between machines)~~ (built 24 Dec 2026 with the password: `docs/game-file-20.md`, "Who is playing"). Not shown by choice: Revert To Saved (the remake saves as it goes). The progress line just below
is from 16 Nov; read it as history.

**Done (25 Dec 2026): the small ship pictures.** List Ship Types had words alone in its list; it has the pictures, the scroll bar and OK's ring (DLOG 6000; Jake's captures 022 and System 6's 029: every picture pixel for pixel).
Build Ships' types and queue slots and Organize Fleets' piles had the big picture made smaller; they have the 40 x 40 parts `DrawShipPicture` @113f9e draws (`smallShip`, `js/skins/mac12/ui.js`). Organize Fleets has the program's twelve
places, four to a column and 45 apart, and Divide All shares over twelve (`OrganizeFleets` @1137e6); a fleet that keeps its place keeps its destination (moving a ship into it could lose it). Build's and Organize's windows were not set beside a 2.0.1 capture: 1.2F's were.

**Done (25 Dec 2026): the start screens, colour and black and white** (Jake saw it: 2.0.1's colour look opened with a grey picture).
- The start-up picture was in colour all along (PICT 1002 of the colour file, to the pixel); a style rule for later versions' windows greyed every picture in the 2.0.1 looks. The colour look is let off it.
- The start-up window has 14 pixels at each side of its buttons (the remake has four, wider than the program's 304-pixel window; 3.0.1's too), and Open Game and New Game have the round corners every button there has.
- Create New Galaxy against captures `mac20-jake-shot006` (colour) and `mac20-sys6-jake-shot005` (black and white), private repo, `audit/mac-2.0.1/`: the lists' frames, Geneva 9 names, the words' place, the number at the left, and the
  scroll bar with its arrows (it was a plain slider; Polling Time's and Auto Play's the same). What differs is the smoothing of the buttons' corners and the phase of the scroll bar's grey.
- **The chosen cell:** LDEF 1001 clears HiliteMode's bit before its InvertRect, so in colour only white and black change places and the picture keeps its colours; in black and white the whole cell inverts. 4.0.5's black-and-white look had it uninverted
  (`mac405-s753bw-02` shows it inverted): fixed. 3.0.1 and 4.0.5 have the same LDEF, so their other lists of pictures in colour (Surrender, Give, Send Message) keep their colours too (done the same day, `hiliteSrc20` in `js/skins/mac12/ui.js`; 4.0.5's shots 021 and 022 show the rule to the pixel).
- **Sparse** (icon 3051): its mask is only the dots, but the window shows the whole icon; all five looks had lost it.
- On a phone the start screens no longer slide sideways (the hidden game's menu bar and the pickers were wider than the page), in every look.

**Done (13 Dec 2026): List All Fleets' Go To Fleet.** The original goes to the row's position among your fleets, not to the fleet in
that row, so it misses when a satellite or a stuck fleet comes before it (`docs/coverage-mac201.md`, "One interface slip found"). The
remake now does as the original (`go201` in `js/skins/mac12/ui.js`), and the patch's `goToFleet` goes to the chosen fleet, as 1.2F
does (`docs/fixes.md`, Mac 2.0.1's 7). The rules: all compared line by line, none differs beyond `js/rules-mac20.js` (same doc,
13 Dec 2026).

**The manual (7 Dec 2026).** Help opens 2.0's own Mac manual: Jake's 300 dpi scan of the copy PC Games Vault provided (private repo,
`originals/mac-2.0-manual/`), as web pages (`assets/manuals/2.0-mac/`, source `tools/manuals/src/2.0-mac/`: the text read from the
scans with tesseract and checked against them, the 24 figures cut from them) and as a PDF of every page (`assets/manuals/2.0-mac.pdf`,
7.5 MB: text pages 1-bit at 200 dpi, figure pages grey at 150 dpi, covers in colour). It is English only (`HOMANUALS.mac20` in
`js/help.js`; before, Help opened the DOS 2.0 manual). The hover tips are still the DOS 2.0 manual's texts and now name that manual.

**Progress (history, 16 Nov; what it calls partly done or not built has been since, the personalise box aside: names come from the account) (comparison with Jake's two real games): 1 fleet arrows done; 2 battle animation done (colour); 3 menus and windows partly done (see below), 4 elimination checked in the code: the original too brings an out player back, nothing to fix. 5 (16 Nov, later) touch drag of a fleet fixed in the Mac skins (it only ran under the DOS frame); alerts and dialogs have the colour Mac's frame (K, L M D bevel, K), the default button's 3-pixel ring and the skin's Chicago 12; the status window (DLOG 7000) matches lost005; the planet's bolt hue is the star owner's weapons tech / 100 (DoBattleStage @d0004, psVar1[0x56] from player + 0x30), as guessed. Not built: the Identify and Join dialogs (Player Entry) and the personalise box (the remake takes names from the account).**

**Provided by PC Games Vault (pcgamesvault.com) and digitized by Britt Dodd.** (Jake, November 2026: credit for everything that came, or could have come, from the Mac 2.0.1 disks, including copies of the same files from elsewhere.)

*The rules of 2.0.1 are in `docs/dos-findings.md` ("Mac 2.0.1 differs") and `js/rules-mac20.js`. This is its display side.*

## What was made

- **The decompile** (private repo, `decompiled/mac-2.0.1/`, `HOW.md`): the 22 CODE segments, 564 routines (498 named by MacsBug, 66 MPW glue), as asm and C
  with an index. It matches `docs/coverage-20.md` (22 segments, 498 named, 66 unnamed). 554 decompile, 10 fail in Ghidra (read their asm).
- **The table** `docs/display/mac201.json` (`node tools/display-audit.js mac201`): one row for every one of the 564 routines. It is made, and can be made
  again, by `audit/mac-2.0.1/tools/gen201.py` in the private repo from a routine-by-routine comparison with 1.2F (`cmp.py`: the disassembly with addresses,
  jump-table numbers and A5 offsets masked):
  - **421 routines are the same code as 1.2's**; they take 1.2's row (`docs/display/12.json`): internal and not shown stay so; the 73 that 1.2 verified
    against its skin are `matched` here, because the Mac 2.0.1 skins now run the 1.2 skin's window code (below) and none of the resources 1.2's row names differs
    in 2.0.1 beyond its English words (which the 1.2 skin already has: "the words are written here in English as the Mac 2.0.1 program has them").
    The 12 whose row names a resource that differs in 2.0.1 (DITL geometry, MENU, PICT 1001 / 1003) stay open.
  - **75 routines differ and 68 are new** (printing, Compare Players, Send Message, Force Turn Update, Auto Play, polling time, the Create Galaxy and
    New Player dialogs, the skills list, the message and player lists, the region helpers). One that makes no display trap itself is `internal`; every other
    is `open` with a note of what changed (the number of changed hunks, how many of 1.2F's STR# 4000 texts 2.0.1 holds as literals, the display traps it calls).

## The skin

`js/skins/mac2` (and `mac2c`, the colour look) used to be the Mac 3.0.1 skin with a few hooks. 2.0.1's program is 1.2's with additions (the resources
are the same but for words and the added windows: ICN#, icl8, snd, ALRT, DLOG are identical; PICT differs in 1001, 1003, 5500, 5501), so the skin is now the
1.2 skin (`js/skins/mac12/ui.js`, which `mac2/ui.js` loads, with `HOMAC_VERSION` 2.0.1) with 2.0.1's own pictures, title window and
menus: MENU 129, 131 and 133 as the fork has them (File with Revert To Saved, End Turn & Switch Players, Page Setup, Print Map; Options with Force Turn
Update, Auto Play, I'll Update Turns, Set Polling Time; Galaxy with Compare Players and Send Message) and the Edit menu (~~dimmed~~: never dimmed in 1.2F or 2.0.1, which do nothing with it; put right 30 Dec 2026). What the remake
cannot do is there and dimmed: Page Setup and Print Map (a browser has no Mac print dialogs), I'll Update Turns and Set Polling Time (the network game).

## Since then (second pass)

- **Settled (to 26 open, 5 gaps).** A trap-and-constant comparison with 1.2 (`audit/mac-2.0.1/tools/sig2.py`, private) settled the changed routines whose Toolbox calls and constants are 1.2's; what differs there is
  text sources (1.2F's STR# 4000 lines are literals in 2.0.1) and record offsets. The star-drawing routines' difference is the **nova state**: 1.2 skips or paints as dead a star whose record value is -100 or -1000
  (written by `CheckForSupernova @a2640`); 2.0.1 has no such routine (docs/dos-findings.md: "2.0.1's EndTurn segment is 1.2F's without the novas"), so nothing writes it and the tests are gone.
  `STR# 1003` is the same 190 names, in the same order, as the Mac 2.0.1 ruleset's.
- **Windows built from 2.0.1's resources** (mac2 / mac2c, `js/skins/mac12/ui.js`): Polling Time (DLOG 4060), Auto Play (4020), Battle Speed at 2.0.1's rectangles (4040), and **Send Message** (DLOG 6070): the cell lists of
  LDEF 1001 (a 45 x 45 cell, the 32 x 32 ICN# at the cell's centre less (16, 21), the name in Geneva 9 under it, a chosen cell inverted), one column of four cells on the left and five by four on the right,
  with the four prompts of STR# 3002, the icons ICN# 3000-3002 and 3010-3011, and Send dimmed until all four steps are chosen. The stars' cells (`SetCellsToNearbyStars`, `SetCellsToOwnedStars`) were listed by name only (closed 3 Dec 2026: below).
- **Third pass: 0 open.** Built since: the Create New Galaxy dialog (DLOG 6080, `createGalaxy20`), the Force End Turn alert (ALRT 3210), and the two menu conditions read (the header's +6 word is the number of computers, so Force Turn Update is for the first human; mode 4 and up is a player out of the game, so Auto Play needs a player still in it). Compare Players, Show Skills were already drawn at 2.0.1's DITL rectangles by the classic page (`DRAWCPBARGRAPH` read: the rows match) and are left as they are; Identify / Join (4000, 4010) are not shown (a game file shared between machines); the stars' cells of Send Message are the gap. `node tools/display-audit.js mac201` passes with 7 gaps.
- **Earlier note (superseded): not built:** Compare Players (DLOG 6050) with its bar graph (`DRAWCPBARGRAPH`), Show Skills, the Create Galaxy dialog (DLOG 6080: four lists of pictures ICN# 3020-3051 and a size slider), the Identify / Join dialogs
  (4000, 4010). They stay the classic page's windows (docs/remake-controls.md); their rows stay open.

- **Fourth pass: 3 gaps left of 7.** Closed: the Explored Stars window (DLOG 6040, `rs.exploredList.dlg`), List Ship Types (DLOG 6000, `shipTypes20`), Organize Fleets (DLOG 6060), and the alerts (every ALRT's size and DITL rectangles, `alert20`, via `T.alertBox` in `alertOver`). Kept: the pictures of the stars' cells in Send Message's "Which One?" (`SetCellsToNearbyStars`, `SetCellsToOwnedStars`): each cell draws the icon whose id is a word of the star's record (+$e of the 0x32-byte table at -$1ce(a5)); which resource that id names was not traced (nothing found that writes it), so the skin lists the names without a picture rather than guess.
  **Closed 3 Dec 2026 (60387599):** the table is the player's own, made per player by `CreatePlayer @e1bba` (DAT_00effe32: the home star's
  word set to 1000, +500 for a woman), so +$e is the picture the player's map draws for that star, in the 1000-2000s numbering the skin
  already uses for the map (`a.starLook`). Each cell now shows it; checked in the page (the home with its hat, explored planets, unknown
  stars). No gaps left: `node tools/display-audit.js mac201 --gaps` lists none.

## Jake's captures: fleet arrows (item 1)

From `mac20-jake-shot010..047, 090` and the code (`MapLine @c6f7e`, `StarLine @c70a8`, `MakeArrowRegion @12d70`, the same code as 1.2F's):
- **A route line is drawn only while a fleet is dragged.** `MapLine`'s only caller is `FollowPathDrag @c69ba`; in every capture of an arrow the pointer is at its tip, and after the drop (shot010/011, fleet panel "Departing to: ...") the map has no line. Ours drew every fleet's line all the time: now only while dragging (`T.routesDragOnly`); keeping them is a modern convenience (G.opts.modern, added to MODERN_TEXT in five languages).
- **Single head**: one end, the far one, when the fleet can reach (fuel for one way). **Double head**: both ends, when it can also come back (`MapLine` passes the near-end flag only when the reach flag and the second flag are both set; ours: fuel for twice the distance). **Dashed (grey pattern), no head**: out of reach (shot090). The head: tip on the star's centre, barbs 13 out and 9 back; the line is 2 px; the same width everywhere (no thicker kind in the code; the thicker look in some shots is the head's barbs).
- **The number by the line is the distance (the panel's "Dist"), not the turns**: shot029 line "5" for "Dist 5; Time 3", shot045/047 "4" for "Dist 4; Time 2". `StarLine`'s 3rd argument is the leg's distance record. Ours showed turns: fixed (Mac 2.0.1 skins only, `V2`). 1.2 too since 26 Dec 2026: its `MapLine`, `StarLine` and `DeterminePath` are the same code.
- **A star too far for one hop** (26 Dec 2026, Jake): `FollowPathDrag` runs `DeterminePath` for every star the pointer comes to, and `MapLine` draws a line for each leg with that leg's distance; the heads go both ways on every leg when the star is yours or the last leg is within half the Range (record +0x62).
- The line is painted over the stars (PaintRgn): ours is now drawn after the stars (`T.routesOver`).

## Jake's captures: the battle (item 2)

`DoOneBattle`, `HaveGroupShoot`, `DrawLaserBlast`, `DrawExplosion` are 1.2F's code (only record offsets differ: `rdiffs.py`), so the 1.2 skin's window was right in layout; what the colour captures (`shot048..089`, `lost018..023`) add, and the code says, is the colour:
- **The bolt**: a short bar (a fifth of the way) running in five steps, five lines: the centre HSV hue (weapons - 1) x 4000 mod 65535, saturation and value full; the pair beside it hue + 7500, value 45000/65535; the outer pair hue + 15000, value 25000/65535 (`DrawLaserBlast @d3e20`, Pack12). Captured: Sue's Sword (3/3) fighters yellow-orange over olive and green (hue 44 deg), Jake's Conan (5/5) lime over green and teal (88 deg). White in black and white. The step is put back, not painted over, so no ghost line stays.
- **The ovals**: a ship lost (`HaveGroupShoot`: hit points gone gives sound 3003 / 0xbbb; ours had given it to a planet only, so a kill showed no oval): ovals from the middle out, HSV hue (59 - s) x 175, full saturation and value (red at the middle to yellow at the rim, as in shot048/053), then wiped in black the other way. `rules-dos` now gives a kill 3003; `rs.battleSounds` is on for Mac 2.0.1 (the sounds 3000-3003 by the hit's strength, as 1.2).
- The pictures wait: ovals and bolts keep their ticks only while the battle speed's time for the shot lasts (`BattleWait` under `TickCount < deadline`), so at fast speeds they are not seen: Jake's captures were at a slow speed.
- Order checked against the code: shot sound, laser, redraw of the target group, explosion; the planet's population counts down in steps with each hit (shot 090 onwards), "Round n" each round, Skip becomes OK at the end.

## Jake's captures: menus and windows (item 3, first pass)

Compared: File, Edit, Options, Ships, Galaxy, Window (`shot013..018`), the won and lost boxes (`shot103`, `lost027`), Name a Star (`shot105`).
- Words, order and keys of every menu already matched. Differences found and fixed: **I'll Update Turns** is ticked (dimmed) in Options, and **Tech Spending Window** and **Report Window** are ticked in Window (`shot015`, `shot018`).
- **The won and lost boxes** were the classic modal (small, with a close square); now ALRT 5040 / 5041 and 5050 / 5051 as the box of the program (227 x 249 / 235 x 244: the text at the top, the picture 3030 / 3040 (colour 3530 / 3540) in the middle, OK or "Oh, well…" at the foot), as `shot104` and `lost027`.
- **Name a Star** gets its picture (DITL 4050 item 4, PICT 3500 at (118, 10)), which the colour game shows as the black and white sketch (the colour file has no 3500), `shot105`.
- Not changed (left): the text face is Geneva 12 where the program has Chicago 12, so text wraps a little later; the "Review Announced Battles" tick in the captures is Jake's own setting (~~ours starts unticked~~: on at the start since 26 Dec 2026, as the program's own); the Apple menu and the clock are the remake's (Ho! 2.0.1 title in the menu bar).

## Elimination (item 4), from the code

`DoGameEndStuff @a3b08` (Mac 2.0.1; the same as Windows `FUN_1040_3bd4`) is called by `EndTurn` for every player each turn, whatever the player's state (state is the word at +$282 of the game header: 1 human, 3 computer, 5 dying, a year less 10 for out; `CheckForWinner @a404a`, `DrawIconRect`, `ComparePlayers` read "under 4" as in the game):
- fewer than 3 budget slots (no colony; two are Savings and Technology): state under 4 becomes 5 (dying); state 5 becomes the year less 10 (out); anything else stays;
- 3 slots or more: **any state of 4 or more becomes 1.** So a dying player who founded a colony is back, and so is one already out (his fleets still move and fight, and a colony ship of his can still land). There is no test of "out" anywhere before it. The word is not a human/computer flag: it is a human's Auto Play mode (1 manual, 2 the computer plays when he is slow, 3 the computer plays all his turns; ChangeAutoPlay @1014f2, doAutoPlayDialog @12243c, EndTurn @a02ba) and 4 and up is out. A computer is a player whose index is below the header's +6 word (EndTurn @a0280), and every slot's word is 1 from New Game, so a revived computer stays a computer and the game never waits for a human no one plays (Windows: FUN_1040_0038, `index < [3] || state == 3`).

So `checkElimination` in `js/rules-dos.js` (reviving a player with `!p.alive` who has a colony) matches the original, and is left; its comment now says so. One quirk the remake does not copy: the original sets state 1 (human) also for a revived computer (3 becomes 5 becomes 1); ours keeps `p.human`. Whether an out player coming back is a bug worth a `rs.fixes` entry is Jake's call: nothing was added.

## Found by playing the same saves in both (24 Dec 2026)

2.0.1 with its dice pinned against the remake with the same dice (`docs/game-file-20.md`, "Comparing games exactly"). 142 turns were exact then (272 since, below); these had not been:

- **Turning to the next report** (26 Dec 2026, Crossover 56): only that report's own sound, and nothing as the last goes (`GoToNextAnnouncement` @13135e; 1.2F @131406, Windows FUN_10c0_116b); the page's click had come with it in the 1.2, 2.0.1 and Windows looks. `tools/sounds-check.js` now clicks through two.
- **The sounds** (25 Dec 2026, `tools/sounds-check.js`). An explored star's report beeped in the remake; it plays 6000, 6001 or 6002 by the star's quality, as `PlayAnnounceSound` @130e74 has it. The rest as 1.2's: `docs/12-findings.md`, "Every sound checked".
- **Compare Players and Show Skills, their dress** (25 Dec 2026). DLOG 6050 is procID 1: a plain dialog box, no title bar or close box; DITL 6050's OK (82 x 20, the default's ring) and Show Skills (87 x 20) are ordinary buttons. The remake drew them square, the words low and touching the edge, and a close box; now as 3.0.1's (`js/skins/mac12/panel.css`). The skills list has its vertical scroll bar: `InitSkillsList` @122240 calls LNew with it, as 3.0.1's does. Built from the resource and the code; no capture of 2.0.1's own two windows to compare with.
- **Out in Compare Players a turn too late.** A player who has just lost the last colony (state 5) is already out in that window: `EndTurn` @a0004 writes figures only for a state under 4, else -1 in all nine, `ComparePlayers` @1208d4 counts only those
  still in, and says "You were elminated in ..." with this year. The remake waited for the turn after. Fixed in `js/engine.js` (`compareTable`, `compareInfo`, `G.cmp`) for every ruleset whose players can be `p.dying`: 1.0 to 2.0 and the Amiga (its own test, at 6865 and 10215 of its `all.c`,
  is the same). 3.0.1 and 4.0.5 have no such state and are untouched (the same digests).
- **Whose star it is, after a lost battle.** The loser of a duel notes the other side as the star's owner, also when only a colony with no ships stood there, or nobody when both died in a duel of more than one round (`MakeResultMessages`: 1.2F @d2828, 2.0.1 @d285e, Windows @1018:260b, the Amiga's
  the same). The remake noted it only when ships were left. Fixed in `js/rules-dos.js` (`battle20`), so in 1.0, 1.2, 2.0.1, DOS, Windows 2.0 and the Amiga; the computers see more, so their games go otherwise (new digests for these five rulesets, none for the others).
- **The writer left out battles.** The Mac numbers a battle's record at random (`UniqueID`); once a file held a number near 32,767, the remake's writer had none left and dropped the new battles. It takes the first free number now (`js/ho2-write.js`).
- Not compared: the few things `tools/save-compare-20.js` lists at its top.

**The rest of it, tried 24 Dec 2026.** A person's own orders, drawn at random every year (what to build, the bars, the budget, the research, fleets sent and scrapped: 11 games), a huge galaxy with ten players, an extra large one with eight, and a rich person whom
the computer plays for: 106 turns more, 272 in all, every one exact now. What they showed:

- **A big colony in debt** loses nearly everybody (274,000 people became 15,776): a product that overflows 32 bits. Every 2.0 has it and 1.2F too, so the rules have it now, and the patch mends it (`starve32`, `docs/fixes.md`).
- **"… destroyed your colony", after a meteor,** named somebody where 2.0.1 names nobody, in a game's first turn after its file was opened: the reports of the year in the file were counted into the list, and then the next turn's from the wrong place (`js/ho2-save.js`; the
  same line in `js/switch-rules.js`).
- **Auto Play is in the file** (state 3 in the header at +0x282, and in DOS and Windows): the remake neither read nor wrote it, and played such a person as one who gives no orders. It does both now, and the Auto Play window opens with it picked and takes it off. ~~The remake waits for
  End Turn, where the original goes on by itself as soon as the file is open.~~ Since 24 Dec 2026 it goes on by itself too, in every version of 2.0 and in 3.0.1 (`docs/autoplay-versions.md`, "Auto Play is a state of the game").
- **Two Macs in one game** (24 Dec 2026): `docs/game-file-20.md`, "Two machines in one game".
- **The passwords were written with each two letters swapped** (1.2 and 2.0.1; read so too, so the remake never noticed): 2.0.1 refused its owner. Mended both ways (`js/ho-mac-save.js`).
- **"Please Identify Yourself"** seen in the running 2.0.1: all as its code says (`docs/game-file-20.md`, "Who is playing"). The remake's box had a wider edge and its words 2 pixels lower; it is the running one's to the pixel now but for a few at the buttons' corners.

- **The bars by keys alone, 25 Dec 2026:** as 1.2's look (`12-findings.md`, "The bars by keys alone").

## The map's stars and lines (26 Dec 2026)

The running 1.2F and 2.0.1 beside the remake with the same two games, in black and white at all four zooms (the private repo's `audit/mac-1.2F/drag-line-2026-12-26` and `audit/mac-2.0.1/drag-line-2026-12-26`). Put right in all three looks
(`mac12`, `mac2`, `mac2c`; `drawStar12` and `starLine12` in `js/skins/mac12/ui.js`):
- **The stars' pictures were 44 pixels wide at the largest zoom; the program's are 32** (`DrawOneBWStarSubProc @c391a`, 1.2F @c38ce; colour @c3414). At 12 and 9 the program has its own 16 x 16 pictures; the remake shrank the large ones.
  At 6 a star is a grey circle, the selected one in a grey frame; the remake drew a white dot. The names, the ring, the mark of a fleet and the satellites' circle stand where the program puts them. A few white pixels
  the pictures lacked (49 small and large ones) are in.
- **The line's heads and number were twice their size**, and a line from a star without a fleet had no number. The shape is now the program's (`MakeArrowRegion @12d70`, the Mac's own rounding of an angle read in its ROM): of 23 lines all but two pixels.
- **A star is picked** by the program's rule, the first whose cell is within one of the pointer's (`PickStar @c61a2`), not by a circle round the picture.
- **The players' list** goes by the face's number each player was dealt, not by the order they joined in, and a woman has her own face there (`DrawIconRect @c54c8`, 1.2F @c5452).
- **Dragging seen in the running 2.0.1**: the line stays on the last star over empty space; a short press on the fleet's own star changes nothing, a long one takes its orders away; at the edge the map scrolls while the pointer is still.

**The rest of it seen the same evening:** the lines at 17, 12, 9 and 6 in both programs, and 2.0.1 in colour (256 colours, "TheHo Color Picts" beside the program) at all four zooms: the same to the pixel, the emulated screen's own brightness curve and
the phase of the grey dots aside. The closer zooms and the one that fills a big window are the remake's, in proportion.
- **A way of several legs** whose last star isn't yours had heads for coming back that the Macs don't draw: `DeterminePath @1105ae`, the same in both, asks the wrong star, as DOS and Windows do (`legsBack20`, `js/skins/classic/ui.js`, one rule for the four looks).

## The colour window's panes (26 Dec 2026)

2.0.1's colour look drew the panel as the black-and-white program does; the running program (and Jake's shot047) has colours there:
- **The colony's and the technologies' bars** are in the hue of their height, blue through violet to red: `DrawVBarControl @c0164`, hue = height x 0x1BA - 0x5673 (25 heights compared, all the same).
- **A budget row's bar and name** are in the colour of the colony's class: green paying, red losing, dark red losing and never to pay; Savings and Tech black (`DrawHBarControl @c091e`, the table `SetupMiscStructures @150812` fills).
- **The players' faces** stand on the white pane, not in a black square (`LoadDrawColorIcon`).

In all three looks, 1.2's too: the faces, the budget's grey bars and the check marks were blurred; the fleet's two lines stood a pixel to the left and "100%" a pixel to the right; the least share's line was a pixel short. Now every pane is the
program's to the pixel, the scroll bars aside (the emulated Macs run System 7.5, which greys them). The other windows in colour: next section.

**The colour windows beside the running program (26 Dec 2026; Basilisk, 256 colours, one game open in both; the private repo's `audit/mac-2.0.1/colour-windows-2026-12-26/`).** Compared pixel by pixel: List Ship Types, Create New Ship Type, Rename, List All Fleets, List All Explored Stars, Organize Ships (one pile), Build Ships, Compare Players and Show Skills, Send Message (its steps), Polling Time, Auto Play, Battle Speed, and the end of a battle. What still differs in them is the mouse pointer, the text cursor and a column at Battle Speed's edge; the battle was compared by eye after its ships were turned. Found and fixed:
- A star where you have only lost a battle is in the star list (the battle's year is tested: every version's list does it), and its planet box has "Battle Date:" with "You have no information about this planet." (`DrawPlanetRect` @c436a; 1.2F, DOS and Windows the same).
- Build Ships: one click on a type queues it, and none stays marked (@112bc4; 1.2F @112c4a). DOS and Windows keep their double click.
- In a battle in colour the other side's ships face left (`DrawShipPicture` @113f9e); in black and white they don't.
- Battle Speed is 2.0.1's own window, from 4 to 60 (@1226a0; 1.2F @120c8c). DOS and Windows: 4 to 60 in units of 16 ms, 16 at the start; the remake had 30 sixtieths, twice too slow.
- "Review Announced Battles" is on at the start (the programs' first preferences: Windows and DOS [0x22] = 1, the Macs' Startup). 1.0's own start isn't known: left as it was.
- Send Message lists the players by face and your planets in the colony slots' order; planets equally far come Z to A (@121910; 3.0.1 @141c08, 4.0.5 @101c74, Windows 1070:1246; the Amiga's not checked). Compare Players' skills go by face. System 7's buttons, check boxes and lavender scroll bars.

**The rest of them (27 Dec 2026; the same way, the private repo's `audit/mac-2.0.1/colour-windows-2026-12-27/`).** Compared pixel by pixel: About, Create New Galaxy, Please Identify Yourself, Join, Organize with one and two piles, a report's bubble, You Won, Name a Star, You Lost, and the alerts for a type with no name, a type left at its first levels, colonies without money, a wrong password and an unknown name. All the same now but for the pointer, the text cursor and one shade of the frame's inner line. Found and fixed:

- **Return on You Won answered Name a Star too**, with a blank name, before it was seen: no star to name for whoever used the key. The same press went on to the next window from the other boxes of 1.2F, 2.0.1, 3.0.1 and 4.0.x that Return shuts.
- **About** was the page's own window with a close box, and without the licence lines: now the program's dialog, "Licensed to:" and the name DOS 2.0's About gives (`licensee()`), 1.2F's with its own plate; any key shuts it (3.0.1's and 4.0.x's too: `WaitForInput`).
- **A report's bubble** said DOS's "--more--" for "more…", and its words were a pixel low (1.2F's too).
- **Create New Galaxy** opens on the program's choices: Random, Dumb and one computer player ('Stup' 1000), not Ring, Average and four.
- **The sign-in and Join** stood half a pixel off, their letters smeared; the sign-in's words were 2 pixels high and its buttons' corners square; Join had lost its colour frame (3.0.1's and 4.0.x's share the code).
- **Name a Star's** picture, field and button were a pixel to the right.
- **Two alerts' words:** a line exactly as wide as its box breaks a word sooner, and "has  progressed" has its two spaces.
- **Return during a battle** skipped it; the program takes only the mouse (`CheckForButtonClick`). With modern conveniences on the key still does, and Escape always.

Seen in the program: a second type may have a name already in use ("Slasher" twice), as here. Not made: its questions at Close, Quit and Revert, as the remake saves every turn. After Cancel at the sign-in, New… crashed the program (error 3) both times it was tried; why wasn't looked for, and the remake doesn't do it.

~~Known and left: the remake's menu rows are 19 pixels high where the program's (System 7.5) are 16, its separators dotted where they are grey.~~ **Done 30 Dec 2026** for every Mac look on System 6 and 7 (`js/skins/mac12/panel.css`), against the running 2.0.1's Edit, Options and Galaxy menus and 1.2F's on both Systems (private repo, `audit/mac-2.0.1/menus-2026-12-30/`): rows and separators 16, the words 15 from the frame, the keys 23 from the right edge, ⌘ and ✓ drawn in Chicago (`tools/extract/pixelextras.py`), System 7's line and unavailable commands grey (136 in the colour look; the captures' 165 is Basilisk's gamma: Crossover 75), dotted and stippled on System 6 and in black and white, the chosen title black for 10 pixels either side of its word. A touch screen keeps the 19-pixel rows.

## Names too long for List Ship Types (1 Jan 2027, Crossover 82)

LDEF 1002 writes a ship type's name condensed when it is wider than its cell, from (left + right - width) / 2. A name still too wide is therefore centred, and loses both its ends ("Magnificent EMM (2/3) Colony Ship").
The remake started it at the left edge and lost only its end: now as the program's (`js/skins/mac12/ui.js`; 1.2, 3.0.1, 4.0.5 and Mac 1.0's look use the same code).

Under rules with Compare Players, the 1.2 look showed empty squares for three of its nine pictures (it has no such window or pictures of its own). A look without all nine now shows the player's own planet in each column, as 2.0's does.

**A finished colony's queue read "None."** in the planet pane, whatever was queued: the three lines were made only with 1.2's rules, so not in 2.0.1's own game. They are there now, condensed as in 1.2 (found with a game made extreme for the purpose: ten ship types
in one battle, a full queue, a debt of $98,765,432, a nova; `audit/look-2027-01-01/` in the private repo). Looked at in the same games in 1.2, 2.0.1, DOS and Windows, otherwise nothing out of place; the battles with more ship types than fit run off
the foot of the window, and a population over a million is cut by the bars, as the code draws them. In the DOS and Windows looks the page's own line about having nothing left to spend lay over the players: gone, as neither program has it.
