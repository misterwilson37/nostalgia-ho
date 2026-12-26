# Fallbacks: what the engine decides when a ruleset doesn't

Each ruleset plays one original version from its decompiled code. The engine
(`js/engine.js`) holds the mechanics every ruleset shares, and many of its steps
ask the ruleset first: `rs.hook ? rs.hook(...) : <engine default>`. When a
ruleset leaves a hook out, the engine default is what that version plays. This
file lists those places, and says for each one whether the version's own
findings (`docs/*-findings.md`) confirm the default is what the version did.

`node tools/fallbacks.js` prints the hooks each ruleset leaves to the engine and
fails when one of them isn't listed in the tables below, so this file can't fall
behind the code.

## No ruleset is a fallback any more

The remake's own rules (`claude`, `js/rules-claude.js`) used to stand in whenever
something was missing. That is gone:

| Where | Before | Now |
|---|---|---|
| `rules(G)` (engine) | no game, or an unknown `G.rules`: the `claude` ruleset | an error. With no game a skin names the ruleset: `HO.rulesById(id)` (also an error for an unknown id) |
| `aiOf(G)` (engine) | `AIS[rs.ai \|\| rs.id] \|\| AIS.claude` | `AIS[rs.ai]`; every ruleset names its computer players (`rs.ai`), and a missing one is an error |
| `newGame(opts)` (engine) | an unknown or missing `opts.rules`: `claude` | an error |
| `load(str)` (engine) | no `rules` field: `claude` | kept, as a documented migration in `upgradeSave`: saves made before commit 0198d39 ("Move the Claude rules and computer players out of the engine") have no `rules` field, and the remake's own rules, now `claude`, were then the only rules. A save naming a ruleset the remake doesn't have is an error, shown to the player (the bug report window, with the save to attach) |
| classic skin, Ho menu > About with no game | `HO.RULESETS[id] \|\| HO.rules(null)` | the rules chosen last in New Game (`ho5.rules`), else `HO.newestRules()` (`chosenRules()`) |
| classic skin, Help's manual with no game | `ho5.rules`, else `'claude'` | the same `chosenRules()` |
| classic skin, hover help with no game | no rules-specific texts | the texts of the `chosenRules()` ruleset |
| classic skin, New Game | the Claude settings box for any ruleset the window has no box for, and `HO.newGame` with the Claude settings as the last `else` | the Claude box only for `claude`; 1.2 (no New Game window: `rs.fixOptions` sets every choice) by name; any other id is an error |
| `tools/test.js` | no ruleset named: `claude`; an unknown one: `claude` (through `newGame`) | a usage error (exit 2); an exception in New Game or a turn stops the test with the ruleset, seed, year and where it happened (exit 1) |
| `tools/human-play.js` | (uncaught page errors only) | also every exception the skin catches and shows in its bug report window (`[HO bug]` in the console) |

Defaults that remain and are not a ruleset fallback: `rs.fixes || []` (no
unofficial patch), `rs.features || {}` (no optional features), the version notes,
help texts and manual of a ruleset that has none (`window.HOVERSIONS`,
`HOHELP_RULES`, `HOMANUALS`: the 5.0.5 manual), and the text lists of `js/data.js`
(5.0.5's resources: star, computer and ship names, reports).

## Errors: the bug report window

An exception no longer leaves the game half done or silent. In the classic skin
(and every skin built on it):

- **End Turn** and **auto play** (`playTurn`): the game is saved just before the
  turn; if the turn throws, that save is put back, so a turn is never half played.
  The computers' turns run inside End Turn; the engine notes which computer's turn
  threw (`e.hoWhere`, from `during()` in `turnStep`).
- **UI handlers**: every handler made with `el()`, the map's pointer handlers, the
  bars, the message cards, the menus, the title buttons and the T key run through
  `guard()`; anything else (a timer) reaches the window's `error` and
  `unhandledrejection` events.
- Each shows one window in the skin's look: "Nice find! Something happened that
  this version's code didn't plan for, or that our remake got wrong. Want to send
  a bug report?", with **Send bug report** (a new GitHub issue on
  misterwilson37/nostalgia-ho, filled in with the ruleset and version, patch on or
  off, skin, year, where, the error and the top of the stack), **Keep playing**,
  and **Download the saved game** (the game as it was before End Turn, to attach).
  The same error comes up three times at most. `window.HOBUGS` lists what was shown.

## Engine defaults each original ruleset relies on

Status:

- **verified**: the version's findings (or coverage list) confirm the engine's
  default is what the version did; the citation is given.
