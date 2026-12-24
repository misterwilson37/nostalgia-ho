# Brief: every original's saved games, there and back, and its turns played the same

> **Open since 24 Dec 2026.** Four jobs, one a session. When yours is done, strike it through here with the date and the commit, and change the version's line in `docs/STATUS.md`. When all four are, this file goes to `docs/archive/`.

**What Jake wants (24 Dec 2026):** the remake opens any saved game in the rules it was made for; from there the two games play the same; saves go back and forth between the running original and the remake, and
every field is compared, until the remake is as close to the originals in as many places as possible.

## Where each version stands

| Version | Opens and exports | Tried in the running original | Turns compared field by field, dice pinned |
|---|---|---|---|
| Mac 1.0 | no program exists | | |
| Mac 1.2F | yes | yes | **178, all the same** |
| Mac 2.0.1 | yes | yes | **272, all the same** |
| DOS 2.0 | yes | yes | **220, all the same** (24 Dec 2026) |
| Windows 2.0 | yes | yes | **236, all the same** (24 Dec 2026) |
| Amiga 2.0, 2.1 | yes, but the remake's own reports and battles aren't written | yes | no |
| Mac 3.0.1 | yes | yes | **261, all the same** |
| Mac 4.0.5 | yes, with the History | yes | **373, all the same** |
| Windows 4.0.5 | yes, with the History | yes | **289, all the same** (24 Dec 2026); and 169 more: several people, its own game, from the remake's files, a network |
| Mac 4.0.1 | yes (24 Dec 2026: `js/ho4-save.js`; the Open window lets it in, `js/ho-mac-save.js`) | yes | **240, all the same** (24 Dec 2026) |
| Mac 5.0.5 | there and back (24 Dec 2026, `js/ho5-save.js`) | its own file, played on there; one begun in the remake too, 2120 to 2240 | **288, the same** (no pinning needed: its dice are in the file; `docs/status-505.md` items 21 to 25): 185 with the computers playing, 103 with a person's orders, one game at 30 years a turn; and 33 more of two and three people, the same (24 Dec 2026). A new galaxy too: four made by 5.0.5 and five by the Palm, the remake's from the same number the same in every field (`tools/galaxy-505.js`, item 27) |
| Mac 5.0.4 | yes, as 5.0.5's (by its code: the same routines read and write it; no file of its own tried) | | |
| Palm | there and back (24 Dec 2026, `js/ho-palm-save.js`: its three databases, a zip or one by one) | its own games, played on there; one begun in the remake too, 2080 on | **61, the same** (its dice are in the file too; `docs/palm-findings.md`, "Its saved games") |
| iOS, Android | there and back, **from the code alone** (24 Dec 2026, `js/ho-ios-save.js`: one file, `<number>.game`, the same in both apps) | not tried: no file of the apps' own is at hand | no: wants one real file, better two a turn apart (`docs/game-file-20.md`, "iOS and Android", says how to get them out of the app) |

## The four jobs

Each session keeps to its own version and files. In order of what they are worth:

1. **Mac 5.x** ("Saved Game Work", which has already worked out the layout and the packing). A new reader beside `js/ho4-save.js`: read, then write, then pin the dice and compare turns. 5.0.5 is the remake's default game and has never been compared this way.
   Owns `js/rules-original.js`, `js/ai-original.js`, `js/skins/mac5/`. The emulator is SheepShaver with Mac OS 9 (private repo, `emulators/macos9/`); ~~if it won't run in the cloud, Jake makes the saves on his Mac: ask early~~ it runs (24 Dec 2026): Jake's game of 3190 opened, played on and saved, the files straight into a folder of the host's. The layout: `docs/game-file-20.md`, "Mac 5.0.5". ~~Read~~ done 24 Dec 2026 (`js/ho5-save.js`, `tools/save-compare-505.js`). ~~More turns, with computers playing; then writing~~ done 24 Dec 2026 (`docs/status-505.md` items 21 and 22). Next: a person's own orders in 5.0.5, ring and cluster, several years a turn; then rules switching. **For job 3:** `js/ho-mac-save.js` `hfs` lists only files whose type begins with `SH`, so 5.0.5's (`Ho5D`) aren't found on a disk image; `js/ho5-save.js` `find` works round it, and `OTHERS = /^SH[^2]|^Ho5D/` would let that go.
   ~~The computers' own reports in the written file~~ done 24 Dec 2026 (`docs/status-505.md`, item 32): every computer's whole list compared in all 382 turns.
   Also: an old branch, `claude/ccr-069e3c8b-h3ba25` (8 Dec 2026, 15 commits, mostly the mac5 skin), never reached `main`. ~~Check whether later work covers it; take what is missing, if anything.~~ Checked 24 Dec 2026 (it is `ccr-069e3c8b-h3ba25`, without `claude/`): the mac5 skin's parts brought over (`docs/status-505.md` item 19), all but its window frame (done again since) and New Game's "Peter".
   Still missing from `main`, in files that aren't job 1's: iOS and Palm Build under older rules offers nothing without savings; the iOS fleet list loses its scroll; the Mac 3 skin's interest row under 4.0.5's rules; `tools/real-play.js`'s fixes (not compared line by line). (A fleet sent by finger from its star is on `main` in another form, `fingerStar`.)
