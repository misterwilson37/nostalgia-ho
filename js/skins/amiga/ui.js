// Spaceward Ho! web remake — the Amiga 2.0 skin (see js/skins.js)
//
// Spaceward Ho! 2.0 for the Amiga (New World Computing / SOFTGOLD, 1994;
// the Amiga version by Stefan "Bebbo" Franke), in German. The game is the
// DOS 2.0 game: the same pictures in the same order and the same sounds,
// in the 16 colours of the original chip set (tools/extract/amiga.py
// writes them under the DOS skin's names), so this skin is the DOS skin
// (js/skins/dos/ui.js: where each picture and sound goes) on the classic
// skin's logic (js/skins/classic/ui.js), with the Amiga's own screen:
//
// - one hires PAL screen, 640 x 256 pixels, with a blue title bar ("Spaceward
//   Ho! – player in MARS im Jahre 2000": the player, the galaxy, the year),
//   whose menus show while the pointer is on it (or after a right click or
//   a tap there);
// - on the left, stacked panels: the star (its figures and the Terra./Met./
//   Schf. bars, or its owner and when it was seen), the fleets there
//   (Stationiert auf, Tank, Tempo, Voll/Leer or Schrott, the ships), the
//   totals with this turn's changes, and below them either the Technik
//   Ausgaben window (levels and upright research bars) or the players and
//   the spending window (0% linear 100, Sparen, Technik and a bar a planet);
// - on the right, the black map with Amiga scroll bars: open circles at the
//   far zoom, the planet pictures with their names close up, the green ring
//   on the selected star, "Zug Ende / Amiga+Z" at the top left;
// - the reports as white cards at the map's lower left ("--mehr--" while
//   more follow), and the Nachrichten window with the turn's reports;
// - its own windows: Neue Galaxis erstellen, Spieler Registration,
//   Schiffsbau, Typen Manager, Spielervergleich, Aufteilen der Schiffe, the
//   About window and the Startup window, as the screenshots show them
//   (docs/amiga-skin.md); every other window is the classic one in the
//   Workbench look.
//
// The Amiga program (ho!, a self-unpacking (Imploder-style) 68000 executable, unpacked and
// decompiled: docs/amiga-skin.md) builds its windows from tables in its data
// (each item's kind, text, place and size) and draws its panels and map in
// code; this skin follows those, and the screenshots where the program draws
// with the system's own gadgets. Its type is the game's own fonts, HoFont 13,
// 11 and 9, HoBold 11 and HoCond 9 (assets/fonts/Ho*, tools/amiga-font.py).
//
// The Amiga's pixels are twice as tall as they are wide (PAL hires on a 4:3
// monitor): "Amiga monitor (tall pixels)", the default, draws them so;
// "Square pixels" draws the raw 640 x 256 screen. A look option (with the
// Skin and OS look pickers, never in the rules), kept in localStorage
// "ho5.amiga.pixels". Everything on the screen is measured in Amiga pixels
// (CSS --u and --v, the CSS pixels one Amiga pixel takes across and down),
// the map too (T.mapPixel), so the map's clicks, drags and touches land
// where they should in both.
(function () {
'use strict';
const P = 'dos:'; // the DOS skin's name for its (here the Amiga's) pictures
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* not kept */ } },
};
const TH = () => window.HOTHEME;
const api = () => TH() && TH().api;
const game = () => { const a = api(); return a && a.G; };

// ---------- words: the Amiga's German, its English, and the other languages ----------
// Each entry: [German (the Amiga's own), English, French, Turkish, Spanish].
// The English is the Amiga's own too: the English of Spaceward Ho! 2.1ge1.05
// (6 June 1995, texte.pff, assets/skins/amiga/strings-en.json, numbered as the
// German strings; docs/amiga-21.md), word for word, its flaws included
// ("Typs available", "Please indentify:", "Ok, ok", "other" for Mann), with the
// file's %s / %ld as %1, %2, ... and its backslash line breaks as new lines. A
// word the Amiga English hasn't got (the German's leftovers, the one empty
// string, the remake's own windows) keeps the remake's English. French, Turkish
// and Spanish are the remake's from the Amiga's own words (as js/ui-text.js, in
// the voices docs/translations.md gives), so a game in another language shows
// that language, or English, never German.
const WORDS = {
  // (the remake's own Turkish and Spanish, shortened as the English program's "Gravit:", "Met.", "Tech.": the long words ran into the
  // figures and each other in the program's columns, 1 Jan 2027, Crossover 79)
  profit: ['Profit:', 'Income:', 'Revenu :', 'Kâr:', 'Benef.:'], pop: ['Bev:', 'Pop:', 'Pop :', 'Nüfus:', 'Pob.:'], temp: ['Temp:', 'Temp:', 'Temp :', 'Isı:', 'Temp.:'], grav: ['Gravit:', 'Gravit:', 'Gravité :', 'Çekim:', 'Grav.:'], metal: ['Metall:', 'Metal:', 'Métal :', 'Metâl:', 'Metal:'],
  owner: ['Besitzer:', 'Owner:', 'Proprio :', 'Sahip:', 'Dueño:'], nobody: ['Niemand', 'Nobody', 'Personne', 'Hiç kimse', 'Nadie'], empty: ['Unbewohnt', 'Uninhabited', 'Inhabitée', 'Issız', 'Deshabitado'], seen: ['Info Datum:', 'Info date:', 'Date info :', 'Bilgi tarihi:', 'Fecha info:'],
  orders: ['Aufträge:', 'Shipbuilding Queue:', 'Commandes :', 'Siparişler:', 'Encargos:'], none: ['Keine.', 'Nothing.', 'Aucune.', 'Yok.', 'Ninguno.'], unexplored: ['Unerforscht.', 'Unexplored.', 'Inexplorée.', 'Keşfedilmemiş.', 'Sin explorar.'], battleSeen: ['Ein Kampf wurde hier gesehen.', 'A battle was seen here.', 'Une bataille a été vue ici.', 'Burada bir savaş görüldü.', 'Aquí se vio una batalla.'],
  terra: ['Terra', 'Terra', 'Terra.', 'Terra.', 'Terra.'], /* (string 102: "Terra" in the English 2.1 and the German 2.0 alike) */ met: ['Met.', 'Met.', 'Mine', 'Mad.', 'Min.'], schf: ['Schf.', 'Constr.', 'Prod', 'Gemi', 'Naves'],
  at: ['Stationiert auf: %1', 'Stationed at: %1', 'En orbite à : %1', 'Konum: %1', 'En órbita en: %1'], dest: ['Zielort: %1 (Entf. %2; Dauer %3)', 'Departing to: %1 (Dist. %2; Time %3)', 'Départ pour : %1 (dist. %2 ; %3 tours)', 'Hedef: %1 (uzaklık %2; %3 sıra)', 'Destino: %1 (dist. %2; %3 turnos)'],
  via: ['Unterwegs nach %1 (E %2; D %3) via %4', 'Travelling to %1 (E %2; D %3) via %4', 'Allant à %1 (D %2 ; T %3) via %4', '%1 yolunda (u %2; s %3), %4 üzerinden', 'Rumbo a %1 (d %2; t %3) por %4'], scrapFleet: ['Flotte zum Verschrotten.', 'Fleet to Scrap', 'En recyclage.', 'Hurdaya çıkacak filo.', 'Flota para desguazar.'],
  noFleets: ['Keine Flotten auf diesem Planeten', 'No Fleet Here', 'Pas de vaisseau sur cette planète', 'Bu gezegende filo yok', 'No hay flotas en este planeta'], tank: ['Tank:', 'Fuel:', 'Fuel :', 'Yakıt:', 'Combustible:'], speed: ['Tempo:', 'Speed:', 'Vitesse :', 'Hız:', 'Velocidad:'],
  full: ['Voll', 'Full', 'Plein', 'Dolu', 'Lleno'], emptyShip: ['Leer', 'Empty', 'Vide', 'Boş', 'Vacío'], scrap: ['Schrott', 'Scrap', 'Recycl.', 'Hurda', 'Desguace'],
  metalLeft: ['Metall übrig', 'Metal Reserve', 'Métal dispo', 'Kalan metâl', 'Metal libre'], moneyTotal: ['Geld total', 'Total money', 'Fonds total', 'Toplam para', 'Dinero total'], profitTotal: ['Profit total', 'Total Income', 'Revenu total', 'Toplam kâr', 'Benef. total'],
  tech: ['Technik Ausgaben', 'Tech Spending', 'Technologie', 'Teknoloji', 'Tecnología'], levels: ['Akt. Stufen', 'Curr. Levels', 'Niveaux actuels', 'Seviyeler', 'Niveles'],
  range: ['Weite', 'Range', 'Distance', 'Menzil', 'Alcance'], vel: ['Tempo', 'Speed', 'Vitesse', 'Hız', 'Velocidad'], weapons: ['Waffen', 'Weapon', 'Armes', 'Silâhlar', 'Armas'], shields: ['Schilder', 'Shield', 'Boucliers', 'Kalkanlar', 'Escudos'], mini: ['Mini', 'Mini', 'Mini', 'Mini', 'Mini'], radical: ['Radikal', 'Radical', 'Radicaux', 'Radikal', 'Radical'],
  savings: ['Sparen', 'Savings', 'Epargne', 'Birikim', 'Ahorros'], techBar: ['Technik', 'Tech.', 'Tech', 'Tekno.', 'Tecnol.'], linear: ['linear', 'linear', 'linéaire', 'doğrusal', 'lineal'], log: ['logar.', 'log', 'log', 'log', 'log'],
  news: ['Nachrichten', 'Reports', 'Messages', 'Mesajlar', 'Mensajes'], more: ['--mehr--', '--more--', '--suite--', '--devamı--', '--más--'],
  endTurn: ['Zug Ende', 'Do Turn', 'Fin Tour', 'Sıran Bitti', 'Fin del turno'],
  title: ['Spaceward Ho! - %1 in %2 im Jahre %3', 'Spaceward Ho! V2.1 - %1 in %2 at %3', 'Spaceward Ho! - %1 dans %2 en %3', 'Spaceward Ho! - %1, %2, %3', 'Spaceward Ho! - %1 en %2 en %3'], screen: ['Spaceward Ho! Amiga Version 2.0', 'Spaceward Ho! Amiga Version 2.1', 'Spaceward Ho! Amiga Version 2.0', 'Spaceward Ho! Amiga Sürüm 2.0', 'Spaceward Ho! Amiga Versión 2.0'],
  ok: ['Ok', 'Ok, ok', 'OK', 'Tamam', 'Aceptar'], cancel: ['Abbruch', 'Cancel', 'Annuler', 'İptal', 'Cancelar'],
  yes: ['Ja', 'Yep', 'Oui', 'Evet', 'Sí'], no: ['Nein', 'Nope', 'Non', 'Hayır', 'No'], // (strings 0 and 1)
  // (string 35: Schließen with something changed, FUN_00109a6e)
  // (string 37: the year-2000 End Turn's question, js below playAloneAsk; the English 2.1's in two lines, the German 2.0's in one)
  aloneAsk: ['Wollen Sie alleine spielen?', 'Do you want to play alone\nor wait for other humans to join?', 'Voulez-vous jouer seul\nou attendre que d’autres humains se joignent ?', 'Tek başına mı oynamak istersin,\nyoksa başka insanların katılmasını mı beklersin?', '¿Quieres jugar solo\no esperar a que se unan otros humanos?'],
  closeAsk: ['Wollen Sie die durchgeführten\nÄnderungen abspeichern,\nbevor Sie das Spiel beenden?', 'Would you like to save the changes\nbefore leaving game?', 'Voulez-vous enregistrer les modifications\navant de quitter la partie ?', 'Oyundan çıkmadan önce\ndeğişiklikleri kaydetmek ister misin?', '¿Quieres guardar los cambios\nantes de salir de la partida?'],
  build: ['Schiffsbau', 'Ship Building', 'Construction', 'Gemi yapımı', 'Astillero'], queueAt: ['Auftragsliste bei %1', 'Ship Building Queue at %1', 'Commandes à %1', '%1 sipariş listesi', 'Encargos en %1'], types: ['Vorhandene Typen', 'Typs available', 'Types existants', 'Var olan tipler', 'Tipos existentes'], waiting: ['Auf Warteliste:', 'Ship Building Queue:', 'En attente :', 'Sırada:', 'En espera:'],
  done: ['%1% fertig', '%1% ready', '%1 % fini', '%%1 bitti', '%1 % hecho'], newType: ['Neuer Typ…', 'New type…', 'Nouveau type…', 'Yeni tip…', 'Tipo nuevo…'], noShip: ['Keine Schiffsbaugelder: Schf. im Sternfenster.', 'No shipbuilding money: Ship bar in the star panel.', 'Pas d’argent pour la construction : barre Prod dans la fenêtre de l’étoile.', 'Gemi yapımına para yok: yıldız panelinde Gemi çubuğu.', 'No hay dinero para construir: barra Naves en el panel de la estrella.'],
  typeMgr: ['Spaceward Ho! Typen Manager', 'Spaceward Ho! Type Manager', 'Spaceward Ho! Gestion des types', 'Spaceward Ho! Gemi Tipleri', 'Spaceward Ho! Gestor de tipos'], name: ['Name:', 'Name:', 'Nom :', 'Ad:', 'Nombre:'], cls: ['Klasse:', 'Class:', 'Classe :', 'Sınıf:', 'Clase:'], devCost: ['Entw.kosten:', 'Res.cost:', 'Coût dév. :', 'Tasarım bedeli:', 'Coste diseño:'],
  prodCost: ['Prod.kosten:', 'Prod.cost:', 'Coût prod. :', 'Üretim bedeli:', 'Coste unidad:'], built: ['# Gebaut:', '# Built:', '# Construits :', '# Yapılan:', '# Construidas:'], exist: ['# Existent:', '# Exist:', '# Existants :', '# Var olan:', '# Existentes:'], scrapType: ['Typ verschrotten', 'Scrap Type', 'Recycler le type', 'Tipi hurdaya çıkar', 'Desguazar el tipo'],
  nameBtn: ['Name', 'Name', 'Nom', 'Ad', 'Nombre'], rename: ['Neuer Name für %1:', 'New name for %1:', 'Nouveau nom pour %1 :', '%1 için yeni ad:', 'Nombre nuevo para %1:'], shields2: ['Schilde:', 'Shield:', 'Boucliers :', 'Kalkanlar:', 'Escudos:'], weite: ['Weite:', 'Range:', 'Distance :', 'Menzil:', 'Alcance:'], tempo: ['Tempo:', 'Speed:', 'Vitesse :', 'Hız:', 'Velocidad:'], waffen: ['Waffen:', 'Weapons:', 'Armes :', 'Silâhlar:', 'Armas:'], miniC: ['Mini:', 'Mini:', 'Mini :', 'Mini:', 'Mini:'],
  rnHelp1: ['Geben Sie einen neuen Namen ein', 'Type new name', 'Tapez un nouveau nom', 'Yeni bir ad yaz', 'Escribe un nombre nuevo'], rnHelp2: ["oder wählen Sie 'Benennen' an", 'or choose `Rename`', 'ou choisissez « Nommer »', "ya da 'Adlandır'ı seç", 'o elige «Nombrar»'],
  autoName: ['Benennen', 'Name', 'Nommer', 'Adlandır', 'Nombrar'], renameTitle: ['Schiff umbenennen', 'Rename Ship', 'Renommer le vaisseau', 'Gemiyi yeniden adlandır', 'Renombrar la nave'],
  noCompare: ['Es gibt keinen Vergleich vor dem Jahre 2010!', 'There is no comparison before 2010!', 'Pas de comparaison avant 2010 !', '2010’dan önce karşılaştırma yok!', '¡No hay comparación antes de 2010!'],
  cWon: ['Sie haben das Spiel im Jahre %1 gewonnen!', 'You won the game in year %1!', 'Vous avez gagné en %1 !', 'Oyunu %1 yılında kazandın!', '¡Ganaste la partida en %1!'], cLost: ['Sie haben das Spiel im Jahre %1 verloren!', 'You lost the game in year %1!', 'Vous avez perdu en %1 !', 'Oyunu %1 yılında kaybettin!', '¡Perdiste la partida en %1!'],
  playerList: ['Liste aller Spieler und ihrer Eigenschaften', 'List of Players and Player characteristics', 'Liste de tous les joueurs et de leurs réglages', 'Bütün oyuncular ve özellikleri', 'Todos los jugadores y sus ajustes'], iqLine: ['Computerintelligenz: %1', 'Computer Intelligence: %1', 'Intelligence des ordinateurs : %1', 'Bilgisayar zekâsı: %1', 'Inteligencia del ordenador: %1'],
  fleetList: ['Liste der Flotten', 'Fleet Roster', 'Liste des flottes', 'Filoların listesi', 'Lista de flotas'], starList: ['Liste der erforschten Planeten', 'List of explored Stars', 'Liste des planètes explorées', 'Keşfedilen gezegenlerin listesi', 'Lista de planetas explorados'], goTo: ['Gehe zu ...', 'Go to ...', 'Aller à ...', 'Git ...', 'Ir a ...'],
  flAt: ['%1 stationiert auf %2.', '%1 stationed at %2.', '%1 en orbite à %2.', '%1, %2 konumunda.', '%1 en órbita en %2.'], flFly: ['%1 fliegt von %2 nach %3. Ankunft: %4.', '%1 travels from %2 to %3. Arrival: %4.', '%1 quittant %2 pour %3. Prévision : %4.', '%1, %2’den %3’e uçuyor. Varış: %4.', '%1 vuela de %2 a %3. Llegada: %4.'],
  flSoll: ['%1 soll %2 %3 erreichen.', '%1 is going to arrive %2 in %3.', '%1 arrivant à %2 en %3.', '%1, %2’e %3 yılında varacak.', '%1 llegará a %2 en %3.'], flStuck: ['%1 hängt auf %2 fest.', '%1 is stuck at %2.', '%1 en panne sèche à %2.', '%1, %2’de mahsur kaldı.', '%1 está varada en %2.'],
  flHyper: ['Diese Flotte ist zur Zeit im Hyperraum, Sie können sie derzeit nicht erreichen!', 'Your fleet is in hyperspace.\nNo way to make contact!', 'Cette flotte est dans l’hyperespace : impossible de la joindre pour l’instant !', 'Bu filo şu an hiperuzayda: ona şimdi ulaşılamaz!', '¡Esta flota está en el hiperespacio: ahora no se puede contactar con ella!'],
  noClimate: ['Keine Klimainformation', 'No climate information', 'Pas d’information sur le climat', 'İklim bilgisi yok', 'Sin información del clima'], // (string 734)
  stMine: ['meiner', 'own', 'à moi', 'benim', 'mía'], stNobody: ['erforscht', 'explored', 'explorée', 'keşfedildi', 'explorada'], stEnemy: ['feindlich', 'enemy', 'ennemie', 'düşman', 'enemiga'],
  scrapAsk: ['%1 und alle %2 Schiffe dieses Typs verschrotten?', 'Scrap %1 and all %2 ships of that type?', 'Recycler %1 et les %2 vaisseaux de ce type ?', '%1 ve o tipteki %2 geminin hepsi hurdaya çıkarılsın mı?', '¿Desguazar %1 y las %2 naves de ese tipo?'],
  aslOpen: ['Name der zu öffnenden Galaxis:', 'Name of the galaxy you want to open:', 'Fichier galactique à ouvrir :', 'Açılacak galaksinin adı:', 'Nombre de la galaxia que abrir:'], open2: ['Öffnen...', 'Open...', 'Ouvrir...', 'Aç...', 'Abrir...'],
  aslMissing: ['Kann die Datei nicht lesen!', 'Can`t read file!', 'Impossible de lire le fichier !', 'Dosya okunamıyor!', '¡No se puede leer el archivo!'], // (string 8)
  compare: ['Spielervergleich von noch %1 Spielern im Jahre %2', 'Player comparison of %1 remaining players in year %2', 'Comparaison des %1 joueurs restants en %2', '%2 yılında kalan %1 oyuncunun karşılaştırması', 'Comparación de los %1 jugadores que quedan en %2'], first: ['erster', 'best', 'premier', 'birinci', 'primero'], middle: ['mittlerer', 'average', 'moyen', 'orta', 'medio'], last: ['letzter', 'worst', 'dernier', 'sonuncu', 'último'],
  cProfit: ['Profit', 'Income', 'Revenus', 'Kâr', 'Beneficio'], cMetal: ['Metall', 'Metal', 'Métal', 'Metâl', 'Metal'], cPlanets: ['Planeten', 'Stars', 'Planètes', 'Gezegenler', 'Planetas'], cShips: ['Schiffe', 'Ships', 'Flottes', 'Gemiler', 'Naves'], cShields: ['Schilde', 'Shield', 'Boucliers', 'Kalkanlar', 'Escudos'], info: ['Info', 'Info', 'Info', 'Bilgi', 'Info'],
  split: ['Aufteilen der Schiffe', 'Group Ships', 'Répartir vaisseaux', 'Gemileri düzenle', 'Repartir las naves'], splitHelp1: ['- Stellen Sie die Schiffe beliebig zusammen.', '- Group ships as you want to.', '- Groupez les vaisseaux comme vous voulez.', '- Gemileri istediğin gibi bir araya getir.', '- Junta las naves como quieras.'],
  splitHelp2: ['- Klick mit UMSCHALTEN wählt eine ganze Flotte an.', '- Left mouse button/shift selects whole fleet', '- Un clic avec MAJ choisit toute une flotte.', '- SHIFT ile tıklamak bütün bir filoyu seçer.', '- Un clic con MAYÚS elige una flota entera.'], group: ['Guppieren', 'Group', 'Grouper', 'Grupla', 'Agrupar'], single: ['Vereinzeln', 'Single', 'Séparer', 'Ayır', 'Separar'],
  about: ['Spaceward Ho!', 'Spaceward Ho!', 'Spaceward Ho!', 'Spaceward Ho!', 'Spaceward Ho!'],
  ngTitle: ['Neue Galaxis erstellen', 'Create new galaxy', 'Créer une nouvelle galaxie', 'Yeni bir galaksi yarat', 'Crear una galaxia nueva'], density: ['Sterndichte:', 'Star Density:', 'Densité des étoiles :', 'Yıldız yoğunluğu:', 'Densidad de estrellas:'], shape: ['Art der Galaxis:', 'Kind of Galaxy:', 'Type de galaxie :', 'Galaksi türü:', 'Tipo de galaxia:'], iq: ['Computerintelligenz:', 'Computer Intelligence:', 'Intelligence des ordinateurs :', 'Bilgisayar zekâsı:', 'Inteligencia del ordenador:'],
  size: ['Größe der Galaxis:', 'Galaxy Size:', 'Taille de la galaxie :', 'Galaksinin büyüklüğü:', 'Tamaño de la galaxia:'], computers: ['Anzahl der Computerspieler:', 'Number of Players', 'Nombre de joueurs ordinateurs :', 'Bilgisayar oyuncusu sayısı:', 'Número de jugadores del ordenador:'], bang: ['Urknall', 'Big Bang', 'Big Bang', 'Büyük Patlama', 'Big Bang'], moreSettings: ['Mehr…', 'More…', 'Plus…', 'Daha…', 'Más…'],
  reg: ['Spaceward Ho! Spieler Registration', 'Spaceward Ho! Player Registration', 'Spaceward Ho! Inscription du joueur', 'Spaceward Ho! Oyuncu Kaydı', 'Spaceward Ho! Registro del jugador'], skill: ['Spielstufe:', 'Game Level:', 'Niveau :', 'Beceri:', 'Nivel:'], yourName: ['Ihr Name:', 'Your Name:', 'Votre nom :', 'Adın:', 'Tu nombre:'], password: ['Paßwort:', 'Password:', 'Mot de passe :', 'Parola:', 'Contraseña:'],
  sex: ['Geschlecht:', 'Sex:', 'Sexe :', 'Cinsiyet:', 'Sexo:'], man: ['Mann', 'other', 'Homme', 'Erkek', 'Hombre'], woman: ['Frau', 'female', 'Femme', 'Kadın', 'Mujer'],
  startup: ['Spaceward Ho! Startup', 'Spaceward Ho! Startup', 'Spaceward Ho! Démarrage', 'Spaceward Ho! Başlangıç', 'Spaceward Ho! Inicio'], open: ['Spiel öffnen', 'Open game', 'Ouvrir une partie', 'Oyun aç', 'Abrir partida'], newGame: ['Neues Spiel', 'New game', 'Nouvelle partie', 'Yeni oyun', 'Nueva partida'],
  pixels: ['Pixel', 'Pixels', 'Pixels', 'Pikseller', 'Píxeles'], tall: ['Amiga-Monitor (hohe Pixel)', 'Amiga monitor (tall pixels)', 'Moniteur Amiga (pixels hauts)', 'Amiga monitörü (uzun pikseller)', 'Monitor Amiga (píxeles altos)'], square: ['Quadratische Pixel', 'Square pixels', 'Pixels carrés', 'Kare pikseller', 'Píxeles cuadrados'],
  commands: ['Befehle', 'Orders', 'Ordres', 'Emirler', 'Órdenes'], noCommands: ['(keine)', '(none)', '(aucun)', '(yok)', '(ninguna)'],
  credit1: ['Spaceward Ho! Amiga Version 2.0 von Stefan Bebbo Franke.', 'Spaceward Ho! Amiga version 2.1 by Stefan Bebbo Franke.', 'Spaceward Ho! Amiga Version 2.0 par Stefan Bebbo Franke.', 'Spaceward Ho! Amiga Sürüm 2.0, Stefan Bebbo Franke.', 'Spaceward Ho! Amiga Versión 2.0 de Stefan Bebbo Franke.'],
  credit2: ['Grafiken von Howard Vives.', 'Graphics by Howard Vives.', 'Graphismes de Howard Vives.', 'Grafikler: Howard Vives.', 'Gráficos de Howard Vives.'],
  // the menus (the Amiga's Datei, Optionen, Schiffe, Galaxis, Fenster, Info) and their own items
  mFile: ['Datei', 'Project', 'Fichier', 'Dosya', 'Archivo'], mOptions: ['Optionen', 'Options', 'Options', 'Seçenekler', 'Opciones'], mShips: ['Schiffe', 'Ships', 'Vaisseaux', 'Gemiler', 'Naves'], mGalaxy: ['Galaxis', 'Galaxy', 'Galaxie', 'Galaksi', 'Galaxia'],
  mWindows: ['Fenster', 'Windows', 'Fenêtres', 'Pencereler', 'Ventanas'], mInfo: ['Info', 'Info', 'Info', 'Bilgi', 'Info'],
  startupWin: ['Startfenster…', 'Startup window…', 'Fenêtre de démarrage…', 'Başlangıç penceresi…', 'Ventana de inicio…'], techWin: ['Technikfenster', 'Tech Window', 'Fenêtre Technologie', 'Teknoloji penceresi', 'Ventana de tecnología'],
  newsWin: ['Nachrichtenfenster', 'Report Window', 'Fenêtre des messages', 'Mesaj penceresi', 'Ventana de mensajes'], aboutAm: ['Über Spaceward Ho!', 'About Spaceward Ho!', 'À propos de Spaceward Ho! Amiga', 'Spaceward Ho! Amiga hakkında', 'Acerca de Spaceward Ho! Amiga'],
  // the menus' items (Jake's captures: the real Amiga's Datei, Optionen, Schiffe, Galaxis, Fenster and Info)
  mNew: ['Neu', 'New', 'Nouveau', 'Yeni', 'Nuevo'], mOpen: ['Öffnen', 'Open', 'Ouvrir', 'Aç', 'Abrir'], mSave: ['Speichern', 'Save', 'Enregistrer', 'Kaydet', 'Guardar'],
  mRevert: ['Zurücksetzen', 'Revert', 'Rétablir', 'Geri al', 'Revertir'], mClose: ['Schließen', 'Close', 'Fermer', 'Kapat', 'Cerrar'],
  mSplit: ['Aufteilen', 'Split', 'Diviser', 'Böl', 'Dividir'], mMerge: ['Vereinen', 'Join', 'Fusionner', 'Birleştir', 'Unir'],
  mEndSwitch: ['Zug Ende & Spielerwechsel', 'Do Turn & Change Player', 'Fin du tour & changement de joueur', 'Sırayı bitir & oyuncu değiştir', 'Fin del turno y cambio de jugador'],
  mPrint: ['Drucken', 'Print', 'Imprimer', 'Yazdır', 'Imprimir'], mQuit: ['Beenden', 'Quit', 'Quitter', 'Çık', 'Salir'],
  mForce: ['Zugende erzwingen', 'Force Turn', 'Forcer la fin du tour', 'Turu zorla bitir', 'Forzar el fin del turno'], mAuto: ['Autospiel', 'Autoplay', 'Jeu auto', 'Otomatik oyun', 'Juego automático'],
  mHandle: ['Ich bearbeite die Züge', "I'll Update the Turns", 'Je joue mes tours', 'Hamleleri ben yaparım', 'Yo hago los movimientos'],
  mHandleNote: ['Die Züge bearbeiten Sie selbst. Autospiel überlässt sie dem Computer.', 'You make the moves yourself. Auto play leaves them to the computer.', 'Vous jouez vos tours vous-même. Jeu auto les laisse à l’ordinateur.', 'Hamleleri kendin yaparsın. Otomatik oyun onları bilgisayara bırakır.', 'Haces los movimientos tú mismo. El juego automático se los deja al ordenador.'],
  mPoll: ['Kontrollzeit', 'Control Time', 'Temps de contrôle', 'Kontrol süresi', 'Tiempo de control'], mBattleSpeed: ['Kampftempo', 'Battle Speed', 'Vitesse des combats', 'Savaş hızı', 'Velocidad de combate'],
  mShowMsgs: ['Nachrichten zeigen', 'Show Reports', 'Afficher les messages', 'Mesajları göster', 'Mostrar mensajes'], mShowBattles: ['Kämpfe zeigen', 'Show Battles', 'Afficher les combats', 'Savaşları göster', 'Mostrar combates'],
  mWarnings: ['Warnungen ausgeben', 'Show Warnings', 'Donner des avertissements', 'Uyarıları ver', 'Dar avisos'], mSound: ['Sound', 'Sound', 'Son', 'Ses', 'Sonido'],
  mScreen: ['Bildschirm', 'ScreenMode', 'Écran', 'Ekran', 'Pantalla'],
  mShipTypes: ['Schiffstypen', 'Ship Types', 'Types de vaisseaux', 'Gemi tipleri', 'Tipos de nave'], mNewType: ['Neuer Schiffstyp', 'New Ship Type', 'Nouveau type de vaisseau', 'Yeni gemi tipi', 'Tipo de nave nuevo'],
  mFleets: ['Liste der Flotten', 'Fleet Roster', 'Liste des flottes', 'Filo listesi', 'Lista de flotas'], mSplitFleets: ['Flottenaufteilung', 'Organize Ships', 'Répartition des flottes', 'Filo bölme', 'División de flotas'],
  mBuildAt: ['Schiffbau auf %1', 'Build Ships at %1', 'Construction à %1', '%1 üzerinde gemi yapımı', 'Construir en %1'], mScrap: ['Verschrotten', 'Scrap Current Fleet', 'Recycler', 'Hurdaya çıkar', 'Desguazar'],
  // (strings 17 and 23: the Ships menu's Build and Organize items as the Amiga writes them while they can't be used, Jake's capture 55)
  consTitle: ['Konstruktion', 'Construction', 'Construction', 'İnşa', 'Construcción'], consName: ['Name des neuen Typs', 'Name of new ship type', 'Nom du nouveau type', 'Yeni gemi tipinin adı', 'Nombre del tipo nuevo'],
  compN: ['Comp %1', 'Comp %1', 'Ordi %1', 'Bilg %1', 'Ord %1'], // (string 720: a computer player's entry in the list of players)
  smTitle: ['Bildschirmeinstellung', 'Sreenmode Preferences', 'Préférences d’écran', 'Ekran ayarları', 'Preferencias de pantalla'], smLine1: ['Wählen Sie die Auflösung', 'Select screen resolution', 'Choisissez la résolution', 'Çözünürlüğü seçin', 'Elige la resolución'],
  smLine2: ['und die Farbanzahl', 'and number of colors', 'et le nombre de couleurs', 've renk sayısını', 'y el número de colores'], colors16: ['16 Farben', '16 Colors', '16 couleurs', '16 renk', '16 colores'],
  battleRep: ['Kampfbericht', 'Battle Report', 'Rapport de combat', 'Savaş raporu', 'Informe de combate'], battleOf: ['von %1 (%2)', 'of %1 (%2)', 'à %1 (%2)', '%1 (%2)', 'en %1 (%2)'],
  turnN: ['Runde %1', 'Turn %1', 'Tour %1', 'Tur %1', 'Turno %1'], skipBattle: ['Ende', 'Skip Battle', 'Passer', 'Geç', 'Saltar'], destroyedN: ['%1 %2 besiegt', '%1 %2 destroyed', '%1 %2 détruit(s)', '%1 %2 yok edildi', '%1 %2 destruido(s)'],
  bWon1: ['Glückwunsch!', 'Congratulations!', 'Félicitations !', 'Tebrikler!', '¡Enhorabuena!'], bWon2: ['Sie haben gewonnen!', 'You won!', 'Vous avez gagné !', 'Kazandın!', '¡Has ganado!'],
  bLost1: ['Leider haben', 'Unfortunately', 'Malheureusement', 'Ne yazık ki', 'Por desgracia'], bLost2: ['Sie den Kampf verloren...', 'You lost the battle.', 'vous avez perdu le combat.', 'savaşı kaybettin.', 'has perdido el combate.'],
  noInfo: ['Sie haben keine Information erlangt.', 'You got no information...', 'Vous n’avez obtenu aucune information...', 'Hiç bilgi alamadın...', 'No has obtenido información...'], destroyedNow: ['Sie wurden sofort besiegt.', 'You were destroyed immediately', 'Vous avez été détruit immédiatement', 'Hemen yok edildin', 'Fuiste destruido de inmediato'],
  wonGame: ['Glückwunsch! Sie haben das Spiel gewonnen.', 'Congratulations! You have just won the game.', 'Félicitations ! Vous venez de gagner la partie.', 'Tebrikler! Oyunu kazandın.', '¡Enhorabuena! Acabas de ganar la partida.'],
  lostGame: ['Sie wurden aus dem Spiel gelöscht.', 'You have just been eliminated from the game.', 'Vous venez d’être éliminé de la partie.', 'Oyundan elendin.', 'Acabas de ser eliminado de la partida.'],
  diedN: ['%1 Tote', '%1 died', '%1 morts', '%1 öldü', '%1 muertos'],
  quoVadis: ['Hoppla? Wo geht es hin??', 'Hm? Quo vadis?', 'Hm ? Quo vadis ?', 'Hm? Quo vadis?', '¿Eh? ¿Quo vadis?'],
  nameStarTitle: ['Sterntaufe', 'Name a Star', 'Baptiser une étoile', 'Bir yıldıza ad ver', 'Bautiza una estrella'], nameStarAsk: ['Taufen Sie einen Stern:', 'Please name a new star:', 'Nommez une nouvelle étoile :', 'Yeni bir yıldıza ad ver:', 'Pon nombre a una estrella nueva:'],
  // (strings 682-694 and 757-765: the Options windows and Send Message, English and German)
  fast: ['Schnell', 'Fast', 'Rapide', 'Hızlı', 'Rápido'], slow: ['Langsam', 'Slow', 'Lent', 'Yavaş', 'Lento'], animBattle: ['Animierte Kämpfe', 'Animated Battle', 'Combats animés', 'Canlandırılmış savaş', 'Combate animado'],
  ctl1: ['Eine kürzere Kontrollzeit führt zu', 'A shorter control time causes', 'Un temps de contrôle plus court', 'Daha kısa bir kontrol süresi', 'Un tiempo de control más corto'],
  ctl2: ['schnellerer Zugbearbeitung', 'faster turn processing', 'accélère les tours', 'turları hızlandırır', 'acelera los turnos'],
  ctl3: ['bremst aber den Computer', 'but slows down the computer', 'mais ralentit l’ordinateur', 'ama bilgisayarı yavaşlatır', 'pero ralentiza el ordenador'], pause: ['Pause', 'Pause', 'Pause', 'Bekleme', 'Pausa'],
  cpTitle: ['Computerspieler', 'Computer Player', 'Joueur ordinateur', 'Bilgisayar oyuncu', 'Jugador ordenador'], cp1: ['Computer spielt für mich', 'Computer plays for me', 'L’ordinateur joue pour moi', 'Bilgisayar benim yerime oynasın', 'El ordenador juega por mí'],
  cp2: ['Meine Züge als erledigt markieren.', 'Mark my turns done.', 'Marquer mes tours comme joués.', 'Turlarımı bitmiş say.', 'Marcar mis turnos como hechos.'], cp3: ['Danke, ich spiele selbst', 'Thanks, i can play by myself', 'Merci, je joue moi-même', 'Sağ ol, kendim oynarım', 'Gracias, juego yo'],
  cpSecs: ['Im Autospiel verschwinden Nachrichten nach', 'In autoplay messages will disappear after', 'En jeu auto, les messages disparaissent après', 'Otomatik oyunda mesajlar şu süre sonra kaybolur', 'En juego automático los mensajes desaparecen tras'], seconds: ['Sekunden', 'seconds', 'secondes', 'saniye', 'segundos'],
  sendTitle: ['Nachricht senden', 'Send Message', 'Envoyer un message', 'Mesaj gönder', 'Enviar mensaje'], toW: ['An:', 'To:', 'À :', 'Kime:', 'A:'], whatW: ['Inhalt:', 'What:', 'Quoi :', 'Ne:', 'Qué:'], send: ['Senden', 'Send', 'Envoyer', 'Gönder', 'Enviar'],
  iLike: ['ich mag', 'i like', 'j’aime', 'severim', 'me gusta'], iDislike: ['ich hasse', 'i don`t like', 'je n’aime pas', 'sevmem', 'no me gusta'], iOwn: ['ich habe', 'i own', 'je possède', 'bende', 'tengo'], starW: ['Planet', 'Star', 'Étoile', 'Yıldız', 'Estrella'], player: ['Spieler', 'Player', 'Joueur', 'Oyuncu', 'Jugador'],
  mNoBuild: ['Kein Bau hier möglich', 'Can`t Build Ships Here', 'Pas de construction ici', 'Burada gemi yapılamaz', 'Aquí no se puede construir'],
  mNoOrganize: ['Keine Schiffe da', 'No Ships to Organize', 'Aucun vaisseau à répartir', 'Bölünecek gemi yok', 'No hay naves que dividir'],
  mScrap2: ['Nicht verschrotten', 'Don`t Scrap Fleet', 'Ne pas recycler', 'Hurdaya çıkarma', 'No desguazar'], mBattle: ['Kampf auf %1 zeigen', 'Review Battle on %1', 'Revoir le combat à %1', '%1 savaşını gözden geçir', 'Revisar el combate en %1'], mNoBattle: ['Kein Kampf hier', 'No Battle here', 'Pas de combat ici', 'Burada savaş yok', 'Aquí no hay combate'],
  mCompare: ['Spielervergleich', 'Compare Players', 'Comparaison des joueurs', 'Oyuncu karşılaştırması', 'Comparar jugadores'], mStarList: ['Liste der Sterne', 'Star List', 'Liste des étoiles', 'Yıldız listesi', 'Lista de estrellas'],
  mMessage: ['Funkspruch', 'Send Message', 'Message radio', 'Telsiz mesajı', 'Mensaje de radio'], mZoomIn: ['Vergrößern', 'Zoom In', 'Agrandir', 'Yakınlaştır', 'Acercar'], mZoomOut: ['Verkleinern', 'Zoom Out', 'Réduire', 'Uzaklaştır', 'Alejar'],
  mFix: ['Ausgaben anpassen', 'Fix Spendings', 'Ajuster les dépenses', 'Harcamaları ayarla', 'Ajustar los gastos'], mTidy: ['Fenster aufräumen', 'Cleanup Windows', 'Ranger les fenêtres', 'Pencereleri topla', 'Ordenar las ventanas'],
  colonyWarn: ['Achtung! Sie geben für einige Kolonien nicht genug Geld aus, um sie am Leben zu erhalten. Wollen Sie sie wirklich verlassen?', 'Warning! Some colonies are running out of money\nDo you really want to abandon them?', 'Attention ! Vous ne dépensez pas assez d’argent pour certaines colonies afin de les maintenir en vie. Voulez-vous vraiment les abandonner ?', 'Dikkat! Bazı koloniler için onları hayatta tutacak kadar para harcamıyorsun. Onları gerçekten terk etmek istiyor musun?', '¡Atención! No estás gastando suficiente dinero en algunas colonias para mantenerlas con vida. ¿Realmente quieres abandonarlas?'],
  savingTitle: ['Neuer Spielstand wird gespeichert', 'Writing new game-file', 'Enregistrement d’une nouvelle sauvegarde', 'Yeni oyun kaydı kaydediliyor', 'Guardando una partida nueva'], savingLine: ['Speichern der Galaxis', 'Saving galaxy', 'Enregistrement de la galaxie', 'Galaksi kaydediliyor', 'Guardando la galaxia'],
  revertAsk: ['Wollen Sie wirklich zum zuletzt gespeicherten Spielstand zurückkehren?\n\nAlle Änderungen gehen verloren!', 'Do you really want to return to your last saved game?\n\nAll changes will be lost!', 'Remettre la partie dans l’état de la dernière sauvegarde ?', 'Oyun en son kaydedilen duruma döndürülsün mü?', '¿Devolver la partida al último estado guardado?'],
  aslNew: ['Name der neuen Galaxis:', 'File name of new galaxy:', 'Nom de la nouvelle galaxie :', 'Yeni galaksinin adı:', 'Nombre de la galaxia nueva:'],
  aslNewFile: ['Mars.Ho!', 'MegaloMars.Ho!', 'MegaloMars.Ho!', 'MegaloMars.Ho!', 'MegaloMars.Ho!'], // (string 26, the new galaxy's file: a name, kept in the other languages; the English seen on the emulator, 22 Dec 2026)
  entryTitle: ['Spaceward Ho! Spieleintrag', 'Spaceward Ho! Enter game', 'Spaceward Ho! Entrée dans la partie', 'Spaceward Ho! Oyuna giriş', 'Spaceward Ho! Entrada en la partida'], identify: ['Identifizieren Sie sich:', 'Please indentify:', 'Identifiez-vous :', 'Kendini tanıt:', 'Identifícate:'],
  infoDots: ['Info...', 'Info...', 'Info...', 'Bilgi...', 'Info...'], // (the windows' table: 'Info...' in 2.0 and 2.1)
  // SpielInformation (strings 691-709; the English 2.1's "Game Information", its table at 20157e)
  gameInfo: ['SpielInformation', 'Game Information', 'Informations sur la partie', 'Oyun bilgisi', 'Información de la partida'],
  giText: ['Dies ist eine %1, %2 und %3 Galaxis mit %4 Menschen und %5.', 'This is a %1, %2 and %3 galaxy with %4 humans and %5.',
    'C’est une galaxie %1, %2 et %3 avec %4 humains et %5.', 'Bu, %4 insan ve %5 içeren %1, %2 ve %3 bir galaksi.', 'Es una galaxia %1, %2 y %3 con %4 humanos y %5.'],
  giYear: ['Wir befinden uns im Jahre\u00a0%1.', 'Now we are in year %1.', 'Nous sommes en %1.', 'Şu an %1 yılındayız.', 'Estamos en el año %1.'],
  giComps: ['%1 Computerspieler(n)', '%1 Computerplayer(s)', '%1 ordinateur(s)', '%1 bilgisayar oyuncusu', '%1 ordenador(es)'],
  giNoComps: ['keinem Computerspieler', 'No Computerplayers', 'aucun ordinateur', 'bilgisayar oyuncusu olmadan', 'ningún ordenador'],
  giDense: ['dichte', 'dense', 'dense', 'yoğun', 'densa'], giSparse: ['lichte', 'sparse', 'clairsemée', 'seyrek', 'dispersa'],
  giCircle: ['kreisförmige', 'circle', 'circulaire', 'dairesel', 'circular'], giRandom: ['zufällige', 'random', 'aléatoire', 'rastgele', 'aleatoria'],
  giRing: ['ringförmige', 'ring', 'en anneau', 'halka biçimli', 'en anillo'], giSpiral: ['spiralförmige', 'spiral', 'spirale', 'sarmal', 'espiral'],
  giGrid: ['gitterförmige', 'grid', 'en grille', 'ızgara biçimli', 'en cuadrícula'],
  giSmall: ['kleine', 'small', 'petite', 'küçük', 'pequeña'], giMedium: ['mittlere', 'big', 'moyenne', 'orta', 'mediana'], giLarge: ['große', 'huge', 'grande', 'büyük', 'grande'],
  giXl: ['sehr große', 'giant', 'très grande', 'çok büyük', 'muy grande'], giHuge: ['riesige', 'extra large', 'immense', 'devasa', 'enorme'],
  pickColony: ['Wählen Sie eine Ihrer Kolonien.', 'Select one of your colonies first.', 'Choisissez d’abord une de vos colonies.', 'Önce kolonilerinden birini seç.', 'Elige primero una de tus colonias.'],
  pickFleet: ['Wählen Sie eine Flotte.', 'Select one of your fleets first.', 'Choisissez d’abord une de vos flottes.', 'Önce filolarından birini seç.', 'Elige primero una de tus flotas.'],
  stance: ['Haltung: ', 'Battle stance: ', 'Attitude : ', 'Savaş tutumu: ', 'Actitud: '], one: ['Ein', 'One', 'Un', 'Bir', 'Una'], metalWord: ['Metall', 'metal', 'métal', 'metâl', 'de metal'],
  licence: ['Lizenz:', 'License:', 'Licence :', 'Lisans:', 'Licencia:'], noPassword: ['Nicht benutzt: Dieses Remake speichert keine Passwörter.', 'Not used: this remake keeps no passwords.', 'Inutilisé : ce remake ne garde aucun mot de passe.', 'Kullanılmıyor: bu yeniden yapım parola saklamaz.', 'No se usa: este remake no guarda contraseñas.'],
};
// the Amiga's About window (its credits, German), in each language
const ABOUT = [
  ['Spaceward HO! © by NewWorld Computing in 1992-1994', 'Spaceward HO! © by NewWorld Computing in 1992-1994', 'Spaceward HO! © NewWorld Computing 1992-1994', 'Spaceward HO! © NewWorld Computing 1992-1994', 'Spaceward HO! © NewWorld Computing 1992-1994'],
  ['lizensiert durch SOFTGOLD Computerspiele GmbH', 'licensed by SOFTGOLD Computerspiele GmbH', 'sous licence de SOFTGOLD Computerspiele GmbH', 'SOFTGOLD Computerspiele GmbH lisansıyla', 'con licencia de SOFTGOLD Computerspiele GmbH'],
  ['', '', '', '', ''],
  ['AMIGA-Umsetzung von Stefan Bebbo Franke, BebboSoft', 'AMIGA-conversion by Stefan Bebbo Franke, BebboSoft', 'Version AMIGA de Stefan Bebbo Franke, BebboSoft', 'AMIGA sürümü: Stefan Bebbo Franke, BebboSoft', 'Versión para AMIGA de Stefan Bebbo Franke, BebboSoft'],
  ['Vorlage von Joe Williams und Peter Commons', 'Original by Joe Williams und Peter Commons', 'Original de Joe Williams et Peter Commons', 'Özgün oyun: Joe Williams ve Peter Commons', 'Original de Joe Williams y Peter Commons'],
  ['Grafik von Howard Vives', 'Graphics by Howard Vives', 'Graphismes de Howard Vives', 'Grafikler: Howard Vives', 'Gráficos de Howard Vives'],
  ['', '', '', '', ''],
  ['Dank an: Frank, Ilja, Michael, Micky, Olaf und Thomas', 'Thanks to: Frank, Ilja, Michael, Micky, Olaf und Thomas', 'Merci à : Frank, Ilja, Michael, Micky, Olaf et Thomas', 'Teşekkürler: Frank, Ilja, Michael, Micky, Olaf ve Thomas', 'Gracias a: Frank, Ilja, Michael, Micky, Olaf y Thomas'],
];
// the language showing (js/ui-lang.js: the game's, or New Game's, or the
// player's choice on the title screen; none chosen: English, as in every skin)
const LIDX = { de: 0, en: 1, fr: 2, tr: 3, es: 4 };
// (its words in each language are its own: the interface's table leaves them as they are)
if (window.HOUI) for (const l in LIDX) if (l !== 'en') HOUI.own(l, [].concat(...Object.values(WORDS).map(e => [e[LIDX[l]], e[LIDX[l]].replace(/ 2\.0\b/, ' 2.1').replace(/^Spaceward Ho! -/, 'Spaceward Ho! V2.1 -'), e[LIDX[l]].replace(/ 2\.1\b/, ' 2.0').replace(/^Spaceward Ho! V2\.1 -/, 'Spaceward Ho! -')]), ...ABOUT.map(e => [e[LIDX[l]]])));
const lang = () => (window.HOUI ? HOUI.lang : (game() && game().opts && game().opts.lang) || 'en');
const de = () => lang() === 'de';
// Which Amiga program the screen is: the German 2.0 (1994) or the English 2.1 (1995). Their looks differ (the prop gadgets, the
// report card, the fleet list's scroll, Nachrichten's rows, the info window's version), and every version should play in every
// language (Jake, 24 Dec 2026), so the look asks this and not the language: the skin "amiga" is the 2.0, "amiga21" (js/skins/amiga21,
// which sets HOAMIGA21 and loads this file) the 2.1. (Until 24 Dec 2026 a German game was the 2.0 and the rest the 2.1.)
const v20 = () => !window.HOAMIGA21;
// (with the patch on in German, the spelling, quotation marks and slips of the Amiga's own German put right: HO.dePatchText)
const pick = (e) => {
  const x = e ? (e[LIDX[lang()]] != null ? e[LIDX[lang()]] : e[1]) : '';
  return de() && window.HOUI && HOUI.patch && window.HO && HO.dePatchText ? HO.dePatchText(x) : x;
};
// The lines that name the program's version say each version's in every language: the 2.0 "Version 2.0" and its title without one
// (the German 2.0 of 1994), the 2.1 "Version 2.1" and "Spaceward Ho! V2.1 - …" (the English 1.05's strings 117, 569, 840, and the
// German 1.05's 24, 117, 569, 839 on the author's 2001 disc, docs/amiga-21.md). The table holds each language's as its first program
// in that language shows it.
const VERSIONED = { title: 1, screen: 1, credit1: 1 };
const atVersion = (k, s) => !VERSIONED[k] ? s : v20() ? s.replace(/^Spaceward Ho! V2\.1 -/, 'Spaceward Ho! -').replace(/ 2\.1\b/, ' 2.0')
  : s.replace(/^Spaceward Ho! -/, 'Spaceward Ho! V2.1 -').replace(/ 2\.0\b/, ' 2.1');
