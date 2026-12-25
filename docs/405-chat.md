# 4.0.5's typed chat: the Chat Window, Mac and Windows

Read in both programs' code and watched in both running, 25 Dec 2026 (private repo `decompiled/mac-4.0.5/`, `decompiled/win-4.0.5/`; pictures in `audit/mac-4.0.5/chat-2026-12-25/`,
two emulated Macs in one game, and `audit/win-4.0.5/chat-2026-12-25/`; the files, long lines and sizes in `chat-files-2026-12-25/` beside each). Everything here is confirmed in the code; "seen" marks what the running program was also seen to do.
The remake's: `rs.typedChat` (`js/rules-405.js` `chat405`, `js/rules-mac405.js`), `js/skins/mac12/ui.js` `chatWin75`, `js/skins/w95/screen.js` `chatWindow`; shared part `js/chat.js`.

## The rules, both programs

- A line goes to **everyone** in the game. It shows as "You: ..." to the writer and "*name*: ..." to the others (seen). Before a game has begun it is "Player #3: ..." (who joined third; Windows: "Player 3: ...", seen) or "Anonymous: ...".
- **Return with nothing typed sends an empty line** (seen in both). A space in an empty field does nothing.
- The game's own file keeps the **last twenty** lines. Whoever opens the game later sees them, without sounds (seen in both).
- The window is hidden in a game with fewer than two people. It is open to start with, its menu item hides and shows it, and a line that comes opens it again.
- A line plays a sound only for a few words, searched for from the line's start, capitals as written; the first found plays, the rest don't. The writer hears it too. An ordinary line is silent.

| | Mac (`ReceiveMessage` @1308ae) | Windows (`FUN_00446312`) |
|---|---|---|
| Laugh | "LOL" or "ROFL": sound 7006 | "L0L", **with a zero**: GOODMMM. "LOL" does nothing |
| Smile | ":)" or ":-)": 7007 | the same: VERYGOOD |
| Wink | ";)" or ";-)": 7010 | the same: HYAHH |
| A long line | whole | over 127 characters, a box (from 160 on, a letter or sign) before it: its length, taken for a negative number (`FUN_0042fc82`); and after it whatever lay behind it in memory, up to the first 0 (seen; below). Not one that begins with an accented letter |
| Longest line | 240; what is typed or pasted past it is cut, with the beep (seen) | the field takes 255, but only the **first 239** are sent (seen) |

**What follows a long Windows line** is `FUN_00446290`'s own uncleared memory, sent and filed with the line. Three runs of the program had the same bytes there but for a few (window handles: "SÐ▮" behind 128 characters in two, "SÈ▮" in one). 134 characters have a box behind
them, 143 two, 157 "`▮®", 161 "T÷³"; 137 and 160 nothing (seen). The remake has all three runs (`js/rules-405.js` `RUNS`): a page keeps to one of them, drawn when it opens, and online it goes by the game and the writer, so that everybody reads the same. The box is the font's own glyph for 7F. A line in a program's own file keeps the ones it has.

**Mac 4.0.1** shows the lines that were in the file as it was opened as "Anonymous: ...", and new ones with their names (seen): it names a line only with the galaxy in memory (`FUN_00130808`), which comes after. 4.0.5 asks something else.
The remake does the same in a game from 4.0.1's file.

## In the game's file

The galaxy file's opening box, both programs: the next line's number at +0x06, the numbers of the twenty lines at +0x0a, and the lines from the place that the long at +0x16c gives (0x600), 0x102 bytes each: the seat (100 and up for one typed before the
game began), then the text with its length before it. The remake reads and writes them (`js/ho4-save.js` `chatIn`, `chatOut`): files of both programs with lines in them read right and come back byte for byte, and both programs opened files the remake had
written and showed the lines (seen, 25 Dec 2026).

## The Mac's window