2. **Windows 4.0.5, then Mac 4.0.1** ("3.x saved games work", which built the 4.0.5 comparison).
   - ~~First: one command that unpacks the kept 3.0.1 and 4.0.5 saves and plays all 634 turns (about 20 seconds, four at a time), so that every session can run it.~~ done 24 Dec 2026: `node tools/save-turns.js`. Another version's kept saves are a line in its `SETS`.
   - ~~Then Windows 4.0.5's own turns~~ done 24 Dec 2026: 289, `node tools/save-turns.js win405`; ~~whether Windows has the Mac's Peter, Howard and 25 December pictures~~ (it has: `FUN_00438f47`, the names spelled exactly so; written since 24 Dec 2026); ~~4.0.1's files~~ done 24 Dec 2026, 240 turns (`mac401`), with 4.0.1's own few rules (`docs/405-findings.md`, "Mac 4.0.1 differs"), ~~all but the door: `js/ho-mac-save.js` (job 3's file) turns the type `SH4§` away unless its first word is 0x195, and must let 0x191 in~~ (job 3 let it in, 24 Dec 2026); ~~3.0.1 and 4.0.5 with several people and with passwords; 4.0.5's alert box planet picture~~ done 24 Dec 2026, 85 and 57 turns (`301p`, `405p`; `docs/game-file-20.md`, "Several people, and passwords"); ~~the name and password asked for where the original asks~~ done 24 Dec 2026 for 3.0.1 and 4.0.5 (`rs.login`; `node tools/login-check.js`; `docs/game-file-20.md`, "Who is playing"); ~~rules switching between Mac and Windows 4.0.5~~ done 24 Dec 2026 (`js/switch-rules.js`, `adopt405`; a game of 4.0.1's is played by 4.0.5's rules while it is Windows', by its own again back on the Mac). ~~the tests listed as not tried in `docs/game-file-20.md`, "Several people, and passwords"~~ done 24 Dec 2026, several Macs on a network too (`301n`, `405n`). ~~Left: Windows 4.0.5 on a network, alone or with a Mac~~ done 24 Dec 2026 (`win405n`; the machine that works out a turn plays it by its own rules), as are the files the remake writes opened in all four (`301w`, `mac401w`, `405w`, `win405w`), a Windows game of its own (`win405o`) and a longer one of three people (`win405q`). Left: why two emulated PCs on a network stop with an empty alert after a turn or two (`docs/game-file-20.md`, "Windows 4.0.5 on a network").
   - Owns `js/rules-405.js`, `js/rules-mac405.js`, `js/rules-301.js`, `js/ai-405.js`, `js/ai-301.js`, `js/ho3-save.js`, `js/ho4-save.js`.
3. **Mac 2.0.1, then DOS 2.0 and Windows 2.0** ("1.2 save game testing": the same emulator, file format and tool as 1.2F).
   - ~~First: put 1.2F's yearly files in the private repo, so that its turns can be rerun.~~ Done 24 Dec 2026: `node tools/save-turns.js 12`.
   - ~~Mac 2.0.1~~ done 24 Dec 2026: 272 turns, `node tools/save-turns.js mac20`; what it found, `docs/mac201-findings.md`, "Found by playing the same saves in both".
   - ~~DOS 2.0~~ done 24 Dec 2026: 234 turns, `node tools/save-turns.js dos`; what it found, `docs/dos20-findings.md`, the section of the same name.
   - ~~Windows 2.0~~ done 24 Dec 2026: 236 turns, `node tools/save-turns.js win20`; no difference from DOS's rules. ~~Switching rules~~ built for the 2.0 group (below).
   - ~~Left: ask for the name and password where 1.2, 2.0.1, DOS and Windows 2.0 ask (a `login` in the ruleset, as `js/rules-301.js` has, and `p.pw` read and written; `docs/game-file-20.md`, "Who is playing"). `js/ho2-save.js` still warns that the remake has no passwords.~~ Done 24 Dec 2026 (1.2 asks no password and never on opening, so it has none; same section). Nothing is left in this job.
   - ~~The computers' own lists of reports weren't kept or compared, though the turns were called exact in every field~~ done 24 Dec 2026, for this group and the Amiga (job 4), Jake's word: `docs/game-file-20.md`, "The computers' reports".
   - Owns `js/rules-12.js`, `js/rules-mac20.js`, `js/rules-dos.js`, `js/ai-12.js`, `js/ho2-save.js`, `js/ho2-write.js`, `js/ho-mac-save.js`, `tools/save-compare-20.js`.
4. **The Amiga** ("1.0 & Amiga Work").
   - ~~The two set-up faults first (`boot.sh`'s fix untried, the screenshot key)~~ done 25 Dec 2026 (private repo 22ab3c9e: `boot.sh` tried with a bad overlay left in place; the program's quit was the licence's ghosted Ok, now `licence.sh`; `cap.sh` holds the keys and retries; boot, licence, open and eight shots in a row all worked). Then pinned dice and turns compared: ~~begun~~ 24 Dec 2026 (`docs/game-file-20.md`, "Comparing games exactly", the Amiga; private repo `emulators/amiga/pinned/`): the $3,915 is the Amiga's truncated logarithm in the income (`wholeLn`, set), the shields level not seen yet; 9 turns, ~~one field off (a person's metal defence after a battle, rules-dos: given to Jake)~~ all exact since 24 Dec 2026 (job 3's `p.def20`, the person's record kept); 8 turns on Auto Play, ~~all agree but the singular class word~~ all exact since 24 Dec 2026 (the class word singular, with Jake's OK for the Amiga's block of `js/languages.js`); the remake's own battles written out, byte for byte, for duels fought from a seed (~~an Amiga `duelSeed` in rules-dos needed for play~~ set in rules-amiga, 24 Dec 2026); then ~~the colony room of 7~~ (24 Dec 2026: room 7 with an empty seventh slot opens and plays in the 2.1, `docs/game-file-20.md`), and ~~the remake's own reports and battles written out~~ both written, 24 Dec 2026 (every report record of the 17 pinned turns agrees; a computer's reports still open).
   - The German 2.0's looks after that: ~~the fleet list's rows~~ (done 24 Dec 2026: its opening state and scroll), ~~the old scroll bars~~ (built 24 Dec 2026 for the map, Nachrichten and the fleet list), ~~the Nachrichten wrap~~ (done 24 Dec 2026: the program's no-break spaces; Nachrichten's whole list too), the menus and dialogs not yet tried.
   - ~~The 2.0 and the 2.1 as two versions, each in every language~~ (Jake, 24 Dec 2026; done 24 Dec 2026: skins `amiga` and `amiga21`, `docs/amiga-skin.md`); the 2.1 in German seen on the emulator 24 Dec 2026; the 2.1's opening of a file the 2.0 saved (no card: report 10's year read from +4) built 24 Dec 2026; its Nachrichten then (the first two reports alone) built the same day.
   - Left: the Amiga's name and password window (`showEntry`) drops what is typed; the same `login` is ready for it.
   - Owns `js/rules-amiga.js`, `js/skins/amiga/`, `js/gamefile20.js`, `tools/amiga-captures.js`, `tools/gamefile-check.js`. A fault in the shared 2.0 rules (`js/rules-dos.js`) goes to job 3.

~~Later, if Jake wants it: the Palm (its emulator is set up)~~ done 24 Dec 2026; ~~then iOS and Android~~ written 24 Dec 2026 from the code (no saved game of theirs is at hand, and neither runs here, so a real file is still wanted).

## So that the work doesn't overlap again

- **Push to `main` at least once a day, and pull before starting.** Three branches a day or two old took a session to join: two of them had each written a Mac 4.0.5 reader.
- **Shared files** (`js/engine.js`, `js/skins/classic/ui.js`, `tools/saves-check.js`, `docs/game-file-20.md`, `docs/STATUS.md`): small commits, pushed the same day. A new setting in `rules-dos.js` reaches every ruleset built on it: say what 3.0.1 and 4.0.5 do with it in
  the same commit (one such leak was found and fixed on 24 Dec 2026).
- **Keep the originals' saves** in the private repo, year by year, so that a comparison can be rerun without the emulator.
- **After any change to the rules, the engine or a save reader:** 1.2F's 178 turns, 2.0.1's 272, DOS 2.0's 234, Windows 2.0's 236, 3.0.1's 261, 4.0.5's 373 (Mac) and 289 (Windows) 4.0.1's 240, several people's 85 (3.0.1), 57 (Mac 4.0.5), 50 (4.0.1) and 23 (Windows 4.0.5), the originals' own games' 23 (3.0.1) and 23 (4.0.5), one game on two Macs over a network, 15 (3.0.1) and 32 (4.0.5), files the remake wrote played on, 12 (3.0.1) and 6 each (4.0.1, both 4.0.5s), Windows 4.0.5's own game's 50, three people's 36 and a network's 54, 5.0.5's 185, 103 (`505o`) and 33 of several people (`505p`) and 32 of games from 4.0.5 (`505s`) and 21 of 5.0.5's games in 4.0.5 (`405s`), and the Palm's 61 still exact (`node tools/save-turns.js`; `docs/game-file-20.md`, "Comparing games exactly"), `node tools/saves-check.js`, and `node tools/online-sim.js <ruleset>`.
  The last found a fault that 634 exact turns had not.
- `node tools/test.js <ruleset> --digest` before and after: the rulesets you didn't mean to change must give the same digests.

## Playing a saved game under another version's rules (Jake, 24 Dec 2026)

Jake: "Rulesets that share assets should be interchangable, but I'm not sure how a game with a tanker could be played in a game without a tanker." So: a saved game always opens in its own rules, and may be switched
only to rules that have the same things in them (ship types, technologies, alliances, novas and the like). The groups, from the rulesets' own features and ship lists:

| Group | Rules | Why they go together |
|---|---|---|
| 2.0 | 1.0, 1.2, 2.0.1, DOS 2.0, Windows 2.0, Amiga | the same four ship types, no Radical research, no alliances, gifts or novas |
| 3.0.1 | alone | those four ship types, but with Radical research, alliances, gifts, novas and Armageddon |
| 4.0.5 | Mac, Windows | Dreadnoughts, Tankers and Biologicals as well |
| 5 | 5.0.5, Palm, iOS, Android | 4.0.5's ships, and stances for fleets |

A game that breaks the other version's limits (more players than it takes: 10 in 1.0, 9 on the Palm) isn't offered that version. 4.0.5 and 5.0.5 have the same ships, but only 5.0.5's fleets have stances: joined on Jake's word, 24 Dec 2026, below.
Switching is the remake's own, so it goes under the modern conveniences, its words in all five languages. Job 3 builds it, for the 2.0 group; jobs 1 and 2 then add their own groups.

**Built for the 2.0 group, 24 Dec 2026** (`js/switch-rules.js`; the Ho! menu's "Another version's rules…", with modern conveniences on, not in an online game or a finished one). To add a group:

1. Add a line to `GROUPS` in `js/switch-rules.js`: `{ id, rules: [the ruleset ids], stop, adopt }`. `stop(G, to)` returns what is in the way as `[words, number]`, or null: a limit only your group has. The most players, the most people and the
   lines of a build queue are asked for every group already; a version that is in the way is shown dimmed with the reason. `adopt(G, from, to)` gives the new rules what they keep and the old ones didn't, and takes away what they mustn't find.
2. Put your group's words in `js/ui-text.js`, all five languages, all five languages again if your group stops a game for a reason of its own (3.0.1 stays alone).
3. `node tools/switch-check.js`: every two versions, there and back with nothing changed, and played on for 25 turns.
4. Best: switch a game, save it for the original and play it there with the dice pinned. Done for the 2.0 group into 1.2F, 2.0.1, DOS and Windows, a game from each of the others' rules, played to 2340 and switched: 100 turns in the originals, all exact. It found one fault: 1.2F begins every game with one computer, and the remake couldn't open its file again when it held more (1.2F could; mended 24 Dec 2026). The Amiga's own program (2.1 in FS-UAE, 24 Dec 2026) opens a game begun by DOS's rules and switched, and plays it on; its dice can't be pinned, so only what doesn't hang on them was compared. That found a fault in the Amiga's rules, whatever the game's origin: **the Amiga cuts the logarithm in a colony's income to a whole number** (with that set, the person's money of the first turn less the colonies' income is $62,601 in the Amiga and in all 400 of the remake's turns with other dice, so what is left between them is only the dice of the population's growth) (`ComputeIncomeAndPopulation`, 2.0 @11bf58-11bf7c), so its colonies earn less than DOS's (8 of 8 colonies in its file are so, none as the remake has it). `js/rules-dos.js` has the setting, `rs.wholeLn`; **open, for job 4: `wholeLn: true` in `js/rules-amiga.js`.**

**The 5 group joined, 24 Dec 2026** (job 1): 5.0.5, the Palm, iOS and Android, one program and one record of the game. In the way: more than one person (the last three) and more than 90 stars or 9 players (the Palm). All four draw from
the same 5,000 fixed dice, so the place in them goes along (the Palm's too, read 24 Dec 2026). 

**4.0.5 (Mac and Windows) and 5.0.5 joined, 24 Dec 2026** (job 1; Jake: "Allow 405 to 505 and warn on 505 to 405", with a choice of one stance or random ones on the way up). `BRIDGES` in `js/switch-rules.js`, beside `GROUPS`; the Palm, iOS and
Android are reached by way of 5.0.5. **Up:** the window asks how all the people's ships are to fight (Normal, Offensive, Defensive, or at random for each type in each fleet; the computers' stay normal). **Down:** it warns that 4.0.5 has no
Battle Attitude, no Delayed Arrival and only fleets of one type (those of several are divided). What was set waits on each fleet (`f.was5`; 4.0.5's rules never look at it) and comes back with 5.0.5's rules, "As they were in 5.0.5", and fleets
still side by side are one again; so do 5.0.5's three Radical programs that 4.0.5 lacks. Ships moved to a new fleet or built meanwhile are normal. The original 4.0.5's own file has no room for any of it.
Checked: `tools/switch-check.js`, both ways, with and without alliances: there and back, each stance, 25 turns played on, written as the other program's file and read again by the remake; also at 2400 and 2780, 30 turns. **In the originals (24 Dec 2026):** four games from 4.0.5 (one begun in the remake, two real Mac saves, one real Windows save) opened in the running 5.0.5 and played on, 32 turns, all exact (`node tools/save-turns.js 505s`). 4.0.5's reports go into the file in 5.0.5's words (`said405` in `js/ho5-save.js`; 9 of 5,511 in twelve games have none, mostly 4.0.5's own hints). The way back: three of 5.0.5's own games opened in the running Mac 4.0.5, 22 turns, 21 exact (`405s`). What that showed, now done in the switch: the stars go to whole light years, all 4.0.5 has (the tenths wait on the star, `s.at5`); a way of several stars is found again by 4.0.5's measure (5.0.5's waits, `f.was5.way`); a message a computer still has to answer gets the other version's number (5.0.5's is one more), and the rest of a computer's old reports, which nobody reads, goes.
**Open, for job 2 (found 24 Dec 2026, not touched):** (1) `js/rules-405.js` `colonizeAndExplore`: 4.0.5 (`ColonizeAndExplore` @c41f2) refuels fleets before it removes the empty ones, so a Tanker fleet wiped out in the turn's battle still fills up its companions; the remake has removed it by then (`Alf5`, 2570 to 2580: the one turn not exact). (2) `js/ho4-save.js`: most of a 5.0.5 game's reports are left out of the file, because it doesn't know 5.0.5's wording ("Year 2100:" for "Year 2100."); `said405` in `js/ho5-save.js` is the same job the other way.
**Not checked:** a 5.0.5 game's file in Windows' 4.0.5. A written file leaves out the earlier rules' battles, and reports the other program has no words for (it says so).

The language stays, the skin stays, and `G.rulesWere` keeps what a game was played by and until when. A build queue longer than the other version's (1.0 holds 20 lines, the others 3) has to be cut by its player first. 'dos' is Windows 2.0's ruleset as well.
