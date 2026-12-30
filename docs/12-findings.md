# Spaceward Ho! 1.2F for the Macintosh: findings

Spaceward Ho! 1.2F is the French edition of the Mac game (Delta Tao, translated and
published by Upgrade Editions, Paris, 1992; a 68k program, `vers` 1 "1.2F"). It is the
oldest version decompiled for the remake. This file explains how the "Mac 1.2" ruleset
(`js/rules-12.js`) was made and how it differs from the DOS 2.0 rules in
`js/rules-dos.js` and the Mac 3.0.1 rules in `js/rules-301.js`.

The program was decompiled from its resource fork with `tools/decompile/mac68k.py` and
`tools/decompile/Mac68k.java`, as 3.0.1 was (see `docs/decompiling.md`). MPW left a
MacsBug name after every routine, so functions are cited by name and by address in that
layout (segment *n* at *n* × 0x10000), for example `SpendTechMoney @a1a58`. Text is cited
by resource: `STR# 1000.n` is the n-th report template, `DITL n` a dialog box.

Labels, as in the other findings files:

- **CONFIRMED**: read in the decompiled 1.2 code (or its resources), cited by function and
  address. "Same as DOS 2.0" means the 1.2 routine was read and does what
  `docs/dos-findings.md` describes.
- **GUESS**: the decompile doesn't settle it, so the remake follows DOS 2.0 or makes a choice.
- **NOT IMPLEMENTED**: in 1.2 but not in the remake.

How this file is laid out (7 Dec 2026): what is left first; then the rules (how 1.2 differs from 3.0.1 and DOS 2.0, its
computer players, the turn); then the skin (pictures and sounds, names, English, the numbers, the display audit, the skin
against Jake's captures). How the 1.2 skin got its own windows for what later versions added (November 2026) is in
`docs/mac12-remake-controls/FINDINGS.md`.

## The short version

1.2F is **a cut-down build of the 2.0 engine**, the same engine as DOS / Windows 3.1 2.0.
Its own text gives this away: an error box says it is "a development version of Spaceward
Ho! 2.0" (DITL 2000), another that "Spaceward Ho! 2.0 can't read files made with versions
1.0 – 1.1.2" (DITL 3030), and the about-box strings are "Pre-Release Version 2.0b1" and
"Spaceward Ho! Version 2.0" (STR# 1002.9–10). Its 59 report templates (STR# 1000) are the
same list, line for line, as DOS 2.0's strings 672–730.

Routine by routine, its rules are DOS 2.0's: one money pool divided by per-mille shares,
colonies that pay for themselves, ships queued at each colony and paid from its ship share,
research at 60–140 %, the same ship costs, the same battles and the same galaxy generator.
So the ruleset is the DOS 2.0 one (`Object.assign` over `E.RULESETS.dos`) with these
differences:

- **No New Game choices.** Every galaxy is a small, dense Circle with one Average computer;
  every human starts at Normal skill.
- **No women.** Every player, computers too, is a man.
- **French computer and ship names**, and one more star name (Tiber). A Language choice
  plays it in English instead (see "English").
- The 1.2 credits as the first messages, and an "updated to the year" message every turn.
- No notice when someone else's fleet arrives at your colony.
- **Its own computer players** (`js/ai-12.js`, a port of `DoComputerTurn` and the routines
  it calls), not the 5.0.5 ones the DOS 2.0 ruleset uses.
- **Its own end of the game**: a player with no colonies is out after one turn, colony
  ships or not, and the last player standing wins.
- **Shorter battle reports**, 1.2's own, one pair for each duel at a star.
- No messages between players, routes planned again at every stop, fleets of one design,
  and finished terraforming or mining bars handed on (see "Settled in the full pass").
- **The turn is 2.0's**, step for step: shares used as they stand, with the $2,000,000
  rule; bars per mille with −1 for a finished part; a lost colony's share to Savings; a
  new colony's share taken from the others; the turn run for out players; the computers
  planning in the new year (see "The turn, read in 1.2's code").

## What is left (inventory, 7 Dec 2026; gone over again 23 Dec 2026: nothing left that we can do; keep it current, and `docs/STATUS.md`'s line with it)

The rules are read and implemented (`docs/coverage-12.md`), the display audit is finished (`node tools/display-audit.js 12`: 548
routines, 0 gaps), and the skin's screens were compared with Jake's captures ("Rebuilt against Jake's captures", below). Open:

1. ~~**A losing colony's blinking name**~~ **Settled 7 Dec 2026: 1.2 does not blink it.** DrawHBarControl @c091e erases a losing
   colony's name rectangle when its last argument is set and then always draws the name again (italic under ComputeMinPercent, bold
   when selected). The argument comes through DrawBudgetRect @c53bc from fixed callers only: DoHBarClick 0, FixNextSpendingBar 0 then 1,
   FollowStarNameClick 1 (`moveq #1` at c2624), UpdateMapWin 0, ScrollMapWindow, ThumbMapWindow and SelectNewStar 1. No timer calls
   any of them, so the erase is a clean redraw, not a blink; the remake is right not to blink.
2. ~~**Not yet seen in a capture:** the budget bars with 11 or more colonies, the win screen, Build Ships' veil over the unbuilt part~~
   **Seen 20 Dec 2026** in Basilisk II (System 7.5.3, black and white; the private repo's `audit/mac-1.2F/captures-basilisk-2026-12-20/`,
   with how the saved game was edited to give 12 colonies and take the computer's last one). All three agree with the remake:
   - **The bars:** with 14 rows (Epargne, Tech, 12 colonies) the program shows ten and a scroll bar inside the bar box at its right,
     a row a click; the remake's mac12 panel does the same. The order of the rows was not tested (the edited colonies were appended;
     `ColonizeStar @a3d84` puts a new one in front, as the remake does).
   - **The win:** stepping to "Bravo! Vous venez juste de gagner." brings the box "Bravo, vous venez de conquérir la galaxie!" with its
     picture and OK, then the Name a Star box, then the bubble on that report; the remake's words, picture and order are the same
     (`tools/skin-endgame.js 12 conquer mac12`, in French). ~~One difference, not fixed: while the box is up the program's bubble still
     shows the report before; the remake's already shows the winning one.~~ Fixed 21 Dec 2026: in 1.2F's rules the step from the
     report before opens the box and Name a Star over that report's bubble, and the winning report shows once they close
     (checked with a copy of `tools/skin-endgame.js` that notes the bubble behind each window). ~~Not checked: whether the step's click
     sound comes before the box or after it; 2.0.1 keeps the earlier order.~~ **Settled from the code 23 Dec 2026:** `GoToNextAnnouncement @131406` runs the report's action (the box, then Name a Star), then draws the bubble, then plays
     its sound, as the remake does. The You Lost box comes the same way, which the remake had after its report. And it is not 1.2F's alone: 2.0.1 (@13135e), 3.0.1 (@161bc8), the Mac 4.0.5 (@152184), Windows
     2.0 (`FUN_10c0_116b`) and the Amiga 2.1 (0x10f736) have the same step; Windows 4.0.5's is another. Now a rule, `boxBeforeReport` (`js/rules-dos.js`; false in `js/rules-405.js`); won and lost games
     run in the browser in 1.2F, 2.0.1, DOS, Windows 3.1, the Amiga, 3.0.1 and both 4.0.5s.
   - **The veil:** at 0 % the whole picture is drawn with every other pixel white, at 4 % a strip at the left is plain: the pen mode
     read from the code (CONFIRMED).
3. ~~**Lost captures**~~ **Back 7 Dec 2026:** `audit/mac-1.2F/captures-system6-jake2/` (Jake's second System 6 set, cited below
   for List Ship Types, Rename and Organize) is on the private repo's `main` again (13 captures).
4. **Files not in hand:** 1.2F's colour pictures file (`docs/roadmap.md`, "Waiting on others").
5. **Not built by choice:** DLOG 6100 (no menu item opens it); the grow box (kept difference).
6. **Questions only Delta Tao can answer:** `docs/open-questions.md`, the 1.2 entries (how each was settled: `docs/research-log.md`, "Mac 1.2").

## Played back and forth, 23 December 2026

One game went between 1.2F (Basilisk II, System 7.5.3, black and white) and the remake as saved games: begun in 1.2F, played by turns to 2030, moved on to
2250 by an edit (13 colonies in every state, ten ship types, queues, fleets on their way, a war), then played on both sides from the same file to 2290.
Private repo, `audit/mac-1.2F/captures-basilisk-2026-12-23/`. At 2260 the 25 reports are the same, in the same order, with the same star chosen at each; the figures agree
but for what is drawn by lot. List Ship Types, Fleet Status, Organize, Build with a queue, Create, Explored Planets, the menus, Correction dépenses,
scrapping a fleet and abandoning a colony were looked at side by side.

What differed, each read in the code and put right (most of them in 2.0.1, DOS and Windows 2.0 too, whose code is the same):

- **The computer's character in an opened game.** It was kept only if its five research shares added up to 1000; a computer that has moved them (halves of
  whole numbers) has 998 or less, so a late game's computer got a new character on opening. Now known by a field that never changes. `rem2260` played on to 2290: 1.2F's
  computer attacked in all four runs, the remake's in half of 60 before the fix and in 10 of 10 after it. `tools/saves-check.js` compares the characters now.
- **The order of things.** A player's fleet list has the newest fleet first and the satellites last (`NewFleet @110004`), and the panel, the lists, the computer's
  plan and the turn's movement follow it (`MoveShips @a20ee`); the budget's rows keep the program's order, and a name dragged up or down moves its row (`FollowStarNameClick @c2388`); battles go
  star by star in the galaxy's order (`DoBattleStage @d0004`).
- **Dates.** What a turn sees is dated with the year it leads to ("Date info: 2260" in 2260), as the program moves the year on first (`EndTurn @a0004`); a battle lost leaves the date as it was.
- **Battles are shown as their reports come up** (`GoToNextAnnouncement @131406`, `ReviewBattle`), not all before the first report, as this file said until today.
- **An abandoned colony** is nobody's in your own record too (`DecolonizeStar @a3fd4`): "Contrôle: Néant, Pop: Inhabitée". The remake kept your name there.
- **The abandon warning** is its own box again (ALRT 5060, the cowboy, Return for "Qu'elles meurent!"): it was built, but End Turn asked with the plain question box, where Return cancelled. 2.0.1's too.
- **Scrapped metal** is cut off to whole units (`@a0ec2`), and a turn's metal change counts it.
- **A game saved in 2000** has its computers named and the faces dealt at its first End Turn (`DoGameSolidificationStuff @a49d6`).
- **Looks:** the report bubble is PICT 5530, and its planets and faces have the black square of an icon drawn without its mask; the calendar, caution sign, metal and ship
  icons go by the report's kind (`GetIconID @130db0`); the budget bars' greys go by the slot's class; the signs on the map for your fleets and satellites; the End Turn button stays up during Correction dépenses (still
  invisible in the System 6 look, unpatched); the thousands in the change lines have the French space; the Tech Spending heading reads "Bouclier" (`LoadMiscStrings @1502c6`).

### The rest of it, later the same day

