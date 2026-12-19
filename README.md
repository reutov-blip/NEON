# NEON/SYNDIKAT – Gang-Sandbox (Version 2.2.1)

- `web/` – das komplette Spiel (HTML5 Canvas + JavaScript, offline, keine Abhängigkeiten).
  - `sim.js` = Simulation (läuft auch in Node): Gangs, Charaktere, Respekt-Stufen, Besitz, Geschäfte, Einfluss, Errungenschaften, Blutfehden, Wetter, Zeitung.
  - `ui.js` = Oberfläche (Karte, Rangliste, Charakterprofil, Gang-Imperium, Zeitung/Chronik, Statistik).
  - `art.js` = prozedurale Porträts und Wappen (SVG), `audio.js` = prozedurale Musik und Soundeffekte (WebAudio), `icons.js` = Lucide-Icons.
  - `img/` = Bezirksbilder (KI-generiert, WebP; `-s` = kleine Version).
- `android/` – minimale WebView-Hülle (Manifest, MainActivity, Icons).
- `build-apk.sh` – baut `dist/neon-syndikat-v1.0.apk` (`VC=10 VN=1.0.0 bash build-apk.sh`) debug-signiert ohne Gradle (Android SDK: build-tools 35, platform android-34, JDK 17+). Den Debug-Keystore `android/debug.keystore` selbst erzeugen (keytool), er ist nicht im Quell-ZIP.
- Tests:
  - `node tools/simtest.js <Seeds> <Tage>` – Headless-Simulation mit Konsistenzprüfungen.
  - `tools/tools.js`, `uitest.js`, `shots2.js` – UI-Tests/Screenshots mit puppeteer-core + Chrome.
- Im Browser testen: `web/index.html` öffnen. Debug: `?demo=60&pause=1&seed=4242&view=map|gang|gangimp|net|ars|event|tip|district|rank|char|news|paper|war|wardetail|talks|city|ticker|warpaper|tpaper|dec&sandbox=1` (v0.6: `&forcehq=<Gang>` lässt ein HQ fallen, `&kp=gd_` zeigt eine Gang-Entscheidung) (zusätzlich `&z=0.5&cx=..&cy=..&nopanels=1&ff=krieg&live=1&scroll=mow`).
- Tempo: 1× = 60 s pro Tag, 2× = 30 s, 4× = 15 s, 8× = 7,5 s, 16× = 3,75 s (siehe auch Tooltips an den Tempo-Knöpfen).
- v0.4: Isometrische 2,5D-Stadt (`web/map.js`, Chunk-Cache, Hochhäuser im Finanzviertel, 104 Ortstypen mit eigener Optik, Adresse und Wirkung), gestaffelter Live-Ticker nach Uhrzeit, weniger Wiederholungen, Einzelfestnahmen mit Fallakten (Ermittlung → Festnahme → U-Haft → Prozess → Urteil/Freispruch → Haft, Ausbruch, Kronzeuge), Entscheidungs-Events mit Optionen, Bündnisstufen, Hochzeiten, Geiseln, Gesandte, Vasallen, Intrigen, Erzähler (Kassandra/Phoebe/Randy), Ruhmeshalle (Top 10 toter Legenden mit Lebensgeschichte, bleibt über Spiele erhalten). Spielstände gzip-komprimiert; Stände aus v0.3 sind nicht kompatibel (Hinweis beim Start).
- v0.3: Stadt 36×22 mit zehn Vierteln, zehn Gangs, Spannung → Verhandlung → Krieg (Scharmützel → Fehde → Offener Krieg → Totaler Krieg), Kriegsarchiv mit „Man of the War“, Beamte, Straßenrennen/Turniere, Aufträge, ~60 Ticker-Geschichten. Spielstände aus v0.2 sind nicht kompatibel (Hinweis beim Start, alter Stand wird entfernt).

## Version 2.2.1 – „Bosse behalten ihre Namen“
Build: `VC=23 VN=2.2.1 bash build-apk.sh` → `dist/neon-syndikat-v2.2.1.apk` (versionCode 23). Test: `node tools/v221test.js`.

- Amtierende Bosse werden nie umbenannt: weder beim Laden alter Spielstände noch beim Gangwechsel. Das gilt auch, wenn ihr Name aus keiner oder aus einer fremden Gang-Liste stammt (z. B. „Kobra“ bei den Oni, „Nox“ bei Block 404). Gestürzte Bosse behalten den Namen, solange sie in ihrer Gang bleiben.
- Der behaltene Name bleibt stadtweit vergeben: Keine andere Figur bekommt ihn, auch nicht die Gang, aus deren Liste er stammt.
- **Kleiner Ratenkauf (Mittelklasse):** Jedes Gangmitglied in Freiheit (Gang ab Stufe 2) mit Erspartem kann Autos von 30.000 bis 149.999 $ auf Raten kaufen: 25 % Anzahlung, Rest in 20 Raten alle 3 Tage. Höchstens 1 Vertrag pro Person und 3 gleichzeitig pro Gang, unabhängig vom großen Vertrag ab 150.000 $. Zuerst zahlt der Käufer; fehlt Geld, springt die Gang nur ein, wenn ihre Kasse danach noch mindestens 80.000 $ hat. Nach 6 offenen Raten wird gepfändet. Der Ticker bleibt still (nur seltene Pfändungen); den Kauf sieht man im Lebenslauf, in der Garage und im Fuhrpark.
- **Fix:** Ein Folgeakt einer Paten-Audienz ging verloren, wenn am selben Tag ein Ära-Dekret anstand. Jetzt wird er nachgeholt (verfällt nach 15 Tagen, wenn die Hauptperson nicht mehr lebt).
- **Schnellere Tests:** `bash tools/runall.sh` läuft parallel über die CPU-Kerne (längste Tests zuerst, simtest in 6 Teilen), `bash tools/runall.sh --quick` prüft nur die Kerntests (unter 1 min). `tools/simcache.js` speichert gemeinsame Zwischenstände (neues Spiel + N Tage) in `/workspace/exp/simcache`, automatisch neu bei jeder Code-Änderung. `bash tools/measure.sh <Ordner>` misst Autokäufe, Abdeckung und Balance mit allen Seeds parallel.

## Version 2.2 – „Raten & Rufnamen“
Build: `VC=22 VN=2.2 bash build-apk.sh` → `dist/neon-syndikat-v2.2.apk` (versionCode 22). Screenshots: `screenshots/v2.2/`. Test: `node tools/v22test.js`.

- **Ratenkauf beim Händler:** Bosse und die Führungsriege (Kader) können Autos ab 150.000 $ auf Raten kaufen: 20 % Anzahlung aus eigener Tasche, der Rest in 30 Tagesraten. Zuerst zahlt der Käufer, die Gangkasse bürgt für den Rest. Pro Gang läuft höchstens ein Ratenvertrag (auch Ultra-Raten zählen mit). Nach 6 verpassten Raten pfändet der Gerichtsvollzieher wie bei den bisherigen Raten. Solange der Vertrag läuft, kann der Wagen weder getauscht noch verkauft werden. Diebstahl, Beschlagnahmung oder ein verlorenes Pink-Slip-Rennen beenden den Vertrag. Der Ticker meldet nur auffällige Käufe (ab 300.000 $ oder selten), den Rest sieht man im Lebenslauf, in der Garage („Auf Raten: noch X von 30 Raten“) und im Fuhrpark (Abschnitt RATENVERTRAG, Wagen markiert „AUF RATEN“). Die Boni sind moderat (etwas Ruf und Ansehen, +4 Hitze).
- **Spitznamen pro Gang:** `web/nicks.js` enthält für jede der 15 Gangs 208–258 eigene Spitznamen in ihrem Stil (Oni japanisch, Cuervos lateinamerikanisch, Holzfäller Wald und Jagd, Kojoten Wüste und Western …). Jeder Name gehört genau einer Gang, und stadtweit ist jeder Name nur einmal vergeben. Abspaltungen nutzen die Liste ihrer Muttergang, Zivilisten eine neutrale Liste.
  - Gangwechsel: Unbekannte Überläufer bekommen in der neuen Gang innerhalb von 3 Tagen einen neuen Namen (mit Eintrag im Lebenslauf). Bekannte Figuren (Ruf ≥ 100 oder Boss/Kader), deren Name aus ihrer früheren Gang stammt, behalten ihn.
  - Alte Spielstände: Lebende mit unpassendem Namen werden nach derselben Regel umbenannt, Tote behalten ihren Namen.
- **Gang-Lackierung entfernt:** Mechanik, Bonus, Garagen-Glow, Badge, Fuhrpark-Kachel und Texte sind weg. Alte Spielstände laden weiter (Lackier-Daten und die Lebenslauf-Zeilen werden beim Laden entfernt). Der Reiter Fuhrpark bleibt: Kennzahlen (jetzt mit Ø-Wert), Gang-Stil, Lieblingsklassen, Garagen, Ratenvertrag, Nachtrennen.

## Version 2.1 – „Unikate & Garagen“
Build: `VC=21 VN=2.1 bash build-apk.sh` → `dist/neon-syndikat-v2.1.apk` (versionCode 21). Screenshots: `screenshots/v2.1/`. Test: `node tools/v21test.js`.

- **Start-Orte:** Jede Gang besitzt zum Start ihr Heimatgebiet (11–12 Felder) samt 10 typischen Orten ihres Viertels – z. B. die Holzfäller Wildmetzgerei, Brennhütte, Hubertushütte und Sägewerk im Tannengrund, die Kojoten Truckstop, Mirage Motel, Mine und Flugfeld in der Glutwüste. Das gilt für alle 15 Gangs gleich.
- **6 neue Unikat-Großprojekte** (Großsägewerk Hollerbach, Schnapsbrennerei „Moorgeist“, Jagdgesellschaft-Lodge im Tannengrund; Rodeo-Stadion „Sundown“, Tiefbrunnen & Wasserturm, Schmugglerpiste „Crane Field“ in der Glutwüste) mit eigenen Bildern. Sie laufen exakt nach den Regeln der bestehenden Unikate (Bauwettlauf, fester Ort, Sabotage, Eroberung) – jede Gang mit Land im Viertel kann sie bauen.
- **111 neue Fahrzeuge** (267 insgesamt), angelehnt an reale Vorbilder mit fiktiven Namen: Isar-Sportlimousinen und Kantencoupés, Stern-Limousinen und Geländewagen „Gipfel G“, Kronmeister-Chauffeurlimousinen, Heckmotor-Elfer, Toro-Supersportler, Mittelklasse (Passat-, Golf-, Corolla-artig), Geländewagen, Mafia-Limousinen, Lowrider, Chopper, Superbikes, Enduros, Wüstenbuggys und Rallye-Lkw, Langholz-Lkw, Rückezug, Pickups. Neue Klassen „Wüste“ und „Truck“. Jedes Fahrzeug hat ein eigenes Garagenbild (640×480, dunkle Werkstatt, keine Logos/Schrift).
- **Lieblingsklasse:** Jede Figur hat eine Lieblingsklasse aus Gang-Stil (Holzfäller Gelände/Trucks, Kojoten Wüstenfahrzeuge, Cuervos/Saints Lowrider, Zaren Mafia/Luxus, Oni/Drachen Tuner …), Rolle (Bosse Luxus), Alter (Junge Sport/Motorrad) und Geld (Arme Schrott/Mittelklasse). Rund zwei Drittel (64–65 %) der Autokäufe passen dazu (wer sich das Lieblingsauto nicht leisten kann, spart lieber). Anzeige in der Garage und im neuen Gang-Reiter **Fuhrpark**.
- **Autowelt** (moderate Boni, Ticker nur bei auffälligen Fällen):
  - Nachtrennen (selten, 3–6 Gangs, Preisgeld, Gang-Wetten, Unfälle);
  - Fluchtwagen: Das Auto des Coup-Fahrers beeinflusst die Flucht um höchstens ±6 %;
  - Tuning (Motor/Fahrwerk/Optik, je 3 Stufen) für mehr Wert, Tempo und etwas Ansehen;
  - Autodiebstahl (erzeugt Groll) und Polizei-Beschlagnahmung (gestohlene oder teure Wagen heißer Gangs);
  - Oldtimer gewinnen 8 % pro Jahr (bis +80 %); beim Tod erbt ein Gangmitglied den Wagen (Familie zuerst, Eintrag im Lebenslauf);
  - Gang-Lackierung zählt zum Fuhrpark und bringt der Gang etwas Ansehen;
  - Autohändler, Schrottplatz und Gebrauchtmarkt: Der Wert hängt von Zustand und Tuning ab, und ärmere Mitglieder kaufen gebraucht.
- **Ehrenhalle-Rekord „Teuerste Garage“ (TEST):** Schalter `const TOP_GARAGE = true;` in `web/sim.js`. Steht er auf `false`, ist der Rekord komplett weg, auch in alten Spielständen (siehe PLAN.md).
- Nicht eingebaut: Car-Meets, Verfolgungsjagden, Autos als Geschenk.
- APK verkleinert (26,6 → 23,4 MB): Fahrzeug-, Orts-, Block- und Zeitungsbilder mit `tmp/v21/recomp.py` neu kodiert (pro Bild die niedrigste WebP-Qualität mit SSIM ≥ 0,955–0,965, ohne sichtbaren Unterschied).

## Version 2.0.2 – „Ohne Neon in Wald und Wüste“
Build: `VC=20 VN=2.0.2 bash build-apk.sh` → `dist/neon-syndikat-v2.0.2.apk` (versionCode 20). Screenshots: `screenshots/v2.0.2/` (Block-Popups, Kontaktbögen aller Wald-/Wüstenbilder vorher/nachher).