const w = (k, ...v) => { const e = WORDS[k]; let s = e ? atVersion(k, pick(e)) : k; v.forEach((x, i) => { s = s.split('%' + (i + 1)).join(x); }); return s; };
// a word of WORDS in a part of the page built once (the Startup window, the
// title bar): kept in step with the language (relabel)
const W = (k) => el('span', { 'data-amw': k }, w(k));
const relabel = () => { for (const n of document.querySelectorAll('[data-amw]')) n.textContent = w(n.dataset.amw); };
// the classic page's own buttons, in the Amiga's German where a game is German
// (by their English, js/ui-lang.js HOUI.en; in other languages they are the
// classic page's own, already in the language)
const CMD_DE = {
  'Build ships…': 'Schiffsbau…', 'Queue ships…': 'Schiffsbau…', Evacuate: 'Evakuieren', 'Stay here': 'Hierbleiben', 'Split…': 'Aufteilen der Schiffe…',
  'Plan route…': 'Route planen…', Scrap: 'Verschrotten', 'Arrive late': 'Später ankommen', 'Merge fleets of the same type': 'Flotten gleichen Typs vereinen',
  'Merge all fleets here': 'Alle Flotten hier vereinen', 'Group fleets…': 'Flotten gruppieren…', 'Organize fleets…': 'Flotten ordnen…',
  'Dismantle in hyperspace': 'Im Hyperraum verschrotten', Normal: 'Normal', Offensive: 'Angriff', Defensive: 'Verteidigung',
};
const enOf = (n) => (window.HOUI ? HOUI.en(n) : n.textContent).trim();
const cmdWord = (t, shown) => (de() && CMD_DE[t]) || (de() && /^Review (battle|duel)/.test(t) ? t.replace(/^Review battle/, 'Kampf ansehen').replace(/^Review duel/, 'Duell ansehen') : shown != null ? shown : t);
const CLASS_DE = { scout: 'Späher', fighter: 'Kampfschiff', colony: 'Kolonieschiff', satellite: 'Satellit', tanker: 'Tanker', dread: 'Schlachtschiff', bio: 'Biowaffe', decoy: 'Attrappe' };
const CLASS_EN = { scout: 'Scout', fighter: 'Fighter', colony: 'Colonyship', satellite: 'Satellite' }; // (strings 81-84: the Amiga English has no others)
const className = (t) => (de() ? CLASS_DE[t] : lang() === 'en' ? CLASS_EN[t] : null) || (HO.TYPES[t] ? (window.HOUI ? HOUI.tr(HO.TYPES[t].name) : HO.TYPES[t].name) : t);
// numbers the Amiga's way (ho!, FUN_0010eb24): 51.000, 1.234.567, and from
// ten million on in thousands, 12.345K; the totals' changes in money
// (FUN_0010ec04) in whole thousands or millions, 22K, 3M; the English 2.1 the same, "$ 51.000", "750.000" (Jake's
// captures, audit/amiga-2.1 in the sources, shots 059-148: the program's own format, not the locale's)
const num = (n) => {
  const a = Math.abs(Math.trunc(n)), sg = n < 0 ? '-' : '', sep = lang() === 'fr' ? ' ' : '.';
  const m = Math.trunc(a / 1e6), k = Math.trunc((a % 1e6) / 1000), u = a % 1000, p3 = (v) => String(v).padStart(3, '0');
  if (m >= 10) return sg + m + sep + p3(k) + 'K';
  if (m) return sg + m + sep + p3(k) + sep + p3(u);
  if (k) return sg + k + sep + p3(u);
  return sg + u;
};
const cash = (n) => '$ ' + num(n);
// "(+ $ 22K)", "(- 889)": strings 90-93. Money rounds (FUN_0010ec04 in the German 2.0, 0x10fcda in the English 2.1):
// millions (a + 500.000) / 1.000.000; if none, thousands (the rest + 500) / 1.000; if none, the rest. 29.786 is "30K"
// (the German 2.0, DEMARS 2010, 24 Dec 2026)
const signed = (n, money) => {
  const a = Math.abs(Math.trunc(n)), s = n < 0 ? '-' : '+';
  if (!money) return `(${s} ${num(a)})`;
  const m = Math.trunc((a + 500000) / 1e6), r = a - m * 1e6, k = Math.trunc((r + 500) / 1000);
  return `(${s} $ ${m ? m + 'M' : k ? k + 'K' : r - k * 1000})`;
};
// a bar's colour goes with its height (FUN_001110fc): of 50 pixels, the
// colour table at data+0x21bc, pens 4, 11, 7 and 8 for a quarter each
const BAR_PENS = ['#003399', '#3333ff', '#993399', '#cc33ff'];
// A picture button held (GADGHCOMP): Intuition complements its select box, so every pen p of the picture becomes 15 - p on this
// 16-colour screen (p16.iff, FUN_00103d2a). A colour filter can't do that, so the picture is swapped for a copy with each pixel
// so mapped while the button is held (seen on the emulator, 22 Dec 2026: Create new galaxy's Sparse held, Kickstart 2.04).
const AM_P16 = [0xbbbbbb, 0x000000, 0x996600, 0xcc9900, 0x003399, 0x336633, 0x3399cc, 0x993399, 0xcc33ff, 0x33ccff, 0x33ff33, 0x3333ff, 0xffff33, 0xff3333, 0xffffff, 0x880000];
const amComp = new Map();
function amCompSrc(img) {
  const src = img.dataset.amSrc || img.currentSrc || img.src;
  if (amComp.has(src)) return amComp.get(src);
  let out = null;
  try {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      let best = 0, bd = Infinity; // (the nearest pen: the pictures are the program's own, so it is exact)
      for (let p = 0; p < 16; p++) { const v = AM_P16[p], dr = (v >> 16) - px[i], dg = ((v >> 8) & 255) - px[i + 1], db = (v & 255) - px[i + 2], dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; best = p; } }
      const v = AM_P16[15 - best]; px[i] = v >> 16; px[i + 1] = (v >> 8) & 255; px[i + 2] = v & 255;
    }
    x.putImageData(d, 0, 0); out = c.toDataURL();
  } catch (e) { out = null; }
  amComp.set(src, out); return out;
}
(() => {
  let held = null;
  const off = () => { if (!held) return; const im = held.querySelector('img[data-am-src]'); if (im) { im.src = im.dataset.amSrc; delete im.dataset.amSrc; } held.classList.remove('am-held'); held = null; };
  document.addEventListener('pointerdown', (e) => {
    const b = e.button === 0 && e.target.closest && e.target.closest('html.amiga .am-picbtn');
    if (!b || b.disabled) return;
    off(); held = b; b.classList.add('am-held');
    const im = b.querySelector('img'); if (!im || !im.complete) return;
    const s = im.currentSrc || im.src, c = amCompSrc(im);
    if (c) { im.dataset.amSrc = s; im.src = c; }
    b.addEventListener('pointerleave', off, { once: true });
  }, true);
  for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, off, true);
})();
const barPen = (h) => BAR_PENS[Math.max(0, Math.min(3, Math.floor(Math.max(0, h) * 4 / 51)))];
// The temperatures, as the Amiga program writes them (Ghidra, German 2.1: the star panel FUN_00105278, a row of
// the explored-stars list @12393a, the exploring report 600 in FUN_0010ddf6 type 31; the English 2.1 has the same
// arithmetic in all three): from the temperature in tenths of a degree Fahrenheit, F = trunc(tenths / 10) - 32
// whole degrees, C = trunc(F x 5 / 9) (divs.w, toward zero), written "%d.%1.1d%cC" with the arguments C, |C| mod 10
// and 0xb0: so the "tenths" digit is the whole degrees' last digit again (22 reads "22.2°C", 37 "37.7°C", -3 "-3.3°C").
// The patch (fix 'amigaTenths') writes the real tenths, truncated as the program truncates.
const amigaC = (f, fixed) => {
  const tenths = Math.round(f * 10);
  if (fixed) {
    const c = Math.trunc((tenths - 320) * 5 / 9), a = Math.abs(c);
    return (c < 0 ? '-' : '') + Math.trunc(a / 10) + '.' + (a % 10) + '°C';
  }
  const c = Math.trunc((Math.trunc(tenths / 10) - 32) * 5 / 9);
  return c + '.' + (Math.abs(c) % 10) + '°C';
};
// °C in every language: the Amiga's own text says °C in both its languages (its German 2.0 and its author's English 2.1),
// and the remake's own French, Turkish and Spanish follow (Jake, 22 Dec 2026: "Show °C everywhere"; until then the Turkish
// followed iOS's Turkish, °F). The ruleset writes the same in every other skin (js/engine.js panelFormat).
// With the player's choice (HO.tempPref, the Ho menu's Temperatures…): °C is the Amiga's own arithmetic in every language
// (the Turkish too, whose default is iOS's °F); °F is the program's whole degrees, trunc(tenths / 10), with the unit.
const pref = () => (HO.tempPref && HO.tempPref()) || null;
const temp = (f) => {
  const u = pref();
  if (u === 'F') return Math.trunc(Math.round(f * 10) / 10) + '°F';
  return amigaC(f, HO.fixed(game(), 'amigaTenths'));
};

// ---------- the screen's pixels ----------
const PIXKEY = 'ho5.amiga.pixels';
const pixMode = () => (LS.get(PIXKEY) === 'square' ? 'square' : 'tall');
const PX = { x: 2, y: 4, r: 2, phone: false };
// --x/--y: the main screen's pixel (CSS px), --dx/--dy a window's, --tx/--ty
// the title screen's; each part of the page uses them as --u and --v
function layout() {
  const root = document.documentElement, vw = window.innerWidth || 640, vh = window.innerHeight || 512;
  const r = pixMode() === 'tall' ? 2 : 1, phone = vw < 600;
  const x = phone ? vw / 241 : Math.min(vw / 640, vh / (256 * r));
  Object.assign(PX, { x, y: x * r, r, phone });
  const dx = x; // (a window is on the screen, at the screen's own pixels, as on the Amiga: it had been (vw - 4) / 640, which put windows up to 2 px off the screen's pixels: 22 Dec 2026)
  const tc = document.querySelector('#titlescreen .tcard');
  const below = tc ? tc.offsetHeight + 8 : 0;
  const tx = Math.max(0.4, Math.min(vw / 640, (vh - below) / (256 * r)));
  const S = root.style;
  S.setProperty('--x', x + 'px'); S.setProperty('--y', x * r + 'px');
  S.setProperty('--dx', dx + 'px'); S.setProperty('--dy', dx * r + 'px');
  S.setProperty('--tx', tx + 'px'); S.setProperty('--ty', tx * r + 'px');
  root.classList.toggle('am-tall', r === 2); root.classList.toggle('am-square', r === 1);
  root.classList.toggle('am-phone', phone); root.classList.toggle('am-desk', !phone);
  // (the windows are drawn in the Amiga's screen, 640 of its pixels: under 760 of the page's, as at a phone's landscape size, the page's two-column
  // windows stack as the classic page's do in a narrow browser; the Build window's designer had covered the ship list's + buttons: 29 Nov 2026)
  root.classList.toggle('am-narrow', 640 * dx < 760);
  // (the German 2.0, the skin's own program, draws its prop gadgets in the old look; the English 2.1 in the new: docs/amiga-skin.md, 24 Dec 2026)
  root.classList.toggle('am-old', v20());
  // (a modern convenience, Jake 22 Nov 2026: the Amiga game had its own 640 x 256 screen and no way to make it bigger; with the conveniences
  // on, in a game, the screen takes the whole window at the same scale, the panel the program's 241 pixels and the map window all the rest)
  const a = api(), ts = document.getElementById('titlescreen'), grow = !phone && !!(a && a.G && a.modern && a.modern()) && !!(ts && ts.hidden);
  root.classList.toggle('am-grow', grow);
  AMGROW.w = grow ? Math.max(640, Math.floor(vw / x)) : 640; AMGROW.h = grow ? Math.max(256, Math.floor(vh / (x * r))) : 256;
  S.setProperty('--aw', String(AMGROW.w)); S.setProperty('--ah', String(AMGROW.h));
  if (a && a.map().ready) { a.resize(); }
}
function setPixels(m) {
  LS.set(PIXKEY, m === 'square' ? 'square' : 'tall');
  layout();
  for (const s of document.querySelectorAll('select.am-pixsel')) s.value = pixMode();
  const a = api(); if (a && a.G) { a.renderPanel(); a.draw(); }
}
const AMGROW = { w: 640, h: 256 };
document.documentElement.classList.add('amiga');
layout();
window.addEventListener('resize', () => layout());
// (the setting and the game come and go without a resize: looked at twice a second, and the map fitted again when the screen changes)
setInterval(() => { const was = [AMGROW.w, AMGROW.h, document.documentElement.classList.contains('am-grow')].join(); layout(); if (was !== [AMGROW.w, AMGROW.h, document.documentElement.classList.contains('am-grow')].join()) { const a = api(); if (a && a.G) { a.renderPanel(); a.draw(); } } }, 500);

// ---------- little helpers ----------
// (the classic page's el, without a class when none is given)
const el = (tag, attrs, ...kids) => {
  if (attrs && attrs.class == null && 'class' in attrs) { attrs = Object.assign({}, attrs); delete attrs.class; }
  return api().el(tag, attrs, ...kids);
};
const img = (name, cls) => { const a = api(), src = a.A.img[name]; return src ? el('img', { src, alt: '', class: cls || null, draggable: 'false' }) : el('span', { class: (cls || '') + ' am-noimg' }); };
const gadget = (kind, label, onclick) => el('button', { type: 'button', class: 'am-gad am-' + kind, 'aria-label': label, title: label, onclick });
// an Amiga window inside the screen (Technik Ausgaben, Nachrichten): a grey
// title bar (the active window's is cyan), its gadgets and a body
function screenWin(id, title, gads, body) {
  const bar = el('div', { class: 'am-wbar' });
  if (gads.close) bar.append(gadget('close', 'Close', gads.close));
  bar.append(el('span', { class: 'am-wname' }, title));
  if (gads.zoom) bar.append(gadget('zoom', 'Zoom', gads.zoom));
  if (gads.depth) bar.append(gadget('depth', 'Depth', gads.depth));
  const sec = el('section', { id, class: 'am-swin' + (id === activeWin ? ' am-active' : '') }, bar, el('div', { class: 'am-sbody' }, body));
  if (gads.size) sizer(sec, gads.size);
  if (gads.drag) dragWin(sec, bar, gads.drag);
  return sec;
}
// The active window (Jake's captures: Nachrichten once clicked): its title bar cyan, the inactive ones grey
let activeWin = null;
function setActiveWin(id) {
  activeWin = id;
  for (const n of document.querySelectorAll('.am-swin')) n.classList.toggle('am-active', n.id === activeWin);
}
document.addEventListener('pointerdown', (e) => {
  const sw = e.target.closest && e.target.closest('.am-swin'), id = sw ? sw.id : null;
  if (id !== activeWin) setActiveWin(id);
}, true);
// a window moved by its title bar: set(x, y) in Amiga pixels on the screen
function dragWin(sec, bar, set) {
  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.am-gad')) return;
    e.preventDefault();
    const app = document.getElementById('app').getBoundingClientRect(), r = sec.getBoundingClientRect();
    const gx = e.clientX - r.left, gy = e.clientY - r.top;
    try { bar.setPointerCapture(e.pointerId); } catch (x) { /* (an old browser) */ }
    const move = (ev) => set(Math.round((ev.clientX - gx - app.left) / PX.x), Math.round((ev.clientY - gy - app.top) / PX.y));
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); };
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  });
}
// The sizing gadget (Intuition's: the Nachrichten window is opened with
// WFLG_SIZEGADGET, NewWindow data+0x2ec, so it gets one in its bottom right
// corner, and with it the zoom gadget the capture shows). No capture shows
// it: it is drawn as AROS's sysiclass draws SIZEIMAGE (18 x 10 at hires; a
// triangle on the border's pen, the inactive window's without its white),
// docs/amiga-skin.md. A drag sizes the window, not under 240 x 120 (the
// NewWindow's MinWidth and MinHeight). size: { get, set } in Amiga pixels.
function sizer(sec, size) {
  const g = el('div', { class: 'am-sizeg', role: 'button', 'aria-label': 'Size', title: 'Size' });
  const apply = (wh) => { if (!wh) return; sec.style.width = `calc(${wh[0]} * var(--u))`; sec.style.height = `calc(${wh[1]} * var(--v))`; };
  apply(size.get());
  g.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    try { g.setPointerCapture(e.pointerId); } catch (x) { /* (an old browser) */ }
    const r = sec.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, w0 = r.width / PX.x, h0 = r.height / PX.y;
    const box = sec.parentElement ? sec.parentElement.getBoundingClientRect() : null;
    const maxW = box ? (box.right - r.left) / PX.x : 640, maxH = box ? (box.bottom - r.top) / PX.y : 256;
    const move = (ev) => {
      const wh = [Math.round(Math.max(240, Math.min(maxW, w0 + (ev.clientX - x0) / PX.x))), Math.round(Math.max(120, Math.min(maxH, h0 + (ev.clientY - y0) / PX.y)))];
      apply(wh); size.set(wh);
    };
    const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); };
    g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
  sec.append(g);
}
// an Amiga scroll bar (a prop gadget with its two arrows) for a scrolling box
function scroller(box, vertical) {
  const knob = el('div', { class: 'am-knob' }), track = el('div', { class: 'am-track' }, knob);
  const step = (d) => { if (vertical) box.scrollTop += d * Math.max(10, box.clientHeight / 2); else box.scrollLeft += d * Math.max(10, box.clientWidth / 2); };
  const bar = el('div', { class: 'am-prop ' + (vertical ? 'am-pv' : 'am-ph') },
    el('button', { type: 'button', class: 'am-arrow am-up', 'aria-label': vertical ? 'Scroll up' : 'Scroll left', tabindex: -1, onclick: () => step(-1) }),
    track,
    el('button', { type: 'button', class: 'am-arrow am-down', 'aria-label': vertical ? 'Scroll down' : 'Scroll right', tabindex: -1, onclick: () => step(1) }));
  const sync = () => {
    const tot = vertical ? box.scrollHeight : box.scrollWidth, vis = vertical ? box.clientHeight : box.clientWidth, at = vertical ? box.scrollTop : box.scrollLeft;
    // (a pixel over is no more to show: seven rows 20 apart make a list 140 high in a gadget of 139, and the program's knob is full)
    // (and a list's empty boxes are no rows of its own: with every row showing, the knob is full, the 2.1's star list of one star,
    // full-22dec/stars.png, 25 Dec 2026)
    const real = vertical ? [...box.children].filter(c => !c.classList.contains('am-lempty') && !c.classList.contains('am-nspace')) : null;
    const fits = !!(real && real.length && real.length < box.children.length && real[real.length - 1].offsetTop + real[real.length - 1].offsetHeight <= vis + 1);
    const over = tot > vis + 1 && !fits, f = over && tot > 0 ? Math.min(1, vis / tot) : 1, o = over ? at / tot : 0;
    // (in the program's windows the knob moves inside the track's black line: the emulator, 22 Dec 2026)
    const inWin = vertical && bar.closest('.am-win:not(.am-wasl), #am-news'); // (Reports' knob runs the same way: the emulator, 23 Dec 2026)
    // (the old look, the German 2.0's, in Nachrichten and the fleet list: by rows as the program counts them (0x10ca9c), inside the white
    // frame (--am-it, --am-ib: its rows at top and foot), the knob a row short of the foot; size rounded up, place to the nearest)
    // (the English 2.1's Reports too, which has the same routine (FUN_00121b80: the shown count (bottom - top) / 50, so 1 in a box of 100
    // rows): its knob 7 rows over 10 reports after D31's turn, on the emulator 24 Dec 2026, where a share of the box gave 14)
    if (vertical && (document.documentElement.classList.contains('am-old') ? bar.closest('#am-news, .am-fwrap, .am-wyard .am-ylist, .am-tlistf, .am-listwin .am-frame, .am-plframe') : bar.closest('#am-news'))) {
      // (Schiffsbau's types too: FUN_001209d4 with the same routine, rows 55 apart (54 and a gap), three shown, the overlap 1)
      const items = [...box.children].filter(c => !c.classList.contains('am-nspace')), V = amUnits(track).V || 1, rowH = items.length ? items[0].offsetHeight : 0;
      const cs = getComputedStyle(track), t0 = +cs.getPropertyValue('--am-it') || 1, b0 = +cs.getPropertyValue('--am-ib') || 1;
      const range = Math.max(1, Math.round(track.clientHeight / V) - t0 - b0 - 1), N = items.length, vis = rowH ? Math.floor(box.clientHeight / rowH + 1e-6) : N;
      const top = rowH ? Math.round(box.scrollTop / rowH) : 0, hid = N - vis;
      let len = hid > 0 ? Math.max(1, Math.ceil((vis - 1) / (N - 1) * range - 1e-9)) : range, pos = hid > 0 ? Math.round(Math.min(top, hid) / hid * (range - len)) : 0;
      // (the 2.1's: the track to the row above its foot, and the knob the shown count's share, rounded down, at the track's foot when the
      // list is at its end)
      if (!document.documentElement.classList.contains('am-old')) { const r2 = range + 1, shown = Math.max(1, vis - 1); // (the program's count: a row less than fit, as the 2.0's above; its rectangle is smaller than the window's inside)
        // (as Intuition sizes a knob: a body of 0xFFFF x shown / (reports - 1), as the 2.0's count, times the knob's run, >> 16; the run 2 rows
        // short of the track (72 here), from its foot: D31 after its turn 7 rows of 10 reports, MEGALOMARS after its 23 of 4, on the emulator
        // 24 Dec 2026, which allow a run of 70 or 71 and no other)
        const c = r2 - 2, body = Math.floor(0xffff * shown / Math.max(1, N - 1));
        len = hid > 0 ? Math.max(1, Math.floor(body * c / 65536)) : r2; pos = hid > 0 ? (r2 - c) + Math.round(Math.min(top, hid) / hid * (c - len)) : 0; }
      knob.style.top = `calc(${t0 + pos} * var(--v))`; knob.style.height = `calc(${len} * var(--v))`; return;
    }
    if (inWin) { knob.style.top = `calc(var(--v) + ${o} * (100% - 2 * var(--v)))`; knob.style.height = `calc(${f} * (100% - 2 * var(--v)))`; }
    else { knob.style[vertical ? 'top' : 'left'] = o * 100 + '%'; knob.style[vertical ? 'height' : 'width'] = f * 100 + '%'; }
  };
  box.addEventListener('scroll', sync);
  let drag = null;
  knob.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); knob.setPointerCapture(e.pointerId); drag = { p: vertical ? e.clientY : e.clientX, s: vertical ? box.scrollTop : box.scrollLeft }; });
  knob.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const r = track.getBoundingClientRect(), len = vertical ? r.height : r.width, tot = vertical ? box.scrollHeight : box.scrollWidth;
    const d = ((vertical ? e.clientY : e.clientX) - drag.p) / Math.max(1, len) * tot;
    if (vertical) box.scrollTop = drag.s + d; else box.scrollLeft = drag.s + d;
  });
  knob.addEventListener('pointerup', () => { drag = null; });
  track.addEventListener('pointerdown', (e) => { if (e.target === track) { const r = knob.getBoundingClientRect(); step((vertical ? e.clientY < r.top : e.clientX < r.left) ? -1 : 1); } });
  requestAnimationFrame(sync);
  // the wheel over the box: the Amiga had none; with modern conveniences on it scrolls the box (HOAPI.wheelBox: the classic page's), and the
  // box's scroll moves the knob (the map's wheel still zooms)
  if (vertical && !box._wheel) { const a = window.HOAPI; if (a && a.wheelBox) { a.wheelBox(box); box._wheel = true; } }
  bar._sync = sync;
  return bar;
}
// a small Amiga pop-up menu at the pointer (the commands of a star or fleet)
function popup(items, x, y) {
  closePopup();
  if (!items.length) return;
  const m = el('div', { class: 'am-popup dropdown open', role: 'menu' });
  for (const it of items) {
    if (it === '-') { m.append(el('hr')); continue; }
    m.append(el('button', { role: 'menuitem', class: it.checked != null ? 'check' + (it.checked ? ' on' : '') : null, onclick: () => { closePopup(); it.fn(); } }, it.label));
  }
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(2, Math.min(x, window.innerWidth - r.width - 2)) + 'px';
  m.style.top = Math.max(2, Math.min(y, window.innerHeight - r.height - 2)) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', popOut), 0);
}
function popOut(e) { if (!e.target.closest('.am-popup')) closePopup(); }
function closePopup() { document.querySelectorAll('.am-popup').forEach(n => n.remove()); document.removeEventListener('pointerdown', popOut); }

// ---------- the commands the classic page has for a star and its fleets ----------
// The left column shows the Amiga's panels; the classic planet box (with
// every control the ruleset gives a star and its fleets: Build ships,
// Evacuate, Stay here, Split, Plan route, the stance, Arrive late, Scrap,
// Merge, Review battle) is kept out of sight, and its controls are offered
// as the "Befehle" menu, the star panel's and the fleet list's right-click
// (or long-press) menu. They are the same buttons, so they come and go with
// the ruleset as the classic page's do.
let planetBox = null;
const CMDS = []; // the title bar's Befehle menu (refilled in place)
function commands() {
  const out = [];
  if (!planetBox) return out;
  for (const n of planetBox.querySelectorAll('button, select, input[type=checkbox]')) {
    if (n.closest('.frow') && !n.closest('.frow.sel')) continue; // only the selected fleet's
    if (n.tagName === 'BUTTON') { if (!n.disabled) out.push({ label: cmdWord(enOf(n), n.textContent.trim()), fn: () => n.click() }); }
    else if (n.tagName === 'SELECT') {
      const lab = n.getAttribute('aria-label') || '', labEn = n.hoA && n.hoA['aria-label'] ? n.hoA['aria-label'][0] : lab;
      for (const o of n.options) out.push({ label: (labEn === 'Battle stance' ? w('stance') : lab ? lab + ': ' : '') + cmdWord(enOf(o), o.textContent), checked: n.value === o.value, fn: () => { n.value = o.value; n.dispatchEvent(new Event('change', { bubbles: true })); api().renderPanel(); } });
    } else {
      const lab = n.closest('label'), t = lab ? lab.textContent.trim() : '';
      out.push({ label: cmdWord(lab ? enOf(lab) : '', t), checked: n.checked, fn: () => { n.checked = !n.checked; n.dispatchEvent(new Event('change', { bubbles: true })); api().renderPanel(); } });
    }
  }
  return out;
}
function fillCommandMenu() {
  CMDS.length = 0;
  const c = commands();
  if (!c.length) CMDS.push([w('noCommands'), () => {}]);
  for (const it of c) CMDS.push([it.label, it.fn, null, it.checked != null ? () => it.checked : undefined]);
}

