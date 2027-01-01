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
  partial derivative (`OpenGame` @100320, `ReadGalaxyInfo` @1003d4; 3.0.1 has `SH3`, 4.0.5 `SH4`). The players are in the file's resource fork (below). **Read by the remake
  since 23 Dec 2026** (`js/ho-mac-save.js`).
- **In the remake:** a file opened in another version's look asks "This game was saved by Spaceward Ho! 2.0 (Windows 3.1). Play it in that version's own look?" (`askLook`, `js/skins/classic/ui.js`). Its own look
  switches the skin and goes on with the game; This look, or closing the box, opens it where you are. The rules are the file's own either way (`dos` or `amiga`).
- **Not done: another version's rules** (a 2.0 game carried on by 5.0.5's, say). The file has no such thing as Radical research or a nova, so the remake would have to make them up. **Decided 24 Dec 2026 (Jake):** only between rules that have the same things in them; the groups are in `docs/briefs/saved-games.md`. ~~Not built yet.~~ Built the same day (`js/switch-rules.js`, `node tools/switch-check.js`).

## The Mac 1.2F's and 2.0.1's saved games (23 Dec 2026, `js/ho-mac-save.js`)

- **The file** (type `SH2¶`; `ReadGalaxyInfo @1003ca`, `WritePlayerInfo @101e44`, `ReadPlayerInfo @101fca`, `Encrypt @102134`, `DoBattleStage @d0004` in 1.2F; 2.0.1's the same). Data fork: the
  header (0x61a bytes) and the stars. Resource fork: `PlYr`, `FlEt` and `ViEw` 1000 and up, one a player, and `bTTl`, the last turn's battles. The same records as the `.HO!` files', big-endian as the
  Amiga's, with Pascal strings; all but the battles ciphered, the last five long words left plain. The galaxy's first word is 0x120 in 1.2 and 0x200 in 2.0.1: that is how the two are told apart.
- **How it is read:** each record is put into the PC's shape and `js/ho2-save.js` makes the game, so battles, reports and the computers' characters come too. A battle is fought again with the Mac's own
  generator (`rand @60180`, a 32-bit seed: `macRand`, `js/rules-dos.js`).
- **What can be opened:** the disk image an emulator uses (HFS; the program asks which game if there are several), MacBinary, BinHex, AppleSingle or AppleDouble, and a zip made by the Mac's Compress or of
  Basilisk II's shared folder. The bare file has lost its resource fork, and with it the players: the remake says so. The Mac writes a disk's directory late, so **quit the game and shut the Mac down before
  opening its disk image**, or the newest turn may be missing. HFS Plus disks and StuffIt archives are not read.
- **Checked against the originals** in Basilisk II (private repo, `audit/mac-saves-12/`): 1.2F at 2000, 2010 and 2030 and 2.0.1 at 2030; money, metal, income, populations, reports, fleets as on their screens. The
  battle of 2010 ends as theirs does: round 11, eight cruisers left, the third group gone.
- **Found with it, for every `.HO!` too:** who is out and who has won is told when the player opens the turn, not at End Turn (`CheckEndGame @100702`, the record's +0x40; DOS the same): the remake now adds those reports.
  A game won in an earlier year goes on, as the originals let it (`G.wonFile`).
- ~~Open: writing one, for the original to open~~ done 23 Dec 2026, next section.
- ~~3.0.1's (`SH3¶`) files~~ read and written since 23 Dec 2026 ("Mac 3.0.1", below). ~~4.0.5's (`SH4§`)~~ read and written since 24 Dec 2026 ("Mac 4.0.5", below). ~~Open: the remake's own games end at the win~~ they go on since 24 Dec 2026, as the originals' do (`playOn`, `js/engine.js`). **Open:** ~~4.0.1's and~~ (read and written since 24 Dec 2026, "Mac 4.0.1", below) ~~5.x's written~~ (written too since 24 Dec 2026, "Mac 5.0.5", below).

## There and back: Mac 1.2 and 2.0.1, DOS and Windows 2.0 (23 Dec 2026, `js/ho2-write.js`)

Jake: "you should be able to start a game in 1.2 and move it to the remake and then back to 1.2 without worrying about losing any data. Then repeat that with Mac 2.0 and so on."

- **Where:** the Export window (Export this game…) has "Save for the original Mac game (a disk image)" under Mac 1.2's and 2.0.1's rules, "Save for the original DOS or Windows game (.HO!)" under DOS 2.0's. The Mac's
  is an HFS floppy image (800K, 1.44 MB if the game needs it) named for the galaxy with the game's file on it, both forks, type `SH2¶`, creator `SH2∆`: put it in the emulator and double-click the game. From the
  command line: `node tools/ho2-save.js --write <game.hogame> [out] [--bin]` (`--bin`: MacBinary).
- **Nothing is lost:** a game opened from an original's file keeps that file with it (`G.file20`, packed). On writing, the game as it was read and the game as it is are both turned into records; a field the same in
  both keeps the file's own bytes (settings, spare bytes, the program's own working figures), a field that changed is written from the game. Rows are matched by what they are (a ship type, a star, a
  fleet), wherever they have moved. A game nobody touched comes out as the same file, byte for byte. A game begun in the remake is written whole.
- **Battles:** under these rulesets a battle now draws a seed and is fought with the program's own generator from it (`rs.duelSeed`), as `DoOneBattle` does, so the original's Review Battle replays the
  remake's battles shot for shot, and the remake the original's. The odds are what they were.
- **Reports** go back as the program's codes; under 1.2 the ships in them are written in its French. A report the program has no words for is left out and the page says so (none met in the tests).
- **Found on the way, and right for every opened file now:** the first $5,000 of terraforming already paid, the turn's metal change (+0x18; +0x14 is what was mined), messages waiting for End Turn, the order of the
  fleets, routes of several stops, the planet's people in a battle's estimate and Compare Players' figures were not read; a fleet under way lost its leg's fuel twice.
- **DOS and Windows don't write quite the same file** (found 23 Dec 2026 with the game begun in Windows: its last star read "Vives:^½)"). Both leave a record's last long word plain, but DOS goes by the record's own
  length (`FUN_a000_c006`) and Windows by `GLOBALSIZE`, 32 bytes at a time (`FUN_1050_26e4`), so a galaxy whose length divides by 4 but not 32 comes out of each with the end of its last star's name ciphered for
  the other. That is the originals' own fault between themselves. The remake writes each program its own kind: the one the game's file came from, else the look it is played in (`--win` on the command line).
  **1 Jan 2027:** Windows ciphers the 1 to 3 bytes past a galaxy's last whole long word too, which the remake neither read nor wrote: a galaxy begun in Windows whose length is not a multiple of four had a wrong end to its last star's name
  ("Scorpio" read "ScorpiU^½)"), and our file the same there. Both put right (`js/ho2-save.js` `chunks`, `js/ho2-write.js` `pcFile`); tried in the running Windows 2.0, which shows "Scorpio".
- **Two faults the check found last** (23 Dec 2026, fixed after the runs below): the player's +0x40 (the end has been told) was kept from the file, so "You have just won the game" came twice; and a rule: a fleet that
  a stop did not refuel "is waiting to refuel", where `CheckFleetDestination` plans its last leg again and says "can no longer reach" (`docs/12-findings.md`; 2.0, 3.0.1 and 4.0.5 too).
- **A computer's character was lost on opening a late game** (found and fixed 23 Dec 2026 with a game passed to 2290, `docs/12-findings.md`, "Played back and forth"): it was known by its five research shares
  adding up to 1000, which they no longer do once the computer has moved them (odd numbers halved: 93 + 84 + 304 + 304 + 213 = 998). Now by the income it wants from a colony, 33000 to 37000, which never changes.
- **Tried in the running programs** (figures, fleets, reports and a battle review compared on the screen, End Turn there, read back here; private repo, `audit/saves-there-and-back/`):

| Program | A game begun in the remake | A game begun in the original, played on in the remake |
|---|---|---|
| Mac 1.2F (Basilisk II, System 7.5.3) | 2160, played there to 2200 | "Guerre", its 2030 save played here to 2090, there to 2100 |
| Mac 2.0.1 (the same) | 2090, there to 2100: a route over two stops, a build queue, a message | "Milky Way", 2030 to 2120 here, there to 2130 |
| DOS 2.0 (DOSBox) | 2100, there to 2110 | "MilkyWay", 2450 to 2480 here, there to 2490 |
| Windows 3.1's 2.0 (DOSBox) | 2100, there to 2110 | "WINBORN", begun there, 2020 to 2090 here, there to 2100 |

  Metal is the same to the unit after a turn in each; money and income are the same or a few dollars apart, as a colony's growth is drawn at random (two copies in the remake differ as much).
- **Checked without the originals** by `node tools/saves-check.js [turns] [files]`: games under each of the three rulesets, played with orders, queues and messages, written, read back, compared and played on.
- ~~Mac 3.0.1's (`SH3¶`) saved games~~ done 23 Dec 2026, next section. ~~4.0.5's (`SH4§`)~~ done 24 Dec 2026, the section after it.

## Mac 3.0.1 (23 Dec 2026, `js/ho3-save.js`)

The same promise: a game begun in 3.0.1 or in the remake goes either way and back, and one nobody touched comes out the same file, byte for byte. Open, Import and Export take it as they take 1.2's.

- **The file** (type `SH3¶`, creator `SH3∆`; `ReadGalaxyInfo @12045c`, `DataControl @100004`, `WritePlayerInfo @122728`, `Encrypt @1206f0`): one data fork, big-endian, so a bare copy without its resource fork is
  enough. The header (0x630 bytes; +0x628 the galaxy's length, +0x62c where the directory is), the galaxy (0x4e bytes and 0x34 a star), a directory (0x968 bytes: up to 200 rows of kind, number, place, length), then the pieces: kind 1 a
  player's record (0x1966 bytes), 2 the fleets (0x1c each), 3 the view of the stars (0x2e each), 4 a battle. The battles are plain; the rest is ciphered, XOR 0x29bd5e3a less 0x3d2 a player, but for the last five long words.
- **Battles** are kept as the two sides and a seed, and fought again to be reviewed (`refight301`): all 96 battles of two games 3.0.1 had saved end as its records say (winner, rounds, ships and people left, metal).
- **Reports** are 50-byte records, a code and numbers; one table (`REPORTS`) turns them into the remake's words and back. A report 3.0.1 has no words for is left out, and the page says so (none met in the tests).
- **The year of a star's record** is the year the turn leads to, in the file and in the remake alike (`nowTurn`, `js/engine.js`, 23 Dec 2026; `js/ho3-save.js` first allowed a turn's difference).
- **Not in the file, so not carried:** nothing found. Not carried exactly: a few working figures 3.0.1 leaves behind and never reads again (the star a type was designed at, the computers' scratch mark on a fleet) are kept as they
  were in its own file, and written plainly for what is new.
- **Tried in the running 3.0.1** (Basilisk II, System 7.5.3; private repo, `audit/saves-there-and-back/`): a game begun in the remake, at 2450 (the main window, star list, Graph History, a battle reviewed, End Turn); 3.0.1's own "Brawl",
  played on here to 2300 (the same; its own battle of 2180 reviewed) and End Turn there; "Brawl" at 2270 with two messages, a gift and a route over a stop given here, all carried out there; its own "2010", played on here to 2040, opened.
  From one save, a turn there and a turn here give the same metal and technology; money and people differ only by the program's dice.
- **One fault that try showed, fixed and seen right there:** a star colonised in the remake came up in 3.0.1 as "No One"'s, uninhabited; it now opens as your colony, with its people, hat and spending.
- **Checked without it** by `node tools/saves-check.js [turns] --only=301 [files]`, and the page's Import and Export in all five languages.
- **Faults of the remake's 3.0.1 that the files showed, fixed the same day:** `docs/status-301.md`, "Found with the saved games".

## Mac 4.0.5 (24 Dec 2026, `js/ho4-save.js`)

The same promise again: a game begun in the Mac's 4.0.5 or in the remake goes either way and back, and one nobody touched comes out the same, byte for byte. Windows 95's 4.0.5 writes nearly the same two files: "Windows 95 4.0.5", below.

- **A game is two files.** The galaxy (type `SH4§`, creator `SH4∆`, data fork only) and its History (`SH4h`): the battles and the graphs. **The program looks for "<galaxy> History" in the folder the program itself is in**
  (`CreateAndOrOpenHistoryFile @1408dc`) and, without it, quietly begins an empty one: the game plays, with no battles to review and no graph. So Export writes a disk with both files and says to copy both beside the program; Open
  takes a disk, or a zip of the two, pairs them by the galaxy's number, and says so when the History is missing.
- **The galaxy file** opens with a box of 0x1c00 bytes: the version (405), the year begun (+0x5a) and whether a turn is under way (+0x5c), a row of 10 bytes a player at +0x84 (turn, packet's size, connected, checksum), and where the galaxy
  is (+0x178). The last twenty chat lines are in it too (numbers from +0x06, texts from 0x600: `docs/405-chat.md`). With +0x5a behind the galaxy's own turn, the program waits for the other players for ever (`CheckIfWaitingToJoin @141db6`): it is written level. Each player is one packet, LZW packed (9 to 13 bits): the record (0x18ee bytes and 0x18 a
  colony), the fleets (0x1c each), the view of the stars (0x2e each) and the reports (0x30 each, 80 at most). The galaxy is a header, then 0x2e a star. The offsets are in `js/ho4-save.js`'s comments.
- **The History** has a directory of 200 pieces and the pieces from 0x96c: kind 4 a battle, kind 5 a player's graph (0x414 bytes). A file cut short (a disk taken from an emulator before the Mac was shut down) opens without the pieces that are cut off,
  says which, and gives them back as they were.
- **Battles** are two sides and a seed, fought again to be reviewed: all 61 of a real game end as recorded.
- **Tried in the running 4.0.5** (Basilisk II, System 7.5.3; private repo, `audit/saves-there-and-back/`):
  - a game begun in the remake, at 2240: the main window, reports, Statistics, Graph History, a battle reviewed (the same round and ships left); two turns there gave the same metal and savings as two here, people and income differing
    only by the program's dice; read back at 2260, a turn here with two messages, a gift of metal, a fleet sent and the budget moved; at 2270 there, all of it carried out; read back at 2280;
  - a game begun in 4.0.5, at 2450: a turn here, then 54 turns there to 3000 (its battles shown as they came), and read back.
- **Found by it, 3.0.1's writer too:** "%p has just been eliminated from the game.", which the program adds when a turn is opened and then keeps (`CheckEndGame @e0280`, 3.0.1's `@12085a`), was dropped once the game moved on. Fixed in both, 24 Dec 2026.
- **Each computer's own intelligence** (`+0x6fe`, dealt around the game's setting) is written as it is: until later the same day the export gave them all the game's (found by `tools/saves-check.js` when it began to compare the computers' characters).
- **Two readers made one, 24 Dec 2026:** two sessions had each written a 4.0.5 reader. This one was kept (it has Windows, the crossings and the History's repairs), and took from the other what its turn-by-turn comparison had proved: Auto Play on or
  off (the box's +0x60) and the character it plays with; a decoy told by its 1 hit point; interest that already counts the ships built this turn; the names of deleted types; who is told of a gift last (+0x64); the names Peter and Howard, and 25 December,
  among the planet pictures; the generator's seed moved on each year. With them 373 of 373 turns are exact again ("Comparing games exactly", below).
- **Not carried exactly:** In a game begun in the remake, a few working figures are written plainly, not as the program would have left them.
- **Checked without it** by `node tools/saves-check.js [turns] --only=mac405`, 32 games of all sizes, shapes and one or two people to 2610, and the page's Open and Export.
- **Faults of the remake's 4.0.5 that the files showed, fixed the same day:** `docs/405-findings.md`, "Found with the saved games".

## Windows 95 4.0.5 (24 Dec 2026, `js/ho4-save.js`)

- **The files:** `<name>.Ho!` and `<name> History`, side by side in one folder. Open takes both, chosen together, or a zip of the two; Export writes the zip. They are paired by the galaxy's number, and Open says so when the History is missing.
- **The galaxy file is the Mac's, byte order and all.** Two differences: the galaxy's own length at its +0x354 is 0 (the box's +0x80 has it), which is how the remake tells the two programs' files apart, and every player's packet has room
  for 0x61aa bytes (the record with 190 colonies, fleets and stars, unpacked).
- **The History is as a PC has it**, low byte first, all through. A battle always takes 3,886 bytes (60 ship types), and a ship type's name is a C string.
- **The words are Windows' own:** its messages (`js/rules-405.js`, `canned405`), and its technology names, one level on (its own bug).
- **The fleets' order:** a new fleet goes in front of the first of its class or a later one, but Windows passes over satellites (`FUN_00415db0`), so its list isn't always in the order of the classes, and the Mac puts a new satellite fleet at the very end (`NewFleet @f000c`; until 24 Dec 2026 the Mac file was written as if by class). The files are read and written that way, and the rules keep the same list.
- **Tried in the running program** (Windows 95 in DOSBox-X; private repo, `audit/saves-there-and-back/`):
  - a game begun in the remake, at 2300: metal, savings and income as here, reports, Compare Players and Graph History; three turns there carried out a fleet's orders and a gift of metal; read back at 2330;
  - a game begun in the program, at 2520 (11 battles, all ending here as recorded), three turns here, then there at 2550: the same figures, and a battle fought here replayed from its report (Alban, round 4, won); two turns there, read back
    at 2570 with the figures on its screen. An untouched file comes out byte for byte.
- **Found by it, in the Mac's 4.0.5 files too:** a battle's report carries the battle's number in the History (the word at 12 of reports 1035 and 1036, the long at 4 of 1011 and 1037: `FUN_00425a2f`). The remake wrote 0, so the original opened
  the first battle of all. Written right now, and read, instead of matching the year and the losses. The Mac's was corrected from its own files, which have the number in the same place; not tried again in the running Mac.
- **And in the page:** opening a 4.0.5 game in the Windows look put "Welcome back." in place of the year's reports, so a later Export lost them. It opens at the year's reports now, as the program does (`FUN_004714c7`; seen in DOSBox-X).
- **Checked without it** by `node tools/saves-check.js [turns] --only=405`, 24 more games of all sizes, and the page's Open and Export.

## Mac 5.0.5: the file's layout (24 Dec 2026; read and written since the same day)

From 5.0.5's code and one real game, Jake's of the year 3190 (private repo, `audit/mac-5.0.5/saves/`), which the program opens in SheepShaver, plays a turn of and saves again. One file, type `Ho5D`, creator `Ho5c`, big-endian
(`tools/extract/ho5save.py` unpacks it). Written by `FUN_100b7974` (the header) and `FUN_1006bde0` (the rest); read by `FUN_100b7bb0` and `FUN_1006c170`.

- **The header, to 0x2800:** 800 (0x310 to 800 is taken), the year (long), how many people, how many players, each player's name record (0x2c, the player's +8), the galaxy's settings (0x48, the game's +0x20; the galaxy's name is among them), and the computers' names and sexes (0x148, the game's +0x68). The rest is 0.
- **At 0x2800, each piece after its length (long):** the game's block, how many players (long), a block for each, then how many battles (long), each a 12-byte header (its number from 1001, the year, its length) and its record.
- **The game's block** (`FUN_10058640`): the year (long), how many stars (word), the game's +0x1b8 to +0x207 (the alliances in force and offered, the Armageddon switches), its +0x208 to +0x237 (the seed, shape, options, years a turn), then
  the stars, 0x24 bytes each (name, temperature +0xc, gravity +0xe, metal, the place +0x1c and +0x1e; what the rest is, not all settled). Two bytes more than it fills.
- **A player's block** (`FUN_10071ac0`, `FUN_10071f00`): a 0x1e-byte header (-1, the year with bit 0 for the player's +4, 0, the packed and unpacked lengths, five counts), then LZW, 9 to 14 bits a code (`FUN_100c02a0`, `FUN_100c05c0`): the player's
  +8 to +0x33, +0x34 to +0x1137 (the 80 reports of 0x30 bytes from +0x158 among them), the colonies (0x1c each), the stars as known (0x2c), the fleets (0x96), the ship types (0x3c) and the years of the graph (0x2c). They are the program's own records in
  memory, so the offsets `js/rules-original.js` and `js/ai-original.js` cite are the file's.

**Read by `js/ho5-save.js`** (File > Open or Import: the file itself, a zip or a disk image; every field's offset is in its comments). The type isn't the `SH5` that `js/ho-mac-save.js` looks for (job 3's file, left as it is), so the page asks
`js/ho5-save.js` first, which knows a game by its header. Each battle is fought again from its seed: all 187 in Jake's file end as it says (rounds, ships left, people left). The words of the reports are filled in as the program's writer does it
(`FUN_1009c240`). A player's time bank isn't kept by the remake (the file it came from keeps it); the messages written but not sent are (`p.outbox`).

**Its dice are in the file.** 5.0.5 draws from 5,000 fixed numbers (@100df0d8; `FUN_10054b30`), and the place it has come to is saved with the galaxy (+0x208), so a saved game's next turn is settled: the same file always gives the same turn. The
numbers are two results each of the standard C `rand()`, from one starting state (all 5,000 checked), so the remake makes them (`js/engine.js` `next5`) and draws from the same place. iOS and Android have the same table. A game
begun in the remake uses them too since 24 Dec 2026 (5.0.5, iOS, Android), its place in them drawn from its seed. The Palm's table is the same (read 24 Dec 2026; "The Palm", below).

**Written by `js/ho5-save.js`** (`compose`, `write`; Export > Save for the original Mac game): a disk image with the game on it, or for one too large for a floppy the file in MacBinary. A game that came from a file
keeps it (`G.file20`), and every byte that nothing changed is the file's own: 175 of 5.0.5's own files come back byte for byte, through the page too. Packed as `FUN_100c02a0` packs (875 player records, the same bytes).
Tried in the running 5.0.5 (SheepShaver, 24 Dec 2026): a game begun and played to 2120 in the remake opened there and went on to 2240, all 12 turns as in the remake. `tools/saves-check.js --only=original` writes, reads
and plays on four games begun here (circle, spiral, ring with two people, cluster), 1,110 years each when asked. What a file written from nothing doesn't have as the program would: memory the program never set (the ends of
names, unused report words), two random numbers it never reads (star +0x11, player +0x90), and statistics it keeps but never shows. **Not tried:** a passworded or network game.

**5.0.4** (24 Dec 2026): its program was set against 5.0.5's routine by routine (both PEFs' decompiles). Every routine that reads, writes, packs or sums a save is the same, so its files are 5.0.5's and open as such; so are the turn, the battles and
the computers, but for three guards 5.0.5 added: best buddies share a planet's owner only when it has one (`FUN_10078390`), the "Look at" message clears its scratch record first (`FUN_10078c80`), and a computer's handicap of -1 isn't taken for a limit
when the winner's report is made (`FUN_1007acf0`). The remake plays them by 5.0.5's rules, with the guards. Its own files tried the same day: 103 turns of its demo, all exact (`node tools/save-turns.js 504`; the demo's flag is options +0x40, `docs/status-505.md` item 39).

**Which report it opens at.** Player +0x154 is the report on the screen when the game was saved, and the program opens there, or at none when all had been read; the page does the same (`at505`).

**Turns compared:** `node tools/save-compare-505.js <year T> <year T+10>`. Jake's game from 3190 to 3200, as SheepShaver played it: 651 fields, all the same, the place in the dice too. (Its computers are all out.) It showed three faults, fixed: a player already out kept a turn's income and interest; the Graph History's record (5.x's own rank and shares, ship power, net income and thinning: `history505`); and a ship type's cost could be a
dollar off, by the order the sums are done in (`ppcCosts`). **And a game with four computers playing, 2000 to 2830: 83 turns, all the same** (`node tools/save-turns.js 505`; what it showed: `docs/status-505.md` item 21).

## The Palm (24 Dec 2026, `js/ho-palm-save.js`)

Its game is in **three databases** of creator `PaHo`: `ho-saved-games` (type `SAVD`), `ho-messages` (`MESS`) and `ho-battle-records` (`BATL`). It writes them at each End Turn and on leaving for the launcher. The page opens a zip of the three `.pdb`
files, or the files themselves chosen together (the first alone will do: the reports and battles are then missing, and it says so), and Export > Save for the original Palm game gives such a zip.

- **ho-saved-games**: a record for the game (number 1) and one for each player (2 on). Each: number (long), length (long), the data, two bytes of leftovers. The game's: version 0x320, the year, a byte, the numbers of people and players, their names
  (0x30 each), the settings (0x48), the computers' names (8 of 0x20) and sexes (8 bytes, 1 = a man), 16 bytes of what the map showed, the game's length and the game (5.0.5's fixed part cut to 0x5c, a star 0x22), and the number of players again.
- **A player's**: 5.0.5's head of 0x1e bytes, **the seat's number first** (the real program crashes on a file with a wrong one: found by trying it), then the record (0x1fa), budget rows (0x18), views of stars (0x2a), fleets (0x96) and ship types
  (0x38), not packed. The fields are 5.0.5's in the same order, closer together: a word may start at any even place, and there are 9 seats where the Mac has 16. No Graph History.
- **ho-messages**: a report each (5.0.5's 0x30 bytes); the low four bits of the record's attributes are the player; at most 80 a player. **ho-battle-records**: number, year, length, then the battle as 5.0.5's, a side 0x61c bytes.

So `js/ho-palm-save.js` turns the databases into a file of 5.0.5's and back, and `js/ho5-save.js` does the rest. All of the program's own files at hand come back byte for byte. A file written from nothing was installed in the real program (CloudPilot):
it opened and played on, each turn as in the remake.

## iOS and Android (24 Dec 2026, `js/ho-ios-save.js`)

**Made from the code, then tried on three real files of iOS 1.2.9's (24 Dec 2026, below); none of Android's has been seen.** Each game is one file of the app's Documents, `<number>.game` (the number is the second the galaxy was made in, counted from 1 January 2001), written by `+[SavedGameData saveGame:]` (`FUN_10003c1cc`, `FUN_10003a85c`,
`FUN_100039fc8`, `FUN_10003b960`) and read by `FUN_10003c2c8` and `FUN_10003aa24`. Android's (`CPlayer::GetPlayerBlock` and the rest) is the same record, and the file doesn't say which app wrote it: the page opens it under Android's rules in the Android look, else iOS's.

The records are 5.0.5's (above), with these differences:

- the low byte first in every number, and nothing is packed;
- **the front**: 1 (word), the year (long), people, players (words); a name for each player (0x30: 5.0.5's 0x2c, then the player's number, a long); the settings (0x48); the computers' names (8 of 0x20) and sexes (0x148 in all). No padding to 0x2800;
- then the galaxy (its length, a long, then 0x86 + 0x24 for each star + 2 spare bytes); the number of players, and for each a length and the player; the number of battles, and for each its number, year and length (longs) and the battle;
- **a player**: 5.0.5's 0x1e bytes (both lengths the unpacked one), his record, 2 spare bytes. The record has his number (a long) after his name, at +0x2c, so everything after it is 4 further on and the fixed part is 0x1134;
- **a ship type** (the player's, and in a battle) has its class in 4 bytes, so the five levels, "scrapped" and the byte after it are 2 further on; from +0x10 it is 5.0.5's.

So `js/ho-ios-save.js` turns the file into one of 5.0.5's and back, and `js/ho5-save.js` does the rest. **How it was checked:** the width of every number in every record (612 in a player's, 314 in the others) against the reads of the reader that was
proved on 5.0.5's own files; every place in the lists against the offsets both apps' decompiles use; 130 of 5.0.5's own files put into this form and back (only the bytes 5.0.5 leaves unset in a ship type differ); and three games begun in the remake under the apps' rules, written, read and
played on 46 times with every field the same (`node tools/saves-check.js 45 --only=ios`, `--only=android`). In the browser: opened in both looks and in the Mac's, saved again untouched, byte for byte. **Not checked:** a real Android file.

**Turns of the app's own (25 Dec 2026; private repo `audit/ios-1.2.9/turns-2026-12-25/`):** the 2090 game again at 2150, 2160, 2170 and 2180. Played on in the remake, all three turns are exact in every field, the place in the dice, the battles and the computers' reports too (`node tools/save-turns.js ios`).
2160's as it stands; 2150's and 2170's once the orders given after the copy was made were put in, which were read from the next year's file (a fleet sent; a new Satellite, three built).
And the other way: a game begun and played to 2150 in the remake (`819900000.game`), put in the app's Documents, is in its Saved Games list, opens with every figure on the screen the same, and its next turn there is exact too (685 fields). An app's file goes in by the Finder on a Mac: `~/Library/Containers`, SpacewardHo, Data, Documents.

**Three real files (24 Dec 2026, Jake's iPad app on his Mac; private repo `audit/ios-1.2.9/games-2026-12-24/`):** years 2040, 2090 and 2770 of three galaxies (64, 19 and 19 stars, one person and four computers).
All three open; each comes back byte for byte untouched, and with $1,000 more in savings only the savings' own bytes change (4 of them, in two places). A new galaxy begun in the remake with each file's number and settings has the same stars, places, gravities, homes and faces as the app's
(temperatures too, but where colonists have changed them, and in the 2770 game on 9 stars nobody holds any more). The page opens the 2090 and 2770 ones and plays a turn on. One report was unknown, and is read now: the win's points (0x436); the app's was "a 49 difficulty game" and 8 points, and the remake's rules make the same of that game (49, before its Armageddon; 8).

**Getting a real one (iPhone or iPad).** Continue opens the Saved Games list; there hold the sideways "Spaceward Ho!" name for more than 3 seconds and let go: each game shows "Email", and a tap mails that one (`-[SavedGameScene ccTouchEnded:withEvent:]`, `emailGame:`; it needs Mail set up, and doesn't check).
It is addressed to the game's makers, so change the address to your own. (~~On the title, a tap on the name mails them all~~: `-[WelcomeScene email]` is there, but 1.2.9's title never registers for touches, as `-[SavedGameScene onEnter]` does, so nothing happens: Jake tried it, 24 Dec 2026.) The Android app has no such tap. Neither app has a way to bring a file in: it goes in the app's Documents folder with a backup tool.

**Opening one** shows the report that was on the screen, or none when all were read (player +0x15c, `-[TurnMessageLayer updateMessageState]` 0x10001cde0), as 5.0.5; the remake does so in both apps' rules now, where it had put "Welcome back" over the year's reports.

## Mac 4.0.1 (24 Dec 2026, `js/ho4-save.js`)

4.0.5's file with an older number, which each program insists on (`OpenMailboxFile`, 4.0.1 @143490). `moved401` turns one into the other's shape and back; from there it is 4.0.5's reader and writer. A game that came from 4.0.1 goes back to it.

- **The first word** is 0x191 (4.0.5: 0x195). The header has a word less before +0x66, no long at +0x164 (who is out) and no 20 bytes at +0x3be, so it is 0x3b8 long, not 0x3d2.
- **The galaxy's record** is 0x32c long, not 0x35c: 4 bytes less at +8, 22 names from +0xc (4.0.5: 23 from +0x10, the last Your Buddies) and no list of who is a computer: the computers are the first ones, as many as its third byte says.
- **The reports' numbers** from 1002 on are one lower: 4.0.5 put a line for its demo among them (STR# 6040, 2).
- **The Open window** takes it since 24 Dec 2026 (`js/ho-mac-save.js`, `find`): first word 0x191 as well as 0x195, looked at in 4.0.5's shape for the year and the History's number, and handed on as it is. No 4.0.5 opens it, so the
  Windows look isn't offered it as its own: it opens in the Mac's. All 485 kept files (one with its History) found on a disk, in MacBinary and as a bare fork, read, and handed back byte for byte (`node tools/saves-check.js --only=mac405` keeps a check of it).
- **The checksum** of a player's record adds fewer of its words (`docs/405-findings.md`, "Mac 4.0.1 differs"). With another program's sum in it, 4.0.1 tells everybody that the player "is cheating".
- **Tried:** 4.0.1 opened four games the remake had begun and turned into its kind (names, planets, money and reports right), and two of its own that the remake had played for a turn (at 2910; private repo, `audit/mac-4.0.1/pinned-2026-12-24/`). All 484 kept files come
  back the same, byte for byte, when nothing is done to them. Its own first game (2010) reads right.
- **The Open window doesn't let them in yet**: `js/ho-mac-save.js` still turns the type away by its number (24 Dec 2026).

## The two 4.0.5s open each other's games (24 Dec 2026)

Jake asked for it to be tried. In both running programs (Basilisk II with System 7.5.3, Windows 95 in DOSBox-X; captures in the private repo, `audit/saves-there-and-back/`, `4.0.5-across-*`), on games each had saved itself:

- **The galaxy file: yes, both ways, as it is.** Windows' "Winborn" at 2570 opened on the Mac and was played to 2590; the Mac's "Remake Way" at 2280 opened in Windows and was played to 2300 and saved. Only the version is checked (405; `OpenMailboxFile`,
  Windows `FUN_00474f41`). A Mac file needs its type and creator (`SH4§`, `SH4∆`), a Windows one its ending. A galaxy keeps the marks of the program it was begun in (the +0x354 length, the packets' room).
- **The History: no, neither way.** The program compares its first long with the galaxy's number in its own byte order (`CreateAndOrOpenHistoryFile` @1408dc, `FUN_00484a42`); the other's never matches, so an empty one is begun **over it**. The earlier
  battles are gone ("It isn't in your game history file.", seen on the Mac) and Graph History starts again. The new History numbers its battles from 0, and `ReviewBattle` @6273e goes by the number alone, so an old report can bring up a new battle.
- **A game whose +0x5a is behind its galaxy** ("range", closed while it waited) hangs in Windows at its title picture.
- **In the remake:** the History's byte order tells which program had the game last (`orderOf`), whichever began it. Opened in the other 4.0.5's look, a window says what the original did and asks: as the original did, kept (the patch's `crossHistory`,
  `docs/fixes.md`; New Game's last choice of the patch comes first), or its own look (`crossing` in `js/skins/classic/ui.js`, `cross` in `js/ho-mac-save.js`). Choosing "kept" keeps only the History; the patch's other fixes are not switched on.
- **The History turned round by the patch, tried in the running programs:** the Mac replayed Windows' battle at Gorby (2570, round 4) from its report, and Windows drew the Mac game's graphs from 2010.
- **Found by it:** a won or lost battle's report took the other side's face from the battle, so with the battle gone it showed your own; the report has the player itself. Fixed.
- **Checked without the programs** by `node tools/saves-check.js [turns] --only=405` (or `mac405`), its "opened by" lines.
- ~~**Left:** the original's alert box, with the planet in its hat beside the words~~ done 24 Dec 2026 (`docs/status-mac405.md`).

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
    the Reports window, and its inbox was empty). Since 24 Dec 2026 the page reads and writes by the Amiga version in use: the 2.0 (skin `amiga`) only the word, writing 0 in the long, and the 2.1 (`amiga21`) only the long (`FUN_0010fa1c`), so a 2.0 file opens in the 2.1 with no year card, as the 2.1 opens it (`docs/amiga-skin.md`); the headless tools as before. Each is put in a PC's byte order and worded by `js/ho2-save.js`'s `reportOf`, the DOS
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
  - The fleets in the list's order, 24 Dec 2026: the file holds a player's fleets newest first, as the program lists them (the
    English 2.1 and the German 2.0 both list DEMARS 2010's in the file's order); the reader puts them in the remake's oldest first,
    as `js/ho2-save.js` does a PC file's, and the writer writes them in `rs.fleetList`'s order. Until then the reader kept the file's
    order, and once the 2.0 rules listed fleets newest first (the other session, 23 Dec 2026), an Amiga file's list came out the wrong
    way round: the colony ship first, where the originals show the scouts.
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

**Mac 1.2F, done 23 Dec 2026.** The file holds the game but not the random generator's state, so a turn played from the same file in the original and in the remake isn't the same draw. Since 23 Dec 2026
both can be given fixed dice. A copy of 1.2F is patched so that `RND(a, b)` always gives a + (b − a + 1) × F ÷ 32768, but in a battle's own shots, targets and stars, which run from the
seed in the battle's record (private repo, `emulators/system75/ho12-pinned/`; the idea and the 3.0.1 patch are from the 3.0.1 session's). The program plays years on end from a file; then

`node tools/save-compare-20.js <F> <save of year T> <save of year T+10> [more …]`

opens each file in the remake with the same dice, plays the turn, writes the file and compares every named field, every player's views, fleets, types, rows and battles, and the
person's reports with the original's next file.

| 1.2F, begun from | F | Turns | Fields compared | Differ |
|---|---|---|---|---|
| the 2250 game (13 colonies against 6) | 16384 | 14 | 24,275 | 0 |
| the same | 30000 | 14 | 24,285 | 0 |
| the first run played on, 2390 to 2530 | 3000 | 14 | 24,399 | 0 |
| the 2250 game, the person on Auto Play | 16384 | 12 | 20,053 | 0 |
| new game (seed 11), both on Auto Play, 2000 to 2180 | 16384 | 15 | 17,598 | 0 |
| new game (seed 12), both on Auto Play, 2000 to 2240 | 3000 | 24 | 26,104 | 0 |
| new game (seed 13), both on Auto Play, 2000 to 2240 | 30000 | 24 | 28,052 | 0 |
| new game, four people and the computer | 30000 | 11 | 26,703 | 0 |
| 2250 edited: nobody has metal or money to speak of, types scrapped with ships under way (colonies abandoned, meteors, a colony wiped out) | 16384 | 4 | 6,019 | 0 |
| 2250 edited: the computer wiped out, the person wins, one turn more | 16384 | 2 | 3,280 | 0 |
| 2250 edited: the person worn down and out, the computer left alone | 16384 | 16 | 25,774 | 0 |

In the new game of seed 11 the years 2120 to 2140 are left out: one of its files was copied while the program was writing it. A won game goes on in the remake as in the program.

**The Amiga's German 2.0, begun 24 Dec 2026** (job 4 of `docs/briefs/saved-games.md`). The same method. The program on the disk is crunched, so the
private repo's `emulators/amiga/pinned/make.py` rebuilds it as a plain hunk executable (the relocations found by running the decruncher at
two sets of addresses) and points RND's two thunks (0x110f30, 0x11d5ec, every draw of the engine) at a routine added to the code, and the
five draws of MakeResultMessages after a battle (0x11f700 to 0x11fdba) at the thunk. A battle's own draws stay the program's, from the seed
in its record (the clock: @11db2e, @11dca6); the remake fights each duel from that seed with `amigaRnd`. The rebuilt program with no change
opened DEMARS.HO! the same as the original to the pixel. Then

`node tools/save-compare-amiga.js <F> <save of year T> <save of year T+10> [more …]`

(job 3's `fields()`, read big-endian; both patches of the remake made in memory, as `save-compare-20.js` makes them). The saves are kept
in the private repo, `audit/game-files-20/pinned-16384/`.

| Amiga 2.0, begun from | F | Turns | Fields compared | Differ |
|---|---|---|---|---|
| its own DEMARS.HO! of 2010 (the person and one computer), no orders, 2010 to 2100 (a battle at Gedi in 2050) | 16384 | 9 | 10,060 | 0 (24 Dec 2026; until then 1, the person's metal defence, below; the report records counted since) |
| the same, Pilot on Auto Play (state 3: the computer plays both sides), 2010 to 2090 (a battle at Flaff in 2090, André left dying, Pilot the winner) | 16384 | 8 | 9,419 | 0 (24 Dec 2026; until then 2, the class word in a Built report, below; with `--lang=de`) |

What the turns found (24 Dec 2026):

- **The income.** The 2.0 (and the English 2.1, @11d0ec) takes the logarithm in a colony's income as a whole number: ComputeIncomeAndPopulation
  @11bf54-11bf80 converts ln(isqrt(people)) back to an integer (0x129b3a, a truncation) before it multiplies, so the income is
  `max(1, trunc(ln(isqrt(u)))) × u / 76 − …` where rules-dos's `incomeU` keeps the fraction. That is the money gap of $3,915 seen before:
  in DEMARS's first turn the remake paid Pilot $7,548 more and André $2,397 more. `incomeU` is in `js/rules-dos.js` (job 3's), and
  `pass2_20` calls it directly: job 3 added the setting (`rs.wholeLn`, 066d1be) and `js/rules-amiga.js` sets it (24 Dec 2026). With it
  every field of the first three turns agrees.
- **The writer** (`js/gamefile20.js`, fixed): after a turn, PLR +0x14 is the metal the turn brought in (cleared as the turn begins, the 2.0's
  FUN_00119f18 @11a192, added by the mining @11a9f2 and the scrapping @11ab04: rules-dos `gain20`), not the figure read from the old file;
  Compare Players' figure 2 counts the budget rows with Savings and Technology (+0x20, as `ho2-write.js` writes it); each star's
  strongest player is worked out again (NoteShipPowers, FUN_0011c928: every star cleared to −1 first, the last player in the file's order
  with power there kept; CalcShipPower counts a fleet of Satellites only with +0x18 0); a fleet under way no longer keeps the leg's turns of
  the file it was read from after a turn; the header's status 3 ("the computer plays for me", the turn's FUN_0011302c @11a176) is read as
  the remake's Auto Play and written back.
- **After a battle** (2040 to 2050, André's Scout at Gedi): the losers' estimates (+0x16 to +0x22) take their draws from MakeResultMessages,
  which the first patch left on the battle's stream; pinned now, they agree. The writer now writes the turn's own battles (24 Dec 2026):
  a record for each duel fought from a seed with the Amiga's generator, numbered as DoBattleStage numbers them (FUN_0011d648: from 1, past
  every number in use), each side's view of the star given the year, winner and number (kept until the next battle there, as the program keeps them: DEMARS's views of Gedi still held 2050's winner in 2070); DEMARS's record of 2050 comes out the same as the
  original's byte for byte, the numbers DoBattleStage leaves past the list included. The records the file had are kept after their year,
  as the program keeps them (DEMARS's of 2050 was still there in 2080). But in play the remake fights an Amiga duel with its own draws, so
  it has no seed to write: an Amiga `duelSeed` was needed: rules-dos has it since 24 Dec 2026 (`duelSeed: 'amiga'`: 228 duels, 228 records written, every one the same when fought again), and `js/rules-amiga.js` has still to ask for it (it says null). The compare
  tool fights the duels so, in memory. And MakeResultMessages raises the defender's metal defence
  (+0x4b0: to 70 if it lost, then at least 40, then plus 10 up to +0x4ae) whenever the colony had people, a person's too; rules-dos's
  `battle20` did it for a computer only; since 24 Dec 2026 a person's battles are kept (`p.def20`) and `rs.metalDef20(ai, lost)` applies them, in `js/ai-12.js` and `js/ho2-write.js`. ~~`js/gamefile20.js` has still to do so as it writes a person's (`aiWords`): until then this one field stays off.~~ Done 24 Dec 2026: the reader keeps a person's record from the file (Auto Play, below), so `battle20` raises it, and the writer applies `p.def20` to a person with none; DEMARS's 2050 agrees. `js/rules-amiga.js` sets `duelSeed: 'amiga'` (24 Dec 2026), so the battles fought in the remake are written out.
- **Auto Play** (24 Dec 2026). SetCompAttrs (FUN_00110d2a, called @1109cc as each player is made) gives a human a computer's record
  too, with five research shares of 200, and Auto Play plays from that record (the turn's start @11a16a calls FUN_0011302c with the
  level 0). The remake made a new one (ai-12 `makeAI`), so its upfront research was 20 where Pilot's is 17; the reader (`js/gamefile20.js`) now
  keeps a human's record from the file, as `js/ho2-save.js` keeps a PC's. And the German 2.0 sends no report when a player goes or someone
  wins: FUN_0011ca36 and FUN_0011cd7a set the state and the winner silently, and its AddReport (FUN_0010e2d8) is never called with codes
  0x36-0x39, though its report window still words them (strings 623-626; 0x37 and 0x39 in a requester, FUN_0010e7f6 @10e82c). The English
  2.1 sends all four (FUN_0010f364). `js/rules-amiga.js` (`checkEliminationA`) holds them back in German. The compare tool takes
  `--lang=de` (the game opened in German, the reports compared as shown).
- ~~**Open: the class word.**~~ **Done 24 Dec 2026** (Jake's OK for the Amiga's block of `js/languages.js`): the German singular for any number
  in the reports and the battle window (`js/languages.js`, the Amiga's block), and the English 2.1's own words in the reports ("One", the
  singular, "Colonyship": `shipsDescA` in `js/rules-amiga.js`). Not changed: the English battle window, which still says "Fighters" (the 2.1's
  battle window not yet seen with more than one ship of a class). What was found: Both Amiga versions name a fleet (FUN_00117ac4) with the class word in the singular for any number: the
  tables for one ship and for more (the 2.0's data 0x2047bf and 0x2047fb) are both filled from string 81 on ("Späher", "Kampfschiff";
  the 2.1's "Scout", "Fighter", "Colonyship", "Satellite"), and the 2.1's one ship is "One %s (%d/%d) %s" (string 838). The file says
  "10 Feuer (3/3) Kampfschiff auf Gedi gebaut." where the remake says "Kampfschiffe"; the battle window is the same ("3 Feuer (3/3)
  Kampfschiff" in the emulator). The German words are in `js/languages.js` (BATTLE_DE, the Amiga's block), which no job owns: asked of Jake.

**Mac 2.0.1, done 24 Dec 2026**, the same way and with the same tool (private repo, `emulators/system75/ho20-pinned/`; the saves, `audit/mac-2.0.1/pinned-2026-12-24/`). 142 turns, about 450,000 fields, all exact in every field compared,
with the dice at 3000, 8192, 16384, 24576 and 30000: five games of one person and one to five computers, small to large, from 2000 to 2700; three people and two computers; and the 2460 game edited so that nobody has metal or money,
the person wipes out three computers in one turn and plays on, and the person is worn down and out. All of them on Auto Play. **Since then** 106 turns more, a person's own orders, a huge galaxy and ten players among them, and all 272 exact. The two faults it showed, and one in the writer: `docs/mac201-findings.md`, "Found by playing the same saves in both".


### Two machines in one game (24 Dec 2026)

2.0's network play is a file on a shared disk that every copy looks at. Two emulated machines, each with its own copy of the program and its dice pinned, had one folder between them. ~~The last to end the turn plays it~~ Whichever copy first finds everybody done plays the turn: the last to end it, or any copy as it looks at the file at its polling time (`PollNextTurn` @100eaa, Windows `FUN_1050_1216`; read and seen 25 Dec 2026). The other opens the new year by itself.
`node tools/save-turns.js mac20n dosn win20n amigan` plays them again in the remake: **134 turns, every field exact** (133 until 25 Dec 2026, when the Amiga's game of 2000 came in).

| Program | Game | Turns |
|---|---|---|
| Mac 2.0.1 | two people, each ending the turn, by turns last | 18 |
| | both on Auto Play, until one is wiped out | 12 |
| | both with spending of their own | 9 |
| | begun in 2000 from the remake's file; the second person **joins from the other Mac** and goes on ending turns, the first on Auto Play, chosen in the window | 13 |
| | (one Mac) opened in state 3 and in state 2 | 11 |
| DOS 2.0 | each ending the turn, 12; both on Auto Play, 11 | 23 |
| Windows 2.0 | the same two | 23 |
| Amiga 2.0 (German) | each ending the turn, 9; both on Auto Play, 11; the second person joining in 2000 from the other Amiga, from 2010 on, 4; from 2000, 1 (25 Dec 2026) | 25 |

What it settled:
- **States 2 and 3 of the header (+0x282)** are "Just mark me done every turn." and "Have computer play for me."; both are read and written now (`p.autoMark`, `p.auto`). A copy goes on by itself in either.
- **The year mark (+0x232) of a person on Auto Play is an ordinary one.** The writer put 9990 there, and said the program did. It doesn't: that came from this comparison's own test games. The writer writes the year, or the one before. (A mark later than the year is still kept: EndTurn @a0004 takes the later of the two.)
- **+0xc of the header is -1 until a game has begun** (CreateGalaxy @e0004), and 0 from then on. It is what makes the program ask, when all have ended 2000, "all of the 2 currently registered players have finished their first turn. Should we continue with the game, or wait for more human players to join?" The remake wrote 0 on the
  Mac and the PC, and 2.0.1 went on without asking; it writes -1 now, and 2.0.1 asked.
- One rule: `docs/dos20-findings.md`, "A colony just given up got mining money".
- ~~**Open (job 4's `js/gamefile20.js`), an Amiga's game still in 2000:** (1) its computers stay "Comp 0", "Comp 1" for good. The program names them at the first End Turn (DoGameSolidificationStuff @11cdde); `js/ho2-save.js` sets `G.unnamed20` for this
  when the year is 2000 and there are computers, and the Amiga's reader doesn't. (2) The writer keeps the -1 it read at +0xc after that turn, where the program writes 0. With the flag set (the compare tool's HOOK) the first turn agrees in 1,482 of 1,483 fields; the last is +0xc.~~ **Done 25 Dec 2026:** the reader sets `G.unnamed20` (MEGALOMARS's New Game file
  holds "Comp 0" too) and the writer puts 0 at +0xc once a game read in 2000 has played on; `anet2` 2000 moved out of `left-out/` (private repo 4f5147bb), 25 of 25 exact
  (24 of 25 with the old reader).

Three starts of the third game are kept but not counted (`left-out/`): a person's orders weren't in the file yet when it was copied, or the game was stopped before that year's end. **Not tried:** the Amiga 2.1's network, ~~a Mac with a PC~~ (tried 25 Dec 2026: below), a real network's delays (the emulators needed a file server's rule: who writes the file has it alone), and more than two machines.

**A Mac and a PC in one 2.0 game: the originals can't** (25 Dec 2026, tried in the running programs; pictures in the private repo, `audit/win-2.0/network-dos-2026-12-25/`).
- The Mac keeps the galaxy in the file's data fork and the players in its resource fork (`ReadGalaxyInfo` @1003d4, `OpenPlayer` @1005aa); a PC keeps everything as chunks in one file, the other byte order round.
- DOS and Windows 2.0, given a Mac 2.0.1 game: "The Selected File Is Not A Spaceward Ho! Game File."
- Mac 2.0.1, given a PC's game with a Mac game's type and creator: "Sorry, but this game was created with a newer version of Spaceward Ho!" (it reads the PC's heading as a galaxy). Without the type the Open window doesn't list it.
- The first Ho! of ours that can is 4.0.5, whose Mac and Windows files are one format: a game on two PCs and a Mac, below ("Windows 4.0.5 on a network").

**DOS and Windows 2.0 in one game** (25 Dec 2026; `node tools/save-turns.js pc20n`). One game file, Rider on one PC and Scout on the other, 37 turns, every field exact. It works in the originals, with one catch, their own:
- **Windows' misreading of a DOS file (`docs/dos20-findings.md`) strikes in the middle of the game, and it is luck whom it hits.** Each copy writes its records its own way, so when Windows works a turn out after DOS wrote, a player whose budget list is full loses the home world. `mxtwo` 2140: Windows got there first, and the computer Laura lost Calvin. `mxtoo`, the same game from 2160 on with the seats changed: DOS did every turn, and she kept it.
- What it showed in the remake, all fixed: a DOS file misread with a person's satellites in it **stopped at End Turn** (the scrambled mark was taken for a star's number, since 24 Dec 2026); a star that is a player's only by the galaxy's word is still theirs to defend, so they are the defender in a fight there, and lose that word with the fight (`FUN_1018_0032`, `FUN_1018_260b`; `ghost20` in `js/rules-dos.js`);
  the scrambled mark is written back; and the question asked when a DOS file is opened in the Windows look is asked for a file both programs have written in, too.

**To run them all again** (no emulator; 178 turns, with one more edited game of 2 and four begun by other versions' rules, `js/switch-rules.js`): `node tools/save-turns.js 12`. 2.0.1, DOS 2.0 and Windows 2.0 have since been compared the same way (24 Dec 2026). The Amiga has not: it gets the same corrections because its code reads the same (`docs/12-findings.md`, "Played back and forth"), not because its turns were compared.

**Mac 3.0.1, done 23 Dec 2026.** A copy of 3.0.1 patched so that `RND(a, b)` always gives `a + (b - a + 1) * F / 32768`, but in a battle's own shots, which run from the seed in the
battle's record (private repo, `emulators/system75/ho-save/pinned/`). `node tools/save-compare.js <F> <save> <the next year's save> ...` opens the first in the remake with its dice pinned
the same, plays the turn, writes it, and sets every field (about 3,400: money, metal, planets, fleets, ship types, technology, the computers' working figures, what each player knows, battles, reports, graphs)
beside the program's. Three values of F, games from 2010 to 2900, and saves edited for the rare cases (supernovas, deep debt, armageddon, alliances with gifts and messages, surrender, orders): 261 turns, all exact in every field compared. **The computers' reports** were not compared until later on 24 Dec 2026: the program gives a computer every report it gives a person (all but who is out and who has won, which `CheckEndGame` tells a person who opens the turn), and the remake wrote only those a computer answers. Now they are kept in play (`p.told301`, `rs.tellComputer`) and written, and the comparison sets each computer's whole list beside the original's, code and every word its text is made of: all 384 turns of 3.0.1's exact.
The faults it showed: `docs/status-301.md`, "Found by playing the same saves in both". Mac 4.0.5's comparison is below. Two more things of the file: a star's supernova figure 110 is the year it blew up; the graphs' values are signed bytes.

**DOS 2.0, done 24 Dec 2026**, with the same tool, which reads a PC's file too (private repo, `emulators/dosbox/pinned/`): 234 turns, all exact, and Windows 2.0's 236. A duel's seed is the low 16 bits of the record's +0xae. What it found: `docs/dos20-findings.md`, "Found by playing the same saves in both".

**Mac 4.0.5, done 24 Dec 2026.** `tools/save-compare-405.js`, as `tools/save-compare.js` for 3.0.1: a copy of 4.0.5 whose dice always give the same share of their range (`emulators/system75/ho-save/pinned-405/` in the private repo) saves every
year, Auto Play giving the human's orders; the remake opens each save, plays the turn with its dice pinned the same, and every field of the two files is compared (2,800 to 11,700 a turn), the reports too. **373 turns of
five games (2000 to 2700 or 2930, 4 to 7 players, dice at 0, 1/4, 1/2, 3/4 and the top) are all exact**, and so are 372 players' years of technology standings in the graph. The comment at the top of the tool lists the few bytes not
compared. What it found is in `docs/status-mac405.md`, "Found by playing the same saves in both".

**(5.0.5's, the Palm's, iOS's and Android's computers' reports: kept and written too since 24 Dec 2026, `docs/status-505.md`, item 32.)**

**4.0.5's and 4.0.1's computers' reports, later on 24 Dec 2026.** The comparison looked only at those a computer answers, and so hid that the remake wrote no others; the programs give a computer all a person gets, as 3.0.1 does. They are kept
(`p.told301`, `rs.tellComputer`), written and compared whole now, in order, in all eight sets of the 4.0 games (1,087 turns, all exact: `node tools/save-turns.js 405 win405 mac401 405p win405p mac401p 405o 405n`). Two faults came out, which a person's list had too:

- **the order of the alliances' reports:** `ConformPlayerAlliances` (@c2ce4; Windows FUN_0043625c; 3.0.1 @a2f76, +0x2f4) goes through the others by the galaxy's +0x318, the order dealt once a game, and so does the news of the armageddon switches; the remake went by number;
- **Windows' "Your %s can no longer reach %s."** (0x3fd): Windows' list of the reports with words in them (FUN_00486803) leaves it out, so its words are in the file as a C string with the first 16 letters swapped two by two. Read and written that way now
  (`js/ho4-save.js` `lost1021`); the remake read it wrong before. One kept turn has it.

A game the remake kept before this, its turn played without these reports, is written with the answered ones alone, as before.

**Windows 95 4.0.5, done 24 Dec 2026**, the same way in DOSBox-X (`emulators/win95/pinned-405/`): **289 turns of five games (2000 to 2700, 2700, 2500, 2490 and 2500, dice at 0, 1/4, 1/2, 3/4 and the top), all exact.** They showed two faults
(`docs/status-mac405.md`, the last W's): new ships joining a fleet on its way, and the numbers inside the computers' short messages. A sixth game with its real dice, 2000 to 2440: all 48 battles, fought again from their seeds, end as Windows has them, and
its two files are written back byte for byte. All five were begun by the remake; ~~a game begun by Windows itself was only opened and played on (22-24 Dec), not compared this way~~ a game begun by Windows itself is compared too (24 Dec 2026): 2000 to 2500, 50 turns, all exact (`win405o`).

**Mac 4.0.1, done 24 Dec 2026** (`emulators/system75/ho-save/pinned-401/`): **240 turns of four games, 2300 to 2900, dice at 0, 1/4, 3/4 and the top, all exact**, begun by the remake. They showed 4.0.1's own rule for a Dreadnought's route and three faults of the
remake's in every 4.0.5 (a computer's surrender, the news of who is out, the dead stars of the map shown at the end). Compared on a black and white screen, where the program doesn't show Peter's and Howard's planets.

**Several people, and passwords, done 24 Dec 2026** (private repo, `audit/mac-3.0.1/people-2026-12-24/`, `audit/mac-4.0.5/people-2026-12-24/`; how, `emulators/system75/ho-save/people/`):

- **3.0.1: 85 turns of four games, 4.0.5: 57 turns of four games, all exact**, every person's reports compared. Two in each are long (three or five people, from 2010, 2300 or 2320 on); in one the last two standing are allied and win; in one a person gives up every colony and fleet and is out.
- **Passwords:** both programs opened the remake's files, refused a wrong password and took the right one. Games begun in the programs themselves by two people with passwords come back byte for byte, and the passwords are still there after a turn played here. ~~The remake doesn't ask for them.~~ It does since 24 Dec 2026: next.
- **Found and fixed:** who is out was told twice once such a file was read again (the program tells it as each person opens the turn, player +0x58; the remake as the turn ends, so its file now says it has been told); a computer's colony ship told to stay keeps its last route's turns (fleet +0x18, `GiveFleetPath`; when a person cancels a route the remake still writes 0).
- ~~Not tried: a password changed in the programs' Preferences; Windows 4.0.5 and Mac 4.0.1 with several people; the programs' own games of several people turn by turn~~ **all done 24 Dec 2026**: Windows 23 turns (`win405p`), Mac 4.0.1 50 (`mac401p`), a game of two people begun in 3.0.1 itself 23 (`301o`) and one begun in 4.0.5 itself 23 (`405o`), all exact; Preferences, below. ~~Not tried yet: several Macs on a network~~ **done 24 Dec 2026**: one game on two Macs, 3.0.1 15 turns (`301n`) and 4.0.5 32 (`405n`), all exact. 4.0.5 tells who is connected by range locks held on the file (two bytes at 0x410 + 2n for person n, `AcquireSemaphore` @14497a; without locks: "Sorry, but the game is in the process of being updated to the next turn. Try again in a minute."); 3.0.1 has no locks. Whoever has ended the turn has year + 1 at +0x84 + 10i, which the remake reads and writes. Each Mac draws its own person's planet pictures, the one that plays the turn (the last to end it) the computers'. ~~Not tried: Windows 4.0.5 on a network, and a Mac and a PC in one game; a longer game of three people in Windows 4.0.5~~ **done 24 Dec 2026**: three people from 2000 to 2360, 36 turns (`win405q`); the network, below.
- Two things the Windows game showed, in our writer, both fixed: who is out (mailbox +0x164) is the one number Windows doesn't turn round (`FUN_00478882`); and Windows puts a string's length first only when its first letter is from "0" up to the last of plain ASCII and the string and its end fit in the field (`FUN_0042fc82`, for the names of people, stars, ship types and the galaxy, passwords and messages). The others it leaves as C strings: a name that starts with an accented letter or a sign.
- One 3.0.1 game stops in 2610 in the original: with that pinned roll a radical discovery is always a bonus its player already has, and `DoSomethingRadical` @a5d4e rolls for ever. That is the pinned dice's doing.

**Who is playing** (24 Dec 2026; Jake: "If the original asked, ours should ask"). "Please Identify Yourself" comes when the original brought it, with a name and a password; with modern conveniences on, nobody is asked and the remake's own "Pass the computer to…" page stands in its place.

| | asked | a wrong password | a name nobody has |
|---|---|---|---|
| 3.0.1 (`RegisterOrCreatePlayer` @121c20) | before 2001, or with several people | the standard alert; capitals and accents don't count | ALRT 3060 from 2001; before, one more person may join (the remake says that its people are chosen in New Game) |
| Mac 4.0.5 (`JoinCurrentGame` @143b32, `CheckPassword` @1440d4) | before the game starts, or with several people | line 1; capitals and accents don't count | ALRT 3080, then line 35: another person must be connected to take over for a computer, so on one computer never |
| Windows 4.0.5 (`FUN_0047537d`, `FUN_00483770`) | the same | string 501 in dialog 360, the planet; letter for letter (`_strcmp`) | dialog 390, then the same in dialog 360 |
| Mac 2.0.1 (`RegisterOrCreatePlayer` @101916, `CheckPassword` @101bb8) | before 2001, or with several people | ALRT 3010; capitals and accents don't count | ALRT 3060 from 2001; before, as 3.0.1 |
| DOS and Windows 2.0 (`FUN_1050_1d08`, `FUN_1050_1dde`) | the same | the mascot's alert; capitals don't count, accents do (ANSIUPPER) | the same alert with its own words |
| Mac 1.2 (@1016c2, `DoPasswordDlg` @101778) | never when a game is opened; a new galaxy asks one name and no password | | |
| 5.0.5 | never (its password is hidden) | | |

No name: "Please enter your name and an optional password…" (Windows: a message box, without the full stop). A computer's name: the wrong password's line. 3.0.1 greets whoever joins with the password Joshua (ALRT 3180; seen 24 Dec 2026). **Seen in the running Windows 4.0.5 and Mac 4.0.1** (24 Dec 2026): each of these but Joshua's; the password's letters show as they are typed (no version hides them: no ES_PASSWORD in Windows, nothing in the Macs' `DoPasswordDlg`); after an alert the box comes back with the name and an empty password; "take over for a computer?" has OK for its default in 4.0.1 and Windows, "No, thanks." in Mac 4.0.5 (its item 1). The people may log in in any order; who has ended the turn may look, and nothing they
change is kept. **Preferences** (tried in the running programs, 24 Dec 2026): Mac 4.0.5 changes the password, 7 letters at most; Windows 4.0.5 changes it too, but takes 8 letters where its login takes 7, so a password of 8 locks its owner out of the game (seen; the patch's Preferences takes 7, fix `longPassword`); 3.0.1 shows it and lets a new one be typed, 8 letters at most, but OK never stores it (`doPreferencesDialog` @1443f6; the patch does, fix `prefsPassword`). The passwords are read from the originals' files and written to them (3.0.1 header +0x160 + 9i; 4.0.5 name + 12, **twice**: in the mailbox header at +0x1de + 24i, which the login reads, and in the galaxy's header at +0x10 + 24i, which Preferences shows and at OK writes over the first. Until 24 Dec 2026 the remake wrote only the first, so Preferences in the original showed an empty password and OK wiped it). `rs.login` holds the rule; `askWho` in `js/skins/classic/ui.js` asks; the skins draw the box (`identifyMac`, `identifyDlg`; a skin
without one gets a plain one). Check: `node tools/login-check.js`. The Amiga has no `login` yet (job 4).

**2.0's** (24 Dec 2026): the name takes 15 letters (Windows' field what fits in it, 28 of the alphabet; the remake's 15), the password 8. The box opens empty and comes back empty after an alert, which stands alone, the box gone behind it. DOS and Windows dim OK until a name is typed and have Info…, which shows Game Info and puts the name picked there in the field (DOS opens with the first person picked, Windows with nobody); Mac 2.0.1's OK without a name is Cancel, and its Join window opens with the skill and sex last chosen. The passwords are at +0x156 + 9i of the header in all four, read and written; a file the remake wrote with a password was opened in the running DOS 2.0 and Windows 2.0: a wrong password refused, the right one, in small letters, let in (captures: private repo, `audit/dos-2.0.1/login-2026-12-24/`, `audit/win-2.0/login-2026-12-24/`). Mac 2.0.1 from its code and Jake's shots 007 and 008 of its two windows; its login was not run. **Kept different:** in the year 2000 one more person could join from the box, and here the people are New Game's; behind the Windows box the remake's screen is black, not the empty main window.

**Seen in the running 2.0.1** (24 Dec 2026, `audit/mac-2.0.1/login-2026-12-24/`): each row of its line above. A computer's name gets the wrong password's words; OK without a name goes back to the desktop, the program still open; "ROVER" and "SECRET" let in Rover, whose password is
"secret"; the letters show as they are typed; the box comes back empty; the name takes 15 letters, the password 8.

**The computers' reports (24 Dec 2026).** `AddNewMessage` (Mac 2.0.1 @130fba, 1.2 @131052, the Amiga's `FUN_0010e2d8`) takes any player's record, so a computer's list grows as a person's does. The remake
sent computers none, and its files left their lists as they were when opened; the comparisons looked at the people's words only, so "exact in every field" was said without those lists. Now a ruleset with `computerReports`
(1.0, 1.2, 2.0.1, DOS and Windows, the Amiga) keeps them for every player (nothing shows a computer's), the readers and writers take them, and `tools/save-compare-20.js` and `tools/save-compare-amiga.js` compare **every
record of every player's list**: its code, its two numbers, and the text or the first three words after them, those left over from an older report included. All 811 turns of 1.2F, 2.0.1, DOS and Windows 2.0 are exact, and the Amiga's
17 too. A battle's number is compared as which fight it was, since the Mac draws it at random; who is out and who has won are left out where the original hadn't told the person yet (it does as the
turn is opened). It found, in the remake:
- reports 1009 and 1035 (a colony destroyed, an attack held off) lacked two words of their record, the ships lost and the battle (`MakeResultMessages` @d285e), and a meteor's 1009 was given a word where the program leaves what was there;
- on the Mac, what an older report left behind a new one was written in the wrong shape (a Pascal text read as words);
- 1.2, 2.0.1, DOS, the Amiga: a computer's fleet sent by a colony's route that it can't fly itself stays with report 1023, "can no longer reach", which wasn't there; and that report now stands among the arrivals in the order the fleets move, for people too;
- ships in a changed file at a star their player hasn't explored: the report that they explored it (`ExploreStar` @a32d8);
- a computer's fleets marked for scrapping in a changed file went after its ship types, not before;
- 2.0.1: the name a meteor's report gives was looked up by the remake's number of a player, not the file's.
**Written by the remake and opened in the programs** (24 Dec 2026): files with those reports in them, a big colony in debt too, open and play on in 1.2F (2 turns), 2.0.1 (as above) and Windows 2.0 (1), all exact; in DOS 2.0 (2 turns, exact but for "You are spending money on shipbuilding
at …", which was turned off in that DOS, a setting that isn't in the game's file); and in the Amiga's 2.1 (1 turn, its dice free: the colony comes out at 16,182 people, the remake's at 16,181).

~~Not tried: the written files opened in the originals again since the change~~ **done 24 Dec 2026**: a game of 2400 written by the remake, with the computers' whole reports, opened and played on for six turns in each of 3.0.1, 4.0.1, Mac 4.0.5 and Windows 4.0.5, all exact (`301w`, `mac401w`, `405w`, `win405w`). `301w` also has three
games with their alliances changed by hand in the file; `Cross`, everybody allied across, is the turn that tells 3.0.1's two orders of reports apart: exact in the order dealt at the start, wrong by number.

**Windows 4.0.5 on a network** (24 Dec 2026, `win405n`, 54 turns, all exact). The PC locks the same two bytes at 0x410 + 2n as the Mac, 0x406 while someone joins or the turn is worked out, 0x408 while the login box is open ("Sorry, someone else is trying to get in to the game. Try again shortly.").
- Several copies of the program on one PC, 2000 to 2500: 50 turns (`rna`, `rnb`: two people there from 2130).
- Two emulated PCs (Windows 95's own network client) and a Samba server: one turn of three people (`lan`).
- **Those two PCs and a Mac in one game**: three turns (`mix`, `mixb`), and a fourth not finished in the file. **The machine that writes the turn has worked it out by its own rules** (every machine works it out: below): 2000's and 2020's, the Mac's work, are exact by Mac 4.0.5's rules and not by Windows' (the computers' names for their ships, planet pictures); 2010's is exact by either; the fourth, a PC's, is exact
  by Windows' and not by the Mac's, but for Abe's own record, which was never written. (Its orders' file was caught part way through the update; two computers' records were put back from the year as it opened.) `save-compare-405.js --rules=mac405` or `405` says which.
- ~~Not settled: on that network the PCs stop with an alert that has no words, and the program sometimes ends itself~~ **settled 25 Dec 2026: the server's fault, and three small ones of the program's.**
  - **The server.** Windows 95 packs "unlock these bytes" and the next lock, read or write into one request (two LOCKING_ANDX commands, one after the other). Samba 4.19.5 carries out the first and answers "chain ends" (`reply_lockingX`, `reply_lockingx_done` in its `smb1_reply.c`; seen on the wire), so the PC holds a lock that was never made. The unlock is then refused.
    With a go-between that sends such a bundle one command at a time (the private repo's `emulators/win95/network-405/unchain.py`), the alert and the crash are gone: none in the two games below. A Windows server of the time wasn't tried. Why the PC's next read of the header then came back empty, which is what raised the alert, wasn't followed into Windows 95 itself.
  - **The alert has no words** because the program asks for string 3000 as the pattern of its disk errors (`FUN_0043fc80`) and has no string 3000: every disk error shown through it is empty.
  - **"abnormal program termination"**: nothing catches the error when an unlock is refused (`FUN_00475b00`, called by `FUN_00473550`).
  - The box for a battle's report that can't be written asks for string 5, "Could not write battle summary to disk.", where 505, about a game already updated, seems meant (`FUN_00480cec`): read only.
- **Windows' Shields 20 has no name** (its string is empty), so the report reads "You now have  Shield Technology (20)."; the writer didn't know it and left it out of the file until 25 Dec 2026.
- **A Mac and two PCs in one game for as long as one likes** (25 Dec 2026, `win405m`, 74 turns, every field exact): 2000 to 2270 and 2000 to 2490, Zoe and Abe on two emulated PCs, Kit on an emulated Mac, two or three computers, every roll pinned.
  - **Every machine works out the whole turn itself**, from the same seed, and none reads a computer player back from the file (`HandleTurnDoneEvent` @143082, `GetAnyInfoFromClientINeed` @14179c, `CheckAllInNewYear` @1433e0, which even checks that their seeds agree); the first to get the lock writes. So "the machine that works out the turn", above, is the one that wrote it.
    The Mac's lists of ships' names are longer than Windows', so the computers' ships have other names on each, and the names in the file go to and fro with who wrote last. Now and then the order of a computer's fleets differs too; nothing else did. The dice were pinned: whether the Mac's and Windows' few differences of rules ever pull such a game apart with real dice wasn't tried.
  - Each person's own list of planets is written by their own machine: a planet somebody else has found is picture 1402 on a Mac and 2020 on a PC. `save-compare-405.js --at=Zoe@405+Abe@405+Kit@mac405` knows all this and says who wrote each turn; `--day=25`, for the pictures of 25 December.
  - A dead player's mark in the header (0x164) is the one word Windows doesn't turn to the Mac's order (`FUN_00474d9e`), so a PC's mark isn't seen by a Mac, nor a Mac's by a PC; each then makes its own.
  - The names behind the end of a player's list of types, which decide what a new type can't be called (`p.oldNames`), are read from a file and, since 25 Dec 2026, written too (`js/ho4-save.js`, and 3.0.1's `js/ho3-save.js`): without them a computer's next ship could get another name than in the original. The 74 turns above are exact with the remake's own files in between, 47 without.
  - **A trap in the original:** File > Save is allowed as soon as one's own machine has worked the year out. Saved before a slower machine has done so, that machine never does, and the game hangs (met with a patch that saved by itself; the program waits for everybody). A box left open on one machine keeps the others waiting too, only until it is answered. **Since 25 Dec 2026** the remake knows such a file when it is opened, says what happened and offers the patch's way out (`earlySave`; `early` and `unstick` in `js/ho4-save.js`): several people, the galaxy's year past the header's (+0x5a), and somebody still in whose record (+0x84 + 10i) is from before it. Of the 4.0.x files kept here only the hung one and one caught half-way through a year (`network-2026-12-24`, `now-2040`) are like that. The hung file, mended, was put back on the three emulated machines (two PCs, a Mac): the originals took it and played it on from 2280 to 2310, and all three turns are the remake's in every field (private repo `audit/win-4.0.5/network-mac-2026-12-25/mended.tar.xz`).

**Found by it:** in the files the remake wrote, a player's own star in their view of the map went by the star itself, not by their record of it. They differ for someone who joined as the game began: their record holds the home they asked for (1.75 G), not the star they got, until a turn is played. Mended in 3.0.1's and 4.0.5's writers. A Windows game whose
players haven't all joined holds no records for them; the remake now says that instead of failing.

**Run them all again after any change to the rules, the engine or the save readers: `node tools/save-turns.js`** (24 Dec 2026; `12`, `mac20`, `301`, `405`, `win405`, `mac401`, `301p`, `405p`, `mac401p`, `win405p`, `301o`, `405o`, `301n`, `405n`, `301w`, `405w`, `mac401w`, `win405w`, `win405o`, `win405q`, `win405n`, `dos`, `win20`, `505`, `505o`, `505p`, `505s`, `405s`, `win405s` or `palm` for one of them; the p's are those of several people, the o's the originals' own games, the n's a network's, the w's played on from files the remake wrote, win405q three people, 505o a person's orders, 505p several people's, 505s 4.0.5's games gone on by 5.0.5's rules, 405s the other way). It unpacks the kept saves and plays all 2,996 turns, four games at a
time, in about a minute, and says which field of which turn differs. A new version's saves are a line in its `SETS`. The originals' files are in the private repo (`audit/mac-1.2F/pinned-2026-12-23/saves.tar.xz`, `audit/mac-2.0.1/pinned-2026-12-24/saves.tar.xz`, `audit/mac-3.0.1/pinned-2026-12-23/saves.tar.xz`, `audit/mac-4.0.5/pinned-2026-12-24/saves.tar.xz`).

## Open

- Split's computers' done-years (3 under Play by mail): the program writes them from memory, set on entering the game. The remake
  writes the file's. Nothing reads them.

- ~~Windows 95 4.0.5's saved games: neither read nor written~~ done 24 Dec 2026 ("Windows 95 4.0.5", above).
- ~~Whether the Mac's and Windows' 4.0.5 open each other's galaxy files~~ tried 24 Dec 2026: yes, without their Histories ("The two 4.0.5s open each other's games", above).
- ~~A PC file the remake writes, tried in DOS 2.0 (DOSBox)~~ done 23 Dec 2026 with `js/ho2-write.js` ("There and back", above), which writes the PC's files now; this module's own PC file is still untried. DOS's own file written back as a PC file still differs:
  - leftover memory in the empty colony slots, unexplored views and unused player entries;
  - one view's icon (1500 against 1010).
- ~~The fleets' +0x18 on a fleet at a star: what it means.~~ **Read 24 Dec 2026:** the computer player's used-fleet mark
  (`MarkUsedFleets`: Windows `FUN_1020_54df`, called from the planner `FUN_1020_0000` before the routines that use it; the English
  2.1's `FUN_0011819a`, the same). Each plan sets it afresh: 1 for a fleet in flight or with a destination, 0 for the rest; then
  `FUN_1020_44d5` and `FUN_1020_4582` set it on a fleet they send or mark for scrapping, and `FUN_1020_2f9d` (`MineMetal`) passes
  over a marked fleet. Nothing reads it across turns, so a file holds the last plan's leftovers (1 on some fleets at a star). The
  remake keeps it as read for the round trip; its computers use their own mark (`C.used` in `js/ai-12.js`, built the same way).
- The joined file (4 above) tried in the original.
- ~~The colony room that the Amiga refused (2 above): why.~~ A room above the count opens (24 Dec 2026, below). **Narrowed 24 Dec 2026** from the English 2.1's code: the loader reads
  a player record as one block of the length its header gives (`FUN_0010a7d0` → `FUN_0010b9e4`) and deciphers it by that length
  (`FUN_0010a990`); nothing compares the colony count with the room. The room is used only when the program converts a PC record
  itself (`FUN_0010b46c` → `FUN_0010b35a`, which walks that many slots from +0xef2). So the count of 7 can't be what was refused;
  what DOS left in its unused seventh slot (leftover memory, as in its other empty slots) is the likely cause, not proved. The rule
  in use (the room as the count unless the file is from the same platform) stands. **Tried 24 Dec 2026** (FS-UAE, the English 2.1):
  MilkyWay at 2460 with player 2's room made 7 for 6 colonies, the seventh slot all zeros (private repo
  `audit/game-files-20/MWA7.HO!`), opened as "Player 2 in MilkyWay at 2460" and ran Do Turn to 2470; the program saved it with room 7
  and 7 colonies, the new one in the spare slot (`MWA7-2470-played-by-the-2.1.HO!`, `mwa7-2470-on-the-2.1.png`). So a room above
  the count is no fault. DOS's own seventh slot is all zeros too, and the writer fills unused room with zeros, so the file refused on
  23 Dec most likely had the same; it was not kept (the kept `MWA1.HO!` has room 6), and what made the 2.1 refuse it is not known.
  Either rule gives a file the 2.1 opens; the writer keeps its own.
- ~~Reports into the remake's inbox~~ read, and the battles, 23 Dec 2026 (above). ~~Multi-star paths written out; what is known of
  other players~~: both settled 23 Dec 2026 ("Not carried yet" and 6 above).
- ~~Written out after the remake has played a turn: the file keeps the reports it was read with. A remake report holds only its text, so
  writing the remake's own would mean reading each text back into the program's code.~~ **Done 24 Dec 2026** (`js/gamefile20.js`
  `reportsAfter`): a person's list is the file's reports as they were, then the turn's, each read back from its text into the Amiga's
  record (as `js/ho2-write.js` recordOf does a PC's, the codes less 1000) and added as AddReport adds it (the 2.0's FUN_0010e2d8: at 50
  the last 40 move down; 0x2a bytes to +8, else the bytes already there). A fleet's words are the Amiga's own (FUN_00117ac4: "Ein"/"One",
  the class word singular), the year report's long at +4 only in English (the 2.1's; the 2.0 writes the word alone), and report 35 the
  three words MakeResultMessages leaves on its stack (the attacker, 0, the battle). With dice pinned every report record of DEMARS's 9
  turns and AUTO's 8 agrees with the original's (`tools/save-compare-amiga.js` compares them). Not tried: the English 2.1's lists
  (no pinned saves of it). ~~Open: a computer's list stays as the file had it~~ done 24 Dec 2026: every player's list, below
  ("The computers' reports"). ~~Its battles~~ written 24 Dec 2026 for a duel
  fought from a seed with the Amiga's generator ("Comparing games exactly", the Amiga); ~~in play that waits on `duelSeed: 'amiga'` in `js/rules-amiga.js` (rules-dos can do it since 24 Dec 2026)~~ set 24 Dec 2026.
- ~~The money gap of $3,915 in one turn~~ found 24 Dec 2026 with fixed dice: the Amiga truncates the logarithm in the income ("Comparing
  games exactly", the Amiga); the fix is in rules-dos's `incomeU`, given to Jake for job 3. The shields level: not seen yet in the fixed-dice turns.

## The names scrapped types leave (25 Dec 2026)

`ScrapFleetsAndTypes` closes the list of types up over a scrapped one, so the last record stays behind the list, name and all. `MaintainShipTypes` counts a new type before it names it, and
`GiveTypeCoolName` looks through as many names as are counted: the one its own place still holds counts as taken, and costs another roll. So a computer's new ship can't get that name, and every roll after it in the turn shifts.
Read in Mac 1.2F (@93cdc, @9457e, the block move @a1386) and 2.0.1 (the same, @a137a), Windows 2.0 (`FUN_1020_4019`, `FUN_1020_4711`), DOS 2.0 (the count goes up before `FUN_9000_ca68`, its namer) and the Amiga. A person's own type is named before it is counted, so it doesn't look there.

In the remake: `leaveName` (`js/engine.js`), `maintainShipTypes` (`js/ai-12.js`), `rs.leftNames`; 1.0, 1.2, 2.0.1, DOS and Windows 2.0 have it, and the Amiga since 25 Dec 2026 (`js/rules-amiga.js`; checked in the German 2.0's own code, `FUN_0011aa10` and `FUN_00116724`; `js/gamefile20.js` reads and writes the names behind the list: the Amiga's two pinned games still exact, 9 and 8 turns with `--lang=de`, though neither scraps a type, so the Amiga's half is from the code alone). 3.0.1 and 4.0.5 don't get the flag (they keep their own, `js/rules-301.js` and `js/rules-405.js`); their digests are
unchanged. The names are read from the file and written back.

**Checked:** in the 920 kept turns of 1.2F, 2.0.1, DOS and Windows 2.0, every player's names behind the list after the turn are the original's (510 lists that changed in the turn, 2,095 that stayed, none different). **Not seen running:** the extra roll itself. Those games have
their dice pinned to one number, so a second roll gives the same name; that half is from the code alone. In 36 games of the remake's own, about 7 new types in 10 had a name behind them, so it matters. A type of the same make as a live one never came up there (0 of 2,334).
