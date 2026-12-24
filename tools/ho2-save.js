// A saved game of the original DOS or Windows 3.1 Spaceward Ho! 2.0 (NAME.HO!), of Windows 4.0.5, or of the Mac 1.2, 2.0.1, 3.0.1 or 4.0.5 (js/ho-mac-save.js, js/ho3-save.js, js/ho4-save.js: a disk image, MacBinary …), as the same game in the remake, to compare screens with the running
// original (the game's own File > Open takes the same file; js/ho2-save.js does the work and says what the file holds):
//   node tools/ho2-save.js <NAME.HO! or a Mac's file> [out.hogame] [--as=<player number>] [--name=<your name>] [--game=<which, of a disk with several>]
// and back (js/ho2-write.js): a game of the remake's, or the original's own, as a saved game the original opens (NAME.HO!, a Mac's on a disk image, or with --bin MacBinary; --win: a .HO! as Windows ciphers it)
//   node tools/ho2-save.js --write <game.hogame> [out] [--bin] [--win]
'use strict';
const fs = require('fs'), path = require('path');
const HO = require('../js/engine.js'), HO2 = require('../js/ho2-save.js'), HO3 = require('../js/ho3-save.js'), HO4 = require('../js/ho4-save.js'), { chunks, convert } = HO2;
module.exports = { chunks, convert };

if (require.main === module) {
  const a = process.argv.slice(2), opt = k => { const v = a.find(x => x.startsWith('--' + k + '=')); return v && v.slice(k.length + 3); }, f = a.filter(x => !x.startsWith('--'));
  if (!f[0]) { console.error('Usage: node tools/ho2-save.js <NAME.HO!> [out.hogame] [--as=<player number>] [--name=<your name>]'); process.exit(2); }
  (async () => {
  let b = fs.readFileSync(f[0]), file = b;
  if (a.includes('--write')) {
    const o = await require('../js/ho2-write.js').write(HO.load(b.toString('utf8')), { bin: a.includes('--bin'), win: a.includes('--win') }); fs.writeFileSync(f[1] || o.name, o.bytes);
    for (const w of o.warn) console.log('  ! no words for this report in the original, left out: ' + w); return console.log(`${o.kind}, ${o.bytes.length} bytes -> ${f[1] || o.name}`);
  }
  if (!HO2.is(b)) {
    const { games, problem } = await require('../js/ho-mac-save.js').find(b, path.basename(f[0])); if (!games.length) { console.error('no saved game this reads' + (problem ? ': ' + problem : '')); process.exit(1); }
    if (games.length > 1) console.log('games: ' + games.map(g => g.name).join(', '));
    const g = games.find(g => g.name === opt('game')) || games[0]; b = g.game; file = g.file;
  }
  const { G, warn } = convert(b, { as: opt('as') == null ? null : +opt('as'), name: opt('name') });
  await require('../js/ho2-write.js').keep(G, b.records || b.sh3 || b.sh4 ? file : new Uint8Array(file), { name: opt('name') });
  const out = f[1] || path.basename(f[0]).replace(/\.HO!$/i, '') + '.hogame';
  fs.writeFileSync(out, HO.save(G)); for (const w of warn) console.log('  ! ' + w);
  console.log(`${G.stars.length} stars, ${G.players.length} players, ${G.fleets.length} fleets, year ${G.year}, rules ${G.rules} -> ${out}`);
  })().catch(e => { console.error(e); process.exit(1); });
}