// ---------- the star panel ----------
// The bars (per mille): Terraform, Mine and, where the colony pays for ships
// in turn (the DOS 2.0 rules' build queue), Ship; -1 a finished part. 2.0
// keeps them as the ruleset's own (rs.bars20); otherwise they are the
// classic panel's two sliders, s.terra (the split between terraforming and
// mining) and s.ship (the shipbuilding share), which is what a drag here
// sets, just as those sliders would.
function colonyBars(G, p, s) {
  const rs = HO.rules(G);
  if (rs.bars20) return rs.bars20(s).slice();
  const terraOK = Math.abs(HO.seenT(p, s) - 72) > 0.5, metalOK = s.metal > 0;
  const ship = HO.feature(G, 'buildQueue') ? Math.round((s.ship || 0) * 1000) : null;
  const rest = 1000 - (ship || 0), tf = s.terra == null ? 0.5 : s.terra;
  const T = terraOK ? Math.round(rest * (metalOK ? tf : 1)) : -1, X = metalOK ? rest - Math.max(0, T) : -1;
  return ship == null ? [T, X] : [T, X, ship];
}
// the dragged bar takes v; the others (not finished) share the rest as they were
function dragColonyBar(G, s, bars, i, v) {
  const out = bars.slice(); out[i] = v;
  const others = bars.map((b, j) => j).filter(j => j !== i && bars[j] >= 0);
  const tot = others.reduce((a, j) => a + bars[j], 0), rest = 1000 - v;
  others.forEach((j, k) => { out[j] = tot > 0 ? Math.round(bars[j] / tot * rest) : Math.round(rest / others.length); });
  if (others.length) { const sum = out.reduce((a, b, j) => a + (b >= 0 ? b : 0), 0); out[others[others.length - 1]] += 1000 - sum; }
  else out[i] = 1000;
  // the classic sliders' values (bars20 reads them back)
  if (out.length > 2) s.ship = out[2] / 1000;
  const t = Math.max(0, out[0]), x = Math.max(0, out[1]);
  if (t + x > 0) s.terra = t / (t + x);
  return out;
}
// a bar's rows on the star's chart: trunc(share × 50 / 1000) (FUN_0011222c, mode 1 @1123de)
const chartRows = (v) => `calc(${Math.trunc(Math.max(0, v) * 50 / 1000)} * var(--v))`;
function starChart(G, p, s) {
  const bars = colonyBars(G, p, s);
  const names = [w('terra'), w('met'), w('schf')].slice(0, bars.length);
  const cols = bars.map((v, i) => {
    const fill = el('div', { class: 'am-cfill' });
    fill.style.height = chartRows(v); fill.style.background = barPen(Math.floor(Math.max(0, v) * 50 / 1000));
    return el('div', { class: 'am-ccol' + (v < 0 ? ' done' : ''), role: 'slider', tabindex: 0, 'aria-label': names[i], 'aria-valuenow': Math.max(0, Math.round(v / 10)), 'data-i': i }, fill);
  });
  const area = el('div', { class: 'am-carea' }, el('i', { class: 'am-axis' }), ...cols);
  const labs = el('div', { class: 'am-clabs' }, ...names.map(n => el('span', null, n)));
  let cur = null;
  const set = (e, col) => {
    const i = +col.dataset.i, r = area.getBoundingClientRect();
    const v = Math.max(0, Math.min(1000, Math.trunc((r.bottom - e.clientY) / r.height * 1000)));
    // (the ruleset's own sharing where it has one, 2.0's: rs.dragColonyBar, FUN_001126a0; each move from the bars as the last left them)
    const rs = HO.rules(G);
    cur = rs.dragColonyBar ? rs.dragColonyBar(G, p, s, i, v) : dragColonyBar(G, s, cur || bars, i, v);
    cols.forEach((c, j) => { c.firstChild.style.height = chartRows(cur[j]); c.firstChild.style.background = barPen(Math.floor(Math.max(0, cur[j]) * 50 / 1000)); });
  };
  cols.forEach((col, i) => {
    col.addEventListener('pointerdown', (e) => {
      if (G.over || bars[i] < 0) { api().beep(); return; }
      col.setPointerCapture(e.pointerId); col._drag = true; set(e, col);
    });
    col.addEventListener('pointermove', (e) => { if (col._drag) set(e, col); });
    const end = () => { if (!col._drag) return; col._drag = false; cur = null; api().save(); api().renderPanel(); };
    col.addEventListener('pointerup', end); col.addEventListener('pointercancel', end);
    col.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 50 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -50 : 0;
      if (!d) return; e.preventDefault();
      if (G.over || bars[i] < 0) { api().beep(); return; }
      const rs = HO.rules(G), v = Math.max(0, Math.min(1000, bars[i] + d)); if (rs.dragColonyBar) rs.dragColonyBar(G, p, s, i, v); else dragColonyBar(G, s, bars, i, v); api().save(); api().renderPanel();
    });
  });
  // each label centred on its bar in whole pixels: the bar's X + (18 − TextLength) / 2, towards 0 (FUN_0011222c @1124da)
  const place = () => { if (!labs.isConnected) return; const pr = el('i', { style: 'position:absolute;width:calc(100 * var(--u))' }); labs.append(pr); const U = pr.getBoundingClientRect().width / 100; pr.remove(); if (!U) return;
    [...labs.children].forEach((l, i) => { const n = Math.round(l.getBoundingClientRect().width / U); l.style.left = `calc(${11 + 27 * i + Math.trunc((18 - n) / 2)} * var(--u))`; }); };
  requestAnimationFrame(place); if (document.fonts) document.fonts.ready.then(place);
  return el('div', { class: 'am-chart', 'data-help': 'terraMine' }, area, labs);
}
function kv(k, v) { return el('div', { class: 'am-kv' }, el('span', { class: 'am-k' }, k), el('span', { class: 'am-v' }, v)); }
function starPanel() {
  const a = api(), G = a.G, ME = a.ME, p = a.me(), sid = a.UI.sel;
  const box = el('section', { class: 'am-star' });
  if (sid == null) return box;
  const s = G.stars[sid], k = HO.know(G, p, sid);
  // the name centred in the 96 pixels from the panel's left, (96 − TextLength) >> 1, in whole pixels (FUN_001053a4 with FUN_00112080's mode 1)
  box.append(el('div', { class: 'am-sname', style: `left: calc(${(96 - textLen(s.name, 'HoFont13')) >> 1} * var(--u))` }, s.name));
  const rows = el('div', { class: 'am-rows' });
  box.append(rows);
  if (s.owner === ME) {
    // (FUN_001053a4 prints the colony slot's +8, its income as the last turn left it: $51.000 at home in a new MEGALOMARS game on the
    // emulator, 23 Dec 2026, where this year's would be $51.748; this year's for a ruleset that keeps no such figure)
    const inc = s.oInc != null ? s.oInc : HO.planetIncome(G, p, s);
    rows.append(kv(w('profit'), cash(inc)), kv(w('pop'), num(s.pop * 1000)), kv(w('temp'), temp(72 + (s.t - p.homeT))),
      kv(w('grav'), HO.gravText(G, s.g, p.homeG, false)), kv(w('metal'), num(s.metal)));
    const bars = colonyBars(G, p, s);
    if (bars.some((b, i) => b >= 0 && (i < 2 || bars[0] >= 0 || bars[1] >= 0))) box.append(starChart(G, p, s));
    else box.append(ordersList(G, p, s));
    box.addEventListener('dblclick', () => a.openBuild(sid));
  } else if (k.explored) {
    const own = k.owner >= 0 && G.players[k.owner];
    rows.append(kv(w('owner'), own ? own.name : w('nobody')), kv(w('pop'), own ? (k.pop ? '~' + num(k.pop * 1000) : '?') : w('empty')),
      kv(w('temp'), temp(72 + (k.t - p.homeT))), kv(w('grav'), HO.gravText(G, k.g, p.homeG, false)), kv(w('metal'), num(k.metal)));
    if (k.seen >= 0) box.append(el('div', { class: 'am-seen' }, `${w('seen')} ${2000 + k.seen * 10}`));
  } else rows.append(el('div', { class: 'am-note' }, k.battleOnly ? w('battleSeen') : w('unexplored')));
  box.addEventListener('contextmenu', (e) => { e.preventDefault(); popup(commands(), e.clientX, e.clientY); });
  return box;
}
function ordersList(G, p, s) {
  const q = s.queue || [];
  const lines = q.map(it => { const d = HO.getDesign(G, p.id, it.did); return d ? `${countWord(it.n)} ${d.name}` : ''; }).filter(Boolean);
  return el('div', { class: 'am-orders' }, el('div', null, w('orders')), ...(lines.length ? lines : [w('none')]).map(t => el('div', { class: 'am-oline' }, t)));
}
const countWord = (n) => (n === 1 ? w('one') : String(n));

// ---------- the fleet panel ----------
function fleetLine(G, f) {
  const parts = Object.keys(f.ships).map(k => {
    const d = HO.getDesign(G, f.owner, +k), n = f.ships[k];
    return d ? `${countWord(n)} ${d.name} (${d.W}/${d.S}) ${className(d.type)}` : '';
  }).filter(Boolean);
  return parts.join(', ');
}
function scrapValue(G, f) {
  const p = G.players[f.owner], rate = HO.rules(G).scrapReturn ? HO.rules(G).scrapReturn(G, p) : 0.75;
  let m = 0; for (const k in f.ships) { const d = HO.getDesign(G, f.owner, +k); if (d) m += HO.designCost(G, d).metal * f.ships[k]; }
  return Math.floor(m * rate + 1e-9);
}
let FMARK = { game: null, at: {} }; // (the German 2.0's marked fleet at each star, this game's)
function markFleet(G, sid, x) { if (sid == null || x.owner !== api().ME) return; if (FMARK.game !== G) FMARK = { game: G, at: {} }; FMARK.at[sid] = x.id;
  // (kept with the player too, as the program keeps it in the star's +0x30, so a saved game and an Amiga file carry it: 25 Dec 2026;
  // not in know's x12, which the rules make with their own fields when it is missing)
  const p = G.players[api().ME]; (p.fmark20 = p.fmark20 || {})[sid] = x.id; }
let FSCROLL = null; // (the German 2.0's fleet list: the star it was scrolled for, the marked fleet, the scroll)
function fleetPanel() {
  const a = api(), G = a.G, ME = a.ME, UI = a.UI, sid = UI.sel;
  const box = el('section', { class: 'am-fleet' });
  const here = sid == null ? [] : G.fleets.filter(f => f.star === sid && f.to == null && (f.owner === ME || visibleAt(G, ME, sid)));
  const inbound = sid == null ? [] : G.fleets.filter(f => f.owner === ME && f.to === sid);
  const list = [...a.fleetOrder(here.filter(f => f.owner === ME)), ...here.filter(f => f.owner !== ME), ...a.fleetOrder(inbound)];
  let f = list.find(x => x.id === UI.selFleet);
  if (!f && UI.selFleet != null) { const g = G.fleets.find(x => x.id === UI.selFleet && x.owner === ME); if (g) f = g; }
  // (with none chosen, the program has the first of your fleets here selected: its Fuel / Speed / Scrap line and its row lit,
  // Jake's capture 060)
  // (the Amiga keeps a marked fleet for each star, view +0x30, while that fleet stays there: the German 2.0's FUN_00118d1e; its
  // FUN_00118f68 marks one as you pick it; a file's marks come in with js/gamefile20.js. The English 2.1 opens on the file's mark too:
  // the emulator, 24 Dec 2026)
  if (!f && UI.selFleet == null && sid != null) {
    const km = (G.players[ME].know || {})[sid], fm = G.players[ME].fmark20, id = (FMARK.game === G && FMARK.at[sid] != null) ? FMARK.at[sid] : fm && fm[sid] != null ? fm[sid] : km && km.x12 && km.x12.sel;
    const g = id != null && list.find(x => x.id === id && x.owner === ME && x.to == null); if (g) { f = g; UI.selFleet = g.id; }
  }
  if (!f && UI.selFleet == null) { const first = list.find(x => x.owner === ME && x.to == null); if (first) { f = first; UI.selFleet = first.id; } }
  const head = el('div', { class: 'am-fhead' });
  if (f && f.owner === ME) {
    const where = fleetWhere(G, f);
    const colony = HO.fleetDesigns(G, f).some(d => d.type === 'colony');
    const third = f.sat ? '' : colony ? (f.colonists > 0 ? w('full') : w('emptyShip')) : `${w('scrap')} ${num(scrapValue(G, f))}`;
    head.append(el('div', null, where),
      el('div', { class: 'am-f3' }, el('span', null, f.sat ? '' : `${w('tank')} ${Math.floor(f.fuel + 1e-9)}/${HO.fleetMaxRange(G, f)}`),
        el('span', null, f.sat ? '' : `${w('speed')} ${HO.fleetSpeed(G, f)}`), el('span', null, third)));
  } else if (sid != null && list.length) head.append(el('div', null, w('at', G.stars[sid].name)), el('div', null, ' '));
  else if (sid != null) head.append(el('div', null, w('noFleets'))); // string 543 (FUN_00106294)
  const rows = el('div', { class: 'am-flist fleets' });
  for (const x of list) {
    const mine = x.owner === ME, inb = x.to != null;
    const t = (mine ? '' : G.players[x.owner].name + ': ') + (inb ? '» ' : '') + fleetLine(G, x) + (mine && x.scrap301 ? ' ✕' : '');
    // a fleet with orders in HoBold 11; a row too long for the panel in HoFont 9 (FUN_00105d5a)
    const moving = mine && (x.to != null || x.dest != null);
    const fit = fits(t, moving ? 'HoBold11' : 'HoFont11', 216) ? '' : ' f9';
    const r = el('div', { class: 'frow am-frow' + (x.id === UI.selFleet ? ' sel' : '') + (mine ? '' : ' enemy') + (moving ? ' moving' : '') + fit, 'data-fleet': x.id, 'data-inbound': inb ? '1' : null,
      onclick: () => { UI.selFleet = x.id; markFleet(G, sid, x); a.renderPanel(); a.draw(); } }, t);
    r.addEventListener('dblclick', () => { if (mine && !inb && !x.sat && !G.over) a.openSplit(x); });
    r.addEventListener('contextmenu', (e) => { e.preventDefault(); UI.selFleet = x.id; a.renderPanel(); a.draw(); popup(commands(), e.clientX, e.clientY); });
    rows.append(r);
  }
  const wrap = el('div', { class: 'am-fwrap' }, rows, scroller(rows, true));
  box.append(head, wrap);
  // keep the selected row in view; in the German 2.0, where the star changes (and on opening a game: FUN_00118cac and FUN_00108d5e,
  // both by FUN_00118d1e), the list scrolled to the row FUN_00118e38 gives, which counts the fleets here before the marked one from
  // -1: one row above the marked fleet, and for the first fleet -1, which the program shows at the list's end. CONFIRMED (24 Dec 2026)
  // on the emulator with DEMARS 2030's three fleets at Gedi: none marked in the file, the first marked and the list at rows 2-3 (the
  // mark out of sight); the file edited to mark the second, rows 1-2 with the second marked. The English 2.1 counts right: the
  // same edited file opens at rows 2-3 with the second marked in the top row (the emulator, 24 Dec 2026), so there the list scrolls
  // to the marked row (and a first fleet at the top). Both scroll by whole rows and draw no row scrolled out.
  const old = true, off = v20() ? 1 : 0, starNow = sid == null ? null : sid, selNow = UI.selFleet;
  const newStar = (!FSCROLL || FSCROLL.game !== G || FSCROLL.star !== starNow);
  // (the 2.0 draws only the rows from the scroll's top (FUN_00106294): a row scrolled out shows nothing, not even the foot of its
  // letters, which the remake's rows let run a row past their own)
  const hideAbove = () => { if (old) for (const r of rows.children) r.style.visibility = r.offsetTop + r.offsetHeight <= rows.scrollTop ? 'hidden' : ''; };
  rows.addEventListener('scroll', () => { hideAbove(); if (FSCROLL && FSCROLL.star === starNow) FSCROLL.top = rows.scrollTop; });
  requestAnimationFrame(() => {
    const s = rows.querySelector('.sel'), rh = rows.firstElementChild ? rows.firstElementChild.offsetHeight : 0;
    const n = rows.children.length, vis = rh ? Math.floor(rows.clientHeight / rh + 1e-6) : 0;
    // (the 2.0 scrolls by whole rows: room after the last for the list's end, as Nachrichten has)
    if (old && rh && n > vis) rows.append(el('div', { class: 'am-nspace', 'aria-hidden': 'true', style: `height:${rows.clientHeight - vis * rh}px` }));
    if (newStar && s && rh) {
      const i = [...rows.children].indexOf(s), end = Math.max(0, n - vis);
      rows.scrollTop = (i - off < 0 ? end : Math.min(i - off, end)) * rh;
    } else if (old && FSCROLL && FSCROLL.star === starNow && FSCROLL.sel === selNow) rows.scrollTop = FSCROLL.top;
    else if (s) { const o = s.offsetTop - rows.offsetTop; if (o < rows.scrollTop || o + s.offsetHeight > rows.scrollTop + rows.clientHeight) rows.scrollTop = o; }
    hideAbove();
    if (old) FSCROLL = { game: G, star: starNow, sel: selNow, top: rows.scrollTop };
  });
  return box;
}
// where the selected fleet is (FUN_00105e9a, strings 544-547): marked for
// scrapping; at a star; bound for its next stop ("Zielort", with the
// distance and the turns there); or with stops after that ("Unterwegs
// nach" the last, "via" the next)
function fleetWhere(G, f) {
  if (f.scrap301) return w('scrapFleet');
  if (f.to == null && f.dest == null) return w('at', G.stars[f.star].name);
  const next = f.to != null ? f.to : f.dest, last = f.path && f.path.length ? f.path[f.path.length - 1] : next;
  const d = f.to != null ? Math.max(0, f.dist - f.prog) : HO.starDist(G, f.star, next);
  const t = Math.max(1, Math.ceil(d / Math.max(1, HO.fleetSpeed(G, f)) - 1e-9));
  return last === next ? w('dest', G.stars[next].name, Math.round(d), t) : w('via', G.stars[last].name, Math.round(d), t, G.stars[next].name);
}
// whether a text fits a width in Amiga pixels in one of the fonts (as TextLength)
let MEASURE = null;
// (the measures use the square faces by name, which the page itself draws only on a square-pixel screen: they are loaded here, else the
// canvas measured sans-serif and every long caption fell to HoCond 9: Schiffsbau's "Crescendo (2/2) Kampfschiff", 25 Dec 2026)
if (document.fonts && document.fonts.load) for (const f of ['HoFont13', 'HoFont11', 'HoFont9', 'HoBold11', 'HoCond9']) document.fonts.load(`16px ${f}`).catch(() => {});
function fits(t, fam, width) {
  MEASURE = MEASURE || document.createElement('canvas').getContext('2d');
  MEASURE.font = `16px ${fam}, sans-serif`;
  return MEASURE.measureText(t).width <= width;
}
// a text's TextLength in Amiga pixels in one of the fonts
function textLen(t, fam) {
  MEASURE = MEASURE || document.createElement('canvas').getContext('2d');
  MEASURE.font = `16px ${fam}, sans-serif`;
  return Math.round(MEASURE.measureText(t).width);
}
// a ship's caption: HoFont 11, else 9, else HoCond 9, whichever fits (FUN_001214e2)
const capFont = (t, width) => (fits(t, 'HoFont11', width) ? 'f11' : fits(t, 'HoFont9', width) ? 'f9' : 'fc9');
function visibleAt(G, ME, sid) { return G.stars[sid].owner === ME || G.fleets.some(f => f.owner === ME && f.star === sid && f.to == null); }

// ---------- the totals ----------
// "(+ $ 22K)": what the last turn's processing changed (ho!, the end of turn,
// FUN_00119f18 and its caller: before a player's turn is worked out the
// metal, money and profit are kept, and afterwards the difference is the
// change shown all through the next turn). The game keeps those figures in the
// player's record as the turn is processed (rs.changes of the DOS 2.0 rules,
// HO.totalChange; p.chg), the same three as WINHO.EXE's and Mac 2.0.1's.
function totalsNow(G, p) { return { m: p.metal, s: p.savings, p: HO.projected(G, p).income }; }
function totalsDelta(G, p) { const c = p.chg || {}; return { m: c.metal || 0, s: c.money || 0, p: c.income || 0 }; }
function totals() {
  const a = api(), G = a.G, p = a.me(), now = totalsNow(G, p), d = totalsDelta(G, p);
  const line = (k, v, dv, money) => el('div', { class: 'am-trow' }, el('b', { class: 'am-tk' }, k), el('b', { class: 'am-tv' }, v), el('span', { class: 'am-td' }, signed(dv, money)));
  return el('section', { class: 'am-totals', 'data-help': 'savings' },
    line(w('metalLeft'), num(now.m), d.m, false), line(w('moneyTotal'), cash(now.s), d.s, true), line(w('profitTotal'), cash(now.p), d.p, true));
}

// ---------- players and spending; Technik Ausgaben ----------
const TECHFRONT = 'ho5.amiga.tech';
const techFront = () => LS.get(TECHFRONT) !== '0';
function setTechFront(on) { LS.set(TECHFRONT, on ? '1' : '0'); const a = api(); if (a && a.G) a.renderPanel(); }
function playersBox() {
  const a = api(), G = a.G;
  const list = el('div', { class: 'am-plist' });
  for (const q of G.players.filter(x => x.alive && !x.surrendered)) {
    const icon = q.human ? 's' + (q.female ? 1500 : 1000) : 's' + ((q.female ? 2500 : 2000) + (q.face % 20));
    // a "√" before the hat of a player who has ended the turn (Jake's captures: the turn waits to run)
    const ended = !!(G.done && G.done.includes(q.id));
    list.append(el('div', { class: 'am-prow', role: 'button', tabindex: 0, onclick: () => a.openPlayers() }, el('span', { class: 'am-tick' + (ended ? ' on' : ''), 'aria-hidden': 'true' }), img(P + icon, 'am-pic'), el('span', null, q.name)));
  }
  return el('section', { class: 'am-players' }, list, scroller(list, true));
}
let budgetEnts = null;
function spendBox(bb) {
  const a = api(), G = a.G;
  let pick = null; try { pick = localStorage.getItem('ho5.barScale.' + G.rules); } catch (e) { pick = null; }
  const sc = HO.barScale(G, 'budget', pick);
  const h = bb.querySelector('h3');
  if (h) h.replaceChildren(el('span', null, '0%'), el('span', null, sc.id === 'log' ? w('log') : w('linear')), el('span', null, '100'));
  const ruler = el('div', { class: 'am-ruler' }, ...Array.from({ length: 11 }, (_, i) => el('i', { style: `left:${i * 10}%` })));
  if (h) h.after(ruler);
  for (const r of bb.querySelectorAll('.barrow')) {
    const l = r.querySelector('.blabel');
    if (r.dataset.help === 'tech') l.textContent = w('techBar');
    else if (r.dataset.help === 'savingsBar') l.textContent = w('savings');
  }
  // (the rows stay in the classic page's order, which its bars are kept by; CSS orders them)
  const p = a.me(), order = p.slots20 || null;
  if (order) {
    const rows = [...bb.querySelectorAll('.barrow')], ents = budgetEnts || [];
    rows.forEach((r, i) => { const e = ents[i]; if (!e) return; const k = e.key === 'savings' ? 'sav' : e.key; const at = order.indexOf(k); r.style.order = String(at < 0 ? 99 : at + 1); });
  }
  bb.classList.add('am-budget');
  const body = el('div', { class: 'am-spend' }, bb);
  return el('section', { class: 'am-spendwin' }, body, scroller(body, true));
}
// Technik Ausgaben's scale (German 2.0 FUN_00111046, at start-up): row i of the 50 is worth trunc(10 × (e^(i / 20.85 + 2.302) − 10))
// per mille, row 50 1,000; a share is drawn to the first row whose entry passes it, less one (FUN_001110ca), a share under 1 to none.
// The ruleset's log scale (engine BAR_SCALES.log) is the same curve; these are its whole rows. Its ten ticks are at 100 ... 1,000
// (FUN_001110fc), the CSS's --am-tticks below.
const TECH_ROWS = Array.from({ length: 51 }, (_, i) => i < 50 ? Math.trunc((Math.exp(i / 20.85 + 2.302) - 10) * 10) : 1000);
const techRows = (v) => { v = Math.round(v); if (v < 1) return 0; for (let s = 1; s <= 50; s++) if (v < TECH_ROWS[s]) return s - 1; return 50; };
function techWin(tb) {
  const a = api(), p = a.me();
  const KEYS = { range: 'range', speed: 'vel', weapons: 'weapons', shields: 'shields', mini: 'mini', radical: 'radical' };
  const levels = el('div', { class: 'am-levels' }, el('div', null, w('levels')),
    ...['range', 'speed', 'weapons', 'shields', 'mini'].map(k => el('div', { class: 'am-lrow' }, el('span', null, w(KEYS[k])), el('span', null, String(p.tech[k])))));
  const h = tb.querySelector('h3'); if (h) h.remove();
  for (const r of tb.querySelectorAll('.barrow')) {
    const key = r.dataset.help, l = r.querySelector('.blabel');
    if (KEYS[key]) l.textContent = w(KEYS[key]);
  }
  // each bar in whole rows, as the program draws it (FUN_001110fc with 2: the share's row on its 50-row table, FUN_001110ca), and
  // coloured by that height, again as it is dragged
  for (const t of tb.querySelectorAll('.track')) { const f = t.querySelector('.fill'); f._px = (v) => `calc(${techRows(v * 1000)} * var(--v))`; f.style.height = f._px(t._v || 0); }
  const pens = () => { for (const t of tb.querySelectorAll('.track')) t.querySelector('.fill').style.setProperty('background', barPen(techRows((t._v || 0) * 1000)), 'important'); };
  pens(); for (const ev of ['pointermove', 'pointerup', 'keyup']) tb.addEventListener(ev, pens);
  // each label centred under its bar in whole pixels, as FUN_001110fc puts it: the bar's X + (18 − TextLength) / 2, the C division (towards 0)
  const place = () => { if (!tb.isConnected) return; const pr = el('i', { style: 'position:absolute;width:calc(100 * var(--u))' }); tb.append(pr); const U = pr.getBoundingClientRect().width / 100; pr.remove(); if (!U) return;
    for (const l of tb.querySelectorAll('.blabel')) { const n = Math.round(l.getBoundingClientRect().width / U); l.style.left = `calc(${Math.trunc((18 - n) / 2)} * var(--u))`; l.style.transform = 'none'; } };
  requestAnimationFrame(place); if (document.fonts) document.fonts.ready.then(place);
  tb.classList.add('am-techbars');
  const front = techFront();
  const win = screenWin('am-tech', w('tech'), { close: () => setTechFront(false), depth: () => setTechFront(false), drag: (x, y) => moveTech(x, y) }, el('div', { class: 'am-techbody' }, levels, tb));
  win.hidden = !front;
  return win;
}
// Technik Ausgaben can be dragged over the map (Jake's captures): where it was put (Amiga pixels on the
// screen) is kept until Fenster aufräumen; the window then lives on the screen, not in the left column
let techPos = null;
function placeTech(t) {
  const app = document.getElementById('app');
  if (!t || !techPos || !app) return;
  if (t.parentElement !== app) app.append(t);
  t.classList.add('am-float');
  t.style.left = `calc(${techPos.x} * var(--u))`; t.style.top = `calc(${techPos.y} * var(--v))`;
}
function moveTech(x, y) {
  techPos = { x: Math.max(0, Math.min(640 - 60, x)), y: Math.max(0, Math.min(256 - 30, y)) };
  placeTech(document.getElementById('am-tech'));
}

// the left column, laid out on the classic panel's own boxes (T.panel)
function panel(box, parts) {
  const a = api();
  noteClean(); // (the clean state of a game just opened, or of a new year or player: before any order can be given)
  planetBox = parts.planet; budgetEnts = parts.ents;
  const keep = el('div', { class: 'am-keep', 'aria-hidden': 'true' }, parts.info, parts.planet);
  keep.hidden = true;
  const bottom = el('div', { class: 'am-bottom' }, playersBox(), spendBox(parts.budget));
  for (const n of document.querySelectorAll('#app > #am-tech')) n.remove();
  box.replaceChildren(starPanel(), fleetPanel(), totals(), bottom, techWin(parts.tech), keep);
  placeTech(document.getElementById('am-tech'));
  setTitle();
  fillCommandMenu();
  if (!a.UI._amWheel) { a.UI._amWheel = true; }
}
function setTitle() {
  const G = game(), t = document.getElementById('title');
  if (!t) return;
  if (!G) { t.textContent = w('screen'); return; }
  const p = G.players[api().ME];
  // the galaxy's name as the program prints it: the game's name (GNM) cut at 8 letters, '_' read as a space (2.0 and 2.1 alike:
  // "MEGALOMARS" shows as "MEGALOMA"; on the emulator 22 and 23 Dec 2026, "Galaxy" and "MULTI" whole)
  const gname = String(G.opts.galaxy || 'Milky Way').slice(0, 8).replace(/_/g, ' ');
  t.textContent = w('title', p.name, gname, G.year);
}

