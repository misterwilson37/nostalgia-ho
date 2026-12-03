# 4.0.5's points and 5.0.5's points

Jake (3 Dec 2026): keep one total in 5.0.5's points, convert back for 4.0.5's ranks, and anchor the conversion on the scores, not
the rank names ("names could be arbitrary, but numbers are not"). This is how the conversion was found.

## The same game, rated by both

4.0.5's New Game has 1-19 computers, four intelligences, five skills, five sizes, two densities and six shapes; with 0-2
Armageddons that is 68,400 games. Each was rated by both editions' own code:

- **4.0.5:** winDifficulty (FUN_0043c836) and 100 x trunc(10^((D-25)/25)) points (FUN_00497e58).
- **5.0.5:** difficulty (FUN_100560a0) and trunc(3^((d-30)/10)) points (FUN_10055f60), the game read as 5.0.5's:
  - 4.0.5's skill is a 5.0.5 home system with the same savings, income, metal and people (js/rules-405.js SKILLS against
    js/rules-original.js's): Novice Thriving, Beginner Advanced, Normal Normal, Advanced Backward, Expert Barren (Barren has
    5,000 savings and 500 metal where Expert has none);
  - the computers start from their intelligence as 4.0.5 sets them (FUN_004768cc: Dumb as Expert, Average as Advanced, Smart as
    Normal, Diabolical as Novice); their IQ the middle of 5.0.5's band for that intelligence (69, 106, 144, 181);
  - size on 5.0.5's slider (25, 50, 75, 88, 100), Dense 0 and Sparse 60.

One win's points rise together (log-log r = 0.89): 5.0.5's ≈ 0.25 x 4.0.5's ^ 0.74. A selection (the median 5.0.5 points of the
games 4.0.5 gives each amount, with the 10th and 90th percentiles):

| 4.0.5 | 5.0.5 median | 10th-90th |
|---|---|---|
| 100 | 9 | 4-19 |
| 1,000 | 37 | 17-90 |
| 10,000 | 217 | 72-585 |
| 100,000 | 1,959 | 420-3,787 |
| 251,100 | 7,322 | 4,227-15,800 |

## Totals over many wins

Totals also depend on each edition's cap on one win (4.0.5: at most 500 while under 500, then at most a third of the total;
5.0.5: at most halfway past the next rank). Each of the 68,400 games was won 2,000 times in a row under each cap, and the totals
were compared after 1, 2, 3, 5, 10, 20, 30, 50, 100, 200, 300, 500, 1,000 and 2,000 wins (925,540 pairs with both above 0):

| 4.0.5 total | 5.0.5 median | 10th-90th |
|---|---|---|
| 750 | 37 | 36-62 |
| 7,499 | 450 | 249-510 |
| 74,989 | 3,250 | 1,328-6,941 |
| 749,894 | 26,000 | 9,492-64,755 |
| 7,498,942 | 165,331 | 55,330-464,153 |
| 74,989,421 | 1,390,365 | 346,710-2,995,360 |

The fit over all the pairs: 5.0.5's total = 0.1175 x 4.0.5's total ^ 0.905 (log-log r = 0.98). The remake used it first; it is
fitted on the middle of the ladders and holds neither end (it put 4.0.5's Ho! Champion at 5.0.5's Ranger, rank 19 of 25, and
5.0.5's Ho! Champion at 7.4 billion on 4.0.5's scale), so it was replaced by the climbs below.

## The conversion: win for win

Jake chose to line the two ladders up by wins (3 Dec 2026, "option 2"). Each edition is climbed with its hardest game every time,
under its own cap on a win:

- **4.0.5:** winDifficulty 116 (19 Diabolical computers, Expert, Small, Dense, no time limit), 436,500 points a win; at most 500 while
  under 500, then at most a third of the total (FUN_00497e58).
- **5.0.5:** difficulty 140 (its ceiling), 177,147 points a win; at most halfway past the next rank, no limit once that room is 65,535
  or more (FUN_10063a40).

