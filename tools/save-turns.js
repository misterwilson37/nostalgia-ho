#!/usr/bin/env node
// Every kept turn of the originals, played again in the remake: the check to run after a change to the rules, the engine or a save reader (docs/game-file-20.md, "Comparing games exactly").
//   node tools/save-turns.js [12] [mac20] [dos] [win20] [301] [405] [win405] [mac401] [301p] [405p] [504] [505] [505o] [505n] [405s] [win405s] [505p] [505s] [palm] [ios] ... [--jobs=4] [--show=<lines of what differs, 40>] [--only=<regexp on a game's name>]
// Unpacks the originals' own saves, kept year by year in the private repo (../nostalgia-ho-sources, or SOURCES=<folder>), and has each version's comparing tool play them, four at a time. Ends with 0 when every
// turn is exact and none is missing, 1 when something differs, 2 when it couldn't run. A new version: a line in SETS.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFileSync } = require('child_process');
const SOURCES = path.resolve(process.env.SOURCES || path.join(__dirname, '..', '..', 'nostalgia-ho-sources'));
// pack: the archive; tool: what compares; turns: how many there are (fewer found is a fault too); games(dir): [{ name, F, files: year -> file, orders: year -> the file with that year's orders given, or none }]
const byYear = (dir, re) => { const G = {}; for (const f of fs.readdirSync(dir)) { const m = re.exec(f); if (m) { const g = G[m[1]] = G[m[1]] || { files: {}, orders: null }; if (m[3]) (g.orders = g.orders || {})[m[2]] = path.join(dir, f); else g.files[m[2]] = path.join(dir, f); } } return G; };
const of20 = (d) => Object.entries(byYear(d, /^(\w+-F\d+)-(\d{4})(o?)\.[\w!]+$/)).map(([name, g]) => Object.assign(g, { name, F: +name.split('-F')[1] })); // (<game>-F<dice>-<year>.<ending>; an o after the year: with that year's orders given)
const SETS = {
  12: { what: 'Mac 1.2F', pack: 'audit/mac-1.2F/pinned-2026-12-23/saves.tar.xz', tool: 'save-compare-20.js', turns: 178, games: of20 },
  mac20: { what: 'Mac 2.0.1', pack: 'audit/mac-2.0.1/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 272, games: of20 },
  dos: { what: 'DOS 2.0', pack: 'audit/dos-2.0.1/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 234, games: of20 },
  win20: { what: 'Windows 2.0', pack: 'audit/win-2.0/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 236, games: of20 },
  301: { what: 'Mac 3.0.1', pack: 'audit/mac-3.0.1/pinned-2026-12-23/saves.tar.xz', tool: 'save-compare.js', turns: 261,
    games: (d) => fs.readdirSync(path.join(d, 'pk')).flatMap(F => Object.entries(byYear(path.join(d, 'pk', F), /^(\w+)-(\d{4})()$/)).map(([name, g]) => Object.assign(g, { name, F: +F.slice(1) }))) },
  405: { what: 'Mac 4.0.5', pack: 'audit/mac-4.0.5/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 373,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { mw: 16384, g0: 0, g1: 8192, g2: 24576, g3: 32767 }[name] })) },
  win405: { what: 'Windows 95 4.0.5', pack: 'audit/win-4.0.5/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 289,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { a0: 16384, a1: 0, a2: 8192, a3: 32767, a4: 24576 }[name] })) },
  mac401: { what: 'Mac 4.0.1', pack: 'audit/mac-4.0.1/pinned-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 240,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { h0: 0, h1: 8192, h2: 24576, h3: 32767 }[name] })) },
  '301p': { what: 'Mac 3.0.1, several people', pack: 'audit/mac-3.0.1/people-2026-12-24/saves.tar.xz', tool: 'save-compare.js', turns: 85,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})()$/)).map(([name, g]) => Object.assign(g, { name, F: { l1: 16384, l2: 8192, w: 16384, g: 16384 }[name] })) },
  '405p': { what: 'Mac 4.0.5, several people', pack: 'audit/mac-4.0.5/people-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 57,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { n1: 16384, n2: 24576, w: 16384, g: 16384 }[name] })) },
  // the originals' own games of two people, begun in them with real dice and played on with pinned ones
  '301o': { what: 'Mac 3.0.1, its own game', pack: 'audit/mac-3.0.1/own-2026-12-24/saves.tar.xz', tool: 'save-compare.js', turns: 23,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})()$/)).map(([name, g]) => Object.assign(g, { name, F: { own: 8192 }[name] })) },
  '405o': { what: 'Mac 4.0.5, its own game', pack: 'audit/mac-4.0.5/own-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 23,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { own: 8192 }[name] })) },
  // (opts: save-compare-405.js's: who was at the screen when the turn was played, a program without its colour pictures)
  mac401p: { what: 'Mac 4.0.1, several people', pack: 'audit/mac-4.0.1/people-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 50,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { a: 16384, b: 8192 }[name], opts: ['--bw'] })) },
  win405p: { what: 'Windows 95 4.0.5, several people', pack: 'audit/win-4.0.5/people-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 23,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { q1: 16384, q2: 8192 }[name], opts: [{ q1: '--at=Kit', q2: '--at=Abe' }[name]] })) },
  // one game on two Macs over a network
  // two people in one game of 2.0 on two machines (net3: orders of their own, `o` being the file with both people's; the rest End Turn or Auto Play)
  mac20n: { what: 'Mac 2.0.1, on a network', pack: 'audit/mac-2.0.1/network-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 63, games: of20 },
  dosn: { what: 'DOS 2.0, on a network', pack: 'audit/dos-2.0.1/network-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 23, games: of20 },
  // (one game on a DOS PC and a Windows PC. Windows worked out mxtwo's 2140, and its misreading took a computer's home world; every turn of the others is DOS's or the same by either)
  pc20n: { what: 'DOS and Windows 2.0 in one game', pack: 'audit/win-2.0/network-dos-2026-12-25/saves.tar.xz', tool: 'save-compare-20.js', turns: 37, games: (d) => of20(d).map(g => Object.assign(g, { opts: { mxtwo: ['--win=Scout', '--windows=2140'], mxtoo: ['--win=Rider'] }[g.name.split('-')[0]] || ['--win=Scout'] })) },
  win20n: { what: 'Windows 2.0, on a network', pack: 'audit/win-2.0/network-2026-12-24/saves.tar.xz', tool: 'save-compare-20.js', turns: 23, games: of20 },
  // the German Amiga 2.0 (audit/game-files-20/README.md; loose files), and two people in one game on two Amigas
  amiga: { what: 'Amiga 2.0', pack: 'audit/game-files-20/pinned-16384', tool: 'save-compare-amiga.js', turns: 17, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})()\.HO!$/)).map(([name, g]) => Object.assign(g, { name, F: 16384, opts: ['--lang=de'] })) },
  amigan: { what: 'Amiga 2.0, on a network', pack: 'audit/amiga-2.0/network-2026-12-24/saves.tar.xz', tool: 'save-compare-amiga.js', turns: 25, games: (d) => of20(d).map(g => Object.assign(g, { opts: ['--lang=de'] })) },
  '301n': { what: 'Mac 3.0.1, on a network', pack: 'audit/mac-3.0.1/network-2026-12-24/saves.tar.xz', tool: 'save-compare.js', turns: 15,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})()$/)).map(([name, g]) => Object.assign(g, { name, F: 8192 })) },
  '405n': { what: 'Mac 4.0.5, on a network', pack: 'audit/mac-4.0.5/network-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 32,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 8192, opts: ['--at=Zoe+Abe'] })) },
  // files the remake wrote (the computers' reports in them), opened in the originals and played on; 3.0.1's `Cross` is the turn that tells its two orders of alliances apart
  '301w': { what: 'Mac 3.0.1, from the remake’s files', pack: 'audit/mac-3.0.1/written-2026-12-24/saves.tar.xz', tool: 'save-compare.js', turns: 12,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 30000 })) },
  '405w': { what: 'Mac 4.0.5, from the remake’s files', pack: 'audit/mac-4.0.5/written-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 6,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 16384 })) },
  mac401w: { what: 'Mac 4.0.1, from the remake’s files', pack: 'audit/mac-4.0.1/written-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 6,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0, opts: ['--bw'] })) },
  win405w: { what: 'Windows 95 4.0.5, from the remake’s files', pack: 'audit/win-4.0.5/written-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 6,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 16384 })) },
  win405o: { what: 'Windows 95 4.0.5, its own game', pack: 'audit/win-4.0.5/own-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 50,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 8192 })) },
  // (three people; r3a: the turns Abe was last to end. The network: several copies on one PC, two PCs, and two PCs with a Mac, whose rules the three turns it worked out go by)
  win405q: { what: 'Windows 95 4.0.5, three people', pack: 'audit/win-4.0.5/people3-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 36,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0, opts: [name === 'r3a' ? '--at=Abe' : '--at=Kit'] })) },
  win405n: { what: 'Windows 95 4.0.5, on a network', pack: 'audit/win-4.0.5/network-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 54,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 24576, opts: { rna: ['--at=Abe'], rnb: ['--at=Abe+Kit'], lan: ['--at=Kit'], mix: ['--at=Kit', '--rules=mac405'], mixb: ['--at=Zoe+Abe+Kit', '--rules=mac405'] }[name] })) },
  // (every machine keeps the computers as it worked them out itself: each game in one go, the years nobody kept played too)
  win405m: { what: 'Windows 95 and Mac 4.0.5, two PCs and a Mac in one game', pack: 'audit/win-4.0.5/network-mac-2026-12-25/saves.tar.xz', tool: 'save-compare-405.js', turns: 74,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: { tri: 24576, trk: 16384 }[name], whole: true, opts: ['--at=Zoe@405+Abe@405+Kit@mac405', '--day=25'] })) },
  // (5.0.5's games going on by 4.0.5's rules. Alf5's first turn: a fleet refuelled from a Tanker fleet wiped out that turn)
  '405s': { what: 'Mac 4.0.5, games from 5.0.5', pack: 'audit/mac-4.0.5/switched-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 22,
    games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 16384 })) },
  win405s: { what: 'Windows 95 4.0.5, games from 5.0.5 and the Palm', pack: 'audit/win-4.0.5/switched-2026-12-24/saves.tar.xz', tool: 'save-compare-405.js', turns: 49,
    games: (d) => Object.entries(byYear(path.join(d, 'pinned'), /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 16384, opts: { LimW: ['--at=Dash'], KilW: ['--at=Spot'] }[name] })) },
  505: { what: 'Mac 5.0.5', pack: 'audit/mac-5.0.5/turns-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 185, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})()$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) }, // (nothing pinned: its dice are in the file)
  '505o': { what: 'Mac 5.0.5, a person’s orders', pack: 'audit/mac-5.0.5/orders-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 103,
    games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0, step: name === 'Juliet' ? 30 : 10 })) }, // (Juliet: 30 years a turn)
  '505p': { what: 'Mac 5.0.5, several people', pack: 'audit/mac-5.0.5/people-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 33, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) },
  // (5.0.4's demo as it shipped: its caps on technology, js/rules-original.js CAPS505. Vierb goes on from Vier's 2200, Vierc from 2330)
  504: { what: 'Mac 5.0.4, its demo', pack: 'audit/mac-5.0.4/turns-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 103, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) },
  // (stars set about to blow by the remake, played in 5.0.5; Jump: 5.0.4's demo game gone on in 5.0.5)
  '505n': { what: 'Mac 5.0.5, supernovas', pack: 'audit/mac-5.0.5/novas-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 18, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) },
  // (4.0.5's games going on by 5.0.5's rules, js/switch-rules.js: the file the remake wrote, played on in 5.0.5. Sierra's computers win on the way)
  '505s': { what: 'Mac 5.0.5, games from 4.0.5', pack: 'audit/mac-5.0.5/switched-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 32, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) },
  palm: { what: 'Palm', pack: 'audit/palm-5/turns-2026-12-24/saves.tar.xz', tool: 'save-compare-505.js', turns: 61, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)\.zip$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) },
  ios: { what: 'iOS 1.2.9', pack: 'audit/ios-1.2.9/turns-2026-12-25/saves.tar.xz', tool: 'save-compare-505.js', turns: 4, games: (d) => Object.entries(byYear(d, /^(\w+)-(\d{4})(o?)\.game$/)).map(([name, g]) => Object.assign(g, { name, F: 0 })) }, // (the o files are the remake's: Jake's orders, given after his copy was made, put in from what the next year's file shows; Ours: a game begun in the remake, opened and played on by the app)
};
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(a => a.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const ids = args.filter(a => !a.startsWith('--')), jobsAtOnce = Math.max(1, +opt('jobs', 4)), show = +opt('show', 40), only = opt('only', '');
for (const id of ids) if (!SETS[id]) { console.error(`no kept saves for "${id}" (there are: ${Object.keys(SETS).join(', ')})`); process.exit(2); }
const run = (tool, F, files, pairs, opts) => new Promise((done) => {
  const p = spawn(process.execPath, [path.join(__dirname, tool), String(F), ...files, '--max=16', ...(pairs ? ['--pairs'] : []), ...(opts || [])]); let out = '';
  p.stdout.on('data', x => { out += x; }); p.stderr.on('data', x => { out += x; }); p.on('close', (code) => done({ code, out }));
});
(async () => {
  const t0 = Date.now(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ho-turns-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); process.on('SIGINT', () => process.exit(2));
  const jobs = [], sets = (ids.length ? ids : Object.keys(SETS)).map(id => Object.assign({ id, n: 0, exact: 0, bad: [] }, SETS[id]));
  for (const s of sets) {
    const pack = path.join(SOURCES, s.pack), loose = fs.existsSync(pack) && fs.statSync(pack).isDirectory(), dir = loose ? pack : path.join(tmp, s.id); if (!fs.existsSync(pack)) { console.error(`${pack} isn't there: the private repo is needed beside this one, or SOURCES=<its folder>`); process.exit(2); }
    if (!loose) { fs.mkdirSync(dir); execFileSync('tar', ['-xJf', pack, '-C', dir]); }
    for (const g of s.games(dir)) {
      if (g.F == null) { console.error(`${s.what}: no dice known for the game "${g.name}"`); process.exit(2); } if (only && !new RegExp(only).test(g.name)) continue;
      const step = g.step || 10, from = g.orders || g.files, Y = Object.keys(from).map(Number).filter(y => g.files[y + step]).sort((a, b) => a - b);
      const most = g.whole ? Y.length : 24; for (let i = 0; i < Y.length; i += most) { const part = Y.slice(i, i + most); jobs.push({ s, g, Y: part }); }
    }
  }
  jobs.sort((a, b) => b.Y.length - a.Y.length); const todo = jobs.slice();
  await Promise.all(Array.from({ length: jobsAtOnce }, async () => {
    for (let j; (j = todo.shift());) {
      const { s, g, Y } = j, turns = g.orders ? [Y] : Y.reduce((a, y) => { const l = a[a.length - 1]; if (l && l[l.length - 1] === y - 10) l.push(y); else a.push([y]); return a; }, []); // (without orders' files, a run of years in a row)
      for (const part of turns) {
        const r = await run(s.tool, g.F, g.whole ? Object.keys(g.orders).map(Number).filter(y => y <= part[part.length - 1]).sort((a, b) => a - b).flatMap(y => [g.orders[y], g.files[y + 10] || '-']) : g.orders ? part.flatMap(y => [g.orders[y], g.files[y + (g.step || 10)]]) : part.concat(part[part.length - 1] + 10).map(y => g.files[y]), !!g.orders, g.opts);
        const L = r.out.split('\n'); let bad = false, seen = 0;
        for (const l of L) { const m = /^== .*, (\d+) differ/.exec(l); if (m) { seen++; bad = m[1] !== '0'; if (!bad) s.exact++; } if (bad && l) s.bad.push(m ? `${s.what}, dice ${g.F}, ${l.slice(3)}` : l); }
        s.n += part.length; if (r.code || seen !== part.length) s.bad.push(`${s.what}, dice ${g.F}, ${g.name} ${part[0]}-${part[part.length - 1]}: ${part.length - seen} turn(s) not played (exit ${r.code})\n${r.out.trim().split('\n').filter(l => !l.startsWith('==')).slice(-6).join('\n')}`);
      }
    }
  }));
  let ok = true;
  for (const s of sets) { for (const l of s.bad.slice(0, show)) console.log(l); if (s.bad.length > show) console.log(`... and ${s.bad.length - show} lines more (--show=)`); const short = !only && s.n < s.turns; if (s.exact !== s.n || short || s.bad.length) ok = false; console.log(`${s.exact === s.n && !short && !s.bad.length ? 'ok  ' : 'BAD '} ${s.what}: ${s.exact} of ${s.n} turns exact${short ? `, but there should be ${s.turns}` : ''}`); }
  console.log(`${sets.reduce((a, s) => a + s.exact, 0)} of ${sets.reduce((a, s) => a + s.n, 0)} in ${Math.round((Date.now() - t0) / 1000)} s`); process.exitCode = ok ? 0 : 1;
})().catch((e) => { console.error(e.message); process.exit(2); });
