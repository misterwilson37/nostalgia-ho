import re
s = open('content0.txt').read()
def rep(a, b):
    global s
    if a not in s: print('MISSING:', a[:70]); return
    s = s.replace(a, b)
# Common Problems: italic bold questions as ### headings
i = s.index('=== common-problems'); j = s.index('=== changes-from-version-1')
cp = '''=== common-problems | Common Problems

<!-- p. 66 -->

### “Spaceward Ho! starts up but then quits immediately.”

Occasionally the preferences file will get corrupted. Throwing it away will often solve this problem. The preferences file, called “Spaceward Ho! Prefs,” can be found either in the same folder as the application (in System 6) or in the Preferences folder in the System folder (in System 7).

### “The computer players are naming their ships things I used to call my ships that are really stupid.”

They’re supposed to do that. If you don’t want them to, throw away your “*Spaceward Ho!* Prefs” file. See the section on the <<the-prefs-file|Prefs File>>.

### “How do I move ships around?”

Click on the star where the ships are and drag to the star you want them to go to. A line will appear between the two planets. If there is an arrow at the end of the line, just let go of the mouse, and you’ll hear a “Hyaa!” sound. The ships are on their way. In a couple turns or so, they should arrive at the destination planet. If there is no arrow at the end of the line, the planet you want the ships to go to is too far away for you to reach with the selected ships.

### “Aliens keep attacking my home planet and killing all my people.”

Build some defense satellites, and keep them technologically current wherever you may get creamed by the bad guys. Also, don’t start out with a small galaxy with lots of opponents.

### “I can’t keep track of where I’m building all my stuff.”

We only build ships at one or two planets, so we can easily form them into large, powerful fleets. It’s a lot easier to keep track of that way. Shipbuilding is the one thing which doesn’t have “diminishing returns,” so it doesn’t cost you anything to build your entire fleet all at once right where you need it. This is so you don’t have to waste time moving ships around.

### “I have trouble setting my spending level so I don’t waste money.”

It’s hard to waste money in Spaceward Ho! When you set spending above the bar for a planet, the extra money is automatically saved for next turn, with interest. It is a good idea to have quite a bit of extra money saved at any given time—you never know when an emergency might pop up and you’ll need it. Just make sure your spending is well over the bar and you’ll be fine. You can also choose “Fix Spending” from the “Galaxy” menu to lower your spending to where it ought to be.

### “What are the secrets of the game?”

If we told you, they wouldn’t be secrets, would they? So don’t ask us. Figure them out for yourself, if you must.

### “The game goes too slow.”

Make the galaxy smaller. In general, the smaller the galaxy, the harder a time the computers will give you. Don’t just automatically put the galaxy size at “Humongous.” Also, you can play against fewer computer players. More players isn’t really harder, it’s just more crowded.

### “I crash all the time.”

Don’t look at us—our software never crashes. It must be somebody else’s fault. Seriously, if you turn off all your INITs, you’ll probably find that the Ho! is bullet-proof. On the other hand, if you do find a reproducible crasher, call and tell us about it so we can fix it in later versions.

'''
s = s[:i] + cp + s[j:]
i = s.index('=== changes-from-version-1'); j = s.index('=== recommended-reading')
ch = '''=== changes-from-version-1 | Changes From Version 1

<!-- p. 69 -->

Anyone who has seen an older version of Spaceward Ho! will quickly notice that a lot has changed. This section talks about some of the changes and why we made them. If you haven’t seen an older version of Spaceward Ho!, this section will baffle you. Don’t read it.

We incorporated the planet, budget, and fleet windows into the map window and moved them to the left to save some screen real estate. We added a zoom level between medium and far that still keeps all the information. We added message passing and communication. We rewrote and reorganized all of the dialogs. We went to full color for the ships and planets. The computer strategies were rewritten from the ground up. The “slow game” option was removed; games are now between the old slow and fast speeds. We went to a log scale spending window to allow for better resolution at the lower spending levels.

The computers now name their ships and fleets (and themselves) the same way people do. Battle reporting is much better and faster, and the Report Window has been completely reorganized.

Game file size has been reduced by a factor of four (or so), and the game plays twice as fast in single player, and ten times as fast as it used to in a network game. There is now a “master player” (Game Administrator) who can force an update to the next turn in a multi-player game.

We got rid of the timed turn features, since we couldn’t adjust for people with different clock settings.

The cost of the Technologies has been changed to balance out the game, and we made Speed affect combat.

You can now print the Star Map from the [[File]] menu.

'''
tail = s[i:j].split('You can now print the Star Map from the “File” menu.')[1].strip()
s = s[:i] + ch + tail + '\n\n' + s[j:]
# the reprinted Color MacCheese introduction (indented, smaller type in the manual)
rep('manual here.\n\nColor MacCheese is the essential', 'manual here.\n\n!raw <blockquote class="reprint">\n\nColor MacCheese is the essential')
rep('We’re going to start with Color MacCheese.\n\nColor MacCheese did sell', 'We’re going to start with Color MacCheese.\n\n!raw </blockquote>\n\nColor MacCheese did sell')
# glossary rows
i = s.index('=== glossary'); j = s.index('=== the-fine-print')
g = s[i:j]; head, body = g.split('<!-- p. 73 -->')
rows = []
for para in body.strip().split('\n\n'):
    m = re.match(r'([A-Z][a-z]+)[.:]\s+(.*)', para, re.S)
    rows.append('::%s | %s' % (m.group(1), m.group(2).strip()))
s = s[:i] + head + '<!-- p. 73 -->\n\n' + '\n'.join(rows) + '\n\n' + s[j:]
# italic product names (not in chapter lines, headings or raw blocks)
out = []
for b in s.split('\n\n'):
    if not b.startswith(('===', '!', '<!--', '##')) or b.startswith('### “'):
        b = re.sub(r'(?<![*\w])Spaceward Ho!(?!\*| Prefs”)', '*Spaceward Ho!*', b)
        for t in ['Color MacCheese', 'Strategic Conquest 3.0', 'Strategic Conquest', 'Spaceward Ho! 3.0']: pass
    out.append(b)
s = '\n\n'.join(out)
s = s.replace('*Spaceward Ho!*’s name', '*Spaceward Ho!*’s name')
s = re.sub(r'<!-- (p\. \d+) -->', r'#! \1', s)
open('content1.txt', 'w').write(s)
