# The 2.0 game file (".HO!"): opened and saved by the remake

23 Dec 2026. Jake: "the ability to open/port actual Amiga game files. That way original players can get their original games
again AND you can compare games to one another exactly."

The remake reads the game files of the Amiga's 2.0 and 2.1, and of DOS and Windows 3.1's 2.0, and writes Amiga files that the
Amiga's own 2.1 opens and plays on. The code is `js/gamefile20.js` (`HOGameFile20`), and `node tools/gamefile-check.js` checks it
without the originals' files. The originals' saves used below are in the private repo (`audit/game-files-20/`).

## Where it is in the page

- **Import a game…** (title screen and Game menu, every skin) and the saved-games windows' Open take a `.HO!` file as well as
  the remake's `.hogame` (`gameFile` in `js/skins/classic/ui.js`).
  - An Amiga file (its text line ends LF; a PC's ends CR LF) is read here and opens under the `amiga` rules.
  - A DOS or Windows 3.1 file goes to the DOS session's own reader, `js/ho2-save.js` (merged from `main` 23 Dec 2026, commit
    194dd2b). It knows those programs' quirks: Windows ciphers the last word, which DOS leaves plain.
  - `js/gamefile20.js` reads PC files too. That's how the DOS game below was written as an Amiga file, from the command line.
  - Then the game opens like any imported game ("Open the imported game in place of the game in progress?").
- **Export this game…**, in an Amiga game: a button, "Save as an Amiga game file (.HO!)", downloads `GALAXY.HO!`.
  The original's own disk files work like this, so it isn't a modern convenience.
- A PC file can also be written (`fromGame(HO, G, { pc: true })`). The page doesn't offer it: DOS is another session's work,
  and no PC file the remake wrote has been tried in DOS 2.0 yet.

## Which program saved a file (23 Dec 2026, Jake: "Could the remake recognize the version loaded and suggest the correct version for it?")

- **DOS and Windows 3.1's files are one format.** Each opened the other's with the same figures and played a turn on (23 Dec 2026, DOSBox). They can still be told apart: DOS writes each record
  exactly as long as it is, Windows as long as its memory block, 32 bytes at a time (`GLOBALSIZE`). A 30-star view is 1,500 bytes from DOS and 1,504 from Windows (MILKYWAY, saved by
  the Windows program itself at the end of a turn: `audit/game-files-20/MILKYWAY-2460-saved-by-windows.HO!`, private repo). `from` in `js/ho2-save.js`; right for the eight files at hand.
- **The Amiga's** has the same records with the bytes the other way round. Its 2.1 (the English 1.05) opens and writes PC files too; its line of text ends LF where a PC's ends CR LF. DOS and Windows
  don't know the Amiga's.
- **The Macs'** (1.2F, 2.0.1) are not `.HO!` files: the same header record (0x61a bytes, the same cipher) at the front of a file with no line of text, known only by its type, `SH2` and the sign for a
  partial derivative (`OpenGame` @100320, `ReadGalaxyInfo` @1003d4; 3.0.1 has `SH3`, 4.0.5 `SH4`). The rest of the 1.2F's is in the file's resource fork: `PlYr` and `ViEw` 1000 and up, each player's
  whole block with the Amiga's fields (the private repo's `emulators/system75/ho-save/hosave.py`, made to edit one). So a Mac file copied off its disk without its resource fork has lost the players. No sample is kept, and the remake
  doesn't read them: **open**, if Jake wants it (it would take a MacBinary or a disk image).
- **In the remake:** a file opened in another version's look asks "This game was saved by Spaceward Ho! 2.0 (Windows 3.1). Play it in that version's own look?" (`askLook`, `js/skins/classic/ui.js`). Its own look
  switches the skin and goes on with the game; This look, or closing the box, opens it where you are. The rules are the file's own either way (`dos` or `amiga`).
- **Not done: another version's rules** (a 2.0 game carried on by 5.0.5's, say). The file has no such thing as Radical research or a nova, so the remake would have to make them up. Jake's to decide.

## The format, from the code

Read from the Amiga 2.1 English 1.05 (`decompiled/amiga-2.1-en-1.05`):
- its byte-swap routines FUN_0010aeca to FUN_0010b5c8, which give every field's size;
- the writer FUN_0011dd30, and the cipher FUN_0010a990;
- and Mac 2.0.1's named routines for the meanings (`decompiled/mac-2.0.1`: CreateGalaxy, GiveStarsValues, CreatePlayer,
  SetCompAttrs, NewFleet, MoveShips, GiveFleetPath, ColonizeStar, ExploreStar, MakeResultMessages).

