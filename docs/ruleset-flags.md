# Optional ruleset flags the skins read

A ruleset (`js/rules-<id>.js`) can set these to change what the skins show; each is documented
again where it is read. (Moved here from the README on 7 Dec 2026, unchanged. The engine's own
hooks, where a ruleset can replace a step of the turn, are in `docs/fallbacks.md`.)

- `rs.evacuateCommand`: `false` when the version had no command to give up a colony (1.2
  and 2.0); the Evacuate button and "Evacuate planet…" then never show. Evacuate is a
  rule, not a modern convenience. Left out (or `true`): they always show.
  (`js/skins/classic/ui.js`, `evacuateShown`)
- `rs.barScale`: `{ budget, tech, toggle }`, each `'log'` or `'linear'` (left out:
  linear). The budget and technology bars are drawn, and set by a mouse, a pen or a
  finger, on that scale: the log scale every version has (engine `BAR_SCALES.log`: a
  bar's fraction x is worth trunc((e^(77x / 32.11 + 2.302) − 10) × 10) per mille, the
  end 1,000; Mac `InitHLogBarAmts`, 5.0.5 `FUN_100895a0`, iOS `initHLogBarAmts`). iOS,
  5.0.5, the Palm, 4.0.5 and 3.0.1 use it for both; 2.0 and 1.2 for the technology bars
  only, the budget bars being linear. `toggle` (1.2 to 3.0.1): a click on the Budget
  heading switches the budget bars between the two, kept per ruleset in the browser.
  `HO.barScale(G, kind, pick)` gives the scale. (`js/skins/classic/ui.js`, `bar`)
- `rs.barLocked(G, player, slot)`: a budget bar the version locks, or null: `{ text,
  free, dip, silent }`, its words drawn in the bar's place (5.0.5, iOS, Palm:
  "Evacuating", a finished colony's income, Savings while dipping "-N% (…)"; 3.0.1 and
  4.0.5: a finished colony's "$" income), `free` when it can still be dragged (3.0.1's and
  4.0.5's finished colony at star 0), `dip` when a click opens Dip Into Savings (5.0.5,
  the Palm), `silent` when a refused click makes no beep (iOS, the Palm). Left out:
  nothing is locked (2.0, 1.2). (`js/skins/classic/ui.js`, `bar`, `renderPanel`)
