# Typed chat between people, in every look

> **Open since 25 Dec 2026.** Jake's decision that day: wire up what each version had; a look worn by a newer game shows that game's chat in the look's own style, as with everything else. **Nobody but job 1 starts until step 1 is struck through.**
> When your part is done, strike it through with the date and the commit and change the version's line in `docs/STATUS.md`. When all are, this file goes to `docs/archive/`.

## What the versions had (read in the originals' code and manuals, 25 Dec 2026)

| Version | Typed chat, at once | Send Message (goes out with the turn) |
|---|---|---|
| 1.0, 1.2 | none | 1.2's as in `docs/12-findings.md` |
| 2.0 (Mac, DOS, Windows, Amiga) | none, network game or not | ready-made phrases, ten a turn (the manual: a "very simple language", so that the computers understand it too) |
| 3.0.1 | none (`MessageWinProc`, 4.0.5's module for it, isn't in the program) | ready-made phrases, ten a turn |
| 4.0.5 | **yes, new in 4.0** (its manual: "Real time chatting as well as free-form messages for private communication have been added") | phrases, and one's own words to one player |
| 5.0.5 | **yes**, the strip under the map (`docs/status-505.md`, item 38) | phrases |
| Palm, iOS, Android | none found | phrases |

**4.0.5's** (Mac): the Chat Window, `docs/405-windows.md`, "Floating windows". Return sends what was typed, up to 240 characters (`KeyInMessageWindow` @130762); it goes to **everyone**, there is no "to". `HandleSendMessageEvent` @1431dc writes it into the
game's own file, which keeps the last twenty (20 places of 0x102 bytes), and each program reads what it hasn't shown; `ReceiveMessage` @1308ae puts the name before it and looks for words that choose a sound (7006, 7007, 7010; the words are in the data at 0xefefcf on, not read yet).
The window shows only in a network game with more than one player. Windows 4.0.5 has the window and its menu item (dimmed out of a network game: shot 050) and a dialog 389 "Chat" with two edit fields; its routines aren't read yet.

## The rule

The **ruleset** says whether a game has typed chat and to whom (4.0.5: everyone; 5.0.5: everyone, allies, best buddies or one player). The **skin** only draws it. So a 1.0 to 3.0.1, Palm, iOS or Android game has none in any look, as the originals; a 5.0.5 game has it in every look, and nobody misses a line.

## The jobs

1. **Job 1 (5.x), first: the shared part.** The model (lines, who may be written to, sending, sounds) out of `js/skins/mac5/screen.js` into one shared place, with a setting in the ruleset, and a plain panel that any look without its own shows, phones too. 5.0.5's rules, and the looks mac5, palm, ios, android, classic, cozy and gemini.
   The online rules (`firestore.rules`) let a line be 191 characters; 4.0.5's need 240, so Jake publishes them again.
2. **Job 2 (4.0.5, 3.0.1).** 4.0.5's rules turn it on (everyone only, 240 characters, its own sounds); its real Chat Window with a typed line in mac4, mac4c and w95 (today mac4's opens Send Message instead, and w95's item is always dimmed); then mac3 and mac3c, in their own style, for 4.0.5 and 5.0.5 games.
3. **Job 3 (1.2, 2.0).** mac10, mac12, mac2, mac2c and dos, in their own style, for 4.0.5 and 5.0.5 games. Nothing for their own games: those had none.
4. **Job 4 (Amiga).** amiga and amiga21, the same.

Test: `node tools/chat-check.js` (three browsers, the Firebase emulators: `docs/online.md`, "Testing"), today with mac5 only.
