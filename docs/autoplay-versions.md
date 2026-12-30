# Auto play, version by version

Spaceward Ho! went through many versions, and auto play changed between them. This page compares them. The remake's **Ho! menu → Auto play, any version…** lets you run any version's style in any game. It appears when modern conveniences are on; in the iOS and Android looks the Ho! menu opens from the gear's "Ho! menu…".

The same comparison can be read in the game: the picker's **How the versions differ…** button opens it, in the game's language. This page adds the sources.

## What the picker changes, and what it doesn't

The picker sets **how auto play runs**:
- the choices you get
- what stops it
- how long each message stays up
- which settings you can adjust

It does not change **who plays**. Your turns are always played by the computer player of the game's own ruleset. Each version's computer player reads its own version's state, so a 4.0.5 computer can't play a 5.0.5 game. For example, picking "2.0" in a 5.0.5 game gives you 2.0's window and stop rules, with 5.0.5's computer making the moves.

Auto play follows the game's version, not its look. Play 5.0.5 in the 1.0 look and 5.0.5's Auto Play and Play One Turn are in that look's menus (its Options menu, or the Ho! menu where the look has no place for them); play 1.0 in any look and there is none, as 1.0 had none. The picker is extra, a modern convenience.

## The versions side by side

| | 1.0, 1.2 (Mac) | 2.0 (DOS, Windows 3.1, Mac 2.0.1) | 3.0.1 (Mac) | 4.0.5 (Windows 95, Mac) | 5.0.5 (Mac) and Palm | iOS and Android |
|---|---|---|---|---|---|---|
| Has auto play | No | Yes: Options → Auto Play | Yes: Options → Auto Play | Yes: Options → Auto Play | Yes: Auto Play… and Play One Turn For Me | Yes: gear → Auto Play |
| Choices | — | Have computer play for me / Just mark me done every turn / I'll play my own turns | same three | the three, plus **Mark me done until something interesting happens** | Have Computer Play For Me / Just End My Turns | Computer Play For Me / Just End My Turns Only |
| Stops when something interesting happens | — | No. It waits while a window is open, and stops only when you choose your own turns | No, same as 2.0 | Only with the fourth choice, which ends your turns | One check box: **Turn Off When Something Interesting Happens** (on at first) | Same check box (on at first) |
| Message timing | — | "event messages disappear after" 0–15 seconds, first 2 | 0–15 s, first 2 | 0–15 s, first 2 on the Mac; the remake's Windows 95 slider runs 0–10 | "Click through messages every" 0–10 s, first 4 | 0–10 s, first 4 |
| Settings (Config…) | — | None | Friendly–Aggressive 0–10, No Defense–Dig In 0–100. Usable only with "Have computer play" | Same two sliders (see the note below) | Same two sliders on the window itself, both 0–100, first 50 and 50 | Same as 5.0.5 |
| Play one turn | — | No | No | No | Yes: the computer plans your turn and leaves it to you to end; once a turn (the Palm says so if asked again) | Yes (Play One Turn), the same |
| Number of turns | — | Until it stops | Until it stops | Until it stops | Until it stops | Until it stops (STOP button) |

**The remake's own style** is in the picker too. It came from earlier remake work, not from any version. You set a number of turns (1–500) and pick three separate stop rules: battles you win, battles you lose, and other news (colonies, tech levels and so on). It has Play One Turn, and the settings when the game's ruleset has them. The picker offers it first for 1.0 and 1.2 games, which had nothing of their own.

## Notes

