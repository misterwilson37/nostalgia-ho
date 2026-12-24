# Spaceward Ho! 5 for Palm OS: findings

Spaceward Ho! 5 for Palm OS (MobileFreon, 2003, version 1.0.4) is a port of the Mac
game 5.0 to Palm handhelds. This file explains how its rules compare with the Mac 5.0.5
rules in `js/rules-original.js`, and how the "Palm OS" ruleset (`js/rules-palm.js`,
`js/ai-palm.js`) is made. `docs/coverage-palm.md` accounts for every one of the program's
1,041 routines.

The program (`Spaceward Ho.prc`) was decompiled with `tools/decompile/palm68k.py` and
Ghidra (see `docs/decompiling.md`); the 44 routines Ghidra could not decompile were read
in a Capstone disassembly of the same layout. Palm code has no routine names, so
functions are cited by their address in that layout ('code' resource *n* at *n* ×
0x10000), for example `FUN_000232e6`. The 5.0.5 routines they are compared with are the
PowerPC ones named in `docs/original-findings.md` (for example `FUN_1006c4d0`). Text is
cited by resource: `tSTL 6020.n` is the n-th report template (report number 999 + n),
`tFRM n` a form.

Version 1.0.3 differs from 1.0.4 only in code and two string lists; the release notes
list only interface fixes ("fixed temperature preference", list and selection bugs).

Every rule is labelled:

- **CONFIRMED**: read in the decompiled Palm code (or its resources), cited by function.
- **OPEN**: the Palm code doesn't settle it; the remake falls back on 5.0.5 and the
  question is in `docs/open-questions.md` (Palm).
- **NOT IMPLEMENTED**: in the Palm version but not in the remake.

## The short version

The Palm version is **the 5.0 turn engine, recompiled for the 68000**. Its End Turn
(`FUN_000500d4`) calls the same routines in the same order as 5.0.5's (`FUN_10072a10`),
the routines keep 5.0.5's order in the program, and each was read beside its 5.0.5
twin: the same formulas, the same constants, the same slips (global warming that never
happens, shares used as they stand, the dip raising the borrowing limit, the chained
milestones, the Spiral look). Every random draw in 74 pairs of routines, the 26 of the
computer turn among them, has the same range in the same place. The player, star,
fleet and design records have the same fields, shifted by a few bytes.

So the Palm ruleset is now the 5.0.5 ruleset with **all** of its 5.0.5 hooks (the turn,
per-mille money, the marks for dismantling and evacuating, the dip, dragging a bar,
buying, late-arrival battles, the colony list, movement, novas, milestones, the
master-point cap), and its computers are the 5.0.5 port (`js/ai-original.js`, through
`js/ai-palm.js`). The Palm program differs from 5.0.5 in:

- **at most 90 stars** (5.0.5: 220);
- **no Alliances or Luck in Battles check boxes**: both always on (and novas);
- **Evacuate Planet**: "Kansas" always gets the Dorothy line and "Hope" always asks
  (5.0.5: one time in three each), the names are compared whole, and a star named
  "Ship" asks "Abandon Ship? ..." (new);
- **the star names**: "Courasant" in place of "Antares";
- **its own hints** (tSTL 6021), one every turn;
- **the difficulty rating** keeps the hot-seat factors (as before);
- random numbers from a fixed table of 5,000 (resource `RAND 1000`), no "Any (1-8)"
  computers, a demo mode, Palm system sounds, and the handheld's own windows.

Reading the Palm code also showed three things the remake's 5.0.5 rules do differently
from both programs (below, "Found for 5.0.5").

## The Palm pass (October 2026): every change to play, with addresses

"Before" is what the Palm ruleset did after the first Palm reading (5.0.5's pre-pass rules
with its own battles and computers); "now" is what the Palm code does.