// ---------- the map ----------
// The Amiga's map (ho!, FUN_00104ade, one star; FUN_001048de, the stars in
// view) has four zooms: 6, 9, 12 and 17 pixels to the light year (the menu's
// Vergrößern and Verkleinern step through them, FUN_00123138 and
// FUN_001231e4); a new player's preferences start at 17 (FUN_00100c60 sets
// the view's +0x26 to 0x11, as THE_HO!.PRF on the disk has it). What a star
// shows depends on the zoom alone, explored or not:
// - 6: an open circle in pen 0 (the grey, #bbbbbb), DrawEllipse 4 x 3 (9 x 7
//   pixels); the selected star first gets one in pen 10 (green), 6 x 5. No
//   names, no fleets, no satellites.
// - 9 and 12: the star's 16 x 16 picture (the player's view of it: the same
//   pictures as DOS, 86 records after the 32 x 32 ones), the selected star's
//   green ring (picture 242, DOS 501) 5 pixels up and left of it; your fleets'
//   marker (picture 531, DOS 3114) 12 right of it and 6 up; satellites a
//   white circle (pen 14) of radius 8 round its middle; the name in white,
//   HoFont 9, centred under it.
// - 17: the same with the 32 x 32 picture, the spiked ring (239, DOS 500) 12
//   left and 9 up of it, the marker 28 right, the circle of radius 16 and the
//   name in HoFont 11.
// The remake's map has 2 light years to its unit (LY_PER_UNIT in the rulesets).
const LY = 2, ZOOMS = [6, 9, 12, 17].map(z => z * LY);
// With modern conveniences, three closer zooms beyond the largest (the remake's, as the Mac and DOS skins'); the plain game keeps the four.
const ZOOMS_MODERN = ZOOMS.concat([24, 34, 48].map(z => z * LY));
const zooms = () => { const a = window.HOAPI, g = a && a.G; return g && g.opts && g.opts.modern ? ZOOMS_MODERN : ZOOMS; };
const zoomIdx = (s) => { const Z = zooms(); let b = 0; Z.forEach((z, i) => { if (Math.abs(Math.log(z / s)) < Math.abs(Math.log(Z[b] / s))) b = i; }); return b; };
// a wheel turn or a menu steps a zoom; a pinch goes to the zoom nearest its factor
function zoomTo(s, f) {
  const cur = zoomIdx(s);
  let i = zoomIdx(s * f);
  if (i === cur && Math.abs(Math.log(f)) >= 0.13) i = cur + (f > 1 ? 1 : -1);
  const Z = zooms(); return Z[Math.max(0, Math.min(Z.length - 1, i))];
}
const zoomOf = (view) => zooms()[zoomIdx(view.s)] / LY; // 6, 9, 12 or 17 (24, 34, 48: modern conveniences' closer zooms, drawn as 17)
// DrawEllipse's pixels (graphics.library's midpoint ellipse), as sprites
function ellipse(a, b, colour) {
  const c = document.createElement('canvas'); c.width = 2 * a + 1; c.height = 2 * b + 1;
  const x = c.getContext('2d'); x.fillStyle = colour;
  const put = (i, j) => { for (const [p, q] of [[i, j], [-i, j], [i, -j], [-i, -j]]) x.fillRect(a + p, b + q, 1, 1); };
  // the outline: for each column the rows it crosses, and for each row the columns
  for (let i = 0; i <= a; i++) { const j = Math.round(b * Math.sqrt(Math.max(0, 1 - (i * i) / (a * a)))); put(i, j); }
  for (let j = 0; j <= b; j++) { const i = Math.round(a * Math.sqrt(Math.max(0, 1 - (j * j) / (b * b)))); put(i, j); }
  return c;
}
function sprite(rows, colour) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d'); x.fillStyle = colour;
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') x.fillRect(i, j, 1, 1); });
  return c;
}
// (the 4 x 3 and 6 x 5 ellipses as the screenshots show them)
const CIRCLE = ['..#####..', '.#.....#.', '#.......#', '#.......#', '#.......#', '.#.....#.', '..#####..'];
const RING = ['....#####....', '..##.....##..', '.#.........#.', '.#.........#.', '#...........#', '#...........#', '#...........#', '.#.........#.', '.#.........#.', '..##.....##..', '....#####....'];
let SPR = null;
const sprites = () => SPR || (SPR = { circle: sprite(CIRCLE, '#bbbbbb'), ring: sprite(RING, '#33ff33'), sat16: ellipse(16, 16, '#ffffff'), sat8: ellipse(8, 8, '#ffffff') });
const smallPic = (name) => name && name.replace(/^dos:i(\d+)$/, 'dos:s$1');
function drawStar(cx, o) {
  const { s, x, y, look, sel, IMG, view, G, ME } = o;
  const X = Math.round(x), Y = Math.round(y), z = zoomOf(view), S = sprites();
  cx.imageSmoothingEnabled = false;
  if (z <= 6) {
    if (sel) cx.drawImage(S.ring, X - 6, Y - 5);
    cx.drawImage(S.circle, X - 4, Y - 3);
    return true;
  }
  const big = z >= 17, n = big ? 32 : 16, L = X - n / 2, T0 = Y - n / 2;
  const ring = sel && IMG[P + (big ? 'd500' : 'd501')];
  if (ring) cx.drawImage(ring, L - (big ? 12 : 5), T0 - (big ? 9 : 5));
  const im = look.pic || IMG[big ? look.base : smallPic(look.base)] || IMG[look.base];
  if (im) cx.drawImage(im, L, T0, n, n);
  // satellites, your own alone: the white circle (FUN_00104ade draws it where the low 14 bits of your view's +0x2e are set, and
  // FUN_001172ee fills that word from your own fleet list only: a satellite fleet adds its ships, any other sets bit 0x40, the
  // fleet marker; the 2.1 the same. CROSSOVER 34, 25 Dec 2026: until then anyone's you could see was ringed)
  if (G.fleets.some(f => f.star === s.id && f.sat && f.to == null && f.owner === ME)) cx.drawImage(big ? S.sat16 : S.sat8, X - n / 2, Y - n / 2);
  cx.font = big ? '16px HoFont11, sans-serif' : '16px HoFont9, sans-serif';
  cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.fillStyle = '#ffffff';
  const len = Math.round(cx.measureText(s.name).width);
  cx.fillText(s.name, X - (len >> 1), T0 + n + (big ? 9 : 7));
  return true;
}
// an ally's halo (the 2.0 skins' stand-in, 3.0.1's p506 / p507, the size of
// the selection ring): where the Amiga puts its selection ring, d500 / d501
// (drawStar above); none at the far zoom, where stars are circles
function allyAt({ x, y, view }) {
  const z = zoomOf(view), X = Math.round(x), Y = Math.round(y);
  if (z <= 6) return null;
  const big = z >= 17, n = big ? 32 : 16, L = X - n / 2, T0 = Y - n / 2;
  return big ? { x: L - 12, y: T0 - 9, w: 56, h: 51, small: false } : { x: L - 5, y: T0 - 5, w: 26, h: 26, small: true };
}
// your fleets at a star: the one marker, where the Amiga puts it (T.markerAt);
// at the far zoom none is drawn, but a drag can still pick the fleets up there
// (the one marker stands for the fleet chosen in the fleet pane, if it is here, else the first of yours: every fleet's marker had been
// put at the same place, and a press took the last one's, so dragging the marker sent another fleet than the chosen one; 29 Nov 2026)
function markerAt(f, { x, y, view, mine }) {
  const a = api();
  if (a && mine && !f.sat) { const here = a.fleetOrder(a.G.fleets.filter(o => o.star === f.star && o.to == null && o.owner === a.ME && !o.sat)), rep = here.find(o => o.id === a.UI.selFleet) || here[0]; if (rep && rep.id !== f.id) return null; }
  const z = zoomOf(view), X = Math.round(x), Y = Math.round(y);
  if (z <= 6) return { x: X - 4, y: Y - 3, w: 9, hidden: true };
  const big = z >= 17, n = big ? 32 : 16;
  return { x: X - n / 2 + (big ? 28 : 12), y: Y - n / 2 - 6, w: 16 };
}
// The map's two prop gadgets as the program sets them (FUN_00121b80 -> FUN_0010db0e, NewModifyProp): N = the galaxy's size in light years
// (the file's +4) + 1 steps, the visible count the map's width (241 to 621, so the skin's map + 1) or height (rows 0-228, the skin's - 1)
// over the zoom, whole; the scroll from 0 to N - visible; the body (visible - 1) x 0xFFFF / (N - 1) and the pot scroll x 0xFFFF /
// (N - visible), or a full knob when everything shows. The knob's white is that share of its range (rows 27-233, X 259-605: the track
// less 3 rows, or less 2 pixels; 95 rows and 280 pixels on the emulator at zoom 17, as 12/26 x 207 and 21/26 x 347 give), at least
// Intuition's 4 rows or 6 pixels. The scroll's 0 puts the galaxy's corner at the program's point, a picture's middle 9 past it at zoom 17,
// 5 at 9 and 12 (the 16 x 16 picture 3 before it) and 0 at 6 (the circle on it): the view's ox and oy (fitView).
const pointOff = (view) => { const z = zoomOf(view); return z >= 17 ? 9 : z > 6 ? 5 : 0; };
function mapProps(G, v, m) {
  const z = v.s / LY, N = Math.round(G.W * 2) + 1, c = pointOff(v);
  const axis = (o0, o, len) => { const vis = Math.max(1, Math.floor(len / z)), max = Math.max(0, N - vis); return { o0, vis, max, pos: (o0 - o) / z, z, N }; };
  return { x: axis(1 + c, v.ox, m.w + 1), y: axis(c, v.oy, m.h - 1) };
}
// (the program's scroll never passes 0 or N - visible: T.clampView)
function clampMap(v, { G, mapW, mapH }) {
  const P = mapProps(G, v, { w: mapW, h: mapH }), cl = (A, o) => Math.min(A.o0, Math.max(A.o0 - A.max * A.z, o));
  v.ox = cl(P.x, v.ox); v.oy = cl(P.y, v.oy);
}
// the scroll bars follow the view (T.afterDraw)
function syncMapBars() {
  const a = api(); if (!a) return;
  const G = a.G, v = a.UI.view, m = a.map();
  const vb = document.querySelector('#mapwrap > .am-pv .am-knob'), hb = document.querySelector('#mapwrap > .am-ph .am-knob');
  if (!vb || !hb) return;
  const U = amUnits(vb.parentElement), vt = vb.parentElement.getBoundingClientRect(), ht = hb.parentElement.getBoundingClientRect();
  // (the old look, the German 2.0's: the knob within the white frame, a row in from its foot; across, a row in at top and foot and two
  // columns in from the frame at each end: the emulator, 24 Dec 2026)
  const old = document.documentElement.classList.contains('am-old');
  // (and the vertical knob a row in from the frame at its top as well: CLSF of 2000, the knob at the top, rows 27-116 under the frame's row 25;
  // the knob's run 4 rows short of the track's, which still gives DEMARS 2030's 88-180: the emulator, 25 Dec 2026)
  // (the English 2.1's track across a column shorter than it was drawn, black before the right arrow: at the scroll's end, 21 of 28 steps
  // in 346 then give the knob of 259 from x 346: CLSF 2010 on the emulator with Reports closed, 25 Dec 2026; a place between the ends
  // not yet seen)
  const rv = Math.max(1, Math.round(vt.height / (U.V || 1)) - (old ? 4 : 3)), rh = Math.max(1, Math.round(ht.width / (U.U || 1)) - (old ? 8 : 2)), h0 = old ? 4 : 1;
  const knob = (A, range, min) => {
    if (!A || A.max <= 0) return [0, range];
    // (the old look: the size rounded up, the place to the nearest: the German 2.0's 13 rows of 28 gave a knob of 93 at row 62 of 209,
    // 92.9 and 61.9; Nachrichten's 1 of 7 in 73 rows, 11 for 10.4 (so up, not nearest); the place rounded up would fit as well, not yet
    // told apart; the English 2.1's length cut (13 rows of 29 in 207: 88 for 88.7) and its place to the nearest as well (59.5 gave 60,
    // rows 87-174: CLSF 2010 after its turn, Reports closed, on the emulator 25 Dec 2026))
    const cut = Math.round;
    const len = Math.max(min, (old ? Math.ceil : Math.trunc)((A.vis - 1) / (A.N - 1) * range - (old ? 1e-9 : 0))), at = Math.min(A.max, Math.max(0, A.pos));
    return [cut(at / A.max * (range - len)), len];
  };
  const P = G && m.w ? mapProps(G, v, m) : null;
  const [vo, vl] = knob(P && P.y, rv, 4), [ho, hl] = knob(P && P.x, rh, 6);
  vb.style.top = `calc(${(old ? 2 : 1) + vo} * var(--v))`; vb.style.height = `calc(${vl} * var(--v))`;
  hb.style.left = `calc(${h0 + ho} * var(--u))`; hb.style.width = `calc(${hl} * var(--u))`;
}
function mapBars(wrap) {
  const mk = (vertical) => {
    const knob = el('div', { class: 'am-knob' }), track = el('div', { class: 'am-track' }, knob);
    // (held to the scroll's range, as the page's own drags are: the arrows had carried the view past the galaxy's edge, the knob stopping at
    // its foot over an empty map, where the German 2.0 stops with the knob: the emulator, 25 Dec 2026)
    const pan = (d) => { const a = api(); if (!a.G) return; const v = a.UI.view; if (vertical) v.oy -= d; else v.ox -= d; if (a.clampView) a.clampView(); a.draw(); };
    const step = (dir) => { const m = api().map(); pan(dir * (vertical ? m.h : m.w) / 4); };
    const bar = el('div', { class: 'am-prop ' + (vertical ? 'am-pv' : 'am-ph') },
      el('button', { type: 'button', class: 'am-arrow am-up', 'aria-label': vertical ? 'Scroll the map up' : 'Scroll the map left', tabindex: -1, onclick: () => step(-1) }),
      track,
      el('button', { type: 'button', class: 'am-arrow am-down', 'aria-label': vertical ? 'Scroll the map down' : 'Scroll the map right', tabindex: -1, onclick: () => step(1) }));
    let drag = null;
    knob.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); knob.setPointerCapture(e.pointerId); drag = vertical ? e.clientY : e.clientX; });
    knob.addEventListener('pointermove', (e) => {
      if (drag == null) return;
      const a = api(), G = a.G; if (!G) return;
      // (the knob's free run, its range less its length, is the whole scroll, 0 to N - visible light years: mapProps)
      const r = track.getBoundingClientRect(), k = knob.getBoundingClientRect(), now = vertical ? e.clientY : e.clientX;
      const U = amUnits(track), free = vertical ? r.height - 3 * U.V - k.height : r.width - 2 * U.U - k.width;
      const A = mapProps(G, a.UI.view, a.map())[vertical ? 'y' : 'x'];
      const d = A.max > 0 && free > 0 ? (now - drag) / free * A.max * A.z : 0; drag = now;
      pan(d);
    });
    knob.addEventListener('pointerup', () => { drag = null; });
    track.addEventListener('pointerdown', (e) => { if (e.target !== track) return; const r = knob.getBoundingClientRect(); step((vertical ? e.clientY < r.top : e.clientX < r.left) ? -1 : 1); });
    return bar;
  };
  wrap.append(mk(true), mk(false), el('div', { class: 'am-corner', 'aria-hidden': 'true' }));
}
// the first view: the Amiga's starting zoom, 17 pixels to the light year (a new player's, +0x26 of the window settings), with the map's
// two prop gadgets at 0 (opening a game sets their ranges, FUN_00121b80, not their places; only a zoom or a jump to a star moves them,
// FUN_00106924, and only far enough to show it). At zoom 17 a star's 32 x 32 picture is at 242 - 7 + 17 x (X - scroll X) across and
// -7 + 17 x (Y - scroll Y) down the main window (FUN_0010493a, FUN_00104b42), X and Y in light years. On the screen (the English 2.1 on
// the emulator, 23 Dec 2026: the galaxy's corner in the map's top left, the knobs at the bars' starts) the pictures are 2 pixels right of
// that, their middles at 244 + 9 + 17 X and 9 + 17 Y (where the 2 comes from is not found in the code); the skin's map starts at 243
// across and the main window's row 0, so the scroll's 0 is ox 10, oy 9. With modern conveniences, the
// remake's own first view: your home star (or the selected one) in the middle.
function fitView(v, { G, ME, mapW, mapH, sel }) {
  v.s = ZOOMS[3];
  const st = G.opts && G.opts.modern ? G.stars[sel != null ? sel : G.players[ME].homeStar] : null;
  if (st) { v.ox = mapW / 2 - st.x * v.s; v.oy = mapH / 2 - st.y * v.s; clampMap(v, { G, mapW, mapH }); return; }
  // at the scroll's (0, 0), then the current colony's star brought into view (opening a game, FUN_00108b12 @1089c4: FUN_00106924 with
  // the colony slot's star, then FUN_00119df4 selects it). FUN_00106924, each axis: lo the first visible step, hi the last (FUN_00121c64:
  // pos + visible - 1, at most the galaxy's size); a star past hi scrolls by just enough (lo + c - hi + 1), one at or before lo puts lo
  // at c - 1; then FUN_00121c0a keeps it within 0 to size - visible + 1. The German 2.0 and the English 2.1 opened DEMARS 2010 with Gedi
  // (13, 19) brought in, 8 rows down (24 Dec 2026); a home star already in view leaves (0, 0), as the 2.1's new game showed
  v.ox = 10; v.oy = 9;
  const cs = G.stars[sel != null ? sel : G.players[ME].homeStar];
  if (!cs || !mapW) return;
  bringIn(v, G, { w: mapW, h: mapH }, Math.round(cs.x * LY), Math.round(cs.y * LY));
}
// FUN_00106924 (the 2.0's FUN_00106838): the point (X, Y), in the galaxy's steps, brought into view by just enough (fitView's note)
function bringIn(v, G, m, X, Y) {
  const P = mapProps(G, v, m);
  const into = (A, c) => {
    let lo = Math.round(A.pos); const hi = Math.min(lo + A.vis - 1, A.N - 1);
    if (lo < c) { if (hi <= c) lo += c - hi + 1; } else lo = c - 1;
    lo = Math.max(0, Math.min(A.N - A.vis, lo));
    return A.o0 - lo * A.z;
  };
  v.ox = into(P.x, X); v.oy = into(P.y, Y);
}
// a player's budget slots as the program holds them, each its star (Savings -2, Technology -1): the order js/gamefile20.js writes
function slotStars(G, p) {
  const order = p.slots20 && p.slots20.length ? p.slots20 : (p.colOrder || []).slice(0, -1).concat(['sav', 'tech']).concat((p.colOrder || []).slice(-1));
  return order.map(k => k === 'sav' ? -2 : k === 'tech' ? -1 : G.stars[k] && G.stars[k].owner === p.id ? k : null).filter(k => k != null);
}
// Opening a game file (FUN_00108b12, after FUN_0010901a has selected the first slot's colony and brought it in) brings one more star into
// view, the slot the version names (both read the slots in memory, from +0xef2, 0x30 bytes each, the star at +0x2c):
// - the German 2.0 slot 2's (+0xf7e @108a16), the first colony's, so nothing moves;
// - the English 2.1 the slot numbered by the selected STAR (@108c28: the star at +0x38 times 0x30), a slip that reads Savings (-2) when
//   the colony is star 0 and Technology (-1) when it is star 1; FUN_00106924 then takes star -2's coordinates from the galaxy's words 0
//   and 2 (its version, 0x200, and its number of stars) and star -1's from words 0x22 and 0x24 (the 11th and 12th home stars). Seen on
//   the emulator, 25 Dec 2026: CLSF's Rover (Alderan, star 0) opened with the map at its far corner on both axes, every pixel as here;
//   DEMARS 2010's Pilot (Gedi, star 1) at Gedi, (10, 11) being in view already. A star number past the slots in use reads what lies
//   beyond them, which isn't known: nothing more is moved then.
// The turn opens the file again by FUN_00108df2 alone, so after a turn only the selected star is brought in (T.afterTurn).
function openedJump() {
  const a = api(); if (!a || !a.G) return;
  const G = a.G, p = G.players[a.ME != null ? a.ME : G.cur || 0], v = a.UI.view, m = a.map();
  if (!p || (G.opts && G.opts.modern) || !m.w) return;
  const sl = slotStars(G, p), k = v20() ? 2 : a.UI.sel;
  if (k == null || k < 0 || k >= sl.length) return;
  const t = sl[k];
  let X, Y;
  if (t >= 0) { X = Math.round(G.stars[t].x * LY); Y = Math.round(G.stars[t].y * LY); }
  else if (t === -2) { X = 0x200; Y = G.stars.length; }
  else {
    const homes = (i) => G.homes20 && G.homes20[i] != null ? G.homes20[i] : G.players[i] ? G.players[i].homeStar : i; // (as js/gamefile20.js writes them)
    X = homes(10); Y = homes(11);
  }
  bringIn(v, G, m, X, Y); a.draw();
}
function afterTurnJump(go) {
  const a = api();
  if (a && a.G && !(a.G.opts && a.G.opts.modern) && a.UI.sel != null && a.G.stars[a.UI.sel] && a.map().w) {
    const s = a.G.stars[a.UI.sel]; bringIn(a.UI.view, a.G, a.map(), Math.round(s.x * LY), Math.round(s.y * LY)); a.draw();
  }
  go();
}

// ---------- the reports: the card, and the Nachrichten window ----------
const NEWSKEY = 'ho5.amiga.news';
let newsSize = null; // (the size the window was dragged to, for this page)
let newsFresh = false; // (the Reports window not drawn again since it opened: FUN_0010ec18's first report a row lower)
// (open unless closed; on a phone, where it would hide the small map, closed unless opened)
const newsOpen = () => { const v = LS.get(NEWSKEY); return v == null ? !PX.phone : v !== '0'; };
// The first two reports credit the version: the Amiga's own (texte.pff,
// strings 569 and 570, as the Amiga game writes them for a new player), in
// place of the ruleset's (DOS 2.0: "Spaceward Ho! Version 2.0.1 von Peter
// Commons."), as each skin's title credit follows the skin.
function amigaSay(G, m) {
  const t = m && m.text;
  if (typeof t === 'string' && /^Spaceward Ho!.* by Peter Commons\.$/.test(t)) return w('credit1');
  if (t === 'Artwork by Howard Vives.') return w('credit2');
  if (typeof t === 'string') {
    // the exploring report (600): the temperature as the program writes it (amigaC)
    const x = /^You have explored (.+)\. Gravity: (\d+\.\d\d)G\. Temp: (-?\d+\.\d)°F\. Metal: ([\d,]+)\.$/.exec(t);
    if (x) {
      const F = HO.tokenTenths(x[3]) / 10; // (T, the message's tenths of a degree Fahrenheit, as the program has it)
      if (lang() === 'en') return `You have explored ${x[1]}. Gravity: ${x[2]}G. Temp: ${temp(F)}. Metal: ${x[4]}.`;
      const out = HO.say(G, t);
      if (lang() === 'de') { const d = /^Sie haben (.+) erforscht\. .*Metall: (.+)\.$/.exec(out); if (d) return `Sie haben ${d[1]} erforscht. Schwerkraft: ${x[2]}G. Temp: ${temp(F)}. Metall: ${d[2]}.`; }
      if (lang() === 'fr' || lang() === 'es') return out.replace(/-?[\d.,]+°[CF]/, temp(F));
      // (Turkish says iOS's "72°", the Amiga's own °C when °C is chosen; HO.say has already made the unit the choice)
      if (pref()) return out.replace(/-?[\d.,]+°[CF]?/, temp(F));
      return out;
    }
  }
  return HO.say(G, m.text);
}
// The reports the Amiga words differently from DOS 2.0, in German and in English, are the amiga ruleset's (js/rules-amiga.js
// reword, 22 Dec 2026), so HO.say gives them in every skin; with another ruleset the reports are that ruleset's.
function afterMsg(box, ctx) {
  const card = box.querySelector('.card'), clock = box.querySelector('.clock');
  const m = ctx.inbox && ctx.inbox[ctx.idx];
  if (card && m) {
    const p = card.querySelector('.mtext p'), t = amigaSay(ctx.G, m); if (p && t !== HO.say(ctx.G, m.text)) p.textContent = t;
    // the card wraps as the program's does (FUN_0010f44c -> FUN_0011056a): from Height / 2 + 16 to Width - 3 of its window, which is
    // 185 x 78 (ks204 shot 162) and doesn't grow: 127 pixels
    if (p) { p.classList.add('am-wrapped'); amWrap(p, 185 - 3 - (78 >> 1) - 16, 6); }
  }
  box.classList.toggle('am-cardbox', !!card && !clock);
  box.classList.toggle('am-clockbox', !!clock);
  if (card && !card.classList.contains('end') && !card.classList.contains('waiting') && ctx.idx < ctx.inbox.length - 1) {
    const t = card.querySelector('.mtext'); if (t) t.append(el('div', { class: 'am-more' }, w('more')));
  }
  if (clock) {
    const im = clock.querySelector('img');
    const want = TH().endTurnPic;
    if (im && api().A.img[want]) im.src = api().A.img[want];
    // (drawn before the pictures have loaded, as when a game opens with no card, the 2.1's way with a file the 2.0 saved: the page's own
    // clock face, so the Amiga's picture is put in once it has come)
    if (!im) { let n = 0; const put = () => { if (!clock.isConnected) return; const s = api().A.img[TH().endTurnPic]; if (!s) { if (++n < 50) setTimeout(put, 100); return; }
      clock.classList.add('pic'); clock.textContent = ''; clock.append(el('img', { src: s, alt: '' })); }; put(); }
    clock.setAttribute('aria-label', w('endTurn'));
  }
  // (2.1, Jake's captures: the Reports window, when open, lists the turn's reports from the start, in front of the card, which still
  // steps through them with its "--more--" (ks204 shot 161: the card's corner under the window); closed, the card alone (shot 162))
  const listing = !!card && !card.classList.contains('end') && !card.classList.contains('waiting');
  // (an Amiga with a file whose year it doesn't find: its list's first two reports alone, js/gamefile20.js noYear21; the 2.0 too, 25 Dec 2026)
  const me = api().me && api().me(), ny = clock && me && me.noYear21 === ctx.G.year && !ctx.inbox.length && (me.reportLog || []).length ? me.reportLog.slice(0, 2) : null;
  renderNews(ny || (clock || listing ? ctx.inbox : null), !!ny);
}
function newsIcon(m) {
  const a = api(), G = a.G;
  let icon = m.icon;
  const T = TH();
  if (T.messageLook) { const t = T.messageLook(m, { icon, sound: m.sound }, { G, ME: a.ME, starLook: a.starLook }); if (t) icon = t.icon; }
  return icon && a.A.img[icon] ? icon : P + 'i' + (a.me().female ? 1500 : 1000);
}
let newsYear = null; // (the year the Reports list was last drawn in)
// (and the English 2.1, once a turn has set the list to the new year, sets the text a row higher, as the German 2.0 always does: D31's
// turn to 2040 on the emulator, 24 Dec 2026, the remake's rows matching pixel for pixel a row up. Jake's own capture in play, ks204
// shot 161, has them lower: open. A new game's opening keeps them lower: MEGALOMARS 2000 on the emulator, 23 Dec 2026)
let newsHigh = false, newsGame = null;
function renderNews(inbox, alone) {
  const wrap = document.getElementById('mapwrap'); if (!wrap) return;
  let win = document.getElementById('am-news');
  const show = !!(inbox && inbox.length && newsOpen() && game());
  if (!show) { if (win) win.remove(); return; }
  const a = api(), G = a.G;
  if (!win) newsFresh = true;
  // (the whole list, the past years' reports first, as both programs keep it (the rules' reportHistory, the file's own on opening), scrolled
  // to the year's first: the German 2.0 opened DEMARS 2030 with its credits, reports 0 and 1, above "Sie befinden sich nun im Jahre 2030."
  // and its knob at the track's end, on the emulator 24 Dec 2026; FUN_0010e95a for where it starts)
  // (a new year scrolls it to the year's first again, as the window's first opening does: the English 2.1 after D31's turn to 2040 showed
  // "updated to the year 2040" at its top, not the credits it had opened with, on the emulator 24 Dec 2026)
  if (newsGame !== G) { newsGame = G; newsYear = null; newsHigh = false; } // (another game, or the same opened again: as at an opening)
  const turned = newsYear !== G.year; if (turned && newsYear != null) newsHigh = true; newsYear = G.year;
  const old = !alone && HO.rules(G).reportHistory && a.me() ? (a.me().reportLog || []) : [], keep = !turned && win && win.querySelector('.am-nlist') ? win.querySelector('.am-nlist').scrollTop : null;
  // (the German 2.0 sets each report's text a row higher in its row than the English 2.1: 159 and 209 for rows 50 apart, the pictures in
  // the same place, DEMARS 2030 on the emulator 24 Dec 2026: .am-de)
  // (and the 2.1's list of a file whose year it didn't find, German and English alike, D31 on the emulator 24 Dec 2026: all three seen
  // so at a game's opening; the English 2.1's lower rows are Jake's captures in play, which the 2.0 hasn't been seen in)
  const list = el('div', { class: 'am-nlist' + (v20() || alone || newsHigh ? ' am-de' : '') });
  list.addEventListener('scroll', () => { if (list._own) { list._own = false; return; } if (newsFresh) { newsFresh = false; const r = list.querySelector('.am-tx0'); if (r) r.classList.remove('am-tx0'); } }, { passive: true });
  for (const m of old.concat(inbox)) {
    // (until the list is drawn again, scrolled, sized or zoomed, the window's first report is placed by the window's own font's baseline,
    // a row lower: .am-tx0 in the style)
    list.append(el('div', { class: 'am-nrow' + (newsFresh && m === inbox[0] ? ' am-tx0' : ''), role: 'button', tabindex: 0, onclick: () => {
      if (m.battle) { a.openBattle(m.battle); return; }
      if (m.star != null) { a.UI.sel = m.star; a.centerOn(m.star); a.renderPanel(); a.draw(); }
    } }, img(newsIcon(m), 'am-nicon'), el('p', null, amigaSay(G, m))));
  }
  const body = el('div', { class: 'am-nwrap' }, list, scroller(list, true));
  const nw = screenWin('am-news', w('news'), {
    size: { get: () => newsSize, set: (wh) => { newsSize = wh; newsFresh = false; for (const r of document.querySelectorAll('#am-news .am-tx0')) r.classList.remove('am-tx0'); } },
    // (closing it leaves Technik Ausgaben active: Intuition's choice, the German 2.0 calls no ActivateWindow (its three jsr -0x1c2
    // are Exec's CloseDevice). Seen in the German 2.0 and the English 2.1, DEMARS 2030 on the emulator, 24 Dec 2026, with Technik
    // Ausgaben open; not seen with it closed)
    close: () => { LS.set(NEWSKEY, '0'); renderNews(null); if (activeWin === 'am-news') setActiveWin(document.getElementById('am-tech') ? 'am-tech' : null); },
    zoom: () => { const n = document.getElementById('am-news'); if (n) { newsFresh = false; for (const r of n.querySelectorAll('.am-tx0')) r.classList.remove('am-tx0'); n.classList.toggle('zoomed'); newsWrap(n); } },
    depth: () => { LS.set(NEWSKEY, '0'); renderNews(null); },
  }, body);
  if (win && win.classList.contains('zoomed')) nw.classList.add('zoomed');
  if (win) win.replaceWith(nw); else wrap.append(nw);
  newsWrap(nw);
  // The program's list goes by whole reports (FUN_001208a4: the visible count is the list's box height / 50, rounded down; FUN_0012092e
  // puts the first shown at most total - visible): so it can stop with the last reports above the window's foot, and opens at the year's
  // first (FUN_0010e95a) as far as that allows. A spacer under the last row lets the remake's list go as far.
  const sc = () => {
    const V = amUnits(list).V || 1, rowH = 50 * V, rows = old.length + inbox.length, vis = Math.max(1, Math.floor(list.clientHeight / V / 50 + 1e-6));
    let sp = list.querySelector('.am-nspace'); if (!sp) { sp = el('div', { class: 'am-nspace', 'aria-hidden': 'true' }); list.append(sp); }
    sp.style.height = rows > vis ? Math.max(0, list.clientHeight - vis * rowH) + 'px' : '0px';
    const to = keep != null ? keep : Math.min(old.length, Math.max(0, rows - vis)) * rowH;
    // (a window opened further down is drawn there again, which ends the fresh window's first-row offset, .am-tx0: the 2.0 opened DEMARS
    // 2030 at its report 6, each report's text a row above its picture, the first as the rest, on the emulator 24 Dec 2026)
    if (keep == null && to > 0) { newsFresh = false; for (const r of list.querySelectorAll('.am-tx0')) r.classList.remove('am-tx0'); }
    if (Math.abs(list.scrollTop - to) >= 1) { list._own = true; list.scrollTop = to; } // (the skin's own scroll keeps the fresh window's first row: _own)
  };
  sc(); requestAnimationFrame(sc);
}
// Each row's report wrapped as the program wraps it (FUN_0010ec18 -> FUN_0011056a): the row is the window's inside, from BorderLeft + 1
// to Width - BorderRight - 2 (FUN_0010ea46), the text from 38 pixels into it; the borders 4 and 18 (the sizing gadget's), measured on
// the emulator (Reports 240 wide: text box 177). So the box is the window's width less 63, as the window is now (it can be sized).
// the skin's Amiga pixel inside an element, across (--u) and down (--v)
function amUnits(host) {
  const unit = el('span', { style: 'position:absolute;visibility:hidden;width:calc(100 * var(--u));height:calc(100 * var(--v))' }); host.append(unit);
  const r = unit.getBoundingClientRect(); unit.remove(); return { U: r.width / 100, V: r.height / 100 };
}
function newsWrap(nw) {
  const ps = nw ? [...nw.querySelectorAll('.am-nrow p')] : []; if (!ps.length) return;
  const U = amUnits(nw).U; if (!U) return;
  const box = Math.round(nw.getBoundingClientRect().width / U) - 63;
  for (const p of ps) amWrap(p, box, 6);
}
function toggleNews() {
  LS.set(NEWSKEY, newsOpen() ? '0' : '1');
  const a = api(); if (a && a.G) a.renderMsg();
}

// ---------- windows ----------
// an Amiga window: the classic modal (scrim, .win, .wtitle, .wbody) with
// the Amiga's own body; cls names its layout in style.css
function amWin(title, body, cls, opts) {
  const a = api();
  const win = a.modal(title, body, Object.assign({ cls: 'am-win ' + cls }, opts || {}));
  requestAnimationFrame(() => { pinLabels(win); dotPhase(win); });
  return win;
}
// The dotted ring's checker is the window's: red where the ring's corner, counted from the window's, has x + y odd (the 2.0's
// Schließen question at 297,94 and the 2.1's About at 239,158 red there; the 2.1's Close question at 281,81 white: the emulator,
// 22 and 25 Dec 2026), so a ring at an even place starts a cell over.
function dotPhase(win) {
  const box = win && win.isConnected && (win.classList.contains('win') ? win : win.closest('.win'));
  if (!box) return;
  const U = amUnits(box); if (!U.U || !U.V) return;
  const o = box.getBoundingClientRect();
  for (const b of box.querySelectorAll('.am-btn.am-dotted')) {
    const r = b.getBoundingClientRect(), x = Math.round((r.left - o.left) / U.U) - 2, y = Math.round((r.top - o.top) / U.V) - 1;
    b.classList.toggle('am-dot-even', (x + y) % 2 === 0);
  }
}
// A button's words on whole pixels: Intuition puts a gadget's text at (width - its length) / 2, rounded down, where the
// browser's centring puts an odd difference on a half pixel and blurs it (the 2.1's Group Ships on the emulator, 22 Dec 2026:
// "Ok, ok" and "Single" a pixel left of the remake's half-pixel centre, 25 Dec 2026).
function pinLabels(root) {
  if (!root || !root.isConnected) return;
  for (const b of root.querySelectorAll('button.am-btn')) {
    if (b.children.length || !b.textContent.trim() || b.dataset.amPinned) continue;
    const U = amUnits(b).U; if (!U) continue;
    const r = document.createRange(); r.selectNodeContents(b);
    const tw = Math.round(r.getBoundingClientRect().width / U), W = Math.round(b.getBoundingClientRect().width / U);
    if (!tw || !W || tw >= W) continue;
    // (a cycle gadget's words are centred in the room right of its mark, which the stylesheet gives as its left padding, and a row higher
    // than the browser's middle: Konstruktion's class in both versions on the emulator, 25 Dec 2026)
    const cyc = b.classList.contains('am-ccycle'), pl = cyc ? Math.round(parseFloat(getComputedStyle(b).paddingLeft) / U) : 0;
    if (cyc) { b.style.setProperty('text-align', 'left'); b.style.setProperty('padding', `0 0 calc(2 * var(--v)) calc(${pl + Math.floor((W - pl - tw) / 2)} * var(--u))`, 'important'); b.dataset.amPinned = '1'; continue; }
    b.style.textAlign = 'left'; b.style.paddingLeft = `calc(${Math.floor((W - tw) / 2)} * var(--u))`; b.style.paddingRight = '0';
    b.dataset.amPinned = '1';
  }
}
// (a label of nine letters or more, the patch's German "Abbrechen" for the Amiga's "Abbruch", gets the wider button its window gives it: am-long)
const btn = (label, fn, cls) => el('button', { type: 'button', class: 'am-btn' + (String(label).length > 8 ? ' am-long' : '') + (cls ? ' ' + cls : ''), onclick: fn }, label);
const frame = (cls, ...kids) => el('div', { class: 'am-frame ' + (cls || '') }, ...kids);
function shipCanvas(d, owner) {
  const a = api(), c = a.shipPic(d, owner);
  if (!c) return el('span', { class: 'am-noimg' });
  let src = c.src;
  if (c.toDataURL) { try { src = c.toDataURL(); } catch (e) { // (a canvas the browser counts as tainted: shown as a copy of itself, as the classic skin's canvasPic)
    const k = el('canvas', { class: 'am-ship', 'aria-hidden': 'true' }); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; } }
  return el('img', { class: 'am-ship', alt: '', src, draggable: 'false' });
}

// A ship's picture as Aufteilen der Schiffe draws it: from the small parts (40 x 40, the DOS skin's big parts' numbers + 500:
// engines 12600 + Range + Speed - 8, hulls 12699 + Shields, the colony pod 12750, the special ships 12751-12756, noses
// 12849 + Weapons, satellites 12900 + Weapons), side by side at their own size, centred in a black box of 120 x 40 (the
// emulator, 25 Dec 2026: a satellite of Weapons 3, d12903, at (94, 100) in the box at (54, 100), every pixel). A type the
// small set has no parts for (Tanker, Dreadnought, Biological) falls back to its big picture at half size.
function smallShip(d, owner) {
  const a = api(), IMG = a.IMG || {}, box = el('div', { class: 'am-sbox' });
  const pic = (n) => IMG[P + 'd' + (12600 + n)], cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let parts = null;
  if (d.type === 'satellite') parts = [pic(301 + cl(d.W - 1, 0, 25))];
  else if (['scout', 'fighter', 'decoy', 'colony'].includes(d.type)) {
    if (d.type !== 'colony' && d.W === 12 && d.S === 12 && d.R > 8 && d.R < 12) parts = [pic(151), pic(152), pic(153)];
    else if (d.type !== 'colony' && d.W === 15 && d.S === 15 && d.R > 11 && d.R < 15) parts = [pic(154), pic(155), pic(156)];
    else parts = [pic(cl(d.R + d.V - 8, 0, 23)), d.type === 'colony' ? pic(150) : pic(99 + cl(d.S - 1, 0, 25)), pic(250 + cl(d.W - 1, 0, 29))];
  }
  if (parts && parts.every(im => im && im.width)) {
    const c = el('canvas', { class: 'am-ship', 'aria-hidden': 'true' }); c.width = parts.length * 40; c.height = 40;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    parts.forEach((im, k) => x.drawImage(im, k * 40, 0));
    c.style.cssText = `left: calc(${(120 - c.width) / 2} * var(--u)); top: 0; width: calc(${c.width} * var(--u)); height: calc(40 * var(--v))`;
    box.append(c);
    return box;
  }
  const big = a.shipPic(d, owner);
  if (!big) return box;
  const im = shipCanvas(d, owner), w = big.width / 2, h = big.height / 2;
  im.style.cssText = `left: calc(${Math.floor((120 - w) / 2)} * var(--u)); top: calc(${Math.floor((40 - h) / 2)} * var(--v)); width: calc(${w} * var(--u)); height: calc(${h} * var(--v))`;
  box.append(im);
  return box;
}

// Schiffsbau (13.png; ho! FUN_00120e12, table data+0x2afa, the one for a
// screen 256 to 399 lines high): the colony's orders. The big picture is the
// ship being built (the first order's type), its cost ("[P]" with the
// prototype) and how much of it is paid; "Auf Warteliste" shows the orders,
// a slot each (type and count), two on this screen. A click on a type
// (FUN_00121612) adds one ship to the first slot of that type, or fills the
// first empty slot, or beeps; a click on a slot (FUN_001216f4) takes one
// ship off it, and its last ship takes the order away (the first order's
// part-payment with it); the big picture takes no clicks. Ok keeps the
// orders, Abbruch takes back this window's. The classic window (the
// designer) opens from "Neuer Typ…".
function openShipyard(sid) {
  const a = api(), G = a.G, ME = a.ME, p = a.me(), s = G.stars[sid];
  if (!HO.feature(G, 'buildQueue') || G.over) return false;
  const before = JSON.stringify(s.queue || []), yard0 = s.yard, yardDid0 = s.yardDid;
  const slots = Math.min(2, HO.rules(G).queueSlots || 3); // the Amiga's two slots on a 256-line screen
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => HO.canBuildType(G, p, t));
  let sel = null;
  const body = el('div', { class: 'am-yard' });
  const render = () => {
    const q = s.queue || [];
    const first = q[0] && HO.getDesign(G, ME, q[0].did);
    const pr = first ? HO.rules(G).yardProgress(G, p, s) : null;
    const cost = first ? HO.shipCostNow(G, p, first) : null;
    const left = el('div', { class: 'am-yleft' },
      el('div', { class: 'am-ytitle' }, w('queueAt', s.name)),
      el('div', { class: 'am-ybig', title: first ? first.name : '' }, first ? shipCanvas(first) : ''),
      el('div', { class: 'am-ycost' }, el('span', null, cost ? `${cash(cost.money)}${cost.proto ? ' [P]' : ''}` : ''), el('span', null, pr ? w('done', pr.pct) : '')),
      el('div', { class: 'am-ywait' }, el('span', { class: 'am-ywl' }, w('waiting')),
        el('div', { class: 'am-yslots' }, ...Array.from({ length: slots }, (_, i) => {
          // slot i is order i
          const it = q[i], d = it && HO.getDesign(G, ME, it.did), cap = d ? `${countWord(it.n)} ${d.name} (${d.W}/${d.S}) ${className(d.type)}` : '';
          return el('div', { class: 'am-yslot', role: 'button', tabindex: 0, onclick: () => { if (it) { HO.unqueueShip(G, ME, sid, i); render(); a.renderPanel(); } else a.beep(); } },
            d ? shipCanvas(d) : '', d ? el('div', { class: 'am-ycap ' + capFont(cap, 120) }, cap) : '');
        }))),
      // (the remake's own hint, not the Amiga's: only with Modern conveniences)
      (s.ship || 0) > 0 || !q.length || !G.opts.modern ? null : el('p', { class: 'am-ynote' }, w('noShip')));
    const listBox = el('div', { class: 'am-ytypes' });
    // newest first (FUN_0012144c: row i is design (count - scroll - i - 1)), each drawn from the small parts as Aufteilen draws them
    // (FUN_001214e2 calls the parts routine FUN_001184d4 with size 1: 40 x 40 parts, the plain ones, engine at the left)
    for (const d of p.designs.filter(x => !x.scrapped && types.includes(x.type)).reverse()) {
      const cap = `${d.name} (${d.W}/${d.S}) ${className(d.type)}`;
      listBox.append(el('div', { class: 'am-ytype' + (sel === d.id ? ' sel' : '') /* (a type marked to be scrapped is drawn as any other: FUN_001214e2 reads no +0x26) */, role: 'button', tabindex: 0,
        onclick: () => {
          sel = d.id;
          const q = s.queue || [], open = q.slice(0, slots).some(x => x.did === d.id) || q.length < slots;
          // (FUN_00121612 doesn't look at the scrap mark: rs.queueMarked)
          if ((!d.scrap301 || HO.rules(G).queueMarked) && open && HO.queueShips(G, ME, sid, d.id, 1)) a.Sound.play(7006); else a.beep();
          render(); a.renderPanel(); a.draw();
        } }, smallShip(d), el('div', { class: 'am-ycap ' + capFont(cap, 120) }, cap)));
    }
    const right = el('div', { class: 'am-yright' }, el('div', { class: 'am-ytitle' }, w('types')),
      el('div', { class: 'am-ylist' }, listBox, scroller(listBox, true)));
    const btns = el('div', { class: 'am-ybtns' },
      // ("New type…" is the remake's, a modern convenience: the program's table, 2020a6, has Ok and Cancel only, and Construction opens
      // from Ships > New type; the emulator, 22 Dec 2026. Cancel is the default, flag 0x80000000: the red ring)
      G.opts.modern ? btn(w('newType'), () => { a.closeModal(); if (!openConstruction(() => openShipyard(sid))) a.classic('build', a.openBuild, sid); }, 'am-small') : el('span', { hidden: 'hidden' }),
      btn(w('ok'), () => { a.closeModal(); }),
      btn(w('cancel'), () => { s.queue = JSON.parse(before); s.yard = yard0; s.yardDid = yardDid0; a.closeModal(); a.renderPanel(); a.draw(); }, 'am-default'));
    const keepTop = listBox.scrollTop;
    body.replaceChildren(left, right, btns);
    listBox.scrollTop = keepTop;
  };
  render();
  amWin(w('build'), body, 'am-wyard', { onClose: () => { a.save(); a.renderPanel(); } });
  return true;
}

