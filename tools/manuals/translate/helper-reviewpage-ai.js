// Version 1.0.0. Run from the repo root: node tools/manuals/translate/helper-reviewpage-ai.js <out-dir> [codes...]
// Writes review-ai-<code>-<language>.md: the French, German, Spanish and Turkish written on 14 Dec 2026 for the Claude and Gemini
// versions' own game text (js/lang-ai.js), each English line beside its translation, for a second reader (Gemini or a native speaker).
// Made from the tables, so regenerate it after any fix; don't keep copies.
const fs = require('fs'), path = require('path');
const AI = require(path.join(__dirname, '..', '..', '..', 'js', 'lang-ai.js'));
const LANG = { fr: ['French', 'français', 'vous', 1], de: ['German', 'Deutsch', 'Sie', 2], es: ['Spanish', 'español', 'tú', 3], tr: ['Turkish', 'Türkçe', 'sen', 4] };
const TERMS = {
  fr: 'Transport (Colony Ship), Éclaireur (Scout), Croiseur (Fighter), radical(e)s, évacuer, Épargne, alliance',
  de: 'Kolonieschiff, Späher, Kampfschiff (Fighter), Radikal-, räumen, Ersparnisse, Bündnis',
  es: 'Nave colonia, Explorador (Scout), Caza (Fighter), radical(es), evacuar, Ahorros, alianza',
  tr: 'Koloni Gemisi, İzci, Savaşcı (Fighter), Radikal, tahliye et, Birikim, müttefik (metâl and Silâh keep their circumflex)' };
const out = process.argv[2]; if (!out) { console.error('usage: node helper-reviewpage-ai.js <out-dir> [codes]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const T = AI.tables, codes = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(LANG);
const cell = (s) => String(s).replace(/\|/g, '¦').replace(/\n/g, ' ');
const SECTIONS = [
  ['Claude version: welcome, research, economy, battles, diplomacy, events, tips', T.CLAUDE, 'CL'],
  ['Claude version: what the computer players say when you type to them', T.CHAT, 'CH'],
  ['Words that fill a blank in the lines above', T.ARGS, 'AR'],
  ['Both versions: battle reports', T.BATTLE, 'BA'],
  ['Gemini version: its own lines', T.GEMINI, 'GE'],
  ['Technology names (lower case, filling “Your … technology has reached level N”)', T.TECHWORDS, 'TW'],
];
for (const code of codes) {
  const [name, native, voice, col] = LANG[code]; const L = [];
  L.push(`# Review request: the ${name} (${native}) translation of the Claude and Gemini versions’ game text`, '',
    `**What this is.** Nostalgia Ho! is a fan-made, developer-approved web remake of the 1990s strategy game *Spaceward Ho!* (Delta Tao Software). It also holds two homage versions written by AIs (one by Claude, one by Gemini) that play by the original manual’s rules and write their own messages. Those messages were translated from English into ${name} by Claude (an AI made by Anthropic) on 14 Dec 2026. The remake’s developer does not speak ${name}, so nobody has checked this translation. You are asked to be that check.`, '',
    '**How to read the rows.** Each row is an ID, the English, and the translation. **%s** and **%d** are blanks the game fills (a name, a number); they must stay, and may be reordered (**%2$s** means the second blank). **⟨a¦b¦c⟩** (the bar is drawn as ¦ in the table) is a choice the game makes at random or by number (a plural, a joke added at the end): the English and the translation have the same number of choices, in the same order. In the Turkish, **{e} {de} {den} {i} {in} {deki} {le}** after a blank are case endings the game fits to the name before them (Ankara{de} → Ankarada); do not flag them. A row’s tone is the game’s: a cowboy-flavoured, cheerful space strategy game, and the computer players are cheeky.', '',
    '**Please look for:** mistranslations (the meaning differs from the English); grammar, spelling or agreement errors, including with the blanks (a name or number can come first or last); unnatural or stiff phrasing a native speaker would not write; inconsistent terms for the same game thing; and jokes or idioms that no longer land, with a better rendering.', '',
    `**Already decided, please don’t flag:** the address form is “${voice}” throughout. Star, player and ship names are never translated. The terms used for the game’s things are: ${TERMS[code]}. Sounds the game says aloud stay English.`, '',
    '**How to answer.** In English, one item per problem: the row ID, the current text (or the part at fault), your suggested text, and a short reason. End with an overall judgement of the quality. If a row is fine, say nothing about it.', '');
  for (const [title, rows, pre] of SECTIONS) {
    L.push(`## ${title}`, '', '| ID | English | ' + name + ' |', '|---|---|---|');
    rows.forEach((r, i) => L.push(`| ${pre}${i + 1} | ${cell(r[0])} | ${cell(r[col] || '')} |`));
    L.push('');
  }
  L.push('## Mac 1.0', '', 'The reconstructed Mac 1.0 game uses the existing 2.0 translation of the same English; only its title line is new:', '',
    '| ID | English | ' + name + ' |', '|---|---|---|');
  const t10 = { fr: 'Spaceward Ho! Version 1.0 par Peter Commons.', de: 'Spaceward Ho! Version 1.0 von Peter Commons.', es: 'Spaceward Ho! Versión 1.0, de Peter Commons.', tr: 'Spaceward Ho! Sürüm 1.0, yazan: Peter Commons.' };
  L.push(`| M10-1 | Spaceward Ho! Version 1.0 by Peter Commons. | ${t10[code]} |`, '');
  fs.writeFileSync(path.join(out, `review-ai-${code}-${name.toLowerCase()}.md`), L.join('\n'));
}