| Area | Before | Now (the Palm code) | Where |
|---|---|---|---|
| The turn | the remake's generic order | 5.0.5's: pass 1 for each player (the computer plans first, then surrender, interest, dismantling, colony support, terraforming and mining, research, moves, RestoreStarsBars), the battles, Armageddon, the novas, pass 2a in a random order of players, pass 2b in order, the winner | `FUN_000500d4` (`FUN_00051b2c`, `FUN_00050ed4`, `FUN_00051dd0`, `FUN_00051184`, `FUN_00051446`, `FUN_00052832`, `FUN_00053702`, `FUN_00053c48`; `FUN_0002010e`, `FUN_00054296`, `FUN_00054498`; `FUN_00054832`, `FUN_00054ca4`, `FUN_00054d94`, `FUN_00055844`; `FUN_0005613e`, `FUN_00056244`, `FUN_000566e4`, `FUN_000563ec`, `FUN_00058206`, `FUN_000585fc`, `FUN_00053d74`, `FUN_00056828`, `FUN_0005253a`, `FUN_000583aa`; `FUN_000586fc`) |
| Money | the incomes pooled, losses paid, the rest shared out | this turn's money (last turn's income + the dip), the interest, losing colonies paid in the colony list's order, each bar's per-mille share as it stands ($2,000,000 rule); Ship Savings get the Savings share, the interest and the refunds in pass 2 | `FUN_00050ed4`, `FUN_00051184`, `FUN_00051446`, `FUN_00054d94` |
| Interest you can't pay | global warming and a fleet scrapped | never: the test compares the owed interest (below 0) with what may be lent, as 5.0.5's | `FUN_00050ed4` |
| Terraforming, mining refunds | √(⅔ money); rounded refunds | trunc(√trunc(⅔ money)), the "never profitable" warning every turn; trunc(m²/400), from 25,001 trunc(m/400) × m | `FUN_00051446`, `FUN_0002a6bc` |
| Research | shares of the tech budget | each tech's share as it stands, progress cut to 6,000, "not spending on research" every turn | `FUN_00052832` |
| Scrapping | at once | marks ("Dismantle Current Fleet" / "Dont Dismantle Current Fleet", tSTL 6001.16-17; Scrap Ship Types toggles a type's mark with no question), carried out at End Turn; a fleet bought this turn is un-bought; 3/4 (7/8) of the metal for humans, all for computers; over another's star to its owner; in hyperspace a meteor shower | `FUN_00036928`, `FUN_00073e48`, `FUN_00051dd0`, `FUN_00054ca4` |
| Evacuating | at once | a mark with Palm's jokes (above) and the profitable-colony question, the income off the net, the share to the others; carried out at End Turn | `FUN_0003734e`, `FUN_00051184` |
| Dip Into Savings | an amount | 0-30 % (tFRM 2000's slider) of Ship Savings each turn as next turn's money; the Savings bar given away and locked | `FUN_000743f6`, `FUN_00054d94`, `FUN_00049f82` |
| Dragging a bar | the remake's own | 5.0.5's redistribution, the same code; locked bars keep their shares | `FUN_00049496`, `FUN_00049f82` |
| Buying | no limit by people; interest unchanged | no more ships a turn at a colony than its people (counted before the money check); the interest worked out again; new ships join a fleet of the design bought this turn | `FUN_0004435a`, `FUN_0004d9d6` |
| Colony list | star order | a new colony in front; sorted by income each turn | `FUN_00056d34`, `FUN_000583aa` |
| Battles | one battle at a star, Palm's own order | two when ships arrive late (each its own record, replay and reports; `duel` 0 and 1), sides in viewing order, designs last to first; reports with "and your allies", the enemy's face for one enemy, "You just watched some of your allies fight"; big battles; the loser's record of the owner | `FUN_0002010e`, `FUN_00020cc8`, `FUN_00021960`, `FUN_000566e4`, `FUN_00022a6e` |
| Debris when every side is beaten | put on the planet | lost (no side standing takes it) | `FUN_00021960` |
| Arrivals and movement | everyone told | "has arrived" by 5.0.5's rule, allies told of arrivals at stars not theirs, fleets wait when the next hop is too far or to load colonists | `FUN_00053702`, `FUN_00053ac0`, `FUN_0005613e` |
| Novas and Armageddon | | the red-star warning every turn, the miracle reports, a fizzled device trying again every turn | `FUN_00054498`, `FUN_00054832`, `FUN_00054296` |
| Milestones | | chained, as 5.0.5 | `FUN_00058206` |
| Winning | Palm's own reading | 5.0.5's routine (warning 0x469, winners 0x436 with the master points capped, 0x434, 0x435) | `FUN_000586fc` |
| Master points | the whole award | at most the cap noted at the new game (halfway past your next rank), once per game | `FUN_0002a906`, `FUN_000395a6`, `FUN_000414a6` |
| Computers | a separate port | 5.0.5's port: they plan with the net and this turn's money in the coming year, ResolveSpending, evacuation by mark, terraform wishes where the bar isn't done, Tankers in attack fleets arriving late and defending, split fleets with a full tank, busy satellites left out of a colony's defence | segment 6 (table below) |
| Starting shares | 167 per mille each; Abundant 650/250/100/50 | the creator's research 180 × 5 and Radical 100; budget 650/250/100, an Abundant player 550/200/150/100 with the second colony third and the home fourth (computers 650/250/50/50) | `FUN_000395a6`, `FUN_0002b274`, `FUN_00026304` |
| Evacuate jokes | 5.0.5's | Palm's (above) | `FUN_0003734e` |
| Star names | 5.0.5's | Courasant for Antares (tSTL 6060) | tSTL 6060 |
| Hints | 5.0.5's STR# 6021.4-43, one every 10-year step (`FUN_10072a10`) | tSTL 6021.4-43, one every turn by the system's random numbers | `FUN_000500d4`, `FUN_00029b08`, `FUN_00027c4c` |

## How the routines pair up

| Step | Palm | 5.0.5 |
|---|---|---|
| End Turn, one 10-year step | `FUN_0005000c`, `FUN_000500d4` | `FUN_100728d0`, `FUN_10072a10` |
| Surrender, interest, dismantling | `FUN_00051b2c`, `FUN_00050ed4`, `FUN_00051dd0` | `FUN_100742b0`, `FUN_100737b0`, `FUN_10074580` |
| Colony support, terraforming and mining, research | `FUN_00051184`, `FUN_00051446`, `FUN_00052832` | `FUN_10073a80`, `FUN_10073d70`, `FUN_10074f90` |
| Moving, departing, RestoreStarsBars | `FUN_00053702`, `FUN_00053ac0`, `FUN_00053c48` | `FUN_10075b80`, `FUN_10075f10`, `FUN_10076070` |
| Battles | `FUN_0002010e` … `FUN_000230b2` | `FUN_1007e870` … `FUN_100819f0` |
| Armageddon, novas, ReactToSupernova, scrap metal | `FUN_00054296`, `FUN_00054498`, `FUN_00054832`, `FUN_00054ca4` | `FUN_10076680`, `FUN_100769b0`, `FUN_10076d20`, `FUN_10077110` |
| Income and growth, refuelling, colonizing and exploring | `FUN_00054d94`, `FUN_00055844` | `FUN_10077200`, `FUN_10077aa0` |
| Pass 2b | `FUN_0005613e`, `FUN_00056244`, `FUN_000566e4`, `FUN_000563ec`, `FUN_00058206`, `FUN_000585fc`, `FUN_00053d74`, `FUN_00056828`, `FUN_00056a4c`, `FUN_0005249e`, `FUN_0005253a`, `FUN_000583aa` | `FUN_100782a0`, `FUN_10078390`, `FUN_10078840`, `FUN_10078560`, `FUN_1007a3f0`, `FUN_1007abb0`, `FUN_100761c0`, `FUN_10078990`, `FUN_10078bd0`, `FUN_10074c10`, `FUN_10074cd0`, `FUN_1007a5e0` |
| Explore, colonize, give up a colony | `FUN_00056ac6`, `FUN_00056d34`, `FUN_00057076` | `FUN_10078c80`, `FUN_10078e80`, `FUN_10079190` |
| Radical discovery and hand | `FUN_0005730c`, `FUN_00058016` | `FUN_10079360`, `FUN_1007a180` |
| Winner, difficulty at the end | `FUN_000586fc`, `FUN_00058bee` | `FUN_1007acf0`, `FUN_1007b2c0` |
| Interest, mining, MetalToMoney | `FUN_00029b40`, `FUN_0002a5e2`, `FUN_0002a6bc` | `FUN_10054de0`, `FUN_10055d90`, `FUN_10055e30` |
| Ranks, master points, cap, difficulty | `FUN_0002a78a` … `FUN_0002a96c` | `FUN_10055ed0` … `FUN_100560a0` |
| Galaxy, star, players, personality | `FUN_000232e6`, `FUN_00025f4a`, `FUN_00026304`, `FUN_0002746e` | `FUN_1006c4d0`, `FUN_1006f280`, `FUN_1006f640`, `FUN_100704d0` |
| Bars | `FUN_00033180`, `FUN_000332d6`, `FUN_0003399c` | `FUN_100712b0`, `FUN_10071430`, `FUN_10071a50` |
| Fleets, DeterminePath, ship costs, buying | `FUN_0004adc0` … `FUN_0004c22c`, `FUN_0004ce40`, `FUN_0004d9d6` | `FUN_1007bcb0` … `FUN_1007d260`, `FUN_1007de60`, `FUN_1007e4a0` |
| Computers | `FUN_0006000c` … `FUN_00067fd6` (45 routines) | `FUN_10081af0` … `FUN_10088fd0` (45) |

## The 5.0.5 behaviours, checked one by one in the Palm code

Each CONFIRMED the same as `js/rules-original.js`, so the Palm ruleset uses it:

- **The turn routine**: the same calls in the same order (above); the computers plan in
  their own pass 1, after the year has moved on; the 2010 hand (0x466); the clamps;
  the gifts and canned messages delivered in pass 2b (0x44c-0x44f).
- **Per-mille money**: `FUN_00051446`, `FUN_00052832`, `FUN_00054d94` share each slot's
  money as trunc(M × pm / 1000) under $2,000,000, trunc(M / 1000) × pm above.
- **Marks for dismantling** (`FUN_00036928`: the mark at fleet +0x72, sound on setting
  it, a fleet bought this turn un-bought with its first-ship price when none of the
  design is left, the interest worked out again) and **evacuating** (`FUN_0003734e`:
  colony +0x11, the net −+ the colony's income, GiveBarPercent to 0, sounds 7002 / 4000).
- **Dip**: `FUN_0007437e` sets the slider 0 to 30; `FUN_000743f6` keeps the percentage
  (player +0x56) and gives the Savings share away; `FUN_00054d94` takes it from Ship
  Savings in pass 2 and counts it as income.
- **Bar drag**: `FUN_00049496` is `FUN_1008a7a0` line for line (in proportion; all to 0
  under a rise; the fall split when all are 0; the dragged bar 1,000 less the others or,
  dragged to 0, the first bar taking the rest); `FUN_00049f82` locks a colony being
  evacuated, a finished colony and Savings while dipping.
- **Buying limits**: `FUN_0004435a` (the count at most the colony's people less the ships
  built there this turn; a type marked for scrapping 0) and `FUN_0004d9d6`.
- **Late-arrival battles**: `FUN_0002010e`, two passes, the second with the ships whose
  stance byte has bit 1 and that arrived this turn.
- **Colony order**: `FUN_00056d34`, `FUN_000583aa`.
- **Movement**: `FUN_00053702`, `FUN_00053ac0`.
- **Novas**: `FUN_00054498` (from 2750, 94 in 100 to go on, a new red star when
  rand(1, 11) × rand(1, 9) < 2 and none is red). The Palm program draws the two in the
  other order from 5.0.5; with the remake's own random numbers this changes nothing.
- **Milestones**: `FUN_00058206`, chained.
- **Master-point cap**: `FUN_0002a906` (halfway past your next rank, `FUN_0002a7e4`),
  noted at the new game (`FUN_000395a6`, player +0x28), applied at the win
  (`FUN_000586fc` for the report, `FUN_000414a6` for the points, once per game).
- **The computers' spending**: `FUN_00064866` is ResolveSpending.

## Battle reports, replays, scrap marks, ranks and hints

- **Battle reports** (`FUN_00021960`): the codes and their arguments are 5.0.5's
  (0x3f3, 0x40c, 0x40d, 0x40e, 0x47f, 0x42f, 0x430), so `aftermath505` writes them with
  `won` set (0x40c, 0x40e and 0x47f won; 0x3f3 and 0x40d lost). The pictures come from
  the same table as 5.0.5's (`FUN_000292f8`; 0x40d the enemy's hat when there is one
  enemy, values 200-208), the sounds from the Palm system sounds (`FUN_0002c17e` turns a
  5.0.5 sound number into one, when Sound is on).
- **Replays**: each battle is its own record with its own seed (rand % 5000), and the
  battle screen replays it (`FUN_00030306` calls `FUN_00020736`), so a star with late
  arrivals has two (`duel` 0 and 1).
- **Scrap marks**: the words are "Dismantle Current Fleet" / "Dont Dismantle Current
  Fleet" (tSTL 6001.16-17), as 5.0.5's.
- **Ranks**: resource `RANK 1000`, the same 25 ranks, points and unlocks; a new rank
  shows tFRM 2900, where you may name a star for later games (built: `rs.nameAStar`; the
  form's words are the remake's). New Game takes up to five kept names in a row from
  SysRandom(0, kept − 5) (`FUN_000692c4`), and the galaxy set-up gives them the first
  places of the star list and shuffles it (`FUN_00025f4a`), as 5.0.5 does.
  The save (`FUN_00075c40`, button 0xb56 Cool!; CONFIRMED October 2026): the field
  (0xb55, maxChars 11) cut to 11 letters (StrNCopy 0xb); a blank name, or one whose
  first byte is above 127, saves nothing; a name equal to a kept one, letter case
  aside (`FUN_0002a4b4`), is refused with tSTL 6004 item 10, "Sorry, but there is
  already a star with that name. How about a different name?" (`FUN_0002c438`); one
  longer than 11 with "That star's name is too long!" (never, the field stops at 11);
  else it is added at the end of the kept list (prefs +0x2e8, 12-byte records;
  `FUN_0002b636` grows the array by one, `FUN_0002b9ee` only trims spare room: no limit,
  no replacing) and the preferences saved. The star list itself isn't looked at. The
  form's words: title "Congratulation!", "Congratulations!", "You have achieved  the
  rank of:", "You may name a star for use / in future games:", Cool! and Nevermind.
  Built (`rs.nameAStar`).
- **The compact figures** (`FUN_0002c664`, CMiscUtilsPalm +0x6c, tSTL 1001 items
  46-64; CONFIRMED October 2026): each screen tests the figure and calls it instead
  of the full form (+0x68) past a size: the money panel (`FUN_00047f54`, labels tSTL
  6001 "Metal:", "Savings:", "Income:"): Metal from 1,000,000 or below 0, Savings from
  $10,000,000 or below 0, Income from $100,000,000, the bracketed changes from 10,000
  either way; the planet panel (`FUN_0003b4e0`): Metal from 1,000,000, Income from
  $10,000,000; Build Ships' cost and metal (`FUN_00044722`, "no cost" at 0) from
  1,000,000; the dip's amount on the Savings bar (`FUN_0004a016`) from $1,000,000; one
  figure of `FUN_00079676`. The forms: "$M,KKK K" for 1 to 9 million, "$M.xx M" from 10
  million, "$K.0u K" under 100,000 (u / 100 printed %02ld: 12,345 is "$12.03 K"),
  "$K K" else; negative in brackets with "$", with "-" without. Built for the money and
  planet panels (`rs.shortMoney`, `moneyPalm`); Build Ships and the dip keep full figures.
- **Numbers**: reports write every number in full with commas (`FUN_0002c510`, the
  CMiscUtilsPalm method +0x68 that the report formatter `FUN_00027c4c` calls), not
  5.0.5's "12,345K"; the compact money of tSTL 1001.47-62 ("$1.23 M", "$12 K",
  `FUN_0002c664`) belongs to screens the remake doesn't have.
- **Hints**: one every turn while the preference is on (`FUN_000500d4`, report 500;
  `FUN_00027c4c` reads tSTL 6021 at a SysRandom index from 4 to 43; the demo 4 to 52).
  `rs.hintTexts` holds them.

## Setup and the New Game window

| What | Palm 1.0.4 | Status |
|---|---|---|
| Star count | worked out as in 5.0.5, then kept between **19 and 90** (5.0.5: 220) | CONFIRMED (`FUN_000232e6`) |
| Layouts | 5.0.5's seven shapes (`FUN_000240aa` Circle, `FUN_0002472c` Spiral, `FUN_00024f04` Cluster, `FUN_000243c2` Ring, `FUN_00025360` Grid, `FUN_00023e66` Random, `FUN_0002552e` Hex) | CONFIRMED |
| Alliances, Luck in Battles | no check boxes (tFRM 1200 has only Best Buddies); the options keep the default 0x17 (bit 1 alliances, 2 novas, 4 luck, 0x10 humans start allied); Best Buddies is 0x20 | CONFIRMED (`FUN_0003825a`, `FUN_0002b274`) |
| Number of computers | 1 to the rank's limit; no "Any (1-8)" | CONFIRMED (`FUN_00038e72`) |
| Other settings and defaults | as 5.0.5 (4 computers, Circle, size 20, density 10, IQ 70, 10 years) | CONFIRMED (`FUN_0002b274`) |
| Locking settings by rank | as 5.0.5 | CONFIRMED; not done (as for 5.0.5) |
| Starting money, metal, population, technology, ships, designs, borrowing limit | as 5.0.5 | CONFIRMED (`FUN_00026304`) |
| Starting shares | the creator's from the preferences (above) | CONFIRMED (`FUN_000395a6`) |
| Computer skill and personalities | as 5.0.5 | CONFIRMED (`FUN_00026304`, `FUN_0002746e`) |
| Computer names | 5.0.5's: for 8 slots the sex SysRandom(1, 2) == 1 a man (a woman one time in two), a name of that sex (`FUN_0002bf90`: the Preferences' past players, then tSTL 6280 / 6281, the same 20 and 22 names as 5.0.5's STR#), drawn again while an earlier slot of the same sex has it; a computer whose name begins another player's, or is the start of it, renamed from the designers' names (`FUN_00023cda`, 5.0.5's two lists of 16); up to five star names you chose at a new rank put in the galaxy | CONFIRMED (`FUN_000692c4`, `FUN_00023cda`); the chosen names not |
| Player slots | 9 (5.0.5: 16): the alliance masks for 9; one human (the Players window's Add, `FUN_0003412a`, only while there are no players); up to 8 computers | CONFIRMED (`FUN_000232e6`, `FUN_0003412a`) |
| Ship type names | 5.0.5's routine (`FUN_0004cd18`), tSTL 6010-6016 the same lists | CONFIRMED |
| First messages | with the hints preference on (prefs +0x209), tSTL 6021.0, the credit (1000), the artwork (1002), 6021.1-2, then "Palm OS version by Christopher Cotton and Steve Orens of Mobilefreon (tm)" (1159); with it off 1000, 1002, 1159 | CONFIRMED (`FUN_00026304` @000266fc-000268cc, `FUN_0002be5c`) |
| Difficulty rating | 5.0.5's formula; at a win × 0.97 per human after the first, × 0.95 per human who surrendered to a human (game +0x1a9, `FUN_00051b2c`), + 1 per human winner after the first, − 1 per human who didn't win; 0 when game +0x1d0 is set | CONFIRMED (`FUN_0002a96c`, `FUN_00058bee`) |

## Randomness

| What | Palm 1.0.4 | Status |
|---|---|---|
| Random numbers | `Random(lo, hi)` = lo + next() mod (hi − lo + 1), next() the next of 5,000 long words of resource `RAND 1000`; a new game starts at (seed mod 5000); the position is saved with the game | CONFIRMED (`FUN_00029abc`); the remake draws from the same 5,000 since 24 Dec 2026: they are 5.0.5's, number for number, but **after the last the Palm goes back to the second** (`FUN_0002c34a`), 5.0.5, iOS and Android to the first |
| SysRandom | the hints and the Message History's Evacuate jokes | CONFIRMED (`FUN_00029b08`) |

## Computer players (`js/ai-palm.js`)

The computer turn is `FUN_00060178` (5.0.5 `FUN_10081cc0`); its 45 routines are 5.0.5's
45 in the same order (`docs/coverage-palm.md` pairs them). Every random draw in the 26
routines of the turn has the same range in the same place. So `js/ai-palm.js` registers
the 5.0.5 port of `js/ai-original.js` for the Palm ruleset. It replaces an earlier,
separate port of the Palm routines, which differed from `js/ai-original.js` in a few
places; in each, the Palm code sides with `js/ai-original.js`:

- a fleet split off at a star starts with a full tank, a Biological's empty
  (`FUN_0004adc0`, 5.0.5 `FUN_1007bcb0`);
- the satellites counted for a colony's defence leave out satellite fleets already
  given something to do (fleet +0x73, `FUN_0004d89e`, 5.0.5 `FUN_1007e380`);
- terraforming is wished for at each colony of class 9 or 10 whose Terraform bar isn't
  done, with no other test (`FUN_00060c9c`, 5.0.5 `FUN_10082690`);
- the year tests use the coming year (`FUN_000500d4` adds 10 before pass 1);
- a Tanker's route goes through stars whose record is of this year (`FUN_0004c22c`).

The steps: 1 `FUN_00067ebe`; 2 `FUN_000654e6`, `FUN_00065a46`; 3 `FUN_00064bd8`; 4
`FUN_000672b8`; 5 `FUN_00067fd6`; 6-8 `FUN_00065b5e`, `FUN_00065d16`, `FUN_00065f30`; 9
`FUN_000661fa`, `FUN_00066eb0`; 10-16 `FUN_00060506` research, `FUN_0006053a` colony
support, `FUN_00060c9c` terraforming, `FUN_00060e76` exploring, `FUN_000611f4` attacks,
`FUN_00061796` colonizing, `FUN_000620b6` satellites; 17 `FUN_000626d8`; 18-19
`FUN_00062cba`, `FUN_00062f2c`; 20 `FUN_0006455e`; 21 `FUN_00064866`.

## Found for 5.0.5

Reading the Palm code beside 5.0.5's turned up three places where `js/rules-original.js`
differs from both programs:

1. **The growth-slowed report** ("%s's population growth rate has slowed.", 0x408) is
   sent only in the branch for a colony earning −7,499 or more (`FUN_10077200`; Palm
   `FUN_00054d94`); the remake sent it for new colonies too. Fixed in `income505` (both
   rulesets; it doesn't change the games' course).
2. **An Abundant start** (`FUN_1006f640` @slot 3; Palm `FUN_00026304`): the second
   colony takes the third slot of the colony list and the home's record, copied to the
   fourth, gets 50 per mille, so the shares are 650 + 250 + 50 + 50 = 1,000, not 1,050
   with the home third. And the human creating a game gets the preferences' shares
   (`FUN_1006579c`; defaults in `FUN_10072490`: research 180 × 5 and Radical 100, budget
   650 / 250 / 100, Abundant 550 / 200 / 150 / 100). Checked in the 5.0.5 decompile and
   now done in `js/rules-original.js` `afterSetup` and `creatorShares505`, for both
   rulesets (`docs/original-findings.md`, section 3); the Palm ruleset's games are as
   they were.
3. **The Radical Research window** (`FUN_1005f280`, dialog 0x99; Palm tFRM 3000): with
   a full hand, the player may cancel one radical program. `docs/coverage-505.md` lists
   the routine as a report list; it is a rule-touching window (corrected there). Built
   for both rulesets since (`rs.radicalHand`).

Also, the research shares (player +0x80) are per mille as they stand; the skin's
Technology bars store them as fractions of 1 once drawn, which made `research505` give a
human almost nothing. `research505` now reads fractions as per mille (a total of 2 or
less); computer players' shares are per mille, so the test games don't change. 4.0.5's
research (`js/rules-405.js` `research`) had the same slip and reads them the same way
now; `tools/human-play.js` plays a human through the page in every ruleset to catch
any other.

## Pictures (for a Palm skin)

All pictures are `Tbmp` resources, drawn by `FUN_0001445c` (DmGetResource 'Tbmp',
WinPaintBitmap; nothing is drawn if the resource is missing).

### Planets on the galaxy map (`FUN_000128e8`)

At zoom levels 1–4 a star is a small coloured square, with no pictures. Above that:

- **Selected star**: 3101 (the green ring), drawn first, 11 px left and 10 px up.
- **Red or exploded star** (the star's nova counter, star + 0x14, is not 0): 2712;
  2713 when the counter is above 70; 2714 above 90 (this includes a star that has
  exploded, whose counter holds the year). No planet picture is drawn.
- **Explored star** (your record of it has a year ≥ 2000): the planet picture from
  `FUN_000144b4`: the gravity ratio star ÷ your home × 100 picks the size: ≥ 251 → 2101,
  201–250 → 2102, 126–200 → 2103, 76–125 → 2104, 51–75 → 2105, 40–50 → 2106, under 40 → 2107.
  **2201–2207 are the same sizes for a small drawing box** (under 26 px), not mined
  planets.
- **Seen but not explored, nobody's** (your record's second date ≥ 2000, owner none):
  2708.
- **Unexplored**: 2706 if one of your fleets is heading there, otherwise 3000 (the "?").
- **Someone else's colony**: their hat, 2818 + the player's hat number (+9 for the
  other Player Sex), 2918 + … in a small box; then 3400 (gold halo) if you are allies,
  3401 (blue halo) if best buddies (`FUN_00014670`).
- **Your colony** (explored, yours): `FUN_00013580` / `FUN_000145ac` draw your hat by the
  star's rating (0–20, `FUN_00033f00`): above 15 → 2801, 6–15 → 2802, 2–5 → 2803, 0–1 and
  not profitable → 2804; +4 (2805–2808) for the other Player Sex; 2901–2908 in a small
  box.

`FUN_0001456c` and `FUN_0001458c` work out 2505/2605 and 2701/2702 but the results are
thrown away; 2703–2705, 2707 and 2709–2711 were not found in use.

### Ships in battles (`FUN_000310a6`, called from the battle screen `FUN_00030a80`)

- **The planet** (no design): 6009, the striped planet.
- **Special pictures** (`FUN_00030e04`), in this order (types: 0 Scout, 1 Dreadnought,
  2 Fighter, 3 Tanker, 4 Colony Ship, 5 Satellite, 6 Biological):
  Biological W < 7 → 6000; Biological W 13–15 → 6001; other Biologicals → 6002;
  Scout W 1 → 6014; Dreadnought W > 30 → 6006; Dreadnought W 8, R 11–13, Mini > 1 →
  6005; other Dreadnoughts → 6004; Fighter W < 9 and Speed > 5 → 6007; Fighter W 12 and
  S < 11 → 6008; Satellite W 5, S 4–6 → 6010; W 15, S 14–16 → 6011; W < 9, S 10–14 →
  6012; S < 5, W 16–20 → 6013.
- **Other Satellites**: 6400 + clamp((W − 1) ÷ 6, 0, 4).
- **Other ships**: three parts side by side, 20 px apart: engine 6200 +
  clamp((R + V − 8) ÷ 5, 0, 5), hull 6300 + clamp((S − 1) ÷ 6, 0, 4) (Colony Ship: 6003,
  Tanker: 6015), nose 6100 + clamp((W − 1) ÷ 5, 0, 5). 6105 and 6205 don't exist, so the
  top engine and nose are simply not drawn (a bug in the original).
- **Destroyed**: 5000, 5001, 5002 drawn one after another (`FUN_0003137a`).

No ship pictures are drawn in lists. 8010 and 8011 were not found in use.

### Report pictures (`FUN_00013250`, table `FUN_000292f8`)

Report n gets picture 9000 + table(n); the table is 5.0.5's (`msg_pic` of
`FUN_1009d670`) except 1159 → 9051. Table values 200–208 mean "player k's hat"
(`FUN_00014670`, as on the map). Reports 1033–1035 (`0x409`–`0x40b`, exploring) draw
the explored planet's picture instead (`FUN_000144b4`). Reports 1003–1007 (technology
levels) print the new level over the picture.

