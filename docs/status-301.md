# Mac 3.0.1: status, screen by screen

**Read this first when working on the Mac 3.0.1 skins (`mac3`, `mac3c`).** Each line is one screen of the original. A line is
done only when the remake matches Jake's capture (a few pixels off is fine) and the **Evidence** column says where every part of
it came from. Update the line in the same commit as the work. Then the next session starts from here, not from a handoff.

Sources (private repo `nostalgia-ho-sources`):
- Captures: `audit/mac-3.0.1/captures/mac301-jake-shotNNN.png` (Jake's games: won 001-163, then lost 164-196, 640 x 480).
- Resources: `audit/mac-3.0.1/dialogs-301.tsv` (every dialog and alert, its size, words and verdict against 2.0.1 and 4.0.5).
- Code: `audit/mac-3.0.1/routines-201-301.tsv` (every named routine against 2.0.1: `same`/`same-code` = provably the same code).

- Decompile: `decompiled/mac-3.0.1/` (`all.c`, `c/<segment>/<address>-<routine>.c`, `asm/`, `index.tsv`; remade 16 Nov 2026).
  Mac 2.0.1's is `decompiled/mac-2.0.1/`, for side-by-side reading of a routine that changed.

**27 Dec 2026 (Crossover 61), the players' order in the windows:** Give, Surrender To, Send Message, Alliances and the skills list go by the player's number at galaxy +0x2f4, which is also the picture
(SetCellsToPlayers @141776, SetAllianceLists @143600, InitSkillsList @1427e6; shots 074, 075); the remake had them in the order they joined (`numbered301`, `js/rules-301.js`). Surrender's chosen cell counts the players
as the program numbers them, computers first.

**26 Dec 2026, bars dragged (Jake's recording):** the spending bars and the planet's terraform/mine dial stood still while dragged and moved only when let go; the original's loop (DoHBarClick @d18a0) sets and draws at every move while the button is down, and so does the remake again. Its fault: each step replaced the pane's first box, by then off the page. `tools/bar-live-check.js` holds it (Chromium, Firefox, WebKitGTK).

**26 Dec 2026, by touch:** a double tap on a fleet opens the program's Organize window (it was the remake's Split), and a fleet dragged past its fuel has ALRT 3330 as with the mouse, with no sound (FollowPathDrag @15118e plays none). `tools/own-windows-check.js` holds them, modern conveniences on.

**26 Dec 2026, Firefox:** the windows' frames and buttons came out smeared there on a page the Mac's screen is enlarged on (Firefox scales a border picture's slices wrongly on a zoomed element); it now gets the same pixels as background pieces (`tools/mac-frames-firefox.py`, the end of `js/skins/mac12/panel.css`), 4.0.5's and 2.0.1's too.

**25 Dec 2026, the keys on the map:** typing a planet's name picks it (KeyPlanet @1504a0: seven letters, a new start after two seconds), Tab and the arrows go through your fleets there (TabThroughFleets @15102e), Return and Space turn the reports (KeyTheHo @180fcc). Read in the code, not tried in the running program; the remake had only 2.0.1's, and none here. The remake's own: the spending bars can be reached and moved from the keyboard. `tools/keys-check.js`.

**25 Dec 2026, Compare Players and Show Skills in black and white:** in the plain double-lined box now, as Auto Play: DLOG 6050 and 6100 are procID 1 in the program's resources. They had a thin line and a shadow.

**25 Dec 2026, the reports' sounds:** each report plays the sound the program's own table gives it (PlayAnnounceSound @16156e); the look had the DOS game's, and most reports were silent. The report the bubble opens with is silent (InitAnnouncements @161828). In the Report Window a click plays no report's sound, the credits open About, and the new year's report and the space below the last beep (ClickInReportWindow @16049c, DoMessageAction @161e44). From the code, checked in Chromium by `tools/sounds-check-34.js` (every report, by its number); not heard in the running program.

## What is left (inventory, 7 Dec 2026; each item checked against the code that day; keep it current)

Done 1 Jan 2027 (Crossover 82: every command's window in a game 12 turns old pushed to its limits, and in one 30 turns old): **a ship type's name too wide for the Build / Design list is condensed as the program does it** (`typeNames`; LDEF 1002, the same code in 3.0.1 and 4.0.5,
disassembled from the resource fork: each letter a pixel closer, centred again, and what is still too wide runs out at both edges). 4.0.5's had been cut at the right, 3.0.1's squeezed smoothly. In another language a long line of List of All Fleets is narrowed to fit. The licensee's
plate in 4.0.5's About box is cut off by the window in the program too (384 wide in 304). Looked at: 3.0.1's and 4.0.5's own windows in English; the rest by what the tool flags (also under 5.0.5's, iOS's and 1.0's rules, in German and Spanish, and 4.0.5's on a phone).

Done 1 Jan 2027 (Crossover 79: a new game of all fifteen rulesets in this look, looked at in pictures): under another version's rules **the last money row read $0**, and 3.0.1's look had no interest row (`net301`, `interest301`); the word
"Radical" stood under no bar where the rules have no Radical; a report too long for the bubble ran into "more…" (the bubble grows by lines, `growBubble`) and one of over three lines was cut off in the Report Window. Nothing changes under the look's own rules in its
own language. German's "Reichweite" ran into its figure in Tech Spending. Looked at: English in the three sizes, in colour; the other four languages wide, for some of the rulesets; black and white wide. (4.0.5's look too.)

Done 30 Dec 2026: the menus as the program's, beside shots 032-037 (`docs/status-mac405.md`, "What is left", has them with 4.0.5's).

Done 30 Dec 2026 (4.0.5's too): **Escape during a battle** no longer shuts it before the result is seen (the program takes only a press on Skip, `CheckForButtonClick` @e451c, 4.0.5 @63ace). With modern
conveniences Space, Return or a tap anywhere skips to the result and then closes it, Escape skips to it, and Space presses OK in a box of words (`spaceBox12`, `js/skins/mac12/ui.js`; every Mac look has both). **The remake's own way
finder**, for a fleet sent too far for the program's (`path301`), stops where the program's may: your own planets in 3.0.1, your best buddies' too in 4.0.5, never one being abandoned (`rs.routeStop`).

Done 26 Dec 2026 (Crossover 46, 48, 51; 4.0.5's Mac looks the same): **the program's own panes and windows in German, Spanish and Turkish too**, which had the remake's general ones (`ALL5`, `js/skins/mac12/ui.js`); 3.0.1 never had those languages, so the words are the remake's (`js/ui-text.js`), fitted to the program's places; French keeps 3.0.1F's own words and places. **Tech Spending Window and Report Window in the Window menu show and hide those windows**, with their check marks and close boxes, and are remembered (`DoWindowMenu` @f43a4, `ToggleToolWindow` @180f50, the window procedures @170004 and @160004; a click on Tech in the budget list brings its window back); until then Report Window opened the remake's list of reports. **"Let 'em Die"**, when an older version's rules ask it: 3.0.1 still carries that alert (ALRT 5060, item for item 2.0.1's) and nothing in it asks any more; the look now draws it, and 4.0.5's, which has dropped it, borrows it. **"Why?"** on the money reports (a modern convenience).

Done 25 Dec 2026: in colour the chosen picture in Surrender, Give and Send Message keeps its colours (LDEF 1001); the hidden designs come at weapons and shields 10 (range 10 up) and 13 (13 up) (`DrawShipPicture` @1346ea), not at 1.2's 12 and 15; the ship lists and Organize were right already (capture 065 to the pixel).

Every window and alert of 3.0.1 is built and, but for Quick Help 3010 (below), checked against a capture. What is still open:

25 Dec 2026: the name a scrapped type leaves behind the list counts as taken for the next new type, and each refusal is another roll (`ScrapFleetsAndTypes` @a1e52, `MaintainShipTypes` @94794, `GiveTypeCoolName` @95296); the remake
didn't know it, so games in which a type is scrapped go on differently now. The names are read from the file and written to it. Read in the code and seen in the program's files; the 261 turns, whose dice were pinned, couldn't show the extra roll.

24 Dec 2026: a battle that is no longer in the file says so in 3.0.1's own words (STR# 4001.16, `ReviewBattle` @e2d36), in its own box with the planet (`StandardAlert` @13030, `HOMAC301.alertBox`).

**(a) ~~Needs a capture~~** (done 21 Dec 2026 but for 3010, in Basilisk II, System 7.5.3, 256 colours; the private repo's
`audit/mac-3.0.1/captures-basilisk-2026-12-21/`): ~~the Hall Of Fame's Details (DLOG 4100)~~ captured: a won game made by setting the
game file's winner fields (the header's +8, +0xC: what `CheckEndGame @12085a` reads), which brought the win box 5041, Name a Star and
`AddToHall(1000)`; Options > Hall Of Fame…, Details: "Summary of Game Victory" with its picture, as built. ~~The Ship joke 3030~~ captured:
the home star renamed "Ship" in the running program's memory, Galaxy > Abandon Planet: "Abandon Ship? Abandon Ship! / All hands abandon
ship! / Women and children first!", Don't Jump / Jump Ship, PICT 3020, as built (its i taken out). Quick Help 3010: no caller in the code
(read again 21 Dec: the only 0xbc2 is `DoOneBattle`'s PICT 3010) and no menu item for it in the running program (Balloon Help's menu holds
only its own two): it can't be captured; the remake keeps its i.
Set beside these captures (and the Hall Of Shame's Details of 6 Dec, on Mac OS 9), the remake's words in these windows were a pixel left
and a pixel low, and the Details labels right-aligned where the program draws each from its rect's left: fixed 21 Dec 2026 for the
alerts, the Hall lists and the Details (`tx301` in `js/skins/mac12/panel.css`; `snapTitles301`, the buttons' words on whole pixels;
`snapWin` in the classic skin, every centred window on whole pixels). The alert, the Details labels and heading and the Hall list's
headings now match the captures to the pixel; what differs is a few corner pixels of the round buttons. ~~The colour of the frame's bevel (Basilisk's System 7.5 draws it lighter
than Jake's captures)~~: settled the same day. At 8 bits the game installs its own palette (no `pltt` or `clut` of its own: the system
picks it), so an 8-bit capture shows the frame through that palette. At millions of colours, where nothing is mapped, Basilisk II's
System 7.5.3 draws the frame of its own alert and of 3.0.1's Abandon Planet alert alike: black, `#ccccff`, `#bbbbbb`, `#7a7a99`, black,
light outside on the top and left, dark outside on the bottom and right. `#ccccff` is the system `wctb`'s light tinge exactly. Jake's
captures (8-bit) show the slate as `#666699`, its nearest in the 256-colour palette; the remake had kept that and now draws `#7a7a99`
(`js/skins/mac12/panel.css`, the colour frame of `dl20w` and of 3.0.1's `origdlg` windows: 2.0.1's and 3.0.1's colour skins, and 4.0.5's, which takes 3.0.1's path). Checked at 1x on the Ship joke: all four sides match the capture to the pixel. (At a non-whole scale, for example
1.5 at 1100 x 800, a one-pixel line can't be sharp; that is the remake's scaling.)

**Found with the saved games (23 Dec 2026), all fixed:** 3.0.1's own files and screens beside the remake's (`docs/game-file-20.md`, "Mac 3.0.1") showed these faults of the remake:
- people in the battle reports (codes 1010, 1033, 1064, 1074) were a thousand times too many;
- computers' and Auto Play's messages had 5.0's words, not 3.0.1's ("%s says, “%s”", "You told %s, …");
- the mining consortium's metal is written without a comma (`%d`);
- Graph History left out the start (1990's record) and the half that counts for an equal level;
- a star you had just settled was not known to you as yours until the next look (`settle` @a5a2c);
- the battle window drew one row a ship type, where `DoOneBattle` draws one a group (34 fighters as 17 and 17); a battle fought before this date still shows a row a type;
- a duel now draws a seed and is fought with the program's own generator, as `DoOneBattle` does; the odds are what they were.

**Found by playing the same saves in both, turn by turn (23 Dec 2026, later), all fixed** (`node tools/save-compare.js`; how, and the count: `docs/game-file-20.md`,
"Comparing games exactly"). About 3,400 fields a turn, with the dice pinned the same in both:
- **the computers' reports** (24 Dec 2026): a computer gets every report a person does, and the file keeps them; the remake wrote only those it answers. The alliances' and the armageddon switches' reports go through the others in the order dealt at the start (`ConformPlayerAlliances` @a2f76, galaxy +0x2f4), not by number (from the code; ~~no kept turn told the two orders apart~~ a turn of 3.0.1's own does since 24 Dec 2026, `Cross` in `node tools/save-turns.js 301w`);
- **alliances** count from a player's own next pass 1 (`AreAllies` @e09d2, `EndTurn` @a0416): a computer plans knowing the new choices of those before it in the order only;
- **ties** (the poorest, the richest, the one a computer likes best) go to the first in the program's order, the computers before the humans;
- **battles** are fought star by star in the galaxy's order, and each player's fleets move in his own list's order;
- **exploring** happens in each player's second pass, after the income; a fight alone doesn't explore a star (a loser's Info Date stays);
- **a ship that joins a fleet** doesn't refuel it (`BuildAFleet` @92fc2);
- **gifts** arrive in the second pass, so they count in the year's change of metal; computers' answers to messages come a turn later;
- **surrender** is a step of the player's own first pass (@a048e): his marked fleets are scrapped and his researchers finish, and his heirs get theirs in the program's order;
- **notices**: who is out comes last; the armageddon switches come after all the alliance notices;
- **supernovas**: whose the star was stays known, its year of information goes; the metal thrown is a 16-bit word, so more than 32,767 from several at once goes below nothing (the original's bug, kept);
- **"You have explored"** tells the metal as a 16-bit word too (@160b98; from the code, not seen on the screen);
- **research** uses the shares as they stand, even when they don't add up to 1000;
- **Compare Players' Ship Power** counts satellites; Graph History's standings are taken as each player's second pass ends, and its values wrap as signed bytes in deep debt;
- **the planet list** is sorted as a saved game opens or a seat is taken (`OpenPlayer`), with Automatically Sort Planet List on, in every skin;
- **the screen** (both skins but where said): the report bubble's text in Geneva 9 at the program's size, "more…" under the sentence; Graph History's seven-figure scale no
  longer loses its first digit; in black and white its chosen icons are inverted whole, and a fleet at a star is a 5 x 5 grey square, not the little ship (`DrawOneBWStarSubProc` @1539b0).

Not the same, by choice or left:
- the remake's game ends at the win; 3.0.1 lets you play on (`docs/open-questions.md`). The turns after a win match too when the tool plays on;
- ~~3.0.1's Auto Play works from the file's planet list as it stands, sorted only when the player did something that year~~ done 23 Dec 2026 (Jake: unpatched must match). `OpenPlayer` @1206be clears the flag that
  says there is something to save, sorts the list, and `CheckEndGame` @12085a sets the flag again when it has news (someone just out, a winner, everyone left allied); every order sets it too; without it
  the turn is played from the file's own list. `openPlayer`, `noteOrders`, `turnFrom` in `js/rules-301.js`; the patch's `keptSort` always uses the list as shown. All 261 turns match with no help.
- ~~the Auto Play window doesn't show that a saved game has it on~~ done 24 Dec 2026: doAutoPlayDialog @143f70 opens on the player's state in the file, 3 "Have computer play for me." or 2 "Just mark me done every turn." (`p.auto`,
  `p.autoMark`; the second was not read or written before).
- ~~a game saved on Auto Play waits for OK in the remake, where the original plays on~~ done 24 Dec 2026. Unpatched, a game saved on Auto Play now plays on by itself as it opens, once its reports have gone by, and the saved game keeps it on until the Auto Play window turns it off; the patch (`autoOpens`) opens the Auto Play window first and waits for OK (Jake's word).
  Watched in 3.0.1 (Basilisk II, the plain program): each report about two seconds, then turn after turn, for both choices; in 2000 it waits for the person's own End Turn and goes on from 2010 (PollNextTurn
  @12112c). A window holds it up, and a battle's result takes OK by itself after the same seconds (DoOneBattle @e0aee; five minutes when Auto Play is off, in the remake since 25 Dec 2026: `rs.okAfter`, `node tools/ok-after-check.js`). The remake: `autoState` and `autoIdle` in `js/skins/classic/ui.js`, built for 2.0 the same day.
  The private repo's `audit/mac-3.0.1/autoplay-2026-12-24/`; `node tools/autoplay-check.js`.
- ~~a saved game written afresh, without the original's file beside it, lost the person's reports~~ done 24 Dec 2026 (4.0.5's too); and the first End Turn's "play alone, or wait for more humans" (header +6) goes
  into the file and comes back (`tools/saves-check.js`).
- ~~an alert whose words don't fit the program's box comes up in the page's plain window~~ done 25 Dec 2026 (`node tools/alert-box-check.js`). None of 3.0.1's or 4.0.5's own lines is too long for it; only French, and 1.2's words in these looks, were:
  - **3.0.1F has its own places** (DLOG 6140 and 6141, ALRT 3020, 3030, 3180, 3280, 3330, 3410, 5040 to 5051): the same windows with taller texts, the picture and OK lower. A French game now takes them, with 3.0.1F's words, and so do words too long for
    the English box. (From the resources; 3.0.1F has not been run.)
  - since 24 Dec the program's box had shown these alerts in English in every language; they are in the game's language again where the remake has the words.
  - **You Won and You Lost had no picture in black and white** (2.0.1's and 4.0.5's looks too): the odd ids are the ones for fewer than 16 colours (@161f7c, @161faa), and the remake had them the other way round.
  - ~~the other windows 3.0.1F lays out anew (most of their words were still English too); the alerts with no German, Turkish or Spanish~~ done 25 Dec 2026 (`node tools/french-windows-check.js`): `docs/301fr-findings.md`,
    "The windows' places". The second Armageddon question's buttons stand where each alert has them, in English too.

**(a2) Done but for the items below (21 Dec 2026):** 3.0.1's other dialogs set against their captures for that pixel. Fixed, each checked by a black-pixel diff
at 1x against the capture (`js/skins/mac12/panel.css`, `ui.js`):
- **the colour frame's corners**: in each ring the top right and bottom left pixels are the slate (the middle ring's grey), as on the System's
  own alerts; drawn now from an 11 x 11 picture as a 9-slice border (inset shadows could not draw them). All four corners of Abandon match.
- **the push buttons**: the rounded corners (4-pixel steps) and the default button's 3-pixel ring are now pictures of capture 208's pixels,
  drawn as 9-slice borders (border-radius and outline drew them soft); pressed, the same shape in black, dimmed, in grey. Their words are
  snapped to whole pixels in every 3.0.1 and 4.0.5 dialog as it opens (Surrender's OK was at x .5).
- **the dialogs' text** 1 right, its lines 16 apart, and the buttons' words a pixel higher, in every dialog (it was the alerts' only).
- **the check boxes** 2 pixels in from their item's rectangle, centred in its height (capture 197).
- **Compare Players and Skills** (the classic page's windows in the program's dress): their buttons had base.css's 12-pixel padding, which pushed
  Show Skills 6 pixels right; their words a pixel high now; their texts drawn from the top of their rectangles (Skills' title and Computer
  Intelligence were 2 low and 1 left). The skills list is 4.0.5's (3.0.1's `InitSkillsList` @1427e6 is the same: cells 16 high, fields at 2
  and 150, the rectangle 15 off for the bar), with its scroll bar; the idle 16-pixel bar has grey dividers and the wider arrow (capture 071).

Checked and matching but for game state, the cursor and the remake's own Remake options… button: Surrender (208: buttons 0 pixels differ),
Dip (202), Abandon (the System 7.5 capture), Preferences (197), Compare Players (067: buttons 0), Skills (071: title 0, scroll bar 0);
4.0.5's Preferences, Dip and Surrender under System 7.5 and its Compare Players and Skills under System 7 (captures 3, 4, 5, 8, 9: the
same). Play alone (200) only in part (its name differs).

**Then (21 Dec 2026, the rest):**
- **Build (065)**: the Class pop-up as the program's CDEF 1000 draws it (CNTL 6015: the box from the item's left plus the 78-pixel title to
  the CNTL's width less 2, 18 high, its shadow from 3 in), the title a pixel up and left; the Name field all selected at opening, as
  `SetShipTypeAttrs` @1325b2 does (`BuildDesignShips` @131276 passes -1). The pop-up's row 18 pixels off, all in the name (game state).
- **List of All Fleets (068)**: Sort By the same (CNTL 6030, 64-pixel title): its row 0 pixels off.
- **List All Explored Stars (072)**: now the program-dress window 4.0.5 already had (`stars405`): 3.0.1's `InitStarsList` and
  `MakeOneListedStar` are 4.0.5's (fields 20/100/75/75/75, STR# 4000), less the Celsius and the remembered sort (3.0.1 opens on Quality
  every time); Sort By as CNTL 6040. The bottom row 0 off, in 3.0.1 and 4.0.5 (System 7 capture 6) alike; the rest is game state.
- **Organize Fleets (069)**: the piles' frame a pixel outside the item (56, 12, 236, 417), the piles from its corner; Next Type's word
  centred over the whole button as the Control Manager does. Its buttons' row 0 off.
- **Create New Galaxy (005, 006, 165; 4.0.5's shot 002)**: the pixel it had been moved right came off (title row 0 off); the number of
  computer players on the System's scroll bar (CNTL 6080, procID 16; it was a slider), 0 off; the check boxes 2 in and in black (the page's
  `.newgame label span` made them grey); the lists framed on their own rectangles (they were a pixel outside, a white line between); the
  pictures and names where LDEF 1001 puts them (read 21 Dec 2026, the same code in 2.0.1, 3.0.1 and 4.0.5: the icon at the cell's centre
  less (16, 21), the name in Geneva 9 at (left + right - width) / 2, whole pixels; they were a pixel left, the even-width names blurred on
  half pixels); in colour the chosen cell's picture not inverted and the density pictures on their dark ground, as 4.0.5's. 4.0.5's pop-up
  titles a pixel up and left, its "10" 2 right. Left: 710 pixels in 165 (the players' number, the pointer, the two long names), 273 in 002.
- **Auto Play (the Mac OS 9 captures; 4.0.5's System 7 capture 10)**: System 7's radio button drawn (a 12-pixel ring, 2 in from its item,
  a 6 x 6 dot; it was the browser's): 4.0.5's radios 0 pixels off; 3.0.1's sit where the OS 9 capture's do (the same offset as its scroll
  bar; that capture's fonts and controls are OS 9's, so it is compared by place, not by pixel).

**Still open (21 Dec 2026), and what became of it:** ~~a name too wide for its cell~~ (22 Dec 2026: LDEF 1001 sets it condensed,
`TextFace` $20, and the capture's letters are the plain Geneva 9 ones a pixel closer each, every gap the plain advance less 1; the remake
squeezed the word instead. Now letter-spacing -1, centred on that width. The one wider gap was a space: the program's word is "Extra Large"
(STR# in 2.0.1, 3.0.1 and 4.0.5), which 3.0.1's and 4.0.5's lists and 4.0.5's waiting window had as "ExtraLarge". 4.0.5's Create New Galaxy
is now 54 pixels from shot 002, all of them the pointer; 3.0.1's 491 from 165, the players' number and the pointer). ~~Revert has no
capture~~ (22 Dec 2026: nothing to capture: Revert To Saved is always dimmed, the remake saving every change, so its ALRT 5080 never
shows). Play alone (200): only its name differs, game state. ~~4.0.5's dimmed Config… is a dither in capture 10~~ (22 Dec 2026: capture
10 is a colour Mac after all, its frame #ccc, #bbb and #666; a dimmed button keeps its black frame and has its word drawn through the grey
pattern, as 4.0.5's Build "-" in shot 015 under System 7.5 too. The remake drew both grey. Now the checker from the dialog's corner, black
where x + y is odd: Auto Play 0 pixels from capture 10, colour skin; the black-and-white skin's Config… the same, its frame and scroll bar
its own black and white. Found on the way: choosing a ruleset in the New Game window put the edition's first skin in place of the one
showing, its own twin, so the black-and-white 4.0.5, 3.0.1 and 2.0.1 started as their colour skins; a skin already the edition's own now
stays, with its look, `js/skins/classic/ui.js` `forEdition`). Still open: Mac 2.0.1's Create New Galaxy has
no capture to set its list frames against (its cells changed with LDEF 1001's code, the frames not).

**(a3) ~~Open~~ Fixed (21 Dec 2026), the phone:** `node tools/real-play.js --quick --skin=mac3c --rules=301 --size=phone-l` failed its
send-fleet step ("dragging the fleet to star N left its destination at null") three runs in three, also on the code of `d452ed1`. The skin's
fault, and a real one: under 3.0.1's and 4.0.5's own rules a fleet has no dot on the map and is dragged from its star (`starDrag301`), but a
finger reached the mouse's drag only through a fleet's dot (classic `fingerDot`), so on a touch screen a finger on the star always panned the
map and a fleet could not be sent from the map at all. Now a finger on a star with a fleet of yours to move drags it as the mouse does
(`fingerStar` in `js/skins/classic/ui.js`, the skin's `T.starFleet` in `js/skins/mac12/ui.js`); a finger anywhere else still pans, and a
double tap on that star still opens Build. Checked at 844 x 390 by touch: one tap selects the star, a double tap opens Build, a drag sends
the fleet (the line and distance drawn, as the mouse's), a drag on empty map pans; real-play mac3c and mac4c with rules 301 and mac405 at
phone-l, all four pass (all four failed on the old code); real-play --quick for classic, mac12, mac3c, mac4c and ios at phone-l and
desktop, 28 runs in 28.

**(a3b) ~~Open~~ Fixed (22 Dec 2026), the iPad size:** `--size=pad` (1024 x 768) with mac3c and rules 301 fails most runs (three in four; also
before the fix above) at its first End Turn: real-play's tap on End Turn gets pointerdown, touchstart, pointerup and touchend, an ordinary 46 ms
tap on the button's picture, but Chromium sends no click, so the turn stays in 2000, where the map takes no clicks (`mapClickOff`, the
original's), and the later send-fleet fails too. Passing runs are the same events with the click. Not reproduced outside real-play (a
script with the same bar drags and tap: four clicks in four), and nothing in the remake cancels the click. Not yet known whether a person
on an iPad can meet it. mac4c/301/pad and mac3c/mac405/pad pass. **21 Dec 2026, narrowed:** the failure needs real-play's budget-bar drag before the tap (with the bars step skipped, six runs in six
pass; one bar drag is enough; leaving out the scroll into view or the colony tap still fails); the tap's pointerup and touchend land on the
same button, still in the page, and no mouse events follow; a second tap works (click and dblclick). No scroll events, the page at scale 1.
Tried with no effect, and taken out again: `touch-action: manipulation` on the buttons, drawing into the bar's old canvas instead of
replacing it during the drag, waiting in the tool for the question to settle. Cause still not found.
**22 Dec 2026, found and fixed:** real-play lets go of a canvas bar at full speed, straight after its last move (its other bars it holds
60 ms first); with a 120 ms hold before letting go the runs pass. Chromium took the drag for a fling, `touch-action: none` on the panes
notwithstanding, and the first tap afterwards only stopped the fling: no mouse events, no click (the second tap's dblclick shows it had
counted the first). A person who flicks a bar on Chrome could meet it too. Ruled out on the way, each tried alone and both together:
the cancelled pointerdown (`preventDefault` only for the mouse) and the pane replaced under the finger (the touch events then aim at a
node out of the page; kept in the page, they arrive, and the tap still failed). The fix: each pane canvas (`qdCanvas`) consumes a
finger's `touchmove`, so no scroll gesture starts; on the canvas itself, since a drag replaces it. Real-play mac3c/301/pad, unchanged and
letting go at speed: four runs in four pass (three in four had failed), as do mac4c/mac405, mac3c/mac405 and mac4c/301 at pad.

**(b) Small fixes, the original's code already read:**
1. ~~The Preferences' choices that changed nothing~~ (done 7 Dec): Show Fleets Paths now hides the paths when off (`fleetPaths301`;
   DrawFleetPaths @15466e only when 'Stup' +0x5c is on); Automatically Sort Planet List sorts your colonies at End Turn
   (`rs.sortSlots301`, as OpenPlayer @1206be when +0x5e is on). Groups Shoot Together (+0x4a): done with the battle routines, item 8.
2. ~~The budget pane's "Sort" button~~ (done 7 Dec): DoHBarClick @d18a0 tracks the round rect (inverted while pressed) and a release
   inside calls SortPlayerStars @12e32 (`sortSlots301`: an exchange sort, lowest first, by the colony's income less 100,000 while it is
   terraformed or mined; Savings and Tech stay first, CreatePlayer giving them -100,000 and -50,000). The pane draws the colonies in
   that kept order.
3. ~~The 2000 view's click~~ (done 7 Dec): ClickInGalaxyMap @1501e0 does not pick a star in 2000 on a Spiral or Cluster map, so a click
   on the map there does nothing (`T.mapClickOff`); the remake had tested the stars' true places.

**(c) Read the original's code, then fix or confirm:**
4. ~~The map at zoom 6~~ (done 7 Dec): DrawOneColorStarSubProc @1531a4 paints the dot's oval in qd.gray, white over the colour table's
   entry (SetupMiscStructures @180960 / @1a0cba) at the player's record of the star, +10, which SetPlanetTypesForStar @a4fbc sets: 0
   yours and making money, 2 yours and losing it with a gravity ratio to the home world of 2.56 or less, 4 over that, 6 explored and
   nobody's, 7 another player's or a battle seen there, 8 unexplored (the nova icon leaves it as it was). The 8-bit screen's nearest
   colour (`css8`); in black and white the dot stays white (DrawOneBWStarSubProc @1539b0). `drawStar301`, `dotIdx301`.
5. ~~Stars gone nova~~ (done 7 Dec): CheckForSupernova @a33cc counts 10-80 up by 10 a turn, the star blows at 110, and the next update
   sets the counter to the year less 10, so it is drawn no more: in colour a black oval on its square, no icon, no name; in black and
   white nothing. The remake keeps 110-200 while the star turns red and the new year after, so a star is gone from the turn after it blows.
6. ~~EndTurnButtonShowing's hot-seat conditions~~ (confirmed 7 Dec): @151f36 shows the button while the game is open, every report has
   been announced, and either the player's turn is not marked done (galaxy +0x290 + 2 x the player below the year) or the player is the
   galaxy's first human (+3 is the number of computer players, who take the first slots: SetCompAttrs, the loops of EndTurnMenuCall
   @120da4) while +6 is still -1 (the year-2000 question, ALRT 3230 or 3070, not yet answered Continue; MarkAllPlayersDone @12190e sets
   it to 1). The remake's End Turn shows once the reports are read and the turn is not ended, and its Wait leaves the year-2000 turn
   unended, so the button stays as the second case keeps it; two humans or more go through the remake's hot-seat hand-over.
7. ~~The Report Window's first scroll position~~ (confirmed 7 Dec): OpenPlayer -> SetupPlayerWindows -> SetWindowLocations ->
   ScrollReportToCurrentDate @162274, at every new turn, open, revert and hot-seat hand-over: FindDateMessageNumber @162308 finds the
   year's report 1011 ("Year %d:"), clamped to the scroll bar's range, at the top. The remake did that, but kept the last player's place
   when the next player's reports were as many: now a hand-over opens it at the year's first too.
8. ~~Battles~~ (done 7 Dec; `battleWindow`'s `volleys3` in js/skins/mac12/ui.js). Read line by line: HaveGroupShoot @e1cc2, BattleWait
   @e4d52, DrawLaserBlast @e4730, DrawExplosion @e4a3e, DrawOneGroup @e274e, DrawAllGroups @e267c, DrawShipPicture @1346ea. 'Stup' 1000:
   +0x48 Fully Animated (1), +0x4a Groups Shoot Together (1), +0x50 the battle speed, a long (10: the Preferences' scroll bar writes it),
   +0x54 a bolt's step (1 tick). What changed:
   - **The timing** is HaveGroupShoot's deadline D: now + T (the battle speed) as a group starts to fire; each shot: T more for a kill
     when Fully Animated and (shooting apart, or the volley's last shot); the drawing; BattleWait until D, at most 30 ticks a call (the
     remake had no cap); a kill when Fully Animated draws the group whole again; D = now + T after a drawn shot. Together, only a shot that
     empties its target (sound 3003, T more) and the volley's last (its sound by the volley's damage, T more for a kill) are drawn; the
     first undrawn shot of a volley waits for D, so the pause comes before the volley's one bolt.
   - **The Preferences' choices** now work in the window: Battle Speed (4-60 ticks), Fully Animated (off: DrawExplosion draws nothing, not
     even the bursts; no T for kills, no redraw) and Groups Shoot Together (off: every shot drawn with its own sound, by its own damage).
     3.0.1 replays a battle from its record with the Preferences of the moment (ReviewBattle @e2d36 calls DoOneBattle with 1), so the
     record keeps every shot: rules-301's `shoot` puts the shots not drawn with the defaults on the next event as `pre` (with `s1`, a
     drawn shot's own sound, and `l`, a volley's last shot). Display only: the digest without the shot lists is unchanged, patched and not;
     with them 301 is now 992513c6bc9ac3fb.
   - **The bolt** paints its last step black, as DrawLaserBlast does (the remake put back what was under it): a star or "Round" under
     the path goes with it until DrawOneGroup draws the stars again.
   - **The planet's people** are written only when the planet is its side's only group, the viewer is the defender, or the planet has
     been shot this battle (DrawOneGroup's DAT_00efdd24; 4.0.5's shot 116 shows the blank).
   - **In colour the right-hand side's ships face left** (DrawShipPicture's last flag 1 copies the picture mirrored, column by column; the
     planet's is not; black and white never): 4.0.5's shot 116.
   DrawAllGroups' "no information" case and the cross over a side's face were already as the code has them.
9. ~~The report bubble's "hot-seat branch"~~ (confirmed 7 Dec; it is not one): DrawAnnounceBubble @1618cc's second branch, once every
   report is announced, is Fix Spending's (FixNextSpendingBar @d2552: ICON 3110, its line, STR# 4000.22 while slots are left), which
   the remake had built (`fixStep`).
10. ~~Send Message: Everyone's icon~~ (done 7 Dec): SendMessage @140fa2's case 0 gives the Everyone cell icon 0x3f1, 1009 (ICN# in the
    program, icl8 in the Color Picts file): the grey ball with the red cross, which the remake already had (it draws "No One" with it). Its
    459 pixels match Jake's shot 075 exactly.

15. ~~The fleet drag line~~ (done 7 Dec): FollowPathDrag @15118e read in full with ClickInGalaxyMap @1501e0, PickStar @15039c,
    DeterminePath @130686 and MapLine @151ac6, and the remake made to follow it (`pick301`, `starDrag301`, `drop301`, `edge301` in
    js/skins/mac12/ui.js; hooks `starAt`, `starDrag`, `dragKeep`, `dropFleet` in js/skins/classic/ui.js). Found different and fixed:
    a press anywhere on a star (PickStar: the first star in the galaxy's order whose cell is within one of the pointer's, a gone
    supernova skipped) picks it and drags its selected fleet, where the remake had an unseen handle the size of the icon; with no fleet
    of yours there, or a satellite, the line is drawn all the same (grey, with its distance) and letting go does nothing; over empty
    space the line stays on the last star; let go over empty space, nothing (the remake cleared the orders); on the fleet's own star a
    press under 16 ticks does nothing and a longer one clears the orders with sound 4000 even when there were none (the remake: 700 ms,
    and only with orders); out of reach, ALRT 3330 the first time and no sound (the remake also played 7016); a fleet marked for
    scrapping now gets StandardAlert 22 (STR# 4001 item 22) as a box, not a toast, and only when the star could be reached; an empty
    colony ship sent to a star not yours gets StandardAlert 15 (the remake had none for 3.0.1), unless it leaves a colony of yours being
    abandoned; near the map's edges the map scrolls while the button is down (2 cells at zoom 17, else 3). Checked in the browser,
    3.0.1 and Mac 4.0.5 rules: orders given, kept over empty space, kept on a quick click, cleared on a long press, ALRT 3330, the
    grey line from a star without a fleet, the edge scroll. **Inferred:** how often the edge scroll steps; the program steps once
    each time round its loop, as fast as the machine runs it; the remake steps once a tick (60 a second).

**(d) Look, against Jake's captures:**
11. ~~Build / List Ship Types~~ (done 7 Dec): the type list's pictures were on black. DrawShipPicture @1346ea at size 30 (the list's LDEF
    1002 is handed it; InitShipTypesList @131e9a) draws the picture on black off screen and inverts it in hilite mode in colour, notSrcCopy in
    black and white (MYBITSPROC's mode 4): black and white swapped, so an unpicked row shows on white and the picked row, inverted again by
    the List Manager, on black (shot 065; `swapBW30`). The list now has its own scroll bar (item 8 of DITL 6000, (4, 4, 218, 141): the
    view inset 1 with the bar's 15 off the right), its cells 53 high, the names in Geneva 9.
12. ~~Organize Fleets~~ (done 7 Dec): the pile's picture is DrawOneOrgFleet @13459a's size 30, so on white as well (the 120 x 40 rectangle
    was right: shot 069's narrower look is the picture's own margins and the white ground); the dragged pile inverted (black, the picture
    unswapped). DITL 6060's two lines are "•", 0xCA and a space before the words: the gap now matches the shot.
13. ~~The panes' scroll bars and colours~~ (checked 7 Dec against shot 012): the bars and the panes' greys and bar colours already matched
    (the 8-bit screen's, `css8`); the Tech bar's colour moves with its length (its hue is -(200 x length + 1)). One fix: DrawBudgetRect
    @155c86 paints the strip right of the budget from the pane's top, so the corner above the budget's scroll bar is grey (it was left white).
14. ~~Dragging the drag bar~~ (done 7 Dec; 4.0.5 the same, @110a10 and 'Stup' +0x80): ClickInDragBar @150de2 drags the bar's outline
    (DragGrayRgn, up and down, the pointer held to 129 .. the foot less 100 and the bar's width; let go outside, nothing) and sets 'Stup' +0x70
    to the fleet rect's foot plus the move, held to those, then down to 129 + 10 k; GrowMapWin @1523fc lays out from it (the fleet list ends
    there, the bar 1 to 4 below, the money pane 4 to 38, the players and budget below) and puts it back to 129 when less than 85 would be left.
    `dragBar301`, kept with the Preferences.

**(e) Not built by choice** (no change unless Jake asks): the System 7 file boxes, Personalize, ~~Please Identify Yourself~~ (24 Dec 2026: asked as 3.0.1
asks it, `docs/game-file-20.md`, "Who is playing") and the new player box (the remake sets players at New Game: the Ho! menu's "New game options…"), Balloon Help and the Application menu (their
icons are drawn, 7 Dec: shot 012's pixels in colour, the 1-bit icons in black and white; the menus don't open), printing, network and file alerts, the save question (the remake saves by
itself; File > Save keeps a copy to come back to, 7 Dec: `saveCopy`); the bubble's Review button is hidden (battles open from the Report
Window).

## Next (the log to 7 Dec; the current list is "What is left" above)

0. ~~The display audit's 17 gaps~~ (done 2 Dec: the table, "Windows from the menus"; `node tools/display-audit.js mac301 --gaps`
   shows none). Jake's shots 197-209 (2 Dec) caught Preferences, the empty Halls, Graph History, Dip Into Savings and Surrender To;
   Auto Play, its Config…, a Hall entry's Details and Years Per Turn are still uncaptured and open with the i.
   (6 Dec: Claude captured About, Auto Play, Config… and Years Per Turn from the real 3.0.1 in SheepShaver on Mac OS 9, in black and white
   and in colour (with "Ho! 3.0 Color Picts" from the second disk, 256 colours): mac3 and mac3c both match;
   their i is gone. The program's dialogs are plain boxes (dBoxProc), no title bar or close box: panel.css's black-and-white frame. Config…
   opens over Auto Play, which stays on screen behind it (under20). Only a Hall entry's Details is still uncaptured.)
   (6 Dec, later: the alerts and the Hall Of Shame's Details, in colour, from the same SheepShaver setup. Abandon Planet asks 3410 / 3420 by the
   colony's income, or nothing for a new colony (it starts at -$7,501), and only when it sets the mark; the Galaxy menu then reads "Don't
   Abandon Planet" (`abandon301`). The fuel alert 3330 comes once a session (`outOfRangeAlert`); 3280 at a 21st ship type; the surrender
   question (3380 / 3390) comes over Surrender To, which stays behind it, and Cancel closes both. Every ALRT's picture is PICT 3020 in black
   and white, in colour too (`alert301`, `BW3020`). Play a Game 3180 comes after Please Identify Yourself when the Player Password is
   "Joshua" (seen 24 Dec 2026, and the remake asks and greets the same); Save Before Closing 5000 has the system's caution icon (the remake saves by
   itself). Still uncaptured: ~~the Hall Of Fame's Details (4100)~~, Quick Help 3010 (no caller found), and ~~the Ship joke 3030~~ (both
   captured 21 Dec 2026 in Basilisk II, item (a) above). The Hope joke 3020
   was captured in Mac 4.0.5, whose Abandon code and alert resources are the same. The standard alert (DLOG 6140 / 6141, `std301`) is
   not an ALRT: on a colour screen it draws the colour guy (4.0.5 in SheepShaver; 3.0.1's StandardAlert picks 6141 by the screen's depth
   the same way, and the resources are the same), so mac3c's shows the colour picture and mac3's the black-and-white one. Then captured
   in 3.0.1 itself (Go To Fleet on a fleet in hyperspace), with the gift limit 5010: both as 4.0.5's. Go To Fleet closes the list before
   the alert (ListAllFleets disposes the dialog first); the remake kept the list open behind it and now closes it.)
   `tools/mac301-dialogs.js` opens each from the menus for a screenshot (no server needed).

1. ~~The main screen's arrangement.~~ Done: `js/skins/mac3/ui.js` sets `window.HOMAC3` and loads `js/skins/mac12/ui.js`
   (`HOMAC_VERSION` '3.0.1'), which gives 3.0.1 only `window.HOMAC301` (the panel's arrangement, `panel301`; the Tech Spending
   window's words); then `js/skins/mac3/pictures.js` (the old `mac3/ui.js`). The arrangement's CSS is `js/skins/mac12/panel.css`.
   2.0.1's map keys (KeyTheHo, KeyPlanet, TabThroughFleets) and report click are off in 3.0.1: their routines differ.
   (The 16-17 Nov work branch for this is merged into `main`.)
2. Each changed pane from 3.0.1's own routine, one commit each, this table updated in the same commit: ~~`DrawIncomeRect`~~ (done),
   ~~`DrawPlanetRect` + `DrawPieChart`~~, ~~`DoGratuitousGraphics`'s turning planet~~ (done; its second part, the map's twinkling
   stars, goes with the map), ~~`DrawFleetRect` + `DrawSelectedFleetInfo`~~ (done), ~~`DrawBudgetRect` + `DrawHBarControl`~~
   (done, with `DrawIconRect`), ~~`DrawVBarControl`~~ (done). Next:
   - ~~The map's stars~~, ~~fleet paths and the drag line~~ (done: see the table).
   - ~~`UpdateReportWin` + `DrawMessage`~~ (done).
   - ~~`DrawAnnounceBubble`~~ and the End Turn button's place (done).
   - The main screen is now whole. Real-play (17 Nov): `mac3c` and `mac3` pass at desktop and phone-l, 9/9 bars (the panes' canvases
     list their bars in `data-bars` for the tool); `mac2c` still passes; pad and 4k pass too (both skins, 9/9 bars). At 4k the map is the original's size, one CSS pixel a pixel, so
     the galaxy fills its top left, as in the 2.0.1 skins. Then (Jake, 17 Nov: "scale the whole Mac", every Mac skin): the Mac's
     screen is made as big as the window allows (`setMacScale` in `js/skins/mac12/ui.js`): x1.5 at 1280x960 and 1512x982, x2 at
     2560x1440, x3.5 at 4k; phones and the pad as before. Real-play passes `mac12`, `mac2`, `mac2c`, `mac3`, `mac3c` at all four
     sizes. Before staging: Jake's look.
   - ~~The menus~~ (done 17 Nov: `menuLayout301`, the Menus table). Every Mac skin's menus now write their keys ⌘N, as the MENU
     resources do (they wrote the DOS skin's "[N]").
   - ~~The start-up and new game screens~~ (done 17 Nov: the table). The 2.0.1 dialogs' CSS (`.dl20`, the colour frame, the status
     bar) moved to `js/skins/mac12/panel.css` for both. Real-play presses a dialog's default button after End Turn (the play-alone
     question); `mac3c`, `mac3` pass at desktop and phone-l.
   - ~~List of All Fleets, Explored Stars, Compare, Skills~~, ~~Organize Fleets~~ (done 17 Nov: the table).
   - ~~Build / Design Ships~~ (done 18 Nov: the table). ~~Give~~, ~~Alliances~~, ~~Send Message~~ done: every window from the menus is built. ~~The battles~~ (close, 18 Nov: the table). Next: the end of the game (the plan's session 4).
   - **Jake's 18 Nov play-test** (Retina MacBook Air, Firefox), one commit each:
     1. ~~Battle timing~~: done. 3.0.1 works the battles out in the update without showing them (DoBattleStage passes 0 to
        DoOneBattle); `GoToNextAnnouncement` @161bc8 calls `DoMessageAction(report, 0)` @161e44 for each report as it is announced,
        before it selects the star and draws the bubble, and for a battle report (0x407 / 0x408) with Review Event Battles on (Stup
        +0x46) that is `ReviewBattle` @e2d36. The 3.0.1 skins no longer play every battle before the reports (`afterTurn12`, kept for
        1.2 and 2.0.1 until 23 Dec 2026: theirs show a battle at its report too); `T.battleBeforeCard` has the report card open the battle first, the previous bubble left under it, then draw
        its own card. Checked with a staged battle at the home star: "Year 2010:" card, the battle, its report, the metal report.
     2. ~~Battle drawing~~: done. rules-301's `shoot` wrote no sound, damage or people on its shots, so a ship destroyed never got
        DrawExplosion's ovals, the planet's people changed only at a round's end, and every burst fell at the cell's corner. Now it
        records what `HaveGroupShoot` @e1cc2 draws with 3.0.1's 'Stup' 1000 defaults (+0x48 = 1 full animation, +0x4a = 1 groups shoot
        together): a shot that empties a group (3003) and each volley's last shot (3003 if it killed, 3002 at the planet, else by the
        damage since the last drawn shot x 10 / hit points), each with `dm` (the group's damage so far: the burst at dm mod 103, dm mod
        23) and the planet's people (`php`); ships killed between drawn shots are events marked `q`, counted, not drawn. The window
        (`battleWindow`, V3): 10 ticks a drawn shot (long +0x50; 2.0.1's 30), the time again for a kill; after a hit the picture is not
        redrawn (DrawOneGroup @e274e's picture flag 0), so the bursts build up on it as in shots 043, 130-134; after a kill's ovals the
        group is drawn whole again. The rays: shot 130 shows the original's bolt ending at the planet cell's edge (x 299), 40 pixels
        short of the planet in the cell's middle, as DrawLaserBlast @e4730 aims it; the remake already did the same: left as it is.
        The window under the Mac's scale is now the program's 445 pixels zoomed with the Mac (it was 890 zoomed again: taller than a
        laptop's page, its heading off the top). The game is the same (the digest without the shot lists is unchanged, patched and
        not); the 3.0.1 digest with them was 4f210f392b431993 (now 992513c6bc9ac3fb: item 8).
        Jake's look (18 Nov, Firefox): a battle with more than one group a side drew only the first row's picture (drawGroup's new
        picture flag was filled by forEach's index): fixed. The report card and End Turn showed Firefox's selection tint and a click
        on them could be lost to a drag: #mapwrap and #msg are now unselectable, and a picture's drag is cancelled there.
     3. ~~The modern conveniences' battle speed~~: done. The classic battle windows' Speed list (Slow / Normal / Fast / Skip to the end,
        `openBattle`, `openBattlePanel`) is gone, and "battle speed" is out of the modern conveniences' words (five languages). The
        programs' own battle speed settings (1.2's, 2.0.1's, DOS's, Windows', 5.0.5's Battle Review Speed) stay: they are the originals'.
     4. ~~Zoom~~: done. (a) The wheel (js/skins/classic/ui.js `wheelZoom`): a trackpad's many small wheel events are added up, and a
        skin with zoom levels of its own (the Mac, Amiga and framed DOS skins) steps one level a swipe (then waits for the swipe to end,
        or 0.9 s); a trackpad pinch (wheel + ctrlKey) likewise; a finger's pinch steps a level for each 0.35 of its log. Other skins zoom
        smoothly by the delta. (b) "Opens far out": the remake stacked Tech Spending and the Report Window under the panes, so the
        column was ~760 Mac pixels high and `setMacScale` stayed at x1 on a laptop (1470 x 832: the map at the original's 17 in a
        1100-pixel window). Now they are in `#main`'s bottom row as on the original's 640 x 480 screen (shot040: Tech Spending under
        the panes, the Report Window 253 wide at the screen's right under the map, white between): grid cells, not fixed boxes, so the
        Mac is 480 high and scales x1.5 at 1470 x 832 and 1280 x 720, x2.25 at 1920 x 1080. The opening zoom stays the original's 17
        (now x1.5); the modern conveniences' closer zooms are unchanged. A page 760 wide or less keeps them in the panel's column.
     5. ~~Hall of Fame / Shame by ruleset~~: done. Each entry this computer writes keeps its ruleset and skin (`e.rules`, `e.skin`;
        older entries take their Hall's ruleset). The Hall window (classic `openHall`, which the Mac and Windows skins dress) has an
        Edition list: this game's edition (the default: the version's own Hall, as it kept it), All editions (newest first, with an
        Edition column), or another edition with a Hall (3.0.1, 4.0.5, Mac 4.0.5). Each row's date, Details and Play Again are its own
        edition's. "Everyone" (the shared Hall) follows the same list: the cloud keeps a Hall per ruleset already. ~~Not done: the skin on
        the shared Hall; the iOS skin's own Hall window has no Edition list~~ both done 14 Dec 2026 (`docs/STATUS.md`, Online).
   - Smaller leftovers in the done panes: ~~"Sort" above the budget bars~~ (done 7 Dec), ~~the drag bar's resizing~~ (done 7 Dec, item 14)
     (`ClickInDragBar`), and ~~a real System 7 scroll bar for the three lists~~ (**done 7 Dec**: the look matched shot 012 pixel
     for pixel; the behaviour now follows the code, `track301`: ContentClick tracks the control (FindControl, TrackControl), an arrow
     moves a line, the track above or below the thumb a page (the refCon, GrowMapWin: 3 lines in all three panes; 4.0.5's colonies
     their rows less 3), held it repeats while the pointer stays in that part (CONTROLPROC: every 6 ticks, 4.0.5 every 3), and the
     thumb drags as a grey XOR outline, the list moving when it is let go (ThumbMapWindow). Before, the players and budget bars
     moved a line wherever they were clicked and the fleets bar's track and thumb did nothing).
3. ~~Until a pane is done, keep the work off staging and live~~ (moot: the main screen is whole and on `main`, 17 Nov).

## The rule

The remake's Mac 2.0.1 code may be used for a 3.0.1 screen **only** where the tables above say the resource is the same and the
drawing routine is `same` or `same-code`. Everything else is built from 3.0.1's own resource and code, and checked against the
captures. Where neither the resource, the code nor a capture answers, the line says **not seen**, and nothing is filled in from
another version.

## Status key

`wrong`: the remake shows something else. `?`: not compared yet. `close`: matches but for listed details. `done`: matches.

## Start-up and new game

| Screen | Captures | 3.0.1 resource | Against 2.0.1 | Remake |
|---|---|---|---|---|
| Personalize your copy | 002 | DLOG 4030 | differs | not built, as in the 2.0.1 skins: the remake takes the name from New Game and the account (a licence name is never a stranger's) |
| Startup window, B&W and colour | 003, 009 | DLOG 1200, 1201 | same | close: PICT 1003 (colour 1002, the colour skin's p1003) over Open Game and New Game, framed as the 2.0.1 skins' (the same DLOG); the licensee's plate (PICT 4010, drawn by `GetLicensePict`) is not drawn |
| Name the new galaxy (System 7's file box) | 004, 164 | system | n/a | **not built** (23 Nov): the remake names the galaxy in New Game and saves by itself; a System 7 Standard File box (the folder pop-up, the list, Eject, Desktop, New folder, the name field, Save) would go in every Mac 2.0.1-4.0.5 skin |
| Open a game (System 7's file box) | 010 | system | n/a | **not built**: as above (Open lists the remake's saves in its own window) |
| Create New Galaxy | 005, 006, 165 | DLOG 6080 | differs | **done** (`createGalaxy301`): DITL 6080's rectangles; the four lists with Cluster and Diabolical, the computers' number and slider, Years Per Turn… and its years, Alliances, Cancel, Create. File > New… shows it alone (7 Dec, `cgDress`): the program's dialog frame, placed as shots 005, 006 and 165 show it (frame at (84, 56), `place405`'s rule: DLOG 6080 has no position word), frame and items on shot 006's pixels; the remake's own choices in the Ho! menu's "New game options…" |
| Please Identify Yourself | 007, 011 | DLOG 4000 | same | **done** 24 Dec 2026 (`identify`, DITL 4000's places; `RegisterOrCreatePlayer` @121c20 decides when): name and password, its alerts 3010, 3060, 3180 and line 26 |
| New player: name, skill, sex | 008 | DLOG 4010 | differs | not built (as 4000): the skill is New Game's, the sex the Preferences' |
| Play alone or wait for more humans | 015, 166 | ALRT 3230 | same window, items differ | **done** (`playAlone301`): asked at the year-2000 End Turn with one human until Continue (`EndTurnMenuCall` @120da4, the header's +6 byte); Wait leaves the turn unended, as `CheckTurnDone` does. ALRT 3070 (two humans or more) is not shown: the hot seat hands over instead |
| Status box (Writing Game File, Pass N for Player N, Battle Stage) | 017-019, 169-174 | DLOG 7000 | items same, window differs | **done**: 2.0.1's `status20` (the same items) in the colour Mac's frame (`html.col20`), "Writing New Game File..." (STR# 4000.1) after Create, the passes at each End Turn |
| Years Per Turn | not seen | DLOG 4120 | new | close (`yearsPerTurn301`, from DITL 4120 and `doYearsPerTurnDialog` @f0c28): the question, five radio buttons, Cancel, OK; user item 9 (74 x 74 at 80, 188): the picture (row "Years Per Turn's picture" below). **Captured** 6 Dec (SheepShaver, black and white): the layout and PICT 3020 as built |

## The main screen

| Part | Captures | 3.0.1 code | Against 2.0.1 | Remake |
|---|---|---|---|---|
| Arrangement of the windows | 012, 040 | `ResetWindows`, `SetWindowLocations` | same code | **done** (panes down the left: planet 68, fleets 65, money 34, players beside budget; Tech Spending under them and the Report Window beside it under the map, at the screen's right, as shot040 (18 Nov, second try: `#main`'s bottom row, grid cells zoomed with the Mac; the first, a fixed box over the map's foot, broke in Jake's Firefox); the heights measured in shot012/040: rules at 105/107, 170/172, 205, 370) |
| Map window: stars, names, fleets | 012-014, 066 | `DrawGalaxyMap`, `DrawOneColorStarSubProc`, `DrawOneBWStarSubProc`, `SetBlinkLocs`, `CalcFleetsAtAllStars`; zooms and scrolling as 2.0.1's (`ZoomIn`, `ZoomOut`, `ThumbMapWindow` same code) | differ | close (`drawStar301`, `mapUnder301`): black map, each star's blinking points, icons 32/16 or dots by zoom, halos (colour PICT 500/504/508 and smalls; B&W 502/503 and the ally's white cap), the abandoning pattern, ICN 3114 for your fleets and others', the satellites' ring, names white (condensed at 9); the Spiral/Cluster map of 2000 (PICT 6000, the disc, "Map will be created in 2010."); 2.0.1's zooms, cells and scroll bars; your selected fleet is dragged from its star. Zoom 6's dot colour and the stars gone nova done 7 Dec (items 4, 5); in the 2000 view a click on the map does nothing, as ClickInGalaxyMap (done 7 Dec) (the End Turn button's place: done, its own row) |
| Fleet paths on the map | 014, 066, 076 | `DrawFleetPaths`, `MapLine`, `DetermineArrowTips` | new; differs | close (`fleetPaths301`, `dragLine301`): the orders' lines 2 x 2 in the grey pattern, green (colony) or cyan, from where the fleet is; the drag line XORed white, light grey when out of reach, arrowheads, the distance on its black box; matches shot066. The "Show Fleets Paths" preference hides them (done 7 Dec). The drag itself is FollowPathDrag's (item 15, done 7 Dec): a press on the star, the line kept over empty space, its drops, alerts, sounds and edge scroll. Fleets in flight have no marker of their own (3.0.1 draws none). Left: the edge scroll's rate (inferred, item 15) |
| Planet pane (with the pie chart) | 012, 042 | `DrawPlanetRect`, `DrawPieChart`, `DoPieClick`; `DoGratuitousGraphics` | differs, new | close (`planetBox301`, `pieChart301`): words (STR# 1005, 4000), places, grey and the pie's colours (XWinProc @180bae's colour table, as an 8-bit screen shows them) and B&W patterns (ltGray, dkGray), PICT 600's ring, the drag; matches shot042. and the turning planet on black once terraforming or mining is done (`gratuitous301`: the strip by gravity, the night side's 224-frame cycle, ice caps and desert by temperature, the 14 stars that cross as a column because the program never spreads them; every 10 ticks as IdleTheHo). **done** but for a frame-by-frame check against a capture of the turning (shot012/040 are single frames; they agree) |
| Fleet pane | 012, 040 | `DrawFleetRect`, `DrawSelectedFleetInfo`, `DrawOneFleet`, `DrawOneOtherFleet`, `ClickInFleetRect`, `DrawDragBarRect` | differ | close (`fleetBox301`): the A5 world's rects (fleet 70..129, the black drag bar 130..132, the scroll bar 214..226 x 89..131), STR# 4000.11-.21, rows bold/italic/condensed, the selected row inverted, scrap's grey pattern, other players' rows (`rs.otherFleetRow`), a click selects. The drag bar resizes the panes (`ClickInDragBar`, item 14, 7 Dec); the scroll bar as shot 012's (item 13) |
| Money pane (Reserve Metal, Ship Savings, Total Money) | 012, 040 | `DrawIncomeRect` | differs | **done** (`incomeBox301`: STR# 1005.2-.9, the program's "(Int: %s)"; bold labels right at 87, values at 90, changes right at 225; grey 0xBBBB in colour; Ship Savings red when below 0; the rules at 32 and 225. Fields: +0x1c `p.metal`, +0x10 `p.savings`, +8 `p.net301`, +0x14 `p.oInterest`, +0x24/+0xc `p.chg`) |
| Players list and budget bars | 012, 040 | `DrawIconRect`, `DrawBudgetRect`, `DrawHBarControl`, `DoHBarClick` | differ | close (`lowBox301`): rects (players 0..67, budget 79..214, their scroll bars), rows of 18 and 14, icons, halo, crosses, checks; the heading (Sort, 0%, Log/Linear, 100%, ticks by GetHPercBarAmt); bar colours from the colour table (Ships' oranges by share, Tech's hue by length, colonies blue/green/red by terraform and mine), HSV edges, label colours, "Abandoning", the income of a finished colony; B&W black and 50% grey; drag via `rs.dragShare`, the heading switches the scale; matches shot040. Sort (SortPlayerStars, the button inverted while pressed) and the colonies in the kept order: done 7 Dec. The order of the players settled 7 Dec (DrawIconRect @155d9e draws them in player order, whose faces are numbered 0..n-1, so the remake's order by face is the same); the scroll bars and colours checked against shot 012, the corner above the budget's bar grey (item 13, 7 Dec) |
| End Turn button | 012, 031 | `EndTurnButtonShowing`, `DrawGalaxyMap` | new | close: PICT 5000 (colour) / 5500 at (3, 2) on the map once the reports are read (the classic button, placed by `afterMsg301`). EndTurnButtonShowing's conditions read (7 Dec, item 6): the remake's agree |
| Tech Spending window | all | `CreateTechWin`, `UpdateTechWin` (same code); `DrawVBarControl`, `DoVBarClick` | same code; differs | **done** (`techBox301`): the words as 2.0.1's (STR# 1001.12-13), grey in colour; the six bars, axis, ticks (the 50-pixel log table), the hue by height with its edges, the names alternating; a drag spreads the others; matches shot012 |
| Reports window | all | `CreateReportWin` same code; `UpdateReportWin`, `DrawMessage`, `DrawSpecial`, `ClickInReportWindow`, `AddNewMessage` | differs | close (`reportsBox301`): 2.0.1's rows (32 a report, icon then the wrapped sentence from 35), with DrawSpecial's face or cross over the icon (the template found by matching STR# 1000); the click as 2.0.1's (InvertRect 5 ticks, then the action); the last 80 reports kept (`rs.reportHistory`, digest unchanged). The first scroll position is ScrollReportToCurrentDate's, the year's report 1011 at the top (item 7, 7 Dec) |
| Report bubble on the map (--more--) | 016, 092, 108, 149 | `DrawAnnounceBubble` | differs | close (`afterMsg301`): 185 x 79 at the map's bottom left in PICT 5030/5530, the icon at (18, middle - 24) with DrawSpecial, the text from (58, 8), "more…" (4000.22) only while more follow; matches shot016. The remake's own Review battle button is not shown: 3.0.1's bubble has none (DrawAnnounceBubble @1618cc draws only the picture, icon, text and "more…"); stepping to a battle report reviews the battle when Review Event Battles is on (GoToNextAnnouncement @161bc8 calls DoMessageAction @161e44 with 0, which calls ReviewBattle only when 'Stup' +0x46 is set), and a click on it in the Report Window always does (DoMessageAction with 1). The second branch, icon 3110, is Fix Spending's (`fixStep`; item 9, 7 Dec) |

## Menus

| Menu | Capture | Resource | Against 2.0.1 | Remake |
|---|---|---|---|---|
| Apple | 031 | MENU 128 | differs | close: "About Spaceward Ho! 3.0…" first in the skin's "Ho! 3.0.1" menu, then the remake's own items; the About box is PICT 1000 / 1001 (DLOG 1100 / 1101, `DoAppleMenu` @f3b48: sound 10000 in colour). **Captured** 6 Dec (SheepShaver, DLOG 1101 black and white, 1100 colour): the picture and credits as built. **27 Dec 2026:** the licensee's plate is drawn (`CreateLicensePict` @c036a: "Licensed to:", the name, the organisation and the copy's number, made once and kept on the device), the name as DOS 2.0's; the colour picture has its own window, 384 x 316 (it had been squeezed into the black-and-white one); any key shuts it (`WaitForInput` @f3c24). Beside the captures the places are the same; Mac OS 9 draws its letters a little differently |
| File | 032 | MENU 129 | differs | **done** (`menuLayout301`): items, ⌘ keys (⌘† for End Turn & Switch Players) and dimming as `SetMenuItems` @f4492: Save and Revert dimmed (the remake saves every change), Force Turn Update for the first human with two humans or more, Page Setup and Print dimmed (no Mac printing in a browser) |
| Edit | 033 | MENU 130 | same | **done**: every item enabled, as the capture and the MENU's flags have them (1.2's and 2.0.1's dim them) |
| Options | 034 | MENU 131 | differs | **done**: Auto Play (dimmed for a player out of the game), Sound checked, I'll Update Turns checked and dimmed under two humans, Preferences, the two Halls (always enabled) |
| Ships | 035 | MENU 132 | differs | **done**: the words of STR# 1010 by the selection (Build/Design Ships… / Can't Build Ships Here…, Organize Ships… / No ships to organize…, Scrap / Don't Scrap Current Fleet, Review Battle at %s… / No Battles here…), dimmed as `SetMenuItems`; the windows they open are the table below's |
| Galaxy | 036 | MENU 133 | differs | **done**: Fix Spending dimmed while reports are unread; Abandon Planet on your colony ("Don't Abandon Planet" / "Abandon Planet", 1010.15/.16); Alliances, Give, Surrender, Send Message dimmed in 2000; Alliances, Surrender and Armageddon dimmed for a player out of the game; Armageddon checked while the switch is on. Graph History opens the remake's players-and-history window (3.0.1's Graph, DLOG 6055/6056, is not in Jake's games) |
| Window | 037 | MENU 134 | differs | close: both windows checked; Zoom In / Out dimmed at 17 / 6; Hide / Show Information (⌘I, 1010.11/.12) takes the info panes off (`ShowHideMapInfo`: their width 226 or 0); the map window does not grow into their place yet. Clean Up Windows does nothing (the windows are always where `ResetWindows` puts them) |
| Help (System 7's balloons) | 038 | system | n/a | not built (the system's, not the game's; the remake's hover help stands in) |
| Application menu (System 7) | 039 | system | n/a | not built (the system's) |

## Battles

| Screen | Captures | Resource / code | Against 2.0.1 | Remake |
|---|---|---|---|---|
| Battle window | 020-030, 043-064, 077-107, 110-148, 176-193 | DLOG 7010, 7011 | same | close: 2.0.1's `battleWindow` (the same DLOG; `HaveGroupShoot` the same code) with 3.0.1's `DoOneBattle` @e0aee differences: no title bar, Chicago and Geneva (the skins' bitmap faces), the name at the face + 67, each side's luck (ICN# 3141 + luck, 3140 bad, 3142 good, none for 0: rules-301 keeps it on the record as `lk`, display only, the digest unchanged), the Skip / OK button with OK's default ring. The battle routines read line by line (7 Dec, "What is left" item 8): HaveGroupShoot's timing, BattleWait's 30-tick cap, the Preferences' Battle Speed, Fully Animated and Groups Shoot Together, the bolt painted black, the planet's people hidden until it is shot, the right-hand ships mirrored in colour. |
| Shots, explosions, ships lost | same | `DrawLaserBlast`, `DrawExplosion`, `DrawShipPicture` | differ | close: 2.0.1's drawing, the colour bolt and ovals in the colour skin too (`DrawLaserBlast` is 764 bytes in both; `DrawExplosion` 594 / 586, `DrawShipPicture` 1416 / 1424: not compared line by line) |
| Won / lost / destroyed at once (the words under the picture) | 041, 063, 047, 107 | code | ? | close: STR# 1030's lines at (155, 135) and (155, 150), PICT 3000 / 3500 (won) and 3010 / 3510 (lost) at (180, 175), as `DoOneBattle` draws them; the no-information lines at (155, 85) and (155, 100) |

## Windows from the menus

| Window | Captures | Resource | Against 2.0.1 | Remake |
|---|---|---|---|---|
| Build / List Ship Types | 065 | DLOG 6000 | differs | close (`build301`, from `BuildDesignShips` @131150, its item cases in the assembly's jump table, `SetButtonStates`, `FindMatchingType`, `CopyInfoAndCalcCost`, `DRAWSHIPMONEYBAR`, `DRAWMETALBAR`): DITL 6000's rectangles; the type list newest first with the count ordered; picking, the Class menu and the five scroll bars (the matching type or a new design with a new name); renaming (15 letters); + / - / the field a ship at a time (development cost while never built, the metal and debt alerts 4001.19 / .25, a new design made a type first: 4001.5, ALRT 3280); Scrap All / Don't Scrap taking back the orders; OK builds them all at once. The unpicked pictures on white and the list's own scroll bar, 53-pixel cells, Geneva 9 (item 11, 7 Dec): matches shot 065 |
| List of All Fleets | 068 | DLOG 6030 | differs | **done** (`fleets301`): DITL 6030's rectangles; the rows of STR# 4000.24-27 in `InitFleetsList`'s order (no satellites; swap-sorted by Ship Power, CalcShipPower, or Ship Class), the first row picked; Go To Fleet as `ListAllFleets` (the standard alert 4001.14 for a fleet in hyperspace, DLOG 6140 / 6141). Its arrival years count ten a turn, as the program does (patch: `listYears`) |
| Organize Fleets | 069 | DLOG 6060 | differs | close (`organize301`, from `OrganizeFleets` @133d14 and `DrawOneOrgFleet`): DITL 6060's rectangles with Next Type; twelve 135 x 45 piles in three columns of four, the count at the left and the small ship picture 15 in; a drag moves one ship (Shift: the pile); Group All, Divide All (total / 12, the rest in the last; the assembly empties the other piles, which the decompile drops); OK with the ruleset's fuel / built-this-turn / colonists rule (`organized301`); Next Type opens the star's next design. The pile's picture on white, its size DrawShipPicture's 120 x 40 (item 12, 7 Dec): matches shot 069 |
| Compare Players | 067, 070 | DLOG 6050 | differs | **done**: the classic page's chart at DITL 6050's rectangles (rules-301 `compare.layout`), now in the program's dress (no title bar, the colour frame, Chicago: `html.mac301 .origdlg`) |
| Skill levels | 071 | DLOG 6100 | window differs, items same | **done**: the classic page's list at DITL 6100's rectangles, in the program's dress |
| List of All Explored Stars | 072 | DLOG 6040 | differs | **done**: the classic page's 3.0.1 list (`InitStarsList`'s order) with 3.0.1's rows (`MakeOneListedStar`: the star's icon, name, temperature, gravity, metal; no Own column; `rs.exploredList.icon`, `status: false`) at DITL 6040's rectangles with the Sort By menu; since 21 Dec 2026 the program-dress window 4.0.5's is (`stars405`, (a2)), its bottom row 0 pixels from 072 |
| Alliances | 073 | DLOG 6110 | new | **done** (`alliances301`, from `DoAlliancesDlg` @1432a4, `InitAllianceLists`, `SetAllianceLists`): DITL 6110's rectangles; the four lists by whether you like them and they like you, four cells across, the players still in (yourself too, icon 1000); a click moves a player across (on yourself a beep); OK keeps it (the remake's allies, `HO.setPact`) |
| Give Stuff | 074 | DLOG 6120 | new | **done** (`give301`, from `DoGiveThingsDlg` @1437e0, `InitGTPlayerList`, `SetCellsToPlayers`): DITL 6120's rectangles; the other players still in, 5 x 4 cells of their icons and names, the first picked; the two fields kept between 0 and what you have; Give (default) under Cancel, sound 5000; three gifts a turn: ALRT 5010 with STR# 1020.21 |
| Send Message | 075 | DLOG 6070 | differs | close (`chat301`, from `SendMessage` @140fa2; the messages are the engine's `cannedSteps`, 3.0.1's codes $40a-$417): DITL 6070's rectangles; the steps' prompts (STR# 3002, then the message's own), the left list of what is chosen (a click takes it back), the right list's choices (the players still in and Everyone; ICN# 3000-3013; the stars or players named); Erase dimmed with nothing chosen, Send only with a whole message and Done dimmed then; a sent message (sound 5000) starts the window again; ten a turn: ALRT 5010 with STR# 1020.17. Everyone's icon is 1009 (item 10, 7 Dec) |
| Preferences | 197 | DLOG 6150 | differs | **done** (2 Dec, `prefs301`, from `DoPreferences`): DITL 6150's rectangles; the six check boxes (Show Fleets Paths, Automatically Sort Planet List, Show Event Messages, Review Event Battles, Fully Animated Battles, Groups Shoot Together; 'Stup' 1000's defaults), the dimmed password field, Battle Speed (4-60, default 10) and Polling (1-30 s, default 8) scroll bars; Cancel, OK. Within a pixel of 197. Modern convenience: Remake options… |
| Graph History | 201 | DLOG 6055, 6056 | new | close (2 Dec, `graph301`, from `DoGraphDlg` and `SaveGraphInfo`): the last 100 turns, each series scaled to 127 (money rounded up to 50,000s, older records rescaled), the techs as your share of the players still in; legends, the axis and a year every 100; the nine icon cells toggle a series (kept, default the first three); black and white with QuickDraw's patterns. The colours are shot 201's (DRAWGRAPHBARS draws all nine series' swatches under the icons, so the shot shows every one), the patterns from their A5 offsets |
| Auto Play, Config… | none | DLOG 4020, 4021 | new | **inferred** (2 Dec, `autoPlay301`, `config301`): DITL 4020's three choices, Config… dimmed unless the computer plays, the message seconds (0-15, default 2); 4021's two scroll bars. **Captured** 6 Dec (SheepShaver, black and white): as built; Config… opens over Auto Play, which stays behind it, both boxes at DLOG's top (106, 68) |
| Hall of Fame, Hall of Shame | 198, 199 | DLOG 4080, 4090 | new | **done** (2 Dec, `hall301`): the list, Details, Play Again (`Hh.again`), OK at DITL 4080 / 4090's rectangles; nothing picked on opening. Matches 198 / 199 (empty). Modern convenience: All editions… |
| A Hall entry's Details | 4110: SheepShaver 6 Dec | DLOG 4100, 4110 | new | **done** for 4110 (`details301`): the game's summary at DITL 4100 / 4110's rectangles with PICT 3500 / 3510; Shame's matches the capture. Fame's (4100) still opens with the i |
| Dip Into Savings | 202 | DLOG 4070 | same as 4.0.5 | **done** (2 Dec): 4.0.5's `dip405` (the same DLOG), with 3.0.1's limit and amount (rules-301 `dipLimit`, `dipAmount`). Matches 202 |
| Surrender To | 208 | DLOG 6130, ALRT 3380, 3390 | new | **done** (2 Dec, `surrender301`): the players still in, then No One; the first pick follows the original's index (the cell numbered by your player id: its bug, kept); the alert's Cancel takes it back. Matches 208 (the cells' names in Geneva 9, as 074 and 208) |
| Years Per Turn's picture | none | DLOG 4120 item 9 | new | **inferred** (2 Dec): PICT 3520 (colour) / 3020 (black and white) at item 9's rectangle, as DRAWBWCOLORNEUTRALGUY. 3020 and 3520 **captured** 6 Dec (SheepShaver, black and white and colour) |

## End of the game

| Screen | Captures | Resource | Against 2.0.1 | Remake |
|---|---|---|---|---|
| A player eliminated (report bubble) | 149, 194 | code | same | **done**: the report bubble with the player's crossed-out face (checked 23 Nov) |
| You won | 150 | ALRT 5040, 5041 | window differs, items same | **done** (23 Nov): 2.0.1's `alertById20` 5041 (colour) / 5040: the plain alert, the two lines at the top left, PICT 3530 / 3030, OK; it had been the classic window with a close box |
| Name a Star | 151 | DLOG 4050 | window same, items differ | **done** (23 Nov): 4.0.5's `nameStarLayout` (the same DLOG 4050 in both, audit dialogs-301.tsv): no title bar, Chicago, PICT 3500, OK only; 26 Dec 2026: a taken name shuts the window, says so in the standard alert (4001.18) and asks again with an empty field (@1424b2); its words fit in German, Turkish and Spanish; 27 Dec 2026: every pixel as the running 3.0.1's (`captures-basilisk-2026-12-21/03`), and Return on You Won leaves it open |
| Armageddon questions | 152, 153 | ALRT 3240-3255 | mostly new | **done** (23 Nov): 4.0.5's `armAsk405` (the same ALRTs), now with each second question's own buttons ("That’s It!" / "Never mind", rs.armageddonButtons), in 4.0.5 too, whose second question had fallen to the classic box |
| Armageddon on the map | 154-163 | code | new | **close** (23 Nov): 4.0.5's `beforeCard405` (the shake, the stars red, the supernova icons and flash: 3.0.1's DoArmageddonGraphic and DoSupernovaGraphic take the same steps, a few bytes apart) |
| You lost | 195 | ALRT 5050, 5051 | same | **done** (23 Nov): as You won, 5051 / 5050 with "Oh, well…" |

## Not in Jake's games (the resource decides; marked so in the remake)

About (DLOG 1100, 1101, 1150, 1151; since caught in 205), the Halls' Details (4100; 4110 since captured in SheepShaver, 6 Dec), Join Fleets (4060), Abandon a planet (ALRT 3410, 3420; since
captured, 6 Dec), Hope and Ship jokes (3020, 3030), Print (4040), Auto Play (4020, 4021; since captured, 6 Dec), Quick Help (3010),
Fleet can't reach (3330), Too many ship types (3280), Save before closing (5000) and Play a Game (3180) (these four since captured, 6 Dec).

Not shown by 3.0.1 at all: the spending warning (ALRT 5060 is still in its resources, but 3.0.1 has no `GiveSpendingWarning`, the
1.2 / 2.0.1 routine that asked it; the Windows 4.0.5 program has neither the routine nor its words, and Jake saw none in three turns of a
colony at zero, 17 Nov). The rulesets say so already (`underfunded: undefined` in js/rules-301.js and js/rules-405.js).
