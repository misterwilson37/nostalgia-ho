# How Spaceward Ho! grew

Spaceward Ho! changed a great deal between 1992 and 2003 (and was ported to the iPhone in
2012). This file goes through the
versions the remake has, in order, and says what each one is and what it added, removed
or changed. It is written one version at a time, from the code of each (the findings
files and coverage files cited); anything not read in the code is marked INFERRED.

| Version | Year | Platform | Remake ruleset |
|---|---|---|---|
| 1.2F | 1992 | Mac (68k), French edition | `js/rules-12.js` |
| 2.0.1 | 1992 | Mac (68k), black and white and colour | `js/rules-mac20.js` |
| 2.0 | 1993 | DOS and Windows 3.1 | `js/rules-dos.js` |
| 3.0.1 | 1993 | Mac (68k), in colour and black and white | `js/rules-301.js` |
| 4.0.5 | 1996 | Windows 95 | `js/rules-405.js` |
| 4.0.5 | 1997 | Mac (68k and PowerPC) | `js/rules-mac405.js` |
| 5.0.5 | 2003 | Mac OS 9 / X (PowerPC) | `js/rules-original.js` |
| 5 for Palm OS | 2003 | Palm (68k), a port of 5.0 | `js/rules-palm.js` |
| 1.2.9 for iOS | 2012 (1.2.9: 31 August 2017) | iPhone and iPad (arm64), a port of 5.0 | `js/rules-ios.js` |
| 1.2.8 for Android | 2015 (build of 16 February) | Android 4.0 and later (ARM), the iOS game built with Apportable | `js/rules-android.js` |

### Versions and editions

A version could come out for several computers at once, each an *edition*: a build of
the same game by its own programmers, whose code can differ in a few places. The remake
plays each edition it has read as its own ruleset, grouped by version (`rs.family`,
`rs.edition`; the New Game window's Version and Edition menus, `HO.families()` and
`HO.editions(family)` in `js/engine.js`):

| Version (`family`) | Edition | Build | Year | Ruleset |
|---|---|---|---|---|
| 1.2 | Mac (French) | 1.2F | 1992 | `12` |
| 2.0 | Mac | 2.0.1 | 1992 | `mac20` |
| 2.0 | DOS and Windows 3.1 | 2.0.1 (Windows), its DOS port | 1993 | `dos` |
| 3.0 | Mac | 3.0.1 | 1993 | `301` |
| 4.0 | Mac | 4.0.5 | 1997 | `mac405` |
| 4.0 | Windows 95 | 4.0.5 | 1996 | `405` |
| 5 | Mac | 5.0.5 | 2003 | `original` |
| 5 | Palm OS | 5 (1.0.4) | 2003 | `palm` |
| 5 | iOS | 1.2.9 | 2017 | `ios` |
| 5 | Android | 1.2.8 | 2015 | `android` |

The Amiga 2.0 (German, 1994) is the DOS game's rules with its own art, so it is a skin of
the `dos` ruleset, not an edition of its own. Where two editions of a version differ,
each version's section below says how ("The Mac 2.0.1 edition", "The Mac 4.0.5
edition"); the version's own sections describe the edition read first (DOS and
Windows 2.0, Windows 95 4.0.5).

---

## Mac 1.2 (1992)

Delta Tao's own account of the versions (the Spaceward Ho! 5 manual, 'Changes From Previous Versions', <https://www.deltatao.com/ho/ho/changes.html>) starts at "Version 1 to 2", quoted at the top of the 2.0 section. 1.2 has no entry of its own; what that list says about 1.2 is in "What Delta Tao said vs what the code shows" at the end of this file.

### What it is

1.2F is the French edition of the Mac game (Delta Tao, published by Upgrade Editions,
Paris). It is not an older engine than 2.0 but **a cut-down pre-release of 2.0**: an
error box calls it "a development version of Spaceward Ho! 2.0", the about box says
"Pre-Release Version 2.0b1", and its routines and report list are 2.0's, line for line.
Its credits read "Spaceward Ho! Version 1.2 by Peter Commons. Artwork by Howard Vives."
Everything below is from its own code (`docs/12-findings.md`, `docs/coverage-12.md`).

### Rules

