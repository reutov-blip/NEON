/* v0.9 t55u: Gang↔Promi-Entscheidungen mit ECHTEN Folgen. Jede Entscheidung referenziert einen echten Promi aus dem Pool ({V} Name, {T} Typ, {N} Spitzname),
   {G} = handelnde Gang, {B} = deren Anführer, {R} = Rivale. Effekte (e = Erfolg, f = Fehlschlag) werden von sim.js simuliert; der Ergebnistext nennt nur, was wirklich passiert ist.
   Effekt-Schlüssel: kh [min,max] Krankenhaus (Täter = G) · kill p (Todesrisiko bei schwerer Verletzung) · jail VJAIL-Schlüssel ('auto' = passend zum Typ) · reha/weg/pause [min,max] Tage
   · vf Ruhm · vl Loyalität · vg Gier · vm Vermögen Promi · foe 1 = Feindschaft mit G · friend 1 · join 1 = unterschreibt bei G · joinR 1 = wechselt zu R · leave 1 · sg $/Woche Schutzgeld an G (8 Wochen)
   · skandal Ruhm-Verlust mit Skandal-Eintrag · gm/gr/gh/gruf Geld/Respekt/Hitze/Ruf von G · rm/rr Geld/Respekt von R · gk n Mitglieder von G festgenommen · ten Spannung G↔R */