`js/gamefile20.js`'s head comment has the layout, and each field carries its offset there.

- **The container.**
  - A 0x20-byte text line, "Spaceward Ho! v2.0 Game File", then LF, 0, 0, 0x1a on the Amiga, or CR, LF, 0, 0x1a on a PC.
  - "HO!GAME\0" at 0x20, then the count of records at 0x2c.
  - Each record has a 28-byte head: tag, word, 18-byte name, and the whole length.
  - A record rewritten larger goes to the end, and the old one's tag is zeroed. The live record is the last one with its tag.
- **Records:**
  - GNM (the galaxy's name).
  - GMS (the game, 0x61a bytes).
  - GLX (0x3a bytes, then the stars, 0x22 bytes each; 0x21 on a PC).
  - PLR, FLT and VUE for each player (word = 1000 + the player's number).
  - BTL (a battle to review).
- **A record rewritten** (FUN_0010c01c):
  - It goes in place when it is the same size, or more than 28 bytes smaller; a zero-tag filler then takes up the rest.
  - Otherwise the old record's tag is zeroed and the new one is added at the end.
  - The original's saves after a turn have such dead records. The remake writes only live ones, so those files come back with
    every field the same but not byte for byte.
- **The cipher.** Every body but GNM's and BTL's is XORed a long at a time with 0x29bd5e3a − 0x3d2 × the player's number (0 for
  GMS and GLX). The last whole long stays plain.
- **PC and Amiga.**
  - The byte order differs throughout.
  - A PC star is 0x21 bytes; the Amiga's is padded to 0x22.
  - A PC report is 0x31 bytes; the Amiga copies its first 0x31 bytes into a 0x32-byte slot.
  - The report codes are +1000 on a PC. Text reports (codes 0x10, 0x11, 0x13, 0x17, 0x18, 0x19) keep their bytes unswapped.
  - The computers' icon set is 20 on the Amiga and 500 on a PC.
  - The colony and view pictures are renumbered (the 1.05 tables at data+0xf88 and +0xfa8).
- **The game header's fields** used here:
  - +0 players, +8 year, +0xe winner;
  - +0x16 names (16 bytes each), +0x156 passwords (9 bytes each), +0x2fa start level.
  - +0x20a, the icon set, chosen in Player Registration (the join stores it, 0x10a30c). New Game leaves it 0 and only tests
    it (0x11e050). The original's own New Game save has 0 for its computer.
  - +0x34a, the Compare Players table: nine figures of twenty longs, one for each player, so figure k of player i is at
    20 × k + i. In a two-player game the figures are at 0, 1, 20, 21 … 160, 161, and player 2's metal is at 21. DOS leaves
    leftover memory in the unused entries.
  - +0xc is −1 while the game waits for humans to join, as New Game leaves it. No turn runs while it is −1 (Mac 2.0.1 at
    0x101306), and it becomes 0 when "play alone" is answered.
- **Enter Game** (FUN_00109fb0 → FUN_0010a06e) looks for the typed name among the players.
  - A name it doesn't find is a new player: "too late" after 2000, Player Registration before.
  - A computer's name is refused.
  - So the computers must come first in the file, as New Game (FUN_0011dffa) puts them.

## How a game goes into the remake and out again

- **In** (`toGame`): stars, players, designs, colonies (their budget shares), fleets with their paths, what each player knows,
  tech, money and metal. The computers' attributes go to `p.ai`.
  - What the remake has no place for is kept with the game (`G.fromFile`) and written back out, as long as the game is still in
    the file's year. That covers: the reports, the battle to review, the header's other words, the record rooms, the
    computers' spare words, and the panel's "(+ …)" figures.
  - Also kept while the game is in that year: the Compare Players table, each star's "strongest player this turn" (+0xe,
    +0x10, +0x14), the views' battles (+0x14, +0x28), the fleets' +0x18, and the designs' costs, attack and hit points.
    The designs' figures are the program's own: DOS 2.0 wrote an attack of 128 where the remake works out 194.
  - So an Amiga file read and written again is the same file, byte for byte.