| Area | 1.2 |
|---|---|
| Money | one pool, divided every turn by per-mille shares: one per colony, one for Technology, one kept as Savings, used as they stand (and by thousands once the pool passes $2,000,000). No borrowing, no debt, no "Dip into savings". Kept money earns 10 × √(kept + refunds). A new colony's share is taken from the others; a lost colony's goes to Savings |
| Colonies | each pays for itself from its own share; a losing colony whose share can't cover the loss loses people, and is abandoned at none. Each colony splits its money between terraforming, mining and ships; a finished part's share passes to the others |
| Planets | growth and income as later versions (income uses the log of the whole square root of the population); maximum population 500,000 − 12 × hostility |
| Terraforming | the first $5,000 goes into the planet, then √(money / 2) tenths of a degree a turn |
| Mining | 15 × √money metal |
| Research | √(money ÷ 120 for Range, 150 Speed, Weapons, Shields, 200 Mini) × a random 60–140 % each turn; Range costs L², the others (L+6)², (L+2)², (L+7)²; five technologies, no Radical |
| Ships | four classes: Scout, Fighter, Colony Ship, Satellite; 20 designs; cost (R+10)(V+15)(W+13)(S+13) ÷ 30.6; a design's first ship costs a prototype premium (humans only) |
| Shipbuilding | three queue slots at each colony, paid from its ship share; a ship that can't be finished is part-paid |
| Fleets | a fleet is one design; routes through your own colonies, planned again at every stop |
| Battles | the colony's owner holds the star; each other player fights the holder in turn, one duel each, with its own reports. Fastest ships fire first; one target per side (colony ships, then satellites, then a random group, then the planet); a hit table ("WPNRAT"); no luck, no stances |
| Events | none: no novas, revolts or volcanoes (their text is in the program, unused) |
| Diplomacy | none: no alliances, no messages between players, no gifts or surrender |
| End of the game | a player with no colonies is "dying" for a turn, then out (colony ships don't save them); from 2010 the last player standing wins. An out player's fleets stay and still fight |

### Computer players

One computer, at Average. Its turn (`DoComputerTurn`) keeps a map of what it knows
(star classes and battle estimates), lists up to 50 wants by priority (research, colony
support, mining, finishing queued ships, exploring, attacking, colonizing,
terraforming, satellites) and works down the list, queueing ships like a human. Its
personality has ranges for research, income per colony, defence, domination margins,
aggressiveness and desire for metal. 2.0 kept this computer turn almost unchanged.

### Options and galaxy

There is **no New Game window**: the program asks only for the galaxy file's name, and
every galaxy is a Small (21–32 stars), Dense Circle with one Average computer; every
human starts at Normal skill ($30,000, 5,000 metal, 500,000 people). The galaxy
generator underneath already has 2.0's five styles and sizes. Up to 19 humans may join
the file in 2000, each with a password. Every player is a man (no women's faces or
names); the computer and ship names are French.

### Interface

Menus: File (New, Open, Save, End Turn), Edit, Options (battle speed, show messages,
watch battles, spending alert, sound), Ships (existing designs, new design, fleet
status, organize ships of a design, build ships at a planet, scrap fleet, review
battle), Galaxy (explored planets, zoom, Fix Spending), Windows (Technology, Reports).
Temperatures are shown in °C.

### Art and sound

Black-and-white and colour icons (`ICN#`, `icl8`): planets by state, a face per player
(2000 + face), report pictures; 13 sounds (good and bad news, exploring good / middling
/ bad, battle). Ships are drawn from parts.

---

## DOS / Windows 3.1 2.0 (1993)

> **Delta Tao: "Version 1 to 2"**
>
> We incorporated the planet, budget, and fleet windows into the map window and moved them to the left to save screen space. We added message passing and communication. We went to full color for the ships and planets. The computer strategies were rewritten from the ground up. The "slow game" option was removed; games are now between the old slow and fast speeds. We went to a log scale spending window to allow for better resolution at the lower spending levels.
>
> We made the computer players name their ships and fleets (and themselves) the same way people do. We added a "master player" (Game Administrator) who can force an update to the next turn in a multi-player game. We got rid of the timed turn features, since we couldn't adjust for people with different clock settings. We changed the cost of the Technologies to balance out the game, and we made Speed affect combat. We made printing work.
>
> — From Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions' (<https://www.deltatao.com/ho/ho/changes.html>).

Delta Tao's "1" is the Mac 1.0-1.1.2 line, which the remake hasn't got. 1.2 is numbered after it but built as a 2.0 pre-release, and already has most of this list (see the table at the end).

How each of these claims compares with the code: "What Delta Tao said vs what the code shows", at the end of this file.

### What it is

2.0 is the game 1.2 was a pre-release of. The Windows 3.1 edition (`WINHO.EXE`, 1992,
Windows programming by Steven Ohmert at Presage) came first; the DOS edition (1993, Ed
Murphy at Presage, for New World Computing) is a port of it, with the same art, sounds,
tables and turn code. Its credits read "Spaceward Ho! Version 2.0.1 by Peter Commons.
Artwork by Howard Vives." Everything below is from the code of both programs
(`docs/coverage-20.md`, `docs/dos-findings.md`; 1.2: `docs/coverage-12.md`,
`docs/12-findings.md`).

### Rules: what stayed

The turn is 1.2's, routine by routine and constant by constant: one money pool divided
by per-mille shares; colonies paying for themselves from their own share; the three bars
per colony and `RestoreStarsBars` (`FUN_1040_269d` = `@a24e2`); terraforming (√(money/2)
tenths of a degree), mining (15 × √money); research (√(money ÷ 120/150/150/150/200) ×
60-140 %, Range costing L²); the three-slot ship queues; costs with 30.6 and 4.445;
routes through your colonies planned again at every stop; colonizing at the end of any
turn; battles as duels with the colony's owner, the WPNRAT hit table and a pair of
reports a duel; the dying-then-out rule and the last player standing from 2010. So is the
money arithmetic: shares used as they stand, not divided by their total, and worked out
by thousands once the pool passes $2,000,000; a lost colony's share going to Savings,
with its colony ships there loaded (`DecolonizeStar @a3fd4`); a new colony's share taken
from the others in proportion, never below a losing colony's need (`GiveBarPercent
@c139c` = `FUN_1010_16f2`); both passes of the turn run for players who are out; and the
year moved on before the computers plan. The galaxy generator is 1.2's too, with the
same sine tables.

### Rules: what changed

| Area | 1.2 | 2.0 |
|---|---|---|
| New game | no New Game window: every galaxy a Small, Dense Circle with one Average computer, every human at Normal skill (`CreateGalaxy @e0004`, `CreateNewPlayer @101972`) | the Create Galaxy window: five sizes, five shapes, Dense or Sparse, the computers' IQ (Dumb, Average, Smart) and 0 to 19 computers (CREATEGALAXYDLGPROC); each human picks a skill, Novice to Expert, and a gender (NEWPLAYERDLGPROC). The skill table and the computers' IQ branches were already in 1.2's code, unreachable |
| Women | every player a man | women's faces and names; each computer a woman half the time (`FUN_1050_1ec9`) |
| Novas | the code is there, gated by a style bit that is never set (`CheckForSupernova @a2640`) | gone: the turn has no nova step (`FUN_1040_0038`) |
| Messages between players | French text but no command | the Send Message window: "I like", "I don't like" or "I own" a planet or a player, ten a turn; a true "I own" shows the star as the sender's on the receiver's map (SENDMESSAGEDLGPROC, `FUN_1040_0038` @1040:062f) |
| Organize Fleets | every fleet of the design at the star gets the least fuel used; the older records keep their orders (`OrganizeFleets @113896`) | every such fleet gets the average fuel used (counted up to 11 fleets) and loses its orders (ORGFLEETSDLGPROC) |
| Dragging a budget bar | the others move in proportion with no floor (`DoHBarClick @c1002` sets every floor to 0) | a losing colony's share doesn't go below what it needs (`FUN_1010_0a7a` with `FUN_1010_218e`) |
| The computers' attack rating | worked out in 32 bits (`CalcShipPower @114e10`) | the second term in 16 bits, so it wraps from about Weapons 4 (`FUN_10f0_05e9`) |
| A colony wiped out by meteors | a blank report (1059, no text) | report 1009, "%s destroyed your colony at %s.", with a stray player's name |
| Temperatures | °C | °F |
| Names | French computer and ship names; the star list plus "Tiber" | English names (Alex … Walter, Andrea … Anne; Needle, Killer, Spreader, Defender …); 190 star names plus those winners add to a names file |

### Computer players

The same 36 routines as 1.2's `DoComputerTurn`, in the same order, with the same
constants (segment 1020). What changed is around them: there can be up to 19 computers
instead of one; their IQ can be Dumb, Average or Smart, so 1.2's unreachable Dumb and
Smart branches now play (Smart: aggressiveness 10, a free look at the stars within 9 ly
on the first turn, other computers' stars scored at a quarter); a computer is a woman half
the time; and the attack rating they compare wraps in 16 bits. A human can hand their
turn to the computer (Auto Play, AUTOPLAYDLGPROC).

### Interface

A Windows 3.1 program: a map window with floating windows for the budget, the
technology, the reports and the selected planet (`Show/Hide Floating Windows`), the
planet's three bars and the budget dragged with the mouse (`FUN_1010_04a7`,
`FUN_1010_155c`), fleets dragged on the map with the route drawn as you go
(`FUN_1080_09e5`). Windows: Ship Types (rename, mark for scrapping), New Type, Build Ships
at a planet, Fleets (mark for scrapping), Organize Ships, Explored Planets, Review Battle,
Compare Players (rankings from 2010, new in 2.0), Send Message (new), the players' skills,
Name a Star for the winner, Game Info, Auto Play, poll speed and battle speed; Fix
Spending in the budget window; printing the map (segment 10b0). Several humans join the game file
in 2000 with passwords, as in 1.2, and can play from different machines: the game waits
for everyone or lets a player force the turn (boxes 3070, 3210, 3230).

### Art and sound

The DOS and Windows editions share 392 of their 394 pictures (planets by state, faces,
ship parts drawn by Range + Speed, Shields and Weapons, with hidden ships at 12/12 and
15/15, report pictures) and the same 14 sounds; see `docs/dos-findings.md`, "The DOS
skin".

### The Mac 2.0.1 edition

Delta Tao's own Mac build of 2.0.1 (1992; `js/rules-mac20.js`) is the same game, routine
for routine, read with its MacsBug names (`docs/dos-findings.md`, "Mac 2.0.1: the same
version, with routine names"; `docs/coverage-20.md`). Its turn, battles, set-up, galaxy,
computers, report texts, name lists, sounds and pictures by report are the Windows
program's. Where its code differs (dos-findings, "Mac 2.0.1 differs"):

- **Organize Fleets** keeps 1.2's rule: every fleet of the design at the star gets the
  least fuel used among them, and their orders are left alone (`OrganizeFleets`
  @1137e6). The Windows port's dialog gives the average (counted over at most 11
  fleets) and clears the orders. So the change listed under "Rules: what changed" is
  the Windows port's, not 2.0's.
- **The computers' attack rating** is worked out in 32 bits (`CalcShipCosts`
  @114c9a-114d1a), as 1.2's, so it never wraps; the 16-bit wrap is the Windows build's.
- **The meteor report's stale name**: the same reused record, but for a player number
  outside 0-19 the Mac reads past the game's header without a fault and prints whatever
  is there (the remake names no one, as for Windows).
- The report records are 0x32 bytes (Windows 0x31), the losing colony's least share is
  in floating point (`ComputeMinPercent` @c22b2): neither changes play.
- Interface: a **Force End Turn** command (`ForceEndTurn` @122382, Windows forces the
  turn from the End Turn box), the system beep as the default sound (Windows: a click),
  13 sounds 2000-7000 named in the resource fork, black-and-white and colour pictures.

Its unofficial patch, 2.0.1.1, fixes the meteor report, the computers' colony bars and
the old fighters' Range; Organize Ships' 11 and the 16-bit attack rating are Windows
slips and not in its list (`docs/fixes.md`, "Mac 2.0.1").

### The release notes (Mac 2.0 and 2.0.1)

Two texts came with the Mac 2.0.1 disks besides Delta Tao's later list above: the **2.0
Release Notes** ("The comments are mostly directed at people who owned version 1 to
describe what's new, but they also include some things not yet mentioned in the
manual") and **Changes for version 2.0.1** ("--Joe and Peter"), with a note for PowerBook
owners. What they say, against the code:

| The release notes say | What the code shows |
|---|---|
| Full colour, read from a second file, "TheHo Color Picts", which must sit beside the program under that name | Confirmed: the Mac 2.0.1 program reads its colour pictures from that file (it is on the disks); 1.2 already had colour, from "TheHo F CPicts" (1.2 above) |
| The alerts at each new turn became "Event Messages" in the map's bottom left corner; the Report Window keeps the last 50 or so; clicking a message goes to its star and does its action (such as reviewing the battle); when all are clicked, an End Turn button appears | Interface; the remake's message cards follow this |
| An "overspending warnings" option in the Options menu; overspending goes into savings, "which even gets interest" | Confirmed: money not spent stays in the pool and earns 10 × √(kept + refunds) (2.0 rules, above); 1.2's Options menu already has the spending alert |
| "Fix Spending" (command-F, Galaxy menu) caps spending to just pay for everything, including the ships queued | Confirmed: `ComputeMaxPercent` @c2046 counts the loss, terraforming to the end, all the metal mined and the queue; each use fixes one colony (`FixNextSpendingBar` @c1b48); played (`rs.fixSpending`) |
| One fleet holds one ship type; Organize Fleets organizes the ships of the selected fleet's type at the selected star; the Build Ships dialog is new | Confirmed: a fleet record holds one design (`FUN_1068_0000`, Mac `NewFleet` @110004); Organize Fleets (`OrganizeFleets` @1137e6, ORGFLEETSDLGPROC); the three-slot ship queues. 1.2 has all three |
| Tab selects the next fleet; double-clicking your star opens Build Ships, someone else's Review Battle | Interface (Mac `TabThroughFleets` @c68a6) |
| Auto Play in the Options menu, "Don't count on it to be real smart" | Confirmed: a human's turn played by the computers' own routine (AUTOPLAYDLGPROC; Mac `ChangeAutoPlay` @1014f2, `doAutoPlayDialog` @12243c) |
| Battle speed, and animation that can be turned off | Interface |
| Send Message (Galaxy menu); the computers ignore messages, but "when you send them an 'I own' message, though, they WILL know you are there" | Confirmed: a true "I own" marks the star as the sender's on the receiver's map, a computer's too (`FUN_1040_0038` @1040:062f); the computers' turn reads no messages |
| The computers learn your name and how you name your ships; throw away "Spaceward Ho! prefs" to make them forget | Confirmed: the humans' names are added to the computers' name list (STR# 1999 in the preferences, `DoGameSolidificationStuff`; Windows `FUN_1040_4028`), and new design names to the ship names (`AddNewTypeNameToPrefs`; Windows `FUN_10e8_0f64`). The remake keeps no such file |
| Dumb computers start as an Expert human, Average as Normal, Smart as a Novice, with a Colony Ship and two Scouts; Dumb explore and terraform slowly, mine fast and research too little | Confirmed for the starts (`FUN_1050_1ec9`; the Novice start has a Colony Ship and two Scouts). How each level plays is in their personalities (the IQ branches, above) |
| "None of the computer players cheat. That is, they aren't privy to any information you don't have" | **Not quite**: a Smart computer knows every star less than 9 ly from home on its first turn, without exploring (`FUN_1020_4a3d` @1020:4a85, dos-findings) |
| The human's skill sets the home planet's metal, money and people, "plus novices and beginners get to start with a couple of ships" | Confirmed: Novice and Beginner start with two Scouts, the Novice also with a Colony Ship (2.0's skill table) |

Changes for version 2.0.1 (a list of 22, each ticked). Most are the interface: the line
drawn when a fleet is dragged beyond its reach in 50 % grey, unprofitable planets'
spending bars grey in black and white, the zoom box, the report window's scrolling,
"locked disk" and "save game failed" messages, the "Compare Players" chart not shown in
2000 or once you have won or lost, typing a star's name to select it, the black-and-white
End Turn button and application icon, a black line on the map window's left edge, the
population shown after a battle whose planet was hit at all, and the spelling in the "Go
to second turn now?" alert. Crashes fixed: the "Pass 2 for player N" freeze, desk
accessories under System 6 without MultiFinder, "unexpectedly quit" on bare-bones
systems. "Half built ships in 'Build Ships' dialog now built from left to right", the
order the queue's slots are paid in (the first slot first, `FUN_1040_1479`). Two are the
computers': "Improved artificial intelligence satellite building strategy" and "Improved
artificial intelligence estimates of enemy satellite strength"; the remake has no 2.0.0
program to compare (not checkable). "Removed a 'secret,' added a different one": an
Easter egg, not found. And:

> TheHo now requires 6.0.5 (to avoid 6.0.2 color qd problem).

So **Mac 2.0.1 needs System 6.0.5 or later** (2.0 itself allowed earlier System 6 releases: INFERRED from the wording). The
added "note to read me on using the Powerbooks as game servers" says a PowerBook keeping
a network game's file must not spin its disk down (set it to 15 minutes in the Portable
control panel), or both machines may crash.


## Mac 3.0.1 (1993)

> **Delta Tao: "Version 2 to 3"**
>
> We made spending based on income, rather than total money supply. We made ships get built the turn you ask for them, instead of the old shipbuilding queue. We allocate money to your planets automatically, so you can't accidentally underspend on them. We added the Graph History chart, so you can see your long-term trends. We added several gratuitous graphics and sounds. We added some new galaxy types.
>
> We also added a bunch of new messages, made the computer players deal with friends and enemies, and made the computers send semi-intelligent messages to everyone. You can now give money and metal to your friends (or enemies), or surrender to them.
>
> — From Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions' (<https://www.deltatao.com/ho/ho/changes.html>).

How each of these claims compares with the code: "What Delta Tao said vs what the code shows", at the end of this file.

### What it is

3.0.1 (Delta Tao, 1993) is a 68k Mac program in black and white or colour (colour came with 2.0) with MPW's
MacsBug names left in, so every routine is named. It is **2.0's game with a new money
model and new events**: its turn is 2.0's two passes, routine for routine, worked out
with 2.0's arithmetic, and the engine of 4.0.5 and 5.0.5 starts here (Ship Savings,
alliances, Radical tech, novas, the 4.0.5 galaxy generator). Everything below is from
the code of both programs (`docs/coverage-301.md`, `docs/301-findings.md`; 2.0:
`docs/coverage-20.md`, `docs/dos-findings.md`).

### Rules: what stayed

The turn (`EndTurn @a0004` against `FUN_1040_0038`): for each player the computer plans,
then the money, terraforming and mining, research and moves; then every battle; then
for each player income, colonizing and exploring. Budget shares per mille, used as they
stand, with the $2,000,000 rule; Savings, Technology and the colonies newest first; a
new colony's share set by redistribution (7,500,000 ÷ the money, when over $20,000), a
lost colony's share going to Savings with its colony ships loaded (`DecolonizeStar
@a5ac0` = `FUN_1040_38c0`); colony bars with −1 for a finished part scaled to 1,000 at
the end of each pass (`RestoreStarsBars @a2e4c` = `FUN_1040_269d`); terraforming
(√(money/2) tenths, the first $5,000 sunk) and mining (15 × √money); income with the log
of the whole square root; 10 colonists a colony ship; meteors from ships scrapped in
hyperspace; routes through your colonies planned again at every stop; battles as duels
with the colony's owner, the WPNRAT hit table (resource `MaTh 1002` "Weapon Ratios"),
groups of one design, colony ships and satellites targeted first, a pair of reports and
a replay per duel, debris a fifth of the metal; the four ship classes, 20 designs and
2.0's design sliders; Skill Levels Novice to Expert with 2.0's starting money, metal
and people; 0 to 19 computers; 1.2's and 2.0's computer players at the core (star
classes, strength estimates, a list of at most 50 actions by priority).

### Rules: what changed

| Area | 2.0 | 3.0.1 |
|---|---|---|
| Money | one pool, never below $0; interest 10 × √(kept money + refunds); colonies paid from their own share (`FUN_1040_27ee`) | Total Money shared out each turn and **Ship Savings**: 10 × √savings interest, debt at 15 %, a borrowing limit of −5 × income; losing colonies paid from this turn's money, then Ship Savings; global warming and a fleet scrapped when even that fails; Dip Into Savings (`DeductInterest @a0e32`, `MaintainKillStars @a10c8`, `DipIntoSavings @f41cc`) |
| A colony's bars | three: Terraform, Mine, Ships; a finished part −1 for good | two: Terraform and Mine; at the end of each turn a part is set done at your temperature or out of metal and set back after global warming, and a colony with both done gives its share away (`SetPlanetDisplayValues @a4b60`) |
| Starting budget | Savings 0, Technology 150, home 850; home bars terraform done, mine 200, ships 800 | Savings 650, Technology 250, home 100; home bars Terraform done, Mine 1,000 (`CreatePlayer @f26a0`, `Stup 1000`) |
| Ships | three-slot queues at each colony paid from its Ships bar; costs (R+10)(V+15)(W+13)(S+13) ÷ 30.6, satellites (W+13)(S+13) × 4.445 | bought at once out of Ship Savings, with a prototype price for a new design; (R+10)(V+15)(W+13)(S+17) ÷ 38.75, satellites 2.381 (W+13)(S+26) (`BuildAShip @132e04`, `CalcShipCosts @134de6`) |
| Research | √(money ÷ divisor) × a random 60–140 % each turn; no Radical; no head start | × 8/10, fixed; Radical tech with six outcomes; a head start of 0–40 into each level (`SpendTechMoney @a1ed2`, `DoSomethingRadical @a5d4e`) |
| Starting tech | exactly 6/2/2/2/0 | the same plus a head start, and a research split by tech (`CreatePlayer`) |
| Battles | no luck; the planet uses its owner's Weapons tech for both Weapons and Shields | luck: −1, 0 or +1 Weapons a side each duel; the planet uses its owner's Weapons and Shields; allies don't fight (`DoBattleStage @e0004`) |
| Novas | none | red stars after 2749 (1 in 100 a turn), supernovas hitting stars within 11 ly, and Armageddon when every human switches it on (`CheckForSupernova @a33cc`, `CheckForArmageddon @a3268`) |
| Diplomacy | Send Message only ("I like", "I don't like", "I own") | alliances (both must want them), gifts of money and metal (3 a turn), surrender to another player, 14 canned messages (10 a turn) (`ConformPlayerAlliances @a2f76`, `DoGiveThingsDlg @1437e0`, `SurrenderIfDesired @a1760`, `DoSurrenders @a482a`) |
| Giving up a colony | no command (only leaving it unfunded) | Abandon, a toggle carried out at End Turn (`DoGalaxyMenu @f3ece`) |
| Underfunded colonies | still grow | don't grow that turn (`MaintainKillStars`) |
| Out of the game | no colonies: dying for a turn, then out (colony ships don't count); out players still play their turn | no colonies and no colony ships: out at once, money, savings and metal to 0, fleets scrapped next turn, no more planning (`DoGameEndStuff @a6d06`, `ScrapFleetsAndTypes @a1ae8`) |
| Winning | the last player standing, from 2010 | from 2010, every player left allied with every other: a lone player at once, an alliance if it holds a turn (`CheckForWinner @a731a`) |
| Organize Ships | the average fuel used (counted up to 11 fleets); orders cleared; new fleets loaded | the most fuel used; orders kept; "built this turn" and "loaded" only if all were (`OrganizeFleets @133d14`) |
| Dragging a budget bar | never below a losing colony's least share | between 0 and 1,000 (`DoHBarClick @d18a0`) |
| Battle reports' sounds | none | none, but 2001 for "destroyed your colony" (`PlayAnnounceSound @16156e`) |
| A colony wiped out by meteors | report 1009 with a stray player's name | "The meteor shower destroyed your colony at %s." (1000.71) |
| Galaxy | five sizes; five shapes (Circle, Random, Ring, Spiral, Grid); Dense or Sparse | 4.0.5's: six styles (Circle, Random, Ring, Spiral, Grid, Cluster), five sizes, Dense or Sparse; Spiral and Cluster laid out in 2010; the map 2 ly from the left; a Circle's last ring evened out (`CreateGalaxy @f0004`) |
| Star names | 190 | 191: 2.0's and "Hope" |
| Ship names | 2.0's lists | 3.0.1's own (STR# 2001–2004), for humans' designs too (`GiveTypeCoolName @95296`) |
| Options | computer IQ Dumb, Average, Smart; 10 years a turn | Dumb, Average, Smart, Diabolical; 10, 20, 30, 50 or 100 years a turn; an Alliances check box (DITL 6080) |

### Computer players

40 routines instead of 36 (segment 9), the old scheme grown up: ships bought at once out
of Ship Savings, keeping a reserve of a few turns' income; designs dropped and drawn up
by an "obsolescence" score (`MaintainShipTypes @94794`, `CalcTypeObsolescence @94bcc`),
old ships scrapped or sent home, stranded fighter fleets asking for a colony; colonies
the income can't support abandoned; a feeling for every player, moved by battles,
messages, gifts and alliances, which decides alliances (with the option on) and whom a
broke computer surrenders to (`MsgReactDetermineAllies @9537e`, `ModifyAlliances
@95dc8`, `ComputeStatus @93fa8`). A fourth level, Diabolical, and among Smart and
Diabolical computers "turtles" and "raiders" with their own personalities
(`SetCompAttrs @f32ec`).

### Interface

A colour Mac program with floating tool windows (map, budget, technology, reports) and
pie and bar controls for the colonies (`BarControl` segment). New windows: Alliances,
Give, Surrender, the canned Send Message, Player Skills, History graph, the Hall of
Fame and Hall of Shame with a difficulty rating, the auto play settings; Dip Into
Savings and Abandon in the Galaxy menu. Kept from 2.0: Compare Players, Explored
Planets, Organize Ships, Review Battle, Fix Spending, naming a star after a win, auto
play, several humans joining the game file with passwords, across a network.

## Windows 95 4.0.5 (1996)

> **Delta Tao: "Version 3 to 4"**
>
> We added many new ship types, including Tankers, Dreadnoughts, Biologicals, and Decoys. We made Satellites twice as strong (and expensive).
>
> We made the game PowerPC native, and added speed improving features such as "only show important messages" and automatic spending fixing.
>
> We made the multi-player game much better. The turn clock made games progress at the right rate, Best-buddies alliances were added, battle luck was made optional, we added a Chat Window and Text Messages. Turns are updated locally now, instead of on the master machine, so network updates are much faster. We allowed players to join games after they've begun.
>
> We improved usability: Several dialogs (especially Build ships) were fixed, help messages were added, and we made the terraforming a slider instead of the old pie chart. And, of course, the graphics and sounds were greatly improved.
>
> We changed the difficulty ratings, and added Master Points and many more statistics.
>
> — From Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions' (<https://www.deltatao.com/ho/ho/changes.html>).

Delta Tao wrote of the Mac 4.0; the remake's 4.0.5 is the Windows 95 program, which plays across platforms with the Mac 4.0.5 and has the same game.

How each of these claims compares with the code: "What Delta Tao said vs what the code shows", at the end of this file.

### What it is

4.0.5 (Delta Tao, 1996) is the Windows 95 program, an MFC application, which plays
across platforms with the Mac 4.0.5. It is **3.0.1's game grown up**: its End Turn is
3.0.1's routine for routine, its battles are 3.0.1's duels and its computer players are
3.0.1's, with new ship classes, Radical tech as a hand of cards, best buddies and much of
the arithmetic 5.0.5 keeps. Everything below is from the code (`docs/coverage-405.md`,
`docs/405-findings.md`; 3.0.1: `docs/coverage-301.md`, `docs/301-findings.md`).

### Rules: what stayed

The turn's two passes and their routines (pass 2 now in two loops); Total Money and
Ship Savings with the $2,000,000 rule, interest, debt at 15 %, the borrowing limit, Dip
Into Savings, global warming; Savings, Technology and colonies newest first; two colony
bars with −1 for done; MaintainKillStars, scrapping, meteors from hyperspace; duels with
the colony's owner, luck, groups of one design, Colony Ships and Satellites targeted
first, debris a fifth of the metal; novas and Armageddon; alliances, gifts (3 a turn),
surrender, 10 canned messages a turn; out with no colonies and no Colony Ships; an
alliance wins if it holds; Skill Levels with 3.0.1's people and income; Dumb to
Diabolical computers; 3.0.1's galaxy generator; Organize Ships.

### Rules: what changed

| Area | 3.0.1 | 4.0.5 |
|---|---|---|
| Ship classes | Scout, Fighter, Colony Ship, Satellite; 20 designs | + Dreadnought (25 shots, × 25 hit points and metal, × 40 price) and Tanker (refuels every fleet at its star), Biologicals and decoys from Radical tech; 30 designs (`FUN_0041a9b4`) |
| Building | as many ships as you can pay for | no more ships a turn at a colony than it has people (`FUN_0044eecd`, `FUN_00462105`) |
| Starting money | income and metal by skill, no savings | Ship Savings by skill too ($100,000 Novice to $0 Expert) (`FUN_004427a4`) |
| Interest | 10 × the whole root of savings | 10 × the exact root (`FUN_00437592`) |
| Terraforming, mining, income | √(money/2) tenths; 15 × √money; the log of the whole root | √(⅔ money) tenths; 20 × √money; the log of the exact root (5.0.5's) (`FUN_00433c52`, `FUN_00437592`) |
| Research | Range costs (L)², divisor 120 | Range costs L³/9, divisor 150 (`FUN_00434dad`) |
| Radical tech | six outcomes at random | a hand of 4 of 17 discoveries from 2010: bonuses for mining, people, terraforming, generals and recycling, decoys and Biologicals, stealing tech, free designs (`FUN_0043a08c`, `FUN_0043adac`) |
| A colony's share when lost | to Savings | to the other slots (`FUN_00439bf7`) |
| Budget bars | each colony's most share the cost of finishing it | 0 to 1,000 for every slot (`FUN_0045c61e`) |
| Battles | one shot a ship, the planet one shot; WPNRAT table | Satellites 2 shots, Dreadnoughts 25, the planet one per 200,000 people; an arctangent hit table; luck an option (`FUN_00421430`, `FUN_00423b52`, `FUN_0047b5dc`) |
| Diplomacy | alliances | + best buddies (humans), who route through and see each other's exploring (`FUN_004221d7`, `FUN_0043853c`) |
| Reports | — | biologicals eating, the Valdez, population milestones, "You just received … metal" (`FUN_00437ddd`, `FUN_0043b243`, `FUN_0043747e`) |
| Novas | always possible | behind an option bit nothing sets (docs/open-questions.md) |
| Every human out | the computers play on | the same, and the map is shown (`FUN_0047fb7b`) |
| Winning | a difficulty rating in the Hall of Fame | master points by difficulty and ten ranks, Red-Neck to Ho! Champion (`FUN_00497e58`, `FUN_00482b89`) |
| Spiral and Cluster | laid out in 2010 (the computers skip their first turn) | laid out at the start, no skip |

### Computer players

3.0.1's, step for step (`FUN_0045e8bb`): six classes of design, Dreadnoughts in attacks
(one bought when one is enough), Tankers always retired, feelings read from their own
reports, gifts weighed against the gross income or the metal; the poorest found among
every player, out ones included (`docs/405-findings.md`).

### Interface

A Windows 95 MFC program with a map window, report list with a picture and sound for
each report, budget bars, Ship Types, Organize Ships, Alliances, Give, Surrender, the
canned Send Message, the radical hand window, the Hall of Fame with ranks, auto play
settings, a turn time limit and network play. The Ships menu's "Scrap Current Fleet"
keeps its words whether or not the fleet is marked (3.0.1's became "Don't Scrap Current
Fleet").

The record of games (`haloffam.ho`, `FUN_00497e58`) is new: the last 25 games won (the
Hall of Fame) and lost (the Hall of Shame), each with its players, galaxy, year and
difficulty, and a Master Point List of up to 25 names with ten ranks, Red-Neck to Ho!
Champion. A win earns 100 x trunc(10^((D - 25) / 25)) master points, at most 500 while
the total is under 500 and then at most a third of it. 5.0.5 has 25 ranks instead,
which unlock options.

### The Mac 4.0.5 edition

The Mac 4.0.5 (1997, a fat application for 68k and PowerPC Macs; `js/rules-mac405.js`) is
the Windows program's code compiled for the Mac, routine for routine, with the same
records, constants and most of the same slips (`docs/405-findings.md`, "Read against the
Mac 4.0.5"). Where its code differs ("Mac 4.0.5 differs"):

- **Battles**: after Colony Ships, the first Tanker group is the target, then
  Satellites (`PickTarget` @61f86). Windows has no Tanker step.
- **Reports**: a new technology level is reported by its own name (`GetReportString`
  @1507d4, STR# 6270-6274); Windows prints the next level's. The welcome report still
  reads "Version 4.0.3" (STR# 6040).
- **Names**: 15 ship names a class (STR# 6210-6216, with Dreadnoughts "Big Surprise" …
  "Annihilator" and Biologicals "Medusa" … "Trash Compactor"), a human's drawn with the
  Mac's second random generator (`aSynchRand`); the computers' sexes and names are drawn
  with it too (`SetUpComputerPlayers` @1424c6), so they don't move the game's random
  numbers. The Preferences keep these lists and add to them the names humans type and
  play under.
- **The auto play settings** put the new "colonies defended" into metal for defence
  (`DoConfigAutoPlayDialog` @10440e); Windows the old one.
- **A best buddy's star record** is copied (`BestBuddiesExplore` @c4636); Windows shares
  it by pointer until the game is saved.
- Read for the ruleset: `CreatePlayer` @81c9c draws one more of the game's random
  numbers (the colour-monitor joke's year); the Ship Types window's Scrap box gives back
  every ship of the design ordered in the window (`BuildDesignShips` @f0d8e), Windows only
  one; the Master Point List has **eleven ranks**, "Deputy" and "Gunfighter" apart and
  "Ho! Champion" from 1,000,000 points (`doMasterListDlg` @10538e, STR# 6280), where
  Windows has ten ("Deputy Gunfighter" as one) and shows its format string "%s: %s" past
  1,000,000; the Hall of Fame shows the whole year; the Hall of Shame says "Loser:".
- Interface: the New Game window has Luck in Battles, "Automatically end turn for
  unconnected players" and a time limit; the menus, floating windows, Switch Players,
  the colour-monitor joke and network play through a shared game file are the Mac’s (405-findings, "Mac-only
  interface").

So most of the Windows edition's slips found so far are the Windows build's own. Its
unofficial patch, 4.0.5.1, keeps the five slips the Mac code shares (`docs/fixes.md`,
"Mac 4.0.5").

## Mac 5.0.5 (2003)

> **Delta Tao: "Version 4 to 5"**
>
> Seven years is a long time to go between revisions, so you might say that under the hood, Spaceward Ho! was getting a bit long in the tooth. Not for general use, as you can still play version 1.0 in the latest version of MacOS X (what other apps can do that?), but when we decided we wanted to add a bunch more features, it, well, needed a rewrite.
>
> So for those of you who like acronym-compliant applications, version 5.0 is now PowerPC, Carbon, multi-threaded, TCP/IP, and OS X-friendly.
>
> Feature-wise (on top of the hood), there's an awful lot of new stuff in version 5.0 of the Ho! Even so, if you're familiar with 4.0, you'll be able to play with the new one and figure everything out. However, we're providing this handy list of new features so you'll know what you're getting.
>
> **Requirements**
>
> Spaceward Ho! 5.0 is bigger than ever, and requires some 20 megabytes of hard disk space, 10 megabytes of RAM, and OS 8.6 or later.
>
> **Internet Play**
>
> Join spacewardho.net to play games with people from around the world.
>
> **Smarter Computers**
>
> The computers can now use biological and tanker ships, can make multi-planet attacks, and are better at preserving their metal in the endgame.
>
> **Multiway Battles**
>
> If several players arrive at a star at the same time, there's now a single large battle, with allies joining each other in combat. (Sometimes two people allied with you will shoot at each other, too.)
>
> **Grouped Fleets**
>
> You can group several ship types into a single fleet, for ease of movement and so that fleets of different speeds will stay together.
>
> **Battle Options**
>
> You can give different battle options to each ship type in a fleet, so that some go all-out offensive (giving a weapons bonus and shields penalty) or defensive. And you can have some ships - usually your colony ship - follow behind the main fleet, not coming in until the main battle is over.
>
> **Fleet Paths**
>
> You can now option-click a long route for a fleet, so it will visit a sequence of stars as fuel allows.
>
> **New Radical Techs**
>
> These include improving research, improving savings interest, decreasing the borrowing interest, and lots more.
>
> **Faster and Easier**
>
> We're proud that, contrary to the universal tendency for software to bloat, Spaceward Ho! has gotten easier to play and faster with each version. Version 5 is the fastest yet.
>
> **New User Interface**
>
> Each fleet has its own dot on the star map, and you can just drag a fleet to its destination to move it. Contextual menus are also available.
>
> **OS X Native**
>
> Spaceward Ho! 5 is Carbonized for optimal use on OS X or OS 8 or 9.
>
> **Cooperative Play**
>
> Multiplayer games can automatically pit all humans against the computers, for fun and friendly games.
>
> **New Easter Eggs**
>
> But we can't tell you about them here. You'll find them, or hear about them on the net.
>
> **Updates**
>
> You'll be able to find software updates to Spaceward Ho! (as we release them) at our web site at http://www.deltatao.com
>
> Thanks to everyone who sent in suggestions, whether in person, on their warranty registration, on comp.sys.mac.games, or on the phone. We considered everything everyone suggested, and, although we couldn't incorporate every new idea, we think you'll find a lot we did.
>
> — From Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions' (<https://www.deltatao.com/ho/ho/changes.html>).

How each of these claims compares with the code: "What Delta Tao said vs what the code shows", at the end of this file.

### What it is

5.0.5 (Delta Tao, 2003) is the last Mac program, a PowerPC Carbon application for Mac
OS 9 and X built with Metrowerks PowerPlant. Its End Turn keeps 4.0.5's shape (pass 1,
the battles, Armageddon, the novas, pass 2 in two loops, the winner) and much of 4.0.5's
arithmetic, but its battles, its computer players, its galaxy set-up and its ship costs
are new, and it adds home systems, an IQ slider, master points with 25 ranks, and
evacuating and dismantling by marks. Everything below is from the code
(`docs/coverage-505.md`, `docs/original-findings.md`; 4.0.5: `docs/coverage-405.md`,
`docs/405-findings.md`).

### Rules: what stayed

These 5.0.5 routines are 4.0.5's, line for line:

| 5.0.5 | 4.0.5 | What |
|---|---|---|
| `FUN_100712b0` | `FUN_0045c61e` | GiveBarPercent: a slot to a share, the others (but those being evacuated or finished) making up the difference, 0 to 1,000 |
| `FUN_10071430` | `FUN_0045c6dc` | DetermineNewLevels: the rounds of redistribution, the total brought into 990-1,010 |
| `FUN_10071a50`, `FUN_10071ab0` | `FUN_0045ced4`, `FUN_0045cf57` | a slot's most and least share |
| `FUN_10076070` | `FUN_004360af` | RestoreStarsBars |
| `FUN_10078990` | `FUN_00438b77` | SetPlanetDisplayValues (a colony's bars done at your temperature or out of metal) |
| `FUN_10085bd0` | `FUN_00462be4` | the computers' ResolveSpending |

And these do what 4.0.5's did, step for step: the turn (`FUN_10072a10`, 4.0.5
`FUN_004320f8`: "Year %d", the copied offers, an out player's Armageddon switch, surrender,
interest, scrapping, colony support, terraforming and mining, research, moving, the bars;
the battles, Armageddon, the novas; pass 2a and 2b; the winner on the last step); the
budget per mille as the shares stand, with the $2,000,000 rule; interest on the exact
root, debt at 15 %, the borrowing limit −5 times the gross; colony support
(`FUN_10073a80` as `FUN_00433977`); research's points and the costs of Speed, Weapons,
Shields, Mini and Radical; colonizing (an income of −7,501, bars 900/100 or Mine 1,000, a
share of 7,500,000 / money); giving up a colony (`FUN_10079190` as `FUN_00439bf7`);
buying (the interest worked out again, the prototype price, a colony's people as the
limit, the count raised before the money check); un-buying a fleet bought this turn
(`FUN_10062c10` as `FUN_00419a52`); the Evacuate toggle (`FUN_10060fac` as 4.0.5's
Abandon `FUN_00469b1d`: the profitable-colony question, the net, the share to 0); gifts
(three a turn, delivered in pass 2b), surrender, best buddies' maps, the allies' arrival
list, big battles, milestones, the end of a player (no colonies and no colonists in
flight); Biologicals eating 200 people a ship; the Radical hand of four.

### Rules: what changed

| Area | 4.0.5 | 5.0.5 |
|---|---|---|
| Starting wealth | Skill Level, Novice to Expert | Home System, Outpost to Abundant; an Outpost's home made hostile, an Abundant player's second colony (`FUN_1006f640`) |
| Computers | four intelligence settings, every computer alike | an IQ slider (50-200), each computer a little sharper than the one before, "Based on IQ" home systems, personalities from it (`FUN_1006f640`, `FUN_100704d0`); computers may start as best buddies |
| Galaxy | 4.0.5's generator in whole light-years, five sizes | a Size and a Density slider, positions in tenths of a light-year, Hex galaxies, a 6 ly margin (`FUN_1006c4d0`) |
| Distances | built once | shrink to 3/4 (at least 3) after each Armageddon (`FUN_100589f0`) |
| Interest shortfall | global warming and a fleet scrapped | never: a sign slip puts it all on Ship Savings (`FUN_100737b0` @10073870) |
| Terraforming | trunc(sqrt(trunc(money / 3) × 2)) | trunc(sqrt(trunc(2 money / 3))) (`FUN_10073d70`) |
| MetalToMoney | ceil(m²/400), from 30,000 ceil(m/400) × m | trunc(m²/400), from 25,001 trunc(m/400) × m (`FUN_10055e30`) |
| Range research | L³/9 | trunc(L^2.5)/3 (`FUN_10074f90`) |
| Radical tech | 17 discoveries | 20: + the research facility, the prime rate and cheaper credit (`FUN_10079360`) |
| Dip Into Savings | an amount, at once | 0-30 % of Ship Savings each turn until cancelled, as next turn's money (`FUN_1005d380`, `FUN_10077200`) |
| Colony list | newest first | a new colony in front, the list sorted by income each turn (`FUN_10078e80`, `FUN_1007a5e0`) |
| Ship costs | (V+15)(S+17)(W+13)(R+10) / 38.75 | (13 + W)(S + R + V + 38) / 0.36, Mini as a factor (`FUN_1007de60`) |
| Designs | 30 | 24, and more than 17 types retires the oldest unused ones (`FUN_10074580`) |
| Scrapping | "Scrap" | "Dismantle": the same marks, words and messages of its own (`FUN_10062c10`, `FUN_10074580`) |
| Battles | duels against the colony's owner, one at a time | everyone at a star at once, allies side by side, stances (offensive, defensive), arrive late as a second battle, groups in viewing order, a hit table and target scores of its own (`FUN_1007e870`, `FUN_1007eed0`) |
| Battle reports | won, lost, survived, destroyed | + "You and your allies ...", "You just watched some of your allies fight a battle at %s." (`FUN_100803e0`) |
| Novas | red 10-100, explodes at 110 | red 10-209, a star someone owns saved 7 times in 100 ("It's a miracle!"), the warning every turn (`FUN_100769b0`, `FUN_10076d20`) |
| The Valdez | 1 in 100 | 1 in 250 (`FUN_10077aa0`) |
| Winning | ten ranks, the Hall of Fame | master points capped at halfway past your next rank, 25 ranks with pictures (`FUN_10055f60`, `FUN_100b24c0`) |

### Computer players

New code (CComputerIntelligence, `FUN_10081cc0`): 21 steps, personalities set from the
IQ, attacks scored by target, Dreadnoughts and Tankers in attack fleets (the Tankers
arriving late and defensive), satellites, chained attacks for Smart and Diabolical,
diplomacy with feelings, an outbox of canned lines. Only the last step, ResolveSpending,
is 4.0.5's (`docs/original-findings.md`, section 12).

### Interface

A Carbon PowerPlant program with a map window, a report list with a picture and sound
for each report, budget bars, Build Ships and Scrap Ship Types windows, Organize Fleets,
Alliances, Give, Surrender, the canned Send Message, Dip Into Savings, Armageddon,
Evacuate Planet and Dismantle Current Fleet as toggles, the Auto button with its
preferences, master points and ranks, a graph of standings, network play through a
lobby with a turn time limit, and an e-mail bug reporter.

## Palm 5 (2003)

Delta Tao's own list of what changed in 5 (quoted at the top of "Mac 5.0.5" above, from Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions', <https://www.deltatao.com/ho/ho/changes.html>) covers this port too; the Palm game has no list of its own from Delta Tao.

### What it is

Spaceward Ho! 5 for Palm OS (MobileFreon, 2003; version 1.0.4) is a port of the Mac
5.0 to Palm handhelds, written in C++ with Metrowerks CodeWarrior for the 68000 and
Palm OS 3.5 or later. Its game is 5.0's, recompiled: the End Turn, the battles, the
galaxy set-up and the computer players are 5.0.5's routines in the same order, with the
same constants and the same slips. What is new is the handheld: its own windows, a
smaller galaxy, a demo, room for one person (a Players window whose Add refuses anyone
else), and a few jokes. Everything
below is from the code (`docs/coverage-palm.md`, `docs/palm-findings.md`; 5.0.5:
`docs/coverage-505.md`, `docs/original-findings.md`).

### Rules: what stayed

Every 5.0.5 routine of the turn has its Palm twin doing the same: the turn's passes
(`FUN_000500d4` as `FUN_10072a10`), interest and its slip (`FUN_00050ed4`), colony
support, terraforming and mining, research, dismantling by marks and the retiring of
types over 17, moving and waiting, RestoreStarsBars and the other bar routines,
Armageddon, novas and supernovas, income and growth with the dip, refuelling,
colonizing and exploring (the Valdez, the Spiral look), the allies' arrivals, best
buddies' maps, surrenders, big battles, milestones, the end of a player, pact news, the
design and colony lists, the radical hand, the winner and master points
(`docs/palm-findings.md` pairs them). The battles (`FUN_0002010e` as `FUN_1007e870`:
two passes for late arrivals, sides in viewing order, the reports, the debris), the
galaxy shapes, the starting conditions, ship costs, buying, the commands (Dismantle,
Scrap Ship Types, Dip, Give, Surrender, Armageddon) and the bar drag are 5.0.5's.

### Rules: what changed

| Area | 5.0.5 | Palm 1.0.4 |
|---|---|---|
| Galaxy | 19 to 220 stars | 19 to 90 (`FUN_000232e6`), so galaxies above about size 36 come out smaller |
| New Game options | Alliances, Luck in Battles and Best Buddies check boxes, "Any (1-8)" computers | only Best Buddies; alliances, luck and novas always on (options 0x17); no "Any" (tFRM 1200, `FUN_00038e72`) |
| Evacuate Planet | Kansas and Hope one time in three, names that begin so | Kansas always, Hope always asks, and "Abandon Ship? ..." for a star named Ship, whole names (`FUN_0003734e`); the Message History's button keeps 5.0.5's (`FUN_00040232`) |
| Players | 16 slots: up to 8 people (`FUN_100b7f90`) and 8 computers | 9 slots (the masks in `FUN_000232e6`): one person (the Players window's Add, `FUN_00039c2c` → `FUN_0003412a`, refuses once the game exists or has a player; its End and Take buttons do nothing) and up to 8 computers |
| Messages a turn | three (Send Message greyed out, `FUN_10061af0`) | not counted (`FUN_000371d6`, `FUN_000754b6`): a fourth is written over the turn's gifts |
| First messages | the credits, with hints 1-3 around them when hints are on (`FUN_1006f870`) | the same with the Palm's own hints, and "Palm OS version by Christopher Cotton and Steve Orens of Mobilefreon (tm)" last (`FUN_00026304`) |
| Organize Fleets | Group Fleets: drag piles, Group All, Split | Group All and Split the same (`FUN_00079a18`, `FUN_00079ea8`); a pile is moved between two lists instead, and to "Empty Fleet" gets a full tank (`FUN_0004af48`) |
| Star names | 255, with Antares | Courasant instead of Antares (tSTL 6060); up to five names you chose at a new rank (`FUN_000692c4`) |
| Hints | STR# 6021 | tSTL 6021, its own 40 (and the demo's), one every turn |
| Difficulty rating | (as Palm) | the same formula; the hot-seat terms count humans on the handheld |
| Report texts | | a few reworded (the decoy, the miracle), money without "$" |
| Demo | a demo of 5.0.5 | three computers in a small galaxy, technology capped (report 0x474) |

### Computer players

The same: segment 6 is CComputerIntelligence, its 45 routines 5.0.5's 45 in order
(`FUN_00060178` as `FUN_10081cc0`), with the same random draws.

### Interface

Palm OS forms instead of Mac windows: the Galaxy map with zoom levels and the hats of
the colonies' owners, a Message History, Spending Levels (Tech and Planets pages of
bars), Build Ships with an Allow Debt box, Organize Fleets, Enemies and Allies, Rank
History, a Radical Research window, a Players window (Add, Start; nobody can be added
once the game exists), the New Game
Wizard, Preferences (sound, Celsius, hints, best buddies' stars, auto-zoom), Auto Play,
Find A Star, and system sounds instead of the Mac's. No network play.

## iOS 1.2.9 (2017)

Delta Tao's own list of what changed in 5 (quoted at the top of "Mac 5.0.5" above) covers
this port too; Ariton's port has no list of its own.

### What it is

Spaceward Ho! for iPhone and iPad (Ariton Technologies, `com.ariton.spacewardho`) was
first released on 29 March 2012. The version read is 1.2.9, built with Xcode 8.3.3
against the iOS 10.3 SDK on macOS 10.12.6, so in mid-2017 or later: one arm64 program
drawn with cocos2d, landscape only, for the iPhone (and iPod touch) and the iPad. Its
C++ rule core is Delta Tao's 5.0 source recompiled: the same classes, records and
routines in the same order as 5.0.5's PowerPC build, and it calls no Objective-C. What
Ariton wrote is the touch interface around it. Everything below is from the code
(`docs/coverage-ios.md` and `docs/ios-findings.md`; 5.0.5: `docs/coverage-505.md`,
`docs/original-findings.md`).

### Rules: what stayed

All of 5.0.5's: the turn (`0x10002dca8` as `FUN_10072a10`, its subroutines inlined,
the interest's sign slip included), the battles, Armageddon, novas, the set-up (the
star count kept in 19-220, the seven shapes, the starting table), ship costs and
buying, the Radical discoveries, the difficulty rating, master points and their cap,
the 25 ranks, the random table of 5,000 numbers, and the computer players (all 21 steps
and their helpers paired with no difference). Unlike the Palm port it keeps 5.0.5's 220
stars and 16 player slots, and its alliance, luck and nova rules.

### Rules: what changed

| Area | 5.0.5 | iOS 1.2.9 |
|---|---|---|
| New Game options | Alliances, Luck in Battles and Best Buddies, computers None-8 (MENU 207; MENU 206's "Any (1-8)" is the hidden Number of Humans), IQ 50-200, options locked by rank | only Best Buddies; options always 7 (+0x20 with Best Buddies); computers 1-8; the IQ in tens; nothing locked (`-[NewGameScene updateCreationInfo]`, `newGameOptions`) |
| Players | up to 8 people and 8 computers, network play | one person (`-[SimpleServer isSinglePlayer]`), no network |
| Commands | Surrender, Send Message | neither (`-[AdditionalMenu init]`); the computers still surrender and send messages |
| Evacuate Planet | asks only for a profitable colony | asks for every colony ("Do you really want to evacuate %s?"); Kansas, one time in three, now with Cancel; the names compared whole (`tryEvacuatePlanet:`) |
| First messages | the credits, with hints 1-3 around them | none (the welcome screen and a help web page) |
| Hints | STR# 6021, lines 4-43, one a step | its own 42 "Help Messages", rewritten for touch; lines 4-42, one a step |
| Star names | 255 | 257: "Hope" and "SparksMcGee" added, dealt like any other; up to five of the names you chose at new ranks go in (`SetupExtraGameInfo:`) |
| Build Ships | buys down to the borrowing limit | an "Allow Debt" switch, off: down to Ship Savings of 0 (`determineCapacity`) |
| Auto play | the Auto button, settings in Preferences | a window: Computer Play For Me, Just End My Turns Only, Play One Turn, its sliders, stop when something interesting happens, a message every 0-10 seconds (`AutoPlayLayer`) |
| Master points | in the preferences | a Game Center leaderboard ("master_points"), with "games_won" and seven achievements; the award and the cap 5.0.5's (`EndGameLayer`) |
| Report texts | curly quotes | straight quotes; "™" read as "ª" |

### Computer players

The same: `0x1000239e0` calls 5.0.5's 21 steps in the same order (`FUN_10081cc0`), every
step and helper read beside its twin. The computers' auto play for a human sets
aggressiveness and colonies defended from the Auto Play window's sliders, as 5.0.5's
Preferences did.

### Interface

Touch throughout (`docs/ios-findings.md`, "Touch controls"): the map pans with a finger
and zooms with two, a tap selects a star, a fleet is dragged from the star's list to
another star, a double tap on a star opens Build Ships, the budget bars are touched on a
log scale. Several saved games, sent by e-mail; Game Center; a help web page; the
artwork redrawn for Retina screens, the sounds 5.0.5's.

## Android 1.2.8 (2015)

The same game as iOS 1.2.9, so everything above holds; `docs/android-findings.md` lists
the differences and `docs/coverage-android.md` what was read.

### What it is

Spaceward Ho! for Android (Ariton Technologies, `com.ariton.spacewardho`, version 1.2.8,
built 16 February 2015; read from the Amazon Appstore build) is the iOS game recompiled
with Apportable: one 32-bit ARM library with symbols, for Android 4.0 and later (target
4.2), landscape only. Its C++ rule core is the iOS source: 209 routines paired by name,
order and size, the same tables byte for byte, the same random ranges and report codes.

### Rules: what stayed and what changed

All of iOS 1.2.9's rules. What the platform changed is not a rule: there is no Game
Center (master points are a number in the preferences file, with the iOS award and cap;
no achievements or leaderboards, no buttons for them on the title), no hidden "e-mail
every saved game" tap, and the interface's random numbers come from `lrand48()` instead
of `rand()`.

### Interface

The Back key closes the open window (or asks "Exit Spaceward Ho?" on the title); a screen
of 5.9 inches or more is a tablet, a smaller one a phone; the text is the system sans
(the game asks for Arial, which Android lacks; Roboto on Android 4). The pictures and
sounds are iOS's (two sounds stored as Ogg Vorbis).

### iOS and Android releases

From the App Store's version history (sent by Jake):

| Version | Date | What it says |
|---|---|---|
| 1.2.9 | 31 Aug 2017 | "64 bit compatible! Rejoice! Plus, some other bug fixes. And fixing the accidental deletion of games after Aug 8th." |
| 1.2.8 | 30 Aug 2017 | "64 bit compatible! Rejoice! Plus, some other bug fixes." |
| 1.2.5 | 5 Dec 2013 | fixed crashes with large galaxies and with multitouch after the first transition; a new style for the message window; no toggle text on the players sidebar for eliminated players; a warning when building more than 10 scouts or tankers; a "tick" sound when you drag to a planet; the sidebar scrolls when you select a planet; auto play is off while a battle is shown; a menu that couldn't be selected fixed |
| 1.2.4 | 30 Oct 2013 | tap and hold to scrap a satellite; fuel status for the fleets; a pathing bug fixed (a ship couldn't be sent to a planet it could reach by refuelling at a colony); works on iOS 4.3.x again; better message wrapping; a double tap on a fleet opens Organize; Facebook and Twitter; iOS 7 fixes |
| 1.2.3 | 11 Sep 2013 | finally shows the damage to ships in battles; planet and name spacing adjusted on the iPad; a crash when scrapping a fleet fixed |

The Android build labelled 1.2.8 was built in February 2015 (versionCode 1424117070), two
and a half years before iOS 1.2.8, so its label does not match the iOS releases. Its code
lies between iOS 1.2.5 (December 2013) and the 2017 64-bit releases: it is 32-bit ARM. The
2017 iOS entries ("64 bit", the games deleted after 8 August) are platform and save-file
fixes, which fits the finding that the rules are identical.

---

## What Delta Tao said vs what the code shows

Delta Tao's Spaceward Ho! 5 manual has a section, "Changes From Previous Versions"
(<https://www.deltatao.com/ho/ho/changes.html>), quoted at the top of each version's section
above. Each claim in it is checked here against what the remake read in each version's code
(the findings and coverage files cited). A claim is **Confirmed** when the code shows it,
**Contradicted** when the code shows otherwise, and **Not checkable** when it is about the
interface, the network, speed or art that the decompile can't settle, or about a version the
remake hasn't got (Mac 1.0-1.1.2, the Mac 4.0). Delta Tao wrote of the Mac line; the remake's
2.0 is the Windows 3.1 / DOS program and its 4.0.5 the Windows 95 one, each the same game as
the Mac version of its number.

(3.0.1's own release notes, the disk's "Last Minute Notes", are checked the same way in `docs/301-findings.md`, "Last Minute Notes": 31 fixes and 5 known problems; the totals below are the 5.0 manual's only.)

Totals: **31 confirmed, 1 contradicted in part, 13 not checkable** (45 claims). The
contradiction isn't about a rule: it is an interface feature that Delta Tao's 5.0 list calls
new but that earlier versions already had in some form. One finding corrected the remake's wording: Delta Tao and 1.2's code agree that colour came
with 2.0, and Mac 2.0.1's own "TheHo Color Picts" (1992) confirms it; the remake had called
3.0.1 "the first colour Mac version". Settled and reworded.

### Version 1 to 2

The "1.2" column says whether the claim is already true of 1.2 (checked in 1.2's own code,
`docs/12-findings.md`, `docs/coverage-12.md`, and its resources).

| Claim | Verdict (2.0) | What the code shows | 1.2 |
|---|---|---|---|
| Planet, budget and fleet windows put into the map window, on the left | Confirmed (the Mac line) | 1.2's map window draws the planet, fleet, budget and income panels itself (`DrawPlanetRect @c4334`, `DrawFleetRect @c4c6c`, `DrawBudgetRect @c53bc`, `DrawIncomeRect @c3f70`, segment MapWinProc); its Windows menu has only the Technology and Reports windows (MENU 134). The Windows 2.0 port keeps them as floating windows instead (`Show/Hide Floating Windows`, "Interface" above). Which side they are on wasn't checked | yes |
| Message passing and communication | Confirmed | the Send Message window, ten a turn; "I own" marks the star on the receiver's map (SENDMESSAGEDLGPROC, `FUN_1040_0038` @1040:062f) | **no**: the French texts are there (STR# 1000.37-51, STR# 1020 "ten messages per turn") but no menu command sends one and nothing writes the outgoing list (player +0xea0) |
| Full colour for ships and planets | Confirmed | 2.0's art is in `HO.PRS` and `HOCOLOR.PRS` (`docs/dos-findings.md`) | yes: 92 colour icons (`icl8`), colour star drawing (`DrawOneColorStarSubProc @c33a6`, `LoadDrawColorIcon @12a7c`), a colour battle dialog (DLOG 7011), the "No Color QD" alert (ALRT 2010) and colour pictures read from a separate file, "TheHo F CPicts" (STR# 1002.2), which wasn't in the archive (`docs/missing-assets.md`) |
| Computer strategies rewritten from the ground up | Not checkable | no 1.0-1.1 code to compare. 2.0's computer turn is 1.2's, the same 36 routines in the same order (`DoComputerTurn @90004`; "Computer players" above) | yes (the 2.0 computer) |
| The "slow game" option removed; games between the old slow and fast speeds | Not checkable | what the old speeds were can't be seen. Neither 1.2 nor 2.0 has a game-speed option: both play 10 years a turn (`CreateGalaxy @e0004`; 2.0's Create Galaxy window). 1.2's "Lente / Rapide" (DITL 4040) is the battle animation's speed | yes (no such option) |
| A log-scale spending window | Confirmed | 2.0's budget and planet bars are drawn on tables of exp() (`FUN_1010_0a03`, `FUN_1010_0000`, both calling the C library's exp, `FUN_1000_0e7a`) | yes: `InitHLogBarAmts @c07be` (budget bars) and `InitVLogBarAmts @c0004` (colony bars) build their scales with SANE's exp (`@80030`, Elems selector 8) |
| Computers name their ships and fleets (and themselves) as people do | Confirmed | computers are named from a names list (1.2 STR# 1999, `DoGameSolidificationStuff @a49d6`; 2.0's English list, `FUN_1050_1ec9`); a computer's new design gets a name from the class's list (`GiveTypeCoolName @9457e`); a fleet is shown by its design's name ("N <design>", `MakeFleetDescription @110e28`) | yes |
| A master player (Game Administrator) can force the next turn | Confirmed | 2.0: boxes 3070, 3210, 3230 (`FUN_1050_0e65`) | yes: ALRT 3070 "Admin: Update to 2010?", 3210 "Admin: Force Update?", 3230 (`EndTurnMenuCall @100b06`, `PollNextTurn @100ea0`) |
| Timed turns removed | Confirmed | 2.0 has no turn time limit, only how often to look for the other players (the poll speed); a time limit comes back in 4.0.5 (`FUN_0047f76e`) | yes: no time limit (`TIMEDOKMODALFILTER @f03ce` only closes a dialog by itself) |
| Technology costs changed | Not checkable | no 1.x code to compare. 2.0: Range L², Speed (L+6)², Weapons and Shields (L+2)², Mini (L+7)² (`FUN_1040_1b11`) | yes: the same costs (`SpendTechMoney @a1a58`) |
| Speed affects combat | Confirmed | groups fire by Speed, fastest first (`FUN_1018_0976`) | yes (`DoOneBattle @d07d0`) |
| Printing works | Confirmed | 2.0 prints the map (segment 10b0) | **no**: the File menu (MENU 129) has no Page Setup or Print |

**What this says about 1.2.** 1.2 has ten of the twelve "Version 1 to 2" changes: the
panels in the map window, colour, the rewritten computers, no slow game, log-scale bars,
named computers and designs, the Game Administrator, no timed turns, 2.0's technology
costs and Speed in combat. It lacks only the two that need new windows or commands:
sending messages (the texts are there, the command isn't) and printing. With its own
words ("a development version of Spaceward Ho! 2.0", DITL 2000; "Pre-Release Version
2.0b1", STR# 1002.9; "Spaceward Ho! 2.0 can't read files made with versions 1.0-1.1.2",
DITL 3030), this makes 1.2 **early 2.0 work, not a late 1.x**: a 2.0 beta shipped in
France under the number 1.2, cut down where 2.0 was unfinished (no New Game window, no
women, no messages, no printing). Nothing in Delta Tao's list contradicts the remake's
reading of 1.2.

### Version 2 to 3

| Claim | Verdict | What the code shows |
|---|---|---|
| Spending based on income, not the total money supply | Confirmed | 3.0.1 shares out each turn's Total Money, last turn's income (player +0), after interest and colony support; savings are kept apart in Ship Savings (`docs/301-findings.md`, Money; `DeductInterest @a0e32`, `MaintainKillStars @a10c8`). 2.0 divides one pool holding all its money, Savings included (`FUN_1040_27ee`) |
| Ships built the turn you ask, not a shipbuilding queue | Confirmed | bought at once out of Ship Savings (`BuildAShip @132e04`); 2.0's three-slot queues are gone |
| Money allocated to your planets automatically, so they can't be underspent | Confirmed | losing colonies are paid first from this turn's money, then from Ship Savings (`MaintainKillStars @a10c8`); in 2.0 a colony lives on its own share and loses people when it is too small (`FUN_1040_0925`) |
| The Graph History chart | Confirmed | `GraphHistory @14293c`, `SaveGraphInfo @a6732`; 2.0 has no such window |
| Gratuitous graphics and sounds | Not checkable | art, not rules; 3.0.1 does add nova and Armageddon pictures (`DoSupernovaGraphic @1569ba`, `DoArmageddonGraphic @157076`) |
| Some new galaxy types | Confirmed | one new style, Cluster (`CreateGalaxy @f0004`: Circle, Random, Ring, Spiral, Grid, Cluster; 2.0 had the first five) |
| New messages; computers deal with friends and enemies and send semi-intelligent messages to everyone | Confirmed | 14 canned messages (STR# 3000, `SendMessage @140fa2`); feelings and alliances (`MsgReactDetermineAllies @9537e`, `ModifyAlliances @95dc8`); computers' messages, one to everyone (`SendAMessage @95f14`) |
| Give money and metal, or surrender | Confirmed | `DoGiveThingsDlg @1437e0`, `SurrenderIfDesired @a1760`, `DoSurrenders @a482a` |

### Version 3 to 4

| Claim | Verdict | What the code shows |
|---|---|---|
| New ship types: Tankers, Dreadnoughts, Biologicals, Decoys | Confirmed | 4.0.5's classes and costs (`FUN_0041a9b4`); Biologicals and decoys from the Radical hand (`FUN_0043a08c`) |
| Satellites twice as strong (and expensive) | Confirmed | 2 shots a round instead of 1 (`FUN_00423b52`); price 2.381 (W+13)(S+26) × 2 against 3.0.1's 2.381 (W+13)(S+26) (`FUN_0041a9b4`; 3.0.1 `CalcShipCosts @134de6`) |
| PowerPC native | Not checkable | the remake's 4.0.5 is the Windows 95 program; the Mac 4.0.5 program wasn't decompiled |
| "Only show important messages" and automatic spending fixing | Not checkable | interface; the findings record neither. (3.0.1 had a Fix Spending command, `FixSpendingBars @d28ca`; 4.0.5 has none: no menu item or string for it) |
| The turn clock | Confirmed | a turn time limit; a human out of time has the computer play the turn (`FUN_0047f76e`) |
| Best-buddies alliances | Confirmed | `FUN_004221d7`, `FUN_0043853c` |
| Battle luck made optional | Confirmed | Luck is bit 4 of the option word (`FUN_00409170`); 3.0.1 has no Luck box and always uses it (DITL 6080, `DoBattleStage @e0004`) |
| A Chat Window and Text Messages | Not checkable | the findings record only the canned Send Message window (`FUN_00465607`) |
| Turns updated locally | Not checkable | network |
| Players may join a game after it has begun | Confirmed (by its text) | 4.0.5 turns a late joiner away only when "there aren't any computers to take over for" (string 529); 1.2 and 2.0 let humans join only in 2000 (1.2 ALRT 3060) |
| Dialogs fixed, help messages, a terraforming slider instead of the pie chart | Not checkable | interface. 3.0.1 does have the pie controls (segment BarControl) |
| Difficulty ratings changed; Master Points and more statistics | Confirmed | master points by difficulty and ten ranks (`FUN_00497e58`, `FUN_00482b89`), against 3.0.1's small difficulty number (`AddToHall @144796`) |

### Version 4 to 5

| Claim | Verdict | What the code shows |
|---|---|---|
| PowerPC, Carbon, multi-threaded, TCP/IP, OS X-friendly | Confirmed (PowerPC and Carbon) | 5.0.5 is a PowerPC Carbon PowerPlant program ("Mac 5.0.5" above); threads and TCP/IP weren't checked |
| Requirements: 20 MB of disk, 10 MB of RAM, OS 8.6 or later | Not checkable | not in the code read; a Carbon program on OS 8.6 needs CarbonLib, which fits |
| Internet play (spacewardho.net) | Not checkable | network; the lobby is there but its server is gone (`docs/original-findings.md`, section 15) |
| Smarter computers: Biologicals and Tankers, multi-planet attacks, metal kept for the endgame | Confirmed (the first two) | computers buy Biologicals to explore and, late in the game, to attack (`FUN_10083fe0`, `FUN_10084860`, `FUN_10084f90`), and Tankers into attack fleets (`FUN_10084860`); 4.0.5's computers buy neither and scrap Tankers. Smart and Diabolical computers chain stops (`FUN_100843b0`, `FUN_100845f0`). Keeping metal for the endgame isn't found: only the rule that a computer under 5,000 metal builds nothing but colony ships (original-findings, "Where to colonize") |
| Multiway battles, allies fighting side by side | Confirmed | everyone at a star fights one battle, sides drawn up by alliance (`FUN_1007e870`, `FUN_1007eed0`, `FUN_1007f560`); 4.0.5 fought duels with the colony's owner. Two of your allies shooting each other isn't recorded on its own |
| Grouped fleets: several ship types in one fleet, so fleets of different speeds stay together | Confirmed | a 5.0.5 fleet holds several designs (a byte per design at fleet +0x58; the computers split them, `FUN_10088eb0`; the Group Fleets window). Before 5.0 a fleet holds one design and only fleets of one design can be put together. 3.0.1 and 4.0.5 have route code for a group of fleets moving at the slowest speed and shortest Range (`ReassignGroupLeader @130342`, `GiveFleetPath @130dc0`; 4.0.5's group number, fleet +0x1e, `FUN_004160d6`), but nothing makes a group: neither has a group command, and 3.0.1's "Group Current Fleet" strings (STR# 1010.13-14) and dialog (DITL 4060) are never loaded. (Until October 2026 this was "Contradicted in part", reading that code as 3.0.1's groups) |
| Battle options for each ship type: offensive, defensive, following behind | Confirmed | a stance byte per design in the fleet (fleet +0x58 + design: 1 arrive late, 2 defensive, 4 offensive; `FUN_1007bcb0`); Offensive +1 Weapons −2 Shields, Defensive −2 Weapons +1 Shields; late arrivals fight a second battle (`FUN_1007e870`) |
| Fleet paths through a sequence of stars | Confirmed | multi-star paths, waiting for fuel (original-findings, section 8; `FUN_10075f10`). Earlier versions only route through your own colonies by themselves |
| New Radical techs: research, savings interest, borrowing interest | Confirmed | the research facility, the prime rate and cheaper credit (`FUN_10079360`) |
| Faster and easier | Not checkable | speed of the program |
| Each fleet its own dot; drag a fleet to its destination; contextual menus | **Contradicted in part** | the dots and menus weren't checked, but dragging a fleet to a star is old: 1.2 `FollowPathDrag @c69d6`, 2.0 `FUN_1080_09e5`, 3.0.1 `FollowPathDrag @1516d8` |
| Cooperative play: all humans against the computers | Confirmed | the network option "All Humans Are Best Buddies" (original-findings, sections 2 and 15) |
| New Easter eggs | Not checkable | not listed by Delta Tao |
