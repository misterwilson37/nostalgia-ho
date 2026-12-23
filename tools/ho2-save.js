// A saved game of the original DOS or Windows 3.1 Spaceward Ho! 2.0 (NAME.HO!) as the same game in the remake, to compare screens with the running
// original (the game's own File > Open takes the same file; js/ho2-save.js does the work and says what the file holds):
//   node tools/ho2-save.js <NAME.HO!> [out.hogame] [--as=<player number>] [--name=<your name>]
'use strict';
const fs = require('fs'), path = require('path');
const HO = require('../js/engine.js'), { chunks, convert } = require('../js/ho2-save.js');
module.exports = { chunks, convert };

if (require.main === module) {
  const a = process.argv.slice(2), opt = k => { const v = a.find(x => x.startsWith('--' + k + '=')); return v && v.slice(k.length + 3); }, f = a.filter(x => !x.startsWith('--'));
  if (!f[0]) { console.error('Usage: node tools/ho2-save.js <NAME.HO!> [out.hogame] [--as=<player number>] [--name=<your name>]'); process.exit(2); }
  const { G, warn } = convert(fs.readFileSync(f[0]), { as: opt('as') == null ? null : +opt('as'), name: opt('name') });
  const out = f[1] || path.basename(f[0]).replace(/\.HO!$/i, '') + '.hogame';
  fs.writeFileSync(out, HO.save(G)); for (const w of warn) console.log('  ! ' + w);
  console.log(`${G.stars.length} stars, ${G.players.length} players, ${G.fleets.length} fleets, year ${G.year} -> ${out}`);
}