- **The battles and the reports** (23 Dec 2026, Jake: "make sure the game imports everything the original would have"). Until then
  neither came in from an Amiga file: the inbox was empty and no battle could be reviewed.
  - **Reports:** every person's (PLR +0x4d2, from +0x4d4, 0x32 bytes each). The Amiga's AddReport (`FUN_0010f364`) writes a code, a
    star, one long at +4, and 0x2a bytes at +8: text for reports 16, 17, 19, 23, 24 and 25, words for the rest (`FUN_0010ecd8`).
    Report 10's year is the long at +4 there (the 2.1 writes the word at +2 too). **The German 2.0 reads and writes only the word at
    +2** (its `FUN_0010dc66`, case 10 beside 2-6; its own DEMARS.HO! has 0 in the long), so the remake takes the long when it is set
    and the word otherwise, and writes both to an Amiga file (23 Dec 2026; before that a 2.0 file's reports of this year all went to
    the Reports window, and its inbox was empty). Each is put in a PC's byte order and worded by `js/ho2-save.js`'s `reportOf`, the DOS
    session's, so the remake has one wording of them (the Amiga skin rewords it as the Amiga does). Opening goes to this year's,
    from "updated to the year" on; the earlier ones are in the Reports window. The spare words go to `p.log20`, as for a PC file.
  - **Battles:** every BTL record, read as `js/ho2-save.js` reads a PC's, fought again from its seed and linked from the reports.
    The Amiga's generator is not Windows': state × 0x41c64e6d + 0x3039, the draw the state plus itself shifted right 15, unsigned
    modulo the range (`FUN_00126c7c`, `FUN_00126cc4`, `FUN_00128ac6`), seeded with +0xae as a long (@11ed74; Windows keeps 16 bits),
    then the 35 background stars drawn (`FUN_0012182a`) as Windows draws them (`amigaRnd` in `js/rules-dos.js`). The group limit isn't
    in the file (0 until a battle is shown in the session, then 4), so both are tried and the one that ends as the record says is kept.
    **All 16 battles in the Amiga files at hand** (BORN3, the play-by-mail 5, 6 and 7) end as their records say, every one with 0.
    With Windows' generator 4 of the 8 in BORN3 and file 5 had ended otherwise.
  - Also from the file now: the panel's changes (+4, +0xc, +0x14), women (+0x20a = 20), a fleet's scrap mark (FLT +8, written back
    too), the people of your own stars in what you know, and, when several people share the computer, who has ended this year's
    turn (+0x232); the seat goes to the first still to play.
  - **What the file holds that the original doesn't read:** a battle's ending (+0xbc, +0xbe, +0x10e, +0x112). The original's Review
    Battle fights again with the limit the screen then has (4), so it can show another fight than the real one. The patch's
    `battleGroups` review shows the duel that ends as the record says (`docs/fixes.md`, Amiga 2.0, item 11). The views' ships
    (+0x2e) are 0 in every view at hand, and the views' people (+0x2a) were already kept.
  - Tested: `node` on the 5 Amiga files with battles, and in the page (the Amiga's 2040 file opened as Rover: 8 reports, "--more--",
    and a click on "You lost a battle at Keid" opened Battle Report of Keid (2040), Rover's Columbus against Vega's Seer). The
    round trips are still byte for byte (MEGALOMARS, BORN2) or 0 field differences (BORN3, file 5).
- **Out** (`fromGame`):
  - The players are written computers first.
  - The icon set: kept from the file, else 0.
  - A fleet's route as Mac 2.0.1's `GiveFleetPath` (@110d56, read in its machine code) leaves it, 23 Dec 2026: +0xc the next star,
    +0xe that leg's length, +0x10 its turns ((leg + Speed − 1) / Speed), +0x12 the destination, +0x14 the whole route's length,
    +0x16 the turns of all its legs. In flight on one leg, +0x14 is the leg, as in the originals' own files (4 and 4 in BORN3, 6 and
    6 in DOS's MILKYWAY). A fleet read from a file keeps its own figures while its orders are those it was read with. See 6 below.
  - The panel's research shares are written as parts of 1,000.
  - A game begun in the remake gets the header's +0xc as 0 after 2000.
  - Report code 10's year moves between its two places when a file crosses platforms. DOS writes it as a word at +2; the Amiga
    reads a long at +4 (FUN_0010ecd8).
  - A record's room is written as the count, unless the file came from the same platform (see below).