// Typen Manager (21.png): the player's types; the chosen one's picture,
// figures, how many were built and how many there are; "Typ verschrotten"
// scraps it (or marks it, where the ruleset marks: rs.flagScrapDesign);
// "Name" renames it.
function openTypes() {
  const a = api(), G = a.G, ME = a.ME, p = a.me();
  // newest first and drawn from the small parts, as Schiffsbau's (FUN_0012255c lists them with the same FUN_0012144c, two shown), the top
  // one chosen at the start (FUN_00121ff0 on the first row); the 2.1's full-22dec/types.png: Dragon (the fighter) over Root
  const live = () => p.designs.filter(d => !d.scrapped).reverse();
  if (!live().length) return false;
  let cur = live()[0].id;
  const count = () => { const c = {}; for (const f of G.fleets) if (f.owner === ME) for (const k in f.ships) c[k] = (c[k] || 0) + f.ships[k]; return c; };
  const body = el('div', { class: 'am-types' });
  const render = () => {
    const ds = live(); if (!ds.some(d => d.id === cur)) cur = ds.length ? ds[0].id : null;
    const d = ds.find(x => x.id === cur), n = count();
    const listBox = el('div', { class: 'am-tlist' }, ...ds.map(x => el('div', { class: 'am-ytype' + (x.id === cur ? ' sel' : ''), role: 'button', tabindex: 0,
      onclick: () => { cur = x.id; render(); } }, smallShip(x), el('div', { class: 'am-ycap ' + capFont(`${x.name} (${x.W}/${x.S}) ${className(x.type)}`, 120) }, `${x.name} (${x.W}/${x.S}) ${className(x.type)}`))));
    const c = d ? HO.designCost(G, d) : null;
    const fig = (k, v) => [el('span', null, k), el('span', null, v)];
    const marks = !!HO.rules(G).flagScrapDesign;
    body.replaceChildren(
      el('div', { class: 'am-tleft' }, frame('am-tlistf', listBox, scroller(listBox, true)),
        frame('am-tcount', el('div', null, w('built'), el('span', null, String(d ? (d.built || 0) : 0))), el('div', null, w('exist'), el('span', null, String(d ? (n[d.id] || 0) : 0))))), // (the label, strings 663 and 664, and the number apart, in its column: capture 66)
      el('div', { class: 'am-tright' },
        el('div', { class: 'am-tbig' }, d ? shipCanvas(d) : ''),
        frame('am-tfigs', ...(d ? [...fig(w('name'), d.name), ...fig(w('weite'), d.type === 'satellite' ? '0' : String(d.R)),
          ...fig(w('cls'), className(d.type)), ...fig(w('tempo'), String(d.V)),
          ...fig(w('devCost'), cash(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0))), ...fig(w('waffen'), String(d.W)),
          ...fig(w('prodCost'), cash(c.money)), ...fig(w('shields2'), String(d.S)),
          ...fig(w('metal'), num(c.metal)), ...fig(w('miniC'), String(d.M))] : []))),
      el('label', { class: 'am-radio am-tscrap' }, el('input', { type: 'checkbox', checked: d && d.scrap301 ? 'checked' : false, disabled: !d || G.over, onchange: (e) => {
        if (!d) return;
        // the Amiga's is a toggle that marks the type for the end of the turn
        // (FUN_00122412 sets the design's +0x26), as DOS 2.0's; a ruleset that
        // scraps a type when ordered asks first, as that can't be taken back
        if (marks) { HO.rules(G).flagScrapDesign(G, p, d, 'command'); a.save(); render(); a.renderPanel(); return; }
        e.target.checked = false;
        a.confirmBox(w('scrapAsk', d.name, n[d.id] || 0), () => {
          const m = HO.scrapDesign(G, ME, d.id); a.Sound.play(7003); a.toast(`${d.name}: ${num(m)} ${w('metalWord')}`);
          if (a.UI.selFleet != null && !G.fleets.some(f => f.id === a.UI.selFleet)) a.UI.selFleet = null;
          a.renderPanel(); a.draw(); a.save(); openTypes();
        });
      } }), el('span', null, w('scrapType'))),
      el('div', { class: 'am-tbtns' }, btn(w('ok'), () => a.closeModal()), btn(w('nameBtn'), () => d && renameType(d, render), 'am-default')));
  };
  render();
  amWin(w('typeMgr'), body, 'am-wtypes', { onClose: () => a.save() });
  return true;
}
// Battle Report / Kampfbericht (Jake's captures 097-129 and 146 of the English 2.1; FUN_0011ef16 draws it, the window table at 201ed0 for
// a screen of 256 to 399 lines: 440 x 245, "Skip Battle" (string 639) 60 x 20). Measured inside the window (440 x 235 under the title):
// your face at 25 and the other side's at 300 (32 x 32, their names 32 on), "of %s (%ld)" (631) in the middle at the top; under each
// face a column of rows 52 apart from 34, the defender's planet first with its population under it, then each group of ships, the picture
// 120 x 40 and its caption ("2 Killer (2/2) Fighter", or "1 Viking (1/1) Scout destroyed", 629, the picture darkened, once a group is
// gone); "Turn %ld" (632) at the bottom middle. A shot is a yellow bolt from the shooter to the target and a spark where it hits; a ship
// that dies is covered by yellow rings. At the end "Congratulations! / You won!" (633-634) or "Unfortunately / You lost the battle."
// (635-636) with the big cowboy (d3510), a side with nothing left has its face crossed out, and the button reads "Ok, ok". A battle
// you saw nothing of: "You got no information..." / "You were destroyed immediately" (638, 637). The ships and their order are the
// ruleset's battle (b.rounds), played as the DOS skin's battleDos plays them.
function battleAmiga(b, k) {
  const a = api(), G = a.G, H = HO, rs = H.rules(G), ME = a.ME, IMG = a.IMG;
  // (the pace, the program's: after each shot Delay(the Battle Speed setting) in 50ths of a second, @11edc4, 16 at first; the bolt five strokes,
  // each followed by Delay(prefs +0x50), 1, @120302-12030a. It waited 30 60ths a shot and drew the bolt in 8 strokes of 2 60ths until 26 Dec 2026, Crossover 62)
  const VB = k.verBattle(), TICK = 1000 / 60, DTICK = 1000 / 50, setting = Math.max(1, Math.round(16 * VB.f)); // (under the Amiga's rules VB.f is the setting over 16; another version's: its own over its default)
  const alive = b.start.map(() => true), hurt = []; let seq = 0, pop = b.pop0;
  const P0 = rs.battlePanel(G, b, { alive, hurt, pop, over: false, won: false }, ME);
  const fAlive = b.start.map(() => true); let fPop = b.pop0;
  for (const r of b.rounds) for (const ev of r) if (ev.k && !ev.p) fAlive[ev.ti] = false;
  if (b.popR && b.popR.length) fPop = b.popR[b.popR.length - 1];
  const viewer = b.sides.includes(ME) ? ME : b.sides[0], foe = (o) => o !== viewer && !H.isAllied(G, o, viewer);
  const liveF = (pred) => b.start.some((u, i) => fAlive[i] && pred(u.o));
  const won = (liveF(o => !foe(o)) || (b.planetOwner >= 0 && !foe(b.planetOwner) && fPop > 0.0005)) && !liveF(foe) && !(b.planetOwner >= 0 && foe(b.planetOwner) && fPop > 0.0005);
  let sides;
  if (b.grp) sides = b.grp.map(L => L.map(x => (x === -1 ? { planet: true, units: [] } : { units: x })));
  else { sides = [[], []]; P0.cols.forEach((c, ci) => c.forEach(r => sides[ci].push({ planet: r.planet, units: r.units }))); }
  const ownerOf = (L) => { const x = L.find(y => !y.planet && y.units.length); return x ? b.start[x.units[0]].o : b.planetOwner; };
  // (yours on the left: the program puts the player it shows the battle to at 25, the other at 300)
  if (ownerOf(sides[0]) !== viewer && ownerOf(sides[1]) === viewer) sides.reverse();
  const owners = [viewer, b.sides.find(o => o !== viewer)];
  const cols = sides.map((L, ci) => L.slice().sort((p, q) => (q.planet ? 1 : 0) - (p.planet ? 1 : 0)).map((x, row) => Object.assign(x, { o: x.planet ? b.planetOwner : b.start[x.units[0]] ? b.start[x.units[0]].o : -1, ci, row, n0: x.units.length })));
  const where = new Map(), planetAt = {};
  cols.forEach(L => L.forEach(x => { x.units.forEach(i => where.set(i, x)); if (x.planet) planetAt[x.o] = x; }));
  const hidden = [0, 1].map(ci => !won && b.rounds.length === 1 && owners[ci] !== ME && !(owners[ci] != null && H.isAllied(G, owners[ci], ME)));
  const W = 440, Hh = 235, FX = [25, 300], COLX = [23, 300], ROW0 = 34, PIT = 52;
  const c = el('canvas', { class: 'am-bcv', width: W, height: Hh, role: 'img', 'aria-label': w('battleRep') });
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.textBaseline = 'top';
  // (the program hears Skip Battle only between shots: a click while a bolt or the rings are drawn is lost, Jake 22 Nov 2026;
  // the patch's amigaSkipBattle takes it whenever it comes)
  let stop = false, skip = false, done = false, busy = false;
  const button = btn(w('skipBattle'), () => { if (done) a.closeModal(); else if (!busy || HO.fixed(G, 'amigaSkipBattle')) skip = true; });
  const body = el('div', { class: 'am-battle' }, c, button);
  amWin(w('battleRep'), body, 'am-wbattle', { onClose: () => { stop = true; } });
  // Its keys (FUN_0011dc2a, asked between shots, @11e08e and @11e8b0, and on the finished window, @11e59c, after the button reads "Ok, ok" (string 2), until a time runs out: rs.okAfter, the page's clock):
  // a click on the button, or a RAWKEY 0x44 (Return) or 0x43 (Enter on the keypad): Skip, then Ok, ok. Escape (0x45) and Space do nothing, and the page's
  // own Escape shut the window in the middle of the battle (Crossover 65, read 30 Dec 2026). Once it is over, Escape closes it, as every window of the page.
  // With modern conveniences (Crossover 66): Escape and Space skip too, and Space, Return or a tap anywhere on the battle closes the finished one; nothing
  // counts in the half second after the result comes, and a held key counts once.
  let doneAt = 0;
  const easy = () => !!(a.modern && a.modern()), late = () => !done || performance.now() - doneAt >= 500;
  const keys = (e) => {
    if (!body.isConnected) { removeEventListener('keydown', keys, true); return; }
    const top = [...document.querySelectorAll('.scrim')].pop(); if (!top || !top.contains(body) || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const ret = e.key === 'Enter', esc = e.key === 'Escape', sp = e.key === ' '; if (!ret && !esc && !sp) return;
    if (esc && done) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat || !(ret || easy()) || easy() && !late()) return;
    button.click();
  };
  addEventListener('keydown', keys, true);
  c.addEventListener('click', () => { if (easy() && late()) button.click(); });
  const FONT = { f11: '16px HoFont11, sans-serif', f9: '16px HoFont9, sans-serif', fc9: '16px HoCond9, sans-serif' };
  const text = (t, h, v, f, center) => { x.font = FONT[f || 'f11']; x.fillStyle = '#fff'; x.textAlign = center ? 'center' : 'left'; x.fillText(t, h, v); };
  let seed = (b.id | 0) * 7919 + 13; const rnd = (lo, hi) => { seed = (seed * 16807) % 2147483647; return lo + (seed % (hi - lo + 1)); };
  const stars = Array.from({ length: 40 }, () => [rnd(2, W - 3), rnd(2, Hh - 3)]);
  const drawStars = () => { x.fillStyle = '#fff'; for (const [h, v] of stars) if (x.getImageData(h, v, 1, 1).data[0] === 0) x.fillRect(h, v, 1, 1); };
  const pic = (name) => { const im = IMG[P + name]; return im && im.complete && im.naturalWidth ? im : null; };
  const faceOf = (o) => { const p = G.players[o]; if (!p) return null; return pic('i' + (o === ME ? (p.female ? 1500 : 1000) : (p.female ? 2500 : 2000) + ((p.face || 0) % 20))) || pic('i' + (p.female ? 1500 : 1000)); };
  const crossed = [false, false];
  const head = () => {
    text(w('battleOf', G.stars[b.star].name, b.year), 218, 12, 'f11', true);
    [0, 1].forEach(ci => {
      const o = owners[ci]; if (o == null) return; const im = faceOf(o);
      x.fillStyle = '#000'; x.fillRect(FX[ci], 0, 32, 32); if (im) x.drawImage(im, FX[ci], 0, 32, 32);
      text((G.players[o] || {}).name || '', FX[ci] + 32, 15, 'f11');
      if (crossed[ci]) { x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(FX[ci], 0); x.lineTo(FX[ci] + 30, 31); x.moveTo(FX[ci] + 30, 0); x.lineTo(FX[ci], 31); x.stroke(); }
    });
  };
  const designOf = (gr) => { const u = b.start[gr.units[0]]; return H.getDesign(G, u.o, u.did) || { type: u.t, name: '', R: 1, V: 1, W: 1, S: 1 }; };
  const words = (gr) => {
    if (gr.planet) return pop > 0.0005 ? num(Math.round(pop * 1000)) : w('diedN', num(Math.round(b.pop0 * 1000))); // (string 640, "752.105 died")
    const d = designOf(gr), n = gr.units.filter(i => alive[i]).length, what = `${d.name} (${d.W}/${d.S}) ${className(d.type)}`;
    return n ? `${countWord(n)} ${what}` : w('destroyedN', gr.n0, what);
  };
  const shipIm = new Map();
  const drawGroup = (gr) => {
    const gx = COLX[gr.ci], gy = ROW0 + PIT * gr.row;
    x.fillStyle = '#000'; x.fillRect(gx - 22, gy - 4, 164, PIT); // (the row's picture and its caption, which can be wider than the picture)
    if (gr.planet) {
      const look = a.starLook(b.star), im = look && (IMG[look.base] || null);
      if (im) x.drawImage(im, gx + 41, gy - 4, 38, 38);
    } else {
      let im = shipIm.get(gr); if (im === undefined) { im = a.shipPic(designOf(gr), b.start[gr.units[0]].o) || null; shipIm.set(gr, im); }
      if (im) x.drawImage(im, gx, gy, 120, 40);
      if (!gr.units.some(i => alive[i])) { x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(gx, gy, 120, 40); }
    }
    if (gr.planet || gr.units.some(i => alive[i])) for (const [px, py] of bursts.get(gr) || []) burst(px, py); else bursts.delete(gr);
    if (ringed.has(gr) && !done) redRings(gr);
    const t = words(gr);
    text(t, gx + 60, gy + (gr.planet ? 34 : 36), capFont(t, 124), true);
  };
  const turnLabel = (n) => { x.fillStyle = '#000'; x.fillRect(180, 176, 80, 12); if (n) text(w('turnN', n), 213, 177, 'f11', true); };
  const paint = (n) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh); head(); [0, 1].forEach(ci => { if (!hidden[ci]) cols[ci].forEach(drawGroup); }); turnLabel(n); drawStars(); };
  const wait = (until) => new Promise(res => { const f = () => (stop || skip || performance.now() >= until ? res() : setTimeout(f, Math.min(TICK, Math.max(0, until - performance.now())))); f(); });
  const cellOf = (ev, shooter) => (shooter ? (ev.si >= 0 ? where.get(ev.si) : planetAt[ev.a]) : (ev.p ? planetAt[b.planetOwner] : where.get(ev.ti)));
  const mid = (gr) => [COLX[gr.ci] + 60, ROW0 + PIT * gr.row + 20];
  async function bolt(s, t) {
    const [x1, y1] = mid(s), [x2, y2] = mid(t), sx = x1 + (x2 > x1 ? 62 : -62), ex = x2 + (x2 > x1 ? -62 : 62);
    const save = x.getImageData(0, 0, W, Hh);
    for (let i = 0; i < 5 && !stop && !skip; i++) {
      const t0 = performance.now(), f0 = i / 5, f1 = (i + 1) / 5;
      x.putImageData(save, 0, 0); x.strokeStyle = '#ffdd33'; x.lineWidth = 1.5; x.beginPath();
      x.moveTo(sx + (ex - sx) * f0, y1 + (y2 - y1) * f0); x.lineTo(sx + (ex - sx) * f1, y1 + (y2 - y1) * f1); x.stroke();
      await wait(t0 + DTICK);
    }
    x.putImageData(save, 0, 0);
  }
  // a hit leaves a red burst where it struck, and the bursts stay on the ship or planet until it is destroyed (Jake's photos of a
  // planet under attack, 22 Nov: the planet covered in them by turn 8; a hit fighter row too)
  const bursts = new Map();
  const burst = (px, py) => {
    x.fillStyle = '#cc1100'; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -2], [0, 2], [-3, -1], [3, 1], [-3, 1], [3, -1]]) x.fillRect(px + dx, py + dy, 1, 1);
    x.fillStyle = '#ff3311'; x.fillRect(px - 2, py, 5, 1); x.fillRect(px, py - 1, 1, 3); x.fillRect(px - 1, py - 1, 3, 3);
    x.fillStyle = '#ffee44'; x.fillRect(px, py, 1, 1);
  };
  const spark = (t, ev) => {
    const dm = ev.dm | 0, [h, v] = mid(t), wide = t.planet ? 58 : 50, high = t.planet ? 18 : 14; // (a planet's hits spread over the whole row: Jake's photos)
    const at = [h - wide + (dm % (2 * wide)), v - high + ((dm >> 3) % (2 * high))];
    if (!bursts.has(t)) bursts.set(t, []); bursts.get(t).push(at); burst(at[0], at[1]);
  };
  const ringed = new Set();
  // (the rings, once drawn, stay on what fell, red: Jake's photos of the fallen planet)
  const redRings = (t) => { const [h, v] = mid(t), ry = t.planet ? 4.6 : 3.3; x.strokeStyle = '#cc1100'; x.lineWidth = 1; for (let j = 1; j <= 6; j++) { x.beginPath(); x.ellipse(h, v, 10 * j, ry * j, 0, 0, Math.PI * 2); x.stroke(); } };
  async function rings(t) {
    const [h, v] = mid(t);
    for (let r = 1; r <= 6 && !stop && !skip; r++) {
      const t0 = performance.now(); x.strokeStyle = '#ffee00'; x.lineWidth = 1;
      const ry = t.planet ? 4.6 : 3.3; // (a planet's rings cover it, taller than a ship's: Jake's photos)
      for (let j = 1; j <= r; j++) { x.beginPath(); x.ellipse(h, v, 10 * j, ry * j, 0, 0, Math.PI * 2); x.stroke(); }
      await wait(t0 + TICK * 4);
    }
  }
  const apply = (ev) => { if (ev.p) { if (ev.php != null) pop = ev.php / 1000; } else { if (ev.f != null) hurt[ev.ti] = { n: ++seq, f: ev.f }; if (ev.k) alive[ev.ti] = false; } };
  const finish = () => {
    if (stop) return;
    for (const r of b.rounds) for (const ev of r) apply(ev);
    pop = fPop; done = true; doneAt = performance.now(); api().battleOver();
    [0, 1].forEach(ci => { const o = owners[ci]; if (o == null) return; crossed[ci] = !(b.start.some((u, i) => alive[i] && u.o === o) || (b.planetOwner === o && pop > 0.0005)); });
    // (the program's battle runs until one side has nothing left; a ruleset's can stop with both standing: then no verdict)
    const blind = hidden[0] || hidden[1], lost = crossed[0] && !crossed[1], verdict = won ? 'bWon' : lost ? 'bLost' : null;
    paint(blind || verdict ? 0 : Math.max(1, b.rounds.length));
    if (blind) { text(w('noInfo'), 150, 51, 'f11'); text(w('destroyedNow'), 150, 64, 'f11'); }
    else if (verdict) {
      text(w(verdict + '1'), 218, 44, 'f11', true); text(w(verdict + '2'), 218, 56, 'f11', true);
      // (the cowboy where Turn was: on crutches for a lost battle, capture 128; giving the OK for a won one, ks204 shots 582, 837)
      const im = pic(lost ? 'd3510' : 'd3500'); if (im) x.drawImage(im, 190, 128, 56, 62);
    }
    button.textContent = w('ok');
  };
  // (a canvas can't make the page fetch a font: the bitmap fonts it uses are loaded first, then the window is drawn)
  (async () => {
    try { await Promise.all(['HoFont11', 'HoFont9', 'HoCond9'].map(f => document.fonts.load(`16px ${f}`))); } catch (e) { /* drawn in what there is */ }
    if (stop) return;
    paint(0);
    if (hidden[0] || hidden[1]) { finish(); return; }
    for (let r = 0; r < b.rounds.length && !stop && !skip; r++) {
      turnLabel(r + 1); const R = b.rounds[r];
      for (let e = 0; e < R.length && !stop && !skip;) {
        let n = 1; if (!VB.full) while (R[e + n] && R[e + n].si === R[e].si && R[e + n].a === R[e].a && !R[e + n - 1].k) n++;
        for (let j = 0; j < n - 1; j++) apply(R[e + j]);
        const ev = R[e + n - 1], s = cellOf(ev, true), t = cellOf(ev, false);
        if (s && t) {
          busy = true; await bolt(s, t); if (stop || skip) { busy = false; break; }
          a.Sound.play(k.shotSnd(ev, 3000)); apply(ev); spark(t, ev);
          if ((ev.k && !ev.p && !t.units.some(i => alive[i])) || (ev.p && t.planet && pop <= 0.0005)) { await rings(t); ringed.add(t); } // (a planet that falls gets the rings too: Jake's photos)
          busy = false;
          drawGroup(t); drawStars(); await wait(performance.now() + setting * DTICK);
        } else apply(ev);
        e += n;
      }
      if (b.popR && b.popR[r] != null) pop = b.popR[r];
    }
    finish();
  })();
}
// Konstruktion / Construction (Jake's captures 068-069 of the English 2.1; the gadget table at 2022cc of the English program,
// decompiled/amiga-2.1-en-1.05/windows.txt, 502 x 182): the name of the new type in a string field, Range, Speed, Weapons, Shield
// and Mini on proportional sliders with arrows (the figure, "8/8" where it can change, left of each), the type's picture, its class
// on a cycle button (Scout, Fighter, Colonyship, Satellite), its costs; Ok (dotted until it has a name), Name (one the game makes
// up: the ruleset's designName) and Cancel. The costs are filled in here; the captures show them empty before a name is typed.
function openConstruction(after) {
  const a = api(), G = a.G, p = a.me(); if (!G || !p) return false;
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => HO.canBuildType(G, p, t));
  if (!types.length) return false;
  const st = { type: types[0], name: '' };
  const KEYS = ['R', 'V', 'W', 'S', 'M'], LAB = { R: 'weite', V: 'tempo', W: 'waffen', S: 'shields2', M: 'miniC' };
  const lim = () => { const L = HO.designLimits(G, p, st.type), o = {}; for (const k of KEYS) { const lo = HO.designMin(G, k, st.type); o[k] = [lo, Math.max(lo, L[k] || lo)]; } return o; };
  const fit = (fresh) => { const o = lim(); for (const k of KEYS) { const [lo, hi] = o[k]; if (fresh || st[k] == null) st[k] = hi; st[k] = Math.max(lo, Math.min(hi, st[k])); } };
  fit(true);
  const spec = () => ({ type: st.type, R: st.type === 'satellite' ? 0 : st.R, V: st.V, W: st.W, S: st.S, M: st.M });
  const body = el('div', { class: 'am-cons' });
  const inp = el('input', { class: 'am-field am-kname', maxlength: 14, 'aria-label': w('consName'), oninput: () => { st.name = inp.value.trim(); okB.disabled = !st.name; } });
  const okB = btn(w('ok'), () => {
    if (!st.name) return;
    const sp = spec(), exists = p.designs.find(d => !d.scrapped && d.type === sp.type && d.R === sp.R && d.V === sp.V && d.W === sp.W && d.S === sp.S && d.M === sp.M), lm = HO.rules(G).maxDesigns;
    if (lm && !exists && HO.liveDesigns(p) >= lm) { a.toast(HO.say(G, HO.DATA.alerts[15] || 'Your assembly lines are full.')); return; }
    sp.name = st.name; const d = HO.findOrCreateDesign(G, p, sp); if (exists && d === exists && st.name) d.name = st.name;
    a.save(); a.closeModal(); a.renderPanel(); a.draw(); if (after) after(d);
  });
  okB.disabled = true;
  const rows = el('div', { class: 'am-csliders' }), figs = el('div', { class: 'am-cfigs' }), pic = el('div', { class: 'am-kpic' });
  const clsB = btn(className(st.type), () => { st.type = types[(types.indexOf(st.type) + 1) % types.length]; fit(true); render(); }, 'am-ccycle');
  const render = () => {
    const o = lim(), c = HO.designCost(G, spec());
    clsB.textContent = className(st.type);
    rows.replaceChildren(...KEYS.map((k, i) => {
      const [lo, hi] = o[k], v = st[k], n = hi - lo + 1, off = k === 'R' && st.type === 'satellite';
      const set = (x) => { if (off) return; st[k] = Math.max(lo, Math.min(hi, x)); render(); };
      const track = el('div', { class: 'am-ctrack', onclick: (e) => { const r = track.getBoundingClientRect(); set(lo + Math.floor((e.clientX - r.left) / r.width * n)); } },
        (() => { const kb = el('div', { class: 'am-cknob' }); amKnob(kb, 80, lo, hi, v); return kb; })());
      amPhase(track, 140, 76 + 15 * i);
      return el('div', { class: 'am-crow', style: `top:calc(${78 + 15 * i} * var(--v))` }, el('span', { class: 'am-clab' }, w(LAB[k])), el('span', { class: 'am-cval' + (off || !(hi > lo) ? ' am-cone' : '') }, off ? '0' : hi > lo ? `${v}/${hi}` : String(v)),
        el('div', { class: 'am-cslide', role: 'slider', 'aria-label': w(LAB[k]), 'aria-valuemin': lo, 'aria-valuemax': hi, 'aria-valuenow': v },
          el('button', { type: 'button', class: 'am-carrow l', 'aria-label': '-', tabindex: -1, onclick: () => set(v - 1) }), track, el('button', { type: 'button', class: 'am-carrow r', 'aria-label': '+', tabindex: -1, onclick: () => set(v + 1) })));
    }));
    figs.replaceChildren(...[['cls', clsB], ['devCost', cash(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0))], ['prodCost', cash(c.money)], ['metal', num(c.metal)]].map(([k, v], i) =>
      el('div', { class: 'am-cfig', style: `top:calc(${93 + 15 * i} * var(--v))` }, el('span', null, w(k)), k === 'cls' ? null : el('span', { class: 'am-cfv' }, v))));
    body.append(clsB);
    pic.replaceChildren(shipCanvas(spec()));
  };
  body.append(frame('am-cf1'), frame('am-cf2'), frame('am-cf3'), pic, el('span', { class: 'am-clabname' }, w('consName')), inp, rows, figs,
    el('div', { class: 'am-kbtns' }, okB, btn(w('autoName'), () => { st.name = HO.designName(G, p, st.type); inp.value = st.name; okB.disabled = false; }), btn(w('cancel'), () => a.closeModal())));
  render();
  amWin(w('consTitle'), body, 'am-wcons');
  setTimeout(() => inp.focus(), 50);
  return true;
}
// "Name" (FUN_00122474): the "Schiff umbenennen" window (table data+0x2fd4,
// 250 x 162): a new name typed in, or "Benennen" for one the game makes up
// (FUN_00123126, the type's next name, here the ruleset's designName); Ok
// keeps it, Abbruch doesn't.
function renameType(d) {
  const a = api(), G = a.G, p = a.me();
  // (empty, Ok dotted until a name is typed: Jake's ks204 shot 181)
  const inp = el('input', { class: 'am-field am-rnfield', value: '', maxlength: 14, 'aria-label': w('name') });
  const back = () => { a.closeModal(); openTypes(); };
  const box = el('div', { class: 'am-rename' }, el('p', { class: 'am-rn1' }, w('rnHelp1')), el('p', { class: 'am-rn2' }, w('rnHelp2')), inp,
    el('div', { class: 'am-rnbtns' },
      btn(w('ok'), () => { const v = inp.value.trim(); if (!v) return; d.name = v; a.save(); back(); a.renderPanel(); }),
      btn(w('autoName'), () => { inp.value = HO.designName(G, p, d.type); sync(); inp.focus(); }),
      btn(w('cancel'), back)));
  const okB = box.querySelector('.am-rnbtns .am-btn'), sync = () => { okB.disabled = !inp.value.trim(); };
  inp.addEventListener('input', sync); sync();
  amWin(w('renameTitle'), box, 'am-wrename');
  inp.focus(); inp.select();
}

// Spielervergleich (18.png; ho! FUN_00123c0e, table data+0x35c2): for each
// of nine figures (the turn's record: Profit total, Metall übrig, planets,
// ships, the five tech levels) a score of 10 for each other player ahead of
// you and 5 for each level with you; your picture goes down from "erster"
// by score / (10 x (players - 1)) of the way to "letzter" (a tie with
// everyone is the middle). None in 2000 ("Es gibt keinen Vergleich vor dem
// Jahre 2010!"), nor for a player out of the game ("Sie haben das Spiel im
// Jahre ... gewonnen/verloren!"). Info (gadget 2) opens the players' list.
function openCompare() {
  const a = api(), G = a.G, ME = a.ME, me = a.me();
  const alive = G.players.filter(q => q.alive && !q.surrendered);
  const ships = (q) => G.fleets.filter(f => f.owner === q.id).reduce((n, f) => n + HO.fleetCount(f), 0);
  const cats = [['cProfit', q => HO.projected(G, q).income], ['cMetal', q => q.metal], ['cPlanets', q => HO.colonies(G, q.id).length], ['cShips', ships],
    ['range', q => q.tech.range], ['vel', q => q.tech.speed], ['weapons', q => q.tech.weapons], ['cShields', q => q.tech.shields], ['mini', q => q.tech.mini]];
  const others = alive.filter(q => q.id !== ME);
  // (the ruleset's own figures where it has them, HO.compareInfo: Schiffe is the ships' strength (CalcShipPower), not their count: the 2.0 in
  // 2010 on the emulator ranked Rover's 3 Storms (582) over the computer's 7 one-ship fleets (91), its file's own figures, 25 Dec 2026)
  const info = HO.rules(G).compare && HO.compareInfo ? HO.compareInfo(G, ME) : null, rows = info && info.kind === 'ranks' ? info.scores : null;
  const place = (fn, k) => {
    if (rows) return info.n > 1 ? rows[k] / (10 * (info.n - 1)) : 0;
    if (!others.length) return 0;
    const v = fn(me); let sc = 0;
    for (const q of others) { const u = fn(q); if (v < u) sc += 10; else if (v === u) sc += 5; }
    return sc / (10 * others.length);
  };
  const icon = P + 'i' + (me.female ? 1500 : 1000);
  const over = G.over || !me.alive || me.surrendered;
  // (before 2010 the English 2.1 shows an empty title, its string 739 being empty: Jake's capture 073; the German its own sentence)
  const title = G.year <= 2000 ? (lang() === 'en' ? '' : w('noCompare')) : over ? w(me.alive && !me.surrendered ? 'cWon' : 'cLost', G.year) : w('compare', alive.length, G.year);
  const plot = G.year <= 2000 || over ? el('div', { class: 'am-cplot am-cnone' + (G.year <= 2000 ? ' am-c2000' : '') }) : el('div', { class: 'am-cplot' },
    ...[w('first'), w('middle'), w('last')].map((t, i) => el('span', { class: 'am-crank r' + i }, t)),
    ...cats.map(([k, fn], i) => el('div', { class: 'am-ccat', style: `--i:${i}` }, el('span', { class: 'am-cpic', style: `--y:${place(fn, i)};top:calc(${1 + Math.floor(91 * place(fn, i) + 1e-9)} * var(--v))` }, img(icon)), el('span', { class: 'am-cname' }, w(k)))));
  const body = el('div', { class: 'am-compare' }, frame('am-cframe', plot),
    el('div', { class: 'am-cbtns' }, btn(w('ok'), () => a.closeModal()), btn(w('info'), () => { a.closeModal(); openPlayerList(); }, 'am-default')));
  amWin(title, body, 'am-wcompare');
  // (the face a whole row down, rounded down: a tie of two at 46, the emulator 25 Dec 2026; and each name on whole pixels, where the
  // browser's centring left half of them on a half pixel)
  for (const n of body.querySelectorAll('.am-cname')) {
    const U = amUnits(n).U; if (!U) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    const tw = Math.round(r.getBoundingClientRect().width / U), W = Math.round(n.getBoundingClientRect().width / U);
    // (at its tick less 1 and half its width rounded up: the nine names of the 2.0 in 2010, each to the pixel; the box starts 39 before the tick)
    Object.assign(n.style, { textAlign: 'left', paddingLeft: `calc(${Math.floor((W - 1) / 2) - Math.ceil(tw / 2)} * var(--u))` });
  }
  return true;
}
// "Liste aller Spieler und ihrer Eigenschaften" (FUN_00123a8c, table
// data+0x34ea, 360 x 182): each player with the skill level (Neuling to
// Profi, strings 76-79), and under the list "Computerintelligenz: ..."
function openPlayerList() {
  const a = api(), G = a.G;
  const SK = { novice: 0, beginner: 1, normal: 2, advanced: 3, expert: 4 };
  const IQ = { dumb: ['Dumm', 'Bundy', 'Stupide', 'Aptal', 'Torpe'], average: ['Normal', 'Normal', 'Moyen', 'Ortalama', 'Normal'], smart: ['Klug', 'Smart', 'Brillant', 'Akıllı', 'Listo'] };
  // (the program lists the game file's entries, FUN_00124d5c: the computers' as "Comp 0", "Comp 1" … (string 720) with no level,
  // made first, then each human's login name and level; each row a raised box, seven to the list: Jake's capture 074)
  // (the German 2.0's own routine, FUN_00123a8c, has no "Comp": every entry of the file's player list with its name and level, the computers'
  // too: "Alex  Normal" over "Rover  Normal" for CLSF of 2000 on the emulator, 25 Dec 2026)
  const comps = v20() ? [] : G.players.filter(q => !q.human), humans = v20() ? G.players.slice() : G.players.filter(q => q.human);
  const rows = el('div', { class: 'am-plrows' }, ...comps.map((q, i) => el('div', { class: 'am-plrow' }, el('span', null, w('compN', i)), el('span', null, ''))),
    ...humans.map(q => {
      const k = SKILLS[SK[q.skill] != null ? SK[q.skill] : 2];
      return el('div', { class: 'am-plrow' }, el('span', null, q.name), el('span', null, pick(k.slice(1))));
    }),
    ...Array.from({ length: Math.max(0, 7 - G.players.length) }, () => el('div', { class: 'am-plrow am-lempty', 'aria-hidden': 'true' })));
  // the list opens with its first row selected (FUN_00124d5c gives FUN_00121f44 the index 0; the Star List gives -1), drawn pressed in:
  // the emulator, 22 Dec 2026. A click moves the selection (FUN_00121d88; FUN_00124d5c passes no handler, so nothing else happens):
  // the clicked row pressed in, Comp 0 out, and the red ring of the last gadget used moves to it from Ok (full-22dec players.png and
  // pl4.png in the private repo: a click on the fourth row, empty; every row is the same gadget, 23 Dec 2026)
  if (rows.firstElementChild) rows.firstElementChild.classList.add('am-plsel');
  const ok = btn(w('ok'), () => { a.closeModal(); openCompare(); }, 'am-default');
  for (const r of rows.children) r.addEventListener('click', () => {
    for (const x of rows.children) x.classList.remove('am-plsel', 'am-plring');
    r.classList.add('am-plsel', 'am-plring'); ok.classList.remove('am-default');
  });
  const iq = IQ[G.opts.iq] || IQ.average;
  const body = el('div', { class: 'am-plist2' }, frame('am-plframe', rows, scroller(rows, true)),
    el('p', { class: 'am-pliq' }, w('iqLine', pick(iq))),
    el('div', { class: 'am-plbtns' }, ok));
  amWin(w('playerList'), body, 'am-wplist');
}

// Aufteilen der Schiffe (16.png; ho! FUN_001229ea, table data+0x326e): the
// ships of ONE type at this star, the selected fleet's, in a grid of 4 x 2
// cells (145 x 41 pixels, filled down then across), a cell a fleet: its
// count and the ship's picture; an eighth fleet and more go into the last
// cell. A drag from one cell to another moves one ship, with Shift the whole
// cell (FUN_001227fe, FUN_00122748; a finger: a long press first takes the
// whole cell, the remake's stand-in for Shift). Guppieren puts every ship in
// the first cell (FUN_00122950), Vereinzeln one in each of the first seven
// and the rest in the last (FUN_0012298a). Ok makes the cells the fleets
// (the Amiga's: the lowest fuel and no orders, as merging fleets gives
// here: the engine's mergeFleets and splitFleet with the ruleset's rules);
// Abbruch changes nothing.
function openSplitter(f0) {
  const a = api(), G = a.G, ME = a.ME, sid = f0.star;
  if (sid == null || G.over || f0.to != null) return false;
  const did0 = +Object.keys(f0.ships)[0];
  const only = (f) => Object.keys(f.ships).length === 1 && +Object.keys(f.ships)[0] === did0;
  if (!only(f0)) return a.classic('split', a.openSplit, f0); // a fleet of several types: the classic window
  // (the original takes every fleet of the type at the star, satellites too (FUN_001229ea: the type and the star, nothing else; the
  // emulator, 25 Dec 2026, a satellite fleet shown in cell 1), and Ok splits and joins satellites as any fleet: the engine's
  // splitFleet and mergeFleets, Jake 25 Dec 2026; docs/amiga-skin.md, What is left item 7.)
  const fleets = a.fleetOrder(G.fleets.filter(f => f.owner === ME && f.star === sid && f.to == null && !f.sat === !f0.sat && only(f)));
  const d = HO.getDesign(G, ME, did0);
  const N = 8, cells = new Array(N).fill(0);
  fleets.forEach((f, i) => { cells[Math.min(i, N - 1)] += HO.fleetCount(f); });
  const start = cells.slice();
  const body = el('div', { class: 'am-split' });
  const grid = el('div', { class: 'am-sgrid' });
  const paint = () => {
    grid.replaceChildren(...cells.map((n, i) => el('div', { class: 'am-scell', 'data-i': i, style: `--c:${Math.floor(i / 2)};--r:${i % 2}` },
      n ? el('span', { class: 'am-sn' }, num(n)) : null, n ? smallShip(d) : null)));
  };
  // a drag: one ship, or the whole cell with Shift (or after a long press)
  let drag = null;
  const cellAt = (x, y) => { const e = document.elementFromPoint(x, y); const c = e && e.closest('.am-scell'); return c && grid.contains(c) ? +c.dataset.i : -1; };
  grid.addEventListener('pointerdown', (e) => {
    const i = cellAt(e.clientX, e.clientY);
    if (i < 0 || !cells[i]) return;
    e.preventDefault(); grid.setPointerCapture(e.pointerId);
    drag = { i, all: e.shiftKey, t: setTimeout(() => { if (drag) { drag.all = true; grid.classList.add('am-sall'); } }, 500) };
    grid.children[i].classList.add('am-sfrom');
  });
  grid.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const j = cellAt(e.clientX, e.clientY);
    for (const c of grid.children) c.classList.toggle('am-sto', +c.dataset.i === j && j !== drag.i);
  });
  const end = (e, ok) => {
    if (!drag) return;
    clearTimeout(drag.t); grid.classList.remove('am-sall');
    const j = ok ? cellAt(e.clientX, e.clientY) : -1, i = drag.i, all = drag.all || e.shiftKey;
    drag = null;
    if (j >= 0 && j !== i && cells[i]) { const k = all ? cells[i] : 1; cells[j] += k; cells[i] -= k; }
    paint();
  };
  grid.addEventListener('pointerup', (e) => end(e, true));
  grid.addEventListener('pointercancel', (e) => end(e, false));
  const group = () => { const t = cells.reduce((x, y) => x + y, 0); cells.fill(0); cells[0] = t; paint(); };
  const single = () => { let t = cells.reduce((x, y) => x + y, 0); for (let i = 0; i < N; i++) { const k = i < N - 1 ? Math.min(1, t) : t; cells[i] = k; t -= k; } paint(); };
  const ok = () => {
    const want = cells.filter(n => n > 0);
    if (JSON.stringify(cells) !== JSON.stringify(start) && fleets.length && G.fleets.includes(fleets[0])) {
      // one fleet of them all, then a fleet split off for each cell after the first
      const into = fleets[0];
      for (const f of fleets.slice(1)) if (G.fleets.includes(f)) HO.mergeFleets(G, into, f);
      for (const n of want.slice(1)) if (HO.fleetCount(into) > n) HO.splitFleet(G, into, { [did0]: n });
      a.UI.selFleet = into.id;
    }
    a.closeModal(); a.save(); a.renderPanel(); a.draw();
  };
  paint();
  body.append(el('p', null, w('splitHelp1')), el('p', null, w('splitHelp2')), frame('am-sframe', grid),
    el('div', { class: 'am-spbtns' }, btn(w('ok'), ok), btn(w('group'), group), btn(w('single'), single), btn(w('cancel'), () => a.closeModal(), 'am-default')));
  amWin(w('split'), body, 'am-wsplit', { onClose: () => { a.renderPanel(); a.draw(); } });
  return true;
}

