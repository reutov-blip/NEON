/* NEON/SYNDIKAT v0.9 (t43u) – Entscheidungs-Pools für Polizisten und Promis (Daten).
   Platzhalter: {P} Person (Beamter/Promi), {G} Gang, {R} Rivalen-Gang, {Q} Revier/Bezirk, {K} Kollege, {V} anderer Promi.
   ai: Neigung der Figur, wenn du nicht antwortest – Polizei: clean/dirty/ambit/safe/brave; Promis: greedy/loyal/fame/safe/wild.
   Effekte Polizei: ci Integrität, cr Ruf, cm Geld, cs Verdacht, bribe Schmiergeld (×1000 $ je Rang), cst Status; Gang: gh Hitze, gr Respekt, gm Geld, gk Festnahmen, gw Waffen, gmem Mitglieder; Rivale: rh, rr, rm, rk; Kollege: ki, kr, kst; Viertel: qm.
   Effekte Promis: vf Ruhm, vm Geld, vl Loyalität, vg Gier, vjoin bei {G} unterschreiben, vleave Vertrag lösen, vpause Tage Auszeit, vinf Informant; Gang/Rivale wie oben, grec Rekruten. */
(function (root) {
const COP = [
 { t: 'Ein Kuvert auf dem Beifahrersitz', icon: 'banknote', txt: 'Nach der Schicht liegt ein Kuvert im Streifenwagen von {P}. Absender: die {G}. Darin ein Bündel Scheine und eine Telefonnummer.', o: [
  { l: 'Behalten und schweigen', d: 'Geld, aber die Integrität bröckelt.', ai: 'dirty', e: { bribe: 4, ci: -8, cs: 0.25, gh: -6 }, ok: '{P} steckt das Kuvert ein. Bei den {G} wird künftig etwas langsamer ermittelt.' },
  { l: 'Als Beweismittel abgeben', d: 'Ruf im Präsidium, Ärger mit der Gang.', ai: 'clean', e: { ci: 6, cr: 25, gh: 10 }, ok: '{P} legt das Kuvert der Dienstaufsicht auf den Tisch. Die {G} haben jetzt einen Feind mit Marke.' },
  { l: 'Zurückschicken – ohne Meldung', d: 'Neutral. Niemand verliert das Gesicht.', ai: 'safe', e: { ci: 1 }, ok: 'Das Kuvert landet ungeöffnet wieder im Briefkasten der {G}. Eine klare Botschaft – ohne Akte.' }] },
 { t: 'Razzia anordnen?', icon: 'siren', txt: 'Ein Hinweis aus dem {Q}: Die {G} lagern Ware und Waffen in einem Hinterhof. {P} könnte noch heute Nacht zuschlagen.', o: [
  { l: 'Sofort zuschlagen', d: 'Festnahmen, Waffen weg, Rache möglich.', ai: 'brave', p: 0.7, ps: 'sek', e: { gk: 2, gw: -4, gh: 12, cr: 30 }, ok: 'Ramme, Blendgranate, Handschellen: {P} holt zwei Leute der {G} aus dem Hinterhof. Die Waffen gehen in die Asservatenkammer.', f: { cr: -10, gh: 4 }, no: 'Die Halle ist leer – jemand hat die {G} gewarnt. {P} steht mit leeren Händen da.' },
  { l: 'Erst observieren', d: 'Weniger Risiko, später mehr Wirkung.', ai: 'safe', e: { gh: 5, cr: 8 }, ok: '{P} lässt den Hof eine Woche lang beobachten. Die Akte über die {G} wird dicker.' },
  { l: 'Hinweis verschwinden lassen', d: 'Nur wenn man mit den {G} im Geschäft ist.', ai: 'dirty', e: { ci: -6, cs: 0.2, gh: -5, bribe: 2 }, ok: 'Der Zettel landet im Reißwolf. Die {G} erfahren davon – und bedanken sich großzügig.' }] },
 { t: 'Kronzeuge gesucht', icon: 'user-check', txt: 'Ein kleiner Dealer der {G} sitzt in der Zelle und zittert. {P} könnte ihn als Kronzeugen anwerben – gegen Strafnachlass.', o: [
  { l: 'Deal anbieten', d: 'Infos über die Gang, Gefahr für den Zeugen.', ai: 'ambit', p: 0.6, ps: 'verhoer', e: { gk: 1, gh: 10, cr: 30, gr: -2 }, ok: 'Der Junge redet drei Stunden lang. Namen, Adressen, Verstecke – die {G} verlieren einen weiteren Mann an die Justiz.', f: { cr: 5 }, no: 'Der Zeuge widerruft am nächsten Morgen. Jemand hat ihm ein Foto seiner Mutter gezeigt.' },
  { l: 'Nach Vorschrift', d: 'Keine Abkürzungen.', ai: 'clean', e: { ci: 2, cr: 6 }, ok: 'Anzeige, Haftrichter, fertig. {P} macht keine Geschäfte mit Kriminellen.' },
  { l: 'Laufen lassen – gegen Gefallen', d: 'Ein Informant auf der Straße, aber schmutzig.', ai: 'dirty', e: { ci: -4, cs: 0.1, gh: 3, cr: 4 }, ok: 'Der Dealer ist frei. Ab jetzt ruft er {P} an, wenn bei den {G} etwas läuft.' }] },
 { t: 'Beweise im Asservatenschrank', icon: 'archive', txt: 'Im Asservatenschrank liegt die Tatwaffe eines Mordes, die zu einem Anführer der {G} führt. Die {G} bieten {P} ein Vermögen, wenn sie verschwindet.', o: [
  { l: 'Verschwinden lassen', d: 'Sehr viel Geld, sehr großes Risiko.', ai: 'dirty', p: 0.75, e: { bribe: 10, ci: -15, cs: 0.5, gh: -12, gr: 2 }, ok: 'Die Waffe ist weg, die Akte unvollständig. Bei den {G} knallen die Korken.', f: { cst: 'suspendiert', gh: 10 }, no: 'Eine Kamera im Flur hat alles gefilmt. {P} wird noch am selben Tag suspendiert.' },
  { l: 'Ablehnen und sichern', d: 'Mehr Schutz, mehr Feinde.', ai: 'clean', e: { ci: 5, cr: 20, gh: 8 }, ok: '{P} lässt die Waffe ins LKA bringen. Die {G} wissen, dass jemand im Präsidium nicht käuflich ist.' }] },
 { t: 'Kollege kassiert', icon: 'eye', txt: '{P} sieht, wie Kollege {K} von einem Mann der {G} Geld annimmt. {K} bemerkt den Blick.', q: 'mate', o: [
  { l: 'Melden', d: 'Integrität, aber Ärger auf dem Revier.', ai: 'clean', e: { ci: 4, cr: 15, kst: 'suspendiert', gh: 6 }, ok: '{P} meldet es der Dienstaufsicht. {K} wird suspendiert, im Revier redet keiner mehr mit {P}.' },
  { l: 'Decken', d: 'Kameradschaft vor Gesetz.', ai: 'safe', e: { ci: -3, ki: -2, cs: 0.05 }, ok: '{P} hat nichts gesehen. {K} zahlt die nächste Runde – und schuldet einen Gefallen.' },
  { l: 'Mitkassieren', d: 'Halbe-halbe.', ai: 'dirty', e: { bribe: 3, ci: -8, cs: 0.2, gh: -4 }, ok: '„Halbe-halbe, oder ich rede.“ {K} zahlt. Die {G} haben jetzt zwei Freunde im Revier.' }] },
 { t: 'Undercover einschleusen', icon: 'venetian-mask', txt: 'Das LKA fragt, ob {P} einen verdeckten Ermittler bei den {G} unterbringen kann. Gefährlich – aber die Beute wäre groß.', o: [
  { l: 'Einschleusen', d: 'Kann die Gang empfindlich treffen.', ai: 'ambit', p: 0.55, ps: 'undercover', e: { gk: 3, gh: 14, gm: -15000, cr: 45 }, ok: 'Drei Monate später: Großzugriff. Der verdeckte Ermittler liefert die {G} ans Messer – drei Festnahmen, Bargeld beschlagnahmt.', f: { cr: -15, gr: 3 }, no: 'Der Undercover fliegt auf und verschwindet spurlos. Die {G} feiern, {P} trägt die Verantwortung.' },
  { l: 'Zu riskant', d: 'Niemand stirbt.', ai: 'safe', e: { cr: -3 }, ok: '{P} lehnt ab. Das LKA ist verstimmt.' }] },
 { t: 'Ein Kollege ist gefallen', icon: 'heart-crack', txt: 'Ein Kollege von {P} wurde erschossen. Die Spur führt zu den {G}. Das Revier will Blut sehen.', q: 'fallen', o: [
  { l: 'Rache – Jagd auf die {G}', d: 'Hart, schnell, an der Grenze des Erlaubten.', ai: 'brave', e: { gk: 3, gh: 20, gr: -3, ci: -3, cr: 35 }, ok: 'Eine Woche lang werden die {G} jede Nacht kontrolliert. Drei landen in U-Haft, einer mit gebrochenem Arm.' },
  { l: 'Sauber ermitteln', d: 'Langsamer, aber gerichtsfest.', ai: 'clean', e: { gk: 1, gh: 10, ci: 3, cr: 20 }, ok: '{P} sammelt Spuren, Zeugen, Videos. Der Prozess gegen einen Mann der {G} beginnt.' },
  { l: 'Trauerzug organisieren', d: 'Die Stadt rückt zusammen.', ai: 'safe', e: { qm: 6, cr: 12 }, ok: 'Hunderte Uniformen im {Q}, Blaulicht ohne Sirene. Selbst Anwohner legen Blumen ab.' }] },
 { t: 'Beförderung in Sicht', icon: 'award', txt: 'Die Stelle als Dienstgruppenleiter wird frei. {P} könnte sich mit einem spektakulären Fall bewerben – oder mit Beziehungen.', o: [
  { l: 'Spektakulärer Zugriff', d: 'Ruhm oder Blamage.', ai: 'ambit', p: 0.6, e: { cr: 80, gk: 2, gh: 10 }, ok: 'Live im Lokalfernsehen: {P} führt zwei Männer der {G} ab. Die Beförderung ist so gut wie sicher.', f: { cr: -20 }, no: 'Der Zugriff geht schief, ein Unbeteiligter wird verletzt. Die Bewerbung kann {P} vergessen.' },
  { l: 'Beziehungen spielen lassen', d: 'Ein Abendessen mit dem Polizeirat.', ai: 'dirty', e: { cr: 40, cm: -6000, ci: -3 }, ok: 'Ein teurer Wein, ein paar Komplimente. {P} wird befördert – aber im Revier wird getuschelt.' },
  { l: 'Abwarten', d: 'Kommt Zeit, kommt Rang.', ai: 'safe', e: { cr: 10 }, ok: '{P} macht einfach weiter Dienst. Irgendwann sieht man die Arbeit.' }] },
 { t: 'Interne Ermittlung', icon: 'file-search', txt: 'Die Dienstaufsicht ermittelt gegen {P}: ein neues Auto, eine teure Uhr. Die Fragen werden unangenehm.', q: 'susp', o: [
  { l: 'Alles offenlegen', d: 'Ehrlich – vielleicht zu ehrlich.', ai: 'clean', p: 0.6, e: { cs: -0.6, ci: 4 }, ok: 'Erbschaft der Tante, Kontoauszüge, Belege. Die Ermittlung wird eingestellt.', f: { cst: 'suspendiert' }, no: 'Die Belege halten nicht. {P} wird suspendiert.' },
  { l: 'Anwalt der {G} einschalten', d: 'Die Gang hilft – und will etwas dafür.', ai: 'dirty', e: { cs: -0.4, ci: -6, gm: -10000, gh: -6 }, ok: 'Ein teurer Anwalt taucht auf, bezahlt von den {G}. Die Ermittlung verläuft im Sand.' },
  { l: 'Zeugen einschüchtern', d: 'Schnell, aber gefährlich.', ai: 'brave', p: 0.5, e: { cs: -0.5, ci: -10 }, ok: 'Der Hauptzeuge erinnert sich plötzlich an nichts mehr.', f: { cst: 'suspendiert', cr: -40 }, no: 'Der Zeuge geht zur Presse. {P} wird suspendiert.' }] },
 { t: 'Deal mit dem Anführer', icon: 'handshake', txt: 'Der Anführer der {G} bittet {P} zu einem Treffen im Parkhaus: Ruhe im {Q} gegen Informationen über die {R}.', q: 'rival', o: [
  { l: 'Deal annehmen', d: 'Die {R} bekommen Ärger, die {G} Ruhe.', ai: 'ambit', e: { gh: -10, rh: 14, rk: 2, ci: -4, cr: 25 }, ok: 'Die Tipps der {G} sind Gold wert: zwei Festnahmen bei den {R}. Im {Q} herrscht verdächtige Ruhe.' },
  { l: 'Treffen aufzeichnen', d: 'Beweise gegen beide Seiten.', ai: 'clean', p: 0.5, e: { gh: 18, gk: 1, cr: 40 }, ok: 'Das Mikro unter dem Hemd läuft mit. Der Mitschnitt bringt einen Mann der {G} hinter Gitter.', f: { cr: -5, gr: 2 }, no: 'Der Anführer lässt {P} abtasten. Kein Deal, keine Beweise – aber ein Feind fürs Leben.' },
  { l: 'Nicht erscheinen', d: 'Kein Risiko.', ai: 'safe', e: {}, ok: 'Das Parkhaus bleibt leer. Die {G} verstehen die Botschaft.' }] },
 { t: 'Pensionsangebot', icon: 'armchair', txt: '{P} hat genug Dienstjahre für die Frühpension. Das Präsidium bietet eine Abfindung an.', q: 'old', o: [
  { l: 'In Pension gehen', d: 'Ein Platz im Revier wird frei.', ai: 'safe', e: { cst: 'pension', cm: 30000 }, ok: '{P} gibt Waffe und Marke ab. Ein letzter Kaffee, ein Kuchen, Blaulicht zum Abschied.' },
  { l: 'Weiter machen', d: 'Einer muss es ja tun.', ai: 'brave', e: { cr: 15 }, ok: '„Ich geh erst, wenn die {G} erledigt sind.“ {P} bleibt.' }] },
 { t: 'Spielschulden', icon: 'dice-5', txt: '{P} schuldet einem Pokerclub der {G} 20.000 $. Der Club bietet an, die Schulden „anders“ zu begleichen.', q: 'dirty', o: [
  { l: 'Gefallen tun', d: 'Schulden weg, Seele verkauft.', ai: 'dirty', e: { ci: -10, cs: 0.2, gh: -8, gr: 2 }, ok: '{P} vergisst eine Akte. Die Schulden sind getilgt – fürs Erste.' },
  { l: 'Zahlen', d: 'Teuer, aber sauber.', ai: 'clean', e: { cm: -20000, ci: 3 }, ok: '{P} räumt das Sparkonto leer. Der Club ist überrascht.' },
  { l: 'Den Club hochnehmen', d: 'Schulden weg – der Club auch.', ai: 'brave', p: 0.55, e: { gk: 2, gh: 15, gm: -12000, cr: 30 }, ok: 'Razzia im Pokerclub: Bargeld, Spieltische, zwei Festnahmen. Wer soll jetzt die Schulden eintreiben?', f: { cst: 'verletzt', gr: 3 }, no: 'Die Razzia geht schief. {P} wird in der Hintertür niedergeschlagen.' }] },
 { t: 'Schutzgeld-Opfer', icon: 'store', txt: 'Ein Imbissbesitzer im {Q} fleht {P} an: Die {G} pressen ihm jeden Monat die halbe Kasse ab.', o: [
  { l: 'Personenschutz organisieren', d: 'Das Viertel vertraut der Polizei.', ai: 'clean', e: { qm: 5, gh: 8, gm: -4000, cr: 15 }, ok: 'Ab jetzt steht jeden Abend ein Streifenwagen vor dem Imbiss. Die {G} kassieren woanders.' },
  { l: 'Den Kassierer verhaften', d: 'Schnell, sichtbar.', ai: 'brave', e: { gk: 1, gh: 10, cr: 20 }, ok: 'Beim nächsten Besuch klicken die Handschellen. Der Imbissbesitzer spendiert {P} lebenslang Döner.' },
  { l: '„Da kann man nichts machen“', d: 'Bequem.', ai: 'dirty', e: { qm: -4, ci: -3, gh: -3 }, ok: '{P} zuckt mit den Schultern. Im {Q} weiß man jetzt, wem man nicht trauen kann.' }] },
 { t: 'Leak an die Presse', icon: 'newspaper', txt: 'Eine Journalistin will von {P} wissen, wie tief die {G} im Rathaus stecken.', o: [
  { l: 'Off the record reden', d: 'Druck auf die Gang, Risiko für {P}.', ai: 'clean', p: 0.7, e: { gh: 15, gr: -4, cr: 15 }, ok: 'Die Titelseite am nächsten Morgen: „Die Gang im Rathaus“. Die {G} sind im Kreuzfeuer.', f: { cr: -30, ci: 2 }, no: 'Der Artikel nennt einen „Beamten aus dem {Q}“. Das Präsidium weiß sofort, wer gemeint ist.' },
  { l: 'Kein Kommentar', d: 'Sicher.', ai: 'safe', e: {}, ok: '„Kein Kommentar.“ Die Journalistin sucht sich eine andere Quelle.' },
  { l: 'Die {G} warnen', d: 'Ein Gefallen, der bezahlt wird.', ai: 'dirty', e: { bribe: 3, ci: -6, cs: 0.15, gh: -6 }, ok: '{P} ruft die {G} an. Die Journalistin bekommt Besuch – und schreibt über etwas anderes.' }] },
 { t: 'Großkontrolle am Wochenende', icon: 'traffic-cone', txt: 'Freitagnacht im {Q}: {P} könnte eine Großkontrolle an allen Ausfallstraßen anordnen.', o: [
  { l: 'Volle Kontrolle', d: 'Viel Hitze für alle Gangs im Viertel.', ai: 'brave', e: { gh: 10, rh: 6, gw: -2, cr: 20, qm: -2 }, ok: 'Hundert Fahrzeuge, drei Kofferräume voller Waffen. Die {G} und {R} fluchen gemeinsam.' },
  { l: 'Gezielt nur die {G}', d: 'Konzentriert.', ai: 'ambit', e: { gh: 12, gw: -3, cr: 15 }, ok: 'Jedes Auto der {G} wird gefilzt. Drei Waffen, ein Haftbefehl.' },
  { l: 'Ruhiges Wochenende', d: 'Kein Aufwand.', ai: 'safe', e: { qm: 2 }, ok: 'Das Wochenende bleibt ruhig. Zu ruhig?' }] },
 { t: 'Waffen aus der Asservatenkammer', icon: 'crosshair', txt: 'Die Asservatenkammer quillt über: 30 beschlagnahmte Waffen warten auf die Vernichtung. Die {G} würden gut zahlen.', q: 'dirty', o: [
  { l: 'An die {G} verkaufen', d: 'Sehr viel Geld, Waffen zurück auf der Straße.', ai: 'dirty', p: 0.8, e: { bribe: 8, gw: 8, ci: -14, cs: 0.4 }, ok: 'Ein Transporter, eine Nacht, keine Fragen. Die {G} sind wieder bewaffnet.', f: { cst: 'suspendiert', gh: 15 }, no: 'Der Transporter wird von einer Streife angehalten. {P} ist erledigt.' },
  { l: 'Vernichten lassen', d: 'So wie es sein soll.', ai: 'clean', e: { ci: 3, cr: 6 }, ok: 'Die Waffen gehen in die Schmelze. {P} sieht persönlich zu.' }] },
 { t: 'Hinweis eines Spitzels', icon: 'radio', txt: 'Ein Spitzel meldet {P}: Die {G} planen einen Anschlag auf die {R}.', q: 'rival', o: [
  { l: 'Den Anschlag verhindern', d: 'Leben retten, beide Gangs verärgern.', ai: 'clean', e: { gh: 10, gk: 1, cr: 30 }, ok: 'Streifenwagen an jeder Ecke. Der Anschlag fällt aus, ein Schütze der {G} wird festgenommen.' },
  { l: 'Laufen lassen – und danach beide hochnehmen', d: 'Zynisch, aber effektiv.', ai: 'ambit', e: { gh: 14, rh: 14, rr: -3, cr: 25, ci: -4 }, ok: '{P} wartet. Nach dem Knall gehen beide Gangs ins Netz.' },
  { l: 'Die {R} warnen – gegen Geld', d: 'Doppeltes Spiel.', ai: 'dirty', e: { cm: 8000, ci: -8, cs: 0.2, rh: -4, gh: 4 }, ok: 'Die {R} sind vorbereitet. Der Anschlag der {G} läuft ins Leere – und {P} ist 8.000 $ reicher.' }] },
 { t: 'Straßenfest im {Q}', icon: 'party-popper', txt: 'Die Anwohner im {Q} feiern ein Straßenfest. {P} kann Präsenz zeigen – oder die Nacht frei nehmen.', o: [
  { l: 'Bürgernah feiern', d: 'Vertrauen im Viertel.', ai: 'clean', ps: 'buergernah', e: { qm: 6, gh: 3, cr: 10 }, ok: '{P} grillt mit, spielt mit den Kindern Fußball. Im {Q} bekommt die Polizei wieder Hinweise.' },
  { l: 'Taschenkontrollen am Eingang', d: 'Sicherheit vor Stimmung.', ai: 'brave', e: { qm: -3, gw: -1, cr: 8 }, ok: 'Ein Messer, zwei Schlagstöcke, viel Gemecker. Das Fest bleibt friedlich.' }] },
 { t: 'Undichte Stelle', icon: 'droplet', txt: 'Jemand verrät Einsätze an die {G}. {P} hat einen Verdacht: Kollege {K}.', q: 'mate', o: [
  { l: 'Falle stellen', d: 'Gezielte Falschinfo.', ai: 'ambit', p: 0.6, e: { kst: 'suspendiert', cr: 30, gh: 6 }, ok: '{P} streut eine falsche Razzia. Die {G} räumen prompt das falsche Lager – {K} ist überführt.', f: { cr: -10 }, no: 'Die Falle schnappt nicht zu. {K} ist jetzt gewarnt.' },
  { l: 'Offen ansprechen', d: 'Kollegial.', ai: 'safe', e: { ki: 6 }, ok: '{K} wird blass. Ab jetzt hört das Leck auf – vorerst.' },
  { l: 'Ignorieren', d: 'Nicht mein Problem.', ai: 'dirty', e: { gh: -4, ci: -2 }, ok: '{P} schaut weg. Die {G} wissen weiterhin Bescheid.' }] },
 { t: 'Geiselnahme', icon: 'shield-alert', txt: 'Ein junger Mann der {G} hat sich mit einer Geisel in einem Kiosk im {Q} verschanzt. {P} ist als Erster vor Ort.', o: [
  { l: 'Verhandeln', d: 'Geduld rettet Leben.', ai: 'clean', p: 0.75, ps: 'verhoer', e: { gk: 1, cr: 40, qm: 4 }, ok: 'Nach vier Stunden kommt er raus, die Hände über dem Kopf. Niemand ist verletzt.', f: { cr: -15, qm: -4 }, no: 'Ein Schuss fällt. Die Geisel überlebt verletzt, die Presse zerreißt den Einsatz.' },
  { l: 'Stürmen', d: 'Schnell, riskant.', ai: 'brave', p: 0.6, ps: 'sek', e: { gk: 1, cr: 50, gh: 8 }, ok: 'Blendgranate, Zugriff in fünf Sekunden. Die Geisel ist frei.', f: { cst: 'verletzt', cr: -10 }, no: '{P} wird beim Zugriff angeschossen.' },
  { l: 'Auf das SEK warten', d: 'Nach Lehrbuch.', ai: 'safe', e: { cr: 10, gk: 1 }, ok: 'Das SEK übernimmt. {P} sichert die Straße.' }] },
 { t: 'Fahndungsfoto im Netz', icon: 'image', txt: 'Ein Fahndungsfoto eines Schützen der {G} könnte veröffentlicht werden. Die Gang würde toben.', o: [
  { l: 'Veröffentlichen', d: 'Hinweise aus der Bevölkerung.', ai: 'brave', e: { gk: 1, gh: 10, gr: -2, cr: 15 }, ok: 'Hunderte Hinweise in einer Nacht. Der Schütze wird am Hauptbahnhof festgenommen.' },
  { l: 'Intern halten', d: 'Ruhig weiter ermitteln.', ai: 'safe', e: { gh: 4, cr: 4 }, ok: 'Das Foto bleibt in der Akte. Die Fahndung läuft leise.' }] },
 { t: 'Schmiergeld erhöht', icon: 'trending-up', txt: 'Die {G} zahlen {P} seit Wochen für Ruhe. Jetzt will {P} mehr – die Gang ist knapp bei Kasse.', q: 'bribed', o: [
  { l: 'Mehr fordern', d: 'Gier – die Gang könnte sich rächen.', ai: 'dirty', p: 0.65, e: { bribe: 5, ci: -5, cs: 0.2, gr: -2 }, ok: 'Die {G} zahlen zähneknirschend. {P} kauft sich eine neue Uhr.', f: { cst: 'verletzt', gh: 6 }, no: 'Statt Geld kommen zwei Männer mit Baseballschlägern. {P} liegt im Krankenhaus.' },
  { l: 'Aussteigen', d: 'Raus, solange es noch geht.', ai: 'clean', e: { ci: 8, cs: -0.2, gh: 8 }, ok: '{P} gibt das letzte Kuvert zurück. „Ab heute bin ich wieder Polizist.“' },
  { l: 'Alles bleibt, wie es ist', d: 'Bequem.', ai: 'safe', e: { bribe: 1, ci: -1 }, ok: 'Der Deal läuft weiter. Niemand rührt sich.' }] },
 { t: 'Doppelagent', icon: 'repeat', txt: 'Die {R} bieten {P} Geld, um Interna über die {G} zu verkaufen – die {G} zahlen schon für Schweigen.', q: 'bribed', o: [
  { l: 'Beide abkassieren', d: 'Doppelt Geld, doppelt Gefahr.', ai: 'dirty', p: 0.6, e: { bribe: 6, ci: -10, cs: 0.35, rh: -4 }, ok: '{P} verkauft die {G} an die {R} – und kassiert weiter von beiden.', f: { cst: 'tot' }, no: 'Die {G} kommen dahinter. {P} wird tot in einem Kanal gefunden.' },
  { l: 'Ablehnen', d: 'Ein Herr reicht.', ai: 'safe', e: { ci: 1 }, ok: '„Ich arbeite nicht für zwei.“ Die {R} ziehen ab.' },
  { l: 'Beide auffliegen lassen', d: 'Die große Reinigung.', ai: 'clean', p: 0.5, e: { gh: 18, rh: 18, gk: 1, rk: 1, ci: 12, cr: 60, cs: -0.5 }, ok: '{P} packt aus – gegen beide Gangs. Ein Großverfahren beginnt.', f: { cst: 'suspendiert' }, no: 'Die Kronzeugenregelung greift nicht. {P} wird selbst suspendiert.' }] },
 { t: 'Rekrutierungsoffensive', icon: 'users', txt: 'Das Präsidium will Nachwuchs im {Q}. {P} soll an Schulen werben – mitten im Revier der {G}.', o: [
  { l: 'Schulbesuche', d: 'Weniger Nachwuchs für die Gang.', ai: 'clean', e: { gmem: -1, qm: 4, cr: 10 }, ok: '{P} erzählt in der Aula von echten Einsätzen. Ein Junge, der schon zu den {G} wollte, bewirbt sich bei der Polizei.' },
  { l: 'Keine Zeit', d: 'Die Straße ruft.', ai: 'safe', e: {}, ok: 'Der Termin wird abgesagt.' }] },
 { t: 'Beförderungsgier', icon: 'crown', txt: '{P} will unbedingt Polizeirat werden – und dafür braucht es eine Statistik. Die {G} sind ein leichtes Ziel.', q: 'rank', o: [
  { l: 'Statistik frisieren', d: 'Massenhaft kleine Festnahmen.', ai: 'ambit', e: { gk: 3, gh: 12, ci: -4, cr: 45, qm: -3 }, ok: 'Drei Wochen lang werden Kleinkriminelle der {G} eingesammelt. Die Statistik glänzt.' },
  { l: 'Qualität statt Quantität', d: 'Ein großer Fall.', ai: 'clean', p: 0.5, e: { gk: 1, gh: 10, cr: 70 }, ok: '{P} bringt einen Kopf der {G} vor Gericht. Die Beförderung folgt.', f: { cr: -5 }, no: 'Der Fall platzt vor Gericht. {P} muss warten.' },
  { l: 'Den Ehrgeiz zügeln', d: 'Geduld.', ai: 'safe', e: { cr: 5 }, ok: '{P} entscheidet sich für ein Leben ohne Magengeschwür.' }] },
 { t: 'Suspendierung droht', icon: 'ban', txt: 'Nach einer Prügelei mit einem Mann der {G} droht {P} die Suspendierung. Die Gewerkschaft bietet Hilfe an.', o: [
  { l: 'Gewerkschaft einschalten', d: 'Langes Verfahren, gute Chancen.', ai: 'safe', p: 0.7, e: { cr: -10 }, ok: 'Die Gewerkschaft paukt {P} raus. Eine Verwarnung, mehr nicht.', f: { cst: 'suspendiert' }, no: 'Das Verfahren geht verloren. {P} ist suspendiert.' },
  { l: 'Entschuldigen', d: 'Demütig, aber sicher.', ai: 'clean', e: { cr: -15, ci: 2, gr: 1 }, ok: '{P} entschuldigt sich öffentlich. Die {G} lachen, aber {P} behält die Marke.' },
  { l: 'Die {G} unter Druck setzen', d: 'Der Zeuge soll widerrufen.', ai: 'dirty', p: 0.5, e: { ci: -8, gh: 6 }, ok: 'Der Zeuge der {G} widerruft. Fall erledigt.', f: { cst: 'suspendiert', gh: 4 }, no: 'Der Druck fliegt auf. {P} wird sofort suspendiert.' }] },
 { t: 'Spende vom Wohltäter', icon: 'gift', txt: 'Ein „Geschäftsmann“, der den {G} nahesteht, will dem Revier im {Q} neue Ausrüstung spenden.', o: [
  { l: 'Annehmen', d: 'Bessere Ausrüstung, kompromittiert.', ai: 'dirty', e: { ci: -4, cr: 8, gh: -6, cs: 0.1 }, ok: 'Neue Westen, neue Funkgeräte – und die {G} haben einen Fuß in der Tür.' },
  { l: 'Ablehnen', d: 'Unabhängigkeit.', ai: 'clean', e: { ci: 3 }, ok: 'Die Spende wird höflich abgelehnt. Die alten Westen müssen reichen.' }] },
 { t: 'Verfolgungsjagd', icon: 'car', txt: 'Ein Auto der {G} rast durch die {Q}-Fußgängerzone. {P} hat die Verfolgung aufgenommen.', o: [
  { l: 'Dranbleiben', d: 'Erfolg oder Unfall.', ai: 'brave', p: 0.6, ps: 'verkehr', e: { gk: 1, gw: -1, cr: 25 }, ok: 'Nach zwölf Minuten Jagd ist Schluss: {P} rammt den Wagen in einen Bauzaun. Festnahme.', f: { cst: 'verletzt', qm: -3 }, no: 'Ein Unfall. {P} landet im Krankenhaus, die {G} entkommen.' },
  { l: 'Abbrechen – Kennzeichen notieren', d: 'Sicherheit der Passanten.', ai: 'safe', e: { gh: 5, cr: 5 }, ok: 'Das Kennzeichen geht an die Fahndung. Die Fußgängerzone bleibt heil.' }] },
 { t: 'Alte Akte, neuer Verdacht', icon: 'folder-open', txt: 'In einer alten Akte entdeckt {P}: Ein Mord vor zehn Jahren geht auf das Konto der {G}.', o: [
  { l: 'Den Fall neu aufrollen', d: 'Druck auf die Gang.', ai: 'ambit', ps: 'akten', p: 0.6, e: { gh: 14, gk: 1, gr: -3, cr: 40 }, ok: 'DNA-Spuren, ein alter Zeuge. Ein Gründungsmitglied der {G} wird festgenommen.', f: { cr: 5 }, no: 'Die Beweise sind verjährt. Die Akte geht zurück ins Archiv.' },
  { l: 'Die {G} damit erpressen', d: 'Geld statt Gerechtigkeit.', ai: 'dirty', e: { bribe: 5, ci: -10, cs: 0.25 }, ok: 'Ein Anruf genügt. Die {G} zahlen – Monat für Monat.' },
  { l: 'Liegen lassen', d: 'Zu alt.', ai: 'safe', e: {}, ok: 'Die Akte verstaubt weiter.' }] },
 { t: 'Drogenfund im Revier', icon: 'pill', txt: 'Bei einer Kontrolle findet {P} zwei Kilo Kokain der {G}. Niemand außer {P} weiß davon.', o: [
  { l: 'Vorschriftsmäßig sichern', d: 'Ein Schlag gegen die Gang.', ai: 'clean', e: { gm: -12000, gh: 8, cr: 20, ci: 2 }, ok: 'Die zwei Kilo gehen in die Asservatenkammer. Die {G} verlieren eine Lieferung.' },
  { l: 'Selbst verticken', d: 'Ein Vermögen – wenn es keiner merkt.', ai: 'dirty', p: 0.7, e: { cm: 25000, ci: -15, cs: 0.4, gm: -12000 }, ok: '{P} verkauft die Ware über einen Hehler. Die {G} suchen den Dieb – in den eigenen Reihen.', f: { cst: 'suspendiert' }, no: 'Der Hehler ist ein V-Mann. {P} wird suspendiert.' },
  { l: 'Gegen Bares zurückgeben', d: 'Ein Geschäft mit der Gang.', ai: 'greedy', e: { bribe: 4, ci: -8, cs: 0.2, gh: -4 }, ok: 'Die {G} bekommen ihre Ware zurück – gegen ein dickes Kuvert.' }] },
 { t: 'Nachtschicht im Präsidium', icon: 'moon', txt: 'Ein Anruf um drei Uhr nachts: Schüsse im {Q}. {P} ist allein auf der Wache.', q: 'war', o: [
  { l: 'Selbst hinfahren', d: 'Mutig.', ai: 'brave', p: 0.7, ps: 'schuetze', e: { cr: 35, gk: 1 }, ok: '{P} kommt rechtzeitig, ein Schütze der {G} wird gestellt.', f: { cst: 'verletzt' }, no: '{P} gerät ins Kreuzfeuer und wird verletzt.' },
  { l: 'Verstärkung anfordern', d: 'Sicher, aber langsam.', ai: 'safe', e: { cr: 5, gh: 4 }, ok: 'Als die Verstärkung eintrifft, sind nur noch Hülsen da.' }] },
 { t: 'Freund aus der Kindheit', icon: 'users-round', txt: 'Ein Kindheitsfreund von {P} ist heute Vize bei den {G}. Er bittet um ein Treffen.', o: [
  { l: 'Treffen – privat', d: 'Gefährliche Nähe.', ai: 'dirty', e: { ci: -5, gh: -6, cs: 0.1 }, ok: 'Bier in der alten Kneipe. Ab jetzt gibt es eine Brücke zwischen Revier und {G}.' },
  { l: 'Ihn zum Aussteigen bewegen', d: 'Ein Versuch, ein Leben zu retten.', ai: 'clean', p: 0.35, e: { gmem: -1, gr: -2, cr: 20 }, ok: 'Er steigt aus. Die {G} verlieren einen Vize – und {P} hat einen Freund zurück.', f: {}, no: 'Er lacht nur. „Du hast deinen Weg, ich meinen.“' },
  { l: 'Absagen', d: 'Klare Linien.', ai: 'safe', e: { ci: 1 }, ok: '{P} geht nicht ans Telefon.' }] },
 { t: 'Brandstiftung im {Q}', icon: 'flame', txt: 'Ein Laden im {Q} brennt. Alle wissen: Es waren die {G}. Beweise fehlen.', o: [
  { l: 'Druck machen – Dauerkontrollen', d: 'Die Gang spürt es.', ai: 'brave', e: { gh: 12, gm: -5000, cr: 12, qm: 2 }, ok: 'Jede Nacht Blaulicht vor den Treffpunkten der {G}. Das Geschäft leidet.' },
  { l: 'Gutachter bestellen', d: 'Gerichtsfest.', ai: 'clean', p: 0.5, ps: 'akten', e: { gk: 1, gh: 8, cr: 25 }, ok: 'Der Gutachter findet Brandbeschleuniger – und einen Fingerabdruck.', f: {}, no: 'Kein verwertbares Ergebnis.' }] },
 { t: 'Belohnung vom Bürgermeister', icon: 'medal', txt: 'Der Bürgermeister will {P} für die Arbeit im {Q} öffentlich ehren.', q: 'clean', o: [
  { l: 'Annehmen', d: 'Ruhm – und Zielscheibe.', ai: 'ambit', e: { cr: 50, gh: 4, qm: 3 }, ok: 'Blitzlicht, Händeschütteln, Zeitungsfoto. Die {G} kennen {P} jetzt beim Namen.' },
  { l: 'Bescheiden ablehnen', d: 'Die Arbeit spricht für sich.', ai: 'safe', e: { cr: 15, ci: 2 }, ok: '„Das war Teamarbeit.“ Im Revier wird {P} dafür noch mehr respektiert.' }] },
 { t: 'Gang-Kind auf der Wache', icon: 'baby', txt: 'Ein Zwölfjähriger mit einer Pistole der {G} wird auf die Wache gebracht.', o: [
  { l: 'Jugendamt und Gespräch', d: 'Eine zweite Chance.', ai: 'clean', e: { qm: 4, gmem: -1, cr: 8 }, ok: 'Der Junge kommt in ein Programm. Die {G} haben einen Läufer weniger.' },
  { l: 'Ihn als Spitzel nutzen', d: 'Effektiv, moralisch fragwürdig.', ai: 'ambit', e: { gh: 8, ci: -5, cr: 15 }, ok: 'Der Junge bringt Informationen. {P} schläft schlechter.' }] },
 { t: 'Pressekonferenz', icon: 'mic', txt: 'Nach einer Schießerei soll {P} vor die Presse treten. Die {G} sind die Hauptverdächtigen.', o: [
  { l: 'Die {G} offen beschuldigen', d: 'Druck auf die Gang, Hitze steigt.', ai: 'brave', e: { gh: 15, gr: -3, cr: 20 }, ok: '„Wir wissen, wer es war.“ Die Kameras laufen. Die {G} stehen im Rampenlicht.' },
  { l: 'Sachlich bleiben', d: 'Keine Namen.', ai: 'safe', e: { cr: 8 }, ok: 'Keine Namen, keine Spekulation. Die Presse ist enttäuscht.' },
  { l: 'Die Spur auf die {R} lenken', d: 'Ein Gefallen für die {G}.', ai: 'dirty', q: 'rival', e: { gh: -8, rh: 12, ci: -8, cs: 0.15 }, ok: '{P} nennt die {R} als Verdächtige. Die {G} atmen auf.' }] },
 { t: 'Versetzung angeboten', icon: 'map', txt: 'Das Präsidium bietet {P} die Versetzung in ein ruhigeres Revier an. Im {Q} hinterlässt {P} eine Lücke.', o: [
  { l: 'Bleiben', d: 'Die {G} kennen {P}.', ai: 'brave', e: { cr: 10 }, ok: '„Hier ist mein Revier.“ {P} bleibt.' },
  { l: 'Wechseln', d: 'Neuanfang.', ai: 'safe', e: { move: 1, cr: 5 }, ok: '{P} packt die Kisten. Im neuen Revier kennt noch niemand den Namen.' }] },
 { t: 'Waffenstillstand vermitteln', icon: 'bird', txt: 'Die {G} und die {R} stehen vor einem Krieg. {P} könnte vermitteln – inoffiziell.', q: 'rival', o: [
  { l: 'Vermitteln', d: 'Frieden im {Q}.', ai: 'clean', p: 0.5, e: { ten: -15, qm: 5, cr: 30 }, ok: 'Ein Treffen auf neutralem Boden. Die Spannung zwischen {G} und {R} sinkt.', f: { cr: -5 }, no: 'Die Gespräche scheitern im Streit.' },
  { l: 'Sie sich gegenseitig zerfleischen lassen', d: 'Weniger Gangster am Ende.', ai: 'dirty', e: { ten: 10, ci: -3 }, ok: '{P} tut nichts. Die Spannung wächst.' }] },
 { t: 'Kaution für einen Kollegen', icon: 'landmark', txt: 'Kollege {K} wurde betrunken am Steuer erwischt – im Auto saß ein Mann der {G}.', q: 'mate', o: [
  { l: 'Für {K} einstehen', d: 'Kameradschaft.', ai: 'safe', e: { cr: -5, ki: -3 }, ok: '{P} sagt für {K} aus. Die Sache wird kleingeredet.' },
  { l: 'Dienstaufsicht informieren', d: 'Sauber.', ai: 'clean', e: { ci: 3, kst: 'suspendiert', cr: 10 }, ok: '{K} wird suspendiert. Die Verbindung zu den {G} wird untersucht.' }] },
 { t: 'Luxusurlaub', icon: 'tree-palm', txt: 'Die {G} schenken {P} einen Urlaub auf den Malediven – „einfach so“.', q: 'dirty', o: [
  { l: 'Fliegen', d: 'Sonne, Strand, Abhängigkeit.', ai: 'dirty', e: { ci: -8, cs: 0.3, gh: -6 }, ok: 'Zwei Wochen Sonne. Ein Foto im Netz sorgt im Präsidium für Fragen.' },
  { l: 'Ablehnen', d: 'Kein Preis ist es wert.', ai: 'clean', e: { ci: 3 }, ok: 'Der Flugschein landet im Kamin.' }] },
 { t: 'Großrazzia im Morgengrauen', icon: 'shield', txt: 'Es ist so weit: {P} hat genug Material für eine Großrazzia gegen die {G}. Die Frage ist nur, wie groß.', q: 'rank', o: [
  { l: 'Alles auf einmal', d: 'Maximaler Schaden.', ai: 'brave', p: 0.6, ps: 'sek', e: { gk: 4, gw: -6, gm: -20000, gh: 20, cr: 70 }, ok: 'Fünf Adressen, sechs Uhr morgens: Die {G} verlieren Waffen, Geld und vier Leute.', f: { cr: -20, gh: 6 }, no: 'Die {G} waren gewarnt. Leere Wohnungen, eine Blamage.' },
  { l: 'Nur die Köpfe', d: 'Präzise.', ai: 'ambit', e: { gkl: 1, gr: -3, gh: 12, cr: 40 }, ok: 'Ein Zugriff, ein Ziel: Ein Kopf der {G} sitzt in U-Haft.' }] },
 { t: 'Beförderung durch Erfolg', icon: 'star', txt: 'Nach einer Serie von Festnahmen schlägt der Polizeirat {P} für die Beförderung vor.', q: 'low', o: [
  { l: 'Annehmen – mehr Verantwortung', d: 'Höherer Rang.', ai: 'ambit', e: { cr: 100, cm: 2000 }, ok: '{P} ist befördert. Die {G} spüren den neuen Wind im {Q}.' },
  { l: 'Auf der Straße bleiben', d: 'Lieber Einsätze als Papierkram.', ai: 'brave', e: { cr: 20, gh: 4 }, ok: '{P} lehnt den Schreibtisch ab und bleibt auf Streife.' }] },
 { t: 'Fehler im Einsatz', icon: 'triangle-alert', txt: 'Bei einem Einsatz gegen die {G} hat {P} einen Unbeteiligten verletzt. Noch weiß es keiner.', o: [
  { l: 'Melden', d: 'Ehrlich, teuer.', ai: 'clean', e: { cr: -30, ci: 4, qm: 2 }, ok: '{P} meldet den Vorfall. Ein Disziplinarverfahren, aber das Viertel rechnet die Ehrlichkeit an.' },
  { l: 'Den {G} in die Schuhe schieben', d: 'Vertuschen.', ai: 'dirty', p: 0.7, e: { gh: 10, ci: -10, cs: 0.2 }, ok: 'Im Bericht steht: Querschläger der {G}. Niemand fragt nach.', f: { cst: 'suspendiert' }, no: 'Ein Handyvideo zeigt die Wahrheit. {P} wird suspendiert.' }] }
];
const VIP = [
 { t: 'Kontakt zur Gang', icon: 'phone', txt: '{P} bekommt eine Nachricht von den {G}: ein Abendessen, ein Angebot, ein bisschen Gefahr.', q: 'free', o: [
  { l: 'Unterschreiben', d: 'Die Gang bekommt einen Star.', ai: 'wild', e: { vjoin: 1, vm: 15000, gm: -15000 }, ok: '{P} zeigt sich ab sofort mit den {G}. Die Fans sind gespalten, die Klickzahlen explodieren.' },
  { l: 'Nur lose Kontakte', d: 'Ein Foto hier, ein Gefallen dort.', ai: 'safe', e: { gr: 2, vf: 5 }, ok: '{P} posiert einmal mit den {G} – ohne Vertrag.' },
  { l: 'Ablehnen', d: 'Saubere Weste.', ai: 'loyal', e: { vf: 3, gr: -1 }, ok: '{P} lässt ausrichten: „Kein Interesse.“' }] },
 { t: 'Bruch mit der Gang', icon: 'unlink', txt: '{P} hat genug von den {G}: Drohungen, Gerüchte, ein Freund im Krankenhaus.', q: 'gang', o: [
  { l: 'Öffentlich brechen', d: 'Die Gang verliert Gesicht.', ai: 'fame', e: { vleave: 1, gr: -5, vf: 15, gh: 6 }, ok: 'In einer Talkshow sagt {P}: „Ich schäme mich für die {G}.“ Die Gang tobt.' },
  { l: 'Leise auslaufen lassen', d: 'Kein Drama.', ai: 'safe', e: { vleave: 1, gr: -2 }, ok: 'Der Vertrag mit den {G} wird nicht verlängert. Keine Schlagzeilen.' },
  { l: 'Bleiben', d: 'Die Gage stimmt.', ai: 'loyal', e: { vl: 10, vm: 5000, gm: -5000 }, ok: '{P} bleibt bei den {G} – gegen eine kleine Gagenerhöhung.' }] },
 { t: 'Skandalfotos', icon: 'camera', txt: 'Ein Paparazzo hat Fotos von {P} mit bewaffneten Leuten der {G}. Er will 30.000 $.', q: 'gang', o: [
  { l: 'Zahlen', d: 'Teuer, aber still.', ai: 'safe', e: { vm: -30000 }, ok: '{P} zahlt. Die Fotos verschwinden.' },
  { l: 'Die {G} regeln das', d: 'Die Gang kümmert sich – auf ihre Art.', ai: 'wild', p: 0.6, e: { gh: 8, gr: 2 }, ok: 'Der Paparazzo bekommt Besuch. Die Speicherkarte landet im Hafenbecken.', f: { vf: -40, gh: 12, gr: -3 }, no: 'Der Fotograf geht zur Polizei. Die Bilder sind überall.' },
  { l: 'Eine Flucht nach vorn', d: 'Selbst veröffentlichen.', ai: 'fame', e: { vf: 20, gh: 10, gr: 3 }, ok: '{P} postet die Fotos selbst: „Das ist meine Familie.“ Ein Skandal – und ein Hit.' }] },
 { t: 'Benefiz-Gala', icon: 'heart-handshake', txt: '{P} könnte eine Benefiz-Gala für das Kinderkrankenhaus im {Q} veranstalten – die {G} würden gern als Sponsoren auftreten.', o: [
  { l: 'Mit den {G} als Sponsor', d: 'Gutes Image für die Gang.', ai: 'loyal', e: { gr: 4, gh: -6, qm: 4, gm: -8000, vf: 15 }, ok: 'Ein glanzvoller Abend: Die {G} spenden vor laufenden Kameras. Wer will jetzt noch schlecht über sie reden?' },
  { l: 'Ohne Gang', d: 'Sauberer Ruhm.', ai: 'fame', e: { vf: 25, qm: 5, vm: -5000 }, ok: 'Die Gala sammelt 400.000 $ – und {P} steht als Wohltäter da.' },
  { l: 'Keine Zeit', d: 'Termine.', ai: 'greedy', e: {}, ok: 'Der Kalender ist voll.' }] },
 { t: 'Paparazzi bestechen', icon: 'aperture', txt: 'Ein Fotograf verfolgt {P} seit Wochen. Für 10.000 $ würde er stattdessen einem Rivalen folgen – {V}.', q: 'rivalv', o: [
  { l: 'Bestechen und umlenken', d: '{V} bekommt die Schlagzeilen.', ai: 'wild', e: { vm: -10000, vf: 5, v2f: -20 }, ok: 'Zwei Tage später: Skandalfotos von {V} auf jeder Titelseite.' },
  { l: 'Ignorieren', d: 'Ruhm hat seinen Preis.', ai: 'safe', e: { vf: -5 }, ok: 'Die Fotos sind langweilig. Der Paparazzo zieht weiter.' }] },
 { t: 'Diss-Track gegen die {R}', icon: 'mic-vocal', txt: '{P} hat einen Track geschrieben, der die {R} öffentlich lächerlich macht. Die {G} wären begeistert.', q: 'gangrival', o: [
  { l: 'Veröffentlichen', d: 'Ein Hit – und eine Zielscheibe.', ai: 'wild', e: { vf: 30, gr: 4, rr: -5, ten: 10 }, ok: 'Der Track geht viral. Die {R} sind das Gespött der Stadt – und schwören Rache.' },
  { l: 'Entschärfen', d: 'Ohne Namen.', ai: 'safe', e: { vf: 10, gr: 1 }, ok: 'Der Track bleibt vage. Jeder weiß, wer gemeint ist, aber niemand kann es beweisen.' },
  { l: 'In der Schublade lassen', d: 'Kein Risiko.', ai: 'loyal', e: {}, ok: 'Der Track bleibt unveröffentlicht.' }] },
 { t: 'Das Enthüllungsinterview', icon: 'tv', txt: 'Eine Talkshow bietet {P} 50.000 $ für ein Interview über die Unterwelt – die {G} wären nicht begeistert.', o: [
  { l: 'Alles erzählen', d: 'Geld, Ruhm, Lebensgefahr.', ai: 'greedy', e: { vm: 50000, vf: 30, gh: 14, gr: -4, vl: -25 }, ok: 'Drei Stunden Talkshow. Die {G} stehen nackt da – und {P} braucht Personenschutz.' },
  { l: 'Nur Andeutungen', d: 'Ein bisschen Glamour.', ai: 'fame', e: { vm: 25000, vf: 15, gh: 4 }, ok: '{P} spricht von „gefährlichen Freunden“. Die Quote stimmt.' },
  { l: 'Absagen', d: 'Schweigen ist Gold.', ai: 'loyal', e: { vl: 6 }, ok: '{P} sagt ab. Die {G} wissen das zu schätzen.' }] },
 { t: 'Seitenwechsel', icon: 'shuffle', txt: 'Die {R} bieten {P} das Doppelte der Gage der {G}.', q: 'gangrival', o: [
  { l: 'Wechseln', d: 'Mehr Geld, neue Feinde.', ai: 'greedy', e: { vswap: 1, vm: 30000, rm: -30000, ten: 12 }, ok: '{P} läuft zu den {R} über. Bei den {G} fliegen Gläser.' },
  { l: 'Bleiben und nachverhandeln', d: 'Die {G} müssen nachlegen.', ai: 'loyal', e: { vm: 12000, gm: -12000, vl: 5 }, ok: 'Die {G} legen nach. {P} bleibt – teurer.' },
  { l: 'Bleiben aus Treue', d: 'Ehre.', ai: 'safe', e: { vl: 15, gr: 2 }, ok: '„Ich vergesse nicht, wer mich groß gemacht hat.“ {P} bleibt bei den {G}.' }] },
 { t: 'Sponsoring', icon: 'badge-dollar-sign', txt: '{P} will den {G} eine eigene Modelinie widmen – mit Gangfarben auf jeder Jacke.', q: 'gang', o: [
  { l: 'Modelinie starten', d: 'Rekruten und Respekt.', ai: 'fame', e: { grec: 2, gr: 3, vf: 15, vm: 10000, gh: 5 }, ok: 'Die Jacken sind in einer Woche ausverkauft. Jugendliche im {Q} tragen die Farben der {G}.' },
  { l: 'Nur eine Kollektion', d: 'Vorsichtig.', ai: 'safe', e: { gr: 1, vm: 4000 }, ok: 'Eine kleine Kapselkollektion. Nett, aber unspektakulär.' }] },
 { t: 'Absturz', icon: 'wine-off', txt: 'Partys, Pillen, Paparazzi: {P} ist am Ende. Freunde raten zum Entzug.', q: 'wild', o: [
  { l: 'In die Entzugsklinik', d: 'Eine Auszeit – und eine Chance.', ai: 'safe', e: { vreha: 25, vf: -20, vm: -15000 }, ok: '{P} checkt für 25 Tage in einer Entzugsklinik am See ein. Die Stadt wartet ab.' },
  { l: 'Weiterfeiern', d: 'Abwärtsspirale.', ai: 'wild', p: 0.5, e: { vf: 10, vm: -20000 }, ok: 'Noch eine Nacht. Und noch eine. Irgendwie hält {P} durch.', f: { vpause: 40, vf: -80, gr: -3 }, no: 'Zusammenbruch auf der Bühne. Notarzt, Schlagzeilen, Absturz.' }] },
 { t: 'Comeback', icon: 'sunrise', txt: 'Nach der Auszeit plant {P} das große Comeback.', q: 'comeback', o: [
  { l: 'Großes Konzert / große Show', d: 'Alles oder nichts.', ai: 'fame', p: 0.6, e: { vf: 80, vm: 30000 }, ok: 'Ausverkauft, Tränen, Standing Ovations. {P} ist zurück.', f: { vf: -20 }, no: 'Halbleere Halle. Das Comeback floppt.' },
  { l: 'Langsamer Neustart', d: 'Sicher.', ai: 'safe', e: { vf: 30 }, ok: 'Kleine Auftritte, ehrliche Interviews. Die Fans kehren zurück.' }] },
 { t: 'Polizei-Informant', icon: 'shield-question', txt: 'Die Kripo setzt {P} unter Druck: Steuerfahndung – oder Informationen über die {G}.', q: 'gang', o: [
  { l: 'Informant werden', d: 'Gefährliches Doppelleben.', ai: 'safe', e: { vinf: 1, gh: 14, gk: 1, vl: -20 }, ok: '{P} trifft sich heimlich mit der Kripo. Kurz darauf wird ein Mann der {G} festgenommen.' },
  { l: 'Steuer nachzahlen', d: 'Teuer, aber loyal.', ai: 'loyal', e: { vm: -40000, vl: 8 }, ok: '{P} zahlt. Die {G} erfahren davon – und vertrauen {P} mehr denn je.' },
  { l: 'Die {G} warnen', d: 'Die Gang ist dankbar.', ai: 'wild', e: { gh: -8, vl: 12, vf: -5 }, ok: '{P} erzählt den {G} alles. Die Gang räumt ihre Verstecke.' }] },
 { t: 'Luxuskauf', icon: 'gem', txt: '{P} hat einen Lambo im Schaufenster gesehen. Die Gage der {G} würde gerade so reichen.', q: 'rich', o: [
  { l: 'Kaufen und zeigen', d: 'Ruhm, Neid.', ai: 'greedy', e: { vm: -90000, vf: 20, gr: 2 }, ok: '{P} fährt im Lambo durch den {Q}. Jedes Handy filmt mit.' },
  { l: 'Lieber investieren', d: 'Vernünftig.', ai: 'safe', e: { vm: 10000 }, ok: '{P} legt das Geld in Aktien an statt in Autos. Langweilig, aber klug.' }] },
 { t: 'Promi-Fehde', icon: 'swords', txt: '{V} hat {P} in einem Interview „eine Marionette der Gangs“ genannt.', q: 'rivalv', o: [
  { l: 'Zurückschießen', d: 'Eine öffentliche Fehde.', ai: 'wild', e: { vf: 25, v2f: 15, vfeud: 1, ten: 6 }, ok: 'Eine Woche lang Schlagabtausch in sozialen Medien. Beide gewinnen Follower – und Feinde.' },
  { l: 'Darüber stehen', d: 'Klasse zeigen.', ai: 'loyal', e: { vf: 8, v2f: -5 }, ok: '{P} schweigt. Die Fans finden das stark.' }] },
 { t: 'Gastauftritt im Club', icon: 'music', txt: 'Die {G} wollen, dass {P} in ihrem Club im {Q} auftritt – gratis.', q: 'gang', o: [
  { l: 'Auftreten', d: 'Rekruten und Respekt für die Gang.', ai: 'loyal', e: { grec: 2, gr: 3, gm: 8000, vl: 5 }, ok: 'Der Club platzt aus allen Nähten. Die {G} verdienen am Eintritt und an den Getränken.' },
  { l: 'Nur gegen Gage', d: 'Kunst kostet.', ai: 'greedy', e: { vm: 15000, gm: -15000, gr: 2 }, ok: 'Die {G} zahlen. {P} spielt eine Stunde – keine Minute länger.' },
  { l: 'Absagen', d: 'Keine Gratisauftritte.', ai: 'fame', e: { vl: -8 }, ok: 'Die {G} sind beleidigt.' }] },
 { t: 'Werbedeal mit einer Weltmarke', icon: 'building-2', txt: 'Eine Weltmarke bietet {P} einen Werbedeal – unter einer Bedingung: keine Gangkontakte mehr.', q: 'gang', o: [
  { l: 'Deal annehmen – Gang verlassen', d: 'Viel Geld, die Gang verliert ihren Star.', ai: 'greedy', e: { vleave: 1, vm: 80000, vf: 20, gr: -3 }, ok: '{P} unterschreibt bei der Weltmarke. Die {G} sehen den Werbespot im Fernsehen.' },
  { l: 'Ablehnen', d: 'Loyalität vor Geld.', ai: 'loyal', e: { vl: 15, gr: 2 }, ok: '„Ich verkaufe meine Leute nicht.“ Die {G} feiern {P}.' }] },
 { t: 'Fan-Unfall', icon: 'ambulance', txt: 'Bei einem Auftritt von {P} kommt es zu einer Massenpanik. Leute der {G} waren als Security da.', q: 'gang', o: [
  { l: 'Der {G} die Schuld geben', d: 'Die Gang bekommt Ärger.', ai: 'fame', e: { gh: 12, gr: -3, vl: -15 }, ok: '„Die Security war ein Witz.“ Die {G} haben die Presse am Hals.' },
  { l: 'Verantwortung übernehmen', d: 'Ehrlich.', ai: 'safe', e: { vf: -15, vm: -20000, qm: 3 }, ok: '{P} besucht die Verletzten und zahlt die Rechnungen.' }] },
 { t: 'Eigenes Label', icon: 'disc-3', txt: '{P} will ein eigenes Label gründen. Die {G} würden das Startkapital stellen – als stille Teilhaber.', q: 'gang', o: [
  { l: 'Mit der Gang', d: 'Geldwäsche mit Beat.', ai: 'loyal', e: { gm: -20000, vm: 20000, gr: 3, gh: 4, vl: 8, gbiz: 1 }, ok: 'Das Label ist gegründet. Die {G} waschen ab jetzt über Streams und Merch.' },
  { l: 'Allein', d: 'Unabhängigkeit.', ai: 'fame', e: { vm: -30000, vf: 20 }, ok: '{P} gründet allein. Hart, aber frei.' }] },
 { t: 'Kinderbuch / Biografie', icon: 'book-open', txt: 'Ein Verlag will die Biografie von {P}. Kapitel 7 würde die {G} betreffen.', o: [
  { l: 'Alles drin lassen', d: 'Bestseller, Ärger.', ai: 'fame', e: { vm: 30000, vf: 25, gh: 8, gr: -2 }, ok: 'Platz 1 der Bestsellerliste. Kapitel 7 wird in jeder Kneipe diskutiert.' },
  { l: 'Kapitel 7 streichen', d: 'Ein bisschen weniger Geld.', ai: 'loyal', e: { vm: 15000, vf: 10 }, ok: 'Die Biografie verkauft sich gut. Die {G} kommen nicht vor.' }] },
 { t: 'Rehab für Gangkinder', icon: 'sprout', txt: '{P} will im {Q} ein Jugendzentrum eröffnen – im Revier der {G}.', o: [
  { l: 'Eröffnen', d: 'Weniger Nachwuchs für die Gang.', ai: 'safe', e: { gmem: -1, qm: 6, vf: 15, vm: -20000 }, ok: 'Das Zentrum öffnet. Drei Jungs, die zu den {G} wollten, boxen jetzt lieber.' },
  { l: 'Mit den {G} zusammen', d: 'Die Gang hilft – und rekrutiert.', ai: 'wild', e: { grec: 1, gr: 3, qm: 2, vf: 8 }, ok: 'Die {G} streichen die Wände in ihren Farben. Ein Jugendzentrum – und eine Talentschmiede.' }] },
 { t: 'Erpressung', icon: 'lock', txt: 'Die {R} haben ein altes Video von {P} und verlangen, dass {P} die {G} ausspioniert.', q: 'gangrival', o: [
  { l: 'Gehorchen', d: 'Die {R} erfahren Interna.', ai: 'safe', e: { gm: -10000, rm: 10000, ten: 8, vl: -15 }, ok: '{P} liefert Infos. Die {R} schlagen ein Lager der {G} aus.' },
  { l: 'Den {G} beichten', d: 'Die Gang schlägt zurück.', ai: 'loyal', e: { ten: 15, rr: -3, vl: 15, vf: -10 }, ok: 'Die {G} erfahren alles – und sinnen auf Rache an den {R}.' },
  { l: 'Das Video selbst veröffentlichen', d: 'Die Erpressung verpufft.', ai: 'fame', e: { vf: -25, rr: -2 }, ok: '{P} kommt der Erpressung zuvor. Peinlich, aber frei.' }] },
 { t: 'Award-Nominierung', icon: 'trophy', txt: '{P} ist für einen Preis nominiert. Die {G} bieten an, die Jury „zu überzeugen“.', q: 'gang', o: [
  { l: 'Angebot annehmen', d: 'Ein Preis mit Beigeschmack.', ai: 'greedy', p: 0.7, e: { vf: 60, gm: -15000, gr: 3 }, ok: '{P} gewinnt. Die {G} jubeln im Saal.', f: { vf: -40, gh: 10 }, no: 'Ein Jurymitglied packt aus: Bestechung! Der Preis wird aberkannt.' },
  { l: 'Ehrlich antreten', d: 'Wie es kommt.', ai: 'fame', p: 0.35, e: { vf: 45 }, ok: '{P} gewinnt – ganz ohne Hilfe.', f: { vf: 5 }, no: 'Ein anderer gewinnt. {P} applaudiert höflich.' }] },
 { t: 'Abschiedstournee', icon: 'plane', txt: '{P} denkt über das Karriereende nach.', q: 'famous', o: [
  { l: 'Weitermachen', d: 'Noch ist der Hunger da.', ai: 'fame', e: { vf: 10 }, ok: '{P} kündigt ein neues Projekt an.' },
  { l: 'Große Abschiedstour – mit den {G}', d: 'Ein letztes Fest für die Gang.', ai: 'loyal', q: 'gang', e: { gr: 4, gm: 15000, vm: 40000, vf: 20 }, ok: 'Die Abschiedstour wird zum Triumphzug – mit den {G} in der ersten Reihe.' }] },
 { t: 'Wohnung im Gangviertel', icon: 'house', txt: '{P} will eine Wohnung im {Q} kaufen – mitten im Revier der {G}.', o: [
  { l: 'Kaufen', d: 'Nähe zur Gang.', ai: 'wild', e: { vm: -40000, vl: 8, gr: 2 }, ok: '{P} zieht ins Viertel. Die {G} haben einen prominenten Nachbarn.' },
  { l: 'Lieber Villenhügel', d: 'Distanz.', ai: 'safe', e: { vm: -60000, vf: 5 }, ok: '{P} zieht in eine Villa mit Pool auf dem Hügel. Weit weg vom Asphalt.' }] },
 { t: 'Wohltätigkeitsfußball', icon: 'trophy', txt: 'Ein Promi-Fußballspiel: Team {P} gegen Team {V}. Die {G} wollen ihre Leute ins Team bringen.', q: 'rivalv', o: [
  { l: 'Die {G} mitspielen lassen', d: 'Respekt für die Gang.', ai: 'loyal', e: { gr: 3, qm: 3, vf: 10 }, ok: 'Vor 10.000 Zuschauern schießt ein Soldat der {G} das Siegtor.' },
  { l: 'Nur Promis', d: 'Sauber.', ai: 'fame', e: { vf: 12, v2f: 5 }, ok: 'Ein lustiger Nachmittag. Team {P} gewinnt knapp.' }] },
 { t: 'Waffenfoto', icon: 'crosshair', txt: '{P} will für ein Musikvideo mit echten Waffen der {G} posieren.', q: 'gang', o: [
  { l: 'Drehen', d: 'Hype und Hitze.', ai: 'wild', e: { vf: 25, gh: 10, gr: 3 }, ok: 'Das Video geht viral. Die Staatsanwaltschaft schaut es sich auch an.' },
  { l: 'Requisiten nehmen', d: 'Kein Risiko.', ai: 'safe', e: { vf: 8 }, ok: 'Plastikwaffen, Nebelmaschine, trotzdem schick.' }] },
 { t: 'Exklusiv-Party der {R}', icon: 'party-popper', txt: 'Die {R} laden {P} zu ihrer Party ein. Die {G} würden das als Verrat sehen.', q: 'gangrival', o: [
  { l: 'Hingehen', d: 'Neue Kontakte, Ärger mit der Gang.', ai: 'wild', e: { vl: -15, rr: 2, ten: 6, vf: 6 }, ok: '{P} feiert mit den {R}. Die Fotos landen bei den {G}.' },
  { l: 'Absagen', d: 'Treue.', ai: 'loyal', e: { vl: 6 }, ok: '{P} sagt ab. Die {G} merken es sich.' }] },
 { t: 'Steuerfahndung', icon: 'receipt', txt: 'Die Steuerfahndung steht bei {P} vor der Tür. Ein Schwarzgeldkonto der {G} läuft auf {P}s Namen.', q: 'gang', o: [
  { l: 'Die {G} decken', d: 'Strafe für {P}.', ai: 'loyal', e: { vm: -50000, vl: 15, gh: -4 }, ok: '{P} nimmt alles auf sich. Die {G} sind gerettet.' },
  { l: 'Auspacken', d: 'Die Gang zahlt.', ai: 'safe', e: { gm: -30000, gh: 12, vleave: 1 }, ok: '{P} legt die Konten offen. Die {G} verlieren Geld – und ihren Star.' }] },
 { t: 'Streamingdeal', icon: 'tv', txt: 'Ein Streamingdienst will eine Doku-Serie über {P} drehen – mit Szenen im Revier der {G}.', q: 'gang', o: [
  { l: 'Ja – mit Gang', d: 'Ruhm für beide.', ai: 'fame', e: { vf: 30, gr: 4, gh: 8, grec: 1 }, ok: 'Die Serie läuft weltweit. Die {G} werden über Nacht berühmt.' },
  { l: 'Ja – ohne Gang', d: 'Nur {P}.', ai: 'safe', e: { vf: 20, vl: -5 }, ok: 'Die Serie zeigt {P} beim Joggen, Kochen, Proben. Die {G} kommen nicht vor.' }] },
 { t: 'Benefizauktion', icon: 'gavel', txt: '{P} versteigert persönliche Gegenstände für einen guten Zweck. Die {G} wollen mitbieten – mit schmutzigem Geld.', o: [
  { l: 'Gebot annehmen', d: 'Geldwäsche mit Herz.', ai: 'wild', e: { gm: -12000, gh: -5, gr: 2, qm: 3 }, ok: 'Die {G} ersteigern ein Mikrofon für 12.000 $. Ein sauberer Beleg – für schmutziges Geld.' },
  { l: 'Nur saubere Gebote', d: 'Moral.', ai: 'safe', e: { vf: 8, qm: 3 }, ok: 'Die Auktion bringt weniger, aber ehrliches Geld.' }] },
 { t: 'Morddrohung', icon: 'skull', txt: '{P} erhält eine Morddrohung – vermutlich von den {R}.', q: 'gangrival', o: [
  { l: 'Die {G} um Schutz bitten', d: 'Die Gang zeigt Muskeln.', ai: 'loyal', e: { vl: 10, ten: 8, gr: 2 }, ok: 'Ab jetzt steht ein Soldat der {G} vor jeder Bühne. Die {R} verstehen.' },
  { l: 'Polizeischutz', d: 'Die Polizei kommt näher.', ai: 'safe', e: { gh: 6, vl: -5 }, ok: 'Zwei Beamte begleiten {P}. Die {G} fühlen sich beobachtet.' },
  { l: 'Öffentlich machen', d: 'Die Stadt ist empört.', ai: 'fame', e: { vf: 15, rh: 10, rr: -2 }, ok: '{P} postet die Drohung. Die Stadt steht hinter {P}, die {R} haben die Polizei am Hals.' }] }
];
root.NS_NDEC = { COP, VIP }; if (typeof module !== 'undefined' && module.exports) module.exports = root.NS_NDEC;
})(typeof window !== 'undefined' ? window : globalThis);