- `rs.battlePanel(G, battle, state, viewer)`: the battle window's ship panel as the
  version showed it, made with `HO.makeBattlePanel(cfg)`: the heading and closing lines
  and two columns of groups, each with its words ("3 Lancelot (5/4) Fighters", "one dead
  …", the colony's people), the owner's name and the side's luck where the version drew
  them. The skin draws it (`openBattlePanel`; `T.battleBg`, `T.battleFont`). Left out
  (Claude, Gemini): the remake's own battle window.
- `rs.dragShare(G, player, slot, newPerMille)`: the version's own way of dragging a budget
  bar (2.0 and 1.2: the others move in proportion, with a floor of 0; only a new
  colony's first share uses the least-share floor). `slot` is `'tech'`, `'savings'` or a colony's star id;
  it returns the new shares in per mille (`{ tech, savings, col: { [starId]: pm } }`) or
  sets `player.budget` itself. Left out: the others are scaled in proportion, as before.
  (`js/skins/classic/ui.js`, `dragBudget`)
- Units the skin writes, which a ruleset must read in these units (`tools/human-play.js`
  checks every ruleset): `player.talloc` (the Technology bars) as fractions of 1 adding up
  to 1 once drawn, though a ruleset starts them in its own units (per mille but the Claude
  rules), so a per-mille ruleset reads a total of 2 or less as fractions (`research505`,
  4.0.5's `research`) or scales by the total (2.0, 1.2, 3.0.1); `player.budget` as fractions
  of 1 (rulesets with per-mille slots go through `keyPm` / `setKeyPm`); a colony's
  `terra` (Terraform / Mine) and `ship` (Shipbuilding, 2.0 and 1.2) as fractions of 1,
  read back by `bars20`; `player.dip` in percent (`rs.dipSet` when given); a fleet's
  `stance` ('normal', 'offensive', 'defensive') and `delayed` (arrive late); designs in
  tech levels. (`js/skins/classic/ui.js`, `renderPanel`, `planetBox`, `yardBox`)
- `rs.hints`: `false` when the version had no between-turn hints (1.2, 2.0, 3.0.1); the
  hints choice in Preferences is then left out. (`js/skins/classic/ui.js`, `addTurnNotes`, `openPrefs`)
- `rs.hintTexts`: a version's own between-turn hints, one shown every turn, picked by the
  browser's random numbers (5.0.5: STR# 6021 lines 4-43, `FUN_10072a10`; the Palm OS rules:
  tSTL 6021.4-43; iOS: its "Help Messages" 4-42; Windows 4.0.5: strings 781-806,
  `FUN_004320f8`; Mac 4.0.5: STR# 6250 lines 4-30, `DoOneTurn`), marked `hint: true` (the
  w95 and mac4 skins give them picture 3170). Left out (the Claude rules): one of
  `js/data.js`'s hints every seven turns. (`js/skins/classic/ui.js`, `addTurnNotes`)
- `rs.fmtNum(n)` and `rs.fmtMoney(n)`: how the version writes a number in reports and
  windows, and a sum in the panels (1.2 to 4.0.5: "12,345K" from ten million, engine
  `niceNum`; 5.0.5 and iOS: the same with the sign first, `num505`, and sums "$12.345M",
  "($1,234)", `money505`). Left out or null: the number in full with commas (the Palm OS,
  the Claude rules). The rules write their reports' numbers with `HO.num(G, n)`.
  (`js/engine.js`; `js/skins/classic/ui.js`, `fmt`, `money`)
- `rs.fixSpending`: `{ lines, single, next(G, player, cur) → { text, cur } }`, the Galaxy
  menu's Fix Spending (1.2, 2.0, Mac 2.0.1, 3.0.1): each step goes on from `cur` (-1 to
  start), fixes the next colony with a problem in the budget and gives the line to show,
  or null when there is nothing more. (`js/rules-dos.js` `fixSpending20`, `js/rules-301.js`
  `fixSpending301`; `js/skins/classic/ui.js`, `openFixSpending`)
- `rs.celsius`: `true` when the version showed temperatures only in °C, to a tenth (1.2,
  the French edition); Preferences then shows °C as fixed. (`js/skins/classic/ui.js`, `degF`)
- `rs.languages`: the languages the version is offered in, English first, the default
  (1.2: `['en', 'fr']`, DOS 2.0 `['en', 'de']`, iOS `['en', 'fr', 'tr']`);
  `rs.ownLanguage`: the language its own words and names are in when that isn't English
  (1.2: `'fr'`; a game with no `G.opts.lang` is in it, `HO.ownLanguage`); `rs.lang[code]`: what another
  language changes, only names and words (the name lists entry for entry with the
  version's own, `nameAStar`, `fixSpending`, `battlePanel`, `hintTexts`, ...), and `say`:
  the reports, each the version's template and the language's, put in the game's language
  when the skin shows them (`HO.say(G, text)`; `js/languages.js` for DOS 2.0, Mac 2.0.1,
  iOS and Android, from `js/lang-data.js`, which `tools/extract/languages.py` writes). The
  skin's `lang` (the Amiga skin's `'de'`) is New Game's first choice. Names are drawn
  from the version's own lists and then put in the game's language (`HO.gameName`), so the
  game plays the same; `HO.setLanguage(G, code)` changes a game's. (`js/engine.js`,
  `inLanguage`; `js/skins/classic/ui.js`, New Game and `openLanguage`)
- `rs.bestBuddies`: `false` when the version had alliances but no best-buddy pacts (3.0.1);
  the Players window then offers only Ally. Left out: both, when `features.alliances` is on.
  (`js/skins/classic/ui.js`, `openPlayers`)
- Ranks: a ruleset with `rs.masterPoints` and `rs.difficulty` and no rank table of its own
  (`rs.RANKS`) uses 5.0.5's 25 ranks: a win earns master points and the Game menu offers
  "Rank history…" (the Original and Palm OS 5 rules). 4.0.5 has its own ten (`rs.RANKS`),
  shown by its `rs.hall` (below). Other rulesets have no ranks.
  (`js/skins/classic/ui.js`, `hasRanks`)
- `rs.evacuateToggle`: the Evacuate command marks the colony and the ruleset gives it up at
  End Turn (5.0.5): `{ words: [mark, unmark], marked(G, starId), ask(G, player, starId) }`,
  `ask` giving null, a yes/no question `{ text }` or a notice `{ text, notice: true }`.
  Left out: the remake's own confirmation and an immediate `rs.evacuate`.
  (`js/skins/classic/ui.js`, `evacuateClick`)
