# Spaceward Ho! 2.0 for DOS: findings

Spaceward Ho! 2.0 for DOS came out in 1993. Presage Software ported it for New World
Computing, and Ed Murphy did the DOS programming. This file explains how the "DOS 2.0"
ruleset (`js/rules-dos.js`) and the "DOS 2.0" skin (`js/skins/dos/`) were made, and how
much of each was actually read out of the 2.0 programs (DOS and Windows 3.1).

As in `original-findings.md`, every rule is labelled:

- **CONFIRMED**: read from the 2.0 program: the Windows 3.1 build (`WINHO.EXE`, cited by
  the Ghidra name of the function, `FUN_segment_offset`) or the DOS program and its data
  files.
- **INFERRED**: taken from the Mac 5.0.5 game or the manual, or a choice the remake made,
  because the matching 2.0 code wasn't decoded.
- **NOT IMPLEMENTED**: in the 2.0 game but not in the remake.

## The short version

DOS 2.0 is an **earlier build of the same game engine** as Mac 5.0.5, and the Windows 3.1
build of 2.0 is the same game as the DOS one. The DOS program was only skimmed (see below),
but the Windows program decompiles cleanly, so the "DOS 2.0" ruleset (`js/rules-dos.js`)
follows what `WINHO.EXE` does. Every routine of `WINHO.EXE` has been read
(`docs/coverage-20.md`: 743 routines, none unread), and every rule the ruleset follows is
cited below by its address.

Some of it is still the 5.0.5 game: the home star, star stats, habitability, maximum
population, growth, colony income and the colony-ship costs. Every rule the ruleset still
takes from the 5.0.5 one was checked against 2.0's code (see "Inherited rules audit"
below). The big differences are:

- **One money pool.** Every turn all of your money is divided by shares: one per colony, one
  for Technology and one kept as Savings. There is no separate savings balance, no
  borrowing and no "Dip into savings".
- **Colonies pay for themselves.** A colony that loses money is paid only from its own share;
  if that doesn't cover it, the colony loses people. Profitable colonies are never touched.
- **Ships are queued** at each colony and paid from its Ship share, computers included.
- **Each colony splits its money with three bars** (terraform, mine, ships); a finished
  part's share passes to the other bars.
- **Battles are duels**: the colony's owner holds the star and each other player fights
  it in turn, with a pair of reports for each duel.
- **No random events.**
- Different research, mining, terraforming, ship-cost and battle numbers, and a
  different galaxy generator.
- **Its own computer players**, the same as Mac 1.2's (`js/ai-12.js`): 1.2 turned out to be a
  pre-release of 2.0, and 2.0 kept its computer turn unchanged (see "Computer players"
  below).
- **A player with no colonies is out after one turn**, colony ships or not, and the last
  player standing wins.

## The Windows 3.1 and Windows 95 versions

- **Spaceward Ho! 2.0 for Windows** (`WINHO.EXE`, 1992) is the same game as DOS 2.0.
  - New World Computing published it; Steven Ohmert at Presage did the Windows
    programming. The DOS version (1993) is a port of it.
  - 392 of its 394 pictures are pixel-for-pixel the same as the DOS ones. It has the same
    14 sounds and the same player-setup table: Novice $51,000 / 20,000 metal …
    Expert $20,000 / 0.
  - It differs only in its title card, its End Turn button picture and the "Windows
    Programming" credit. So it needs no ruleset or skin of its own.
  - It is a much cleaner program to decompile than the DOS one: no compression or
    overlays (see `docs/decompiling.md`). The ruleset below was checked against it.
- **Spaceward Ho! 4.0.5 for Windows 95** (`SPACEHO.EXE`, 1996) is a different, later game.
  - It plays across platforms with the Mac 4.0.5. Its text includes alliances, best
    buddies, Radical tech, Armageddon, and dreadnoughts, tankers, biologicals and decoys,
    but no ranks.
  - It has 684 pictures: the 2.0-style planets and ship parts, plus new "Version 4"
    title art and landscapes. It also has 37 new spoken sounds ("Whoa!", "Shucks",
    "Hyahh" …).
  - Its rules are the "Windows 95 4.0.5" ruleset (`js/rules-405.js`, see `docs/405-findings.md`).

## Mac 2.0.1: the same version, with routine names

Spaceward Ho! 2.0.1 for the Macintosh (Delta Tao, 1992; `vers` "2.0.1") is Delta Tao's own
build of this version. Its resource fork keeps the MacsBug name MPW left after every
routine, so it was decompiled with `tools/decompile/mac68k.py` and `Mac68k.java` as 1.2
and 3.0.1 were (`docs/decompiling.md`): 22 code segments, 498 named routines, every one
decompiled (ten only as far as Ghidra could; their disassembly was read), plus 66
unnamed MPW glue routines. It is cited here as `Name @address` in that layout (segment
*n* at *n* × 0x10000). Its long arithmetic is unnamed in the decompile: `LMUL` @104b4,
`LDIV` @104dc, `LMOD` @104fc, the integer square root @111da (jump-table entries $42,
$4a, $5a, $1ca). `docs/coverage-20.md` gives every Windows routine its Mac name.

### Which 2.0 the Windows build is

`WINHO.EXE` is a **2.0.1** build, though its title says "Version 2.0 for Windows":

- its credits are 2.0.1's (string 672, "Spaceward Ho! Version 2.0.1 by Peter Commons.";
  the Mac's STR# 1000.1 is the same line);
- it has the 2.0.1 change that shows in code: Compare Players draws no chart in 2000, or
  when you have won or lost (`COMPAREPLAYERSDLGPROC` @1070:07ef, 0881; Mac
  `ComparePlayers` @1208d4, the year 2000 and player states 4 and 5);
- its computer players are Mac 2.0.1's: `FUN_1020_0000` … `54df` are the Mac `Computer`
  segment's 36 routines in the same order with the same constants (`AddSatelliteActions`
  @91d04 and `FUN_1020_1c73` were compared again line by line for this). So the 2.0.1
  notes' "improved satellite building strategy" and "estimates of enemy satellite
  strength" are in the Windows program, and in the remake's computers.

The Mac `Computer` segment is also, instruction for instruction, the one in **1.2F**
(only the A5 offsets of the globals differ), and so are `MakeResultMessages` (the battle
estimates) and `CalcShipPower`. 1.2F's other rule segments are 2.0.1's less the New Game,
Send Message, Compare Players and Auto Play windows, plus nova code that never runs, with
its texts loaded from French STR# resources. So 1.2F's computer players are 2.0.1's too,
and with no 2.0.0 program to compare, what the 2.0.1 computer changes were can't be seen:
all three programs have the improved code.

### Read again with the names, and the same as Windows

Every rule routine of `docs/coverage-20.md` has its Mac namesake, and the Mac code does
what this file says the Windows code does, except for the table below. Checked in
particular, by name:

- the turn (`EndTurn` @a0004 and the 27 routines after it: segment 1040 routine for
  routine; 2.0.1's `EndTurn` segment is 1.2F's without the novas, with 2.0's report 1009
  for a colony wiped out by meteors and the exploring report in °F);