// ---------- the windows the screenshots don't show, from the program's tables ----------
// An item's place in a window table is in pixels inside the window's borders
// (ho! FUN_0010c1e0); the window is that plus its borders and title bar.
const at = (x, y, w2, h) => `left:calc(${x} * var(--u));top:calc(${y} * var(--v));` + (w2 ? `width:calc(${w2} * var(--u));` : '') + (h ? `height:calc(${h} * var(--v));` : '');
// A double click counted by the window itself, for lists that redraw on the first click: the second click lands on a new row, and Firefox and
// Safari send no dblclick for it (Chrome does). Two clicks within 500 ms on the same item are a double click (as js/skins/mac12/ui.js dbl12).
let DBLC = null;
function dblc(key, one, two) {
  return () => { const t = Date.now(), hit = !!DBLC && DBLC.k === key && t - DBLC.t < 500; DBLC = hit ? null : { k: key, t }; if (hit) two(); else one(); };
}
// a list window: a frame of rows 20 pixels apart with a scroll bar, and buttons
function listWin({ title, size: [W, H], frame: [fx, fy, fw, fh], rows: [rx, ry, rw], scroll: [sx, sy, sh], items, buttons, pick }) {
  const a = api();
  let sel = -1;
  const list = el('div', { class: 'am-lrws', style: at(rx - fx, ry - fy, rw, sh) });
  // (each row a raised box, 20 pixels apart; the boxes the list has no line for show empty: Jake's captures 070 and 141)
  const blanks = () => Array.from({ length: Math.max(0, Math.round(sh / 20) - items.length) }, () => el('div', { class: 'am-lrw am-lempty', 'aria-hidden': 'true' }));
  const paint = () => list.replaceChildren(...items.map((t, i) => el('div', { class: 'am-lrw' + (i === sel ? ' sel' : ''), role: 'option', tabindex: 0,
    onclick: dblc(i, () => { sel = i; paint(); }, () => { sel = i; if (pick) pick(i); }) }, ...(Array.isArray(t) ? t.map(c => el('span', null, c)) : [t]))), ...blanks());
  paint();
  const bar = scroller(list, true); bar.setAttribute('style', at(sx - fx, sy - fy, 16, sh));
  const body = el('div', { class: 'am-listwin' }, el('div', { class: 'am-frame', style: at(fx, fy, fw, fh) }, list, bar),
    ...buttons.map(([label, x, y, bw, fn, dflt]) => { const b = btn(label, () => fn(sel), dflt ? 'am-default' : ''); b.setAttribute('style', at(x, y, bw, 20)); return b; })); // (dflt: the table's flag 0x80000000, the red ring)
  const win = amWin(title, body, 'am-wlist');
  win.style.width = `calc(${W + 8} * var(--u))`; win.style.height = `calc(${H + 18} * var(--v))`;
  return win;
}
// "Liste der Flotten" (FUN_00122f78, table data+0x3322, 560 x 182): your
// fleets but satellites, a line each (FUN_00122d64, strings 712-715); "Gehe
// zu ..." selects the fleet and its star, unless it is in hyperspace (727)
function openFleetListAm() {
  const a = api(), G = a.G, ME = a.ME;
  const fl = a.fleetOrder(G.fleets.filter(f => f.owner === ME && !f.sat));
  const year = (t) => G.year + 10 * t;
  const line = (f) => {
    const n = fleetLine(G, f);
    if (f.to != null) return w('flFly', n, G.stars[f.from].name, G.stars[f.to].name, year(Math.ceil(Math.max(0, f.dist - f.prog) / Math.max(1, HO.fleetSpeed(G, f)) - 1e-9)));
    if (f.dest != null) return w('flSoll', n, G.stars[f.dest].name, year(Math.ceil(HO.starDist(G, f.star, f.dest) / Math.max(1, HO.fleetSpeed(G, f)) - 1e-9)));
    const stuck = G.stars[f.star].owner !== ME && !G.stars.some(s => s.id !== f.star && HO.starDist(G, f.star, s.id) <= f.fuel + 1e-9);
    return w(stuck ? 'flStuck' : 'flAt', n, G.stars[f.star].name);
  };
  const go = (i) => {
    const f = fl[i]; if (!f) return;
    if (f.to != null) { a.toast(w('flHyper')); return; }
    a.closeModal(); a.UI.sel = f.star; a.UI.selFleet = f.id; a.centerOn(f.star); a.renderPanel(); a.draw();
  };
  listWin({ title: w('fleetList'), size: [560, 182], frame: [16, 8, 528, 144], rows: [20, 10, 500], scroll: [522, 10, 139], items: fl.map(line), pick: go,
    buttons: [[w('ok'), 160, 155, 100, () => a.closeModal()], [w('goTo'), 300, 155, 100, go, true]] });
  return true;
}
// "Liste der erforschten Planeten" (FUN_001239ac, table data+0x33fc, 456 x
// 182): the order FUN_00123294's (read 22 Dec 2026), the stars whose record
// has a date from 2000 on, or its battle's date, +0x10 (explored, seen owned, or
// a battle there: the classic exploredData's list; Crossover 62, 26 Dec 2026), nobody's first by quality (FUN_0011468c, -1 unexplored), best first,
// other players' by name and then by quality, then yours by name, each a swap
// sort, as DOS 2.0 and Windows sort theirs; the names compared as signed bytes,
// the difference cut to a byte (so a letter above 127, "ü", goes before the
// plain ones). A row (the callback @12377e): the name, then the temperature,
// gravity and metal, or for a star never explored "Keine Klimainformation"
// (string 734) in their place, and whose (strings 735-737). Until 22 Dec 2026
// the skin sorted each group by name and left out the stars seen owned only.
function openStarListAm() {
  const a = api(), G = a.G, ME = a.ME, p = a.me();
  const X = a.exploredData && HO.rules(G).exploredList ? a.exploredData() : null;
  const rec = X ? X.rec : (s) => (s.owner === ME ? Object.assign({ explored: true, owner: ME }, s) : HO.know(G, p, s.id));
  const seen = X ? X.seen : G.stars.filter(s => { const k = rec(s); return k.explored || k.owner >= 0 || k.battleOnly; });
  const ownerOf = (s) => rec(s).owner, q = (s) => { const k = rec(s); return k.explored && X ? X.L.quality(p, k) : -1; };
  const sb = (c) => { const b = c & 0xff; return b > 127 ? b - 256 : b; };
  const cmpName = (x, y) => { const A = x.name, B = y.name; for (let i = 0; ; i++) { const ca = i < A.length ? sb(A.charCodeAt(i)) : 0, cb = i < B.length ? sb(B.charCodeAt(i)) : 0;
    if (ca !== cb || !ca) return sb(ca - cb); } };
  const swapSort = (arr, before) => { for (let i = 0; i < arr.length - 1; i++) for (let j = i + 1; j < arr.length; j++) if (before(arr[j], arr[i])) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  const byQ = (x, y) => q(x) > q(y), byName = (x, y) => cmpName(y, x) > 0;
  const free = seen.filter(s => ownerOf(s) < 0), other = seen.filter(s => ownerOf(s) >= 0 && ownerOf(s) !== ME), mine = seen.filter(s => ownerOf(s) === ME);
  const ks = swapSort(free, byQ).concat(swapSort(swapSort(other, byName), byQ), swapSort(mine, byName));
  const grp = (s) => (ownerOf(s) === ME ? 2 : ownerOf(s) >= 0 ? 1 : 0);
  const row = (s) => {
    const k = rec(s), whose = w(['stNobody', 'stEnemy', 'stMine'][grp(s)]);
    if (!k.explored) return [s.name, el('span', { class: 'am-lnoclim' }, w('noClimate')), '', '', whose];
    return [s.name, temp(72 + (k.t - p.homeT)), HO.gravText(G, k.g, p.homeG, false), num(k.metal), whose];
  };
  const go = (i) => { const s = ks[i]; if (!s) return; a.closeModal(); a.UI.sel = s.id; a.UI.selFleet = null; a.centerOn(s.id); a.renderPanel(); a.draw(); };
  listWin({ title: w('starList'), size: [456, 182], frame: [16, 8, 424, 142], rows: [20, 10, 398], scroll: [420, 10, 139], items: ks.map(row), pick: go,
    buttons: [[w('ok'), 100, 155, 100, () => a.closeModal()], [w('goTo'), 256, 155, 100, go, true]] });
  return true;
}

// the About window (20.png): the Amiga version's credits
function openAmigaAbout() {
  const a = api();
  const lines = ABOUT.map(pick);
  const body = el('div', { class: 'am-about' }, el('div', { class: 'am-apic' }, img(P + 'd3520')),
    frame('am-atext', ...lines.map(t => el('p', null, t || ' '))), el('div', { class: 'am-abtns' }, btn(w('ok'), () => a.closeModal(), 'am-dotted')));
  const win = amWin(w('about'), body, 'am-wabout');
  win.querySelector('.wtitle').append(gadget('depth', 'Depth', () => a.closeModal()));
}

// T.window: the Amiga's own windows in place of the classic ones
function skinWindow(name, ...args) {
  if (!game()) return false;
  if (name === 'build') return openShipyard(args[0]);
  if (name === 'types') return openTypes();
  if (name === 'players' || name === 'compare') return openCompare();
  if (name === 'split') return openSplitter(args[0]);
  if (name === 'fleets') return openFleetListAm();
  if (name === 'stars') return openStarListAm();
  if (name === 'fixspending') return fixSpendingAm();
  if (name === 'autoplay') { openComputerPlayerAm(); return true; }
  return false;
}
// "Ausgaben anpassen" (rs.fixSpending.all, js/rules-amiga.js: FixNextSpendingBar FUN_00112656): the command fixes every
// slot at once, each line in a requester with one button (FUN_001080ca kind 2: the cowboy, picture 238, and string 2,
// "Ok" / "Ok, ok"), shown one after another; the routine goes on to the next problem as each is closed, so the bars are
// all moved by the time the first is read. "\\" in the Amiga's lines is a new line.
function fixSpendingAm() {
  const a = api(), G = a.G, FS = HO.rules(G).fixSpending;
  if (!FS || !FS.all) return false;
  const lines = [];
  for (let cur = -1, i = 0; i < 1000; i++) { const r = FS.next(G, a.me(), cur); cur = r.cur; if (r.text == null) break; lines.push(r.text); }
  a.renderPanel(); a.save();
  const show = (i) => {
    if (i >= lines.length) return;
    const t = lines[i].indexOf('{') >= 0 ? HO.trSuffixes(lines[i]) : lines[i];
    alertWindow(t, [[w('ok'), () => { a.closeModal(); show(i + 1); }, true]], { cls: 'am-wfix' });
  };
  show(0);
  return true;
}

// ---------- Neue Galaxis erstellen and Spieler Registration (9.png, 11.png) ----------
// The classic New Game form stays as it is (every setting the rules have);
// for the DOS 2.0 rules its galaxy settings are the Amiga's picture buttons
// and slider, and its player's the Registration window; anything else it
// has is under "Mehr…". Another ruleset shows the whole form.
const PICS = {
  density: { sel: 'd_density', opts: [['dense', 3050, 'Dicht', 'Dense', 'Dense', 'Yoğun', 'Densa'], ['sparse', 3051, 'Licht', 'Sparse', 'Clairsemée', 'Seyrek', 'Dispersa']] },
  shape: { sel: 'd_shape', opts: [['circle', 3020, 'Kreis', 'Circle', 'Cercle', 'Daire', 'Círculo'], ['random', 3021, 'Zufall', 'Random', 'Aléatoire', 'Rastgele', 'Aleatoria'], ['ring', 3022, 'Ring', 'Ring', 'Anneau', 'Halka', 'Anillo'], ['spiral', 3023, 'Spiral', 'Spiral', 'Spirale', 'Sarmal', 'Espiral'], ['grid', 3024, 'Gitter', 'Grid', 'Grille', 'Izgara', 'Cuadrícula']] },
  iq: { sel: 'd_iq', opts: [['dumb', 3030, 'Dumm', 'Bundy', 'Stupide', 'Aptal', 'Torpe'], ['average', 3031, 'Normal', 'Normal', 'Moyen', 'Ortalama', 'Normal'], ['smart', 3032, 'Klug', 'Smart', 'Brillant', 'Akıllı', 'Listo']] },
  size: { sel: 'd_size', opts: [['small', 3040, 'Klein', 'Small', 'Petite', 'Küçük', 'Pequeña'], ['medium', 3041, 'Mittel', 'Big', 'Moyenne', 'Orta', 'Mediana'], ['large', 3042, 'Groß', 'Huge', 'Grande', 'Büyük', 'Grande'], ['xl', 3043, 'Sehr Groß', 'Giant', 'Très grande', 'Çok büyük', 'Muy grande'], ['huge', 3044, 'Riesig', 'Extra Large', 'Gigantesque', 'Devasa', 'Descomunal']] },
};
// [value, the Amiga's German, English, French, Turkish, Spanish]
const SKILLS = [['novice', 'Neuling', 'Novice', 'Novice', 'Acemi', 'Novato'], ['beginner', 'Anfänger', 'Beginner', 'Débutant', 'Yeni başlayan', 'Principiante'], ['normal', 'Normal', 'Normal', 'Normal', 'Normal', 'Normal'], ['advanced', 'Profi', 'Profi', 'Avancé', 'Gelişmiş', 'Avanzado'], ['expert', 'Experte', 'Expert', 'Expert', 'Uzman', 'Experto']];
function newGame(f, ctx) {
  const a = api(), win = f.closest('.win');
  if (!win) return;
  win.classList.add('am-win', 'am-wng');
  const titleSpan = win.querySelector('.wtitle span');
  const field = (n) => f.querySelector(`[name="${n}"]`);
  const fire = (n) => n.dispatchEvent(new Event('change', { bubbles: true }));
  if (pendingGalaxy && field('galaxy')) { field('galaxy').value = pendingGalaxy; pendingGalaxy = null; } // (the name Neues Spiel's file requester took)
  const more = el('div', { class: 'am-more' }, ...[...f.childNodes]);
  f.append(more);
  const dosOn = () => { const g = field('d_skill'); const box = g && g.closest('.group'); return !!box && !box.hidden; };
  // the galaxy
  const group = (key, label) => {
    const P2 = PICS[key], sel = field(P2.sel);
    const row = el('div', { class: 'am-ngrow am-ng-' + key, role: 'radiogroup', 'aria-label': label });
    for (const [v, n, ...words5] of P2.opts) {
      row.append(el('button', { type: 'button', class: 'am-picbtn' + (sel && sel.value === v ? ' on' : ''), role: 'radio', 'aria-checked': sel && sel.value === v ? 'true' : 'false',
        onclick: () => { if (!sel) return; sel.value = v; fire(sel); paint(); } }, img(P + 'i' + n), el('span', null, pick(words5))));
    }
    return el('div', { class: 'am-nggroup am-g-' + key }, el('div', { class: 'am-nglabel' }, label), row);
  };
  const comp = field('computers');
  const cmax = () => [...comp.options].filter(o => /^\d+$/.test(o.value) && !o.hidden && !o.disabled).reduce((m, o) => Math.max(m, +o.value), 1);
  const cmin = () => [...comp.options].filter(o => /^\d+$/.test(o.value) && !o.hidden && !o.disabled).reduce((m, o) => Math.min(m, +o.value), 99);
  const cnum = el('span', { class: 'am-cnum' });
  const slider = el('input', { type: 'range', class: 'am-slider', min: 1, max: 8, step: 1, 'aria-label': w('computers'),
    oninput: (e) => { comp.value = String(e.target.value); fire(comp); cnum.textContent = comp.value; } });
  const galaxy = el('div', { class: 'am-ngpane am-galaxy' },
    group('density', w('density')), group('shape', w('shape')), group('iq', w('iq')), group('size', w('size')),
    el('div', { class: 'am-nggroup am-g-comp' }, el('div', { class: 'am-nglabel' }, w('computers')), el('div', { class: 'am-comprow' }, cnum,
      el('button', { type: 'button', class: 'am-arrow am-sl', 'aria-label': '−', tabindex: -1, onclick: () => { slider.value = String(Math.max(+slider.min, +slider.value - 1)); slider.dispatchEvent(new Event('input')); } }),
      slider,
      el('button', { type: 'button', class: 'am-arrow am-sr', 'aria-label': '+', tabindex: -1, onclick: () => { slider.value = String(Math.min(+slider.max, +slider.value + 1)); slider.dispatchEvent(new Event('input')); } }))),
    el('div', { class: 'am-ngbtns' },
      btn(w('moreSettings'), () => { const mb = f.querySelector('.ngmore'); if (win.classList.toggle('am-showmore') && mb) mb.open = true; }, 'am-small am-morebtn'),
      btn(w('bang'), () => { if (dosOn()) showEntry(); else f.requestSubmit(); }),
      btn(w('cancel'), () => a.closeModal(), 'am-default')));
  // the player
  const skillSel = field('d_skill'), nameIn = field('name'), femSel = field('female');
  const radio = (name, v, label, on, set) => el('label', { class: 'am-radio' }, el('input', { type: 'radio', name: 'am-' + name, value: v, checked: on ? 'checked' : false, onchange: () => set(v) }), el('span', null, label));
  const reg = el('div', { class: 'am-ngpane am-reg', hidden: true });
  // (the program, after Big Bang: "Enter game" asks who is playing, and a name it doesn't know goes on to "Player Registration",
  // Jake's ks204 shots 021-023; the name typed here is the registration's)
  const entry = el('div', { class: 'am-ngpane am-entry', hidden: true });
  const showEntry = () => {
    const name = el('input', { class: 'am-field am-enname', maxlength: 20, value: '', 'aria-label': w('name'), spellcheck: 'false', autocomplete: 'off' });
    const pass = el('input', { class: 'am-field am-enpass', type: 'password', maxlength: 8, 'aria-label': w('password'), autocomplete: 'off' });
    const go = () => { if (!name.value.trim()) return; if (nameIn) nameIn.value = name.value.trim(); entry.hidden = true; win.classList.remove('am-entrystep'); showReg(); };
    // (Info... stays ghosted here: FUN_0010de92 enables it only when the galaxy has human players already, and a new one has none;
    // the emulator, Kickstart 2.04, 17 Dec 2026: ghosted with a name typed)
    const ok = btn(w('ok'), go), info = btn(w('infoDots'), () => {});
    info.disabled = true;
    const sync = () => { ok.disabled = !name.value.trim(); };
    name.addEventListener('input', sync); name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    entry.replaceChildren(frame('am-enframe', el('p', { class: 'am-en1' }, w('identify')), el('p', { class: 'am-en2' }, w('name')), name, el('p', { class: 'am-en3' }, w('password')), pass),
      el('div', { class: 'am-enbtns' }, ok, info, btn(w('cancel'), () => { entry.hidden = true; galaxy.hidden = false; win.classList.remove('am-entrystep'); titleSpan.textContent = w('ngTitle'); })));
    sync(); galaxy.hidden = true; entry.hidden = false; win.classList.add('am-entrystep'); titleSpan.textContent = w('entryTitle'); name.focus();
  };
  const showReg = () => {
    const fem = femSel && femSel.value === '1';
    const nameBox = el('input', { class: 'am-field', value: nameIn ? nameIn.value : '', maxlength: 20, 'aria-label': w('yourName'), oninput: (e) => { if (nameIn) nameIn.value = e.target.value; } });
    reg.replaceChildren(
      frame('am-rskill', el('div', null, w('skill')), ...SKILLS.map(([v, ...k5]) => radio('skill', v, pick(k5), skillSel && skillSel.value === v, (x) => { skillSel.value = x; fire(skillSel); }))),
      frame('am-rname', el('div', null, w('yourName')), nameBox, el('div', null, w('password')), el('input', { class: 'am-field', type: 'password', disabled: 'disabled', 'aria-label': w('password'), title: w('noPassword') })),
      frame('am-rsex', el('div', null, w('sex')), el('div', { class: 'am-rsexrow' }, radio('sex', '0', w('man'), !fem, (x) => { if (femSel) { femSel.value = x; fire(femSel); } }), radio('sex', '1', w('woman'), fem, (x) => { if (femSel) { femSel.value = x; fire(femSel); } }))),
      el('div', { class: 'am-rpic' }, img(P + 'd3520')),
      el('div', { class: 'am-rbtns' }, btn(w('ok'), () => { identified = true; f.requestSubmit(); }), btn(w('cancel'), () => { reg.hidden = true; galaxy.hidden = false; win.classList.remove('am-regstep'); titleSpan.textContent = w('ngTitle'); })));
    galaxy.hidden = true; reg.hidden = false; win.classList.add('am-regstep'); titleSpan.textContent = w('reg');
    nameBox.focus();
  };
  const paint = () => {
    const on = dosOn();
    win.classList.toggle('am-plain', !on);
    galaxy.querySelectorAll('.am-nggroup').forEach(g => { g.hidden = !on; });
    for (const key of Object.keys(PICS)) {
      const sel = field(PICS[key].sel);
      galaxy.querySelectorAll('.am-ng-' + key + ' .am-picbtn').forEach((b, i) => { const v = PICS[key].opts[i][0]; b.classList.toggle('on', !!sel && sel.value === v); b.setAttribute('aria-checked', sel && sel.value === v ? 'true' : 'false'); });
    }
    slider.min = String(cmin()); slider.max = String(cmax());
    const cv = /^\d+$/.test(comp.value) ? +comp.value : 4;
    slider.value = String(cv); cnum.textContent = String(cv);
  };
  f.prepend(galaxy, entry, reg);
  titleSpan.textContent = w('ngTitle');
  f.addEventListener('change', paint);
  paint();
  ctx.refresh();
}

// ---------- the title screen: the Startup window (10.png) ----------
function page(doc) {
  const a = api();
  doc.body.classList.add('amiga');
  // the End Turn picture: the Amiga's own is the German one (d5000, "Zug Ende / Amiga+Z"), which the English
  // edition (2.1, 1995) also shows, its pictures being the German disk's; the patch (fix 'amigaEndTurnEn') draws an
  // English one, "Do Turn / Amiga+Z", the English menu's word. French, Turkish and Spanish never had an Amiga
  // release: the remake's own buttons, drawn into it in its lettering (tools/skins/amiga_endturn.py)
  Object.defineProperty(TH(), 'endTurnPic', { configurable: true, get: () => P + ({ de: 'd5000', en: HO.fixed(game(), 'amigaEndTurnEn') ? 'endturn' : 'd5000', fr: 'endturn-fr', tr: 'endturn-tr', es: 'endturn-es' }[lang()] || 'd5000') });
  // the screen's title bar and its depth gadget
  const bar = doc.getElementById('menubar');
  bar.append(el('span', { class: 'am-sdepth', 'aria-hidden': 'true' }));
  bar.addEventListener('contextmenu', (e) => { e.preventDefault(); bar.classList.toggle('am-menus'); });
  // a tap (or click) on the bar itself, not on a menu, shows or hides the menus
  bar.addEventListener('click', (e) => { if (e.target === bar || e.target.id === 'title' || e.target.classList.contains('am-sdepth')) bar.classList.toggle('am-menus'); });
  doc.addEventListener('click', (e) => { if (!e.target.closest('#menubar')) bar.classList.remove('am-menus'); });
  const logo = doc.querySelector('#menubar .logo'); if (logo) logo.textContent = 'Ho!';
  // the map in its window: the canvas, its scroll bars
  const wrap = doc.getElementById('mapwrap'), cv = doc.getElementById('map');
  const view = el('div', { id: 'mapview' }); cv.replaceWith(view); view.append(cv);
  mapBars(wrap);
  // the title screen
  const ts = doc.getElementById('titlescreen'), card = ts.querySelector('.tcard');
  const frameC = doc.getElementById('tframe');
  const info = frame('am-sinfo', el('p', { class: 'am-s1' }, v20() ? 'Spaceward Ho! Amiga Version 2.0' : 'Spaceward Ho! Amiga Version 2.1') /* (the English 2.1 says 2.1: ks204 shot 008) */, el('p', null, 'Copyright 1992-94 New World Computing Inc.'),
    el('p', { class: 'am-slic' }, W('licence'), el('span', null, 'Marc & Christoph')), el('p', { class: 'am-slic2' }, 'Airospace'));
  const startup = el('div', { class: 'win am-win am-wstartup', role: 'dialog', 'aria-label': w('startup') },
    el('div', { class: 'wtitle' }, W('startup')),
    el('div', { class: 'wbody' },
      el('div', { class: 'am-sleft' }, info,
        el('div', { class: 'am-sbtns' },
          btn(W('open'), () => openAslLoad()),
          btn(W('newGame'), () => openAsl('new')),
          btn(W('cancel'), () => { a.hideTitle(); setTitle(); a.draw(); }, 'am-default am-orange')),
        el('div', { class: 'am-nwc' })),
      el('div', { class: 'am-spic' }, frameC)));
  const scr = el('div', { class: 'am-tscreen' },
    el('div', { class: 'am-tbar' }, W('screen'), el('span', { class: 'am-sdepth', 'aria-hidden': 'true' })),
    el('div', { class: 'am-tback', 'aria-hidden': 'true' }), startup);
  ts.prepend(scr);
  card.classList.add('am-tcard');
  const credit = card.querySelector('.credit');
  if (credit) credit.textContent = 'With the art and sounds of Spaceward Ho! 2.0 for the Amiga (New World Computing / SOFTGOLD, 1994). Amiga version by Stefan "Bebbo" Franke; pictures by Howard Vives. Type: the Amiga game\'s own fonts.';
  const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho!';
  setTitle();
  // a change of language (js/ui-lang.js): the parts built once follow it
  if (window.HOUI) HOUI.onChange(() => { relabel(); setTitle(); for (const s of doc.querySelectorAll('select.am-pixsel')) s.replaceWith(lookOptions(s.name === 'pixels' ? 'title' : 'newgame').querySelector('select')); });
  // the panels measure their texts in the Amiga's fonts: again once they are loaded
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { const A = api(); if (A && A.G) { A.renderPanel(); A.draw(); } });
  // the title screen's height changes with its credits: fit the screen again
  new ResizeObserver(() => layout()).observe(card);
  // the menus' Amiga-key glyphs, as each menu is opened
  const mbar = doc.getElementById('menubar');
  if (mbar) new MutationObserver(() => { markKeys(mbar); sizeMenus(mbar); }).observe(mbar, { childList: true, subtree: true });
  if (mbar && doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => sizeMenus(mbar));
  // a ghosted menu item's dots are the screen's too (the German 2.0's Optionen on the emulator, 25 Dec 2026, and the
  // English 2.1's captures of 22 Dec: white at the screen's x 1 mod 4 on even rows, 3 mod 4 on odd ones, whatever the menu)
  const menuGhost = (dd) => { const o = mbar.getBoundingClientRect(), u = parseFloat(getComputedStyle(dd).borderLeftWidth) / 2;
    for (const b of dd.querySelectorAll('button[role=menuitem]:disabled')) {
      const r = b.getBoundingClientRect(), v = r.height / 13;
      if (!(u > 0 && v > 0)) continue;
      const bx = Math.round((r.left - o.left) / u), by = Math.round((r.top - o.top) / v);
      b.style.setProperty('--am-gpos', `calc(${(((1 - bx) % 4) + 4) % 4} * var(--u)) calc(${(((0 - by) % 2) + 2) % 2} * var(--v))`);
    } };
  if (mbar) new MutationObserver((ms) => { for (const m of ms) if (m.target.classList && m.target.classList.contains('dropdown') && m.target.classList.contains('open')) menuGhost(m.target); })
    .observe(mbar, { subtree: true, attributes: true, attributeFilter: ['class'] });
  // a disabled button's dots are anchored to the window, not to the button (the emulator, 22 Dec 2026: white dots at the body's x 1 mod 4 on
  // its even rows, 3 mod 4 on its odd ones, whatever the button's place); the pattern's cell starts at its own 0,0, so it is shifted to suit
  let ghostQ = 0;
  const ghostPhase = () => { ghostQ = 0; for (const b of doc.querySelectorAll('.am-win .wbody button:disabled')) {
    const body = b.closest('.wbody'), u = body && parseFloat(getComputedStyle(body).getPropertyValue('--u')), v = body && parseFloat(getComputedStyle(body).getPropertyValue('--v'));
    if (!(u > 0 && v > 0)) continue;
    const r = b.getBoundingClientRect(), o = body.getBoundingClientRect(), bx = Math.round((r.left - o.left) / u), by = Math.round((r.top - o.top) / v);
    const at = `calc(${(((1 - bx) % 4) + 4) % 4} * var(--u)) calc(${(((0 - by) % 2) + 2) % 2} * var(--v))`;
    b.style.setProperty('background-position', at, 'important'); b.style.setProperty('--am-gpos', at); // (over the stylesheet's !important shorthand; --am-gpos for an .am-btn's dots, drawn over its words)
  } };
  new MutationObserver(() => { if (!ghostQ) ghostQ = requestAnimationFrame(ghostPhase); }).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });
  // Optionen > Kämpfe zeigen starts checked, as on the Amiga (the classic page's "review battles as they happen")
  if (optGet('battles', null) == null) { optSet('battles', true); a.Prefs.review = true; a.savePrefs(); }
  // A report's sound is the DOS table's (FUN_0010e1e6, 2.0: by the report's number, sound.pff's records as tools/extract/amiga.py names them),
  // played only when the card is stepped to (its one caller, FUN_0010e670): the card the bubble opens with is silent. "Ya!" (4001) is a fleet
  // sent to another star (FUN_001191f4), not its arrival, which plays the table's 1000: it had been given 4001, from the later versions
  // (Crossover 22, 26 Dec 2026)
  const base = TH().messageLook;
  if (base) TH().messageLook = (m, cur, x) => { const r = base.call(TH(), m, cur, x); return r && x && x.first ? Object.assign({}, r, { sound: null, silent: true }) : r; };
  // (and the step itself plays nothing: FUN_0010e670 plays only the next card's sound, and nothing as the last goes; the page played 7001 too, Crossover 56)
  TH().quietNext = true;
  // ("Why?" on a puzzling report, a modern convenience: js/why.js; the page puts its button on the card. This look's bars draw no least share, so no line; Crossover 46)
  TH().why = () => ({ line: false });
  // (Space answers an alert or question as Return does, a modern convenience: js/skins/classic/ui.js, Crossover 70; not a window with a field)
  TH().spaceBox = () => { const top = [...document.querySelectorAll('.scrim')].pop(), w0 = top && top.querySelector('.am-walert'); return w0 && !w0.querySelector('input, select, textarea') ? w0 : null; };
  stringCursor();
  void a;
}
function title(frameC, IMG, Sound) {
  const t = IMG[P + 'd1002'];
  if (!t || !t.width) return false;
  frameC.width = t.width; frameC.height = t.height;
  frameC.getContext('2d').drawImage(t, 0, 0);
  const nwc = document.querySelector('.am-nwc');
  if (nwc && !nwc.firstChild) nwc.append(img(P + 'a538'));
  Sound.play(2000);
  setTitle();
  layout();
  return true;
}