- `rs.flagScrap(G, fleet, how)` and `rs.flagScrapDesign(G, player, design, how)`: Scrap
  Current Fleet and the type's Scrap All put a mark on (or take it off, `'command'`
  toggles), scrapped at End Turn (3.0.1, 4.0.5, 5.0.5). Left out: scrapped at once.
  `rs.scrapWords`: the version's own words, `{ fleet: [mark, unmark], type: [mark,
  unmark], heap: the alert when a marked fleet is given orders }` (5.0.5: "Dismantle
  Current Fleet"; 4.0.5: "Scrap Current Fleet" both ways and its string 518); left out,
  3.0.1's. `rs.scrapTypeRefundOne`: `true` when marking a type in the build window gives
  back only one of the ships of it ordered there (4.0.5's slip); left out, all of them.
  (`js/skins/classic/ui.js`, "Scrapping by marks", `openBuild`)
- `rs.dipSet(G, player, percent)` and `rs.dipMax`: Dip Into Savings as the version kept
  it (5.0.5: a percentage up to 30 that stays on); left out, `player.dip` is set and the
  window's slider goes to 100. (`js/skins/classic/ui.js`, `openDip`)
- `rs.addMasterPoints(total, points)`: what one win may add to a player's master points
  (5.0.5: up to past the next rank). Left out: all of them. (`js/skins/classic/ui.js`, `awardMasterPoints`)
- `rs.departs(G, fleet)`: whether a fleet with orders leaves this turn; `false` keeps it
  waiting with its orders, saying nothing (5.0.5). (`js/engine.js`, `departures`)
- `rs.hall`: a version's Hall of Fame, Hall of Shame and Master Point List (4.0.5's
  `haloffam.ho`): `{ entry(G, player, won), record(tables, entry, won), out(G, player),
  rank(points, G), picture(points), date(seconds, G), names, loser(G) }` (G, the game being played, only for its unofficial patch). A human who wins or is
  eliminated is put on record once a game (`G.hallDone`), in localStorage
  "ho5.hall.<rules>", apart from 5.0.5's rank history; the Game menu then offers
  "Master Point List…", "Hall of Fame…" and "Hall of Shame…", in every skin.
  (`js/skins/classic/ui.js`, `recordHall`, `openHall`, `openMasterList`)
- A battle report's `won: true` or `won: false` (an option of `msg()`): auto play stops on
  battles won or lost by it. `engine.js` `battleNews` sets it; a ruleset that writes its
  own reports should too. It is not saved with the game. A report with no `won` still
  counts as won when its sound is 7027, for now. (`js/engine.js`, `msg`)
- `rs.autoPlaySettings(G, player, { aggr, colDef })`: the auto play settings window's
  OK (4.0.5: aggressiveness and colonies defended as set, and metal for defence the old
  colonies defended on Windows, the new one on the Mac; 5.0.5 and Palm OS: the sliders
  kept, used at each auto play turn); with no set it gives the values the window opens
  with. `rs.autoPlayRange`: `{ aggr: [min, max], where }`, the aggressiveness slider's
  range and where the sliders are: `'config'` (the Auto play window's Config…, 4.0.5),
  `'prefs'` (Preferences, 5.0.5) or `'autoplay'` (on the Auto play window, Palm OS).
  (`js/skins/classic/ui.js`, `openAutoPlaySettings`)
- `rs.radicalHand`: the radical hand window (4.0.5, 5.0.5, Palm OS): `{ cards(G, player)
  → [{ id, text }], discard(G, player, id), full, menu }`; it opens from the "hard at work
  on another discovery" report (and the Galaxy menu with `menu`), only with `full` cards
  when that is given. (`js/skins/classic/ui.js`, `openRadicalHand`)
- `rs.conquered`: the text of 4.0.5's "You have conquered the galaxy!" window, opened with
  the won picture by clicking the winner's report. (`js/skins/classic/ui.js`, `openWinWindows`)
- `rs.nameAStar`: Name a Star, `{ when: 'win' | 'rank', text, taken, max, min, match, keep,
  add, use, put, pick, slots, inRank }`: after a win (clicking the winner's report) or a
  new rank (Palm OS, 5.0.5 in the rank window itself with `inRank`), a star name of `min`
  to `max` letters (shorter names none), not one there is already (`taken`, with %s;
  `match` `'munger'`: found inside any kept or star name, the Mac versions; `'505'`); kept
  in localStorage "ho5.stars.<rules>" (`add(list, name)`, else at the end; the last
  `keep`, or all) and passed to `HO.newGame` as `opts.starNamesKept`, where `use` `'pool'`
  adds them to the version's star names (1.2, 2.0, 3.0.1) and `'put'` puts `put` of them
  in the galaxy (the last ones, or with `pick: 'run'` a run from a start drawn from the
  seed; `slots(G, names)` what the set-up makes of them), first in the star list, which
  is then shuffled (4.0.5, Palm OS, 5.0.5, iOS). (`js/skins/classic/ui.js`,
  `openNameStar`, `showRank`; `js/engine.js`, `newGame`)
- `rs.forceEndTurn`: `{ ask }`, Mac 2.0.1's Force End Turn, offered with several players:
  asks (box 3210, %s the player, those not done, all) and plays the turn with everyone
  marked done. (`js/skins/classic/ui.js`, `forceEndTurn`)
- `rs.msgText(G, text)`: a version's own wording of every message the rules send (iOS
  1.2.9: straight quotes, "ª" for "™"); left out, the text as given. (`js/engine.js`, `msg`)
- The New Game window of a version that had fewer choices (iOS 1.2.9): `rs.optionBoxes`
  `false` (no Alliances, Luck or Novas boxes; the rules turn all three on),
  `rs.anyComputers` `false` (no "Any (1-8)"; also the Palm OS), `rs.iqStep` (the IQ
  slider's step: 10), `rs.maxHumans` (how many people may play: 1; the ruleset's
  `fixOptions` keeps to it; a patch fix with its own `maxHumans`, the Palm's `palmHotSeat` or 5.0.5's `twentyPlayers`, lifts it: `HO.maxHumans(rs, patch)`;
  likewise `rs.maxPlayers` (16) and `rs.outfits`, the number of outfits the version drew (16; 1.2 to 4.0.5 20, the Palm 9), through
  `HO.maxPlayers` and `HO.outfits`: past a version's own outfits, players wear the patch's new colours, `tools/extract/outfits.py`). (`js/skins/classic/ui.js`, `newGameDialog`)
- `rs.surrenderCommand` and `rs.chatCommand` `false`: the version had the rule but no
  command for the player (iOS: no Surrender, no Send Message; the computers still
  surrender and send messages). Left out: the command shows with its feature.
- `rs.allowDebt` (`{ label, words, on }`): Build Ships' "Allow Debt" switch (iOS): off,
  ships are bought only while Ship Savings stay at 0 or more; on, down to the borrowing
  limit. Left out: always down to the borrowing limit. (`js/skins/classic/ui.js`, `openBuild`)
- `rs.organizeFleets` (`'ios'` or `'505'`): the Organize Fleets window (iOS 1.2.9's, or
  5.0.5's Group Fleets with a count for part of a pile), worked through the engine's
  `splitFleet` and `mergeFleets`, so `rs.canMerge` and `rs.organized` decide what may join
  and what the fleets keep. Left out (or `null`, the Palm): Split… and "Merge all fleets
  here" only. (`js/skins/classic/ui.js`, `openOrganize`)
- `rs.autoPlayWindow` `'ios'` and `rs.autoPlayDefaults` (`{ aggr, colDef, stop, every }`):
  iOS's Auto Play window (Computer Play For Me, Just End My Turns Only, stop when
  something interesting happens, click through the messages every n seconds) and its
  preferences' defaults. (`js/skins/classic/ui.js`, `openAutoPlay`)
- `rs.gameCenter`: the iOS game's Game Center records, kept in the browser under their own
  key (`gameCenter.key`, "ho5.gamecenter.ios"), never with another ruleset's: master points,
  games won and seven achievements. `gameCenter.gameOver(record, { gameId, won,
  difficulty }, namedStars)` gives `{ rec, points, rank, newRank, askName }` (the award is
  5.0.5's; a game counts once among the last 10 won); `blank()`, `leaderboards`,
  `achievements` (listed, `{ id, title, goal }`). Such a ruleset has no `rs.masterPoints`,
  so the 5.0.5 rank history ("ho5.profile") isn't written for it.
- A skin's `T.endTurnYear` (`[x, y, w, h, picture width]`): the window in its End Turn
  picture where the year is written (mac4, mac4c, w95).
- A battle record's `duel` (0, 1, …): a ruleset that keeps one replay per duel, as 1.2 and
  2.0 did, pushes one record per duel to `G.battles`; the planet panel, the map menu and
  Review Battle offer each. (`js/engine.js`, above `battle`)