- battles (`DoBattleStage` @d0004 … `ResolveVictorFleetsAtStar` @d39c6: 1.2F's code);
- set-up (`CreatePlayer` @e1bba: $51,000 / 20,000 … $20,000 / 0; `CreateNewPlayer`
  @101c62: a computer's skill 4 − 2 × (IQ − 1) and a woman half the time, humans may join
  only in 2000; `SetCompAttrs` @e260c), the galaxy (`CreateGalaxy` @e0004 and the
  `GiveGalaxy…Coords` routines; the Create Galaxy window allows 0 to 19 computers,
  `CreateGalaxyDlg` @e03dc), and the `MaTh` tables (sines, cosines, `WPNRAT`: the same
  numbers as the Windows RCDATA, read by `SetupMiscStructures` @150812);
- the report sounds (`PlayAnnounceSound` @130e74) and pictures (`GetIconID` @130d1c):
  the same tables, entry for entry, as `FUN_10c0_0c50` and `FUN_10c0_0b3b`;
- the meteor report's stale name: `AddNewMessage` @130fba writes a record's extra bytes
  only when given, and `GetReportString`'s case 1009 (@130adc) prints the name of the
  player number in the record's first extra word, as Windows does;
- an "I own" message (`EndTurn` @a05fe-a068c): a true one sets the star's owner on the
  receiver's map, as `FUN_1040_0038` @1040:062f-0668;
- underfunded colonies still grow: `KillUnsupportedStars` @a0954 clears the slot's
  no-growth word (+0x10) every turn, `ComputeIncomeAndPopulation` grows a colony only when
  it is 0 (@a28bc), and nothing else writes it but `ColonizeStar` (with 0). This settles
  the medium-confidence reading of `FUN_1040_0925`;
- Fix Spending (`FixSpendingBars` @c2018, `FixNextSpendingBar` @c1b48,
  `ComputeMaxPercent` @c2046, `ComputeMinPercent` @c22b2): each use fixes the next
  colony with a problem, as `FUN_1010_1ce7`, its lines kept in the code (@c1f6e-c1ff8:
  "You’re abandoning %s." where Windows has "You are abandoning %s.") and the need
  rounded to single precision by SANE (done: `rs.fixSpending`, the Galaxy menu);
- the spending warning at End Turn (`GiveSpendingWarning` @10299c = `FUN_1050_2b31`).

### Mac 2.0.1 differs

What the Mac program does differently from the Windows one. The "DOS 2.0" ruleset plays
the Windows program, so it keeps the Windows column; none of these is a misreading. The
"Mac 2.0.1" ruleset (`mac20`, `js/rules-mac20.js`) plays the Mac column: Organize Fleets,
the attack rating and the stale name (a player number outside 0-19: no name, the bytes
the Mac would print being unknown); the report records, the least share and the two
interface rows change nothing in play.

| What | Windows / DOS 2.0 (the ruleset) | Mac 2.0.1 |
|---|---|---|
| Organize Fleets: fuel | every fleet of the design at the star gets the **average** fuel used, the total over the number of fleets counted up to 11 (ORGFLEETSDLGPROC @10e8:2a7b-2ae6, 2e32, 2edd); the smallest is worked out and unused | every fleet gets the **least** fuel used of them (`OrganizeFleets` @1137e6, its set-up loop; the value written on OK), as 1.2F |
| Organize Fleets: orders | every such fleet's next stop, destination and route are cleared (@10e8:2e3f-2e6f) | the orders are left alone; only the count and the fuel are written |
| The computers' attack rating | W² × WPNRAT × (5W + 20) ÷ 300 in 16-bit registers, so from about Weapons 4 it wraps and hp ÷ 50 × W² wins (`FUN_10f0_05e9` @10f0:0800-0827) | 32 bits (`CalcShipCosts` @114c9a-114d1a, `LMUL` / `LDIV`), so it never wraps; the computers rate their warships, and decide on attacks and satellites, by the larger true value |
| A losing colony's least share | integer arithmetic (`FUN_1010_218e`) | SANE floating point (`ComputeMinPercent` @c22b2); the same results for any money the game reaches |
| The meteor report's stale name, player number 20 and up | reads past the 1,562-byte header: a General Protection Fault | reads past the header too (no fault on a 68k Mac), so a garbage name |
| Report records | 0x31 bytes | 0x32 bytes (same fields, same 50-record list) |
| The default sound | sound 1000, a click (`FUN_1100_03c9`) | the system beep (`PlaySound` @12636, `SysBeep`); the Mac program has 13 sounds, 2000-7000, and no 1000 |
| Forcing the turn on | from the End Turn box (`FUN_1050_0e65`, boxes 3210 and 3230); `FUN_1050_1b19` is never called | a Force End Turn command (`ForceEndTurn` @122382, box 3210) calls `MarkAllPlayersDone` @101616 |

Sounds otherwise: the same numbers for the same events (the report table above; battle,
fleet and exploring sounds 3000-3003, 4000/4001, 6000-6002; 5000 message sent; 7000 new
turn). The Mac sounds are named in the resource fork: 2000 "Good Announcement - Burst",
2001 "shucks!", 3000-3003 "Soft Hit", "Med Hit", "Hard Hit (boom minus oooh)", "Ship
Dead - expl2", 4000 "woah2", 4001 "hyahh2", 5000 "Message Has Been Sent", 6000-6002 "Good
Explored", "Bad explored", "Mediocre", 7000 "New Turn".

## How the program was read

- `DOSHO.EXE` was built with Borland C++ 3.x and compressed with PKLITE.
  - It was unpacked by running its unpacker in an emulator (unicorn, 16-bit) and
    stopping at the program's first DOS call (INT 21h, AH=30h).
  - The program loads at segment 0x1000, and its data segment is 0x4ea9.
- Most of the game code is in Borland VROOMM overlays.
  - The overlay table holds each overlay's file offset, code size, number of
    relocations and number of entry points.
  - Each entry point is an `INT 3Fh` stub. The stubs were patched into far jumps, and
    every overlay was relocated and loaded at segment 0x9000 or above.
- The result was loaded into Ghidra as 16-bit protected-mode code, with each segment
  placed at segment × 65536.
  - Borland's floating-point emulator calls (INT 34h–3Dh) were turned back into x87
    instructions so they decompile.
- The art, sounds and text are in two resource files, `HO.PRS` and `HOCOLOR.PRS`.
  - `tools/extract/dos.py` pulls them out into `assets/skins/dos/`, and its header
    describes the file format.
  - Pictures are Windows BMPs. The icons get their transparency from the black-and-white
    masks in `HO.PRS`.
  - Sounds are 8-bit samples, saved as `.wav`.
  - The text comes from string table 0, saved as `strings.json`.

None of this can be done in a browser, so the extraction scripts are Python run once
offline. The repository includes their output, not the DOS game itself.

## Ruleset differences from 5.0.5

### Setup

| What | DOS 2.0 | Status |
|---|---|---|
| Skill levels | You pick Novice, Beginner, Normal, Advanced or Expert (not separate home-system and tech settings) | CONFIRMED (`FUN_1030_1299`) |
| Starting money, metal, population | Novice $51,000 / 20,000 / 750k; Beginner $41,000 / 12,000 / 625k; Normal $30,000 / 5,000 / 500k; Advanced $20,000 / 2,500 / 350k; Expert $20,000 / 0 / 350k. The money is your whole money pool: there are no separate starting savings (the old rows taken from the Mac were wrong) | CONFIRMED (`FUN_1030_1299`) |
| Starting budget | Savings 0, Technology 150, home 850 per mille. The home colony's own bar chart is terraforming done, mining 200, ships 800 | CONFIRMED (`FUN_1030_1299`) |
| Home star | 0–200 °F, 0.5–2 G, 10,000 metal, as in 5.0.5 | CONFIRMED (`FUN_1030_1299`) |
| Starting technology | exactly Range 6, Speed 2, Weapons 2, Shields 2, Mini 0, with no head start into the next level; five equal shares of research, no Radical | CONFIRMED (`FUN_1030_1299`) |
| Starting designs | Scout R8 V2 W1 S1; Satellite, Colony Ship and Fighter R6 V2 W2 S2; Mini 0. Advanced and Expert players start with none | CONFIRMED (`FUN_1030_1299`) |
| Free ships | Novice: a Colony Ship. Novice and Beginner: two Scouts, each in a fleet of its own. They count as built, so no prototype is paid for those designs | CONFIRMED (`FUN_1030_1299`, `FUN_1068_0000`) |
| Computer players | one setting for all of them: Dumb, Average or Smart. Dumb starts like an Expert, Average like Normal, Smart like a Novice | CONFIRMED (`FUN_1050_1ec9`) |
| Computer personalities | every field as Mac 1.2's `SetCompAttrs`: rebuild difference 1; up-front research 15–25 %, more research 15–25 %; income per colony $33,000–37,000; colonies defended and metal for defence 30–70 %; both dominations 150–250 %; aggressiveness 3–7; desire for metal 25–75; satellite shields cap 11–13; research Range and Speed 160–200, Weapons 200–260, Shields 200–260 but no more than Weapons, Mini the rest of 1,000. Dumb: up-front 4 %, more 1–6 %, colonies defended 10–20 %, dominations 75–95 %, aggressiveness 1, cap 30. Average: up-front 10–20 %, attacking domination 150–200 %. Smart: up-front 10–20 %, aggressiveness 10. A human on auto play keeps the base values and research 200 each | CONFIRMED (`FUN_1030_1b51`, every random range read in the asm) |
| Smart computers | while the year is before 2020 they know every star less than 9 ly from home; the year has already moved on to 2010 when they first plan, so that is their first turn only. When picking targets they score stars owned by other computers at a quarter, so they pick on humans | CONFIRMED (`FUN_1020_4a3d` @1020:4a85, `FUN_1040_0038` @1040:01a8, `FUN_1020_10b5`) |
| Players | 20 player slots; the Create Galaxy window allows 0 to 19 computers | CONFIRMED (`FUN_1030_0c97`, `FUN_1040_4028`, CREATEGALAXYDLGPROC @1108:15f0-162c) |
| Computer names | men from string ids 112–131 (Alex … Walter), women from 224–243 (Andrea … Anne), at random, no repeats and never a human's name. 2.0 also writes the humans' names to a names file and draws from it later (the remake: `rs.namesFile`, engine `namesFile`, kept in browser storage) | CONFIRMED (`FUN_1040_4028`) |
| Women computers | each computer is a woman half the time (gender = random 0–1 × 500) | CONFIRMED (`FUN_1050_1ec9` @1050:1fd5) |
| First messages | "Spaceward Ho! Version 2.0.1 by Peter Commons." and "Artwork by Howard Vives." (reports 1000 and 1001, strings 672–673) | CONFIRMED (`FUN_1030_1299` @1030:14c9) |
| Ranks and master points, alliances and best buddies, Armageddon, novas option | not in 2.0: no text or code for them | CONFIRMED |

### Galaxy

| What | DOS 2.0 | Status |
|---|---|---|
| Settings | sizes Small, Medium, Large, Extra Large, Humongous; shapes Circle, Random, Ring, Spiral, Grid; Dense or Sparse; computer skill. No novas or best-buddies option | CONFIRMED (`FUN_1030_036b`, Create Galaxy dialog) |
| Number of stars | Grid 25 / 36 / 64 / 100 / 169. Other shapes 21–32, 33–48, 49–68, 69–100 and 101–190 | CONFIRMED (`FUN_1030_0000`) |
| Layout | star positions in whole light-years, at least 4 ly apart. Circle and Ring use rings 4 ly apart (Dense) or 6 ly (Sparse); Random uses a square of side √(25 × stars), a quarter bigger when Sparse; Grid spacing 4 or 6 ly; Spiral has 6–10 arms with a 6° twist per lap. Then the map is shifted to a 2 ly margin | CONFIRMED (`FUN_1030_03ba`, `04dc`, `0690`, `086f`, `0bd0`, `0e47`) |
| Sine table | the rings and the spiral use the RCDATA tables `COSINES` and `SINES` (loaded by `FUN_1118_0583`): 100 × cos / sin truncated, except cos 180° = −99, cos 300° = 49, sin 90° = 99, sin 150° = 50, sin 210° = −49, sin 270° = −99. Mac 1.2 has the same two tables | CONFIRMED (`FUN_1118_0583`, `FUN_1030_04dc` @1030:05ba) |
| Home stars | Random: the first stars placed. Other shapes: picked at random at least 20 ly apart, relaxing 4 ly at a time | CONFIRMED (`FUN_1030_0c97`) |
| Distance | longer side + 0.3 × shorter side, rounded up | CONFIRMED (`FUN_1100_006c`) |
| Star stats | as in 5.0.5 | CONFIRMED (`FUN_1030_1049`) |
| Star names | the 2.0 list of 190 names, at most 7 letters | CONFIRMED (`FUN_1030_1049`, string ids 432–621) |

### Money

| What | DOS 2.0 | Status |
|---|---|---|
| The money pool | all your money is divided every turn by per-mille shares: one per colony, Technology and Savings. At the end of the turn the pool is rebuilt from the kept share, any refunds, interest and the income of your profitable colonies. It never goes below $0: no borrowing, no interest owed, no "Dip into savings", no support from savings, no global warming, no fleets scrapped for lack of funds | CONFIRMED (`FUN_1040_27ee`, `FUN_1040_0038`) |
| Interest | 10 × the whole square root of (kept money + refunds) | CONFIRMED (`FUN_1040_27ee` @1040:294c) |
| Shares | per mille. A share of an amount M is trunc(M × share / 1,000) while M is under $2,000,000, and trunc(M / 1,000) × share above. The shares are used as they stand, not divided by their total: the computers' add up to a little over 1,000, because each is rounded up (**24 Dec 2026:** the research step, `research20` in `js/rules-dos.js`, and the game-file writer still rescaled the five research shares to 1,000, which the computers' research shift can leave at 999 or 998; fixed to use them as they stand, as this row says) | CONFIRMED (`FUN_1040_0925` @1040:0960, `0aea` @0b4f and @0c3b, `1479` @15f5, `1b11` @1b9f, `27ee` @2869; `FUN_1020_35f9`) |
| Budget slots | Savings, Technology and the home colony to begin with; each new colony's slot goes in front of the others. Every loop of the turn and the computers go through them in this order | CONFIRMED (`FUN_1030_1299` @1030:19b2, `FUN_1040_3645` @1040:3722) |
| A colony's money | its share, minus its loss if it loses money. It is split by three bars, per mille: terraform, mine, ships | CONFIRMED (`FUN_1040_0925`, `0aea`, `1479`) |
| Colonies that lose money | if the share doesn't cover the loss, the colony loses people in proportion (as in 5.0.5, minus 100); with no one left it is abandoned. This applies to every colony, the home planet and the computers' colonies too. A profitable colony is never abandoned, whatever its share. The game warns you before ending the turn | CONFIRMED (`FUN_1040_0925`) |
| Underfunded colonies | still grow (the "no growth" flag is always cleared) | CONFIRMED (`FUN_1040_0925`; read again in Mac 2.0.1's named code, `KillUnsupportedStars` @a0954 and `ComputeIncomeAndPopulation` @a28bc: see "Mac 2.0.1") |
| Revolts | none: no code makes a colony change hands | CONFIRMED (no caller of report 1012 or box 3090) |
| New colonies | 10 colonists per colony ship in the fleet; income −7,501; bars terraform 900 / mine 100 (class 1), or mine 1,000 when gravity is more than 2.56 times home's (class 2); its slot goes first. If the pool is over $20,000, the slot is given 15,000,000 ÷ pool per mille: each other slot gives up ⌈left × its share ÷ their total⌉, round after round, none below its least share (a losing colony's ⌈loss × 1,000 ÷ pool⌉, when the pool is $1,000 or more and bigger than the loss); then, if the total is outside 990–1,010, the others are moved one at a time to make 1,000. Otherwise it gets no share | CONFIRMED (`FUN_1040_3645` @1040:3645-38bf, `FUN_1010_16f2`, `FUN_1010_179a` @1010:17de-1946 and 1aec-1c8b, `FUN_1010_218e`) |
| Terraforming | a bar above 0 is spent whether the planet still needs it or not. The first $5,000 goes into the planet, as in 5.0.5. Then the money moves the temperature √(money/2) tenths of a degree, a third dearer than 5.0.5. A step bigger than the gap (even a gap of 0) sets the planet to your temperature, refunds 2 × (excess)² and sets the bar to −1. Warns every turn when more than $50 goes into a class-2 colony | CONFIRMED (`FUN_1040_0aea` @1040:0c8d-0df1) |
| Mining | 15 × √money metal (5.0.5: 20 ×), so metal costs 1.78 times as much. Only when that is more than the planet has (not equal) does it take what is left, refund (excess² + 224) ÷ 225 and set the bar to −1 | CONFIRMED (`FUN_1040_0aea` @1040:0df4-0fb4) |
| Growth and income | as in 5.0.5, except income takes the log of the *whole* square root of the population. A colony founded this turn starts growing next turn | CONFIRMED (`FUN_1040_27ee`) |
| A part that is finished | its bar is −1 for good: the planet window won't let it be dragged, the computers leave it alone, nothing sets it back. Every turn, after the fleets move, each colony's bars above 0 are scaled up to fill 1,000 (bar += bar × (1,000 − total) ÷ total), so a finished part's share goes to the others. With no bar above 0: both parts finished → ships 1,000; mining finished on a class-2 colony → ships 1,000, terraform 0; terraforming finished → mine 500, ships 500; otherwise terraform 500, ships 500. (The earlier version of this file said the share was wasted; it had missed this routine, `FUN_1040_269d`, which runs at the end of pass 1. The DOS program has it too, `FUN_a000_6c09`.) | CONFIRMED (`FUN_1040_269d` @1040:269d-27ed, `FUN_1010_04a7`, `FUN_1020_35f9` @1020:385b) |
| Losing a colony | its share goes to the Savings slot, its slot is taken out, and your fleets of Colony Ships at the star are loaded with colonists. A colony lost in a battle goes in pass 2, after the kept money is worked out | CONFIRMED (`FUN_1040_38c0` @1040:38c0-3a2a, `FUN_1040_27ee` @1040:29e3) |
| Out players | the turn runs for every player, out or not: an out player's money still earns interest and its research goes on | CONFIRMED (`FUN_1040_0038` @1040:02de-038b, 04c3-06d5) |

### Research

| What | DOS 2.0 | Status |
|---|---|---|
| Points | √(money ÷ divisor), whole, × a random 60–140 % for each tech every turn. Divisors: Range 120, Speed, Weapons and Shields 150, Mini 200 (5.0.5: 0.8 × √(money ÷ 150), Range 150) | CONFIRMED (`FUN_1040_1b11`) |
| Level costs | Range L² (5.0.5: L^2.5 ÷ 3); Speed (L+6)², Weapons and Shields (L+2)², Mini (L+7)² as in 5.0.5. No bonus progress on reaching a level, no level-50 cap | CONFIRMED (`FUN_1040_1b11`) |
| No research money | "You are not spending any money on technology research." every turn | CONFIRMED (`FUN_1040_1b11`) |
| Tech messages | "Your Range Technology has reached level N." | CONFIRMED |

### Ships and fleets