- **The 4.0.5 Windows slip.** In 4.0.5 for Windows, OK in "Configure Computer's Auto Play Style" sets the metal kept for defence to the *old* colonies-defended value. The Mac version sets it to the new value. The remake keeps both behaviors, one for each ruleset (`js/rules-405.js`, `js/rules-mac405.js`).
- **The sliders' scale.** In 5.0.5, iOS and Android, aggressiveness is a tenth of the 0–100 slider. So 50 there is 5 on the 0–10 scale of 3.0.1 and 4.0.5.
- **When the settings take effect.** In 3.0.1 and 4.0.5 the auto play settings live in the auto play record, which is made at the first auto play turn. Settings chosen before then are kept until it exists. In 5.0.5, Palm and iOS they live in the preferences.
- **1.0 and 1.2.** Their menus have no auto play. The 1.2 program does contain auto play strings, but they appear to be network administrator text, so the remake treats 1.2 as having none.
- **"Something interesting."** In the 5 group it is the program's own list (25 Dec 2026, read at every call of the report routine in 5.0.5, the Palm and iOS, the same in all three; Android's not read, taken as iOS'): a battle fought or watched, a colony founded, evacuated, starving, living off savings, out of metal for good or hit by meteors, a warning that you terraform for nothing, a supernova, Armageddon, money troubles, a Radical discovery, an alliance ended, a surrender, an elimination, a win, and the turn before one. **Not** a technology level reached, though the window says "tech level changes", nor arrivals, exploring or gifts. The Palm's Auto Play also stops with the box off when you win, lose or surrender, another player or ally wins, or your alliance is about to (`rs.autoStops`). In the other versions the remake still takes any battle report or news message; their own lists haven't been read.
- **Leaving the game** (25 Dec 2026). iOS and Android switch Auto Play off whenever you leave the app (`applicationWillResignActive:`), and the remake does by their rules when the page is hidden; the patch (`autoAway`) plays on (`node tools/autoplay-away.js`). 5.0.5 and the Palm come back with it off when a game is reopened (seen in both), and iOS and Android from the code; so does the remake.
- **Play one turn plans; it doesn't end the turn** (22 Dec 2026, from the code: 5.0.5 FUN_10066bb0, the Palm FUN_0002d14a, iOS `computerPlayMyTurn`; seen on the Palm emulator). The computer writes your orders and you look them over and end the turn yourself. A second ask in the same turn does nothing, and the Palm shows "The computer has already calculated your move for this turn." The remake's own style still plays and ends one turn.
- **Auto Play is a state of the game** (24 Dec 2026, from the running 2.0.1, DOS 2.0 and Windows 2.0, and PollNextTurn's code). In 2.0 and 3.0.1 the choice is kept with the player in the saved game. Such a game goes on by itself as soon as it is open: each message goes after the seconds you set, then the turn
  ends at the next look at the file (Set Polling Time). A window that is open holds it. It doesn't act in 2000. The remake does the same by those versions' rules (`autoStates` in `js/rules-dos.js`; `autoState` and `autoIdle` in `js/skins/classic/ui.js`; `node tools/autoplay-run.js`). The Mac's 4.0.5 has only "the computer plays" in its file, and goes on from it too (seen in the program; `resumeAuto`); Windows' opens with it off. The unofficial patch (2.0 on every system, 3.0.1, Mac 4.0.5: `autoOpens`; `node tools/autoplay-ask.js`) opens the Auto Play window first instead, and nothing plays until it is answered. A look without such a window of its own shows the three choices of 2.0 (`openAutoPlayKept`). **Not settled:** whether 5.0.5, the Palm, iOS and Android go on by themselves in a game opened while their preference is on (5.0.5's is at preferences +4); in the remake they don't. A battle window closes by itself after the
  seconds in the Mac, DOS, Windows 3.1, Windows 95 and Amiga looks (4.0.5's radical cards too); in the others (1.0, iOS, the Palm) a battle waits for you to close it.
- **The end of the game, in 4.0.5** (25 Dec 2026, from the code; not seen in the running program). A win doesn't stop Auto Play. On the Mac the reports then wait for you, for the rest of the game, once anybody has won, and the turn ends by itself when they are read (`IdleTheHo` @1a14bc, `CheckOnAutoplay` @14114a); a loss changes nothing. Windows plays on, reports and all, after a win (`FUN_0047d52b`), and switches Auto Play off as You Lost comes up (`FUN_00470dec`, case 0x432). "Until something interesting happens" stops at either, in both. The remake had stopped at any win (`rs.autoEnds`, `node tools/autoplay-end.js`). 
- **The end of the game, in the 5 group** (25 Dec 2026). 5.0.5 plays on after a win and after a loss: seen in the running program (won in 2020, at 2070 by itself; lost in 2020, at 2070), You Won and You Lost shutting by themselves after Auto Play's seconds; its switch (preferences +4) is written only by the Auto Play window and by "Turn Off When Something Interesting Happens" (`FUN_100659ec`), and either end counts as interesting (`FUN_1007acf0`). The Palm (`FUN_000476d8`, `FUN_0002d68a`), iOS and Android switch it off with the win's and the loss's reports, always. The remake had stopped in 5.0.5 too. Private repo, `audit/mac-5.0.5/autoplay-ends-2026-12-25/`.
- **One-player games only, but for 2.0 and 3.0.1.** Elsewhere auto play is offered only when you're the only human. Play One Turn works anywhere.

## Sources

The code comments carry the decompile references:

- 2.0 and 3.0.1, going on by itself: `js/skins/classic/ui.js` `autoIdle`.
- 2.0: `js/skins/dos/ui.js` `autoPlayDos`, `js/skins/mac12/ui.js` `autoPlay20`.
- 3.0.1: `doAutoPlayDialog` @143f70 and `ConfigAutoplaySBResponse` (`js/skins/mac12/ui.js` `autoPlay301`, `js/rules-301.js`).
- 4.0.5: dialogs 379 and 380 (Windows: `js/skins/w95/screen.js`), DLOG 4020 and 4021 (Mac: `js/skins/mac12/ui.js` `autoPlay405`), `FUN_00404c4e` and `DoConfigAutoPlayDialog` @10440e (`js/rules-405.js`, `js/rules-mac405.js`).
- 5.0.5 and Palm: PPob 159 (`js/skins/mac5/screen.js`), tFRM 1700 (`js/skins/palm/screen.js`), preferences +0x210–0x216 (`js/rules-original.js`).
- iOS and Android: AutoPlayLayer and CPrefs (`js/rules-ios.js`).
- Which versions had auto play: `autoPlayOwn` in `js/rules-original.js`, `js/rules-dos.js` and `js/rules-12.js`.
