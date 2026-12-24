# Questions for Delta Tao

> **Closed, 14 Dec 2026 (Jake): no answers are expected from Delta Tao.** Kept as the record of what the code could not
> settle and what the remake chose; each entry's "For now" is what the remake does. Not a to-do list.

Jake's web remake of Spaceward Ho! plays each release of the game by its own rules, read
from the original programs, so almost every question has been answered by the code
itself. This page is what's left: a few things the code can't tell us, the parts not
built yet, the choices the remake made, and a short list of small slips with an optional
fix. Any answer helps, even "I don't remember". Thank you!

## The versions

- **Android**: Spaceward Ho! 1.2.8 for Android (2015), the iOS game built for Android.
- **iOS**: Spaceward Ho! 1.2.9 for iPhone and iPad (2017), a port of 5.0.
- **Palm**: Spaceward Ho! 5 for Palm OS, version 1.0.4 (2003, by MobileFreon), a port of 5.0.
- **5.0.5**: the Mac version 5.0.5 (2003).
- **4.0.5**: Windows 95 4.0.5 (1996), and the Mac 4.0.5 built from the same code.
- **3.0.1**: the Mac version 3.0.1 (1993).
- **2.0**: DOS / Windows 3.1 2.0 (1993), and its Mac edition 2.0.1 (1992).
- **1.2**: the French Mac version 1.2F (1992), a pre-release of 2.0.

---

## 1. Open questions

Things the code and the files can't decide for us. Each says what the remake does for now,
and what was searched. Every file of every version was gone through again in October 2026
(`docs/source-inventory.md`); what that answered has moved out of this list.

### Every version

- **Were there other translations?** We know of French (Mac 1.2F, and the iOS and Android
  ports), German (the Amiga 2.0, and a German DOS 2.0) and Turkish (iOS and Android). Were
  there others, such as Japanese or Spanish, for any version? For now: the remake will
  offer only the translations we have, each with the version it came with. Searched: the
  string resources of every program we have (no other language in any).

### Android

- **When the first Android release came out**, and which face the game's "Arial" was drawn in on a device (Droid Sans or Roboto). For now: 2015, the build's date, and Roboto. Searched: the APK's manifest (its version code is the build's time, 16 February 2015) and Apportable's fonts folder (four fallback faces for other scripts, no Latin face).

### 4.0.5 (Windows and Mac)

- **Do stars ever turn red?** Red stars need an option bit that the New Game window never
  sets; the rest of the options word comes from memory that is never cleared, so it is
  luck whether novas happen. For now: novas on, as in 3.0.1. Searched: both programs' New
  Game dialogs (Windows dialog 111, the Mac's DITL 6080: no novas switch) and their
  "Default Setup" (`Stup` 1000).
- **A Radical level before the first deal.** Before the first hand is dealt (2010), a
  Radical level draws a card at random, but then acts on the loop counter instead of the
  draw. For now: the draw is used. (A question of intent: the code is plain.)
- **A hand that runs out on a design card.** When a decoy, Biological or free-design card
  can't be played (too many designs) and no card is left, the deal loops forever. For
  now: that discovery is lost. (Intent.)
- **The Biologicals' retire mark.** The computers' retire table has no entry for
  Biologicals, so the code reads one past its end and gets the Scouts' redesign mark
  (30). Was a mark of their own meant? For now: 30, as the code reads it. (Intent.)
- **The Master Point List's picture (Windows).** For 50,000 to 499,999 points it asks
  for bitmap 0x7c, which isn't in SPACEHO.EXE, so nothing is drawn (the Mac shows the
  computer faces). Which picture was meant? For now: none, as released. Searched again:
  its 684 bitmaps have 123 and 125 but no 124.
- **The auto play settings before the first auto play turn.** The Config window's ranges
  and directions are now known (aggressiveness 0-10, colonies defended 0-100 with Dig In
  at the right: dialog 380, `FUN_00408f3b`; the Mac's CNTL 4021-4022), but not what it
  shows for a human who has never been on auto play. For now: the auto play player's own
  values.

### 2.0 (and 1.2)

- **The bars' zero lock.** 2.0's manual says "When you've finished terraforming or mining a
  planet, the appropriate bar will automatically go to zero and won't let you play with it
  any more" (`WINHO.WRI`, the Windows 2.0 manual, "The Bar Charts"; the DOS manual the
  same), but 2.0's and 1.2's code never lock a bar, and 3.0.1's does. Was the lock meant
  for 2.0 and left out? For now: each version as its code does it.

### 1.2