| What | DOS 2.0 | Status |
|---|---|---|
| Ship classes | only Scout, Fighter, Colony Ship and Satellite | CONFIRMED |
| Design limit | 20 ship types at a time, computers too | CONFIRMED (10e8:1538, `FUN_1020_4019`) |
| Design sliders | Range 3 to your Range tech (Scout +2; Satellite 0); Speed 1 to Speed tech (a Satellite's is fixed at your Speed tech); Weapons and Shields 1 to tech (Scout −1); Mini 0 to tech | CONFIRMED (CREATETYPEDLGPROC 10e8:0c79) |
| Costs | B = (R+10)(V+15)(W+13)(S+13) ÷ 30.6 (Satellite: (W+13)(S+13) × 4.445); price mm × B, metal B ÷ 3mm, hit points B ÷ 3, where mm = (Mini+1)/2 + 0.5. Colony ships add $45,000, 3,000 metal and 1,000 hit points, as in 5.0.5 | CONFIRMED (`FUN_10f0_05e9`) |
| Prototypes | humans pay 2 × mm × price for a design's first ship (5.0.5: 4 × mm²B). Computers never pay | CONFIRMED (`FUN_1040_1479`) |
| Shipbuilding | each colony has a queue of three slots (a ship type and a count). Its Ship share pays for them in order. A ship is built when its price and metal are both there; otherwise the money left part-pays the first ship and a matching part of its metal is set aside. Any other money left goes back into the pool. Computer players use the same queues | CONFIRMED (`FUN_1040_1479`, `FUN_1020_2ec3`) |
| A queued type that is scrapped | it leaves every queue; if it was first in line, what was paid toward it (money and metal) is lost | CONFIRMED (`FUN_1040_0fca` @1040:1225–1321) |
| Scrapping a ship type | Ship Types' "Scrap This Type" check box (dialog 31, item 400) only marks the type: design +0x26 is set to 1 minus itself (`LISTSHIPTYPESDLGPROC` WM_COMMAND @10e8:0a23–0a96), so a second click takes the mark off, until End Turn. Nothing else reads the mark before the turn: Build Ships still queues a marked type, and it still counts toward the 20 designs. In the player's first pass, right after the computer's plan, every fleet of a marked type is scrapped where it is (3/4 of its metal to a human, onto someone else's star over his, a meteor shower at the next star from hyperspace); then the type leaves every queue (see above) and the list, with report 1017: its name, the number of its ships, and only the metal that came back to you (fleets at your own stars, @1040:1102–1136). Fleets are single-type, so a fleet of the type goes whole, with no report of its own | CONFIRMED (`FUN_1040_0fca` @1040:105a–1478, called @1040:02de; Mac 2.0.1 `ListShipTypes` @11116e, `ScrapFleetsAndTypes` @a0df6; js/rules-dos.js `flagScrapDesign20`, `scrapMarked20`) |
| Taking a ship out of the queue | one ship off a slot of several keeps what was paid; taking the first slot's last ship out empties the slot and zeroes what was paid toward it, money and metal, so it is lost (the window's OK writes its copy back) | CONFIRMED (Build Ships: `FUN_10e8_17af` @10e8:181a-182c, OK @10e8:21b7-21e8) |
| Adding a ship to the queue | a design already in a slot gets the ship; a new one takes the first empty slot (taking the first slot zeroes the part-payment) | CONFIRMED (`FUN_10e8_16e4`) |
| Ship names | a new design gets a random name from its class's list (Scouts: string ids 336–349, Fighters 304–326, Colony Ships 288–302, Satellites 256–273; tables at DS:0x242 and DS:0x24a) that no design has, up to 100 tries | CONFIRMED (`FUN_1020_4711`) |
| The computers' attack rating | max(hp ÷ 50 × W², W² × WPNRAT(W) × (5W + 20) ÷ 300), not divided by 50. The second term is worked out in 16-bit registers (the product is cut to a signed 16-bit number before dividing), so from about Weapons 4 it wraps round and the first term wins. (Mac 1.2 does it in 32 bits.) | CONFIRMED (`FUN_10f0_05e9` @10f0:079d–0851) |
| Shipbuilding messages | "ships queued … no money allocated" every turn the colony has under $500 or no Ship share; "spending money … no ships queued" and "… no metal available" only when more than $500 (or 1 % of your money) is left over | CONFIRMED (`FUN_1040_1479`) |
| New ships | Fighters and Satellites join an idle fleet of the same type at the colony; Scouts and Colony Ships get a fleet of their own | CONFIRMED (`FUN_1040_1a2f`) |
| Fleets | one design per fleet (a "ship type" in 2.0's words); only fleets of the same design can be put together | CONFIRMED (`FUN_1068_0000`, ORGFLEETSDLGPROC) |
| Organize Ships | one design's ships at a star are dealt into up to 12 piles. On OK every fleet of that design at the star, in list order (newest first), takes the next pile, has its orders cleared (next stop, destination, route) and its fuel used set to the average of what those fleets had used: their total over their number, counted up to 11. A fleet left without a pile is removed; each extra pile is a new fleet, which for Colony Ships is loaded with colonists | CONFIRMED (ORGFLEETSDLGPROC set-up @10e8:2a06-2ae6, OK @10e8:2dd5-2f12; the DOS program's `FUN_b000_d170` is the same) |
| Orders | a fleet in hyperspace can't be given new orders until it stops | CONFIRMED (LISTFLEETSDLGPROC, box 3290) |
| Routes | a fleet sent beyond its fuel is routed through your own colonies, refuelling at each: each hop within its Range, at most 42 ÷ Range hops, the shortest way under three times the direct distance. At every stop the route is planned again from where the fleet is, before it moves on and after the end-of-turn refuelling; with no way left it stops: "Your %s can no longer reach %s." | CONFIRMED (`FUN_1068_03a9`; `FUN_1040_25ce`, called by `FUN_1040_23ed` @1040:2454 and `FUN_1040_2fa8` @1040:310f) |
| Scrapping | humans get 3/4 of the metal, computers all of it; ships scrapped in hyperspace fall on the star they were heading to next as a meteor shower | CONFIRMED (`FUN_1040_0fca`) |
| Refuelling and colonizing | at the end of every turn, after the player's income, each fleet at one of your colonies is refuelled and its colony ships take on 10 colonists each; then every fleet at a star (newest first) looks at it again and, if the star isn't yours and the fleet has colonists, founds a colony. So a colony ship colonizes at the end of any turn it sits at a free star, not only when it arrives | CONFIRMED (`FUN_1040_2fa8`, `FUN_1040_34e9`, `FUN_1040_3645`) |
| Arrival messages | only the owner is told, as the fleet moves (before any battle), from the player's own record of the star: "Your fleet of … has arrived at …" only at the last stop, when the record says the star is explored and is your colony or nobody's (and the fleet isn't a colony ship); "… has stopped at … on the way to …" at each stop on a route. No notice to a colony's owner when someone else arrives | CONFIRMED (`FUN_1040_23ed` @1040:24a5-25a2) |
| Travel | each hop takes ⌈distance ÷ Speed⌉ turns, counted down one a turn; the hop's fuel is spent when the fleet arrives (its length, fleet +0xe, added to the fuel used, +4; Mac 2.0.1 `MoveShips` @a20e2 the same). A new ship joins an idle fleet of its design at the star by its count only, else gets a new fleet with no fuel used | CONFIRMED (`FUN_1068_0a94`, `FUN_1040_23ed`, `FUN_1040_1a2f`, `FUN_1068_0000`; js/rules-dos.js departs20, legFuelArrives) |
| Exploring sound | by the star's quality 0–20 (`FUN_1020_1a2d`, the computers' own rating): 6000 at 15 or more, 6002 from 1 to 14, 6001 at 0. The quality is 0 only when gravity is over 2.56 times home's (5.0.5 also gives 0 when the gravity ratio is over 2 and the temperature 50 °F off) | CONFIRMED (`FUN_10c0_0c50` @10c0:0c98) |
| Exploring message | "Gravity: 1.23G. Temp: 72.5°F" to a tenth of a degree; the remake rounds to whole degrees | CONFIRMED (string 703, `FUN_1040_34e9`); the remake writes it so now (October 2026: "The reports' numbers") |
| Meteor showers | only from ships scrapped in hyperspace: 50 people (units) killed per unit of metal, no escape into colony ships | CONFIRMED (`FUN_1040_27ee`) |

### Battles

| What | DOS 2.0 | Status |
|---|---|---|
| Who fights | the colony's owner holds the star; everyone else, in random order, fights the holder one at a time, and the winner holds the star; when both sides of a duel die, the next attacker holds it without a fight | CONFIRMED (`FUN_1018_0032` @1018:0032-0772) |
| Units | each ship type is cut into groups, so a side has at most 5 (unless it has 5 or more types) | CONFIRMED (`FUN_1018_1340`, `14f7`) |
| Order of fire | by Speed, fastest first, attacker before defender; ships hit during a speed level still fire in it. No round limit | CONFIRMED (`FUN_1018_0976`) |
| Targets | each side shoots at one target until it dies: a colony ship first, then a satellite, then a ship picked from a random start, then the planet | CONFIRMED (`FUN_1018_1e98`) |
| A shot | (0–20 + 5W + 10) × WPNRAT[W − S + 25] (the hit table is resource "WPNRAT" in the program), ÷ 6 against a ship (at least 1), × 4 against a planet. Damage left over when a ship dies is lost. Satellites shoot once | CONFIRMED (`FUN_1018_172a`) |
| The planet | fights only for its owner when defending, with Weapons and Shields both equal to the owner's Weapons tech and hit points equal to its population; it shoots once a round, only when it is the defender's last unit | CONFIRMED (`FUN_1018_14f7`, `0976`) |
| Debris | after each duel, a fifth of the metal of every ship destroyed in it: a defender that wins at its own colony recovers it (1051); any other winner sees it fall onto the planet (1052); when both sides died it is lost | CONFIRMED (`FUN_1018_260b`) |
| Reports | one pair a duel, the attacker's then the defender's, with that duel's counts. The winner: "You won a battle at S. You lost N of your ships. X lost M." or, for a defending colony left with no ships, "S successfully defended itself against an enemy attack from X."; the loser: "You lost a battle at …" or, for a defending colony that had no ships, "X destroyed your colony at S." (report codes 1033–1035 and 1009, strings 705–707 and 681) | CONFIRMED (`FUN_1018_0032` @1018:0732, `FUN_1018_260b`; 1.2's `MakeResultMessages` is the same routine) |
| What each side learns | each battle leaves every player who fought there strength estimates the computers use: the loser learns the strength of the ships left and, at a colony, of the planet, ((population + 49) ÷ 50) × (Weapons + 1)² ÷ 125, half the time less; the winner's estimates are cleared. An attacked colony owner puts more metal into defence: at least 70 % after a loss, at least 40 %, then +10, at most its "colonies defended" | CONFIRMED (`FUN_1018_260b`, as Mac 1.2's `MakeResultMessages`) |
| Luck and stances, arriving late | not in 2.0 | CONFIRMED |

### Events