`CreateMessageWin` @130176, `GrowMessageWin` @1302f4, `UpdateMessageWin` @130682, `KeyInMessageWindow` @130762, `KeyTheHo` @1a1384, `CheckForNewMessages` @143302, `HandleSendMessageEvent` @1431dc, `AdjustFloatingWindows` @84aa8.

- A windoid 250 x 96 in the middle of the screen's foot (`ResetWindows` @8477a), so on a 640 x 480 screen it lies over parts of Tech Spending and the Report Window (seen).
- Geneva 9, 12 a row: five rows of lines, a rule 28 above the foot, a field of two rows. A scroll bar and a grow box; the smallest is 250 wide and four rows of lines, and it grows by whole rows (seen).
- **Everything typed goes to its field** while it shows, no click needed (seen). With the field empty, Return and Space bring the next report while one waits. Tab goes through the fleets.
- The field doesn't follow what is typed past its second row: it goes on out of sight (seen).
- If a line can't be sent, the program beeps and the text stays.

## Windows' window

Dialog 389 "Chat" (`FUN_0046d88e`): the lines in a grey read-only field (control 1200, kept at its end by `FUN_0046d7ee`), the field (1199, white) under it, each with a scroll bar (`FUN_0046da49` places them). `FUN_0046d9cd` sets the 255,
`FUN_0046d776` takes the keys, `FUN_00446290` sends. `FUN_00484e01` shows the window when a line comes; `FUN_0047636d` fills it as the game is opened. It stands 250 to the right of the Report window, or at the screen's right edge (`FUN_0040b1e5`).
Its field follows what is typed (seen). Unlike the Mac's it gets keys only once it has been clicked.
Its frame sizes it, down to 112 x 27; the lines get a little less than half the height (seen). Clean Up Windows puts it back in its place and leaves its size.

## The remake

- 4.0.5's games, either edition's, have it in every look, on one computer as well as online (the programs count people, not computers). The mac4, mac4c and w95 looks draw their own window. The mac3 and mac3c looks, whose program had no chat,
  draw the Mac's too, for 4.0.5's and 5.0.5's games, with a "Chat Window" item in their Window menu for those games only; 5.0.5's rules add a "Send To:" row. On a narrow page, or in a game whose language the look doesn't draw its own panes in, `js/chat.js`'s plain panel stands in.
- Each look plays its own set's sounds: the laugh is 7006, GOODMMM or, in 5.0.5's look, its 7025; a look without the smile and the wink is silent.
- **The remake's Shift shortcuts** ("Shift + key runs commands", its own) are off while the Mac's window is open, and a note says so once a visit (25 Dec 2026): the window takes everything typed. Windows' has to be clicked first, so there they stay on. 5.0.5's strip (`mac5`) takes everything too and never closes: off in every game with it, with a note of its own (`T.chatNoteWords`); on one shared computer "Chat line" in the Ho! menu (modern conveniences) puts it away.
- **Patch:** Windows' `chatLol` ("LOL" and "ROFL" laugh too, and the field stops at 239); the Mac's `chatField` (the field follows what is typed). `docs/fixes.md`.
- **Since 25 Dec 2026, as the originals:** somebody who opens the game later reads the last twenty lines (those who were there keep them all while the page is open); the lobby has its chat, under 4.0.5's rules, in the remake's own lobby window; the two windows are
  sized by the grow box or the frame, and the page keeps the size; the last twenty lines are in a saved game's file, and in a one-computer game's own save. The lobby's chat needs the `firestore.rules` of 25 Dec 2026 (published that day).
- **Patch, Windows:** `chatLong` (no stray characters before or after a long line).
- **Kept differences:** an empty line is stored as a space, since the server takes no empty text; a window being sized is drawn live, not as an outline.
- A file of Mac 4.0.1 with twenty lines, written by the remake, was opened in the running 4.0.1 (25 Dec 2026; private repo `audit/mac-4.0.1/chat-2026-12-25/`).

Tests: `node tools/chat-looks-check.js`, `node tools/saves-check.js 24 --only=405` (and `mac405`), and online `node tools/chat-check.js --four` (`docs/online.md`, "Testing").
