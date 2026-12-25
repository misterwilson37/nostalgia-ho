# Typed chat between people, in every look

> **Open since 25 Dec 2026.** Jake's decision that day: wire up what each version had; a look worn by a newer game shows that game's chat in the look's own style, as with everything else. **Step 1 is done: jobs 2, 3 and 4 can start.**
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

1. ~~**Job 1 (5.x), first: the shared part.**~~ Done 25 Dec 2026: `js/chat.js` (its head says how to use it), `rs.typedChat` in the ruleset (5.0.5's in `js/rules-original.js`; `null` for the Palm and iOS, whose rules are built on 5.0.5's), the 5.0.5 strip moved onto it, and a
   plain panel (`#hochat`) that every look without its own shows, phones too, dressed for ios, android, palm and gemini. `firestore.rules` now lets a line be 240 characters (**Jake publishes them**).
2. **Job 2 (4.0.5, 3.0.1), and first of the three:** until 4.0.5's rules have a `typedChat` (`{ max: 240, groups: false, netOnly: true, say, line }`), a 4.0.5 game has no typed chat in any look, the 5.0.5 look's strip included (it showed there before 25 Dec 2026). So: turn it on (everyone only, 240 characters, its own sounds); its real Chat Window with a typed line in mac4, mac4c and w95 (today mac4's opens Send Message instead, and w95's item is always dimmed); then mac3 and mac3c, in their own style, for 4.0.5 and 5.0.5 games.
3. ~~**Job 3 (1.0, 1.2, 2.0).** mac10, mac12, mac2, mac2c and dos, in their own style, for 4.0.5 and 5.0.5 games. Nothing for their own games: those had none.~~ Done 25 Dec 2026, `503836e4`: the plain panel dressed (`js/skins/mac12/style.css`, `js/skins/dos/style.css`, "typed chat"): the Macs' floating window
   with its dotted bar, DOS's Reports window, a Windows 3.1 window. Looked at in two sizes and on a phone, in all five languages but Spanish, with and without "Send To:" (4.0.5 has none; tried with a 5.0.5 game told so, as 4.0.5's rules hadn't theirs yet). Not tried: an online game in these looks, and Firefox or Safari.
   *Open (job 1, `js/chat.js` `place()`):* in the dos look the shut button covers the right end of a report at the map's foot: there `#msg` is as big as the map, so the panel doesn't see the report; its `.card` is the one to keep clear of.
4. ~~**Job 4 (Amiga).** amiga and amiga21, the same.~~ Done 25 Dec 2026: the plain panel dressed in `js/skins/amiga/style.css` (its end) with the program's own parts, nothing new: shut, one of its buttons; open, a window as Reports is (the cyan bar and close gadget, the grey body, the prop gadget's track and knob), "Send To:" as the cycle gadget, the line as its string gadget (kind 6), Send as its buttons. Tested: `chat-looks-check.js amiga,amiga21` (also `--phone`), the five languages, an Amiga game (none), and online in a copy of `chat-check.js --mixed` with amiga and amiga21 in two of the three browsers (17 checks ok). A 4.0.5 game gets it once job 2 turns 4.0.5's on (online only). (A note for job 3: `js/skins/dos/style.css`'s phone rules for `#hochat` aren't scoped to the DOS looks and reach every look; the Amiga's rules outweigh them.)

**How a look gets its own:** `T.ownChat = () => true` while it shows it (the plain panel then stays away), and draw from `HOCHAT` (`lines`, `shown`, `choices`, `send`) in `T.onChat` and `T.afterDraw`; `js/skins/mac5/screen.js`, "the chat strip", is the example. Or only dress the panel: `#hochat`'s
`--hc-*` colours in the skin's CSS (`js/skins/ios/style.css`, its end). Every look has the plain one meanwhile, so nobody misses a line.

Tests: `node tools/chat-looks-check.js [skin,...] [--phone] [--shots=<dir>]` (every look, two or three people on one computer; no emulators), and `node tools/chat-check.js` (three browsers online, the Firebase emulators: `docs/online.md`, "Testing"; `--mixed`: each in another look).
