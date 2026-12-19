/* NEON/SYNDIKAT v0.7 – gangspezifische und allgemeine Entscheidungen (Daten). Platzhalter: {G} eigene Gang, {R} Rivale, {C} Figur, {HQ} Hauptquartier, {Q} Bezirk */
(function (root) { const G = {};
G['Block 404'] = [
 { t: 'Dachparty im Turm', icon: 'music', txt: '{C} will auf dem Dach vom {HQ} eine illegale Party schmeißen: Soundsystem, Drohnen-Lichtshow, halb {Q} ist eingeladen. Der Eintritt bringt Geld – aber die Polizei hört mit.', q: 'hq', o: [
  { l: 'Party steigen lassen', d: 'Geld und Respekt, aber viel Aufmerksamkeit.', e: { m: 18000, r: 6, h: 12, crep: 8 }, ok: 'Bässe bis zum Morgengrauen. Die {G} sind Stadtgespräch – und das Revier notiert sich jedes Kennzeichen.' },
  { l: 'Nur für die Crew', d: 'Kleine Feier, mehr Zusammenhalt.', def: 1, e: { loy: 10, mem: 1 }, ok: 'Grillrauch auf dem Dach, alte Geschichten. Zwei Kids aus dem Block fragen, ob sie mitmachen dürfen.' },
  { l: 'Absagen', d: '{C} ist beleidigt.', e: { loy: -10 }, ok: '{C} schmeißt das Mischpult in den Müllschlucker. Die Stimmung im Turm ist im Keller.' }] },
 { t: 'Kids aus dem Block', icon: 'users', txt: 'Eine Gruppe Vierzehnjähriger lungert vor dem {HQ} herum und will zu den {G}. Sie sind schnell, mutig – und viel zu jung.', o: [
  { l: 'Als Späher anheuern', d: 'Mehr Leute, mehr Augen, böser Ruf.', e: { mem: 2, r: 2, h: 8 }, ok: 'Ab jetzt meldet jedes Fahrrad im Block, wer kommt und geht. Die Lokalzeitung nennt es „Kinderarmee“.' },
  { l: 'Nach Hause schicken', d: 'Die Nachbarschaft rechnet es dir an.', def: 1, e: { h: -5, r: -1 }, ok: '{C} schickt sie mit einem Döner und einer Ansage heim. Die Mütter im Block grüßen wieder.' },
  { l: 'Ins Jugendzentrum stecken', d: 'Kostet Geld, zahlt sich irgendwann aus.', e: { m: -6000, h: -8, r: 3 }, ok: 'Die {G} sponsern Boxsäcke und eine Spielkonsole. Selbst die Sozialarbeiterin ist sprachlos.' }] },
 { t: 'Fahrstuhl kaputt', icon: 'wrench', txt: 'Seit Wochen geht der Fahrstuhl im {HQ} nicht. Die Hausverwaltung schiebt es auf, die Alten im 14. Stock fluchen über die {G}.', q: 'hq', o: [
  { l: 'Selbst reparieren lassen', d: 'Teuer, aber der Turm steht hinter dir.', e: { m: -9000, r: 4, loy: 6 }, ok: 'Ein Cousin von {C} kriegt den Aufzug wieder hin. Im Turm heißt es: „Die {G} kümmern sich.“' },
  { l: 'Verwaltung „überzeugen“', d: 'Ein Besuch im Büro. Risiko für Ärger.', p: 0.7, e: { h: 6, r: 3 }, ok: 'Nach einem kurzen Gespräch ist der Techniker am nächsten Morgen da. Erstaunlich.', f: { h: 14, jail: 6, jw: 'Nötigung' }, no: 'Der Verwalter ruft die Polizei. {C} wird wegen Nötigung abgeführt.' },
  { l: 'Treppe ist gesund', d: 'Nichts tun.', def: 1, e: { r: -3 }, ok: 'Die Alten schleppen weiter Einkäufe. Ein Graffiti am Eingang: „404 = Fahrstuhl nicht gefunden“.' }] },
 { t: 'Fahrraddiebe', icon: 'bike', txt: '{R} klauen im Block Lastenräder und verkaufen sie zwei Straßen weiter. {C} will ein Exempel statuieren.', o: [
  { l: 'Exempel statuieren', d: 'Spannung mit {R} steigt.', e: { ten: 14, r: 5, h: 6 }, ok: 'Drei Diebe kommen mit gebrochenen Fingern zurück. {R} schäumen vor Wut.' },
  { l: 'Räder zurückkaufen', d: 'Kostet, bringt Sympathie.', def: 1, e: { m: -4000, r: 2 }, ok: 'Die Räder stehen am nächsten Morgen wieder vor dem Block. Niemand fragt, woher.' },
  { l: 'Selbst ins Geschäft einsteigen', d: 'Geld, aber Ärger mit der Polizei.', e: { m: 9000, h: 10, ten: 6 }, ok: 'Ab jetzt laufen die Räder durch die Hände der {G}. Ein Markt ist ein Markt.' }] },
 { t: 'Der Rap-Clip', icon: 'video', txt: 'Ein Rapper aus dem Block will sein Video vor dem {HQ} drehen – mit echten Waffen und echten {G} im Hintergrund.', q: 'hq', o: [
  { l: 'Mitspielen', d: 'Ruhm und Polizei-Interesse.', e: { r: 7, h: 10, mem: 1 }, ok: 'Zwei Millionen Klicks in drei Tagen. Das LKA schaut sich jeden Frame einzeln an.' },
  { l: 'Nur mit Attrappen', d: 'Sicherer Ruhm.', def: 1, e: { r: 3 }, ok: 'Plastikpistolen, echte Haltung. Der Clip läuft gut, die Polizei bleibt entspannt.' },
  { l: 'Gebühr kassieren', d: 'Geld statt Ruhm.', e: { m: 12000 }, ok: 'Das Label zahlt bar für die Drehgenehmigung. {C} zählt grinsend nach.' }] },
 { t: 'Verrat im 9. Stock', icon: 'eye', txt: 'Jemand im 9. Stock vom {HQ} redet mit {R}. {C} hat eine Nachbarin im Verdacht – oder ihren Sohn.', q: 'hq', o: [
  { l: 'Wohnung durchsuchen', d: 'Klarheit, aber Angst im Turm.', p: 0.6, e: { ten: 10, r: 3 }, ok: 'Unterm Bett liegt ein Handy voller Nachrichten an {R}. Der Spitzel verschwindet aus der Stadt.', f: { r: -4, h: 6 }, no: 'Nichts gefunden. Nur eine weinende Frau und ein Haus voller böser Blicke.' },
  { l: 'Falsche Infos streuen', d: 'Den Spitzel benutzen.', def: 1, e: { ten: 6, rr: -3 }, ok: 'Die {G} lassen gezielt Unsinn durchsickern. {R} laufen in eine leere Garage.' },
  { l: 'Ignorieren', d: '{R} wissen weiter alles.', e: { rr: 2, h: 3 }, ok: 'Die Lecks bleiben offen. {R} scheinen immer einen Schritt voraus.' }] },
 { t: 'Belagerung des Turms', icon: 'shield', txt: 'Krieg! {R} haben Leute rund um den {HQ} postiert. {C} will die Etagen verbarrikadieren und die Treppenhäuser verminen.', q: 'war', o: [
  { l: 'Turm zur Festung machen', d: 'Teuer, HQ wird repariert und stärker.', e: { m: -20000, w: 2, hq: 'fix', r: 2 }, ok: 'Stahlplatten vor den Fenstern, Späher auf jedem Absatz. Der {HQ} wird zur Festung.' },
  { l: 'Ausfall wagen', d: 'Riskanter Gegenschlag.', p: 0.55, e: { rmem: -3, r: 6, ten: 8 }, ok: 'Die {G} stürmen aus allen Türen gleichzeitig. {R} ziehen sich blutig zurück.', f: { mem: -3, hq: 'dmg' }, no: 'Der Ausfall bricht im Kugelhagel zusammen. Drei Leute fehlen, das Treppenhaus brennt.' },
  { l: 'Abwarten', d: 'Nichts tun.', def: 1, e: { hq: 'dmg' }, ok: 'Die {G} ducken sich weg. In der Nacht schlagen Kugeln in die Fassade.' }] },
 { t: 'Zurück in den Turm', icon: 'flag', txt: 'Der {HQ} ist verloren. {C} kennt einen alten Müllschacht, der direkt ins Erdgeschoss führt.', q: 'lost', o: [
  { l: 'Kommandoaktion', d: 'Gewagter Versuch, den Feind zu schwächen.', p: 0.5, e: { rmem: -4, r: 8, ten: 12, crep: 15 }, ok: 'Durch den Schacht rein, durch die Tür raus: Die Besatzer verlieren vier Mann. Der Turm wackelt.', f: { mem: -2, loy: -5 }, no: 'Der Schacht ist zugeschweißt. Die Besatzer hören das Klopfen und warten schon.' },
  { l: 'Neu sammeln', d: 'Geduld und Rekruten.', def: 1, e: { mem: 2, m: -5000 }, ok: 'Die {G} sammeln sich im Notquartier. Der Turm wird nicht vergessen.' },
  { l: 'Lösegeld anbieten', d: 'Teuer. Spannung sinkt.', e: { m: -25000, ten: -15, op: 10 }, ok: 'Ein Koffer wechselt den Besitzer. Wenigstens schießt vorerst niemand mehr.' }] },
 { t: 'Graffiti-Krieg', icon: 'spray-can', txt: '{R} haben über Nacht die Fassade gegenüber dem Block mit ihren Tags zugesprüht. {C} will antworten.', o: [
  { l: 'Größer übersprühen', d: 'Respekt und Spannung.', e: { r: 4, ten: 8 }, ok: 'Ein zwanzig Meter hohes „404“ in Neongrün. {R} kochen.' },
  { l: 'Ihre Sprayer abfangen', d: 'Gewalt, Heat.', e: { r: 5, ten: 15, h: 8 }, ok: 'Drei Sprayer der {R} werden mit ihren eigenen Dosen eingefärbt.' },
  { l: 'Überstreichen lassen', d: 'Ruhig bleiben.', def: 1, e: { m: -2000 }, ok: 'Ein Maler aus dem Block streicht die Wand grau. Die Kinder finden es langweilig.' }] }
];
G['Kings'] = [
 { t: 'Die Krönungsfeier', icon: 'crown', boss: 1, txt: 'Im {HQ} soll eine Krönungsfeier stattfinden: {C} will sich vor ganz {Q} feiern lassen – Goldketten, Thron, Livemusik.', q: 'hq', o: [
  { l: 'Prunkvoll feiern', d: 'Viel Respekt, viel Geld weg.', e: { m: -30000, r: 10, loy: 8 }, ok: 'Ein Thron aus vergoldeten Felgen, eine Torte in Kronenform. Die halbe Unterwelt kommt – aus Neugier und aus Angst.' },
  { l: 'Eintritt verlangen', d: 'Feier finanziert sich selbst.', def: 1, e: { m: 12000, r: 4 }, ok: 'Wer dem König gratulieren will, zahlt. Die Gästeliste ist trotzdem lang.' },
  { l: 'Absagen – zu viel Aufsehen', d: 'Ruhe, aber gekränkter Stolz.', e: { h: -6, loy: -8 }, ok: 'Der Thron bleibt im Keller. Der Anführer redet tagelang mit niemandem.' }] },
 { t: 'Thronfolger', icon: 'users', txt: '{C} erzählt überall, er sei der wahre Erbe der Krone. Die jüngeren Kings hören ihm gerne zu.', o: [
  { l: 'Zum Prinzen ernennen', d: 'Loyalität und Ehrgeiz steigen.', e: { loy: 15, crep: 12 }, ok: '{C} trägt jetzt eine kleine Krone am Kragen. Die Jüngeren jubeln.' },
  { l: 'Zurechtstutzen', d: 'Anführer bleibt unangefochten.', def: 1, e: { loy: -12, r: 2 }, ok: 'Vor versammelter Mannschaft wird {C} der Ring abgenommen. Niemand lacht.' },
  { l: 'Auf {R} hetzen', d: 'Ehrgeiz kanalisieren.', e: { ten: 12, crep: 8, r: 3 }, ok: '{C} soll sich die Krone verdienen – bei {R}. Erste Schlägereien folgen.' }] },
 { t: 'Tribut der Straße', icon: 'coins', txt: 'Die Läden rund um den {HQ} sollen künftig „Kronsteuer“ zahlen. {C} hat schon eine Liste.', q: 'hq', o: [
  { l: 'Steuer eintreiben', d: 'Geld, Heat, schlechter Ruf.', e: { m: 22000, h: 10, r: 3 }, ok: 'Jeden Freitag geht {C} mit einem goldenen Notizbuch durch die Straße.' },
  { l: 'Nur Schutz anbieten', d: 'Weniger Geld, mehr Ansehen.', def: 1, e: { m: 8000, r: 4 }, ok: 'Wer zahlt, bekommt einen Kronen-Sticker an die Tür. Niemand bricht dort mehr ein.' },
  { l: 'Ladenbesitzer einladen', d: 'Kostet, bringt Verbündete.', e: { m: -5000, h: -8, r: 2 }, ok: 'Ein großes Essen im {HQ}. Am Ende sagen alle „Majestät“.' }] },
 { t: 'Goldene Felgen', icon: 'car', txt: 'Ein Lkw voller vergoldeter Felgen steht unbewacht auf einem Rastplatz. {C} hat schon den Bolzenschneider dabei.', o: [
  { l: 'Zuschlagen', d: 'Gewinn, Risiko Festnahme.', p: 0.7, e: { m: 26000, crep: 6 }, ok: 'Bis Mitternacht hat jedes Auto der Kings neue Felgen – der Rest geht übers Netz weg.', f: { jail: 10, jw: 'Diebstahl', h: 10 }, no: 'Der Lkw hatte einen GPS-Sender. {C} wird an der Ampel festgenommen.' },
  { l: 'An {R} verraten', d: 'Lass sie in die Falle laufen.', e: { ten: 8, rr: -4 }, ok: 'Ein anonymer Tipp – und {R} stehen um drei Uhr nachts im Blaulicht.' },
  { l: 'Finger weg', d: 'Ruhig bleiben.', def: 1, e: {}, ok: 'Die Felgen fahren weiter. {C} murrt den ganzen Abend.' }] },
 { t: 'Die Kronjuwelen', icon: 'gem', txt: 'Der Kronenschatz der Kings – Ketten, Ringe, Uhren – liegt im Tresor des {HQ}s. {C} meint: Ausbauen, bevor ihn jemand holt.', q: 'hq', o: [
  { l: 'Tresorraum ausbauen', d: 'Teuer, HQ steigt eine Stufe.', e: { m: -40000, hq: 'up', r: 3 }, ok: 'Ein Panzerraum im Keller, Kameras an jeder Ecke. Der {HQ} ist jetzt eine Schatzkammer.' },
  { l: 'Schmuck verpfänden', d: 'Schnelles Geld, Prestige sinkt.', e: { m: 30000, r: -5 }, ok: 'Ein Pfandleiher im Westen wird reich. Die Ketten der Kings sind ab jetzt vergoldetes Messing.' },
  { l: 'Nichts tun', d: 'Alles bleibt.', def: 1, e: {}, ok: 'Der Tresor bleibt, wie er ist. Hoffentlich weiß niemand von ihm.' }] },
 { t: 'Battle im Park', icon: 'mic', txt: '{R} fordern die Kings zu einem Rap-Battle im Park heraus. Wer verliert, räumt eine Ecke.', o: [
  { l: 'Antreten', d: 'Glückssache.', p: 0.55, e: { r: 8, rr: -6, crep: 10 }, ok: '{C} zerlegt den Gegner Zeile für Zeile. {R} ziehen gedemütigt ab.', f: { r: -6, rr: 4 }, no: '{C} verhaspelt sich. Der Park lacht, {R} feiern.' },
  { l: 'Battle sabotieren', d: 'Unfair, gefährlich.', e: { ten: 14, h: 6 }, ok: 'Der Strom fällt aus, als der Rapper der {R} beginnt. Zufall, sagen die Kings.' },
  { l: 'Ablehnen', d: 'Feige, aber sicher.', def: 1, e: { r: -3 }, ok: 'Die Kings erscheinen nicht. Im Park spricht man vom „König ohne Stimme“.' }] },
 { t: 'Palast unter Feuer', icon: 'shield', txt: 'Im Krieg mit {R} schießen Unbekannte nachts auf die Fenster des {HQ}s. {C} verlangt Panzerglas – und Rache.', q: 'war', o: [
  { l: 'Panzerglas und Wachen', d: 'HQ repariert.', e: { m: -18000, hq: 'fix', mem: 1 }, ok: 'Die Fenster spiegeln jetzt golden. Kugeln prallen ab.' },
  { l: 'Rache nehmen', d: 'Gegenschlag gegen {R}.', p: 0.6, e: { rmem: -3, r: 5, ten: 10 }, ok: 'Drei Wagen der {R} brennen vor deren Stammkneipe.', f: { mem: -2, h: 10 }, no: 'Ein Hinterhalt. Die Kings verlieren zwei Leute.' },
  { l: 'Frieden anbieten', d: 'Waffenstillstand, Respekt sinkt.', def: 1, p: 0.5, e: { peace: 1, r: -4, m: -15000 }, ok: 'Ein goldener Füller, eine Unterschrift. Ruhe – vorerst.', f: { r: -3 }, no: '{R} zerreißen das Angebot vor laufender Kamera.' }] },
 { t: 'Exil des Königs', icon: 'flag', txt: 'Der {HQ} ist gefallen. {C} schlägt vor, die alten Fans im Viertel aufzuwiegeln, damit sie die Besatzer vertreiben.', q: 'lost', o: [
  { l: 'Viertel aufwiegeln', d: 'Unruhen gegen die Besatzer.', e: { h: 10, r: 5, ten: 10, rr: -5 }, ok: 'Jede Nacht fliegen Flaschen auf den besetzten Palast. Die Besatzer finden keinen Schlaf.' },
  { l: 'Söldner kaufen', d: 'Teuer, stärkt die Truppe.', def: 1, e: { m: -20000, mem: 3, w: 2 }, ok: 'Profis aus dem Süden stoßen zu den Kings. Der Gegenschlag wird vorbereitet.' },
  { l: 'Krone ablegen', d: 'Demut. Spannung sinkt.', e: { r: -8, ten: -20 }, ok: 'Der König lebt im Notquartier. Die Kings werden leiser.' }] },
 { t: 'Fußballstar', icon: 'trophy', txt: 'Ein Nachwuchs-Fußballstar aus {Q} hat Spielschulden und will Hilfe von den Kings.', o: [
  { l: 'Schulden übernehmen', d: 'Kostet, bringt einen prominenten Freund.', e: { m: -12000, r: 6, h: -3 }, ok: 'Der Star trägt beim nächsten Tor eine Krone auf dem Unterhemd.' },
  { l: 'Spiele verschieben lassen', d: 'Viel Geld, Risiko.', p: 0.65, e: { m: 35000 }, ok: 'Ein verschossener Elfmeter – und die Kings gewinnen bei jedem Buchmacher.', f: { h: 18, r: -3 }, no: 'Der Wettskandal fliegt auf. Die Kings stehen in allen Zeitungen.' },
  { l: 'Abweisen', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Junge geht zu jemand anderem. Schade um das Talent.' }] }
];
G['Bluthände'] = [
 { t: 'Glut in der Schmelze', icon: 'flame', txt: 'Die alten Öfen der Schmelze laufen wieder. {C} will darin Waffen schmieden – oder Beweise verschwinden lassen.', q: 'hq', o: [
  { l: 'Waffenschmiede', d: 'Mehr Waffen, mehr Heat.', e: { w: 4, h: 8, m: -6000 }, ok: 'Funken bis zum Morgengrauen. Am Ende liegen Kisten voller Klingen und Läufe im Lager.' },
  { l: 'Entsorgungsdienst für andere', d: 'Geld von der Unterwelt.', def: 1, e: { m: 16000, h: 4 }, ok: 'Wer etwas loswerden muss, fährt jetzt nachts zur Schmelze. Kein Ofen fragt nach.' },
  { l: 'Öfen ausbauen', d: 'Teuer, HQ steigt.', e: { m: -38000, hq: 'up' }, ok: 'Neue Schlote, neue Mauern. Die Schmelze glüht jetzt über ganz {Q}.' }] },
 { t: 'Der Schlachthof', icon: 'skull', txt: 'Ein Schlachthof-Besitzer schuldet {R} Geld und bittet die {G} um Schutz. {C} wetzt schon das Messer.', o: [
  { l: 'Schutz gewähren', d: 'Neuer Geldgeber, Spannung mit {R}.', e: { m: 9000, ten: 12 }, ok: 'Die Eintreiber der {R} finden am Hoftor eine eindeutige Botschaft.' },
  { l: 'Ihn an {R} ausliefern', d: 'Spannung sinkt.', e: { ten: -10, op: 8, r: -2 }, ok: 'Ein Geschenk an die {R}. Der Schlachter wird nie wieder gesehen.' },
  { l: 'Den Hof übernehmen', d: 'Brutal, profitabel.', def: 1, e: { m: 14000, h: 10, r: 4 }, ok: 'Der Besitzer unterschreibt mit zitternder Hand. Die {G} haben jetzt eigene Kühlräume.' }] },
 { t: 'Der Blutschwur', icon: 'droplet', txt: '{C} will neue Rekruten nur noch mit Blutschwur aufnehmen – Hand auf den Ofen der Schmelze.', q: 'hq', o: [
  { l: 'Blutschwur einführen', d: 'Weniger Rekruten, mehr Loyalität.', e: { loy: 15, mem: -1, r: 4 }, ok: 'Wer das Zeichen trägt, verrät nicht. Wer es nicht aushält, geht.' },
  { l: 'Alte Wege', d: 'Alles bleibt.', def: 1, e: {}, ok: 'Ein Handschlag reicht. {C} hält das für weich.' },
  { l: 'Öffentlich zeigen', d: 'Angst und Heat in {Q}.', e: { r: 6, h: 10 }, ok: 'Ein Video der Zeremonie geht viral. Halb {Q} wechselt die Straßenseite.' }] },
 { t: 'Fleischerhaken', icon: 'swords', txt: '{R} haben einen Lieferwagen der {G} überfallen. {C} will die Fahrer der {R} an Fleischerhaken hängen – als Botschaft.', o: [
  { l: 'Botschaft senden', d: 'Krieg wird wahrscheinlicher.', e: { ten: 22, r: 6, h: 12 }, ok: 'Die Botschaft wird verstanden. Bei den {R} herrscht Entsetzen – und Wut.' },
  { l: 'Ware zurückholen', d: 'Gezielt, leiser.', def: 1, p: 0.6, e: { m: 10000, ten: 8 }, ok: 'Der Wagen steht am Morgen wieder vor der Schmelze. Mit Ladung.', f: { mem: -1, ten: 10 }, no: 'Die {R} haben gewartet. Ein Mann der {G} kehrt nicht zurück.' },
  { l: 'Krieg erklären', d: 'Offener Krieg gegen {R}.', e: { war: 1, r: 4, why: 'Überfall auf einen Lieferwagen der {G}' }, ok: 'Die {G} erklären {R} den Krieg. In der Schmelze werden Klingen geschliffen.' }] },
 { t: 'Der Metzgerlehrling', icon: 'user', txt: 'Ein Metzgerlehrling hat gesehen, wie {C} nachts etwas in die Öfen warf. Er hat Angst – und einen Onkel bei der Polizei.', o: [
  { l: 'Schweigegeld', d: 'Kostet, Ruhe.', def: 1, e: { m: -8000, h: -4 }, ok: 'Ein Umschlag, ein Händedruck. Der Lehrling hat nichts gesehen.' },
  { l: 'Einschüchtern', d: 'Billig, riskant.', p: 0.65, e: { h: 4 }, ok: 'Der Junge zieht noch in derselben Woche zu seiner Tante aufs Land.', f: { jail: 12, jw: 'Bedrohung eines Zeugen', h: 12 }, no: 'Der Onkel war schneller. {C} wird festgenommen.' },
  { l: 'Anwerben', d: 'Ein neuer Mann.', e: { mem: 1, loy: 3 }, ok: 'Ab jetzt hilft der Lehrling an den Öfen. Er hat Talent mit dem Beil.' }] },
 { t: 'Schmelze belagert', icon: 'shield', txt: '{R} haben die Zufahrt zur Schmelze blockiert. Drinnen wird der Koks für die Öfen knapp.', q: 'war', o: [
  { l: 'Durchbruch mit dem Radlader', d: 'Brutal und laut.', p: 0.6, e: { rmem: -3, r: 7, hq: 'fix' }, ok: 'Ein brennender Radlader rollt durch die Barrikade. {R} fliehen.', f: { hq: 'dmg', mem: -2 }, no: 'Der Radlader bleibt stecken. Die {R} schießen ihn in Fetzen.' },
  { l: 'Ausharren', d: 'Wachen verstärken.', def: 1, e: { m: -10000, w: 1, hq: 'fix' }, ok: 'Die Öfen glühen weiter, die Wachen auch.' },
  { l: 'Verhandeln', d: 'Waffenstillstand möglich.', p: 0.45, e: { peace: 1, r: -5 }, ok: 'Ein Treffen im Niemandsland. Der Krieg ist vorbei – für jetzt.', no: '{R} lachen über das Angebot.' }] },
 { t: 'Die kalte Schmelze', icon: 'flag', txt: 'Die Schmelze ist in fremder Hand. {C} weiß, wo die Gasleitung der alten Öfen verläuft.', q: 'lost', o: [
  { l: 'Gasleitung öffnen', d: 'Verheerend, viel Heat.', e: { rmem: -5, h: 25, hq: 'down', r: 6 }, ok: 'Eine Stichflamme über {Q}. Die Besatzer verlieren fünf Mann – und die Schmelze ein Stockwerk.' },
  { l: 'Geduldig Leute sammeln', d: 'Rekruten für den Gegenschlag.', def: 1, e: { mem: 3, m: -8000 }, ok: 'In der Kälte des Notquartiers schwören die {G} Rache.' },
  { l: 'Loslassen', d: 'Spannung sinkt.', e: { ten: -15, r: -6 }, ok: 'Die Schmelze ist Geschichte. Die {G} schmieden woanders.' }] },
 { t: 'Fleischmarkt', icon: 'store', txt: 'Auf dem Großmarkt in {Q} wird Fleisch unter der Hand gehandelt. {C} will den Markt kontrollieren.', o: [
  { l: 'Markt übernehmen', d: 'Geld, Spannung mit {R}.', e: { m: 20000, ten: 10, h: 6 }, ok: 'Ab jetzt geht kein Schwein mehr ohne Stempel der {G} vom Hof.' },
  { l: 'Nur Schutzgeld', d: 'Kleiner Gewinn.', def: 1, e: { m: 8000 }, ok: 'Die Händler zahlen pünktlich und schauen niemandem in die Augen.' },
  { l: 'Hygieneamt informieren', d: 'Konkurrenz schädigen.', e: { rm: -12000, ten: 6 }, ok: 'Am nächsten Morgen sind die Stände der {R} versiegelt.' }] },
 { t: 'Das Familienessen', icon: 'utensils', boss: 1, txt: '{C} lädt die ganze Gang in die Schmelze zum Grillen ein. Es gibt Gerüchte, dass dabei ein Verräter „abgegrillt“ werden soll.', q: 'hq', o: [
  { l: 'Gute Stimmung', d: 'Loyalität für alle.', def: 1, e: { loy: 8, m: -4000, r: 2 }, ok: 'Bier, Fleisch, laute Musik. Keine Toten, kein Streit. Ein seltenes Fest.' },
  { l: 'Verräter vorführen', d: 'Angst und Gehorsam.', e: { r: 5, mem: -1, h: 6 }, ok: 'Zwischen Würstchen und Steaks wird ein Name aufgerufen. Danach isst niemand mehr.' },
  { l: 'Absagen', d: 'Enttäuschung.', e: { loy: -6 }, ok: 'Die Öfen bleiben kalt. Die Jungs murren.' }] }
];
G['VIP Syndicate'] = [
 { t: 'Champagner für den Senator', icon: 'wine', txt: 'Ein Senator will im {HQ} eine diskrete Nacht verbringen. {C} hat schon die Kameras im Spiegel eingestellt.', q: 'hq', o: [
  { l: 'Kompromat sammeln', d: 'Polizeidruck sinkt dauerhaft.', p: 0.75, e: { h: -15, r: 4 }, ok: 'Die Aufnahmen landen im Safe. Der Senator wird ab jetzt sehr hilfsbereit sein.', f: { h: 15 }, no: 'Der Senator entdeckt die Kamera. Ein Skandal droht.' },
  { l: 'Ehrlicher Service', d: 'Er zahlt fürstlich.', def: 1, e: { m: 20000 }, ok: 'Der Senator geht glücklich – und kommt wieder. Mit Freunden.' },
  { l: 'An die Presse verkaufen', d: 'Viel Geld, viel Ärger.', e: { m: 35000, h: 12, r: -2 }, ok: 'Titelseite. Der Senator tritt zurück, die {G} sind um einiges reicher.' }] },
 { t: 'Die Gästeliste', icon: 'list', txt: 'Der Anführer der {R} will in den VIP-Bereich des {HQ}. {C} fragt, ob er auf die Liste kommt.', q: 'hq', o: [
  { l: 'Reinlassen und umgarnen', d: 'Beziehung verbessert sich.', def: 1, e: { op: 15, ten: -8, m: 5000 }, ok: 'Eine Nacht voller Champagner. Am Ende lacht sogar der Anführer der {R}.' },
  { l: 'Vor der Tür stehen lassen', d: 'Demütigung.', e: { ten: 12, r: 4 }, ok: 'Vor allen Gästen: „Sie stehen nicht auf der Liste.“ {R} vergessen das nicht.' },
  { l: 'Drink präparieren', d: 'Geheimnisse ausplaudern lassen.', p: 0.6, e: { rr: -4, rm: -10000, m: 10000 }, ok: 'Der Anführer der {R} redet die ganze Nacht – über Konten, Verstecke, Schwächen.', f: { ten: 20 }, no: 'Er merkt es. Ein Glas fliegt, Drohungen folgen.' }] },
 { t: 'Influencerin', icon: 'camera', txt: 'Eine Influencerin mit drei Millionen Followern will ein Video im {HQ} drehen. {C} fürchtet um die Diskretion.', q: 'hq', o: [
  { l: 'Erlauben', d: 'Ruhm und Geld, etwas Heat.', e: { m: 14000, r: 6, h: 6 }, ok: 'Das Penthouse wird zum Hotspot der Stadt. Die Schlange reicht bis zum Fluss.' },
  { l: 'Nur die Lounge', d: 'Kontrollierter Auftritt.', def: 1, e: { m: 6000, r: 2 }, ok: 'Ein Clip, ein Cocktail, keine Geheimnisse. Perfekt.' },
  { l: 'Ablehnen', d: 'Exklusivität bleibt.', e: { r: 1 }, ok: 'Wer nicht reinkommt, will umso mehr. Die Legende wächst.' }] },
 { t: 'Penthouse-Ausbau', icon: 'building', boss: 1, txt: '{C} plant eine zweite Etage für das {HQ}: Spielsalon, Panic Room, Hubschrauberlandeplatz.', q: 'hq', o: [
  { l: 'Alles bauen', d: 'Sehr teuer, HQ steigt.', e: { m: -45000, hq: 'up', r: 5 }, ok: 'Der Helikopter landet zur Eröffnung. Das {HQ} ist jetzt die Krone von {Q}.' },
  { l: 'Nur Panic Room', d: 'Sicherheit, HQ repariert.', def: 1, e: { m: -12000, hq: 'fix' }, ok: 'Hinter einem Bücherregal: Stahl, Funk, Vorräte für zwei Wochen.' },
  { l: 'Sparen', d: 'Geld bleibt.', e: {}, ok: 'Das Penthouse bleibt, wie es ist. Elegant genug.' }] },
 { t: 'Der falsche Prinz', icon: 'drama', txt: 'Ein angeblicher Ölprinz will im {G}-Club eine Million verspielen. {C} findet seinen Akzent seltsam.', o: [
  { l: 'Ausnehmen', d: 'Großer Gewinn – wenn er echt ist.', p: 0.55, e: { m: 40000 }, ok: 'Er war echt. Und er verliert mit einem Lächeln.', f: { h: 18, m: -10000 }, no: 'Er war ein verdeckter Ermittler. Razzia im Club.' },
  { l: 'Überprüfen lassen', d: 'Sicher ist sicher.', def: 1, e: { m: -2000, h: -4 }, ok: 'Ein Anruf, ein Foto: Der Prinz ist Polizist. Er bekommt nur Mineralwasser.' },
  { l: 'An {R} weiterschicken', d: 'Problem auslagern.', e: { rm: -15000, ten: 6 }, ok: 'Der „Prinz“ landet im Club der {R}. Zwei Tage später folgt dort eine Razzia.' }] },
 { t: 'Erpressung im Fahrstuhl', icon: 'key', txt: '{C} hat einen Richter im Privataufzug des {HQ} mit einer Escort-Dame gefilmt.', o: [
  { l: 'Richter erpressen', d: 'Polizeidruck sinkt.', e: { h: -12, r: 2 }, ok: 'Der Richter wird künftig sehr mild urteilen, wenn ein Name der {G} fällt.' },
  { l: 'Video löschen', d: 'Ehrenkodex der Diskretion.', def: 1, e: { r: 3, loy: 4 }, ok: 'Was im Penthouse passiert, bleibt im Penthouse. Der Ruf des Clubs wächst.' },
  { l: 'An {R} verkaufen', d: 'Geld jetzt, Feind später.', e: { m: 18000, op: 6 }, ok: '{R} zahlen gut für das Video. Der Richter weiß nicht, wem er jetzt gehört.' }] },
 { t: 'Rauchbombe im Penthouse', icon: 'shield', txt: 'Krieg mit {R}: Unbekannte haben eine Rauchbombe in den {HQ} geworfen. {C} will die Gäste evakuieren oder Sicherheitsleute anheuern.', q: 'war', o: [
  { l: 'Privatsicherheit', d: 'Teuer, HQ repariert.', e: { m: -22000, mem: 2, hq: 'fix' }, ok: 'Ex-Elitesoldaten in Anzügen. Der Club öffnet wieder – mit Metalldetektoren.' },
  { l: 'Party trotzdem', d: 'Lüften und Mut.', def: 1, e: { r: 4, hq: 'dmg' }, ok: 'Eine Nebelmaschinen-Party, legendär. Die Sicherheitslücken auch.' },
  { l: 'Diplomatie mit Stil', d: 'Waffenstillstand über Champagner.', p: 0.55, e: { peace: 1, m: -15000 }, ok: 'Die Anführer stoßen an. Der Krieg endet in einer Suite.', no: 'Der Anführer der {R} schüttet den Champagner auf den Teppich.' }] },
 { t: 'Exil in der Suite', icon: 'flag', txt: 'Das {HQ} ist besetzt. {C} hat noch die Schlüsselkarten aller Zimmer.', q: 'lost', o: [
  { l: 'Nachts zurückschleichen', d: 'Feinde schwächen.', p: 0.55, e: { rmem: -3, r: 6, rm: -15000 }, ok: 'Die Besatzer wachen ohne Tresor und ohne drei Leute auf.', f: { mem: -1 }, no: 'Die Schlösser wurden getauscht. Ein Mann wird gefasst.' },
  { l: 'Geld sprechen lassen', d: 'Söldner anheuern.', def: 1, e: { m: -25000, mem: 3, w: 2 }, ok: 'Wo Champagner floss, fließt bald Blei. Die {G} rüsten auf.' },
  { l: 'Neuer Club', d: 'Neu anfangen.', e: { m: -10000, r: -4, ten: -10 }, ok: 'Ein neuer Laden, ein neuer Name. Das Penthouse bleibt eine Erinnerung.' }] },
 { t: 'Der DJ', icon: 'music', txt: 'Ein Star-DJ will exklusiv im {G}-Club auflegen – will dafür aber auch Anteile.', o: [
  { l: 'Anteile geben', d: 'Langfristig Einnahmen.', e: { m: 12000, r: 5 }, ok: 'Jeder Freitag ausverkauft. Der DJ trägt ein violettes Tuch.' },
  { l: 'Gage zahlen', d: 'Kosten, solide Wirkung.', def: 1, e: { m: -6000, r: 4 }, ok: 'Eine Nacht, ein Set, ein Hype.' },
  { l: 'DJ von {R} abwerben', d: 'Provokation.', e: { ten: 10, rr: -4, r: 4 }, ok: 'Der Star-DJ der {R} legt jetzt bei den {G} auf. Kriegserklärung auf Vinyl.' }] }
];
G['Docker'] = [
 { t: 'Container 47', icon: 'package', txt: 'Im Hafen steht Container 47 – laut Frachtbrief Spielzeug, laut {C} etwas ganz anderes. Der Zoll schaut morgen nach.', o: [
  { l: 'Heute Nacht ausräumen', d: 'Beute, Risiko.', p: 0.7, e: { m: 24000, w: 3 }, ok: 'Unter den Teddybären: Gewehre. Die Docker sind über Nacht besser bewaffnet.', f: { jail: 10, jw: 'Schmuggel', h: 12 }, no: 'Ein Zollhund schlägt an. {C} wird zwischen den Containern gestellt.' },
  { l: 'Zöllner bestechen', d: 'Container verschwindet aus dem Register.', def: 1, e: { m: -6000, w: 2, h: -3 }, ok: 'Container 47 existiert offiziell nicht mehr. Sein Inhalt schon.' },
  { l: 'Bei {R} abladen', d: 'Ihnen den Zoll auf den Hals hetzen.', e: { ten: 8, rm: -10000 }, ok: 'Der Container steht plötzlich auf dem Gelände der {R}. Der Zoll auch.' }] },
 { t: 'Kräne in der Burg', icon: 'building', txt: '{C} will die Containerburg mit zwei ausrangierten Portalkränen befestigen – als Wachtürme und Rammböcke.', q: 'hq', o: [
  { l: 'Kräne kaufen', d: 'Teuer, HQ steigt eine Stufe.', e: { m: -36000, hq: 'up', r: 3 }, ok: 'Zwei Stahlriesen ragen über die {HQ}. Von dort sieht man den halben Hafen.' },
  { l: 'Nur Scheinwerfer', d: 'Günstig, HQ repariert.', def: 1, e: { m: -8000, hq: 'fix' }, ok: 'Flutlicht über den Containern. Kein Schatten bleibt unbemerkt.' },
  { l: 'Kräne vermieten', d: 'Geld statt Schutz.', e: { m: 12000 }, ok: 'Die Kräne arbeiten für andere – gegen Bares. Die Burg bleibt, wie sie ist.' }] },
 { t: 'Hafenstreik', icon: 'megaphone', txt: 'Die Hafenarbeiter wollen streiken. Die Docker könnten den Streik anführen – oder brechen.', o: [
  { l: 'Streik anführen', d: 'Rückhalt bei den Arbeitern.', def: 1, e: { r: 6, mem: 2, m: -5000 }, ok: 'Die Docker stehen in der ersten Reihe. Die Arbeiter tragen jetzt cyanfarbene Tücher.' },
  { l: 'Streik brechen', d: 'Geld von der Reederei.', e: { m: 25000, r: -5, h: -4 }, ok: 'Die Reederei zahlt. Im Hafen spuckt man vor den Dockern aus.' },
  { l: 'Streik nutzen', d: 'Schmuggeln, während niemand schaut.', e: { m: 14000, w: 2, h: 6 }, ok: 'Während die Kräne stillstehen, rollen Lastwagen der Docker durch das Tor.' }] },
 { t: 'Die verlorene Fracht', icon: 'anchor', txt: 'Ein Frachter der {R} ist auf eine Sandbank gelaufen. Die Ladung treibt Richtung Kai 9.', o: [
  { l: 'Strandgut einsammeln', d: 'Gewinn, Spannung.', def: 1, e: { m: 16000, ten: 10 }, ok: 'Die Docker fischen Kisten aus dem Wasser. {R} tobt am Ufer.' },
  { l: 'Beim Bergen helfen', d: 'Gegen Lohn, Beziehung verbessert sich.', e: { m: 6000, op: 12, ten: -8 }, ok: 'Ein Gefallen unter Seeleuten. {R} schulden den Dockern was.' },
  { l: 'Frachter versenken', d: 'Ein Schlag ins Kontor.', e: { rm: -20000, ten: 20, h: 10 }, ok: 'Eine Explosion in der Nacht. Der Frachter liegt jetzt am Grund.' }] },
 { t: 'Der Lotse', icon: 'ship', txt: 'Ein Hafenlotse bietet {C} an, Schiffe nachts an der Kontrolle vorbeizulotsen – für eine Beteiligung.', o: [
  { l: 'Partner werden', d: 'Langfristig Schmuggelgewinne.', e: { m: 10000, w: 2, h: 4 }, ok: 'Ab jetzt kommen Schiffe ohne Licht – und mit Ware.' },
  { l: 'Ablehnen', d: 'Zu riskant.', def: 1, e: {}, ok: 'Der Lotse zuckt mit den Schultern und geht zu jemand anderem.' },
  { l: 'Ihn an die Polizei verraten', d: 'Gutpunkte bei der Polizei.', e: { h: -10, r: -3 }, ok: 'Der Lotse wird verhaftet. Die Polizei schaut künftig nicht mehr so genau auf Kai 9.' }] },
 { t: 'Die Burg brennt', icon: 'shield', txt: 'Krieg: {R} haben Brandsätze auf die {HQ} geworfen. Zwei Containerreihen stehen in Flammen.', q: 'war', o: [
  { l: 'Löschen und verstärken', d: 'HQ repariert.', def: 1, e: { m: -15000, hq: 'fix', w: 1 }, ok: 'Mit Feuerlöschbooten und neuen Stahlwänden ist die Burg am Morgen dichter als zuvor.' },
  { l: 'Ihre Boote versenken', d: 'Gegenschlag auf dem Wasser.', p: 0.6, e: { rmem: -3, rm: -10000, r: 5 }, ok: 'Drei Schnellboote der {R} liegen am Grund. Das Hafenbecken gehört den Dockern.', f: { mem: -2, hq: 'dmg' }, no: 'Der Angriff scheitert im Nebel. Zwei Docker treiben im Wasser.' },
  { l: 'Waffenstillstand suchen', d: 'Vielleicht hören sie zu.', p: 0.5, e: { peace: 1, r: -4 }, ok: 'Ein Treffen auf einer Barkasse. Der Krieg ist vorbei.', no: '{R} schicken nur einen weiteren Brandsatz.' }] },
 { t: 'Kai 9 zurückholen', icon: 'flag', txt: 'Die {HQ} ist besetzt. {C} kennt jeden Container – und weiß, welche Türen man von außen verschweißen kann.', q: 'lost', o: [
  { l: 'Besatzer einschweißen', d: 'Gewagt und brutal.', p: 0.55, e: { rmem: -4, r: 8, h: 12 }, ok: 'Ein Container voller Besatzer wird verschweißt und ins Hafenbecken gehoben.', f: { mem: -2 }, no: 'Die Besatzer bemerken die Funken. Schüsse über den Kai.' },
  { l: 'Matrosen anheuern', d: 'Verstärkung für den Gegenschlag.', def: 1, e: { m: -15000, mem: 3 }, ok: 'Seeleute aus fünf Ländern stoßen zu den Dockern.' },
  { l: 'Den Hafen wechseln', d: 'Neuanfang.', e: { r: -5, ten: -12 }, ok: 'Die Docker ziehen weiter flussaufwärts. Kai 9 wird zum Mythos.' }] },
 { t: 'Ratten im Lager', icon: 'bug', txt: 'Im Lagerhaus der Docker wimmelt es von Ratten – sie haben die Säcke aus Übersee angefressen. Darin: weißes Pulver.', o: [
  { l: 'Ware retten und verkaufen', d: 'Gewinn, Heat.', e: { m: 18000, h: 10 }, ok: 'Was die Ratten übrig ließen, geht trotzdem weg. Die Ratten sind seither sehr munter.' },
  { l: 'Alles verbrennen', d: 'Beweise weg.', def: 1, e: { h: -6, m: -4000 }, ok: 'Ein Feuer im Hof. Keine Ratten, keine Beweise.' },
  { l: 'Kammerjäger von {R} beschuldigen', d: 'Ärger säen.', e: { ten: 10 }, ok: 'Ein Gerücht macht die Runde: {R} hätten die Ratten eingeschleust. Absurd – aber man glaubt es.' }] },
 { t: 'Seemannsgarn', icon: 'beer', txt: 'In der Hafenkneipe prahlt {C}, die Docker würden bald den ganzen Hafen beherrschen. {R} hören mit.', o: [
  { l: 'Dazu stehen', d: 'Respekt, Spannung.', e: { r: 4, ten: 12 }, ok: 'Die Docker legen nach: Ab heute gehört der Hafen ihnen. Auf allen Kränen weht ihre Flagge.' },
  { l: 'Zurückpfeifen', d: 'Ruhe bewahren.', def: 1, e: { loy: -5, ten: -4 }, ok: '{C} muss sich entschuldigen. Nüchtern sieht die Welt anders aus.' },
  { l: 'Runde ausgeben', d: 'Kostet, bringt Freunde.', e: { m: -3000, op: 6, mem: 1 }, ok: 'Eine Runde für alle. Ein betrunkener Matrose will mitmachen.' }] }
];
G['Drachen'] = [
 { t: 'Der Drachenaltar', icon: 'flame', boss: 1, txt: 'Im {HQ} soll ein neuer Altar für die Ahnen entstehen. {C} will ihn mit Jade aus Burma schmücken.', q: 'hq', o: [
  { l: 'Altar mit Jade', d: 'Teuer, viel Respekt.', e: { m: -20000, r: 8, loy: 8 }, ok: 'Grüner Schimmer im obersten Stock. Die Alten aus Chinatown verneigen sich.' },
  { l: 'Schlichter Altar', d: 'Respekt mit Maß.', def: 1, e: { m: -4000, r: 3 }, ok: 'Räucherstäbchen und Mandarinen. Die Ahnen sind zufrieden.' },
  { l: 'Altar als Tresor', d: 'Praktisch.', e: { m: -8000, hq: 'fix', r: 1 }, ok: 'Hinter der Ahnentafel verbirgt sich ein Safe. Niemand würde es wagen, ihn zu öffnen.' }] },
 { t: 'Mah-Jongg-Schulden', icon: 'dice-5', txt: 'Ein Neffe der {R} hat im Hinterzimmer der Drachen beim Mah-Jongg ein Vermögen verloren.', o: [
  { l: 'Schulden eintreiben', d: 'Geld, Spannung.', e: { m: 18000, ten: 12 }, ok: 'Der Neffe zahlt – mit dem Geld seiner Familie. {R} sind gedemütigt.' },
  { l: 'Erlassen gegen Gefallen', d: 'Beziehung verbessert sich.', def: 1, e: { op: 14, ten: -8 }, ok: 'Ein Gefallen für einen Gefallen. So machen es die Alten.' },
  { l: 'Neffen festhalten', d: 'Druckmittel.', e: { ten: 20, rm: -15000, m: 15000, h: 8 }, ok: 'Der Neffe bleibt Gast der Drachen, bis die {R} zahlen. Sie zahlen.' }] },
 { t: 'Der Teehändler', icon: 'coffee', txt: 'Ein Teehändler aus Fujian bietet seltenen Pu-Erh an. In jedem Ziegel steckt etwas, das nicht nach Tee riecht.', o: [
  { l: 'Ware annehmen', d: 'Gewinn, Heat.', e: { m: 20000, h: 8 }, ok: 'Die Teestube der Drachen hat plötzlich sehr viele Stammkunden.' },
  { l: 'Nur echten Tee', d: 'Ehrliches Geschäft.', def: 1, e: { m: 3000, h: -3 }, ok: 'Der Tee ist hervorragend. Der Händler ist enttäuscht.' },
  { l: 'Händler ausliefern', d: 'Polizei ist dankbar.', e: { h: -12, r: -3 }, ok: 'Der Händler wird am Flughafen verhaftet. Die Polizei nickt den Drachen zu.' }] },
 { t: 'Neujahrsfest', icon: 'sparkles', txt: 'Chinesisches Neujahr steht vor der Tür. Die Drachen könnten das größte Feuerwerk ausrichten, das {Q} je gesehen hat.', o: [
  { l: 'Großes Feuerwerk', d: 'Teuer, viel Respekt.', e: { m: -15000, r: 8, mem: 1 }, ok: 'Der Himmel über Chinatown brennt rot und gold. Ein ganzes Viertel feiert die Drachen.' },
  { l: 'Rote Umschläge verteilen', d: 'Großzügigkeit.', def: 1, e: { m: -6000, r: 4, h: -4 }, ok: 'Hunderte rote Umschläge für die Kinder. Die Drachen sind Glücksbringer.' },
  { l: 'Feuerwerk als Deckmantel', d: 'Während es knallt, wird gearbeitet.', e: { m: 14000, h: 6, ten: 4 }, ok: 'Im Lärm der Böller knackt eine Drachen-Crew einen Tresor.' }] },
 { t: 'Drachenturm-Ausbau', icon: 'building', txt: '{C} schlägt vor, den {HQ} um drei Stockwerke mit Pagodendach aufzustocken.', q: 'hq', o: [
  { l: 'Aufstocken', d: 'Sehr teuer, HQ steigt.', e: { m: -40000, hq: 'up', r: 5 }, ok: 'Ein rotes Pagodendach über der Skyline. Der {HQ} ist jetzt das Wahrzeichen von {Q}.' },
  { l: 'Feng-Shui-Umbau', d: 'Günstig, gute Energie.', def: 1, e: { m: -6000, loy: 6, hq: 'fix' }, ok: 'Spiegel, Wasser, Bambus. Die Energie fließt. Die Wachen auch.' },
  { l: 'Nicht jetzt', d: 'Sparen.', e: {}, ok: 'Der Turm bleibt, wie er ist.' }] },
 { t: 'Der Glücksbote', icon: 'mail', txt: 'Ein Bote der {R} bringt ein Geschenk: eine Uhr. Bei den Alten heißt das: „Deine Zeit läuft ab.“', o: [
  { l: 'Uhr zurückschicken', d: 'Mit einer Botschaft.', e: { ten: 10, r: 3 }, ok: 'Die Uhr kommt zerschlagen zurück – in einer Schachtel mit weißen Blumen.' },
  { l: 'Ignorieren', d: 'Das Gesicht wahren.', def: 1, e: { r: -1 }, ok: 'Die Uhr landet im Fluss. Niemand spricht mehr darüber.' },
  { l: 'Krieg erklären', d: 'Die Beleidigung ist zu groß.', e: { war: 1, r: 5, why: 'Die Beleidigung mit der Uhr' }, ok: 'Die Drachen erklären {R} den Krieg. Im Drachenturm werden die Klingen gezogen.' }] },
 { t: 'Pfeile auf den Turm', icon: 'shield', txt: 'Krieg mit {R}: Scharfschützen beschießen den {HQ} vom Dach gegenüber.', q: 'war', o: [
  { l: 'Gegenscharfschützen', d: 'Riskantes Duell.', p: 0.6, e: { rmem: -2, r: 5 }, ok: 'Zwei Schüsse in der Nacht. Auf dem Dach gegenüber liegt niemand mehr.', f: { mem: -1, hq: 'dmg' }, no: 'Die Schützen der {R} sind besser. Ein Drache fällt.' },
  { l: 'Fenster panzern', d: 'HQ repariert.', def: 1, e: { m: -14000, hq: 'fix' }, ok: 'Hinter roten Lampions sitzen jetzt Panzerglasscheiben.' },
  { l: 'Ältestenrat einberufen', d: 'Vermittlung, Waffenstillstand möglich.', p: 0.5, e: { peace: 1, r: -2 }, ok: 'Die Alten beider Seiten trinken Tee. Der Krieg ist beendet.', no: 'Der Rat bleibt ohne Einigung.' }] },
 { t: 'Der verlorene Turm', icon: 'flag', txt: 'Der {HQ} ist besetzt. {C} sagt, die Ahnen verlangen ihn zurück.', q: 'lost', o: [
  { l: 'Chinatown mobilisieren', d: 'Das Viertel steht auf.', e: { mem: 3, r: 5, h: 8 }, ok: 'Restaurants schließen, Händler bewaffnen sich. Chinatown will die Drachen zurück.' },
  { l: 'Verhandeln', d: 'Gegen Geld.', def: 1, e: { m: -25000, ten: -15, op: 10 }, ok: 'Der Turm bleibt besetzt – aber die Waffen schweigen.' },
  { l: 'Gift im Tee', d: 'Lautlos und tödlich.', p: 0.5, e: { rmem: -4, r: 6 }, ok: 'Vier Besatzer wachen nicht mehr auf.', f: { h: 15, mem: -1 }, no: 'Ein Vorkoster stirbt. Die Spur führt zu den Drachen.' }] },
 { t: 'Drachentanz-Duell', icon: 'swords', txt: 'Die Löwentanz-Truppe von {R} will gegen den Drachen der Drachen antreten. Wer gewinnt, regiert die Parade.', o: [
  { l: 'Antreten', d: 'Glückssache.', p: 0.6, e: { r: 6, rr: -4 }, ok: 'Der Drache tanzt wie entfesselt. Die Parade gehört den Drachen.', f: { r: -4 }, no: 'Der Drachenkopf fällt ab. Gelächter in ganz {Q}.' },
  { l: 'Ablehnen', d: 'Keine Ehre zu gewinnen.', def: 1, e: { r: -2 }, ok: 'Die Drachen tanzen allein. Das Duell findet nicht statt.' },
  { l: 'Den Löwen sabotieren', d: 'Unfair, Spannung.', e: { ten: 12, r: 3 }, ok: 'Der Löwe der {R} stolpert über eine gespannte Schnur. Pech.' }] }
];
G['Schatten Bande'] = [
 { t: 'Lautlos durchs Schattenhaus', icon: 'moon', txt: '{C} will das {HQ} komplett verdunkeln: keine Lichter, keine Signale, nur Geheimgänge.', q: 'hq', o: [
  { l: 'Tunnel graben', d: 'Teuer, HQ steigt.', e: { m: -35000, hq: 'up', h: -6 }, ok: 'Unter dem {HQ} verlaufen jetzt Gänge bis zum Fluss. Niemand sieht, wer kommt und geht.' },
  { l: 'Nur Verdunkelung', d: 'Günstig, weniger Heat.', def: 1, e: { m: -5000, h: -8 }, ok: 'Schwarze Folie, gedämpftes Licht. Das Haus wirkt verlassen.' },
  { l: 'Nichts ändern', d: 'Spart Geld.', e: {}, ok: 'Das Schattenhaus bleibt dunkel genug.' }] },
 { t: 'Der Einbruch', icon: 'key', txt: '{C} hat die Baupläne der Villa eines Bankiers. Der Tresor soll voll sein – mit Schmuck und Akten.', o: [
  { l: 'Einbrechen', d: 'Große Beute, Risiko.', p: 0.65, e: { m: 32000, crep: 10 }, ok: 'Kein Alarm, keine Spuren. Am Morgen fehlen Schmuck, Akten und die Kaffeemaschine.', f: { jail: 14, jw: 'Einbruch', h: 10 }, no: 'Ein Hund, den niemand eingeplant hatte. {C} wird gefasst.' },
  { l: 'Nur Akten', d: 'Erpressungsmaterial.', def: 1, e: { h: -10, m: 6000 }, ok: 'Die Akten sind Gold wert. Der Bankier wird künftig spenden.' },
  { l: 'Pläne an {R} verkaufen', d: 'Geld, Spannung.', e: { m: 12000, op: 6 }, ok: 'Die {R} zahlen für die Pläne. Ob sie den Hund kennen?' }] },
 { t: 'Unsichtbar', icon: 'eye-off', txt: 'Die Polizei glaubt, die Schatten Bande gebe es gar nicht. {C} will beweisen, dass sie überall ist.', o: [
  { l: 'Zeichen hinterlassen', d: 'Respekt, Heat.', e: { r: 7, h: 10 }, ok: 'Auf dem Schreibtisch des Polizeipräsidenten liegt eine schwarze Feder.' },
  { l: 'Im Dunkeln bleiben', d: 'Ruhe, weniger Druck.', def: 1, e: { h: -8 }, ok: 'Die Bande bleibt ein Gerücht. Genau so soll es sein.' },
  { l: 'Gerücht über {R} streuen', d: 'Polizei auf {R} lenken.', e: { ten: 8, rm: -8000, h: -5 }, ok: 'Die Polizei sucht jetzt bei den {R}. Die Schatten lächeln.' }] },
 { t: 'Die Taschendiebe', icon: 'hand', txt: 'Ein Ring junger Taschendiebe arbeitet im Revier der {R}. {C} könnte sie anwerben.', o: [
  { l: 'Anwerben', d: 'Mehr Leute, Spannung.', e: { mem: 2, ten: 8 }, ok: 'Ab jetzt arbeiten die flinken Finger für die Schatten.' },
  { l: 'Ausbilden und weiterziehen lassen', d: 'Ein Netzwerk entsteht.', def: 1, e: { r: 3, m: 5000 }, ok: 'Die Kinder zahlen Lehrgeld – und erzählen alles, was sie hören.' },
  { l: 'An {R} verraten', d: 'Beziehung verbessert sich.', e: { op: 10, ten: -6 }, ok: '{R} danken für den Tipp. Die Diebe sind weg.' }] },
 { t: 'Die schwarze Feder', icon: 'feather', boss: 1, txt: '{C} will ein Ritual einführen: Wer der Bande beitritt, bekommt eine schwarze Feder – und verliert seinen alten Namen.', o: [
  { l: 'Ritual einführen', d: 'Mehr Loyalität.', def: 1, e: { loy: 12, r: 3 }, ok: 'Neue Namen, neue Leben. Wer die Feder trägt, ist ein Schatten.' },
  { l: 'Zu theatralisch', d: 'Nichts ändern.', e: { loy: -4 }, ok: 'Die Federn bleiben in der Schublade.' },
  { l: 'Federn als Signal', d: 'Abschreckung.', e: { r: 5, h: 6, ten: 4 }, ok: 'Wo eine schwarze Feder liegt, schließen die Läden früher.' }] },
 { t: 'Das Haus wird beobachtet', icon: 'shield', txt: 'Krieg: {R} haben Kameras auf das {HQ} gerichtet und warten auf den richtigen Moment.', q: 'war', o: [
  { l: 'Kameras umdrehen', d: 'Hacken und täuschen.', p: 0.65, e: { rmem: -2, r: 5, hq: 'fix' }, ok: 'Die {R} sehen Endlosschleifen – während die Schatten ihre Späher einsammeln.', f: { hq: 'dmg' }, no: 'Der Hack fliegt auf. {R} wissen jetzt mehr als vorher.' },
  { l: 'Durch die Tunnel ausweichen', d: 'Ruhig bleiben.', def: 1, e: { h: -4 }, ok: 'Die {R} beobachten ein leeres Haus. Die Schatten sind längst woanders.' },
  { l: 'Friedensangebot im Dunkeln', d: 'Ein geheimes Treffen.', p: 0.5, e: { peace: 1 }, ok: 'Ein Treffen ohne Gesichter. Die Waffen schweigen.', no: 'Niemand erscheint zum Treffen.' }] },
 { t: 'Schatten ohne Haus', icon: 'flag', txt: 'Das {HQ} ist besetzt. {C} sagt: „Wir sind Schatten. Wir brauchen kein Haus – nur den Schlüssel zum Keller.“', q: 'lost', o: [
  { l: 'Durch die Tunnel zurück', d: 'Überraschungsangriff.', p: 0.6, e: { rmem: -4, r: 7 }, ok: 'Aus den Wänden kommen Schatten. Die Besatzer verlieren vier Mann.', f: { mem: -2 }, no: 'Die Tunnel sind geflutet. Zwei Schatten ertrinken fast.' },
  { l: 'Unsichtbar weitermachen', d: 'Heat sinkt stark.', def: 1, e: { h: -15, m: -4000 }, ok: 'Ohne Haus sind die Schatten schwerer zu finden denn je.' },
  { l: 'Das Haus verfluchen', d: 'Angst säen.', e: { rr: -6, ten: 8 }, ok: 'Schwarze Federn in jedem Zimmer. Die Besatzer schlafen schlecht.' }] },
 { t: 'Der Fälscher', icon: 'file', txt: 'Ein alter Fälscher will sich zur Ruhe setzen und bietet {C} sein Archiv an: Pässe, Stempel, Siegel.', o: [
  { l: 'Archiv kaufen', d: 'Teuer, mächtig.', e: { m: -18000, h: -10, r: 3 }, ok: 'Neue Identitäten für jeden Schatten. Die Polizei jagt Phantome.' },
  { l: 'Archiv stehlen', d: 'Billig, gemein.', e: { h: -6, r: -2 }, ok: 'Der Alte wacht auf, das Archiv ist weg. Er weiß, wer es war.' },
  { l: 'Verzichten', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Fälscher verkauft an jemand anderen.' }] },
 { t: 'Der Tunnel unter dem Juwelier', icon: 'shovel', txt: '{C} kennt einen Kanalarbeiter in {Q}. Unter drei Juweliergeschäften verläuft ein alter Abwasserstollen – und die Schatten hätten freie Bahn.', o: [
  { l: 'Durchbrechen', d: 'Beute, viel Heat.', e: { m: 22000, h: 14 }, ok: 'Am Montagmorgen fehlen in drei Juweliergeschäften die Auslagen. Die Polizei findet nur nasse Fußspuren.' },
  { l: 'Nur ausspähen', d: 'Ein Blick in den Stollen.', def: 1, e: { r: 2 }, ok: 'Ein Blick, eine Skizze. Der Kanalarbeiter gehört jetzt den Schatten.' },
  { l: 'Nicht anfassen', d: 'Zu gefährlich.', e: {}, ok: 'Der Stollen bleibt zu.' }] }
];
G['Capital Crime'] = [
 { t: 'Insiderhandel', icon: 'trending-up', txt: '{C} hat aus dem 40. Stock des {HQ} von einer geplanten Fusion erfahren. Mit den richtigen Aktien wäre das ein Vermögen.', q: 'hq', o: [
  { l: 'Kaufen', d: 'Großer Gewinn, Risiko Ermittlungen.', p: 0.7, e: { m: 45000 }, ok: 'Der Kurs springt um 300 Prozent. Im {HQ} knallen die Korken.', f: { h: 18, m: -10000 }, no: 'Die Finanzaufsicht wird misstrauisch. Durchsuchung im {HQ}.' },
  { l: 'Über Strohmänner kaufen', d: 'Weniger Gewinn, sicherer.', def: 1, e: { m: 20000 }, ok: 'Hundert kleine Konten, hundert kleine Gewinne. Niemand bemerkt etwas.' },
  { l: 'Info an {R} verkaufen', d: 'Geld und eine Falle.', e: { m: 10000, rm: -12000, ten: 6 }, ok: '{R} kaufen zu spät und zu teuer. Capital Crime verdient an beiden Seiten.' }] },
 { t: 'Der Wirtschaftsprüfer', icon: 'search', txt: 'Ein neuer Wirtschaftsprüfer schaut sich die Bücher der Briefkastenfirmen an. {C} meint, er sei käuflich.', o: [
  { l: 'Bestechen', d: 'Kostet, Ruhe.', def: 1, e: { m: -10000, h: -8 }, ok: 'Der Prüfer findet alles in bester Ordnung. Er fährt jetzt einen Sportwagen.' },
  { l: 'Erpressen', d: 'Billiger, riskanter.', p: 0.6, e: { h: -10 }, ok: 'Ein Foto von ihm im Casino reicht. Er unterschreibt alles.', f: { h: 15 }, no: 'Er geht zur Staatsanwaltschaft. Ärger für Capital Crime.' },
  { l: 'Bücher verbrennen', d: 'Schaden begrenzen.', e: { m: -15000, h: -4 }, ok: 'Ein Serverraum brennt aus. Leider sind alle Daten verloren.' }] },
 { t: 'Feindliche Übernahme', icon: 'briefcase', boss: 1, txt: '{C} will die Scheinfirmen von {R} aufkaufen – ganz legal, über die Börse.', o: [
  { l: 'Übernahme starten', d: 'Teuer, {R} verlieren Geld.', e: { m: -20000, rm: -30000, ten: 15, r: 5 }, ok: 'Ein Brief vom Anwalt, ein Klick an der Börse. {R} gehören plötzlich zur Hälfte Capital Crime.' },
  { l: 'Partnerschaft anbieten', d: 'Beziehung verbessert sich.', def: 1, e: { op: 14, ten: -8, m: 6000 }, ok: 'Ein Joint Venture. Man trinkt Whisky im 50. Stock.' },
  { l: 'Abwarten', d: 'Die Zeit arbeitet für uns.', e: {}, ok: 'Capital Crime beobachtet. Die Aktie der {R} fällt von allein.' }] },
 { t: 'Penthouse-Etage', icon: 'building', txt: 'Die oberste Etage des {HQ} wird frei. {C} will dort einen Krisenstab mit Bunker einrichten.', q: 'hq', o: [
  { l: 'Krisenstab bauen', d: 'Sehr teuer, HQ steigt.', e: { m: -50000, hq: 'up', r: 4 }, ok: 'Bildschirme, Sicherheitstüren, ein Hubschrauber auf dem Dach. Der {HQ} ist uneinnehmbar.' },
  { l: 'An Banker vermieten', d: 'Mieteinnahmen.', def: 1, e: { m: 15000 }, ok: 'Ein Hedgefonds zieht ein. Gute Mieter, keine Fragen.' },
  { l: 'Leer lassen', d: 'Nichts tun.', e: {}, ok: 'Die Etage bleibt leer. Gut für Gerüchte.' }] },
 { t: 'Der Lobbyist', icon: 'landmark', txt: 'Ein Lobbyist bietet an, im Rathaus ein Gesetz zu kippen, das Capital Crime Millionen kostet.', o: [
  { l: 'Bezahlen', d: 'Geld rein, Polizeidruck runter.', def: 1, e: { m: -15000, h: -10, r: 3 }, ok: 'Das Gesetz versandet im Ausschuss. Der Lobbyist bekommt einen Bonus.' },
  { l: 'Gesetz gegen {R} umschreiben', d: 'Teuer, schadet {R}.', e: { m: -25000, rm: -25000, ten: 10 }, ok: 'Das neue Gesetz trifft zufällig genau die Geschäfte der {R}.' },
  { l: 'Ablehnen', d: 'Kein Risiko.', e: {}, ok: 'Der Lobbyist geht weiter zu den nächsten.' }] },
 { t: 'Kryptobetrug', icon: 'cpu', txt: '{C} schlägt einen neuen Coin vor: „SyndiCoin“. Erst steigt er, dann verschwindet das Geld.', o: [
  { l: 'Starten', d: 'Viel Geld, viel Heat.', e: { m: 38000, h: 16, r: -2 }, ok: 'Der Kurs explodiert, dann implodiert er. Capital Crime ist längst raus.' },
  { l: 'Nur testen', d: 'Kleiner Rahmen.', def: 1, e: { m: 9000, h: 4 }, ok: 'Ein kleiner Coin, ein kleiner Gewinn. Ein Testlauf.' },
  { l: 'Zu primitiv', d: 'Ablehnen.', e: { r: 1 }, ok: 'Capital Crime handelt mit echtem Geld. Krypto ist was für Amateure.' }] },
 { t: 'Lobby unter Feuer', icon: 'shield', txt: 'Krieg mit {R}: Bewaffnete haben die Lobby des {HQ} gestürmt und den Empfang zerschossen.', q: 'war', o: [
  { l: 'Sicherheitsfirma engagieren', d: 'HQ repariert, mehr Leute.', def: 1, e: { m: -25000, hq: 'fix', mem: 2 }, ok: 'Ab jetzt stehen Männer mit Sturmgewehren neben den Drehtüren.' },
  { l: 'Konten der {R} einfrieren', d: 'Ein Schlag ins Portemonnaie.', p: 0.65, e: { rm: -35000, r: 4 }, ok: 'Ein Anruf bei der richtigen Bank: Die Konten der {R} sind eingefroren.', f: { h: 10 }, no: 'Die Bank hat Fragen. Unangenehme.' },
  { l: 'Frieden kaufen', d: 'Teuer, Waffenstillstand möglich.', p: 0.6, e: { peace: 1, m: -30000 }, ok: 'Ein Scheck mit vielen Nullen. Der Krieg ist beendet.', no: '{R} wollen kein Geld. Sie wollen Blut.' }] },
 { t: 'Insolvenzverwalter', icon: 'flag', txt: 'Der {HQ} ist in fremder Hand. {C} meint, man könne ihn per Gericht zurückholen – Eigentum ist Eigentum.', q: 'lost', o: [
  { l: 'Gerichtsbeschluss', d: 'Kostet, schwächt die Besatzer.', p: 0.6, e: { m: -15000, rr: -6, rm: -15000 }, ok: 'Ein Gerichtsvollzieher mit Polizeischutz. Die Besatzer müssen Strafe zahlen.', f: { m: -10000 }, no: 'Der Richter ist gekauft – von den anderen.' },
  { l: 'Söldner anheuern', d: 'Viel Geld, viel Feuerkraft.', def: 1, e: { m: -30000, mem: 3, w: 3 }, ok: 'Ehemalige Elitekämpfer in Maßanzügen. Capital Crime rüstet auf.' },
  { l: 'Abschreiben', d: 'Verluste realisieren.', e: { r: -5, ten: -15 }, ok: 'Ein Turm weniger in der Bilanz. Die Aktionäre sind wenig erfreut.' }] },
 { t: 'Der Whistleblower', icon: 'triangle-alert', txt: 'Eine Buchhalterin will mit einem USB-Stick zur Presse. {C} weiß, wo sie wohnt.', o: [
  { l: 'Abfindung anbieten', d: 'Teuer, sauber.', def: 1, e: { m: -20000, h: -5 }, ok: 'Sie unterschreibt eine Verschwiegenheitserklärung und zieht nach Portugal.' },
  { l: 'Stick stehlen', d: 'Riskant.', p: 0.6, e: { h: -3 }, ok: 'Der Stick verschwindet aus ihrer Handtasche. Ohne Beweise keine Story.', f: { h: 20, r: -4 }, no: 'Es gab eine Kopie. Die Story erscheint am Sonntag.' },
  { l: 'Ihr eine andere Story liefern', d: 'Über {R}.', e: { ten: 8, rr: -5, h: -6 }, ok: 'Die Zeitung bringt stattdessen eine große Geschichte über die {R}.' }] }
];
G['Gleiswölfe'] = [
 { t: 'Der Geisterzug', icon: 'train-front', txt: '{C} will einen ausrangierten Güterzug aus dem {HQ} holen und damit Ware quer durch die Stadt fahren – nachts, ohne Fahrplan.', q: 'hq', o: [
  { l: 'Geisterzug fahren', d: 'Gewinn, Heat.', e: { m: 22000, h: 8, crep: 6 }, ok: 'Ein Zug ohne Licht donnert durch {Q}. Am Ende der Strecke wartet Bargeld.' },
  { l: 'Lok aufrüsten', d: 'Teuer, HQ steigt.', e: { m: -35000, hq: 'up', w: 1 }, ok: 'Eine gepanzerte Lok im {HQ}. Die Gleiswölfe haben jetzt eine rollende Festung.' },
  { l: 'Zu gefährlich', d: 'Nichts tun.', def: 1, e: {}, ok: 'Der Zug rostet weiter vor sich hin.' }] },
 { t: 'Kupferkabel', icon: 'zap', txt: 'Entlang der Bahnstrecke liegen Kilometer Kupferkabel. {C} kennt einen Schrotthändler, der gut zahlt.', o: [
  { l: 'Kabel klauen', d: 'Geld, Chaos im Bahnverkehr.', e: { m: 14000, h: 10 }, ok: 'Ein ganzer Streckenabschnitt fällt aus. Der Schrotthändler zahlt bar.' },
  { l: 'Nur Abstellgleise', d: 'Weniger Gewinn, weniger Aufsehen.', def: 1, e: { m: 6000, h: 2 }, ok: 'Die Kabel fehlen dort, wo niemand hinschaut.' },
  { l: 'Den Diebstahl {R} anhängen', d: 'Ärger säen.', e: { ten: 10, h: -4 }, ok: 'Ein paar Sprühzeichen der {R} am Tatort. Die Polizei hat ihre Täter.' }] },
 { t: 'Der Lokführer', icon: 'user', txt: 'Ein Lokführer der Bahn hat Spielschulden bei {R}. Er bietet den Gleiswölfen den Fahrplan der Geldtransporte an.', o: [
  { l: 'Fahrplan nehmen', d: 'Großer Coup möglich.', p: 0.65, e: { m: 34000, ten: 6 }, ok: 'Ein Geldwaggon wird auf ein Abstellgleis umgeleitet. Die Gleiswölfe warten schon.', f: { jail: 14, jw: 'Zugüberfall', h: 14 }, no: 'Die Bahnpolizei hatte einen Tipp. {C} wird im Waggon festgenommen.' },
  { l: 'Schulden übernehmen', d: 'Ein Freund bei der Bahn.', def: 1, e: { m: -8000, rm: 8000, h: -4 }, ok: 'Der Lokführer gehört jetzt den Gleiswölfen. Für immer.' },
  { l: 'Ablehnen', d: 'Kein Risiko.', e: {}, ok: 'Der Lokführer geht zu den {R} zurück.' }] },
 { t: 'Rudelgesetz', icon: 'users', boss: 1, txt: '{C} will das Rudelgesetz verschärfen: Wer einen Wolf verrät, wird von den Gleisen gestoßen.', o: [
  { l: 'Gesetz verschärfen', d: 'Loyalität, Angst.', e: { loy: 12, r: 4, h: 4 }, ok: 'Das Gesetz wird an die Wand des Lokschuppens gesprüht. Jeder Wolf kennt es.' },
  { l: 'Milde walten lassen', d: 'Mehr Rekruten.', def: 1, e: { mem: 2, loy: -3 }, ok: 'Wer zum Rudel will, ist willkommen. Die Reihen füllen sich.' },
  { l: 'Ein Exempel statuieren', d: 'Ein Verräter wird bestraft.', e: { mem: -1, r: 6, h: 8 }, ok: 'Ein Wolf weniger. Das Rudel hat verstanden.' }] },
 { t: 'Die alte Weiche', icon: 'git-branch', txt: 'Eine alte Weiche verbindet das Gleisnetz direkt mit dem Gelände der {R}. {C} will sie wieder in Betrieb nehmen.', o: [
  { l: 'Weiche öffnen', d: 'Überfälle auf {R} möglich.', e: { ten: 12, rm: -12000, m: 10000 }, ok: 'Ein Waggon rollt auf das Gelände der {R} – und mit Beute zurück.' },
  { l: 'Weiche verminen', d: 'Verteidigung.', def: 1, e: { w: -1, r: 2 }, ok: 'Wer über diese Weiche kommt, fliegt in die Luft.' },
  { l: 'Weiche verkaufen', d: 'An die {R}.', e: { m: 8000, op: 8 }, ok: 'Die {R} zahlen für den Zugang. Ein seltsamer Frieden.' }] },
 { t: 'Lokschuppen belagert', icon: 'shield', txt: 'Krieg: {R} haben die Gleise rund um den {HQ} blockiert. Kein Zug kommt rein oder raus.', q: 'war', o: [
  { l: 'Mit der Lok durchbrechen', d: 'Rammbock auf Schienen.', p: 0.6, e: { rmem: -3, r: 7, hq: 'fix' }, ok: 'Eine Lok mit Schneepflug pflügt durch die Barrikade. Die {R} springen zur Seite.', f: { hq: 'dmg', mem: -1 }, no: 'Die Lok entgleist. Der Schuppen brennt.' },
  { l: 'Schuppen verbarrikadieren', d: 'HQ repariert.', def: 1, e: { m: -12000, hq: 'fix' }, ok: 'Waggons als Mauer, Schwellen als Barrikade. Der Schuppen hält.' },
  { l: 'Verhandeln am Bahnsteig', d: 'Waffenstillstand möglich.', p: 0.5, e: { peace: 1 }, ok: 'Ein Treffen am leeren Bahnsteig. Die Waffen schweigen.', no: 'Die {R} kommen nicht.' }] },
 { t: 'Heimweh nach dem Schuppen', icon: 'flag', txt: 'Der {HQ} ist besetzt. {C} kennt die Wartungsgruben – man kommt von unten rein.', q: 'lost', o: [
  { l: 'Aus den Gruben angreifen', d: 'Überraschung.', p: 0.55, e: { rmem: -4, r: 7 }, ok: 'Aus den Gruben springen Wölfe. Die Besatzer fliehen über die Gleise.', f: { mem: -2 }, no: 'Die Gruben sind mit Wasser gefüllt. Der Angriff scheitert.' },
  { l: 'Neues Rudel sammeln', d: 'Rekruten.', def: 1, e: { mem: 3, m: -6000 }, ok: 'Ein Heulen über dem Rangierbahnhof. Neue Wölfe kommen.' },
  { l: 'Strom abklemmen', d: 'Den Besatzern das Leben schwer machen.', e: { rr: -4, hq: 'down', ten: 6 }, ok: 'Kein Licht, kein Strom, keine Ruhe für die Besatzer.' }] },
 { t: 'Graffiti-Zug', icon: 'spray-can', txt: 'Die Wölfe wollen einen ganzen S-Bahn-Zug mit ihrem Zeichen besprühen. Er würde eine Woche lang durch die Stadt fahren.', o: [
  { l: 'Ganzzug sprühen', d: 'Respekt, Heat.', e: { r: 7, h: 8 }, ok: 'Ein Wolfszug fährt durch alle Viertel. Ganz {Q} redet darüber.' },
  { l: 'Nur ein Wagen', d: 'Kleiner Gruß.', def: 1, e: { r: 3, h: 2 }, ok: 'Ein Wagen, ein Wolf, eine Botschaft.' },
  { l: 'Zug der {R} übersprühen', d: 'Provokation.', e: { r: 5, ten: 12 }, ok: 'Das Zeichen der {R} verschwindet unter einem grinsenden Wolf.' }] },
 { t: 'Der Schaffner', icon: 'ticket', txt: 'Ein Schaffner hat {C} beim Schwarzfahren erwischt und will Anzeige erstatten.', o: [
  { l: 'Schweigegeld', d: 'Kleines Geld.', def: 1, e: { m: -1000 }, ok: 'Der Schaffner kauft sich ein neues Fahrrad.' },
  { l: 'Ihn rekrutieren', d: 'Ein Wolf bei der Bahn.', p: 0.5, e: { mem: 1, h: -4 }, ok: 'Der Schaffner hat seinen Job sowieso gehasst. Jetzt fährt er für die Wölfe.', f: { jail: 5, jw: 'Schwarzfahren' }, no: 'Der Schaffner ruft die Bahnpolizei. {C} wird abgeführt.' },
  { l: 'Ihn einschüchtern', d: 'Angst.', e: { h: 4, r: 2 }, ok: 'Der Schaffner kontrolliert ab jetzt nur noch den anderen Waggon.' }] }
];
G['Saints'] = [
 { t: 'Poolparty im Paradies', icon: 'sun', txt: '{C} will am Pool des {HQ} die größte Strandparty des Sommers schmeißen. Halb {Q} wäre da – und die Polizei auch.', q: 'hq', o: [
  { l: 'Party feiern', d: 'Geld, Respekt, Heat.', e: { m: 16000, r: 6, h: 10 }, ok: 'Palmen, Neon, Bässe bis zum Sonnenaufgang. Die Saints sind die Könige der Küste.' },
  { l: 'Nur für Gäste', d: 'Exklusiv und ruhig.', def: 1, e: { m: 7000, r: 2 }, ok: 'Cocktails für zahlende Gäste, kein Ärger. Ein guter Abend.' },
  { l: 'Benefiz für das Viertel', d: 'Sympathie, weniger Heat.', e: { m: -4000, h: -8, r: 4 }, ok: 'Die Saints sammeln für die Kinderhilfe im Viertel. Die Zeitung nennt sie „Heilige“.' }] },
 { t: 'Der Rettungsschwimmer', icon: 'life-buoy', txt: 'Ein Rettungsschwimmer hat beobachtet, wie {C} nachts Pakete von einem Boot holte.', o: [
  { l: 'Ihn bezahlen', d: 'Ruhe.', def: 1, e: { m: -5000 }, ok: 'Der Rettungsschwimmer bekommt eine neue Sonnenbrille – und einen dicken Umschlag.' },
  { l: 'Ihn anwerben', d: 'Ein Späher am Strand.', e: { mem: 1, h: -2 }, ok: 'Ab jetzt meldet er jedes Polizeiboot. Die Saints haben einen Wachposten.' },
  { l: 'Ihn einschüchtern', d: 'Billig, riskant.', p: 0.6, e: { h: 3 }, ok: 'Er zieht ans andere Ende des Strands.', f: { h: 14, jail: 6, jw: 'Bedrohung' }, no: 'Er geht zur Polizei. {C} wird verhört und festgehalten.' }] },
 { t: 'Hotel-Ausbau', icon: 'building', txt: '{C} will das {HQ} um einen Turm mit Casino und Bootsanleger erweitern.', q: 'hq', o: [
  { l: 'Groß bauen', d: 'Sehr teuer, HQ steigt.', e: { m: -42000, hq: 'up', r: 5 }, ok: 'Ein neuer Turm, ein eigener Anleger, ein Casino mit Meerblick. Das {HQ} glänzt.' },
  { l: 'Nur Bootsanleger', d: 'Für den Schmuggel.', def: 1, e: { m: -10000, w: 1, hq: 'fix' }, ok: 'Ein eigener Steg. Boote kommen und gehen, niemand fragt.' },
  { l: 'Sparen', d: 'Nichts tun.', e: {}, ok: 'Das Hotel bleibt, wie es ist.' }] },
 { t: 'Surfturnier', icon: 'waves', txt: 'Beim großen Surfturnier treten Saints gegen {R} an. Es geht um die Vorherrschaft am Strand.', o: [
  { l: 'Antreten', d: 'Glückssache.', p: 0.55, e: { r: 7, rr: -5 }, ok: '{C} reitet die größte Welle des Tages. Der Strand gehört den Saints.', f: { r: -4 }, no: '{C} wird von einer Welle verschluckt. {R} jubeln.' },
  { l: 'Gegner sabotieren', d: 'Unfair.', e: { ten: 12, r: 3 }, ok: 'Das Brett des Favoriten der {R} bricht in der ersten Welle. Pech.' },
  { l: 'Nicht teilnehmen', d: 'Kein Risiko.', def: 1, e: { r: -2 }, ok: 'Die Saints schauen nur zu. Ein schlechter Tag am Strand.' }] },
 { t: 'Der Pfarrer vom Strand', icon: 'church', txt: 'Der Strandpfarrer bittet die Saints, das alte Kirchlein am Hafen zu retten. Die Gemeinde hat kein Geld.', o: [
  { l: 'Spenden', d: 'Teuer, Segen.', def: 1, e: { m: -10000, r: 5, h: -6 }, ok: 'Ein neues Dach, neue Glocken. Der Pfarrer segnet die Saints von der Kanzel.' },
  { l: 'Als Versteck nutzen', d: 'Gegen Spende.', e: { m: -5000, w: 2, h: -2 }, ok: 'Unter dem Altar lagert jetzt etwas Anderes als Wein.' },
  { l: 'Ablehnen', d: 'Kein Geld für Heilige.', e: { r: -2 }, ok: 'Das Kirchlein bleibt baufällig.' }] },
 { t: 'Sturm aufs Hotel', icon: 'shield', txt: 'Krieg: {R} haben Bewaffnete als Hotelgäste eingeschleust. Im {HQ} fallen Schüsse.', q: 'war', o: [
  { l: 'Gäste evakuieren und kämpfen', d: 'Ein harter Kampf.', p: 0.6, e: { rmem: -3, r: 5, hq: 'fix' }, ok: 'Flur für Flur wird gesäubert. Die Eindringlinge landen im Pool.', f: { mem: -2, hq: 'dmg' }, no: 'Die Eindringlinge verschanzen sich in der Lobby. Schäden überall.' },
  { l: 'Sicherheitsleute anheuern', d: 'HQ repariert.', def: 1, e: { m: -18000, hq: 'fix', mem: 1 }, ok: 'Ab jetzt hat jeder Gast eine Taschenkontrolle.' },
  { l: 'Friedensangebot am Strand', d: 'Waffenstillstand möglich.', p: 0.5, e: { peace: 1 }, ok: 'Ein Treffen bei Sonnenuntergang. Der Krieg endet.', no: '{R} schicken nur einen weiteren Trupp.' }] },
 { t: 'Kein Paradies mehr', icon: 'flag', txt: 'Das {HQ} ist besetzt. {C} hat noch einen Generalschlüssel und kennt die Lieferanteneingänge.', q: 'lost', o: [
  { l: 'Über die Küche zurück', d: 'Überraschung.', p: 0.55, e: { rmem: -3, r: 7 }, ok: 'Aus der Küche stürmen Saints mit Fleischmessern. Die Besatzer fliehen über den Strand.', f: { mem: -2 }, no: 'Die Küche ist verschlossen. Ein Saint wird gefasst.' },
  { l: 'Den Strand mobilisieren', d: 'Rekruten.', def: 1, e: { mem: 3, m: -5000 }, ok: 'Surfer, Barkeeper, Bademeister: Der Strand steht hinter den Saints.' },
  { l: 'Hotel schlechtreden', d: 'Den Besatzern die Gäste nehmen.', e: { rm: -12000, ten: 6 }, ok: 'Ein Hygieneskandal, ein paar Bewertungen. Das Hotel ist leer.' }] },
 { t: 'Der Wetterbericht', icon: 'cloud', txt: 'Ein Hurrikan nähert sich der Küste. {C} sieht eine Gelegenheit für Plünderungen.', o: [
  { l: 'Plündern', d: 'Geld, Heat.', e: { m: 18000, h: 12, r: -2 }, ok: 'Während der Sturm tobt, räumen die Saints die verlassenen Villen aus.' },
  { l: 'Den Leuten helfen', d: 'Respekt, Sympathie.', def: 1, e: { m: -6000, r: 6, h: -6 }, ok: 'Sandsäcke, Notunterkünfte, warmes Essen. Die Saints sind Helden der Flut.' },
  { l: 'Das Hotel sichern', d: 'HQ repariert.', e: { m: -5000, hq: 'fix' }, ok: 'Bretter vor den Fenstern. Das Hotel übersteht den Sturm.' }] },
 { t: 'Das Tattoo', icon: 'pen-tool', txt: '{C} will das Heiligenschein-Tattoo der Saints zur Pflicht für alle Mitglieder machen.', o: [
  { l: 'Pflicht', d: 'Loyalität.', e: { loy: 10, r: 3 }, ok: 'Ein Heiligenschein auf jedem Handgelenk. Die Saints sind eine Familie.' },
  { l: 'Freiwillig', d: 'Nichts ändern.', def: 1, e: {}, ok: 'Wer will, darf. Wer nicht, auch.' },
  { l: 'Tattoo ins Gesicht', d: 'Angst, Heat.', e: { r: 6, h: 6, mem: -1 }, ok: 'Ein Heiligenschein auf der Stirn. Einer geht lieber, als ihn zu tragen.' }] }
];
G['Zaren'] = [
 { t: 'Die Banja', icon: 'flame', boss: 1, txt: 'In der Banja des {HQ} soll ein wichtiges Gespräch stattfinden. {C} will einen Gast mit Birkenzweigen „weichklopfen“ – den Anführer der {R}.', q: 'hq', o: [
  { l: 'Freundliches Schwitzen', d: 'Beziehung verbessert sich.', def: 1, e: { op: 14, ten: -10 }, ok: 'Wodka, Dampf, Birkenzweige. Am Ende umarmen sich die Anführer.' },
  { l: 'Hitze hochdrehen', d: 'Einschüchterung.', e: { ten: 10, rr: -5, r: 4 }, ok: 'Der Anführer der {R} kollabiert fast. Er hat die Botschaft verstanden.' },
  { l: 'Vertrag aufzwingen', d: 'Geld für die Zaren.', p: 0.6, e: { m: 20000, rm: -20000 }, ok: 'Mit roter Haut unterschreibt der Gast alles. Die Zaren kassieren.', f: { ten: 20, war: 1, why: 'Erpressung in der Banja' }, no: 'Der Gast flieht halbnackt und schwört Rache. Krieg.' }] },
 { t: 'Die Datscha-Festung', icon: 'building', txt: '{C} will den {HQ} mit Mauern, Wachtürmen und Hunden in eine Festung verwandeln.', q: 'hq', o: [
  { l: 'Festung bauen', d: 'Sehr teuer, HQ steigt.', e: { m: -42000, hq: 'up', w: 1 }, ok: 'Stacheldraht, Kaukasische Schäferhunde, Wachtürme. Der {HQ} ist eine Burg.' },
  { l: 'Nur Hunde', d: 'Günstig, HQ repariert.', def: 1, e: { m: -6000, hq: 'fix' }, ok: 'Zwölf Wachhunde patrouillieren um den Hof. Niemand kommt ungesehen hinein.' },
  { l: 'Nicht nötig', d: 'Sparen.', e: {}, ok: 'Der Zarenhof bleibt, wie er ist. Wer würde es wagen?' }] },
 { t: 'Der Oligarch', icon: 'crown', txt: 'Ein Oligarch aus Moskau will sein Geld über die Zaren waschen. Es ist sehr viel Geld.', o: [
  { l: 'Annehmen', d: 'Viel Geld, Heat.', e: { m: 40000, h: 12 }, ok: 'Millionen fließen durch die Restaurants, Saunen und Autohäuser der Zaren.' },
  { l: 'Hohe Provision verlangen', d: 'Weniger Volumen, sicherer.', def: 1, e: { m: 18000, h: 4 }, ok: 'Der Oligarch zahlt die Provision ohne zu murren. Ein Mann mit Stil.' },
  { l: 'Den Oligarchen ausnehmen', d: 'Gefährlich.', p: 0.5, e: { m: 60000, h: 10 }, ok: 'Das Geld ist da, der Oligarch nicht mehr. Ein Unfall auf der Autobahn.', f: { h: 20, mem: -2 }, no: 'Der Oligarch hatte Freunde. Zwei Zaren sterben in der Nacht.' }] },
 { t: 'Der Wodka-Schwur', icon: 'wine', txt: '{C} hat beim Wodka-Wetttrinken einen Bezirkschef der {R} beleidigt. Jetzt verlangt dieser ein Duell.', o: [
  { l: 'Duell annehmen', d: 'Ehre.', p: 0.55, e: { r: 8, rr: -5, crep: 12 }, ok: '{C} trinkt den Bezirkschef unter den Tisch – und schlägt ihn dann k. o.', f: { r: -5, loy: -5 }, no: '{C} geht nach dem zwölften Glas zu Boden. Gelächter bei den {R}.' },
  { l: 'Entschuldigung', d: 'Keine Ehre, kein Ärger.', def: 1, e: { r: -3, ten: -6 }, ok: 'Ein Glas zur Versöhnung. Die Zaren murren.' },
  { l: 'Bezirkschef verschwinden lassen', d: 'Brutal.', e: { ten: 18, rmem: -1, h: 10 }, ok: 'Der Bezirkschef der {R} wird nicht mehr gesehen. Das Duell ist abgesagt.' }] },
 { t: 'Ikonen', icon: 'image', txt: 'Ein Lkw mit gestohlenen Ikonen ist auf dem Weg nach Westen. {C} kennt einen Sammler, der gut zahlt.', o: [
  { l: 'Lkw abfangen', d: 'Beute, Risiko.', p: 0.65, e: { m: 26000 }, ok: 'Die Ikonen hängen jetzt in einem Chalet in den Alpen. Die Zaren haben bar kassiert.', f: { jail: 12, jw: 'Hehlerei', h: 10 }, no: 'Der Lkw war eine Falle von Interpol. {C} wird festgenommen.' },
  { l: 'Ikonen zurückgeben', d: 'Die Kirche dankt.', def: 1, e: { r: 5, h: -6 }, ok: 'Die Ikonen hängen wieder in der Kirche. Der Patriarch segnet den Anführer.' },
  { l: 'Nicht anrühren', d: 'Kein Risiko.', e: {}, ok: 'Die Ikonen fahren weiter.' }] },
 { t: 'Der Zarenhof unter Feuer', icon: 'shield', txt: 'Krieg: {R} haben einen Granatwerfer auf den {HQ} gerichtet.', q: 'war', o: [
  { l: 'Granatwerfer zerstören', d: 'Kommandoaktion.', p: 0.6, e: { rmem: -3, r: 6, hq: 'fix' }, ok: 'Ein Kommando der Zaren nimmt die Stellung in der Nacht.', f: { mem: -2, hq: 'dmg' }, no: 'Das Kommando wird entdeckt. Granaten schlagen im Hof ein.' },
  { l: 'In den Bunker', d: 'Ausharren.', def: 1, e: { hq: 'dmg', loy: 4 }, ok: 'Die Zaren ziehen sich in den Keller zurück. Oben fallen Granaten.' },
  { l: 'Friedenswodka', d: 'Waffenstillstand möglich.', p: 0.5, e: { peace: 1, r: -3 }, ok: 'Eine Flasche Wodka, zwei Anführer, ein Vertrag.', no: '{R} schießen auf den Boten.' }] },
 { t: 'Rückkehr des Zaren', icon: 'flag', txt: 'Der {HQ} ist verloren. {C} hat Verbindungen nach Moskau – dort gibt es Männer, die für Geld alles tun.', q: 'lost', o: [
  { l: 'Speznas aus Moskau', d: 'Teuer, sehr schlagkräftig.', def: 1, e: { m: -35000, mem: 4, w: 3 }, ok: 'Vier Männer mit kalten Augen landen am Flughafen. Die Rückeroberung beginnt.' },
  { l: 'Den Hof anzünden', d: 'Wenn nicht uns, dann niemandem.', e: { hq: 'down', rmem: -3, h: 15 }, ok: 'Der Zarenhof brennt. Die Besatzer fliehen aus den Flammen.' },
  { l: 'Abwarten', d: 'Geduld.', e: { r: -4 }, ok: 'Die Zaren warten. Im Winter wird abgerechnet.' }] },
 { t: 'Schach mit dem Kommissar', icon: 'crown', txt: 'Ein Polizeikommissar spielt jeden Sonntag Schach mit {C} im Park. Er wäre bereit, eine Partie zu verlieren – für eine Gegenleistung.', o: [
  { l: 'Gegenleistung zahlen', d: 'Polizeidruck sinkt.', def: 1, e: { m: -10000, h: -12 }, ok: 'Schachmatt in 23 Zügen. Der Kommissar hat in Zukunft viel zu tun – woanders.' },
  { l: 'Ehrlich gewinnen', d: 'Respekt.', p: 0.5, e: { r: 4, h: -4 }, ok: '{C} gewinnt ehrlich. Der Kommissar ist beeindruckt.', f: { r: -2 }, no: '{C} verliert. Der Kommissar lacht.' },
  { l: 'Den Kommissar filmen', d: 'Druckmittel.', e: { h: -8, r: 2 }, ok: 'Ein Video vom Kommissar mit dem Umschlag. Er wird kooperieren.' }] },
 { t: 'Kaviar-Schmuggel', icon: 'package', txt: 'Ein Kühlschiff voller Beluga-Kaviar liegt im Hafen. Zollpapiere: gefälscht. {C} will es übernehmen.', o: [
  { l: 'Übernehmen', d: 'Gewinn, Spannung mit den Hafenleuten.', e: { m: 20000, ten: 6, h: 6 }, ok: 'Feinster Kaviar in jeder Bar der Stadt – geliefert von den Zaren.' },
  { l: 'Mit {R} teilen', d: 'Beziehung verbessert sich.', def: 1, e: { m: 10000, op: 10 }, ok: 'Die Hälfte für die Zaren, die Hälfte für die {R}. Ein gutes Geschäft für alle.' },
  { l: 'Zoll informieren', d: 'Weniger Heat.', e: { h: -8 }, ok: 'Der Zoll beschlagnahmt das Schiff. Die Zaren bekommen eine Kiste als Dank.' }] }
];
G['Oni'] = [
 { t: 'Die Teezeremonie im Burghof', icon: 'coffee', boss: 1, txt: '{C} lädt den Anführer der {R} zur Teezeremonie in die {HQ} ein. Jede Geste wird beobachtet.', q: 'hq', o: [
  { l: 'Ehrenvolle Zeremonie', d: 'Beziehung verbessert sich.', def: 1, e: { op: 15, ten: -10, r: 2 }, ok: 'Grüner Tee, stille Gesten. Der Anführer der {R} verlässt die Burg mit Respekt.' },
  { l: 'Unterwerfung fordern', d: 'Spannung, Respekt.', e: { ten: 14, r: 5 }, ok: 'Der Gast soll sich verneigen. Er tut es nicht. Die Burg schweigt eisig.' },
  { l: 'Falle stellen', d: 'Gefährlich.', p: 0.5, e: { rmem: -2, rr: -6, ten: 20 }, ok: 'Die Leibwächter des Gastes kommen nicht nach Hause. Die {R} sind geschwächt.', f: { war: 2, why: 'Hinterhalt bei der Teezeremonie' }, no: 'Die Falle fliegt auf. {R} erklären den Krieg.' }] },
 { t: 'Fingerglied', icon: 'scissors', txt: '{C} hat einen Auftrag vermasselt. Nach altem Brauch müsste er ein Fingerglied opfern.', o: [
  { l: 'Yubitsume verlangen', d: 'Tradition, Angst.', e: { loy: 8, r: 4 }, ok: 'Ein kleines Päckchen auf dem Tisch des Oyabun. Die Ehre ist wiederhergestellt.' },
  { l: 'Vergeben', d: 'Milde.', def: 1, e: { loy: 12, r: -2 }, ok: '{C} verneigt sich tief. Er wird diese Gnade nie vergessen.' },
  { l: 'Ausstoßen', d: 'Ein Mann weniger.', e: { mem: -1, r: 3 }, ok: '{C} erhält den Hamon – den Ausschluss. Niemand spricht mehr mit ihm.' }] },
 { t: 'Die Burgmauern', icon: 'building', txt: '{C} will die {HQ} mit traditionellen Steinmauern und moderner Sensorik ausbauen.', q: 'hq', o: [
  { l: 'Mauern bauen', d: 'Sehr teuer, HQ steigt.', e: { m: -40000, hq: 'up', r: 4 }, ok: 'Schwarze Steinmauern, rote Laternen, Infrarotkameras. Die {HQ} thront über {Q}.' },
  { l: 'Nur Sensoren', d: 'HQ repariert.', def: 1, e: { m: -10000, hq: 'fix' }, ok: 'Unsichtbare Lichtschranken. Kein Ninja käme ungesehen hinein.' },
  { l: 'Tradition reicht', d: 'Sparen.', e: {}, ok: 'Die Burg bleibt, wie sie ist.' }] },
 { t: 'Pachinko-Halle', icon: 'dice-5', txt: 'Eine Pachinko-Halle im Viertel der {R} steht zum Verkauf. {C} will sie haben.', o: [
  { l: 'Kaufen', d: 'Einnahmen, Spannung.', e: { m: -15000, ten: 10, r: 3 }, ok: 'Die Oni besitzen jetzt eine Halle mitten im Revier der {R}. Eine Provokation.' },
  { l: 'Kugeln manipulieren', d: 'Geld, Heat.', def: 1, e: { m: 12000, h: 6 }, ok: 'Die Maschinen zahlen nur noch an Freunde der Oni aus.' },
  { l: 'Ignorieren', d: 'Kein Interesse.', e: {}, ok: 'Die Halle bleibt bei den {R}.' }] },
 { t: 'Der Sumo-Kampf', icon: 'trophy', txt: 'Ein Sumo-Turnier steht an. {C} könnte einen Kampf zugunsten der Oni beeinflussen.', o: [
  { l: 'Kampf schieben', d: 'Wettgewinn, Risiko.', p: 0.65, e: { m: 28000 }, ok: 'Der Favorit stolpert. Die Oni gewinnen bei allen Buchmachern.', f: { h: 14, r: -4 }, no: 'Der Ringrichter merkt es. Skandal im Dohyo.' },
  { l: 'Ehrlich wetten', d: 'Kleiner Gewinn.', def: 1, e: { m: 4000 }, ok: 'Ein fairer Kampf, eine kleine Wette, ein guter Abend.' },
  { l: 'Den Champion sponsern', d: 'Respekt.', e: { m: -8000, r: 5 }, ok: 'Der Champion trägt das Wappen der Oni. Ganz Klein-Tokio jubelt.' }] },
 { t: 'Ninja auf den Dächern', icon: 'shield', txt: 'Krieg: {R} schleichen nachts über die Dächer zur {HQ}.', q: 'war', o: [
  { l: 'Hinterhalt auf den Dächern', d: 'Riskant.', p: 0.6, e: { rmem: -3, r: 6, hq: 'fix' }, ok: 'Im Mondlicht fallen drei Schatten von den Dächern. Die Burg bleibt sicher.', f: { mem: -1, hq: 'dmg' }, no: 'Die Angreifer waren mehr. Feuer im Burghof.' },
  { l: 'Tore schließen', d: 'HQ repariert.', def: 1, e: { m: -10000, hq: 'fix' }, ok: 'Die schweren Tore schließen sich. Die Oni warten.' },
  { l: 'Ehrenvoller Frieden', d: 'Waffenstillstand möglich.', p: 0.5, e: { peace: 1 }, ok: 'Ein Treffen im Zen-Garten. Die Klingen bleiben in der Scheide.', no: 'Die {R} lehnen ab. Es gibt keine Ehre unter ihnen.' }] },
 { t: 'Burg ohne Herr', icon: 'flag', txt: 'Die {HQ} ist besetzt. {C} sagt: „Ein Oni ohne Burg ist ein Ronin.“', q: 'lost', o: [
  { l: 'Ronin-Angriff', d: 'Alles oder nichts.', p: 0.5, e: { rmem: -5, r: 10 }, ok: 'Mit Schwertern und Maschinenpistolen stürmen die Oni. Die Besatzer fliehen.', f: { mem: -3 }, no: 'Der Angriff scheitert. Drei Oni fallen mit Ehre.' },
  { l: 'Geduld des Bambus', d: 'Rekruten.', def: 1, e: { mem: 2, loy: 6 }, ok: 'Die Oni sammeln sich in einem Teehaus. Der Tag der Rückkehr wird kommen.' },
  { l: 'Burg abschreiben', d: 'Neuanfang.', e: { ten: -12, r: -6 }, ok: 'Der Oyabun schweigt einen ganzen Tag lang. Dann geht es weiter.' }] },
 { t: 'Kirschblütenfest', icon: 'flower', txt: 'Das Kirschblütenfest im Park steht an. {C} schlägt vor, dass die Oni es ausrichten.', o: [
  { l: 'Großes Fest', d: 'Respekt, Sympathie.', def: 1, e: { m: -8000, r: 6, h: -4 }, ok: 'Laternen, Sake, Taiko-Trommeln. Klein-Tokio liebt die Oni.' },
  { l: 'Fest als Treffen', d: 'Mit {R} reden.', e: { op: 10, ten: -6 }, ok: 'Unter den Kirschbäumen sitzen Feinde gemeinsam auf einer Decke.' },
  { l: 'Nichts tun', d: 'Kein Aufwand.', e: {}, ok: 'Das Fest findet ohne die Oni statt.' }] },
 { t: 'Das Katana', icon: 'swords', txt: 'Ein antikes Katana aus dem 16. Jahrhundert wird im Auktionshaus versteigert. {C} will es für den Oyabun.', o: [
  { l: 'Ersteigern', d: 'Teuer, Prestige.', e: { m: -20000, r: 6, loy: 6 }, ok: 'Das Schwert hängt jetzt im Thronsaal der Oni-Burg.' },
  { l: 'Stehlen', d: 'Billig, riskant.', p: 0.6, e: { r: 5 }, ok: 'Das Katana verschwindet aus dem Tresor. Die Polizei ist ratlos.', f: { jail: 10, jw: 'Kunstraub', h: 12 }, no: '{C} wird mit dem Schwert in der Hand erwischt.' },
  { l: 'Verzichten', d: 'Bescheidenheit.', def: 1, e: {}, ok: 'Ein Sammler aus Zürich bekommt das Schwert.' }] }
];
G['Cuervos'] = [
 { t: 'Fiesta in der Hacienda', icon: 'music', boss: 1, txt: '{C} will in der {HQ} eine große Fiesta mit Mariachi, Tequila und dem halben Viertel feiern.', q: 'hq', o: [
  { l: '¡Fiesta!', d: 'Respekt, Heat.', e: { m: -10000, r: 7, h: 6, mem: 1 }, ok: 'Feuerwerk über Klein-Havanna. Die ganze Nacht wird getanzt.' },
  { l: 'Fiesta für die Familie', d: 'Loyalität.', def: 1, e: { m: -3000, loy: 8 }, ok: 'Eine kleine Feier. Alle sind gerührt, als die Reina eine Rede hält.' },
  { l: 'Fiesta als Falle', d: 'Gäste der {R} einladen.', p: 0.5, e: { rmem: -3, ten: 15 }, ok: 'Die Gäste der {R} trinken den letzten Tequila ihres Lebens.', f: { war: 2, why: 'Blutbad bei der Fiesta' }, no: 'Die {R} riechen den Braten. Es gibt Krieg.' }] },
 { t: 'Der Zigarrenladen', icon: 'store', txt: 'Ein Zigarrenladen in {Q} weigert sich, an die Cuervos zu zahlen. Der Besitzer ist stolz – und hat Freunde bei {R}.', o: [
  { l: 'Laden abfackeln', d: 'Angst, Spannung.', e: { r: 5, ten: 12, h: 10 }, ok: 'Der Laden brennt. Der Rauch riecht nach teuren Zigarren.' },
  { l: 'Überzeugen', d: 'Mit Geduld und Geld.', def: 1, e: { m: -3000, op: 4 }, ok: 'Ein Gespräch unter Kubanern. Der Besitzer zahlt – und schenkt der Reina eine Kiste Cohibas.' },
  { l: 'Laden kaufen', d: 'Teuer, sauber.', e: { m: -12000, r: 2 }, ok: 'Der Laden gehört jetzt den Cuervos. Der Besitzer zieht nach Miami.' }] },
 { t: 'Ausbau der Hacienda', icon: 'building', txt: '{C} will die {HQ} mit Mauern, Türmen und einem Hubschrauberlandeplatz ausbauen.', q: 'hq', o: [
  { l: 'Groß ausbauen', d: 'Sehr teuer, HQ steigt.', e: { m: -42000, hq: 'up', r: 4 }, ok: 'Weiße Mauern, Wachtürme, ein Helikopter im Hof. Die {HQ} ist eine Festung.' },
  { l: 'Nur Mauern', d: 'HQ repariert.', def: 1, e: { m: -10000, hq: 'fix' }, ok: 'Hohe Mauern mit Glasscherben obendrauf. Niemand kommt herein.' },
  { l: 'Sparen', d: 'Nichts tun.', e: {}, ok: 'Die Hacienda bleibt, wie sie ist.' }] },
 { t: 'Das U-Boot', icon: 'anchor', txt: 'Ein Narco-U-Boot aus Kolumbien soll vor der Küste auftauchen. {C} braucht Leute am Strand.', o: [
  { l: 'Ware übernehmen', d: 'Großer Gewinn, Risiko.', p: 0.65, e: { m: 42000, h: 8 }, ok: 'Im Morgengrauen taucht das U-Boot auf. Am Abend ist die Ware in der ganzen Stadt.', f: { h: 20, pk: 2, why: 'Küstenwache' }, no: 'Die Küstenwache wartet schon. Zwei Cuervos werden verhaftet.' },
  { l: 'Kleine Lieferung', d: 'Weniger Gewinn.', def: 1, e: { m: 15000, h: 4 }, ok: 'Ein paar Pakete, ein Schlauchboot. Läuft.' },
  { l: 'Ablehnen', d: 'Zu heiß.', e: {}, ok: 'Das U-Boot taucht woanders auf – bei den {R}.' }] },
 { t: 'Die Santera', icon: 'sparkles', txt: 'Eine Santera prophezeit der Reina Unheil durch {R}. {C} fragt, ob man vorbeugen soll.', o: [
  { l: 'Zuerst zuschlagen', d: 'Krieg gegen {R}.', e: { war: 1, why: 'Die Prophezeiung der Santera' }, ok: 'Die Cuervos schlagen zu, bevor das Schicksal es tut. Krieg.' },
  { l: 'Ritual bezahlen', d: 'Schutz der Geister.', def: 1, e: { m: -5000, loy: 6 }, ok: 'Hühnerblut und Rum. Die Geister sind besänftigt.' },
  { l: 'Ignorieren', d: 'Aberglaube.', e: { loy: -4 }, ok: 'Die Reina lacht. Die Jungs schauen nervös.' }] },
 { t: 'Die Hacienda brennt', icon: 'shield', txt: 'Krieg: {R} haben Molotowcocktails über die Mauer der {HQ} geworfen.', q: 'war', o: [
  { l: 'Gegenangriff', d: 'Sofort zurückschlagen.', p: 0.6, e: { rmem: -3, r: 6 }, ok: 'Noch in derselben Nacht brennen drei Häuser der {R}.', f: { mem: -2, hq: 'dmg' }, no: 'Der Gegenangriff läuft in einen Hinterhalt.' },
  { l: 'Löschen und verstärken', d: 'HQ repariert.', def: 1, e: { m: -12000, hq: 'fix' }, ok: 'Die Hacienda ist gerettet. Die Mauern sind jetzt doppelt so hoch.' },
  { l: 'Waffenstillstand', d: 'Vielleicht hören sie zu.', p: 0.5, e: { peace: 1, r: -3 }, ok: 'Ein Treffen in einer Kapelle. Der Krieg ist vorbei.', no: '{R} schicken nur noch mehr Brandsätze.' }] },
 { t: 'Exil der Reina', icon: 'flag', txt: 'Die {HQ} ist verloren. {C} schwört bei der Jungfrau von Cobre, sie zurückzuholen.', q: 'lost', o: [
  { l: 'Sicarios anheuern', d: 'Teuer, schlagkräftig.', def: 1, e: { m: -30000, mem: 4, w: 2 }, ok: 'Profikiller aus dem Süden landen in der Stadt. Die Besatzer werden nervös.' },
  { l: 'Besatzer vergiften', d: 'Lautlos.', p: 0.5, e: { rmem: -4, r: 5 }, ok: 'Die Köche der Hacienda waren nie Verräter. Vier Besatzer sterben.', f: { h: 15 }, no: 'Der Plan fliegt auf. Die Köche verschwinden.' },
  { l: 'Neue Hacienda', d: 'Neuanfang.', e: { m: -10000, ten: -12, r: -4 }, ok: 'Ein neues Haus, ein neuer Hof. Die alte Hacienda bleibt eine Wunde.' }] },
 { t: 'Rum aus Havanna', icon: 'wine', txt: 'Eine Ladung echter Rum aus Havanna ist angekommen. Unter den Flaschen liegt noch etwas anderes.', o: [
  { l: 'Alles verkaufen', d: 'Gewinn, Heat.', e: { m: 20000, h: 8 }, ok: 'Der Rum fließt in den Bars, das andere auf den Straßen.' },
  { l: 'Nur den Rum', d: 'Sauber.', def: 1, e: { m: 6000 }, ok: 'Ehrlicher Rum für ehrliche Leute. Das andere landet im Fluss.' },
  { l: 'Mit {R} handeln', d: 'Beziehung verbessert sich.', e: { m: 10000, op: 10 }, ok: 'Ein Geschäft unter Konkurrenten. Man stößt mit Rum an.' }] },
 { t: 'Der Telenovela-Star', icon: 'video', txt: 'Ein Telenovela-Star will die Rolle einer Kartellkönigin recherchieren – direkt bei der Reina.', o: [
  { l: 'Interview geben', d: 'Ruhm, etwas Heat.', e: { r: 6, h: 6 }, ok: 'Die Serie wird ein Hit. Jeder weiß, wer das Vorbild ist.' },
  { l: 'Gegen Geld beraten', d: 'Einnahmen.', def: 1, e: { m: 10000, r: 2 }, ok: 'Die Reina kassiert als „Beraterin“. Im Abspann steht ein falscher Name.' },
  { l: 'Ablehnen', d: 'Diskretion.', e: {}, ok: 'Die Reina will nicht ins Fernsehen. Zumindest noch nicht.' }] }
];
G['*'] = [
 { t: 'Kriegsrat', icon: 'swords', q: 'peace', boss: 1, txt: 'Im Hinterzimmer der {G} wird geflüstert: {C} will {R} den Krieg erklären, bevor sie zu stark werden. Alle schauen auf dich.', o: [
  { l: 'Krieg erklären', d: 'Offener Krieg {G} gegen {R}.', e: { war: 1, r: 4, why: 'Präventivschlag nach dem Kriegsrat' }, ok: 'Die {G} erklären {R} den Krieg. Die Straßen werden leer.' },
  { l: 'Nur Drohgebärden', d: 'Spannung steigt.', def: 1, e: { ten: 12, r: 2 }, ok: 'Ein brennendes Auto vor dem Treffpunkt der {R}. Eine Warnung – noch.' },
  { l: 'Kriegsrat auflösen', d: 'Frieden bleibt, Anführer wirkt weich.', e: { r: -3, loy: -5 }, ok: 'Kein Krieg. Ein paar junge Hitzköpfe murren laut.' }] },
 { t: 'Die Forderung', icon: 'triangle-alert', txt: '{R} stellen den {G} ein Ultimatum: 20.000 $ Schutzgeld, oder es knallt. {C} überbringt die Nachricht mit zitternden Händen.', o: [
  { l: 'Zahlen', d: 'Ruhe – aber vielleicht kommen sie wieder.', e: { m: -20000, rm: 20000, ten: -10, r: -5, chain: 'forderung2', cd: 6 }, ok: 'Die {G} zahlen. {R} lachen – und notieren sich, wie leicht das ging.' },
  { l: 'Ablehnen', d: 'Spannung steigt stark.', def: 1, e: { ten: 18, r: 3 }, ok: 'Die {G} schicken den Boten mit leeren Händen zurück. Die Antwort wird nicht lange auf sich warten lassen.' },
  { l: 'Gegenforderung', d: 'Krieg wird wahrscheinlich.', p: 0.4, e: { rm: -15000, m: 15000, r: 6 }, ok: 'Unglaublich: {R} knicken ein und zahlen selbst.', f: { war: 1, why: 'Ultimatum abgelehnt' }, no: '{R} reagieren mit Gewalt. Krieg.' }] },
 { t: 'Die zweite Forderung', icon: 'triangle-alert', id: 'forderung2', chain: 1, txt: '{R} sind zurück – und wollen diesmal das Doppelte von den {G}. Sie haben gelernt, dass Erpressung funktioniert.', o: [
  { l: 'Wieder zahlen', d: 'Teuer, Respekt sinkt stark.', e: { m: -40000, rm: 40000, r: -10 }, ok: 'Die {G} zahlen erneut. In der Unterwelt gelten sie jetzt als Melkkuh.' },
  { l: 'Jetzt reicht es', d: 'Krieg gegen {R}.', def: 1, e: { war: 2, r: 6, why: 'Zweite Schutzgeldforderung' }, ok: 'Genug ist genug. Die {G} ziehen in den Krieg.' },
  { l: 'Polizei einschalten', d: 'Ungewöhnlich – und riskant für den Ruf.', e: { h: -5, r: -8, rr: -5, ten: 10 }, ok: 'Eine Razzia trifft {R}. Aber die Straße flüstert: Die {G} reden mit Bullen.' }] },
 { t: 'Friedensangebot', icon: 'handshake', q: 'war', txt: 'Mitten im Krieg schicken {R} einen Unterhändler zu den {G}: Waffenstillstand gegen Gebietstausch.', o: [
  { l: 'Annehmen', d: 'Krieg endet.', def: 1, e: { peace: 1, ten: -15 }, ok: 'Händedruck auf neutralem Boden. Die Waffen schweigen.' },
  { l: 'Mehr verlangen', d: 'Glückssache.', p: 0.45, e: { peace: 1, rm: -15000, m: 15000, r: 5 }, ok: '{R} zahlen für den Frieden. Die {G} gehen als Sieger vom Tisch.', f: { ten: 10 }, no: 'Der Unterhändler steht auf und geht. Der Krieg geht weiter.' },
  { l: 'Unterhändler zurückschicken', d: 'Der Krieg geht weiter.', e: { r: 3, ten: 8 }, ok: 'Der Unterhändler kehrt mit einer Antwort zurück: einer Patronenhülse.' }] },
 { t: 'Razzia angekündigt', icon: 'siren', txt: 'Ein Informant warnt die {G}: Morgen früh kommt eine Großrazzia. {C} fragt, was mit den Waffen und dem Geld passieren soll.', o: [
  { l: 'Alles wegschaffen', d: 'Kostet, schützt.', def: 1, e: { m: -6000, h: -10 }, ok: 'Um sechs Uhr finden die Beamten nur leere Räume und kalten Kaffee.' },
  { l: 'Razzia zu {R} umleiten', d: 'Falscher Tipp an die Polizei.', p: 0.55, e: { h: -6, rm: -15000, rr: -4, ten: 8 }, ok: 'Die Beamten stürmen stattdessen das Lager der {R}.', f: { h: 15, w: -3 }, no: 'Der falsche Tipp fliegt auf. Die Razzia trifft die {G} doppelt hart.' },
  { l: 'Nichts tun', d: 'Hoffen.', e: { h: 10, w: -3, m: -10000 }, ok: 'Die Razzia trifft hart: Waffen und Bargeld werden beschlagnahmt.' }] },
 { t: 'Ausbruch aus dem Knast', icon: 'key', q: 'jail', txt: '{C} sitzt im Knast. Ein Wärter bietet an, die Zellentür nachts offen zu lassen – gegen Bares.', o: [
  { l: 'Wärter bezahlen', d: 'Ausbruch – aber Fahndung.', p: 0.7, e: { m: -15000, free: 1, h: 12, r: 4 }, ok: '{C} ist draußen. Die Fahndungsplakate hängen schon an jeder Ecke.', f: { m: -15000, h: 6 }, no: 'Der Wärter kassiert und verrät alles. Der Ausbruch scheitert.' },
  { l: 'Gewaltsamer Ausbruch', d: 'Spektakulär und gefährlich.', p: 0.5, e: { free: 1, h: 20, r: 8, mem: -1 }, ok: 'Ein Lastwagen durch die Mauer, eine Leiter, ein Motorrad. {C} ist frei.', f: { h: 15, mem: -2 }, no: 'Der Ausbruch endet in einem Feuergefecht. Zwei Leute der {G} sterben.' },
  { l: 'Anwalt statt Abenteuer', d: 'Sicher, langsam.', def: 1, e: { m: -5000, loy: 4 }, ok: 'Ein teurer Anwalt kümmert sich. {C} weiß, dass die {G} ihn nicht vergessen.' }] },
 { t: 'Name in der Zeitung', icon: 'newspaper', txt: 'Die {G} sind seit Wochen aus den Schlagzeilen verschwunden. {C} meint: „Wer nicht gefürchtet wird, wird vergessen.“', o: [
  { l: 'Spektakulärer Auftritt', d: 'Respekt steigt, Heat auch.', e: { r: 8, h: 12 }, ok: 'Ein Konvoi aus zwanzig Wagen mit Gangfarben fährt durch die Innenstadt. Titelseite.' },
  { l: 'Spenden statt Schüsse', d: 'Respekt mit Wohltätigkeit.', def: 1, e: { m: -10000, r: 4, h: -4 }, ok: 'Ein neuer Basketballplatz mit dem Wappen der {G}. Die Leute reden.' },
  { l: 'Unter dem Radar bleiben', d: 'Heat sinkt.', e: { h: -6, r: -2 }, ok: 'Die {G} bleiben leise. Geld riecht nicht nach Schlagzeilen.' }] },
 { t: 'Der Spitzel', icon: 'eye', txt: '{C} glaubt, in den eigenen Reihen der {G} arbeite ein Spitzel für {R}. Beweise gibt es keine.', o: [
  { l: 'Falle stellen', d: 'Glückssache.', p: 0.6, e: { loy: 6, ten: 8, rr: -3, chain: 'spitzel2', cd: 4, gut: 1 }, ok: 'Eine falsche Information, eine Reaktion bei den {R}. Der Spitzel ist enttarnt.', f: { loy: -6 }, no: 'Die Falle schnappt nicht zu. Misstrauen frisst die Gang.' },
  { l: 'Alle durchleuchten', d: 'Paranoia, Austritte.', e: { mem: -1, loy: -4, h: -3 }, ok: 'Verhöre, Handykontrollen, Drohungen. Einer verlässt die {G} freiwillig.' },
  { l: 'Ignorieren', d: 'Abwarten.', def: 1, e: { rr: 2 }, ok: 'Die {R} wissen weiter erstaunlich gut Bescheid.' }] },
 { t: 'Was tun mit dem Spitzel?', icon: 'eye', id: 'spitzel2', chain: 1, txt: 'Der Spitzel der {R} ist gefasst und sitzt gefesselt im Keller der {G}. {C} wartet auf deine Anweisung.', o: [
  { l: 'Als Doppelagent nutzen', d: 'Falsche Infos an {R}.', def: 1, e: { rr: -5, rm: -10000, ten: 4 }, ok: 'Der Spitzel funkt jetzt Lügen zu den {R}. Sie laufen ins Leere.' },
  { l: 'An {R} zurückschicken', d: 'Eine Botschaft.', e: { ten: 15, r: 5, h: 6 }, ok: 'Der Spitzel landet in einem Kofferraum vor dem Hauptquartier der {R}. Lebend – knapp.' },
  { l: 'Laufen lassen', d: 'Gnade.', e: { r: -3, op: 6 }, ok: 'Er verschwindet aus der Stadt. Die {R} schulden den {G} nun etwas – oder auch nicht.' }] },
 { t: 'Verstärkung von außerhalb', icon: 'users', txt: 'Ein Clan aus einer anderen Stadt bietet den {G} zehn Mann an – gegen eine Beteiligung am Revier.', o: [
  { l: 'Annehmen', d: 'Mehr Leute, Kosten.', e: { mem: 4, m: -15000, loy: -4 }, ok: 'Fremde Gesichter in den Straßen. Die {G} sind stärker – aber nicht alle mögen die Neuen.' },
  { l: 'Nur drei Mann', d: 'Ein Kompromiss.', def: 1, e: { mem: 1, m: -5000 }, ok: 'Drei erfahrene Leute stoßen zu den {G}.' },
  { l: 'Ablehnen', d: 'Unabhängigkeit.', e: { r: 2 }, ok: 'Die {G} brauchen niemanden. Sagen sie.' }] },
 { t: 'Verhör beim Kommissar', icon: 'siren', txt: 'Die Polizei hat {C} zum Verhör geladen. Man bietet einen Deal an: Strafnachlass gegen Namen von {R}.', o: [
  { l: 'Über {R} singen lassen', d: 'Polizei geht auf {R} los.', e: { rr: -6, rm: -15000, h: -6, ten: 10 }, ok: '{C} redet über {R}, nicht über die {G}. Die Polizei hat neue Ziele.' },
  { l: 'Schweigen', d: 'Ehre, Risiko.', def: 1, p: 0.7, e: { loy: 8, r: 2 }, ok: '{C} schweigt drei Stunden lang. Die Polizei lässt ihn gehen.', f: { jail: 8, jw: 'Beugehaft' }, no: 'Die Polizei behält ihn in Beugehaft.' },
  { l: 'Anwalt schicken', d: 'Teuer, sicher.', e: { m: -6000 }, ok: 'Der Anwalt beendet das Verhör nach zehn Minuten.' }] },
 { t: 'Ein Bündnis?', icon: 'handshake', q: 'peace', txt: 'Ein Gesandter von {R} schlägt den {G} eine geheime Zusammenarbeit vor – gegen einen gemeinsamen Feind.', o: [
  { l: 'Zusammenarbeiten', d: 'Beziehung verbessert sich deutlich.', def: 1, e: { op: 20, ten: -15 }, ok: 'Zwei Gangs, ein Plan. Die Stadt weiß noch nichts davon.' },
  { l: 'Hinhalten', d: 'Infos sammeln.', e: { op: 5 }, ok: 'Die {G} sagen weder Ja noch Nein und hören genau zu.' },
  { l: 'Angebot öffentlich machen', d: 'Demütigung für {R}.', e: { r: 4, rr: -5, ten: 12 }, ok: 'Die ganze Unterwelt lacht über das „verzweifelte Angebot“ der {R}.' }] }
];
/* ---- v0.7: Luxus, Raub, Tribut & Schätze – neue Entscheidungen. Effekte: lux (Luxusgut für {C}, Preisgrenze), tres (Schatz kaufen), steal (Schatz von {R} rauben), back (eigenen Schatz zurückholen), rob (Mitglied von {R} ausrauben), trib (Frieden mit Tribut kaufen), gv (Groll-Art) ---- */
const A7 = (k, arr) => { G[k] = (G[k] || []).concat(arr); };
A7('Block 404', [
 { id: 'b404_sneaker', t: 'Der Sneaker-Laster', icon: 'package', txt: '{C} hat einen Tipp: Ein Laster voller limitierter Sneaker parkt heute Nacht vor einem Laden der {R}. Drei Minuten Arbeit, ein Vermögen auf dem Schwarzmarkt.', o: [
  { l: 'Laster ausräumen', d: 'Geld und Respekt, die {R} kochen.', p: 0.75, e: { m: 26000, r: 3, crep: 10, ten: 10, op: -12, gv: 'raub' }, ok: 'Der Laster ist leer, bevor der Fahrer seine Kippe aufgeraucht hat. Halb {Q} trägt neue Schuhe.', f: { h: 10, ten: 6 }, no: 'Eine Alarmanlage heult los. {C} rennt mit einem einzigen Karton davon.' },
  { l: 'Den {R} den Tipp verkaufen', d: 'Kleines Geld, bessere Beziehung.', e: { m: 6000, op: 10 }, ok: 'Die {R} zahlen für die Warnung und merken sich, wer sie gewarnt hat.' },
  { l: 'Finger weg', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Laster fährt weiter. {C} murmelt etwas von „verpasster Chance“.' }] },
 { id: 'b404_kette', t: 'Kette für den Block', icon: 'gem', txt: '{C} hat sich im Block einen Namen gemacht. Die Crew will {C} eine richtige Kette schenken – damit jeder sieht, wer hier aufsteigt.', o: [
  { l: 'Dicke Goldkette', d: 'Teuer, Loyalität und Respekt.', e: { m: -14000, lux: 16000, loy: 10, crep: 6 }, ok: 'Die Kette glänzt bis in den 14. Stock. {C} trägt sie selbst beim Schlafen.' },
  { l: 'Nur ein Händedruck', d: 'Spart Geld.', def: 1, e: { loy: -4 }, ok: '{C} nickt. Aber man sieht, dass mehr erwartet wurde.' }] }]);
A7('Kings', [
 { id: 'kings_kroenung', t: 'Jahrestag auf dem Hügel', icon: 'crown', q: 'hq', txt: 'Zum Jahrestag wollen die {G} eine Krönungsfeier im {HQ} ausrichten: Champagner, Thron, Gästeliste. Die {R} wurden demonstrativ nicht eingeladen.', o: [
  { l: 'Pompös feiern', d: 'Respekt, Beleidigung für {R}.', e: { m: -30000, r: 8, loy: 6, ten: 8, gv: 'beleid' }, ok: 'Die Fotos der Feier gehen durch die Stadt. Die {R} sehen sich jedes einzelne an.' },
  { l: 'Die {R} doch einladen', d: 'Entspannung.', e: { m: -20000, r: 3, op: 14, ten: -8 }, ok: 'Die {R} kommen, trinken und gehen pünktlich. Ein kühler, aber ehrlicher Abend.' },
  { l: 'Absagen', d: 'Spart Geld, kostet Ansehen.', def: 1, e: { r: -2 }, ok: 'Keine Krone dieses Jahr. Auf dem Hügel wird getuschelt.' }] },
 { id: 'kings_krone_zurueck', t: 'Die Krone muss heim', icon: 'crown', need: 'lost', boss: 1, txt: '{C} kann nicht schlafen: Ein Schatz der {G} steht als Trophäe bei den {R}. Ein Einbruchsteam steht bereit.', o: [
  { l: 'Zurückholen', d: 'Rückholaktion – riskant.', e: { back: 1 }, ok: 'Das Team ist unterwegs. Heute Nacht entscheidet sich die Ehre der {G}.' },
  { l: 'Zurückkaufen', d: 'Teuer, aber friedlich.', e: { m: -45000, back: 2, op: 8 }, ok: 'Ein Notar übergibt einen Koffer. Am Morgen ist der Schatz zurück.' },
  { l: 'Abwarten', d: 'Die Schmach bleibt.', def: 1, e: { r: -3 }, ok: 'Der leere Sockel im Thronsaal erinnert jeden Tag an die Niederlage.' }] }]);
A7('Bluthände', [
 { id: 'bh_pfand', t: 'Pfand aus Blut', icon: 'axe', txt: 'Ein Handlanger der {R} schuldet den {G} Geld und hat nur seinen Wagen als Pfand. {C} will die Sache „auf Bluthände-Art“ regeln.', o: [
  { l: 'Wagen nehmen', d: '{C} bekommt ein Auto, Groll wegen Schulden.', e: { lux: 45000, crep: 6, ten: 8, op: -8, gv: 'schuld' }, ok: '{C} fährt mit dem Wagen vom Hof. Der Besitzer schaut zu und schweigt.' },
  { l: 'Ein Finger als Mahnung', d: 'Furcht, viel Groll.', e: { r: 5, h: 8, ten: 14, op: -18, gv: 'schuld' }, ok: 'Die Botschaft kommt an. Die {R} nennen die {G} seitdem nur noch „Schlachter“.' },
  { l: 'Stundung gewähren', d: 'Bessere Beziehung.', def: 1, e: { op: 8, ten: -4 }, ok: 'Noch zwei Wochen. Der Mann bedankt sich zu oft.' }] },
 { id: 'bh_beil', t: 'Das Beil wird gezogen', icon: 'axe', q: 'war', txt: 'Der Krieg gegen {R} läuft. {C} will das Schlachtbeil von der Wand nehmen – das ist bei den {G} ein heiliger Moment.', o: [
  { l: 'Das Beil nehmen', d: 'Moral und Kampfkraft steigen.', e: { loy: 12, r: 4, w: 3, ten: 6 }, ok: 'Die Glocke läutet. Jedes Mitglied der {G} weiß, was das heißt.' },
  { l: 'Tribut anbieten', d: 'Frieden – um jeden Preis.', e: { trib: 1 }, ok: 'Ein Bote bringt das Angebot zu den {R}. Die {G} beißen die Zähne zusammen.' },
  { l: 'Weitermachen wie bisher', d: 'Nichts ändert sich.', def: 1, e: {}, ok: 'Das Beil bleibt hängen. Noch.' }] }]);
A7('VIP Syndicate', [
 { id: 'vip_yacht', t: 'Champagner-Yacht', icon: 'ship', txt: 'Ein Werftbesitzer bietet den {G} eine Yacht mit Champagnerbrunnen an – „für Ihre ganz besonderen Gäste“. {C} ist begeistert.', o: [
  { l: 'Die Yacht kaufen', d: 'Ein neuer Gang-Schatz (falls noch frei).', e: { tres: 1, r: 4 }, ok: 'Die erste Party an Bord endet um sieben Uhr früh. Selbst der Bürgermeister war da.' },
  { l: 'Nur chartern', d: 'Einmal Glanz, wenig Kosten.', def: 1, e: { m: -12000, r: 3, crep: 4 }, ok: 'Eine Nacht auf dem Wasser, tausend Fotos. Danach geht die Yacht zurück.' },
  { l: 'Ablehnen', d: 'Spart Geld.', e: {}, ok: 'Der Werftbesitzer ruft die {R} an.' }] },
 { id: 'vip_liste', t: 'Nicht auf der Liste', icon: 'list', txt: 'Die {R} wollen in den wichtigsten Club der Neon-Meile. {C} am Einlass fragt, ob sie rein dürfen.', o: [
  { l: 'Vor der Tür stehen lassen', d: 'Beleidigung, Respekt für die {G}.', e: { r: 3, ten: 10, op: -12, gv: 'beleid' }, ok: '„Heute nur Stammgäste.“ Die {R} stehen eine Stunde im grellen Neonlicht vor der Tür – und gehen.' },
  { l: 'VIP-Tisch geben', d: 'Bessere Beziehung, Geld.', def: 1, e: { m: 9000, op: 10 }, ok: 'Die {R} zahlen eine Flasche nach der anderen. Man trennt sich als Freunde.' }] }]);
A7('Docker', [
 { id: 'dock_container', t: 'Der falsche Container', icon: 'package', txt: 'Am Terminal steht ein Container der {R} – falsch etikettiert, unbewacht. {C} schwört, darin seien Luxusuhren.', o: [
  { l: 'Container umleiten', d: 'Beute für {C}, Groll bei {R}.', p: 0.7, e: { m: 20000, lux: 25000, crep: 6, ten: 10, op: -12, gv: 'deal' }, ok: 'Der Container verschwindet im Labyrinth des Hafens. Drin: tatsächlich Uhren.', f: { h: 8 }, no: 'Der Zoll ist schneller. Der Container wird beschlagnahmt.' },
  { l: 'Zurückgeben gegen Finderlohn', d: 'Geld und Freundschaft.', def: 1, e: { m: 8000, op: 12 }, ok: 'Die {R} zahlen und schicken eine Kiste Rum.' }] },
 { id: 'dock_anker', t: 'Der Anker wackelt', icon: 'anchor', need: 'rtres', txt: '{C} hat gehört, dass die {R} ihren Gang-Schatz nur schlecht bewachen. Die Docker kennen jede Lücke im Zaun.', o: [
  { l: 'Den Schatz holen', d: 'Schatzraub – Krieg möglich.', e: { steal: 1 }, ok: 'Das Team geht rein. Heute Nacht schreibt der Hafen Geschichte – so oder so.' },
  { l: 'Nur auskundschaften', d: 'Infos, kein Risiko.', def: 1, e: { crep: 3 }, ok: '{C} kommt mit Fotos und Lageplänen zurück.' }] }]);
A7('Drachen', [
 { id: 'dra_mahjong', t: 'Mahjong um den Jadedrachen', icon: 'dice-5', txt: 'Ein Bezirkschef der {R} fordert die {G} zu einer Mahjong-Partie heraus. Einsatz: 50.000 $ – und die Ehre.', o: [
  { l: 'Annehmen', d: 'Münzwurf: Gewinn oder Verlust.', p: 0.5, e: { m: 50000, r: 5, crep: 8 }, ok: '{C} legt das letzte Steinchen. Der Bezirkschef der {R} wird kreidebleich.', f: { m: -50000, r: -3, ten: 6, gv: 'deal' }, no: '{C} verliert. Am Tisch wird nicht gelacht – aber später, auf der Straße.' },
  { l: 'Die Partie manipulieren', d: 'Sicherer Gewinn, Groll falls bemerkt.', p: 0.8, e: { m: 50000, r: 2 }, ok: 'Ein gezinkter Stein, ein zufriedener Abend.', f: { r: -6, ten: 18, op: -25, gv: 'beleid' }, no: 'Der Betrug fliegt auf. Die {R} werfen den Tisch um.' },
  { l: 'Höflich ablehnen', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Die {G} schicken Tee statt einer Antwort.' }] },
 { id: 'dra_neujahr', t: 'Neujahrsgeschenk', icon: 'gift', txt: 'Zum Neujahrsfest erwartet die Tradition ein Geschenk an die {R}. {C} fragt, wie großzügig die {G} sein wollen.', o: [
  { l: 'Ein Kunstwerk schenken', d: 'Teuer, Beziehung deutlich besser.', e: { m: -25000, op: 22, ten: -12 }, ok: 'Ein Rollbild aus der Ming-Zeit. Die {R} verneigen sich tief.' },
  { l: 'Roter Umschlag', d: 'Üblich, freundlich.', def: 1, e: { m: -5000, op: 8 }, ok: 'Glück im neuen Jahr – auf beiden Seiten.' },
  { l: 'Nichts schicken', d: 'Eine Beleidigung.', e: { ten: 8, op: -10, gv: 'beleid' }, ok: 'Die {R} warten vergeblich. Sie werden es nicht vergessen.' }] }]);
A7('Schatten Bande', [
 { id: 'sb_notiz', t: 'Seiten aus dem Notizbuch', icon: 'book-open', txt: '{C} hat im schwarzen Notizbuch eine Seite über die {R} gefunden: eine Affäre ihres Anführers. Damit lässt sich viel anfangen.', o: [
  { l: 'Erpressen', d: 'Geld, Groll wegen Familie.', e: { m: 30000, ten: 12, op: -15, gv: 'familie' }, ok: 'Ein Umschlag wechselt den Besitzer. Die {R} zahlen – und hassen.' },
  { l: 'Öffentlich machen', d: 'Die {R} verlieren Ansehen.', e: { rr: -8, ten: 16, op: -25, gv: 'familie' }, ok: 'Die Fotos hängen am Morgen an jeder Laterne der Altstadt.' },
  { l: 'Seite verbrennen', d: 'Ehre unter Dieben.', def: 1, e: { loy: 4 }, ok: 'Die Asche weht über die Dächer. Manche Geheimnisse sind zu gefährlich.' }] },
 { id: 'sb_schluessel', t: 'Der Generalschlüssel', icon: 'key', need: 'rtres', txt: 'Mit dem Generalschlüssel der Altstadt kommt {C} angeblich überall hinein – auch in das Versteck, in dem die {R} ihren Schatz aufbewahren.', o: [
  { l: 'Einsteigen', d: 'Schatzraub.', e: { steal: 1 }, ok: 'Ein leises Klicken. {C} verschwindet im Dunkeln.' },
  { l: 'Den Schlüssel verleihen', d: 'Geld von einem Dritten.', e: { m: 15000 }, ok: 'Jemand anderes wird heute Nacht reich. Oder tot.' },
  { l: 'Liegen lassen', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Schlüssel bleibt in der Schublade.' }] }]);
A7('Capital Crime', [
 { id: 'cc_kredit', t: 'Ein Kredit für die Konkurrenz', icon: 'banknote', txt: 'Die {R} brauchen dringend Geld und fragen bei den {G} an: 60.000 $, Rückzahlung in vier Wochen, „plus Zinsen nach Ihrem Geschmack“.', o: [
  { l: 'Zu Wucherzinsen leihen', d: 'Viel Geld später – oder Schuldenstreit.', p: 0.6, e: { m: 40000, op: -6 }, ok: 'Die {R} zahlen pünktlich zurück, mit Zinsen, die selbst Banker erröten lassen.', f: { m: -60000, ten: 15, op: -20, gv: 'schuld' }, no: 'Die {R} zahlen nicht. „Später.“ Capital Crime vergisst keine offene Rechnung.' },
  { l: 'Fair leihen', d: 'Bessere Beziehung.', e: { op: 15, ten: -6 }, ok: 'Die {R} bedanken sich und schulden den {G} einen Gefallen.' },
  { l: 'Ablehnen', d: 'Nichts passiert.', def: 1, e: { op: -4 }, ok: '„Kein Kredit ohne Sicherheiten.“ Die {R} gehen leer aus.' }] },
 { id: 'cc_uhr', t: 'Die Uhr des Vorstands', icon: 'clock', txt: '{C} hat einen Bonus verdient. Im Finanzviertel heißt das: eine Uhr, die mehr kostet als ein Auto.', o: [
  { l: 'Diamant-Uhr schenken', d: 'Loyalität, Respekt.', e: { m: -38000, lux: 40000, loy: 12, crep: 6 }, ok: '{C} zeigt die Uhr bei jedem Meeting. Die Juniors arbeiten härter.' },
  { l: 'Aktienpaket statt Uhr', d: 'Billiger, weniger Glanz.', def: 1, e: { m: -8000, loy: 4 }, ok: 'Ein Umschlag mit Papieren. {C} lächelt höflich.' }] }]);
A7('Gleiswölfe', [
 { id: 'gw_zug', t: 'Der Nachtzug', icon: 'train-front', txt: 'Im Nachtzug reist ein Kurier der {R} mit einem Koffer voller Schmuck. Die {G} kennen jede Weiche zwischen hier und der Grenze.', o: [
  { l: 'Zug anhalten und ausrauben', d: 'Beute, Groll wegen Raub.', p: 0.7, e: { rob: 1, m: 15000, crep: 8, h: 8, ten: 10, gv: 'raub' }, ok: 'Notbremse auf freier Strecke. Drei Minuten später ist der Koffer weg.', f: { h: 14, jail: 30, jw: 'Zugüberfall' }, no: 'Bundespolizei im Speisewagen. {C} wird festgenommen.' },
  { l: 'Den Kurier nur verfolgen', d: 'Infos.', def: 1, e: { crep: 2 }, ok: '{C} weiß jetzt, wohin der Schmuck geht.' }] },
 { id: 'gw_rennen', t: 'Der Sportwagen auf dem Autozug', icon: 'car', txt: 'Auf dem Autozug am Güterbahnhof steht ein frisch verladener Sportwagen der {R}. {C} kennt den Rangierer.', o: [ /* Update 2 (Punkt 12): statt Pink-Slip-Rennen; id bleibt für alte Spielstände */
  { l: 'Wagen vom Zug holen', d: '{C} holt sich ein Auto – oder blamiert sich.', p: 0.55, e: { lux: 70000, crep: 10, r: 2 }, ok: '{C} rollt den Wagen nachts über die Rampe und ist weg, bevor der Zug anfährt.', f: { r: -3, ten: 8, gv: 'raub' }, no: 'Der Rangierer bekommt kalte Füße. {C} steht mit dem Schlüssel vor einem leeren Gleis.' },
  { l: 'Frachtbrief fälschen', d: 'Sicherer, aber Groll falls bemerkt.', p: 0.6, e: { lux: 70000, crep: 4 }, ok: 'Ein Umschlag für den Rangierer, ein neuer Frachtbrief. Der Wagen gehört jetzt den {G}.', f: { ten: 18, op: -22, gv: 'raub' }, no: 'Die {R} finden den gefälschten Frachtbrief. Das gibt Ärger.' },
  { l: 'Finger weg', d: 'Nichts passiert.', def: 1, e: { r: -1 }, ok: 'Der Zug fährt ab. Die {R} winken höhnisch vom Bahnsteig.' }] }]);
A7('Saints', [
 { id: 'sa_strandparty', t: 'Die Frau am Pier', icon: 'heart', txt: '{C} hat sich in die Schwester eines Bezirkschefs der {R} verliebt. Die beiden wollen am Pier heiraten.', o: [
  { l: 'Hochzeit segnen', d: 'Beziehung besser – oder Familienstreit.', p: 0.6, e: { op: 18, ten: -10, loy: 6 }, ok: 'Die Saints und die {R} tanzen gemeinsam am Strand. Selbst der Pfarrer lacht.', f: { ten: 16, op: -20, gv: 'familie' }, no: 'Die Familie der Braut taucht mit Baseballschlägern auf. Die Hochzeit endet im Sand.' },
  { l: 'Verbieten', d: '{C} wird untreu.', def: 1, e: { loy: -12 }, ok: '{C} gehorcht. Aber nachts sitzt {C} allein am Pier.' }] },
 { id: 'sa_surf', t: 'Das goldene Surfbrett', icon: 'waves', need: 'lost', boss: 1, txt: 'Ein Schatz der {G} hängt jetzt bei den {R} an der Wand. Die Promenade lacht hinter vorgehaltener Hand.', o: [
  { l: 'Holen wir es zurück', d: 'Rückholaktion.', e: { back: 1 }, ok: 'Vier Saints, ein Boot, eine mondlose Nacht.' },
  { l: 'Ein Kopfgeld auf den Dieb', d: 'Teuer, Groll.', e: { m: -20000, ten: 10, gv: 'schatz' }, ok: 'Ab heute will jeder Glücksritter der Stadt den Dieb finden.' },
  { l: 'Ignorieren', d: 'Ansehen sinkt.', def: 1, e: { r: -3 }, ok: 'Die Saints tun so, als wäre nichts. Niemand glaubt es.' }] }]);
A7('Zaren', [
 { id: 'za_faberge', t: 'Das Fabergé-Ei', icon: 'diamond', txt: 'Ein Kunsthändler aus Genf bietet den {G} ein Fabergé-Ei an – Herkunft „kompliziert“. {C} sagt: Ein Zar ohne Ei ist kein Zar.', o: [
  { l: 'Kaufen', d: 'Neuer Gang-Schatz (falls frei).', e: { tres: 1, r: 4, loy: 4 }, ok: 'Das Ei steht jetzt hinter Panzerglas in der Banja. Die Bratwa trinkt auf den Großvater.' },
  { l: 'Den {R} wegschnappen', d: 'Die {R} wollten es auch.', e: { tres: 1, ten: 10, op: -12, gv: 'auktion' }, ok: 'Die {G} überbieten die {R} im letzten Moment. Das gibt böses Blut.' },
  { l: 'Ablehnen', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Händler zieht weiter. Vielleicht zu den {R}.' }] },
 { id: 'za_tribut', t: 'Tribut an die Bratwa', icon: 'coins', q: 'war', txt: 'Der Krieg mit {R} frisst die Kasse auf. {C} schlägt vor, um Frieden zu bitten – mit einem Geschenk, das die {R} nicht ablehnen können.', o: [
  { l: 'Tribut zahlen', d: 'Frieden, aber Gesichtsverlust.', e: { trib: 1, r: -3 }, ok: 'Ein Samowar voller Geld wechselt den Besitzer. Die Waffen schweigen.' },
  { l: 'Weiterkämpfen', d: 'Ehre über alles.', def: 1, e: { loy: 4 }, ok: '„Ein Zar verhandelt nicht.“ Der Krieg geht weiter.' }] }]);
A7('Oni', [
 { id: 'oni_katana', t: 'Das gestohlene Schwert', icon: 'sword', need: 'rtres', txt: 'Die Oni wollen den {R} zeigen, wer in dieser Stadt die Ehre besitzt. {C} hat einen Plan, deren wertvollsten Schatz zu holen.', o: [
  { l: 'Den Schatz holen', d: 'Schatzraub.', e: { steal: 1 }, ok: 'Schwarze Kleidung, keine Worte. {C} geht.' },
  { l: 'Die {R} herausfordern', d: 'Ein Duell um die Ehre.', p: 0.5, e: { r: 6, crep: 12, ten: 6 }, ok: '{C} siegt im Duell im Morgengrauen. Die {R} verneigen sich widerwillig.', f: { r: -4, gv: 'beleid', ten: 8 }, no: '{C} verliert das Duell – und das Gesicht.' },
  { l: 'Geduld', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Bonsai wächst. Die Oni warten.' }] },
 { id: 'oni_tattoo', t: 'Das Ganzkörper-Tattoo', icon: 'pen-tool', txt: '{C} will sich den Oni-Dämon über den ganzen Rücken stechen lassen. Der Meister verlangt ein Jahr und ein kleines Vermögen.', o: [
  { l: 'Die Gang bezahlt', d: 'Loyalität und Respekt.', e: { m: -15000, loy: 14, crep: 8 }, ok: 'Ein Jahr Schmerz, ein Leben Zugehörigkeit.' },
  { l: 'Selbst zahlen lassen', d: 'Nichts passiert.', def: 1, e: { loy: -2 }, ok: '{C} spart. Der Dämon wird kleiner.' }] }]);
A7('Cuervos', [
 { id: 'cu_zigarren', t: 'Die Zigarrenkiste', icon: 'archive', txt: 'Ein Bezirkschef der {R} hat bei einem Pokerabend mit einer Zigarrenkiste der {G} geprahlt, die er „gefunden“ haben will. {C} ist außer sich.', o: [
  { l: 'Ihn auf der Straße ausrauben', d: 'Beute für {C}, Groll.', p: 0.7, e: { rob: 1, crep: 8, ten: 10, gv: 'raub' }, ok: 'Ein Motorrad, ein Griff, weg ist der Bezirkschef – und sein Schmuck.', f: { h: 6, ten: 6 }, no: 'Der Bezirkschef hat Leibwächter. {C} muss fliehen.' },
  { l: 'Zurückfordern', d: 'Diplomatisch.', def: 1, e: { op: -4, ten: 4 }, ok: 'Die {R} lachen. Aber sie wissen jetzt, dass die {G} zuhören.' }] },
 { id: 'cu_hacienda', t: 'Namenstag des Gründers', icon: 'party-popper', txt: 'Die {G} feiern den Namenstag des Gründers. {C} will die {R} einladen – oder sie mit einer Mariachi-Band verspotten.', o: [
  { l: 'Einladen', d: 'Beziehung besser.', e: { m: -10000, op: 16, ten: -8 }, ok: 'Tequila verbindet. Die {R} tanzen bis zum Morgen.' },
  { l: 'Spottlied singen lassen', d: 'Respekt, Beleidigung.', e: { r: 3, ten: 10, op: -14, gv: 'beleid' }, ok: 'Das Lied über die {R} wird zum Hit in Klein-Havanna.' },
  { l: 'Nur für die Familie', d: 'Loyalität.', def: 1, e: { loy: 6 }, ok: 'Ein stiller Abend unter Raben.' }] }]);
A7('*', [
 { id: 'all_raub', t: 'Die Golduhr im Café', icon: 'clock', txt: '{C} sitzt im Café und sieht am Nebentisch einen Handlanger der {R} – mit einer Uhr, die mehr wert ist als das Café.', o: [
  { l: 'Ausrauben', d: '{C} trägt danach die Beute, Groll wegen Raub.', p: 0.75, e: { rob: 1, crep: 6, ten: 8, gv: 'raub' }, ok: 'Ein schneller Griff, ein Messer unterm Tisch. Die Uhr wechselt den Besitzer.', f: { h: 6, jail: 10, jw: 'Raub' }, no: 'Zwei Polizisten in Zivil am Tresen. {C} wird abgeführt.' },
  { l: 'Nur provozieren', d: 'Beleidigung.', e: { ten: 4, gv: 'beleid' }, ok: '„Schöne Uhr. Wäre schade drum.“ Der Handlanger zahlt hastig.' },
  { l: 'In Ruhe Kaffee trinken', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Kaffee ist gut. Die Uhr auch.' }] },
 { id: 'all_beute', t: 'Beute zur Schau', icon: 'gem', need: 'loot', txt: '{C} trägt die geraubte Beute offen durch das Revier der {R}. Die Crew findet das großartig – die {R} weniger.', o: [
  { l: 'Weiter protzen', d: 'Respekt, Groll.', e: { crep: 8, r: 2, ten: 8, gv: 'raub' }, ok: '{C} posiert mit der Beute auf jedem Foto. Die {R} zählen mit.' },
  { l: 'Beute verhökern', d: 'Geld, Ruhe.', def: 1, e: { m: 12000, fence: 1 }, ok: 'Ein Hehler im Bahnhofsviertel zahlt bar. Die Beute ist weg.' },
  { l: 'Den {R} zurückgeben', d: 'Entspannung.', e: { op: 14, ten: -10, fence: 2 }, ok: 'Ein Paket vor der Tür der {R}. Mit Schleife.' }] },
 { id: 'all_tribut', t: 'Frieden kaufen?', icon: 'coins', q: 'war', txt: 'Der Krieg gegen {R} läuft schlecht. {C} schlägt vor, Tribut zu zahlen – Geld, ein Luxusstück des Anführers oder sogar ein Block.', o: [
  { l: 'Tribut anbieten', d: 'Kriegsende, Verlust nach Wahl der {R}.', e: { trib: 1 }, ok: 'Ein Unterhändler fährt zu den {R}. Die Bedingungen sind hart, aber es wird nicht mehr geschossen.' },
  { l: 'Durchhalten', d: 'Der Krieg geht weiter.', def: 1, e: { loy: 3 }, ok: 'Die {G} graben sich ein.' }] },
 { id: 'all_auktion', t: 'Ein Platz in der Nachtauktion', icon: 'gavel', txt: 'Der Auktionator im Pfandhaus bietet den {G} einen Vorab-Blick auf das nächste Los an – gegen einen „Beratungsaufschlag“.', o: [
  { l: 'Vorab kaufen', d: 'Luxusgut für {C}, die {R} gehen leer aus.', e: { m: -30000, lux: 120000, crep: 6, ten: 6, gv: 'auktion' }, ok: 'Das Stück wechselt im Hinterzimmer den Besitzer. Die {R} erfahren es aus der Zeitung.' },
  { l: 'Den Auktionator auffliegen lassen', d: 'Ansehen, kein Luxus.', e: { r: 3, h: -4 }, ok: 'Der Auktionator ist eine Woche lang „krank“.' },
  { l: 'Nicht interessiert', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Die {G} warten auf die offene Auktion.' }] },
 { id: 'all_tochter', t: 'Die Tochter des Anführers', icon: 'heart-crack', txt: 'Ein Handlanger der {R} wurde mit der Tochter der Führung der {G} gesehen. {C} will wissen, was zu tun ist.', o: [
  { l: 'Den Handlanger „besuchen“', d: 'Familienehre, Groll.', e: { r: 3, ten: 12, op: -15, gv: 'familie' }, ok: 'Der Handlanger hat jetzt einen Gips und eine neue Telefonnummer.' },
  { l: 'Hochzeit anbieten', d: 'Bündnis-Chance.', p: 0.5, e: { op: 22, ten: -12 }, ok: 'Die beiden Familien sitzen an einem Tisch. Unglaublich, aber wahr.', f: { ten: 10, gv: 'familie' }, no: 'Die {R} lachen über das Angebot. Eine Beleidigung.' },
  { l: 'Wegsehen', d: 'Nichts passiert.', def: 1, e: { loy: -3 }, ok: 'Liebe ist Liebe. Die Crew tuschelt.' }] },
 { id: 'all_spitzel', t: 'Der Mann mit zwei Handys', icon: 'smartphone', txt: '{C} glaubt, dass ein neuer Rekrut für die {R} spioniert. Er hat zwei Handys und stellt zu viele Fragen.', o: [
  { l: 'Verhören', d: 'Klarheit, Groll falls er Spitzel ist.', p: 0.5, e: { ten: 10, op: -12, gv: 'spitzel', crep: 4 }, ok: 'Er gesteht. Die Nachricht an die {R} ist eindeutig.', f: { loy: -6, mem: -1 }, no: 'Er war unschuldig – und ist jetzt weg. Die Crew ist verunsichert.' },
  { l: 'Mit Falschinfos füttern', d: 'Die {R} tappen ins Leere.', e: { rr: -3, crep: 3 }, ok: 'Die {R} besetzen eine leere Lagerhalle. Die {G} lachen.' },
  { l: 'Ignorieren', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Rekrut bleibt. Die Fragen auch.' }] },
 { id: 'all_revier', t: 'Ein Kiosk an der Grenze', icon: 'store', txt: 'Ein Kioskbesitzer an der Grenze zu {R} zahlt plötzlich bei beiden Gangs Schutzgeld. {C} will das klären.', o: [
  { l: 'Den {R} den Kiosk abnehmen', d: 'Geld, Revierstreit.', e: { m: 6000, r: 2, ten: 10, op: -10, gv: 'revier' }, ok: 'Ein neues Graffiti an der Tür. Der Kiosk zahlt jetzt nur noch an die {G}.' },
  { l: 'Teilen', d: 'Bessere Beziehung.', def: 1, e: { op: 8, ten: -4 }, ok: 'Halbe-halbe. Der Kioskbesitzer weint vor Erleichterung.' }] },
 { id: 'all_deal', t: 'Die zweite Hälfte', icon: 'handshake', txt: 'Die {R} haben eine Lieferung bekommen, aber die zweite Hälfte der Bezahlung ist überfällig. {C} fragt, ob man sie ausnahmsweise „vergessen“ soll.', o: [
  { l: 'Nicht zahlen', d: 'Geld gespart, geplatzter Deal.', e: { m: 25000, ten: 14, op: -18, gv: 'deal' }, ok: 'Die {R} warten auf ihr Geld. Lange.' },
  { l: 'Pünktlich zahlen', d: 'Vertrauen.', def: 1, e: { op: 10 }, ok: 'Ehrliche Geschäfte sind selten. Die {R} merken es sich.' }] },
 { id: 'all_schmuckraub', t: 'Juwelier mit Hintertür', icon: 'gem', txt: 'Ein Juwelier im Revier der {R} hat eine Hintertür, die nie abgeschlossen wird. {C} hat das beobachtet.', o: [
  { l: 'Einbrechen', d: 'Luxus für {C}, Revierverletzung.', p: 0.7, e: { lux: 55000, m: 10000, crep: 6, h: 8, ten: 8, gv: 'revier' }, ok: 'Die Vitrinen sind leer, die Hintertür ist zu. Die {R} schäumen.', f: { jail: 15, jw: 'Einbruch', h: 10 }, no: 'Der Juwelier schläft im Laden – mit einer Schrotflinte.' },
  { l: 'Den Juwelier schützen', d: 'Dankbarkeit des Viertels.', def: 1, e: { r: 2, h: -2 }, ok: 'Der Juwelier schenkt {C} eine Silberkette.' }] },
 { id: 'all_wagen', t: 'Der Sportwagen vor dem Club', icon: 'car-front', txt: 'Vor dem Club parkt der Sportwagen eines Bezirkschefs der {R}. Der Schlüssel steckt.', o: [
  { l: 'Einsteigen und losfahren', d: '{C} bekommt einen Sportwagen, Groll.', p: 0.8, e: { lux: 115000, crep: 8, ten: 10, op: -14, gv: 'lux' }, ok: '{C} fährt mit quietschenden Reifen davon. Der Bezirkschef steht im Abgas.', f: { h: 8, jail: 6, jw: 'Autodiebstahl' }, no: 'Eine Wegfahrsperre. {C} sitzt fest, als die Polizei kommt.' },
  { l: 'Zerkratzen', d: 'Beleidigung.', e: { ten: 6, gv: 'beleid' }, ok: 'Ein langer Kratzer und ein Name: {G}.' },
  { l: 'Weitergehen', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Der Wagen bleibt stehen. Für heute.' }] },
 { id: 'all_gala', t: 'Die Gala-Garderobe', icon: 'sparkles', txt: 'Die nächste Gala der Unterwelt steht an. {C} meint, die {G} könnten nicht im alten Anzug auftauchen.', o: [
  { l: 'Groß einkaufen', d: 'Luxus für {C}, Respekt.', e: { m: -25000, lux: 30000, r: 3 }, ok: 'Maßanzug, Uhr, Diamanten. Die {G} sind bereit für den großen Auftritt.' },
  { l: 'Leihen', d: 'Ein bisschen Glanz.', def: 1, e: { m: -3000, r: 1 }, ok: 'Geliehener Glanz ist auch Glanz.' }] },
 { id: 'all_schmuggel', t: 'Schmuggelware im Kofferraum', icon: 'package', txt: 'Ein Kurier der {R} hat eine Panne – mit vollem Kofferraum, mitten im Revier der {G}.', o: [
  { l: 'Ware beschlagnahmen', d: 'Geld, Groll wegen Raub.', e: { m: 18000, ten: 10, op: -12, gv: 'raub' }, ok: '„Wegezoll.“ Der Kurier fährt mit leerem Kofferraum weiter.' },
  { l: 'Abschleppen helfen', d: 'Freundschaft.', def: 1, e: { op: 10 }, ok: 'Die {R} schicken eine Kiste Bier.' }] }]);

/* v0.9: Kriegsentscheidungen – taktische Dilemmata (nur im Krieg, {R} = Kriegsgegner).
   Neue Effekte: cap = Blocks des Gegners erobern, lose = eigene Blocks verlieren, cas/rcas = eigene/gegnerische Verluste,
   wy/rwy = Kriegsmüdigkeit eigene/gegnerische Seite, civ = zivile Opfer (Hitze, Stimmung, Schlagzeile), ehre = Ehre der Gang */
const WD = {
'Block 404': [
 { id: 'w404_treppenhaus', t: 'Kampf im Treppenhaus', icon: 'building', q: 'war', txt: 'Die {R} haben drei Etagen im {HQ} besetzt. {C} will sie Stockwerk für Stockwerk rausprügeln – aber im Turm wohnen Familien.', o: [
  { l: 'Etage für Etage stürmen', d: 'Block zurück, Verluste, Nachbarn in Gefahr.', p: 0.65, e: { cap: 1, cas: 2, rcas: 3, civ: 1, crep: 10 }, ok: 'Schreie im Treppenhaus, dann Stille. Die {R} fliegen raus – eine Nachbarin wird von einem Querschläger getroffen.', f: { cas: 4, rr: 3 }, no: 'Die {R} haben die Treppen verbarrikadiert. {C} verliert gute Leute im Dunkeln.' },
  { l: 'Strom und Wasser abdrehen', d: 'Langsam, ohne Blut – trifft auch die Mieter.', def: 1, e: { rwy: 12, h: 4, r: -1 }, ok: 'Drei Tage ohne Wasser. Die {R} ziehen ab, die Mieter fluchen über beide Gangs.' },
  { l: 'Die Mieter bewaffnen', d: 'Der ganze Turm kämpft – gefährlich.', e: { mem: 3, rcas: 2, civ: 2, h: 14 }, ok: 'Hausmeister mit Baseballschlägern, Kids mit Funkgeräten. Die {R} haben gegen einen ganzen Block keine Chance.' }] },
 { id: 'w404_kurier', t: 'Der verletzte Bote', icon: 'heart-pulse', q: 'war', txt: 'Ein Kid aus dem Block, Bote der {G}, wurde angeschossen. Er liegt in einem Keller im Revier der {R}. {C} will ihn holen.', o: [
  { l: 'Rettungstrupp schicken', d: 'Loyalität – aber eine Falle ist möglich.', p: 0.6, e: { loy: 12, r: 3, rcas: 1 }, ok: 'Sie bringen ihn raus. Im ganzen Block sagt man: Die {G} lassen niemanden zurück.', f: { cas: 3, loy: 5 }, no: 'Es war eine Falle. Der Keller wird zum Grab für drei Leute der {G}.' },
  { l: 'Krankenwagen rufen', d: 'Er überlebt – und redet mit der Polizei.', def: 1, e: { h: 8, loy: -4 }, ok: 'Der Junge überlebt. Bei der Vernehmung nennt er zwei Namen.' },
  { l: 'Zurücklassen', d: 'Kein Risiko. Die Crew vergisst es nicht.', e: { loy: -14, r: -3, ehre: -4 }, ok: 'Niemand holt ihn. Auf dem Basketballplatz schweigen die Kids, wenn {C} vorbeigeht.' }] }],
'Kings': [
 { id: 'wk_diss', t: 'Disstrack mitten im Krieg', icon: 'mic-vocal', q: 'war', txt: '{C} hat einen Track gegen die {R} aufgenommen: Namen, Adressen, Schmähungen. Er könnte die Moral heben – oder die Lage eskalieren.', o: [
  { l: 'Veröffentlichen', d: 'Respekt, Gegner kocht, mehr Gewalt.', e: { r: 6, rr: -4, ten: 15, rwy: -6, crep: 8 }, ok: 'Zwei Millionen Klicks in einer Nacht. Die {R} sind das Gespött der Stadt – und auf Rache aus.' },
  { l: 'Zurückhalten', d: 'Vernünftig.', def: 1, e: { loy: -3 }, ok: '{C} schließt den Track in den Tresor. „Für später.“' },
  { l: 'Den Track an die {R} schicken', d: 'Drohung statt Krieg: Frieden möglich.', p: 0.4, e: { rwy: 18 }, ok: 'Die {R} hören den Track – und wollen ihn nie veröffentlicht sehen. Sie reden plötzlich über Frieden.', f: { ten: 8 }, no: 'Die {R} lachen. Der Track landet trotzdem im Netz – mit ihrer Antwort.' }] },
 { id: 'wk_thron', t: 'Der Thron im Club', icon: 'crown', q: 'war', txt: 'Die {R} haben angekündigt, heute Nacht den Club der {G} zu stürmen. {C} will den Thronsaal verteidigen, als ginge es um das Königreich.', o: [
  { l: 'Hinterhalt im Club', d: 'Starke Abwehr, Verluste beim Gegner.', p: 0.7, e: { rcas: 4, cas: 1, r: 5 }, ok: 'Die {R} laufen durch die Tür in die Lichtorgel. Am Morgen räumen die {G} die Scherben weg – und die {R} ihre Leute.', f: { cas: 3, lose: 1 }, no: 'Die {R} kommen durch die Küche. Der Thronsaal fällt.' },
  { l: 'Club räumen', d: 'Keine Toten, aber Gesichtsverlust.', def: 1, e: { r: -5, lose: 1 }, ok: 'Die {R} feiern auf dem leeren Thron. Die Stadt lacht über die Kings.' }] }],
'Bluthände': [
 { id: 'wb_schwur', t: 'Der Blutschwur', icon: 'droplet', q: 'war', txt: '{C} verlangt, dass jeder der {G} heute Nacht mit Blut schwört: keine Gefangenen, kein Rückzug, bis die {R} brechen.', o: [
  { l: 'Den Schwur leisten', d: 'Brutale Stärke, Verhandlungen unmöglich.', e: { rcas: 3, cas: 2, ten: 20, wy: -15, h: 10, crep: 10 }, ok: 'Rote Hände an jeder Tür. Die {R} wissen jetzt: Mit diesen Leuten gibt es keinen Frieden.' },
  { l: 'Ablehnen', d: '{C} murrt, Verhandlungen bleiben offen.', def: 1, e: { loy: -6 }, ok: 'Der Schwur bleibt aus. {C} spuckt auf den Boden.' }] },
 { id: 'wb_geisel', t: 'Die Schwester des Bezirkschefs', icon: 'lock', q: 'war', txt: 'Die {G} haben die Schwester eines Bezirkschefs der {R} in ihrer Gewalt. {C} will sie als Druckmittel benutzen.', o: [
  { l: 'Lösegeld fordern', d: 'Geld, aber ewiger Hass.', p: 0.7, e: { m: 30000, rm: -30000, ten: 15, ehre: -6 }, ok: 'Die {R} zahlen. Die Schwester geht nach Hause. Der Bezirkschef schwört Rache.', f: { ten: 25, h: 10 }, no: 'Die Polizei findet das Versteck. Die {G} stehen als Entführer da.' },
  { l: 'Freilassen – mit Botschaft', d: 'Ehre, Kriegsmüdigkeit beim Gegner.', def: 1, e: { ehre: 6, rwy: 10, op: 8 }, ok: '„Wir kämpfen gegen Männer, nicht gegen Schwestern.“ Bei den {R} wird es still.' },
  { l: 'Gegen Blocks tauschen', d: 'Ein Block im Tausch.', p: 0.5, e: { cap: 1, ehre: -3 }, ok: 'Die {R} geben einen Block auf, um sie zurückzubekommen.', f: { ten: 12 }, no: 'Die {R} lehnen ab und holen sie mit Gewalt.' }] }],
'VIP Syndicate': [
 { id: 'wv_soeldner', t: 'Söldner aus dem Ausland', icon: 'briefcase', q: 'war', txt: 'Ein Vermittler bietet {C} ein Team von Ex-Elitekämpfern an: zehn Tage, keine Fragen, sehr teuer. Gegen die {R} wären sie Gold wert.', o: [
  { l: 'Anheuern (60.000 $)', d: 'Teuer, aber der Krieg kippt.', e: { m: -60000, mem: 4, rcas: 4, rwy: 10 }, ok: 'Die Profis arbeiten leise. Drei Lager der {R} brennen in einer Nacht.' },
  { l: 'Ablehnen', d: 'Kein Risiko.', def: 1, e: {}, ok: 'Der Vermittler lächelt und geht – vielleicht zu den {R}?' },
  { l: 'An die {R} verraten', d: 'Doppeltes Spiel: der Gegner zahlt.', p: 0.5, e: { m: 20000, rm: -40000 }, ok: 'Die {R} zahlen für die Söldner – die nie auftauchen. Ein teurer Witz.', f: { ten: 15, ehre: -5 }, no: 'Der Vermittler riecht den Braten und verkauft die Geschichte an die Presse.' }] },
 { id: 'wv_anwalt', t: 'Die Kanzlei als Waffe', icon: 'scale', q: 'war', txt: 'Die Anwälte der {G} haben Beweise gegen die {R} gesammelt. {C} könnte den Krieg vor Gericht weiterführen.', o: [
  { l: 'Beweise der Staatsanwaltschaft geben', d: 'Polizei trifft den Gegner, aber du bist Verräter.', e: { rwy: 15, rmem: -3, ehre: -8 }, ok: 'Razzia bei den {R} im Morgengrauen. Die Unterwelt nennt die {G} jetzt „Ratten im Anzug“.' },
  { l: 'Für Verhandlungen aufheben', d: 'Druckmittel bleibt.', def: 1, e: { rwy: 6 }, ok: 'Ein Ordner auf dem Tisch. Die {R} wissen, was drin steht.' }] }],
'Docker': [
 { id: 'wd_kran', t: 'Der Container am Kran', icon: 'anchor', q: 'war', txt: 'Ein Container voller Waffen der {R} hängt am Kran der {G}. {C} könnte ihn einfach ins Hafenbecken fallen lassen – oder behalten.', o: [
  { l: 'Behalten', d: 'Viele Waffen, die {R} wollen sie zurück.', e: { w: 20, ten: 12 }, ok: 'Zwanzig Kisten wandern in die Lagerhalle der {G}. Die {R} schäumen.' },
  { l: 'Versenken', d: 'Der Gegner wird schwächer.', def: 1, e: { rwy: 10, rr: -3 }, ok: 'Ein lautes Platschen. Monatelanger Nachschub der {R} liegt jetzt auf dem Grund.' },
  { l: 'Der Polizei zuspielen', d: 'Heat für den Gegner, Ehrverlust.', e: { rwy: 12, ehre: -4, h: -6 }, ok: 'Der Zoll findet „zufällig“ den Container. Die {R} verlieren alles – und ahnen, wer es war.' }] },
 { id: 'wd_streik', t: 'Streik als Waffe', icon: 'ship', q: 'war', txt: '{C} kann die Hafenarbeiter zum Streik bringen. Die Schmuggelrouten der {R} wären tot – die eigenen aber auch.', o: [
  { l: 'Hafen lahmlegen', d: 'Beide bluten Geld, der Gegner mehr.', e: { m: -15000, rm: -35000, rwy: 14 }, ok: 'Kein Kran bewegt sich. Die {R} sitzen auf leeren Lagern.' },
  { l: 'Weiterarbeiten', d: 'Geld fließt.', def: 1, e: { m: 6000 }, ok: 'Der Hafen läuft. Der Krieg auch.' }] }],
'Drachen': [
 { id: 'wdr_tee', t: 'Die Teezeremonie', icon: 'coffee', q: 'war', txt: 'Ein Ältester bietet an, zwischen den {G} und den {R} eine Teezeremonie auszurichten. Wer ablehnt, verliert Gesicht in Chinatown.', o: [
  { l: 'Annehmen', d: 'Ehre, Frieden möglich.', def: 1, p: 0.5, e: { ehre: 5, peace: 1 }, ok: 'Grüner Tee, schweigende Männer, ein Handschlag. Der Krieg endet hier.', f: { ehre: 3, rwy: 8 }, no: 'Die {R} kommen nicht. Der Älteste ist beleidigt – auf die {R}.' },
  { l: 'Zeremonie als Falle', d: 'Ein schwerer Schlag, aber ewige Schande.', p: 0.7, e: { rcas: 5, ehre: -15, h: 15 }, ok: 'Die Teekanne ist das Zeichen. Die {R} verlieren an einem Abend ihre Führungsriege.', f: { cas: 3, ehre: -10 }, no: 'Die {R} kommen bewaffnet. Ein Massaker auf beiden Seiten.' },
  { l: 'Höflich ablehnen', d: 'Gesichtsverlust.', e: { r: -3 }, ok: 'Der Älteste nickt traurig. In Chinatown wird geflüstert.' }] },
 { id: 'wdr_feuerwerk', t: 'Feuerwerk über dem Revier', icon: 'flame', q: 'war', txt: 'Das Neujahrsfeuerwerk der {G} könnte die Deckung für einen Angriff auf die {R} sein. {C} hat den Plan schon gezeichnet.', o: [
  { l: 'Unter dem Feuerwerk angreifen', d: 'Ein Block, Zivilisten in der Nähe.', p: 0.7, e: { cap: 1, rcas: 2, civ: 1 }, ok: 'Zwischen Raketen und Böllern fällt niemandem der Schusswechsel auf. Ein Block wechselt die Farbe.', f: { cas: 2, civ: 1 }, no: 'Eine Rakete trifft das falsche Fenster. Die Schlagzeilen sind fürchterlich.' },
  { l: 'Nur feiern', d: 'Moral der eigenen Leute.', def: 1, e: { loy: 6, wy: -8 }, ok: 'Ein Himmel in Rot und Gold. Die {G} erinnern sich, wofür sie kämpfen.' }] }],
'Schatten Bande': [
 { id: 'wsb_kanal', t: 'Durch die Kanalisation', icon: 'eye-off', q: 'war', txt: '{C} kennt einen alten Abwasserkanal, der direkt unter das Lager der {R} führt. Eng, dunkel, kein Rückweg.', o: [
  { l: 'Durchkriechen und zuschlagen', d: 'Überraschung – oder Falle.', p: 0.6, e: { cap: 1, rcas: 3, crep: 12 }, ok: 'Sie kommen aus dem Boden wie Schatten. Die {R} haben nicht einmal Zeit, die Waffen zu ziehen.', f: { cas: 3 }, no: 'Das Gitter ist verschweißt. Im Dunkeln wartet jemand.' },
  { l: 'Nur Sprengstoff legen', d: 'Schaden ohne eigene Verluste.', def: 1, e: { rwy: 10, rm: -15000, h: 8 }, ok: 'Ein dumpfer Knall unter der Straße. Das Lager der {R} ist Geschichte.' }] },
 { id: 'wsb_masken', t: 'Die falschen Farben', icon: 'drama', q: 'war', txt: '{C} schlägt vor, in den Farben der {R} einen Laden in einem neutralen Viertel zu überfallen – und die Polizei auf sie zu hetzen.', o: [
  { l: 'Durchziehen', d: 'Heat beim Gegner, Risiko aufzufliegen.', p: 0.7, e: { rwy: 12, rm: -10000, ehre: -3 }, ok: 'Die Videos zeigen Jacken der {R}. Die Polizei klopft bei ihnen an.', f: { h: 18, ehre: -6 }, no: 'Eine Kamera zeigt ein Gesicht ohne Maske – eines der {G}.' },
  { l: 'Zu unehrenhaft', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Die Masken bleiben im Schrank. Vorerst.' }] }],
'Capital Crime': [
 { id: 'wc_konten', t: 'Konten einfrieren', icon: 'landmark', q: 'war', txt: 'Ein Banker im Sold der {G} könnte die Konten der {R} „versehentlich“ sperren lassen. Kostet einen Gefallen, den man nicht wieder bekommt.', o: [
  { l: 'Konten sperren', d: 'Gegner pleite, Kontakt verbrannt.', e: { rm: -45000, rwy: 12, m: -5000 }, ok: 'Am Montag kann keiner der {R} Löhne zahlen. Drei Leute laufen über.' },
  { l: 'Gefallen aufheben', d: 'Später nützlich.', def: 1, e: {}, ok: 'Der Banker bleibt ein Ass im Ärmel.' }] },
 { id: 'wc_kopfgeld', t: 'Kopfgeld auf den Bezirkschef', icon: 'crosshair', q: 'war', txt: '{C} will ein Kopfgeld auf den Kriegsleutnant der {R} aussetzen. Die ganze Unterwelt würde mitjagen.', o: [
  { l: '100.000 $ Kopfgeld', d: 'Teuer, der Gegner verliert die Führung.', p: 0.6, e: { m: -100000, rcas: 2, rwy: 15, ten: 15 }, ok: 'Nach drei Tagen liegt der Bezirkschef der {R} in der Gerichtsmedizin. Die {R} sind kopflos.', f: { m: -30000, ten: 10 }, no: 'Der Bezirkschef taucht unter. Das Geld ist trotzdem weg.' },
  { l: 'Zu teuer', d: 'Nichts passiert.', def: 1, e: {}, ok: 'Das Geld bleibt auf dem Konto.' }] }],
'Gleiswölfe': [
 { id: 'wg_zug', t: 'Der Nachtzug', icon: 'train-front', q: 'war', txt: 'Ein Güterzug mit Ware der {R} fährt heute Nacht durch das Revier der {G}. {C} kennt die Weiche.', o: [
  { l: 'Zug überfallen', d: 'Beute, gefährlich.', p: 0.7, e: { m: 35000, rm: -20000, rwy: 8 }, ok: 'Die Weiche klemmt, der Zug steht, die Waggons sind leer, bevor die {R} aufwachen.', f: { cas: 2, h: 12 }, no: 'Die Bahnpolizei fährt mit. Schüsse auf dem Gleis.' },
  { l: 'Zug entgleisen lassen', d: 'Gegner verliert alles – Zivilisten gefährdet.', e: { rm: -40000, rwy: 14, civ: 2, h: 15 }, ok: 'Ein ohrenbetäubendes Kreischen. Die Ware der {R} liegt verstreut über drei Gleise.' },
  { l: 'Durchfahren lassen', d: 'Ruhe.', def: 1, e: {}, ok: 'Die Lichter des Zugs verschwinden im Tunnel.' }] },
 { id: 'wg_rudel', t: 'Das Rudel teilen?', icon: 'dog', q: 'war', txt: 'Die {R} greifen an zwei Stellen gleichzeitig an. {C} muss entscheiden: das Rudel zusammenhalten oder teilen.', o: [
  { l: 'Zusammenhalten', d: 'Einen Block verlieren, den anderen sicher.', def: 1, e: { lose: 1, rcas: 2 }, ok: 'Das Rudel hält das Depot. Am Güterbahnhof wehen jetzt die Farben der {R}.' },
  { l: 'Teilen', d: 'Alles oder nichts.', p: 0.45, e: { rcas: 3, r: 6 }, ok: 'Zwei halbe Rudel – und beide beißen. Die {R} ziehen sich zurück.', f: { lose: 2, cas: 3 }, no: 'Zu wenige an jeder Front. Beide Blocks fallen.' }] }],
'Saints': [
 { id: 'ws_beichte', t: 'Die Beichte des Verräters', icon: 'church', q: 'war', txt: 'Ein Handlanger der {R} hat bei Pater Benedikt gebeichtet – und der Pater ist den {G} einen Gefallen schuldig. {C} will wissen, was gesagt wurde.', o: [
  { l: 'Den Pater unter Druck setzen', d: 'Infos über den Gegner, Sünde.', p: 0.6, e: { rwy: 10, cap: 1, ehre: -6 }, ok: 'Der Pater flüstert eine Adresse. Am nächsten Morgen gehört das Lager der {R} den {G}.', f: { ehre: -10, r: -4 }, no: 'Der Pater schweigt – und erzählt es seiner Gemeinde.' },
  { l: 'Beichtgeheimnis achten', d: 'Ehre und Ansehen im Viertel.', def: 1, e: { ehre: 4, r: 2 }, ok: 'Die Gemeinde hört davon. Am Sonntag sind die Bänke voll mit Freunden der {G}.' }] },
 { id: 'ws_prozession', t: 'Die Prozession', icon: 'flame-kindling', q: 'war', txt: 'Die Prozession zum Heiligenfest führt durch das Revier der {R}. {C} will sie trotzdem durchziehen – mit bewaffneten Ordnern.', o: [
  { l: 'Durchziehen mit Ordnern', d: 'Respekt, Gefahr von Zwischenfällen.', p: 0.7, e: { r: 6, rr: -4, ehre: 3 }, ok: 'Kerzen, Gesänge, schweigende Ordner. Die {R} wagen nichts – vor der ganzen Stadt.', f: { civ: 1, cas: 1 }, no: 'Ein Schuss aus einem Fenster. Panik auf der Promenade.' },
  { l: 'Route ändern', d: 'Sicher, aber ein Zeichen von Schwäche.', def: 1, e: { r: -2 }, ok: 'Die Prozession macht einen Bogen. Die {R} grinsen.' }] }],
'Zaren': [
 { id: 'wz_winter', t: 'Der lange Winter', icon: 'snowflake', q: 'war', txt: '{C} schlägt vor, sich zurückzuziehen und die {R} ausbluten zu lassen – wie die Russen gegen Napoleon. Geduld statt Blut.', o: [
  { l: 'Verbrannte Erde', d: 'Blocks aufgeben, Gegner zermürben.', e: { lose: 1, rwy: 20, wy: -10 }, ok: 'Die {G} räumen einen Block und hinterlassen nichts als Asche. Die {R} erobern Ruinen.' },
  { l: 'Stehen und kämpfen', d: 'Klassisch.', def: 1, e: { cas: 1, rcas: 1 }, ok: 'Keiner weicht. Die Straße bleibt umkämpft.' }] },
 { id: 'wz_banja', t: 'Verhör in der Banja', icon: 'flame', q: 'war', txt: 'Ein gefangener Handlanger der {R} schwitzt in der Banja der {G}. {C} will wissen, wo die {R} ihr Geld lagern – um jeden Preis.', o: [
  { l: 'Hart verhören', d: 'Geld, Grausamkeit.', p: 0.7, e: { m: 25000, rm: -25000, ehre: -6, ten: 10 }, ok: 'Nach drei Aufgüssen redet er. Die Kasse der {R} wechselt den Besitzer.', f: { ehre: -8, h: 10 }, no: 'Er bricht zusammen, ohne ein Wort. Die Polizei findet ihn am Fluss.' },
  { l: 'Als Doppelagent zurückschicken', d: 'Infos auf Dauer.', def: 1, e: { rwy: 6 }, ok: 'Mit einem Telefon und einer Drohung geht er zurück zu den {R}.' }] }],
'Oni': [
 { id: 'wo_duell', t: 'Das Duell', icon: 'swords', q: 'war', txt: 'Der beste Kämpfer der {R} fordert {C} zu einem Duell – Klinge gegen Klinge, vor beiden Gangs. Der Verlierer räumt einen Block.', o: [
  { l: 'Duell annehmen', d: 'Alles oder nichts für {C}.', p: 0.55, e: { cap: 1, crep: 20, r: 6, ehre: 6 }, ok: 'Ein einziger Schnitt. {C} steht, der Gegner nicht. Die {R} räumen den Block, wie versprochen.', f: { cas: 1, lose: 1, ehre: 3 }, no: '{C} kämpft ehrenvoll und verliert. Die Oni halten ihr Wort und räumen den Block.' },
  { l: 'Ablehnen', d: 'Gesicht verlieren.', def: 1, e: { r: -4, ehre: -4 }, ok: 'Die {R} erzählen überall, die Oni hätten Angst. Es tut weh.' }] },
 { id: 'wo_seppuku', t: 'Die Schande des Bezirkschefs', icon: 'skull', q: 'war', txt: 'Ein Bezirkschef der {G} hat einen Block an die {R} verloren. Nach alter Tradition müsste er seine Ehre wiederherstellen – {C} wartet auf ein Wort.', o: [
  { l: 'Zweite Chance geben', d: 'Er führt den Gegenangriff.', p: 0.6, e: { cap: 1, loy: 10 }, ok: 'Er kämpft wie ein Besessener und holt den Block zurück.', f: { cas: 2 }, no: 'Er fällt beim Gegenangriff – mit Ehre.' },
  { l: 'Degradieren', d: 'Disziplin.', def: 1, e: { loy: -6, r: 2 }, ok: 'Er trägt jetzt wieder die Farben eines einfachen Mitglieds. Die Oni nicken.' }] }],
'Cuervos': [
 { id: 'wcu_santa', t: 'Die Santa Muerte', icon: 'skull', q: 'war', txt: 'Die Santera prophezeit: Wenn die {G} heute Nacht angreifen, wird die Heilige sie beschützen. {C} glaubt fest daran.', o: [
  { l: 'Angreifen im Namen der Heiligen', d: 'Glaube macht stark – oder blind.', p: 0.6, e: { cap: 1, rcas: 2, loy: 6 }, ok: 'Die Cuervos kämpfen wie im Rausch. Am Morgen brennen Kerzen auf einem eroberten Block.', f: { cas: 3, loy: -4 }, no: 'Die Heilige schweigt. Drei Cuervos kommen nicht zurück.' },
  { l: 'Auf ein besseres Zeichen warten', d: 'Vorsicht.', def: 1, e: { loy: -2 }, ok: 'Die Santera schüttelt den Kopf. „Der Tod wartet geduldig.“' }] },
 { id: 'wcu_tunnel', t: 'Der Schmugglertunnel', icon: 'pickaxe', q: 'war', txt: 'Die {R} nutzen einen alten Schmugglertunnel unter dem Hafen. {C} könnte ihn fluten – oder selbst übernehmen.', o: [
  { l: 'Tunnel übernehmen', d: 'Neue Einnahmen, harter Kampf.', p: 0.6, e: { m: 20000, rcas: 2, cap: 1 }, ok: 'Nach einem kurzen, hässlichen Kampf unter der Erde gehört der Tunnel den Cuervos.', f: { cas: 3 }, no: 'Der Tunnel stürzt ein – mitten im Gefecht.' },
  { l: 'Fluten', d: 'Gegner verliert seine Route.', def: 1, e: { rm: -20000, rwy: 10 }, ok: 'Brackwasser schießt durch den Tunnel. Die Route der {R} ist erledigt.' }] }],
'*': [
 { id: 'wa_krankenhaus', t: 'Feinde im Krankenhaus', icon: 'heart-pulse', q: 'war', txt: 'Drei verletzte Kämpfer der {R} liegen im Krankenhaus – kaum bewacht. {C} will die Gelegenheit nutzen.', o: [
  { l: 'Zuschlagen', d: 'Der Gegner verliert Leute – unvergessliche Schande.', e: { rcas: 3, ehre: -15, h: 20, civ: 1, ten: 20 }, ok: 'Die Stadt ist entsetzt. „Nicht mal im Krankenhaus ist man sicher.“ Die {R} schwören ewige Rache.' },
  { l: 'Tabu respektieren', d: 'Ehre.', def: 1, e: { ehre: 5, r: 1 }, ok: '„Wir kämpfen auf der Straße, nicht am Krankenbett.“ Selbst die {R} nicken.' }] },
 { id: 'wa_waffenruhe', t: 'Waffenruhe zur Beerdigung', icon: 'flower', q: 'war', txt: 'Die {R} bitten um eine Waffenruhe für die Beerdigung ihres Gefallenen. Die Trauergäste wären leichte Ziele.', o: [
  { l: 'Waffenruhe gewähren', d: 'Ehre, Müdigkeit auf beiden Seiten.', def: 1, e: { ehre: 6, rwy: 8, wy: 4, op: 6 }, ok: 'Ein stiller Tag. Auf dem Friedhof stehen Männer beider Seiten mit gesenkten Köpfen.' },
  { l: 'Die Beerdigung angreifen', d: 'Schwerer Schlag, ewige Schande.', e: { rcas: 4, ehre: -20, h: 25, ten: 30, civ: 1 }, ok: 'Schüsse am offenen Grab. Die Zeitung nennt es „den Tiefpunkt der Unterwelt“.' }] },
 { id: 'wa_nachschub', t: 'Nachschub oder Verteidigung', icon: 'package', q: 'war', txt: 'Die Kasse reicht nur für eins: neue Waffen für die Front oder Söldner zum Schutz des Hauptquartiers. {C} wartet auf ein Wort.', o: [
  { l: 'Waffen für die Front', d: 'Angriffskraft.', e: { m: -18000, w: 18 }, ok: 'Kisten voller Munition. Die Front atmet auf.' },
  { l: 'Söldner fürs HQ', d: 'Sicherheit.', def: 1, e: { m: -18000, mem: 3, hq: 'fix' }, ok: 'Fremde Gesichter am HQ. Wenigstens schlafen die Bosse ruhig.' },
  { l: 'Geld behalten', d: 'Die Moral sinkt.', e: { wy: 8, loy: -4 }, ok: 'Die Leute murren: „Kämpfen für eine volle Kasse?“' }] },
 { id: 'wa_verraeter', t: 'Ein Überläufer klopft an', icon: 'user-check', q: 'war', txt: 'Ein Handlanger der {R} will die Seiten wechseln – mit Plänen der nächsten Offensive. Er könnte auch ein Spitzel sein.', o: [
  { l: 'Aufnehmen', d: 'Pläne + ein Mann – oder ein Maulwurf.', p: 0.65, e: { mem: 1, rwy: 10, cap: 1 }, ok: 'Die Pläne stimmen. Die Offensive der {R} läuft ins Leere – und die {G} schlagen zurück.', f: { lose: 1, cas: 2 }, no: 'Er war ein Lockvogel. Die {G} laufen in die Falle.' },
  { l: 'Wegschicken', d: 'Sicher.', def: 1, e: {}, ok: 'Er verschwindet in der Nacht. Vielleicht zu den {R} zurück.' },
  { l: 'Als Warnung zurückschicken', d: 'Grausam, schreckt ab.', e: { ehre: -6, rwy: 6, ten: 10 }, ok: 'Die {R} finden ihn an einer Laterne. Es meldet sich kein zweiter Überläufer.' }] },
 { id: 'wa_zivilisten', t: 'Schusswechsel in der Einkaufsstraße', icon: 'shopping-bag', q: 'war', txt: 'Ein Trupp der {R} hat sich in einer belebten Einkaufsstraße verschanzt. {C} kann jetzt zuschlagen – mitten zwischen Passanten.', o: [
  { l: 'Sofort zuschlagen', d: 'Taktischer Erfolg, zivile Opfer.', p: 0.7, e: { rcas: 3, cap: 1, civ: 2, h: 15 }, ok: 'Die {R} fallen. Die Bilder der verletzten Passanten gehen um die Welt.', f: { civ: 3, cas: 2 }, no: 'Chaos. Die {R} entkommen, Passanten liegen am Boden.' },
  { l: 'Warten, bis sie abziehen', d: 'Keine Toten, Chance vertan.', def: 1, e: { r: -1, h: -3 }, ok: 'Die {R} verschwinden in der U-Bahn. Wenigstens bleibt die Straße sauber.' }] },
 { id: 'wa_rueckzug', t: 'Rückzug oder letzte Stellung', icon: 'shield', q: 'war', txt: 'Ein umkämpfter Block steht kurz vor dem Fall. {C} kann die Leute rausholen – oder bis zum letzten Mann halten lassen.', o: [
  { l: 'Geordneter Rückzug', d: 'Block weg, Leute gerettet.', def: 1, e: { lose: 1, loy: 4 }, ok: 'Die {G} ziehen ab, bevor die Falle zuschnappt. Alle kommen heim.' },
  { l: 'Bis zum letzten Mann', d: 'Vielleicht halten – sicher bluten.', p: 0.5, e: { cas: 2, rcas: 3, r: 5, ehre: 4 }, ok: 'Die {R} rennen dreimal an und dreimal zurück. Der Block hält.', f: { cas: 4, lose: 1, ehre: 4 }, no: 'Am Ende fällt der Block doch – und mit ihm vier gute Leute.' }] },
 { id: 'wa_presse', t: 'Die Reporterin im Krieg', icon: 'newspaper', q: 'war', txt: 'Eine Reporterin will eine Story über den Krieg zwischen den {G} und den {R} schreiben. {C} könnte ihr Bilder vom Gegner zuspielen.', o: [
  { l: 'Gegner bloßstellen', d: 'Polizei auf den {R}, Heat für alle.', e: { rwy: 10, h: 6 }, ok: '„Gangkrieg: Die Brutalität der {R}“ – Titelseite. Die Polizei verdoppelt die Streifen bei ihnen.' },
  { l: 'Keine Presse', d: 'Ruhe.', def: 1, e: {}, ok: 'Die Reporterin geht ohne Story.' },
  { l: 'Die Reporterin einschüchtern', d: 'Gefährlich.', p: 0.5, e: { h: -5 }, ok: 'Die Story erscheint nie.', f: { h: 18, r: -4 }, no: 'Die Drohung steht am nächsten Tag in der Zeitung – mit Foto.' }] },
 { id: 'wa_buendnis', t: 'Ein Hilferuf an die Partner', icon: 'handshake', q: 'war', txt: 'Der Krieg gegen die {R} kostet zu viel. {C} schlägt vor, Freunde um Hilfe zu bitten – auch die, mit denen kein Bündnis besteht.', o: [
  { l: 'Alle Partner anrufen', d: 'Mehr Druck auf den Gegner, Schulden.', e: { rwy: 8, m: -10000 }, ok: 'Ein paar Freunde schicken Leute, andere Geld. Die {R} merken, dass sie allein stehen.' },
  { l: 'Allein durchstehen', d: 'Ehre, Kriegsmüdigkeit.', def: 1, e: { ehre: 3, wy: 6 }, ok: '„Wir brauchen niemanden.“ Die Leute sind stolz – und müde.' }] },
 { id: 'wa_familie', t: 'Die Familie des Gegners', icon: 'house', q: 'war', txt: 'Die {G} wissen, wo die Familie des Anführers der {R} wohnt. {C} sagt: Ein Besuch würde den Krieg sofort beenden.', o: [
  { l: 'Nur drohen', d: 'Druck, Schande.', p: 0.6, e: { rwy: 18, ehre: -10 }, ok: 'Ein Foto der Haustür, zugestellt per Kurier. Am nächsten Tag reden die {R} über Bedingungen.', f: { ten: 25, ehre: -6 }, no: 'Der Anführer der {R} schwört, jeden einzelnen der {G} zu jagen.' },
  { l: 'Familie ist tabu', d: 'Ehre.', def: 1, e: { ehre: 5 }, ok: 'Es gibt Grenzen. Die {G} halten sie ein – noch.' }] },
 { id: 'wa_friedensangebot', t: 'Ein Brief der {R}', icon: 'mail', q: 'war', txt: 'Die {R} schicken einen Brief: Frieden gegen eine Zahlung. {C} meint, nach so viel Blut wäre Nachgeben eine Schande.', o: [
  { l: 'Zahlen und Frieden schließen', d: 'Krieg vorbei, Respekt sinkt.', e: { m: -20000, rm: 20000, peace: 1, r: -4 }, ok: 'Das Geld wechselt den Besitzer, die Waffen schweigen. Die Straße nennt es Kapitulation.' },
  { l: 'Gegenangebot: Sie zahlen', d: 'Vielleicht klappt es.', p: 0.35, e: { m: 20000, rm: -20000, peace: 1, r: 4 }, ok: 'Unglaublich: Die {R} zahlen selbst, um den Krieg zu beenden.', f: { ten: 10 }, no: 'Der Brief kommt zerrissen zurück.' },
  { l: 'Weiterkämpfen', d: 'Ehre.', def: 1, e: { ehre: 2, wy: 5 }, ok: 'Der Brief wird verbrannt. Der Krieg geht weiter.' }] }]
};
Object.keys(WD).forEach(k => { G[k] = (G[k] || []).concat(WD[k]); });
/* v2.0: Holzfäller (Tannengrund) & Kojoten (Glutwüste) */
G['Holzfäller'] = [
 { t: 'Langholz mit Füllung', icon: 'tree-pine', txt: '{C} hat einen Lkw Langholz organisiert – in den hohlen Stämmen stecken Gewehre aus dem Osten. Morgen kontrolliert die Forstwache die Waldstraße.', o: [
  { l: 'Heute Nacht durchfahren', d: 'Waffen, Risiko.', p: 0.7, e: { m: 6000, w: 3 }, ok: 'Der Laster rumpelt im Dunkeln über die Forststraße. Am Morgen hängen neue Gewehre im Sägewerk.', f: { jail: 10, jw: 'Waffenschmuggel', h: 12 }, no: 'Ein Förster leuchtet in den Stamm. {C} wird an der Schranke festgenommen.' },
  { l: 'Förster schmieren', d: 'Teuer, aber sicher.', def: 1, e: { m: -7000, w: 2, h: -3 }, ok: 'Der Förster zählt Scheine statt Stämme. Die Schranke bleibt oben.' },
  { l: 'Den {R} unterjubeln', d: 'Ihnen die Kontrolle auf den Hals hetzen.', e: { ten: 8, rm: -9000 }, ok: 'Der Laster steht plötzlich auf dem Hof der {R}. Die Forstwache auch.' }] },
 { t: 'Palisaden am Hof', icon: 'fence', txt: '{C} will die {HQ} mit einer zweiten Palisade und einem Wachturm aus Douglasie befestigen.', q: 'hq', o: [
  { l: 'Groß ausbauen', d: 'Teuer, HQ steigt eine Stufe.', e: { m: -34000, hq: 'up', r: 3 }, ok: 'Ein neuer Turm ragt über die Wipfel. Von dort sieht man jedes Scheinwerferlicht auf der Waldstraße.' },
  { l: 'Nur flicken', d: 'Günstig, HQ repariert.', def: 1, e: { m: -7000, hq: 'fix' }, ok: 'Frische Pfähle, frisches Harz. Der Hof riecht nach Neuanfang.' },
  { l: 'Holz verkaufen', d: 'Geld statt Schutz.', e: { m: 11000 }, ok: 'Das Holz geht an einen Bauunternehmer in der Stadt. Die alte Palisade muss halten.' }] },
 { t: 'Der Schwarzbrand', icon: 'flame', txt: 'Der Kessel in der Brennerei läuft heiß. {C} könnte die doppelte Menge Tannenschnaps brennen – die Zöllner zählen aber jedes Fass.', o: [
  { l: 'Doppelte Menge brennen', d: 'Gewinn, Heat.', e: { m: 17000, h: 7 }, ok: 'Der Schnaps geht an alle Kneipen der Stadt. Man erzählt sich, er mache blind. Er verkauft sich trotzdem.' },
  { l: 'Normal weiterbrennen', d: 'Kleiner, sicherer Gewinn.', def: 1, e: { m: 6000 }, ok: 'Fass für Fass. Wie immer.' },
  { l: 'Die Gäste der {R} beliefern', d: 'Geschäft – und ein Fuß in der Tür.', e: { m: 9000, op: 8 }, ok: 'Die {R} schenken jetzt Holzfäller-Schnaps aus. Freunde werden sie trotzdem nicht.' }] },
 { t: 'Waldbrand am Hang', icon: 'flame', txt: 'Am Südhang des Tannengrunds brennt es. {C} sagt, die {R} hätten Brandbeschleuniger im Unterholz verteilt.', o: [
  { l: 'Löschen helfen', d: 'Rückhalt bei den Dörflern.', def: 1, e: { r: 5, mem: 2, m: -4000 }, ok: 'Holzfäller in der Löschkette – die Dörfler bringen am Abend Brot und Speck.' },
  { l: 'Den {R} die Schuld geben', d: 'Groll säen.', e: { ten: 12, r: 2 }, ok: 'Im Dorfkrug glaubt jeder: Das waren die {R}. Beweise braucht hier niemand.' },
  { l: 'Das Brandholz billig aufkaufen', d: 'Geld, schlechte Presse.', e: { m: 15000, r: -4 }, ok: 'Die Holzfäller kaufen verkohlte Stämme für einen Spottpreis. Die Bauern spucken auf den Boden.' }] },
 { t: 'Der Wilderer', icon: 'crosshair', txt: 'Ein Wilderer aus der Stadt schießt im Revier der Holzfäller Hirsche. {C} hat ihn am Hochsitz erwischt – er arbeitet für die {R}.', o: [
  { l: 'Ihn laufen lassen – ohne Gewehr', d: 'Waffe, Nachricht an {R}.', def: 1, e: { w: 1, ten: 4 }, ok: 'Der Mann rennt barfuß durch den Wald zurück. Sein Gewehr hängt jetzt im Schützenhaus.' },
  { l: 'Ihn anwerben', d: 'Ein guter Schütze mehr.', p: 0.6, e: { mem: 1, rm: -3000 }, ok: 'Der Wilderer wechselt die Seiten. Er sagt, die {R} hätten ihn nie gut bezahlt.', no: 'Er nickt – und läuft in der Nacht zu den {R} zurück.' },
  { l: 'An der Tanne festbinden', d: 'Abschreckung, Heat.', e: { r: 4, h: 6, ten: 10 }, ok: 'Am Morgen findet die Forstwache einen Mann an einer Tanne. Die {R} verstehen die Botschaft.' }] },
 { t: 'Rauch über dem Hof', icon: 'shield', txt: 'Krieg: Die {R} haben die Scheune an der {HQ} angezündet. Der Wind treibt die Funken Richtung Sägewerk.', q: 'war', o: [
  { l: 'Löschen und verschanzen', d: 'HQ repariert.', def: 1, e: { m: -14000, hq: 'fix', w: 1 }, ok: 'Mit Eimern, Pumpen und Flüchen ist das Feuer am Morgen aus. Die Palisade ist dichter als zuvor.' },
  { l: 'Ihnen im Wald auflauern', d: 'Gegenschlag zwischen den Bäumen.', p: 0.6, e: { rmem: -3, rm: -9000, r: 5 }, ok: 'Die {R} verirren sich im Nebel zwischen den Tannen. Nur die Hälfte findet zurück.', f: { mem: -2, hq: 'dmg' }, no: 'Der Hinterhalt fliegt auf. Zwei Holzfäller bleiben im Unterholz liegen.' },
  { l: 'Waffenstillstand suchen', d: 'Vielleicht hören sie zu.', p: 0.5, e: { peace: 1, r: -4 }, ok: 'Ein Treffen an der Köhlerhütte, Schnaps auf den Baumstümpfen. Der Krieg ist vorbei.', no: 'Die {R} schicken nur einen weiteren Brandsatz.' }] },
 { t: 'Den Hof zurückholen', icon: 'flag', txt: 'Die {HQ} ist besetzt. {C} kennt jeden Pfad, jeden Hochsitz und jede Falle im Wald um den Hof.', q: 'lost', o: [
  { l: 'Nachts durch den Wald', d: 'Gewagt, aber sie kennen jeden Baum.', p: 0.55, e: { rmem: -4, r: 8, h: 10 }, ok: 'Äxte im Mondlicht. Am Morgen weht wieder die grüne Fahne über dem Hof.', f: { mem: -2 }, no: 'Die Besatzer haben Hunde. Der Angriff scheitert am Waldrand.' },
  { l: 'Die Dörfler bewaffnen', d: 'Verstärkung für den Gegenschlag.', def: 1, e: { m: -14000, mem: 3 }, ok: 'Bauern, Jäger, Köhler – halb Tannengrund steht hinter den Holzfällern.' },
  { l: 'Tiefer in den Wald ziehen', d: 'Neuanfang.', e: { r: -5, ten: -12 }, ok: 'Die Holzfäller ziehen sich auf die Berghütten zurück. Der Hof wird zur Legende.' }] },
 { t: 'Schützenkönig', icon: 'award', txt: 'Beim Schützenfest tritt {C} gegen den besten Schützen der {R} an. Halb Tannengrund schaut zu.', o: [
  { l: 'Fair schießen', d: 'Respekt – wenn man gewinnt.', p: 0.55, e: { r: 6, crep: 6 }, ok: '{C} trifft die Mitte dreimal. Die Scheibe hängt jetzt im Dorfkrug.', f: { r: -3 }, no: 'Der Schütze der {R} ist besser. Gelächter im Festzelt.' },
  { l: 'Das Visier manipulieren', d: 'Sicherer Sieg, Risiko.', def: 1, e: { r: 3, ten: 6 }, ok: 'Der Gegner trifft nur Bäume. Er schwört Rache – und weiß nicht einmal, wofür.' },
  { l: 'Freibier für alle', d: 'Kostet, bringt Freunde.', e: { m: -3000, op: 6, mem: 1 }, ok: 'Der Abend endet mit Blasmusik und zwei neuen Holzfällern.' }] }
];
G['Kojoten'] = [
 { t: 'Truck ohne Fahrer', icon: 'truck', txt: 'An der Route 9 steht ein Sattelzug mit laufendem Motor – kein Fahrer, nur ein Frachtbrief der {R}. {C} will nachsehen.', o: [
  { l: 'Den Truck kapern', d: 'Beute, Risiko.', p: 0.7, e: { m: 22000, w: 2 }, ok: 'Der Truck rollt ins Fort Mirage. Unter den Melonen: Munitionskisten.', f: { jail: 10, jw: 'Fahrzeugraub', h: 12 }, no: 'Der Fahrer war nur pinkeln – mit Schrotflinte. {C} landet beim Sheriff.' },
  { l: 'Nur die Ladung ausräumen', d: 'Schnell und leise.', def: 1, e: { m: 9000, ten: 4 }, ok: 'Fünf Minuten, drei Pick-ups, ein leerer Anhänger. Die Wüste schweigt.' },
  { l: 'Den {R} Bescheid geben', d: 'Gegen Finderlohn.', e: { m: 5000, op: 10 }, ok: 'Die {R} zahlen und schicken eine Kiste Tequila. Ein seltener Moment der Freundschaft.' }] },
 { t: 'Wasserturm fürs Fort', icon: 'building', txt: '{C} will das {HQ} mit einem neuen Wasserturm und einer Wagenburg aus ausgeschlachteten Trucks befestigen.', q: 'hq', o: [
  { l: 'Groß ausbauen', d: 'Teuer, HQ steigt eine Stufe.', e: { m: -35000, hq: 'up', r: 3 }, ok: 'Ein rostiger Riese steht über dem Fort. Wer Wasser hat, hat in der Wüste das Sagen.' },
  { l: 'Sandsäcke stapeln', d: 'Günstig, HQ repariert.', def: 1, e: { m: -7000, hq: 'fix' }, ok: 'Sandsäcke, Stacheldraht, ein paar Ölfässer. Hässlich, aber dicht.' },
  { l: 'Wasser verkaufen', d: 'Geld statt Schutz.', e: { m: 12000 }, ok: 'Die Kojoten verkaufen Wasser an die Trucker. Teuer. Sehr teuer.' }] },
 { t: 'Sandsturm', icon: 'tornado', txt: 'Ein Sandsturm zieht über die Glutwüste. Für drei Stunden sieht niemand etwas – auch nicht die Polizei an der Route 9.', o: [
  { l: 'Konvoi durchschicken', d: 'Schmuggel im Sturm.', p: 0.65, e: { m: 20000, h: 4 }, ok: 'Die Pick-ups tauchen aus dem Staub auf, voll beladen. Die Polizei hat nichts gesehen.', f: { m: -6000 }, no: 'Zwei Pick-ups bleiben in einer Düne stecken. Die Ladung liegt im Sand.' },
  { l: 'Abwarten', d: 'Kein Risiko.', def: 1, e: {}, ok: 'Die Kojoten sitzen den Sturm im Saloon aus. Poker bis zum Morgen.' },
  { l: 'Die Posten der {R} überfallen', d: 'Im Sturm sieht sie niemand kommen.', e: { ten: 12, rm: -12000, h: 6 }, ok: 'Als der Staub sich legt, fehlen den {R} zwei Lager und ein Jeep.' }] },
 { t: 'Die alte Silbermine', icon: 'pickaxe', txt: '{C} hat in der stillgelegten Mine einen Stollen gefunden, der direkt unter das Gebiet der {R} führt.', o: [
  { l: 'Stollen ausbauen', d: 'Schmuggelroute, Geld.', e: { m: 14000, w: 1, h: 4 }, ok: 'Ein Tunnel, eine Lore, ein Geschäft. Die {R} hören nachts nur das Rattern.' },
  { l: 'Sprengen', d: 'Ruhe – und Groll.', def: 1, e: { ten: 6, r: 2 }, ok: 'Ein dumpfer Knall unter der Wüste. Die {R} finden einen Krater vor ihrem Lager.' },
  { l: 'An die {R} verkaufen', d: 'Geld, Beziehung besser.', e: { m: 10000, op: 10 }, ok: 'Die {R} zahlen bar und fragen nicht, wofür die Kojoten das Geld brauchen.' }] },
 { t: 'Klapperschlangen im Motel', icon: 'bug', txt: 'Im Mirage-Motel hat jemand Klapperschlangen in die Lüftung gesetzt. {C} sagt, es waren die {R}.', o: [
  { l: 'Gegen die {R} zurückschlagen', d: 'Spannung, Respekt.', e: { r: 4, ten: 12 }, ok: 'Am nächsten Morgen finden die {R} eine Kiste Skorpione in ihrem Auto.' },
  { l: 'Schlangen fangen und verkaufen', d: 'Kleines Geschäft.', def: 1, e: { m: 4000 }, ok: 'Ein Zoo zahlt gut für Wüstenschlangen. Das Motel bleibt drei Tage geschlossen.' },
  { l: 'Gelassen bleiben', d: 'Ruhe bewahren.', e: { loy: -4, ten: -4 }, ok: 'Die Kojoten lüften. Die Zimmermädchen kündigen.' }] },
 { t: 'Das Fort brennt', icon: 'shield', txt: 'Krieg: Die {R} haben Molotow-Cocktails über die Mauern des {HQ} geworfen. Die Wagenburg brennt.', q: 'war', o: [
  { l: 'Löschen und verstärken', d: 'HQ repariert.', def: 1, e: { m: -14000, hq: 'fix', w: 1 }, ok: 'Mit Wasser aus dem Turm und Sand aus der Wüste ist das Feuer am Morgen aus.' },
  { l: 'Auf Motorrädern jagen', d: 'Gegenschlag in der Wüste.', p: 0.6, e: { rmem: -3, rm: -10000, r: 5 }, ok: 'Staub, Schüsse, Motoren. Die {R} fliehen bis zur Stadtgrenze.', f: { mem: -2, hq: 'dmg' }, no: 'Die Motorräder geraten in einen Hinterhalt. Zwei Kojoten bleiben im Sand liegen.' },
  { l: 'Waffenstillstand suchen', d: 'Vielleicht hören sie zu.', p: 0.5, e: { peace: 1, r: -4 }, ok: 'Ein Treffen im Saloon, Whiskey auf dem Tresen. Der Krieg ist vorbei.', no: 'Die {R} antworten mit einem weiteren Molotow.' }] },
 { t: 'Fort Mirage zurückholen', icon: 'flag', txt: 'Das {HQ} ist besetzt. {C} weiß, dass die Besatzer kein Wasser haben – der Brunnen ist vergiftet, der Turm leer.', q: 'lost', o: [
  { l: 'Belagern und aushungern', d: 'Geduld zahlt sich aus.', p: 0.55, e: { rmem: -4, r: 8, h: 8 }, ok: 'Nach drei Tagen in der Hitze kriechen die Besatzer aus dem Fort. Die Kojoten heulen auf den Mauern.', f: { mem: -2 }, no: 'Die Besatzer bekommen Nachschub per Flugzeug. Die Belagerung bricht zusammen.' },
  { l: 'Trucker anwerben', d: 'Verstärkung für den Gegenschlag.', def: 1, e: { m: -14000, mem: 3 }, ok: 'Trucker, Biker, Trailerkids – die halbe Route 9 fährt für die Kojoten.' },
  { l: 'Weiterziehen', d: 'Neuanfang.', e: { r: -5, ten: -12 }, ok: 'Die Kojoten ziehen tiefer in die Wüste. Fort Mirage wird zur Fata Morgana.' }] },
 { t: 'Schrauber-Wette am Saloon', icon: 'wrench', txt: 'Am Saloon fordert ein Mechaniker der {R} {C} heraus: Wer bringt einen Schrott-Buggy zuerst wieder zum Laufen? Der Einsatz: 20.000 $.', o: [ /* Update 2 (Punkt 12): statt Rennen bei Vollmond */
  { l: 'Ehrlich schrauben', d: 'Respekt – wenn man gewinnt.', p: 0.55, e: { m: 20000, r: 4, crep: 6 }, ok: 'Bei {C} heult der Motor als Erstes auf. Die {R} zahlen zähneknirschend.', f: { m: -20000 }, no: 'Der Motor von {C} fängt Feuer. Die {R} kassieren.' },
  { l: 'Werkzeug verschwinden lassen', d: 'Sicherer Sieg, Spannung.', def: 1, e: { m: 20000, ten: 10 }, ok: 'Der Drehmomentschlüssel der {R} ist plötzlich weg. Sieg – und böses Blut.' },
  { l: 'Ablehnen', d: 'Kein Risiko.', e: { r: -2 }, ok: 'Die Kojoten lachen den Herausforderer aus. Ein paar Zuschauer lachen mit.' }] }
];
A7('Holzfäller', [
 { id: 'holz_ruecken', t: 'Rückepferd und Diebesgut', icon: 'tree-pine', txt: 'Die {R} haben Edelholz im Tannengrund geschlagen – ohne zu fragen. {C} will die Stämme mit dem Rückepferd über Nacht verschwinden lassen.', o: [
  { l: 'Stämme holen', d: 'Geld für {C}, Groll bei {R}.', p: 0.7, e: { m: 16000, crep: 6, ten: 10, op: -10, gv: 'deal' }, ok: 'Am Morgen ist die Lichtung leer. Die Spuren des Pferdes verlieren sich im Bach.', f: { h: 8 }, no: 'Die {R} haben Wachen aufgestellt. Das Pferd kommt allein zurück.' },
  { l: 'Holzgeld verlangen', d: 'Geld und Frieden.', def: 1, e: { m: 7000, op: 8 }, ok: 'Die {R} zahlen für jeden Stamm. Im Tannengrund wird nichts umsonst gefällt.' }] },
 { id: 'holz_schatz', t: 'Durch den Wald zum Schatz', icon: 'gem', need: 'rtres', txt: '{C} hat gehört, dass der Gang-Schatz der {R} kaum bewacht wird. Die Holzfäller kennen Wege, die auf keiner Karte stehen.', o: [
  { l: 'Den Schatz holen', d: 'Schatzraub – Krieg möglich.', e: { steal: 1 }, ok: 'Das Team geht im Morgennebel los. Heute Nacht entscheidet sich, wer Waldkönig bleibt.' },
  { l: 'Nur auskundschaften', d: 'Infos, kein Risiko.', def: 1, e: { crep: 3 }, ok: '{C} kommt mit Lageplänen und Tannennadeln im Haar zurück.' }] }]);
A7('Kojoten', [
 { id: 'koj_tank', t: 'Der durstige Konvoi', icon: 'fuel', txt: 'Ein Konvoi der {R} muss am Truckstop der Kojoten tanken. {C} könnte den Diesel strecken – oder den Preis verdreifachen.', o: [
  { l: 'Diesel strecken', d: 'Geld, Groll bei {R}.', p: 0.7, e: { m: 14000, crep: 5, ten: 10, op: -10, gv: 'deal' }, ok: 'Die Trucks der {R} bleiben zwanzig Kilometer weiter liegen. Abschleppen kostet extra – bei den Kojoten.', f: { h: 6 }, no: 'Ein Fahrer riecht am Tankrüssel. Es gibt Ärger an der Zapfsäule.' },
  { l: 'Fairer Preis', d: 'Geld und Frieden.', def: 1, e: { m: 5000, op: 10 }, ok: 'Die {R} tanken, zahlen und hupen zum Abschied. Seltene Höflichkeit in der Wüste.' }] },
 { id: 'koj_schatz', t: 'Ein Kojote heult nach Gold', icon: 'gem', need: 'rtres', txt: '{C} hat gehört, dass der Gang-Schatz der {R} nur von zwei müden Wachen bewacht wird. Die Kojoten kommen nachts, mit dem Wind.', o: [
  { l: 'Den Schatz holen', d: 'Schatzraub – Krieg möglich.', e: { steal: 1 }, ok: 'Das Team fährt ohne Licht los. Heute Nacht heult die Wüste.' },
  { l: 'Nur auskundschaften', d: 'Infos, kein Risiko.', def: 1, e: { crep: 3 }, ok: '{C} kommt mit Fotos und Sand in den Stiefeln zurück.' }] }]);
G['Holzfäller'] = G['Holzfäller'].concat([
 { id: 'wholz_wald', t: 'Krieg im Unterholz', icon: 'tree-pine', q: 'war', txt: 'Die {R} haben sich am Waldrand eingegraben. {C} will sie zwischen den Tannen stellen – aber im Wald stehen auch die Hütten der Köhler.', o: [
  { l: 'Den Wald durchkämmen', d: 'Block zurück, Verluste.', p: 0.65, e: { cap: 1, cas: 2, rcas: 3, crep: 10 }, ok: 'Äxte, Schrot und Nebel. Am Abend räumen die {R} den Waldrand.', f: { cas: 4, rr: 3 }, no: 'Die {R} haben Stolperdrähte gespannt. {C} verliert Leute im Unterholz.' },
  { l: 'Die Forststraße sperren', d: 'Langsam, ohne Blut.', def: 1, e: { rwy: 12, h: 3 }, ok: 'Gefällte Stämme blockieren jede Zufahrt. Den {R} geht der Nachschub aus.' },
  { l: 'Den Wald anzünden', d: 'Brutal – trifft auch die Dörfler.', e: { rcas: 3, civ: 2, h: 16, ehre: -6 }, ok: 'Der Hang brennt. Die {R} fliehen, die Köhler verlieren alles.' }] }]);
G['Kojoten'] = G['Kojoten'].concat([
 { id: 'wkoj_wasser', t: 'Krieg ums Wasser', icon: 'droplet', q: 'war', txt: 'Die {R} kontrollieren den einzigen Brunnen an der Oase. {C} will ihn zurück – oder vergiften.', o: [
  { l: 'Die Oase stürmen', d: 'Block zurück, Verluste.', p: 0.65, e: { cap: 1, cas: 2, rcas: 3, crep: 10 }, ok: 'Staub, Schüsse, Palmen. Am Abend trinken die Kojoten wieder aus ihrem Brunnen.', f: { cas: 4, rr: 3 }, no: 'Die {R} haben die Dünen besetzt. {C} kommt nicht durch.' },
  { l: 'Die Wasserlaster abfangen', d: 'Langsam, ohne Blut.', def: 1, e: { rwy: 12, h: 3 }, ok: 'Kein Wasser, keine Moral. Die {R} sitzen auf dem Trockenen.' },
  { l: 'Den Brunnen vergiften', d: 'Brutal – trifft auch die Oase.', e: { rcas: 3, civ: 2, h: 16, ehre: -6 }, ok: 'Die {R} ziehen ab. Die Oase wird für Monate unbewohnbar.' }] }]);
root.NS_GDEC = G; if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