Tried on both sides after that: Rename, Review Battle from the menu, a meteor shower, a battle lost, a colony wiped out, and Correction dépenses on a Mac Plus with System 6
(the End Turn button isn't drawn there with it on or off, as below; the command itself works). Then turns were compared exactly: 1.2F with its dice pinned against the
remake with its dice pinned the same, every field of the saved game and every report (`tools/save-compare-20.js`; the method and the runs are in `docs/game-file-20.md`, "Comparing games
exactly"). The first run had 382 differences in 14 turns; the 150 turns listed there now have none. What it found, all in the code 2.0 shares:

- **Research shares are taken as they stand** (`SpendTechMoney @a1a58`), not rescaled to add up to 1,000.
- **A computer's fighters away from the colony that sends them** fly for as long as the way from *that colony* takes (`GoAttack @9252c` hands `GiveFleetPath` the source colony's distance): the original's slip, kept.
- **The way through your colonies** for a fleet sent too far for its fuel (`DeterminePath @1105ae`): of two ways as long, the one with fewer stops, else the one found first, going through the
  colonies in the budget's order. The remake's own search found ways as short, but not always the same one.
- **Prices** are worked out from a 32-bit float (`CalcShipCosts @114746`; Windows, 2.0.1 and the Amiga too), so one that should come out even can be a dollar short: a prototype of 12,160 costs 12,159.
- **What a battle leaves alone**: the star's record (its date, owner, metal), which only the exploring after it brings up to date (`ExploreStar @a3b4c`); a holder whose colony then dies keeps the old one.
- **A battle's record of what the defender had left** (+0x1e) leaves out the fighters.
- **Saved games:** a game won in an earlier year keeps that year when written again, a meteor's blank report is read, and an underfunded colony's no-growth flag stays clear.
- **A type's attack rating in a written saved game** was cut to 16 bits, as only Windows does; 1.2F's computer then misjudged the fleets in a late game the remake had written.
- **Reports:** people killed by meteors were given a thousand times over ("111 750 000"; 1.2F at Hamal: "111 750 personnes"), here and in 3.0.1, 4.0.5, 5.0.5 and the apps (their other counts of people too);
  a fleet that stops for fuel names where it is going in the end, not the next stop; "Vous venez d'explorer" comes among the colonizing, star by star (`ColonizeAndExplore @a3556`), and
  comes for a star first seen by winning a battle there (`ExploreStar @a3b4c`); ships scrapped in hyperspace have no report of their own.
- **Words and boxes:** the Ships menu's item reads "Recycler flotte sélectionnée" (STR# 1010.9; "Recycler flotte..." is only the MENU's, before `SetMenuItems @e29aa` has run with a fleet selected);
  a type may be renamed to nothing, and the box opens with the name selected.

The money after dragging a share, 1% apart earlier that day, wasn't replayed by itself; money agrees to the dollar in every pinned turn, so what is left of it is the lot and the drag's steps.
Two notes on the original: it goes on after a win, turn after turn, where the remake's game ends (as in every version here; the turns after it were compared by letting it go on). With four people in one game 1.2F ran out of memory in 2050 at its usual 750K (error −108); the later turns of that game were played with more.

## How it differs from 3.0.1

3.0.1 (1993) is the next Mac version and a different engine (the one behind 4.0.5 and
5.0.5). Compared with it, 1.2 has: one money pool instead of Ship Savings, no borrowing and
no interest on debt; ship queues instead of buying ships at once; random research
(60–140 %) with no head start; DOS 2.0's ship costs (S+13, ÷ 30.6; Satellites
(W+13)(S+13) × 4.445) instead of (S+17) ÷ 38.75; no prototype costs for computers; no
luck in battles; no Radical tech, alliances, gifts, surrender, Armageddon or novas; five
galaxy styles (no Cluster) and DOS 2.0's star placement and distance. See
`docs/301-findings.md` for 3.0.1's side.

## Ruleset differences from DOS 2.0

### Setup