After k wins each edition's total is T4(k) and T5(k); those two totals are the same place. Between two wins the conversion is a
straight line; past the table (5.0.5 at 200,000,000) both climb by a whole win each time, so the line goes on at 177,147 to 436,500.
The remake uses it both ways (js/skins/classic/ui.js climbs, to405, to505) and still scores a 4.0.5 win as 5.0.5 would score the
same game (score505). Points migrated by the fit were converted again by wins, once ("ho5.points505w").

**Windows 4.0.5**

| 4.0.5 rank | 4.0.5 points | fewest wins | 5.0.5 points | 5.0.5 rank at that total |
|---|---|---|---|---|
| Red-Neck | 0 | 0 | 0 | City Slicker |
| Bow-legs | 1,000 | 4 | 71 | Miner |
| Cowpoke | 2,500 | 7 | 203 | Cowpoke |
| Deputy Gunfighter | 5,000 | 10 | 351 | Buckaroo |
| Town Sheriff | 10,000 | 12 | 721 | Horse Breaker |
| Federal Marshall | 25,000 | 15 | 2,177 | Lawman |
| Lone Ranger | 50,000 | 18 | 7,591 | Marshall |
| Quickdraw McGraw | 100,000 | 20 | 50,549 | Outlaw |
| Best in the West | 250,000 | 23 | 530,989 | Desperado |
| Ho! Champion | 500,000 | 26 | 963,503 | Desperado |

**Mac 4.0.5**

| 4.0.5 rank | 4.0.5 points | fewest wins | 5.0.5 points | 5.0.5 rank at that total |
|---|---|---|---|---|
| Red-neck | 0 | 0 | 0 | City Slicker |
| Bow-legs | 1,000 | 4 | 71 | Miner |
| Cowpoke | 2,500 | 7 | 203 | Cowpoke |
| Deputy | 5,000 | 10 | 351 | Buckaroo |
| Gunfighter | 10,000 | 12 | 721 | Horse Breaker |
| Town Sheriff | 25,000 | 15 | 2,177 | Lawman |
| Federal Marshall | 50,000 | 18 | 7,591 | Marshall |
| Lone Ranger | 100,000 | 20 | 50,549 | Outlaw |
| QuickDraw™ McGraw | 250,000 | 23 | 530,989 | Desperado |
| Best in the West | 500,000 | 26 | 963,503 | Desperado |
| Ho! Champion | 1,000,000 | 28 | 1,384,574 | Shootist |

**5.0.5's ranks on 4.0.5's scale**

| 5.0.5 rank | 5.0.5 points | fewest wins | 4.0.5 points |
|---|---|---|---|
| City Slicker | 0 | 0 | 0 |
| Shopkeeper | 10 | 1 | 294 |
| Farmer | 25 | 2 | 566 |
| Miner | 50 | 3 | 781 |
| Greenhorn | 75 | 4 | 1,042 |
| Sourdough | 100 | 5 | 1,319 |
| Muletender | 150 | 6 | 1,841 |
| Cowpoke | 200 | 7 | 2,455 |
| Ranch Hand | 250 | 8 | 3,273 |
| Buckaroo | 300 | 9 | 4,155 |
| Horseman | 400 | 10 | 5,817 |
| Horse Breaker | 500 | 11 | 7,281 |
| Cowboy | 750 | 12 | 10,341 |
| Vaquero | 1,000 | 13 | 13,131 |
| Deputy | 1,500 | 14 | 18,383 |
| Lawman | 2,000 | 15 | 23,343 |
| Sherriff | 3,000 | 16 | 31,124 |
| Marshall | 5,000 | 17 | 40,906 |
| Ranger | 10,000 | 18 | 55,331 |
| Gunfighter | 20,000 | 19 | 71,930 |
| Outlaw | 50,000 | 20 | 99,595 |
| Desperado | 100,000 | 21 | 123,591 |
| Shootist | 1,000,000 | 26 | 534,160 |
| Antares Kid | 10,000,000 | 77 | 22,099,305 |
| Ho! Champion | 100,000,000 | 585 | 244,266,025 |

4.0.5's top (26 wins on Windows, 28 on the Mac) meets 5.0.5 near Shootist (26 wins). 5.0.5's Antares Kid (77 wins) and Ho! Champion
(585) have nothing beside them in 4.0.5: there the total goes on growing under Ho! Champion, as 4.0.5's own list does.
