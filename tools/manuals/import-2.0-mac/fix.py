import re
s = open('draft.txt').read()
R = [
 # p. 2: the OCR crossed lines on a tilted scan; set from the page
 (re.compile(r'The goal of Spaceward Ho! is to conquer.*?habitable\n\nthan others\.', re.S),
  'The goal of Spaceward Ho! is to conquer the galaxy. You start out on a single, wonderful, heavily populated planet. You have just become capable of building your first interstellar space ships. So you build a couple of exploratory ships and send them to nearby stars. Some of the planets at these stars will be more habitable than others.'),
 (re.compile(r'You can do this by building defensive colonies\..*?In addition to b research\.', re.S),
  'You can do this by building defensive satellites at your colonies. You can also defend yourself by building fleets of fighters and preemptively counterattacking the aliens—the old “best defense is a good offense” strategy.\n\nIn addition to building ships and terraforming and mining planets, you will spend money on technology research.'),
 ('## the Windows', '## The Windows'), ('## The Stan Map', '## The Star Map'), ('## Your flome Planet', '## Your Home Planet'),
 ('## Au Unexplored Planet', '## An Unexplored Planet'), ('## a Selected Planet', '## A Selected Planet'), ('en you select a planet', 'When you select a planet'),
 ('## Budget Tnformation', '## Budget Information'), ('## the Ba» Chants', '## The Bar Charts'), ('## Planet Fuformation', '## Planet Information'),
 ('## the Tech Spending', '## The Tech Spending Window'), ('## Diminishing Retusns', '## Diminishing Returns'), ('## Moving Shins', '## Moving Ships'),
 ('## Scrapping Fleets Aud Ships', '## Scrapping Fleets and Ships'), ('## Designing your own Ships', '## Designing Your Own Ships'),
 ('## Colony Shins', '## Colony Ships'), ('## flow to Strin- Mine a Planet', '## How to Strip-Mine a Planet'),
 ('## Different Planet Pictunes', '## Different Planet Pictures'), ('### A Colonized, Inhbospitable Planet', '### A Colonized, Inhospitable Planet'),
 ('## Sneed', '## Speed'), ('\n\nul\n\n', '\n\n## Mini\n\n'), ('## Choosing lechnologies', '## Choosing Technologies'),
 ('## Force Tusn Undate', '## Force Turn Update'), ('## FU Update Tusns', '## I’ll Update Turns'), ('## Review Aunounced Battles', '## Review Announced Battles'),
 ('## Give Overspending Wasnings', '## Give Overspending Warnings'), ('## bout Peter Commons', '## About Peter Commons'), ('eter is a 23', 'Peter is a 23'),
 ('glossary of planet pic-\n\ntures. A Colonized, Profitable Planet\n\n!fig colonized-profitable.png | A colonized, profitable planet | center\n\nee\n\n',
  'glossary of planet pictures.\n\n### A Colonized, Profitable Planet\n\n!fig colonized-profitable.png | A colonized, profitable planet | center\n\n'),
 ('There are sev-\n\neral', 'There are several'), ('You can "i ehioe at any of your colonies. To do this, click on the planet where you want to build ships and\n\nselect', 'You can build ships at any of your colonies. To do this, click on the planet where you want to build ships and select'),
 ('a ‘list of', 'a list of'), ('ZAB key', '*TAB* key'), ('If it\n\nwill be created', 'If not, it will be created'), ('If not, it\n\nwill be created', 'If not, it will be created'),
 ('Soaceward', 'Spaceward'), ('Spaceward Hol', 'Spaceward Ho!'), ('g0 up', 'go up'), ('WindoOwWs', 'Windows'), ('Itll', 'It’ll'),
 ('I’Il Update', 'I’ll Update'), ('I?ll Update', 'I’ll Update'), ('This is 900d', 'This is good'), ('PaxelPain?', '*PixelPaint*?'), ('we bave to', 'we *have* to'),
 ('Mac- Cheese', 'MacCheese'), ('Edit Mac- Cheap', 'Edit MacCheap'), ('Wonder- Print', 'WonderPrint'), ('LaserWriter TINT', 'LaserWriter IINT'),
 ('“delta DOW’)', '“delta DOW”)'), ('“Delta V’ when', '“Delta V” when'), ('“Monopoly Theory’', '“Monopoly Theory”'), ('“Go to Star’ button', '“Go to Star” button'),
 ('The ‘Number', 'The “Number'), ('The ‘Map Style', 'The “Map Style'), ('“Galaky Size', '“Galaxy Size'), ('“‘the final frontier.”', '“the final frontier.”'),
 ('ready to go — out', 'ready to go out'), ('you’ve — colonized', 'you’ve colonized'), ('satellites, — it will', 'satellites, it will'), ('get, _ and you', 'get, and you'),
 ('There\'ll be more about building ships later. — The “Income”', 'There\'ll be more about building ships later.\n\nThe “Income”'),
 ('\n\n—\n\n## Budget', '\n\n## Budget'), ('- Occasionally', 'Occasionally'), ('select “Don’t —_ Scrap Fleet”', 'select “Don’t Scrap Fleet”'),
 ('In this case, they\n\n| have to spend up to the black bar, or the planet will lose population. Any overspending will go into shipbuild-\n\ning because', 'In this case, they have to spend up to the black bar, or the planet will lose population. Any overspending will go into shipbuilding because'),
 ('is common and can become | aggravating', 'is common and can become aggravating'),
 ('The manual \' is thin', 'The manual is thin'), ('cardboard f filler', 'cardboard filler'), ('look | bigger', 'look bigger'),
 (': The real reason', 'The real reason'), ('software companies i think', 'software companies think'), ('know\n\nabout the software', 'know about the software'),
 ('more to i the learning', 'more to the learning'), ('go out $ and be stuck', 'go out 6 and be stuck'), ('its temperature is 2°', 'its temperature is 72°.'),
 ('Weapon: | Something', 'Weapon: Something'), ('wonderful i sound', 'wonderful sound'), ('half as well. i\n', 'half as well.\n'),
 ('\n\n### Delta Tao Software, Inc. 760 Harvard Ave. Sunnyvale, CA 94087\n', '\n\n!raw <p class="center">Delta Tao Software, Inc.<br>760 Harvard Ave.<br>Sunnyvale, CA 94087</p>\n'),
 ('Ho! Suggestions Delta Tao Software 760 Harvard Ave. Sunnyvale, CA 94087', '!raw <p class="center">Ho! Suggestions<br>Delta Tao Software<br>760 Harvard Ave.<br>Sunnyvale, CA 94087</p>'),
 ('Invite you friends', 'Invite your friends'),
]
for a, b in R:
    if isinstance(a, str):
        if a not in s: print('MISSING:', a[:60]); continue
        s = s.replace(a, b)
    else:
        s, n = a.subn(b, s)
        if not n: print('MISSING re:', a.pattern[:60])
open('content0.txt', 'w').write(s)
