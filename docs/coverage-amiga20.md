# Spaceward Ho! 2.0 for the Amiga: coverage of the program

Every routine in the German Amiga 2.0 program (`HO!1:ho!`, SOFTGOLD, 1994), one row each, and its rule routines compared
with the Windows 2.0 program's. Written 13 Dec 2026; every rule routine read line by line by the end of that day. The decompile is the private repo's `decompiled/amiga-2.0-de/` (861
routines; code at 0x100000, SAS/C with A4 = 0x200000; `HOW.md` there). The English 2.1 is the same engine (`docs/amiga-21.md`).
What each routine draws is the display audit's (`docs/display/amiga20.json`, `node tools/display-audit.js amiga20`); this file is
about the rules.

## Counts

| | Routines |
|---|---:|
| In the program | 861 |
| Rule routines, each the namesake of a Windows 2.0 rule routine or a piece of one (Windows read in `docs/coverage-20.md`) | 96 |
| … read against Windows line by line, or in every formula, constant and random range (13 Dec 2026: 23 first, the other 73 later the same day) | 96 |
| … of the 154 other routines, each read (14 Dec 2026), what it is in its row; five hold rules (`CheckEndGame`, `ComputeMaxPercent`, `ExpungeOldBattles`, the names file's `FUN_00121e2e`, the fleet's words `FUN_00117ac4`) | 154 |
| Interface: draws, or is something the remake does not show (files, printing, play by mail, quitting, copy protection) | 225 |
| Other routines outside the engine that reach no display call (memory, files, sound, the random numbers, helpers; three engine namesakes that hold no rule) | 154 |
| Jumps (each segment ends in a table of two-byte jumps to other segments' routines) | 257 |
| SAS/C library and runtime (from 0x126ab8: long multiply and divide, software doubles, strings, memory, I/O) | 129 |

## How each routine was read

- **The engine follows Windows 2.0's segment order exactly.** Windows' 36 computer-player routines (segment 1020) are the Amiga's
  `11302c`–`11706a` one for one; the turn (1040) is `119f18`–`11d4ba`, the battles (1018) `11d678`–`11ff86`, the galaxy (1030)
  `10f5fc`–`110d2a`, the fleets (1068) `1170e4`–`117ac4`. Each was paired by its place, then checked by its calls, which were
  matched to Mac 2.0.1's named routines (the Mac keeps its MacsBug names and has the same engine, `docs/coverage-mac201.md`).
- **Calls in order.** Every engine routine calls the same named routines in the same order as its Mac 2.0.1 namesake.
  (Written at first: five routines inline `GetPlayerStarNum`. Wrong: the table had taken `FUN_0010ea04`, a clock, for it;
  `GetPlayerStarNum` is `FUN_0010ec92`, Windows' `FUN_1100_0372` without its debugging check, and they call it.)
- **Random ranges.** Every call of `RND` (`1259c0`, reached through `11d5ec` and `110f30`) in every routine, its two bounds, against
  the Mac's and, where they differ, against Windows'. All are Windows'. Where the Mac differs (`GiveTypeCoolName`'s and
  `DoGameSolidificationStuff`'s picks from RND(1, n), the battle order's RND(0, 255)), the Amiga has Windows' RND(0, n − 1).
  `CreatePlayer`'s third draw is RND(25 · 2^g, 25 · 2^(g + 1)), the home star's gravity, as in Windows. `EndTurn`'s RND(300, 1000)
  is a file token, not play.
- **Constants.** Every routine's constants against the Mac's; each one that differs was explained (a record offset, a window
  coordinate, a string number, a constant built in two steps, such as `SpendTechMoney`'s 75 doubled to 150).
- **Read line by line, or in every formula** (the 23, "read against Windows" below): the budget bars (`GiveBarPercent`, its drag
  and its two helpers), `ComputeMinPercent`, `CreateGalaxy`, `GiveStarsValues`, `CreatePlayer`'s draws, `SetCompAttrs` (its 21
  random ranges are `js/ai-12.js` `makeAI`'s), `KillUnsupportedStars`, `AnyUnfueledShips`, `AnyStationedShips`,
  `GiveTypeCoolName`, `ResolveSpending`, `SpendTechMoney`, `ComputeIncomeAndPopulation`, `ScrapFleetsAndTypes`,
  `DoGameEndStuff`, `DoGameSolidificationStuff`'s and `DoBattleStage`'s draws, `CalcShipCosts`, `HaveGroupShoot`, and the
  Aufteilen der Schiffe window's OK (`FUN_001229ea`). **Then the other 73** (13 Dec 2026), each line by line against
  Windows' and, where it helped, 1.2's asm: the computer players (all 36), the turn's routines, the battle (`DoOneBattle`,
  the groups, the targets, the shots, the results), the galaxy shapes and the fleets. Where Ghidra's first pass lost the
  register arguments of the library's `RND`, `LDIVS` and `LMUL`, a second pass typed them (`tools/decompile/AmigaRegs.java`;
  its output is the private repo's `decompiled/amiga-2.0-de/regs.c`); where SAS/C's `cmpi.w` skip made a min or max that
  Ghidra marks "overlaps instruction", the asm was read.
- **The other routines.** The display audit already says of each what it draws. Of those that draw nothing, every one that draws
  a random number was read: besides the engine, only `FUN_00120568` (the battle window's 35 background stars, as Mac 2.0.1's
  `CalcBattleStars`), `FUN_00109d00` and `FUN_0010a524` (waits before trying a busy game file again) and `FUN_001250b4`,
  `FUN_001251b8` (copy protection). **The 154 others** were read on 14 Dec 2026, each in its row below. Most are the program's
  machinery: memory, the resource cache, Huffman decoding, the game file's record database (the player records scrambled with
  a key), dos.library calls, sound, number formatting, the windows' scroll bars and hit-tests, the SAS/C start-up, the copy
  protection's CRC-16. Five hold rules: `CheckEndGame` (`FUN_00108c98`, Windows `FUN_1050_09e3`: the same),
  `ComputeMaxPercent` (`FUN_00112974`: Windows', the need rounded to single precision, as built), `ExpungeOldBattles`
  (`FUN_0011d4ba`: 500 years, a difference the remake already lists), the names file (`FUN_00121e2e`, 11 below) and the
  fleet's words (`FUN_00117ac4`, 10 below). `CalcFleetsAtAllStars`, `NoteShipPowers` and `SetPlanetTypesForMap` are
  Windows' namesakes but fill fields of the star record that no rule reads. `RND` (`1259c0`) is the generator
  x · 0x41c64e6d + 0x3039 returning x + (x >> 15), seeded by `001259ba`; the remake's random numbers are its own.

## What the Amiga does differently (13 Dec 2026)

These are where its code differs from Windows 2.0's, and so from the DOS 2.0 ruleset. **All are built (13 Dec 2026)** in the
`amiga` ruleset (`js/rules-amiga.js`), which the Amiga skin plays, with its patch 2.0.1 (`docs/fixes.md`, "Amiga 2.0").

1. **The budget bars.** Dragging a bar (`FUN_0011233a`) or setting it (`GiveBarPercent` `112412`) goes through `FUN_001124d2`,
   which finds the Savings and Technology slots (`FUN_00112488`: slot star −2 is Savings, −1 Technology, as Windows'
   `CreatePlayer` makes them) and trades the change with Savings alone, a rise clamped to Savings' share; dragging Savings
   trades with Technology. (First written "Technology alone" on 13 Dec 2026, wrongly; `FUN_00112488` keeps star −2's slot,
   Savings, for the trade.) Built as `js/rules-dos.js` `tradeAmiga`; the losing colonies' least shares that `FUN_001124d2`
   clears are never read. Windows (`DetermineNewLevels`, which the remake plays) spreads the change over every other bar in
   proportion.
2. **Population growth, the third case** (`ComputeIncomeAndPopulation` @11bef0-11bf2e). The Amiga adds
   min(max/20 + RND(0, max/100), 2 × people + RND(0, 5)) from the same two draws, RND(0, max/100) first (`rs.growthOnce`). Windows' min macro draws the chosen side again,
   so it takes three draws and adds the third (`js/rules-dos.js`, the growth, after `CONFIRMED (1040:2ad0-2f96)`). The other cases are the same: the
   largest population max(10, 500,000 − 12 × ((12,000 × (ratio − 100) + Δt²) / 100)), the income at or below −7,500, people at
   or above the largest.
3. **The computers' attack rating in 32 bits** (`CalcShipCosts` @1183b0-118438): the larger of (hit points / 50) × W² and
   W² × WPNRAT(W + 25) × (5W + 20) / 300 (the same 51-entry table, data+0xc7c), in 32 bits, so it never wraps. That is the
   unofficial patch's `attack16`; the Windows build wraps in 16 bits. The rest of `CalcShipCosts` is Windows' constant for
   constant (the satellite's 4.445, 30.6, the Colony Ship's 45,000, 3,000 and 1,000, the prototype's 2 × mm).
4. **Organize Ships counts at most 7 fleets.** The Aufteilen der Schiffe window (`FUN_001229ea`) has 2 × 4 piles, and its OK is
   Windows' (each fleet of the design takes the next pile, its orders cleared and its fuel set to the average; a fleet without a
   pile goes; each extra pile is a new fleet), but the average counts up to piles − 1 fleets: 7, where Windows' twelve piles give
   11 (the remake's `organized20`, fix `orgFuelCount`).
5. **Star names.** `GiveStarsValues` names stars from the Amiga's own list (strings from 119, then the names file) with one draw
   and then the next unused name; Windows draws again until it finds an unused one. The stars' figures are Windows'. Built with
   the Amiga's names, in the game's language (the English 2.1's in English, the German 2.0's in German; 8 differ), each cut to
   seven letters as the program cuts them. The names file (`SNM`) is never written (13 Dec 2026): `FUN_001261d0` loads it from
   the preferences file (`THE_HO!.PRF`, string 61) and `FUN_00126308` saves it back as it was; nothing else but
   `GiveStarsValues` touches it, and the shipped `THE_HO!.PRF` has none. Name a Star ("Sterntaufe", `FUN_00124c84`, opened by
   the won report, type 0x39) takes the name, and at 4 letters or more upper-cases it and compares it with the 215, and keeps
   it nowhere. So the list is always the 215, and the slip in `GiveStarsValues` (a draw of 215 read as string 334, "Create
   new galaxy", cut to "Create "; the file's first name never drawn) can't happen in the original. **The remake fixes
   that for good (Jake, 14 Dec 2026), not as a patch fix:** Name a Star names a star in the Amiga ruleset as in DOS 2.0
   (the kept names join the list as the names file would), and says so when you name one (`nameAStar.fixedNote`, "The
   Amiga game forgot every name it was given; the remake keeps them") and in About this version. And at Jake's suggestion
   the slip is honoured rather than patched: every galaxy's names file starts with an entry of its own, "Create " ("Neue
   Ga"), so a draw of 215 shows "Create " as the original would, the file's first entry is that one, and every kept name is
   drawn. Patched and unpatched galaxies are then the same, so the patch fix `starNameFile` (13-14 Dec) was dropped.
   `FUN_00126308` also saves `FNM` only when
   `SNM` is there (it tests the wrong handle), which doesn't touch play.
6. **A fleet scrapped in hyperspace** (the report's name and metal, read big-endian: `docs/amiga-skin.md`, "Rules differences
   found"). Built as `js/rules-dos.js` `limboAmiga20`.
7. **The Random galaxy widens when it can't place a star** (`GiveGalaxyRandomCoords` @10fa0a-10fa1e): after more than 2n
   failed tries in a row (n, the stars), the range x and y are drawn from grows by 1, and stays grown for the later stars.
   Windows (1030:03ba) and the Mac try again forever. Built as `rs.randomWiden` (`js/rules-dos.js` `makeGalaxy`).
8. **A battle's groups** (`DoOneBattle` @11dc84-11dd10 and @11f446): the most groups a side is split into is the screen's
   rows (4 on a 256-line screen), but the program sets it only when it shows a battle, and it starts at 0, so until a battle
   has been reviewed every design fights as one group. A reviewed battle is fought again with the limit it then has, so it
   can come out differently from the real one. Built as `rs.battleGroups` and `rs.battleShown` (the Amiga skin's battle
   window, `openBattle`, sets it, not saved with the game); the patch's `battleGroups` uses 4 from the start, so a review,
   fought again from the record's own seed (+0xae, set @11dca6) with the same limit, comes out as the real battle did. (The
   limit is 3 below 256 screen lines, 4 to 399, 5 from 400: `DAT_00206de4` @11dcd4-11dd04.) **Built unpatched too (14 Dec
   2026, at Jake's ask):** each duel keeps its start (`R.re`: the random state, the ships by design, the planet and its
   weapons, the limit), and a review fights it again with 4 on a copy of the game (`js/rules-dos.js` `refightDuel`,
   `js/rules-amiga.js` `reviewBattle`); the game keeps the real result. Checked: fought again with its own limit, each of
   360 duels in 6 games came out exactly as the real one; with 4, 82 of them differently.
10. **A fleet's words in a report** (`FUN_00117ac4`; 14 Dec 2026): "Ein %s (%d/%d) %s" and its two other forms with the
   design's name and the class whole, the result cut at 40 (DOS cuts the name at 15 and the class at 11, then at 40). With
   the remake's 15-letter design names only German reaches 40 ("… Kolonieschiff"). Built (`js/rules-amiga.js` `shipsDescA`,
   `js/languages.js`); the patch's `fleetText40` writes it whole.
9. **The meteor report** (`ComputeIncomeAndPopulation` @11bd96-11bda8, report 9; `FUN_0010dc66` case 9): Windows' stale
   name, read as the Mac reads it: the record's first spare word, signed, ×16 into the names, with no 64K wrap; 0 to 19
   names that player, anything else bytes past the names (`js/rules-amiga.js` `staleName`). The patch's `meteorReport` as 2.0.
11. **Names: the computers', the ships' and the names file** (`DoGameSolidificationStuff` @11cdde, `GiveTypeCoolName`
   @116724, `FUN_00121e2e`; 14 Dec 2026). The men's and women's names are the Amiga's own (strings 382 and 412, 20 each, the
   same in English and German), the ship names its own lists (strings 441, 461, 490, 511: 20, 29, 21 and 23 names, the
   English 2.1's in English, the German 2.0's in German). A human's name is added to the men's or women's file, and a new
   design's name to its class's file, when it isn't in the class's own list or the file already, letter case aside, with no
   cap (Windows: 255, a name inside another counting). The computers draw RND(0, 20 + file − 1). Built (`js/rules-amiga.js`
   `MEN_A`, `WOMEN_A`, `SHIPS_ALL_EN`/`_DE`, `NAMES_FILE_A`; engine `namesFileAdd` takes the version's `own` and `listed`).
   French plays 1.2F's lists, as for DOS and Mac 2.0.1.
12. **Fix Spending** (`FixNextSpendingBar` `FUN_00112656`, started by `FUN_00112960`; 14 Dec 2026): one command goes
   through every slot at once; each line (strings 341-344, "You have no spending problems!" …) is shown in a requester with
   the cowboy (image 238) and one button (string 2, "Ok, ok"; German "Ok"), one after another. Windows takes one step a
   click, in the message bubble. `ComputeMaxPercent` rounds the need to single precision. Built (`rs.fixSpending` `all` and
   `single`, the Amiga skin's `fixSpendingAm`).

### The remake's own mistakes the reading found (fixed 13 Dec 2026, in every 2.0, 1.2 and 1.0 ruleset)

Each was checked in Windows 2.0 and in 1.2's asm as well as the Amiga, which agree:

- **GoAttack's build** (`js/ai-12.js`): the remake built need/attack + 1 fighters and paid for need/attack; the programs build
  and pay for (need + 1)/attack + 1 (1.2 @926dc-92748, Windows `FUN_1020_25e7`).
- **The battle's groups** (`js/rules-dos.js` `battle`; Windows `FUN_1018_1340`, `14f7`, `1e98`; 1.2's `CalculateGroups`
  @d1194, `CalcOneGroup` @d1324, `PickTarget` @d1f0e): each side's designs in design-slot order; the planet's group first;
  the planet counted in the defender's limit; a side with as many designs as the limit fights each design whole; a target is
  drawn over every group, the planet's included, and the first group with ships from there is taken; the planet fires
  only when no ship group had ships at the start.
- **The spiral's arms** (`makeGalaxy`; Windows `FUN_1030_086f`, 1.2 @e0a90, the Amiga @10fe86): an arm's stars are placed
  every 360/arms degrees while the angle is below 360, so 7 arms place 8 stars a turn.

The same as Windows, bugs included: the computers' colony bars overflow past $2,147,483 a part (`ResolveSpending` @115c22-115cf4,
the patch's `colonyBars32`); a fleet scrapped in hyperspace (`ScrapFleetsAndTypes`, the same record layout, its report text the
Amiga's own: `docs/amiga-skin.md`, "Rules differences found"); `DoGameEndStuff` (dying becomes `year − 10`); the meteor report's stale name (above); and more than 20 groups in a battle
(`CalcOneGroup` @11e776, as Windows `FUN_1018_14f7` and Mac 1.2 and 2.0.1 @d1324): cutting a 21st group sets the side's count
to −1, so `DoOneBattle`'s rounds never start and that side loses every ship (the defender its colony too); in practice a colony
defended by ships of all 20 designs. Built 14 Dec 2026 in `js/rules-dos.js` `battle` (`tooMany`), for DOS, Mac 2.0.1, 1.2 and
the Amiga; it was stopping at 20. The patch's `groups21` (Jake, 14 Dec 2026) gives the colony a place of its own, so the battle is fought.

Open (14 Dec 2026): nothing. (Closed the same day: the 21 groups, built; the 154 other routines, read.)

Looked at and closed (14 Dec 2026): `ColonizeAndExplore` founds a colony where the star isn't yours, the remake where it is
nobody's; in 2.0 (no alliances, battles fought to the end first) a colony ship is never at another player's colony, so the
two are the same. `MaintainShipTypes`: the remake keeps a new design's weapons and shields at 1 or more and the programs
don't, but a scout's are the tech less one, and the tech starts at 2 and never falls, so it never matters.

## The routines

### Start-up, the main window, the map, menus, the program's files and the shared game file, and the engine's helpers

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_00100000` | 450 |  | SAS/C start-up: opens the libraries, the program's globals | Read (14 Dec 2026): not a rule |
| `FUN_001001c2` | 146 |  | SAS/C start-up and exit (an empty stub among them) | Read (14 Dec 2026): not a rule |
| `FUN_00100260` | 14 |  | a jump to `FUN_00126c5a` | Not a rule |
| `FUN_00100274` | 2 |  | SAS/C start-up and exit (an empty stub among them) | Read (14 Dec 2026): not a rule |
| `FUN_00100278` | 1006 |  | SAS/C start-up and exit (an empty stub among them) | Read (14 Dec 2026): not a rule |
| `FUN_00100666` | 790 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010097c` | 102 |  | not shown: The program quitting | Interface |
| `FUN_001009e2` | 208 |  | not shown: The program quitting, after a failure the remake has no counterpart … | Interface |
| `FUN_00100ab4` | 32 |  | the resource cache: fetch (with a fallback text or picture) and release a resource | Read (14 Dec 2026): not a rule |
| `FUN_00100ad4` | 396 |  | the resource cache: fetch (with a fallback text or picture) and release a resource | Read (14 Dec 2026): not a rule |
| `FUN_00100c60` | 306 |  | not shown: The program's files | Interface |
| `FUN_00100d92` | 1584 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001013c2` | 60 |  | sound: plays a sampled sound through the audio device, stops it and frees it | Read (14 Dec 2026): not a rule |
| `FUN_00101402` | 8 |  | a jump to `FUN_0012682a` | Not a rule |
| `FUN_0010140e` | 2 |  | a jump to `FUN_0010ed70` | Not a rule |
| `FUN_00101414` | 8 |  | a jump to `FUN_00126464` | Not a rule |
| `FUN_00101420` | 2 |  | a jump to `FUN_0010a828` | Not a rule |
| `FUN_00101426` | 8 |  | a jump to `FUN_00126308` | Not a rule |
| `FUN_00101432` | 2 |  | a jump to `FUN_0010bf4a` | Not a rule |
| `FUN_00101438` | 14 |  | a jump to `FUN_0010aa0a` | Not a rule |
| `FUN_0010144a` | 2 |  | a jump to `FUN_00126b44` | Not a rule |
| `FUN_00101450` | 8 |  | a jump to `FUN_0010afd8` | Not a rule |
| `FUN_0010145c` | 20 |  | SAS/C library: closing a file | Read (14 Dec 2026): not a rule |
| `FUN_00101474` | 8 |  | a jump to `FUN_00127d3c` | Not a rule |
| `FUN_00101480` | 20 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_00101498` | 14 |  | a jump to `FUN_0010a9ea` | Not a rule |
| `FUN_001014ac` | 132 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00101530` | 38 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_00101556` | 218 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00101630` | 512 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00101830` | 230 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00101916` | 1804 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102022` | 228 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102106` | 130 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102188` | 306 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001022ba` | 1052 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001026d6` | 330 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102820` | 28 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_0010283c` | 156 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_001028d8` | 78 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102926` | 12 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102932` | 142 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001029c0` | 164 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102a64` | 46 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102a92` | 58 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102ace` | 56 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00102b06` | 116 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102b7c` | 94 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102c1a` | 98 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102c7c` | 64 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102cbc` | 64 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102cfc` | 34 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102d1e` | 34 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00102d40` | 970 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010310a` | 56 |  | the resource cache: fetch (with a fallback text or picture) and release a resource | Read (14 Dec 2026): not a rule |
| `FUN_00103142` | 60 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_0010317e` | 478 |  | the resource cache: fetch (with a fallback text or picture) and release a resource | Read (14 Dec 2026): not a rule |
| `FUN_0010335c` | 48 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_0010338c` | 84 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_001033e2` | 10 |  | a jump to `FUN_001033ec` | Not a rule |
| `FUN_001033ec` | 942 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_0010379a` | 36 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001037be` | 54 |  | strings: upper-case (the character table), trim trailing spaces | Read (14 Dec 2026): not a rule |
| `FUN_001037f4` | 134 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010387e` | 26 |  | Huffman decoding of the packed texts and pictures (a tree read bit by bit) | Read (14 Dec 2026): not a rule |
| `FUN_0010389c` | 2 |  | a jump to `FUN_00102820` | Not a rule |
| `FUN_001038a2` | 8 |  | a jump to `FUN_001275d0` | Not a rule |
| `FUN_001038ae` | 2 |  | a jump to `FUN_001278ec` | Not a rule |
| `FUN_001038b4` | 64 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001038f4` | 28 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00103910` | 24 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00103928` | 30 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00103946` | 24 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010395e` | 114 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001039d0` | 384 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00103b50` | 116 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00103bc4` | 2394 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010451e` | 184 |  | not shown: The program quitting | Interface |
| `FUN_001045d6` | 326 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010471c` | 24 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00104734` | 14 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00104744` | 410 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001048de` | 512 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00104ade` | 846 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00104e2c` | 376 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00104fa4` | 836 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001052e8` | 2674 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00105d5a` | 320 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00105e9a` | 1018 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106294` | 422 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010643a` | 156 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001064d8` | 864 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106838` | 242 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010692a` | 234 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106a16` | 132 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106a9a` | 146 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106b2c` | 26 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106b4a` | 2 |  | a jump to `FUN_0012092e` | Not a rule |
| `FUN_00106b50` | 2 |  | a jump to `FUN_0012750c` | Not a rule |
| `FUN_00106b56` | 2 |  | a jump to `FUN_00111c1c` | Not a rule |
| `FUN_00106b5c` | 2 |  | a jump to `FUN_0010d9d6` | Not a rule |
| `FUN_00106b62` | 2 |  | a jump to `FUN_001208a4` | Not a rule |
| `FUN_00106b68` | 2 |  | a jump to `FUN_00117ac4` | Not a rule |
| `FUN_00106b6e` | 2 |  | a jump to `FUN_00110f50` | Not a rule |
| `FUN_00106b74` | 2 |  | a jump to `FUN_00120988` | Not a rule |
| `FUN_00106b7a` | 2 |  | a jump to `FUN_0010eb24` | Not a rule |
| `FUN_00106b80` | 2 |  | a jump to `FUN_0010e3c4` | Not a rule |
| `FUN_00106b86` | 2 |  | a jump to `FUN_00127dd4` | Not a rule |
| `FUN_00106b8c` | 2 |  | a jump to `FUN_001209c2` | Not a rule |
| `FUN_00106b92` | 2 |  | a jump to `FUN_001110fc` | Not a rule |
| `FUN_00106b98` | 2 |  | a jump to `FUN_0010e65c` | Not a rule |
| `FUN_00106b9e` | 2 |  | a jump to `FUN_0010ec92` | Not a rule |
| `FUN_00106ba4` | 2 |  | a jump to `FUN_0010ec04` | Not a rule |
| `FUN_00106baa` | 100 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106c0e` | 38 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106c34` | 174 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106f24` | 146 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00106fb6` | 92 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00107012` | 122 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010708c` | 1978 |  | draws (display audit: fixed) | Interface |
| `FUN_00107846` | 134 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_001078cc` | 82 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010791e` | 90 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0010797e` | 2 |  | a jump to `FUN_00111988` | Not a rule |
| `FUN_00107984` | 2 |  | a jump to `FUN_00124aa0` | Not a rule |
| `FUN_0010798a` | 2 |  | a jump to `FUN_0012255c` | Not a rule |
| `FUN_00107990` | 2 |  | a jump to `FUN_00123c0e` | Not a rule |
| `FUN_00107996` | 2 |  | a jump to `FUN_001231e4` | Not a rule |
| `FUN_0010799c` | 2 |  | a jump to `FUN_00122f78` | Not a rule |
| `FUN_001079a2` | 2 |  | a jump to `FUN_001229ea` | Not a rule |
| `FUN_001079a8` | 2 |  | a jump to `FUN_00123138` | Not a rule |
| `FUN_001079ae` | 2 |  | a jump to `FUN_00121cda` | Not a rule |
| `FUN_001079b4` | 2 |  | a jump to `FUN_0011f3e8` | Not a rule |
| `FUN_001079cc` | 2 |  | a jump to `FUN_001239ac` | Not a rule |
| `FUN_001079d2` | 2 |  | a jump to `FUN_00125380` | Not a rule |
| `FUN_001079d8` | 2 |  | a jump to `FUN_00111888` | Not a rule |
| `FUN_001079de` | 2 |  | a jump to `FUN_00120e12` | Not a rule |
| `FUN_001079ea` | 2 |  | a jump to `FUN_00112960` | Not a rule |
| `FUN_001079f0` | 2 |  | a jump to `FUN_00117cac` | Not a rule |
| `FUN_001079f8` | 1220 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00107ebc` | 74 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00107f28` | 168 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00107fd0` | 198 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108096` | 52 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001080ca` | 190 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108188` | 52 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001081bc` | 32 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001081dc` | 22 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001081f4` | 98 |  | the resource cache: fetch (with a fallback text or picture) and release a resource | Read (14 Dec 2026): not a rule |
| `FUN_00108256` | 134 |  | strings: upper-case (the character table), trim trailing spaces | Read (14 Dec 2026): not a rule |
| `FUN_001082dc` | 306 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010840e` | 228 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001084f2` | 1042 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108904` | 330 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108a4e` | 336 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_00108b9e` | 250 |  | not shown: The program's files and the shared game file | Interface |
| `CheckEndGame` @108c98 | 198 | `FUN_1050_09e3` | CheckEndGame: whether every human is out; the same as Windows | Rule: read against Windows (14 Dec 2026) |
| `FUN_00108d5e` | 522 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108f68` | 128 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00108fe8` | 262 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001090ee` | 26 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00109108` | 52 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010913c` | 798 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010945a` | 180 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010950e` | 878 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010987c` | 60 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_001098b8` | 132 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010993c` | 214 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00109a12` | 92 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_00109a6e` | 232 |  | not shown: The game file's save question | Interface |
| `FUN_00109b56` | 164 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00109bfa` | 26 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00109c14` | 236 |  | strings: compare two names, letter case aside | Read (14 Dec 2026): not a rule |
| `FUN_00109d00` | 708 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_00109fc4` | 30 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00109fe2` | 348 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010a13e` | 266 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010a248` | 310 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010a37e` | 422 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010a524` | 224 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010a604` | 178 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010a6b6` | 136 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010a73e` | 18 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010a750` | 66 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0010a796` | 2 |  | a jump to `FUN_001009e2` | Not a rule |
| `FUN_0010a79c` | 2 |  | a jump to `FUN_0012528e` | Not a rule |
| `FUN_0010a7a2` | 2 |  | a jump to `FUN_00119f18` | Not a rule |
| `FUN_0010a7b4` | 2 |  | a jump to `FUN_001172ee` | Not a rule |
| `FUN_0010a7c0` | 2 |  | a jump to `FUN_00112afc` | Not a rule |
| `FUN_0010a7c6` | 2 |  | a jump to `FUN_00126e18` | Not a rule |
| `FUN_0010a7d2` | 2 |  | a jump to `FUN_001278d4` | Not a rule |
| `FUN_0010a7d8` | 2 |  | a jump to `FUN_00100274` | Not a rule |
| `FUN_0010a7de` | 2 |  | a jump to `FUN_00126e84` | Not a rule |
| `FUN_0010a7ea` | 2 |  | a jump to `FUN_00100ad4` | Not a rule |
| `FUN_0010a7fc` | 2 |  | a jump to `FUN_00118d1e` | Not a rule |
| `FUN_0010a802` | 2 |  | a jump to `FUN_00118cac` | Not a rule |
| `FUN_0010a80e` | 2 |  | a jump to `FUN_00119eb4` | Not a rule |
| `FUN_0010a814` | 2 |  | a jump to `FUN_00126cbc` | Not a rule |
| `FUN_0010a820` | 2 |  | a jump to `FUN_00102926` | Not a rule |
| `FUN_0010a828` | 450 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010a9ea` | 32 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aa0a` | 38 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aa30` | 28 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aa4c` | 24 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aa64` | 122 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aade` | 60 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ab1a` | 250 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ac14` | 28 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ac30` | 42 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ac5a` | 18 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ac6c` | 16 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ac7c` | 106 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ace6` | 202 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010adb0` | 108 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ae1c` | 122 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010ae96` | 90 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aef0` | 2 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010aef4` | 142 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010af82` | 86 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010afd8` | 124 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b054` | 44 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b080` | 54 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b0b6` | 60 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b0f2` | 418 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b294` | 572 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b4d0` | 270 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b5de` | 100 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b642` | 164 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b6e6` | 22 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b75e` | 470 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b934` | 16 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010b944` | 504 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bb3c` | 220 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bc18` | 22 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bc2e` | 258 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bd30` | 80 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bd80` | 34 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bda2` | 44 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bdce` | 132 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010be52` | 54 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010be88` | 54 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bebe` | 62 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010befc` | 78 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bf4a` | 34 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010bf6c` | 176 |  | the game file: its database of records (find, read, write, delete, the free list), the player records scrambled with a key (0x29bd5e3a less 0x3d2 a player) | Read (14 Dec 2026): not a rule |
| `FUN_0010c088` | 168 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `FUN_0010c13c` | 2 |  | a jump to `FUN_001275d0` | Not a rule |
| `FUN_0010c144` | 20 |  | keeps four values for the requester (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0010c158` | 78 |  | strings: upper-case (the character table), trim trailing spaces | Read (14 Dec 2026): not a rule |
| `FUN_0010c1a6` | 58 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010c1e0` | 1686 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010c876` | 94 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010c8d4` | 28 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_0010c8f0` | 44 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010c91c` | 194 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010c9f6` | 38 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010ca1c` | 58 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_0010ca56` | 40 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010ca80` | 26 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010ca9c` | 326 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010cbe2` | 134 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_0010cc68` | 288 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010cd88` | 152 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010ce20` | 170 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010ceca` | 696 |  | draws (display audit: fixed) | Interface |
| `FUN_0010d182` | 122 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d1fc` | 2 |  | a jump to `FUN_001026d6` | Not a rule |
| `FUN_0010d202` | 2 |  | a jump to `FUN_00101916` | Not a rule |
| `FUN_0010d208` | 2 |  | a jump to `FUN_00102a64` | Not a rule |
| `FUN_0010d20e` | 2 |  | a jump to `FUN_00120c68` | Not a rule |
| `FUN_0010d214` | 2 |  | a jump to `FUN_001037f4` | Not a rule |
| `FUN_0010d21a` | 2 |  | a jump to `FUN_00101556` | Not a rule |
| `FUN_0010d220` | 2 |  | SAS/C library: long divide (unsigned) | Read (14 Dec 2026): not a rule |
| `FUN_0010d226` | 2 |  | a jump to `FUN_001022ba` | Not a rule |
| `FUN_0010d22c` | 2 |  | a jump to `FUN_001275f0` | Not a rule |
| `FUN_0010d232` | 2 |  | a jump to `FUN_00101630` | Not a rule |
| `FUN_0010d238` | 2 |  | a jump to `FUN_00127dd4` | Not a rule |
| `FUN_0010d23e` | 2 |  | a jump to `FUN_00102932` | Not a rule |
| `FUN_0010d244` | 2 |  | a jump to `FUN_001029c0` | Not a rule |
| `FUN_0010d24a` | 2 |  | a jump to `FUN_00102022` | Not a rule |
| `FUN_0010d250` | 2 |  | a jump to `FUN_00101530` | Not a rule |
| `FUN_0010d256` | 2 |  | a jump to `FUN_001278ec` | Not a rule |
| `FUN_0010d25c` | 38 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d282` | 90 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d2dc` | 238 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d3ca` | 472 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d5a4` | 2 |  | a jump to `FUN_00102d1e` | Not a rule |
| `FUN_0010d5aa` | 2 |  | a jump to `FUN_00102cfc` | Not a rule |
| `FUN_0010d5b0` | 38 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d5d6` | 92 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d632` | 522 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d83c` | 322 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d97e` | 72 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d9c6` | 14 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010d9d6` | 466 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010dba8` | 190 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010dc66` | 1116 |  | a report's text: fills in its names and numbers (the meteor report read here: "What the Amiga does differently", 9) | Read (14 Dec 2026): not a rule |
| `FUN_0010e0c2` | 534 |  | a report's picture by its type (a table of 59; interface) | Read (14 Dec 2026): not a rule |
| `AddNewMessage` @10e2d8 | 138 | `FUN_10c0_0e20` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `FUN_0010e362` | 98 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0010e3c4` | 664 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010e65c` | 654 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010e8ea` | 112 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0010e95a` | 90 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0010e9ba` | 2 |  | a jump to `FUN_001209d4` | Not a rule |
| `FUN_0010e9c0` | 2 |  | a jump to `FUN_0012092e` | Not a rule |
| `FUN_0010e9c6` | 2 |  | a jump to `FUN_0012750c` | Not a rule |
| `FUN_0010e9d8` | 2 |  | a jump to `FUN_001208a4` | Not a rule |
| `FUN_0010e9de` | 2 |  | a jump to `FUN_00103b50` | Not a rule |
| `FUN_0010e9e4` | 2 |  | a jump to `FUN_001209c2` | Not a rule |
| `FUN_0010e9ea` | 8 |  | a jump to `FUN_00120826` | Not a rule |
| `FUN_0010e9fc` | 2 |  | a jump to `FUN_001039d0` | Not a rule |
| `FUN_0010ea04` | 102 |  | the clock: the time in ticks | Read (14 Dec 2026): not a rule |
| `Distance` @10ea6a | 144 | `FUN_1100_006c` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_0010eafa` | 42 |  | numbers: a power, and money in thousands and millions for the panels | Read (14 Dec 2026): not a rule |
| `FUN_0010eb24` | 224 |  | numbers: a power, and money in thousands and millions for the panels | Read (14 Dec 2026): not a rule |
| `FUN_0010ec04` | 142 |  | numbers: a power, and money in thousands and millions for the panels | Read (14 Dec 2026): not a rule |
| `GetPlayerStarNum` @10ec92 | 68 | `FUN_1100_0372` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_0010ecd6` | 154 |  | sound: plays a sampled sound through the audio device, stops it and frees it | Read (14 Dec 2026): not a rule |
| `FUN_0010ed70` | 40 |  | sound: plays a sampled sound through the audio device, stops it and frees it | Read (14 Dec 2026): not a rule |
| `FUN_0010ed98` | 32 |  | the angle and rotate helpers for the pictures (a 360-entry sine table), a rectangle's middle | Read (14 Dec 2026): not a rule |
| `FUN_0010edb8` | 266 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010eec2` | 50 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010eef4` | 268 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010f000` | 156 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010f09c` | 118 |  | the angle and rotate helpers for the pictures (a 360-entry sine table), a rectangle's middle | Read (14 Dec 2026): not a rule |
| `FUN_0010f112` | 616 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010f37a` | 292 |  | the angle and rotate helpers for the pictures (a 360-entry sine table), a rectangle's middle | Read (14 Dec 2026): not a rule |
| `FUN_0010f49e` | 304 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0010f5d0` | 2 |  | a jump to `FUN_0010317e` | Not a rule |
| `FUN_0010f5d6` | 2 |  | a jump to `FUN_00129c34` | Not a rule |
| `FUN_0010f5dc` | 2 |  | a jump to `FUN_00129b3a` | Not a rule |
| `FUN_0010f5e2` | 2 |  | a jump to `FUN_0012a0d4` | Not a rule |
| `FUN_0010f5e8` | 2 |  | a jump to `FUN_00129f2c` | Not a rule |
| `FUN_0010f5ee` | 2 |  | a jump to `FUN_001299b8` | Not a rule |
| `FUN_0010f5f4` | 2 |  | a jump to `FUN_00126bf0` | Not a rule |

### The galaxy and the players (Windows segment 1030)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `CreateGalaxy` @10f5fc | 772 | `FUN_1030_0000` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `GiveGalaxyRandomCoords` @10f900 | 336 | `FUN_1030_03ba` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GiveGalaxyCircleCoords` @10fa50 | 516 | `FUN_1030_04dc` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GiveGalaxyRingCoords` @10fc54 | 562 | `FUN_1030_0690` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GiveGalaxySpiralCoords` @10fe86 | 968 | `FUN_1030_086f` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GiveGalaxyGridCoords` @11024e | 176 | `FUN_1030_0bd0` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `AllocateHomeStars` @1102fe | 128 | `FUN_1030_0c97` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `PickUniqueHomePlanet` @11037e | 156 | `FUN_1030_0d36` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `HomePlanetSafe` @11041a | 106 | `FUN_1030_0dd5` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ConformCoordinates` @110484 | 250 | `FUN_1030_0e47` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `StarSafe` @11057e | 82 | `FUN_1030_0f33` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GiveStarsValues` @1105d0 | 432 | `FUN_1030_1049` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `CreatePlayer` @110780 | 1450 | `FUN_1030_1299` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `SetCompAttrs` @110d2a | 494 | `FUN_1030_1b51` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_00110f1e` | 2 |  | a jump to `FUN_001028d8` | Not a rule |
| `FUN_00110f24` | 2 |  | a jump to `FUN_0010310a` | Not a rule |
| `FUN_00110f2a` | 2 |  | a jump to `FUN_0010283c` | Not a rule |
| `FUN_00110f30` | 2 |  | a jump to `FUN_001259c0` | Not a rule |
| `FUN_00110f3c` | 2 |  | a jump to `FUN_00100ab4` | Not a rule |
| `FUN_00110f42` | 2 |  | a jump to `FUN_00102820` | Not a rule |

### Windows and dialogs

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_00110f50` | 378 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001110ca` | 50 |  | the budget bars' scale: a share to the bar's place (51 and 78 steps, interface) | Read (14 Dec 2026): not a rule |

### Tech Spending: the budget bars (Windows segment 1010)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_001110fc` | 882 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011146e` | 258 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00111570` | 742 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00111856` | 50 |  | the budget bars' scale: a share to the bar's place (51 and 78 steps, interface) | Read (14 Dec 2026): not a rule |
| `FUN_00111888` | 256 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00111988` | 660 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00111c1c` | 1208 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001120d4` | 614 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011233a` (budget: the drag) | 214 |  | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `GiveBarPercent` @112412 | 118 | `DetermineNewLevels (1010)` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_00112488` (budget: find a slot) | 74 |  | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_001124d2` (budget: trade with Technology) | 388 |  | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FixNextSpendingBar` @112656 | 778 |  | draws (display audit: drawn by the skin); every slot at once, each line in a requester (12 above) | Rule: read (14 Dec 2026); built |
| `FUN_00112960` | 18 |  | draws (display audit: drawn by the skin) | Interface |
| `ComputeMaxPercent` @112974 | 392 |  | ComputeMaxPercent: the largest share Fix Spending leaves a colony; Windows', with the need rounded to single precision | Rule: read against Windows (14 Dec 2026); built |
| `ComputeMinPercent` @112afc | 160 | `ComputeMinPercent (1010)` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_00112b9c` | 138 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00112c26` | 72 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00112c6e` | 252 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00112d6a` | 426 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00112f14` | 58 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00112f50` | 118 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00112fc8` | 2 |  | a jump to `FUN_00129c7c` | Not a rule |
| `FUN_00112fce` | 2 |  | a jump to `FUN_0010395e` | Not a rule |
| `FUN_00112fd4` | 2 |  | a jump to `FUN_0012a414` | Not a rule |
| `FUN_00112fda` | 2 |  | a jump to `FUN_00129c8a` | Not a rule |
| `FUN_00112fe0` | 8 |  | a jump to `FUN_0010643a` | Not a rule |
| `FUN_00112fec` | 2 |  | a jump to `FUN_00129bc0` | Not a rule |
| `FUN_00112ff2` | 2 |  | a jump to `FUN_0012a422` | Not a rule |
| `FUN_00112ff8` | 8 |  | a jump to `FUN_001080ca` | Not a rule |
| `FUN_00113004` | 30 |  | the square root (the library's `sqrt` in doubles); the same as the remake's integer root for these sizes | Read (14 Dec 2026): not a rule |
| `FUN_00113024` | 2 |  | a jump to `FUN_00128f7c` | Not a rule |

### The computer players (Windows segment 1020)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `DoComputerTurn` @11302c | 708 | `FUN_1020_0000` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `AddColonySupportActions` @1132f0 | 998 | `FUN_1020_03e7` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AnyUnfueledShips` @1136d6 | 72 | `FUN_1020_0926` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `AnyStationedShips` @11371e | 98 | `FUN_1020_0974` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `AddShipFinishingActions` @113780 | 220 | `FUN_1020_09de` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddTerraformingActions` @11385c | 380 | `FUN_1020_0b51` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddExploreActions` @1139d8 | 258 | `FUN_1020_0ceb` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `FindCloseEnoughColony` @113ada | 350 | `FUN_1020_0de5` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `AddAttackActions` @113c38 | 336 | `FUN_1020_0f82` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `PickAttackLoc` @113d88 | 460 | `FUN_1020_10b5` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddColonizeAction` @113f54 | 1578 | `FUN_1020_12d1` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `DetermineColQuality` @11457e | 270 | `FUN_1020_1893` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `DetermineStarQuality` @11468c | 296 | `FUN_1020_1a2d` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddSatelliteActions` @1147b4 | 866 | `FUN_1020_1c73` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `PerformActions` @114b16 | 716 | `FUN_1020_20ff` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `SupportColony` @114de2 | 40 | `FUN_1020_2387` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FinishShips` @114e0a | 40 | `FUN_1020_23e6` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `GoExplore` @114e32 | 418 | `FUN_1020_2445` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `GoAttack` @114fd4 | 478 | `FUN_1020_25e7` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `GoColonize` @1151b2 | 538 | `FUN_1020_283d` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `BuildAFleet` @1153cc | 552 | `FUN_1020_2a80` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddShipToQueue` @1155f4 | 122 | `FUN_1020_2ec3` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `MineMetal` @11566e | 476 | `FUN_1020_2f9d` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `SpendPercentOnTech` @11584a | 104 | `FUN_1020_3322` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `SaveFleets` @1158b2 | 488 | `FUN_1020_33f0` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `ResolveSpending` @115a9a | 812 | `FUN_1020_35f9` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ScrapShips` @115dc6 | 106 | `FUN_1020_3ac6` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ComputeStatus` @115e30 | 880 | `FUN_1020_3b45` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `MaintainShipTypes` @1161a0 | 954 | `FUN_1020_4019` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ScrapOldSats` @11655a | 126 | `FUN_1020_44d5` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ScrapOldFighters` @1165d8 | 332 | `FUN_1020_4582` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `GiveTypeCoolName` @116724 | 276 | `FUN_1020_4711` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `AddActionToList` @116838 | 172 | `FUN_1020_48aa` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `CountActions` @1168e4 | 192 | `FUN_1020_4967` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FillInStarStatus` @1169a4 | 1734 | `FUN_1020_4a3d` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `MarkUsedFleets` @11706a | 88 | `FUN_1020_54df` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_001170c4` | 2 |  | a jump to `FUN_0012750c` | Not a rule |
| `FUN_001170ca` | 2 |  | a jump to `FUN_00127e42` | Not a rule |
| `FUN_001170d0` | 2 |  | a jump to `FUN_0010ea6a` | Not a rule |
| `FUN_001170dc` | 2 |  | a jump to `FUN_001275d0` | Not a rule |

### Fleets (Windows segment 1068)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `NewFleet` @1170e4 | 396 | `FUN_1068_0000` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `RemoveFleet` @117270 | 126 | `FUN_1068_01f7` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `CalcFleetsAtAllStars` @1172ee | 296 | `FUN_1068_0288` | counts each player's fleets at each star into the star record; nothing reads them | Read (14 Dec 2026): no rule uses it |
| `DeterminePath` @117416 | 1514 | `FUN_1068_03a9` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `GiveFleetPath` @117a00 | 196 | `FUN_1068_0a94` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_00117ac4` | 208 | `FUN_1068_0b69` | a fleet's words in a report ("Ein %s (%d/%d) %s"): "What the Amiga does differently", 10 | Rule: read against Windows (14 Dec 2026); built |
| `FUN_00117b94` | 2 |  | a jump to `FUN_001009e2` | Not a rule |
| `FUN_00117b9a` | 2 |  | a jump to `FUN_001028d8` | Not a rule |
| `FUN_00117ba0` | 2 |  | a jump to `FUN_0010283c` | Not a rule |
| `FUN_00117ba6` | 2 |  | a jump to `FUN_001275f0` | Not a rule |
| `FUN_00117bac` | 2 |  | a jump to `FUN_00127dd4` | Not a rule |
| `FUN_00117bb2` | 2 |  | a jump to `FUN_00108096` | Not a rule |
| `FUN_00117bb8` | 2 |  | a jump to `FUN_00102820` | Not a rule |
| `FUN_00117bbe` | 2 |  | a jump to `FUN_00102926` | Not a rule |

### Menus, design costs, panels

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_00117bc4` | 54 |  | Huffman decoding of the packed texts and pictures (a tree read bit by bit) | Read (14 Dec 2026): not a rule |
| `FUN_00117bfa` | 76 |  | Huffman decoding of the packed texts and pictures (a tree read bit by bit) | Read (14 Dec 2026): not a rule |
| `FUN_00117c46` | 50 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_00117c78` | 50 |  | Huffman decoding of the packed texts and pictures (a tree read bit by bit) | Read (14 Dec 2026): not a rule |
| `FUN_00117cac` | 82 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00117cfe` | 992 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001180de` | 82 |  | draws (display audit: drawn by the skin) | Interface |
| `CalcShipCosts` @118130 | 790 | `FUN_10f0_05e9` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `CalcShipPower` @118446 | 142 | `CalcShipPower (10f0)` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_001184d4` | 70 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011851a` | 502 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118710` | 2 |  | a jump to `FUN_00129b3a` | Not a rule |
| `FUN_00118716` | 2 |  | a jump to `FUN_0010310a` | Not a rule |
| `FUN_0011871c` | 2 |  | a jump to `FUN_0012a0d4` | Not a rule |
| `FUN_00118722` | 2 |  | a jump to `FUN_00103b50` | Not a rule |
| `FUN_00118728` | 2 |  | a jump to `FUN_00129f2c` | Not a rule |
| `FUN_0011872e` | 2 |  | a jump to `FUN_00106294` | Not a rule |
| `FUN_00118734` | 2 |  | a jump to `FUN_00103142` | Not a rule |
| `FUN_0011873a` | 2 |  | a jump to `FUN_00129a00` | Not a rule |
| `FUN_00118740` | 2 |  | a jump to `FUN_00100ad4` | Not a rule |
| `FUN_00118746` | 474 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118920` | 198 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001189e6` | 228 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00118aca` | 482 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118cac` | 114 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118d1e` | 282 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118e38` | 304 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118f68` | 82 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00118fba` | 570 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001191f4` | 652 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00119480` | 82 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001194d2` | 74 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011951c` | 84 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00119570` | 158 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011960e` | 942 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001199c6` | 2 |  | a jump to `FUN_00104744` | Not a rule |
| `FUN_001199cc` | 2 |  | a jump to `FUN_00106a16` | Not a rule |
| `FUN_001199d8` | 2 |  | a jump to `FUN_001037f4` | Not a rule |
| `FUN_001199de` | 2 |  | a jump to `FUN_00106838` | Not a rule |
| `FUN_001199e4` | 2 |  | a jump to `FUN_0010ea04` | Not a rule |
| `FUN_001199f0` | 8 |  | a jump to `FUN_0010ecd6` | Not a rule |
| `FUN_001199fc` | 2 |  | a jump to `FUN_0010f37a` | Not a rule |
| `FUN_00119a02` | 2 |  | a jump to `FUN_00110f50` | Not a rule |
| `FUN_00119a0e` | 2 |  | a jump to `FUN_0010395e` | Not a rule |
| `FUN_00119a14` | 2 |  | a jump to `FUN_00104e2c` | Not a rule |
| `FUN_00119a20` | 2 |  | a jump to `FUN_001038b4` | Not a rule |
| `FUN_00119a26` | 2 |  | a jump to `FUN_001209c2` | Not a rule |
| `FUN_00119a32` | 2 |  | a jump to `FUN_0010913c` | Not a rule |
| `FUN_00119a38` | 2 |  | a jump to `FUN_0010f112` | Not a rule |
| `FUN_00119a3e` | 2 |  | a jump to `FUN_00120e12` | Not a rule |
| `FUN_00119a44` | 1134 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00119eb4` | 96 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |

### The turn (Windows segment 1040)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `EndTurn` @119f18 | 1814 | `FUN_1040_0038` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `KillUnsupportedStars` @11a62e | 268 | `FUN_1040_0925` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `TerraformMineStars` @11a73a | 726 | `FUN_1040_0aea` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ScrapFleetsAndTypes` @11aa10 | 980 | `FUN_1040_0fca` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `BuildNewShips` @11ade4 | 920 | `FUN_1040_1479` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `PutNewShipAtStar` @11b17c | 232 | `FUN_1040_1a2f` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `SpendTechMoney` @11b264 | 1476 | `FUN_1040_1b11` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `MoveShips` @11b828 | 426 | `FUN_1040_23ed` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `CheckFleetDestination` @11b9d2 | 228 | `FUN_1040_25ce` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `RestoreStarsBars` @11bab6 | 272 | `FUN_1040_269d` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ComputeIncomeAndPopulation` @11bbc6 | 1228 | `FUN_1040_27ee` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ColonizeAndExplore` @11c092 | 378 | `FUN_1040_2fa8` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `SetPlanetTypesForMap` @11c20c | 82 | `FUN_1040_3153` | the map's planet pictures by climate (interface) | Read (14 Dec 2026): not a rule |
| `SetPlanetTypesForStar` @11c25e | 676 | `FUN_1040_31c3` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ExploreStar` @11c502 | 250 | `FUN_1040_34e9` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ColonizeStar` @11c5fc | 468 | `FUN_1040_3645` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `DecolonizeStar` @11c7d0 | 344 | `FUN_1040_38c0` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `NoteShipPowers` @11c928 | 270 | `FUN_1040_3a2b` | works out the ships' and planet's power at every star into the star record (+0x48 to +0x4e); nothing reads it | Read (14 Dec 2026): no rule uses it |
| `DoGameEndStuff` @11ca36 | 126 | `FUN_1040_3bd4` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_0011cab4` | 180 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0011cb68` | 116 |  | the game file: reading and writing the turn's records, the next free record number | Read (14 Dec 2026): not a rule |
| `FUN_0011cbdc` | 40 |  | the game file: reading and writing the turn's records, the next free record number | Read (14 Dec 2026): not a rule |
| `FUN_0011cc04` | 90 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_0011cc5e` | 182 |  | not shown: The game engine's (the DOS 2 | Interface |
| `FUN_0011cd14` | 102 |  | the game file: reading and writing the turn's records, the next free record number | Read (14 Dec 2026): not a rule |
| `CheckForWinner` @11cd7a | 100 | `FUN_1040_3fa6` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `DoGameSolidificationStuff` @11cdde | 1756 | `FUN_1040_4028` | reaches a display call only through the allocator or a library loop | Rule: read against Windows (13 Dec 2026) |
| `ExpungeOldBattles` @11d4ba | 162 |  | ExpungeOldBattles: deletes battle records older than 500 years (the remake keeps the last 60: the differs list) | Read (14 Dec 2026) |
| `FUN_0011d55c` | 2 |  | a jump to `FUN_0010a13e` | Not a rule |
| `FUN_0011d562` | 2 |  | a jump to `FUN_0010be52` | Not a rule |
| `FUN_0011d568` | 2 |  | a jump to `FUN_0010aade` | Not a rule |
| `FUN_0011d56e` | 2 |  | a jump to `FUN_00102cbc` | Not a rule |
| `FUN_0011d574` | 2 |  | a jump to `FUN_00113004` | Not a rule |
| `FUN_0011d57a` | 2 |  | a jump to `FUN_0012750c` | Not a rule |
| `FUN_0011d586` | 2 |  | a jump to `FUN_0010eec2` | Not a rule |
| `FUN_0011d58c` | 2 |  | a jump to `FUN_0010a37e` | Not a rule |
| `FUN_0011d592` | 2 |  | a jump to `FUN_0010ac30` | Not a rule |
| `FUN_0011d598` | 2 |  | a jump to `FUN_00129c34` | Not a rule |
| `FUN_0011d59e` | 2 |  | a jump to `FUN_00112488` | Not a rule |
| `FUN_0011d5a4` | 2 |  | a jump to `FUN_0010f000` | Not a rule |
| `FUN_0011d5aa` | 2 |  | a jump to `FUN_0010aa0a` | Not a rule |
| `FUN_0011d5b6` | 2 |  | a jump to `FUN_0010aa4c` | Not a rule |
| `FUN_0011d5bc` | 2 |  | a jump to `FUN_0012a414` | Not a rule |
| `FUN_0011d5c2` | 2 |  | a jump to `FUN_00129c8a` | Not a rule |
| `FUN_0011d5c8` | 2 |  | a jump to `FUN_0010eef4` | Not a rule |
| `FUN_0011d5ce` | 2 |  | a jump to `FUN_0010e2d8` | Not a rule |
| `FUN_0011d5d4` | 2 |  | a jump to `FUN_00102c7c` | Not a rule |
| `FUN_0011d5da` | 2 |  | a jump to `FUN_0010b75e` | Not a rule |
| `FUN_0011d5e0` | 2 |  | a jump to `FUN_0012913c` | Not a rule |
| `FUN_0011d5e6` | 2 |  | a jump to `FUN_0010b0f2` | Not a rule |
| `FUN_0011d5ec` | 2 |  | a jump to `FUN_001259c0` | Not a rule |
| `FUN_0011d5f2` | 2 |  | a jump to `FUN_0010ec92` | Not a rule |
| `FUN_0011d5f8` | 2 |  | a jump to `FUN_00112412` | Not a rule |
| `FUN_0011d5fe` | 2 |  | a jump to `FUN_00100ab4` | Not a rule |
| `FUN_0011d604` | 2 |  | a jump to `FUN_0010379a` | Not a rule |
| `FUN_0011d60a` | 2 |  | a jump to `FUN_0010b642` | Not a rule |
| `FUN_0011d616` | 2 |  | a jump to `FUN_00129bc0` | Not a rule |
| `FUN_0011d61c` | 2 |  | a jump to `FUN_0010b4d0` | Not a rule |
| `FUN_0011d622` | 2 |  | a jump to `FUN_0010a604` | Not a rule |
| `FUN_0011d628` | 2 |  | a jump to `FUN_0010a248` | Not a rule |
| `FUN_0011d62e` | 2 |  | a jump to `FUN_001275d0` | Not a rule |
| `FUN_0011d634` | 2 |  | a jump to `FUN_0010eafa` | Not a rule |
| `FUN_0011d63a` | 2 |  | a jump to `FUN_0010bf6c` | Not a rule |
| `FUN_0011d640` | 2 |  | a jump to `FUN_0010edb8` | Not a rule |
| `FUN_0011d648` | 48 |  | the game file: reading and writing the turn's records, the next free record number | Read (14 Dec 2026): not a rule |

### Battles (Windows segment 1018)

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `DoBattleStage` @11d678 | 1458 | `FUN_1018_0032` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `FUN_0011dc2a` | 90 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `DoOneBattle` @11dc84 | 2398 | `FUN_1018_0976` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `CalculateGroups` @11e5e2 | 404 | `FUN_1018_1340` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `CalcOneGroup` @11e776 | 234 | `FUN_1018_14f7` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `HaveGroupShoot` @11e860 | 1534 | `FUN_1018_172a` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `PickTarget` @11ee5e | 182 | `FUN_1018_1e98` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `FUN_0011ef14` | 320 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011f054` | 916 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011f3e8` | 176 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0011f498` | 166 |  | draws (display audit: drawn by the skin) | Interface |
| `MakeResultMessages` @11f53e | 2254 | `FUN_1018_260b` | not shown: The game engine's (the DOS 2 | Rule: read against Windows (13 Dec 2026) |
| `TotalShipPower` @11fe0c | 102 | `FUN_1018_33a6` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `CountNumShips` @11fe72 | 34 | `FUN_1018_345a` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `CalcBiggestAndNumTypes` @11fe94 | 160 | `FUN_1018_347d` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ZeroFleetsAtStar` @11ff34 | 82 | `FUN_1018_351d` | reaches no display call | Rule: read against Windows (13 Dec 2026) |
| `ResolveVictorFleetsAtStar` @11ff86 | 254 | `FUN_1018_356f` | reaches no display call | Rule: read against Windows (13 Dec 2026) |

### Windows: Schiffsbau, Typen Manager, Konstruktion, Liste der Flotten, Aufteilen, Nachricht senden, Autospiel, printing, play by mail

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_00120084` | 842 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001203ce` | 410 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120568` (battle window: 35 background stars) | 64 |  | the battle window's 35 background stars, as Mac 2.0.1's `CalcBattleStars` | Read (14 Dec 2026): not a rule |
| `FUN_001205a8` | 88 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0012060c` | 2 |  | a jump to `FUN_001184d4` | Not a rule |
| `FUN_00120618` | 2 |  | a jump to `FUN_0010310a` | Not a rule |
| `FUN_0012061e` | 2 |  | a jump to `FUN_00117ac4` | Not a rule |
| `FUN_00120624` | 2 |  | a jump to `FUN_0010283c` | Not a rule |
| `FUN_0012062a` | 2 |  | SAS/C library: long divide (unsigned) | Read (14 Dec 2026): not a rule |
| `FUN_00120630` | 2 |  | a jump to `FUN_00103b50` | Not a rule |
| `FUN_00120636` | 2 |  | a jump to `FUN_0010eb24` | Not a rule |
| `FUN_0012063c` | 2 |  | a jump to `FUN_001275f0` | Not a rule |
| `FUN_00120642` | 2 |  | a jump to `FUN_00127dd4` | Not a rule |
| `FUN_00120654` | 2 |  | a jump to `FUN_00100ad4` | Not a rule |
| `FUN_0012065a` | 2 |  | a jump to `FUN_00108096` | Not a rule |
| `FUN_00120660` | 2 |  | a jump to `FUN_00102820` | Not a rule |
| `FUN_0012066c` | 442 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120826` | 126 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_001208a4` | 136 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0012092e` | 90 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00120988` | 58 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_001209c2` | 18 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_001209d4` | 216 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00120aac` | 40 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00120ad4` | 404 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120c68` | 188 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120d28` | 2 |  | a jump to `FUN_0010ca56` | Not a rule |
| `FUN_00120d2e` | 2 |  | a jump to `FUN_0010ca80` | Not a rule |
| `FUN_00120d34` | 2 |  | a jump to `FUN_0010cbe2` | Not a rule |
| `FUN_00120d3a` | 2 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00120d40` | 92 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120df0` | 34 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00120e12` | 692 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001210c6` | 744 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001213ae` | 158 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0012144c` | 150 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001214e2` | 304 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001216f4` | 266 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001217fe` | 394 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00121a6c` | 416 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00121c0c` | 150 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00121cda` | 340 |  | draws (display audit: drawn by the skin): the new design window, which refuses a 21st design (string 0x295) | Interface (read 14 Dec 2026) |
| `FUN_00121e2e` | 450 |  | adds a new design's name to its class's names file, unless it is in the class's own list or the file already (letter case aside); no cap | Rule: read (14 Dec 2026); built |
| `FUN_00121ff0` | 948 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001223a4` | 110 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00122412` | 36 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0012255c` | 226 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0012263e` (Aufteilen: draw) | 266 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00122748` | 182 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001227fe` | 288 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_0012291e` | 50 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00122950` | 58 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001229ea` (Aufteilen der Schiffe: OrganizeFleets) | 742 | `ORGFLEETSDLGPROC (10e8)` | draws (display audit: drawn by the skin) | Rule: read against Windows (13 Dec 2026) |
| `FUN_00122cd0` | 148 |  | List All Fleets: a fleet's line (its ships' words and where it is); the skin builds the same lines | Read (14 Dec 2026): not a rule |
| `FUN_00122d64` | 532 |  | List All Fleets: a fleet's line (its ships' words and where it is); the skin builds the same lines | Read (14 Dec 2026): not a rule |
| `FUN_00122f78` | 302 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001230a8` | 2 |  | a jump to `FUN_001170e4` | Not a rule |
| `FUN_001230ae` | 2 |  | a jump to `FUN_00101916` | Not a rule |
| `FUN_001230b4` | 2 |  | a jump to `FUN_0010c1a6` | Not a rule |
| `FUN_001230ba` | 2 |  | a jump to `FUN_00112c26` | Not a rule |
| `FUN_001230c0` | 2 |  | a jump to `FUN_001028d8` | Not a rule |
| `FUN_001230c6` | 2 |  | a jump to `FUN_001037be` | Not a rule |
| `FUN_001230cc` | 2 |  | a jump to `FUN_00106838` | Not a rule |
| `FUN_001230d2` | 2 |  | a jump to `FUN_0010c158` | Not a rule |
| `FUN_001230d8` | 2 |  | a jump to `FUN_0010ecd6` | Not a rule |
| `FUN_001230de` | 2 |  | a jump to `FUN_00110f50` | Not a rule |
| `FUN_001230e4` | 2 |  | a jump to `FUN_0010c9f6` | Not a rule |
| `FUN_001230ea` | 2 |  | a jump to `FUN_00117270` | Not a rule |
| `FUN_001230f0` | 2 |  | a jump to `FUN_0010ea6a` | Not a rule |
| `FUN_001230f6` | 2 |  | a jump to `FUN_00112f14` | Not a rule |
| `FUN_001230fc` | 2 |  | a jump to `FUN_0010ec92` | Not a rule |
| `FUN_00123102` | 2 |  | a jump to `FUN_001029c0` | Not a rule |
| `FUN_00123108` | 2 |  | the map and list windows: the view's place, scroll bars, the hit-test of a click, the message list's scrolling (interface) | Read (14 Dec 2026): not a rule |
| `FUN_0012310e` | 2 |  | a jump to `FUN_00100ab4` | Not a rule |
| `FUN_00123114` | 2 |  | a jump to `FUN_00118d1e` | Not a rule |
| `FUN_0012311a` | 2 |  | a jump to `FUN_00118cac` | Not a rule |
| `FUN_00123120` | 2 |  | a jump to `FUN_001052e8` | Not a rule |
| `FUN_0012312c` | 2 |  | a jump to `FUN_00118130` | Not a rule |
| `FUN_00123132` | 2 |  | a jump to `FUN_001039d0` | Not a rule |
| `FUN_00123138` | 172 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001231e4` | 176 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00123294` | 1012 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00123688` | 106 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_001239ac` | 224 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00123a8c` | 386 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00123c0e` | 2598 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124634` | 212 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124708` | 378 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124882` | 130 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124904` | 118 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_0012497a` | 158 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124a18` | 72 |  | sorts the players by name for the players' list (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00124a60` | 64 |  | sorts the players by name for the players' list (interface) | Read (14 Dec 2026): not a rule |
| `FUN_00124aa0` | 674 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124d44` | 8 |  | a jump to `FUN_0011468c` | Not a rule |
| `FUN_00124d50` | 2 |  | a jump to `FUN_00104744` | Not a rule |
| `FUN_00124d56` | 2 |  | a jump to `FUN_00101556` | Not a rule |
| `FUN_00124d5c` | 2 |  | a jump to `FUN_0010395e` | Not a rule |
| `FUN_00124d64` | 106 |  | not shown: The program's files and the shared game file | Interface |
| `FUN_00124e82` | 204 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00124f50` | 156 |  | draws (display audit: drawn by the skin) | Interface |
| `FUN_00125034` | 2 |  | a jump to `FUN_0010a37e` | Not a rule |
| `FUN_00125040` | 2 |  | a jump to `FUN_00109a12` | Not a rule |
| `FUN_0012504c` | 2 |  | a jump to `FUN_0010b0f2` | Not a rule |
| `FUN_00125052` | 2 |  | a jump to `FUN_0010a604` | Not a rule |
| `FUN_00125058` | 92 |  | a CRC-16 (0x1021), for the copy protection | Read (14 Dec 2026): not a rule |
| `FUN_001250b4` | 260 |  | the copy protection's question (a random code word) | Read (14 Dec 2026): not a rule |
| `FUN_001251b8` | 214 |  | not shown: Copy protection | Interface |
| `FUN_0012528e` | 196 |  | not shown: The program's files | Interface |
| `FUN_00125354` | 2 |  | a jump to `FUN_00108fe8` | Not a rule |
| `FUN_0012535a` | 2 |  | a jump to `FUN_001009e2` | Not a rule |
| `FUN_00125360` | 2 |  | a jump to `FUN_0010a828` | Not a rule |
| `FUN_00125366` | 2 |  | a jump to `FUN_0010ea04` | Not a rule |
| `FUN_0012536c` | 2 |  | a jump to `FUN_0010ab1a` | Not a rule |
| `FUN_00125372` | 2 |  | a jump to `FUN_0010a9ea` | Not a rule |
| `FUN_00125378` | 2 |  | a jump to `FUN_0010c088` | Not a rule |
| `FUN_00125380` | 1322 |  | not shown: Printing | Interface |
| `FUN_001258aa` | 58 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `FUN_001258e4` | 26 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `FUN_00125900` | 30 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `FUN_0012591e` | 64 |  | the system: dos.library file calls (retrying a busy file, error 0xca), messages from the window, the timer | Read (14 Dec 2026): not a rule |
| `FUN_00125960` | 2 |  | a jump to `FUN_0010c1e0` | Not a rule |
| `FUN_00125966` | 2 |  | a jump to `FUN_0010c876` | Not a rule |
| `FUN_0012596c` | 2 |  | a jump to `FUN_00108096` | Not a rule |
| `FUN_00125972` | 2 |  | a jump to `FUN_0010692a` | Not a rule |
| `FUN_00125978` | 66 |  | the random numbers: the generator (x · 0x41c64e6d + 0x3039, returning x + (x >> 15)) and its seed | Read (14 Dec 2026): not a rule |
| `FUN_001259ba` | 6 |  | the random numbers: the generator (x · 0x41c64e6d + 0x3039, returning x + (x >> 15)) and its seed | Read (14 Dec 2026): not a rule |
| `RND` @1259c0 | 30 | `FUN_1100_0000` | RND(lo, hi) from the generator; the remake has its own (the differs list: "The random numbers are the remake's own") | Read (14 Dec 2026): not a rule (the random numbers) |
| `FUN_001259e0` | 110 |  | not shown: Printing | Interface |
| `FUN_00125de6` | 50 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_0012602a` | 44 |  | memory: allocate, free, and the program's lists of blocks | Read (14 Dec 2026): not a rule |
| `FUN_001261b0` | 2 |  | a jump to `FUN_00102188` | Not a rule |
| `FUN_001261b6` | 2 |  | a jump to `FUN_0010310a` | Not a rule |
| `FUN_001261bc` | 2 |  | a jump to `FUN_0010283c` | Not a rule |
| `FUN_001261c2` | 2 |  | a jump to `FUN_00102820` | Not a rule |
| `FUN_001261c8` | 320 |  | the window gadgets: find a gadget by number, copy its text, mark it (interface helpers) | Read (14 Dec 2026): not a rule |
| `FUN_00126308` | 326 |  | not shown: The program's files | Interface |
| `FUN_00126450` | 2 |  | a jump to `FUN_0010a750` | Not a rule |
| `FUN_00126456` | 2 |  | a jump to `FUN_0010b75e` | Not a rule |
| `FUN_0012645c` | 2 |  | a jump to `FUN_00102926` | Not a rule |
| `FUN_00126464` | 966 |  | not shown: Play by mail | Interface |
| `FUN_0012682a` | 586 |  | not shown: Play by mail | Interface |
| `FUN_00126a74` | 2 |  | a jump to `FUN_0010a13e` | Not a rule |
| `FUN_00126a7a` | 2 |  | a jump to `FUN_0010bd80` | Not a rule |
| `FUN_00126a80` | 2 |  | a jump to `FUN_0010eec2` | Not a rule |
| `FUN_00126a86` | 2 |  | a jump to `FUN_0010bf4a` | Not a rule |
| `FUN_00126a8c` | 2 |  | a jump to `FUN_0010afd8` | Not a rule |
| `FUN_00126a92` | 2 |  | a jump to `FUN_0010eef4` | Not a rule |
| `FUN_00126a98` | 2 |  | a jump to `FUN_001081f4` | Not a rule |
| `FUN_00126a9e` | 2 |  | a jump to `FUN_0010b294` | Not a rule |
| `FUN_00126aa4` | 2 |  | a jump to `FUN_0010a248` | Not a rule |
| `FUN_00126aaa` | 2 |  | a jump to `FUN_0010bf6c` | Not a rule |
| `FUN_00126ab0` | 2 |  | a jump to `FUN_0010edb8` | Not a rule |

### SAS/C library and runtime

| Routine @ address | Bytes | Windows 2.0 | What it is | Status |
|---|---:|---|---|---|
| `FUN_00126ab8` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00126abc` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_00126acc` | 120 |  | reaches no display call | Not a rule (library) |
| `FUN_00126b44` | 64 |  | reaches no display call | Not a rule (library) |
| `FUN_00126b84` | 66 |  | reaches no display call | Not a rule (library) |
| `FUN_00126bc6` | 40 |  | reaches no display call | Not a rule (library) |
| `FUN_00126bf0` | 20 |  | reaches no display call | Not a rule (library) |
| `FUN_00126c04` | 86 |  | reaches no display call | Not a rule (library) |
| `FUN_00126c5a` | 24 |  | reaches no display call | Not a rule (library) |
| `FUN_00126c74` | 44 |  | reaches no display call | Not a rule (library) |
| `FUN_00126ca0` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_00126cac` | 16 |  | reaches no display call | Not a rule (library) |
| `FUN_00126cbc` | 76 |  | reaches no display call | Not a rule (library) |
| `FUN_00126d08` | 96 |  | reaches no display call | Not a rule (library) |
| `FUN_00126d68` | 6 |  | reaches no display call | Not a rule (library) |
| `FUN_00126d70` | 12 |  | reaches no display call | Not a rule (library) |
| `FUN_00126d7c` | 6 |  | reaches no display call | Not a rule (library) |
| `FUN_00126d84` | 38 |  | reaches no display call | Not a rule (library) |
| `FUN_00126dac` | 6 |  | reaches no display call | Not a rule (library) |
| `FUN_00126db4` | 38 |  | reaches no display call | Not a rule (library) |
| `FUN_00126df4` | 34 |  | reaches no display call | Not a rule (library) |
| `FUN_00126e18` | 108 |  | reaches no display call | Not a rule (library) |
| `FUN_00126e84` | 118 |  | reaches no display call | Not a rule (library) |
| `FUN_00126efc` | 122 |  | reaches no display call | Not a rule (library) |
| `FUN_00126f78` | 6 |  | reaches no display call | Not a rule (library) |
| `FUN_00126f80` | 76 |  | reaches no display call | Not a rule (library) |
| `FUN_001271c0` | 66 |  | reaches no display call | Not a rule (library) |
| `FUN_00127204` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127208` | 50 |  | reaches no display call | Not a rule (library) |
| `FUN_0012723c` | 122 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_001272b8` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_001272c4` | 250 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_001273c0` | 2 |  | a jump to `FUN_00100278` | Not a rule |
| `FUN_001273d6` | 138 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_00127460` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127464` | 108 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_001274d0` | 58 |  | reaches no display call | Not a rule (library) |
| `FUN_0012750c` | 50 |  | reaches no display call | Not a rule (library) |
| `FUN_0012753e` | 42 |  | reaches no display call | Not a rule (library) |
| `FUN_00127568` | 102 |  | reaches no display call | Not a rule (library) |
| `FUN_001275d0` | 32 |  | reaches no display call | Not a rule (library) |
| `FUN_001275f0` | 46 |  | reaches no display call | Not a rule (library) |
| `FUN_00127620` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127624` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_00127630` | 234 |  | reaches no display call | Not a rule (library) |
| `FUN_00127720` | 254 |  | reaches no display call | Not a rule (library) |
| `FUN_0012786c` | 66 |  | reaches no display call | Not a rule (library) |
| `FUN_001278b0` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_001278bc` | 24 |  | reaches no display call | Not a rule (library) |
| `FUN_001278d4` | 22 |  | reaches no display call | Not a rule (library) |
| `FUN_001278ec` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_001278f8` | 24 |  | reaches no display call | Not a rule (library) |
| `FUN_00127910` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_0012791c` | 32 |  | reaches no display call | Not a rule (library) |
| `FUN_0012793c` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127940` | 360 |  | reaches no display call | Not a rule (library) |
| `FUN_00127aa8` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127aac` | 16 |  | reaches no display call | Not a rule (library) |
| `FUN_00127abc` | 352 |  | reaches no display call | Not a rule (library) |
| `FUN_00127c1c` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_00127c2c` | 206 |  | reaches no display call | Not a rule (library) |
| `FUN_00127d2e` | 12 |  | reaches no display call | Not a rule (library) |
| `FUN_00127d3c` | 36 |  | reaches no display call | Not a rule (library) |
| `FUN_00127d64` | 70 |  | reaches no display call | Not a rule (library) |
| `FUN_00127daa` | 20 |  | reaches no display call | Not a rule (library) |
| `FUN_00127dc0` | 20 |  | reaches no display call | Not a rule (library) |
| `FUN_00127dd4` | 46 |  | reaches no display call | Not a rule (library) |
| `FUN_00127e04` | 62 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_00127e42` | 98 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_00127ea4` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_00127eb4` | 300 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_00127fe0` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00127fe4` | 210 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_001280b8` | 96 |  | reaches a display call only through the allocator or a library loop | Not a rule (library) |
| `FUN_00128118` | 28 |  | reaches no display call | Not a rule (library) |
| `FUN_00128138` | 1534 |  | reaches no display call | Not a rule (library) |
| `FUN_00128738` | 16 |  | reaches no display call | Not a rule (library) |
| `FUN_0012874c` | 1106 |  | reaches no display call | Not a rule (library) |
| `FUN_00128bce` | 344 |  | reaches no display call | Not a rule (library) |
| `FUN_00128d28` | 16 |  | reaches no display call | Not a rule (library) |
| `FUN_00128d3c` | 92 |  | reaches no display call | Not a rule (library) |
| `FUN_00128d98` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00128d9c` | 42 |  | reaches no display call | Not a rule (library) |
| `FUN_00128dc8` | 98 |  | reaches no display call | Not a rule (library) |
| `FUN_00128e2c` | 6 |  | reaches no display call | Not a rule (library) |
| `FUN_00128e34` | 44 |  | reaches no display call | Not a rule (library) |
| `FUN_00128e60` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00128e64` | 106 |  | reaches no display call | Not a rule (library) |
| `FUN_00128ed0` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00128ed4` | 24 |  | reaches no display call | Not a rule (library) |
| `FUN_00128eec` | 40 |  | reaches no display call | Not a rule (library) |
| `FUN_00128f18` | 98 |  | reaches no display call | Not a rule (library) |
| `FUN_00128f7c` | 396 |  | reaches no display call | Not a rule (library) |
| `FUN_0012913c` | 574 |  | reaches no display call | Not a rule (library) |
| `FUN_0012937c` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00129380` | 260 |  | reaches no display call | Not a rule (library) |
| `FUN_00129484` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_00129488` | 138 |  | reaches no display call | Not a rule (library) |
| `FUN_00129514` | 626 |  | reaches no display call | Not a rule (library) |
| `FUN_0012978c` | 524 |  | reaches no display call | Not a rule (library) |
| `FUN_001299b8` | 70 |  | reaches no display call | Not a rule (library) |
| `FUN_00129a00` | 266 |  | reaches no display call | Not a rule (library) |
| `FUN_00129b0c` | 44 |  | reaches no display call | Not a rule (library) |
| `FUN_00129b3a` | 66 |  | reaches no display call | Not a rule (library) |
| `FUN_00129b7e` | 64 |  | reaches no display call | Not a rule (library) |
| `FUN_00129bc0` | 104 |  | reaches no display call | Not a rule (library) |
| `FUN_00129c28` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_00129c34` | 70 |  | reaches no display call | Not a rule (library) |
| `FUN_00129c7c` | 12 |  | reaches no display call | Not a rule (library) |
| `FUN_00129c8a` | 132 |  | reaches no display call | Not a rule (library) |
| `FUN_00129d10` | 10 |  | reaches no display call | Not a rule (library) |
| `FUN_00129d1a` | 30 |  | reaches no display call | Not a rule (library) |
| `FUN_00129d38` | 34 |  | reaches no display call | Not a rule (library) |
| `FUN_00129d5a` | 30 |  | reaches no display call | Not a rule (library) |
| `FUN_00129d78` | 44 |  | reaches no display call | Not a rule (library) |
| `FUN_00129da4` | 100 |  | reaches no display call | Not a rule (library) |
| `FUN_00129e08` | 152 |  | reaches no display call | Not a rule (library) |
| `FUN_00129ea0` | 128 |  | reaches no display call | Not a rule (library) |
| `FUN_00129f20` | 12 |  | reaches no display call | Not a rule (library) |
| `FUN_00129f2c` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_00129f3a` | 390 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a0c4` | 12 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a0d4` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a0e2` | 558 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a314` | 124 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a390` | 132 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a414` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a422` | 14 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a430` | 2 |  | reaches no display call | Not a rule (library) |
| `FUN_0012a434` | 560 |  | reaches no display call | Not a rule (library) |