### Other pictures

3201–3207 are the galaxy-shape icons of the New Game windows (Circle, Spiral, Cluster,
Ring, Grid, Random, Hex; `FUN_00070938`, `FUN_00070a86`); 3300–3302 the list marks
(cross, smiley, frown) of the Enemies and Allies screen (`FUN_00076988`); 9401–9402 the
Armageddon device off and on (tFRM 3300, `FUN_00071acc`), 9403–9404 the won and lost
pictures (the cowboy on his planet, the angel: the Game Over form, `FUN_00071e06`);
1170–1173 scroll arrows; 1007 the splash screen.


## Changes to the shared code

- `js/rules-original.js`: `is505(G)` is the ruleset flag `turn505` (not enumerable on the
  5.0.5 ruleset, set by the Palm ruleset); `income505` sends 0x408 only for established
  colonies; `research505` reads research shares kept as fractions. `makeGalaxy()` takes
  an optional cap on the star count (from before).
- `js/skins/classic/ui.js`: `rs.hintTexts`, a version's own hints, one every turn
  (README hook list).
- The 5.0.5, 1.2, 2.0, 3.0.1, 4.0.5 and Claude test games are the same, byte for byte.

## Second pass (October 2026): 5.0.5's last engine defaults, checked in the Palm code

- **Player slots**: 9, one human and up to 8 computers (above); `maxPlayers: 9`, `maxHumans: 1` (7 Dec 2026; until then the
  remake's hot seat let 8 people play). The patch's `palmHotSeat` lets up to 8 take turns, sharing the nine places
  (12 Dec 2026: up to 20 people and 20 players, the 10th to the 20th in new colours of the nine outfits, `docs/fixes.md`).
- **The computers' names and sexes**: 5.0.5's routine (`FUN_000692c4` beside
  `FUN_10059570`; the rename `FUN_00023cda` beside `FUN_1006d0c0`, which this file
  listed before as the star names). The draws are SysRandom's, as 5.0.5's are the
  clock's; the Palm ruleset takes 5.0.5's `computerIdentity`.
- **Ship type names**: `FUN_0004cd18` is `FUN_1007dcf0` (the game's numbers for set-up,
  Radical and the computers, SysRandom for the design window, `FUN_000436f8`); the
  decoy is a Fighter record (class 2) as in 5.0.5.
- **The first messages**: the Palm's own (above), `welcome` in `js/rules-palm.js`.
- **Messages a turn**: the Palm game doesn't count a human's (`FUN_000371d6`,
  `FUN_000754b6`); a fourth is written over the gifts (player +0x1b0). Played as no
  limit; the 1.0.4.1 patch keeps to three (`palmMessages`).
- **Organize Fleets** (tFRM 2300): Group All (`FUN_00079a18`) and Split
  (`FUN_00079ea8`) are 5.0.5's, so the 5.0.5 merge and split rules apply; moving a pile
  (`FUN_000790ea`, `FUN_0004af48`) is the Palm's own (a new fleet with a full tank;
  into another fleet, its own fuel kept and its colonists replaced): built, `rs.pileMove`.