- **unused**: the ruleset never reaches the default (a feature it doesn't have, a
  hook that replaces the step, a command it doesn't offer); the reason is given.
- **gap**: not confirmed. To check in the next pass over that version; not changed
  here (no ruleset's play was changed).
- **decided**: Mac 1.0 only, where its manual is silent: no 1.0 program survives,
  and Jake ruled (18 Dec 2026) that 1.0's rules are the remake's own reading of the
  manual, so the row says what the remake chose and why.

Every hook the engine asks for and not listed for a ruleset is the ruleset's own.
The engine's shared mechanics that aren't hooks (a leg's travel time, refuelling
order inside the rules' own refuel step, and so on) are each version's findings'
business; the DOS 2.0 "Inherited rules audit" covers them for 2.0.

### Every original ruleset

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| 12 | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| 12 | `playsOn` | a won game goes on, and so does one where every human is out | verified: `CheckForWinner @a4948`, `CheckEndGame @100702`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| 12 | `battleText` | the engine's battle report wording | unused: 1.2's battles (2.0's `battle20`) write their own reports (`reported: true`) |
| dos | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| dos | `playsOn` | a won game goes on, and so does one where every human is out | verified: `FUN_1040_3fa6`, `FUN_1050_09e3`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| dos | `battleText` | the engine's battle report wording | unused: `battle20` writes 2.0's reports (`reported: true`) |
| 301 | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | verified: `NewFleet` @130004 stops at the first fleet of its class or a later one, with no exception for satellites, which js/rules-301.js `fleetList` gives by class, the newest first |
| 301 | `playsOn` | a won game goes on, and so does one where every human is out | verified: `CheckForWinner @a731a`, `CheckEndGame @12085a`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| 301 | `battleText` | the engine's battle report wording | unused: 3.0.1's `battle` writes its own (`reported: true`) |
| 405 | `playsOn` | a won game goes on, and so does one where every human is out | verified: `FUN_0043bf98`, `FUN_0047fd97`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| 405 | `battleText` | the engine's battle report wording | unused: 4.0.5's `battle` writes its own (`reported: true`) |
| original | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| original | `playsOn` | a won game goes on, and so does one where every human is out | verified: `FUN_1007acf0`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| original | `battleText` | the engine's battle report wording | unused: `battle505` fights and reports every battle itself and returns nothing |
| palm | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| palm | `playsOn` | a won game goes on, and so does one where every human is out | verified: `FUN_000586fc`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| palm | `battleText` | the engine's battle report wording | unused: 5.0.5's `battle505` (same code) |
| mac20 | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| mac20 | `playsOn` | a won game goes on, and so does one where every human is out | verified: `CheckForWinner @a404a`, `CheckEndGame @10070c`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| mac20 | `battleText` | the engine's battle report wording | unused: 2.0's `battle20` (rules-dos), which the Mac code is (`DoBattleStage` @d0004 … `ResolveVictorFleetsAtStar` @d39c6, dos-findings) |
| mac405 | `playsOn` | a won game goes on, and so does one where every human is out | verified: `CheckForWinner @d2022`, `CheckEndGame @e0280`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| mac405 | `battleText` | the engine's battle report wording | unused: 4.0.5's `battle` (rules-405) |
| 12 | `computerIdentity` | the engine draws each computer's sex (`femaleComputers`) and name (`maleNames`, `femaleNames`) with the game's random numbers | verified: `DoGameSolidificationStuff` @a49d6 draws each computer's name with `RND` @12290 (a name from STR# 1999 at random, none the same and never a human's), and `RND` (the C library's `rand`) is 1.2's only generator |
| dos | `computerIdentity` | as above | verified: the names (`FUN_1040_4028`) and the sexes (`FUN_1050_1ec9` @1050:1fd5) are drawn with `FUN_1100_0000`, the game's `RND` (its error text "RND low > high") |
| mac20 | `computerIdentity` | as above | verified: Mac 2.0.1 has one generator, `RND` @121a6 (no `aSynchRand`), and `DoGameSolidificationStuff` @a40d8 draws the names with it |
| 301 | `computerIdentity` | as above | verified: `DoGameSolidificationStuff` @a741a seeds the game's generator with the galaxy's seed (`srand`, header +6) and draws the names with `RND` @11ea2, as 1.2 does; 3.0.1 has no other generator |
| 405 | `computerIdentity` | as above | verified: 405-findings, "Computers' sexes, and the names of the computers, are drawn with `aSynchRand`, not the game's random numbers" on the Mac (Mac 4.0.5 differs, 7), so the game's on Windows (`FUN_004768cc`, coverage-405) |
| 12 | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (1.2's own report texts, rules-12); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| dos | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (2.0's, rules-dos); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| mac20 | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (2.0's (the Mac's strings, rules-mac20)); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| 301 | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (3.0.1's, rules-301); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| 405 | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (4.0.5's, rules-405); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| original | `msgText` | every message as the rules wrote it | verified: each ruleset writes its version's own wording (STR# 6020 through `js/data.js`); only the iOS game reworded the same texts (`rs.msgText`, iOS below) |
| 10 | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| 10 | `playsOn` | a won game goes on, and so does one where every human is out | as 1.2, and the manual leaves the winning to the player (24 Dec 2026) |
| 10 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| 12 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | verified in kind: the same draws (the rows above and below for names, sexes and homes); the order of the draws is not claimed to be the original's, so a galaxy's number does not make the galaxy it made there (24 Dec 2026) |
| 301 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| 405 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| dos | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| mac20 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| mac405 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| amiga | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as 12 |
| amiga21 | `diceSetup` | the galaxy, the players and the outfits drawn with the game's random numbers in the engine's own order | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| 10 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | as 1.2, verified in kind below (no 1.0 program survives to read; 22 Dec 2026) |
| 12 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind (22 Dec 2026): 1.2F's `GiveStarsValues` @e14ae draws RND(1, 190 + kept) again while that number is taken; 1 to 190 are STR# 1003's names, above that the kept names, STR# 2005 from its first; cut to 7 letters. Every name can be dealt, each star an unused one: a shuffle deals alike |
| dos | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind (22 Dec 2026): DOSHO.EXE `FUN_9000_e9d3` and Windows' `FUN_1030_1049` draw RND(1, 190 + kept) (its low bound 1 read in the disassembly, WINHO.EXE 1030:11b5) again while taken; 1 to 190 are strings 432-621, above that the names file's names from id 1 (the count taken from id 1 up); cut to 7 letters. No slip, unlike the Amiga's RND(0, n - 1): the earlier note of one was read before the low bound was |
| mac20 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind: Mac 2.0.1's `GiveStarsValues` @e19c4 is 1.2F's (above) line for line (22 Dec 2026) |
| 301 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind: "each star drawing an unused one of them all" (301-findings, "Star names"), which a shuffle deals alike, though not draw for draw |
| 405 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind: "the list then shuffled" (405-findings, "Star names"; the kept names' slip is the ruleset's `nameAStar`) |
| mac405 | `pickStarNames` | the star names (the version's list and the kept names) shuffled, each star taking the next | verified in kind: as 405 |
| ios | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| ios | `playsOn` | a won game goes on, and so does one where every human is out | verified: `FUN_10002dca8`: the winner and the year are stored once and nothing stops the next turn (24 Dec 2026) |
| android | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| android | `playsOn` | a won game goes on, and so does one where every human is out | same as iOS (the rule core is the same source) (24 Dec 2026) |

### Mac 1.2 (`12`)

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| 12 | `scrapAt` | a fleet scrapped over someone else's star: the metal falls onto the planet | verified: 12-findings, "Scrapping … over someone else's star it falls onto the planet" (`ScrapFleetsAndTypes @a0e02`) |
| 12 | `shipsAdded` | ships joining or making a fleet change nothing more (a new fleet has a full tank) | verified: `NewFleet` @110004 sets a new fleet's fuel used (+4) to 0; ships joining a fleet only add to its count (2.0's `FUN_1040_1a2f`, below) |
| 12 | `checkEveryStep` | the winner is checked on an End Turn's last step | unused: no "Years per turn" (one step a turn) |
| 12 | `evacuate` | the engine's Evacuate | unused: no Evacuate command (`evacuateCommand: false`, 12-findings) |
| 12 | `pactNews` | the engine's alliance news | unused: no alliances |
| 12 | `processSurrenders` | the engine's surrender | unused: no surrender |
| 12 | `processHandovers` | the engine's surrender handover | unused: no surrender |
| 12 | `shareMaps` | best buddies share maps | unused: no alliances |
| 12 | `yardRoom` | no limit on ships built at a colony in a turn | unused: ships are queued (`buildQueue`); `buildShips` isn't called |

### DOS 2.0 (`dos`)

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| dos | `scrapAt` | the metal falls onto the planet | verified: dos-findings' audit, "Scrapping over someone else's star (engine) … matches (`FUN_1040_0fca` @1040:1134–1145)" |
| dos | `shipsAdded` | nothing more (a full tank) | verified: a new ship joins a fleet of its design at the star with no orders by adding one to its count, fuel untouched, else gets a new fleet (`FUN_1040_1a2f`), whose fuel used (+4) is 0 (`FUN_1068_0000`) |
| dos | `fixOptions` | no New Game choice is fixed | unused in effect: 2.0 has its own Create Galaxy window (coverage-20, `CREATEGALAXYDLGPROC`) |
| dos | `checkEveryStep` | the winner on the last step | unused: one step a turn |
| dos | `evacuate` | the engine's Evacuate | unused: no Evacuate (`evacuateCommand: false`, CONFIRMED in rules-dos) |
| dos | `pactNews` | the engine's alliance news | unused: no alliances |
| dos | `processSurrenders` | the engine's surrender | unused: no surrender |
| dos | `processHandovers` | the engine's handover | unused: no surrender |
| dos | `shareMaps` | best buddies share maps | unused: no alliances |
| dos | `yardRoom` | no per-colony limit | unused: ships are queued |

### Mac 3.0.1 (`301`)

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| 301 | `shipsAdded` | nothing more (a full tank) | verified: `NewFleet` @130004 sets a new fleet's fuel used (+2) to 0; a ship joining a fleet (`BuildAShip` @132e04, `BuildAFleet` @92fc2) only adds to its count |
| 301 | `yardRoom` | no limit on ships bought at a colony in a turn | verified: `BuildAShip` @132e04 (a human's) checks only the metal and the borrowing limit, `BuildAFleet` @92fc2 (a computer's) only the money and metal; neither reads the colony's people (the limit is 4.0.5's) |
| 301 | `shareMaps` | best buddies share maps | unused: no best buddies (301-findings, CONFIRMED: no text or code), so no pair ever shares |
| 301 | `fixOptions` | no New Game choice is fixed | unused in effect: 3.0.1 has its own Create New Galaxy window |
| 301 | `queueMergeAny` | (ship queues) | unused: no ship queues (set `undefined` on purpose) |
| 301 | `queueSlots` | (ship queues) | unused: no ship queues |
| 301 | `yardRefund` | (ship queues) | unused: no ship queues |

### Windows 95 4.0.5 (`405`)

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| 405 | `fixOptions` | no New Game choice is fixed | unused in effect: 4.0.5 has its own New Game window |
| 405 | `queueMergeAny` | (ship queues) | unused: no ship queues |
| 405 | `queueSlots` | (ship queues) | unused: no ship queues |
| 405 | `yardRefund` | (ship queues) | unused: no ship queues |

### Mac 5.0.5 (`original`)

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| original | `checkEveryStep` | the winner is checked on an End Turn's last step only | verified: rules-original `checkElimination505`, CONFIRMED (`FUN_1007acf0`, "on the last step of an End Turn"); the engine's own note cites `FUN_100728d0` |
| original | `maxPlayers` | 16 players | verified: 16 player slots (the masks for 16 in `FUN_1006c4d0`): up to 8 humans (`FUN_100b7f90`: a human joins while fewer than 8 are in) and 8 computers (`FUN_100b8770` @100b89a0: the computers' records after the humans', fewer than 16 in all and at most 8; 8 names are drawn, `FUN_10059570`) |
| original | `outfits` | 16 outfits | verified: PICT 10000's player strip (`assets/skins/mac5/players.png`) has 16 outfits a sex (rows 0-15; then your white hat, the X and the pact faces), and a player's hat byte (+0x8d) picks the row. The patch's `twentyPlayers` makes it 20 (new colours, `tools/extract/outfits.py`) |
| original | `maleNames` | the computers' names from `js/data.js` | unused: `rs.computerIdentity` (`computerIdentity505`) names the computers itself, from the same lists (STR# 6280, `FUN_10095d50`) |
| original | `femaleNames` | as `maleNames` | unused: as `maleNames` (STR# 6281) |
| original | `starNames` | `js/data.js`'s 255 star names (5.0.5's) | verified: palm-findings, "Star names: 5.0.5's" 255 (tSTL 6060 against 5.0.5) |
| original | `femaleComputers` | a computer is a woman 45 % of the time | unused: `computerIdentity505` draws each sex, a woman one time in two (`FUN_10059570` @1005a318: the clock's rand(1, 2), 1 a man) |
| original | `shipNames` | the ship names the engine's `designName` uses | unused: `designName505` and `newDesign505` name every type themselves, from `js/data.js`'s lists (STR# 6010-6016, `FUN_10095b80`) |
| original | `outComputersPlay` | a computer out of the game gives no orders | verified: the computer turn (`FUN_10081cc0`, called for each computer by `FUN_10072a10`) runs its steps only while the player's out flag (+0x34, set by `FUN_1007abb0`) is 0; an out player's fleets are dismantled in its next pass 1 anyway |
| original | `scrapAt` | a fleet scrapped over someone else's star: the metal falls onto the planet | unused: nothing in the 5.0.5 rules reaches the engine's `scrapFleet` or `scrapDesign`. Fleets and types are marked (`rs.flagScrap`, `rs.flagScrapDesign`) and dismantled by 5.0.5's own routine at End Turn (`FUN_10074580`: over someone else's star the metal goes to that star's owner, `otherScrapMetal505`); the 5.0.5.1 patch's global warming marks its fleet the same way (`interest505`, 0x46c); the computers' scrapping is marks too |
| original | `scrapped` | no report when a fleet is scrapped | unused: as `scrapAt` (5.0.5's dismantling writes its own reports) |
| original | `patchVersion` | the version's number + ".1": 5.0.5.1 | verified: docs/fixes.md ("5.0.5"); not play |
| original | `fixOptions` | no New Game choice is fixed | unused in effect: 5.0.5's New Game window |
| original | `queueMergeAny` | (ship queues) | unused: no ship queues |
| original | `queueSlots` | (ship queues) | unused: no ship queues |
| original | `yardRefund` | (ship queues) | unused: no ship queues |

### Palm OS 5 (`palm`)

The Palm game is 5.0.5's turn recompiled (palm-findings), and its ruleset takes
every 5.0.5 hook. So its defaults are 5.0.5's, with the same status, except where
the Palm program is checked on its own:

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| palm | `checkEveryStep` | the winner on the last step only | verified: palm-findings, "Winning: 5.0.5's routine" (`FUN_000586fc`) |
| palm | `maleNames` | the engine's names | unused: 5.0.5's `computerIdentity505`, the same code (`FUN_000692c4`: SysRandom(1, 2), 1 a man; tSTL 6280 / 6281, the same 20 and 22 names as 5.0.5's STR#, `FUN_0002bf90`; the rename `FUN_00023cda` with the same two lists of 16) |
| palm | `femaleNames` | the engine's names | unused: as `maleNames` |
| palm | `femaleComputers` | 45 % | unused: as `maleNames` (a woman one time in two) |
| palm | `shipNames` | the engine's ship names | unused: 5.0.5's `designName505` / `newDesign505`, the same code (`FUN_0004cd18`; tSTL 6010-6016 the same as 5.0.5's) |
| palm | `outComputersPlay` | out computers give no orders | verified: the Palm's computer turn `FUN_00060178` runs only while the player's out flag (+0x36, set by `FUN_000585fc`) is 0, as 5.0.5's |
| palm | `scrapAt` | onto the planet | unused: as 5.0.5 (marks, dismantled by `FUN_00051dd0`; the 1.0.4.1 patch takes 5.0.5's `globalWarming`, which marks) |
| palm | `scrapped` | no report | unused: as 5.0.5 |
| palm | `fixOptions` | no fixed choice | unused in effect: the Palm game's New Game window |
| palm | `queueMergeAny` | (ship queues) | unused: no ship queues |
| palm | `queueSlots` | (ship queues) | unused: no ship queues |
| palm | `yardRefund` | (ship queues) | unused: no ship queues |

### iOS 1.2.9 (`ios`)

The iOS game is 5.0.5's rule core recompiled for arm64 (ios-findings), and its ruleset
takes every 5.0.5 hook, as the Palm's does. Its defaults are 5.0.5's, checked in the
iOS program:

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| ios | `battleText` | the engine's battle report wording | unused: 5.0.5's `battle505` (the iOS battles `0x100020734` = `FUN_1007e870`) |
| ios | `checkEveryStep` | the winner on the last step only | verified: the iOS turn `0x10002dca8` = `FUN_10072a10`, the winner on the last step (ios-findings, "The turn") |
| ios | `maxPlayers` | 16 players | verified: 16 slots kept (ios-findings: "keeps 5.0.5's 220-star cap, its 16 player slots"); one of them human (`rs.maxHumans`, `fixOptions`) |
| ios | `outfits` | 16 outfits | verified: the app's `enemy_0`-`enemy_15` and `player_list_0`-`15` (16 = yours), a man's and a woman's |
| ios | `maleNames` | the engine's names | unused: 5.0.5's `computerIdentity505`; iOS draws the same way (`-[NewGameScene SetupExtraGameInfo:]` 0x1000162d8: 8 slots, the interface's rand(1, 2) == 1 a man, a name of that sex drawn again while an earlier slot has it), from the same 20 and 22 names ("Male / Female Computer Names") |
| ios | `femaleNames` | the engine's names | unused: as `maleNames` |
| ios | `femaleComputers` | 45 % | unused: as `maleNames` (a woman one time in two) |
| ios | `shipNames` | the engine's ship names | unused: 5.0.5's `designName505` / `newDesign505` (the 15 names a class are 5.0.5's, ios-findings "The string lists") |
| ios | `outComputersPlay` | out computers give no orders | verified: the computer turn `0x1000239e0` = `FUN_10081cc0`, every step paired (coverage-ios), so it runs only while the out flag is 0 |
| ios | `scrapAt` | onto the planet | unused: as 5.0.5 (marks, dismantled in the turn; Dismantle is `-[OrganizeFleetsLayer scrapFleet:]`, a mark) |
| ios | `scrapped` | no report | unused: as 5.0.5 |
| ios | `queueMergeAny` | (ship queues) | unused: no ship queues |
| ios | `queueSlots` | (ship queues) | unused: no ship queues |
| ios | `yardRefund` | (ship queues) | unused: no ship queues |

### Android 1.2.8 (`android`)

The iOS ruleset with Android's differences (`js/rules-android.js`): the rule core is the
same source (android-findings, "The same as iOS 1.2.9"), so each default is iOS's:

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| android | `battleText` | the engine's battle report wording | same as iOS (the rule core is the same source) |
| android | `checkEveryStep` | the winner on the last step only | same as iOS (the rule core is the same source) |
| android | `maxPlayers` | 16 players | same as iOS (the rule core is the same source) |
| android | `outfits` | 16 outfits | same as iOS (the same pictures) |
| android | `maleNames` | the engine's names | same as iOS (the rule core is the same source) |
| android | `femaleNames` | the engine's names | same as iOS (the rule core is the same source) |
| android | `femaleComputers` | 45 % | same as iOS (the rule core is the same source) |
| android | `shipNames` | the engine's ship names | same as iOS (the rule core is the same source) |
| android | `outComputersPlay` | out computers give no orders | same as iOS (the rule core is the same source) |
| android | `scrapAt` | onto the planet | same as iOS (the rule core is the same source) |
| android | `scrapped` | no report | same as iOS (the rule core is the same source) |
| android | `queueMergeAny` | (ship queues) | same as iOS (the rule core is the same source) |
| android | `queueSlots` | (ship queues) | same as iOS (the rule core is the same source) |
| android | `yardRefund` | (ship queues) | same as iOS (the rule core is the same source) |

### Mac 2.0.1 (`mac20`)

The DOS 2.0 ruleset with Mac 2.0.1's differences (`js/rules-mac20.js`): its
defaults are 2.0's, with the same status, the Mac code being 2.0's routine for
routine (dos-findings, "Read again with the names, and the same as Windows"):

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| mac20 | `scrapAt` | the metal falls onto the planet | verified: as 2.0 (`ScrapFleetsAndTypes`, the turn being 1.2F's: dos-findings) |
| mac20 | `shipsAdded` | nothing more (a full tank) | verified: Mac 2.0.1's `NewFleet` @110004 sets a new fleet's fuel used (+4) to 0, as 1.2's |
| mac20 | `fixOptions` | no New Game choice is fixed | unused in effect: the Create Galaxy window (`CreateGalaxyDlg` @e03dc, 0 to 19 computers) |
| mac20 | `checkEveryStep` | the winner on the last step | unused: one step a turn |
| mac20 | `evacuate` | the engine's Evacuate | unused: no Evacuate (`evacuateCommand: false`, as 2.0) |
| mac20 | `pactNews` | the engine's alliance news | unused: no alliances |
| mac20 | `processSurrenders` | the engine's surrender | unused: no surrender |
| mac20 | `processHandovers` | the engine's handover | unused: no surrender |
| mac20 | `shareMaps` | best buddies share maps | unused: no alliances |
| mac20 | `yardRoom` | no per-colony limit | unused: ships are queued |

### Mac 4.0.5 (`mac405`)

The Windows 95 4.0.5 ruleset with the Mac 4.0.5's differences
(`js/rules-mac405.js`); the Mac code is Windows' compiled for the Mac, so its
defaults are 4.0.5's, with the same status:

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| mac405 | `fixOptions` | no New Game choice is fixed | unused in effect: the Mac's own New Game window |
| mac405 | `queueMergeAny` | (ship queues) | unused: no ship queues |
| mac405 | `queueSlots` | (ship queues) | unused: no ship queues |
| mac405 | `yardRefund` | (ship queues) | unused: no ship queues |

### Amiga 2.0 (`amiga`)

The DOS 2.0 ruleset with the Amiga's differences (`js/rules-amiga.js`, 13 Dec 2026): the Amiga's engine follows the
Windows program's routine for routine (`docs/coverage-amiga20.md`), so its defaults are 2.0's, but for its languages:

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| amiga | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | not a rule of its own: the hook only stores a list for 4.0.5, whose satellites stand apart (`FUN_00415db0`, Mac `NewFleet` @f000c); nothing about this version's order was changed or re-read for it (24 Dec 2026) |
| amiga21 | `placeFleet` | no list of places is stored; the order is the ruleset's `fleetList`, or the order the fleets were made | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `playsOn` | a won game goes on, and so does one where every human is out | as dos (the Amiga routine is Windows' namesake) (24 Dec 2026) |
| amiga21 | `playsOn` | a won game goes on, and so does one where every human is out | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `battleText` | the engine's battle report wording | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: `battle20` writes 2.0's reports (`reported: true`) |
| amiga21 | `battleText` | the engine's battle report wording | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| amiga21 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| amiga21 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `celsius` | °F as released (°C only in a language whose release had it) | decided (Jake, 22 Dec 2026: "Show °C everywhere"): the Amiga's own °C, its arithmetic and point, in every skin and language; the engine's `panelFormat` and `cFormula` give the ruleset its own case (no `rs.celsius`, which is 1.2's formula), the patch's `amigaTenths` the real tenths |
| amiga21 | `celsius` | °F as released (°C only in a language whose release had it) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `checkEveryStep` | the winner on the last step | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: one step a turn |
| amiga21 | `checkEveryStep` | the winner on the last step | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `colorMonitorBW` | no colour-monitor joke | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| amiga21 | `colorMonitorBW` | no colour-monitor joke | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `computerIdentity` | as above | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): verified: the names (`FUN_1040_4028`) and the sexes (`FUN_1050_1ec9` @1050:1fd5) are drawn with `FUN_1100_0000`, the game's `RND` (its error text "RND low > high") |
| amiga21 | `computerIdentity` | as above | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `evacuate` | the engine's Evacuate | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no Evacuate (`evacuateCommand: false`, CONFIRMED in rules-dos) |
| amiga21 | `evacuate` | the engine's Evacuate | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `fixOptions` | no New Game choice is fixed | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused in effect: 2.0 has its own Create Galaxy window (coverage-20, `CREATEGALAXYDLGPROC`) |
| amiga21 | `fixOptions` | no New Game choice is fixed | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `giftEmpty` | a gift of nothing isn't one of the three | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| amiga21 | `giftEmpty` | a gift of nothing isn't one of the three | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `giftNewsAtEnd` | the giver is told at once (the remake's) | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| amiga21 | `giftNewsAtEnd` | the giver is told at once (the remake's) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `graphStanding` | the Graph History keeps no technology standing | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused (12 Dec 2026): 2.0 has no Graph History (`docs/evolution.md`: "2.0 has no such window") |
| amiga21 | `graphStanding` | the Graph History keeps no technology standing | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `msgText` | every message as the rules wrote it | verified: the ruleset writes 2.0's wording (rules-dos); the Amiga's own report texts differ in a few words (`docs/amiga-skin.md`, "Text"), which the skin's German does not use for reports |
| amiga21 | `msgText` | every message as the rules wrote it | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | decided (Jake, 22 Dec 2026: the Amiga game was German until its author released his own English translation; all other translations are the remake's): German (2.0) and English (2.1) are both official, French, Turkish and Spanish the remake's, as `languageChoices` already marked them; English stays the default, as in every version; no correction of a language's own text beyond the patch's fixes (`amigaChatNames`, `amigaEndTurnEn`) |
| amiga21 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `ownLanguage` | English is the version's own language | decided (Jake, 22 Dec 2026: the Amiga game was German until its author released his own English translation; all other translations are the remake's): German (2.0) and English (2.1) are both official, French, Turkish and Spanish the remake's, as `languageChoices` already marked them; English stays the default, as in every version |
| amiga21 | `ownLanguage` | English is the version's own language | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `ownWindows` | no own-language window words (1.2F's French only) | decided (Jake, 22 Dec 2026: the Amiga game was German until its author released his own English translation; all other translations are the remake's): German (2.0) and English (2.1) are both official, French, Turkish and Spanish the remake's, as `languageChoices` already marked them; English stays the default, as in every version; the Amiga skin draws the Amiga's own windows in both languages, and another skin its own |
| amiga21 | `ownWindows` | no own-language window words (1.2F's French only) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `pactNews` | the engine's alliance news | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no alliances |
| amiga21 | `pactNews` | the engine's alliance news | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `processHandovers` | the engine's handover | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no surrender |
| amiga21 | `processHandovers` | the engine's handover | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `processSurrenders` | the engine's surrender | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no surrender |
| amiga21 | `processSurrenders` | the engine's surrender | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | decided (Jake, 22 Dec 2026: the Amiga game was German until its author released his own English translation; all other translations are the remake's): German (2.0) and English (2.1) are both official, French, Turkish and Spanish the remake's, as `languageChoices` already marked them; English stays the default, as in every version; the reports the Amiga words differently from DOS 2.0 are now the ruleset's in both languages (`js/rules-amiga.js` `reword`), so every skin shows them (until then only the Amiga skin did) |
| amiga21 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `scrapAt` | the metal falls onto the planet | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): verified: dos-findings' audit, "Scrapping over someone else's star (engine) … matches (`FUN_1040_0fca` @1040:1134–1145)" |
| amiga21 | `scrapAt` | the metal falls onto the planet | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `shareMaps` | best buddies share maps | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: no alliances |
| amiga21 | `shareMaps` | best buddies share maps | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `shipsAdded` | nothing more (a full tank) | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): verified: a new ship joins a fleet of its design at the star with no orders by adding one to its count, fuel untouched, else gets a new fleet (`FUN_1040_1a2f`), whose fuel used (+4) is 0 (`FUN_1068_0000`) |
| amiga21 | `shipsAdded` | nothing more (a full tank) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `yardRoom` | no per-colony limit | as dos (the Amiga routine is Windows' namesake, compared: `docs/coverage-amiga20.md`): unused: ships are queued |
| amiga21 | `yardRoom` | no per-colony limit | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |

### Version flags and Mac 1.0, written 7 Dec 2026

These rows were missing (`node tools/fallbacks.js` failed with 143). Most hooks here are a flag for one version's own
peculiarity (1.2F's French, 3.0.1's technology standing, 4.0.5's gift news), where the engine's default is "this version
doesn't have it". Each was checked once across the versions; where nothing settled it the row says **gap** and what is
missing, rather than claim it. Mac 1.0 (`10`) is 1.2's ruleset copied (js/rules-10.js); its rows say which are 1.2's.

| Ruleset | Hook | Engine default | Status |
|---|---|---|---|
| 301 | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 405 | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| android | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| dos | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| ios | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac20 | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac405 | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| original | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| palm | `ownLanguage` | English is the version's own language | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 10 | `ownLanguage` | English is the version's own language | verified: the 1.0 manual is in English; rules-10 clears 1.2F's French (`ownLanguage: undefined`, js/rules-10.js) |
| 301 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 405 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| android | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| dos | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| ios | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac20 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac405 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| original | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| palm | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 10 | `say` | no own-language words: the rules' English, put in another language through `rs.lang` | verified: the 1.0 manual is in English; rules-10 clears 1.2F's French (`ownLanguage: undefined`, js/rules-10.js) |
| 10 | `tellComputer` | a computer is told nothing: its reports aren't kept | unused: no saved file of the original's is known, and nothing in play depends on it |
| 12 | `tellComputer` | a computer is told nothing: its reports aren't kept | open (24 Dec 2026): nothing in play depends on it; whether this version's saved files hold the computers' reports was not looked at when 3.0.1's were done |
| amiga | `tellComputer` | a computer is told nothing: its reports aren't kept | open: the Amiga's files hold them (André's list grows each year, `docs/game-file-20.md`); play doesn't depend on it |
| amiga21 | `tellComputer` | a computer is told nothing: its reports aren't kept | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| dos | `tellComputer` | a computer is told nothing: its reports aren't kept | open (24 Dec 2026): nothing in play depends on it; whether this version's saved files hold the computers' reports was not looked at when 3.0.1's were done |
| mac20 | `tellComputer` | a computer is told nothing: its reports aren't kept | open (24 Dec 2026): nothing in play depends on it; whether this version's saved files hold the computers' reports was not looked at when 3.0.1's were done |
| 10 | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| 12 | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| 301 | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| 405 | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| android | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| dos | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| ios | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| mac20 | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| original | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| palm | `reword` | no rewording: the reports are the ruleset's own words (`say`, `rs.lang`) | verified (22 Dec 2026): only the Amiga (on DOS 2.0's text) and, since 23 Dec 2026, the Mac 4.0.5 (on Windows 4.0.5's) build on another version's report text and word some reports their own way; every other ruleset writes its own reports |
| 301 | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 405 | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| android | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| dos | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| ios | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac20 | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac405 | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| original | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| palm | `ownWindows` | no own-language window words (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 10 | `ownWindows` | no own-language window words (1.2F's French only) | verified: the 1.0 manual is in English; rules-10 clears 1.2F's French (`ownLanguage: undefined`, js/rules-10.js) |
| 301 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 405 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| android | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| dos | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| ios | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac20 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| mac405 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| original | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| palm | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: released in English (`docs/translations.md`, the versions table's "Official" column); its other official languages play through `rs.lang` |
| 10 | `ownFix` | no patch corrections of the version's own language (1.2F's French only) | verified: the 1.0 manual is in English; rules-10 clears 1.2F's French (`ownLanguage: undefined`, js/rules-10.js) |
| 301 | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| 405 | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| android | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| dos | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| ios | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| mac20 | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| mac405 | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| original | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| palm | `celsius` | °F as released (°C only in a language whose release had it) | verified: the engine's `panelFormat` notes cite each release's own °F format (2.0: WINHO.EXE and the Mac "%d.%1.1d°F"; 3.0.1 STR# 4000.2; 4.0.5 Win string 1333, Mac STR# 6170.3; 5.0.5 STR# 6003.2; the Palm tSTL 6003.1; iOS and Android "%d.%1.1dºF"). The Palm's and 5.0.5's Preferences "Temp in °C" box is a preference, not the default |
| 12 | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| 405 | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| android | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| dos | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| ios | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| mac20 | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| original | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| palm | `colorMonitorBW` | no colour-monitor joke | verified: only 3.0.1 and the Mac 4.0.5 send it (`docs/hoedown.md`, the colour-monitor row; 405-findings, `AddEasterEggs` @b000c, Mac only); the others only with "Every version's jokes" |
| 10 | `colorMonitorBW` | no colour-monitor joke | as 1.2 (no joke) (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| original | `legDist` | a leg is as long as the stars are apart | verified: 5.0.5’s Go attack (`FUN_10084860`) takes no distance from its caller; every flight is a route plotted from the fleet’s own star (`FUN_1007d260`, given by `FUN_1007c3a0`); 23 Dec 2026 |
| palm | `legDist` | a leg is as long as the stars are apart | as 5.0.5 (the same rule core; its own routine not read again for this) |
| ios | `legDist` | a leg is as long as the stars are apart | as 5.0.5 (the same rule core; its own routine not read again for this) |
| android | `legDist` | a leg is as long as the stars are apart | as 5.0.5 (the same rule core; its own routine not read again for this) |
| original | `compare` | no Compare Players table | unused: 5.0.5 has no Compare Players (its menus, `docs/505-windows.md`, MENU 132-136) |
| palm | `compare` | no Compare Players table | unused: no Compare Players among the Palm's forms (`docs/palm-windows.md`) |
| ios | `compare` | no Compare Players table | unused: no Compare Players in the app (`docs/ios-findings.md`, the remake-only controls: "what the apps never had") |
| android | `compare` | no Compare Players table | unused: as iOS (the same app) |
| original | `shipPower` | no ship power figure | unused for Compare Players (none in this version, `compare` above); the Graph History's ship power line is drawn only with it. Gap: 5.0.5's own Graph History (`LGraphHistoryWindow`, coverage-505) not read for a power line |
| palm | `shipPower` | no ship power figure | unused for Compare Players (none in this version, `compare` above); the Graph History's ship power line is drawn only with it. Gap: 5.0.5's own Graph History (`LGraphHistoryWindow`, coverage-505) not read for a power line |
| ios | `shipPower` | no ship power figure | unused for Compare Players (none in this version, `compare` above); the Graph History's ship power line is drawn only with it. Gap: 5.0.5's own Graph History (`LGraphHistoryWindow`, coverage-505) not read for a power line |
| android | `shipPower` | no ship power figure | unused for Compare Players (none in this version, `compare` above); the Graph History's ship power line is drawn only with it. Gap: 5.0.5's own Graph History (`LGraphHistoryWindow`, coverage-505) not read for a power line |
| original | `fleetDesc` | the remake's own "3 Scouts" / "one Scout" (its windows' rows) | verified (12 Dec 2026): 5.0.5's reports name a fleet with `FUN_1007c080` (its strongest pile, "3 Sparrow (1/1) Scouts" by `FUN_1007c250`, " +N" for the rest, 39 characters; "Empty Fleet"), the remake's `rs.fleetWords` (`fleetWords505`), in every report that has a fleet (0x3fa-0x402, 0x480-0x484). `fleetDesc` stays unset: the remake's "3 Scouts" is only in the remake's own rows |
| palm | `fleetDesc` | the remake's own "3 Scouts" / "one Scout" (its windows' rows) | verified: as 5.0.5 (`FUN_0004b30c`, `FUN_0004b70c`; `rs.fleetWords` is 5.0.5's, 12 Dec 2026) |
| ios | `fleetDesc` | the remake's own "3 Scouts" / "one Scout" (its windows' rows) | verified: as 5.0.5 (`FUN_100035654`, `FUN_1000358c8`; `rs.fleetWords` from 5.0.5's list) |
| android | `fleetDesc` | the remake's own "3 Scouts" / "one Scout" (its windows' rows) | verified: as iOS (the same code) |
| 10 | `giftEmpty` | a gift of nothing isn't one of the three | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 12 | `giftEmpty` | a gift of nothing isn't one of the three | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| dos | `giftEmpty` | a gift of nothing isn't one of the three | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| mac20 | `giftEmpty` | a gift of nothing isn't one of the three | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| 301 | `giftEmpty` | a gift of nothing isn't one of the three | verified: `DoGiveThingsDlg` @1437e0, "Give with both 0 or nothing picked gives nothing" (301-findings, the Give window) |
| 405 | `giftEmpty` | a gift of nothing isn't one of the three | verified: 405-findings, the Give window: "both 0 gives nothing" |
| mac405 | `giftEmpty` | a gift of nothing isn't one of the three | verified: the Mac's `DoGiveThingsDlg` @103a70 is the same (405-findings, the Give window) |
| 10 | `giftNewsAtEnd` | the giver is told at once (the remake's) | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 12 | `giftNewsAtEnd` | the giver is told at once (the remake's) | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| dos | `giftNewsAtEnd` | the giver is told at once (the remake's) | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| mac20 | `giftNewsAtEnd` | the giver is told at once (the remake's) | unused: no Give (`docs/original-findings.md`, Give: "1.2, 2.0 and the Amiga had none") |
| 12 | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026): 1.2 has no Graph History (none of 1.2F's 477 named routines draws or keeps one; its resources' only "graph" is the credit "Graphismes de Howard Vives"); the window is new in 3.0 (`docs/evolution.md`) |
| android | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026), as ios (`SaveGraphInfo()` 0x1c5ecc, paired with iOS's, `docs/coverage-android.md`) |
| dos | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026): 2.0 has no Graph History (`docs/evolution.md`: "2.0 has no such window") |
| ios | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026), as original: the app's record (`0x1000346bc`) is where `hx.rk` and `hx.tr` come from (engine `recordHistory`) |
| mac20 | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026), as dos: no Graph History (2.0.1's only graph routine is Compare Players' `DRAWCPBARGRAPH`) |
| original | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026): 5.0.5's Graph History keeps the rank and the five technologies as shares of 100 of the players still in (`FUN_1007a7a0`, read in `js/skins/mac5/screen.js`, the Graph History's comment): the engine's `hx.rk` and `hx.tr`, kept for every ruleset, which the mac5 window draws (`js/skins/mac5/screen.js` `valueOf`) |
| palm | `graphStanding` | the Graph History keeps no technology standing | unused (12 Dec 2026): the Palm has no Graph History (its forms: Galaxy, $, Message History, Build, Organize and the menus' windows, all in `docs/status-palm.md`; none is a graph) |
| 10 | `graphStanding` | the Graph History keeps no technology standing | as 1.2 (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| original | `maxHumans` | up to 8 people (the remake's hot seat) | verified: 5.0.5's Num Humans menu offers 1 to 8 (`docs/505-windows.md`, MENU 206) |
| 301 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| 301 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| 301 | `planInPass1` | every computer plans before anyone's first pass | verified: `EndTurn` @a0004 has the same order (`DoComputerTurn`, then `DeductInterest`), but its computers look at nobody else's money there (`js/ai-301.js`), so it makes no difference; 261 turns played beside the original match (23 Dec 2026) |
| 12 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| 12 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| original | `namesFile` | the version's own name lists only | verified (12 Dec 2026): no names file. The preferences (`FUN_100975e0`) keep a 0x2e0 settings block, the Name a Star names (+0x2e8) and the past players, men +0x2fc and women +0x310 (`FUN_10066000`, `rs.pastPlayers`); no design names: a design is named from STR# lists alone (`FUN_1007dcf0`), and 5.0.5 writes no resources |
| palm | `namesFile` | the version's own name lists only | verified (12 Dec 2026): no names file. The preferences ('PaHo'; `FUN_00016d3e`, `FUN_000170bc`) keep resources 1 and 2 (settings), 4 (the Name a Star names, 12 bytes each), 5 and 6 (past players, men and women, 16 bytes each; `rs.pastPlayers`); no design names: a design is named from the tSTL lists alone (`FUN_0004cd18`) |
| ios | `namesFile` | the version's own name lists only | verified (12 Dec 2026): no names file. `ho.prefs` (`FUN_10008f698`) keeps a 0x300-byte settings block, the Name a Star names and the "has cancelled" flag; no past players (`-[SimpleServer doFirstTurnSolidifications]` is empty) and no design names: a design is named from the lists alone (0x100036fa8, 5.0.5's `FUN_1007dcf0`) |
| android | `namesFile` | the version's own name lists only | verified (12 Dec 2026): no names file (Android is iOS's code recompiled). `ho.prefs` (`FUN_10008f698`) keeps a 0x300-byte settings block, the Name a Star names and the "has cancelled" flag; no past players (`-[SimpleServer doFirstTurnSolidifications]` is empty) and no design names: a design is named from the lists alone (0x100036fa8, 5.0.5's `FUN_1007dcf0`) |
| dos | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| dos | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| mac20 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| mac20 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| 405 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| 405 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| mac405 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| mac405 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| mac405 | `msgText` | every message as the rules wrote it | verified: the Mac's wording is put in place by `reword` (`MAC_WORDS`, rules-mac405), not here; one table since the two sessions' were joined, 24 Dec 2026 |
| original | `scrapTypeOwnMetal` | the report counts all the metal that came back | unused (12 Dec 2026): with `rs.flagScrapDesign` every window only marks the type, and `dismantle505` scraps it at the end of the turn, never the engine's `scrapDesign`, which reads this flag; its report 0x3fc counts only the metal that came back at your own colonies (CONFIRMED, `FUN_10074580`) |
| palm | `scrapTypeOwnMetal` | the report counts all the metal that came back | unused (12 Dec 2026), as original: `dismantle505`, read beside the Palm's `FUN_00051dd0` (`docs/coverage-palm.md`): only your own colonies' metal |
| ios | `scrapTypeOwnMetal` | the report counts all the metal that came back | unused (12 Dec 2026), as original: `dismantle505`; iOS's dismantling (inlined in `0x10002dca8`, its text `0x100035654`) is paired with 5.0.5's by calls and constants, not read line by line (`docs/coverage-ios.md`) |
| android | `scrapTypeOwnMetal` | the report counts all the metal that came back | unused (12 Dec 2026), as ios: `dismantle505`; Android's dismantling paired with iOS's, not read line by line (`docs/coverage-android.md`) |
| original | `scrapTypeReport` | 5.0.5's words (STR# 6020 #21) | verified: 5.0.5's own string |
| original | `fleetsNewestFirst` | the fleets leave and arrive in the order they were made, all players' together | not checked: the hook is 2.0's (`MoveShips`, 1.2F @a20ee, goes through each player's list, the newest fleet first; 23 Dec 2026), and it changes only the order of the travel reports |
| original | `scrapWhole` | the engine's `scrapFleet` keeps a fraction of the metal | unused: the engine's `scrapFleet` isn't reached (see `scrapAt`) |
| palm | `scrapTypeReport` | 5.0.5's words (STR# 6020 #21) | verified: 5.0.5's STR# 6020, which the Palm keeps |
| palm | `fleetsNewestFirst` | the fleets leave and arrive in the order they were made, all players' together | not checked: the hook is 2.0's (`MoveShips`, 1.2F @a20ee, goes through each player's list, the newest fleet first; 23 Dec 2026), and it changes only the order of the travel reports |
| palm | `scrapWhole` | the engine's `scrapFleet` keeps a fraction of the metal | unused: the engine's `scrapFleet` isn't reached (see `scrapAt`) |
| ios | `scrapTypeReport` | 5.0.5's words (STR# 6020 #21) | verified: 5.0.5's string, reworded by `rs.msgText` as the app does |
| ios | `fleetsNewestFirst` | the fleets leave and arrive in the order they were made, all players' together | not checked: the hook is 2.0's (`MoveShips`, 1.2F @a20ee, goes through each player's list, the newest fleet first; 23 Dec 2026), and it changes only the order of the travel reports |
| ios | `scrapWhole` | the engine's `scrapFleet` keeps a fraction of the metal | unused: the engine's `scrapFleet` isn't reached (see `scrapAt`) |
| android | `scrapTypeReport` | 5.0.5's words (STR# 6020 #21) | verified: as iOS |
| android | `fleetsNewestFirst` | the fleets leave and arrive in the order they were made, all players' together | not checked: the hook is 2.0's (`MoveShips`, 1.2F @a20ee, goes through each player's list, the newest fleet first; 23 Dec 2026), and it changes only the order of the travel reports |
| 301 | `computerReports` | the engine keeps no list for a computer | verified: it keeps them itself (`tellComputer`, `js/rules-301.js`), for its saved file (24 Dec 2026) |
| 405 | `computerReports` | a computer player is sent no reports | verified: its writer (`js/ho4-save.js`) keeps the file's list and adds the reports a computer answers (`MsgReactDetermineAllies`); the rest are nowhere shown (24 Dec 2026) |
| mac405 | `computerReports` | a computer player is sent no reports | verified: its writer (`js/ho4-save.js`) keeps the file's list and adds the reports a computer answers (`MsgReactDetermineAllies`); the rest are nowhere shown (24 Dec 2026) |
| original | `computerReports` | a computer player is sent no reports | not checked: the hook is the 2.0 family's, for its saved files; it changes nothing in play (24 Dec 2026) |
| palm | `computerReports` | a computer player is sent no reports | not checked: the hook is the 2.0 family's, for its saved files; it changes nothing in play (24 Dec 2026) |
| ios | `computerReports` | a computer player is sent no reports | not checked: the hook is the 2.0 family's, for its saved files; it changes nothing in play (24 Dec 2026) |
| android | `computerReports` | a computer player is sent no reports | not checked: the hook is the 2.0 family's, for its saved files; it changes nothing in play (24 Dec 2026) |
| 301 | `leftNames` | a scrapped type's name isn't kept behind the list | verified: it keeps `p.oldNames` itself (`newDesign` and its scrapping, `js/rules-301.js`) (25 Dec 2026) |
| 405 | `leftNames` | a scrapped type's name isn't kept behind the list | verified: it keeps `p.oldNames` itself (`newDesign` and its scrapping, `js/rules-405.js`) (25 Dec 2026) |
| mac405 | `leftNames` | a scrapped type's name isn't kept behind the list | verified: 4.0.5's own, `js/rules-405.js` (25 Dec 2026) |
| original | `leftNames` | a scrapped type's name isn't kept behind the list | not checked: whether 5's programs leave the name behind too wasn't read (25 Dec 2026) |
| palm | `leftNames` | a scrapped type's name isn't kept behind the list | not checked: whether 5's programs leave the name behind too wasn't read (25 Dec 2026) |
| ios | `leftNames` | a scrapped type's name isn't kept behind the list | not checked: whether 5's programs leave the name behind too wasn't read (25 Dec 2026) |
| android | `leftNames` | a scrapped type's name isn't kept behind the list | not checked: whether 5's programs leave the name behind too wasn't read (25 Dec 2026) |
| original | `leaving` | nothing is looked at as one fleet leaves | unused: only asked with `fleetsNewestFirst` |
| palm | `leaving` | nothing is looked at as one fleet leaves | unused: only asked with `fleetsNewestFirst` |
| ios | `leaving` | nothing is looked at as one fleet leaves | unused: only asked with `fleetsNewestFirst` |
| android | `leaving` | nothing is looked at as one fleet leaves | unused: only asked with `fleetsNewestFirst` |
| android | `scrapWhole` | the engine's `scrapFleet` keeps a fraction of the metal | unused: the engine's `scrapFleet` isn't reached (see `scrapAt`) |
| 10 | `battleText` | the engine's battle report wording | unused: as 1.2, its battles write their own reports |
| 10 | `checkEveryStep` | the winner on the last step | unused: one step a turn (as 1.2) |
| 10 | `computerIdentity` | the engine draws each computer's sex and name with the game's random numbers | as 1.2 (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 10 | `evacuate` | the engine's Evacuate | unused: no Evacuate command (as 1.2) |
| 10 | `msgText` | every message as the rules wrote it | as 1.2: rules-10 writes 1.2's wording (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 10 | `organized` | the engine's merge and split | decided (18 Dec 2026): Jake's ruling that Mac 1.0's rules are the remake's own reading of the manual, and its calls are the remake's to make. The manual ("Organizing Fleets", p. 29; fuel, "refuel any time it goes to a planet that you have owned for at least one turn") is silent on fuel, colonists and orders in a merge or split, so the engine's way stands as 1.0's: a merged fleet moves together and so has its emptiest ship's fuel, the colonists ride with the colony ships, and a merged fleet waits for new orders. No 1.0 program survives to say otherwise |
| 10 | `pactNews` | the engine's alliance news | unused: no alliances (as 1.2) |
| 10 | `processHandovers` | the engine's surrender handover | unused: no surrender (as 1.2) |
| 10 | `processSurrenders` | the engine's surrender | unused: no surrender (as 1.2) |
| 10 | `scrapAt` | metal scrapped over someone else's star falls onto the planet | as 1.2 (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 10 | `shareMaps` | best buddies share maps | unused: no alliances (as 1.2) |
| 10 | `shipsAdded` | ships joining a fleet change nothing more | as 1.2 (as 1.2: rules-10 is 1.2's rules but for what the manuals say; no 1.0 program survives; decided 18 Dec 2026 under Jake's ruling that 1.0's calls are the remake's own) |
| 10 | `yardRoom` | no per-colony limit | unused: ships are queued (MANUAL p. 21) |
| 10 | `hoedown` | no Full Hoedown items | verified: no 1.0 program survives, so it has no jokes of its own to turn up (`docs/hoedown.md` starts at 1.2) |
| 10 | `buildFailed` | a purchase that fails for metal or money ends the order and leaves nothing behind | not read: whether this version's failed purchase uses anything up (5.0.5's, the Palm's and iOS's still take a building place: js/rules-original.js buildFailed505, 9 Dec 2026) |
| 10 | `rusty` | a picture is drawn rusty when the type is more than 3 behind its owner in both Weapons and Shields (js/skins/classic/ui.js shipPic) | not read: whether this version waits for the turn's end with a new type, as 5.0.5, the Palm and iOS do (js/rules-original.js rusty505, 25 Dec 2026); looks only |
| 10 | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| 10 | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| 10 | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| 10 | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| 10 | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | the version has no alliances and no surrender |
| 10 | `turnFrom` | the turn is played from the planet list as it is shown | the version never sorts the list by itself (no `SortPlayerStars` in the Macs’ 1.2 and 2.0.1, whose code it shares) |
| 10 | `pactsHeld` | a choice of ally counts from the moment it is made | the version has no alliances and no surrender |
| 10 | `planInPass1` | every computer plans before anyone's first pass | not read: found in Mac 4.0.5 (`docs/status-mac405.md`, 23 Dec 2026), not yet looked for in this version |
| 12 | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | open: the Mac program does it the other way (`EndTurn`, Mac 1.2F and 2.0.1: ComputeIncomeAndPopulation, then ColonizeAndExplore), so "You have explored" should come after the colonies' reports; found with 3.0.1 (`docs/status-301.md`), left for that version's own comparison |
| 12 | `battlesByStar` | the battles go in the order the fleets reached their stars | open: the Mac program goes star by star (`DoBattleStage` @d0004, Mac 1.2F and 2.0.1); as above |
| 12 | `fleetsInOrder` | the fleets arrive in the order they were made | open: the Mac program goes through each player's own fleet list (`MoveShips`); as above |
| 12 | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: the Mac 1.2F and 2.0.1 computers buy into a queue (`AddShipToQueue`), and what joins a fleet does to its fuel wasn't looked at |
| 12 | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | the version has no alliances and no surrender |
| 12 | `turnFrom` | the turn is played from the planet list as it is shown | the version never sorts the list by itself (no `SortPlayerStars` in the Macs’ 1.2 and 2.0.1, whose code it shares) |
| 12 | `pactsHeld` | a choice of ally counts from the moment it is made | the version has no alliances and no surrender |
| 12 | `planInPass1` | every computer plans before anyone's first pass | not read: found in Mac 4.0.5 (`docs/status-mac405.md`, 23 Dec 2026), not yet looked for in this version |
| dos | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| dos | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| dos | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| dos | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| dos | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | the version has no alliances and no surrender |
| dos | `turnFrom` | the turn is played from the planet list as it is shown | the version never sorts the list by itself (no `SortPlayerStars` in the Macs’ 1.2 and 2.0.1, whose code it shares) |
| dos | `pactsHeld` | a choice of ally counts from the moment it is made | the version has no alliances and no surrender |
| dos | `planInPass1` | every computer plans before anyone's first pass | not read: found in Mac 4.0.5 (`docs/status-mac405.md`, 23 Dec 2026), not yet looked for in this version |
| mac20 | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | open: the Mac program does it the other way (`EndTurn`, Mac 1.2F and 2.0.1: ComputeIncomeAndPopulation, then ColonizeAndExplore), so "You have explored" should come after the colonies' reports; found with 3.0.1 (`docs/status-301.md`), left for that version's own comparison |
| mac20 | `battlesByStar` | the battles go in the order the fleets reached their stars | open: the Mac program goes star by star (`DoBattleStage` @d0004, Mac 1.2F and 2.0.1); as above |
| mac20 | `fleetsInOrder` | the fleets arrive in the order they were made | open: the Mac program goes through each player's own fleet list (`MoveShips`); as above |
| mac20 | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: the Mac 1.2F and 2.0.1 computers buy into a queue (`AddShipToQueue`), and what joins a fleet does to its fuel wasn't looked at |
| mac20 | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | the version has no alliances and no surrender |
| mac20 | `turnFrom` | the turn is played from the planet list as it is shown | the version never sorts the list by itself (no `SortPlayerStars` in the Macs’ 1.2 and 2.0.1, whose code it shares) |
| mac20 | `pactsHeld` | a choice of ally counts from the moment it is made | the version has no alliances and no surrender |
| mac20 | `planInPass1` | every computer plans before anyone's first pass | not read: found in Mac 4.0.5 (`docs/status-mac405.md`, 23 Dec 2026), not yet looked for in this version |
| amiga | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| amiga21 | `exploresInPass2` | the engine explores the stars the fleets reached before the version's second pass | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| amiga21 | `battlesByStar` | the battles go in the order the fleets reached their stars | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| amiga21 | `fleetsInOrder` | the fleets arrive in the order they were made | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| amiga21 | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | the version has no alliances and no surrender |
| amiga21 | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `turnFrom` | the turn is played from the planet list as it is shown | the version never sorts the list by itself (no `SortPlayerStars` in the Macs’ 1.2 and 2.0.1, whose code it shares) |
| amiga21 | `turnFrom` | the turn is played from the planet list as it is shown | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `pactsHeld` | a choice of ally counts from the moment it is made | the version has no alliances and no surrender |
| amiga21 | `pactsHeld` | a choice of ally counts from the moment it is made | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| amiga | `planInPass1` | every computer plans before anyone's first pass | not read: found in Mac 4.0.5 (`docs/status-mac405.md`, 23 Dec 2026), not yet looked for in this version |
| amiga21 | `planInPass1` | every computer plans before anyone's first pass | as amiga (the 2.1's routine is the 2.0's: docs/amiga-21.md) (25 Dec 2026) |
| original | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| original | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| original | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| original | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| original | `turnFrom` | the turn is played from the planet list as it is shown | not read: found in 3.0.1 (`docs/status-301.md`, 23 Dec 2026; 4.0.x keeps the sorted list at every End Turn), not yet looked for in this version |
| palm | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| palm | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| palm | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| palm | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| palm | `turnFrom` | the turn is played from the planet list as it is shown | not read: found in 3.0.1 (`docs/status-301.md`, 23 Dec 2026; 4.0.x keeps the sorted list at every End Turn), not yet looked for in this version |
| ios | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| ios | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| ios | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| ios | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| ios | `turnFrom` | the turn is played from the planet list as it is shown | not read: found in 3.0.1 (`docs/status-301.md`, 23 Dec 2026; 4.0.x keeps the sorted list at every End Turn), not yet looked for in this version |
| android | `battlesByStar` | the battles go in the order the fleets reached their stars | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| original | `barPixels` | a budget bar's drag takes the pointer as finely as the page gives it (`HO.barDragPm`, js/engine.js) | not read: whether this version's drag goes by whole pixels, as 1.2 to 4.0.5's does (77 of them), and of how long a bar (the private repo's CROSSOVER.md 44, 26 Dec 2026) |
| palm | `barPixels` | a budget bar's drag takes the pointer as finely as the page gives it (`HO.barDragPm`, js/engine.js) | not read: whether this version's drag goes by whole pixels, as 1.2 to 4.0.5's does (77 of them), and of how long a bar (the private repo's CROSSOVER.md 44, 26 Dec 2026) |
| ios | `barPixels` | a budget bar's drag takes the pointer as finely as the page gives it (`HO.barDragPm`, js/engine.js) | not read: whether this version's drag goes by whole pixels, as 1.2 to 4.0.5's does (77 of them), and of how long a bar (the private repo's CROSSOVER.md 44, 26 Dec 2026) |
| android | `barPixels` | a budget bar's drag takes the pointer as finely as the page gives it (`HO.barDragPm`, js/engine.js) | not read: whether this version's drag goes by whole pixels, as 1.2 to 4.0.5's does (77 of them), and of how long a bar (the private repo's CROSSOVER.md 44, 26 Dec 2026) |
| android | `fleetsInOrder` | the fleets arrive in the order they were made | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| android | `joinKeepsFuel` | a ship that joins a fleet fills the whole fleet's fuel | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| android | `surrenderInPass1` | a player who has just surrendered gets no first pass (no research, no scrapping of its own) | not read: found in Mac 3.0.1 (`docs/status-301.md`, 23 Dec 2026), not yet looked for in this version |
| android | `turnFrom` | the turn is played from the planet list as it is shown | not read: found in 3.0.1 (`docs/status-301.md`, 23 Dec 2026; 4.0.x keeps the sorted list at every End Turn), not yet looked for in this version |

## Settled from the versions' code (October 2026)

These hooks were engine defaults and are now each ruleset's own, from its version's code:

- **`departs`** (1.2, 2.0, Mac 2.0.1, 3.0.1, 4.0.5, Mac 4.0.5): every one of these versions
  spends a leg's fuel when the fleet **arrives**, not when it leaves. The route routine
  keeps the leg's length in the fleet, and the turn the fleet reaches the star adds it to
  the fuel used: 1.2 `MoveShips` @a20ee, Mac 2.0.1 `MoveShips` @a20e2, Windows 2.0
  `FUN_1040_23ed` (with `FUN_1068_0a94`), 3.0.1 `MoveShips` @a26ac (with `GiveFleetPath`
  @130dc0), Windows 4.0.5 `FUN_004357fc`, Mac 4.0.5 `MoveShips` @c272e. `rules-dos`
  `departs20` gives back the fuel the engine takes on leaving and `legFuelArrives` takes
  it on arrival (`f.legFuel`). Play doesn't change: nothing in these turns or computers
  reads the fuel of a fleet in flight (they all look at fleets at a star), and a fleet
  that arrives is refuelled after it; only the fuel a fleet in flight shows changes.
- **`canMerge`** (3.0.1, 4.0.5, Mac 4.0.5): only fleets of the same design can be put
  together. The fallback (any two fleets) had been marked verified for 3.0.1 from
  301-findings' "Fleets can be grouped to move together", but nothing in 3.0.1 makes a
  group: the group leader (fleet +0x1a) is written only by `NewFleet`, `MarkUsedFleets`
  and `ReassignGroupLeader`; the Ships menu (MENU 132) has no group command; "Group
  Current Fleet" / "Ungroup Current Fleet" (STR# 1010.13-14) and DITL 4060 ("Which fleet
  would you like to group with your ^0?") are never loaded. 4.0.5 is the same (fleet
  +0x1e written only by `FUN_00415db0` and `FUN_004160d6`; no group command in either
  edition's Ships menu; "Group All" is the Organize window's button for one design's
  piles). This changes play for a human: "Merge all fleets here" now puts together only
  fleets of one design.

### 5.0.5 and the Palm game (October 2026, second pass)

These were engine defaults for 5.0.5 (and the Palm game, which takes 5.0.5's hooks) and
are now the ruleset's own, from the code (`docs/original-findings.md`, section 18;
`docs/palm-findings.md`):

- **`computerIdentity`** (5.0.5, Palm): the New Game window's OK draws, for each of 8
  computer slots, the sex (the clock's rand(1, 2) == 1: a man; a woman one time in two)
  and a name of that sex, drawn again while an earlier slot of the same sex has it
  (`FUN_10059570` @1005a2a4-1005a404, `FUN_100b0bc0` @100b1940; Palm `FUN_000692c4`, by
  SysRandom); the server gives computer k slot k's (`FUN_100b8770`), and the galaxy
  set-up renames a computer whose name begins another player's or is the start of it
  (`FUN_1006d0c0`; Palm `FUN_00023cda`). The draws are the clock's (CPrefs' virtual
  +0x18, `FUN_10054d40`), so the remake makes them with a stream of its own
  (`G.rsClock`), not the game's numbers.
- **`designName`** and the types the game makes (5.0.5, Palm): `FUN_1007dcf0` (Palm
  `FUN_0004cd18`): from a start the game's rand(0, 14) (set-up, Radical discoveries,
  the computers and auto play) or the clock's (the design window), the first name round
  the class's 15 that no live type of the player's has; a decoy takes a Fighter's name.
  The remake had named them in order.
- **`welcome`**: 5.0.5's first messages (`FUN_1006f870` @1006fa2c): with the hints
  preference on, hint 1, "Spaceward Ho! by Peter Commons.", "Artwork by Howard Vives and
  Bob Van de walle.", hints 2 and 3; with it off the two credits. The Palm game's own
  hints and a last "Palm OS version by ..." (`FUN_00026304` @000266fc). The engine's
  "Designed by Joe Williams" line was nobody's.
- **`chatLimit`**: 5.0.5, three a turn (Send Message is greyed out at 3, `FUN_10061af0`
  @10061d88); the Palm game counts nothing (`FUN_000371d6`, `FUN_000754b6`): no limit,
  three with its 1.0.4.1 patch (`palmMessages`).
- **`canMerge`**, **`organized`**: the Group Fleets window (`LOrganizeFleetsDialog`,
  `FUN_100a8400`, `FUN_100a85b0`, `FUN_100a8780`, `FUN_100aa240`, `FUN_100aa730`): all
  Biological fleets mix only with each other; the fleet that takes ships keeps its
  orders, gets the lower fuel, stays "bought this turn" only if both were, and keeps a
  new design's stance; a fleet split off takes the fuel, the mark and the stances.
- **`route`**: a fleet dragged on the map gets DeterminePath's route
  (`FUN_1008c5f0` @1008ce2c, `FUN_1008d140`), with or without modern conveniences.
- **`maxPlayers`** (Palm): 9 (`FUN_000232e6`'s masks; one human, `FUN_0003412a`).

## Gaps to check, by version

- **Found 7 Dec 2026, changed the same day:** 5.0.5, the Palm, iOS, Android and 3.0.1 tell the giver of a gift at the end
  of the turn (now their own `giftNewsAtEnd`); the Palm takes one human (now its own `maxHumans: 1`; the patch's
  `palmHotSeat` lifts it); 2.0 (DOS, Windows 3.1, Mac 2.0.1) said a ship type "has been scrapped" (now its own
  `scrapTypeReport`; 3.0.1 and 4.0.x already wrote theirs). 2.0 (DOS, Mac 2.0.1) names a fleet in its reports as its
  battle window does, "one Sparrow (1/1) Scout" (now its own `fleetDesc` and `shipsDesc`, rules-dos `FLEET20`).
- **The other "gap" rows written 7 Dec 2026** (`fleetDesc`, `graphStanding`, `maxHumans`, `namesFile`, `reportHistory`,
  `scrapTypeOwnMetal`, `scrapTypeReport`, Mac 1.0's `organized`): each says what is unread.
  **12 Dec 2026, 19 of them settled from the code:** `scrapTypeOwnMetal` (4: unused, 5.0.5's family scraps through
  `dismantle505`), `graphStanding` (9: unused; 1.2 and 2.0 have no Graph History, 4.0.5 and the 5.0.5 family keep their standing as
  `hx.tr`), `maxHumans` (5 rows, now saying each version's own limit: 1.2 19 people, 2.0 20, Mac 4.0.5 20, 3.0.1 20 less the
  computers, all above the remake's 8, which is Jake's call; Windows 95 4.0.5 still open), `reportHistory` (the Palm: unused).
  **15 left:** `fleetDesc` (4), `namesFile` (4), `reportHistory` (5), Windows 95 4.0.5's `maxHumans`, Mac 1.0's `organized`.
  **12 Dec 2026, later, at Jake's ask: the limits built.** 1.2, 2.0 (DOS, Windows 3.1, Mac 2.0.1), 3.0.1 and 4.0.5 (Windows 95 and Mac)
  now have their own `maxHumans`, so their six rows are gone from the tables: 1.2 19 (`CreateNewPlayer`); 2.0 20 (DOS
  `FUN_9000_d820` / `FUN_a000_b744`; Mac 2.0.1 read since: `CreateGalaxy` @e00ce sets the most people to 20, `CreateNewPlayer`
  @101d10 refuses at it with ALRT 3020 and after 2000 with ALRT 3060); 3.0.1 20 less the computers (`CreateGalaxy` @f0004; the
  French release's 2, which its patch fix `frTwoHumans` now lifts to 20); 4.0.5 20 (Mac `AddPlayer` @144162; Windows 95 read
  since: `FUN_00475d42` refuses a newcomer when the players, `DAT_005b338a`, or the people, `DAT_005b338c`, are past 19, strings
  0x1e and 0x1f). **14 left.**
- **`fleetDesc`, the 5.0.5 family's four, settled 12 Dec 2026:** 5.0.5 names a fleet in its reports with `FUN_1007c080` (the
  strongest pile by count x attack, written by `FUN_1007c250` as "3 Sparrow (1/1) Scouts" / "one Sparrow (1/1) Scout", " +N" for the
  rest of the ships, 39 characters, "Empty Fleet" for none; the program's own format strings and STR# 6001 / 6002), in all eight of
  its fleet reports, and each pile alone in the dismantling reports (0x3fa, 0x3fb). iOS's `FUN_100035654` and the Palm's
  `FUN_0004b30c` are the same routine, Android iOS's. The remake had it only for the Palm's arrivals; now 5.0.5's
  `fleetWords505` serves all four, in every one of those reports, and in the four languages (`sayFleet505`, js/languages.js).
  The Palm's had cut the " +N" off a long line; its program cuts the words first and keeps it (@4b4a8), as 5.0.5 and iOS do.
  **Found reading it:** a new 5.0.5 fleet has no name of its own (`FUN_1007bcb0`), but the remake names each new fleet after its
  first design (js/engine.js `buildShips`), so its 5.0.5 Valdez leak (0x47e, which compares the fleet's own name with "Valdez",
  `FUN_10055760`) fires for a fleet built of a tanker design named Valdez, where 5.0.5's needs a fleet the player named so.
  Open (`docs/STATUS.md`). **10 left.**
- **12 Dec 2026, `namesFile` (4 rows):** none of the 5.0.5 family keeps a names file of 1.2's to 4.0.5's kind. Read
  from what each writes between games: 5.0.5's preferences (`FUN_100975e0`), the Palm's (`FUN_00016d3e`), iOS's `ho.prefs`
  (`FUN_10008f698`). They keep star names (Name a Star) and, 5.0.5 and the Palm only, past players (`rs.pastPlayers`, built);
  none keeps design names. Nothing in the remake changes. **6 left:** `reportHistory` (5), Mac 1.0's `organized`.
- **12 Dec 2026, `reportHistory` (6 rows, the Palm's "unused" with them):** every one keeps the past years' reports. AddNewMessage
  holds 50 in 2.0 (DOS @140356 of its decompile, Windows `FUN_10c0_0e20`, Mac 2.0.1 @130fba) and 80 in 4.0.5 (Windows `FUN_004702e1`,
  Mac @151e56) and 5.0.5 (`FUN_10071180`; the Palm's `FUN_000479e8` the same), dropping the oldest 10 when full, and none empties
  the list between turns. The windows list them all: Mac 2.0.1's UpdateReportWin from its scroll bar, as 1.2's; Windows 4.0.5's
  `FUN_004713a9`, scrolled to the year's "Year %d." (`FUN_004714c7`); 5.0.5's LHoReportView, 0x2e a row. So the rulesets now set
  it (`original` 80, which the Palm takes; `dos` 50, which `mac20` takes; `405` 80, which `mac405` takes), and the rows are gone.
  The mac5 skin's Message History and the w95 skin's Report Messages now list the kept reports too. Not read: where 5.0.5 scrolls
  its list (the mac5 skin leaves it where it was), and whether the Amiga keeps any (the amiga skin lists the turn's only).
  ~~**1 left:** Mac 1.0's `organized`, which the manual doesn't settle (its row) and which waits for a copy of the 1.0 program.~~ Decided 18 Dec 2026 (its row): Jake's ruling that 1.0's calls are the remake's own. **None left.**
- **13 Dec 2026, `outfitsOfSlots` (7 rows, opened earlier the same day when the 5 family's deal was read):** every version from
  1.2 to 4.0.5 deals the outfits as 5.0.5 does. It lists them in order (0 to 19: 1.2 and Mac 2.0.1 `CreateGalaxy` @e0004, word
  0x169; Windows 2.0 `FUN_1030_0000`; 3.0.1 `CreateGalaxy` @f0004, byte +0x2f4; 4.0.5 0 to n - 1 in the deal itself, byte +0x318)
  and, for each of the n players, swaps the place with place `RND(0, n - 1)` (1.2 `DoGameSolidificationStuff` @a4dd4, its machine
  code pushing n - 1 and then 0; Mac 2.0.1 @a40d8; Windows 2.0 `FUN_1040_4028` @1040:4802, `RND`'s low bound 0 set in DX:AX;
  3.0.1 @a78c0; Windows 4.0.5 `FUN_0043c9ea`; Mac 4.0.5 @d2432). So n players wear the first n outfits, mixed. `dos` now sets
  `outfitsOfSlots` and 1.2, 2.0, 3.0.1 and 4.0.5 take it; Mac 1.0 takes 1.2's, as its other rules (no program). The engine's deal
  now mixes all n of a 20-outfit version (it had mixed the first 16 and given 16 to 19 in order). The rows are gone. **1 left.**

- **5.0.5**: none of the rules (Name a Star at a new rank is now its own, `FUN_1005e2b0`;
  only the rank window's words are borrowed from the iOS port, docs/open-questions.md).
- **iOS 1.2.9**: none (its `nameAStar` is its own, from `RankLevelDialogLayer` and
  `-[NewGameScene SetupExtraGameInfo:]`; 5.0.5's own, read since, uses the same record).
- **Palm OS 5**: none of 5.0.5's left but its own Name a Star words (the hook is the
  Palm's own).
- **Mac 4.0.5**: none of its own left (4.0.5's `computerIdentity` is the Mac's own hook).