- **Not carried yet:**
  - ~~The reports don't go into the remake's inbox~~: they do, with the battles, 23 Dec 2026 (above).
  - ~~A fleet on a path of several stars is written with its next star and its final one only~~: that is all the file holds; the
    original plans the stops between again at each star (`CheckFleetDestination`), and so does the remake now (6 below), 23 Dec 2026.
  - ~~What a player knows of another's population and ships is written as 0~~: not what the fields are, 23 Dec 2026. The view's
    +0x2e is the player's own fleets at the star (satellites counted, any other fleet the bit 0x4000), worked out again when the
    player's turn opens (Mac 2.0.1's `CalcFleetsAtAllStars`, from `SetupPlayerWindows`), and it is 0 in all seven original files at
    hand, so 0 is what the original writes. +0x2a is set only to 0 in Mac 2.0.1's code (`CreatePlayer`, `MakeResultMessages`) and
    read only as a test (`FillInStarStatus`); it is kept as read (6 stars in BORN2 and BORN3 have it), else 0.

## What was tried on the original (23 Dec 2026)

FS-UAE, Kickstart 2.04, the English 2.1 (`emulators/`), and for 5 the German 2.0. Each file was opened with Open game, typed into the
requester.

1. **The original's own save** (MEGALOMARS, its New Game of 17 Dec 2026, year 2000), read and written by the remake: the same
   file, byte for byte. The same happens through the page (Import, then Export ▸ Save as an Amiga game file), tested in a
   headless browser.
   - At first two bytes differed: the remake gave the computer icon set 20, and the original had 0 (above).
   - A copy written by the remake runs its turn in the original: it asks "play alone or wait for other humans to join?", and
     on Yep goes to 2010.
2. **A DOS 2.0 game** (MILKYWAY, 2450, from the DOSBox runs), read and written as an Amiga file. The Amiga opens it as
   "Player 2 in MilkyWay at 2450", with money $696.112, metal 18.908 and the reports shown. Do Turn goes to 2460 (metal
   20.633, money $697.365).
   - Two things had to give:
     - DOS left the human's name blank, and the Amiga said "too late to enter your name". The remake writes the name it gives
       ("Player 2").
     - The Amiga refused the file while player 2's colony room was DOS's 7 for 6 colonies, and opened it with 6. Its own saves
       have room 4 for 3 colonies, so a room larger than the count isn't wrong in itself. The code doesn't say why 7 failed.
       The rule used comes from trying it: keep the room only when the file came from the same platform.
3. **A game begun in the remake** (seed 77, two computers and Rover, 15 turns, 2150).
   - The Amiga opens it as Rover with $147.013, the remake's 147,013.
   - At first End Turn did nothing: the header's +0xc was still −1. Written as 0, it ran its turn to 2160: money 147.693,
     metal 9.321, weapons and shields 4. On Cepheus: pop 8.942, 74.4°C, 1.00G, metal 5.250, income −7.319.
   - The remake reads that 2160 file back with the same money, metal, tech and Cepheus figures. Written out again (in node,
     and through the page) every field is the same.
   - Cepheus's 74.4°C: the Amiga's panel (FUN_00105278 @105566) prints the whole °C, then the last digit of the whole °C as the
     tenths (74°C → "74.4"; FUN_00128a94 is the signed divide). The remake's Amiga rules print it the same way (`panelFormat`,
     `slip`), and show 74.4°C for the imported file too.

4. **A file the original wrote as a player joined** (by a stray click: Rover joined MEGALOMARS). Its live GLX record is
   empty: written with the size from the galaxy's +0x36, which was 0. The 29 stars are only in the zero-tag filler after it.
   The remake refuses it ("the file holds no galaxy"). Whether the original can open it again hasn't been tried.