- **The colour pictures.** 1.2F kept its colour pictures in a separate file, "TheHo F
  CPicts", which wasn't in our copy. If it survives anywhere, we'd love to see it. For
  now: black and white. Searched: the 1.2 folder holds only the program, its icon and the
  saved galaxy "Voie Lactée".

---

## 2. Unfinished

Windows, commands and pictures of the originals that the remake hasn't built yet. Everything
once queued here is built (the last piece, 4.0.5's Mac floating windows, in October 2026).

- **The System 7 file boxes (Mac 2.0.1 to 4.0.5).** After New Game the programs ask "File name of new galaxy:" in the standard
  Save box, and Open uses the standard Open box (Jake's 3.0.1 shots 004, 010, 164). The remake names the galaxy in New Game and
  saves by itself, in every Mac skin (File > Save keeps a copy that Open lists, 7 Dec: Jake, "why not allow people to save on the fly?"). Building them (the folder pop-up, the list, Eject, Desktop, New folder, the name, Save / Open)
  would add a step to starting a game, as the Amiga's file requester does: Jake's decision (asked 23 Nov 2026).

(The remake's own work, such as the translations, is in `docs/roadmap.md`.)

---

## 3. Remake's choices

Where a browser can't do what the original did, or the remake had to pick.

### Every version

- **After a win** (24 Dec 2026, Jake: "Match the originals"). Read in every program: the winners and the year are stored once, the win
  is told once, and nothing stops the next turn or takes the End Turn button away. Until then the remake stopped at the win with a card of its
  own. Now a won game goes on (`playOn`, js/engine.js), with no card:
  - Mac 1.2, DOS and Windows 2.0, Mac 2.0.1, Amiga: nothing more is said (`CheckEndGame @100702`, `@10070c`, `FUN_1050_09e3`).
  - Mac 3.0.1, Mac and Windows 4.0.5: a winner who ended the turn without his You Won window and star gets them when the next turn opens
    (`@12085a`, `@e0280`, `FUN_0047fd97`).
  - Mac 5.0.5, Palm, iOS and Android: he gets the win's report again every year until its window has been shown (`FUN_1007acf0`,
    `FUN_000586fc`, `FUN_10002dca8`; Android's own, read 24 Dec 2026: `FUN_001cc904`, the flag +0xa7, and no gate in `-[SimpleServer endTurn]` 0x1e7b88).
  - The turn time limit stops counting for good (4.0.5 `@111944`, `FUN_00415220`; 5.0.5 `FUN_10066260`).
  - When every human is out the computers play on too, in every version (nothing in these routines ends the game). The Mac 1.0 rules
    follow 1.2's.
  - The remake's own: an **online game still ends at its win** (its card is closed for everyone), and so do the AI rules' games.
    Points, ranks and the Hall count a win once.

- **One game per browser**, saved automatically after every move; no game files.
- **Hot seat instead of network play**: as many people as the version let join (1.2: 19; 2.0, 3.0.1 and 4.0.5: 20; the
  others 8; 12 Dec 2026) take turns on one computer, with
  a cover screen between turns and no passwords.
- **Its own random numbers**, so a game can't be replayed move for move against an original.
- **Browser storage** for the Halls of Fame, master points, ranks, Game Center records
  and the star names winners keep, one set per version; 1.2's and 2.0's names file too
  (the humans' names and design names the computers draw from).
- **The 1.2 and 2.0 Options menu** (battle speed, fully animated battles, Show Event
  Messages, Review Announced Battles, 2.0's polling time) is in Preferences, in the
  version's words. The battle speed's 10 to 60 ticks a shot scale the remake's own pace
  (30, the default, is the remake's pace); the polling time is kept but nothing polls,
  as there are no players on other machines; with event messages off the reports are in
  a Report Window list (Galaxy menu).
- **Modern conveniences** (automatic routes, the map following the news, battle speed,
  written battle reports) can be switched on or off; they never add or remove commands.
- **A black-and-white skin is a black-and-white screen**: Mac 3.0.1 and 4.0.5 told a player
  whose colour-capable Mac was set to black and white, in a random year, that their
  scientists had found how to turn the monitor to colour. The remake sends it on the
  black-and-white skins (3.0.1's year comes from the game's seed).
- **An optional patch** for the slips in section 4, chosen at New Game; it is not an
  official release.
- **Touch follows iOS 1.2.9** in every version and skin: pinch, pan, tap, double tap,
  dragging fleets out of the list.
- **Phone or tablet**: a screen whose short side is 600 points or more counts as a tablet
  (iOS asked the device; a browser can't).
- ~~**Dragging a budget bar** shares out once, from where the drag began~~ (14 Dec 2026: it
  now shares out at every move of the mouse, as every original does).
- **When every human is out**, the game ends (with no winner if nobody is left); 1.2 to
  3.0.1 played on with only computers.
- **The computers plan before anyone's money is spent**, and fleets move after; 3.0.1 on
  did each player in turn. The plans come out the same but for rare cases.
- **Replays**: the last 60 battles are kept (the originals kept them 500 years).
- **The bar scale switch** (1.2 to 3.0.1) is a click on the Budget heading, remembered
  per version in the browser.
- **The battle window**: groups two to a row, and each column headed with its side's name
  where the version wrote no owner on a group.
- **Sounds** are the skin's; the Mac's system beep is a short tone.
- **No anti-cheat checksum**, so "%s is cheating" never appears.

### Android

- Master points are one number in the browser, with no games-won count, achievements or leaderboards.
- Saved Games offers Download where the app e-mailed one game, as iOS (below).
- The Back key is Escape. A tablet is a window 600 pixels or more on its short side (the app asked for a screen of 5.9 inches or more).
- The Android 4 (Holo) and Fire OS looks are guesses: we had no screenshots of the game on either.

### iOS

- Which five named stars go into a galaxy is drawn from the game's seed.
- **Saved games** are slots in the browser, one per game (its creation time), and
  **Download** takes the place of e-mailing a game: the file opens again from Saved
  Games' "Open a game file…". The help page and Game Center's windows are screens
  over the page, in the system's look of the time; Game Center's boards list only this
  browser's player, and Today and This Week show the same as All Time.
- A double tap is two taps within 0.4 s and 30 points (iOS asked the system).
- Organize Fleets: a pinch counts past 10 %, and an emptied fleet goes at once (iOS: when
  the window closes).
- **German (the remake's)**, iOS and Android: as 5.0.5's, with the remake's lines for the
  touch hints; the help page stays English.


### Palm

- Several people may play (the Palm game had room for one).
- No demo and no registration.
- **French and Turkish (the remake's)**: iOS's for the lines the Palm shares with 5.0.5;
  the remake's for its own hints, first messages, decoy report and battle window.
  **German (the remake's)**: the German DOS 2.0's for its 2.0 lines, the remake's for the rest.


### 5.0.5 (and the Palm and iOS)

- Options locked by rank: built as the originals (Dec 2026, Jake): 5.0.5 greys them with " (Need more MPs)", the Palm lists only what is allowed; iOS and Android lock nothing, as theirs.
- The turn time limit (a network game's setting in 5.0.5) is offered when several people
  take turns, with "None" as the remake's own first choice; its countdown is written on
  the End Turn button.
- **French and Turkish (the remake's)**: iOS's official translations wherever the English
  is 5.0.5's (nearly everywhere); the remake's lines for what 5.0.5 says differently (the
  mouse's hints, the fuel alert) and for the lines iOS got wrong. **German (the
  remake's)**: the German DOS 2.0's for the lines 2.0 had, the remake's for the rest, in
  its voice. `docs/translations.md`.

- The Palm's Auto Play form (tFRM 1700) is shown as 5.0.5's Auto Play window, which has
  the same parts and adds the click-through slider.
- Played as released, though we weren't sure each was meant:
  - budget shares are used as they stand, even over 1,000 (Abundant starts at 1,050);
  - dipping into savings raises the borrowing limit;
  - a Tanker's route goes only through stars seen this year;
  - after Armageddon fizzles it tries again every turn;
  - turning Abandon off leaves the colony's share at 0 (since 3.0.1);
  - on a Spiral map the computers explore every home before 2100.

### 4.0.5

- Dip Into Savings takes a percentage of the most you may dip (4.0.5 and 3.0.1: an amount).
- Abandon is the Evacuate button, with the remake's own confirmation (3.0.1 too).
- Alliances during a step are read as they stand (4.0.5: the copy made in pass 1).
- The Hall of Fame, Hall of Shame and Master Point List are in the Game menu.
- Windows keeps its ten ranks (the Mac has eleven): it looks like a choice for that build.
- Mac: the second random generator lives in the saved game, and the Preferences' name
  lists aren't kept.
- The turn time limit's countdown shows the time left in all (this turn's, then the bank)
  in the End Turn button's black window; the original showed the bank there and this
  turn's time with the clock's hand. When time runs out the turn ends as it stands, as
  the original's own machine did; the computer plays it only for a player whose Auto Play
  is "Have computer play for me". The server's IQ 10 turn for a human who hasn't ended a
  turn in ten years (`DoOneTurn`) needs network play, so it never comes up.
- Mac: "Automatically end turn for unconnected players" is in the New Game window but
  changes nothing (no network play; its tooltip says so).
- **French, Turkish and German (the remake's)**: the official lines wherever the English is
  4.0.5's (iOS's and 1.2F's; for German the German DOS 2.0's), the remake's for the rest;
  names translated only where a list is the same English list (the Mac's ships are
  5.0.5's, two of the Windows lists 2.0's).


### 3.0.1

- Spiral and Cluster maps are laid out at the start (3.0.1: in 2010), and the computers
  still skip 2010 on them.
- Scrapping by marks has a few extra buttons, and the remake's own Unbuild for this
  turn's purchases.
- Played as released: an abandoned colony with a colony ship there is settled again at
  once.
- **From 3.0.1's "Last Minute Notes" (`docs/301-findings.md`, the table at its end)**, settled from the decompile
  (October 2026): (1) 3.0.1 dims the Galaxy menu's Alliances, Give Money/Metal, Surrender To and Send Message in the
  first year (2000; `SetMenuItems @f4492`): **built** (`rs.menuDimmed`): the four entries are dimmed in 2000, "Players and
  alliances" being the Alliances entry and "Players and history" (Compare Players) staying live with its Ally boxes off;
  the "out" and "no alliances" dimming of the same routine is not built (the remake hides those commands); (2) with 16 or
  more players the original asks for a star's name, and writes a Hall entry, every turn after you win (the "done" flag is a
  16-bit field, `CheckEndGame @12085a`, `MarkEndGameDone @121a34`): **true, reproduced 24 Dec 2026**
  (`rs.winEveryTurn`; the patch's `starOnce` stops it); (3) a computer skips, as the player it surrenders to, the one a "has just surrendered to" report
  names (`PlayerILikeBest @95f8a`): **dead code in 3.0.1 itself** (the exclusion is cleared before `ComputeStatus` runs
  and set after it), so the remake, which skips only players out, agrees. Also found: 3.0.1 asks Armageddon's two
  questions, now built (`rs.armageddonAsk`); its button words are not shown.
- **French, Turkish and German (the remake's)**: the official lines wherever the English is
  3.0.1's (iOS's, and 1.2F's or the German DOS 2.0's for its 2.0 lines: Name a Star, Fix
  Spending), the remake's for the rest (3.0.1's Name a Star rule of 2 to 7 letters, its
  battle reports' form).


### 2.0 and 1.2

- A fleet scrapped in hyperspace is reported at "star −1", read from the galaxy header
  (Mac 2.0.1 and 1.2: one byte, the 18th player slot's home star number, as a character).
  For a number below 32 the remake shows a box, the missing-character symbol. Checked
  (October 2026) in System 7.0.1's own Geneva 9 (NFNT 5415 in the System file): codes 17
  to 20 have no glyph, so QuickDraw drew the font's missing-character symbol, a 6 x 7 empty
  box, as the remake does.
- Fix Spending's steps are shown in a small window with Next (the originals used the
  message bubble). The DOS and Windows looks now use the bubble, as WINHO.EXE does.
- **The remake's own translations**, marked in the Language list: French for 2.0 (1.2F's
  French, 2.0's reports line for line, carried forward; the remake's words for four
  lines) and German for 1.2 (the German DOS 2.0's, carried back; the remake's words for
  the Options menu and the Explored Planets list's title). `docs/translations.md`.


- DOS's battle-damage shading uses the Mac's grey (its pattern wasn't identified).

---

## 4. Fixed in the remake's optional patch

The remake offers an optional fix for these small slips, which were still in each line's
last release. Please tell us if any of them was intended!

### Android

- The same as iOS: the Mac's characters show as Latin-1.

### iOS

- The Mac's characters show as Latin-1: "PowerPCª" for "PowerPC™", and "¥" in the curse.

### Palm

- Two ship pictures (the fastest engine and the strongest nose) aren't in the program, so
  those parts aren't drawn.
- Send Message doesn't count: a fourth message in a turn writes over the gifts.

### 5.0.5 (and the Palm and iOS)

- Global warming never happens: the interest shortfall is compared the wrong way round
  (4.0.5 had it right).
- Retiring old ships, the computers pass the fleet's place in the list where its Range
  belongs (since 2.0).
- The computers' colony bars overflow when one part gets over $2,147,483 (since 1.2; the
  fix covers 1.2 to 3.0.1 so far).

### 4.0.5 (Windows)

- Marking a ship type in Ship Types gives back only one of the ships ordered there.
- Past 1,000,000 master points the rank reads "%s: %s".
- The Hall of Fame shows 2026 as "126".
- The Hall of Shame's "Loser" has no colon.
- A new technology level is reported with the next level's name ("Fusion Pile" for
  Range 7).

### 3.0.1, 2.0 and 1.2

- Nothing else: their other slips were fixed in later releases.