- **Routes on the map**: 5.0.5's DeterminePath (`FUN_0004c22c`).

## Bars and battles (October 2026)

Joe Williams' three notes (the bars' scale, the bars that lock at zero, the ships in
battles), read in the Palm code:

- **The scale.** `FUN_00049e32` builds 5.0.5's table in the soft float: for each of the
  bar's w pixels (control +0x10), trunc(10 × (e^(77 i / w / 32.11 + 2.302) − 10))
  (`FUN_00044f6a` is e^x; 32.11 is the double 0x40400e147ae147ae), the last 1,000.
  `FUN_00049db4` gives a share's pixel, `FUN_00049496` puts the pen's pixel through the
  table (control +0x20), and `FUN_00048e7a` draws the bars and the grid at 100 ... 1,000
  per mille on it. Budget and technology bars alike (the control's kind, +0x28, 2 or 1).
  The grid is not 5.0.5's (CONFIRMED, October 2026): after the bars and before the
  names, ten solid 1-pixel lines (`WinPaintLine`) at x = left + `FUN_00049db4`(100k),
  from the list's top (0) to its last row's bottom, so through the bars and the gaps,
  in colour-table entry 3 (`FUN_00014418`: the app's table at A5-0x16b6, 24 palette
  indices, e7 00 00 a5 7d ...; entry 3 index 0xa5, #666666; on a grayscale screen the
  table at A5-0x169e, gray 5 of 15); no black tick at the top; a black line 1 left of
  the bars' left edge from the top. The remake: `rs.barGrid` `{ n: 10, tick: 0, line:
  true, color: '#666666', tech: true }`, drawn through each bar (not the gaps).
  The remake: 5.0.5's `rs.barScale`, for every pointer. CONFIRMED.
- **The lock.** `FUN_00049f82` is `FUN_1008a030`: a colony being evacuated (colony +0x11),
  a finished colony (+2 and +4 both −1), Savings while dipping (player +0x20 above 0); a
  technology bar below 0. A tap on Savings while dipping opens Dip Into Savings
  (`FUN_00049496` → `thunk_FUN_000741a6`); on another locked bar nothing happens, no
  sound. `FUN_00048e7a` draws a locked bar without its bar and its words 11 pixels in
  (`FUN_0004a016`): "Evacuating" (tSTL 6001.31; drawing it also sets the evacuating
  colony's share to 0, `FUN_00049d66`), the finished colony's income, "-N% " and N % of
  Ship Savings as a negative number ("-%ld%% ", @0x4a1a0). The remake: `barLockedPalm`.
  CONFIRMED.
- **The battle window** (`FUN_00030a80` and its caller `FUN_00030768`, a group; the words
  `FUN_0004b864`, whose decompile fails, from its disassembly): "Review Battle at %s in
  %ld" (6003.12). Two columns, x 1 and 90, by the group's side byte (5.0.5's: the
  viewer's side on the left), 140 pixels of rows showing at a time, scrolled. Each group
  is one ship picture (`FUN_000310a6`, no pile), shaded by its damage (`FUN_0001445c`
  clipped to the damage), its owner's hat, over it the owner's name, "+name" when the
  side's luck is good and "-name" when bad ("+%s", "-%s" @0x30a78), and under it the
  words: "%ld %s (%ld/%ld)", "1 %s (%ld/%ld)", "%s (%ld/%ld)" (@0x4b920) with the class's
  name (the singular: "3 Fighter (5/4)"; settled 12 Dec 2026: the call is the -$286a(a5) object's vtable +0x50, `FUN_0002bf1c`
  (vtable at A4-$1876, entry A5-$a98, jump table to 0x2bf1c), which reads tSTL 6002 at the class plus 7 when its flag is set; every caller
  clears the flag, and 6002 holds the 7 singulars, "Scout" to "Biological", then the 7 plurals) and the design's
  own Weapons and Shields, no design name; "%ld/%ld %ss" (6003.14) with losses; "one
  dead %s" / "%ld dead %s" (6003.10-11): an all-dead group is always "%ld dead %s" with
  the group's first count, even for one ("1 dead Fighter (5/4)"; read from the disassembly of
  `FUN_00030a80` at 0x30ace: string id 0xc, count, then `FUN_0004b864` with count 0 giving
  "%s (%ld/%ld)"; 6003.10 isn't loaded there) CONFIRMED; a colony "%s People" (`@0x30df2`), "%s of %s People
  survived" (6003.15) or "%s People killed" (6003.9). The remake: `battlePanelPalm`.

What changed in play: nothing in the rules. The bars are on the log scale for the mouse
too, and a locked bar refuses the drag and says why. Not read: the damage shading's look.

## Still open

`docs/research-log.md` (Palm) has the questions met and how they were settled. In short: the
debris lost when every side is beaten, the Message History's Evacuate keeping 5.0.5's
one-in-three, the Abundant shares, and the unused report 0x475 ("%s has just taken over
for the computer player %s.").

Checked against the code on 7 Dec 2026: every "done" and "built" item here is in `js/rules-palm.js` or inherited from
`js/rules-original.js`. Changed that day: one person a game unpatched (`maxHumans: 1`, the patch's `palmHotSeat`) and the
gift's giver told at the end of the turn (`giftNewsAtEnd`). What is left for the skin is `docs/status-palm.md`.

- **Many Scouts or Tankers** (done, `rs.manyShips`, inherited from 5.0.5): `FUN_00043754`
  asks tSTL 6004.36 / .37 ("Are you sure you want to build that many scout ships / tankers?")
  for a Scout (class 0) or Tanker (class 3) count above 9, as `FUN_1005cf40` does; any
  answer but OK sets the count to 0.

## A new galaxy, and the rating (24 Dec 2026)

`FUN_000232e6` makes the galaxy as 5.0.5 does (`docs/status-505.md`, item 27), from the same dice, but with x by the sine and y by the cosine, where 5.0.5 has them the other way: five games made on the emulator (`audit/palm-5/new-galaxies-2026-12-24/` in the
private repo) are the remake's to the last field (`node tools/galaxy-505.js`). The preferences begin with a turn time limit of 7,200 (+0x4e: two minutes), which no window shows and nothing counts, and `FUN_0002a96c` takes its 4 points off every
rating: the Creation window's 39, 41, 38 and 41 are now the remake's. The remake had been 4 too high, and so gave more master points for a win than the Palm.

## Its saved games (24 Dec 2026, `js/ho-palm-save.js`)

The file format is in `docs/game-file-20.md`, "The Palm". Games of its own (CloudPilot, the registered program) were opened in the remake and each turn played in both, a person's orders given with the program's own
"Play One Turn For Me": 61 turns, every field the same, the place in the dice too (`node tools/save-turns.js palm`; the saves: private repo, `audit/palm-5/turns-2026-12-24/`). One of the two games was begun and played to 2080 in the
remake, and opened and played on by the real program. What it showed, all mended:

- **The dice**: 5.0.5's table, with its own way round at the end (see "Randomness").
- **Scrapping divides first** (`FUN_00051dd0`): a person gets trunc(metal / 4) × 3 back, or trunc(metal / 8) × 7 with the recycling discovery; 5.0.5, iOS and Android multiply first. `rs.scrapDivFirst`.
- `makeAI` (`FUN_0002746e`) deals a computer 9 likings, one a seat; the others 16.
- **The $ screen** (`FUN_00048e7a`): the colonies stand in the player's own list's order, not by star number; the bars have 84 pixels (`FUN_0004884a`: 135 less 50 and one), not 90, their lengths from the program's own table (`FUN_00049e32`,
  `FUN_00049db4`), and the grid crosses the dividing line. Its ten lines stand where Jake's six captures of the screen have them.
- An opened game's Message History holds the file's earlier reports ("10 of 75").

Not tried: several people (the program has one), a game won or lost in the file.

## Built later (October 2026)

- **You Lost** (CONFIRMED, October 2026; `FUN_00041604` on report 0x433, the form
  `FUN_00071d66` / `FUN_00071e06`): the Game Over form, tFRM 3400 (156 x 156, "Game
  Over"), with tSTL 1001's "Unfortunately, you have been eliminated from the game..."
  (1-based 2; a win 1, then the rank, `FUN_00041348`; the demo's 3 and 4, with the "order
  the full version" lines in field 3405), Tbmp 9404 and OK. Built: `rs.youLost`; the palm
  skin's lost picture is now 9404 (it had shown 9401, the Armageddon device's).

- **Send Message** (built, October 2026; tFRM 2600, `FUN_00075266`, `FUN_000754b6`):
  "To Whom:" the others still in, "Say What:" Thank You, Sorry, %$*^&%!! (0x417 + item),
  OK and Cancel; delivered as 5.0.5's (`rs.cannedChat`).

- **Allow Debt box** (done, `rs.allowDebt: { box: true }`): `FUN_0004248a` reads check box 0x709 into the
  dialog's byte +0x1aa (0 when the form opens) and `FUN_0004435a` limits the count by Ship Savings with
  it off and by Ship Savings less the borrowing limit with it on. A plain check box in the window.
- **Research bars** (done, `rs.dragTech`): `FUN_00049496` drags them with the budget bars' code, per mille
  (`rs.dragTech`, js/rules-original.js `dragTech505` since 14 Dec 2026: 5.0.5's `FUN_1008a7a0` is the same code).
- **Tap on the Savings bar while dipping** opens Dip Into Savings: already done (`barLockedPalm`, `dip`).
- **Message History's Evacuate** (done, `rs.messageEvacuate`): `FUN_00040232`'s button, on a message about
  your own colony; 5.0.5's one-in-three jokes; an evacuating colony is let off without a question.
- **Report wording** (done, `rs.msgText`): tSTL 6020 against 5.0.5's STR# 6020: the decoy discovery (111),
  the miracle (157: "Your scientist have figured out how to prevent"), "wierd" (158), and no "$" in
  reports 101, 103, 126 and 148 (6020.100, .102, .125, .147). The rest differ only in the Palm's own quote
  bytes (and 6020.121's "10%%", which StrPrintF prints as "10%").
- **Organize Fleets** (built, October 2026; tFRM 2300, `FUN_000790ea`, `FUN_0004af48`,
  `FUN_0004adc0`): an arrow moves the whole selected pile to the other list's fleet or to
  "Empty Fleet" (a new fleet: no orders, not bought this turn, a full tank, a Biological's
  empty); the receiver keeps its fuel and orders, takes the pile's stance, and with Colony
  Ships its colonists are replaced by the ones that come (10 a ship, no more than there
  were). No Biological check. Group All and Split stay 5.0.5's (`rs.pileMove`,
  `organizeFleets: 'palm'`).

## The Give form (CONFIRMED, October 2026)

`FUN_000370ac` (three gifts, +0x1b0: "Sorry, but you may only give 3 gifts per turn."; no one:
Talt 2200), tFRM 2500 (`FUN_000745b0`, `FUN_000748d0`, `FUN_00074a6c`, `FUN_00074b36`,
`FUN_00074738`, `FUN_00074bfe`): "Recipient:" a popup of the others still in, on the first;
two feedback sliders 0-1,000 at 0 (disabled at 0 or less), amount trunc(have / 1,000) x k, all
of it at 1,000; amounts in full with commas, "$" for money; "$0"/"0" and the most under each
slider; Give records whatever the amounts. Built: `rs.giveWindow` ('palm').

## The panel's numbers (CONFIRMED, October 2026)

`FUN_000291dc` (tSTL 6003.1 "%ld.%1ld°F" / .2 "%ld.%1ld°C", with the "Temp in °C not °F" box): T = t − home + 720 in tenths;
°F is (T ÷ 10, |T| mod 10); °C is (T − 0x168) × 5 ÷ 9 with 0x168 = 360 (72.0°F reads 20.0°C); the gravity is `LDIV(g × 100, home g)`
printed with tSTL 6003.0 "%lu.%02luG". See `docs/dos-findings.md`, "The panel's numbers".

## The reports' numbers (CONFIRMED, October 2026)

Reports 0x409 / 0x40a call `FUN_000291dc(t, home t, buffer, the Celsius box)`, the panel's routine, for "Temp: %s", and print the
gravity r (g × 100 ÷ home g) as "%lu.%02luG". `docs/dos-findings.md`, "The reports' numbers".