| What | 1.2F | Status |
|---|---|---|
| New Game | no options window. `NewGame` asks only for the galaxy file's name ("Nom de la nouvelle galaxie:", STR# 1002.3); then the player joins with a name of up to 15 letters (DITL 4001 "Your nom de guerre, please:"); ~~and a password~~ the password is always empty, nobody is asked when a game is opened, and an empty name only beeps (`DoPasswordDlg @101778`, read again 24 Dec 2026), so the remake doesn't ask either (`rs.login`: none) | CONFIRMED (`NewGame @100004`, `RegisterOrCreatePlayer @1016c2`) |
| Galaxy settings | `CreateGalaxy` copies style, density, size, computer skill and number of computers from the preferences (`Stup 1000`) and then overwrites them all: style 1 (Circle), density 1 (Dense), size 1 (Small, 21–32 stars), computer skill 2 (Average), 1 computer. The generator itself still has all five DOS 2.0 styles and sizes, and both densities | CONFIRMED (`CreateGalaxy @e0004` @e0166–e01b8) |
| Your skill | always 2 (Normal): $30,000, 5,000 metal, 500,000 people, the four starting designs and no free ships. The table for the other four skill levels is DOS 2.0's and is still in `CreatePlayer` | CONFIRMED (`CreateNewPlayer @101972` @101a48, `CreatePlayer @e16a4`) |
| Computer | one, Average ("Moyen"); it starts at 4 − 2 × (skill − 1) = Normal, like DOS 2.0's Average | CONFIRMED (`CreateNewPlayer` @101a50, `CreateGalaxy`) |
| Joining | humans may join only in 2000 ("too late to join", DITL 3060), up to 19 of them (20 slots minus the computer). The box "this version is for up to two human players" (DITL 3370) is never shown | CONFIRMED (`CreateNewPlayer`; no caller of ALRT 3370) |
| Gender | `CreateNewPlayer` gives every player gender 0, so every planet icon and face is the man's and the computers are named only from the men's list | CONFIRMED (`CreateNewPlayer` @101aee; nothing else writes that field) The patch (`womenComputers`, 14 Dec 2026) makes each computer a woman half the time, by 2.0's rule, and keeps the humans' Cowgirl hat (`docs/fixes.md`). 1.2 never asks a player's sex: its only window is the name and password (`DoPasswordDlg`; no "Sexe" or "Femme" in its resources) |
| Computer names | STR# 1999 (men), picked at random without repeats | CONFIRMED (`DoGameSolidificationStuff @a49d6`) |
| Home world, technology, budget, designs, free ships | as DOS 2.0 | CONFIRMED (`CreatePlayer`) |
| Computer personalities | `SetCompAttrs` sets the fields the DOS 2.0 ruleset uses to the same ranges (Average: attack margin 150–200), and some more; see "Computer players" below | CONFIRMED (`SetCompAttrs @e20f6`) |
| First messages | "Spaceward Ho! Version 1.2 by Peter Commons." and "Artwork by Howard Vives." (STR# 1000.1–2) | CONFIRMED (`CreatePlayer` seeds the message list with reports 1000 and 1001) |

The remake fixes these settings in `fixOptions`, so whatever the New Game window sends, a
1.2 game is a Small, Dense Circle with one Average computer, Normal skill, no women, no
novas, no alliances, no luck and 10 years a turn.

### Galaxy

| What | 1.2F | Status |
|---|---|---|
| Star counts | as DOS 2.0 (Small: 20 + 1–12) | CONFIRMED (`CreateGalaxy`) |
| Circle | rings 4 ly apart (Dense), r × 44 / 35 + 1 stars a ring, up to 20 tries at ± 1 ly | CONFIRMED (`GiveGalaxyCircleCoords @e05a6`) |
| Spacing, home stars, margin, distance | as DOS 2.0: at least 4 ly between stars; homes 20 ly apart, relaxing by 4; shifted to a 2 ly margin; distance (10 × longer + 3 × shorter + 9) ÷ 10 | CONFIRMED (`StarSafe @e1432`, `AllocateHomeStars @e1024`, `ConformCoordinates @e125c`, `Distance @122e6`) |
| Star stats | as DOS 2.0 | CONFIRMED (`GiveStarsValues @e14ae`) |
| Star names | STR# 1003 (the DOS 2.0 list of 190) plus STR# 2005 "More Star Names", where winners' names go; the program ships with one, "Tiber". At most 7 letters. A winner's name must have 4 to 7 letters (shorter: not kept) and is taken when `Munger` finds it inside any name of STR# 2005 or 1003; it goes on no star of the game just won (`MarkStarNamed` only marks the file) | CONFIRMED (`GiveStarsValues`, `NameAStar @120a04`, `MarkStarNamed @1014e8`) |
| Name a Star window's words (French) | DLOG/DITL 4050: "Vous venez de gagner, alors vous devez donner un nom à une étoile." "Le nom doit comprendre entre 4 et 7 lettres." "Nouveau nom d'étoile:" "(Si vous ne voulez pas donner un nom à une étoile, cliquez juste sur OK)."; name taken, DITL 3340: "Désolé, il y a déjà une Etoile nommée “^0.” Soyons créatifs!". Given in French as they are (`rs.nameAStar`) | CONFIRMED |
| Fix Spending | the Galaxy menu's "Correction dépenses" (⌘F): Mac 2.0.1's command, instruction for instruction (`docs/dos-findings.md`), its lines STR# 1050 in French; numbers "12,345K" from ten million (`LongToNiceString @1244a`) | CONFIRMED (`FixSpendingBars @c1fb0`, `FixNextSpendingBar @c1b48`, `ComputeMaxPercent @c1fde`, `ComputeMinPercent @c224a`); js/rules-dos.js fixSpending20 |
| Novas | `CheckForSupernova` only runs when style bit 0x10 is set, and 1.2F always sets style 1. So there are no novas, and no black holes (a fleet is lost only at a star that has exploded) | CONFIRMED (`CheckForSupernova @a2640`, `MoveShips @a20ee`) |

### Money, research, ships, battles

All as DOS 2.0:

| What | Status |
|---|---|
| A losing colony that its share can't support loses people (population × share ÷ loss − 100) and is abandoned at 0 | CONFIRMED (`KillUnsupportedStars @a0960`) |
| Terraforming: first $5,000 into the planet, then √(money/2) tenths of a degree, overshoot refunded at 2 d²; the "never profitable" warning every turn. Mining: 15 × √money, overshoot refunded at ⌈ex²/225⌉ | CONFIRMED (`TerraformMineStars @a0a9e`) |
| Ship queues: three slots a colony, part-payment of the first ship, humans pay the prototype, computers never do; the three shipbuilding warnings; Fighters and Satellites join an idle fleet of their type | CONFIRMED (`BuildNewShips @a1406`, `PutNewShipAtStar @a18b8`) |
| Research: √(money ÷ 120/150/150/150/200) × 60–140 %; Range L², Speed (L+6)², Weapons and Shields (L+2)², Mini (L+7)²; "not spending any money on technology research" every turn | CONFIRMED (`SpendTechMoney @a1a58`) |
| Interest 10 × √(kept + refunds); meteors 50 per unit of metal; growth; income with the log of the whole square root; pool clamped to 0..999,999,999 | CONFIRMED (`ComputeIncomeAndPopulation @a2de6`, `EndTurn @a0004`) |
| New colonies: 10 colonists a colony ship, terraform 900 / mine 100 (or mine 1,000 when gravity is over 2.56 × home's), a share worth $15,000 (15,000,000 ÷ pool per mille, taken from the other slots) when the pool is over $20,000. Colony ships at your colonies are refilled; see "The turn, read in 1.2's code" | CONFIRMED (`ColonizeStar @a3d84`, `ColonizeAndExplore @a3556`) |
| Scrapping: humans get 3/4 of the metal; in hyperspace it falls on the next star; over someone else's star it falls onto the planet | CONFIRMED (`ScrapFleetsAndTypes @a0e02`) |
| Routes through your colonies, at most 42 ÷ Range hops, planned again at every stop | CONFIRMED (`CheckFleetDestination @a23d2`, `DeterminePath @1105ae`); 23 Dec 2026: the last leg too, when a stop did not refuel the fleet (its colony lost): it "can no longer reach" and stops; the remake had it "waiting to refuel", which no version here says. The same in 2.0, 3.0.1 (`@a2b8e`) and 4.0.5 (`FUN_00435dc3`), fixed in all |
| Ship costs: B = (R+10)(V+15)(W+13)(S+13) ÷ 30.6, Satellite (W+13)(S+13) × 4.445; mm = (Mini+1)/2 + 0.5; Colony Ship + $45,000, + 3,000 metal, + 1,000 hit points; prototype 2 mm × price | CONFIRMED (`CalcShipCosts @114746`) |
| Design sliders and the 20-type limit | CONFIRMED (`SetSBMinMax @111c3c`, DITL 3280) |
| Battles: the colony's owner holds the star and the others fight it in random order; at most 5 groups; fastest first; one target a side (colony ship, satellite, a ship from a random start, the planet); (0–20 + 5W + 10) × WPNRAT (resource `MaTh 1002`, the DOS table), ÷ 6 against ships, × 4 against the planet; the planet fires last with its owner's Weapons; no luck | CONFIRMED (`DoBattleStage @d0004`, `CalculateGroups @d1194`, `HaveGroupShoot @d1746`, `PickTarget @d1f0e`) |

### Events and messages

| What | 1.2F | Status |
|---|---|---|
| Random events | none, as DOS 2.0. The text of a revolt (STR# 1000.13, DITL 3090), a volcano (1000.16), metal found (DITL 3110), a lost fleet (DITL 3120), a nova (1000.9, DITL 3130), stolen tech (DITL 3160) and a forfeit (DITL 3150) is there, but nothing shows it | CONFIRMED (every caller of `AddNewMessage`) |
| "You have entered the year N." | every player's turn opens with it (STR# 1000.11, worded in English as DOS 2.0's line 682, "The game has been updated to the year N.") | CONFIRMED (`EndTurn` @a025e); added in `economy` |
| A fleet arriving at your colony | no message to the colony's owner (DOS 2.0's ruleset turns the remake's `arrivalNotices` on; 1.2 has no text for it) | CONFIRMED (`MoveShips`, STR# 1000) |
| A meteor shower wiping out a colony | 1.2 sends report 1059, which has no template in STR# 1000 (it has 59 lines), so the report is a blank line; the remake shows it blank, with your own planet's picture | CONFIRMED (`ComputeIncomeAndPopulation`, `GetReportString @130746`; seen in the running program 23 Dec 2026) |
| Exploration | "You have explored …" shows gravity relative to home and the temperature in **°C** to a tenth: (T − home + 720 − 324) × 5/9 in tenths, so a planet at home's temperature shows 22.0 °C. The ruleset sets `celsius: true` so a skin can turn its Celsius preference on | CONFIRMED (`ExploreStar @a3b4c`) |
| Ship names | a new design gets a random name from STR# 2001 + class that no current design has (up to 100 tries; then the last one tried) | CONFIRMED (`GiveTypeCoolName @9457e`) |

### Battle reports

1.2 fights a star's battle as duels (the holder against each other player in turn) and
writes two reports for each duel, one for the attacker and one for the defender
(`MakeResultMessages @d2828`); the remake does the same (`battle20` in `js/rules-dos.js`, 2.0's code being the same).
The texts are 1.2's, worded as DOS 2.0's lines 705–707 and 681:

| Who | Report | Status |
|---|---|---|
| the winner | "You won a battle at S. You lost N of your ships. X lost M." (STR# 1000.34) | CONFIRMED |
| a defending colony that won with no ships of its own left | "S successfully defended itself against an enemy attack from X." (1000.36) | CONFIRMED |
| the loser | "You lost a battle at S. You lost N of your ships. X lost M." (1000.35) | CONFIRMED |
| a defending colony that had no ships and lost | "X destroyed your colony at S." (1000.10) | CONFIRMED |
| debris | "You have recovered N metal from the battle at S." to a winning colony owner, else "N metal has fallen onto S from your recent battle." to the winner (1000.52–53) | CONFIRMED (as DOS 2.0) |

There is no "You lost N people" line, and nothing about the colony when a defender with
ships loses. `PlayAnnounceSound @130f08` plays nothing for the battle reports and 2001 for
a destroyed colony. The remake keeps sound 7027 on a won battle, because the skin's auto
play stops on it (interface; listed in `docs/research-log.md`).

Each battle also leaves every player who fought there an estimate of the enemy strength,
which the computers use (see below). The loser learns the strength of the ships left and,
at a colony, of the planet, ((population + 49) / 50) × (Weapons + 1)² / 125. Half the time
it learns less. The winner's estimates are cleared. A colony's owner that was attacked
puts more of its metal into defence: at least 70 % after a loss and at least 40 %, then
+10, but no more than its "% of colonies defended". All CONFIRMED (`MakeResultMessages`).

### The end of the game

| What | 1.2F | Status |
|---|---|---|
| Losing your last colony | at the end of each turn a player with no colonies is marked as dying, colony ships or not, and everyone is told "X has just been eliminated from the game." (STR# 1000.55–56) | CONFIRMED (`DoGameEndStuff @a4406`, `CheckEndGame @100702`) |
| Out for good | still no colonies at the end of the next turn; a colony founded in between brings the player back | CONFIRMED (`DoGameEndStuff`) |
| The winner | from 2010 on, with more than one player, the only player who is neither out nor dying: "Congratulations! You have just won the game." / "X has just won the game." (1000.57–58). Told once; the game goes on (the remake too, since 24 Dec 2026: `docs/open-questions.md`, "After a win") | CONFIRMED (`CheckForWinner @a4948`, `CheckEndGame`) |
| You Lost | the dying player's own "Vous venez juste d'être éliminé du jeu." (report 0x41f) opens `Alert(5050)`, or 5051 on fewer than 16 colours, 1.2F's ALRT "You lost...": no title, "Il est regrettable que vous ayez été éliminé…" over PICT 3040 and "Bon, ça va…" (5051: "..." and PICT 3540). It comes when the player is marked as dying, so before a colony founded in time brings them back. Built: `rs.youLost` (the French its own words; in English Mac 2.0.1's ALRT 5050, "Unfortunately, you have been eliminated from the game…" and "Oh, well…") | CONFIRMED (`DoMessageAction @1315f0`, @131700) |
| The fleets of a player out for good | nothing removes them. They still fight whoever comes (no battle routine checks who is out), and a computer keeps giving them orders: `EndTurn` runs `DoComputerTurn` for every computer slot whatever its state. A colony ship of theirs that lands brings the player back into the game: `DoGameEndStuff` sets an out player with a colony back to playing. Once someone has won, that stands. | CONFIRMED (`EndTurn @a0004`, `DoGameEndStuff @a4406`, `CheckForWinner @a4948`) |

## Computer players

`js/ai-12.js` is a port of `DoComputerTurn @90004` and segment 9. DOS / Windows 2.0 turned
out to have the same computer turn (`docs/dos-findings.md`, "Computer players"), so the DOS
2.0 ruleset uses it too; the one difference, the attack rating's arithmetic, comes from each
ruleset (`rs.shipPower`). Everything in this section is CONFIRMED from the routine named.

**Personality** (`SetCompAttrs @e20f6`; the fields of the hidden "Computer Params" window,
DLOG 500):
- rebuild difference 1;
- up-front research 15–25 % and more research 15–25 % of income;
- income per colony $33,000–37,000;
- colonies defended 30–70 %;
- metal for defence 30–70 %;
- defending domination 150–250 %;
- attacking domination 150–250 %;
- aggressiveness 3–7;
- desire for metal 25–75;
- satellite shields cap 11–13;
- research shares: Range and Speed 160–200, Weapons 200–260, Shields 200–260 but no more
  than Weapons, Mini the rest of 1,000.

The skill levels change some of these:
- **Dumb**: up-front 4 %, more 1–6 %, colonies defended 10–20 %, both dominations 75–95 %,
  aggressiveness 1, satellite cap 30.
- **Average**: up-front 10–20 %, attacking domination 150–200 %.
- **Smart**: up-front 10–20 %, aggressiveness 10.

A human on auto play keeps the base values, with skill 0.

**Each turn:**
- **Designs** (`MaintainShipTypes @93cdc`).
  - A design with no ships in service that is behind your tech in any stat is scrapped.
  - Each class has one design to build: the one with the best Mini (colony ships: the
    best Range).
  - A new design (Scout Range +2 and Weapons and Shields −1; Satellite Range 0, Shields 1
    above the cap; Colony Ship Mini ÷ 3) comes when Mini tech is 1 ahead of it. Colony
    ships get a new design when Range is 2 ahead and none are in service.
  - Past 15 designs, unused older ones are scrapped, then all older ones.
- **Assessment** (`ComputeStatus @9388e`).
  - Metal for defence drops by 1 a turn (0–80).
  - Colonies the income supports: (income per colony + income − 30,000) ÷ income per
    colony.
  - Colonies to keep terraforming: (income per colony × 1.5 + income − 30,000) ÷ income
    per colony.
  - Spare metal: metal in hand and on your colonies, plus your fleets' metal, less 5,000,
    or less a colony ship's metal for each colony ship.
  - The spare metal is split between defence and offence by the smaller of metal for
    defence and colonies defended, less the satellites and fighters you already have.
- **The map** (`FillInStarStatus @94878`).
  - Each star gets a class: unexplored, explored and free, someone else's, a battle seen,
    a fleet of yours there or on its way, or your colony (paying, losing, or losing with
    hostile gravity).
  - It gets two threats from the battle estimates:
    - at your colonies: what was seen there, or a fighter from every unknown star within
      Range + 1;
    - elsewhere: what was seen there, or within 10 ly of an unexplored star.
  - Estimates fade:
    - 60 years after a battle, half the time to 5;
    - every 200 years, to 6 or 56 × (Weapons + 1)².
  - Other players' stars with no battle seen are guessed at 40 × (Weapons + 1)².
- **Old ships** (`ScrapOldSats @94220`, `ScrapOldFighters @9432e`). Satellites of an old
  design at your colonies are scrapped. Fighters of an old design are scrapped at your
  colonies; elsewhere they head for the nearest colony.
- **Actions** (`AddActionToList @94662`): at most 50, by priority:

| Action | Priority | Status |
|---|---|---|
| research: up-front % of income, then more % (only out of income not yet spent) | 90, 25 | CONFIRMED (`DoComputerTurn`, `SpendPercentOnTech @930c2`) |
| support a losing colony (its loss) | 99, hostile gravity 98 | CONFIRMED (`AddColonySupportActions @90294`) |
| colonies beyond what the income supports: the worst stop getting support, unless ships are refuelling there | — | CONFIRMED (same) |
| mining: ⌈(metal + 25)² / 225⌉, at most 7,500 (hostile, not Dumb) or 2,500 | 75 hostile, 30 others | CONFIRMED (same) |
| finish queued ships (their price, the full prototype price for a design never built) | 87 | CONFIRMED (`AddShipFinishingActions @90982`) |
| explore unexplored and free stars with no enemy near, from the nearest colony within a colony ship's (55) or a scout's (54) Range | 55, 54 | CONFIRMED (`AddExploreActions @90d2e`) |
| attack: stars scored by aggressiveness, their worth, metal and distance from the middle of your colonies, ± a quarter at random (Smart computers score other computers' stars a quarter) | aggressiveness × 5 + 35 | CONFIRMED (`AddAttackActions @9103e`, `PickAttackLoc @9118e`) |
| colonize only stars where you have a fleet: a planet 10 better than your worst colony, then the best by worth and desire for metal | worth + 38 (+ 77 with no colony ship) | CONFIRMED (`AddColonizeAction @9139e`) |
| terraform: 3/5 of your money shared by the colonies still being terraformed, at most 5,000 for a paying colony, 1,800 (Dumb), 7,200 under $150,000, 20,000 above | 70 paying, 80 losing | CONFIRMED (`AddTerraformingActions @90b7a`) |
| satellites where the threat × defending domination % beats your satellites and the planet, at most colonies defended % of colonies; one at each hostile colony with none; scrap satellites where there is no threat | 60 (scrap 10) | CONFIRMED (`AddSatelliteActions @91d04`) |

- **Carrying them out** (`PerformActions @92180` and the `Go…` routines).
  - Each action takes what it needs from the money in hand.
  - A scout, fighter fleet or colony ship that can make the trip goes. A fighter fleet
    must be stronger than the threat × attacking domination %.
  - Otherwise ships are queued at the colony and paid for out of its ship money
    (`BuildAFleet @9297e`, `AddShipToQueue @92c66`). Only Dumb computers budget for the
    prototype price.
  - What can't be paid for is saved up, and missing metal is mined (`MineMetal @92dbc`).
    For a colony ship, idle warships are scrapped for it.
- **Idle fleets** (`SaveFleets @93148`). Fighters and colony ships idle at stars that
  aren't yours, and scouts at your hostile colonies, go to the nearest colony. A colony
  ship heading for a star someone has taken stops.
- **The budget** (`ResolveSpending @93378`). What is left is saved. Every bar is its money
  over the total, per mille rounded up (for a slot given more than $2,000,000: its money
  over a thousandth of the total, rounded up), and each colony's own bars split its money
  between terraforming, mining and ships, a bar at −1 (finished) left as it is.
- **Research**. Research shifts from Range at level 10 and from Speed at level 5 to
  Weapons and Shields.

### Corrections made while checking DOS 2.0

Four 1.2 rules were changed after comparing 1.2's code with 2.0's; each is 1.2's own:

- **Colony order**: a new colony's budget slot goes in front of all the others
  (`ColonizeStar @a3d84`, its `BlockMove` @a3e3c moves the slots up one), so the computers
  go through their colonies newest first, home last. The remake had them oldest first.
- **Colonizing**: at the end of every turn a fleet with colonists at a star that isn't yours
  founds a colony, not only on arrival; fleets at your colonies are refuelled and refilled
  first (`ColonizeAndExplore @a3556`).
- **The sine table** of the Circle style: 1.2's resource fork holds the same two tables as
  2.0's `COSINES` / `SINES` (six entries differ from a computed one), read by
  `GiveGalaxyCircleCoords @e05a6` (A5 − 0x710, − 0x70c).
- **A scrapped type in a ship queue** leaves the queue and, if it was first, what was paid
  toward it is lost (`ScrapFleetsAndTypes @a0e02`).
- **Scrapping a ship type** only marks it: the Existing Designs window's check box (DITL
  6000 item 17, "Modèle à recycler") sets the design's +0x6a to 1 minus itself
  (`ListShipTypes @110fc0`), so it can be taken off again, and `ScrapFleetsAndTypes`
  scraps the type and its ships at the start of the next turn. Nothing reads the mark
  before then (the build window queues a marked type). The remake scraped a type when it
  was ordered; it now marks it (js/rules-dos.js `flagScrapDesign20`, `scrapMarked20`).

## Pictures and sounds the skin needs

### Map icons (`SetPlanetTypesForStar @a3806`)

Each star's icon is worked out for each player from what that player knows of it
(`SetPlanetTypesForMap @a3782` runs it on every star at the end of the turn). "Ratio" is
100 × the larger of the planet's and home's gravity ÷ the smaller; "metal" is the metal
the player last saw.

| The star | Icon |
|---|---|
| your colony making money | `ICN 1000` |
| your colony losing money, ratio ≤ 256 | `1001` |
| your colony losing money, ratio > 256, 100 or more metal | `1002` |
| your colony losing money, ratio > 256, less than 100 metal | `1003` |
| explored, nobody's, ratio ≤ 256 | `1004` |
| explored, nobody's, ratio > 256, 100 or more metal | `1005` |
| explored, nobody's, ratio > 256, less than 100 metal | `1006` |
| never seen, nobody's | `1007`; `1008` if one of your fleets is heading there |
| only a battle seen there, nobody's | `1009` |
| someone else's (as last seen) | `2000` + face |

A woman's icons would be 500 higher (`1500`–, `2500`–), but in 1.2F every player is a man.
The face is the player's slot number (0–19), shuffled once in 2000
(`DoGameSolidificationStuff @a49d6`). This is DOS 2.0's scheme (`FUN_1040_31c3` in
`docs/dos-findings.md`).

### Report icons (`GetIconID @130db0`)

Report *n* is STR# 1000.(n − 999).

| Report | Icon |
|---|---|
| credits (1000.1, 1000.2) | `3115`, `3116` |
| tech level reached (1000.3–7) | `3100`–`3104` |
| new year (1000.11) | `3111` |
| money warnings: colony not supported (.12), terraforming warning (.14), ships queued with no money (.19), money with no ships or no metal (.22, .23), no tech money (.59) | `3112` |
| scrapping (.17, .18) and battle metal (.52, .53) | `3113` |
| ships built (.20), black hole (.21), can't reach (.24), arrived (.25), stopped (.26) | `3114` |
| run out of metal, should abandon (.28) | `1006` |
| explored (.32) | that star's map icon |
| battles and chat (.34, .35, .37, .38, .41–.43, .46–.48, .51) | the other player's face, `2000` + face |
| anything else | your own planet, `1000` |

Sounds (`PlayAnnounceSound @130f08`): 2000 for a tech level, the new year, a profitable
colony, a new colony, another player eliminated and winning (.3–.7, .11, .29, .33, .55,
.58); 2001 for a colony destroyed, a black hole, being eliminated, someone else winning
and a meteor wiping out a colony (.10, .21, .56, .57, report 1059); 3002 for a colony that
isn't supported (.12); 6000 / 6002 / 6001 for exploring a good / middling / bad star
(`DetermineStarQuality` ≥ 15, 1–14, 0); the credits and battle results (.34–.36) are silent, and
everything else plays the default sound. As DOS 2.0. The remake now follows this: no
sound on battle reports, which carry `won: true / false` for auto play instead.
Checked again 6 Dec 2026 against the remake: the mac12 skin takes DOS 2.0's table (the DOS skin's
`messageLook`), which differs from 1.2's in two places. 1020 (a fleet lost in a wormhole, .21) is 2001
in 1.2 and the default in 2.0: the mac12 skin now gives it 2001 (js/skins/mac12/ui.js `messageLook`).

**Every sound checked against the program, 25 Dec 2026** (`node tools/sounds-check.js`: each report number made, shown, and what the page really plays recorded; the
jump tables of `PlayAnnounceSound` read from the bytes, 1.2F's and 2.0.1's; all of `PlaySound`'s callers listed from the disassembly). Wrong until then, now as the program:
- **The report the bubble opens with is silent.** `PlayAnnounceSound` is called only by `GoToNextAnnouncement @131406` (a click, Return, or Auto Play's wait in `IdleTheHo @150bb8`);
  `InitAnnouncements @1310dc` only puts the bubble at the year's report. So a turn plays 7000 and no more. 2.0.1 and Windows 2.0 the same (`FUN_10c0_116b` is the one caller of
  `FUN_10c0_0c50`), as DOS was recorded.
- **A colony destroyed in battle (1009)** plays 2001; it was silent, taken for a battle's result.
- **A blank report 1059 read from an original's file** plays 2001; it beeped.
- **Clicks on nothing beep:** the money pane, the planet pane when the star isn't yours (`ClickInMapWindow @c5da4`), the Tech window's words (`ClickInTechWin @1401fe`), below the last
  report (`ClickInReportWindow @1304f8`), and the new year's report in that window; a credit there opens About (`DoMessageAction @1315f0`).

Never sent, so not tested: 1008, 1012, 1015; and 1020, whose test (a star whose metal is -100 or -1000, `MoveShips @a20ee`) nothing in 1.2 makes true.
**The bars by keys alone, 25 Dec 2026** (the remake's own; mac12, mac2, mac2c, dos and the Windows look; Crossover 37): a slider lies over each bar (`keys12` in `js/skins/mac12/ui.js` and
`js/skins/dos/ui.js`), nothing to see but the ring round the one that has the keyboard. An arrow presses the bar a twentieth further on, so the version's own rule moves it; Page Up and Down scroll
the budget. Tab from the map is the program's next fleet as before, after a click too; once the keyboard is on a button or a bar, or with Shift, or with no other fleet to go to, it is the page's
(`tabPage`). `tools/bar-keys-check.js`, Chromium and Firefox: every bar come to and moved, 1.0's too. In Firefox Tab went round the first two bars only, its caret being left at the panel's top by
a redraw; the caret is now put where the keyboard is.

**Clicks beside a bar, built 25 Dec 2026** (1.2 and 2.0.1; the DOS look had it): on your own planet the whole planet pane is the bars', and the Tech window from 80, 15 on: `DoVBarClick
@c0446` takes (h - left - 4) / 27, held to the first and last bar. Seen in the running 1.2F (private repo, `audit/mac-1.2F/captures-basilisk-2026-12-25/`): between Mine and Prod, Mine takes the
height; between Distance and Vitesse, Distance; on the name "Vitesse", its share goes to 0; right of the bars, Prod; on the words, nothing (Terra is finished there, so it beeps; the emulator's sound was off).

The default is the system beep in 1.2 (SysBeep, `rs.sysBeep`) and the click 1000 in 2.0; the 1.2 skin
has no sound 1000, so the beep plays, as in 1.2. (Mac 2.0.1 drops 1020 to the beep, as its own table.)

## Names

(These are the French game's names; for its English ones see "English", below.)

Star names are kept as they are; 1.2's list is DOS 2.0's plus "Tiber" (the river; French
would say "Tibre"), so it has no French-only star names. The default galaxy name is
"Voie Lactée", the Milky Way (STR# 1002.7). Computer and ship names are kept in French;
these are French words (or French spellings) with an English gloss:

| Name | Gloss | | Name | Gloss |
|---|---|---|---|---|
| **Computers** (STR# 1999) | | | **Fighters** (STR# 2002) | |
| Lui | Him | | Ravage | Havoc |
| Dupont | the commonest French surname (Smith) | | Enfer | Hell |
| Arès | Ares | | Démon | Demon |
| Mikhaïl | Mikhail | | Ouragan | Hurricane |
| **Women** (STR# 2000, unused) | | | Gorgone | Gorgon |
| 3615 | the Minitel dial code | | Tempête | Storm |
| Sue LN | Sue Ellen, spelt as a pun | | Brasier | Blaze |
| Phèdre | Phaedra | | Furie | Fury |
| Lucrèce | Lucretia | | Hadès | Hades |
| Athêna | Athena | | Hydre | Hydra |
| Flore | Flora | | Maléfice | Curse |
| Salômé | Salome | | Foudre | Lightning |
| **Scouts** (STR# 2001) | | | Cauchemar | Nightmare |
| Sonde | Probe | | **Colony Ships** (STR# 2003) | |
| Regard | Gaze | | Océan | Ocean |
| Colomb | Columbus | | Mère | Mother |
| Esprit | Spirit | | Essor | Soaring |
| Errance | Wandering | | Croissance | Growth |
| Lueur | Glimmer | | Idéal | Ideal |
| Fantôme | Ghost | | Liberté | Liberty |
| Murmure | Whisper | | Sérénité | Serenity |
| Ténèbres | Darkness | | Espace | Space |
| **Satellites** (STR# 2004) | | | Citadelle | Citadel |
| Fleur noire | Black Flower | | Moisson | Harvest |
| Eveil | Awakening | | Paix | Peace |
| Armure | Armour | | | |
| Bouclier | Shield | | | |
| Bienvenue | Welcome | | | |
| Eclat | Shard | | | |
| Gardien | Guardian | | | |
| Pitié | Mercy | | | |
| Sourire | Smile | | | |
| Muraille | Rampart | | | |
| Désolation | Desolation | | | |
| Framboise | Raspberry | | | |

The other names (François, Valery, Jacques, Georges, Bernard, Laurent, Michel, Adolf,
Edouard, Joe, Boris, Muhamar, Saddam, Claude, Sam, Averell; Agathe, Aglaé, Ginette, Laura,
Thècle, Imelda, Carmen, Louise, Zazie, Thelma, Barbara, Jackie; Echo, Magellan, Rudolph,
Surprise, Silence, Bonaparte, Conan, Serpent, Dragon, Scalpel, Sabre, Laser, Carnage, Styx,
Terminator, Ninon, Santa Maria, Union, Titan, Ippon, Patience, Gabriel, Sun Dog, Vision,
Apple) are names, or the same word in English.

Some interface words, for a skin: ship classes Eclaireur (Scout), Croiseur (Fighter;
literally "cruiser"), Transport (Colony Ship), Satellite (STR# 1006); computer skills
Stupide (Dumb), Moyen (Average), Brillant (Smart) (STR# 1009); "Joueurs de Silicium" /
"Silicium" (silicon players: the computers); techs Distance (Range), Vitesse (Speed),
Armes (Weapons), Boucliers (Shields), Mini; Epargne (Savings), Fortune totale (Total
Money), Revenu (Income), Réserve métal (Metal reserve), Terra / Mine / Prod (terraforming,
mining, shipbuilding) (STR# 1001, 1005).

## English

The remake plays 1.2 in French, as released, or in English: New Game's **Language**
(below the line, only for a version that shipped in more than one language) or the Ho
menu's **Language…** in the middle of a game (`G.opts.lang`; `rs.languages` and `rs.lang`
in `js/rules-12.js`, `inLanguage`, `gameName` and `setLanguage` in `js/engine.js`). Only
names and words change. The names are always drawn from 1.2F's own lists and then put in
the game's language, so a seed plays the same game in either: `node tools/test.js 12
--lang=en` prints what `node tools/test.js 12` does, with the English names (and a save a
few bytes longer).

What is French in 1.2 is its names, its windows' words and its reports: STR# 1000 (the
reports, DOS 2.0's strings 672–730 line for line), 1030 (the battle window), 1050 (Fix
Spending) and the rest, read by `tools/extract/languages.py --mac12` into
`js/lang-data.js` (`mac12Fr`). The remake shows them as released (`rs.say` in
`js/languages.js`: the rules keep 2.0's English words, and the page puts them in 1.2F's
French). The battle window's fleets are 1.2F's own order, the class first
(`MakeFleetDescription`: "%d %.*ss %.*s (%d/%d)", "1 %.*s %.*s (%d/%d)", and with no count
for the ships lost, "%.*s détruit(s)"); a report's numbers are written "1 234" (the
program's "%d %.3d", "%d %.3dK"; CONFIRMED: what `LongToNiceString @1244a` writes, a plain space, in the panels too: see "Display audit"); the
exploring report has the temperature in °C to a tenth. 1.2F says less than 2.0's English
in two lines: 1000.17 ("Votre flotte de %.*s à %s a été recyclée.") has no metal, and
1030.0's ships lost ("%.*s détruit(s)") no count; they are shown as they are.

The English is the nearest official English, **Mac 2.0.1**'s (1.2 is a pre-release of
2.0), read from its resources (`STR#`, `DITL`):


- **Star names**: none change. 1.2F's STR# 1003 is 2.0.1's (and DOS 2.0's) list of 190,
  entry for entry, all in English, and STR# 2005 is "Tiber" in both.
- **Computer and ship names**: 2.0.1's STR# 1999–2004 have the same number of entries as
  1.2F's, and the names that weren't translated stand in the same places in both (Joe,
  Sam; Laura, Imelda, Louise, Barbara; Magellan, Rudolph; Conan, Serpent, Dragon; Santa
  Maria; Gabriel, Sun Dog, Vision, Apple), so each French entry is matched with the English
  one in its place. 2.0.1's lists are DOS 2.0's. All 110 are matched (16 spelt the same);
  the translator rendered some (Mère → Mother, Murmure → Whisper, Bouclier → Shield,
  Bonaparte for Patton) and replaced many with names of his own (Lui for Paul, Dupont for
  Nick, Ravage for Killer, Fleur noire for Defender), so by meaning only about a quarter
  match, but each is the English name of its place:

| List | French → English (Mac 2.0.1) |
|---|---|
| Computers, men (STR# 1999) | François → Alex, Valery → Bert, Jacques → Carl, Georges → John, Bernard → Ed, Laurent → Frank, Michel → Gary, Adolf → Howard, Edouard → Bob, Joe, Mikhaïl → Kirk, Boris → Larry, Lui → Paul, Dupont → Nick, Muhamar → Dave, Saddam → Peter, Claude → Ralph, Sam, Arès → Tim, Averell → Walter |
| Computers, women (unused) (STR# 2000) | Agathe → Andrea, Aglaé → Beth, Ginette → Christie, 3615 → Mary, Flore → Leslie, Laura, Salômé → Natalie, Thècle → Heather, Imelda, Claude → Jennifer, Carmen → Kathy, Louise, Phèdre → Melissa, Lucrèce → Nancy, Zazie → Elizabeth, Thelma → Patricia, Sue LN → Sue, Barbara, Athêna → Wendy, Jackie → Anne |
| Scouts (STR# 2001) | Sonde → Needle, Echo → Explorer, Regard → Looker, Colomb → Columbus, Magellan, Esprit → Intrepid, Errance → Wanderer, Rudolph, Lueur → Eagle, Surprise → Sparrow, Fantôme → Ranger, Murmure → Whisper, Silence → Weasel, Ténèbres → Enterprise |
| Fighters (STR# 2002) | Ravage → Killer, Enfer → Destroyer, Démon → Demon, Ouragan → Hurricane, Gorgone → Typhoon, Tempête → Slasher, Bonaparte → Patton, Brasier → Stingray, Furie → Blaster, Conan, Serpent, Dragon, Scalpel → Tornado, Hadès → Wraith, Hydre → Storm, Maléfice → Dagger, Sabre → Sword, Foudre → Lance, Laser → Arrow, Cauchemar → Constitution, Carnage → Reliant, Styx → Panther, Terminator → Nightmare |
| Colony Ships (STR# 2003) | Océan → Spreader, Mère → Mother, Essor → Expander, Ninon → Nina, Croissance → Pinta, Santa Maria, Idéal → Stork, Liberté → Freedom, Sérénité → Kon Tiki, Union → Minnow, Espace → Taurus, Citadelle → Minerva, Moisson → Egg, Paix → Peaceful, Titan → Hardy |
| Satellites (STR# 2004) | Fleur noire → Defender, Ippon → Stopper, Patience → Protector, Eveil → Eye, Armure → Armor, Bouclier → Shield, Bienvenue → Peach, Eclat → Caltrop, Gardien → Washington, Gabriel, Sun Dog, Pitié → Mercy, Vision, Apple, Sourire → Pebble, Muraille → Rock, Désolation → Stone, Framboise → Berry |

- **Name a Star** (DITL 4050, the alert DITL 3340): 2.0.1's own words, the same window:
  "You won the game, so you get to name a star." / "Star names must be 4 to 7 characters
  long." / "New Star Name:" / "(If you’d rather not name a star, click “OK” with the name
  blank.)" / "Sorry, there’s already a star named  “%s.” Please pick another name."

**The remake's English**: none was needed. Every French name and line the remake shows
has an official English counterpart in Mac 2.0.1.

| French | The remake's English | Where |
|---|---|---|
| (none) | | |

Not changed by the language: the pictures (the title picture's French words, and 1.2's
"Fin Tour" End Turn button, which the skin already shows as 3.0.1's English one), and the
default galaxy name ("Voie Lactée", STR# 1002.7, which the remake never showed: New Game
offers "Milky Way"). Reports already received keep their words when the language changes
in the middle of a game. A computer's name is drawn again when a player already has it in
either language (as 2.0.1 does with its English names), so a human called Alex never meets
a computer called Alex; in that case an English game can play differently from the French
one with the same seed. A design a player renames with a
name from one language's list counts as taken in that language only (so, with that one
rename, a later design's name is drawn as it would be in that language).

## Changes to the shared code

`js/engine.js` got a few optional hooks; none changes the other rulesets (their test
games are byte for byte the same):

- `rs.fixOptions(opts)`: called at the start of `newGame`, so a ruleset can fix the New
  Game settings.
- `rs.maleNames`, `rs.femaleNames`, `rs.femaleComputers` (false: no computer is a woman):
  the computers' names.
- `rs.shipNames` (by type): the names `designName` gives new designs.
- `rs.welcome` (`[[text, opt], …]`): the first messages of a new game.
- `rs.designName(G, p, type)`: the name of a new design (1.2's random pick).
- `rs.battleText(G, sid, battle, playerId, info)`: the wording, sound and picture of a
  player's battle report.
- `rs.checkElimination(G)`: replaces the engine's check for who is out and who has won.
- `rs.queueMergeAny`: a queued design gets new ships in whatever slot it is in.
- `rs.canMerge(G, a, b)` and `rs.organized(G, fleet, merged, newFleet, orders)`: a
  ruleset's own rule for which fleets may merge, and what merging or splitting does to
  fuel, colonists and orders.
- a battle result with `reported: true` gets no reports from the engine (the ruleset
  wrote them).

`js/rules-dos.js` got an optional third argument to `battle(G, sid, hooks)`:
`hooks.duel(info)` is called after each duel, and the battle then leaves the debris to
it. It also exports a few internals (`designCost`, `WPNRAT`, `bars20`, `setBars20`) for
`js/rules-12.js`. 2.0 passes no hooks, so its games are unchanged. Since 1.2 plays 2.0's
turn, the older versions `js/rules-dos.js` kept for it (`base12`, `afterMovement`,
`refuel`, `giveShare`, `meteors`, `shareOf`, `colonyMoney`, the base `projected` and
`underfunded`) are no longer used by any ruleset.

`js/ai-12.js` got `rs.aiBigShares`: the computers' shares of a slot given more than
$2,000,000 by `ResolveSpending`'s own rule (1.2 sets it).

## Settled in the full pass

`docs/coverage-12.md` lists all 548 routines of the program; none is left unread. Reading
the rest of them changed these rules, each now 1.2's own in `js/rules-12.js` (2.0 keeps
its own code until its own pass):

| What | 1.2F | Status |
|---|---|---|
| A finished terraforming or mining part | the part is spent while its bar is above 0, with no check that the planet still needs it: a planet already at your temperature is "completely terraformed" again with 2 × (step − gap)² refunded, a planet with no metal "has run out of metal" with (excess² + 224) / 225 refunded; the bar is set to −1. Later in the same pass `RestoreStarsBars` spreads a −1 bar's share over the bars still above 0, in proportion (with none: both done → ships 1,000; mining done on a hostile-gravity planet → ships 1,000; terraforming done → mining 500, ships 500; else terraforming 500, ships 500). So the money is never wasted (2.0 does the same, `FUN_1040_269d`) | CONFIRMED (`TerraformMineStars @a0a9e`, asm a0b70–a0dce; `RestoreStarsBars @a24e2`, asm a2564–a2604) |
| Mining exactly what is left | 15 × √money equal to the metal left takes it all without the "run out" message (only more than what is left counts) | CONFIRMED (asm a0d0c `cmp.l`/`ble`) |
| Order of colonies in a turn | support, terraforming and mining, and ship queues go through the colony slots in slot order, newest colony first | CONFIRMED (`KillUnsupportedStars @a0960`, `TerraformMineStars`, `BuildNewShips @a1406`) |
| Battle reports | one pair a duel: each duel at a star is a battle of its own and `MakeResultMessages` writes the attacker's and the defender's report from that duel's counts. The defender's colony keeps its survivors; the debris of a duel goes to the colony's owner if it held ("You have recovered …"), else falls onto the planet with a note to the winner; when both sides die it is lost. A colony owner with no ships that loses gets "X destroyed your colony at S."; with ships, only "You lost a battle" | CONFIRMED (`DoBattleStage @d0004`, `MakeResultMessages @d2828`, `ResolveVictorFleetsAtStar @d3990`, `ZeroFleetsAtStar @d38ca`) |
| What a battle teaches | the estimates (above) are written per duel, from that duel's survivors | CONFIRMED (`MakeResultMessages`) |
| A meteor shower wiping out a colony | report 1059 has no template, so the report is a blank line (sound 2001, the picture of your own planet) | CONFIRMED (`ComputeIncomeAndPopulation` asm a3034, `GetReportString @130746` default case @130d62) |
| Messages between players | none: no command sends them and nothing fills the outgoing list | CONFIRMED (MENU 128–134; player +0xea0 written only by `CreatePlayer`, read by `EndTurn`) |
| Travel and fuel | a leg's fuel is spent when the fleet arrives: its length (fleet +0xe) is added to the fuel used (+4) the turn it reaches the star, so in flight a fleet shows the fuel it had at the last star. A new fleet starts with no fuel used | CONFIRMED (`MoveShips @a20ee`, `NewFleet @110004`; js/rules-dos.js departs20, legFuelArrives) |
| Routes | planned again at every stop: at the start of `MoveShips` and after `ColonizeAndExplore` a fleet whose next stop isn't its destination gets a new route from where it is, with the fuel it has left; with none it stops: "Your %s can no longer reach %s." | CONFIRMED (`CheckFleetDestination @a23d2`) |
| The ship queue | a design already queued in any slot gets the new ships; taking one ship off a slot of several keeps what was paid; emptying the first slot loses what was paid toward it, money and metal | CONFIRMED (`AddTypeToQueue @11311a`, `RemoveTypeFromQueue @1131ec`, `BuildShips @112946`; part-payment at slot +0xf0a/+0xf0e) |
| Fleets | a fleet is one design and a count. Organize Fleets deals one design's ships at a star into up to 12 fleets; on OK all of them get the least fuel used among them, the older records keep their orders, and a new Colony Ship fleet comes loaded with colonists | CONFIRMED (`NewFleet @110004`, `OrganizeFleets @113896`) |
| Underfunded colonies | still grow: `KillUnsupportedStars` clears the slot's no-growth flag (+0x10) every turn and never sets it | CONFIRMED (`KillUnsupportedStars @a0960`) |
| Novas | `CheckForSupernova` and `ReactToSupernova` both stop at style bit 0x10, never set | CONFIRMED (`ReactToSupernova @a2afc`) |
| Ship and planet power noted at each star | computed by `NoteShipPowers` but never read (cleared each turn by `EndTurn`) | CONFIRMED (no reader of star +0x48–0x51) |

Checked and the same as before: the per-player order of the turn (`EndTurn` runs one
player's planning, money and moves before the next player's; nothing a computer reads
is changed by another player's money or moves, so the remake's "everyone plans, then
everyone pays, then everyone moves" gives the same game), losses falling on the oldest
fleets (`ResolveVictorFleetsAtStar`), the design limit of 20 (`CreateShipType @111866`),
scrapping a fleet (`ScrapCurrentFleet @1128ce` only marks it, and a second use takes the
mark off; `ScrapFleetsAndTypes` scraps it at the start of the next turn's pass, where it is;
the remake now marks it too: js/rules-dos.js `flagScrap20`, `scrapMarked20`). A fleet marked in hyperspace has star −1, and report 1016 (`GetReportString`'s
case 1016 @130838; `ScrapFleetsAndTypes` @a0f82-a0fc0) reads "star −1" in the galaxy
header, big-endian with 0x22-byte stars: its name (a C string from +0x31) is the low byte
of player slot 17's home star and then a 0, one stray character (none for star 0); its
owner (+0x1c) is slot 7's home star, so the English report's metal shows only when that
number is the player's (1.2F's French report has no metal). 1.2's galaxy is always a
Circle, so the 20 slots' homes are kept (`G.homes20`); the remake prints the same
(`limboMac20`: the Mac Roman letter, a box for a code below 32, as the Geneva 9 report
window has no letter there), and the patch says "at hyperspace" (fix `scrapLimbo`).

## The turn, read in 1.2's code

The 2.0 pass found six rules of the turn that 1.2 seemed to share, while the 1.2 ruleset
still played older versions of them. Each was read again in 1.2's own code. All six are
1.2's, so 1.2 now plays 2.0's turn from `js/rules-dos.js` (`economy20`, `pass2_20` and the
routines they call), with only the differences listed after the table.

| Rule | What 1.2's code does | Status |
|---|---|---|
| 1. The colony bars | Terraform, Mine and Ship bars are kept per mille in the colony slot (+2, +4, +6). A finished part is set to −1 (terraforming @a0c5a, mining @a0d3e) and stays −1: nothing sets it back, the planet window won't drag a bar below 0 (`DoVBarClick @c0446`), and the computers test for −1 and leave it (`AddColonySupportActions @90294`, `AddTerraformingActions @90b7a`, `AddColonizeAction @9139e`, `ResolveSpending @93378`). `RestoreStarsBars` scales every colony's bars above 0 to fill 1,000 at the end of each player's first pass. The "never profitable" warning goes by the colony's class (slot +0x12 = 2, @a0bc2), set each turn by `ComputeIncomeAndPopulation` | CONFIRMED (`TerraformMineStars @a0a9e`, `RestoreStarsBars @a24e2`) |
| 2. Shares | A slot's share of the pool is trunc(M × share ÷ 1,000) while the pool is under $2,000,000 and trunc(M ÷ 1,000) × share above (@a09ba, @a0b28, @a14ae, @a1af0, @a2e58); a colony's bars and each technology's share of its money work the same way (@a0b80, @a0cb0, @a157c, @a1b82). Nothing divides by the total of the shares, so the computers' shares, each rounded up, are used as they stand. The slots are Savings (star −2), Technology (star −1) and the home colony, set up as 0, 150 and 850 per mille with the home bars −1 / 200 / 800 (`CreatePlayer @e16a4`); `SpendTechMoney` takes the first slot with star −1, `ComputeIncomeAndPopulation` the first with −2 | CONFIRMED (`KillUnsupportedStars @a0960`, `TerraformMineStars`, `BuildNewShips @a1406`, `SpendTechMoney @a1a58`, `ComputeIncomeAndPopulation @a2de6`) |
| 3. A colony given up | `DecolonizeStar` loads the player's Colony Ship fleets at the star (fleet +6 = 1), adds the colony's share to the Savings slot, takes the slot out and makes the star nobody's. It is called for an abandoned colony (@a0a46) and, in the owner's second pass, for a colony lost in a battle or wiped out by meteors (@a2f90, @a2fac, @a3044). A lost battle makes the star nobody's at once (`MakeResultMessages @d2828`, at its end); the slot goes when `ComputeIncomeAndPopulation` sees that someone else won there (`DoBattleStage` notes each star's winner, @d06ac) | CONFIRMED (`DecolonizeStar @a3fd4`) |
| 4. A new colony's share | With more than $20,000 in the pool (@a3f96), `ColonizeStar` gives the new slot (put first) 15,000,000 ÷ pool per mille (@a3fa0) through `GiveBarPercent @c139c`. `DetermineNewLevels @c1470` takes it from the other slots in proportion, each giving ceil(left × its share ÷ their total) (@c155e–c1574, `left` copied at the start of each round, @c1652), none below its least share (`ComputeMinPercent @c224a`: ceil(loss × 1,000 ÷ pool) for a losing colony when the pool is $1,000 or more and bigger than the loss), round after round; a total outside 990–1,010 is then brought to 1,000 one per mille at a time, first within the floors, then without. This is 2.0's `FUN_1010_16f2` / `179a` / `218e`, number for number | CONFIRMED (`ColonizeStar @a3d84`, `GiveBarPercent`, `DetermineNewLevels`, `ComputeMinPercent`) |
| 5. Players who are out | Both player loops of `EndTurn` (pass 1 @a01d4–a037c, pass 2 @a049c–a0534) run for every player slot and check no state; only the call of `DoComputerTurn` asks who the player is (a computer slot, or a player in state 3, @a025e–a02ba). So an out player's money, interest, research and fleets keep going, and an out computer keeps giving its fleets orders | CONFIRMED (`EndTurn @a0004`) |
| 6. The computers' year | `EndTurn` adds 10 to the year (@a0126) before the player loop, so `DoComputerTurn` (@a027c, @a02b6) plans in the new year, and report 1010 (@a025a) gives the new year | CONFIRMED (`EndTurn @a0004`) |

Also read again, and the same as 2.0: the second pass for each player in turn
(`ComputeIncomeAndPopulation`, then `ColonizeAndExplore @a3556`, then the pool kept
within $0–$999,999,999, @a0522–a0534); a losing colony's people (`KillUnsupportedStars`);
the refunds reset at the start of each player's first pass (@a02bc); the new colony's
record (`ColonizeStar`: "You have colonized %s.", income −7,501, sink 0, bars 900 / 100 /
0 or 0 / 1,000 / 0); `ColonizeAndExplore` refuelling and loading at your colonies, then
exploring and colonizing in fleet-list order (newest first), with routes checked again.

What 1.2 does differently from 2.0's turn (now in `js/rules-12.js`):

| What | 1.2F | Status |
|---|---|---|
| A colony wiped out by meteors | report 1059, a blank line (as before), with the picture of your own planet (`GetIconID`'s default case) and sound 2001; 2.0 instead reports 1009 with a stale name | CONFIRMED (`ComputeIncomeAndPopulation` asm a3034, `GetIconID @130db0`, `PlayAnnounceSound @130f08`) |
| Battle report sounds and replays | 1033–1035 play nothing, 1009 plays 2001; each duel is its own replay ('bTTl', AddResource @d0738) handed to `MakeResultMessages` (@d0768) | CONFIRMED (`PlayAnnounceSound @130f08`, `DoBattleStage @d0004`) |
| Dragging a budget bar | every slot's least share 0 and most 1,000 (@c1212-c121a), then `DetermineNewLevels` at each step (@c1324): 2.0's rule, number for number (`rs.dragShare`) | CONFIRMED (`DoHBarClick @c1002`) |
| Giving up a colony | no command: `DecolonizeStar` is called only by `KillUnsupportedStars`, `ReactToSupernova` (never run) and `ComputeIncomeAndPopulation`, so there is no Evacuate button | CONFIRMED |
| The computers' shares over $2,000,000 | a slot given more than $2,000,000 gets ceil(money ÷ trunc(total ÷ 1,000)) per mille instead of ceil(money × 1,000 ÷ total) (the remake had only the second rule). 2.0's `FUN_1020_35f9` has the same branch; see `docs/open-questions.md` | CONFIRMED (`ResolveSpending @93378`, asm 93458–934c0); `rs.aiBigShares` in `js/ai-12.js` |
| The computers' colony bars | each part's money × 1,000 ÷ the colony's total, rounded up, with the product in 32 bits and the result stored as a word, so a part over $2,147,483 wraps | CONFIRMED (`ResolveSpending`, @9363c, @936a4, @936ec); `setColonyBars12` |
| Organize Fleets | every fleet of the design gets the least fuel used and the older records keep their orders (see "Settled in the full pass"); 2.0 gives the average and clears orders | CONFIRMED (`OrganizeFleets @113896`) |

Two things that make no difference: `ColonizeAndExplore` does not check that the star is
nobody's before founding a colony (only that it isn't the player's), but a star where
your loaded fleet is still standing after the battles can't be someone else's colony;
and `ComputeMinPercent` works in floating point where 2.0 uses integers, with the same
results for any money the game reaches.

How the game changed: the turn reads shares as they stand (the computers' add up to a
little over 1,000, so they spend a little more than they have, as in 1.2) and above
$2,000,000 by thousands; a new colony's share is taken from the others in whole per mille
and never below a losing colony's need; a lost colony's share goes to Savings instead of
being shared out by the next turn's sums, and colony ships waiting there are loaded; the
bars keep their −1 marks, so the computers stop terraforming a planet only when its
terraforming is finished, not when the temperature gap is 0; players who are out still
earn interest and research; and the computers' first turn is planned as 2010, not 2000.

## Bars and battles (October 2026)

Joe Williams' three notes (the bars' scale, the bars that lock at zero, the ships in
battles), read in 1.2F's code. 1.2 is 2.0 here too (`docs/dos-findings.md`, "Bars and
battles"):

- **The scale.** `InitHLogBarAmts @c07be` and `InitVLogBarAmts @c0004` build the log
  tables (77 and 50 pixels), `GetHPercBarAmt @c08d2` a share's pixel. The budget bars
  (`DrawHBarControl @c091e`, `DoHBarClick @c1002`) are linear (1,000 × x / 77, the ticks in
  tenths: ten black ticks 2 pixels high on the heading strip's rule, no grid through the bars, read in
  `DrawHBarControl`; `rs.barGrid`) unless the setup's +0x2a is set, 0 by default ('Stup' 1000 "Default Setup"); a
  click above the bars flips it (`DoHBarClick`'s last branch: 1 − the value, then
  `DrawBudgetRect`), and they are drawn and dragged on the log scale (the grid at 100 ...
  1,000 per mille) until clicked again. The technology bars are always on the log scale
  (`DoVBarClick @c0446` with 2, from the research window; with 1, a colony's bars, they are
  linear). So the log scale is in the oldest version read, as a choice for the budget
  bars. The remake: 2.0's `rs.barScale` (inherited). CONFIRMED.
- **The lock.** None in the budget bars: `DoHBarClick` checks no slot. A colony's own bar
  below 0 (a finished part) beeps when clicked (`DoVBarClick`). CONFIRMED.
- **The battle window.** 2.0's (`DrawAllGroups @d207c`, `DrawOneGroup @d214e`,
  `ReviewBattle @d26e6`, `MakeFleetDescription @110e28`), in French: STR# 1030 "Résumé de
  la bataille", "à %s en %d:", "Round %d", "Félicitations!" "Bataille gagnée!" or "Hélas,"
  "vous avez perdu…"; a group's words "%d %.*ss %.*s (%d/%d)" ("3 Chasseurs Lancelot
  (5/4)": the class first, French order), "1 %.*s %.*s (%d/%d)", and when it is gone the
  whole description with "%.*s détruit(s)" (STR# 1030.1, whatever the count); a colony
  its people or "%s morts" (STR# 4000.32). The remake gives them in English as Mac
  2.0.1's (`battlePanelMac`), as it gives 1.2's other French lines.
- **Which side is on the left** (`DoOneBattle @d07d0`, `DrawOneGroup @d214e`): when the record's first player
  (`param_1[0]`) is the viewing player the left column's x is set to 25 (4.0.5: 5) and the right's to 300,
  else the other way about; `DrawOneGroup` takes its x from the list it draws (the first side's list gets
  the first side's x). So the **viewer's side is on the left**, and a viewer in neither side (a hot-seat
  watcher) sees the record's *second* side there. The remake: `makeBattlePanel` `cols: 'mac'`. CONFIRMED.
- **The damage shading** (`DrawOneGroup @d214e`; the same code in 1.2, 2.0.1, 3.0.1 and 4.0.5): after the picture and the words,
  a group that is not a colony's has its 120 x 40 picture cell painted with the pen set to the gray pattern (the
  QuickDraw global qd.gray; the pen is put back to qd.black after) in patOr mode: a gone group (count 0) the whole
  cell, else the damage done to its next ship, 120 x damage / hit points pixels from the left (a satellite: a third
  of that, starting 40 pixels in, so at most 40 wide). No frame, no other bars. The remake: `rs.battlePanel` `shade`
  (the battle events' `f`), drawn as a translucent gray rectangle. CONFIRMED.

What changed in play: nothing. The finger uses 2.0's linear bars instead of iOS's log
scale.

## Interface built later

- The Options menu's preferences (`DoOptionsMenu @e2784`, `doBattleSpeedDialog @120c48`, DITL/CNTL 4040, Stup 1000's
  defaults) and the Explored Planets window (`ListExploredStars @120004`, `InitStarsList @120136`, DITL 6040,
  STR# 1020): `rs.options`, `rs.exploredList`; js/skins/classic/ui.js `verPrefs`, `openExploredList`, `openReports`.
- The names file, as 2.0's (`GetPrefNamesResource @12c5a`, `DoGameSolidificationStuff @a49d6`,
  `AddNewTypeNameToPrefs @112028`): `rs.namesFile` (inherited from rules-dos), kept as "ho5.names.12".

## On System 6 and a Mac Plus (Jake's games, 16 November 2026)

Jake played 1.2F twice: on a colour Mac II with System 7.5.5 at 640 x 480 (private repo `audit/mac-1.2F/captures/`, 168 shots, lost
in 2870) and on a Mac Plus with System 6.0.8 at 512 x 342 (`captures-system6/`, 172 shots). Two findings:

- **The End Turn button is invisible on a Mac Plus, and still works.** `DrawGalaxyMap @c31d6` draws PICT 5500 ("Fin Tour", 52 x 33)
  at the map's top left when your turn is not done and no report is waiting; `ClickInGalaxyMap @c5f5e` ends the turn on a click in
  its region (`GrowMapWin` sets it, whatever the screen). PICT 5500 and 5501 are version 2 pictures whose image is a direct-colour
  pixel map (opcode 0x9A, DirectBitsRect), which only 32-bit QuickDraw can draw; a Mac Plus has none, so nothing is drawn. Jake
  confirmed it: no button, but a click where it should be ends the turn. On the colour Mac it is drawn (his other game).
  42 more of 1.2F's 242 pictures are version 2 (the ship parts 2100-2410, title PICT 1003); whether they draw on a Mac Plus is for
  the System 6 captures to show.
- **The small screen has its own window arrangement.** `ResetWindows @e2f0e` takes another branch when the screen is under 400
  pixels high: the Tech Spending and Reports windows across the foot, over the left column (shot005 onwards).

## The panel's numbers (October 2026)

`DrawPlanetRect @c44f6` and `InitStarsList @12072a` print the temperature with STR# 4000.2 "%d,%1.1d°C" (tenths of
(T − 324) × 5 ÷ 9, truncated, T in tenths of °F: home's 72.0 reads 22.0) and the gravity with 4000.3 "%d,%2.2dG", the ratio
g × 100 ÷ home g truncated (`LDIV`, then `/ 100` and `% 100`). The remake's 1.2 shows exactly that in every language (a
comma in French, German and Spanish, a point in English and Turkish, which 1.2 never had). See `docs/dos-findings.md`,
"The panel's numbers", for all the versions.

## The reports' numbers (October 2026)

The exploring report (STR# 1000.32 in 1.2F) is filled by `ExploreStar @a3b4c`: the message holds r = `LDIV(g × 100, home g)` and
C = `LDIV((t + 720 − home − 324) × 5, 9)` in tenths, and `GetReportString` prints C ÷ 10 and |C| mod 10 with "%d,%1.1d°C", the
panel's own arithmetic (`HO.reportTemp`, a comma in French and German, a point in English and Turkish). `docs/dos-findings.md`, "The reports' numbers".

## The Explored Planets list (CONFIRMED, October 2026)

`InitStarsList @120136` builds a row of five fields (name 100 pixels, temperature 75, gravity 75, metal 75, status 75; "No Climate Info." 150 + 35 + 40 for a star with no climate: STR# 1020) in the cell data of `LDEF 1000` (426 bytes: each field is drawn left-aligned at the sum of the widths before it, cut with `TruncString` when wider than its column), the temperature from STR# 4000.2 and the gravity from 4000.3. The order is 2.0's (three groups). Mac 2.0.1 is the same code. `docs/dos-findings.md`, "The explored-stars lists".

## Display audit (November 2026)

The whole program was decompiled and saved (private repo, `decompiled/mac-1.2F/`: asm and C per routine, index; `HOW.md`), every one of
the 548 routines has a row in `docs/display/12.json` (`node tools/display-audit.js 12`), and the display routines were read with a
symbolic trace and compared with the remake in French and English. Found and fixed (each row names its commit):

- **`LongToNiceString @1244a` writes a plain space between thousands** ("%d %.3d", "%d %.3dK"), so 1.2F's panels, bars and lists read
  "$30 000", not "$30,000" (the remake had only the reports in French spacing). Base rules `niceNumSp` / `moneyNiceSp`; the English 1.2
  (Mac 2.0.1's) keeps the comma (`rs.lang.en.releaseRules`). tools/format-audit.js asserts both.
- **Fleets are named by `MakeFleetDescription` in the reports and rows** (built, arrived, stopped, lost, scrapped, can no longer reach;
  the fleet row and list): "3 Eclaireurs Silence (1/1)", "1 Transport Essor (2/2)"; English "3 Weasel (1/1) Scouts". `rs.fleetDesc`,
  `rs.shipsDesc`. (Callers: `docs/301-findings.md` left this for the other versions.)
- **The totals box** (`DrawIncomeRect @c3f70`) lists the metal first, then the money and the income, as "Réserve métal:", "Fortune
  totale:", "Revenu total:" (English DOS 2.0's "Reserve Metal:", "Total Money:", "Total Income:"). `rs.panelInfo`.
- **The planet box** (`DrawPlanetRect @c4334`): "Pas d'information sur cette planète." for a star never seen; "Pop: Inhabitée" /
  "Inconnue" for planets that are not yours (the remake guessed "~pop" for another player's colony, which 1.2 never shows). `rs.planetInfo`.
- **The window title** is STR# 4000.2 "%s en %s en %d" ("Jake en Voie Lactée en 2000"). `rs.windowTitle`.
- **The report window keeps the last 50 reports of all years** (`AddNewMessage @131052` drops the oldest 10 at 50) and opens on the
  current year. `rs.reportHistory`, `p.reportLog` (left out of tools/test.js's digest; the digests are unchanged).
- **The End Turn warning** is ALRT 5060 ("Attention, vous n'investissez pas assez ... Qu'elles meurent! / Annuler"; English "Let ’em Die");
  the lost-battle record is ALRT 3310; Options has "Alerter sur dépenses" ("Give Overspending Warnings"). `rs.alertWords`.
- **A new colony plays snd 2000** (the skin had no file for the id the rules asked); the **fleet list leaves out satellites**.

- **In its own skin (Mac 1.2), the windows are the program's**: the menus (MENU 128-134, their dimming and changing words), the
  battle window as `DoOneBattle` draws it (445 x 310, white on black with its 35 stars, one column of at most five groups a side
  cut as the fight cut them, the 40 x 40 ship parts, Geneva 9 words condensed when wide, the moving bolt of `DrawLaserBlast`, the hit
  pictures and rings of `DrawExplosion`, the sounds by 10 x damage / hit points, the no-information case of `DrawAllGroups`), the map
  window's boxes at the program's rects (unpacked from the %A5Init segment's A5 world: planet, fleets, totals, players beside the
  budget bars), the vertical bars of `DrawVBarControl` with a finished part's empty bar that beeps and the queue in their place once
  terraforming and mining are done, the Tech Spending and Report windows under the map window, route lines as `StarLine` and
  `MakeArrowRegion` make them, the names condensed at the second zoom, the turn's status window, ~~the battles shown before the
  reports (`DoBattleStage`)~~ (each as its report comes up, 23 Dec 2026), Correction dépenses in the bubble, DLOG 4040 / 4050 / 6040 laid out as their DITLs, a report clicked
  inverted for 5 ticks. A marked fleet keeps its fuel, speed and scrap lines (`DrawSelectedFleetInfo @c5024`).

Every row is settled: none `open`, none with `"gap": true` (`node tools/display-audit.js 12`). Two differences are kept, each with
its reason in its row: New Game asks for the file name in the remake's New Game window (a browser has no Mac file dialog), and the
multi-player file's polling (`PollNextTurn`) is the remake's own hot seat.
## Rebuilt against Jake's captures (19 November 2026)

Jake compared the skin with his System 6 captures and found it far from them. The November note ("Windows dressed, not
rebuilt", now in `docs/mac12-remake-controls/FINDINGS.md`) had judged Create New Ship Type and the others close enough; they were not. Each piece is now rebuilt from 1.2F's own
routine and resources and checked pixel by pixel against `captures/` (640 x 480) and `captures-system6/` (512 x 342):

- **Scroll bars** (`drawBar`): the 16-pixel bar's outline arrow, the panes' 12-pixel bar with its own arrow, the light grey
  (ltGray) track, arrows on a white track when there is nothing to scroll, an empty frame only when inactive. All copied from the
  captures' pixels.
- **Create New Ship Type** (`createType`): DITL 6010 item by item (2.0.1's DITL for that skin).
- **Players and budget pane** (`lowBox12`): DrawIconRect, DrawBudgetRect and DrawHBarControl: the rects of GrowMapWin, icons
  drawn with black outside their mask (shot015), the heading and ticks, 14-pixel rows in the slot order (new colonies first,
  then Epargne, Tech, home: shot015), grey bars and the least-share tick for colonies losing money, italic and underlined names.
  (No blinking: DrawHBarControl's last argument only erases the name before it is drawn again; settled 7 Dec, "What is left" item 1.)
- **The left column** (planet, fleets, totals, players and budget, Tech Spending): diffed row by row against shot010 and
  shot015 and now the same pixels, words apart (the comparisons ran in English): the Mac's bitmap Geneva 9, Geneva 9 Bold and
  Chicago 12 (the DOS program's, `assets/skins/dos/fonts/`) in place of the browser's Geneva/Verdana; the fleet pane two rows lower
  (the window's 68 to 132, it was 2 short) with its 12-pixel scroll bar from the rule to 129; the panes edge to edge with one frame.
- **The planet's income** is the one the last turn left (DrawPlanetRect prints the slot's +0xefa: $30 000 at home in 2000, shot010);
  the remake showed this year's projection ($30,664).
- **Tech Spending and the Report Window** are small windows again: the title bar of shot010 (dotted rows round a 7 x 7 close
  box, no title), Tech Spending 96 rows high (its second row of names was cut at 80), the Report Window's text in Geneva 9 on
  11-pixel lines with its 16-pixel scroll bar and grow box. The credit reports get 1.2's own icons (GetIconID @130db0: 1000 is
  ICON 3115, 1001 "Graphismes de Howard Vives" 3116; the DOS skin's table only knew DOS 2.0's "Click here…").
- **Build Ships** (DLOG 6020, `build6020`): BuildShips and its item procs: the production box with the first queued type's picture,
  its cost "(D)" or "(P)", "%d%% finition" and the unbuilt part veiled (the veil's pen mode read, and seen 20 Dec 2026 in Basilisk II: CONFIRMED);
  the three queue slots with picture and MakeFleetDescription; the types as 53-pixel picture cells with their scroll bar, none
  chosen at first. 92% of pixels agree with shot035 at the Mac's own size, the rest being the two games' different ships.
- English, which 1.2 never had, uses 2.0.1's English layout of the same dialog (Create New Ship Type, Build Ships).
- **Fleet Status and the explored planets** (DLOG 6030, 6040, `list6030`): the List Manager list in Chicago 12, 16-pixel rows, fields at
  1, 101, 176, 251, 326 (read in shot078), its scroll bar, the go button and OK; the explored stars open with the first chosen.
  95% of pixels agree with shot078 at 1:1, the rest being the two games' different planets.
- **List Ship Types, Rename, Organize Ships** (DLOG 6000, 6090, 6060) from Jake's second set of System 6 captures
  (`captures-system6-jake2/`): picture cells in the list, Rename over it, one picture and its count a pile in Organize.
- **The same windows' small pictures (25 Dec 2026)**: List Ship Types, Build's types and queue slots and Organize's piles draw the 40 x 40 parts (PICT 2600 on), not the big ones made smaller; Organize has the program's twelve places, four to a
  column, and a kept fleet keeps its destination. Set beside the 1.2F's `01`, `05` and `06-2250` (private repo, `audit/mac-1.2F/captures-basilisk-2026-12-23/`): the pictures, words and frames on the same pixels.
- **The battle window**: a plain black box, no title bar, the bitmap Chicago and Geneva (shots 037-074).
- **The alerts**: `ALERTS12`, every ALRT of 1.2F's resource fork (size, rectangles, French words, pictures), drawn for the 1.2 skin
  in French: the abandon question (5060, "Qu'elles meurent!" answers yes), "Merci de baptiser…" (3040), eliminated and won as
  5051 / 5041 (PICT 3540 / 3530: 5050 and 5040 name 3040 and 3030 of the lost colour file). English takes 2.0.1's.
- Not in 1.2's menus, so not built: 6100 ("Synthèse des niveaux des Joueurs", no item opens it). ~~Still to see: the budget bars
  with 11 or more colonies, the win screen~~ seen 20 Dec 2026 ("What is left", item 2).
  (6000, 6020, 6030, 6040, 6060, 6090, 6100, 7000-7011).

## The map's stars and lines (26 Dec 2026)

Smaller stars, the program's own small pictures, the drag line's true size and the players' list in the program's order: `docs/mac201-findings.md`, the section of the same name (the same code; seen in the running 1.2F too). The panel's one-pixel faults and blurred faces: the section after it.

**The windows (26 Dec 2026).** What 2.0.1's colour windows showed beside the running program holds here where the code is the same: lost battles in the star list, "Battle Date:" on a planet known only from a battle, Build Ships by one click (@112c4a), Battle Speed from 4 (@120c8c): `docs/mac201-findings.md`, "The colour windows beside the running program".

**The fuel alert by touch (26 Dec 2026, Crossover 59):** in the page's own fleet list with 1.2's rules, a fleet dragged by a finger past its fuel gets 1.2's alert, once a session, as by the mouse, and an empty colony ship its own; the remake's "Not enough fuel" box had come up.

**1.2F's About window beside the running program (30 Dec 2026):** the same to the pixel inside its frame, French, in Basilisk II with System 7.5.3; any key closes it in the program too.
