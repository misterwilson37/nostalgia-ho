// Spaceward Ho! web remake: the words of "About the translations", the notice that tells a player of French, German, Spanish or Turkish
// that the remake's own translations were written by an AI and not yet read by a native speaker (the spec: docs/translations-notes/FOR-THE-MAIN-CLAUDLING-translation-notice.md;
// the code: js/skins/classic/ui.js, "the translation notice"). The title, the menu item and the button are rows of js/ui-text.js; the paragraphs name their language, so
// they are here, one set per language, in that language. They are Claude's and no native speaker has read them, like everything they describe.
//
// reviewed: the one switch for the first paragraph's two versions ("written by Claude, an AI" or "... and checked by Gemini, another AI").
// Flip a language's when Jake says its Gemini pass is done and its fixes are in. All four were done (docs/translations-notes/README.md), the interface and the notice's own words too (docs/proofread-2026-10.md, 10 Dec 2026).
// second: only for a language that has an official translation (French 1.2, iOS, Android; German 2.0; Turkish iOS, Android). Spanish has none.
// ask: the prompts of the GitHub issue, in the language (the issue also has them in English: an issue Jake can't read the prompts of is no use to him).
(function (root) {
'use strict';
root.HOTRN = {
  reviewed: { fr: true, de: true, es: true, tr: true },
  text: {
    fr: {
      first: ['Les traductions propres à ce remake (ses menus et fenêtres, l’aide au survol, « À propos de cette version », les notes du correctif et les manuels) ont été écrites par Claude, une IA. Son développeur ne parle pas français, et aucun locuteur natif ne les a encore relues.',
        'Les traductions propres à ce remake (ses menus et fenêtres, l’aide au survol, « À propos de cette version », les notes du correctif et les manuels) ont été écrites par Claude, une IA, et vérifiées par Gemini, une autre IA. Son développeur ne parle pas français, et aucun locuteur natif ne les a encore relues.'],
      second: 'Les textes repris d’une traduction officielle du jeu sont conservés tels qu’ils ont été publiés, fautes comprises.',
      third: 'Si vous trouvez une erreur ou connaissez une meilleure formulation, dites-le-nous avec « Notes de traduction… » dans le menu Ho. Écrivez en anglais si vous le pouvez ; sinon, écrivez en français : votre message sera traduit automatiquement pour être compris ; privilégiez donc des phrases courtes et simples.',
      ask: ['Où se trouve le texte ? (une fenêtre, un menu, une page du manuel ou l’ID de ligne de la page de relecture)', 'Le texte actuel', 'Le texte que vous proposez', 'Pourquoi'],
    },
    de: {
      first: ['Die eigenen Übersetzungen dieses Remakes (Menüs und Fenster, Kurzinfos beim Darüberfahren, „Über diese Version“, die Hinweise zum Patch und die Handbücher) hat die KI Claude verfasst. Der Entwickler spricht kein Deutsch, und noch kein Muttersprachler hat sie geprüft.',
        'Die eigenen Übersetzungen dieses Remakes (Menüs und Fenster, Kurzinfos beim Darüberfahren, „Über diese Version“, die Hinweise zum Patch und die Handbücher) hat die KI Claude verfasst, und eine andere KI, Gemini, hat sie geprüft. Der Entwickler spricht kein Deutsch, und noch kein Muttersprachler hat sie gelesen.'],
      second: 'Texte aus einer offiziellen Übersetzung des Spiels bleiben genau so, wie sie erschienen sind, mit allen Fehlern.',
      third: 'Wenn Sie einen Fehler finden oder eine bessere Formulierung kennen, schreiben Sie uns über „Übersetzungshinweise…“ im Ho-Menü. Schreiben Sie wenn möglich auf Englisch, sonst auf Deutsch: Ihre Nachricht wird maschinell übersetzt, damit wir sie verstehen; kurze, einfache Sätze helfen also.',
      ask: ['Wo steht der Text? (ein Fenster, ein Menü, eine Handbuchseite oder die Zeilen-ID der Prüfseite)', 'Der Text, wie er jetzt ist', 'Der Text, den Sie vorschlagen', 'Warum'],
    },
    tr: {
      first: ['Bu yeniden yapımın kendi çevirilerini (menüleri ve pencereleri, üzerine gelince çıkan yardımı, “Bu sürüm hakkında”yı, yama notlarını ve kılavuzları) bir yapay zekâ olan Claude yazdı. Geliştiricisi Türkçe bilmiyor ve anadili Türkçe olan hiç kimse bu çevirileri henüz denetlemedi.',
        'Bu yeniden yapımın kendi çevirilerini (menüleri ve pencereleri, üzerine gelince çıkan yardımı, “Bu sürüm hakkında”yı, yama notlarını ve kılavuzları) bir yapay zekâ olan Claude yazdı, başka bir yapay zekâ olan Gemini de denetledi. Geliştiricisi Türkçe bilmiyor ve anadili Türkçe olan hiç kimse bu çevirileri henüz okumadı.'],
      second: 'Oyunun resmî bir çevirisinden gelen metinler, hataları da dahil, yayımlandıkları gibi korunur.',
      third: 'Bir hata bulursan ya da daha iyi bir söyleyiş biliyorsan, Ho menüsündeki “Çeviri notları…” ile bize bildir. Elinden gelirse İngilizce yaz; gelmezse Türkçe yaz: mesajın anlaşılmak için makineyle çevrilecek, bu yüzden kısa ve sade cümleler işe yarar.',
      ask: ['Metin nerede? (bir pencere, bir menü, bir kılavuz sayfası ya da inceleme sayfasının satır kimliği)', 'Metnin şimdiki hâli', 'Önerdiğin metin', 'Neden'],
    },
    es: {
      first: ['Las traducciones propias de este remake (sus menús y ventanas, la ayuda emergente, «Acerca de esta versión», las notas del parche y los manuales) las escribió Claude, una IA. Su desarrollador no habla español y ningún hablante nativo las ha revisado todavía.',
        'Las traducciones propias de este remake (sus menús y ventanas, la ayuda emergente, «Acerca de esta versión», las notas del parche y los manuales) las escribió Claude, una IA, y las revisó Gemini, otra IA. Su desarrollador no habla español y ningún hablante nativo las ha leído todavía.'],
      second: null,
      third: 'Si encuentras un error o una forma mejor de decirlo, cuéntanoslo con «Notas de traducción…» en el menú Ho. Escribe en inglés si puedes; si no, en español: tu mensaje se traducirá automáticamente para entenderlo, así que conviene usar frases cortas y sencillas.',
      ask: ['¿Dónde está el texto? (una ventana, un menú, una página del manual o el ID de fila de la página de revisión)', 'El texto tal como está ahora', 'El texto que propones', 'Por qué'],
    },
  },
};
})(window);