// ---------- Intuition's string gadget ----------
// The program's text fields are string gadgets with no StringExtend
// (FUN_001022ba: GadgetType 4, a StringInfo and nothing more), so Intuition
// draws their text itself: TEXTPEN (1) on BACKGROUNDPEN (0), active or not,
// and while one is being edited the cell under the cursor complemented (pen 0
// to 15, pen 1 to 14: Kickstart 2.04 on the emulator, 23 Dec 2026; AROS's
// strgadgets.c fills it with FILLPEN instead), a whole cell past the last
// character. A browser's caret is a line, so the skin hides
// it and draws that cell over the field.
const XSIZE = { HoFont9: 5, HoFont11: 6, HoFont13: 7, HoBold11: 7, HoCond9: 5, Topaz: 8 }; // each font's tf_XSize, from its file
function stringCursor() {
  const doc = document, ctx = doc.createElement('canvas').getContext('2d');
  let inp = null, box = null;
  const ok = (n) => n && n.tagName === 'INPUT' && (n.type === 'text' || n.type === 'search') && doc.documentElement.classList.contains('amiga') && !n.disabled && !n.readOnly;
  const place = () => {
    if (!inp || !box) return;
    if (!inp.isConnected) { drop(); return; }
    const cs = getComputedStyle(inp), r = inp.getBoundingClientRect();
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const pos = inp.selectionDirection === 'backward' ? inp.selectionStart : inp.selectionEnd, v = inp.value;
    const at = pos == null ? v.length : pos, ch = v[at] || ' ';
    const ls = parseFloat(cs.letterSpacing) || 0; // (asl's fields: 10 pixels a cell, the letter and its spacing: the emulator)
    const left = r.left + parseFloat(cs.borderLeftWidth || 0) + parseFloat(cs.paddingLeft || 0) + ctx.measureText(v.slice(0, at)).width + at * ls - inp.scrollLeft;
    // (the cell over the field's own line box, so its character sits where the field's does)
    // (--am-cursor-dy: the cell's rows start that many below the field's line box, where the field's text sits higher in its cell: asl's)
    const dy = parseFloat(cs.getPropertyValue('--am-cursor-dy')) || 0;
    let vpx = 0;
    if (dy && inp.parentNode) { const pv = el('span', { style: 'position:absolute;visibility:hidden;height:calc(100 * var(--v))' }); inp.parentNode.append(pv); vpx = pv.getBoundingClientRect().height / 100; pv.remove(); }
    const top = r.top + parseFloat(cs.borderTopWidth || 0) + parseFloat(cs.paddingTop || 0);
    let h = r.bottom - parseFloat(cs.borderBottomWidth || 0) - parseFloat(cs.paddingBottom || 0) - top + dy * vpx;
    // (the cell is the font's height, its line box, where the field is deeper: the program's fields, 13 rows in a 19-row field, the emulator 25 Dec 2026)
    if (!dy && parseFloat(cs.lineHeight) > 0) h = Math.min(h, parseFloat(cs.lineHeight));
    // (past the text the cell is the font's nominal width, tf_XSize, as Kickstart 2.04 drew it: 7 pixels after "Rover" in HoFont 13,
    // where a space is 4; the program's fonts' XSize read from their files, topaz 8's 8. In the field's own pixel unit, --u)
    let cw = ctx.measureText(ch).width + ls;
    const xs = at >= v.length ? XSIZE[String(cs.fontFamily).replace(/["']/g, '').split(',')[0].trim().replace(/Tall$/, '')] : 0;
    if (xs && inp.parentNode) {
      const probe = el('span', { style: 'position:absolute;visibility:hidden;width:calc(100 * var(--u))' });
      inp.parentNode.append(probe); const u = probe.getBoundingClientRect().width / 100; probe.remove();
      if (u > 0) cw = xs * u + ls;
    }
    Object.assign(box.style, { left: left + 'px', top: top + 'px', width: Math.max(1, cw) + 'px', height: Math.max(1, h) + 'px', font: ctx.font, lineHeight: cs.lineHeight,
      background: dy ? `linear-gradient(transparent ${dy * vpx}px, var(--am-red) 0)` : '' }); // (the cell dy rows down, its letter where the field's is)
    box.textContent = ch;
    box.hidden = left < r.left || left > r.right;
  };
  const drop = () => { if (box) box.remove(); if (inp) inp.classList.remove('am-editing'); box = null; inp = null; };
  doc.addEventListener('focusin', (e) => {
    drop();
    if (!ok(e.target)) return;
    inp = e.target; inp.classList.add('am-editing');
    box = el('span', { class: 'am-cursor', 'aria-hidden': 'true' }); doc.body.append(box);
    place();
  });
  doc.addEventListener('focusout', () => drop());
  if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', () => { if (inp) place(); }); // (a font that loads after the cell was measured)
  for (const ev of ['input', 'keyup', 'keydown', 'pointerup', 'select']) doc.addEventListener(ev, () => { if (inp) requestAnimationFrame(place); }, true);
  doc.addEventListener('selectionchange', () => { if (inp) place(); });
  window.addEventListener('resize', () => { if (inp) place(); });
  doc.addEventListener('scroll', () => { if (inp) place(); }, true);
}

// ---------- the ASL file requester ----------
// Spiel öffnen, Datei > Öffnen and Neues Spiel (FUN_00108904, FUN_0010840e, FUN_001084f2) ask asl.library's file
// requester for the galaxy, its hail string 716 "Name der zu öffnenden Galaxis:" ("Name der neuen Galaxis:" for a
// new one). Jake's captures 28: ASL draws the window itself, in English whatever the game's language (asl.library
// 37, before locale.library) and in the system font, Topaz: the title with the close, zoom and depth gadgets, the
// file list with its drawers marked "(Drw)" on an orange-gold cell and its scroller, the Pattern ("#?.HO!"), Drawer
// and File fields with their labels in white, the buttons OK, Disks, Parent and Cancel, and a sizing gadget in the
// cyan frame's bottom right. The page's "files" are the game this browser keeps; Disks stands for the disks (the
// browser's own file picker, to import a saved game).
let pendingGalaxy = null; // the name Neues Spiel's requester took, for Neue Galaxis erstellen
const ASL_DRAWERS = ['c', 's', 'libs', 'devs', 'fonts']; // (stand-ins: the system disk's drawers the capture lists)
function openAsl(mode) {
  const a = api(), doc = document, isNew = mode === 'new';
  const save = (() => { try { return localStorage.getItem('ho5.save'); } catch (e) { return null; } })();
  let name = null;
  if (save) { try { const g = HO.load(save); name = String((g.opts && g.opts.galaxy) || 'Galaxis').slice(0, 30); } catch (e) { name = null; } }
  const fileName = name ? name + '.Ho!' : null;
  let drawer = '';
  const fileIn = el('input', { class: 'am-field am-aslfile', value: isNew ? w('aslNewFile') : '', 'aria-label': 'File', spellcheck: 'false' });
  const drawIn = el('input', { class: 'am-field', value: '', 'aria-label': 'Drawer', spellcheck: 'false' });
  const patIn = el('input', { class: 'am-field', value: '#?.HO!', 'aria-label': 'Pattern', spellcheck: 'false' });
  const list = el('div', { class: 'am-asllist', role: 'listbox' });
  const fill = () => {
    list.replaceChildren();
    if (drawer) return; // (an empty drawer: the page keeps no files but the game)
    for (const d of ASL_DRAWERS) list.append(el('div', { class: 'am-aslrow am-asldrw', role: 'option', tabindex: 0, onclick: () => { drawer = d; drawIn.value = d; fill(); } }, raw(el('span', { class: 'am-asltag' }), '(Drw)'), raw(el('span'), d)));
    if (fileName) list.append(el('div', { class: 'am-aslrow', role: 'option', tabindex: 0,
      onclick: (e) => { for (const r of list.children) r.classList.toggle('sel', r === e.currentTarget); fileIn.value = fileName; },
      ondblclick: () => { fileIn.value = fileName; go(); } }, el('span', null, fileName)));
  };
  const go = () => {
    const f = fileIn.value.trim();
    if (!f) { a.beep(); return; }
    a.closeModal();
    // (the game's name is the file's up to its first ".", as typed: New Game, 0x108820, and Aufteilen the same)
    if (isNew) { pendingGalaxy = f.split('.')[0] || f; doc.getElementById('tnew').click(); return; }
    if (fileName && f === fileName) { const c = doc.getElementById('tcont'), ts = doc.getElementById('titlescreen'); if (ts && !ts.hidden && c && !c.hidden) c.click(); return; } // (a game being played is that one)
    a.toast(w('aslMissing'));
  };
  // (asl.library's own English: set as text after the page's translating el, which would put 'File' into Datei)
  const raw = (n, t) => { n.textContent = t; return n; };
  const lab = (t) => raw(el('span', { class: 'am-asllab' }), t);
  const scr = scroller(list, true);
  const body = el('div', { class: 'am-asl', translate: 'no', lang: 'en' }, // (asl.library draws in English whatever the language)
    el('div', { class: 'am-asllistf' }, list, scr),
    lab('Pattern'), patIn, lab('Drawer'), drawIn, lab('File'), fileIn,
    el('div', { class: 'am-aslbtns' }, raw(btn('x', go), 'OK'), raw(btn('x', () => { a.closeModal(); doc.getElementById('timport').click(); }), 'Disks'), raw(btn('x', () => { if (drawer) { drawer = ''; drawIn.value = ''; fill(); } else a.beep(); }), 'Parent'), raw(btn('x', () => a.closeModal()), 'Cancel')));
  fill();
  const win = amWin(isNew ? w('aslNew') : w('aslOpen'), body, 'am-wasl');
  const bar = win.querySelector('.wtitle');
  const close = bar.querySelector('.close'); if (close) bar.prepend(close);
  bar.append(gadget('zoom', 'Zoom', () => {}), gadget('depth', 'Depth', () => a.closeModal()));
  win.append(el('div', { class: 'am-sizeg', 'aria-hidden': 'true' }));
  fileIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  fileIn.focus(); fileIn.setSelectionRange(0, 0); // (asl activates the File field, for Open as for New: the emulator, full-22dec/asl-open.png)
  requestAnimationFrame(() => { if (scr._sync) scr._sync(); });
  return true;
}
const openAslLoad = () => openAsl('open');

// SpielInformation (FUN_0010ceca, table data+0x1d02, 544 x 158; "Game Information" in the English 2.1): Spieleintrag's Info..
// opens it. The cowboy (picture 238) on white in a frame; "Dies ist eine <size>, <density> und <shape> Galaxis mit <n> Menschen
// und <computers>." (string 691 with 705-709, 695-696, 697-701, 693 or 694) wrapped in the frame beside it; "Wir befinden uns im
// Jahre <year>." (692) below; on the right the game's people, seven rows with a scroll bar; Ok hands the name picked back to
// Spieleintrag's Name field. Seen on the emulator (17 Dec 2026, the English 2.1 on Kickstart 2.04).
let giSel = 0;
function openGameInfoAm(back) {
  const a = api(), G = a.G;
  if (!G) return;
  const o = G.opts || {};
  const size = { small: 'giSmall', medium: 'giMedium', large: 'giLarge', xl: 'giXl', huge: 'giHuge' }[o.size] || 'giMedium';
  const shape = { circle: 'giCircle', random: 'giRandom', ring: 'giRing', spiral: 'giSpiral', grid: 'giGrid' }[o.shape] || 'giRandom';
  const dens = o.density === 'sparse' || (typeof o.density === 'number' && o.density >= 50) ? 'giSparse' : 'giDense'; // (as rules-dos makeGalaxy reads it)
  const humans = G.players.filter(q => q.human), comps = G.players.length - humans.length;
  const text = w('giText', w(size), w(dens), w(shape), String(humans.length), comps ? w('giComps', comps) : w('giNoComps'));
  // (the row picked is the program's global 0x204a18: 0 at the start, so the first row is shown pressed, as on the emulator,
  // and the last pick after that; FUN_0010df3c hands it to the list without setting it)
  if (giSel >= humans.length) giSel = 0;
  let sel = giSel;
  const list = el('div', { class: 'am-girows' });
  const paint = () => list.replaceChildren(...humans.map((q, i) => el('div', { class: 'am-lrw' + (i === sel ? ' sel' : ''), role: 'option', tabindex: 0,
    onclick: () => { sel = giSel = i; paint(); } }, q.name)), ...Array.from({ length: Math.max(0, 7 - humans.length) }, () => el('div', { class: 'am-lrw am-lempty', 'aria-hidden': 'true' })));
  paint();
  const bar = scroller(list, true); bar.classList.add('am-gibar');
  const done = () => { a.closeModal(); back(sel >= 0 ? humans[sel].name : null); };
  tableWin(w('gameInfo'), 544, 158, [
    place(frame('am-gipic', el('div', { class: 'am-giwhite' }), img(P + 'd3520')), 16, 8, 80, 80),
    place(frame('am-gitext', el('p', null, text)), 112, 8, 168, 80),
    place(frame('am-giyear', el('p', null, w('giYear', String(G.year)))), 16, 96, 264, 24),
    place(frame('am-gilist', list, bar), 296, 8, 232, 144),
    place(btn(w('ok'), done, 'am-default'), 100, 132, 100, 20),
  ], 'am-wginfo');
  const win = document.querySelector('.win.am-wginfo');
  if (win) { amWrap(win.querySelector('.am-gitext > p'), 152); amWrap(win.querySelector('.am-giyear > p'), 248); }
}

// FUN_0011056a, the program's own word wrap (Game Information's two texts): a word ends at a space, except that a space
// after a digit stays in the word ("1 humans", "1 Computerplayer(s)."); a word goes on the next line when the words before
// it, each counted as its width plus the font's TxWidth (7 in HoFont 13, not the 4 of its space), and it pass the box's width;
// lines are TxHeight (13) apart. (The emulator, 17 Dec 2026: "This is a small, dense / and random galaxy with / 1 humans and /
// 1 Computerplayer(s).") The words are drawn with the font's own space after each (strcat " ", Text): only the count uses TxWidth.
// The Reports window's rows and the report card wrap with it too (txw 6, HoFont 11; 23 Dec 2026, below).
function amWrap(p, width, txw = 7) {
  if (!p) return;
  const t = p.textContent, words = [];
  let cur = '', bound = false;
  for (const c of t) {
    if (c === ' ' && !bound) { words.push(cur); cur = ''; continue; }
    if (c === ' ') bound = false; else if (c >= '0' && c <= '9') bound = true;
    cur += c;
  }
  words.push(cur);
  const lay = () => {
    const probe = el('span', { class: 'am-wrapprobe' }), unit = el('span', { class: 'am-wrapunit' });
    p.append(probe, unit);
    const U = unit.getBoundingClientRect().width / 100;
    const lines = [[]];
    let x = 0;
    for (const wd of words) {
      probe.textContent = wd;
      const wpx = U ? Math.round(probe.getBoundingClientRect().width / U) : 0;
      if (x + wpx > width) { lines.push([]); x = 0; }
      lines[lines.length - 1].push(wd);
      x += wpx + txw;
    }
    p.textContent = lines.map(l => l.join(' ')).join('\n');
  };
  lay();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (p.isConnected) { p.textContent = t; lay(); } });
}

// Spaceward Ho! Spieleintrag (capture 33; FUN_0010ce20, data+0x41a4): the program asks who is playing at the start of
// a game: "Identifizieren Sie sich:", Name, Paßwort, and Ok (ghosted until a name is typed), Info... and Abbruch.
// The remake keeps no passwords, so the field is there and used for nothing; Ok goes on to the first turn, Info...
// opens SpielInformation (above), whose Ok brings back here with the name picked, and Abbruch goes on too (there is no
// program to leave).
let identified = false; // (a new galaxy's player has identified already, in New Galaxy's Enter game: not asked again)
function spieleintrag(done, name0) {
  const a = api();
  if (!game()) return false;
  if (identified) { identified = false; return false; }
  const name = el('input', { class: 'am-field am-enname', maxlength: 20, 'aria-label': w('name'), spellcheck: 'false', autocomplete: 'off' });
  if (name0) name.value = name0;
  const pass = el('input', { class: 'am-field am-enpass', type: 'password', maxlength: 8, 'aria-label': w('password'), autocomplete: 'off' });
  let ok = null, info = null;
  const next = () => { a.closeModal(); done(); };
  ok = btn(w('ok'), () => { if (name.value.trim()) next(); });
  // (Info... is live whatever the Name field holds: FUN_0010de92 enables it when the galaxy has human players, as a game being
  // opened has; the emulator, 17 Dec 2026)
  info = btn(w('infoDots'), () => { const was = name.value; openGameInfoAm((n) => spieleintrag(done, n || was)); });
  const sync = () => { ok.disabled = !name.value.trim(); };
  name.addEventListener('input', sync);
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (name.value.trim()) next(); } });
  const body = el('div', { class: 'am-entry' },
    frame('am-enframe', el('p', { class: 'am-en1' }, w('identify')), el('p', { class: 'am-en2' }, w('name')), name, el('p', { class: 'am-en3' }, w('password')), pass),
    el('div', { class: 'am-enbtns' }, ok, info, btn(w('cancel'), next)));
  sync();
  const win = amWin(w('entryTitle'), body, 'am-wentry', { sticky: true });
  win.querySelector('.wtitle').append(gadget('depth', 'Depth', () => {}));
  name.focus();
  return true;
}

