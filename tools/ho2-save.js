// A saved game of the original DOS or Windows 3.1 Spaceward Ho! 2.0 (NAME.HO!), or of the Mac 1.2 or 2.0.1 (js/ho-mac-save.js: a disk image, MacBinary …), as the same game in the remake, to compare screens with the running
// original (the game's own File > Open takes the same file; js/ho2-save.js does the work and says what the file holds):
//   node tools/ho2-save.js <NAME.HO! or a Mac's file> [out.hogame] [--as=<player number>] [--name=<your name>] [--game=<which, of a disk with several>]
'use strict';
const fs = require('fs'), path = require('path');
const HO = require('../js/engine.js'), HO2 = require('../js/ho2-save.js'), { chunks, convert } = HO2;
module.exports = { chunks, convert };

if (require.main === module) {
  const a = process.argv.slice(2), opt = k => { const v = a.find(x => x.startsWith('--' + k + '=')); return v && v.slice(k.length + 3); }, f = a.filter(x => !x.startsWith('--'));
  if (!f[0]) { console.error('Usage: node tools/ho2-save.js <NAME.HO!> [out.hogame] [--as=<player number>] [--name=<your name>]'); process.exit(2); }
  (async () => {
  let b = fs.readFileSync(f[0]);
  if (!HO2.is(b)) {
    const { games, problem } = await require('../js/ho-mac-save.js').find(b, path.basename(f[0])); if (!games.length) { console.error('no saved game this reads' + (problem ? ': ' + problem : '')); process.exit(1); }
    if (games.length > 1) console.log('games: ' + games.map(g => g.name).join(', '));
    b = (games.find(g => g.name === opt('game')) || games[0]).game;
  }
  const { G, warn } = convert(b, { as: opt('as') == null ? null : +opt('as'), name: opt('name') });
  const out = f[1] || path.basename(f[0]).replace(/\.HO!$/i, '') + '.hogame';
  fs.writeFileSync(out, HO.save(G)); for (const w of warn) console.log('  ! ' + w);
  console.log(`${G.stars.length} stars, ${G.players.length} players, ${G.fleets.length} fleets, year ${G.year}, rules ${G.rules} -> ${out}`);
  })().catch(e => { console.error(e); process.exit(1); });
}