5. **The German 2.0** (23 Dec 2026; FS-UAE, Kickstart 2.04, the disks of `originals/amiga-2.0-de`, "DEDisk 1 of 2" and "2 of 2").
   It starts from Workbench (disk HO!1, then HO!); its keymap is German, so ":" is typed Shift-period.
   - Its New Game wrote DEMARS.HO! (Pilot and the computer "André", 2000), with the same records, sizes and layout as the 2.1's.
     The remake reads it and writes it back byte for byte.
   - It played a turn to 2010 and saved (it saves at each turn's end): read and written back byte for byte. Its two reports ("Sie
     befinden sich nun im Jahre 2010", "Sie geben Geld für Schiffsbau auf Gedi aus…") come into the inbox, once the reader took the
     year from the word at +2 (above); before, the inbox was empty.
   - The remake played that file on to 2020 and wrote it. The 2.0 opened it as "Pilot in DEMARS im Jahre 2020" (money $109.106, metal
     23.150) and ran its turn to 2030. The remake reads its 2030 save byte for byte, with that year's two reports.
   - The files are in the private repo, `audit/game-files-20/` (DEMARS-*). `node tools/gamefile-check.js` checks both places of the year.
6. **A fleet with orders** (23 Dec 2026, the German 2.0). The remake's writer had left a fleet that was ordered but hadn't left with
   its leg and turns at 0. On the 2.0 (`ORDOLD.HO!`, the 2030 file with a Betrachter at Gedi sent to Shedir, 4 away at Speed 2) the
   panel said "Stationiert auf: Gedi"; after the turn the fleet was in flight with turns −1, then −2 a turn later, and never landed
   (MoveShips counts +0x10 down and lands at 0). Written as `GiveFleetPath` writes it (`ORDNEW.HO!`: leg 4, 2 turns) the panel said
   "Zielort: Shedir (Entf. 4; Dauer 2)", the fleet flew in 2040 and was at Shedir in 2050, as in the remake. A route of two legs
   (`MULTI.HO!`: Rover's Kon Tiki at Cepheus to Dope by Obstler, written next Obstler, leg 4 in 2 turns, destination Dope, 9 in 5)
   showed "Unterwegs nach Dope (E 9; D 5) via Obstler"; the 2.0 flew it to Obstler in 2170 and planned the next leg there itself
   (Dope, 5 in 3), and the remake, reading the same file, also reached Obstler in 2170 and Dope in 2200. The reader now sets the
   route's destination so the remake plans again at each star, as the original does. `node tools/gamefile-check.js` checks that
   every fleet with orders carries its leg's turns. The emulator's files were not kept (they are the 2030 file and a remake game).

## Play by mail: Aufteilen, Vereinen and the batch run (23 Dec 2026)

Jake: "Finish Amiga … Auto updating over the night, too." The Amiga 2.1 has its own overnight machinery, described in
`Briefspiel.dok` on its first disk (private repo, `extracted/amiga-2.1-en-1.05/HO!1/`): the game master splits the game into a
file for each person, mails them out, joins the files that come back, and plays the year. A script can run it each night at 5:45
(`HO! MULTI.HO! BATCH=AN FORCE=AN`). The remake now does all three, ported from the 1.05 code (`split`, `join`, `batch` in
`js/gamefile20.js`):

- **Aufteilen** (Datei > Split, FUN_00127760). For each person (the computers come first), the file `<n><GAME>.HO!` ("%ld%s",
  data 0x2038bc): `2MULTI.HO!` for `MULTI.HO!` with two computers. It holds:
  - GNM: not the game's name but the file's, up to its first "." (`MULTI`). The Amiga then shows "Rover in MULTI at 2060".
  - GMS, with the first person's done-year (+0x232 + 4 × the computers' count) written as 1990.
  - GLX, the person's own PLR, FLT and VUE.
  - The battles the person can review: a view's +0x28, a report's battle (codes 9 and 0x23: the long at +4; 0x21 and 0x22: the
    word at +0xc).
- **Vereinen** (Datei > Join, FUN_00127b7c). For each person, a file is taken only when it has the same number of players and every
  name the same, and its done-year for that person is no older than the game's and not before the year the game was opened in. Then
  the person's PLR, FLT and VUE, done-year and status (+0x282) go into the game, and the game is written. Files that don't pass are
  skipped without a word, and the original says nothing on success either.
- **The menu** (FUN_00107198) offers both only with a game open, two or more people, and the first person's turn (the player
  numbered as the computers' count, GMS +6); for everyone else they're ghosted. Jake's captures show them ghosted, which is right
  for a game with one person.
- **The batch run** (the tool types BATCH and FORCE, read at start-up, 0x1005ca; on when the value's second letter is N: ON, AN).
  With fewer than two people, the program quits. Otherwise: Vereinen, save; then, if FORCE or every person's done-year has reached
  the game's year, the turn and Aufteilen; then quit. `node tools/ho-batch.js path/MULTI.HO! [--force]` does the same with the
  remake's own turn, in place, so a cron job can play a mail game overnight as the Amiga's script did.

**In the page** (Amiga rules): Project > Split downloads each person's file. Project > Join asks for the files, because a browser
can't read them off a disk by name, and knows each file by the one player it holds. Both work in any skin's game through
`HOAPI.amigaSplit()` and `amigaJoin()`, but only the Amiga skin's menu has them.

**Tried on the original (FS-UAE, Kickstart 2.04, the English 2.1, 23 Dec 2026):**

1. A game the remake began (two computers, Rover and Vega; seed 5, 2030) was written and split by the remake. The Amiga opened
   `2MULTI.HO!` as Rover. Do Turn saved it with Rover's done-year 2030 and played no turn.
2. The remake joined that file into `MULTI.HO!`, and the Amiga opened the game. As Vega, Split and Join were ghosted. Do Turn &
   Change Player played the turn to 2040, the remake's join being the only reason Rover counted as done.
3. As Rover (the first person), Split and Join were enabled, and the Amiga's own Split wrote `3MULTI.HO!`. The remake's split of
   the same game is the same byte for byte, except two bytes: the computers' done-years, 2040 in the Amiga's file and 2030 in the
   remake's. The program writes from memory, and entering the game sets the computers' done-years to the year (@109b5a). That
   happens on entry, not in Split, and its file on disk still held 2030. Nothing reads the computers' done-years: the "all done"
   test (FUN_00109d18) counts the people only.
4. The Amiga's Join took a file the remake split (Rover done for 2040). The remake's join of the same files is the same apart
   from the same two bytes.
5. `tools/ho-batch.js` played 2040 to 2050 once Vega's file was in, and to 2060 with `--force`. The Amiga opened Rover's file of
   2060: "Rover in MULTI at 2060".

**Fixed on the way:**
- A turn raises every done-year to at least the year it played (FUN_0011b044 @11b0f8; the Amiga's file after the 2030 turn held
  2030 for the computers). The writer had kept the file's done-years after the remake played turns.
- GMS +0x2aa, a player's flag: set when the player enters the year (@1099ba), cleared by the turn (@11b122). Kept in the same
  year now; it had been written 0.
- The FLT record holds the program's whole block of fleets, which grows by steps (7 fleets in 8 or 10 slots), with old fleets'
  bytes left in the unused slots. Both are kept in the same year now. The Amiga's 2040 game, `BORN2` and the 17-Dec New Game now
  go through the remake byte for byte. `BORN3` matches every field but not every byte: dead records stay behind, which the
  remake doesn't write.
- With a Node Buffer, the cipher deciphered the caller's bytes in place, because a Buffer's `slice()` doesn't copy. The browser's
  `Uint8Array` does, so the page was never affected.

The files are in the private repo, `audit/game-files-20/play-by-mail/`.

## Comparing games exactly

The file holds the game but not the random generator's state. So a turn played from the same file in the original and in the
remake isn't the same draw. From the 2150 game above, the remake's own turn to 2160 gave $151,608 (the original: $147,693),
metal 9,321 (the same), Cepheus 8,942 (the same), weapons 4 (the same) and shields 3 (the original: 4).

Metal and growth came out the same. Money and one tech level didn't: whether the draws explain that hasn't been looked at yet.
It is still open in `docs/STATUS.md`.

## Open

- Split's computers' done-years (3 under Play by mail): the program writes them from memory, set on entering the game. The remake
  writes the file's. Nothing reads them.

- A PC file the remake writes, tried in DOS 2.0 (DOSBox). DOS's own file written back as a PC file still differs:
  - leftover memory in the empty colony slots, unexplored views and unused player entries;
  - one view's icon (1500 against 1010).
- The fleets' +0x18 on a fleet at a star: what it means.
- The joined file (4 above) tried in the original.
- The colony room that the Amiga refused (2 above): why.
- ~~Reports into the remake's inbox~~ read, and the battles, 23 Dec 2026 (above). ~~Multi-star paths written out; what is known of
  other players~~: both settled 23 Dec 2026 ("Not carried yet" and 6 above).
- Written out after the remake has played a turn: the file keeps the reports and battles it was read with. A remake report holds
  only its text, so writing the remake's own would mean reading each text back into the program's code; and its battles were fought
  with the remake's draws, which the original's review can't repeat.
- The money gap of $3,915 in one turn and the shields level (above), if they aren't only the draws.
