// Spaceward Ho! web remake — notes on each version, for players.
//
// The Ho menu's "About this version" window shows these for the rules being
// played, keyed by ruleset id (the version's label, number, platform and year
// come from the ruleset itself). Each version plays as it was released, bugs
// and quirks included; these lists say what that means.
//
// - intro: a sentence or two on what the version is;
// - released: when it first came out, each line marked by how sure it is (Sure, Probably, Reported,
//   Sources disagree), only what we have;
// - quirks: its known bugs and quirks, which the remake plays as released
//   (docs/research-log.md, "Settled, worth confirming");
// - differs: where the remake differs from it (docs/open-questions.md,
//   "Remake's choices"; the full list in docs/research-log.md);
// - missing: its windows and commands the remake hasn't got yet
//   (docs/open-questions.md, "Unfinished");
// - previous / changes: what changed from the version before it
//   (docs/evolution.md);
// - checking: the lists still being checked (the version's sections in the
//   docs aren't written yet), e.g. { quirks: true, changes: true };
// - deltaTao: what Delta Tao themselves said changed in this version, quoted
//   word for word from the Spaceward Ho! 5 manual's "Changes From Previous
//   Versions" ({ from, source, url, text: [paragraphs] }; a short line in
//   text is one of the manual's headings). Checked claim by claim against the
//   code in docs/evolution.md, "What Delta Tao said vs what the code shows";
// - requirements: what Delta Tao gave as the version's system requirements
//   (5.0, and Mac 2.0.1 from its change list), for the OS-look list.
//
// A line may be { text, show: (rs) => bool } to show only while a ruleset
// flag says it applies (rs is the ruleset, HO.rules(G)).
// A quirk may be { text, fix: id }: the version's unofficial patch fixes it
// (rs.fixes, docs/fixes.md), and the window says so beside it.
(function (root) {
'use strict';
const RANDOM = 'The random numbers are the remake’s own, so a game can’t be replayed move for move.';
// Delta Tao's own account of each version's changes, from the Spaceward Ho!
// 5 manual (quoted verbatim; their spelling and punctuation are kept).
const DT_SOURCE = "From Delta Tao's Spaceward Ho! 5 manual, 'Changes From Previous Versions'";
const DT_URL = 'https://www.deltatao.com/ho/ho/changes.html';
const DT = (from, text) => ({ from, source: DT_SOURCE, url: DT_URL, text });
const DT_2 = DT('Version 1 to 2', [
  'We incorporated the planet, budget, and fleet windows into the map window and moved them to the left to save screen space. We added message passing and communication. We went to full color for the ships and planets. The computer strategies were rewritten from the ground up. The "slow game" option was removed; games are now between the old slow and fast speeds. We went to a log scale spending window to allow for better resolution at the lower spending levels.',
  'We made the computer players name their ships and fleets (and themselves) the same way people do. We added a "master player" (Game Administrator) who can force an update to the next turn in a multi-player game. We got rid of the timed turn features, since we couldn\'t adjust for people with different clock settings. We changed the cost of the Technologies to balance out the game, and we made Speed affect combat. We made printing work.',
]);
const DT_3 = DT('Version 2 to 3', [
  'We made spending based on income, rather than total money supply. We made ships get built the turn you ask for them, instead of the old shipbuilding queue. We allocate money to your planets automatically, so you can\'t accidentally underspend on them. We added the Graph History chart, so you can see your long-term trends. We added several gratuitous graphics and sounds. We added some new galaxy types.',
  'We also added a bunch of new messages, made the computer players deal with friends and enemies, and made the computers send semi-intelligent messages to everyone. You can now give money and metal to your friends (or enemies), or surrender to them.',
]);
const DT_4 = DT('Version 3 to 4', [
  'We added many new ship types, including Tankers, Dreadnoughts, Biologicals, and Decoys. We made Satellites twice as strong (and expensive).',
  'We made the game PowerPC native, and added speed improving features such as "only show important messages" and automatic spending fixing.',
  'We made the multi-player game much better. The turn clock made games progress at the right rate, Best-buddies alliances were added, battle luck was made optional, we added a Chat Window and Text Messages. Turns are updated locally now, instead of on the master machine, so network updates are much faster. We allowed players to join games after they\'ve begun.',
  'We improved usability: Several dialogs (especially Build ships) were fixed, help messages were added, and we made the terraforming a slider instead of the old pie chart. And, of course, the graphics and sounds were greatly improved.',
  'We changed the difficulty ratings, and added Master Points and many more statistics.',
]);
const DT_5 = DT('Version 4 to 5', [
  'Seven years is a long time to go between revisions, so you might say that under the hood, Spaceward Ho! was getting a bit long in the tooth. Not for general use, as you can still play version 1.0 in the latest version of MacOS X (what other apps can do that?), but when we decided we wanted to add a bunch more features, it, well, needed a rewrite.',
  'So for those of you who like acronym-compliant applications, version 5.0 is now PowerPC, Carbon, multi-threaded, TCP/IP, and OS X-friendly.',
  'Feature-wise (on top of the hood), there\'s an awful lot of new stuff in version 5.0 of the Ho! Even so, if you\'re familiar with 4.0, you\'ll be able to play with the new one and figure everything out. However, we\'re providing this handy list of new features so you\'ll know what you\'re getting.',
  'Requirements',
  'Spaceward Ho! 5.0 is bigger than ever, and requires some 20 megabytes of hard disk space, 10 megabytes of RAM, and OS 8.6 or later.',
  'Internet Play',
  'Join spacewardho.net to play games with people from around the world.',
  'Smarter Computers',
  'The computers can now use biological and tanker ships, can make multi-planet attacks, and are better at preserving their metal in the endgame.',
  'Multiway Battles',
  'If several players arrive at a star at the same time, there\'s now a single large battle, with allies joining each other in combat. (Sometimes two people allied with you will shoot at each other, too.)',
  'Grouped Fleets',
  'You can group several ship types into a single fleet, for ease of movement and so that fleets of different speeds will stay together.',
  'Battle Options',
  'You can give different battle options to each ship type in a fleet, so that some go all-out offensive (giving a weapons bonus and shields penalty) or defensive. And you can have some ships - usually your colony ship - follow behind the main fleet, not coming in until the main battle is over.',
  'Fleet Paths',
  'You can now option-click a long route for a fleet, so it will visit a sequence of stars as fuel allows.',
  'New Radical Techs',
  'These include improving research, improving savings interest, decreasing the borrowing interest, and lots more.',
  'Faster and Easier',
  'We\'re proud that, contrary to the universal tendency for software to bloat, Spaceward Ho! has gotten easier to play and faster with each version. Version 5 is the fastest yet.',
  'New User Interface',
  'Each fleet has its own dot on the star map, and you can just drag a fleet to its destination to move it. Contextual menus are also available.',
  'OS X Native',
  'Spaceward Ho! 5 is Carbonized for optimal use on OS X or OS 8 or 9.',
  'Cooperative Play',
  'Multiplayer games can automatically pit all humans against the computers, for fun and friendly games.',
  'New Easter Eggs',
  'But we can\'t tell you about them here. You\'ll find them, or hear about them on the net.',
  'Updates',
  'You\'ll be able to find software updates to Spaceward Ho! (as we release them) at our web site at http://www.deltatao.com',
  'Thanks to everyone who sent in suggestions, whether in person, on their warranty registration, on comp.sys.mac.games, or on the phone. We considered everything everyone suggested, and, although we couldn\'t incorporate every new idea, we think you\'ll find a lot we did.',
]);
// 5.0's stated requirements (the Requirements paragraph of DT_5), for the
// OS-look list
const REQ_5 = {
  os: 'OS 8.6 or later', disk: '20 MB', ram: '10 MB',
  quote: 'Spaceward Ho! 5.0 is bigger than ever, and requires some 20 megabytes of hard disk space, 10 megabytes of RAM, and OS 8.6 or later.',
  source: DT_SOURCE, url: DT_URL,
};
// Mac 2.0.1's, from "Changes for version 2.0.1" on its disks
const REQ_201 = {
  os: 'System 6.0.5 or later',
  quote: 'TheHo now requires 6.0.5 (to avoid 6.0.2 color qd problem).',
  source: 'Changes for version 2.0.1 (Joe and Peter), on the Mac 2.0.1 disks',
};
// the languages the remake translated itself (docs/translations.md)
const OFFICIAL_LANG = (what) => 'Language… also offers ' + what + '. It changes only words and names: the same game plays in every language.';
const REMAKE_LANG = (what) => 'Language… also offers ' + what + ': the remake’s own translation, not an official one, and marked so in the list. It changes only words and names: the same game plays in every language.';
// the remake's Spanish, for every version (docs/translations.md, "Spanish glossary")
const SPANISH = (more) => REMAKE_LANG('Spanish (“Español (traducción del remake)”): there was never an official Spanish Spaceward Ho!, so every line of it is the remake’s, written in the official translations’ spirit (their words for the game’s things, the informal “tú”, the jokes kept); the names stay English' + (more || ''));
const POINTS_ALL = 'Every win earns points, though this version kept none: the remake scores them as 5.0.5 would and adds them to the total the editions with ranks share (the Ho menu’s “Your points…”).';
const POINTS_405 = 'A win is scored as 5.0.5 would score the same game, into the total every edition shares; the Master Point List shows that total on 4.0.5’s scale, converted win for win: the same number of wins at each edition’s hardest game gives the same place on both. Other names (hot seat) keep 4.0.5’s own points.';
const SHARED_MP = 'Your master points are one total for every edition with ranks (5.0.5, the Palm, iOS, Android and 4.0.5), and each names your rank from its own table; each kept its own.';
const HOTSEAT = 'Several people play on one computer and take turns. The original let each player join a shared game file, with a password.';
root.HOVERSIONS = {
  '12': {
    intro: 'The French edition of the Mac game, a cut-down pre-release of 2.0. Every routine of its program has been read, and every rule comes from its own code.',
    released: [
      'Sure: version 1.0 was born on the Macintosh in 1990 (Delta Tao, “The Why Chapter” of the 5.0 manual).',
      'Probably: version 1.0 went on sale in late 1990 or early 1991 (TidBITS #56 of 8 April 1991 reviews it), and 1.1.2 was finished in the summer of 1991 (Changing Path #1).',
      'Probably: the French edition was on sale by the autumn of 1992 (Changing Path #3 says Spaceward Ho! is “now available in French” from Upgrade Editions, Paris, without naming a version). The program played here calls itself a development version of 2.0; its file is dated 14 April 1993.',
    ],
    quirks: [
      { text: 'A colony wiped out by a meteor shower gets a blank report.', fix: 'meteorReport' },
      { text: 'A fleet marked for scrapping while in hyperspace is reported at a stray character, read from before the start of the star list (the letter of an unused home slot’s star number).', fix: 'scrapLimbo' },
      'Organize Fleets refuels and reloads: rearranging one design’s ships at a star gives every fleet of that design there the best fuel among them, and each new Colony Ship fleet it makes comes loaded with colonists.',
      'The game has the text for messages between players, but no way to send one.',
      'There is no command to give up a colony, so there is no Evacuate button: a colony goes only when it is left unfunded until its people are gone.',
      'The power of the ships and planet at every star is worked out each turn and never used.',
      'Players who are out still play their turn: their money still earns interest and their research goes on.',
      { text: 'The computer’s colony bars go wrong when it gives a colony more than $2,147,483 for one part (the sum overflows). It takes a very rich computer to see it.', fix: 'colonyBars32' },
      { text: 'The End Turn button is a picture in a colour format that a Mac Plus or SE can’t draw: on those Macs (the System 6 look here) it is invisible, though a click where it should be still ends the turn.', fix: 'endTurnSeen' },
      { text: 'A battle holds at most 20 groups of ships, the colony counting as one: a colony defended by ships of all 20 of its owner’s designs makes 21, and the defender then loses its ships and the colony without a shot being fired.', fix: 'groups21' },
    ],
    differs: [
      POINTS_ALL,
      RANDOM,
      'If every player is out at once, the game ends with no winner. 1.2 just went on with no one able to win.',
      HOTSEAT + ' (1.2 allowed up to 19 humans.)',
      'Dragging a budget bar works out the others once, from where the drag began; 1.2 did it at every step of the drag, so a long drag can end slightly differently.',
      'Battle replays are kept for the last 60 battles; 1.2 kept them for 500 years.',
      'Fix Spending shows each step’s line in a small window, whose Next is the original’s click on the message bubble.',
      'Language… offers English, Mac 2.0.1’s own words for the same windows and reports, which are 1.2’s line for line.',
      REMAKE_LANG('German (“Übersetzung des Remakes”), the German DOS 2.0’s words for the same reports, names and windows, with the remake’s own German for the few window words 2.0’s German hasn’t got'),
      SPANISH(),
    ],
    missing: [
    ],
    previous: null,
    changes: [],
  },
  dos: {
    intro: 'The game 1.2 was a pre-release of: the Windows 3.1 edition came first, and the DOS edition is a port of it with the same art, sounds and rules. Every routine of the Windows program has been read.',
    released: [
      'Probably: the Windows 3.1 edition came out in late 1992: its files are dated 4 November to 1 December 1992, Computer Gaming World’s December 1992 holiday guide and a full-page New World Computing advertisement list “Spaceward, Ho! for Windows”, and a dealer listed it with a price in January 1993.',
      'Probably: the DOS edition followed in early 1993: the files on its disk are dated 30 January 1993 (the German DOS disk, 18 February 1993), a dealer’s February 1993 list shows it only as “’93”, and the March 1993 list prices it.',
      'Sure: the Amiga’s 2.0 was built on 7 June 1994 and exists in German only (the date is in the program’s version string).',
      'Sure: the Amiga’s 2.1 came later; its English edition is the author’s own build 2.1ge1.05 of 6 June 1995.',
    ],
    previous: '1.2',
    quirks: [
      { text: 'A game saved while Auto Play was on plays on by itself as soon as you open it.', fix: 'autoOpens' },
      { text: 'Organize Ships gives every fleet of the design at the star the average fuel used, but counts at most 11 fleets, so with 12 or more fleets the average comes out too high.', fix: 'orgFuelCount' },
      { text: 'The last name of every list the computers draw from never comes up: no Walter or Anne, and no ship called Enterprise, Nightmare, Hardy or Berry.', fix: 'lastName' },
      { text: 'With Auto Play off, a battle’s result takes OK by itself after 4 minutes 48 seconds, where the Mac’s waits five minutes.', fix: 'okFive' },
      { text: 'The Windows version misreads the end of a file saved by the DOS version: a player can lose their home world on opening it.', fix: 'dosFile' },
      'Organize Ships clears the orders of every fleet of that design at the star, even one you left alone.',
      'A new fleet made in Organize Ships is loaded with colonists, so splitting an empty colony fleet away from your colonies refills part of it.',
      'Players who are out still play their turn: their money still earns interest and their research goes on.',
      { text: 'A slip in how the computers scrap old fighters has no effect on play.', fix: 'scrapRange' },
      { text: 'A colony wiped out by a meteor shower is reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind: often you or another player, sometimes no one. (Where 2.0 would have read past its own data and crashed, the remake names no one.)', fix: 'meteorReport' },
      { text: 'A fleet marked for scrapping while in hyperspace is reported “at” an empty name, read from before the start of the star list, with its metal shown as 0.', fix: 'scrapLimbo' },
      { text: 'The computers work out their designs’ attack rating in 16 bits, so from about Weapons 4 it wraps round and they misjudge their warships.', fix: 'attack16' },
      { text: 'The computers’ colony bars go wrong when one gives a colony more than $2,147,483 for one part (the sum overflows).', fix: 'colonyBars32' },
      { text: 'A battle holds at most 20 groups of ships, the colony counting as one: a colony defended by ships of all 20 of its owner’s designs makes 21, and the defender then loses its ships and the colony without a shot being fired.', fix: 'groups21' },
      'There is no command to give up a colony, so there is no Evacuate button: a colony goes only when it is left unfunded until its people are gone (the “Let ’em die” warning).',
    ],
    differs: [
      POINTS_ALL,
      RANDOM,
      'When every human is out, the game ends (with no winner if nobody is left). 2.0 went on as long as the computers played.',
      HOTSEAT + ' (2.0 could also play across machines.)',
      'Dragging a budget bar works out the others once, from where the drag began; 2.0 did it at every step of the drag, so a long drag can end slightly differently.',
      'Battle replays are kept for the last 60 battles; 2.0 kept them for 500 years.',
      'Fix Spending shows each step’s line in a small window, whose Next is the original’s click on the message bubble.',
      REMAKE_LANG('French (“traduction du remake”), the French Mac 1.2’s own text, whose reports are 2.0’s line for line, with the remake’s words for the few lines 1.2 hasn’t got'),
      SPANISH(),
    ],
    missing: [
    ],
    deltaTao: DT_2,
    changes: [
      'A Create Galaxy window: five sizes, five shapes, Dense or Sparse, 0 to 19 computers and their IQ (Dumb, Average or Smart). Each human picks a skill, Novice to Expert. (1.2 made every galaxy a small dense circle with one average computer.)',
      'Women: women’s faces and names, and each computer is a woman half the time.',
      'No novas (1.2 had the code, never switched on).',
      'The Send Message window: ten messages a turn.',
      'Organize Fleets gives the fleets the average fuel used instead of the least, and clears their orders.',
      'The computers’ attack rating wraps around from about Weapons 4 (a 16-bit sum).',
      'A colony wiped out by meteors gets a report naming a stray player (1.2’s was blank).',
      'Temperatures in °F instead of °C, and English names; 190 star names.',
      'Auto Play, Compare Players (rankings from 2010) and Name a Star for the winner.',
      'The turn itself is 1.2’s, routine by routine.',
    ],
  },
  '301': {
    intro: 'A colour and black-and-white Mac version (colour came with 2.0): 2.0’s game with the money model, alliances, Radical tech and novas of the later versions. Every routine of its program has been read, and every rule comes from its own code.',
    released: [
      'Sure: 3.0 shipped in January 1993 at the Macworld Expo in San Francisco (Changing Path #4, May 1993: “right on time”).',
      'Probably: 3.0.1 was out by May or June 1993 (Macworld’s August 1993 star ratings give “3.01” as the current version).',
    ],
    previous: '2.0',
    quirks: [
      { text: 'A game saved while Auto Play was on plays on by itself as soon as you open it.', fix: 'autoOpens' },
      { text: 'In 2010, on Spiral and Cluster maps, the computers skip their first turn.', fix: 'skip2010' },
      { text: 'The sorted planet list is saved only when you give an order: a turn without one is played from the old order.', fix: 'keptSort' },
      { text: 'A slip in how the computers scrap old ships has no effect on play.', fix: 'scrapRange' },
      { text: 'Stranded fighter fleets always ask for a colony, even with one in reach.', fix: 'refuelCheck' },
      'Turning Abandon off doesn’t give the colony its share back.',
      'An abandoned colony with a colony ship there is colonized again in the same turn.',
      'Organize Ships gives every fleet of the design at the star the most fuel used among them.',
      { text: 'The computer’s colony bars go wrong when it gives a colony more than $2,147,483 for one part.', fix: 'colonyBars32' },
      { text: 'After a win in a game with 16 or more computer players, playing on shows the win and asks you to name a star again every turn.', fix: 'starOnce' },
      'The power of the ships at every star is worked out each turn and never used.',
      'Fix Spending only cuts overspending colonies, sharing the difference between Savings and Technology by whole per cents, so a per mille or two can vanish; a colony being abandoned or finished is cut to 1 per mille.',
    ],
    differs: [
      POINTS_ALL,
      'The colour-monitor joke: 3.0.1 sent it, in a random year, only to a screen set to black and white that could show colour. Here a black-and-white skin is that screen; its year comes from the game’s seed.',
      RANDOM,
      'When every human is out, the game ends. 3.0.1 went on as long as the computers played.',
      'Fix Spending shows each step’s line in a small window, whose Next is the original’s click on the message bubble.',
      HOTSEAT + ' (3.0.1 could also play across a network.)',
      'The computers all plan before anyone’s money is worked out; 3.0.1 planned for each in its own turn. It comes out the same but for rare cases.',
      'Scrapping marks a fleet or a ship type, and it is scrapped at End Turn, as in 3.0.1. The fleet’s row has the Scrap Current Fleet button as well as the Ships menu, and a marked type’s row is dimmed (3.0.1 changed only its button’s title).',
      'Dragging a budget bar works out the others once, from where the drag began; 3.0.1 did it at every step of the drag.',
      'Spiral and Cluster maps are laid out at the start; 3.0.1 laid them out in 2010.',
      'Dip Into Savings takes a percentage of the most you may dip; 3.0.1 took an amount.',
      'Evacuate is 3.0.1’s Abandon: the colony is given up at End Turn, and pressing it again takes it back. The planet doesn’t show it as marked.',
      'Evacuating a star named Hope or Ship asks 3.0.1’s jokes (“Dost thou truly wish to abandon Hope? All is not yet lost!”, “Abandon Ship? …”), every time.',
      OFFICIAL_LANG('French, the French Mac 3.0.1’s own text (Delta Tao and Upgrade Editions, 1993), shown as it was released: its reports, Name a Star, Fix Spending, the Hope and Ship jokes, Armageddon’s questions, and its menus and windows where the remake has them. The few lines it has no text for come from the iOS game’s French or the French Mac 1.2’s, or are the remake’s own'),
      REMAKE_LANG('Turkish (“yeniden yapımın çevirisi”): the official Turkish of the iOS game for every line 3.0.1 shares with it, with the remake’s own lines for the rest'),
      REMAKE_LANG('German (“Übersetzung des Remakes”), forward from the German DOS 2.0: its official lines wherever the English is 2.0’s (the reports 2.0 already had, Name a Star, Fix Spending), and the remake’s German in its words for the rest'),
      SPANISH(),
    ],

    missing: [
    ],
    deltaTao: DT_3,
    changes: [
      'In colour.',
      'Ship Savings: a share of each turn’s money is saved, earns interest, buys ships at once (no queues) and can go into debt down to a borrowing limit. (2.0 had one pool and no borrowing.)',
      'Two bars a colony, Terraform and Mine; a colony with both done gives its share to the others.',
      'Research is steady (× 8/10) instead of a random 60–140 %, with a head start into each level, and Radical tech with six outcomes.',
      'Battles have luck, always on, and the planet fights with its owner’s Shields.',
      'Novas and Armageddon.',
      'Alliances, gifts, surrender and canned messages; an alliance wins if it holds for a turn.',
      'Abandon a colony, and Dip Into Savings.',
      'A player with no colonies and no colony ships is out at once, and its fleets are scrapped.',
      'The galaxy generator of the later versions: six styles, with Cluster new.',
      'A fourth computer level, Diabolical; computers with feelings, alliances and designs that come and go.',
    ],
  },
  '405': {
    intro: 'The Windows 95 edition, which plays across platforms with the Mac 4.0.5: 3.0.1’s game with Dreadnoughts, Tankers, Biologicals and decoys, Radical tech as a hand of cards, and best buddies. Every routine of its program has been read, and every rule comes from its own code.',
    released: [
      'Probably: this Windows 95 edition came out in the autumn of 1996: its program file is dated 13 September 1996, and New World Computing’s own post of 29 October 1996 says it “released Spaceward Ho! IV for Windows 95 recently”.',
      'Sure: it did not come out in 1995: it was promised for April 1995 and then for the fourth quarter of 1995, and Computer Gaming World still counted it among unreleased games in January 1996; the dealer lists that carry it from 1995 were pre-listings.',
    ],
    previous: '3.0.1',
    quirks: [
      'Whether stars ever turn red depends on a setting the New Game code never sets; the remake lets them.',
      'A colony can build no more ships a turn than it has people (in thousands).',
      'A Radical discovery before the first hand is dealt (2010), or with an empty hand, may go wrong in the original; the remake makes it from a random card or loses it.',
      { text: 'A computer looking for the poorest player counts players who are out.', fix: 'poorestOut' },
      { text: 'With 30 designs, a computer goes on building last turn’s designs for the classes it hadn’t reached, kept by their places in its list, which may since have moved.', fix: 'designs30' },
      { text: 'Stranded fighter and Dreadnought fleets always ask for a colony, even with one in reach.', fix: 'refuelCheck' },
      { text: 'A slip in how the computers send old ships home to be scrapped (a list place passed as the Range).', fix: 'scrapRange' },
      'Computers never keep Tankers: they scrap them at home and send them home from elsewhere.',
      { text: 'A colony at the first star of the list can always have its budget bar dragged, and is left out of the population milestones.', fix: 'star0' },
      'Best buddies share battle news by handing over their whole record of the star; the one who didn’t fight can’t review the battle (on Windows, the buddy’s own record says so too until the game is saved).',
      'After an Armageddon device fizzles, everyone hears each device was turned off, and next turn on again.',
      'The Valdez leak threatens a lawsuit, but nothing is taken.',
      'The power of the ships at every star is worked out each turn and never used.',
      { text: 'Marking a ship type for scrapping in the build window gives back only one of the ships of it you ordered there; the rest are built, then scrapped with the type.', fix: 'scrapTypeRefund' },
      { text: 'Past 1,000,000 master points the Master Point List shows “%s: %s” as your rank.', fix: 'rankName' },
      { text: 'The Hall of Fame writes the year as the years since 1900: 1996 is 96, 2026 is 126.', fix: 'hallYear' },
      { text: 'The Hall of Shame’s summary calls you “Loser”, without a colon.', fix: 'loserColon' },
      'From 50,000 to 499,999 master points the Master Point List has no picture: the game hasn’t got it.',
      { text: 'A new technology level is reported by the next level’s name: Range 7 is “Fusion Pile” instead of “Topping off the Tanks”, and Miniaturization 20 is the program’s credits line.', fix: 'techNames' },
      { text: 'In a network game, File > Save chosen before a slower computer has worked out the new year hangs the game for good: End Turn is refused from then on.', fix: 'earlySave' },
      'In a network game an error with the shared file shows an alert with no words in it (the text is missing from the program), and now and then the program ends itself.',
      { text: 'The stars winners named are put in later galaxies one place late: the first becomes “Hope”, the game’s own 191st name, and the last one named is never used.', fix: 'keptStarNames' },
      'A fifth star name replaces the fourth kept and goes first, so the newest of the four is the one dropped.',
    ],
    differs: [
      SHARED_MP,
      POINTS_405,
      RANDOM,
      HOTSEAT + ' (4.0.5 could also play across a network.)',
      'The computers all plan, and every fleet moves, for all players at once; 4.0.5 did both in each player’s own turn. It comes out the same but for rare cases.',
      'The Hall of Fame, Hall of Shame and Master Point List are kept in this browser, and their menu items are in the Game menu (4.0.5: Options).',
      'Dragging a budget bar works out the others once, from where the drag began; 4.0.5 did it at every step of the drag.',
      'Dip Into Savings takes a percentage of the most you may dip; 4.0.5 took an amount.',
      'Evacuate is 4.0.5’s Abandon: the colony is given up at End Turn, and pressing it again takes it back.',
      'Evacuating a star named Hope or Ship asks 4.0.5’s jokes, every time; turning Armageddon on asks two questions, one of five and one of six.',
      'Hints are drawn by the browser’s random numbers; 4.0.5 used its own.',
      REMAKE_LANG('French (“traduction du remake”) and Turkish (“yeniden yapımın çevirisi”): the official French and Turkish of the iOS game (and of the French Macs 3.0.1 and 1.2) for every line 4.0.5 shares with them, which is most of its reports, with the remake’s own lines for the rest (Armageddon’s questions in Turkish, the Windows build’s own words)'),
      REMAKE_LANG('German (“Übersetzung des Remakes”), forward from the German DOS 2.0: its official lines wherever the English is 2.0’s (the reports 2.0 already had, Name a Star), and the remake’s German in its words for the rest'),
      SPANISH(),
    ],
    missing: [
    ],
    deltaTao: DT_4,
    changes: [
      'Dreadnoughts (25 shots a round) and Tankers (refuel every fleet at their star); 30 designs instead of 20.',
      'Radical tech is a hand of four out of 17 discoveries, dealt from 2010: bonuses, decoys, Biologicals that eat people to refuel, stolen tech, free designs.',
      'Best buddies: allies who route through each other’s colonies and share their maps.',
      'A colony builds no more ships a turn than it has people.',
      'Ship Savings to start with, by skill.',
      'Satellites fire twice, the planet once per 200,000 people, and luck is an option.',
      'Terraforming, mining and income as the later versions; ranks and master points for a win.',
    ],
  },
  mac20: {
    credit: 'Provided by PC Games Vault (pcgamesvault.com) and digitized by Britt Dodd.', // (the Mac 2.0.1 disks: the program, its art, sounds, notes and everything read from them)
    intro: 'Delta Tao’s own Mac build of 2.0.1, the version the DOS and Windows 3.1 edition ports: the same rules, routine for routine, with a few differences in its code. Every rule routine of the Mac program has been read with its own names.',
    released: [
      'Probably: 2.0 came out in January 1992 (Changing Path #2 planned it for that month’s Macworld Expo in San Francisco; Macworld’s April 1992 advertisements sell “2.0”).',
      'Probably: 2.0.1 was finished on 21 January 1992, eleven days after 2.0’s release notes (a 2.0.1 floppy dates its program and its “2.0.1 Changes” that day, and a draft of the note in its Trash two days earlier); Macworld reviewed “Spaceward Ho 2.0.1” in August 1992.',
    ],
    previous: '1.2',
    quirks: [
      { text: 'A game saved while Auto Play was on plays on by itself as soon as you open it.', fix: 'autoOpens' },
      'Organize Ships gives every fleet of the design at the star the least fuel used among them, and leaves their orders alone (as 1.2).',
      'A new fleet made in Organize Ships is loaded with colonists, so splitting an empty colony fleet away from your colonies refills part of it.',
      'Players who are out still play their turn: their money still earns interest and their research goes on.',
      { text: 'A slip in how the computers scrap old fighters has no effect on play.', fix: 'scrapRange' },
      { text: 'A colony wiped out by a meteor shower is reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind: often you or another player. Where that report left something other than a player’s number, the Mac printed whatever bytes lay past the game’s own data; the remake names no one.', fix: 'meteorReport' },
      { text: 'A fleet marked for scrapping while in hyperspace is reported at a stray character, read from before the start of the star list (the letter of an unused home slot’s star number), with its metal shown as 0 unless that slot’s numbers happen to match yours.', fix: 'scrapLimbo' },
      { text: 'The computers’ colony bars go wrong when one gives a colony more than $2,147,483 for one part (the sum overflows).', fix: 'colonyBars32' },
      { text: 'List All Fleets’ Go To Fleet goes to the chosen fleet only when no satellite comes before it among your fleets and no stuck fleet before it in the list; otherwise it goes to another fleet’s star, and can show a fleet that isn’t there.', fix: 'goToFleet' },
      { text: 'A battle holds at most 20 groups of ships, the colony counting as one: a colony defended by ships of all 20 of its owner’s designs makes 21, and the defender then loses its ships and the colony without a shot being fired.', fix: 'groups21' },
      'There is no command to give up a colony, so there is no Evacuate button: a colony goes only when it is left unfunded until its people are gone (the “Let ’em die” warning).',
    ],
    differs: [
      POINTS_ALL,
      RANDOM,
      'When every human is out, the game ends (with no winner if nobody is left). 2.0.1 went on as long as the computers played.',
      HOTSEAT + ' (2.0.1 could also play across a network.)',
      'Dragging a budget bar works out the others once, from where the drag began; 2.0.1 did it at every step of the drag, so a long drag can end slightly differently.',
      'Battle replays are kept for the last 60 battles; 2.0.1 kept them for 500 years.',
      'An event with no sound of its own plays the skin’s; the Mac beeped (the system beep).',
      'Fix Spending shows each step’s line in a small window, whose Next is the original’s click on the message bubble.',
      REMAKE_LANG('French (“traduction du remake”), the French Mac 1.2’s own text, whose reports are 2.0’s line for line, with the remake’s words for the few lines 1.2 hasn’t got'),
      SPANISH(),
    ],
    missing: [
    ],
    deltaTao: DT_2,
    requirements: REQ_201,
    changes: [
      'The same game as the DOS and Windows 3.1 edition, except: Organize Fleets keeps 1.2’s least fuel used and leaves the orders alone (Windows: the average, and the orders cleared), and the computers’ attack rating is worked out in 32 bits, as 1.2’s, so it never wraps round (Windows: 16 bits).',
      'A Create Galaxy window: five sizes, five shapes, Dense or Sparse, 0 to 19 computers and their IQ (Dumb, Average or Smart). Each human picks a skill, Novice to Expert. (1.2 made every galaxy a small dense circle with one average computer.)',
      'Women: women’s faces and names, and each computer is a woman half the time.',
      'The Send Message window: ten messages a turn.',
      'A colony wiped out by meteors gets a report naming a stray player (1.2’s was blank).',
      'Temperatures in °F instead of °C, and English names; 190 star names.',
      'Auto Play, Compare Players (rankings from 2010), Force End Turn and Name a Star for the winner.',
      'The turn itself is 1.2’s, routine by routine.',
    ],
  },
  amiga: {
    intro: 'The Amiga edition of 2.0 (New World Computing and SOFTGOLD; German, built in June 1994; the English 2.1 of 1995 has the same engine): the DOS and Windows 3.1 edition’s rules, routine for routine, with a few differences in its code. Its rule routines have been compared with the Windows program’s.',
    released: [
      'Sure: the Amiga’s 2.0 was built on 7 June 1994 and exists in German only (the date is in the program’s version string).',
      'Sure: the Amiga’s 2.1 came later; its English edition is the author’s own build 2.1ge1.05 of 6 June 1995.',
    ],
    previous: '1.2',
    quirks: [
      { text: 'A game saved while Auto Play was on plays on by itself as soon as you open it.', fix: 'autoOpens' },
      { text: 'Organize Ships gives every fleet of the design at the star the average fuel used, but counts at most 7 fleets (the window has eight piles), so with 8 or more fleets the average comes out too high.', fix: 'orgFuelCount' },
      'Organize Ships clears the orders of every fleet of that design at the star, even one you left alone.',
      'A new fleet made in Organize Ships is loaded with colonists, so splitting an empty colony fleet away from your colonies refills part of it.',
      'Moving a budget bar takes the difference from Savings alone, or, for the Savings bar, from Technology; a losing colony’s least share is not kept.',
      'Players who are out still play their turn: their money still earns interest and their research goes on.',
      { text: 'A slip in how the computers scrap old fighters has no effect on play.', fix: 'scrapRange' },
      { text: 'A colony wiped out by a meteor shower is reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind: often you or another player. Where that report left something other than a player’s number, the Amiga printed whatever bytes lay past the game’s own data; the remake names no one.', fix: 'meteorReport' },
      { text: 'A fleet marked for scrapping while in hyperspace is reported “at” an empty name, read from before the start of the star list, with its metal shown as 0 unless the 8th home slot’s star number happens to be yours.', fix: 'scrapLimbo' },
      { text: 'A fleet’s words in a report are cut at 40 letters, so in German a fleet of colony ships with a long design name loses the end of its class (“… Kolonieschiff”).', fix: 'fleetText40' },
      { text: 'The computers’ colony bars go wrong when one gives a colony more than $2,147,483 for one part (the sum overflows).', fix: 'colonyBars32' },
      'A star can be called “Create ” (“Neue Ga” in German), the first seven letters of the program’s next text, “Create new galaxy”: a slip in counting the names file draws it in place of the file’s first name. The remake starts every names file with “Create ”, so the slip shows as it did and no name you keep is lost.',
      { text: 'Until a battle has been reviewed, each design fights a battle as one group; once one has been shown, a side is split into groups as on the PC but at most 4 (the screen’s height), and a reviewed battle is fought again with that limit, so it can come out differently from the real one.', fix: 'battleGroups' },
      { text: 'A battle holds at most 20 groups of ships, the colony counting as one: a colony defended by ships of all 20 of its owner’s designs makes 21, and the defender then loses its ships and the colony without a shot being fired.', fix: 'groups21' },
      'There is no command to give up a colony, so there is no Evacuate button: a colony goes only when it is left unfunded until its people are gone (the “Let ’em die” warning).',
      { text: 'With Auto Play off, a battle’s result takes OK by itself after 30 seconds, where every other version waits about five minutes.', fix: 'okFive' },
      { text: 'The 2.1 opens a game saved by DOS or Windows 2.0 without its year: no year card, and only the file’s first two reports.', fix: 'pcYear' },
      { text: 'The 2.1 lets nobody into a DOS game whose players have no names yet (“too late to enter your name”).', fix: 'pcName' },
      'Nobody is told when a player is knocked out or someone wins: no report says so, and the winner is told only at their next End Turn.',
    ],
    differs: [
      POINTS_ALL,
      RANDOM,
      'When every human is out, the game ends (with no winner if nobody is left). 2.0 went on as long as the computers played.',
      HOTSEAT + ' (2.0 could also play across machines.)',
      REMAKE_LANG('French (“traduction du remake”), the French Mac 1.2’s own text, whose reports are 2.0’s line for line, with the remake’s words for the few lines 1.2 hasn’t got'),
      SPANISH(),
      'Battle replays are kept for the last 60 battles; the Amiga kept them for 500 years.',
      'Name a Star names a star: the Amiga game kept none of the names it was given, so its galaxies only ever had its own 215. The remake keeps them, as the DOS edition does, and says so when you name one.',
    ],
    missing: [
    ],
    deltaTao: DT_2,
    changes: [
      'The same game as the DOS and Windows 3.1 edition, except: a budget bar trades with Savings alone, growth draws once, the computers’ attack rating is worked out in 32 bits, Organize Ships has eight piles, Fix Spending puts every colony right at once and says each change in turn, and the names are the Amiga’s own: its 215 stars (seven letters at most), its computers’ and its ships’, with each name a player or design is given added to its names file.',
      'A Create Galaxy window: five sizes, five shapes, Dense or Sparse, 0 to 19 computers and their IQ (Dumb, Average or Smart). Each human picks a skill, Novice to Expert. (1.2 made every galaxy a small dense circle with one average computer.)',
      'Women: women’s faces and names, and each computer is a woman half the time.',
      'The Send Message window: ten messages a turn.',
      'Organize Fleets gives the fleets the average fuel used instead of the least, and clears their orders.',
      'The turn itself is 1.2’s, routine by routine.',
    ],
  },
  mac405: {
    intro: 'The Mac edition of 4.0.5, a fat application for 68k and PowerPC Macs, which plays across platforms with the Windows 95 edition: the same program compiled for the Mac, routine for routine, with a few differences in its code. Every rule routine has been read with its own names.',
    released: [
      'Probably: 4.0 came out in February 1995 (Changing Path #7, January 1995, had it “really, really close”; Computer Gaming World’s February 1995 preview gave February as the target).',
      'Sure: 4.0.3 dates from November 1995 and 4.0.5 from March 1997 (the dates stored in their updaters, good to a day); this 4.0.5 is therefore from March 1997.',
    ],
    previous: '3.0.1',
    quirks: [
      { text: 'A game saved while Auto Play was on plays on by itself as soon as you open it.', fix: 'autoOpens' },
      'Whether stars ever turn red depends on a setting the New Game code never sets; the remake lets them.',
      'A colony can build no more ships a turn than it has people (in thousands).',
      'A Radical discovery before the first hand is dealt (2010), or with an empty hand, may go wrong in the original; the remake makes it from a random card or loses it.',
      { text: 'A computer looking for the poorest player counts players who are out.', fix: 'poorestOut' },
      { text: 'With 30 designs, a computer goes on building last turn’s designs for the classes it hadn’t reached, kept by their places in its list, which may since have moved.', fix: 'designs30' },
      { text: 'Stranded fighter and Dreadnought fleets always ask for a colony, even with one in reach.', fix: 'refuelCheck' },
      { text: 'A slip in how the computers send old ships home to be scrapped (a list place passed as the Range).', fix: 'scrapRange' },
      'Computers never keep Tankers: they scrap them at home and send them home from elsewhere.',
      { text: 'A colony at the first star of the list can always have its budget bar dragged, and is left out of the population milestones.', fix: 'star0' },
      'Best buddies share battle news by handing over a copy of their record of the star; the one who didn’t fight can’t review the battle.',
      'After an Armageddon device fizzles, everyone hears each device was turned off, and next turn on again.',
      'The Valdez leak threatens a lawsuit, but nothing is taken.',
      'The power of the ships at every star is worked out each turn and never used.',
      { text: 'In a network game, File > Save chosen before a slower computer has worked out the new year hangs the game for good: End Turn is refused from then on.', fix: 'earlySave' },
      { text: 'The first message still says “Version 4.0.3”.', fix: 'welcomeVersion' },
      { text: 'The stars winners named are put in later galaxies one place late: the first becomes “Hope”, the game’s own 191st name, and the last of the four taken is never used.', fix: 'keptStarNames' },
      'A star name found inside another name (“Veg” in “Vega”) counts as taken.',
    ],
    differs: [
      SHARED_MP,
      POINTS_405,
      'The colour-monitor joke: the Mac 4.0.5 sent it, in a random year, only to a screen set to black and white that could show colour. Here a black-and-white skin is that screen.',
      RANDOM,
      HOTSEAT + ' (4.0.5 could also play across a network.)',
      'The computers all plan, and every fleet moves, for all players at once; 4.0.5 did both in each player’s own turn. It comes out the same but for rare cases.',
      'The Hall of Fame, Hall of Shame and Master Point List are kept in this browser, and their menu items are in the Game menu (4.0.5: Options).',
      'The computers’ names come from the game’s 20 names a sex; the Mac also added the name of every human who had played on that Mac.',
      'Ship design names come from the game’s 15 a class; the Mac also added the names you typed into the design window.',
      'Dragging a budget bar works out the others once, from where the drag began; 4.0.5 did it at every step of the drag.',
      'Dip Into Savings takes a percentage of the most you may dip; 4.0.5 took an amount.',
      'Evacuate is 4.0.5’s Abandon: the colony is given up at End Turn, and pressing it again takes it back.',
      'Evacuating a star named Hope or Ship asks 4.0.5’s jokes, every time; turning Armageddon on asks two questions, one of five and one of six.',
      'Hints are drawn by the browser’s random numbers, and the four named stars a new galaxy takes are picked from the game’s seed; the Mac used its own random numbers.',
      REMAKE_LANG('French (“traduction du remake”) and Turkish (“yeniden yapımın çevirisi”): the official French and Turkish of the iOS game (and of the French Macs 3.0.1 and 1.2) for every line 4.0.5 shares with them, which is most of its reports, with the remake’s own lines for the rest (Armageddon’s questions in Turkish, the Mac’s own words)'),
      REMAKE_LANG('German (“Übersetzung des Remakes”), forward from the German DOS 2.0: its official lines wherever the English is 2.0’s (the reports 2.0 already had, Name a Star), and the remake’s German in its words for the rest'),
      SPANISH(),
    ],

    missing: [
    ],
    deltaTao: DT_4,
    changes: [
      'The same game as the Windows 95 edition, except: a Tanker is shot at after Colony Ships and before Satellites; a new technology level is reported by its own name; 15 ship names a class, more than Windows has for most; the computers’ sexes and names don’t use the game’s random numbers; the auto play settings put the new “colonies defended” into metal for defence; marking a ship type in the build window gives back every ship of it ordered there; eleven ranks, with Ho! Champion from 1,000,000 master points; whole years in the Hall of Fame.',
      'Dreadnoughts (25 shots a round) and Tankers (refuel every fleet at their star); 30 designs instead of 20.',
      'Radical tech is a hand of four out of 17 discoveries, dealt from 2010: bonuses, decoys, Biologicals that eat people to refuel, stolen tech, free designs.',
      'Best buddies: allies who route through each other’s colonies and share their maps.',
      'A colony builds no more ships a turn than it has people.',
      'Ship Savings to start with, by skill.',
      'Satellites fire twice, the planet once per 200,000 people, and luck is an option.',
      'Terraforming, mining and income as the later versions; ranks and master points for a win.',
    ],
  },
  original: {
    intro: 'The last Mac version, for Mac OS 9 and X. Every routine of its program has been read, and every rule comes from its own code.',
    released: [
      'Sure: Delta Tao announced 5.0 in December 2002 (Macworld, 12 December 2002: the demo was ready to download, the CD would follow “after Christmas”).',
      'Sure: 5.0.4 was built on 8 February 2003 and this 5.0.5 on 8 to 9 April 2003 (the dates stored in the program files, good to a day).',
    ],
    previous: '4.0.5',
    quirks: [
      { text: 'Interest you can’t pay comes out of Ship Savings, however deep in debt: the global warming the game has a message for never happens.', fix: 'globalWarming' },
      { text: 'A slip in how the computers send obsolete ships and Tankers home to be scrapped (a list place passed as the Range).', fix: 'scrapRange' },
      { text: 'A slip in how a Diabolical computer picks a second stop for a fleet (measured from where the fleet set out).', fix: 'secondStop' },
      { text: 'A Colony Ship lost in battle takes 10 colonists from its fleet even when fewer are aboard: the count drops below 0, which the game reads as about 65,000, and the fleet’s next colony starts with some 65 million people.', fix: 'colonistFloor' },
      { text: 'Every OK in Preferences moves the Battle Review Speed a step towards Slow, even if you change nothing: the program reads it by one sum and keeps it by another.', fix: 'speedDrift' },
      'Budget bars are used as they stand, even when they add up to more than 100% (bars that can’t move keep their shares when you drag another), so more than your money can be spent.',
      'Dipping into savings counts as income, so it raises how far you may borrow.',
      'A ship you order but can’t pay for still uses up one of the colony’s building places for the turn.',
      'After an Armageddon device fizzles, the devices stay on and it tries again, and fizzles again, every turn.',
      'You hear of only one population milestone of each kind a turn; a jump past two reports the second later.',
      'On a Spiral map the computers know where every home is before 2100.',
      'The “never profitable” and “not spending on research” warnings, and the red-star warning, come every turn.',
      'A computer evacuating a colony doesn’t ask, and its budget doesn’t change until the turn is worked out.',
      'A tanker’s route goes only through stars recorded this year.',
      'With an Abundant start your second colony comes before your home in the budget list.',
      'A computer whose name begins another player’s, or is the start of it, is renamed from the designers’ names: play as “Edward” and a computer called Ed becomes Peter.',
    ],
    differs: [
      SHARED_MP,
      RANDOM,
      HOTSEAT + ' (5.0.5 could also play across a network.)',
      'The computers’ names come from the game’s 20 men’s and 22 women’s names; 5.0.5 also added the name of every player who had played on that Mac. Ship type names come from the game’s 15 a class.',
      'The computers all plan, and every fleet moves, for all players at once; 5.0.5 did both in each player’s own turn. It comes out the same but for rare cases.',
      'Dragging a budget bar works out the others once, from where the drag began; 5.0.5 did it at every step of the drag.',
      'An order for ships stops at the first one you can’t pay for, so the ones after it don’t use up building places.',
      'Every game starts from the default budget and research shares (research 18% each and Radical 10%); 5.0.5 started a new game with your first turn’s shares from the last one.',
      REMAKE_LANG('French (“traduction du remake”) and Turkish (“yeniden yapımın çevirisi”): the iOS game’s official French and Turkish wherever its English is 5.0.5’s, which is nearly everywhere, with the remake’s own lines for the few 5.0.5 says differently (the mouse’s hints, the fuel alert) and for a few lines the iOS translation got wrong'),
      REMAKE_LANG('German (“Übersetzung des Remakes”), forward from the German DOS 2.0: its official lines wherever the English is 2.0’s (the reports 2.0 already had, Name a Star), and the remake’s German in its words for the rest'),
      SPANISH(),
    ],

    missing: [
    ],
    deltaTao: DT_5,
    requirements: REQ_5,
    changes: [
      'You pick a home system instead of a skill level, the computers’ IQ is a number from 50 to 200, and there are Hex galaxies.',
      'Ships cost less at high tech (4.0.5’s cost is a product of all four stats); at most 24 designs.',
      'Everyone at a star fights at once instead of in duels, with stances and “arrive late” (a second battle).',
      'The research facility, the prime rate and cheaper credit.',
      'Novas give more warning, with a miracle rescue, and Armageddon shrinks distances.',
      'Dip Into Savings takes up to 30% of your savings every turn until you stop it.',
      'Colonies are listed by income, and the poorest are paid first.',
      'Master points and 25 ranks, with a limit on how far one win takes you.',
      'A new rank lets you name a star (up to 11 letters) for your next galaxies, five a galaxy.',
      'Sums from ten million are written “$12.345M” in the panels.',
    ],
  },
  palm: {
    intro: 'A port of the Mac 5.0 to Palm handhelds: the 5.0 game recompiled, the same rules with the same quirks. Every routine of its program has been read, and every rule comes from its own code.',
    released: [
      'Probably: the Palm port (by MobileFreon) came out in the summer of 2003: its 1.0.1 demo shows a rank history dated 7 August 2003, and its read-me is stamped 11 September 2003 for 1.0.4.',
    ],
    previous: '5.0.5 (Mac)',
    quirks: [
      { text: 'Interest you can’t pay comes out of Ship Savings, however deep in debt: the global warming the game has a message for never happens.', fix: 'globalWarming' },
      { text: 'A slip in how the computers send obsolete ships and Tankers home to be scrapped (a list place passed as the Range).', fix: 'scrapRange' },
      { text: 'A slip in how a Diabolical computer picks a second stop for a fleet (measured from where the fleet set out).', fix: 'secondStop' },
      { text: 'A Colony Ship lost in battle takes 10 colonists from its fleet even when fewer are aboard: the count drops below 0, which the game reads as about 65,000, and the fleet’s next colony starts with some 65 million people.', fix: 'colonistFloor' },
      'Budget bars are used as they stand, even when they add up to more than 100% (bars that can’t move keep their shares when you drag another), so more than your money can be spent.',
      'Dipping into savings counts as income, so it raises how far you may borrow.',
      'A ship you order but can’t pay for still uses up one of the colony’s building places for the turn.',
      'After an Armageddon device fizzles, the devices stay on and it tries again, and fizzles again, every turn.',
      'You hear of only one population milestone of each kind a turn; a jump past two reports the second later.',
      'On a Spiral map the computers know where every home is before 2100.',
      'The “never profitable” and “not spending on research” warnings, and the red-star warning, come every turn.',
      'When every side in a battle is beaten, its debris is lost.',
      { text: 'The fastest engines and strongest noses have no picture, so those ships are drawn with a part missing.', fix: 'palmPictures' },
      { text: 'Nothing stops you sending more than three messages a turn, though the game keeps room for three: a fourth is written over your gifts for the turn. The remake lets you send as many as you like.', fix: 'palmMessages' },
      'Evacuating a star called Kansas always gets the Dorothy line, Hope always asks, and a star called Ship asks you to abandon ship. (From the message list the old one-in-three jokes apply.)',
      'With an Abundant start your second colony comes before your home in the budget list.',
    ],
    differs: [
      SHARED_MP,
      'Changing your name on Creation asks whether to keep your points, switch to another player (each name keeps its own) or reset them; the Palm game could only reset them.',
      RANDOM.replace('own', 'own (the Palm game reads a fixed table of 5,000 numbers)'),
      'The computers all plan, and every fleet moves, for all players at once; the Palm game did both in each player’s own turn. It comes out the same but for rare cases.',
      'Dragging a budget bar works out the others once, from where the drag began.',
      'An order for ships stops at the first one you can’t pay for, so the ones after it don’t use up building places.',
      'Every game starts from the default budget and research shares; the Palm game started a new game with your first turn’s shares from the last one.',
      'Sounds are the skin’s, not the handheld’s few beeps.',
      REMAKE_LANG('French (“traduction du remake”) and Turkish (“yeniden yapımın çevirisi”): the iOS game’s official French and Turkish for every line the Palm shares with 5.0.5, with the remake’s own lines for the Palm’s own hints, first messages, decoy report and battle window'),
      REMAKE_LANG('German (“Übersetzung des Remakes”), forward from the German DOS 2.0: its official lines wherever the English is 2.0’s (the reports 2.0 already had, Name a Star), and the remake’s German in its words for the rest'),
      SPANISH(),
    ],

    missing: [
    ],
    deltaTao: DT_5, // the Palm game is a port of 5.0: Delta Tao's 4-to-5 list
    changes: [
      'At most 90 stars (5.0.5: 220), so big galaxies come out smaller.',
      'No Alliances or Luck in Battles check boxes: both are always on, and so are novas.',
      'No “Any (1-8)” choice for the number of computers, and one person a game: nine players at most (5.0.5: sixteen, eight people and eight computers).',
      'New Evacuate jokes: Kansas and Hope every time, and a star called Ship.',
      'Courasant replaces Antares among the star names.',
      'Its own hints, one every turn, and its own first messages, with the Mobilefreon credits.',
      'Palm windows and a demo version.',
    ],
  },
  ios: {
    intro: 'A port of the Mac 5.0 to the iPhone and iPad by Ariton (first released in 2012; this is version 1.2.9, from August 2017): the 5.0 game recompiled, the same rules with the same quirks, keeping the Mac’s 220 stars and 16 player slots. Every rule routine of its program has been read beside its 5.0.5 twin; what is new is the touch interface around it.',
    released: [
      'Sure: first released on 29 March 2012, for the iPad only (the release date stored in the app; the App Store’s version history agrees). The iPhone and iPod came with 1.1 on 12 December 2012.',
      'Sure: this version, 1.2.9, came out on 31 August 2017 (the App Store’s version history: 64-bit, with a fix for games deleted by mistake after 8 August).',
    ],
    previous: '5.0.5 (Mac)',
    quirks: [
      { text: 'Interest you can’t pay comes out of Ship Savings, however deep in debt: the global warming the game has a message for never happens.', fix: 'globalWarming' },
      { text: 'A slip in how the computers send obsolete ships and Tankers home to be scrapped (a list place passed as the Range).', fix: 'scrapRange' },
      { text: 'A slip in how a Diabolical computer picks a second stop for a fleet (measured from where the fleet set out).', fix: 'secondStop' },
      { text: 'The game’s Mac characters are read the iPhone’s way: the tech names show “PowerPCª” and “Speedy Gonzalezª”, and the curse reads “#!$@*$&@¥ª!”.', fix: 'iosCharacters' },
      { text: 'Leaving the game, even for a moment to look at another app, switches Auto Play off.', fix: 'autoAway' },
      'Budget bars are used as they stand, even when they add up to more than 100% (bars that can’t move keep their shares when you drag another), so more than your money can be spent.',
      'Dipping into savings counts as income, so it raises how far you may borrow.',
      'A ship you order but can’t pay for still uses up one of the colony’s building places for the turn.',
      'After an Armageddon device fizzles, the devices stay on and it tries again, and fizzles again, every turn.',
      'You hear of only one population milestone of each kind a turn; a jump past two reports the second later.',
      'On a Spiral map the computers know where every home is before 2100.',
      'The “never profitable” and “not spending on research” warnings, and the red-star warning, come every turn.',
      'With an Abundant start your second colony comes before your home in the budget list.',
      'Evacuating always asks first, even for a colony losing money; Kansas, one time in three, gets the Dorothy line, now with a Cancel button.',
    ],
    differs: [
      SHARED_MP,
      RANDOM,
      'The computers all plan, and every fleet moves, for all players at once; the iOS game did both in each player’s own turn. It comes out the same but for rare cases.',
      'Dragging a budget bar works out the others once, from where the drag began.',
      'An order for ships stops at the first one you can’t pay for, so the ones after it don’t use up building places.',
      'Every game starts from the default budget and research shares; the iOS game started a new game with your first turn’s shares from the last one.',
      'Master points, games won and the seven achievements were Game Center’s; the remake keeps them in this browser, apart from the other versions’ records.',
      'Which five of your named stars go into a new galaxy is drawn from the game’s seed, not the phone’s random numbers.',
      'French and Turkish are the game’s own (its fr.lproj and tr.lproj).',
      REMAKE_LANG('German (“Übersetzung des Remakes”), as 5.0.5’s: the German DOS 2.0’s lines wherever the English is 2.0’s, the remake’s German in its words for the rest; the help page stays English'),
      SPANISH('; the help page stays English'),
    ],
    missing: [
      'Game Center itself: the leaderboards and achievements are kept here, not shared.',
    ],
    deltaTao: DT_5, // the iOS game is a port of 5.0: Delta Tao's 4-to-5 list
    changes: [
      'No Alliances or Luck in Battles check boxes: both are always on, and so are novas.',
      'From 1 to 8 computers, with no “Any (1-8)”, and the IQ in steps of 10.',
      'Nothing is locked by rank.',
      'The routes the game plans for fleets (the computers’, and yours when you drag a fleet) may also stop at a star within the fleet’s fuel of where it starts, even far from the straight line, so it finds some routes 5.0.5 doesn’t.',
      'One person a game, and no Surrender or Send Message commands (the computers still send theirs).',
      'Evacuate asks for every colony (“Do you really want to evacuate …?”); Kansas and Hope stay one time in three, the whole name in any case.',
      'Build Ships has an Allow Debt switch: off, you can’t buy past your Ship Savings.',
      'An Auto Play window: Computer Play For Me, Just End My Turns Only or Play One Turn, with its own sliders and a message every few seconds.',
      'Its own hints, rewritten for touch, one every turn, and no first messages.',
      '“Hope” and “SparksMcGee” join the star names, and the stars you name at a new rank go into later galaxies.',
      'Master points on a Game Center leaderboard, with games won and seven achievements.',
      'Straight quotes in the reports.',
    ],
  },
  android: {
    intro: 'The iPhone and iPad game recompiled for Android by Ariton (version 1.2.8, built in February 2015, from the Amazon Appstore): the same source as iOS 1.2.9, so it plays exactly like it. Only the platform differs.',
    released: [
      'Probably: first released by Ariton in March 2013: its developer wrote on 25 March 2013 that it was “now available for Android”, and Amazon gives 26 March 2013 as the date its Kindle Fire version was first listed.',
      'Sure: the version played here, 1.2.8, was built on 16 February 2015.',
    ],
    previous: 'iOS 1.2.9',
    quirks: [],
    differs: [
      SHARED_MP,
      RANDOM,
      'Master points are one number kept in this browser; the game kept it in its preferences file.',
      'The Back key is Escape.',
      'French and Turkish are the game’s own (its fr.lproj and tr.lproj).',
      REMAKE_LANG('German (“Übersetzung des Remakes”), as 5.0.5’s: the German DOS 2.0’s lines wherever the English is 2.0’s, the remake’s German in its words for the rest; the help page stays English'),
      SPANISH('; the help page stays English'),
    ],

    missing: [
    ],
    changes: [
      'No Game Center: no achievements, no leaderboards, no games-won count, and no buttons for them on the title.',
      'No hidden “e-mail every saved game” tap on the title.',
      'The Back key closes the open window, or asks “Exit Spaceward Ho?” on the title.',
    ],
  },
  gemini: {
    intro: 'Not an original version: an AI homage. Google’s Gemini wrote it from the Spaceward Ho! 5 manual alone, so the game could be played while the originals weren’t available, as an experiment alongside Claude’s rules. Gemini never saw the original program or the other rulesets; it worked from the manual, the engine, and test results relayed round by round.',
    previous: null,
    quirks: [],
    differs: [
      'Every number the manual doesn’t give is Gemini’s invention, and so are its jokes.',
      'Biologicals (“Space Monsters”) refuel by eating colonists, wherever they are.',
      'Bankruptcy has consequences: colonists riot, research in progress is lost, most stored metal is seized, and half of every fleet is repossessed and sold toward the debt.',
      RANDOM, HOTSEAT,
    ],
    missing: [],
    changes: [],
  },
  claude: {
    intro: 'Not an original version: the remake’s own Spaceward Ho!, rebuilt from the Spaceward Ho! 5 manual alone, without reading the original program or the other rulesets. Where the manual gives a number it is used; everything else (and the computer players, and the jokes) is a guess, tuned by self-play.',
    previous: null,
    quirks: [],
    differs: [
      'Every number the manual doesn’t give is invented: growth, research costs, ship prices, battle damage, Radical odds.',
      'Biologicals graze on starlight anywhere (a third of their range a turn) instead of refueling at colonies.',
      'Battle stances apply to a whole fleet, not to each ship type in it.',
      'Computer players only know what they’ve seen: planets as they were when last visited, enemy tech from ships they’ve fought.',
      RANDOM, HOTSEAT,
    ],
    missing: [
      'Master points and skill levels (the ranks profile is shared with the Original rules, so the Claude rules leave it alone).',
      'The Graph History’s ten items (the skin’s history graph shows population, income and tech).',
      'The Auto Play attack and defend sliders.',
    ],
    changes: [],
  },
};
// the Amiga 2.1 (js/rules-amiga.js 'amiga21', 25 Dec 2026): the 2.0's notes but its intro, the 2.0's quirk of the end of the game, and
// what it changed
{
  const A = root.HOVERSIONS.amiga, Q20 = "Nobody is told when a player is knocked out or someone wins: no report says so, and the winner is told only at their next End Turn.";
  root.HOVERSIONS.amiga21 = Object.assign({}, A, {
    intro: "The Amiga edition of 2.1 (its author’s own build 2.1ge1.05 of 6 June 1995, in English; the same program with German text came later): the 2.0’s rules, with one difference a game shows: it tells everyone when a player is knocked out or someone wins.",
    previous: '2.0',
    quirks: A.quirks.filter(q => q !== Q20),
    changes: ["Unlike the Amiga 2.0, everyone is told when a player is knocked out or someone wins, and a win is told as it happens. A game the 2.0 had already won plays on, and its win is never told."],
  });
}
})(this);