- Alle Straßenblock-Bilder in Tannengrund (Holzfäller) und Glutwüste (Kojoten) neu gemalt: jedes Gebäude hat ein eigenes Bild im Stil der Ortsbilder – Laternen, Feuer, Mondlicht, keine Neon-Symbole, keine Schrift. 160 Motive ersetzt, 54 neue dazu (Tannengrund 114, Glutwüste 100 Motive; 982 stadtweit).
- Wald und Wüste bekommen nur noch eigene Motive (vorher landeten bis zu 14 Neon-Motive aus Klein-Havanna, Industriegürtel usw. in der Wüste). Alte Stände werden beim Laden umgestellt (`natMigrate`).
- Popup-Titel in Wald und Wüste ohne pinken Neon-Glow (heller Text, dunkler Schatten).
- Blocknamen ab Zeile 27 lesbar („Block ZF11“ statt „Block `11“).
- Neuer Test `tools/natblktest.js` (22 Prüfungen, u. a. Pixelprüfung auf Neon-Leuchtfarben).

## Version 2.0.1 – „Zusammenhängende Stadt“
Build: `VC=19 VN=2.0.1 bash build-apk.sh` → `dist/neon-syndikat-v2.0.1.apk` (versionCode 19). Screenshots: `screenshots/v2.0.1/` (Karte vorher/nachher gesamt, Nacht, Nordrand, Südrand, Label, Ortsbilder-Kontaktbögen).

### Karte
- Die Stadt hängt jetzt in einem Stück zusammen: Tannengrund (Holzfäller) grenzt im Norden direkt an die Stadtviertel, die Glutwüste (Kojoten) im Süden direkt an Klein-Havanna. Kein Wüsten- oder Waldstreifen mehr zwischen den Vierteln.
- Wüste nur noch als Außenrand im Süden (auch um die Ecken), Nadelwald als Außenrand im Norden. Das Flair der Viertel (Holzhäuser, Lehmbauten) bleibt im Viertel.
- Gang-Namen über den HQs werden auf dunkler Unterlage über allen Symbolen gezeichnet („HOLZFÄLLER“ war von einem Symbol verdeckt). Das Coup-Fadenkreuz ist in der Gesamtansicht nicht mehr riesig.
- Die Autobahn-Zufahrt Nord (A7) ist als Konvoi-Startpunkt wieder erreichbar (in v2.0 vom Rand abgeschnitten).

### Bilder
- Alle 20 Ortsbilder der beiden neuen Gangs, die HQs Hollerbach-Hof und Fort Mirage, die Randbilder und beide Viertelbilder sind neu gemalt: natürliches Licht (Laternen, Feuer, Mond), keine Neonschilder, keine Schrift.

### Spielstände
- `layoutMigrate`: v2.0-Stände werden umgebaut. Felder, die jetzt Rand sind, verlieren ihren Besitz; benannte Orte ziehen an ihren neuen Platz im Viertel; Geschäfte ziehen auf ein passendes eigenes Feld um. Jede Gang bekommt das verlorene Gebiet an der eigenen Grenze zurück (Gebietsgröße ±0 im Test-Stand). Alle übrigen Besitzverhältnisse bleiben.

### Tests & Leistung
- Neu `tools/contigtest.js` (93 Prüfungen): Zusammenhang, kein Rand zwischen den Vierteln, Rand nur außen, Migration. `bash tools/runall.sh` 46 Testskripte, alle grün.
- Abdeckung Tag 300: 86,1–86,4 % (v2.0: 85,1–86,9 %), alle 15 Gangs leben. Leistung unverändert (`tools/perf_v201.txt`).

## Version 2.0 – „Fünfzehn Viertel“
Build: `VC=18 VN=2.0 bash build-apk.sh` → `dist/neon-syndikat-v2.0.apk` (versionCode 18). Screenshots: `screenshots/v2.0/`. Alte Spielstände werden beim Laden migriert (`mapMigrate`: Karte 44×26 → 44×35, zwei neue Gangs, alle alten Besitzverhältnisse bleiben).

### Zwei neue Gangs und Viertel
- **Holzfäller** (Tannengrund, Norden, Grün #9bbf6a): Wald- und Dorfclan, HQ „Hollerbach-Hof“ (+15 % Verteidigung, +20 % Waffen), Titel Waldkönig/Oberförster/Revierjäger/Holzknecht, Exklusiv-Geschäft Jagdgesellschaft „Hubertus“, Festival „Axtwurf am Sägewerk“, 3 Gang-Schätze, 11 Gang-Events, Revier „Forstwache Tannengrund“.
- **Kojoten** (Glutwüste, Süden, Rosa #ff8fa3): Wüsten- und Rodeo-Gang, HQ „Fort Mirage“ (+160 $/Tag, Rekruten), Titel Big Boss/Rechte Hand/Trail Boss/Greenhorn, Rodeo-Arena „Rattlesnake“, Wüstenrallye „Glutlauf“, 3 Schätze, 11 Events, „Sheriffbüro Glutwüste“.
- Je 96 Porträts (gleicher Stil/Anzahl wie die anderen Gangs), Wappen, HQ-Grafik, 10 Orte mit Bild + Ortsgeschichten, Viertelbild, Straßennamen, Diplomatie/Startbalance; 176 neue Straßenblock-Motive (928 gesamt, stadtweit eindeutig).

### Karte
- Lebendigere Stadt: Hochhausformen (Krone, Zwillingstürme, Staffelbau, Spitze) mit Helipads, Antennen mit Warnlicht und Neonkanten, L- und Stufenbauten, Straßenfarbe je Viertel, Zebrastreifen, Alleebäume, Parks mit Spielplatz/Beeten/Brunnen/Bänken, Dorf- und Adobe-Bauten, Kakteen und Felsen. Alles im Chunk-Cache vorgezeichnet, keine fahrenden Fahrzeuge. Minimap entfernt.
- Gangs füllen Lücken schneller: Abdeckung Tag 300 (3 Seeds) 73 % → 86 % aller einnehmbaren Felder.

### Spiel
- Eindeutige Spitznamen, Entscheidungen zeigen beteiligte Personen (anklickbar), Groll skaliert mit der Schwere (Kriegsgrund ab Schwere 20), Konvoi-Überfälle erzeugen mehr Groll, Tote behalten ihren Titel „(†)“, Schulden/Rache enden mit dem Tod.
- Topbar: Umschalter Promis ⇄ Polizei statt eigenem Polizei-Knopf; Gang-Reiter „Routen“; Charakter-Reiter „Garage“ (Blättern/Wischen, Kulisse je Klasse).
- Paten-Audienzen ohne Hinweistext und Filmkennzeichnung, 27 neue Stadt-Audienzen.
- 100 neue Fahrzeuge (156 gesamt), jedes mit eigenem Bild.

### Tests & Leistung
- `tools/v20test.js` (44 Prüfungen) + `bash tools/runall.sh` (45 Testskripte, 895 Einzelprüfungen, alle grün). Leistung: `tools/perf_v20.txt`.

## Version 1.6 – „Paten-Update II“
Build: `VC=17 VN=1.6 bash build-apk.sh` → `dist/neon-syndikat-v1.6.apk` (versionCode 17). Screenshots: `screenshots/v1.6/` (`tools/v16shots.js`, 24 Bilder). Neu `web/audienz.js` (Paten-Audienzen, reine Daten); `web/trib.js` (Tribunal) ist entfernt.

### Gang-Respekt statt Geld als Macht
- „Gang-Ruf“ heißt jetzt **Gang-Respekt** (0–1000). Der frühere Gang-Wert „Respekt“ heißt **Ansehen**, der persönliche Wert der Figuren bleibt **Respekt**.
- Rangliste: Macht = Gang-Respekt (Balken 0–1000, Herkunft „Woraus sich der Gang-Respekt speist“). Prognose, „Kampf um die Spitze“ (Punkte Vorsprung, Ziel-Werte, Tempo), Machtwechsel und Wochen-Ticker (ab 1 Platz) beruhen darauf. Die 30-Tage-Grafik und die rechte Grafik sind entfernt. Alte Ranglisten-Historie in $ wird beim Laden verworfen.
- Ehrenhalle (Gang-Chronik) zeigt Live-Werte, die Kategorie heißt „Höchster Respekt“.

### Gang-Fenster
- Anführer: Bild, Name, Grunddaten und **Merkmale** (z. B. GIERIG). Die Persönlichkeitsbalken sind hier entfernt.
- **Ressourcen zum Antippen** mit eigenem Aufschlüsselungs-Fenster: **Geld** (Einnahmen/Ausgaben der letzten 7 Tage), **Ansehen** und **Hitze** (Ursachen und Abkühlung je Tag, aus echten Simulationsphasen protokolliert), dazu die zwei neuen Kennzahlen **Schlagkraft** (Mitglieder × Bewaffnung × Ansehen, mit Formel) und **Einfluss** (Ø der vier Sektoren, mit Anteilen). Mitglieder/Waffen als Kachel sind entfernt.
- Rechte Spalte: „Charakter lesen“ ist entfernt. Dort steht jetzt die **Mitgliederliste** (Limit, aktiv / im Knast / verletzt). Imperium aufgeräumt: rechts „Führung & Erfolge“. Nur die Tabelle „ROLLEN · N MITGLIEDER“ ist weg, die Rollen-Mechanik bleibt.

### Paten-Audienzen statt Tribunal
- Das Unterwelt-Tribunal ist vollständig entfernt (Spielstände werden migriert). Die Dekrete bleiben.
- **47 Audienzen + 3 Folgeakte**, jeweils 3–4 Antworten. Jede Audienz hat einen Bittsteller mit Bild und Namen, die Anrede „Pate, …“ und eine eigene Inszenierung mit Folgen-Chips je Option. Es gibt verzögerte und mehrstufige Folgen (Spätfolgen, Folgeakte) und Rückschläge.
- Nichts blockiert: Unbeantwortete Audienzen laufen mit der Standardantwort aus.

### Persönlichkeit wirkt
- Neu verdrahtet:
  - Intrigen-Art und Intrigant nach Persönlichkeit: grausam → Mord, charismatisch → Abwerben, gierig → Sabotage; ehrgeizige/grausame Bosse intrigieren öfter.
  - Putschdruck sinkt mit dem Charisma des Bosses und mit Paranoia über 60. Geschworene Führungskräfte haben halben Druck.
  - Paranoide Figuren geraten bis zu 20 % seltener ins Visier der Ermittler.
- Bereits vorhanden und geprüft: Kriegslust, Diplomatie, Verrat, Ausgaben, Event-Wahl der NPC sowie Verbrechen, Duelle, Rache und Beförderung.
- **Merkmale für alle Figuren** (12: Ehrgeizig, Treulos, Loyal, Paranoid, Brutal, Charismatisch, Gierig, Bescheiden, Sorglos, Bequem, Besonnen, Unscheinbar). Sie werden aus den Werten abgeleitet (1–3 je Figur). Neutrale Figuren erhalten ihr ausgeprägtestes Merkmal. Die Merkmale stehen im Kopf des Charakterfensters mit Kurzwirkung und Tooltip. Alte Spielstände werden migriert.

### Charakterfenster
- Reiter **Übersicht / Lebenslauf / Besitz & Auszeichnungen**.
- Lebenslauf als Zeitleiste nach Monaten.
- Block „Wirkung im Spiel“: was die Persönlichkeit konkret bewirkt (Boss bzw. Mitglied).

### Justiz
- Fallkarten und die Kacheln unter „Abgeschlossen“ (Festnahmen, Urteile, Freisprüche, Großrazzien) sind antippbar. Sie zeigen Wer / Wo / Was / Urteil / Tag aus einem echten Justiz-Protokoll.
- Jede Akte hat eine Detailansicht mit Verlauf.

### Live-Ticker & Gott-Werkzeug
- Konvoi-Routinemeldungen (Abfahrt, Ankunft, Wegezoll, Bestechung usw.) sind aus dem Live-Ticker entfernt. **Konvoi-Überfälle/Feuergefechte und Polizei-Beschlagnahmungen bleiben.** Der Konvoi-Verlauf im Gang-Fenster bleibt vollständig.
- „Gedanken lesen“ ist ersetzt durch **„Treueprobe erzwingen“** (Beobachten, 55 Schatten, 7 Tage Abklingzeit). Die wackeligste Führungskraft (Loyalität < 40 oder Putschdruck > 35) fliegt. Der Rest schwört neu (20 Tage halber Putschdruck, Loyalität +5/+8). Bis zu 2 illoyale Mitglieder gehen. Der Boss wird misstrauischer, der Zusammenhalt steigt, die Moral sinkt.

### Tests, Balance & Leistung
- `node tools/v16test.js` – 67 Prüfungen. Sie decken ab: Ehrenhalle live, Rangliste/Prognose nach Gang-Respekt, Herkunftsprotokoll, Tribunal-Entfernung und Migration, alle Audienzen und Optionen, Ketten, Treueprobe, Konvoi-Ticker-Filter, Persönlichkeitswirkung, Merkmale und Migration, Charakter-Reiter, Justiz-Protokoll, deutsche Texte, Speichern/Laden.
- `tools/v16shots.js`: 30 UI-Prüfungen und 24 Screenshots.
- Angepasst: v15test, balance15 (Audienzen statt Tribunal; jedes zweite Spiel mit zufälligen Spielerantworten), tickeraudit10, godtest, roletest, v09uitest, v12test, arsenaltest, trophtest, evtest.
- `runall`: **44/44 grün**.
- `balance15` 6×400:
  - Paten-Entscheidung alle 3,5 Tage · 84 Audienzen je Spiel · Rückschläge ca. 8 % der beantworteten Audienzen · 5,7 Spätfolgen je Spiel · 1,0 Dekrete/Ära;
  - Kriegsziel erreicht 36 % · 7,7 Nachfolgen · größte Gang 10 % der Blocks · 13 Gangs leben · Ø Kasse an Tag 150: 81 000 $.
- Leistung (`tools/perf_v16.txt`, gleicher Lauf v1.5 → v1.6):
  - Browser: lauf1x 161 → 162 ms/s · lauf4x 196 → 190 · lauf16x 332 → 325 · HiDPI 18,2 → 15,7 ms/Frame · Akku-Modus 10,6 → 9,4 ms/Frame.
  - Simulation je Tag Ø 20,3/23,7/31,8/37,0 → 20,3/26,0/34,0/38,7 ms (+0–9 %, ca. 2 ms je Spieltag, nicht spürbar).

## Version 1.5 – „Ären-Update“
Build: `VC=16 VN=1.5 bash build-apk.sh` → `dist/neon-syndikat-v1.5.apk`. Screenshots: `screenshots/v1.5/` (`tools/v15shots.js`). Logik in `web/paten.js` (Ären, Dekrete, Tribunal, Großprojekte), `web/trib.js` (20 Tribunal-Geschichten, reine Daten; in v1.6 entfernt) und neu `web/gchron.js` (Gang-Chronik, Moral/Zusammenhalt, interne Events, Auszeichnungen).

### Entfernt
- **Dynastien, Ambitionen und Ruhm** komplett (Daten, Boni, Anzeigen, Ziele). Nachfolge ist schlicht: die **Rechte Hand** übernimmt, sonst die/der Angesehenste; der **Anführer-Verlauf** bleibt (Gang-Chronik).
- **Trophäen** im Imperium → ersetzt durch **Auszeichnungen** (Gang-Events vergeben Auszeichnungen an Mitglieder). Stromausfall bleibt entfernt, keine Fahrzeuge auf der Karte.
- Gang-Events laufen **nur intern** (keine Host-Events zwischen Gangs mehr, keine Trophäen).

### 20 Ären × 50 Tage (Zyklus 1000 Tage, danach von vorn)
Jede Ära: umkämpfte Vorteile (Favoriten-Bonus für die Spitzenreiter der Disziplin), Nachteile für alle und eine Chaos-Phase. Wertung: wer in der Disziplin ≥ 10 Punkte und Platz 1 erreicht, gewinnt die Ära (Chronik-Meilenstein). Oben links zeigt der Knopf **Pate** die aktuelle Ära (Kurzname + Resttage, rot im Chaos); im Paten-Büro Tab **Ära** mit Rangliste, Zyklus-Raster und vergangenen Ären.

| # | Start | Ära | Disziplin | Vorteile | Nachteile | Chaos |
|---|---|---|---|---|---|---|
| 1 | Tag 0 | Straßenära | Blocks erobern | Zulauf +8 % | Spannungsaufbau +10 %, Coup-Beute −10 %, Luxus-Nachfrage −25 %, kein mg/sniper | Bandenkrieg-Fieber (6 T) |
| 2 | Tag 50 | Prohibition | Warenrouten fahren | Konvoi-Warenwert +10 %, Warenrouten +30 % | Razzia-Risiko +15 %, Hitze/Tag +0,1 | Zoll-Blockade (12 T) |
| 3 | Tag 100 | Blutvergießen | Kämpfe & Kriege gewinnen | Zulauf +5 % | Spannungsaufbau +20 %, Coup-Beute −10 %, Friedensbereitschaft −3 Pkt. | Bandenkrieg (10 T) |
| 4 | Tag 150 | Korruption | Polizei & Beamte schmieren | Bestechungen +60 %, Hitze/Tag −0,15 | Schmiergeld +20 % | Polizeistreik (10 T) |
| 5 | Tag 200 | Wirtschaftswunder | Geschäfte betreiben | Einkommen +6 %, Spannungsaufbau −10 % | Zulauf −8 % | Steuerfahndung (8 T) |
| 6 | Tag 250 | Ära der Meisterdiebe | Coups & Konvoi-Überfälle | Coup-Beute +20 %, Coup-Planung +40 % | Razzia-Risiko +10 % | Großfahndung (ganze Ära) |
| 7 | Tag 300 | Rauschzeit | Drogenblocks halten | Luxus-Nachfrage +40 %, Einkommen +3 % | Hitze/Tag +0,25 | Drogenschwemme (6 T) |
| 8 | Tag 350 | Stille Jahre | Wenig Hitze, kein Krieg | Friedensbereitschaft +4 Pkt., Hitze/Tag −0,25 | Coup-Beute −10 %, Zulauf −5 % | Razzien-Chaos (10 T) |
| 9 | Tag 400 | Neon-Glamour | Sehr seltene Ware & Promis | Luxus-Nachfrage +30 %, Konvoi-Warenwert +5 % | Hitze/Tag +0,1 | Klatschpresse (ganze Ära) |
| 10 | Tag 450 | Wettrüsten | Waffen kaufen | Waffenpreise −15 % | Spannungsaufbau +10 %, Einkommen −3 % | Waffenembargo (12 T) |
| 11 | Tag 500 | Landnahme | Blocks erobern | Zulauf +8 % | Spannungsaufbau +15 %, Einkommen −3 % | Grenzkonflikte (10 T) |
| 12 | Tag 550 | Ära der Container | Warenrouten fahren | Konvoi-Warenwert +8 %, Warenrouten +20 % | Wareneinkauf +10 % | Hafenstreik (8 T) |
| 13 | Tag 600 | Ära der Syndikate | Bündnisse & Pakte halten | Friedensbereitschaft +4 Pkt., Einkommen +3 %, Spannungsaufbau −15 % | Zulauf −8 % | Verräterjagd (10 T) |
| 14 | Tag 650 | Straßenfieber | Mitglieder anwerben | Zulauf +15 % | Unterhalt +5 %, Einkommen −3 % | Ausgangssperre (10 T) |
| 15 | Tag 700 | Krypto-Rausch | Geschäfte betreiben | Einkommen +5 %, Coup-Beute +10 % | Hitze/Tag +0,15 | Börsencrash (5 T) |
| 16 | Tag 750 | Eiserne Faust | Wenig Hitze, kein Krieg | Hitze/Tag −0,2, Schmiergeld −20 % | Razzia-Risiko +30 % | Ausnahmezustand (ganze Ära) |
| 17 | Tag 800 | Vendetta | Kämpfe & Kriege gewinnen | Krankenhauszeit −15 % | Spannungsaufbau +20 %, Kopfgeld-Risiko +50 %, Friedensbereitschaft −2 Pkt. | Blutfehde (8 T) |
| 18 | Tag 850 | Ära der Stars | Sehr seltene Ware & Promis | Luxus-Nachfrage +20 %, Einkommen +4 % | Schmiergeld +15 % | Skandalwelle (10 T) |
| 19 | Tag 900 | Goldene Jahre des Schwarzmarkts | Waffen kaufen | Waffenpreise −15 %, Konvoi-Warenwert +5 % | Razzia-Risiko +5 % | Hafen-Razzien (ganze Ära) |
| 20 | Tag 950 | Ära der Legenden | Coups & Konvoi-Überfälle | Coup-Beute +15 %, Coup-Planung +30 % | Spannungsaufbau +10 % | Götterdämmerung (ganze Ära) |

### Paten-Dekrete (eins pro Ära)
Zu Beginn jeder Ära schlägt der Pate drei Dekrete vor; ohne Wahl gilt der erste Vorschlag. Jedes Dekret hat Vor- **und** Nachteil:

| Dekret | Wirkung |
|---|---|
| Omertà | Überläufer-Risiko −50 %, Zulauf −8 % |
| Steueroase | Unterhalt −10 %, Verteidigung −8 % |
| Waffenruhe des Paten | Friedensbereitschaft +5 Pkt., Spannungsaufbau −15 %, Coup-Beute −10 %, Zulauf −5 % |
| Freie Jagd | Spannungsaufbau +15 %, Krankenhauszeit −20 %, Razzia-Risiko +15 % |
| Offener Hafen | Konvoi-Warenwert +8 %, Warenrouten +20 %, Hitze/Tag +0,1 |
| Schutzpakt mit dem Präsidium | Razzia-Risiko −30 %, Schmiergeld +30 % |
| Rekrutierungsoffensive | Zulauf +12 %, Unterhalt +6 % |
| Waffenmonopol | Waffenpreise −15 %, Hitze/Tag +0,1 |
| Geldwäsche-Amnestie | Einkommen +4 %, Hitze/Tag +0,15 |
| Kopfgeld-Verbot | Kopfgeld-Risiko −60 %, Coup-Beute −8 % |
| Ehrenkodex | Überläufer-Risiko −30 %, Friedensbereitschaft +3 Pkt., Einkommen −3 % |
| Kriegsrecht der Unterwelt | Verteidigung +10 %, Spannungsaufbau +10 %, Unterhalt +5 % |

### Unterwelt-Tribunal
Alle ~3–4 Tage eine Entscheidung (blockiert nichts, ignorieren kostet Zusammenhalt). 20 Geschichten nach großen Gangsterfilmen, 2–3 Schritte, Optionen mit Erfolgswahrscheinlichkeit und Rückschlag (Gegenausgang):

| Geschichte | Vorbild | Knoten |
|---|---|---|
| Ein Angebot, das man nicht ablehnen kann | Der Pate | 2 |
| Der Pferdekopf | Der Pate | 3 |
| Die Taufe | Der Pate | 2 |
| Der Kuss des Todes | Der Pate II | 2 |
| Der Maulwurf | Departed / Gomorrha | 2 |
| Der entführte Bruder | Gomorrha | 2 |
| Der korrupte Captain | Der Pate | 2 |
| Der Unberechenbare | Goodfellas | 2 |
| Die Welt gehört dir | Scarface | 3 |
| Der Zählraum | Casino | 2 |
| Die Reporterin | Gomorrha / Sopranos | 2 |
| Romeo und Julia | West Side Story / Gomorrha | 2 |
| Der alte Boss | The Irishman | 2 |
| Zu schön, um wahr zu sein | Heat | 2 |
| Der letzte Wunsch | Der Pate / Gomorrha | 2 |
| Der Kronzeuge | Goodfellas | 2 |
| Die Hochzeit | Der Pate | 2 |
| Doppeltes Spiel | Peaky Blinders | 2 |
| Die Sezession | Gomorrha | 2 |
| Die Therapiestunde | Die Sopranos | 1 |

**Fraktionsintrige** (in 7 Geschichten zusätzlich, eigener Zwischenschritt): die Lager um zwei Figuren **gegeneinander ausspielen** → *vermitteln* · *aufhetzen/ausspielen* (Erfolg → Kompromat-Schritt, sonst Putsch) · *heimlich bewaffnen* (Ausschalten oder Abspaltung) · *Beweise fälschen* (Säuberung oder Hitze/Zusammenhalt-Verlust). Kompromat-Schritt: **Marionette** (der Rivalen-Boss tanzt 60 Tage nach deiner Pfeife: Frieden +3, sein Einkommen −4 %), **an die Polizei verpfeifen** (Razzia beim Rivalen) oder **an die Rivalen verkaufen** (Geld, sie erhalten Kompromat und Verteidigung +4 %), oder verwahren. Weitere Motive: Erpressung/Kompromat, Unterstützen einer Seite, Überläufer, Putsch, Abspaltung, Säuberung, Verrat an Polizei/Rivalen.

### Gang-Chronik (Gang-Akte → Tab „Chronik“)
Moral & Zusammenhalt (reagieren auf Gebiet, Gefallene, Kasse, Kriegsausgang, Machtwechsel und Events) · Meilensteine · Ehrenhalle · Gefallenen-Gedenkstätte · Alte Rivalitäten · Anführer-Verlauf · Auszeichnungen · Kompromat · Großprojekte. Auszeichnungen erscheinen an **drei Stellen**: Chronik, kompakt „AUSZEICHNUNGEN DER GANG“ im Imperium, und im Charaktermenü (Liste mit Event, Tag, Anzahl).

### Interne Gang-Events (je ca. 3 pro Gang und 100 Tage)
| Event | Auszeichnung | Wirkung |
|---|---|---|
| Initiationsritual | Blutsbruder-Abzeichen | Neue Mitglieder schwören Treue: Loyalität der Neuen +8, Zusammenhalt +3. |
| Schießtraining | Scharfschützen-Abzeichen | Munition kostet: Moral +3, Können der Teilnehmer steigt. |
| Poker-Nacht | Goldenes Blatt | Zusammenhalt +2 – manchmal endet es im Streit. |
| Grillfest im Hof | Grillmeister-Schürze | Moral +4, Zusammenhalt +4, alle etwas loyaler. |
| Gedenkfeier für die Gefallenen | Ehrenband der Gefallenen | Zusammenhalt +5, Moral +2, die Freunde der Toten rücken zusammen. |
| Beförderungszeremonie | Rangabzeichen | Ruf und Loyalität des Beförderten steigen, Zusammenhalt +2. |
| Internes Straßenrennen | Asphalt-Krone | Moral +2, der Sieger gewinnt Ruf – Unfälle kommen vor. |
| Boxturnier | Goldener Handschuh | Moral +3, Zusammenhalt +1, blaue Augen inklusive. |
| Siegesfeier | Siegerorden | Nach einem gewonnenen Krieg: Moral +5, Respekt +1. |

### Großprojekte (2–3× Bauzeit gegenüber v1.4)
6 Unikate (je Stadt einmal, Viertel-gebunden) + 6 je Gang (höchstens drei davon je Gang). Bau kann sabotiert oder durch Eroberung verloren werden.

| Projekt | Ort | Bauzeit | Wirkung |
|---|---|---|---|
| Casino-Palast | Unikat: Neon-Meile, Strandpromenade, Klein-Havanna | 95 T | +5 % Einkommen |
| Hafen-Kran-Imperium | Unikat: Hafenviertel | 100 T | Konvois +12 % Warenwert |
| Bestechungsnetz im Rathaus | Unikat: Altstadt, Finanzviertel | 105 T | Hitze −1 pro Tag |
| Untergrund-Tunnelnetz | Unikat: Industriegürtel, Bahnhofsviertel, Chinatown | 110 T | Der Boss entkommt Festnahmen zu 50 % |
| Schattenbank | Unikat: Finanzviertel, Villenhügel | 110 T | +3 % Einkommen, Coup-Beute +10 % |
| Untergrund-Arena | Unikat: Industriegürtel, Klein-Moskau, Nordblock | 90 T | Zulauf +10 %, Verteidigung +3 % |
| Nachtclub-Kette | je Gang | 70 T | Zulauf +8 % |
| Hinterhof-Klinik | je Gang | 65 T | Krankenhauszeit −25 % |
| Waffenschmiede | je Gang | 70 T | Waffenpreise −10 % |
| Festung im Hauptquartier | je Gang, im HQ | 80 T | Verteidigung +10 % |
| Waschsalon-Kette | je Gang | 75 T | +2 % Einkommen, Hitze −0,3 pro Tag |
| Abhörzentrale | je Gang | 75 T | Razzia-Risiko −20 %, Überläufer-Risiko −20 % |

### Ganzheitliche Prüfung (Verzahnung)
Alle Systeme wurden im Zusammenspiel geprüft (Langläufe 1100 Tage, 30 Seeds × 300 Tage Konsistenz, Balance-Läufe). Gefunden und behoben:
1. **Paten-Entscheidungen verdrängten Polizei- und Promi-Entscheidungen** (eine offene Paten-Karte blockierte alle anderen) → laufen jetzt unabhängig.
2. **Mitgliederzahl driftete** bei Tribunal-Verletzungen, internen Event-Unfällen (Rennen, Boxen) und bei einem Putsch gegen einen inhaftierten Boss mit Vize (alter Boss blieb Boss) → korrekt gezählt, Ex-Boss wird einfaches Mitglied.
3. **Moral & Zusammenhalt waren praktisch starr** (Ø 53/51 nach 1100 Tagen) → reagieren jetzt auf Gebietsgewinn/-verlust, Gefallene, leere Kasse, Kriegsausgang (Sieg +6/+3, Niederlage −7/−4) und Machtwechsel (−3/−6). Zusammenhalt senkt Abspaltungs- und Überläufer-Risiko, Moral den Kampfwert – damit wirken Events, Tribunal und Krieg spürbar ineinander.
4. **Ären ohne Dekret**, wenn niemand wählte (Standard war „Kein Dekret“) → der erste Vorschlag gilt; jetzt genau 1 Dekret pro Ära.
5. **Fraktionen waren zu dünn**: „Marionette“ war nur ein Etikett → echte Fraktionsintrige mit Wirkung (siehe Tribunal), in 7 Geschichten eingebaut.
6. **Coup-Ären (Meisterdiebe, Legenden) hatten nie einen Sieger** – Coups allein waren zu selten → Konvoi-Überfälle zählen mit; Disziplin heißt „Coups & Konvoi-Überfälle“.
7. **Großprojekte wurden abgehakt statt gewählt** (57 fertige in 1100 Tagen, jede Gang baute fast alles) → höchstens 3 frei baubare Projekte je Gang; Bauen ist eine Entscheidung.
8. Kleinere Fehler: Absturz bei Nachtauktion ohne Ware, erzwungene interne Events ohne Vorbedingung, zu breiter Pate-Knopf (jetzt zweizeilig: Pate + Ära · Resttage), Hilfe-Texte aktualisiert, tote Trophäen-Funktionen entfernt, Konvoi-Verlauf eingeklappt.

### Tests, Balance & Leistung
- `node tools/v15test.js` – 77 Prüfungen (Ären-Zyklus inkl. Wrap bei Tag 1000, Chaos, Wertung, Dekrete, alle 20 Tribunal-Ketten mit Zufallsvarianten, 14+ Rückschläge, Fraktionsintrige/Marionette/Verkauf, Takt, Chronik-Meilensteine, Nachfolge, nur interne Events, Auszeichnungen an 3 Stellen, Großprojekte, Migration v1.4 → v1.5).
- Angepasst: trophtest (jetzt Auszeichnungen), evtest, pstest, v12test, routetest, roletest, v09uitest, arsenaltest; v13test/balance13q ersetzt durch v15test/balance15q. `runall`: **43/43 grün**.
- `balance15` 6×400: Paten-Entscheidung alle 3,8 Tage · 1,0 Dekrete/Ära · 57 Tribunal-Geschichten/Spiel · Rückschläge 10 % der Schritte · 0 Spaltungen durch Ignorieren · 6,7 Nachfolgen · Kriegsziel erreicht 34 % · 16 fertige Großprojekte (21 begonnen, 3 sabotiert) · 2,8 interne Events je Gang/100 Tage · 16 Auszeichnungen je Gang · Moral-Streuung SD 9,7, Zusammenhalt SD 6,5 (Min 35) · Ticker-Anteil der neuen Meldungen 4 % · größte Gang 10 % der Blocks · 13 Gangs leben · Kasse Tag 150 Ø 71 k$ · Ära umkämpft: 2,3 Gangs mit ≥ 10 Punkten, Abstand Zweiter/Erster 0,82.
- Leistung (`tools/perf_v15.txt`, gleicher Lauf v1.4 → v1.5): Simulation je Tag 19,7/22,9/31,1/38,7 → 18,7/23,0/29,3/37,3 ms · lauf1x 193 → 190 ms/s · lauf4x 215 → 224 · HiDPI 18,4 → 19,2 ms/Frame · Akku-Modus 12,2 → 11,3 ms/Frame – keine Verschlechterung über Messrauschen.

## Version 1.4 – „Schwarzmarkt-Update“
Build: `VC=15 VN=1.4 bash build-apk.sh` → `dist/neon-syndikat-v1.4.apk`. Screenshots: `screenshots/v1.4/` (`tools/shots14.js`). Neue Logik in `web/arms.js` (Katalog, Modelle, Händler, Vertrauen, Aufträge, Auktionen; wird von `sim.js` installiert wie `ops.js`/`paten.js`).

### Arsenal-Fenster (Gang-Akte → Arsenal)
- **Links:** nur was die Gang wirklich besitzt, nach Kategorie, mit Seltenheit, Kampfwert und Anzahl. Drei Tabs: **Bestand · Katalog · Legenden**.
- **Katalog:** 14 Kategorien (Pistolen, MPs, Sturmgewehre, Schrotflinten, Scharfschützen, Schwere Waffen, Nahkampf, Sprengstoff, Schutzwesten & Schilde, Fahrzeuge (abstrakt, nie auf der Karte), Funk & Abhörtechnik, Störsender & Tech, Medkits, Tarnung) → Modelle nach Seltenheit → Modell-Detail mit allen Varianten (Standard, erweitertes Magazin, Leuchtpunkt, Neon-Lackierung, Schalldämpfer, Zielfernrohr, Keramikplatten, vergoldet …), Preis, Kampfwert, Perk, welcher Händler es ab welcher Stufe führt und **welches Mitglied welcher Gang** es trägt. Alles ist antippbar (auch in der Charakter-Akte: neuer Block **Ausrüstung**).
- **66 Modelle** in Gewöhnlich / Selten / Sehr selten (Kampfwert 1,00 / ≈ 1,18 / ≈ 1,33, Preis ×1 / ×2,6 / ×6,5), 42 davon mit kleinem eigenen Perk (Leise, Präzise, Überfall, Bollwerk, Coup-Werkzeug, Aufklärung, Panzerung, Heilung, Unsichtbar; jeweils nur wenige Prozentpunkte). Beispiele: Smart-Pistole „Zielchip“, Rail-Pistole „Funke“, Flüster-MP „Stille Nacht“, Neuro-MP „Synapse“, Gauss-Karabiner „Blitz“, Gauss-Gewehr „Railgun“, Minigun „Kreissäge“, Mono-Katana „Mondschnitt“, EMP-Granaten, Thermit-Ladung, Ballistischer Schild, Nano-Panzerweste „Zweite Haut“, Gepanzerter Transporter, IMSI-Catcher, Drohnen-Späher „Libelle“, Nachtsichtbrillen, Störsender-Rucksack, Cyberdeck „Netzläufer“, Nano-Medkit „Phönix“, Thermo-Tarnmantel. Kampfwert je Mitglied bleibt bei 1,25 gedeckelt.
- **Rechts: Schwarzmarkt-Netzwerk** statt „wer hat was gekauft“: laufende/letzte Auktion, Geheimangebot, je Händler Vertrauensleiste der gewählten Gang (Stufenmarken), Wochenangebote (gesperrte mit Schloss und Stufe), laufende und erledigte Aufträge.

### Händler & Vertrauen
- **Der Straßen-Schieber „Kalle Kaliber“** (leicht, Handfeuerwaffen, MPs, Straßenware) ↔ Rivale **Die Hafen-Witwe „Mama Ferro“** (Flinten, Gewehre, Sprengstoff, Tarnung). **Der Ex-Militär-Kontakt „Major a. D. Strelnik“** (schwere Westen, Sturmgewehre, MG, Gepanzerter Wagen; Vertrauen wächst nur langsam) ↔ Rivale **Der Netrunner „Glitch“** (geheim, muss erst entdeckt werden; High-Tech, Störsender, Cyber-Chip).
- Vertrauen 0–100 % je Gang und Händler, Stufen **1 Fremde** (nur Gewöhnliches, +30 %) · 2 Bekannte · **3 Geschäftspartner** (Seltenes, Schalldämpfer, −10 %) · 4 Vertraute · **5 Blutsbrüder** (Sehr seltenes, Hinweise auf Legenden, −20 %). Jeder Händler hat immer eine einfache Pistole und eine einfache Weste (Überschneidung).
- Wachstum durch Umsatz, **Aufträge** (Lieferung beschützen, Militär-Kiste klauen, Schulden eintreiben, Konkurrenz ausbremsen – mit echten Folgen: Geld, Beute, Festnahme, Verletzte, Spannung) und Treue; Kauf beim Rivalen kostet Vertrauen. Die KI wählt Händler nach Eigenschaften, Krieg, Hafen-Geschäften und Vertrauen.

### Legenden
14 Unikate, nie zum Spielstart, nie im Katalog (Legenden-Tab zeigt „???“ bis entdeckt), z. B. Gepanzerter Wagen „Bunker“ (500 k$), Prototyp-Exoskelett „Titan“ (380 k$), Cyber-Chip „Ares-7“ für Kampf-Roboter (450 k$). Wege: **Geheimangebot** bei 100 % Vertrauen im Ticker („Ich habe einen gepanzerten Wagen reinbekommen. Nur 1 Stück. Wer zuerst 500.000 $ auf den Tisch legt, kriegt ihn.“), **Schwarzmarkt-Auktion** (alle 25–50 Tage; Legende oder Posten sehr seltener Ware; Kaution, sichtbare Gebote, Ticker + Schlagzeile), **Coup im Militärdepot** (nach Gerücht), Waffenkonvoi. Höchstens 2 Legenden je Gang. Paten-Entscheidung „Schwarzmarkt-Auktion“ und Gott-Werkzeug **„Auktion manipulieren“** (Geld; dafür entfällt „Börsenmanipulation“, weiter 10 je Kategorie). Alte Spielstände behalten ihre Legenden.

### Konvoi-Waren in vier Stufen
gewöhnlich (u. a. Gebrauchte Handys, gepanschte Energy-Drinks) · selten (Militär-Elektronik, Gefälschte Kunst, Designer-Drogen …) · sehr selten (Neuro-Drogen, Schwarzmarkt-Implantate, Krypto-Wallets …) · **legendäre Ladung** als einmalige Fuhre (KI-Kern „Prometheus“, Bernsteinzimmer-Paneele) mit Ankündigung und Schlagzeile. Routen bleiben bei 15–25 % der Einnahmen.

### Kriegsziele
Tribut leichter (Blocks abnehmen oder klar nach Kriegspunkten überlegen), Siegfrieden mit Tribut oder gehaltenem Zielblock zählt als erreicht. Ergebnis `balance13` 8×300: **32 %** der Kriegsziele erreicht (22 % direkt + Siegfrieden), Kriege 32,2/Spiel, größte Gang ≈ 10 % der Blocks.

### Tests
- `node tools/dealertest.js` – 51 Prüfungen (Katalog, Seltenheit/Preise, Perks, Besitz je Mitglied, Stufen & Rabatte, Überschneidung, Exklusivität, Aufträge, Geheimangebot, Auktion inkl. Kaution/Gebote/Schlagzeile, Posten-Auktion, Legenden-Limit, Militärdepot, Spieler-Haken, Waren-Stufen, Migration, Langlauf).
- `arsenaltest`, `balance11` (Schwarzmarkt-Ziele), `routetest` (4 Warenstufen), `balance13` (Kriegsziel-Quote) angepasst; alles in `tools/runall.sh`.

### Balance & Leistung (Endstand)
- `runall`: 42/42 grün (neu: dealertest; robuster gemacht: couptest, routetest, v12test, warlogtest-Migration nimmt Nachmeldungen wie „Wettsensation“ mit).
- `balance11` 12×300: 161 Schwarzmarkt-Käufe/Spiel · 6,1 Auktionen (Abstand Ø 40 Tage) · 36 Aufträge · 2,2 Legenden im Umlauf · 1,1 legendäre Konvoi-Ladungen · 76 % der Gangs mit klarem Stammhändler · Vertrauen Stufe 1–5: 71 / 8 / 8 / 7 / 6 % · Kasse Median 134 k$ · Kampfwert Ø 1,00 · alle HART-Ziele ✓.
- `balance10` 12×300: Kriege 32,2/Spiel · Routen 21,2 % der Einnahmen · Kasse Tag 150 80,7 k$ · größte Gang 9,9 % der Blocks. `balance13` 8×300: Kriegsziel erreicht 32 % (22 % direkt), aufgegeben 6 %.
- Leistung (`tools/perf_v14.txt`, gleicher Lauf wie v1.3): lauf1x 174 ms/s (v1.3 169), lauf4x 208 (214), Simulation je Tag in Node gleich; HiDPI-Frame 19,6 ms (v1.3 17,1), Akku 14,4 ms (10,7). A/B mit v1.3-Oberfläche auf v1.4-Simulation: ebenfalls 19,1 ms → die Mehrkosten im HiDPI-Lauf kommen vom anderen Stadtzustand (Zufallsverlauf), nicht vom neuen Code; weiter klar unter 33 ms.

## Version 1.3 – „Paten-Update“
Build: `VC=14 VN=1.3 bash build-apk.sh` → `dist/neon-syndikat-v1.3.apk`. Screenshots: `screenshots/v1.3/` (`tools/shots13.js`). Neue Logik in `web/paten.js` (wird von `sim.js` installiert wie `ops.js`).

Inspiriert von Crusader Kings, Europa Universalis, Civ 7 und Humankind – aber als Gangster-Spiel und ohne Menü-Wüste: sechs Mechaniken, die tief in Bestehendes greifen (Kriege, Coups, Konvois, Intrigen, Nachfolge, Rekorde, Ticker, Zeitung), dazu Paten-Entscheidungen und vier neue Gott-Werkzeuge. **Ein** neuer Einstieg: der Knopf **„Pate“** in der Kopfleiste (Abzeichen = offene Paten-Entscheidungen).

### Die Mechaniken
- **Dynastien & Nachfolge (CK):** Jede Gang gehört einer Familie (Prestige-Stufen Emporkömmlinge → Bekannte Familie → Alte Familie → Große Dynastie → Legendäre Dynastie, je Stufe +2 % Rekruten). Blutsverwandte gehen bei der Nachfolge vor der Rechten Hand; „Familienzuwachs“ bringt Söhne, Töchter, Neffen in die Gang. Stirbt der Boss, kann eine **Nachfolgekrise** ausbrechen (Erbe gegen Rivale, 5–7 Tage, Rekruten −30 %, Einkommen −8 %): Erbe hält, Rivale übernimmt oder die Gang spaltet sich. Übernimmt eine fremde Familie (Putsch, Vize), bleiben 30 % Prestige, die alte Dynastie wandert ins Archiv. Gang-Akte → Tab **Dynastie** mit Stammbaum.
- **Ambitionen:** Jeder Boss hat ein Lebensziel (Rache an …, Viertel beherrschen, Reichtum, Nummer eins der Stadt, Großprojekt besitzen) mit Frist (140–180 Tage). Die KI handelt danach (Rache/Viertel heizen Spannung gezielt an). Erfüllt: Respekt +4, Ruf +8, Ruhm +3; verpasst: Respekt −2.
- **Kompromat:** Aufgeflogene Intrigen und Spitzel liefern belastendes Material (max. 3 je Ziel, verfällt nach 140 Tagen). Einsatz: **erpresster Frieden** im Krieg, **Schweigegeld** (6 % der Kasse, 5–40 k$) oder ein **Überläufer**. 25 % Gegenschlag-Risiko (Spannung, Hass).
- **Kriegsziele (EU):** Jeder Krieg hat ein Ziel: Block erobern, Tribut erzwingen (2 Blocks abnehmen) oder Kopf des Bosses (bei Rache). Die KI greift den Zielblock gezielt an, bei „Kopf“ gibt es Anschläge schon ab der Fehde. Erreicht → Kapitulation mit Tribut oder Reparationen, Diktatfrieden hält 20 Tage länger. Zieht sich der Krieg und bricht die Moral, wird das Ziel aufgegeben. Angezeigt in Kriegskarte und Kriegsdetail.
- **Ären & Ruhm (Civ/Humankind):** Vier Ären à ≈ 95–115 Tage mit eigenen Regeln: Straßenära (Rekruten +10 %, kein MG/Scharfschützengewehr), Ära der Syndikate (Einkommen +6 %, Frieden eher), Ära der Kartelle (Luxusware +50 %, Hitze +35 %), Ära der Konzerne (Einkommen +10 %, Coup-Beute +15 %, Hitze −30 %). Übergang mit Ära-Krise (Großrazzia-Welle, Drogenschwemme, Börsencrash, Bandenkrieg-Fieber). Ruhm für Kriegssiege, volle Coups, Platz eins, Rekorde, Ambitionen, Großprojekte – die Ruhmreichste wird **„Gang der Ära“** (100 Tage +3 % Einkommen).
- **Großprojekte (Wunder):** Fünf Unikate der Stadt – Nachtclub-Imperium (+15 % Zulauf), Casino-Palast (+5 % Einkommen), Hafen-Kran-Imperium (Konvois +12 % Warenwert), Bestechungsnetz im Rathaus (Hitze −1/Tag), Untergrund-Tunnelnetz (Boss entkommt Festnahmen zu 50 %). Bauwettlauf (max. 2 Baustellen je Projekt, Verlierer bekommen 50 % zurück), Sabotage, Eroberung. Statisches Hex-Symbol auf der Karte (gold = fertig, gestrichelt mit Fortschrittsring = Baustelle).
- **Paten-Entscheidungen:** Höchstens eine alle 3–5 Tage (Ø ≈ 4,5), öffnen sich **nie von selbst**, blockieren keine normalen Entscheidungen; ohne Antwort entscheidet nach 3 Tagen die Straße. Themen: Nachfolgekrise, Bauwettlauf, Kompromat-Angebot, Kriegsziel in Reichweite, Ambition eines Bosses.
- **Gott-Werkzeuge (weiter je Kategorie genau 10):** neu *Erbe vergiften* (Gewalt), *Kompromat zuspielen* und *Großprojekt sabotieren* (Intrige), *Ära vorantreiben* (Events). Entfernt (schwächste/doppelte): Drive-by, Raub-Gerücht, Info leaken (→ Kompromat), Filmdreh.

### Paten-Büro (Knopf „Pate“)
Tabs: Entscheidungen (offen + zuletzt entschieden, aktuelle Ära) · Dynastien (alle Familien, Erbe, Ambition mit Fortschritt) · Ären & Ruhm (Regeln, Krise, Ruhm-Rangliste, vergangene Ären) · Großprojekte (Status, Besitzer, Baustellen, Kartensprung).
Rangliste-Detail zeigt Dynastie & Ruhm. Neue Schlagzeilen: Neue Ära, Gang der Ära, Nachfolgekrise, Kriegsziel erreicht, Großprojekt. Neue Rekorde: Längste Dynastie, Ruhmreichste Ära.

### Tests
- `node tools/v13test.js` – 36 Prüfungen, je Mechanik (Ären, Erbe/Fremde Nachfolge/Krise, Ambitionen, Kompromat, Kriegsziele, Großprojekte/Tunnel/Casino/Eroberung, Paten-Takt, Gott-Werkzeuge, Save-Migration, saubere Texte).
- `node tools/balance13.js 8 400` – Takt & Balance der neuen Mechaniken; `balance13q.js` (Kurzlauf) läuft in `tools/runall.sh`.

### Balance & Leistung (Endstand)
- `balance13` 8×400: Paten-Entscheidung alle 4,3 Tage · 9,8 Nachfolgen/Spiel (26 % Blutlinie, 1,4 Krisen) · 52 Ambitionen (Erfolg 53 %) · Kompromat 41 gesammelt / 30 eingesetzt · Kriegsziel erreicht 13 % (aufgegeben 13 %) · 3 Ären · 6,5 Großprojekte begonnen / 4,8 fertig · v1.3-Ticker-Anteil 1 % · größte Gang 11 % der Blocks · 12,9 Gangs am Ende.
- `balance10`/`balance11`: alle harten Ziele weiter erfüllt (Kriege 31,6/Spiel, Kasse Tag 150 77,8 k$, Coup-Vollerfolg 44,5 %, Routen 20,8 %).
- Leistung (`tools/perf_v13.txt`): Simulation pro Spieltag gleich/leicht schneller als v1.2 (Paten-Logik ≈ 0,1 ms/Tag), HiDPI-Frame 17,0 ms (v1.2 gleicher Lauf 16,3 ms), Akku-Modus 9,7 ms.


## Version 1.2
Build: `VC=13 VN=1.2 bash build-apk.sh` → `dist/neon-syndikat-v1.2.apk`. Screenshots: `screenshots/v1.2/` (`tools/shots12.js`, `tools/shots12b.js`).

### Erster Krieg nicht mehr immer Zaren gegen Kings
- Ursache: Der Auftakt („Alte Rechnung“) wählte deterministisch das Paar mit der höchsten Punktzahl aus Grenze × Stärke. Die Startkarte (feste HQs, feste Anführer-Eigenschaften) machte dabei fast immer Kings–Zaren zum Sieger: 53 % aller Auftakte und 47 % aller ersten Kriege.
- Neu: gewichtete Zufallswahl über alle Nachbar-Paare (HQ-Abstand ≤ 16, kein Pakt). Gewicht = Nähe/Grenze × Feindschaft × Ehrgeiz und Grausamkeit der Anführer.
- Ergebnis (`tools/firstwartest.js`, 60 Seeds): 24 verschiedene Paare, das häufigste Paar 8,3 %, Kings–Zaren 3,3 %, erster Krieg im Median an Tag 10.

### Rangliste
- Tab **Gangs** neu:
  - Sortierung nach Macht, Revier, Kasse, Mitgliedern, Kriegssiegen und Form;
  - Pfeile für die Veränderung seit gestern und seit einer Woche, 30-Tage-Sparkline und Kriegsform (letzte 5 Kriege);
  - Krone für Platz 1; Gangs, in die du eingegriffen hast, sind markiert;
  - ausgeschiedene Gangs stehen grau mit ihrem Ende (ausgelöscht, geschluckt, fusioniert);
  - Antippen öffnet ein Detail mit Macht, Anführer, Platz, Revier, Kasse, Mitgliedern, Kriegsbilanz, Machtkurve und Platz-Verlauf.
- Neuer Tab **Machtwechsel**:
  - Chronik der Nummer eins: Wer muss mindestens 2 Tage in Folge vorn liegen, wie lange hielt der Vorgänger.
  - Bonus für den neuen Spitzenreiter: Ruf +5, Respekt +2.
  - Dazu die Aufsteiger und Absteiger jeder Woche.
- Neuer Tab **Prognose „Wer kippt als Nächstes?“**:
  - Kipp-Risiko aus sichtbaren Faktoren: Überdehnung, Blutverlust, Kriege, Kriegsmüdigkeit, leere Kasse, Boss im Knast, Absturz in der Rangliste, Hitze;
  - außerdem „Kampf um die Spitze“ und „In Form“.
- Neue Mechanik **Rangliste der Woche** (alle 7 Tage, wenn eine Gang um mindestens 2 Plätze steigt oder fällt):
  - Aufsteiger: Ruf +4, Respekt +2 und eine Woche lang 15 % mehr Zulauf;
  - Absteiger: Respekt −2.
  - Erscheint im Ticker; ein Machtwechsel kommt auch auf die Titelseite.

### Kriegsarchiv
- Kriegskarten zeigen Teilnehmer, Dauer, Grund, Opfer, Revierwechsel, Sieger und ein Revanche-Etikett.
- Filter: alle, laufend, beendet und je Gang.
- Zusammenfassung: meiste Kriege, meiste Siege, blutigster Krieg, längster Krieg, offene Revanchen.
- Das Kriegsdetail hat eine Mini-Zeitleiste: Eskalationsstufen, Verluste pro Tag und den entscheidenden Tag ▲.
- Neue Tabs:
  - **Schlachtfelder**: die meistumkämpften Blocks und Viertel;
  - **Helden & Verluste**: Man of the War, die tödlichsten Kämpfer, eine Verlusttabelle je Gang;
  - **Gründe & Revanche**: Statistik der Kriegsgründe und die Revanche-Liste.
- Neue Mechanik **Revanchefeldzug**:
  - Wer einen Krieg mit mindestens 2 verlorenen Blocks oder mindestens 6 Toten verliert, schwört Rache.
  - Nach 35–70 Tagen kann er mit 8 % Chance pro Tag einen Revanchekrieg erklären („Revanche (Kriegsname)“).
  - Bedingungen: kein laufender Krieg mit dem Gegner, mindestens 75 % von dessen Stärke, weniger als 4 aktive Kriege in der Stadt.

### Rekorde & Zahlen
- Waffen-Rangliste und alle Arsenal-Rekorde (z. B. „Größtes Arsenal“) sind entfernt; alte Spielstände werden bereinigt.
- 8 neue Rekorde: Blutigster Krieg, Meiste Kriegssiege, Blitzaufstieg (Blocks in 30 Tagen), Reichster Tag, Meiste Geiselnahmen, Meiste Verratsfälle, Zäheste Gang (überstandene Eingriffe), Höchste Wahlspende. Insgesamt sind es jetzt 16 Rekorde.
- Jede Karte zeigt die Verfolger auf Platz 2 und 3 mit Wert und „fehlen x %“ (oder „gleichauf“).
- „Knapp dran!“ erscheint, wenn ein Verfolger aktuell mindestens 90 % des Rekords erreicht (bei Ereignis-Rekorden: höchstens 5 % Abstand).
- Offene Rekorde zeigen den besten aktuellen Kandidaten.

### Arsenal+
- Neue Waffen: Revolver (normal) und Maschinengewehre (sehr selten; Bonus bei der Verteidigung im Krieg).
- Neue Kategorie **Ausrüstung**. Sie zählt nicht als Waffe, und Fahrzeuge sind nur ein Wert, nie auf der Karte. Jede Art hat eine moderate Wirkung:
  - Panzerwesten: weniger Verluste;
  - Fluchtwagen & Transporter: Coup +bis 3 %-Pkt., Konvoi-Überfall +4 %-Pkt.; können beim Coup verloren gehen;
  - Funk & Abhörtechnik: Spitzel werden eher enttarnt, Abwehr gegen Konvoi-Überfälle;
  - Medkits: retten bis zu 20 % der Verwundeten und werden dabei verbraucht;
  - Tarnung & falsche Papiere: weniger Hitze, Razzien beschlagnahmen bis zu 30 % weniger.
- Beschaffung: Händler, Waffenkonvoi-Beute, Hafen-Kontakte, Handel. Verluste: Razzien, Diebstahl, Coups.
- 3 neue legendäre Unikate: Maschinengewehr „Eiserne Jungfrau“, Colt „Sonntagsprediger“, gepanzerte Limousine „Der Sarg“ (nur als Wert). Insgesamt sind es 11.
- Der Arsenal-Tab zeigt alle 9 Waffenarten nach Seltenheit und einen eigenen Bereich AUSRÜSTUNG mit der aktiven Wirkung.

### Waren in drei Stufen
- Jede Anlage hat einen Warenpool mit 29 Waren:
  - billig (z. B. Zigaretten, Fake-Klamotten, Schwarzbrand, Raubkopien);
  - normal (z. B. Container-Ware, Hehlerware, Chemikalien, Gras);
  - luxus (z. B. Kokain, Diamanten, Luxusuhren, Kaviar & Champagner, Luxusautos).

  | Stufe | Wert | Nachfrage | Risiko |
  |---|---|---|---|
  | billig | ×0,75 | 45 % | Polizei −1,5 %-Pkt., Überfall ×0,8 |
  | normal | ×1,05 | 43 % | – |
  | luxus | ×1,75 | 12 % | Polizei +5 %-Pkt., Überfall ×1,4, +2 Hitze bei Ankunft |

- Die Stufe steht als Etikett in der Routenliste, im Konvoi-Detail und in der Gang-Akte (dort mit dem Warenmix der letzten 30 Konvois).
- Luxusware erscheint im Ticker. Ein Überfall auf einen Luxus-Konvoi bekommt eine eigene Schlagzeile.
- Der Anteil der Warenrouten an den Gang-Einnahmen liegt bei 20,5 % (Ziel 15–25 %).

### Feinschliff
- Überlagerungen blenden weich ein (160–200 ms).
- Panels haben eine Neon-Kante, Abschnittsüberschriften einen Neon-Balken mit Verlaufslinie.
- Tabs leuchten, Chips und Karten reagieren auf Hover und Tippen; „Knapp dran!“-Karten pulsieren zweimal.
- Schmale Neon-Scrollbalken.
- Alles nur in CSS und nur in Menüs. Die Karte bekommt keine Animation. Akku-Modus, lowfx und „Bewegung reduzieren“ schalten es ab.

### Tests
- Neu: `tools/v12test.js` (44 Prüfungen) und `tools/firstwartest.js`; `routetest` hat jetzt +9 Prüfungen zu den Warenstufen. Alle drei sind in `tools/runall.sh`.
- Angepasst:
  - `balance11`: bis 11 Unikate;
  - `v09uitest`: neue Ranglisten-Bedienung;
  - `maplesbar`: vergleicht beide Renderer mit derselben Revierverteilung.
- Leistung: `tools/perf_v12.txt` (lauf1x 161 ms/s, 4× 198 ms/s, 16× 381 ms/s, HiDPI 15,6 ms je Frame) ist nicht schlechter als v1.1.

## Version 1.1
Build: `VC=12 VN=1.1 bash build-apk.sh` → `dist/neon-syndikat-v1.1.apk`. Screenshots: `screenshots/v1.1/` (00 = Karte v1.0.1 zum Vergleich). Befund mit Zahlen: `tmp/v11/befund.md`.

### Spannungsbogen & Feedback
- **Alte Rechnung (Auftakt):** Am Tag 2 steht zwischen zwei Nachbar-Gangs eine alte Rechnung (Groll, Spannung, Titelseite); nach 6–12 Tagen fallen die ersten Schüsse. Erster Krieg im Schnitt an Tag 9 statt Tag 42.
- **Regisseur:** Nach 10 Tagen ohne Titelseite (und höchstens einem laufenden Krieg) kocht der heißeste Konflikt hoch: Grenzzwischenfall (echter Krieg) oder Provokation (Spannung + Groll). Längste Flaute Ø 13,8 → 9,3 Tage.
- **Weniger Spam:** Wiederholte Spitzel-Enttarnungen desselben Gang-Paars (20 Tage) laufen nur noch intern; Gedenken nur für echte Größen; Kriegsbeginn/-ende nur bei relevanten Kriegen auf der Titelseite.
- **Eingriffs-Bilanz:** Drei Tage nach jedem Gott-Werkzeug meldet der Ticker, was daraus wurde – Folgeereignisse aus der Kausalkette und die Veränderung der betroffenen Gangs (Mitglieder, Blocks, Hitze, neue Kriege, Spannung).

### Neue Mechaniken
- **Presse-Image:** Titelseiten prägen das Bild jeder Gang (Skandale, Morde ↔ Galas, Hits, Bündnisse). Gute Presse = mehr Rekruten, weniger Hitze; schlechte Presse = umgekehrt. Anzeige in der Gang-Übersicht und im Presse-Barometer der Stadtlage.
- **Bürgermeisterwahl:** Alle 60 Tage Wahlkampf (Amtsinhaberin gegen Herausforderin mit gegensätzlicher Linie), heimliche Spenden der Gangs, Wahlnacht als Titelseite. Law & Order = 60 Tage mehr Polizei, Spender der Gegenseite unter Beobachtung; lockere Linie = weniger Razzien, der größte Spender hat die Bürgermeisterin in der Tasche. Stadtlage → „Rathaus · Bürgermeisterwahl“.
- **Aufstieg & Fall:** Überdehnte Imperien zerbrechen („Imperium zerbricht“: ein Bezirkschef nimmt seinen Bezirk mit), ausgeblutete Gangs werden vom starken Nachbarn geschluckt („Geschluckt!“), in Lücken entstehen neue Gangs.
- **Arsenal (t87u):** Acht Waffentypen mit Seltenheit (Klingen/Schlagstöcke, Pistolen, Schrotflinten, MPs, Sturmgewehre, Scharfschützengewehre, Sprengstoff, Panzerwesten) und acht legendäre Unikate (z. B. „Vergoldete Desert Eagle des alten Paten“).
  - Wirkung: Kampfwert je Mitglied aus dem Typ-Mix (Pistole = 1,0, gedeckelt 1,25); Schrotflinten verteidigen Reviere, MPs verstärken Drive-bys, Sturmgewehre Kriege und Konvoi-Überfälle, Scharfschützen Attentate und die Coup-Rolle „Schütze“, Sprengstoff Tresor-Coups und Anschläge, Westen senken Verluste.
  - Beschaffung: wöchentlicher Waffenhändler mit wechselndem Angebot (seltene Ware nur mit Kontakten, kleine Gangs bekommen Straßenware billiger), Zollchef und Hafen-Geschäfte, seltener Waffenkonvoi als Coup-Ziel, Handel unter Verbündeten, Gott-Werkzeug „Waffenlieferung“ mit Typwahl.
  - Nachteile: schwere Waffen bringen Hitze, Razzien und Zoll beschlagnahmen zuerst die wertvollsten Stücke, volle Lager locken Diebe an.
  - Anzeige: Gang-Ansicht → Tab „Arsenal“ (Seltenheitsrahmen grau/grün/blau/lila/gold, Ausrüstungsstufe, Herkunft, Händler, Legenden der Stadt), Hauptwaffe in der Charakterakte, Waffen-Rangliste und Rekord „Größtes Arsenal“ in der Chronik. `g.weapons` bleibt die Summe; alte Spielstände werden in Pistolen/Klingen aufgeteilt.

### Karte (t85u)
- Gebäude deterministisch je Block variiert (Dachfarben, Gauben, Schornsteine, Dachgärten, Solar, Wassertanks, Antennen mit Positionslicht, Pools, Neon-Schilder je Viertel, Graffiti), Glasfassaden im Finanzviertel, Plattenbau-Töne.
- Kartenrand: Autobahnring mit Ausfahrten, Felder, Schrebergärten, Brachen, Schrottplätze, Hügel, Dörfer, Nadel- und Laubwald, Lichter am Horizont.
- Keine fahrenden Fahrzeuge mehr (Autos, Fußgänger, Zug, Schiffe entfernt) – geparkte Autos und Dampf aus Gullys (aus im Akku-Modus).
- Lesbarkeit geprüft (`tools/maplesbar.js`): Revier-Signal gegenüber v1.0.1 99–100 % in Gesamtkarte, Altstadt, Hafen, Finanzviertel und Nacht.

### Tests
- Neu: `tools/v11test.js` (Auftakt, Regisseur, Wahlen, Presse, Krise, Bilanz), `tools/arsenaltest.js` (Beschaffung, Wirkung je Typ, Beschlagnahme, Diebstahl, Legendäre, Migration, UI), `tools/maplesbar.js` (Lesbarkeit), `tools/balance11.js` (v1.1-Ziele), `tools/funtest.js` (Spielspaß-Messung), `tools/playtest.js`, `tools/mapshot.js`, `tools/shots11.js`.
- `bash tools/runall.sh` führt alle Tests aus (v1.1: 37 Tests grün, Ticker-Audit OK).
- Balance: `tools/balance10_v11.txt` und `tools/balance11_v11.txt` – alle HART-Ziele erfüllt. Performance: `tools/perf_v11.txt` (Lauf 1× 193 ms/s, 4× 209, 16× 383; HiDPI 23 ms je Bild).

## Version 1.0.1
Build: `VC=11 VN=1.0.1 bash build-apk.sh` → `dist/neon-syndikat-v1.0.1.apk`. Screenshots: `screenshots/v1.0.1/`.

### Routen statt LKW (t76u)
- Konvois werden nie mehr als Fahrzeuge gezeichnet (es gibt auch keinen Schalter dafür). Neu ist der Topbar-Knopf **„Routen“** neben „Coups“, mit Zähler der heutigen Fahrten.
- Das Routen-Fenster zeigt **Heute / Morgen / Verlauf**. Ein Tipp oder „Auf Karte zeigen“ zeichnet **nur diese eine Strecke**. Sie verschwindet bei einem Tipp auf eine leere Kartenstelle oder bei Ankunft.
- Bei Ereignissen erscheint 3,5 s lang ein **Ring-Marker**, der antippbar ist. Ein Geister-Klick-Schutz verhindert Doppel-Taps.

### Oberfläche aufgeräumt (t78u/t79u)
- Das Zahnrad ist in die untere Knopfleiste gewandert. Die Seitenknöpfe sind jetzt 44 px groß, im Neon-Stil mit Farbakzent je Knopf und ohne Blur.
- Der Zoom-/Reset-Pfeil und die Anzeige „Stadt-Hitze“ sind entfernt. Die Hitze-Mechanik selbst bleibt.
- Der Ticker reicht bis ganz unten (Abstand 0, Safe-Area beachtet). Die God-Leiste sitzt rechts daneben ohne Überlappung (Bounding-Box-Test in `topbartest`/`navtest`).
- Vorher/Nachher-Bilder: `05-vorher-*` / `06-nachher-*`.

### God-Werkzeuge (t80u): 7 Kategorien × genau 10
Alle Werkzeuge wurden auf echte Wirkung geprüft (`node tools/godtest.js`: jedes Werkzeug → messbare Sim-Änderung, wahre Ticker-Meldung, 1 Tag weiter ohne Fehler, Migration alter Spielstände).
- **Entfernt:** „Untertauchen“ – zu schwach (nur Verdacht −1, dafür 2 Tage gesperrte Werkzeuge). Alte Abklingzeiten werden beim Laden gelöscht.
- **Verstärkt:** „Geld zustecken“ bringt jetzt 10.000 $ (mit Kassenbuch-Eintrag). „Großrazzia“ trifft immer mindestens die 2 heißesten Gangs.
- **Neu (22):**

| Kategorie | Werkzeug | Abklingzeit | Wirkung |
|---|---|---|---|
| Beobachten | Maulwürfe enttarnen | 6 T | Du steckst der Gang, wer bei ihr spitzelt: Alle fremden Spitzel fliegen auf, die Auftraggeber verlieren Ansehen und ernten Groll. |
| Beobachten | Figur beschatten | 4 T | Ein Privatdetektiv folgt einer Figur eine Woche lang. Die Fotos landen bei der Polizei: Ermittlung mit vielen Beweisen. |
| Beobachten | Schwarzbuch kopieren | 9 T | Die Schmiergeldliste der Gang wird öffentlich: Alle gekauften Beamten lassen sie fallen, Hitze +12. |
| Beobachten | Handynetz hacken | 10 T | Zwei Tage lang liest du die Gedanken ALLER Anführer gleichzeitig. |
| Beobachten | Paparazzi-Fotos | 5 T | Peinliche Fotos des Anführers gehen durch die Stadt: Respekt −12, Ehre −10 – und der ehrgeizigste Bezirkschef wittert seine Chance. |
| Beobachten | Vorwarnung stecken | 4 T | Du warnst die Gang vor geplantem Verrat und vor ihrem ärgsten Feind: Verräter werden entlarvt, die Gang ist 5 Tage in Alarmbereitschaft. |
| Intrige | Putsch anstiften | 14 T | Du flüsterst dem ehrgeizigsten Bezirkschef ein, dass seine Zeit gekommen ist. Er greift sofort nach der Macht – mit offenem Ausgang. |
| Frieden | Grenzvertrag aushandeln | 9 T | Klare Reviergrenzen: 10 Tage greifen sich beide Gangs nicht an, Spannung −20, Meinung +10. |
| Frieden | Blutgeld zahlen | 10 T | Du entschädigst die Familien der Toten: Mord- und Anschlags-Groll zwischen beiden Gangs verschwindet, Meinung +15, im Krieg wächst die Kriegsmüdigkeit. |
| Geld | Börsen-Tipp | 5 T | Ein Insider-Tipp für die Gangkasse: meist +12 % (mindestens 8.000 $) – in einem von vier Fällen platzt die Blase (−10 %). |
| Geld | Falschgeld unterjubeln | 7 T | Ein Fünftel der Gangkasse entpuppt sich als Blüten: Geld −20 %, Hitze +15, die Polizei ermittelt gegen den Kassenwart. |
| Geld | Kredithai schicken | 8 T | Sofort 30.000 $ für die Gang – in 10 Tagen will der Hai 42.000 $ zurück. Kann sie nicht zahlen, kommt das Inkasso. |
| Geld | Geldwäsche-Ring | 6 T | Ein Waschsalon-Netz wäscht schmutzige Beute sofort sauber und verwischt Spuren: Hitze −15. |
| Gewalt | Gang A greift Gang B an | 6 T | Du hetzt Gang A auf ein Grenz-Revier von Gang B: echter Kampf mit Toten und Verletzten, Groll und Spannung – womöglich Krieg. |
| Gewalt | Drive-by | 5 T | Ein Wagen, offene Fenster, Kugelhagel vor einem Block: Die Gang dort hat Tote und Verletzte und verdächtigt ihren ärgsten Feind. |
| Gewalt | Anschlag auf eine Figur | 8 T | Ein Auftragskiller nimmt eine Figur ins Visier: meist tot, sonst schwer verletzt. Die Gang schwört Rache am Verdächtigen. |
| Gewalt | Alle gegen einen | 16 T | Du bringst die ganze Unterwelt gegen eine Gang auf: Meinung −25, Spannung +20 bei allen – und die zwei stärksten Nachbarn greifen sofort an. |
| Gewalt | Bombe im Hauptquartier | 12 T | Eine Bombe im HQ-Club: Tote und Verletzte, ein Drittel der Waffen zerstört, Respekt −10, Hitze +20. Verdacht fällt auf den ärgsten Feind. |
| Events | Filmdreh im Revier | 8 T | Ein Hollywood-Team dreht in einem Block: Die Gang dort kassiert 6.000 $ Drehgebühr, Respekt +3 – und die Polizei ist mit Absperrungen beschäftigt (Hitze der Gang −12). |
| Events | Boxkampf des Jahres | 7 T | Die Champions zweier Gangs steigen in den Ring. Der Sieger kassiert Respekt und die Wetteinsätze (5 % der Verlierer-Kasse), der Verlierer trägt Groll. |
| Events | Jahrhundertsturm | 8 T | 3 Tage Gewitter über der Stadt; ein Blitz trifft das Waffenlager der größten Gang (Waffen −20 %). |
| Events | Open-Air-Konzert | 8 T | Ein Superstar spielt in einem Block: Die Gang dort verdient 8.000 $ an Tickets und Getränken, Respekt +6 – die Nachbarn werden neidisch. |

Screenshots vom God-Fach: `07-fach-gewalt.png`, `07-fach-beobachten.png`, `07-fach-events.png`.

### Zeitungs-Schlagzeilen (t81u)
- Neues Modul `web/heads.js` mit **19 Schlagzeilen-Typen**. Darin stecken:
  - 129 zusätzliche Schlagzeilen für 30 Titel; zusammen mit den alten 113 sind es ≥ 4–6 je Titel (frei formulierte Schlagzeilen bekommen zusätzlich bis zu 6 Ton-Varianten).
  - **96 Unterzeilen/Teaser** (5–6 je Typ).
  - Ton-Varianten für frei formulierte Schlagzeilen.
- Alle Texte nutzen nur echte Ereignisdaten: Gangs, Ort, Promi, Kriegsname.
- Rotation über einen Zuletzt-benutzt-Speicher (`S.hrot`) ohne Sim-Zufall, die Balance bleibt also unberührt. Im Test gab es 0 direkte Wiederholungen von Teaser, Bild oder Schlagzeile.
- **63 neue Zeitungsfotos** (`web/img/news/*.webp`, 400×300, zusammen 713 KB, max. 19 KB, ohne Text und ohne echte Personen), je Typ 4–6 Motive, bei Stadt/Promi/Event passend nach Stichwort (Nacht/Filmdreh, Sturmflut, Gewitter, Konzert, Fest, Wahl, Bombe, Boxkampf, Polizei).
- Neue Titelseiten: „Konvoi überfallen“ (große Überfälle, höchstens alle 9 Tage), „Bombe!“, „Gang des Monats“.
- Layout: Teaser-Zeile unter der Schlagzeile, farbiges Foto mit Bildnachweis, flexibles Seitenlayout (Knöpfe überdecken den Text nicht mehr), kleinere Schrift auf niedrigen Bildschirmen; Archiv-Karten mit Foto und Teaser.
- `node tools/headlinetest.js` prüft 3×300 Tage: Texte und Bilder für alle Typen, keine Platzhalter oder `undefined`, Vielfalt und Wiederholungen.

| Typ | Schlagzeilen-Titel (Anzahl fester Formulierungen; 0 = frei formuliert + Ton-Varianten) | Teaser | Bilder |
|---|---|---|---|
| Krieg | Kriegsbeginn (7), Eskalation (3), Blutbad! (3), Hinterhalt! (3), Hauptquartier gefallen! (5), Verrat! (5), Blutrache (3), Falsche Flagge (3), Zivile Opfer (0), Bündnisbruch (3), Verhandlungsfalle (0), Vertragsbruch (0) | 6 | 5 |
| Frieden | Kriegsende (7), Friedensgipfel (4) | 5 | 4 |
| Bündnis | Bündnis (6), Militärbündnis (3), Fusion (6), Hochzeit (3), Vasall (3) | 5 | 4 |
| Mord/Trauer | Promi-Mord (4), Mord im Amt (0), Gesandter ermordet (0), Trauer (5), Rote Hochzeit (0) | 5 | 4 |
| Anschlag | Bombe! (5), Promi angeschossen (5), Entführung (3) | 5 | 4 |
| Polizei | Polizistenmord (5), Großrazzia (3), Neuer Polizeipräsident (0), Razzia gescheitert (0), Beschlagnahmt (3), Festnahme (4), Promi verhaftet (4), Skandal! (7), Korruptionsskandal (5), Hehlerring (0) | 5 | 5 |
| Justiz | Urteil (4), Freispruch (3), Kronzeuge (3), Anklage geplatzt (0), Ausbruch (0), Ausbruch! (3) | 5 | 4 |
| Coup | Großer Coup (5), Blutbad (5), Coup gescheitert (0) | 5 | 4 |
| Konvoi | Konvoi überfallen (6) | 5 | 4 |
| Schatz | Schatzraub (4) | 5 | 4 |
| Putsch/Machtwechsel | Putsch! (8), Abspaltung! (6), Machtvakuum (8), Machtwechsel (2), Aufstand (2), Neue Gang! (3) | 5 | 4 |
| Untergang | Ausgelöscht (8) | 5 | 4 |
| Legende | Ruhmeshalle (7), Eine Legende (3), Dynastie (4) | 5 | 4 |
| Luxus | Ultra-Luxus (4), Abgehoben (0), Luxus-Rausch (3), Übernahme (3) | 5 | 4 |
| Promi | Hit gelandet (4), Promi-Coup (0) | 5 | 4 |
| Event/Wettkampf | Gala der Unterwelt (5), Pink-Slip-Rennen (4), Pokernacht der Anführer (5), Straßenrennen (0), Untergrund-Turnier (0) | 5 | 5 |
| Stadtereignis | Stadtereignis (1) | 5 | 6 |
| Monatsrückblick | Gang des Monats (5) | 5 | 4 |
| Sonstiges | alle übrigen Meldungen | 5 | 4 |

Screenshots: `08-zeitung-krieg.png`, `08-zeitung-konvoi.png`, `08-zeitung-promi.png`, `08-zeitung-archiv.png`.

### Stadtchronik komplett neu (t82u/t83u)
Acht Bereiche in einer linken Navigationsleiste. Rechts liegt die **Akte**, die jeden angetippten Eintrag im Detail zeigt. Alles ist antippbar und führt zu Gang, Figur, Krieg, Coup, Konvoi, Promi, Cop, Viertel oder Zeitungsseite. Gerendert wird nur, solange das Fenster offen ist.

1. **Stadtlage**:
   - Kennzahlen.
   - Machtbalken (Blocks je Gang).
   - Gang-Rangliste.
   - Monatsrückblick.
   - Wettbüro.
   - 13 Viertel mit Stimmung.
   - Aufträge.
2. **Zeitleiste**: alle Schlagzeilen, nach Tag gruppiert, mit Filtern nach Typ und Gang.
3. **Kriege & Fehden**:
   - Fehden-Rangliste mit Auf- und Absteigern.
   - Alle Kriege (Akte mit Verlusten, Held des Krieges, Wettquote).
   - Offene Rechnungen.
   - Blutfehden.
4. **Coups & Routen**:
   - Coup-Archiv (öffnet die Coup-Akte).
   - Routen-Gewinn je Gang.
   - Konvoi-Akten (Ware, Route, Wert, Angreifer).
5. **Rekorde & Zahlen**:
   - 8 Stadt-Rekorde.
   - Antippbare Verlaufsdiagramme (Wert jeder Gang an jedem Tag).
   - Antippbare Kennzahlen.
6. **Promis & Polizei**: Promis nach Ruhm, Cops nach Festnahmen, Beamte mit Integrität.
7. **Trophäen & Schätze**:
   - Schätze je Gang.
   - Geraubte Schätze.
   - Letzte Trophäen.
   - Deine Errungenschaften.
   - Berühmte Figuren.
8. **Ehrentafel**: Gedenktafel, die größten Toten, Knast, Ruhmeshalle.

- **Entfernt:** Nur die „Straßenszene“ (Liste der letzten Rennen/Turniere ohne Wirkung und ohne Links; Sieger stehen ohnehin bei Trophäen und in der Zeitleiste) und die alten, nicht antippbaren Diagramme und Kennzahlen (durch interaktive ersetzt).
- **Behalten und verbessert:**
  - Schlagzeilen (jetzt filterbare Zeitleiste).
  - Viertel-Stimmung (jetzt mit Akte und Karten-Sprung).
  - Beamte (eigene Akte mit Verlauf).
  - Aufträge.
  - Erfolge.
  - Gang-Erfolge und berühmte Figuren.
  - Offene Rechnungen und Blutfehden (antippbar).
- **Neue Mechaniken mit echter Wirkung in der Sim** (`chrDaily`, Spielstand `S.chr`):
  - **Gang des Monats** (alle 30 Tage): Punkte aus Blocks ×3, Kasse/4000, Mitgliedern, Ruf/5 und Kills ×0,5. Die Sieger bekommen Ruf +5, Respekt +2 und die Titelseite. Der Absteiger wird genannt.
  - **Stadt-Rekorde**:
    - Die 8 Rekorde: größtes Revier, prallste Kasse, größte Armee, fetteste Coup-Beute, dickster Konvoi-Raub, längster Krieg, gefährlichster Killer, ewiger Boss.
    - Wer den Rekord einer anderen Gang um mindestens 3 % bricht, bekommt Ruf +3, Respekt +1 und eine Ticker-Meldung.
  - **Ehrentafel**: Fällt eine Größe (früherer Boss, Legende, Stufe ≥ 2 oder ≥ 3 Kills), hält die Gang Gedenken: Respekt +2, Ehre +2 (Moral).
  - **Wettbüro der Unterwelt**: Zu jedem Krieg gibt es Quoten nach Stärke. Siegt ein klarer Außenseiter (Quote ≥ 1,6), ist das eine Wettsensation: Ruf +6 und Respekt +2 für die Sieger, Respekt −1 für die Verlierer.
  - **Fehden-Rangliste** (wöchentlich): Die Erzfeinde Nr. 1 stehen im Rampenlicht. Vermittler und Polizei gehen dazwischen (Groll −10 %, Hitze +2), solange kein Krieg läuft.
- `tools/chroniktest.js` prüft Tag 1, 150 und 300:
  - alle 8 Bereiche;
  - jedes antippbare Element (Ziel existiert; jede Akte nicht leer und ohne `undefined`/Platzhalter);
  - Touch-Größen und Scrollbarkeit;
  - echte Klick-Stichproben.
- Screenshots: `09-chronik-1-stadtlage.png` … `09-chronik-6-coups-routen.png`.

### Tests
`bash tools/runall.sh` umfasst jetzt zusätzlich `godtest`, `headlinetest` und `chroniktest`. Außerdem gibt es `node tools/perftest.js` und `node tools/balance10.js` (Ergebnis: `tools/balance10_v101.txt`).
- **Ergebnis v1.0.1:** `runall.sh` 34/34 Skripte grün. `v10uitest` 39/39 (neu: Routen-Fenster ohne kaputte Texte – geplante Konvois zeigten „morgen ab NaN:NaN“, jetzt „Abfahrtszeit offen“).
- **Performance** (`tools/perf_v101.txt`, gegen v0.9): Leerlauf 995 → 6 ms/s, Lauf 1× −78 %, 4× −74 %, 16× −59 %, HiDPI 84 → 20 ms je Bild – alle Schwellen OK. Gegenüber v1.0 ist der Lauf 7–15 % sparsamer.
- **Balance** (`tools/balance10_v101.txt`, 16 × 300 Tage, mit den neuen Chronik-Mechaniken): alle 12 HART-Ziele ✓, 28 von 29 Zielen ✓. Kriege 28,4/Spiel, Groll-Kriege 18,9, Routen-Anteil 21,4 %, Coup-Vollerfolg 41,8 %, Kasse Tag 150 74,6k, Top-Gang Geld 26,4 % / Blöcke 11,7 %. Weich verfehlt (wie schon in v1.0): „Dauer sinkt mit Eskalation“ (Scharmützel 13,4 T vs. Fehde 14,0 T).

## Version 1.0.0
- **Warenrouten:** Täglich 2–4 Konvois je Stadt starten an den Docks (Containerterminal), am Güterbahnhof oder an der Autobahn-Zufahrt und fahren sichtbar über Straßen und Brücken zu den Anlagen der Gangs. Routen bringen 15–25 % der Gang-Einnahmen (gemessen 21,7 %). Unterwegs gibt es Wegezoll und Diplomatie, Hinterhalte, Polizeikontrollen (Bestechung, Beschlagnahme, Festnahmen) und Eskorten. Gangs wählen Routen nach Risiko (schnell / sicher / heimlich). Sonderkonvois (Goldzug, Kunst-, Geldtransport) sind Coup-Ziele. Konvois sind auf der Karte antippbar und haben eine Detailansicht; die Gang-Ansicht zeigt Routenübersicht und Verlauf. Im Ticker erscheint nur Wichtiges, und Überfälle zählen im Kriegsverlauf.
- **Coups:** Ziele an echten Orten (Zentralbank, Bankhaus, Casino, Goldzug, Frachter, Kunsttransport, Gang-Tresor, Juwelier, Geldtransporter, Pfandhaus). Große Ziele gibt es erst ab Gang-Stufe 4, höchstens 1 Coup je Gang, stadtweit etwa 1 Coup pro 30–50 Tage (gemessen 0,76 je 30 Tage). Phasen: Idee → Planung → Vorbereitung → Coup-Tag (live) → Nachspiel. Zum Nachspiel gehören Geldwäsche, Verrat und Kronzeugen, Fahndung, Rache und Verdacht nach Luxuskäufen.
- **Crew-Ausfall:** Tod, Knast (Kaution / Warten / Ersetzen / Schweigen), Singen in U-Haft, Ausbruch. Bleiben zu viele Lücken, wird der Coup abgebrochen.
- **Coup-UI:** Topbar-Knopf „Coups“ (leuchtet, mit Zähler; pulsiert am Coup-Tag), Übersichtskarten mit roten Crew-Lücken, Archiv, Ziel-Fadenkreuz auf der Karte, Live-Mini-Fenster am Coup-Tag, Coup-Historie der Gang, Charakter-Abzeichen und Rekord „COUPS“, Ticker-Filter „Coups“.
- **Neue Gott-Werkzeuge:** Konvoi verraten, Tipp an Polizei, Route sperren, Coup an Polizei verraten, Insider einschleusen, Plan an Rivalen leaken, Alarmanlage ausfallen lassen (mit Abklingzeiten).
- **Performance & Akku** (Smartphone wurde heiß): Die Karte wird nur bei Bedarf gezeichnet, mit FPS-Grenze (Ausgewogen 30, Akku-Modus 20, Hohe Qualität 60). Pause bei verdecktem Tab, im Hintergrund (WebView onPause/pauseTimers) und hinter Vollbild-Fenstern. Weitere Maßnahmen: Ebenen-Caches für Karte, Licht und Grenzen; Effekte nach Profil; DPR-Grenze (2, im Akku-Modus 1,5); gedrosselte HUD- und Ticker-Updates; keine Unschärfe-Filter hinter Fenstern; Hardware-Beschleunigung. Unter Einstellungen → Grafik → „Leistung & Akku“ gibt es drei Profile, ein FPS-Limit und eine Auto-Drosselung.
  - Messung (`node tools/perftest.js`, Headless-Chrome): Leerlauf 995 → 5 ms/s Hauptthread (0 FPS), Lauf 1× −75 %, 4× −74 %, 16× −60 %, Fenster offen 995 → 2 ms/s, HiDPI 84 → 24 ms pro Bild.
- **Balance** (`node tools/balance10.js`, 16 Spiele × 300 Tage, alle HART-Ziele ✓): Siehe `tools/balance10_v10.txt`.
- **Tests:** `bash tools/runall.sh` führt alle 31 Test-Skripte aus (Node und Browser). Neu dazugekommen sind `couptest`, `routetest`, `v10uitest` (mit `shots` → `screenshots/v1.0/`), `tickeraudit10`, `perftest` (mit `--cmp`) und `balance10`.

## Version 0.9.0
- **Gang-Ranking mit 10 Stufen** (Straßenbande → Clique → Crew → Bande → Gang → Familie → Organisation → Kartell → Syndikat → Imperium) aus dem Gang-Ruf 0–1000 (Gebiet, Respekt, Prestige, Schätze, Kills, Geschäfte, Vasallen, Geschichte); jede Stufe hebt das Mitglieder-Limit (25 … 200).
- **Charaktere:** 10 Respekt-Stufen bis „Legende“, +413 Gang-Porträts, 48 Polizei- und 176 Promi-Porträts (1.464 gesamt); Schatten Bande in Grau-Neon; Anführer zu ~85 % männlich.
- **Polizei:** 26 Beamte mit 10 Rängen, Fähigkeiten, Gehalt, Besitz, Bestechlichkeit; Top-Knopf „Polizei“. Polizistenmord löst volle Härte aus.
- **Finanzen:** Kassenbuch je Quelle, Bargeld und Vermögen jeder Figur offen und antippbar (Aufschlüsselung, kein „???“ mehr); Orts-Popup repariert; Pink-Slip mit Fahrerwahl, und das gewonnene Auto wechselt sicher die Garage.
- **Besitz:** +40 Objekte bis 5,5 Mio. (Megayacht, Jets, Helikopter, Penthouse „Skyline“, Ultra-Luxus mit Ratenkauf und Pfändung) mit Sonderboni (Jet-Flucht, Heli-Rettung, Sicherheit).
- **Diplomatie in 5 Stufen:** Nichtangriffspakt → Handelsabkommen → Informationspakt → Partnerschaft → Bündnis mit Beistandspflicht (gemeinsame Putsche und Fusionen nur auf Stufe 5).
- **Kriegsentscheidungen:** 36 taktische Dilemmata, gangspezifisch und allgemein.
- **Geschäfte:** 25 neue, davon 13 gang-exklusiv.
- **Berühmtheiten:** Top-Knopf „Promis“ mit 6 Typen und 10 Status-Stufen, Anwerbe-Wettstreit, Bieterkriegen, Boni, Erfolgen und Skandalen.
- **Ticker:** Käufe erzählen ihren Anlass (Geburtstag, Ehrung, Jubiläum, Sieg, HQ-Ausbau, Gang-Stufe).
- **Vize-System:** Ein Anführer im Knast bleibt Anführer, der Vize führt kommissarisch. Möglich sind Übergabe, Putsch oder Kaution.
- **Karte:** Wasserglitzern, Neon-Reklamen (teils flackernd), glühende Frontlinien zwischen Kriegsparteien, Polizeihubschrauber mit Suchscheinwerfer und Regen als neues Wetter.
- **Kriegsregeln:**
  - Bei einer Beziehung ≤ −70 steigt die Chance auf eine offizielle Kriegserklärung stark; der Grund ist der Groll.
  - Ein Anführer-Mord durch eine fremde Gang führt garantiert zur Kriegserklärung.
  - Die Friedenschance steigt mit Eskalation, Verlusten, Dauer und Kriegsmüdigkeit.
- **Rollen & Karrieren:** Fachrollen mit 3 Karriere-Rängen, Probezeit für Anwärter, Beförderungen und Degradierungen in der Laufbahn.
- **Prestige & Luxus:** Prestige-Schätze je Gang-Stufe, antippbare Luxus-Kacheln, überarbeitetes Beziehungsnetz.
- **Bedienung:** Popup-X oben links, Ranglisten-Zeilen führen zu Gang oder Figur und zurück, Ruhmeshalle.
- **Kriegsverlauf:** Jedes Kriegsereignis aus dem Ticker steht mit Zeit, Ort und Beteiligten im VERLAUF; Verluste passen exakt zu den Einträgen.
- **Polizei & Promis:** Blaulicht-Rahmen (blau/rot, dezent blinkend) und Gold-Rahmen; 43 Polizei- und 31 Promi-Entscheidungen (seltener als Gang-Entscheidungen, ohne Antwort entscheidet die Figur nach Charakter).
- **Events:** Ein Event-Kalender taktet alle Events: höchstens 1 pro Tag, 3–5 Tage Abstand, nie zweimal direkt hintereinander, heute und nächstes Event sind im HUD zu sehen. Dazu kommen 13 Gang-Signature-Events, 8 Stadt-Events (Boxturnier, Pokernacht, Schatzjagd, Tresor-Knacken, Schmuggelwette, Kunstraub-Auktion, Maskenball, Schwarzmarkt-Messe; keine Autorennen) und 29 einzigartige Event-Schätze mit eigenem Bild. Interne Gang-Feiern verleihen gang-eigene Auszeichnungen (Mitglied des Monats, Initiation, Siegesfeier, Gedenkfeier, Wettkampf, Beförderung).
- **Promis (t47u):** 128 Berühmtheiten im Pool (+62, je Kategorie mindestens 10 neue), jede mit eigenem Porträt, Spitznamen, Vorlieben und Abneigungen; Start mit 24 statt 18, bis zu 30 gleichzeitig. Promis können sterben: Gewalt nur mit Gang-Bindung im Krieg (Rapper am häufigsten, Schauspiel und Kunst kaum), sonst Überdosis, Raserei, Herzversagen oder Sturz. Sie können verhaftet werden, mit typgerechten Gründen (Steuern, Geldwäsche, Drogen, Alkohol am Steuer, Clubschlägerei, Wettbetrug, Kunstfälschung, Versicherungsbetrug, Meineid, Waffen), mit Haftdauer, Kaution, Karriereknick und Comeback-Chance. Die Folgen: Schlagzeilen, eine Trauer-Entscheidung, Groll „Mord an einem Promi“, eine Soko der Polizei, eine Gedenkwand in der Ruhmeshalle, antippbare Akten (Knast/Wunden/Tod) und die Filter „Im Knast“ und „Verstorben“.
- **Trophäen-Stufen & Wiederholungssiege (t48u–t50u):** Kein Event-Schatz doppelt (stattdessen kleinerer Ersatzpreis + kurzer Titelverteidiger-Bonus), geraubter Schatz kehrt beim erneuten Sieg zurück. Trophäen zählen hoch und steigen auf: 1 Sieg Bronze, ab 3 Silber, ab 5 Gold, ab 10 Kristall, mit eigener Optik und Ticker-Meldung. Hattrick = Schlagzeile „Dynastie“, Rivalen motivierter, etwas Groll. Boni minimal und gedeckelt.
- **Events-Overlay (t51u):** Tabs Kalender | Stadt-Events | Gang-Events | Trophäenschrank | Chronik, nichts überlappt mehr.
- **Topbar & Einstellungen (t52u):** Einfluss-Box und Wetter-Symbol raus (Einfluss + Verdacht stehen im Schatten-Arsenal), Zahnrad ganz rechts öffnet EINSTELLUNGEN: Spiel (Weiter, Speichern, Laden, Neue Partie, Eilmeldungen), Ton (Musik/Effekte, Lautstärken, Titel), Grafik (Karten-Effekte, Wetter-Animation, Stimmungsbild, Animationen), Ticker-Tempo, Anleitung. Der Ton-Knopf der Seitenleiste entfällt.
- **Luxus-Liste (t53u):** Besitzer als kleine, gangfarbig gerahmte Avatare (vorher wurde das Porträt panelgroß).
- **Ticker ohne Abwägungen (t54u):** Entscheidungs-Abwägungen erscheinen in keinem Ticker-Tab mehr, nur das Ergebnis; kurzer Eintrag „Entschied: …“ in der Gang-Ansicht.
- **Gang↔Promi-Entscheidungen mit echten Folgen (t55u):** 30 neue Entscheidungen mit echten Pool-Promis; neue Promi-Zustände Krankenhaus (Schwere, Dauer, Täter, Klinik; nicht anwerbbar, Bonus ruht, danach Groll), Reha, Ausland, Karrierepause, Skandal, Feindschaft, Schutzgeld. Audit prüft alle Entscheidungstexte gegen echte Zustandsänderungen.
- **Gang-Geschäfte (t58u/t59u):** 78 Typen (43 neu, 2–3 Exklusive je Gang), Passung zum echten Ort und zum Gang-Charakter, Ausbaustufen 1–3, alle Effekte echt (u. a. Fluchtpunkte, Heilung, Spitzel-Abwehr, Lager für v1.0-Konvois). Imbiss/Barbershop nur noch selten; alte Saves werden umgewandelt.
- **Status-Stufen (t60u):** Niemand → Grünschnabel → Bekanntes Gesicht → Respektiert → Angesehen → Gefürchtet → Berüchtigt → Unantastbar → Mythos → Legende (keine Militär-/Mafia-Ränge mehr).
- **Besitz für alle (t61u/t62u):** 51 Billig- und 44 Mittel-Güter in allen Kategorien, Aufstieg Billig → Mittel → Luxus mit Tausch im Lebenslauf; Label BILLIG/MITTEL/LUXUS in Besitzerliste und Akte; im Ticker nur Käufe ab 50.000 $. Test: `node tools/luxtest.js`.
- **Karten-Optik (t57u):** Revier-Muster und Leuchtgrenzen, Wasserwellen und Neon-Spiegelungen, Rücklichter, Dämmerung, Randdunst, glühende Bezirksnamen, neue Minikarte – abschaltbar unter Grafik → „Karten-Optik“.
- **Stromausfall/Blackout** ist vollständig entfernt.
- **Messen und Testen:**
  - `node tools/balance9.js [Spiele] [Tage]` misst die Balance gegen dokumentierte Zielkorridore (Exit 1 bei verfehltem HART-Ziel).
  - `node tools/warrules9.js` testet die Kriegsregeln und enthält einen grep-Test „Stromausfall“.
  - `node tools/pinktest.js` testet die Pink-Slip-Rennen.
  - `node tools/evtest.js` testet den Event-Kalender (3 × 200 Tage); `tools/warlogtest.js` den Kriegsverlauf; `tools/pstest.js` Prestige und Events; `tools/v09uitest.js` die neue Oberfläche; `tools/viptest.js` Promi-Pool, Promi-Tode und Verhaftungen; `tools/trophtest.js` Trophäen-Stufen, Dynastie, Schatz-Rückgewinn; `tools/evlayout.js` und `tools/topbartest.js` Bounding-Box-Checks für Events-Overlay und Topbar (viele Auflösungen, quer und hochkant).
  - `node tools/decaudit.js [-v]` prüft alle Entscheidungstexte gegen echte Folgen; `tools/vgtest.js` Gang↔Promi-Entscheidungen & Krankenhaus; `tools/biztest.js` Geschäfte (Passung, Verteilung, Exklusivität, Effekte, Migration); `tools/stufentest.js` Status-Namen; `tools/tickertest.js` Ticker ohne Abwägungen; `tools/luxtest.js` Besitz Billig/Mittel/Luxus.
  - Karten-Optik & Frame-Zeit: `NODE_PATH=/tmp/pt/node_modules node tools/mapshots.js <webdir> <prefix> [gfx-json]`.
  - Screenshots: `NODE_PATH=/tmp/pt/node_modules node tools/shots9.js`.
  - Standard-Build: `VC=9 VN=0.9.0`.
- Spielstände aus v0.8 werden automatisch migriert (`SIM.migrate9`).

## Version 0.8.0
- Gott-Werkzeuge: 41 sichtbare Werkzeuge in 7 Kategorien – Beobachten, Intrige, Frieden, Geld, Gewalt, Polizei, Events. 17 neue Werkzeuge, u. a. Pink-Slip-Rennen ansetzen (mit Leihwagen), Gala der Unterwelt ausrufen, Nachtauktion, Hehlerring, Schatz-Coup, Knast-Ausbruch, Polizeipräsident austauschen, Raub-Gerücht, Wanze, Untertauchen und die neue Kategorie Frieden (Pater Benedikt, Gemeinsamer Feind, Schulden erlassen, Geiselaustausch, Waffenstillstand erzwingen, Hochzeit stiften, Friedensgipfel).
- Abklingzeiten starker Werkzeuge deutlich erhöht (z. B. Anführer ausschalten 14 T, Bürgermeisterwahl 14 T, Falsche Flagge 9 T); Restzeit überall sichtbar (Leiste, Fach, Arsenal).
- Untere Leiste der Karte = 7 Kategorie-Knöpfe; jeder öffnet sein eigenes Werkzeug-Fach über der Leiste. Seitenleiste ohne Duplikate (der zweite Stadtarchiv-Knopf „Stadt“ ist entfallen, die Stadt ist ein Tab im Stadtarchiv). `NODE_PATH=… node tools/navtest.js` prüft, dass jeder Knopf ein eigenes Ziel hat.
- Neue Funktionen: Gelegenheiten (Vorschläge passend zur Lage, gelber Punkt an der Kategorie), Familienbande nach gestifteter Hochzeit (60 Tage halbe Spannung, ♥ im Beziehungsnetz, selten „Rote Hochzeit“), Startaufstellung beim Pink-Slip-Rennen mit Siegchance.
- Beziehungsnetz ohne überlappende Beschriftungen; Schatten Bande in Tabellen, Listen und Diagrammen lesbar.
- Wirkung der Werkzeuge: `node tools/god8.js 6 200` (Friedensstifter vs. Brandstifter vs. niemand). Screenshots: `tools/shots8.js`. Standard-Build: `VC=8 VN=0.8.0`.

## Version 0.7.0
- Rolle „Boss“ heißt jetzt „Anführer/Anführerin“; Respekt-Stufe „Schwergewicht“.
- Straßenblöcke: jeder normale Block ist ein echter Ort mit eindeutigem Namen, passendem Typ und eigenem Bild (752 Motive in `web/img/blk`, `web/blk.js`); `node tools/placetest.js 20 120`.
- Luxus: `web/lux.js` – 60 Luxusgüter (28 Autos in 11 Klassen, Schmuck, Immobilien, Kunst & Kurioses, Boote) + 39 Gang-Schätze (3 je Gang) mit Respekt, Loyalität, Einfluss, HQ-Abwehr; Prestige zählt zum Straßen-Einfluss.
- Raub & Beute (sichtbar beim Dieb, Rückholaktionen), Schatzraub aufs HQ, Tribut-Frieden (Geld, Luxusgut, Schatz oder Blocks), Frieden kaufen.
- Groll-System: Kriegsgründe aus echten Ursachen; `node tools/warreasons.js 12 300 --strict` (kein Grund > 20 %).
- 245 Entscheidungen (38 neue zu Raub, Luxus, Tribut, Schätzen); Zwischenfälle (Schulden, Familie, Deals, Revier, Ehre).
- Überraschungen: Nachtauktion, Pink-Slip-Rennen, Gala der Unterwelt. Wappen im Beziehungsnetz.
- `build-apk.sh`: Version per `VC=7 VN=0.7.0 WEB=web` (Standard 0.7). Kennzahlen: `node tools/lux7stats.js`, Screenshots: `tools/shots7.js`. Debug: `&view=gangimp&tres=1`, `&view=char&loot=1`, `&view=dec&k=gd_all_raub`.

## Version 0.6.0
- Kein Regen mehr; Machtgefüge zeigt alle 13 Gangs (Kings-Bug behoben); Umbenennungen VIP Syndicate, Schatten Bande, Gleiswölfe
- 827 Porträts (≥ 59 je Gang, nach Gang/Geschlecht/Rolle), 13 Bild-Wappen + Polizei/Stadt/Zeitung
- Orte: je Bezirk einzigartige Orte mit eigenem Bild (257 Bilder), 5 eigene Polizeireviere, 7 Brücken, sonst Straßenblöcke mit eindeutiger Adresse; Geschäfte passen zum Ort (BIZ_FIT); Test `node tools/placetest.js 20 120`
- Hauptquartiere: 13 Gang-HQs mit eigener Silhouette, Wappen-Schild, Bild, Boni, Ausbau I–III, Belagerung, Eroberung/Notquartier/Rückeroberung; `node tools/hqstat.js`
- 207 Entscheidungen (9 je Gang + 12 allgemeine + Ketten) in `web/gdec.js`; `node tools/dectest.js`
- 8 prozedurale Musiktitel mit Variation, Lautstärke Musik/Effekte, Titelwahl, aus; `tools/audiotest.js`
- Neon-Noir-Zeitung „NEON/KURIER“; Kings-Balance

## Version 0.5.0
- Neue 2D-Draufsicht: organische Voronoi-Blöcke, Küste, Fluss, Brücken, Bahntrasse, Hochhäuser mit Fassaden, Fenstern und Helipads, Villen mit Pools, Container-Hafen, Parks; Autos, Fußgänger, Zug, Schiffe, Rauch, Tag/Nacht und Wetter.
- 138 Ortsbilder (`web/img/poi/`), angezeigt beim Antippen eines Orts und in Entscheidungen.
- Neue Gangs Zaren (Klein-Moskau), Oni (Klein-Tokio), Cuervos (Klein-Havanna). Umbenannt: Block 404, Capital Crime, Afterhours, Schwarzfahrer; Abspaltung „Turncoats“.
- Ticker ~5 Live-Meldungen pro Tag, Schlagzeilen nur für große Ereignisse, 78 Entscheidungen, Beweissystem in der Justiz, 13 Beamte mit mehrstufiger Bestechung.
- Tempo: 1× = 60 s, 2× = 30 s, 4× = 15 s, 8× = 7,5 s, 16× = 3,75 s pro Spieltag.
- Tests: `node tools/simtest.js 30 300`, `node tools/stats5.js 30 300`, `node tools/dectest.js`, UI: `tools/uitest.js`, `tools/tempo5.js`, Screenshots: `tools/shots5.js`.
