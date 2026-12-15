#!/usr/bin/env python3
# Version 1.1.0 (15 Dec 2026: --review). Run from the repo root: python3 tools/ios-help-lang.py   (or: python3 tools/ios-help-lang.py --review <out-dir> for the Gemini review pages)
# Writes assets/skins/ios/help-de/ and help-es/: the iOS and Android help pages (assets/skins/ios/help/, Ariton's English) with each paragraph
# in German or Spanish, written by Claude on 15 Dec 2026 (not read by anyone else yet). The pictures are the English pages' (../help/*.png: the
# German and Spanish interface is the remake's own, which the screenshots show in English). French and Turkish keep their official pages
# (help-fr, help-tr). Terms follow the iOS interface rows of js/ui-text.js; address forms Sie / tú.
import re, html, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets/skins/ios/help')
T = {  # English paragraph (whitespace collapsed, tags removed) -> (German, Spanish); [a]..[/a] is the link to Ariton
'The goal of Spaceward Ho! is to conquer the galaxy.': (
 'Das Ziel von Spaceward Ho! ist es, die Galaxie zu erobern.',
 'El objetivo de Spaceward Ho! es conquistar la galaxia.'),
'When starting a new game, we just recommend clicking the Start button and leaving the defaults as initially set. The defaults include a Thriving home system. Later on you can adjust the shape of the galaxy, or the size, or even how many opponents you compete against.': (
 'Wenn Sie ein neues Spiel beginnen, empfehlen wir einfach, auf „Start“ zu klicken und die Voreinstellungen so zu lassen, wie sie sind. Dazu gehört ein blühendes Heimatsystem. Später können Sie die Form oder die Größe der Galaxie anpassen oder sogar festlegen, gegen wie viele Gegner Sie antreten.',
 'Al empezar una partida nueva, te recomendamos simplemente hacer clic en «Empezar» y dejar los valores predeterminados tal como vienen. Incluyen un sistema natal próspero. Más adelante podrás cambiar la forma o el tamaño de la galaxia, o incluso cuántos rivales te harán frente.'),
'The planets you have colonized are represented by a white hat. Any planet which has ships around it will have blue dots representing the ships. To select a planet just tap on it.': (
 'Die Planeten, die Sie kolonisiert haben, sind mit einem weißen Hut gekennzeichnet. Bei jedem Planeten, um den sich Schiffe befinden, stehen blaue Punkte für diese Schiffe. Um einen Planeten auszuwählen, tippen Sie ihn einfach an.',
 'Los planetas que has colonizado se marcan con un sombrero blanco. Los planetas con naves alrededor tienen puntos azules que representan esas naves. Para seleccionar un planeta, basta con tocarlo.'),
'You can choose to start out on a single, wonderful, heavily populated planet. You have just become capable of building your first interstellar space ships. The planet may start off with Scout ships and a Colony Ship, but you can always build more ships by double-tapping on the planet.': (
 'Sie können auf einem einzigen, wunderbaren, dicht besiedelten Planeten beginnen. Sie sind gerade in der Lage, Ihre ersten interstellaren Raumschiffe zu bauen. Der Planet hat vielleicht schon Späher und ein Kolonieschiff, aber weitere Schiffe können Sie jederzeit bauen, indem Sie den Planeten doppelt antippen.',
 'Puedes empezar en un único planeta maravilloso y muy poblado. Acabas de adquirir la capacidad de construir tus primeras naves espaciales interestelares. Puede que el planeta ya tenga Exploradores y una Nave colonia, pero siempre puedes construir más naves tocando dos veces el planeta.'),
'There are many unexplored planets in the galaxy.': (
 'In der Galaxie gibt es viele unerforschte Planeten.',
 'En la galaxia hay muchos planetas sin explorar.'),
'Send your scout ships off to the planets to discover the star systems. Drag from the name of the ship to the planet you wish to explore. If you don\'t wish to send a ship, drag it back to its home planet.': (
 'Schicken Sie Ihre Späher zu den Planeten, um die Sternsysteme zu entdecken. Ziehen Sie vom Namen des Schiffs zu dem Planeten, den Sie erkunden möchten. Wenn Sie ein Schiff doch nicht losschicken wollen, ziehen Sie es zurück zu seinem Heimatplaneten.',
 'Envía tus Exploradores a los planetas para descubrir los sistemas estelares. Arrastra desde el nombre de la nave hasta el planeta que quieras explorar. Si no quieres enviar una nave, arrástrala de vuelta a su planeta de origen.'),
'When you are done sending off your ships, you need to tap on the End Turn button. This signifies you have done everything you want to for the turn': (
 'Wenn Sie alle Ihre Schiffe losgeschickt haben, tippen Sie auf „Zug Ende“. Damit zeigen Sie an, dass Sie in diesem Zug alles getan haben, was Sie wollten.',
 'Cuando hayas terminado de enviar tus naves, toca el botón «Fin del turno». Así indicas que has hecho todo lo que querías hacer en este turno.'),
'Some star systems will be more habitable than others. The closer the gravity of the planet is to 1.00G the better it is! If the temperature is far off from 72F, don\'t worry -- you can always terraform the planet to match the best temperature. Each planet also has various amounts of metal. Metal is used to build new ships. Once you find a planet that is similar to your home planet, you build a Colony Ship and go colonize it.': (
 'Manche Sternsysteme sind bewohnbarer als andere. Je näher die Schwerkraft des Planeten bei 1,00G liegt, desto besser! Liegt die Temperatur weit von 72F entfernt, keine Sorge – Sie können den Planeten jederzeit terraformen, bis die Temperatur stimmt. Jeder Planet hat außerdem unterschiedlich viel Metall. Metall wird gebraucht, um neue Schiffe zu bauen. Sobald Sie einen Planeten finden, der Ihrem Heimatplaneten ähnelt, bauen Sie ein Kolonieschiff und kolonisieren ihn.',
 'Algunos sistemas estelares son más habitables que otros. ¡Cuanto más se acerque la gravedad del planeta a 1,00G, mejor! Si la temperatura está muy lejos de 72F, no te preocupes: siempre puedes terraformar el planeta hasta lograr la temperatura ideal. Cada planeta tiene además distintas cantidades de metal. El metal sirve para construir naves nuevas. Cuando encuentres un planeta parecido al tuyo, construye una Nave colonia y ve a colonizarlo.'),
'Once there, you make its temperature better by terraforming it, mine all the metal from it, and then use it as a base for further exploration and colonization. Use the slider on the left side of the planet to adjust to more terraforming (top part of the slider) to mining metal (bottom part of the slider). The slider will disappear if there is no longer a choice between the two. After several centuries the new planet\'s population will grow so large that it will start making a significant profit, just like your home planet.': (
 'Sobald Sie dort sind, verbessern Sie die Temperatur durch Terraforming, bauen das gesamte Metall ab und nutzen den Planeten dann als Basis für weitere Erkundung und Kolonisierung. Mit dem Schieberegler links vom Planeten stellen Sie ein, wie viel in Terraforming (oberer Teil des Reglers) und wie viel in den Metallabbau (unterer Teil) fließt. Gibt es keine Wahl mehr zwischen beidem, verschwindet der Regler. Nach einigen Jahrhunderten ist die Bevölkerung des neuen Planeten so groß, dass er – genau wie Ihr Heimatplanet – einen beachtlichen Gewinn abwirft.'.replace('Sobald Sie dort sind, verbessern','Sobald Sie dort sind, verbessern'),
 'Una vez allí, mejoras su temperatura terraformándolo, extraes todo su metal y luego lo usas como base para seguir explorando y colonizando. Con el control deslizante a la izquierda del planeta decides cuánto se destina a terraformación (parte superior del control) y cuánto a extracción de metal (parte inferior). El control desaparece cuando ya no hay nada que elegir entre las dos cosas. Tras varios siglos, la población del nuevo planeta será tan grande que empezará a dar beneficios considerables, igual que tu planeta natal.'),
'You can see how much metal and money you have, plus how much you have saved by the top left of the Info bar': (
 'Wie viel Metall und Geld Sie haben und wie viel Sie gespart haben, sehen Sie oben links in der Infoleiste.',
 'En la parte superior izquierda de la barra de información ves cuánto metal y dinero tienes, y cuánto has ahorrado.'),
'You\'ll hop from planet to planet expanding your galactic empire. Eventually, you\'ll run into opposition -- bad guys who are out to conquer the galaxy, too.': (
 'Sie hüpfen von Planet zu Planet und erweitern Ihr galaktisches Reich. Irgendwann stoßen Sie auf Widerstand – Bösewichte, die ebenfalls die Galaxie erobern wollen.',
 'Irás saltando de planeta en planeta ampliando tu imperio galáctico. Tarde o temprano toparás con oposición: los malos, que también quieren conquistar la galaxia.'),
'Besides exploring and colonizing, you\'ll need to defend yourself against the more aggressive of these alien races. You can do this by building defensive satellites at your colonies. To build ships and satellites, double tap on the colony where you wish to build. This will bring up the build ships dialog. You can adjust the Weapons and Shields and other technologies for the ships, or you can max out the technologies with one button.': (
 'Neben Erkunden und Kolonisieren müssen Sie sich gegen die aggressiveren dieser außerirdischen Rassen verteidigen. Das gelingt, indem Sie auf Ihren Kolonien Verteidigungssatelliten bauen. Um Schiffe und Satelliten zu bauen, tippen Sie die Kolonie, auf der Sie bauen möchten, doppelt an. Es öffnet sich das Fenster zum Schiffbau. Dort können Sie Waffen, Schilder und die anderen Techniken der Schiffe einstellen oder mit einer Taste alle Techniken auf das Maximum setzen.',
 'Además de explorar y colonizar, tendrás que defenderte de las razas alienígenas más agresivas. Puedes hacerlo construyendo satélites defensivos en tus colonias. Para construir naves y satélites, toca dos veces la colonia donde quieras construir. Se abrirá el cuadro de construcción de naves. Allí puedes ajustar las Armas, los Escudos y las demás tecnologías de las naves, o poner todas las tecnologías al máximo con un solo botón.'),
'You also can defend yourself by building fleets of fighters and preemptively counterattacking the aliens -- the old "best defense is a good offense" strategy. Once you send your fighters off, you can watch the results of the battle.': (
 'Sie können sich auch verteidigen, indem Sie Flotten aus Kampfschiffen bauen und die Außerirdischen vorbeugend angreifen – die alte Strategie „Angriff ist die beste Verteidigung“. Sobald Sie Ihre Kampfschiffe losgeschickt haben, können Sie das Ergebnis der Schlacht verfolgen.',
 'También puedes defenderte construyendo flotas de Cazas y contraatacando a los alienígenas por anticipado: la vieja estrategia de que la mejor defensa es un buen ataque. Cuando envíes tus Cazas, podrás ver el resultado de la batalla.'),
'If fighting isn\'t to your taste, you can befriend some of these aliens, creating allies instead of enemies. Just tap on the enemy name to ask them to ally with you. But be warned, not everyone will want to ally.': (
 'Wenn Ihnen das Kämpfen nicht liegt, können Sie sich mit einigen dieser Außerirdischen anfreunden und aus Feinden Verbündete machen. Tippen Sie dazu einfach auf den Namen des Gegners, um ihn um ein Bündnis zu bitten. Aber seien Sie gewarnt: Nicht jeder will sich verbünden.',
 'Si lo tuyo no es pelear, puedes hacerte amigo de algunos de estos alienígenas y tener aliados en lugar de enemigos. Toca el nombre del enemigo para pedirle que se alíe contigo. Pero ojo: no todos querrán aliarse.'),
'In addition to building ships and terraforming and mining planets, you\'ll spend money on technology research. The first ships you build can travel to other stars, but they\'re big, slow, clunky, and weak. When you spend money on research, your ship technology levels will improve. To no one\'s surprise, better ships will destroy obsolete ones in battle. To adjust the money you spend on a technology, just tap and drag to adjust how much you spent.': (
 'Neben dem Bau von Schiffen sowie dem Terraforming und Abbau von Planeten geben Sie Geld für die Technikforschung aus. Die ersten Schiffe, die Sie bauen, können zu anderen Sternen reisen, sind aber groß, langsam, klobig und schwach. Wenn Sie Geld in die Forschung stecken, steigen die Techniklevel Ihrer Schiffe. Wenig überraschend zerstören bessere Schiffe veraltete im Kampf. Um das Geld für eine Technik einzustellen, tippen Sie einfach auf den Balken und ziehen Sie daran.',
 'Además de construir naves y de terraformar y explotar planetas, gastarás dinero en investigación tecnológica. Las primeras naves que construyas pueden viajar a otras estrellas, pero son grandes, lentas, torpes y débiles. Cuando inviertes dinero en investigación, los niveles de tecnología de tus naves mejoran. Como era de esperar, las naves mejores destruyen a las obsoletas en combate. Para ajustar el dinero que gastas en una tecnología, toca y arrastra para cambiar la cantidad.'),
'You have a total of 100% to spend and the bars represent the amount you are spending. Range allows your ships to travel to more distant planets. Speed lets them travel faster, and also the higher speed allows ships to fire first in battle. Weapons and shields determine how well a ship fights in battle. Mini (miniaturization) allows you to build ships for less metal but more money. Mini is useful since metal can be a lot scarcer than money. Radical allows you to have a completely random technology that is outside of the normal tech levels.': (
 'Insgesamt stehen Ihnen 100 % zur Verfügung, und die Balken zeigen, wie viel Sie ausgeben. Mit Weite erreichen Ihre Schiffe weiter entfernte Planeten. Mit Tempo reisen sie schneller, und ein höheres Tempo lässt Schiffe im Kampf zuerst feuern. Waffen und Schilder bestimmen, wie gut ein Schiff kämpft. Mit Mini (Miniaturisierung) bauen Sie Schiffe mit weniger Metall, aber mehr Geld. Mini ist nützlich, weil Metall viel knapper sein kann als Geld. Radikal bringt eine völlig zufällige Technik, die außerhalb der normalen Techniklevel liegt.',
 'Tienes un 100 % en total para repartir, y las barras muestran cuánto gastas en cada cosa. Alcance permite a tus naves viajar a planetas más lejanos. Velocidad las hace viajar más rápido, y además una velocidad mayor permite a las naves disparar primero en combate. Armas y Escudos determinan lo bien que pelea una nave. Mini (miniaturización) permite construir naves con menos metal pero más dinero. Mini resulta útil porque el metal puede escasear mucho más que el dinero. Radical te da una tecnología totalmente aleatoria, fuera de los niveles normales.'),
'You can also view your entire list of planets you have colonized. You can tap on one to view it in the galaxy. You can also adjust how much money you spend on the planet. Or, how much you spend on Technologies or put back into your savings.': (
 'Sie können sich auch die ganze Liste Ihrer kolonisierten Planeten ansehen. Tippen Sie einen an, um ihn in der Galaxie zu sehen. Außerdem können Sie einstellen, wie viel Geld Sie für den Planeten ausgeben – oder wie viel für Techniken oder zurück in die Ersparnisse fließt.',
 'También puedes ver la lista completa de los planetas que has colonizado. Toca uno para verlo en la galaxia. También puedes ajustar cuánto dinero gastas en el planeta, o cuánto va a Tecnologías o vuelve a tus ahorros.'),
'Sometimes you might want to go back and see what has happened in the past, just click the History tab. You can scroll the items. To review a single item, just tap on it.': (
 'Manchmal möchten Sie vielleicht nachsehen, was früher passiert ist: Klicken Sie dazu auf den Reiter „Verlauf“. Sie können durch die Einträge blättern. Um einen einzelnen Eintrag anzusehen, tippen Sie ihn einfach an.',
 'A veces querrás volver atrás para ver qué ha pasado: basta con hacer clic en la pestaña «Historial». Puedes desplazarte por los elementos. Para revisar uno solo, tócalo.'),
'When you kill all enemy colonies, you win. You\'re free to keep playing, but there won\'t be any resistance from the bad guys, since they\'re dead.': (
 'Wenn Sie alle feindlichen Kolonien vernichten, haben Sie gewonnen. Sie können gern weiterspielen, aber von den Bösewichten kommt kein Widerstand mehr – sie sind ja tot.',
 'Cuando acabes con todas las colonias enemigas, ganas. Puedes seguir jugando, pero ya no habrá resistencia por parte de los malos, porque estarán muertos.'),
'This gives you just a brief introduction to playing Spaceward Ho! You can find more information and more details on playing Spaceward Ho! By visiting our website, Ariton.com': (
 'Dies ist nur eine kurze Einführung in Spaceward Ho! Weitere Informationen und Einzelheiten zum Spielen finden Sie auf [a]unserer Website, Ariton.com[/a].',
 'Esto es solo una breve introducción a Spaceward Ho! Encontrarás más información y más detalles sobre cómo jugar en [a]nuestro sitio web, Ariton.com[/a].'),
'Send your scout ships off to the planets to discover the star systems. Tap the arrow button around the planet. Drag from the name of the ship to the planet you wish to explore. If you don\'t wish to send a ship, drag it back to its home planet.': (
 'Schicken Sie Ihre Späher zu den Planeten, um die Sternsysteme zu entdecken. Tippen Sie auf den Pfeilknopf rund um den Planeten. Ziehen Sie vom Namen des Schiffs zu dem Planeten, den Sie erkunden möchten. Wenn Sie ein Schiff doch nicht losschicken wollen, ziehen Sie es zurück zu seinem Heimatplaneten.',
 'Envía tus Exploradores a los planetas para descubrir los sistemas estelares. Toca el botón de la flecha alrededor del planeta. Arrastra desde el nombre de la nave hasta el planeta que quieras explorar. Si no quieres enviar una nave, arrástrala de vuelta a su planeta de origen.'),
}
LANG = {'de': (0, 'Hilfe', 'Spaceward Ho! Hilfe'), 'es': (1, 'Ayuda', 'Ayuda de Spaceward Ho!')}
def norm(m): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', m))).strip()
def build(code):
    i, title, h1 = LANG[code]; out = os.path.join(ROOT, 'assets/skins/ios/help-' + code); os.makedirs(out, exist_ok=True)
    for f in ('help_index.html', 'help_index_iphone.html'):
        s = open(os.path.join(SRC, f), encoding='utf8').read()
        def p(m):
            k = norm(m.group(1))
            if k not in T: sys.exit('no translation for: ' + k)
            t = html.escape(T[k][i], quote=False).replace('[a]', '<a href="http://ariton.com">').replace('[/a]', '</a>')
            return '<p>' + t + '</p>'
        s = re.sub(r'<p>(.*?)</p>', p, s, flags=re.S)
        s = s.replace('<title>Help</title>', '<title>' + title + '</title>', 1)
        s = re.sub(r'<title>\s*Help\s*</title>', '<title>' + title + '</title>', s, count=1)
        s = s.replace('<h1>Spaceward Ho! Help</h1>', '<h1>' + h1 + '</h1>')
        s = s.replace('<head>', '<head>\n  <meta http-equiv="content-type" content="text/html; charset=utf-8" />', 1) if 'charset' not in s else s
        s = re.sub(r'src="(help_[^"]+\.png)"', r'src="../help/\1"', s)
        open(os.path.join(out, f), 'w', encoding='utf8').write(s)