| What | DOS 2.0 | Status |
|---|---|---|
| New year | each turn opens with "The game has been updated to the year N." (report 1010, string 682) | CONFIRMED (`FUN_1040_0038` @1040:02af) |
| Messages to other players | at most ten a turn ("Sorry, you can only send ten messages per turn.", string 160; each player's outgoing list is ten 8-byte entries). Each is built from parts: to whom, "I like", "I don't like" or "I own", and a planet or a player (strings 176-210). They are reported at the end of the turn (reports 1036-1050); an "I own" message about a star the sender does own marks it as the sender's on the receiver's map. Built: the version's Send Message window (`rs.cannedChat`, `js/rules-dos.js` canned20), delivered in pass 2 | CONFIRMED (`SENDMESSAGEDLGPROC` @1070:1a46-1ad8, `FUN_1040_0038` @1040:05d4-0690, the "I own" check @1040:062f-0668) |
| Losing your last colony | at the end of each turn a player with no colonies is marked as dying, colony ships or not, and everyone is told "X has just been eliminated from the game." (strings 726–727); still none at the end of the next turn and they are out for good; a colony founded in between brings them back | CONFIRMED (`FUN_1040_3bd4`, `FUN_1050_09e3`) |
| The winner | from 2010 on, with more than one player, the only player who is neither out nor dying (strings 728–729). It is stored and told once, and the game goes on after it, and after every human is out (the remake too, since 24 Dec 2026: `docs/open-questions.md`, "After a win") | CONFIRMED (`FUN_1040_3fa6`) |
| An out player's fleets | nothing removes them; they still fight, and an out computer still moves them (the computer turn runs for every computer slot) | CONFIRMED (`FUN_1040_0038` @1040:02bb) |
| Random events | none. 2.0's files contain the text of a nova, a revolt, a volcanic eruption, metal found, a fleet lost in hyperspace and a wormhole, but its code never shows them (the features arrive in later versions) | CONFIRMED (every caller of the report and alert routines in `WINHO.EXE`) |
| A colony wiped out by meteors | report 1009, "%s destroyed your colony at %s.", with nothing given for the first %s. The formatter prints the name at game header +0x16 + 16 × the record's first spare word, and the meteor report writes none, so it names what was left there. A player's report list (at most 50, never cleared, starting with the two credits in a zeroed record) drops its oldest 10 when full and writes the new report into record 40, so report k goes into a fresh record while k ≤ 48 (player 0's name) and after that into the record report k − 10 used: the name comes from the first spare word of the report ten back (or twenty, …): the attacker (1009, 1035), your ships lost (1033, 1034), gravity × 100 (1031), or the first two letters of a fleet label or design name (1016, 1017, 1019, 1023–1025). From 20 up it is other header bytes or, past the 1,562-byte header, a General Protection Fault; the remake then prints no name. Sound 2001. The remake keeps the same list (`log20`) | CONFIRMED (`FUN_1040_27ee` @1040:2ab3-2acd, `FUN_10c0_0784` case 1009 @10c0:09b9-09d5, `FUN_10c0_0e20` @10c0:0e31-0ebe, `FUN_1030_1299` @1030:14c2-14d0, `FUN_10c8_04f9` GlobalAlloc 0x42, `FUN_10c0_14bd`, `FUN_1030_0000` @1030:000c) |
| Battle report sounds | 1033, 1034 and 1035 play nothing; 1009 plays 2001 | CONFIRMED (`FUN_10c0_0c50`, jump table @10c0:0cc6, entries 0x21-0x23 and 9) |
| Battle replays | one a duel, written right after the duel and before its reports | CONFIRMED (`FUN_1018_0032` @1018:06a9, 0720 `FUN_1050_2bf3`, 0732 `FUN_1018_260b`) |
| Dragging a budget bar | the drag sets every slot's least share to 0 and its most to 1,000, then at each mouse move moves the slot to the new share (0–1,000) and the others make room in proportion (taking ⌈left × share ÷ total⌉ round after round when it shrinks, each getting 1 first if they are all 0), then a total outside 990–1,010 is fixed one per mille at a time. So, unlike a new colony's share, a drag does not keep losing colonies at their least share. The remake does the same at every move (since 14 Dec 2026; before, once from where the drag began) | CONFIRMED (`FUN_1010_1303` @1010:1303-1557, `FUN_1010_155c`, `FUN_1010_179a` @1010:179a-1ce6); `rs.dragShare` |
| Giving up a colony | no command: `FUN_1040_38c0` is called only by the turn (@1040:0ab5, 29fa), so there is no Evacuate button | CONFIRMED |

### Settled since the first version of this file

- **How the computers split their money** (`FUN_1020_35f9`): it is Mac 1.2's
  `ResolveSpending`. What is left is saved; every budget bar is its money over the total,
  per mille rounded up; each colony's own bars split its money between terraforming, mining
  and ships, a bar at −1 being left as it is.
- **The personality fields** (`FUN_1030_1b51`): the same fields and ranges as 1.2's
  `SetCompAttrs` (see Setup).
- **Colonizing at the end of any turn**: CONFIRMED (`FUN_1040_2fa8`) and done.
- **The sine table**: 2.0's own (`COSINES`, `SINES`), used.
- **The computers' attack rating**: 2.0's own scale, 16-bit quirk and all.
- **In the full pass** (`docs/coverage-20.md`), from 2.0's own code:
  - a finished part's share passes on to the other bars (`FUN_1040_269d`), and the bars
    are kept per mille with the −1 marks;
  - shares are worked out without dividing by their total, with 2.0's $2,000,000 rule;
  - a new colony's share is found by 2.0's own redistribution (`FUN_1010_16f2`, `179a`,
    `218e`);
  - a lost colony's share goes to Savings and the colony ships there are loaded
    (`FUN_1040_38c0`);
  - the turn runs for out players too (`FUN_1040_0038`);
  - routes are planned again at every stop (`FUN_1040_25ce`);
  - arrival messages are written as fleets move, from the player's record (`FUN_1040_23ed`);
  - battles report each duel (`FUN_1018_0032`, `260b`), each with its own replay, with
    2.0's report sounds;
  - dragging a budget bar follows the budget window (`FUN_1010_1303`, `155c`, `179a`);
  - the meteor report names the stale player (`FUN_10c0_0e20`, `0784`);
  - taking the first ship out of the queue loses what was paid (`FUN_10e8_17af`), and a
    queued design gets new ships in its own slot (`FUN_10e8_16e4`);
  - fleets hold one design; Organize Ships averages the fuel used and clears orders
    (ORGFLEETSDLGPROC);
  - the Create Galaxy window allows 0 to 19 computers (CREATEGALAXYDLGPROC @1108:15f0-162c,
    scroll bar range 0-19).

### Bars and battles (October 2026)

Joe Williams' three notes (the bars' scale, the bars that lock at zero, the ships in
battles), read in the DOS program (the decompile of `DOSHO.EXE`'s overlays), Mac 2.0.1
(`InitHLogBarAmts @c07be`, `DrawHBarControl @c091e`, `DoHBarClick @c1002`,
`InitVLogBarAmts @c0004`, `DoVBarClick @c0446`, `DrawAllGroups @d207c`, `DrawOneGroup
@d214e`, `ReviewBattle @d271c`, `MakeFleetDescription @110e28`) and the Windows 3.1
drawing (`FUN_1010_0a7a`):

- **The scale.** 2.0 has the log table (the Mac's `InitHLogBarAmts`, the DOS program's
  `FUN_9000_0cae` for a share's pixel), but the budget bars are **linear by default**:
  they are drawn and dragged on it only while the setup's +0x2a is set, and it is 0 by
  default (DOS `FUN_3000_b405`; Mac 'Stup' 1000 "Default Setup" +0x2a = 0). A click on
  the strip above the bars flips it (DOS `FUN_9000_1554`, Mac `DoHBarClick`: 1 − the
  value, the bars redrawn), so the player could switch them to the log scale and back;
  linear, a share is 1,000 × x / 77 and the ticks are in tenths (`FUN_9000_0cd5`, Windows `FUN_1010_0a7a`, Mac 2.0.1 `DrawHBarControl`: ten black ticks 2 pixels high on the rule under the heading strip, none through the bars, following the switch; `rs.barGrid`). Windows 3.1 draws by the
  same setting (`FUN_1010_0a7a` @0c25, 0d6f, 0fa0; its click, `FUN_1010_1303`, has the
  switch, read October 2026: a click at or above the top of the bars (the heading strip,
  y ≤ the window's top) does `*(DAT_1130_6219 + 0x2a) = 1 − *(DAT_1130_6219 + 0x2a)`, then
  redraws with GETDC / `FUN_1088_29c7` / RELEASEDC; a click lower down picks the slot (the
  row is (y − top − 2) / 14) and starts the drag; the same word the draw tests, so the `dos`
  ruleset's `barScale.toggle` stands for the Windows build too). The technology bars are always on the log scale (DOS
  `FUN_9000_0604` and the Mac's `DoVBarClick` with 2, from the research window); a
  colony's own bars (with 1) are linear. The remake: `rs.barScale` `{ budget: 'linear',
  tech: 'log', toggle: true }` (the switch: a click on the Budget heading). CONFIRMED.
- **The lock.** None: `DoHBarClick` checks no slot (2.0 has no Evacuate command and no
  finished colony slot to lock: a finished part's share goes to the colony's other bars,
  `FUN_1040_269d`). A colony's own bars (`DoVBarClick` with 1) refuse a bar whose value is
  below 0 (a finished part, −1) with a beep; the remake's Terraform / Mine slider has no
  finished part to drag. CONFIRMED.
- **The battle window.** "Summary of battle", "at %s in %d:" (DOS strings 66-67, STR#
  1030.3-4), "Round %d" while it runs, then "Congratulations!" "You won the battle!" or
  "Unfortunately," "you lost the battle..." ("…" on the Mac). The duel's two sides in two
  columns of groups, a row 53 pixels high: one ship picture, a damage bar, its words under
  it: "%d %s (%d/%d) %ss", "one %s (%d/%d) %s", "%s (%d/%d) %s" (`MakeFleetDescription`;
  DOS "%0.15Fs (%d/%d) %0.11Fs": the name cut to 15 letters, the class to 11), the
  design's own Weapons and Shields; "%d dead %s" / "%d dead %ss" (strings 64-65, STR#
  1030.1-2, by the starting count) once the group is gone; a colony its people, or "%s
  dead" with the people it had. The remake: `rs.battlePanel` (`battlePanel20`: DOS
  `BATTLE_PANEL_DOS`, Mac 2.0.1 `BATTLE_PANEL_MAC`).

What changed in play: nothing. The finger now uses 2.0's linear bars instead of iOS's
log scale. Which list is on the left: Mac 2.0.1 (`DoOneBattle @d07d0`, `DrawOneGroup
@d214e`) draws the viewing player's side on the left (the left column's x is 25 when
`param_1[0]` is the viewer, else 300; a watcher in neither sees the second side there),
`BATTLE_PANEL_MAC` `cols: 'mac'`. CONFIRMED. Mac 2.0.1's `DrawOneGroup` also shades a group's picture cell (gray, patOr: all of it when the group is gone, else 120 x the next ship's damage / hit points pixels from the left; `shade`). DOS 2.0 (read October 2026): `FUN_9000_366d` sets the column x's by `*param_1 == DAT_5000_1f24` (the viewer) exactly so (the first list, at 0x5442, gets 25), and `FUN_9000_4f72` (its `DrawOneGroup`) draws the group at y = 53 row + 45, the words in a box under it, and the same 120 x 40 shading (the fill from a pattern resource not identified; a satellite, type 3, a third of it starting 40 in); `BATTLE_PANEL_DOS` has `cols: 'mac'` and `shade`. Each column is headed by a 32 x 32 owner icon and the owner's name (`FUN_1000_1ea1` at x + 35), which the remake's column heading stands for. Windows 3.1 is the same code, not separately read.

### Still unclear

See `docs/open-questions.md` (2.0 section). Not implemented, by choice or not yet:

- ~~Several human players: 2.0 joins humans one at a time with passwords; the remake's hot
  seat takes turns on one computer instead.~~ (Name and password are asked as in the original since 24 Dec 2026: `docs/game-file-20.md`, "Who is playing"; people still join in New Game.)
- ~~2.0's Send Message window (`SENDMESSAGEDLGPROC`)~~ (built since: js/rules-dos.js `canned20`, `chatLimit: 10`; js/skins/dos/ui.js `chatDos`; 7 Dec audit). (Built since: the Explored Planets list,
  `LISTSTARSDLGPROC`/`FUN_1070_0033`, dialog 17, as `rs.exploredList`, and the Options
  menu's polling time, battle speed, Show Event Messages and Review Announced Battles,
  `POLLSPEEDDLGPROC`, `BATTLESPEEDDLGPROC`, dialogs 26 and 8, as `rs.options`.) (The
  Fix Spending command is done: js/rules-dos.js `fixSpending20`, `maxShare20`; each step
  in the report bubble, as in WINHO.EXE: Enter or a click on the bubble takes the next step,
  `FUN_1010_1ce7`, with "--more--" while more follow; js/skins/dos/ui.js `fixStepDos`.)
- Numbers: every number in a report or window is written "1,234", "1,234,567" and from
  ten million "12,345K" (WINHO.EXE's formats; Mac `LongToNiceString`), so "$12,345K" in
  a report with a "$" (`rs.fmtNum`, engine `niceNum`).
- Built since: the names file (`FUN_1040_4028`, `FUN_10e8_0f64`, `FUN_1020_4711`; Mac
  `GetPrefNamesResource`, `DoGameSolidificationStuff`, `AddNewTypeNameToPrefs`): the humans'
  names and the names they give new types join the version's lists (unless Munger finds
  them there, at most 255), and the computers draw from them in later games;
  `rs.namesFile`, kept per ruleset in browser storage ("ho5.names.dos"), with a Name field
  and Name It For Me in the designer.
- ~~Text only: the scrapping message and the explore message's tenths of a degree aren't reproduced~~ (built since; checked
  7 Dec 2026): a scrapped fleet's report is 2.0's own, string 688 (`scrapMarked20`), and so is a scrapped ship type's, 689
  (`scrapTypeReport`, 7 Dec 2026); the reports' temperatures are the panel's arithmetic ("The reports' numbers", below).

## Computer players

`js/ai-12.js` is a port of Mac 1.2's `DoComputerTurn` and its routines (see
`docs/12-findings.md` for what they do). 2.0's computer turn is the same code: WINHO.EXE's
segment 1020 holds the same 36 routines in the same order, with 1.2's constants, so 2.0
needs no computer-player file of its own. Mac 2.0.1's `Computer` segment is the same code
again, with the same names (see "Mac 2.0.1"); the one difference the computers see is
the attack rating's arithmetic. Every one of them has been read against
`js/ai-12.js`: `FUN_1020_0000`, `FUN_1030_1b51`, `FUN_1020_3b45`, `FUN_1020_4019`,
`FUN_1020_4a3d`, `FUN_1020_283d`, `FUN_1020_2a80`, `FUN_1020_35f9` and the battle
estimates in `FUN_1018_260b` in the first pass, the rest (`03e7`, `0926`, `0974`, `09de`,
`0b51`, `0ceb`, `0de5`, `0f82`, `10b5`, `12d1`, `2ec3`, `3322`, `3ac6`, `44d5`, `4582`,
`54df` …) in the full pass.

Where `js/ai-12.js` departs from the code, the ruleset now supplies 2.0's own data through
hooks, so 1.2's games are left as they were (1.2 has the same code; see
`docs/research-log.md`):

| What the code does | `js/ai-12.js` before | Hook (2.0) |
|---|---|---|
| The attack rating is worked out partly in 16 bits (`FUN_10f0_05e9` @10f0:079d-0851) | 32 bits | `rs.shipPower` (first pass) |
| "Still being terraformed" is a Terraform bar that isn't −1 (`FUN_1020_03e7` @1020:0445, `0b51` @0b95 and @0c55, `12d1` @150d) | the temperature gap | `rs.terraLeft` |
| ResolveSpending writes the bars per mille, leaving a bar at −1 alone (`FUN_1020_35f9` @1020:3829-3996) | fractions | `rs.setColonyBars` |
| A slot given more than $2,000,000 gets ⌈money ÷ trunc(total ÷ 1,000)⌉ per mille, the others ⌈money × 1,000 ÷ total⌉ (`FUN_1020_35f9` @1020:3709-3774, the compare at @1020:3721-372c), as Mac 1.2 | always money × 1,000 ÷ total | `rs.aiBigShares` (found in the 1.2 pass, set in the 3.0.1 pass) |
| A colony's bars: the part's money × 1,000 is a 32-bit product (@1020:38da, 3930, 3974), divided as a signed long and kept as a word (@1020:38fc, 3952, 3996), so a part over $2,147,483 wraps, as in Mac 1.2 | exact | `setColonyBars20` (3.0.1 pass) |
| The computers plan in the new year: the year is moved on before `FUN_1020_0000` runs (`FUN_1040_0038` @1040:01a8, then @1040:02de), so a Smart computer's free look at the stars within 9 ly (`FUN_1020_4a3d` @1020:4a85, year < 2020) is for the first turn only, and the old-news checks (@1020:51a6-5262) count from the new year | the old year | `rs.aiYear` |

One more slip in the code, with no effect on play: `FUN_1020_4582` (ScrapOldFighters)
passes the fleet's number in the list as the Range to `FUN_1068_03a9` (@1020:468b); the
colony it sends the fleet to is always within the fuel it has left, so the route is
direct and the Range is never used (3.0.1 has the same slip).

(Mac 2.0.1 has the `Computer` routines at the same addresses as 1.2; its `SetCompAttrs` is
@e260c and `MakeResultMessages` @d285e.)

| 2.0 (`WINHO.EXE`) | Mac 1.2 |
|---|---|
| `FUN_1020_0000` | `DoComputerTurn @90004` (research actions at priorities 90 and 25, @1020:0300, @1020:0319) |
| `FUN_1030_1b51` | `SetCompAttrs @e20f6` |
| `FUN_1020_03e7` | `AddColonySupportActions @90294` |
| `FUN_1020_0926`, `0974` | `AnyUnfueledShips @9084a`, `AnyStationedShips @908ca` |
| `FUN_1020_09de` | `AddShipFinishingActions @90982` |
| `FUN_1020_0b51` | `AddTerraformingActions @90b7a` |
| `FUN_1020_0ceb` | `AddExploreActions @90d2e` |
| `FUN_1020_0de5` | `FindCloseEnoughColony @90e62` |
| `FUN_1020_0f82`, `10b5` | `AddAttackActions @9103e`, `PickAttackLoc @9118e` |
| `FUN_1020_12d1` | `AddColonizeAction @9139e` |
| `FUN_1020_1893`, `1a2d` | `DetermineColQuality @919d6`, `DetermineStarQuality @91b98` |
| `FUN_1020_1c73` | `AddSatelliteActions @91d04` |
| `FUN_1020_20ff` | `PerformActions @92180` |
| `FUN_1020_2387`, `23e6` | `SupportColony @922fc`, `FinishShips @92346` |
| `FUN_1020_2445`, `25e7`, `283d` | `GoExplore @9238e`, `GoAttack @9252c`, `GoColonize @92766` |
| `FUN_1020_2a80`, `2ec3`, `2f9d` | `BuildAFleet @9297e`, `AddShipToQueue @92c66`, `MineMetal @92dbc` |
| `FUN_1020_3322` | `SpendPercentOnTech @930c2` |
| `FUN_1020_33f0` | `SaveFleets @93148` |
| `FUN_1020_35f9` | `ResolveSpending @93378` |
| `FUN_1020_3ac6` | `ScrapShips @937f2` |
| `FUN_1020_3b45` | `ComputeStatus @9388e` |
| `FUN_1020_4019` | `MaintainShipTypes @93cdc` |
| `FUN_1020_44d5`, `4582` | `ScrapOldSats @94220`, `ScrapOldFighters @9432e` |
| `FUN_1020_4711` | `GiveTypeCoolName @9457e` |
| `FUN_1020_48aa`, `4967` | `AddActionToList @94662`, `CountActions @94748` |
| `FUN_1020_4a3d` | `FillInStarStatus @94878` |
| `FUN_1020_54df` | `MarkUsedFleets` |
| `FUN_1018_260b` | `MakeResultMessages @d2828` |

The computer turn runs for every computer slot (out or not) and for a human on auto play
with skill 0 (`FUN_1040_0038` @1040:02bb–02de).

## Inherited rules audit

Every rule the DOS 2.0 ruleset got from `js/rules-original.js` (5.0.5), `js/ai-original.js`
or the engine's defaults without a 2.0 citation was checked against `WINHO.EXE`: 50 in all
(the 36 rows below, the last one covering 14 hooks). 26 differed from 2.0 and were replaced
with 2.0's ("now 2.0's"), one differs on purpose, 9 match 2.0, and 14 are never used by these
rules.

| Rule (where it came from) | 2.0 does | Status |
|---|---|---|
| Computer players (`ai-original.js` + 5.0.5 hooks) | Mac 1.2's computer turn (see above) | DIFFERED, now 2.0's (`FUN_1020_0000` …) |
| Computers' money split (`aiBudget` hook) | `ResolveSpending` | DIFFERED, now 2.0's (`FUN_1020_35f9`) |
| Computers' personalities (`aiPersonality` hook, 5.0.5 ranges) | 1.2's fields and ranges | DIFFERED, now 2.0's (`FUN_1030_1b51`) |
| Computers' building, mining, terraforming money (`aiBuild`, `aiMineMoney`, `aiTerraMoney`) | `BuildAFleet`, `AddColonySupportActions`, `AddTerraformingActions` | DIFFERED, now 2.0's (`FUN_1020_2a80`, `03e7`, `0b51`) |
| Smart computers' map before 2020 (`aiTurnStart`, ≤ 9 ly) | stars less than 9 ly away, while the (already moved on) year is before 2020: the first turn only | DIFFERED, now 2.0's (`FUN_1020_4a3d` @1020:4a85, `rs.aiYear`) |
| Attack rating (÷ 50 for the 5.0.5 computers) | not divided, 16-bit second term | DIFFERED, now 2.0's (`FUN_10f0_05e9`) |
| What the computers remember of a star (`observe` hook, 5.0.5 enemy strength) | battle estimates only | DIFFERED, now 2.0's (`FUN_1018_260b`) |
| Colony order the computers use (engine order) | newest colony's slot first; the turn's own loops too | DIFFERED, now 2.0's (`FUN_1040_3645` @1040:3722) |
| Refuelling (`refuel`, with tankers and biologicals) | at your colonies, colony ships refilled; nothing else | DIFFERED (same where it applies), now 2.0's (`FUN_1040_2fa8`) |
| Colonizing (`canColonize`, engine: on arrival only) | at the end of any turn | DIFFERED, now 2.0's (`FUN_1040_2fa8`, `3645`) |
| Exploring sound (`exploreQuality`) | quality from `FUN_1020_1a2d`, no "ratio over 2 and 50 °F off" rule | DIFFERED, now 2.0's (`FUN_10c0_0c50`) |
| Planet classes (`planetClass`, with a "barely habitable" band) | only the 2.56 line | DIFFERED, now 2.0's (`FUN_1040_31c3`) |
| Arrival notices (`features.arrivalNotices: true`) | none to other players | DIFFERED, now 2.0's (`FUN_1040_23ed`) |
| Arrival message (engine: at any star not yours) | written as the fleet moves, from the player's record: at your colony or a free explored star; at every stop on a route | DIFFERED, now 2.0's (`FUN_1040_23ed`) |
| Elimination and winning (engine) | dying for a turn, colony ships don't count, last one standing from 2010 | DIFFERED, now 2.0's (`FUN_1040_3bd4`, `3fa6`, `FUN_1050_09e3`) |
| Out players' fleets (engine removes them) | they stay; out computers keep moving them | DIFFERED, now 2.0's (`FUN_1040_0038`) |
| Battle reports (engine) | 2.0's four reports, a pair for each duel | DIFFERED, now 2.0's (`FUN_1018_0032`, `260b`) |
| First messages (engine credits) | 2.0.1 credits | DIFFERED, now 2.0's (`FUN_1030_1299`) |
| New-year message (none) | every turn | DIFFERED, now 2.0's (`FUN_1040_0038` @1040:02af) |
| Computer names (engine list) | 2.0's 20 + 20 names | DIFFERED, now 2.0's (`FUN_1040_4028`) |
| Women computers (engine 45 %) | 50 % | DIFFERED, now 2.0's (`FUN_1050_1ec9`) |
| Ship names (engine list, in order) | 2.0's lists, at random | DIFFERED, now 2.0's (`FUN_1020_4711`) |
| Number of players (engine 16) | 20 slots | DIFFERED, now 2.0's (`FUN_1030_0c97`) |
| Messages a turn (engine: no limit) | ten | DIFFERED, now 2.0's (string 160, `FUN_1040_0038`) |
| Sine table (computed) | 2.0's tables | DIFFERED, now 2.0's (`FUN_1118_0583`) |
| Scrapped queued type (yard money passed on to the next ship) | lost | DIFFERED, now 2.0's (`FUN_1040_0fca`) |
| Scrapping a fleet (at once, when ordered, with no way back) | marked: the Ships menu's Scrap Current Fleet toggles the fleet's +8 (FUN_10f0_0000; Mac 2.0.1 / 1.2 ScrapCurrentFleet), with no sound, and then reads "Don't Scrap Current Fleet" (strings 0x168, 0x169); the fleet panel shows "Fleet to be scrapped for metal." (German DOSHO.EXE "Flotte zum Verschrotten.") where it says where the fleet is; the fleet can still be given orders: nothing that gives orders reads +8 in any 2.0-era program (WINHO.EXE's only readers are the menu `FUN_1090_0388`, the panel `FUN_1088_26be` and `FUN_1040_0fca`; Mac 2.0.1 and 1.2 `DrawSelectedFleetInfo` and `ScrapFleetsAndTypes`, `FollowPathDrag` and `GiveFleetPath` not at all; the Amiga `FUN_00105e9a` and `FUN_0011aa10`), so 3.0.1's "scrap heap" alert (`FollowPathDrag` @1516d8) is the first refusal; at the start of the next turn's first pass it is scrapped where it is, before it moves, with report 1016 "Your fleet of %s at %s has been scrapped for %s metal." (the metal only when it came back to you). In hyperspace the fleet's star is −1 and the report reads "star −1" in the galaxy header (the 0x3a bytes before the 0x21-byte stars): its name, from +0x31, is the high byte of player slot 17's home star (+0xe + 2 × 17, always under 190), so empty ("at  has been", two spaces), and its owner, the word at +0x1d, is 256 × slot 8's home star, so the metal shows only for player 0 when slot 8's home is star 0, else 0. Deterministic: the remake prints the same (`limbo20`, the 20 slots' homes kept as `G.homes20` for shapes other than Random, whose are 0..19); the patch says "at hyperspace" (fix `scrapLimbo`). The Amiga reads the same header big-endian: an empty name, the owner slot 7's home | DIFFERED, now 2.0's (`FUN_10f0_0000`, `FUN_1040_0fca` @1040:105a-11c0, the report `FUN_10c0_0784` case 0x3f8, the header `FUN_1030_03ba`, `FUN_1030_0c97`; DOSHO.EXE the same; js/rules-dos.js `flagScrap20`, `scrapMarked20`, `limbo20`) |
| Scrapping a ship type (at once, when ordered, with no way back) | marked, can be unmarked, scrapped at the start of the next turn; a marked type can still be queued; the report's metal is what came back to you | DIFFERED, now 2.0's (`LISTSHIPTYPESDLGPROC` @10e8:0a23, `FUN_1040_0fca`) |
| A finished terraforming / mining part | its share passes to the colony's other bars (the earlier version of this file had it lost) | now 2.0's (`FUN_1040_269d`, see Money) |
| Shares and bars (fractions of the total) | per mille, used as they stand, with the $2,000,000 rule | DIFFERED, now 2.0's (see Money) |
| A lost colony's share (spread over the others) | to Savings; colony ships there loaded | DIFFERED, now 2.0's (`FUN_1040_38c0`) |
| The turn for out players (engine: only players still in) | every player | DIFFERED, now 2.0's (`FUN_1040_0038`) |
| Taking a ship out of the queue (part-payment given back) | lost | DIFFERED, now 2.0's (`FUN_10e8_17af`) |
| Putting fleets together (engine: same class) | same design; Organize Ships averages the fuel used and clears orders | DIFFERED, now 2.0's (`FUN_1068_0000`, ORGFLEETSDLGPROC) |
| Years per turn (10) | +10 a turn | matches (`FUN_1040_0038` @1040:01a8) |
| Colony ships not used up (`colonyShipUsedUp: false`) | the fleet stays; colonists refilled at your colonies | matches (`FUN_1040_3645`, `2fa8`) |
| Habitability (`hab`) | gravity ratio, temperature gap, H = ((ratio − 100) × 12,000 + gap²) ÷ 100 | matches (`FUN_1040_27ee` @1040:2ae1–2b91) |
| Maximum population (`maxPopU`, `maxPop`) | max(10, 500,000 − 12 H), no bonus | matches (`FUN_1040_27ee` @1040:2b97–2be4) |
| New star stats (`newStar`) | as 5.0.5 | matches (`FUN_1030_1049`) |
| Scrapping return (`scrapReturn`) | humans 3/4, computers all (no recycling bonus) | matches (`FUN_1040_0fca` @1040:108e–10b6) |
| Scrapping in hyperspace (`scrapInSpace`) | metal falls on the next star as a meteor shower | matches (`FUN_1040_0fca` @1040:10bc–10db); no report of the scrapping itself (the remake's own line was taken out 23 Dec 2026, after 1.2F) |
| Scrapping over someone else's star (engine) | metal falls onto the planet | matches (`FUN_1040_0fca` @1040:1134–1145) |
| Fleet travel (engine) | ⌈hop ÷ Speed⌉ turns a hop | matches (`FUN_1068_0a94`) |
| Fuel of a leg (engine: taken on leaving) | taken on arrival | DIFFERED (only what a fleet in flight shows), now 2.0's (`FUN_1040_23ed`; `departs20`) |
| `HIT`, `hit`, `shotsPerShip`, `interestOn`, `mineMoney`, `mineMetal`, `terraCost`, `terraStep`, `techLevelCost`, `techMsg`, `START`, `fleetStrength`, `planetStrength`, `galaxySizes` | — | not used by these rules (2.0's own battle, money, research, setup and galaxy routines replace them) |

## Languages

DOS 2.0 and Mac 2.0.1 are offered in English, their own language, and in **German**, from
the German DOS 2.0 (New Game's Language, below the line, and the Ho menu's Language…;
`js/languages.js`, `rs.languages = ['en', 'de']`). The Amiga skin starts New Game in German
(the skin's `lang: 'de'`); English can still be picked there.

**Source.** Jake's floppy image of the German DOS 2.0 ("Version D2.0 für DOS", February
1993), read only as data (`tools/extract/languages.py`; nothing in it was run):

- `HO.PRS`, string table 0 (`tools/extract/dos.py`'s format): the English table's ids, so
  each German string is the English one with the same id. 588 strings against the
  English 585: the German adds 372-375, the class names' plurals ("Späher",
  "Kampfschiffe", "Kolonieschiffe", "Satelliten"; the English adds an "s"), and its 5040
  ("…Galaxis erobert!") swallowed 5050 (a missing NUL: "║\x13" is 5050's id).
- `DOSHO.EXE`, not packed (the English one is PKLITE'd): the lines the program keeps in
  its own data, each found by the line before it, which both languages share: Fix
  Spending's four ("Ihre Ausgaben sind in Ordnung." …), the Name a Star window
  `NameStarBox` ("Sie haben gewonnen, deshalb dürfen Sie einen Stern benennen. (4 - 7
  Buchstaben)." and "Neuer Name:"), the battle window's "Ein %s (%d/%d) %s" (the name and
  the class cut to 15 letters) and "%s Tote", the numbers "1.234" / "12.345K", and the
  planet window's temperature in °C. The menus, windows and copy protection are German
  too, but the remake's interface is its own.

**What is mapped** (entry for entry, by id), 368 strings:

| What | German | Where in the remake |
|---|---|---|
| Star names | 432-621 (190) | `starNames` |
| Computers, men and women | 112-131, 224-243 | `maleNames`, `femaleNames` |
| Ship names | 336-349, 304-326, 288-302, 256-273 | `shipNames` |
| Reports | 672-686, 688-707, 723-730 (43) | `say` (below) |
| Battle window | 64, 66-72, 83, 368-375, `DOSHO.EXE`'s two | `battlePanel` (rules-dos `battlePanel20` with German words) |
| Name a Star | `NameStarBox`, 3340 | `nameAStar` |
| Fix Spending | `DOSHO.EXE`'s four | `fixSpending.lines` |
| Force End Turn (Mac 2.0.1) | 3210 | `forceEndTurn.ask` |

All 300 names are distinct in German, and none is another entry's English name. The
reports stay in English in the game (the rules read them: `log20`, the skins' pictures)
and are put in German when shown (`HO.say`): `node tools/test.js dos --lang=de` plays
what `node tools/test.js dos` does, with the German names. Numbers in a report are
written "1.234". A fleet or ships built in a report are named as the battle window names a
group (CONFIRMED 7 Dec 2026: the German `DOSHO.EXE`'s `FUN_a000_dab3`, MakeFleetDescription,
"Ein %0.15Fs (%d/%d) %0.15Fs", "%d %0.15Fs (%d/%d) %0.15Fs", the class from the singular or the
plural table, cut at 40): "Ein Spatz (1/1) Späher auf Sooltar gebaut.", and "Ein" mid-sentence
too, its only form ("Die Flotte von Ein Spatz (1/1) Späher erreicht Hamal."; the patch's `deFleetCase` writes "von einem"). The English:
"Built one Sparrow (1/1) Scout at Sooltar." (`rs.fleetDesc`, `rs.shipsDesc`: rules-dos `FLEET20`;
the German `say.fleet`, js/languages.js `german`).

The exploring report (703) is the German program's: the gravity with a decimal comma,
the temperature in **degrees Celsius**. The program's two temperature lines (`DOSHO.EXE`
file offsets 0x6ad8d and 0x2105e, both "%d,%1.1d%cC") work it out from whole degrees
Fahrenheit, trunc((F − 32) × 5 ÷ 9) (÷ 10, − 32, × 5, ÷ 9), and print the whole
degrees' last digit again as the "tenths" (a slip: 22 °C shows as "22,2°C"); the
exploring report's formatter (the overlay at file offset 0x75030, case 0x407) does the same with the same arguments
(C, |C| mod 10: read October 2026, it was LIKELY). The remake's panel, list and report (`HO.panelTemp`) write "22,2°C" as the
program does.

Slips kept as the German has them: "%Fss Bevölkerungswachstum" ("Menkars …"), 686's
trailing blanks (dropped), and 74 and 75 swapped ("Sie wurden sofort besiegt." where the
English says "You have no information.", a line the remake doesn't show).

**The remake's German** (no 2.0 text; marked in `js/languages.js`), in the German
program's own words:

| English (the remake's) | German | From |
|---|---|---|
| A meteor shower destroyed your colony at %s. (the 2.0.1.1 patch) | Ein Meteoritenschauer besiegt Ihre Kolonie auf %s. | 681, 725 |
| Your fleet of %s is waiting to refuel before it can continue on to %s. | Die Flotte von %s wartet auf Treibstoff, bevor sie nach %s weiterfliegt. | 697, 3330 |
| %s says: %s (the remake's free-text messages) | %s sendet einen Funkspruch: %s | 708 |
| Your message to %s: %s | Sie senden einen Funkspruch an %s: %s | 718 |
| Year %d. Nothing much happened. (the remake's line for a turn with no news) | Jahr %d. Nicht viel passiert. | 682 |

2.0's messages between players (the Send Message window's "… sends a message saying he
likes …", rules-dos `canned20`) are the German table's 708-722, official.

Not changed by the language: the remake's interface (windows, buttons), the pictures, and
the numbers in the windows. The Amiga skin is the exception: its own screen and windows
(`docs/amiga-skin.md`) are in the Amiga's German, and its End Turn button the German one,
in a German game.

**French (the remake's)** for DOS 2.0 and Mac 2.0.1: the French Mac 1.2F's text, which is
2.0's line for line (`docs/translations.md`).


**The Amiga 2.0's German** (`assets/skins/amiga/strings.json`, `tools/extract/amiga.py`,
Stefan Franke's own translation, 1994) differs; the DOS one is used for both rulesets:

- Names: the Amiga puts ten names of its own before each computer list (Anton … Jupp,
  Anne … Josefine), six before each ship list (Ausguck …, Attacker …, Aussaat …, and
  five before the satellites) and 25 before the stars (Homo, Eimer, Mitropa …); its men
  have Alex and Björn where the DOS has Grischa and Nils, its colony ships Wurzel where
  the DOS has Freiheit. The DOS lists are the English ones' length, entry for entry; the
  Amiga's longer lists are for the "every easter egg" option (`docs/roadmap.md`, item 2).
- Reports: 8 of the 57 differ: 684 (an extra "%s"), 685 ("einen Planeten"), 687 ("Ein
  Vulkanausbruch auf %s hat …"), 695 ("Ihr %s kann …" for "Ihre Flotte von %s kann …"),
  697 ("wurde bei %s auf dem Weg nach %s aufgehalten" for "macht halt auf"), 703 (a
  decimal point), 727 ("Sie werden …"), and 686's blanks.
- Windows: Fix Spending "Sie gaben auf %s zu viel aus. Dieses Problem ist nun behoben!",
  Name a Star "Sterntaufe" / "Taufen Sie einen Stern:", the skills "Neuling" for
  "Novize". The battle window's two no-information lines are swapped in both.

- Name a Star's own words: WINHO.EXE's dialog 19 ("You won the game, so you get to name a
  star." … "New Star Name:") and Mac 2.0.1's DITL 4050 (`rs.nameAStar` rule, label, hint), as
  1.2's and 3.0.1's; the length rule stays as it was (the Windows check, behind a jump table,
  wasn't read).

## The panel's numbers: temperature and gravity in every version (October 2026)

What the planet panel (the info area) and the explored-stars list printed, version by version, read from the
resources and the code (`docs/roadmap.md` 4h; `node tools/temp-check.js` asserts every row; the code is
`HO.panelFormat`, `HO.panelTemp`, `HO.gravText` in `js/engine.js`). One shape holds in all of them:

- **Temperature.** T is the star's temperature less your home's plus 720, in tenths of a degree Fahrenheit
  (`0x2d0 - home + t`). °F: `sprintf(fmt, T / 10, |T| mod 10)`, so **a tenth is always shown ("72.0°F")**, and
  since `T / 10` truncates toward zero the sign is lost between -0.9 and -0.1 ("-0.5" prints "0.5": kept).
- **Gravity.** r = g × 100 ÷ home g, **truncated** (a 1.38 G star at a 1.37 G home reads "1.00G", 1.36 reads
  "0.99G"), printed `(r / 100, r mod 100)` with `%d.%2.2d` and the letter G, no space. The remake rounded
  (`toFixed(2)`); it truncates now.
- No space before the unit, none before the G; the label ("Temp", "Gravity", the list's columns) is the window's
  own text, not part of the format.

| Version | Temperature | Gravity | Where read | °C |
|---|---|---|---|---|
| 1.2 / 1.2F (Mac) | "%d,%1.1d°C" (STR# 4000.2) | "%d,%2.2dG" (4000.3) | `DrawPlanetRect @c44f6`, `InitStarsList @12072a`; 1.2F's STR# | the only unit: (T − 324) × 5 ÷ 9, truncated (72.0 → 22.0). The English 1.2 never existed: the remake's English and Turkish 1.2 use a point |
| 2.0 DOS, English | "%d.%1.1d%cF" with 0xa1 (the DOS font's degree) | "%d.%2.2dG" | `DOSHO.EXE` (unpacked) `FUN_3000_…` panel (T / 10, \|T\| mod 10, 0xa1), the gravity `FUN_1000_193c` | none |
| 2.0 Win 3.1, English | "%d.%1.1d%cF" with 0xb0 | "%d.%2.2dG" | `WINHO.EXE` data 1130:196c (panel, `FUN_1088_1b3f` @1d0e), 1130:16ce (list, `FUN_1070_0033` @04a4) | none |
| 2.0.1 Mac, English | "%d.%1.1d°F" (a string in the program, not a resource) | "%d.%2.2dG" | `DrawPlanetRect @c436a` | none |
| 2.0 German (DOS; Mac 2.0.1) | "%d,%1.1d%cC" | "%d,%2.2dG" | `DOSHO.EXE` (German, not packed) file offsets 281145 (list) and 286542 (panel) | whole degrees trunc((F − 32) × 5 ÷ 9), whose last digit is printed again as the tenths: 72 → "22,2°C", 71 → "21,1°C" |
| 2.0 French (no original) | as 1.2F: "%d,%1.1d°C" | "%d,%2.2dG" | 1.2F's window | as 1.2F |
| 3.0.1 Mac, English | STR# 4000.2 "%d.%1.1d°F" | 4000.3 "%d.%2.2dG" | `DrawPlanetRect @15491e` | none |
| 3.0.1F Mac, French | STR# 4000.2 "%d.%1.1d°C" (a point) | 4000.3 "%d.%2.2dG" (a point; its *reports* have the comma) | `js/lang-data.js` `mac301Fr` | 1.2's formula (CONFIRMED in 3.0.1F's own code, `DrawPlanetRect @154bae`, `MakeOneListedStar @1407ea`: `docs/301fr-findings.md`) |
| 4.0.5 Win | string 1333 "%d.%1.1d°F", 1334 °C | 1335 "%d.%2.2dG" | `SPACEHO.EXE` `FUN_0042f742` (the text), `FUN_0042f6e3` (the arithmetic), `FUN_0048eb07` @48f16a (gravity) | (T − 324) × 5 ÷ 9, with the Preferences box "Temp. in Celsius (not °F)" |
| 4.0.5 Mac | STR# 6170.3 / .4 | 6170.5 | `CreateTempString @172758`, `CalcDisplayTemp @1726f6` ((396 − home + t) × 5 ÷ 9) | the same 324 |
| 5.0.5 | STR# 6003.2 "%d.%1.1d°F", .3 °C | 6003.1 "%d.%2.2dG" | `FUN_1009d520` (also the reports and the list), the panel `FUN_100bc070`/`100bc5b0` | **(T − 360) × 5 ÷ 9**: home's 72.0°F reads 20.0°C |
| Palm 1.0.3/4 | tSTL 6003.1 "%ld.%1ld°F", .2 °C | 6003.0 "%lu.%02luG" | `FUN_000291dc` | (T − 360) × 5 ÷ 9 |
| iOS 1.2.9 | sprintf Templates 1 "%d.%1.1dºF", 2 "ºC" (º = U+00BA, the masculine ordinal, not the degree sign) | 0 "%d.%2.2dG" | `FUN_100038310`, `StarInfoLayer` | (T − 360) × 5 ÷ 9 (`5T − 1800`, ÷ 9), Preferences "Temp: ºC / ºF" |
| Android 1.2.8 | the same strings (`en/fr/tr.lproj`) | the same | `CreateTempString() @281688` (the literal pool holds −1800) | (T − 360) × 5 ÷ 9 |
| Amiga 2.0 and 2.1, both languages | "%d.%1.1d%cC" with C, \|C\| mod 10 | "%d.%2.2dG" (a point in German too) | `FUN_00105278`, the list row @12393a | trunc(trunc(T / 10) − 32) × 5 ÷ 9 with the "tenths" slip: `docs/amiga-skin.md` |

Languages, where the version has none of its own: the version's English format with the language's decimal sign.
**German** (no original after 2.0): a comma in the temperature and the gravity ("72,0°F", "1,02G"), as DOSHO.EXE;
**Spanish** (the remake's own, `docs/translations.md`): whole degrees, °C ("22°C", "72°F" if °F is chosen), a comma in
the gravity; **French**: 1.2F's comma for 1.2 and 2.0, a point for 3.0.1F and 4.0.5 and for iOS's French and every later
version (iOS's French templates keep the point), °F by default there; **Turkish**: iOS's templates, a point.

The °C/°F preference keeps working (`Prefs.temp`, and the version's own box): a unit the version never showed there is
written in the version's own format and formula (the 324 lineage for 1.2 to 4.0.5, the 360 one for 5.0.5, the Palm, iOS and
Android), so °C chosen at home's 72.0°F reads "22.0°C" in 3.0.1 and "20.0°C" in 5.0.5.

## The reports' numbers: temperature and gravity in every report (October 2026)

Every report of the originals that prints a temperature or a gravity was found and the code that fills it read
(`node tools/temp-check.js` asserts it for every version and language). In every version the report is filled with **the
panel's own arithmetic**: the message holds r = g × 100 ÷ home g (truncated: the signed long divide) and T = the star's
temperature less your home's plus 720, tenths of a degree Fahrenheit, and the report formatter prints "%d.%2.2dG" with
(r / 100, r mod 100) and the temperature the way the panel does. So a report reads "Gravity: 1.23G. Temp: 72.5°F", not
"Temp: 72°", and with a °C chosen (or the version's own Celsius box) the same formula as the panel's.

| Version | Report template(s) with a temperature or gravity | Filled by | Arithmetic | Remake before → now |
|---|---|---|---|---|
| 1.2 / 1.2F (Mac) | STR# 1000.32 "…Gravité: %d,%2.2dG. Température: %d,%1.1d°C…" (no English or other 1.2) | `ExploreStar @a3b4c` (message 0x407: r by `LDIV`, then C = (T + 720 − home − 324) × 5 ÷ 9, `LDIV` by 9); `GetReportString` prints C ÷ 10, \|C\| mod 10 | (T − 324) × 5 ÷ 9 truncated, only °C (home's 72.0 → 22.0) | whole degrees, "Temp: 58°C" → "58,7°C" |
| 2.0 Windows 3.1 | string 703 "…Gravity: %d.%2.2dG. Temp: %d.%1.1d°F. Metal: %s." | `FUN_1040_34e9` @1040:34e9 (message 0x407: r = `FUN_1000_11ac(g × 100, home g)`, T = star +0x3a + (0x2d0 − home +0x28)); `FUN_10c0_0784` case 0x407 prints r / 100, r % 100, T / 10, \|T\| % 10 | none: °F, T as it is | "Temp: 72°." → "72.5°F" |
| 2.0 DOS (English) | string 703 (the DOS font's 0xa1 for the degree) | the same code in `DOSHO.EXE` (`FUN_1000_4264` with r / 100, r % 100, T / 10, \|T\| % 10) | as Windows | as Windows |
| 2.0.1 Mac | STR# 1000 703 | `ExploreStar @a32d8` (T = t + 720 − home, r by `LDIV`); `GetReportString` @1309f0 prints T ÷ 10 (`divs`), \|T\| mod 10 | as Windows | as Windows |
| 2.0 German (DOS; the remake's Mac 2.0.1 German) | HO.PRS 703 "…Schwerkraft: %d,%2.2dG. Temp: %d,%1.1d°C…" | `DOSHO.EXE` German, the report formatter (the overlay at file offset 0x74e82, case 0x407 at 0x7503b) | **C = trunc((trunc(T / 10) − 32) × 5 ÷ 9), printed as C and \|C\| mod 10**: the panel's slip ("22,2°C"), settled by the code now (it was LIKELY) | "Temp: 22°C" → "22,2°C" |
| 2.0 French / Turkish / Spanish | 1.2F's 1000.32 (French); iOS's templates (Turkish); the remake's (Spanish) | as the English 2.0's message | French as 1.2F; Turkish the version's °F; Spanish whole °C ("22°C") | as the panel |
| 3.0.1 Mac | STR# 1000.29 "…Gravity: %d.%2.2dG. Temp: %d.%1.1d°F. Metal: %s." | `ExploreStar @a549e` (message 0x405: r = `LDIV(g × 100, home g)`, T = t + 720 − home); `GetReportString` @160b94: r / 100, r % 100, T ÷ 10, \|T\| mod 10 | none (literal °F) | as 2.0 |
| 3.0.1F (French) | STR# 1000.29 "…Température: %d,%1.1d°C…" | `ExploreStar @a5556`, `GetReportString @1612bc` (3.0.1F's code, read) | 1.2's formula, with the comma its report writes and the point its window writes: CONFIRMED | "Température: 101,4°C" (whole degrees before: 101°C) |
| 4.0.5 Windows | string 963 / 964 (a buddy's map) "…Gravity: %d.%2.2dG. Temp: %.*s. Metal: %.*s." | `FUN_00439558` (message 0x408/0x409: r = g × 100 ÷ home g, star t, home t); `FUN_0046ec5a` case 0x408 calls `FUN_0042f742(t, home t)`, the panel's own routine, with the "Temp. in Celsius" box | (T − 324) × 5 ÷ 9 in °C | "72°" → "72.0°F" |
| 4.0.5 Mac | STR# 1000 "Temp: %.*s" (963/964's) | `GetReportString` calls `CreateTempString` (three sites) | as the Windows | as Windows |
| 5.0.5 | Report Window Templates 33 / 34 "…Gravity: %d.%2.2dG. Temp: %s. Metal: %s." | `FUN_10078c80` (r, t, home t; 0x409 yours, 0x40a a buddy's); `FUN_1009c240` prints r / 100, r % 100 and `FUN_1009d520(t, home t, buf, Celsius box)` | **(T − 360) × 5 ÷ 9** in °C | "Temp: 72°" → "72.0°F"; the report with °C chosen agrees with the panel (20.0°C, not 22°C) |
| Palm | tSTL 6003 report 33 / 34 "…Gravity: %lu.%02luG. Temp: %s…" | `FUN_000291dc` (the panel's) for 0x409 / 0x40a | (T − 360) × 5 ÷ 9 | as 5.0.5 |
| iOS, Android | Report Window Templates 33 / 34 | `FUN_100038310` / `CreateTempString` (pair table: the same function) for 0x409 / 0x40a | (T − 360) × 5 ÷ 9; "ºF" | as 5.0.5, "72.0ºF" |
| Amiga 2.1 | string 600 "…Gravity: %ld.%2.2dG. Temp: %ld.%1.1d°C…" | `FUN_0010ddf6` type 31 (docs/amiga-skin.md) | the German slip, point | now from the message's tenths (was the whole degrees) |

The volcano report ("A volcanic eruption at %s has drastically warmed the temperature to %s!", 1.2F's 1000.16, 3.0.1's 1000.17, 5.0.5's
Report Window Templates) is in every version's files but **nothing in any of them sends it** (docs/12-findings.md, 301-findings.md,
original-findings.md): the remake shows none either; the AI homages' own volcano and ice-age reports keep whole degrees (no original
to match). The canned message "I like planets that are 1.00G and 72.0°F." (3.0.1's STR# 1000, 4.0.5's 0x419, 5.0.5's 0x41a) had its tenth
already; it is written by the same token now, so a °C choice uses the version's formula. 4.0.5's Windows string 724 "%d.%1.1dG %d°"
has no use that was found.

In the remake the rules keep one English line (`HO.tempToken`, `HO.gravToken`: "Gravity: 1.23G. Temp: 72.5°F" or "-0.5°F", the sign
the programs lose) and `HO.say` writes the temperature the way the version and language print it (`HO.reportTemp`: the unit as
released, the player's choice or the version's own Celsius box, the decimal sign, the slip). The reports follow the same unit as
the panel and the lists (`HO.tempUnit`).

## The explored-stars lists: columns, order and headings in every version (October 2026)

The page shows these (`openExploredList` in `js/skins/classic/ui.js`, every skin built on it; the Amiga's own window is `openStarListAm`;
`node tools/temp-check.js` asserts the fields, their order and the columns for every skin and version). Each original draws a row as **separate fields**: name, temperature, gravity, metal, then Own / Explored /
Enemy. None writes the temperature and gravity as one text with two spaces between (the remake did). Temperature first, then gravity, in
every version.

| Version | Where read | Row | Headings | Order |
|---|---|---|---|---|
| 1.2 (Mac) | `InitStarsList @120136` fills five fields, `LDEF 1000` (426 bytes: `StringWidth` against the field's width, `DrawString` or `TruncString`, at x = the fields' widths so far) draws them | name 100 px, temperature 75, gravity 75, metal 75, status 75; left-aligned, cut at the column; "No Climate Info." (STR# 1020) is one field 150 px wide, then two empty ones of 35 and 40, so the status is at 325 px either way | none: the window's line "Répertoire des planètes explorées:" (DITL 6040) | nobody's stars by quality, other players' by name and then quality, yours by name (swap sorts) |
| 2.0.1 (Mac) | the same code (`ListExploredStars`, `InitStarsList @120136`) and `LDEF 1000` | as 1.2 | none | as 1.2 |
| 2.0 Windows 3.1 | `FUN_1070_0033` @1070:0033: a list box in the system fixed font, one text line a row: name padded to 8 letters, the temperature to 18, the gravity to 28, the metal to 37 (`FUN_1070_0000`: spaces until `LSTRLEN` reaches the number), then the status; "No Climate Info." in place of the three | one fixed-pitch line (`layout: 'text'`) | none ("List of All Explored Stars:", dialog 17) | as 2.0's `FUN_1020_1a2d` sorts |
| 2.0 DOS | the same function in `DOSHO.EXE` (the DOS font, `FUN_adba_0000` pads) with 11, 23, 32 and 42 | one fixed-pitch line | none | as Windows |
| 3.0.1 (Mac) | `ListExploredStars @140004`, `InitStarsList @140192`, `MakeOneListedStar @14073e` (the same five fields: 100, 75, 75, 75, 75, "No Climate Info." 150 + 35 + 40) | as 1.2 | none; **Sort By** menu (MENU 6040: Metal, Quality, Gravity, Owner), set to Quality (2) when the window opens | the stars with a record from 2000 on, explored or seen owned, not gone nova, by name (a swap sort on `strcmp`), then swap-sorted by the menu: Metal and Quality best first, Gravity lowest first, Owner by the owner's colour (unowned last); a star not explored last |
| 4.0.5 Windows | `FUN_004540a8` (the filter, the name sort and the four sorts of the Sort By box, `+0xc2`), `FUN_0045470f` (the row record: the same five fields), dialog 356 "List of All Explored Stars:" with "Sort By:" and "Go To Star" | as 3.0.1: the star's small picture (bitmap 7000 + its picture number), name, temperature, gravity, metal, left-aligned at 20, 120, 195 and 270 (`FUN_004054be`, the owner draw, read 16 Dec 2026) | none | as 3.0.1; the sort the window opens with is the Preferences' (`+0xc2`), the combo box's choice saved there (`FUN_00405814`); the new game's set-up (`FUN_00409170`) writes 1 to it, Quality counted from 0, so unlike the Mac's the choice goes back to Quality at each new game: built 16 Dec 2026, `rs.exploredList.sortReset` |
| 4.0.5 Mac | `ListExploredStars`, `InitStarsList @1001a2`, `MakeOneListedStar @1005d0` (`docs/405-windows.md`: DITL 6040) | as 3.0.1: the icon (20), name, temperature, gravity, metal; no status (the classic page's 4.0.5 list had the status column until 16 Dec 2026) | none; Sort By (`+0x8e` of the preferences, the program's `'Stup'` 1000 at first: 2, Quality; the choice written back, read 16 Dec 2026) | as 3.0.1 |
| 5.0.5 | `LExplStarsDataBrowser` (`FUN_100bba70`-`FUN_100bcd30`): `FUN_100bbbd0` adds the columns, `FUN_100bc070` the cells, `FUN_100bc5b0` draws the picture; `FUN_100bbf50` adds the stars with a record from 2000 on; PPob 145, 640 x 360; the sort is the preferences' (+0x2c0 / +0x2c4, `FUN_100bbde0`), 0x2712 (Quality) and 2 (decreasing) at first, saved back by `FUN_100bba70` (read 16 Dec 2026) | Star (the planet's picture), Name, Quality, Temp, Gravity, Metal, Info Date: widths 60, 50-100, 60, 60-80, 60-65, 60-65 and 50-75, rows 50 px high; Quality is the rating `FUN_10072100` times 0.5 in "%2.1f" (-0.5 for none), Temp is `FUN_1009d520` (the panel's, with the Celsius box), Gravity "%d.%2.2dG", Metal `FUN_100552e0`'s thousands, Info Date the year of your record or "Current" | **Star, Name, Quality, Temp, Gravity, Metal, Info Date** (strings in the program's data, read), a click sorts by the column | the saved sort (`+0x2c0`, `+0x2c4`), first value not found: Quality, best first (LIKELY); OK only, no Go To Star |
| Amiga 2.1 | the row function @12393a (`FUN_001239ac`, `FUN_00123294`): one string, name padded to 10 characters, the temperature piece to 8, the gravity to 9, the metal to 9 (`FUN_00123844`, `FUN_001238ae`: in pixels, spaces of 8 and thinner ones), the whole to 40, then the status | name 80 px, temperature 64, gravity 72, metal 72, status at 320 | none | nobody's, other players', yours |
| Palm, iOS, Android | no list of explored stars was found in the program (docs/palm-findings.md, ios-findings.md, coverage-*.md name none) | the remake's own table (the Galaxy menu's "List explored stars…"), temperature before gravity as in every original | the remake's own | by name |

Changed in the remake: 1.2, 2.0 (every platform), 3.0.1 and 4.0.5 show the five fields in the pixel columns (Mac, Windows 4.0.5) or the fixed-pitch
line (2.0 Windows, DOS: `rs.exploredList.cols`); 3.0.1 and 4.0.5 have the Sort By menu and their own order (they had 2.0's list before);
5.0.5 has the headed table (it had the remake's six-column table with Population and Owner, which no original has); the Amiga's gravity column is
72 px wide (60 before). Not changed: the owner's colour order (the
remake's players have no colour number: the order of their numbers stands in), which the originals' lists took from the player table.

## Changes to the shared code

`js/engine.js` has these optional hooks; the other rulesets' test games are byte for byte
the same:

- `rs.arrivalSays(G, p, fleet, star)`: when a fleet's owner is told it has arrived.
- `rs.femaleComputers` may be a number: the chance that a computer is a woman.
- `rs.economyForAll`: the turn's first pass runs for out players too (full pass).
- `mergeFleets` passes both fleets' fuel to `rs.organized` (full pass).

`js/ai-12.js` takes the attack rating from the ruleset (`rs.shipPower`) and registers
itself for the DOS 2.0 ruleset too; in the full pass it also asks the ruleset whether a
colony is still being terraformed (`rs.terraLeft`), lets it write the bars
(`rs.setColonyBars`) and takes the planning year from it (`rs.aiYear`). The 1.2 pieces that
turned out to be 2.0's (battle estimates and reports, the end of the game, the new-year
message, ship names, colony order) moved from `js/rules-12.js` into `js/rules-dos.js`, which
1.2 builds on.

In the full pass the 2.0 turn got its own routines in `js/rules-dos.js` (`economy20`,
`terraMine20`, `restoreBars20`, `research20`, `pass2_20`, `income20`, `colonize20`,
`settle20`, `giveShare20`, `removeColony20`, `battle20`, `fleetArrives20`, `replan20`,
`organized20` …). 1.2 has the same routines in its code, read there afterwards, and its
ruleset now plays this turn too (all but `organized20`, which 1.2 does its own way; see
`docs/12-findings.md`, "The turn, read in 1.2's code"). The older versions kept for it
(`base12`) are no longer used.

## The DOS skin

The DOS skin is the classic skin's page with the DOS game's art, sounds and colours.
`js/skins/dos/ui.js` sets `window.HOTHEME`, which tells `js/skins/classic/ui.js` which
pictures and sounds to swap in. It works with every ruleset. Anything the DOS game has
no picture for is drawn with the classic art; that covers:

- novas;
- the Original rules' extra ship types;
- the fleet markers (2.0 draws icon `i3114` at a planet where you have ships, a white ring
  round it for satellites, and nothing for fleets in flight: `FUN_1068_0288`,
  `FUN_1088_0fb5`);
- most message pictures.

The rows below say what 2.0 itself does (from `WINHO.EXE`). Where that differs from what
the skin drew at the time, the row says so. (History: the skin has been rebuilt since, `docs/dos20-findings.md` and `docs/status-win31.md`, both audits 0 gaps.)

### Planets and faces

| What | Pictures | Status |
|---|---|---|
| Your planets | `i1000` paying its way; `i1001` losing money but its gravity is livable; `i1002` hostile gravity with 100 or more metal left (a mining colony); `i1003` hostile and mined out. `i1500`– with a woman's hat | CONFIRMED (`FUN_1040_31c3`); the skin uses its own guesses |
| Explored empty planets | `i1004` livable gravity (2.56 times home's or less); `i1005` hostile with 100 or more metal; `i1006` hostile with less. Temperature plays no part | CONFIRMED (`FUN_1040_31c3`); the skin picks by its own planet classes |
| Unexplored, fleet on the way, battle seen | `i1007`, `i1008`, `i1009` | CONFIRMED (`FUN_1040_31c3`) |
| Other players' planets | `i2000`+face (`i2500`+ for women); the DOS game has 20 faces | CONFIRMED (pictures) |

### Ships

Ships are built from three parts side by side, flying right:

- an engine (`d12100`–`12123`), chosen by range plus speed;
- a hull, chosen by shields: 2.0 uses `d12199` + (Shields − 1), up to `d12224`, one lower
  than the skin's `d12200` + (Shields − 1); colony ships use the passenger pod (`d12250`)
  instead;
- a nose (`d12350`–`12379`), chosen by weapons.

A satellite is a single picture (`d12401`–`12426`), chosen by weapons. Smaller copies
start 500 higher (`d12600`–); battles use them, mirrored for the side facing left. Two
hidden three-part ships, `d12251`–`12253` (Weapons and Shields 12, Range 9–11) and
`d12254`–`12256` (Weapons and Shields 15, Range 12–14), replace the usual parts; `d12257`
is the empty slot. All of this is **CONFIRMED** (`FUN_10f0_0066`); the skin doesn't draw
the hidden ships yet.

### Other art

- The title screen is `d998` (top) and `d999` (bottom).
- The won and lost pictures are `d5040` and `d5050`.
- The green ring round the selected planet is `d500` (`d501` at the smaller zoom).
- The message pictures are `i3100`–`3104` (tech reached), `i3111` (new year), `i3112`
  (money warnings), `i3113` (scrapping and battle metal), `i3114` (ships built, arrived,
  stopped, out of range) and `i3115`/`3116` (the two credit lines); battle and chat
  messages show the other player's face, and everything else your own `i1000`. This is
  **CONFIRMED** (`FUN_10c0_0b3b`). `i3000`–`3002` are not message pictures but the
  "I like" / "I don't like" / "I own" buttons of the Send Message window. The skin still
  matches them to the Mac's message pictures by meaning.

### Sounds

The DOS game numbers its sounds the same way as the Mac game:

| Sound | What it is |
|---|---|
| 2000 / 2001 | good / bad news |
| 3000–3003 | battle |
| 4000 / 4001 | fleet stays / goes |
| 5000 | message sent |
| 6000–6002 | exploring |

Those replace the Mac sounds with the same numbers. 1000 is a click and the default for
messages, and 7000 plays at the end of a turn (**CONFIRMED**, `FUN_1100_03c9`,
`FUN_1050_1216`: the Windows program's; the DOS program, recorded 20 Dec 2026, ends a turn in silence, plays nothing for the report
the bubble opens with and no click of its own on `--more--`, and the DOS look does the same: `docs/dos20-findings.md`, item 3). 2000 goes with tech levels, a new year, a profitable colony, a new
colony and winning; 2001 with a destroyed colony (report 1009) and losing the game; the battle results 1033–1035 play nothing; 3002 also with a colony
that isn't getting enough money (`FUN_10c0_0c50`). The DOS game has no other sounds, so
the skin is otherwise silent.

### Look

The skin is styled like Windows 3.1: grey bevelled panels and buttons, navy title bars and
a teal End Turn button, after the DOS game's `d5000` button picture.

## Built later (October 2026)

- **You Won** (CONFIRMED, October 2026): the winner's report opens, in Windows 3.1, alert
  5040 (type 32513), "Congratulations!  You have conquered the galaxy!" and OK; in DOS the
  box "YouWonDlgBox" (strings next to "YouLostDlgBox" in the unpacked DOSHO.EXE),
  "Congratulations!" / "You have conquered" / "the galaxy!" on three lines with the won
  picture `d5040` and an OK button (see You Lost, below); then Name a Star. German: "Glückwunsch! / Sie
  haben die / Galaxis erobert!". Mac 2.0.1, 3.0.1 and 1.2: ALRT/DITL 5040 "YOU WON!"
  (5041 on fewer than 16 colours), "Congratulations! You have conquered the galaxy!" over
  PICT 3030 (3530) and OK; 1.2F "Bravo, vous venez de conquérir la Galaxie!" (5041
  "galaxie"); 3.0.1's `DoMessageAction` @161e44 on report 0x42c: the alert, `NameAStar`,
  `AddToHall(1000)`, `MarkEndGameDone`. Built: `rs.youWon`. **The Amiga** has none: 626
  "Glückwunsch! Sie haben das Spiel gewonnen." is the report only (633-634 are the
  battle's, 740 the Spielervergleich's). The Amiga skin says `youWon: false`.
- **You Lost** (CONFIRMED, October 2026): the dying player's own "You have just been
  eliminated from the game." (report 0x41f) opens the program's loss box. Windows 3.1
  (`FUN_10c0_12de`, its jump table @10c0:13a2, @10c0:1392): alert 5050 (resource type
  32513), "Unfortunately, you have been eliminated from the game..." and one button, "&Oh
  Well..."; the win's is 5040, then Name a Star. DOS (`FUN_b717_1743` in the unpacked
  DOSHO.EXE): box 5050, "YouLostDlgBox", "Unfortunately, / you have been / eliminated from
  / the game..." on four lines, with the lost picture `d5050`. **The button** (CONFIRMED 7 Dec 2026): the boxes' dialog
  templates in the unpacked DOSHO.EXE (read with the private repo's `audit/dos-2.0.1/tools/tparse.py`) are, in cells,
  YouWonDlgBox 21 x 20: the picture at (0,0) 19 x 11, the text at (1,11) 18 x 3, and a button "   ~OK   " (class 9, id 1)
  at (5,15), 8 wide; YouLostDlgBox 21 x 21: the same, the text 18 x 4 and the button at (5,16). The dos skin's `youWonDos`
  draws them so. (The news routine `b000:88b3` opens box 5040 on report 0x421 and 5050 on 0x41f. The far calls into the
  overlays in `tools/decompile/dos-flat.py`'s image point at the wrong segments: it adds 0x1000 to an overlay's fixup words,
  which are selectors into the segment table at linear 0x4d6d0; the private `audit/dos-2.0.1/tools/ovfix.py` writes the
  image with them resolved.) The German DOS's box: "Leider wurden / Sie aus
  dem / Spiel eliminiert. / Schade...". Mac 2.0.1 (`DoMessageAction` @131538, @131648):
  `Alert(5050)` (5051 on fewer than 16 colours), "Unfortunately, you have been eliminated
  from the game…" over PICT 3040 and "Oh, well…". Built: `rs.youLost` (the dos skin's box;
  its Windows 3.1 look the Windows alert; mac2 and mac2c the Mac's); French: 1.2F's alert.
  The Amiga 2.0 has none: its words (`texte.pff`) have no such line, only the report
  ("Sie werden aus dem Spiel gelöscht.") and the players' comparison's "Sie haben das
  Spiel im Jahre %ld verloren!"; the amiga skin opens nothing (`T.youLost = false`).

- **Send Message** (built, October 2026; Mac 2.0.1 `SendMessage` @120f42 and
  `SetCellsTo*`, the same window as `SENDMESSAGEDLGPROC`): to whom, I Like / I Don't Like /
  I Own, Planet or Player, which one; codes 0x40c-0x410, ten a turn, reported in pass 2
  (reports 1036-1050, she 1041-1045) with a true "I own" marking the star (`rs.cannedChat`).
  Read 6 Dec 2026 in DOS 2.0.1 (a000:ecba I Own, a000:ee3c a planet; WINHO.EXE's 1070:0fe1 and 113a are
  the same): a star's cell holds the star's own picture word (the map's look) and its name; I Own lists
  the colony slots in order, a planet the chosen star then the nearest (ties by name). With more than 20
  colonies I Own's search past the 20th writes the selected star one cell past the choices (0x75c4 + 20 x
  24), into the chosen list's "To" cell (0x77a4): the remake's DOS look keeps that, as its Windows look does.