// ---------- what Jake's captures settle: the alert, the saving panel, the busy pointer, the dragged route ----------
// The alert (Jake's captures 27 and 45: Intuition's AutoRequest-style window on the screen): the title bar
// "Spaceward Ho!" with the depth gadget, the dithered frame, the standing cowboy (picture d3520) on white,
// the text on a grey panel, and the buttons at the bottom; the default one has the dark-red dotted frame.
function amigaAlert(kind, text, yes, own) {
  if (kind !== 'underfunded' || !game()) return false;
  const a = api();
  // Optionen > Warnungen ausgeben, off: the program doesn't warn, the turn just goes on
  if (!warningsOn()) { yes(); return true; }
  const win = alertWindow(own ? String(text) : w('colonyWarn'), [[w('ok'), () => { a.closeModal(); yes(); }], [w('cancel'), () => a.closeModal(), true]]);
  const bs = win.querySelectorAll('.am-abtn2 button'); a.markYesNo(win, bs[0], bs[1]); // (the typed yes or no of modern conveniences: js/skins/classic/ui.js markYesNo)
  // (the remake's "Why?", a modern convenience: js/why.js, at the panel's top right; not on Full Hoedown's jokes, which are their own words)
  const why = !own && a.whyAsk ? a.whyAsk(w('ok'), w('cancel')) : null, tx = win.querySelector('.am-atext');
  if (why && tx) { const wb = el('button', { type: 'button', class: 'whyb am-why', onclick: () => a.showWhy(why, () => { if (wb.isConnected) wb.focus(); }) }, a.tl('Why?')); tx.append(wb); }
  return true;
}
function alertWindow(text, buttons, o) {
  const a = api(); o = o || {};
  const body = el('div', { class: 'am-alert' }, el('div', { class: 'am-apic' }, img(P + (o.pic || 'd3520'))), el('div', { class: 'am-atext' }, el('p', null, text)),
    el('div', { class: buttons.length === 1 ? 'am-abtn1' : 'am-abtn2' }, ...buttons.map(([label, fn, dflt]) => btn(label, fn, dflt ? 'am-default am-dotted' : ''))));
  const win = amWin(w('about'), body, 'am-walert' + (o.cls ? ' ' + o.cls : ''), o.onClose ? { onClose: o.onClose } : undefined);
  win.querySelector('.wtitle').append(gadget('depth', 'Depth', () => a.closeModal()));
  // (Return takes the default button: Abbruch, as the capture has it)
  win.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const d = buttons.find(b => b[2]); if (d) d[1](); } });
  // (and with the keyboard on the page, after a click outside the alert: the window loop presses the current gadget on Return, FUN_00101916 @101b46-101c00;
  // Space's Enter comes this way too, Crossover 70)
  const onPage = (e) => { if (!win.isConnected) { document.removeEventListener('keydown', onPage); return; } if (e.key !== 'Enter' || e.defaultPrevented || e.target !== document.body) return; const top = [...document.querySelectorAll('.scrim')].pop(); if (!top || !top.contains(win)) return; e.preventDefault(); const d = buttons.find(b => b[2]); if (d) d[1](); };
  document.addEventListener('keydown', onPage);
  const d = win.querySelector('.am-default'); if (d) d.focus();
  if (o.cls && o.cls.includes('am-walertbig')) requestAnimationFrame(() => bigAlertLayout(win));
  return win;
}
// The big alert (the game won or lost, a picture beside the words), laid out as the program lays it out (FUN_001079f8 in the 2.0, the
// 2.1 the same): sized from its words, not fixed. With the picture P (149 x 151 here), the words' longest line T and their n lines, the
// buttons' longest word B and their number k, the window font 13 high and the screen's 16-row title bar and 4, 4, 2 borders: the inner
// width is max(T, k(B + 45)) + P.w + 54, the window that plus 8 wide and max(P.h + 2, 13n + 49) + 38 high, centred on the screen; the
// picture's frame at (14, 26), P.w + 4 by P.h + 2; the words' box from x 177 to the inner width - 6, y 26 to the window's height - 41, the
// words 12 in; each button B + 30 wide and 19 high at y height - 31, one centred under the box. Both frames recessed: black at the left
// (2) and top (1), white at the right (2) and bottom (1). Measured against the originals (25 Dec 2026, private
// audit/amiga-2.1/windows-25dec/won21-told.png and audit/amiga-2.0/windows-25dec/won-told-2090.png): their windows 468 and 471 wide
// from words 257 and 260 wide in this font, at 86 and 84, 32 down, and their buttons at 280 and 292, as these sums give.
function bigAlertLayout(win) {
  if (!win || !win.isConnected) return;
  const U = amUnits(win); if (!U.U || !U.V) return;
  const body = win.querySelector('.wbody') || win, wr = win.getBoundingClientRect(), br = body.getBoundingClientRect();
  const ox = (br.left - wr.left) / U.U, oy = (br.top - wr.top) / U.V;
  const width = (n) => { const r = document.createRange(); r.selectNodeContents(n); return Math.round(r.getBoundingClientRect().width / U.U); };
  const ps = [...win.querySelectorAll('.am-atext p')], bs = [...win.querySelectorAll('.am-abtn1 .am-btn, .am-abtn2 .am-btn')];
  const T = Math.max(0, ...ps.map(width)), B = Math.max(0, ...bs.map(width)), k = bs.length, PW = 149, PH = 151;
  const tw = k ? Math.max(T, k * (B + 45)) : T, inner = tw + PW + 54, Wd = inner + 8, Ht = Math.max(PH + 2, 13 * Math.max(1, ps.length) + 49) + 38;
  const u = (x) => `calc(${x} * var(--u))`, v = (y) => `calc(${y} * var(--v))`;
  const put = (n, x, y, w, h) => { if (!n) return; Object.assign(n.style, { left: u(x - ox), top: v(y - oy), width: u(w), height: v(h) }); };
  // (the page centres it; the program rounds the half pixel down, (screen - size) >> 1: a margin of -1 on an odd side moves the centred window
  // half a pixel back, on whole pixels, as the three-button alert's margin-top; a transform of half a pixel had blurred the dither)
  Object.assign(win.style, { width: u(Wd), height: v(Ht), marginLeft: Wd % 2 ? u(-1) : '', marginTop: Ht % 2 ? v(-1) : '' });
  const pic = win.querySelector('.am-apic'); put(pic, 14, 26, PW + 4, PH + 2);
  put(win.querySelector('.am-atext'), 177, 26, inner - 6 - 177 + 1, Ht - 41 - 26 + 1);
  const bw = B + 30, row = win.querySelector('.am-abtn1, .am-abtn2'); put(row, 177, Ht - 31, inner - 6 - 177 + 1, 19);
  bs.forEach((b, i) => { const x = k < 2 ? (inner - 177 + 4 - bw - 10) >> 1 : i * (bw + ((inner - 177 + 4 - k * bw - 10) / (k - 1) | 0)); Object.assign(b.style, { left: u(x), top: '0', width: u(bw), height: v(19), transform: 'none', textAlign: 'left', paddingLeft: u(Math.floor((bw - width(b)) / 2)), paddingRight: '0' }); b.dataset.amPinned = '1'; }); // (its word at (width - length) / 2, rounded down, as pinLabels does: it had pinned it for the old width)
}
// "Name a Star" (the English program's table at 202e3e, 216 x 128; German "Sterntaufe"; Jake's ks204 shot 841): "Please name a new
// star:", the name's field, Ok (dotted until a name is typed) and Cancel. Laid out in the classic page's own form (T.nameStarLayout),
// whose words about the remake's star names are kept out of sight.
function nameStarAmiga(f, { inp }) {
  const okB = f.querySelector('button[type=submit]'), cancel = f.querySelector('.btns button[type=button]');
  for (const n of [...f.children]) n.hidden = true;
  okB.textContent = w('ok'); cancel.textContent = w('cancel');
  okB.className = 'am-btn am-nsok'; cancel.className = 'am-btn am-nscancel';
  inp.classList.add('am-field', 'am-nsfield');
  const sync = () => { okB.disabled = !inp.value.trim(); }; inp.addEventListener('input', sync); sync();
  f.classList.add('am-nstar');
  f.append(frame('am-nsframe'), el('span', { class: 'am-nslabel' }, w('nameStarAsk')), inp, okB, cancel);
  // (the window's title: the classic page opens it without one when a skin lays it out; put in the title's own span, placed as every
  // window's title is: loose, it sat a row high, won21-name-star.png, 25 Dec 2026)
  requestAnimationFrame(() => { const t = f.closest('.win') && f.closest('.win').querySelector('.wtitle'); if (t && !t.textContent.trim()) { const sp = t.querySelector(':scope > span'); if (sp) { sp.textContent = w('nameStarTitle'); t.parentNode.classList.remove('notitle'); } else t.prepend(document.createTextNode(w('nameStarTitle'))); } const W = f.closest('.win'); if (W) { pinLabels(W); dotPhase(W); } setTimeout(() => inp.focus(), 30); });
  return 'am-win am-wnstar';
}
// "Neuer Spielstand wird gespeichert" over the star panel, with "Speichern der Galaxis" and a red bar with its
// percentage (capture 31): shown briefly when the game saves (End Turn's copy, Datei > Speichern)
let savingTimer = null;
function savingPanel() {
  const app = document.getElementById('app');
  if (!app || !game()) return;
  clearInterval(savingTimer);
  for (const n of document.querySelectorAll('.am-saving')) n.remove();
  const bar = el('div', { class: 'am-sbar' }), pct = el('span', { class: 'am-spct' }, '0%');
  const box = el('div', { class: 'am-saving', role: 'status' }, el('div', { class: 'am-sttl' }, w('savingTitle')),
    el('div', { class: 'am-sfr' }, el('p', null, w('savingLine')), el('div', { class: 'am-sprog' }, bar, pct)));
  app.append(box);
  let n = 0;
  savingTimer = setInterval(() => { n += 10; bar.style.width = n + '%'; pct.textContent = n + '%'; pct.style.left = `calc(${n}% + 4px)`; if (n >= 100) { clearInterval(savingTimer); setTimeout(() => box.remove(), 160); } }, 45);
}
// Datei > Speichern keeps this state for Datei > Zurücksetzen (the game file the Amiga wrote)
const SAVEDKEY = 'ho5.amiga.saved';
function savedSnapshot() { try { const o = JSON.parse(LS.get(SAVEDKEY) || 'null'); const G = game(); return o && G && o.id === G.gameId ? o.text : null; } catch (e) { return null; } }
// Speichern and Zurücksetzen are ghosted while nothing has changed since the file was opened or saved (the German 2.0,
// FUN_0010708c: Datei items 2 and 3 off while the word at 0x204640 is 0; the save, FUN_00109fe2, and Zug Ende clear it). What
// sets it is a change to what the game file holds: build orders, a new design, Aufteilen, a type or fleet marked for scrapping,
// Ausgaben anpassen, a spending or research bar, the build list's order, a fleet sent, a message (the program's eleven places).
// So a change is a difference in the file the remake would write, its view (the marked fleets, the windows' places) left out;
// unlike the flag, a change undone counts as none. The clean state: when the game, the year or the player changes, and at Speichern.
let clean = { key: null, fp: null, text: null };
// (the game object itself, not its gameId: a game opened from a file gets its id at the page's first save, after an order)
let cleanG = null;
const cleanKey = (G) => (G === cleanG ? 'g' : 'x') + '|' + G.year + '|' + G.cur;
function fileNow() {
  const G = game(); if (!G || !window.HOGameFile20) return null;
  try { const F = HOGameFile20.fromRemake(HO, G, false); return JSON.stringify([F.gms, F.glx, F.players.map(P => [P.plr, P.flt])]); } catch (e) { return null; }
}
function noteClean(force) {
  const G = game(); if (!G) return;
  const k = cleanKey(G); if (!force && clean.key === k) return;
  let text = null; try { text = HO.save(G); } catch (e) { /* (then Zurücksetzen has only Speichern's copy) */ }
  cleanG = G; clean = { key: cleanKey(G), fp: fileNow(), text };
}
function changed() {
  const G = game(); if (!G) return false;
  if (clean.key !== cleanKey(G)) noteClean();
  return clean.fp == null || fileNow() !== clean.fp; // (a game the file can't hold: as before, always on)
}
function saveGame() {
  const a = api(), G = a.G; if (!G) return;
  a.save(); LS.set(SAVEDKEY, JSON.stringify({ id: G.gameId, text: HO.save(G) }));
  noteClean(true);
  savingPanel();
}
// Zug Ende in 2000 asks "Wollen Sie alleine spielen?" (the German 2.0's End Turn, thunk_FUN_0010913c @00119a32): once every human has
// ended the year (FUN_001098b8), when the header's +0xc is still -1, the galaxy has fewer than 20 players and fewer than two humans, the
// first human is asked string 37 (FUN_00108096 kind 0: the question mark, Ja and Nein, Nein the default: the emulator, 25 Dec 2026,
// CLSF of 2000 written by the remake). Ja sets +0xc to 0 and the turn is worked out; Nein leaves it -1, so no turn runs and Zug Ende
// asks again. (Two humans or more are asked string 38 instead: the remake's hot seat has its own hand-over, as the DOS look's.) In the
// Amiga ruleset only (the question is the program's); the answer kept with the game, as js/skins/dos/ui.js playAloneWin's.
function playAloneAsk(g, go) {
  const a = api(); if (!g || g.year !== 2000 || g.alone20 || g.players.length >= 20 || !/^amiga(21)?$/.test(HO.rules(g).id)) return false;
  if (g.players.filter(p => p.human).length >= 2 || !a.me || !a.me()) return false;
  askSize(alertWindow(w('aloneAsk'), [[w('yes'), () => { g.alone20 = true; a.closeModal(); go(); }], [w('no'), () => a.closeModal(), true]], { pic: 'a539', cls: 'am-wask3 am-wask2' }));
  return true;
}
// A requester's size from its text (FUN_001079f8): the widest line's width t and the count of lines n make the window t + 113 by
// 100 + 13 (n - 1), the text box t + 21 by 34 + 13 (n - 1) and the buttons' row 53 + 13 (n - 1) down; the window centred on the screen,
// rounded down. (Measured: Zug Ende's question in the 2.0, one line of 152, 265 x 100 at 187,78; and the Close question's fixed sizes
// agree, the 2.0's three lines 392 x 126 with a box 300 x 60, the 2.1's two 368 x 113 with 276 x 47: the emulator, 25 Dec 2026.)
function askSize(win) {
  const p = win && win.querySelector('.am-atext p'); if (!p) return;
  const U = amUnits(win), lines = p.textContent.split('\n'), n = lines.length;
  const probe = el('span', { style: 'position:absolute;visibility:hidden;white-space:pre' }); p.append(probe);
  let t = 0; for (const l of lines) { probe.textContent = l; t = Math.max(t, Math.round(probe.getBoundingClientRect().width / (U.U || 1))); }
  probe.remove();
  const W = t + 113, H = 100 + 13 * (n - 1), box = win.querySelector('.am-atext'), row = win.querySelector('.am-abtn2');
  Object.assign(win.style, { width: `calc(${W} * var(--u))`, height: `calc(${H} * var(--v))`, marginLeft: W % 2 ? 'calc(-1 * var(--u))' : '', marginTop: H % 2 ? 'calc(-1 * var(--v))' : '' });
  Object.assign(box.style, { width: `calc(${t + 21} * var(--u))`, height: `calc(${34 + 13 * (n - 1)} * var(--v))` });
  Object.assign(row.style, { width: `calc(${t + 21} * var(--u))`, top: `calc(${53 + 13 * (n - 1)} * var(--v))` });
  // (every button the widest label and 30; two of them at the box's left and a column inside its right: Nein 56 in the 2.0)
  const bs = [...row.querySelectorAll('.am-btn')]; let bw = 0;
  for (const b of bs) { probe.textContent = b.textContent; row.append(probe); bw = Math.max(bw, Math.round(probe.getBoundingClientRect().width / (U.U || 1)) + 30); probe.remove(); }
  bs.forEach((b, i) => Object.assign(b.style, { width: `calc(${bw} * var(--u))`, left: i === bs.length - 1 && i ? `calc(${t + 20 - bw} * var(--u))` : '0', right: 'auto' }));
}
// Schließen with something changed asks first (FUN_00109a6e with string 35, the requester of kind 1: the question mark, image 539,
// and Ja, Nein, Abbruch, Abbruch the default; the emulator, 25 Dec 2026): Ja saves, then closes; Nein closes without saving;
// Abbruch stays. (Zug Ende asks nothing: the emulator, the same day, a one-person game with Speichern on.)
function closeAsk(go) {
  if (!game() || !changed()) return go();
  const a = api();
  alertWindow(w('closeAsk'), [[w('yes'), () => { a.closeModal(); saveGame(); go(); }], [w('no'), () => { a.closeModal(); go(); }], [w('cancel'), () => a.closeModal(), true]], { pic: 'a539', cls: 'am-wask3' });
}
// (back to the file as it was opened or last saved: the clean state, or Speichern's copy from before a reload)
function revertGame() {
  const a = api(), t = clean.text && clean.key === cleanKey(a.G || {}) ? clean.text : savedSnapshot(); if (!a.G || !t) return;
  a.confirmBox(w('revertAsk'), () => { a.openGameText(t); clean.key = null; });
}
// Optionen > Bildschirm: the pixels (the screen mode the Amiga asked for here)
let lastPointer = { x: 200, y: 40 };
document.addEventListener('pointermove', (e) => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);
// ---------- the Options and Galaxy windows of the program (Jake's ks204 shots 044-050; the English program's tables) ----------
// a slider's knob as Intuition places it (the program's kind 6 rows: the maximum, then the minimum and the visible 1; FUN_0010dc54 reads
// the value back as (max - min) x pot): the gadget w - 1 wide, two 16-pixel arrow boxes and the track's black line round an inner w - 35;
// the knob max(6, inner / n) wide, (inner - knob) x (v - min) / (max - min) in. Measured on the emulator (Control Time 4 of 1-30, Battle
// Speed 16 of 1-50, Computer Player 2 of 0-15, Construction 8 of 3-8 and 2 of 1-2: every knob to the pixel, 22 Dec 2026).
function amKnob(knob, w2, lo, hi, v) {
  // (the German 2.0's old look: the knob 2 columns inside a white frame of 2, so its run is 6 narrower, from the track's x 4: Konstruktion's
  // 7 of 39 at 8/8, 20 at 2/2 and 39 for a lone value, the emulator 25 Dec 2026)
  const old = document.documentElement.classList.contains('am-old');
  const inner = w2 - (old ? 41 : 35), n = hi - lo + 1, kw = Math.min(inner, Math.max(6, Math.ceil(inner / n)));
  const off = hi > lo ? Math.floor((inner - kw) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) : 0;
  knob.style.left = `calc(${(old ? 4 : 1) + off} * var(--u))`; knob.style.width = `calc(${kw} * var(--u))`;
}
// the track's dither is the window's pattern, anchored at the window's corner (the emulator: Battle Speed's window starts on an odd row,
// its track on an even one of the window, and matches unshifted; Computer Player's track, on an odd one, a row over): x, y the gadget's
// table place, the body being 4 across and 16 down in the window
function amPhase(track, x, y) { track.style.backgroundPosition = `calc(${(x + 16 + 4) % 2} * var(--u)) calc(${(y + 16) % 2} * var(--v))`; }
// the figure a slider draws (FUN_0010dcda): "%3ld " at the gadget's x less 44 (its track's: the table's x + 16), on the gadget's middle
const amFig = (v) => String(v).padStart(3) + ' ';
// a proportional slider with its arrows (the Construction window's, .am-cslide), its figure kept by the caller; w2 the table's width
function propSlider(lo, hi, get, set, label, w2, x, y) {
  const n = hi - lo + 1, knob = el('div', { class: 'am-cknob' });
  const track = el('div', { class: 'am-ctrack', onclick: (e) => { const r = track.getBoundingClientRect(); set(lo + Math.floor((e.clientX - r.left) / r.width * n)); paint(); } }, knob);
  const paint = () => { const v = get(); amKnob(knob, w2, lo, hi, v); box.setAttribute('aria-valuenow', v); };
  const step = (d) => { set(Math.max(lo, Math.min(hi, get() + d))); paint(); };
  const box = el('div', { class: 'am-cslide', role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': lo, 'aria-valuemax': hi,
    onkeydown: (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); step(-1); } if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); step(1); } } },
  el('button', { type: 'button', class: 'am-carrow l', 'aria-label': '-', tabindex: -1, onclick: () => step(-1) }), track, el('button', { type: 'button', class: 'am-carrow r', 'aria-label': '+', tabindex: -1, onclick: () => step(1) }));
  amPhase(track, x, y); paint(); return box;
}
const at2 = (x, y, w2, h) => `left:calc(${x} * var(--u));top:calc(${y} * var(--v));` + (w2 ? `width:calc(${w2} * var(--u));` : '') + (h ? `height:calc(${h} * var(--v));` : '');
const place = (node, x, y, w2, h) => { node.setAttribute('style', at2(x, y, w2, h)); return node; };
// a window from the program's table: its inner size, and the body's parts placed at the table's coordinates
function tableWin(title, W, H, parts, cls) {
  const body = el('div', { class: 'am-twin' }, ...parts);
  const win = amWin(title, body, 'am-wtable ' + (cls || ''));
  win.style.width = `calc(${W + 8} * var(--u))`; win.style.height = `calc(${H + 18} * var(--v))`;
  return win;
}
// Options > Battle Speed (table 202ffc, 280 x 152; ks204 shot 049): Fast to Slow on a slider of 1 to 50 with its figure, "Animated
// Battle"; Ok. The figure is the ruleset's battle speed (the Amiga's: Delay ticks, 1 to 50, 16 at first; rules-amiga.js options);
// Animated Battle the remake's fully animated battles. (It had shown the DOS rules' 10 to 60 less 10: corrected 22 Dec 2026.)
function openBattleSpeedAm() {
  const a = api(), G = a.G, BS = HO.rules(G).options && HO.rules(G).options.battleSpeed, P = a.Prefs;
  const lo = BS ? BS.min : 1, hi = BS ? BS.max : 50;
  let v = P.battleSpeed != null && P.battleSpeed >= lo && P.battleSpeed <= hi ? P.battleSpeed : (BS ? BS.def : 16);
  const fig = el('span', { class: 'am-tfig' }, amFig(v));
  const sl = propSlider(lo, hi, () => v, (x) => { v = x; fig.textContent = amFig(v); }, w('mBattleSpeed'), 200, 48, 30);
  const anim = el('input', { type: 'checkbox', checked: P.fullAnim !== false ? 'checked' : false });
  tableWin(w('mBattleSpeed'), 280, 152, [
    place(frame(''), 16, 8, 248, 104), place(el('span', null, w('fast')), 48, 10), place(el('span', { class: 'am-right' }, w('slow')), 200, 10, 40),
    place(fig, 48 - 28, 30 + 1), place(sl, 48, 30, 200, 13),
    place(el('label', { class: 'am-radio am-center' }, anim, el('span', null, w('animBattle'))), 40, 80, 200, 20),
    place(btn(w('ok'), () => { P.battleSpeed = BS && v === BS.def ? null : v; P.fullAnim = anim.checked; a.savePrefs(); a.closeModal(); }, 'am-default'), 90, 128, 100, 20)]);
}
// Options > Control Time (table 2030b0, 264 x 142; ks204 shot 048): the three lines about it, "Pause" with its figure on a slider of
// 1 to 30 (the table's kind 6 row; it had been 0 to 30); Ok. The program's polling of a shared game file; nothing in the remake polls, so the figure is kept and does nothing.
function openControlTimeAm() {
  const a = api(); let v = optGet('poll', 4);
  if (!(v >= 1 && v <= 30)) v = 4;
  const fig = el('span', { class: 'am-tfig' }, amFig(v));
  tableWin(w('mPoll'), 264, 142, [
    place(frame(''), 16, 8, 232, 56), place(frame(''), 16, 72, 232, 32),
    place(el('span', null, w('ctl1')), 32, 16), place(el('span', null, w('ctl2')), 32, 31), place(el('span', null, w('ctl3')), 32, 46),
    place(el('span', null, w('pause')), 32, 83), place(fig, 96 - 28, 82 + 1),
    place(propSlider(1, 30, () => v, (x) => { v = x; fig.textContent = amFig(v); }, w('pause'), 140, 96, 82), 96, 82, 140, 13),
    place(btn(w('ok'), () => { optSet('poll', v); a.closeModal(); }, 'am-default'), 84, 114, 100, 20)]);
}
// Options > Autoplay: "Computer Player" (table 202edc, 304 x 182; ks204 shot 050): Computer plays for me / Mark my turns done. /
// Thanks, i can play by myself; "In autoplay messages will disappear after" so many seconds (0 to 15); Ok. Played by the classic
// page's auto play, until "Thanks, i can play by myself" is chosen (or the game is over).
let AUTO = null;
function openComputerPlayerAm() {
  const a = api(); let mode = ['self', 'end', 'computer'][a.autoState() - 1], secs = optGet('autoSecs', 2);
  const fig = el('span', { class: 'am-tfig' }, amFig(secs));
  const radio = (m, label, y) => place(el('label', { class: 'am-radio' }, el('input', { type: 'radio', name: 'am-cp', checked: mode === m ? 'checked' : false, onchange: () => { mode = m; } }), el('span', null, label)), 33, y, 240, 20);
  tableWin(w('cpTitle'), 304, 182, [
    place(frame(''), 16, 8, 272, 72), place(frame(''), 16, 88, 272, 56),
    radio('computer', w('cp1'), 12), radio('end', w('cp2'), 34), radio('self', w('cp3'), 56),
    place(el('span', null, w('cpSecs')), 31, 90), place(fig, 50 - 28, 109 + 1),
    place(propSlider(0, 15, () => secs, (x) => { secs = x; fig.textContent = amFig(secs); }, w('cpSecs'), 220, 50, 109), 50, 109, 220, 13),
    place(el('span', null, w('seconds')), 31, 130),
    place(btn(w('ok'), () => {
      optSet('autoSecs', secs); a.closeModal();
      if (AUTO) { AUTO.stopped = true; AUTO = null; }
      if (mode === 'self') a.setAutoState(1); else if (a.G && !a.G.over) a.runAutoPlay(AUTO = { turns: 100000, computer: mode === 'computer', won: false, lost: false, news: false, every: secs });
    }, 'am-default'), 103, 154, 100, 20)]);
}
// Galaxy > Send Message (table 202bb6, 522 x 182; ks204 shots 044-047): "To:" and "What:" by a column of four cells (48 x 42) that
// fill as the message is made, a grid of 5 x 4 cells of choices beside it: whom, then i like / i don`t like / i own, then Star or
// Player, then which; a click on a cell in the column takes the message back to it; Send once all four are chosen, Cancel. The
// ruleset's canned messages (rs.cannedChat), as the DOS skin's chatDos sends them.
function openSendMessageAm() {
  const a = api(), G = a.G, ME = a.ME, C = HO.rules(G).cannedChat; if (!C) return false;
  const tos = C.to(G, ME), ok = tos.filter(o => !o[2]);
  if (!ok.length) { a.toast(HO.say(G, HO.DATA.alerts[6] || 'There is no one else to send something to.')); return true; }
  const hat = (q) => 'i' + (q.id === ME ? (q.female ? 1500 : 1000) : (q.female ? 2500 : 2000) + ((q.face || 0) % 20));
  const pl = (id) => G.players[+id];
  const VERB = ['iLike', 'iDislike', 'iOwn'];
  let step = 0; const ch = [null, null, null, null];
  const cell = (c, x, y, onclick) => {
    const pic = c.star != null ? (() => { const look = a.starLook(c.star); return look && a.A.img[look.base] ? el('img', { src: a.A.img[look.base], alt: '' }) : el('span'); })() : c.icon ? img(P + c.icon) : el('span');
    return place(el('div', { class: 'am-mcell' + (c.off ? ' off' : '') + (onclick ? '' : ' am-lempty'), role: onclick ? 'button' : null, tabindex: onclick ? 0 : null, onclick }, pic, el('span', { class: 'am-mcap' }, c.name || '')), x, y, 48, 42);
  };
  const choices = () => {
    if (step === 0) return tos.map(o => ({ id: String(o[0]), name: o[1], icon: pl(o[0]) ? hat(pl(o[0])) : null, off: !!o[2] }));
    if (step === 1) return C.actions.map((x, i) => ({ id: i, i, name: w(VERB[i]), icon: 'i' + (3000 + i) }));
    if (step === 2) return C.actions[ch[1].i].parts[0][2].map((o, i) => ({ id: i, i, name: w(o[1] === 'players' ? 'player' : 'starW'), icon: o[1] === 'players' ? hat(G.players[ME]) : 'i3010', kind: o[1] }));
    const kind = ch[2].kind;
    return C.list(G, ME, kind, a.UI.sel).map(o => ({ id: String(o[0]), name: o[1], icon: kind === 'players' && pl(o[0]) ? hat(pl(o[0])) : null, star: kind !== 'players' ? +o[0] : null, off: !!o[2] }));
  };
  const leftBox = el('div', { class: 'am-mleft' }), gridBox = el('div', { class: 'am-mgrid' });
  const sendB = btn(w('send'), () => {
    const r = HO.sendCanned(G, ME, C.make(G, ME, isNaN(+ch[0].id) ? ch[0].id : +ch[0].id, ch[1].i, [ch[2].i, isNaN(+ch[3].id) ? ch[3].id : +ch[3].id]));
    if (r === 'limit') { a.chatLimitToast(); return; } if (r !== 'ok') return; a.Sound.play(5000); a.closeModal(); a.save();
  });
  const refresh = () => {
    leftBox.replaceChildren(...ch.map((c, i) => (c ? cell(c, 50, 7 + 43 * i, () => { for (let k = i; k < 4; k++) ch[k] = null; step = i; refresh(); }) : cell({}, 50, 7 + 43 * i, null))));
    const list = step > 3 ? [] : choices();
    gridBox.replaceChildren(...list.map((c, k) => cell(c, 120 + 50 * (k % 5), 7 + 43 * Math.floor(k / 5), c.off ? null : () => {
      ch[step] = { id: c.id, i: c.i, name: c.name, icon: c.icon, star: c.star, kind: c.kind };
      step = ch[1] && ch[1].i === 2 && step === 1 && C.actions[2].parts[0][2].length === 1 ? (ch[2] = { id: 0, i: 0, name: w('starW'), icon: 'i3010', kind: C.actions[2].parts[0][2][0][1] }, 3) : step + 1;
      refresh();
    })));
    sendB.disabled = !(step > 3);
  };
  tableWin(w('sendTitle'), 522, 182, [
    place(el('span', { class: 'am-right' }, w('toW')), 0, 12, 40), place(el('span', { class: 'am-right' }, w('whatW')), 0, 55, 40),
    place(frame('am-recess'), 48, 6, 52, 173), place(frame('am-recess'), 118, 6, 252, 173), leftBox, gridBox, place(scroller(gridBox, true), 370, 6, 16, 174),
    place(sendB, 406, 110, 100, 20), place(btn(w('cancel'), () => a.closeModal(), 'am-default'), 406, 140, 100, 20)], 'am-wsend');
  refresh();
  return true;
}
// Options > ScreenMode: "Sreenmode Preferences" (sic; the English program's table at 2032e2, 552 x 160; German "Bildschirmeinstellung";
// Jake's capture 144): seven mode rows (the screen modes asl offers, empty in the capture), "Select screen resolution / and number
// of colors" with the colours on a cycle button, Ok and Cancel. Here the rows are the remake's two pixel shapes (the Amiga monitor's
// tall pixels, square ones); the colours button shows "16 Colors" dotted, as the remake has the 16-colour pictures only.
function screenMenu() {
  const a = api(); let pick = pixMode();
  const modes = [['tall', w('tall')], ['square', w('square')]];
  const rows = el('div', { class: 'am-smrows' });
  const paint = () => rows.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const m = modes[i];
    return el('div', { class: 'am-smrow' + (m && m[0] === pick ? ' sel' : '') + (m ? '' : ' am-lempty'), style: `top:calc(${10 + 20 * i} * var(--v))`, role: m ? 'option' : null, tabindex: m ? 0 : null,
      onclick: m ? () => { pick = m[0]; paint(); } : null }, m ? m[1] : '');
  }));
  paint();
  const cyc = btn(w('colors16'), () => {}, 'am-ccycle'); cyc.disabled = true;
  const body = el('div', { class: 'am-smode' }, frame('am-smf1'), frame('am-smf2'), rows, scroller(rows, true),
    el('span', { class: 'am-sml1' }, w('smLine1')), el('span', { class: 'am-sml2' }, w('smLine2')), cyc,
    el('div', { class: 'am-smbtns' }, btn(w('ok'), () => { a.closeModal(); if (pick !== pixMode()) setPixels(pick); }), btn(w('cancel'), () => a.closeModal(), 'am-default')));
  amWin(w('smTitle'), body, 'am-wsmode');
}
// Fenster > Fenster aufräumen: the windows back where the program put them
function tidyWindows() {
  const a = api();
  techPos = null; newsSize = null;
  for (const n of document.querySelectorAll('#app > #am-tech')) n.remove();
  LS.set(TECHFRONT, '1'); LS.set(NEWSKEY, '1');
  if (a && a.G) { a.renderPanel(); a.renderMsg(); }
}
// The game's busy pointer (capture 25): the letters W, A, I, T running diagonally, in yellow and red, while a
// turn runs (T.busy from the classic page's turn); kept at least half a second, as the turn itself is quick here
let busyAt = 0, busyTimer = null;
function busyCursor() {
  const G5 = { W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'], A: ['.XXX.', 'X...X', 'XXXXX', 'X...X', 'X...X'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'], T: ['XXXXX', '..X..', '..X..', '..X..', '..X..'] };
  const col = { W: '#dddd99', A: '#ff3333', I: '#ff3333', T: '#ff3333' };
  let r = '';
  'WAIT'.split('').forEach((ch, i) => G5[ch].forEach((row, y) => row.split('').forEach((c, x) => { if (c === 'X') r += `<rect x='${i * 7 + x}' y='${i * 4 + y}' width='1' height='1' fill='${col[ch].replace('#', '%23')}'/>`; })));
  const wd = 26, ht = 17, k = Math.max(1, Math.round(PX.x)), kv = Math.max(1, Math.round(PX.y));
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${wd} ${ht}' width='${wd * k}' height='${ht * kv}' shape-rendering='crispEdges' preserveAspectRatio='none'%3E${r.replace(/</g, '%3C').replace(/>/g, '%3E')}%3C/svg%3E") 0 0, wait`;
}
function busy(on) {
  const root = document.documentElement;
  if (on) { busyAt = Date.now(); clearTimeout(busyTimer); root.style.setProperty('--am-busy', busyCursor()); root.classList.add('am-busy'); return; }
  clearTimeout(busyTimer);
  busyTimer = setTimeout(() => root.classList.remove('am-busy'), Math.max(0, 500 - (Date.now() - busyAt)));
}
// A route while it is dragged, as the program draws it (FUN_00119570 for each leg of the path FUN_00117416 found, FUN_0011960e the leg,
// FUN_0010f112 its shape; read 26 Dec 2026 and set against the emulator, Crossover 54). Each leg runs from one star's point to the next's
// (the cell's corner, one to the right, and half the cell: the page's star middles) and is the outline of Windows 2.0's shape (js/skins/dos
// winLeg, point for point): a band 2 wide, L = half its length (a whole square root), with a head 12 back and 14 aside at each end when the
// star is in reach and none when it isn't (seen: Gedi to Alshain both, to Delta and from a star with no fleet neither), turned by the same
// table of sines (DAT_002006dc, DAT_002009ac: Windows' and DOS's own, LEGT below) and drawn with Move and Draw in pen 14, white. The number
// is the leg's distance (the fleet panel's "Entf"), not the turns: in pen 14 on a pen 1 (black) box from the middle by the angle (the table
// is Windows' too), the box as wide as the number and 4, 11 high, the number 2 in. Nothing until the pointer has been over another star; over
// empty space the line stays on the last one (T.dragKeep). (The page draws no other route in this skin: T.routes false.)
const LEGT = { 30: 49, 90: 99, 150: 50, 210: -49, 270: -99, 330: -50 }, LEGC = { 60: 50, 120: -49, 180: -99, 240: -50, 300: 49 }, a360 = (a) => ((a % 360) + 360) % 360;
const legSin = (a) => LEGT[a = a360(a)] || Math.trunc(Math.sin(a * Math.PI / 180) * 100), legCos = (a) => LEGC[a = a360(a)] || Math.trunc(Math.cos(a * Math.PI / 180) * 100);
function legAngle(x1, y1, x2, y2) { // (FUN_0010f37a: 0 up, clockwise; a line at exactly 45 degrees counts as 44, as in both PC programs)
  const dx = x2 - x1, dy = y2 - y1, D = 57.29577;
  if (!dx && !dy) return 0;
  const a = Math.abs(dy) >= Math.abs(dx) ? Math.trunc(Math.atan(-dx / dy) * D) + (dy > 0 ? 180 : 0) : Math.trunc(Math.atan(dy / dx) * D) + (dx < 0 ? 270 : 90);
  return a < 0 ? a + 360 : a;
}
const LEGLABEL = (a) => (a < 0x17 || a > 0x152 ? [5, 5] : a < 0x44 ? [5, 10] : a < 0x71 ? [0, -3] : a < 0x9e ? [2, -3] : a < 0xcb ? [5, 5] : a < 0xf8 ? [5, 10] : a < 0x125 ? [0, -3] : [2, -3]);
function legShape(x1, y1, x2, y2, ok) {
  const a = legAngle(x1, y1, x2, y2), L = Math.trunc(Math.trunc(Math.hypot(x2 - x1, y2 - y1)) / 2), mx = Math.trunc((x1 + x2) / 2), my = Math.trunc((y1 + y2) / 2);
  let b = a; if (a === 180 || a === 270) b -= 180;
  const turn = b === 90; if (turn) b = 0;
  const P = [[1, L - 2], [1, 2 - L]];
  if (ok) P.push([12, 10 - L], [14, 8 - L], [0, -L], [-14, 8 - L], [-12, 10 - L]);
  P.push([-1, 2 - L], [-1, L - 2]);
  if (ok) P.push([-12, L - 10], [-14, L - 8], [0, L], [14, L - 8], [12, L - 10]);
  const c = legCos(b), sn = legSin(b);
  const Q = P.map(([x, y]) => { const q = [Math.trunc((x * c - y * sn) / 100), Math.trunc((x * sn + y * c) / 100)]; return turn ? [q[1] + mx, q[0] + my] : [q[0] + mx, q[1] + my]; });
  return { Q, a, mx, my };
}
function amDraw(put, x0, y0, x1, y1) { // (graphics.library's Draw: a one-pixel line, both ends drawn)
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx - dy;
  for (;;) { put(x0, y0); if (x0 === x1 && y0 === y1) return; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
}
let quoOnce = false;
// the fleet a press on a star takes: the one its panel shows (the star's own choice, +0x30), else its first
const fleetHereAm = (sid) => { const a = api(), here = a.fleetOrder(a.G.fleets.filter(q => q.owner === a.ME && q.star === sid && q.to == null && !q.sat)); return here.find(q => q.id === a.UI.selFleet) || here[0] || null; };
function dragRoute(cx, d) {
  if (!d.star) return true;
  const r = (v) => Math.round(v);
  const legs = d.legs && d.legs.length > 1 ? d.legs.slice(1).map((q, i) => ({ a: d.legs[i], b: q, dist: q.dist })) : [{ a: { x: d.x1, y: d.y1 }, b: { x: d.x2, y: d.y2 }, dist: d.dist }];
  cx.save(); cx.imageSmoothingEnabled = false;
  for (const l of legs) {
    const S = legShape(r(l.a.x), r(l.a.y), r(l.b.x), r(l.b.y), !!d.ok);
    cx.fillStyle = '#ffffff';
    const put = (x, y) => cx.fillRect(x, y, 1, 1);
    S.Q.forEach((p, i) => { const q = S.Q[(i + 1) % S.Q.length]; amDraw(put, p[0], p[1], q[0], q[1]); });
    if (l.dist != null) {
      const t = String(l.dist), [ox, oy] = LEGLABEL(S.a);
      cx.font = TH().mapFont(); cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.letterSpacing = '0px';
      const tw = Math.round(cx.measureText(t).width), x = S.mx + ox, bot = S.my + oy;
      cx.fillStyle = '#000000'; cx.fillRect(x, bot - 11, tw + 5, 12);
      cx.fillStyle = '#ffffff'; cx.fillText(t, x + 2, bot - 2);
    }
  }
  cx.restore();
  return true;
}

// ---------- menus: the Amiga's German names, its windows, the pixels ----------
// The Amiga's menus (ho!, the menu table at data+0x430, built with
// FUN_00102d98 in the screen's font, HoFont 13): Datei, Optionen, Schiffe,
// Galaxis, Fenster, Info. The remake's commands go into them, under the
// Amiga's own words where the Amiga has the command (MENU_DE also notes its
// Amiga-key), and the rest under their own.
const MENU_DE = {
  'New game…': ['Neu', null], 'Quit to title': ['Schließen', 'W'], 'End turn and switch players': ['Zug Ende & Spielerwechsel', 'Y'],
  'Auto play…': ['Autospiel', null], 'Force end turn…': ['Zugende erzwingen', null], 'Zoom in': ['Vergrößern', '+'], 'Zoom out': ['Verkleinern', '-'],
  'List all fleets…': ['Liste der Flotten', 'L'], 'List explored stars…': ['Liste der Sterne', 'T'], 'Send a message…': ['Funkspruch', 'F'],
  'Fix spending': ['Ausgaben anpassen', null], 'Scrap ship types…': ['Schiffstypen', null], 'Players and alliances…': ['Spielervergleich', 'C'],
  'Build ships at selected colony…': ['Schiffbau', 'B'],
};
const AKEYS = []; // { key, labels (German, English), fn, feat, match }: the items with an Amiga-key
// the glyph and letter at the right of an item (Intuition's, for COMMSEQ items: FUN_00102d98 sets
// COMMSEQ and the letter for each '~' in the menu table and leaves 32 pixels for them)
function markKeys(root) {
  for (const b of root.querySelectorAll('.dropdown button[role=menuitem]')) {
    if (b.querySelector('.am-akey, .mkey')) continue; // (an item the classic page gave its key already: the glyph is .mkey's)
    const t = b.textContent.trim(), te = enOf(b), k = AKEYS.find(x => x.labels.includes(t) || x.labels.includes(te) || (x.match && (x.match(t) || x.match(te))));
    if (k) b.append(el('span', { class: 'am-akey', 'aria-hidden': 'true' }, k.key));
  }
}
// Each menu's width as the program sets it (FUN_00102d98 @102eca-102f6a, read from the 68000 code on 22 Dec 2026; the
// decompile garbles it): an item's Width is 16 for a toggle ('^', its text at 16), 32 more for an Amiga key ('~' and the
// letter), and the TextLength of its text in HoFont 13 counted over the whole table entry's length, prefix included, so
// it runs past the text into the NUL and the next entry ("1", its '^' or '~', or "0" before the next menu); every item
// gets the widest one's. On the emulator (Kickstart 2.04) this gives each box to the pixel: Project 194, Options 136,
// Ships 167, Galaxy 144, Windows 155 (docs/amiga-skin.md, "The menus on the emulator"). Intuition then puts the key's
// letter in a cell as wide as the menu's widest key letter and 1 more, at the select box's right end, the glyph 3 pixels
// before it. The Ships items start as padded placeholders (SHIPS_FIRST below), so that box keeps its first width.
const NUL_ADV = 9; // HoFont 13's default glyph (characters outside 32-255: the table's NUL), kern + space
// The Ships menu's first labels, which size its box for good (the program relabels those items later, FUN_00102d98 runs once):
// the German 2.0's menu table (its program, hunk 3, read 25 Dec 2026) and the English 2.1's (texte.pff string 842,
// assets/skins/amiga/strings-en.json), spaces included. Keyed by the item's Amiga-key; '' is the last item, which has none.
// Other languages have no original table: there the box is measured from the labels shown.
const SHIPS_FIRST = {
  v20de: { G: 'Keine Schiffe da', B: 'Kein Bau hier möglich  ', V: 'Verschrotten      ', '': 'Kein Kampf hier         ' },
  v21en: { G: 'No Ships             ', B: 'No Building possible ', V: 'Scrap                ', '': 'No Battle here          ' },
};
const MCTX = document.createElement('canvas').getContext('2d');
function sizeMenus(root) {
  for (const dd of root.querySelectorAll('.dropdown')) {
    const items = [...dd.querySelectorAll('button[role=menuitem]')];
    if (!items.length) continue;
    const u = parseFloat(getComputedStyle(dd).borderLeftWidth) / 2;
    if (!(u > 0)) continue;
    const cs = getComputedStyle(items[0]);
    MCTX.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const adv = (c) => (c === '\0' ? NUL_ADV : MCTX.measureText(c).width / u);
    const TL = (str) => [...str].reduce((a, c) => a + adv(c), 0);
    const key = (b) => { const k = b.querySelector('.am-akey, .mkey'); return k ? k.textContent.trim() : ''; };
    const shown = (b) => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    const keys = items.map(key).join('');
    const first = keys === 'NLGBV' ? SHIPS_FIRST[(v20() ? 'v20' : 'v21') + lang()] : null;
    const label = (b, i) => (first && i > 0 && first[key(b)] != null && (key(b) || i === items.length - 1) ? first[key(b)] : shown(b));
    const entry = (b, i) => '1' + (b.classList.contains('check') ? '^' : '') + (key(b) ? '~' + key(b) : '') + label(b, i);
    let mw = 0, kw = 0;
    items.forEach((b, i) => {
      const chk = b.classList.contains('check'), k = key(b), p = (chk ? 1 : 0) + (k ? 2 : 0);
      const after = '\0' + (items[i + 1] ? entry(items[i + 1], i + 1) : '0');
      mw = Math.max(mw, (chk ? 16 : 0) + (k ? 32 : 0) + TL(label(b, i) + after.slice(0, p)));
      if (k) kw = Math.max(kw, TL(k) + 1);
    });
    dd.style.setProperty('--am-mw', String(Math.ceil(mw - 0.01)));
    if (kw) dd.style.setProperty('--am-kw', String(Math.round(kw)));
  }
}
const KEYCODES = { '+': ['Equal', 'NumpadAdd', 'BracketRight'], '-': ['Minus', 'NumpadSubtract', 'Slash'] };
document.addEventListener('keydown', (e) => {
  if (!document.documentElement.classList.contains('amiga') || e.altKey || e.repeat || (e.shiftKey && api() && !api().Prefs.shiftKeys) || !(e.shiftKey ? !e.ctrlKey && !e.metaKey : e.ctrlKey !== e.metaKey)) return; // (Ctrl, ⌘ or Shift, as in every skin; Alt did it until 9 Dec 2026)
  const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const k = AKEYS.find(x => (KEYCODES[x.key] || ['Key' + x.key, 'Digit' + x.key]).includes(e.code));
  if (!k) return;
  const G = game();
  if (k.feat && !(typeof k.feat === 'function' ? k.feat() : G && HO.feature(G, k.feat))) return;
  if (k.ghost && k.ghost()) return;
  e.preventDefault(); k.fn();
});
const menuWord = (label) => {
  if (typeof label !== 'string' || !de()) return label; // (in another language, the classic page's own words in it)
  const m = MENU_DE[label];
  if (m) return m[0];
  // the remake's own items (Preferences…, Export this game…): its German (js/ui-text.js), looked up as the page
  // writes it, with "…" ("..." too, as an earlier version wrote it), then written with three dots
  // (HoFont has no "…": the Amiga writes three dots); the Amiga-keys are the Amiga's, the remake's keys stay its own
  const g = window.HOUI ? HOUI.tr(label, 'de') : label;
  return (g !== label ? g : window.HOUI ? HOUI.tr(label.replace(/\.\.\.$/, '…'), 'de') : label).replace(/…/g, '...');
};
// The skin's own preferences (the Optionen menu's toggles, kept in this browser)
const OPTKEY = 'ho5.amiga.opts';
const optGet = (k, d) => { try { const o = JSON.parse(LS.get(OPTKEY) || '{}'); return o[k] != null ? o[k] : d; } catch (e) { return d; } };
const optSet = (k, v) => { try { const o = JSON.parse(LS.get(OPTKEY) || '{}'); o[k] = v; LS.set(OPTKEY, JSON.stringify(o)); } catch (e) { /* (no storage) */ } };
// Warnungen ausgeben: the warnings the program gives at End Turn (js/skins/amiga/ui.js amigaWarn)
const warningsOn = () => optGet('warn', true) !== false;
function menus(M, ho) {
  const a = () => api();
  const G0 = () => a().G, me0 = () => G0() && a().me();
  // the menus as the real Amiga showed them (Jake's captures 35-42; docs/amiga-skin.md "Real-Amiga captures"):
  // each item [label, action, feature, checked, ghosted], and its Amiga-key
  const cmdBy = (re) => commands().find(c => re.test(c.en || ''));
  const C = { Game: M.Game, Ships: M.Ships, Galaxy: M.Galaxy, View: M.View, Help: M.Help }; // (the classic page's lists, kept: M is emptied below)
  const classicItem = (menu, en) => (C[menu] || []).find(it => it[0] === en || (typeof it[0] === 'function' && it[0]() === en));
  const classicFn = (menu, en) => { const it = classicItem(menu, en); return it ? it[1] : null; };
  const splitNow = () => { const A2 = a(), G = A2.G; if (!G) return; const f = A2.curFleet() || G.fleets.find(x => x.owner === A2.ME && x.star === A2.UI.sel && x.to == null && !x.sat); if (f) openSplitter(f); else A2.toast(w('pickFleet')); };
  const ownStar = () => { const A2 = a(), G = A2.G; return G && A2.UI.sel != null && G.stars[A2.UI.sel].owner === A2.ME ? G.stars[A2.UI.sel] : null; };
  const fleetHere = () => { const A2 = a(), G = A2.G; return !!G && (!!A2.curFleet() || (A2.UI.sel != null && G.fleets.some(x => x.owner === A2.ME && x.star === A2.UI.sel && x.to == null && !x.sat))); };
  const zoomIdxNow = () => { const v = a().UI.view; return v ? zoomIdx(v.s) : 3; };
  const alive = () => { const G = G0(); return !!G && !G.over; };
  const pbmHost = () => { const G = G0(), me = me0(), h = G ? G.players.filter(p => p.human) : []; return !!window.HOGameFile20 && G && /^amiga(21)?$/.test(G.rules) && h.length >= 2 && me && me.id === h[0].id; };
  const fe = (en) => classicFn('Galaxy', en) || classicFn('Game', en) || classicFn('Ships', en);
  const ITEMS = {
    mFile: [
      [() => w('mNew'), () => openAsl('new')],
      [() => w('mOpen'), () => openAslLoad(), null, null, null, 'O'],
      [() => w('mSave'), () => saveGame(), null, null, () => !G0() || !changed(), 'S'],
      [() => w('mRevert'), () => revertGame(), null, null, () => !G0() || !changed()],
      [() => w('mClose'), () => closeAsk(() => classicFn('Game', 'Quit to title')()), null, null, () => !G0(), 'W'],
      // Aufteilen and Vereinen (the English 1.05's FUN_00127760, FUN_00127b7c; the German 2.0's FUN_00126464, FUN_0012682a) split the game file into a file for each person and join them again, play
      // by mail (Briefspiel.dok). The menu offers them (FUN_00107198; the German FUN_0010708c) with a game open, two or more people, and the first person's
      // turn (the player numbered as the computers' count, GMS +6): ghosted for the others, as the original showed (23 Dec 2026)
      [() => w('mSplit'), () => a().amigaSplit(), null, null, () => !pbmHost()],
      [() => w('mMerge'), () => a().amigaJoin(), null, null, () => !pbmHost()],
      [() => w('endTurn'), () => a().doEndTurn(), null, null, () => !alive(), 'Z'],
      [() => w('mEndSwitch'), () => a().switchPlayers(), null, null, () => !(G0() && HO.rules(G0()).switchPlayers && a().hotSeat()), 'Y'],
      [() => w('mPrint'), () => window.print()],
      [() => w('mQuit'), () => { const A2 = a(); if (A2.G) A2.save(); A2.titleScreen(); }, null, null, null, 'Q'],
    ],
    mOptions: [
      [() => w('mForce'), () => fe('Force end turn…')(), null, null, () => !(G0() && HO.rules(G0()).forceEndTurn && a().hotSeat())],
      [() => w('mAuto'), () => openComputerPlayerAm(), null, null, () => !G0()],
      [() => w('mHandle'), () => { const A2 = a(); A2.toast(w('mHandleNote')); }, null, () => true],
      [() => w('mPoll'), () => openControlTimeAm(), null, null, () => !G0()],
      [() => w('mBattleSpeed'), () => openBattleSpeedAm(), null, null, () => !G0()],
      [() => w('mShowMsgs'), () => { const P = a().Prefs; P.showMsgs = P.showMsgs === false; a().savePrefs(); }, null, () => a().Prefs.showMsgs !== false],
      [() => w('mShowBattles'), () => { const P = a().Prefs; P.review = !P.review; optSet('battles', P.review); a().savePrefs(); }, null, () => !!a().Prefs.review],
      [() => w('mWarnings'), () => optSet('warn', !warningsOn()), null, () => warningsOn()],
      [() => w('mSound'), () => { a().Sound.on = !a().Sound.on; a().savePrefs(); }, null, () => !!a().Sound.on],
      [() => w('mScreen'), (e) => screenMenu()],
    ],
    mShips: [
      [() => w('mShipTypes'), () => a().G && openTypes(), null, null, () => !G0()],
      [() => w('mNewType'), () => { if (!openConstruction()) { const st = ownStar(); if (st) a().classic('build', a().openBuild, st.id); else a().toast(w('pickColony')); } }, null, null, () => !alive(), 'N'],
      [() => w('mFleets'), () => G0() && openFleetListAm(), null, null, () => !G0(), 'L'],
      [() => (fleetHere() ? w('mSplitFleets') : w('mNoOrganize')), () => splitNow(), null, null, () => !alive() || !fleetHere(), 'G'],
      [() => { const st = ownStar(); return st && alive() ? w('mBuildAt', st.name) : w('mNoBuild'); }, () => { const st = ownStar(); if (st) { if (!openShipyard(st.id)) a().classic('build', a().openBuild, st.id); } else a().toast(w('pickColony')); }, null, null, () => !alive() || !ownStar(), 'B'],
      [() => { const A2 = a(), f = A2.G && A2.curFleet(); return f && f.scrap301 ? w('mScrap2') : w('mScrap'); }, () => { const A2 = a(), f = A2.G && A2.curFleet(); if (f && !A2.G.over) A2.toggleScrapFleet(f); }, () => !!(a().G && a().marksScrap()), null, () => !(a().G && a().curFleet()), 'V'],
      [() => { const A2 = a(), G = A2.G; return G && A2.UI.sel != null && A2.lastBattles(A2.UI.sel).length ? w('mBattle', G.stars[A2.UI.sel].name) : w('mNoBattle'); }, () => { const A2 = a(), G = A2.G, bs = G ? A2.lastBattles(A2.UI.sel) : []; if (bs.length) A2.openBattle(bs[0].id); }, null, null, () => { const A2 = a(); return !(A2.G && A2.UI.sel != null && A2.lastBattles(A2.UI.sel).length); }],
    ],
    mGalaxy: [
      [() => w('mCompare'), () => G0() && openCompare(), null, null, () => !G0(), 'C'],
      [() => w('mStarList'), () => G0() && openStarListAm(), null, null, () => !G0(), 'T'],
      [() => w('mMessage'), () => { if (!openSendMessageAm()) classicFn('Galaxy', 'Send a message…')(); }, () => !!(G0() && (HO.feature(G0(), 'chat') || HO.rules(G0()).chatCommand !== false) && classicItem('Galaxy', 'Send a message…')), null, () => !alive(), 'F'],
      [() => w('mZoomIn'), () => classicFn('View', 'Zoom in') ? classicZoom(1) : null, null, null, () => zoomIdxNow() >= zooms().length - 1, '+'],
      [() => w('mZoomOut'), () => classicZoom(-1), null, null, () => zoomIdxNow() <= 0, '-'],
      [() => w('mFix'), () => classicFn('Galaxy', 'Fix spending')(), () => !!(G0() && HO.rules(G0()).fixSpending && classicItem('Galaxy', 'Fix spending')), null, () => !alive()],
    ],
    mWindows: [
      [() => w('techWin'), () => setTechFront(!techFront()), () => !!game(), () => techFront(), null, '1'],
      [() => w('newsWin'), toggleNews, () => !!game(), () => newsOpen(), null, '2'],
      [() => w('mTidy'), () => tidyWindows(), null, null, () => !G0(), 'A'],
    ],
    mInfo: [[() => w('aboutAm'), openAmigaAbout]],
  };
  const classicZoom = (d) => { const A2 = a(), v = A2.UI.view; if (!v) return; const cx = (A2.map().w) / 2, cy = (A2.map().h) / 2; A2.zoomAt(cx, cy, d > 0 ? 1.3 : 1 / 1.3); };
  // the Amiga-keys: Intuition draws them, the remake answers them (Ctrl, ⌘ or Shift + the letter for the right Amiga key; Alt until 9 Dec 2026, Jake: the same keys as every skin)
  AKEYS.length = 0;
  for (const k of Object.keys(ITEMS)) for (const it of ITEMS[k]) {
    const key = it[5]; if (!key) continue;
    const word = typeof it[0] === 'function' ? it[0] : null;
    AKEYS.push({ key, labels: [], match: (t) => { try { return t === word(); } catch (e) { return false; } }, fn: () => it[1](), ghost: it[4], feat: it[2] });
  }
  // what the Amiga has no command for stays reachable, in the remake's own Ho! menu at the right of the strip
  // (after a line), under their own words: the Amiga's six menus have exactly the items Jake's captures show
  const used = new Set(['New game…', 'Quit to title', 'End turn and switch players', 'Auto play…', 'Force end turn…', 'Zoom in', 'Zoom out', 'Turn sound off', 'Turn sound on',
    'List all fleets…', 'List explored stars…', 'Send a message…', 'Fix spending', 'Scrap ship types…', 'Players and alliances…', 'Build ships at selected colony…', 'Next fleet', 'Review battle…', 'Turn theme music off', 'Turn theme music on',
    'Report window…']); // (the Amiga's Fenster has its own Report Window, newsWin: Crossover 78)
  const left = (items) => items.filter(it => it[0] !== '-' && !(typeof it[0] === 'string' && used.has(it[0])));
  const tr = (items) => items.map(it => (Array.isArray(it) && typeof it[0] === 'string' && it[0] !== '-' ? [() => menuWord(it[0]), ...it.slice(1)] : it));
  // the game's own commands the Amiga lacks (another version's rules: 4.0.5's Hall of Fame, Give, Surrender, Armageddon...) go at the foot of
  // the Amiga's menus, not the Ho! menu (Jake, 5 Dec 2026: the Ho! menu is the remake's; Crossover 78, 1 Jan 2027), as the other looks' T.leftoverMenu;
  // the page's leftoverGate says which are the game's and shows them only when the rules have them
  const gate = (m, it, i) => (window.HOAPI && window.HOAPI.leftoverGate ? window.HOAPI.leftoverGate(m, it, i) : it);
  const gameCmds = { Game: [], Ships: [], Galaxy: [] }, rest = [];
  for (const m of ['Game', 'Ships', 'Galaxy']) (M[m] || []).forEach((it, i) => {
    if (it[0] === '-' || (typeof it[0] === 'string' && used.has(it[0]))) return;
    // (the page's Scrap Fleet, whose words change with the fleet: the Amiga's Schiffe has its own, mScrap)
    if (m === 'Ships' && /toggleScrapFleet/.test(String(it[1]))) return;
    const g = gate(m, it, i); if (g !== it) gameCmds[m].push(g); else rest.push(g);
  });
  const others = [].concat(rest, left((M.View || []).filter(it => !(typeof it[0] === 'function' && /sound|music/i.test(String(it[0]())))), ), M.Help || []);
  // (each in the Amiga menu of the page's menu it comes from: Optionen, Schiffe, Galaxis; one menu for them all ran off a 800-pixel window)
  for (const [m, k] of [['Game', 'mOptions'], ['Ships', 'mShips'], ['Galaxy', 'mGalaxy']]) if (gameCmds[m].length) ITEMS[k] = ITEMS[k].concat([['-']], tr(gameCmds[m]));
  const mine = { mFile: ITEMS.mFile, mOptions: ITEMS.mOptions, mShips: ITEMS.mShips, mGalaxy: ITEMS.mGalaxy, mWindows: ITEMS.mWindows, mInfo: ITEMS.mInfo };
  if (others.length) ho.push(['-'], ...tr(others));
  for (const k of Object.keys(M)) delete M[k];
  // (the menus' names: the classic page builds the bar once, so each is a
  // word kept in step with the language: menuBar below)
  Object.assign(M, mine, { commands: CMDS });
}
// the pixels, with the Skin and OS look pickers
function lookOptions(where) {
  if (where === 'prefs') return null; // (kept with the Skin and OS look pickers only)
  const s = el('select', { class: 'am-pixsel', name: where === 'newgame' ? null : 'pixels', 'aria-label': w('pixels') },
    el('option', { value: 'tall' }, w('tall')), el('option', { value: 'square' }, w('square')));
  s.value = pixMode();
  s.addEventListener('change', (e) => { e.stopPropagation(); setPixels(s.value); });
  return el('label', { class: 'tskin am-look' }, el('span', null, w('pixels')), s);
}

window.HOTHEME_OVER = {
  dir: 'assets/skins/amiga/',
  // (the Amiga game was German; the skin starts in English like every other,
  // Jake's choice: German, the Amiga's words, is the title screen's Language
  // or New Game's for DOS 2.0 and Mac 2.0.1, js/languages.js)
  endTurnPic: P + 'd5000', // (a getter from page(): the picture of the game's language)
  endTurnKey: 'Amiga+Z',
  select: null, selectSmall: null, // the selection is drawStar's
  mapBg: '#000', bgStars: false,
  mapPixel: () => [PX.x, PX.y],
  mapFont: () => '16px HoFont11, sans-serif',
  planetPx: (s) => [9, 16, 16, 32, 32, 32, 32][zoomIdx(s)],
  drawStar, markerAt, allyAt, ownRings: true, zoomTo, compareMenu: false, afterDraw: syncMapBars, fitView, clampView: clampMap, gameLoaded: openedJump, afterTurn: afterTurnJump,
  techBars: 'vertical', barGrid: false,
  panel, afterMsg, window: skinWindow, newGame, menus, lookOptions, page, title,
  // (the DOS skin's file loads after this one on the Amiga page, for its report looks, and its theme comes in under this one: its own menu bar,
  // the DOS program's File / Options / Ships / Galaxy / Window and their "[Ctrl+S]" keys, would take the place of the Amiga's six menus)
  menuLayout: undefined, menuLayoutNow: undefined, hoIntoLast: undefined, leftoversIntoHo: undefined,
  battleWindow: (b, k) => battleAmiga(b, k), // (the Amiga's Battle Report, in place of the DOS program's window the DOS theme would bring)
  // (and with modern conveniences on too: the program's own window, not the page's plain one; the written report has no place in it. Crossover 58)
  battleWindowAlways: true,
  keyName: (k) => k, // (the item's key: the Amiga-key glyph before it is the stylesheet's, .mkey)
  menuName: (k) => (WORDS[k] ? W(k) : k), // the menus' names (menus above), in the language
  // the game lost (Jake's photos, 22 Nov): the alert with the vulture over the planet (d5050) and "You have just been eliminated from
  // the game.", Ok, ok, then the same words as the turn's report (T.youWonLayout 'lost', below)
  // the skin's own alert, saving panel, busy pointer and dragged route (Jake's captures), and no other route lines
  turnProgress(g, go) { if (!playAloneAsk(g, go)) go(); },
  alert: amigaAlert, beforeFirstTurn: spieleintrag, onSave: savingPanel, busy, dragRoute, routes: false, showMsgsPref: true,
  // the game won (Jake's ks204 shots 840-842): the alert with the conquering portrait (d5040) and "Congratulations! You have just won
  // the game." (626), then "Name a Star" (the table at 202e3e), then the same words as the turn's report
  youWonLayout: (kind, Y, done) => (alertWindow(w(kind === 'won' ? 'wonGame' : 'lostGame'), [[w('ok'), () => api().closeModal(), true]], { pic: kind === 'won' ? 'd5040' : 'd5050', cls: 'am-walertbig', onClose: done }), true),
  nameStarLayout: (f, o) => nameStarAmiga(f, o),
  // a fleet sent where it can't reach: "Hm? Quo vadis?" (string 557) in a small alert with the cowboy, Ok, ok (Jake's ks204 shot 585)
  // (only the first time in a run: FUN_001191f4 sets its flag, data+0x48, and nothing clears it; after that a drop out of reach does nothing)
  outOfRangeAlert: () => { if (!quoOnce) { quoOnce = true; alertWindow(w('quoVadis'), [[w('ok'), () => api().closeModal(), true]], { cls: 'am-walertsmall' }); } return true; },
  // The map's drag, as the program's (FUN_00118920 the press, LAB_0011905e each move, FUN_001191f4 the drop; read 26 Dec 2026 and tried in the
  // emulator, Crossover 54). A press on any star selects it and starts a line from it, with the fleet its panel shows (none: a line only, never
  // in reach); over empty space the line stays on the last star; a drop on empty space changes nothing; on the fleet's own star, pressed 16
  // ticks (DateStamp's, 50 a second) or more, its orders are cleared with sound 13 (4000 here); a drop out of reach plays nothing.
  dragKeep: () => true,
  starDrag(sid) { const f = fleetHereAm(sid), a = api(); return { fleet: f ? f.id : null, sel: f ? f.id : a.UI.sel === sid ? a.UI.selFleet : null }; },
  starFleet(sid) { const f = fleetHereAm(sid); return f ? f.id : null; },
  dropFleet(f, tgt, o) {
    if (tgt != null && tgt !== f.star) return false;
    const a = api(); if (tgt == null || o.ms < 16000 / 50 || (a.turnLock && a.turnLock('route'))) return true;
    HO.cancelMove(a.G, f); a.Sound.play(4000); return true;
  },
  quietRange: () => true,
  // each move of the pointer scrolls the map a cell: left of the map's left edge or past its right one (data+0x4e68, +0x4e6c: the scroll bar),
  // or within a cell of its top or bottom; a still pointer scrolls nothing (seen in the emulator)
  dragMove(d) {
    const a = api(), v = a.UI.view, m = a.map(), z = v.s / LY;
    const dx = d.x < 0 ? 1 : d.x > m.w ? -1 : 0, dy = d.y < z ? 1 : d.y > m.h - z ? -1 : 0;
    if (!dx && !dy) return;
    v.ox += dx * z; v.oy += dy * z; if (a.clampView) a.clampView();
  },
};
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/dos/ui.js' + (window.HO_BUILD || '') + '"><\/script>');
})();