def review(outdir):
    # Markdown review pages for a second reader (Gemini or a native speaker): review-ios-help-<code>-<language>.md
    N = {'de': ('German', 'Deutsch', 'Sie', 'Späher', 'Kolonieschiff', 'Kampfschiff', 'Ersparnisse', 'Start', 'Zug Ende', 'Verlauf'),
         'es': ('Spanish', 'español', 'tú', 'Explorador', 'Nave colonia', 'Caza', 'Ahorros', 'Empezar', 'Fin del turno', 'Historial')}
    for code, (name, native, voice, sc, cs, ft, sv, b1, b2, b3) in N.items():
        i = LANG[code][0]
        L = ['# Review request: the %s (%s) translation of the Spaceward Ho! iPhone and iPad help' % (name, native), '',
             '**What this is.** Nostalgia Ho! is a fan-made, developer-approved web remake of the 1990s strategy game *Spaceward Ho!* (Delta Tao Software). Its iPhone/iPad help page (written by Ariton, English) was translated into %s by Claude (an AI made by Anthropic) on 15 Dec 2026. Nobody who speaks %s has checked it. You are asked to be that check.' % (name, name), '',
             '**Please look for:** mistranslations; grammar, spelling or agreement errors; stiff or unnatural phrasing; inconsistent terms; and jokes or idioms that no longer land, with a better %s rendering. The page is friendly and a little cheeky, addressed to a new player on a touch screen (tap, double-tap, drag).' % name, '',
             '**Already decided, please don’t flag:** the address form is “%s”. Game words follow the game’s own %s interface: Scout = %s, Colony Ship = %s, Fighter = %s, Savings = %s; button and tab names (“%s”, “%s”, “%s”) as the game shows them. Units (72F, 1.00G) are the game’s. **[a]…[/a]** marks the link to Ariton’s website.' % (voice, name, sc, cs, ft, sv, b1, b2, b3), '',
             '**How to answer.** In English, one item per problem: the row ID, the current text (or the part at fault), your suggested text and a short reason. End with an overall judgement of the quality. If a row is fine, say nothing about it.', '',
             '| ID | English | %s |' % name, '|---|---|---|']
        for n, (en, tr) in enumerate(T.items(), 1): L.append('| H%d | %s | %s |' % (n, en.replace('|', '¦'), tr[i].replace('|', '¦')))
        open(os.path.join(outdir, 'review-ios-help-%s-%s.md' % (code, name.lower())), 'w', encoding='utf8').write('\n'.join(L) + '\n')
if len(sys.argv) > 2 and sys.argv[1] == '--review': review(sys.argv[2])
else:
    for c in LANG: build(c)
    print('ok')