(function (root) {
const D = (id, t, icon, typ, rel, txt, o) => ({ id, t, icon, typ, rel, txt, o });
const O = (l, d, e, r, p, f, rn) => ({ l, d, e, r, p, f, rn });
const VGDEC = [
  D('wandbild', 'Das Wandbild', 'pen-tool', ['kunst'], 'any', '{T} {V} hat über Nacht ein zehn Meter hohes Wandbild {AT} gemalt: {B} ({G}) als Clown. Die halbe Stadt lacht – die Gang nicht.', [
    O('{V} verstecken', 'Untertauchen im Ausland, Ruhm +, Ansehen der Gang −4.', { weg: [20, 40], vf: 40, gr: -4, foe: 1 }, 'Das Bild wird zur Touristenattraktion.'),
    O('Der Gang den Namen geben', 'Die Gang rächt sich: Krankenhaus für {V}. Hitze +8.', { kh: [10, 24], kill: 0.04, gh: 8, gr: 2, foe: 1, vf: 25 }, 'Das Bild wird übermalt.'),
    O('Ignorieren', 'Kunst ist frei.', { gr: -2, vf: 15 }, 'Das Wandbild bleibt drei Wochen, dann wäscht es der Regen ab.')]),
  D('diss', 'Der Disstrack', 'mic', ['rapper'], 'other', '{T} {V} disst {B} ({G}) im neuen Track – zwei Millionen Klicks in einer Nacht.', [
    O('Verprügeln lassen', 'Krankenhaus für {V}, Respekt +4, Hitze +10.', { kh: [6, 18], kill: 0.03, gr: 4, gh: 10, foe: 1, vf: 30 }, 'Ein dunkler Parkplatz, drei Männer mit Sturmhauben.'),
    O('Einkaufen', '{V} wechselt zu den {G} – gegen viel Geld.', { join: 1, gm: -45000, vm: 45000, vl: 10 }, 'Ein Koffer voller Scheine, ein neuer Vertrag, ein neuer Remix.', 0.6, { foe: 1, vf: 20 }, '{V} lacht über das Angebot und rappt darüber.'),
    O('Mit einem Antwort-Track kontern', 'Ruf-Duell. Ruhm von {V} steigt.', { vf: 20, gruf: 3 }, 'Die Stadt hat einen neuen Beef und zwei Hits.')]),
  D('wettbetrug', 'Das verschobene Spiel', 'trophy', ['sportler'], 'own', '{B} verlangt von {T} {V}, das Spiel am Samstag zu verlieren. Die Wetten der {G} stehen 1:9.', [
    O('Verschieben', 'Großer Gewinn – Risiko Wettbetrug-Knast für {V}.', { gm: 70000, vm: 15000, vl: -5 }, 'Der Favorit stolpert in der 89. Minute.', 0.7, { jail: 'wette', gm: 10000, gh: 12 }, 'Die Wettaufsicht schlägt Alarm.'),
    O('{V} weigert sich', 'Ehre statt Geld. Loyalität −15, Ruhm +.', { vl: -15, vf: 25, gr: -2 }, '{V} spielt das Spiel seines Lebens.'),
    O('Erpressen mit alten Fotos', '{V} gehorcht, hasst die Gang danach.', { gm: 50000, foe: 1, vl: -30, leave: 1 }, 'Das Spiel geht verloren – der Vertrag auch.')]),
  D('djstreik', 'Kein Set im Club', 'disc-3', ['dj'], 'own', '{T} {V} weigert sich, heute Nacht im Club der {G} aufzulegen: „Zu viele Waffen an der Tür.“', [
    O('Mit Gewalt umstimmen', '{V} legt auf – und landet danach im Krankenhaus.', { kh: [4, 10], gm: 12000, foe: 1, vl: -25 }, 'Der Club ist voll, die Stimmung kippt.'),
    O('Türsteher entwaffnen', 'Loyalität +15, Hitze −4.', { vl: 15, gh: -4, gm: 8000 }, '{V} legt bis sechs Uhr früh auf.'),
    O('{V} ziehen lassen', 'Vertrag aufgelöst.', { leave: 1, vf: 10 }, '{V} spielt ab sofort in der Konkurrenz.')]),
  D('film', 'Der Gangfilm', 'clapperboard', ['schauspiel'], 'any', '{T} {V} will einen Film über die {G} drehen – mit {B} als Vorbild für den Bösewicht.', [
    O('Mitmachen, Geld geben', 'Ruf +, Ruhm +, Geld −30.000.', { gm: -30000, gruf: 6, vf: 50, vl: 10 }, 'Premiere im Neon-Kino, die Gang auf dem roten Teppich.', 0.75, { gm: -10000, gruf: -4, skandal: 30 }, 'Der Film floppt – die Kritiken sind gnadenlos.'),
    O('Drehbuch zensieren', '{V} ist sauer, Film bleibt harmlos.', { vl: -10, gruf: 2 }, 'Ein glatter Film, keiner erkennt die Gang.'),
    O('Dreh verhindern', 'Drohung: {V} flieht ins Ausland.', { weg: [15, 30], foe: 1, gh: 6 }, 'Die Kameras bleiben im Koffer.')]),
  D('paparazzi', 'Das Paparazzi-Foto', 'camera', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj'], 'any', 'Ein Foto zeigt {T} {V} in einer Lounge mit {B} ({G}). Morgen erscheint es in der Zeitung.', [
    O('Foto kaufen', 'Geld −15.000, nichts passiert.', { gm: -15000, vl: 8 }, 'Der Fotograf hat eine neue Kamera.'),
    O('Erscheinen lassen', 'Skandal für {V}, Ruf der Gang +.', { skandal: 60, gruf: 4, vl: -10 }, 'Die Titelseite schreit: „Star mit Gangster!“'),
    O('Fotografen einschüchtern', 'Hitze +6.', { gh: 6 }, 'Die Speicherkarte landet im Hafenbecken.')]),
  D('zeuge', 'Promi als Zeuge', 'eye', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'any', '{T} {V} hat gesehen, wie die {G} jemanden vor einem Club erschossen haben – und will aussagen.', [
    O('Einschüchtern', '{V} schweigt aus Angst, flieht ins Ausland.', { weg: [20, 45], foe: 1, gh: 4 }, 'Ein Anruf um drei Uhr nachts genügt.'),
    O('Beschützen und kaufen', 'Geld −25.000, {V} schweigt und unterschreibt.', { gm: -25000, vm: 25000, join: 1, vl: 15 }, 'Ein neues Penthouse, ein neuer Vertrag.', 0.7, { gk: 2, gh: 15 }, '{V} sagt trotzdem aus.'),
    O('Beseitigen', 'Mordversuch – hohes Risiko.', { kh: [14, 30], kill: 0.35, gh: 22, gr: 3, foe: 1 }, 'Schüsse vor der Wohnung von {V}.'),
    O('Aussagen lassen', 'Mitglieder werden verhaftet.', { gk: 2, gh: 10, vf: 35 }, '{V} zeigt im Gerichtssaal auf die Angeklagten.')]),
  D('erpressung', 'Die Skandal-Akte', 'file-warning', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'other', 'Die {G} haben eine Akte über {T} {V}: Steuertricks und eine heimliche Affäre.', [
    O('Erpressen', 'Schutzgeld jede Woche, {V} hasst die Gang.', { sg: 4000, foe: 1 }, '{V} zahlt – zähneknirschend.', 0.75, { skandal: 40, gh: 8 }, '{V} geht an die Presse – die Akte fliegt auf.'),
    O('Veröffentlichen', 'Skandal, Ruf der Gang +2.', { skandal: 80, gruf: 2 }, 'Die Akte ist auf allen Titelseiten.'),
    O('Verkaufen an {V}', 'Einmal Geld, {V} ist dankbar.', { gm: 20000, vm: -20000, vl: 10, friend: 1 }, 'Die Akte brennt im Kamin.')]),
  D('entfuehrung', 'Die Entführung', 'lock', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'other', '{B} ({G}) plant, {T} {V} zu entführen und Lösegeld zu fordern.', [
    O('Durchziehen', 'Lösegeld oder Festnahmen.', { gm: 90000, vm: -40000, foe: 1, gh: 18, kh: [2, 6], vf: 40 }, 'Nach drei Tagen in einem Kühlhaus ist {V} frei – das Lösegeld bezahlt.', 0.55, { gk: 3, gh: 25, vf: 30 }, 'Das SEK stürmt das Versteck.'),
    O('Absagen', 'Nichts passiert.', {}, 'Der Plan verschwindet in der Schublade.'),
    O('{V} warnen', '{V} taucht im Ausland unter.', { weg: [10, 25], friend: 1 }, '{V} fliegt noch in der Nacht nach Lissabon.')]),
  D('restaurant', 'Schutzgeld vom Star-Restaurant', 'utensils', ['schauspiel', 'sportler', 'saenger', 'rapper'], 'other', '{T} {V} hat ein Restaurant im Revier der {G} eröffnet. {B} will Schutzgeld.', [
    O('Schutzgeld kassieren', 'Wöchentlich Geld, {V} kann nicht mehr mit der Gang.', { sg: 3000, foe: 1, gh: 3 }, 'Jeden Freitag ein Umschlag unter der Speisekarte.', 0.8, { skandal: 20, gh: 10 }, '{V} macht die Forderung öffentlich.'),
    O('Stammgast werden', 'Loyalität +, Gang-Respekt +2.', { vl: 12, gruf: 2, friend: 1 }, 'Der Ecktisch gehört jetzt den {G}.'),
    O('Fenster einwerfen', 'Warnung – Ruhm von {V} sinkt.', { vf: -20, foe: 1, gh: 4 }, 'Am Morgen liegt Glas auf dem Bürgersteig.')]),
  D('ueberdosis', 'Party mit Folgen', 'pill', ['rapper', 'dj', 'saenger'], 'own', 'Nach einer Party der {G} kollabiert {T} {V}. Die Gang hat die Pillen geliefert.', [
    O('Notarzt rufen', 'Krankenhaus, Polizei fragt nach.', { kh: [3, 8], gh: 8, vl: 10 }, 'Blaulicht vor der Villa.'),
    O('Privatarzt der Gang', 'Billiger, gefährlich.', { kh: [5, 12], kill: 0.12, vl: -10 }, 'Ein Arzt ohne Zulassung kommt durch den Hintereingang.'),
    O('In die Reha schicken', 'Entzug, Gang-Bonus ruht, Ruhm stabil.', { reha: [20, 40], gm: -12000, vl: 15 }, '{V} checkt unter falschem Namen ein.')]),
  D('abwerben', 'Das Angebot des Rivalen', 'handshake', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'own', 'Die {R} bieten {T} {V} das Doppelte. {B} ({G}) tobt.', [
    O('Mehr bieten', 'Geld −30.000, {V} bleibt.', { gm: -30000, vm: 30000, vl: 15 }, '{V} unterschreibt die Verlängerung.'),
    O('Ziehen lassen', '{V} wechselt zu den {R}.', { joinR: 1, rr: 3 }, 'Die Pressekonferenz findet in den Farben der {R} statt.'),
    O('Den Rivalen drohen', 'Spannung +15, {V} bleibt aus Angst.', { ten: 15, vl: -10 }, 'Ein Molotow vor dem Büro der {R}.')]),
  D('konzert', 'Benefizkonzert', 'music', ['saenger', 'rapper', 'dj'], 'own', '{T} {V} will ein Benefizkonzert im Viertel der {G} geben – die Gang soll zahlen.', [
    O('Zahlen', 'Geld −20.000, Gang-Respekt +5, Ruhm +.', { gm: -20000, gruf: 5, vf: 40, vl: 10 }, 'Zehntausend Leute singen mit.'),
    O('Nur die Bühne stellen', 'Kleiner Ruf-Gewinn.', { gm: -5000, gruf: 2, vf: 15 }, 'Ein kleines, ehrliches Konzert.'),
    O('Absagen', 'Loyalität −12.', { vl: -12 }, '{V} spielt das Konzert ohne die Gang.')]),
  D('steuer', 'Steuerfahndung', 'receipt', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'own', 'Die Steuerfahndung hat {T} {V} im Visier – das Geld kam über die Kassen der {G}.', [
    O('Buchhalter fälscht die Akten', 'Gute Chance, sonst Knast für {V}.', { vl: 10, gm: -8000 }, 'Die Fahnder finden nichts.', 0.65, { jail: 'steuer', gh: 10 }, 'Die Fälschung fliegt auf.'),
    O('{V} opfern', '{V} geht in Haft, die Gang bleibt sauber.', { jail: 'steuer', foe: 1, leave: 1 }, '{V} nimmt alles auf sich.'),
    O('Nachzahlen', 'Geld −35.000.', { gm: -35000, vl: 8 }, 'Ein teurer, aber ruhiger Monat.')]),
  D('kunstfaelschung', 'Gefälschte Bilder', 'image', ['kunst'], 'own', 'Die {G} wollen über {T} {V} gefälschte Bilder verkaufen – {V} soll signieren.', [
    O('Signieren lassen', 'Viel Geld, Risiko Kunstfälschung.', { gm: 60000, vm: 12000 }, 'Ein Sammler zahlt ohne Fragen.', 0.65, { jail: 'faelsch', gh: 12 }, 'Ein Gutachter erkennt die Fälschung.'),
    O('{V} weigert sich', 'Loyalität −15.', { vl: -15, vf: 10 }, '{V} malt lieber echte Bilder.'),
    O('Auf Ausstellung umschwenken', 'Gang-Respekt +3, Ruhm +.', { gruf: 3, vf: 30, gm: -6000 }, 'Die Vernissage ist ausverkauft.')]),
  D('raserei', 'Rennen in der Nacht', 'car', ['sportler', 'rapper', 'schauspiel'], 'own', '{T} {V} will beim illegalen Straßenrennen der {G} mitfahren.', [
    O('Fahren lassen', 'Spektakel – oder Unfall.', { vf: 30, gruf: 2 }, '{V} gewinnt mit zwei Wagenlängen.', 0.7, { kh: [6, 20], kill: 0.08, gh: 6 }, 'Der Wagen überschlägt sich auf der Hafenbrücke.'),
    O('Verbieten', 'Loyalität −8.', { vl: -8 }, '{V} schaut beleidigt vom Rand zu.'),
    O('Profi-Fahrer stellen', 'Sicher, Geld −5.000.', { gm: -5000, vf: 10 }, 'Der Gangfahrer gewinnt, {V} winkt aus dem Beifahrersitz.')]),
  D('fanprugel', 'Die Hooligans', 'shield', ['sportler'], 'any', 'Die Hooligans der {G} wollen {T} {V} nach dem verlorenen Derby „besuchen“.', [
    O('Zuschlagen lassen', 'Krankenhaus für {V}, Hitze +8.', { kh: [5, 14], gh: 8, foe: 1, vf: 15 }, 'Ein Hinterhalt vor dem Stadion.'),
    O('Zurückpfeifen', 'Respekt −2.', { gr: -2, vl: 5 }, 'Die Hooligans trinken stattdessen.'),
    O('{V} schützen', 'Freundschaft, Ruf +.', { friend: 1, gruf: 2, vl: 10 }, 'Die Gang eskortiert {V} aus dem Stadion.')]),
  D('albumleak', 'Das Leak', 'disc-3', ['rapper', 'saenger', 'dj'], 'own', 'Jemand bei den {G} hat das neue Album von {T} {V} geleakt.', [
    O('Den Verräter suchen', 'Loyalität +10, Hitze +4.', { vl: 10, gh: 4 }, 'Der Leaker ist gefunden – und verschwunden.'),
    O('Leak als Werbung nutzen', 'Ruhm +, Geld +.', { vf: 35, gm: 15000, vl: -5 }, 'Der Leak wird zum Hype.'),
    O('{V} entschädigen', 'Geld −15.000.', { gm: -15000, vm: 15000, vl: 12 }, '{V} nimmt das Geld und schweigt.')]),
  D('drogenkurier', 'Der Promi-Kurier', 'plane', ['rapper', 'dj', 'saenger', 'sportler'], 'own', 'Die {G} wollen, dass {T} {V} auf der Tour Ware über die Grenze bringt.', [
    O('Machen lassen', 'Viel Geld – Risiko Drogenbesitz-Knast.', { gm: 55000, vm: 10000 }, 'Niemand kontrolliert einen Tourbus voller Groupies.', 0.65, { jail: 'drogen', gh: 14 }, 'Der Zoll-Hund schlägt an.'),
    O('Nein', 'Loyalität +5.', { vl: 5 }, 'Die Tour bleibt sauber.'),
    O('Einen Fahrer schicken', 'Weniger Geld, kein Risiko für {V}.', { gm: 20000 }, 'Ein unscheinbarer Lieferwagen fährt hinterher.')]),
  D('club_schlaegerei', 'Schlägerei im VIP-Bereich', 'swords', ['rapper', 'sportler', 'dj'], 'own', '{T} {V} hat im Club der {G} einen Gast krankenhausreif geschlagen.', [
    O('Vertuschen', 'Geld −10.000, Hitze +4.', { gm: -10000, gh: 4, vl: 12 }, 'Die Kameras hatten leider einen Defekt.'),
    O('{V} stellen', 'Knast wegen Körperverletzung.', { jail: 'kv', vl: -20 }, 'Die Gang liefert {V} der Polizei aus.'),
    O('Gast bezahlen', 'Geld −20.000.', { gm: -20000, vl: 8 }, 'Der Gast vergisst den Abend.')]),
  D('karriereknick', 'Die Krise', 'cloud-rain', ['saenger', 'schauspiel', 'rapper', 'dj', 'kunst'], 'own', '{T} {V} steckt in der Krise – keine Ideen, keine Lust, zu viele Partys mit den {G}.', [
    O('Auszeit gönnen', 'Karrierepause, danach frischer Ruhm.', { pause: [20, 35], vf: 25, vl: 10 }, '{V} fährt ans Meer.'),
    O('Druck machen', 'Ruhm sinkt, Loyalität −10.', { vf: -30, vl: -10, gm: 8000 }, '{V} liefert Mittelmaß.'),
    O('Reha bezahlen', 'Entzug, Geld −10.000.', { reha: [15, 30], gm: -10000, vl: 15 }, 'Eine Klinik in den Bergen.')]),
  D('fehde', 'Feindschaft', 'flame', ['rapper', 'saenger', 'sportler', 'dj'], 'other', '{T} {V} beleidigt die {G} öffentlich im Fernsehen.', [
    O('Schläger schicken', 'Krankenhaus für {V}.', { kh: [5, 15], kill: 0.03, gh: 9, foe: 1, gr: 3 }, 'Nach der Sendung, auf dem Parkplatz.'),
    O('Konter im Fernsehen', 'Gang-Respekt +2, Ruhm von {V} +.', { gruf: 2, vf: 15, foe: 1 }, 'Die Talkshow hat Rekordquote.'),
    O('Lächeln und schweigen', 'Respekt −2.', { gr: -2 }, 'Die Gang tut so, als hätte sie nichts gehört.')]),
  D('promiheirat', 'Hochzeit mit der Unterwelt', 'heart', ['saenger', 'schauspiel', 'sportler'], 'other', '{T} {V} hat sich in ein Mitglied der {G} verliebt. Die Boulevardpresse wittert die Story.', [
    O('Segen geben', '{V} unterschreibt bei den {G}.', { join: 1, vl: 20, gruf: 3 }, 'Hochzeit in der Kathedrale, die Gang in Weiß.'),
    O('Verbieten', '{V} ist gekränkt.', { foe: 1, vf: 10 }, 'Die Romanze endet in der Klatschpresse.'),
    O('Skandal ausschlachten', 'Skandal, Geld +.', { skandal: 50, gm: 12000 }, 'Exklusivfotos für die Zeitung.')]),
  D('versicherung', 'Der Brand im Atelier', 'flame-kindling', ['kunst', 'schauspiel', 'sportler', 'saenger'], 'own', '{T} {V} will Studio oder Villa anzünden lassen – für die Versicherung. Die {G} sollen helfen.', [
    O('Feuer legen', 'Geld für beide, Risiko Versicherungsbetrug.', { gm: 30000, vm: 30000 }, 'Ein Kurzschluss, sagt der Gutachter.', 0.65, { jail: 'versich', gh: 10 }, 'Der Brandermittler findet den Benzinkanister.'),
    O('Ablehnen', 'Loyalität −6.', { vl: -6 }, '{V} sucht sich andere Helfer.'),
    O('{V} anzeigen', 'Knast für {V}, Hitze −5.', { jail: 'versich', gh: -5, foe: 1, leave: 1 }, 'Ein anonymer Hinweis bei der Polizei.')]),
  D('meineid', 'Das Alibi', 'scale', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'own', '{B} ({G}) braucht ein Alibi – {T} {V} soll vor Gericht lügen.', [
    O('Lügen lassen', 'Gang entlastet, Risiko Meineid für {V}.', { gh: -10, vl: -5 }, 'Der Richter glaubt dem Star.', 0.65, { jail: 'meineid', gh: 5 }, 'Ein Handyvideo widerlegt das Alibi.'),
    O('Anderen Zeugen kaufen', 'Geld −15.000.', { gm: -15000, gh: -5 }, 'Ein Taxifahrer erinnert sich plötzlich.'),
    O('Kein Alibi', 'Hitze +6.', { gh: 6 }, '{B} muss sich selbst verteidigen.')]),
  D('waffen', 'Die Waffe im Musikvideo', 'crosshair', ['rapper'], 'own', '{T} {V} will im Musikvideo mit echten Waffen der {G} posen.', [
    O('Echte Waffen', 'Ruhm +, Risiko Knast wegen Waffen.', { vf: 40, gruf: 2 }, 'Das Video ist roh, laut und viral.', 0.6, { jail: 'waffe', gh: 10 }, 'Eine Razzia am Drehort.'),
    O('Nur Attrappen', 'Kein Risiko.', { vf: 15 }, 'Plastik, aber überzeugend.'),
    O('Kein Video', 'Loyalität −8.', { vl: -8 }, 'Das Video erscheint nie.')]),
  D('trunkenheit', 'Fahrerflucht', 'car-front', ['sportler', 'rapper', 'schauspiel', 'saenger', 'dj'], 'own', '{T} {V} hat betrunken einen Laternenmast gerammt und ist geflüchtet. Die Gang weiß es zuerst.', [
    O('Wagen verschwinden lassen', 'Geld −8.000, Hitze +3.', { gm: -8000, gh: 3, vl: 15 }, 'Der Wagen ist am Morgen ein Würfel Schrott.', 0.75, { jail: 'alk', gh: 6 }, 'Ein Zeuge hat das Kennzeichen notiert.'),
    O('{V} stellen lassen', 'Knast wegen Trunkenheit am Steuer.', { jail: 'alk', vl: -10 }, 'Der Anwalt der Gang ist leider verhindert.'),
    O('Ins Ausland bringen', '{V} taucht unter.', { weg: [15, 30], gm: -6000 }, 'Ein Privatjet startet um vier Uhr früh.')]),
  D('aufnahme', 'Der Promi will rein', 'user-plus', ['rapper', 'sportler', 'dj', 'saenger'], 'other', '{T} {V} will unbedingt bei den {G} unterschreiben – die eigene Gang weiß nichts davon.', [
    O('Unterschreiben', '{V} wechselt zu den {G}.', { join: 1, vl: 15, gm: -15000, vm: 15000 }, 'Ein Handschlag im Hinterzimmer.'),
    O('Ablehnen', '{V} ist beleidigt.', { vl: -5, foe: 1 }, '{V} bleibt, wo er ist.'),
    O('Als Spitzel benutzen', 'Geld +, Spannung mit dem alten Partner.', { gm: 12000, vl: -5 }, '{V} liefert Gerüchte aus dem eigenen Lager.')]),
  D('schutzflucht', 'Bedroht', 'shield-alert', ['saenger', 'schauspiel', 'sportler', 'rapper', 'dj', 'kunst'], 'own', '{T} {V} wird von den {R} bedroht und bittet die {G} um Schutz.', [
    O('Bodyguards stellen', 'Geld −8.000, Loyalität +15.', { gm: -8000, vl: 15 }, 'Zwei Schränke weichen {V} nicht von der Seite.'),
    O('Untertauchen lassen', '{V} geht ins Ausland.', { weg: [10, 25], vl: 5 }, 'Ein Ferienhaus auf Mallorca.'),
    O('Allein lassen', 'Die {R} schlagen zu: Krankenhaus.', { kh: [6, 16], kill: 0.05, vl: -25, ten: 10 }, 'Die {R} warten vor dem Studio.')]),
  D('gala_auftritt', 'Auftritt auf der Gala', 'sparkles', ['saenger', 'schauspiel', 'dj', 'kunst'], 'own', '{T} {V} soll auf der Gala für die {G} glänzen – aber eigentlich ist {V} erschöpft.', [
    O('Auftreten lassen', 'Gang-Respekt +4 – Risiko Zusammenbruch.', { gruf: 4, vf: 25 }, 'Standing Ovations.', 0.8, { kh: [2, 6], vf: -10 }, '{V} bricht auf der Bühne zusammen.'),
    O('Absagen', 'Gang-Respekt −1.', { gruf: -1, vl: 8 }, '{V} schläft zwölf Stunden.'),
    O('Kurze Pause, dann Auftritt', 'Karrierepause von 7 Tagen.', { pause: [5, 9], vf: 10, vl: 10 }, '{V} kommt erholt zurück.')]),
];
const out = { VGDEC };
if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.NS_VGDEC = out;
})(typeof window !== 'undefined' ? window : this);
