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

The fit over all the pairs: **5.0.5's total = 0.1175 x 4.0.5's total ^ 0.905** (log-log r = 0.98). The remake uses it both ways
(js/skins/classic/ui.js to405 / to505), and scores a 4.0.5 win as 5.0.5 would score the same game (score505).

## What 4.0.5's ranks come to

**Windows 4.0.5**

| 4.0.5 rank | 4.0.5 points | 5.0.5 points | 5.0.5 rank at that total |
|---|---|---|---|
| Red-Neck | 0 | 0 | City Slicker |
| Bow-legs | 1,000 | 61 | Miner |
| Cowpoke | 2,500 | 140 | Sourdough |
| Deputy Gunfighter | 5,000 | 262 | Ranch Hand |
| Town Sheriff | 10,000 | 490 | Horseman |
| Federal Marshall | 25,000 | 1,122 | Vaquero |
| Lone Ranger | 50,000 | 2,102 | Lawman |
| Quickdraw McGraw | 100,000 | 3,936 | Sherriff |
| Best in the West | 250,000 | 9,019 | Marshall |
| Ho! Champion | 500,000 | 16,889 | Ranger |

**Mac 4.0.5**

| 4.0.5 rank | 4.0.5 points | 5.0.5 points | 5.0.5 rank at that total |
|---|---|---|---|
| Red-neck | 0 | 0 | City Slicker |
| Bow-legs | 1,000 | 61 | Miner |
| Cowpoke | 2,500 | 140 | Sourdough |
| Deputy | 5,000 | 262 | Ranch Hand |
| Gunfighter | 10,000 | 490 | Horseman |
| Town Sheriff | 25,000 | 1,122 | Vaquero |
| Federal Marshall | 50,000 | 2,102 | Lawman |
| Lone Ranger | 100,000 | 3,936 | Sherriff |
| QuickDraw™ McGraw | 250,000 | 9,019 | Marshall |
| Best in the West | 500,000 | 16,889 | Ranger |
| Ho! Champion | 1,000,000 | 31,626 | Gunfighter |

5.0.5's Ho! Champion (100,000,000) is about 7.4 billion on 4.0.5's scale: 4.0.5's whole ladder fits under 5.0.5's Ranger
(Windows) or Gunfighter (Mac).
